// Render animated scenes frame by frame in headless Chromium, several clips at a time.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, renameSync } from "node:fs";
import { createServer } from "node:http";
import { cpus } from "node:os";
import { extname, join, resolve, sep } from "node:path";
import { spawn } from "node:child_process";
import { DESIGN, ROOT, ensureDir, font, loadPlaywright, theme } from "./lib.mjs";

const HERE = join(ROOT, "tools/scenes"), THREE = join(ROOT, "node_modules/three");
const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".glb": "model/gltf-binary", ".ttf": "font/ttf" };

/** Serve only the scene files, three.js and the fonts, on this machine. */
function serve(t) {
  const config = JSON.stringify({ palette: t.palette, display: t.fonts.display });
  const html = `<!doctype html><body><script>window.CONFIG=${config}</script><script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script><script type="module" src="/scenes/player.js"></script>`;
  const srv = createServer((q, s) => {
    const url = decodeURIComponent(new URL(q.url, "http://x").pathname), send = (type, body) => { s.writeHead(200, { "content-type": type }); s.end(body); };
    if (url === "/") return send("text/html", html);
    const [, top, ...rest] = url.split("/"), root = { scenes: HERE, three: THREE }[top];
    const file = top === "fonts" ? font(rest[0] === "fallback" ? DESIGN.fallback_font : rest[0]).path : root && resolve(root, rest.join("/"));
    if (!file || (root && !file.startsWith(root + sep)) || !existsSync(file)) { s.writeHead(404); return s.end(); }
    send(MIME[extname(file)] ?? "application/octet-stream", readFileSync(file));
  });
  return new Promise(r => srv.listen(0, "127.0.0.1", () => r(srv)));
}

async function pool(themeId, count, work) {
  if (!existsSync(THREE)) throw new Error("three.js is missing; run npm install");
  const srv = await serve(theme(themeId)), { chromium } = loadPlaywright();
  const one = async k => {
    const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
    try {
      const page = await b.newPage(), problems = []; page.on("pageerror", e => problems.push(e.message));
      await page.goto(`http://127.0.0.1:${srv.address().port}/`);
      await page.waitForFunction("window.ready", null, { timeout: 60000 }).catch(() => { throw new Error(`scenes did not load: ${problems.join("; ") || "timed out"}`); });
      const grab = async (clip, t, w, h, fn = "frame") => Buffer.from((await page.evaluate(([fn, ...a]) => window[fn](...a), [fn, clip, t, w, h])).split(",")[1], "base64");
      await work(grab, k);
    } finally { await b.close(); }
  };
  try { await Promise.all(Array.from({ length: count }, (_, k) => one(k))); } finally { srv.close(); }
}

const id = (...x) => createHash("sha1").update(JSON.stringify(x)).digest("hex").slice(0, 16);
/** A clip is reused until its scene, text, timing, theme or drawing code changes. */
export const clipName = (clip, themeId) => `${clip.scene}-${id(clip, theme(themeId).palette, theme(themeId).fonts.display, readdirSync(HERE).filter(f => f.endsWith("js")).map(f => readFileSync(join(HERE, f), "utf8")))}.mp4`;

export async function renderClips(clips, themeId, dir, { log = console.log, workers = Math.min(4, cpus().length) } = {}) {
  ensureDir(dir);
  const files = clips.map(c => join(dir, clipName(c, themeId))), todo = clips.map((c, i) => ({ ...c, id: files[i], out: files[i] })).filter((c, i) => !existsSync(c.out) && files.indexOf(c.out) === i);
  if (!todo.length) return files;
  todo.sort((a, b) => b.frames * b.size[1] - a.frames * a.size[1]);
  let done = 0; const total = todo.length;
  await pool(themeId, Math.min(workers, total), async grab => {
    for (let c; (c = todo.shift());) {
      const part = c.out.replace(/\.mp4$/, ".part.mp4");
      const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-r", "30", "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "10", "-pix_fmt", "yuv420p", part], { stdio: ["pipe", "ignore", "pipe"] });
      let err = ""; ff.stderr.on("data", x => (err += x)); ff.stdin.on("error", () => {});
      const closed = new Promise((ok, no) => { ff.on("error", no); ff.on("close", code => (code ? no(new Error(`ffmpeg failed on ${c.scene}: ${err.slice(-500)}`)) : ok())); });
      closed.catch(() => {});
      try {
        for (let i = 0; i < c.frames; i++) if (!ff.stdin.write(await grab(c, i / 30 - c.lead, ...c.size))) await Promise.race([new Promise(r => ff.stdin.once("drain", r)), closed]);
        ff.stdin.end(); await closed;
      } catch (e) { ff.kill(); throw e; }
      renameSync(part, c.out); log(`scene ${++done} of ${total}: ${c.scene}`);
    }
  });
  return files;
}

/** Small still frames, for a quick look before a full render. */
export async function stills(clips, themeId, at = [0.2, 0.55, 0.9], width = 270) {
  const jobs = clips.flatMap((c, i) => at.map((k, j) => ({ c: { ...c, id: String(i) }, t: k * c.d, slot: i * at.length + j }))), out = [];
  const groups = clips.map((_, i) => jobs.filter(j => j.c.id === String(i)));
  await pool(themeId, Math.min(4, cpus().length, clips.length), async grab => {
    for (let g; (g = groups.shift());) for (const j of g) out[j.slot] = await grab(j.c, j.t, width, Math.round(width * 16 / 9), "thumb");
  });
  return out;
}
