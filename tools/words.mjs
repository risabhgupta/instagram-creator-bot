#!/usr/bin/env node
// Get word timings for captions: correct a transcript against the script, or estimate from pauses.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { args, countWords, duration, ensureDir, fail, isMain } from "./lib.mjs";

/** Script words as they should appear on screen, without [tags]. */
export const scriptWords = text => text.replace(/\[[^\]]+\]/g, " ").split(/\s+/).filter(w => countWords(w));
const norm = s => s.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, "");

function similar(a, b) { // 0 = same, 1 = unrelated
  if (a === b) return 0;
  const d = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = d[0]; d[0] = i;
    for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = t; }
  }
  return d[b.length] / Math.max(a.length, b.length, 1);
}

/** Fill words that have no time by sharing the gap between their timed neighbours. */
function fill(words, times, end) {
  for (let i = 0; i < words.length; i++) {
    if (times[i]) continue;
    let j = i; while (j < words.length && !times[j]) j++;
    const a = i ? times[i - 1].end : 0, b = j < words.length ? times[j].start : Math.max(end, a);
    const w = words.slice(i, j).map(x => x.length + 2), sum = w.reduce((p, q) => p + q, 0);
    let t = a;
    for (let k = i; k < j; k++) { const n = t + (b - a) * w[k - i] / sum; times[k] = { start: t, end: n }; t = n; }
  }
  return words.map((word, i) => ({ word, start: +times[i].start.toFixed(3), end: +times[i].end.toFixed(3) }));
}

/** Script spelling with transcript timing. */
export function align(script, heard) {
  const A = script.map(norm), B = heard.map(h => norm(h.word)), n = A.length, m = B.length;
  const c = Array.from({ length: n + 1 }, (_, i) => Float64Array.from({ length: m + 1 }, (_, j) => (i ? (j ? 0 : i) : j)));
  const sub = (i, j) => 1.6 * similar(A[i - 1], B[j - 1]);
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) c[i][j] = Math.min(c[i - 1][j - 1] + sub(i, j), c[i - 1][j] + 1, c[i][j - 1] + 1);
  const times = Array(n).fill(null); let i = n, j = m, matched = 0;
  while (i && j) {
    if (Math.abs(c[i][j] - c[i - 1][j - 1] - sub(i, j)) < 1e-9) { times[i - 1] = { start: heard[j - 1].start, end: heard[j - 1].end }; if (A[i - 1] === B[j - 1]) matched++; i--; j--; }
    else if (Math.abs(c[i][j] - c[i - 1][j] - 1) < 1e-9) i--; else j--;
  }
  return { words: fill(script, times, heard.at(-1).end), match: matched / n };
}

/** Pauses, judged against this recording's own noise floor rather than a fixed level. */
export function silences(file) {
  const r = spawnSync("ffmpeg", ["-v", "error", "-i", file, "-af", "highpass=f=120,lowpass=f=3800", "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], { maxBuffer: 1 << 28 });
  if (r.status !== 0) throw new Error(`cannot read ${file}: ${String(r.stderr).trim()}`);
  const step = 160, n = Math.floor(r.stdout.length / 2 / step), db = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    let e = 0;
    for (let k = 0; k < step; k++) e += r.stdout.readInt16LE((i * step + k) * 2) ** 2;
    db[i] = Math.max(-75, 10 * Math.log10(e / step / 32768 ** 2 + 1e-12));
  }
  const smooth = db.map((_, i) => (db[Math.max(0, i - 1)] + db[i] + db[Math.min(n - 1, i + 1)]) / 3), sorted = Float64Array.from(smooth).sort();
  const floor = sorted[Math.floor(n * 0.04)], loud = sorted[Math.floor(n * 0.9)];
  if (loud - floor < 8) return []; // no clear difference between speech and background
  const limit = floor + Math.min(12, (loud - floor) * 0.3), out = [];
  for (let i = 0; i < n; i++) {
    if (smooth[i] > limit) continue;
    let j = i; while (j < n && smooth[j] <= limit) j++;
    if (j - i >= 11 || i === 0 || j === n) out.push({ start: i / 100, end: j / 100 });
    i = j;
  }
  return out;
}

/** No transcript: spread words over the speech, then pin phrase ends to the real pauses. */
export function estimate(script, gaps, total) {
  gaps = gaps.map(g => ({ start: g.start, end: Math.min(g.end, total) }));
  const from = gaps[0]?.start < 0.05 ? gaps[0].end : 0, to = gaps.at(-1)?.end >= total - 0.05 ? gaps.at(-1).start : total;
  const inner = gaps.filter(g => g.start > from && g.end < to);
  const speech = t => t - from - inner.reduce((s, g) => s + Math.max(0, Math.min(t, g.end) - g.start), 0);
  const size = script.map(w => [...norm(w)].length + 1.5), sum = size.reduce((a, b) => a + b, 0), rate = speech(to) / sum;
  const ends = []; let acc = 0;
  script.forEach((w, i) => { acc += size[i]; if (i < script.length - 1 && /[.!?…।,;:—–]["'”’)]*$/.test(w)) ends.push({ i, at: acc * rate, hard: /[.!?…।]["'”’)]*$/.test(w) }); });
  // Choose which pauses are phrase ends by how well each stretch between pins fits the expected pace.
  // Working stretch by stretch stops one slow sentence from shifting everything after it.
  const P = [{ at: 0 }, ...ends, { at: sum * rate }], G = [{ pos: 0 }, ...inner.map(g => ({ pos: speech(g.start), len: g.end - g.start })), { pos: speech(to) }];
  const skipP = [0], skipG = [0]; // running cost of leaving a phrase end or a pause unmatched
  P.forEach((p, i) => (skipP[i + 1] = skipP[i] + (i && i < P.length - 1 ? (p.hard ? 0.5 : 0.12) : 0)));
  G.forEach((g, j) => (skipG[j + 1] = skipG[j] + (g.len ? Math.min(0.9, g.len * 1.6) : 0)));
  const best = P.map(() => Array(G.length).fill(Infinity)), back = P.map(() => Array(G.length)); best[0][0] = 0;
  for (let i = 1; i < P.length; i++) for (let j = 1; j < G.length; j++) {
    if ((i === P.length - 1) !== (j === G.length - 1)) continue;
    for (let x = Math.max(0, i - 12); x < i; x++) for (let y = Math.max(0, j - 14); y < j; y++) {
      if (best[x][y] === Infinity) continue;
      const want = P[i].at - P[x].at, got = G[j].pos - G[y].pos;
      const c = best[x][y] + 2 * Math.abs(want - got) / Math.sqrt(want + 0.2) + skipP[i] - skipP[x + 1] + skipG[j] - skipG[y + 1];
      if (c < best[i][j]) { best[i][j] = c; back[i][j] = [x, y]; }
    }
  }
  const pins = [];
  for (let k = back[P.length - 1][G.length - 1]; k && k[0]; k = back[k[0]][k[1]]) pins.unshift({ i: P[k[0]].i, g: inner[k[1] - 1] });
  const out = []; let w = 0, t = from;
  for (const p of [...pins, { i: script.length - 1, g: { start: to, end: to } }]) {
    const part = size.slice(w, p.i + 1), total2 = part.reduce((a, b) => a + b, 0), span = p.g.start - t;
    part.forEach((x, k) => { const e = t + span * x / total2; out.push({ word: script[w + k], start: +t.toFixed(3), end: +e.toFixed(3) }); t = e; });
    w = p.i + 1; t = p.g.end;
  }
  return { words: out, pinned: pins.length, phrases: ends.length };
}

if (isMain(import.meta.url)) {
  const a = args(process.argv.slice(2), { voice: 1, heard: 1, out: 1 });
  if (!a._[0] || !a.voice === !a.heard) fail("usage: words.mjs script.txt (--heard transcript.json | --voice voiceover.wav) [--out words.json]");
  try {
    const script = scriptWords(readFileSync(a._[0], "utf8")), out = a.out ?? "output/words.json";
    if (!script.length) throw new Error("the script has no words");
    let r;
    if (a.heard) {
      const heard = JSON.parse(readFileSync(a.heard, "utf8"));
      if (!heard.length) throw new Error("the transcript is empty");
      r = align(script, heard);
      console.log(`${Math.round(r.match * 100)}% of script words were heard exactly`);
      if (r.match < 0.6) throw new Error("the recording does not match this script; check that both are the final versions");
    } else {
      r = estimate(script, silences(a.voice), duration(a.voice));
      if (r.pinned < r.phrases / 2) console.log("warning: few clear pauses were found, so timing may drift; use --heard");
      console.log(`estimated from pauses: ${r.pinned} of ${r.phrases} phrase ends pinned. Good for drafts; use --heard for the final cut`);
    }
    ensureDir(dirname(resolve(out))); writeFileSync(out, JSON.stringify(r.words, null, 1));
    console.log(`ok: ${r.words.length} words in ${out}`);
  } catch (e) { fail(e.message); }
}
