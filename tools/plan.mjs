// Turn a Reel project plus its narration timing into shots, clips, captions placement and sound cues.
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { DESIGN, countWords } from "./lib.mjs";
import { LAYOUTS, TRANSITIONS, isStill } from "./reel.mjs";
import { SFX } from "./synth.mjs";
import { SCENES } from "./scenes/catalog.mjs";

const FPS = 30, LEAD = 0.07, EXTRA = 11, TAIL = 0.55; // cut just before the word; spare frames cover the transition
const SIZE = { full: [1080, 1920], split: [1080, 954], strips: [1080, 632], wipe: [1080, 1920], pip: [1080, 1920] };
const bare = s => s.toLowerCase().replace(/’/g, "'").replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{M}\p{N}]+$/gu, "");
const panels = s => s.panels ?? [s];

/** Errors a person can act on, before anything slow starts. */
export function validateProject(p, base = ".") {
  const errs = [], ids = new Set();
  if (!DESIGN.themes[p.theme]) errs.push(`theme must be one of ${Object.keys(DESIGN.themes).join(", ")}`);
  if (p.look && !["film", "animated"].includes(p.look)) errs.push('look must be "film" (the default) or "animated"');
  if (!p.beats?.length) return [...errs, "beats are required"];
  if (p.voice?.file && !existsSync(resolve(base, p.voice.file))) errs.push(`voice file not found: ${p.voice.file}`);
  p.beats.forEach((b, i) => {
    const at = `beat ${i + 1}${b.id ? ` (${b.id})` : ""}`;
    if (!b.id || ids.has(b.id)) errs.push(`${at}: needs its own id`); ids.add(b.id);
    if (!b.lines?.length || b.lines.some(l => !countWords(l.text ?? l))) errs.push(`${at}: every beat needs spoken lines`);
    if (!b.shots?.length) return errs.push(`${at}: needs at least one shot`);
    b.shots.forEach((s, k) => {
      const w = `${at}, shot ${k + 1}`, layout = s.layout ?? "full";
      if (!LAYOUTS[layout]) return errs.push(`${w}: unknown layout "${layout}"`);
      if (panels(s).length !== LAYOUTS[layout]) errs.push(`${w}: layout "${layout}" needs ${LAYOUTS[layout]} panel(s)`);
      if (!((s.transition ?? "cut") in TRANSITIONS)) errs.push(`${w}: unknown transition "${s.transition}"`);
      if (p.look !== "animated") {
        if (layout !== "full") errs.push(`${w}: film Reels fill the frame with one continuous scene; use layout "full", not "${layout}"`);
        if (!["cut", "fade"].includes(s.transition ?? "cut")) errs.push(`${w}: "${s.transition}" looks like a slideshow; film Reels use "cut" or "fade"`);
      }
      if (k && !s.at) errs.push(`${w}: say which word it starts "at"`);
      for (const q of panels(s)) {
        if (q.file) { if (!existsSync(resolve(base, q.file))) errs.push(`${w}: clip not found: ${q.file}`); else if (isStill(q.file)) errs.push(`${w}: ${q.file} is a picture; Reels need moving video`); continue; }
        const c = SCENES[q.scene];
        if (c && p.look !== "animated") { errs.push(`${w}: "${q.scene}" is 3D animation, and Reels must look like real film. Give a "file" with real or photorealistic footage, or set "look": "animated" if the owner asked for animation`); continue; }
        if (!c) { errs.push(`${w}: unknown scene "${q.scene}". Choose: ${Object.keys(SCENES).join(", ")}, or give a "file"`); continue; }
        for (const n of Object.keys(q.cues ?? {})) if (!(n in (c.cues ?? {}))) errs.push(`${w}: ${q.scene} has no cue "${n}"`);
        for (const n of Object.keys(q.options ?? {})) if (!c.options?.includes(n)) errs.push(`${w}: ${q.scene} has no option "${n}"`);
      }
    });
    for (const x of b.sfx ?? []) if (!SFX[x.type]) errs.push(`${at}: unknown sound "${x.type}". Choose: ${Object.keys(SFX).join(", ")}`);
  });
  return errs;
}

export const allLines = p => p.beats.flatMap(b => b.lines.map(l => (typeof l === "string" ? { text: l } : l)));

export function plan(p, narration) {
  if (allLines(p).length !== narration.lines.length) throw new Error("the narration does not match the script; make it again");
  let n = 0;
  const beats = p.beats.map(b => { const lines = narration.lines.slice(n, n += b.lines.length); return { ...b, words: lines.flat(), start: lines[0][0].start }; });
  const words = beats.flatMap(b => b.words), end = narration.seconds + (p.tail ?? TAIL);
  // "word" is its first use in the beat, "word#2" the second; a number is seconds into the beat.
  const when = (b, ref) => {
    if (typeof ref === "number") return b.start + ref;
    const [w, k = 1] = String(ref).split("#"), hits = b.words.filter(x => bare(x.word) === bare(w));
    if (!hits[k - 1]) throw new Error(`beat "${b.id}": the word "${ref}" is not spoken there`);
    return hits[k - 1].start;
  };
  const flat = beats.flatMap((b, i) => b.shots.map((s, k) => ({ b, s, anchor: k || s.at ? when(b, s.at) : i ? b.start : 0 })));
  let prev = -FPS;
  for (const x of flat) { x.from = x === flat[0] ? 0 : Math.max(prev + FPS, Math.round((x.anchor - LEAD) * FPS)); prev = x.from; } // no shot under a second
  const total = Math.round(end * FPS), clips = [], shots = [], places = [], sfx = [], scratch = [];
  flat.forEach((x, i) => {
    const { b, s } = x, last = i === flat.length - 1, frames = (last ? total : flat[i + 1].from) - x.from, layout = s.layout ?? "full";
    if (frames < FPS) throw new Error(`beat "${b.id}": its last shot is under a second; drop a shot or add words`);
    const start = x.from / FPS, zero = i ? Math.max(x.anchor, start) : 0, d = start + frames / FPS - zero, shot = { layout, duration: frames / FPS, transition: s.transition ?? "cut", clips: [], from: [] };
    for (const q of panels(s)) {
      if (q.file) { shot.clips.push({ file: q.file }); shot.from.push(q.from ?? 0); continue; }
      const c = SCENES[q.scene], cues = {}, o = q.options ?? {};
      for (const [name, share] of Object.entries(c.cues ?? {})) cues[name] = q.cues?.[name] !== undefined ? when(b, q.cues[name]) - zero : share * d;
      shot.clips.push({ clip: clips.length }); shot.from.push(0);
      clips.push({ scene: q.scene, cues, options: o, d: +d.toFixed(4), lead: +(zero - start).toFixed(4), frames: frames + (last ? 0 : EXTRA), size: SIZE[layout] });
      if (layout === "full" && s.sounds !== false) for (const [t, type, gain] of c.sounds?.(cues, d, o) ?? []) if (t < d) sfx.push({ t: zero + t, type, gain });
      if (c.scratch) { const [u, v] = c.scratch(cues); scratch.push([zero + u, Math.min(zero + v, start + frames / FPS)]); }
    }
    if (i && TRANSITIONS[flat[i - 1].s.transition ?? "cut"]) sfx.push({ t: start + 0.1, type: "whoosh", gain: -6 });
    if (s.caption) places.push({ start: s.caption.from !== undefined ? when(b, s.caption.from) - 0.1 : start, end: start + frames / FPS, x: s.caption.x, y: s.caption.y });
    shots.push(shot);
  });
  beats.forEach(b => (b.sfx ?? []).forEach(x => sfx.push({ t: when(b, x.at ?? 0) + (x.offset ?? 0), type: x.type, gain: x.gain ?? -3 })));
  const seconds = total / FPS, quiet = beats.flatMap((b, i) => (b.music === "quiet" ? [[b.start - 0.25, (beats[i + 1]?.start ?? seconds) - 0.05]] : []));
  return { words, shots, clips, places, scratch, quiet, seconds, sfx: sfx.map(x => ({ ...x, t: +Math.min(Math.max(0, x.t), seconds - 0.05).toFixed(3) })).sort((a, b) => a.t - b.t) };
}
