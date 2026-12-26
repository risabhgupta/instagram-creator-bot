import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ROOT, duration } from "../tools/lib.mjs";
import { allLines, plan, validateProject } from "../tools/plan.mjs";
import { SCENES } from "../tools/scenes/catalog.mjs";
import { clipName, renderClips, stills } from "../tools/scenes.mjs";
import { music } from "../tools/music.mjs";
import { loudness } from "../tools/audio.mjs";
import { buildAss } from "../tools/captions.mjs";
import { theme } from "../tools/lib.mjs";

const project = () => JSON.parse(readFileSync(join(ROOT, "examples/reel.json"), "utf8"));
const speak = p => { let t = 0.1; const lines = allLines(p).map(l => { const w = l.text.split(" ").map(word => ({ word, start: +t.toFixed(3), end: +(t += 0.36).toFixed(3) })); t += 0.4; return w; }); return { seconds: t, lines }; };
const tmp = t => { const d = mkdtempSync(join(tmpdir(), "icb-")); t.after(() => rmSync(d, { recursive: true, force: true })); return d; };

test("the example project is valid and its plan adds up", () => {
  const p = project(); assert.deepEqual(validateProject(p), []);
  const n = speak(p), r = plan(p, n), sum = r.shots.reduce((a, s) => a + s.duration, 0);
  assert.ok(Math.abs(sum - r.seconds) < 1e-6 && r.seconds >= n.seconds && r.shots.every(s => s.duration >= 1));
  assert.ok(r.sfx.every(x => x.t >= 0 && x.t < r.seconds));
  const lock = r.clips.find(c => c.scene === "digits-lock"), shaky = r.words.find(w => w.word === "shaky,"), so = r.words.find(w => w.word === "Clearer");
  assert.ok(Math.abs(lock.cues.shake - (shaky.start - so.start)) < 1e-6, "a cue lands on its word");
  assert.equal(r.words.length, n.lines.flat().length);
});

test("project mistakes are named before anything renders", () => {
  const p = project(); p.beats[0].shots[0].scene = "nope"; p.beats[2].shots[0].cues = { off: "tested" }; p.beats[1].shots[1].at = undefined; p.beats[3].shots[0].file = "missing.mp4";
  const e = validateProject(p).join("\n");
  assert.match(e, /unknown scene "nope"/); assert.match(e, /no cue "off"/); assert.match(e, /which word it starts/); assert.match(e, /clip not found/);
  const q = project(); q.beats[2].shots[0].cues.on = "banana";
  assert.throws(() => plan(q, speak(q)), /"banana" is not spoken/);
});

test("animated scenes are refused unless the project asks for them", () => {
  const p = project(); delete p.look;
  assert.match(validateProject(p).join("\n"), /must look like real film/);
  for (const b of p.beats) for (const s of b.shots) for (const q of s.panels ?? [s]) { delete q.scene; delete q.cues; delete q.options; q.file = "package.json"; }
  assert.deepEqual(validateProject(p, ROOT), []);
  assert.equal(plan(p, speak(p)).clips.length, 0);
});

test("every scene draws, moves and takes the theme's colours", async () => {
  const clips = Object.entries(SCENES).map(([scene, s]) => ({ scene, d: 4, lead: 0, frames: 1, size: [1080, 1920], options: {}, cues: Object.fromEntries(Object.entries(s.cues ?? {}).map(([k, v]) => [k, v * 4])) }));
  const a = await stills(clips, "mono-signal", [0.3, 0.7], 108), b = await stills(clips.slice(0, 1), "aqua-current", [0.3], 108);
  clips.forEach((c, i) => { assert.ok(a[i * 2].length > 1500, `${c.scene} is blank`); assert.ok(!a[i * 2].equals(a[i * 2 + 1]), `${c.scene} does not move`); });
  assert.ok(!a[0].equals(b[0]));
});

test("a clip renders to length and is reused until it changes", async t => {
  const dir = tmp(t), c = { scene: "camera-eye", d: 0.5, lead: 0, frames: 15, size: [270, 480], options: {}, cues: {} }, log = [];
  const [f] = await renderClips([c, c], "mono-signal", dir, { log: x => log.push(x) }); await renderClips([c], "mono-signal", dir, { log: x => log.push(x) });
  assert.equal(log.length, 1); assert.ok(Math.abs(duration(f) - 0.5) < 0.05);
  assert.notEqual(clipName({ ...c, d: 0.6 }, "mono-signal"), clipName(c, "mono-signal"));
});

test("music drops out where the plan asks", t => {
  const d = tmp(t), a = join(d, "a.wav"), b = join(d, "b.wav");
  music(a, { seconds: 6 }); music(b, { seconds: 6, quiet: [[0, 6]] });
  assert.ok(Math.abs(duration(a) - 6) < 0.01 && Number.isFinite(loudness(a).lufs) && readFileSync(a).compare(readFileSync(b)) !== 0);
});

test("the hook uses as few lines as fit", () => {
  const hook = buildAss([{ word: "Hi", start: 4, end: 5 }], theme("mono-signal"), { hook: "It never *saw* the page" }).ass.split("\n").filter(l => l.includes(",Hook,,"));
  assert.equal(hook.length, 3);
});
