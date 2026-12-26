#!/usr/bin/env node
// Check a voiceover script for speech, and prepare it for a TTS engine.
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { args, fail, theme } from "./lib.mjs";

const PAUSES = { "short pause": 0.3, pause: 0.6, "long pause": 1.0 };
const TAG = /\[([^\]]+)\]/g;
const countWords = s => (s.replace(TAG, " ").match(/[\p{L}\p{N}][\p{L}\p{N}'’.,:%-]*/gu) ?? []).length;

export function analyse(text, wpm = 155) {
  const errors = [], warnings = [];
  const words = countWords(text);
  let pauseTime = 0;
  const pauses = []; // where each explicit pause lands, in seconds
  for (const m of text.matchAll(TAG)) {
    const p = PAUSES[m[1].trim().toLowerCase()];
    if (!p) continue;
    pauses.push(countWords(text.slice(0, m.index)) / wpm * 60 + pauseTime);
    pauseTime += p;
  }
  const beats = text.split(/\n\s*\n/).filter(b => countWords(b)).length;
  const seconds = words / wpm * 60 + pauseTime + Math.max(0, beats - 1) * 0.2;
  if (seconds < 50) errors.push(`about ${seconds.toFixed(1)} s at ${wpm} wpm; the minimum is 50 s. Add story, not filler`);
  if (seconds > 65) warnings.push(`about ${seconds.toFixed(1)} s; the target is 50-65 s`);

  const plain = text.replace(TAG, " ").replace(/\s+/g, " ").trim();
  const sentences = plain.match(/[^.!?…]+(?:[.!?…]+(?=\s|$)|$|[.!?…]+)/g)?.map(s => s.trim()).filter(s => countWords(s)) ?? [];
  const lens = sentences.map(countWords);
  if (lens[0] > 10) warnings.push(`the first sentence has ${lens[0]} words; a hook should be done in about 3 s (8-10 words)`);
  if (/^(hi|hey|hello|welcome|in this video|today (we|i))\b/i.test(plain)) errors.push("opens with a greeting or intro; start on the hook");
  sentences.forEach((s, i) => { if (lens[i] > 20) warnings.push(`long for one breath (${lens[i]} words): "${s.slice(0, 60)}..."`); });
  for (let i = 2; i < lens.length; i++)
    if (Math.max(lens[i], lens[i - 1], lens[i - 2]) - Math.min(lens[i], lens[i - 1], lens[i - 2]) <= 1 && lens[i] > 4) {
      warnings.push(`three sentences in a row have the same length, which sounds robotic: "${sentences[i - 2].slice(0, 40)}..."`); break;
    }
  const symbols = plain.match(/[$€£₹%&@#°/]|\d[\d.,:]*/g);
  if (symbols) warnings.push(`write these the way they are spoken: ${[...new Set(symbols)].join(" ")}`);
  for (const at of [15, 32]) if (!pauses.some(p => Math.abs(p - at) <= 4)) warnings.push(`no [short pause] near ${at} s, where a re-hook should turn`);
  const tags = [...text.matchAll(TAG)].filter(m => !PAUSES[m[1].trim().toLowerCase()]).length;
  if (tags > 6) warnings.push(`${tags} delivery tags; more than about one per beat makes the read unstable`);
  return { words, seconds, sentences: sentences.length, pauses, errors, warnings };
}

/** tags = keep [tags] for engines that read them; plain = turn pauses into punctuation and drop the rest. */
export function prepare(text, mode) {
  if (mode === "tags") return text.trim() + "\n";
  return text
    .replace(/([.!?…,])?\s*\[(?:short pause|pause|long pause)\]\s*/gi, (_, p) => (p && p !== "," ? `${p}\n\n` : "... "))
    .replace(TAG, "").replace(/[ \t]+/g, " ").replace(/ ?\n ?/g, "\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname)) {
  const a = args(process.argv.slice(2), { theme: 1, wpm: 1, mode: 1, out: 1 });
  if (!a._[0]) fail("usage: script-check.mjs script.txt [--theme id | --wpm n] [--mode tags|plain --out file]");
  if (a.mode && !["tags", "plain"].includes(a.mode)) fail("--mode must be tags or plain");
  try {
    const text = readFileSync(a._[0], "utf8"), t = a.theme && theme(a.theme);
    const wpm = Number(a.wpm ?? t?.voice.wpm ?? 155);
    if (!(wpm > 60 && wpm < 260)) fail("--wpm must be between 60 and 260");
    const r = analyse(text, wpm);
    console.log(`${r.words} words, about ${r.seconds.toFixed(1)} s at ${wpm} wpm`);
    if (t) console.log(`voice direction (${t.name}): ${t.voice.direction}`);
    r.warnings.forEach(w => console.log(`warning: ${w}`));
    if (a.out) { writeFileSync(a.out, prepare(text, a.mode ?? "plain")); console.log(`wrote ${a.out}`); }
    if (r.errors.length) fail(r.errors.join("\nerror: "));
  } catch (e) { fail(e.message); }
}
