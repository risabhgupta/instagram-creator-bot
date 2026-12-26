#!/usr/bin/env node
// Assemble a Reel from moving clips: layouts, transitions, themed grade, captions, master audio, QC.
import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { basename, dirname, extname, join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { isPhoto } from "./motion.mjs";
import { DESIGN, args, duration, ensureDir, fail, font, isMain, run, theme } from "./lib.mjs";

const W = 1080, H = 1920, FPS = 30, TR = 0.3;
export const LAYOUTS = { full: 1, split: 2, wipe: 2, pip: 2, strips: 3 };
export const TRANSITIONS = { cut: null, whip: "smoothleft", push: "slideup", zoom: "zoomin", reveal: "circleopen", fade: "fade" };
export const isStill = f => /\.(png|jpe?g|webp)$/i.test(f);

export function validateReel(r, base = ".") {
  const errs = [], warnings = [];
  if (!r.shots?.length) return { errs: ["shots are required"], warnings, seconds: 0 };
  r.shots.forEach((s, i) => {
    const at = `shot ${i + 1}`, layout = s.layout ?? "full";
    if (!LAYOUTS[layout]) return errs.push(`${at}: unknown layout "${layout}". Choose: ${Object.keys(LAYOUTS).join(", ")}`);
    if (s.clips?.length !== LAYOUTS[layout]) errs.push(`${at}: layout "${layout}" needs ${LAYOUTS[layout]} clip(s)`);
    if (!(s.duration >= 1)) errs.push(`${at}: duration must be at least 1 s`);
    if (s.duration > 8) warnings.push(`${at}: ${s.duration} s is long; plan 4-8 s clips`);
    if (!((s.transition ?? "cut") in TRANSITIONS)) errs.push(`${at}: unknown transition "${s.transition}". Choose: ${Object.keys(TRANSITIONS).join(", ")}`);
    for (const c of s.clips ?? []) {
      if (!existsSync(resolve(base, c))) errs.push(`${at}: clip not found: ${c}`);
      else if (isStill(c)) errs.push(`${at}: ${c} is a picture. Reels need moving video: film it, or turn the picture into a video clip with an image-to-video model`);
    }
  });
  return { errs, warnings, seconds: r.shots.reduce((a, s) => a + (s.duration || 0), 0) };
}

function renderShot(s, len, base, accent, file) {
  const inputs = [], prep = (i, w, h) => {
    const f = resolve(base, s.clips[i]), from = s.from?.[i] ?? 0;
    const have = duration(f) - from;
    if (have < len - 0.05) throw new Error(`${s.clips[i]} has ${have.toFixed(2)} s from ${from} s, but the shot needs ${len.toFixed(2)} s (including the transition)`);
    inputs.push("-ss", String(from), "-i", f);
    return `[${i}:v]scale=${w}:${h}:force_original_aspect_ratio=increase,crop=${w}:${h},fps=${FPS},setsar=1,trim=duration=${len},setpts=PTS-STARTPTS`;
  };
  const col = accent.replace("#", "0x");
  const graph = {
    full: () => `${prep(0, W, H)}[o]`,
    split: () => `${prep(0, W, 954)},pad=${W}:966:0:0:${col}[a];${prep(1, W, 954)}[b];[a][b]vstack[o]`,
    strips: () => `${prep(0, W, 632)},pad=${W}:644:0:0:${col}[a];${prep(1, W, 632)},pad=${W}:644:0:0:${col}[b];${prep(2, W, 632)}[c];[a][b][c]vstack=3[o]`,
    wipe: () => `${prep(0, W, H)},settb=AVTB[a];${prep(1, W, H)},settb=AVTB[b];[a][b]xfade=wiperight:duration=${len * 0.55}:offset=${len * 0.2}[o]`,
    pip: () => `${prep(0, W, H)}[a];${prep(1, 420, 560)},pad=436:576:8:8:${col}[b];[a][b]overlay=x=90:y='270+14*sin(t*1.6)'[o]`,
  }[s.layout ?? "full"]();
  run("ffmpeg", ["-hide_banner", "-y", ...inputs, "-filter_complex", graph, "-map", "[o]", "-t", String(len), "-r", String(FPS), "-c:v", "libx264", "-preset", "ultrafast", "-crf", "12", "-pix_fmt", "yuv420p", file]);
}

export function freezes(file) {
  const o = run("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-vf", "freezedetect=n=0.003:d=2.5", "-an", "-f", "null", "-"]);
  return [...o.matchAll(/freeze_start: ([\d.]+)/g)].map(m => +m[1]);
}

export function assemble(r, { base, out, draft, log = console.log }) {
  const t = theme(r.theme), v = validateReel(r, base);
  if (v.errs.length) throw new Error(v.errs.join("\n"));
  v.warnings.forEach(w => log(`warning: ${w}`));
  if (v.seconds < 50 && !draft) throw new Error(`shots add up to ${v.seconds.toFixed(1)} s; the minimum is 50 s (use --draft for test cuts)`);
  const path = k => r[k] && resolve(base, r[k]);
  for (const k of ["audio", "captions"]) if (r[k] && !existsSync(path(k))) throw new Error(`${k} not found: ${r[k]}`);
  if (r.audio) {
    const d = duration(path("audio"));
    if (Math.abs(d - v.seconds) > 0.5) throw new Error(`audio is ${d.toFixed(2)} s but shots add up to ${v.seconds.toFixed(2)} s; match them so nothing is cut off`);
  } else log("warning: no audio given; adding a silent track");

  // A photo with a zoom counts as movement to a freeze check, so look for movement inside the scene.
  const photos = r.shots.flatMap((s, i) => s.clips.filter((c, k) => isPhoto(resolve(base, c), s.from?.[k] ?? 0, s.duration)).map(c => `shot ${i + 1}: ${c} is a still picture, or a picture with only a zoom or pan. Use a clip where people or objects really move`));
  if (photos.length && !draft) throw new Error(photos.join("\n"));
  photos.forEach(x => log(`warning: ${x}`));

  out = resolve(out); ensureDir(dirname(out));
  const work = mkdtempSync(join(dirname(out), ".reel-")), qc = ensureDir(join(dirname(out), "qc"));
  try {
    // Each shot carries extra footage for the transition that follows it, so the timeline keeps its length.
    const n = r.shots.length, trans = r.shots.map((s, i) => (i < n - 1 ? TRANSITIONS[s.transition ?? "cut"] : null));
    r.shots.forEach((s, i) => renderShot(s, s.duration + (trans[i] ? TR : 0), base, t.palette.accent, join(work, `s${i}.mp4`)));
    let g = r.shots.map((_, i) => `[${i}:v]settb=AVTB,setpts=PTS-STARTPTS[v${i}]`).join(";"), prev = "v0", at = 0;
    for (let i = 1; i < n; i++) {
      at += r.shots[i - 1].duration;
      g += trans[i - 1] ? `;[${prev}][v${i}]xfade=${trans[i - 1]}:duration=${TR}:offset=${at.toFixed(3)},settb=AVTB[j${i}]` : `;[${prev}][v${i}]concat=n=2:v=1,fps=${FPS},settb=AVTB[j${i}]`;
      prev = `j${i}`;
    }
    const cut = join(work, "cut.mp4");
    run("ffmpeg", ["-hide_banner", "-y", ...r.shots.flatMap((_, i) => ["-i", join(work, `s${i}.mp4`)]), "-filter_complex", g, "-map", `[${prev}]`, "-r", String(FPS), "-c:v", "libx264", "-preset", "ultrafast", "-crf", "12", "-pix_fmt", "yuv420p", cut]);

    // Look for freezes before grain and captions, which would hide them.
    const frozen = freezes(cut);

    const vf = [];
    if (r.grade !== false) vf.push(t.grade);
    if (r.grain !== false) vf.push("noise=alls=5:allf=t");
    if (r.captions) {
      copyFileSync(path("captions"), join(work, "captions.ass"));
      ensureDir(join(work, "fonts"));
      for (const k of [t.fonts.display, t.fonts.body, DESIGN.fallback_font]) { const f = font(k); copyFileSync(f.path, join(work, "fonts", basename(f.path))); }
      vf.push("ass=captions.ass:fontsdir=fonts");
    }
    const a = r.audio ? ["-i", path("audio")] : ["-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo"];
    // Run inside the work folder: subtitle filter paths are painful to escape.
    const res = spawnSync("ffmpeg", ["-hide_banner", "-y", "-i", "cut.mp4", ...a, "-map", "0:v", "-map", "1:a", ...(vf.length ? ["-vf", vf.join(",")] : []),
      "-t", String(v.seconds), "-af", "apad", "-c:v", "libx264", "-preset", draft ? "ultrafast" : "medium", "-crf", "19", "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
      "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", out], { cwd: work, encoding: "utf8", maxBuffer: 1 << 28 });
    if (res.status !== 0) throw new Error(`final render failed:\n${res.stderr.slice(-1500)}`);
    const problems = frozen.map(x => `nothing moves for 2.5 s or more from ${x.toFixed(1)} s`);
    const wrongFont = [...res.stderr.matchAll(/fontselect: \((.+?), \d+, \d+\) -> ([^,\n]+)/g)].find(m => !m[2].toLowerCase().includes(m[1].split(" ")[0].toLowerCase()));
    if (wrongFont) problems.push(`captions fell back from ${wrongFont[1]} to ${wrongFont[2]}; rebuild the captions with the same theme as the Reel`);

    const d = duration(out);
    if (d < 50 && !draft) problems.push(`finished file is ${d.toFixed(2)} s, under 50 s`);
    run("ffmpeg", ["-y", "-i", out, "-vf", "fps=1,scale=180:-1,tile=10x7", "-frames:v", "1", "-update", "1", join(qc, "contact-sheet.jpg")]);
    run("ffmpeg", ["-y", "-i", out, "-frames:v", "1", "-update", "1", join(qc, "first.jpg")]);
    run("ffmpeg", ["-y", "-sseof", "-0.2", "-i", out, "-frames:v", "1", "-update", "1", join(qc, "last.jpg")]);
    const joins = r.shots.slice(0, -1).reduce((a, s) => [...a, (a.at(-1) ?? 0) + s.duration], []);
    if (joins.length) {
      const pick = joins.flatMap(j => [j - 0.1, j + 0.4]).map(x => `eq(n,${Math.round(x * FPS)})`).join("+");
      run("ffmpeg", ["-y", "-i", out, "-vf", `select='${pick}',scale=270:-1,tile=6x${Math.ceil(joins.length / 3)}:padding=6`, "-fps_mode", "vfr", "-frames:v", "1", "-update", "1", join(qc, "cuts.jpg")]);
    }
    return { seconds: d, problems, qc };
  } finally { rmSync(work, { recursive: true, force: true }); }
}

if (isMain(import.meta.url)) {
  const a = args(process.argv.slice(2), { theme: 1, out: 1, draft: "flag" });
  if (!a._[0]) fail("usage: reel.mjs reel.json [--theme id] [--out reel.mp4] [--draft]");
  try {
    const r = JSON.parse(readFileSync(a._[0], "utf8")), out = a.out ?? "output/reel/reel.mp4";
    if (extname(out) !== ".mp4") fail("--out must end in .mp4");
    if (a.theme) r.theme = a.theme;
    const res = assemble(r, { base: dirname(resolve(a._[0])), out, draft: a.draft });
    console.log(`rendered ${out}: ${res.seconds.toFixed(2)} s. Look at the images in ${res.qc}`);
    if (res.problems.length) fail(`not ready to post:\n- ${res.problems.join("\n- ")}`);
  } catch (e) { fail(e.message); }
}
