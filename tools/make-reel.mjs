#!/usr/bin/env node
// One project file in, one finished Reel out: voice, scenes, music, effects, captions, edit and checks.
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { ROOT, args, duration, ensureDir, fail, isMain, run, theme } from "./lib.mjs";
import { build } from "./audio.mjs";
import { buildAss } from "./captions.mjs";
import { music } from "./music.mjs";
import { allLines, plan, validateProject } from "./plan.mjs";
import { assemble } from "./reel.mjs";
import { SCENES } from "./scenes/catalog.mjs";
import { renderClips, stills } from "./scenes.mjs";
import { align, estimate, scriptWords, silences } from "./words.mjs";

/** The project's own recording, or the built-in voice. Either way: one timed word list per line. */
function narrate(p, base, dir) {
  const lines = allLines(p), v = p.voice ?? {}, json = join(dir, "narration.json"), stamp = join(dir, "narration.key");
  const own = v.file && resolve(base, v.file), heard = v.heard && resolve(base, v.heard);
  const key = createHash("sha1").update(JSON.stringify([lines, v, p.pronounce])).update(own ? readFileSync(own) : "").update(heard ? readFileSync(heard) : "").digest("hex");
  const voice = own ?? join(dir, "voice.wav");
  if (existsSync(json) && existsSync(voice) && existsSync(stamp) && readFileSync(stamp, "utf8") === key) return { voice, ...JSON.parse(readFileSync(json, "utf8")) };
  if (own) {
    const split = lines.map(l => scriptWords(l.text)), script = split.flat(), seconds = duration(own);
    let words;
    if (heard) { const r = align(script, JSON.parse(readFileSync(heard, "utf8"))); if (r.match < 0.6) throw new Error("the recording does not match the script"); words = r.words; }
    else { words = estimate(script, silences(own), seconds).words; console.log("note: word times are estimated from pauses; add voice.heard (a transcript) for the final cut"); }
    let n = 0; writeFileSync(json, JSON.stringify({ seconds, lines: split.map(s => words.slice(n, (n += s.length))) }));
  } else {
    const spec = join(dir, "lines.json"); writeFileSync(spec, JSON.stringify({ ...v, pronounce: p.pronounce ?? {}, lines }));
    const r = spawnSync(process.env.PYTHON ?? "python3", [join(ROOT, "tools/narrate.py"), spec, dir], { stdio: ["ignore", "inherit", "pipe"], encoding: "utf8" });
    if (r.error || r.status !== 0) throw new Error(r.error ? `Python 3 is needed for the built-in voice: ${r.error.message}` : r.stderr.trim().split("\n").at(-1).replace(/^error: /, ""));
  }
  writeFileSync(stamp, key);
  return { voice, ...JSON.parse(readFileSync(json, "utf8")) };
}

export async function makeReel(p, { base, out, preview, log = console.log }) {
  const errs = validateProject(p, base); if (errs.length) throw new Error(errs.join("\n"));
  const t = theme(p.theme), work = ensureDir(join(out, "work")), n = narrate(p, base, work), r = plan(p, n);
  log(`${r.seconds.toFixed(1)} s, ${r.shots.length} shots, ${r.clips.length} scenes to draw`);
  if (r.seconds < 50) throw new Error(`the Reel would be ${r.seconds.toFixed(1)} s; the minimum is 50 s. Add words to the script`);
  if (r.seconds > 65) log("warning: longer than the 50-65 s target");

  if (preview) {
    if (!r.clips.length) throw new Error("every shot is footage, so there are no animated scenes to preview; run the full build");
    const tmp = mkdtempSync(join(work, "preview-")), sheet = join(out, "preview.jpg");
    try {
      (await stills(r.clips, p.theme)).forEach((b, i) => writeFileSync(join(tmp, `${String(i).padStart(3, "0")}.jpg`), b));
      run("ffmpeg", ["-v", "error", "-y", "-i", join(tmp, "%03d.jpg"), "-vf", `tile=9x${Math.ceil(r.clips.length / 3)}:padding=6`, "-frames:v", "1", "-update", "1", sheet]);
    } finally { rmSync(tmp, { recursive: true, force: true }); }
    return { preview: sheet };
  }

  // Sound and captions are quick, so their problems show up before the slow drawing starts.
  let bed = p.music?.file && resolve(base, p.music.file);
  if (!bed && p.music !== false) music(bed = join(work, "music.wav"), { seconds: r.seconds, bpm: p.music?.bpm ?? +(/(\d+)(?:-\d+)? BPM/.exec(t.music)?.[1] ?? 100), quiet: r.quiet, scratch: r.scratch });
  const sound = build({ voice: n.voice, preset: p.voice?.preset ?? t.voice.preset, music: bed || undefined, amb: p.ambience ?? "none", cues: r.sfx, tail: r.seconds - duration(n.voice), denoise: p.voice?.denoise, out: join(work, "audio") });
  log(`sound: ${sound.lufs} LUFS, peak ${sound.peak} dBTP`);
  const cap = buildAss(r.words, t, { style: p.captions?.style, hook: p.hook?.text, hookEnd: p.hook?.until ?? 3, places: r.places, emphasis: p.captions?.emphasis ?? [] });
  writeFileSync(join(work, "captions.ass"), cap.ass); writeFileSync(join(out, "captions.srt"), cap.srt);

  const files = await renderClips(r.clips, p.theme, join(work, "clips"), { log });
  const shots = r.shots.map(s => ({ ...s, clips: s.clips.map(c => (c.file ? resolve(base, c.file) : files[c.clip])) }));
  const drawn = shots.every((_, i) => r.shots[i].clips.every(c => !c.file)); // scenes are already in the theme's colours
  const res = assemble({ theme: p.theme, audio: join(work, "audio/master.wav"), captions: join(work, "captions.ass"), grade: !drawn, grain: false, shots }, { base, out: join(out, "reel.mp4"), log });
  run("ffmpeg", ["-v", "error", "-y", "-ss", "0.4", "-i", join(out, "reel.mp4"), "-frames:v", "1", "-update", "1", "-q:v", "2", join(out, "reel-cover.jpg")]);
  return res;
}

if (isMain(import.meta.url)) {
  const a = args(process.argv.slice(2), { out: 1, preview: "flag", scenes: "flag" });
  if (a.scenes) {
    console.log('3D animation, only for projects with "look": "animated":');
    for (const [k, s] of Object.entries(SCENES)) console.log(`${k.padEnd(14)} ${s.about}${s.cues ? `; cues: ${Object.keys(s.cues).join(", ")}` : ""}${s.options ? `; options: ${s.options.join(", ")}` : ""}`);
  } else {
    if (!a._[0]) fail("usage: make-reel.mjs project.json [--out folder] [--preview] | --scenes");
    try {
      const out = ensureDir(resolve(a.out ?? "output/made-reel")), res = await makeReel(JSON.parse(readFileSync(a._[0], "utf8")), { base: dirname(resolve(a._[0])), out, preview: a.preview });
      if (res.preview) console.log(`look at ${res.preview}: three moments from every scene, in order`);
      else {
        console.log(`rendered ${join(out, "reel.mp4")}: ${res.seconds.toFixed(2)} s, with reel-cover.jpg and captions.srt`);
        if (res.problems.length) fail(`not ready to post:\n- ${res.problems.join("\n- ")}`);
        console.log(`next: node tools/qc.mjs ${join(out, "reel.mp4")}, then watch it once with sound`);
      }
    } catch (e) { fail(e.message); }
  }
}
