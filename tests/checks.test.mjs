import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, rmSync, symlinkSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ROOT, countWords, run, theme } from "../tools/lib.mjs";
import { buildAss } from "../tools/captions.mjs";
import { checkCaption } from "../tools/post-check.mjs";
import { analyse, prepare } from "../tools/script-check.mjs";
import { align, estimate, scriptWords, silences } from "../tools/words.mjs";
import { inspect } from "../tools/qc.mjs";
import { render, validateDeck } from "../tools/carousel.mjs";

const tmp = t => { const d = mkdtempSync(join(tmpdir(), "icb-")); t.after(() => rmSync(d, { recursive: true, force: true })); return d; };

test("tools run from a folder with spaces", t => {
  const d = join(tmp(t), "my bot");
  for (const x of ["tools", "design", "examples", "package.json"]) cpSync(join(ROOT, x), join(d, x), { recursive: true });
  symlinkSync(join(ROOT, "node_modules"), join(d, "node_modules"), "junction");
  const go = (...a) => spawnSync(process.execPath, a, { cwd: d, encoding: "utf8" });
  assert.match(go("tools/script-check.mjs", "examples/script.txt").stdout, /159 words/);
  for (const x of ["carousel", "audio", "captions", "reel", "words", "qc", "post-check"]) {
    const r = go(`tools/${x}.mjs`); assert.equal(r.status, 1, x); assert.match(r.stderr, /usage/, x);
  }
});

test("mistyped numbers are errors", () => {
  const r = spawnSync(process.execPath, [join(ROOT, "tools/script-check.mjs"), join(ROOT, "examples/script.txt"), "--wpm", "fast"], { encoding: "utf8" });
  assert.equal(r.status, 1); assert.match(r.stderr, /--wpm must be a number/);
});

test("Hindi is counted, split, captioned and laid out", () => {
  const hi = "आपका फ्रिज का दरवाज़ा झूठ बोलता। हाँ।";
  assert.equal(countWords(hi), 7);
  assert.equal(analyse(hi).sentences, 2);
  assert.equal(prepare("एक बात। [short pause] फिर।", "plain"), "एक बात।\n\nफिर।\n");
  const words = scriptWords(hi).map((word, i) => ({ word, start: i, end: i + 0.8 }));
  assert.match(buildAss(words, theme("type-poster")).ass, /\\fnBaloo 2 ExtraBold/);
  assert.match(buildAss([{ word: "₹500", start: 0, end: 1 }], theme("luminous-blue")).ass, /\\fnBaloo 2/);
  assert.throws(() => buildAss([{ word: "漢字", start: 0, end: 1 }], theme("meadow")), /no font can draw/);
  assert.match(validateDeck({ theme: "meadow", handle: "@a", slides: [{ layout: "cta", title: "漢" }, { layout: "cta", title: "ok" }] }).join(), /no theme font can draw 漢/);
});

test("transcripts are corrected to the script", () => {
  const heard = "Your fridge store is um lying you".split(" ").map((word, i) => ({ word, start: i, end: i + 0.5 }));
  const { words, match } = align(scriptWords("[curious] Your fridge door is lying to you."), heard);
  assert.deepEqual(words.map(w => w.word), ["Your", "fridge", "door", "is", "lying", "to", "you."]);
  assert.equal(words[2].start, 2); assert.equal(words[4].start, 5); assert.equal(words[6].start, 6);
  assert.ok(match > 0.6);
  assert.ok(align(scriptWords("Nothing here matches at all"), heard).match < 0.6);
  for (let i = 1; i < words.length; i++) assert.ok(words[i].start >= words[i - 1].start);
});

test("pauses are found under room noise and pin the phrases", t => {
  const f = join(tmp(t), "v.wav");
  // Tone bursts stand in for phrases: 0-1.0, 1.4-3.4, 3.8-4.8
  run("ffmpeg", ["-f", "lavfi", "-i", "aevalsrc='0.25*sin(2*PI*400*t)*(between(t,0,1)+between(t,1.4,3.4)+between(t,3.8,4.8))+0.006*(random(0)-0.5)':d=5:s=48000", f]);
  const gaps = silences(f);
  assert.deepEqual(gaps.slice(0, 2).map(g => [g.start.toFixed(1), g.end.toFixed(1)]), [["1.0", "1.4"], ["3.4", "3.8"]]);
  const r = estimate(scriptWords("One two. Three four five six. Seven eight."), gaps, 5);
  assert.ok(Math.abs(r.words[2].start - 1.4) < 0.05 && Math.abs(r.words[6].start - 3.8) < 0.05);
  assert.equal(estimate(scriptWords("No pauses here at all"), [], 3).words.at(-1).end, 3);
});

test("finished-file check finds a frozen shot under grain, black and silence", t => {
  const f = join(tmp(t), "bad.mp4");
  run("ffmpeg", ["-f", "lavfi", "-i", "color=teal:s=270x480:r=30:d=3.5", "-f", "lavfi", "-i", "color=black:s=270x480:r=30:d=0.5", "-f", "lavfi", "-i", "anullsrc=r=48000:d=4",
    "-filter_complex", "[0]noise=alls=5:allf=t[a];[a][1]concat=n=2:v=1,format=yuv420p[v]", "-map", "[v]", "-map", "2:a", "-c:a", "aac", f]);
  const bad = inspect(f).filter(r => !r.ok).map(r => r.name);
  for (const n of ["size", "length", "motion", "black frames", "loudness", "silent gaps"]) assert.ok(bad.includes(n), n);
});

test("caption check enforces the account rules", () => {
  const tags = Array.from({ length: 15 }, (_, i) => `#tag${i}`).join(" ");
  const ok = checkCaption(`Your fridge door is lying.\n\nSave this fridge storage map.\n\n${tags}`, { topic: "fridge storage" });
  assert.deepEqual([ok.errors, ok.warnings], [[], []]);
  assert.ok(ok.five.endsWith("#tag0 #tag1 #tag2 #tag3 #tag4"));
  assert.match(checkCaption("hi {{x}} #viral #a #A").errors.join(), /placeholders.*3 hashtags.*repeated.*spam/);
  assert.ok(checkCaption("x #फ्रिज", { tags: 1 }).errors.length === 0);
});

test("a single tall cover renders with its grid crop", async t => {
  const out = tmp(t);
  assert.deepEqual(await render({ theme: "clay-home", handle: "@a", size: "9:16", slides: [{ layout: "cover", title: "झूठ *lying*" }] }, { base: ".", out }), []);
  assert.match(run("ffprobe", ["-v", "error", "-show_entries", "stream=width,height", "-of", "csv=p=0", join(out, "grid-crop.jpg")]), /1080,1440/);
});
