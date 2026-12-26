#!/usr/bin/env node
// Check any finished Reel, whichever editor made it.
import { existsSync } from "node:fs";
import { args, fail, isMain, run } from "./lib.mjs";
import { loudness } from "./audio.mjs";
import { photoSpans } from "./motion.mjs";

export function inspect(file, { draft } = {}) {
  if (!existsSync(file)) throw new Error(`file not found: ${file}`);
  const p = JSON.parse(run("ffprobe", ["-v", "error", "-show_streams", "-show_format", "-of", "json", file]).trim());
  const v = p.streams.find(s => s.codec_type === "video"), a = p.streams.find(s => s.codec_type === "audio"), secs = +p.format.duration;
  if (!v) throw new Error("no video stream");
  const rows = [], add = (name, ok, got, want) => rows.push({ name, ok, got: String(got), want });
  const [fn, fd] = v.avg_frame_rate.split("/").map(Number), fps = fn / fd;
  add("size", v.width === 1080 && v.height === 1920, `${v.width}x${v.height}`, "1080x1920");
  add("video codec", v.codec_name === "h264" && v.pix_fmt === "yuv420p", `${v.codec_name} ${v.pix_fmt}`, "h264 yuv420p");
  add("frame rate", fps > 23 && fps <= 60.01, fps.toFixed(2), "24-60 fps");
  add("length", draft || secs >= 50, `${secs.toFixed(2)} s`, "50 s or more");
  // Shrinking averages grain away, so a frozen shot under film grain is still found.
  const o = run("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-vf", "scale=90:160:flags=area,split[a][b];[a]freezedetect=n=0.004:d=2.5[c];[b]blackdetect=d=0.1:pix_th=0.06,nullsink;[c]null", "-an", "-f", "null", "-"]);
  const fr = [...o.matchAll(/freeze_start: ([\d.]+)/g)].map(m => (+m[1]).toFixed(1)), bl = [...o.matchAll(/black_start:([\d.]+)/g)].map(m => (+m[1]).toFixed(1));
  add("motion", !fr.length, fr.length ? `frozen from ${fr.join(", ")} s` : "moving throughout", "no 2.5 s freeze");
  add("black frames", !bl.length, bl.length ? `at ${bl.join(", ")} s` : "none", "none");
  const ph = photoSpans(file), sum = ph.reduce((n, x) => n + x.end - x.start, 0), long = ph.some(x => x.end - x.start >= 2.4);
  add("real movement", !long && sum <= secs * 0.1, ph.length ? `${sum.toFixed(1)} s look like photos, from ${ph.slice(0, 8).map(x => x.start.toFixed(1)).join(", ")} s` : "scenes move by themselves", "no photos with zoom or pan");
  if (!a) { add("audio", false, "missing", "an audio track"); return rows; }
  add("audio codec", a.codec_name === "aac" && +a.sample_rate >= 44100, `${a.codec_name} ${a.sample_rate} Hz`, "aac, 44.1 or 48 kHz");
  const l = loudness(file);
  add("loudness", Math.abs(l.lufs + 14) <= 1.5, `${l.lufs} LUFS`, "-14, within 1.5");
  add("true peak", l.peak <= -1, `${l.peak} dBTP`, "-1 or lower");
  const q = run("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-vn", "-af", "silencedetect=noise=-50dB:d=1.5", "-f", "null", "-"]);
  const si = [...q.matchAll(/silence_start: (-?[\d.]+)/g)].map(m => Math.max(0, +m[1]).toFixed(1));
  add("silent gaps", !si.length, si.length ? `from ${si.join(", ")} s` : "none", "none over 1.5 s");
  return rows;
}

if (isMain(import.meta.url)) {
  const a = args(process.argv.slice(2), { draft: "flag" });
  if (!a._[0]) fail("usage: qc.mjs reel.mp4 [--draft]");
  try {
    const rows = inspect(a._[0], a);
    for (const r of rows) console.log(`${r.ok ? "pass" : "FAIL"}  ${r.name.padEnd(13)} ${r.got}${r.ok ? "" : `  (want ${r.want})`}`);
    console.log("Not checked: caption spelling, faces, safe zones, watermarks and music rights. Watch it once on a phone.");
    if (rows.some(r => !r.ok)) fail(`${rows.filter(r => !r.ok).length} check(s) failed`);
  } catch (e) { fail(e.message); }
}
