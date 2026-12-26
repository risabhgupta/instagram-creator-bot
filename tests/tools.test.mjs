import { test } from "node:test";
import assert from "node:assert/strict";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { AMBIENCE } from "../tools/synth.mjs";
import { DESIGN, ROOT, contrast, font, run, theme } from "../tools/lib.mjs";
import { STYLES, buildAss, checkWords, group } from "../tools/captions.mjs";
import { VOICE, build } from "../tools/audio.mjs";
import { analyse, prepare } from "../tools/script-check.mjs";
import { render, validateDeck } from "../tools/carousel.mjs";
import { assemble, validateReel } from "../tools/reel.mjs";

const tmp = t => { const d = mkdtempSync(join(tmpdir(), "icb-")); t.after(() => rmSync(d, { recursive: true, force: true })); return d; };
const deck = JSON.parse(readFileSync(join(ROOT, "examples/deck.json"), "utf8"));
const script = readFileSync(join(ROOT, "examples/script.txt"), "utf8");
const words = "Your fridge door is lying to you. Milk goes at the back.".split(" ").map((word, i) => ({ word, start: i * 0.4, end: i * 0.4 + 0.35 }));

test("every theme is complete and readable", () => {
  for (const id of Object.keys(DESIGN.themes)) {
    const t = theme(id), p = t.palette;
    assert.ok(contrast(p.ink, p.bg) >= 4.5 && contrast(p.ink, p.surface) >= 4.5, `${id} body text`);
    assert.ok(contrast(p.accent_ink, p.accent) >= 4.5, `${id} accent text`);
    assert.ok(contrast(p.accent, p.bg) >= 3, `${id} display accent`);
    assert.ok(VOICE[t.voice.preset] && STYLES[t.captions], id);
    assert.ok(t.ambience === "none" || AMBIENCE.includes(t.ambience), id);
  }
});

test("script check accepts the example and rejects weak scripts", () => {
  assert.deepEqual(analyse(script).errors, []);
  assert.deepEqual(analyse(script).warnings, []);
  assert.match(analyse("Hey guys, welcome back.").errors.join(), /minimum is 50 s[\s\S]*greeting/);
  assert.match(analyse("It costs $40 today.").warnings.join(), /\$/);
});

test("plain mode removes every tag but keeps the pause", () => {
  const out = prepare("[curious] One thing. [short pause] Then, [pause] another.", "plain");
  assert.equal(out, "One thing.\n\nThen... another.\n");
});

test("captions keep order, hide behind the hook and escape markup", () => {
  const r = buildAss(words, theme("aqua-current"), { hook: "Your door is *lying*", hookEnd: 2.6 });
  const caps = r.ass.split("\n").filter(l => l.includes(",Cap,,"));
  assert.ok(caps.every(l => l.split(",")[1] >= "0:00:02.60"));
  assert.match(r.srt, /Your fridge door/);
  assert.ok(!buildAss([{ word: "{\\b1}hi", start: 0, end: 1 }], theme("meadow")).ass.includes("b1}hi"));
  assert.throws(() => checkWords([{ word: "a", start: 2, end: 3 }, { word: "b", start: 1, end: 2 }]), /before/);
  const g = group(words, 3);
  for (let i = 1; i < g.length; i++) assert.ok(g[i].start === g[i - 1].end || g[i].start - g[i - 1].end >= 0.07);
});

test("deck validation names the slide", () => {
  assert.deepEqual(validateDeck(deck), []);
  const e = validateDeck({ handle: "@a", slides: [{ layout: "nope", title: "x" }, { layout: "photo", title: "x", image: "missing.jpg" }] }).join();
  assert.match(e, /theme must be one of/); assert.match(e, /slide 1: unknown layout/); assert.match(e, /slide 2: image not found/);
});

test("carousel renders cleanly and reports copy that cannot fit", async t => {
  const out = tmp(t);
  assert.deepEqual(await render({ ...deck, slides: deck.slides.slice(0, 3) }, { base: ".", out }), []);
  assert.match(run("ffprobe", ["-v", "error", "-show_entries", "stream=width,height", "-of", "csv=p=0", join(out, "slide-01.jpg")]), /1080,1350/);
  const long = { handle: "@a", slides: [{ layout: "statement", title: "Donaudampfschifffahrtsgesellschaftskapitänsmütze" }, { layout: "cta", title: "ok" }] };
  assert.match((await render(long, { base: ".", out, themeId: "type-poster" })).join(), /slide 1: .*(wide|margins)/);
});

test("audio lands on target, ducks music and rejects silence", t => {
  const d = tmp(t), voice = join(d, "v.wav"), music = join(d, "m.wav");
  // Speech-like bursts from 0-3 s, then nothing, so music should come back up.
  run("ffmpeg", ["-f", "lavfi", "-i", "aevalsrc='0.3*sin(2*PI*180*t)*(0.6+0.4*sin(2*PI*4*t))*lt(t,3)+0.0001*sin(900*t)':d=7:s=48000", voice]);
  run("ffmpeg", ["-f", "lavfi", "-i", "sine=f=330:d=3:r=48000", music]);
  const r = build({ voice, preset: "clear", music, amb: "rain", cues: [{ t: 1, type: "riser" }, { t: 1, type: "hit" }], out: d });
  assert.ok(Math.abs(r.lufs + 14) <= 1 && r.peak <= -1, `${r.lufs} LUFS, ${r.peak} dBTP`);
  const rms = (a, b) => +/mean_volume: (-?[\d.]+)/.exec(run("ffmpeg", ["-ss", a, "-t", b, "-i", join(d, "music.wav"), "-af", "volumedetect", "-f", "null", "-"]))[1];
  assert.ok(rms("5", "1") - rms("1.5", "1") >= 4, "music should drop under speech");
  assert.throws(() => build({ voice, preset: "clear", cues: [{ t: 99, type: "pop" }], out: d }), /outside/);
  run("ffmpeg", ["-y", "-f", "lavfi", "-i", "anullsrc=d=2", voice]);
  assert.throws(() => build({ voice, preset: "clear", out: d }), /silent/);
});

test("reel keeps its timeline across transitions and catches a frozen shot", t => {
  const d = tmp(t);
  run("ffmpeg", ["-f", "lavfi", "-i", "testsrc2=s=270x480:r=30:d=5", join(d, "move.mp4")]);
  run("ffmpeg", ["-f", "lavfi", "-i", "color=c=teal:s=270x480:r=30:d=5", join(d, "still.mp4")]);
  const shot = (layout, clips, transition, duration = 1) => ({ layout, clips, transition, duration });
  const go = shots => assemble({ theme: "meadow", shots }, { base: d, out: join(d, "r.mp4"), draft: true, log() {} });
  const ok = go([shot("full", ["move.mp4"], "whip"), shot("split", ["move.mp4", "move.mp4"], "cut"), shot("wipe", ["move.mp4", "still.mp4"])]);
  assert.ok(Math.abs(ok.seconds - 3) < 0.1, `${ok.seconds} s`);
  assert.deepEqual(ok.problems, []);
  assert.match(go([shot("full", ["move.mp4"], "cut"), shot("full", ["still.mp4"], "cut", 3.5)]).problems.join(), /nothing moves/);
  assert.throws(() => assemble({ theme: "meadow", shots: [shot("full", ["move.mp4"])] }, { base: d, out: join(d, "x.mp4") }), /minimum is 50 s/);
  assert.match(validateReel({ shots: [shot("pip", ["move.mp4"])] }, d).errs.join(), /needs 2/);
});

test("captions and hooks sit in the true centre and never leave a hole", t => {
  const d = tmp(t), fonts = join(d, "fonts"); mkdirSync(fonts);
  const words = "Send this to the friend who writes passwords on paper".split(" ").map((word, i) => ({ word, start: 1 + i * 0.4, end: 1.3 + i * 0.4 }));
  for (const [style, theme_] of [["editorial", "mono-signal"], ["pop", "type-poster"], ["karaoke", "clay-home"]]) {
    const th = theme(theme_), { ass } = buildAss(words, th, { style, hook: "It never *saw* the page", hookEnd: 1 }), f = join(d, `${style}.ass`); writeFileSync(f, ass);
    for (const k of [th.fonts.display, th.fonts.body]) copyFileSync(font(k).path, join(fonts, basename(font(k).path)));
    for (const at of [0.5, 1.5, 2.3, 3.1, 4.1]) {
      const o = spawnSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i", "color=black:s=1080x1920:r=10:d=6", "-vf", `ass=${f}:fontsdir=${fonts},select='eq(n,${Math.round(at * 10)})',format=gray`, "-frames:v", "1", "-f", "rawvideo", "-"], { maxBuffer: 1 << 24 }).stdout;
      let a = 1080, b = 0; o.forEach((v, k) => { if (v > 60) { a = Math.min(a, k % 1080); b = Math.max(b, k % 1080); } });
      assert.ok(b > a, `${style} at ${at}: no text`); assert.ok(Math.abs((a + b) / 2 - 540) <= 12, `${style} at ${at}: centre is ${(a + b) / 2}`);
      assert.ok(a >= 80 && b <= 1000);
    }
  }
  assert.throws(() => buildAss(words, theme("mono-signal"), { places: [{ start: 0, end: 9, y: 1700 }] }), /safe area/);
});
