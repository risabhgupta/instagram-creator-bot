#!/usr/bin/env node
// Turn word timestamps into animated, themed ASS captions plus an SRT sidecar.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { DESIGN, args, contrast, ensureDir, fail, font, isMain, missing, num, parseFont, theme } from "./lib.mjs";

// Bottom 35% of the frame can sit under Instagram's UI, so captions end above y=1248.
// Text is centred on the frame itself, so it is narrowed evenly to stay clear of the buttons on the right.
const LEFT = 90, RIGHT = 900, CX = 540, TOP = 250, BOTTOM = 1440, BASE_Y = 1230, LEAD = 1.12;
const room = x => 2 * Math.min(x - LEFT, RIGHT - x);
export const STYLES = {
  pop: { words: 3, em: 128, min: 56, lines: 2, upper: true },
  karaoke: { words: 7, em: 72, min: 48, lines: 2 },
  editorial: { words: 6, em: 82, min: 52, lines: 2 },
};

const cs = t => Math.round(t * 100);
const stamp = c => `${Math.floor(c / 360000)}:${String(Math.floor(c / 6000) % 60).padStart(2, "0")}:${String(Math.floor(c / 100) % 60).padStart(2, "0")}.${String(c % 100).padStart(2, "0")}`;
const srtStamp = t => new Date(Math.round(t * 1000)).toISOString().slice(11, 23).replace(".", ",");
const ass = hex => `&H${hex.slice(5, 7)}${hex.slice(3, 5)}${hex.slice(1, 3)}&`.toUpperCase().replace("&H", "&H00");
const clean = s => s.replace(/[{}\\]/g, "").trim();

export function loadFont(key) {
  const f = font(key), o = parseFont(key);
  const names = o.names.windows ?? o.names, os2 = o.tables.os2;
  return {
    path: f.path, family: names.fontFamily.en, bold: /bold/i.test(names.fontSubfamily.en),
    width: (s, em) => o.getAdvanceWidth(s, em),
    // ASS sizes are line height (usWinAscent + usWinDescent), not em size.
    fs: em => Math.round(em * (os2.usWinAscent + os2.usWinDescent) / o.unitsPerEm),
  };
}

/** The first given font that can draw the whole text, else the Devanagari and ₹ capable fallback. */
export function fontFor(text, keys) {
  const all = [...keys, DESIGN.fallback_font], key = all.find(k => !missing(k, text).length);
  if (!key) throw new Error(`no font can draw ${missing(all.at(-1), text).join(" ")} in "${text}"; remove it from the caption`);
  return loadFont(key);
}

/** Best split into at most `lines` lines: least-wide longest line. Returns arrays of word indexes. */
export function wrap(words, width, lines) {
  let best = [words.map((_, i) => i)], w = width(words.join(" "));
  const go = (from, left, acc) => {
    if (left === 1) {
      const c = [...acc, words.slice(from).map((_, i) => i + from)];
      const m = Math.max(...c.map(l => width(l.map(i => words[i]).join(" "))));
      if (m < w - 1) { best = c; w = m; }
      return;
    }
    for (let i = from + 1; i <= words.length - left + 1; i++) go(i, left - 1, [...acc, words.slice(from, i).map((_, k) => k + from)]);
  };
  for (let n = 2; n <= Math.min(lines, words.length); n++) go(0, n, []);
  return { lines: best, w };
}

function layout(words, f, st, max = room(CX)) {
  for (let em = st.em; em >= st.min; em -= 4) {
    const one = f.width(words.join(" "), em);
    if (one <= max) return { em, lines: [words.map((_, i) => i)] };
    for (let n = 2; n <= st.lines; n++) {
      const r = wrap(words, s => f.width(s, em), n);
      if (r.w <= max) return { em, lines: r.lines };
    }
  }
  throw new Error(`caption is too wide even at the smallest size: "${words.join(" ")}"`);
}

export function group(words, max) {
  const cues = []; let cur = [];
  words.forEach((w, i) => {
    cur.push(w);
    const next = words[i + 1];
    if (!next || cur.length >= max || /[.!?…।,;:]$/.test(w.word) || next.start - w.end > 0.45) { cues.push(cur); cur = []; }
  });
  return cues.map((c, i) => {
    const next = cues[i + 1]?.[0].start ?? Infinity, end = c.at(-1).end;
    return { words: c, start: c[0].start, end: next - end < 0.35 ? next : end + 0.25 }; // no one-frame gaps
  });
}

export function checkWords(words) {
  if (!Array.isArray(words) || !words.length) throw new Error("words must be a non-empty array of {word, start, end}");
  words.forEach((w, i) => {
    if (typeof w.word !== "string" || !clean(w.word) || !(w.start >= 0) || !(w.end >= w.start)) throw new Error(`word ${i + 1} is invalid: ${JSON.stringify(w)}`);
    if (i && w.start < words[i - 1].start) throw new Error(`word ${i + 1} ("${w.word}") starts before the previous word`);
  });
  return words.map(w => ({ ...w, word: clean(w.word) }));
}

export function buildAss(input, t, { style, hook, hookEnd = 2.6, places = [], emphasis = [] } = {}) {
  const words = checkWords(input), st = STYLES[style ??= t.captions];
  if (!st) throw new Error(`unknown caption style "${style}". Choose: ${Object.keys(STYLES).join(", ")}`);
  const { display, body: text } = t.fonts, order = [style === "karaoke" ? text : display];
  const disp = loadFont(display), body = loadFont(order[0]);
  // The highlight must read against a black outline on any footage.
  const p = t.palette, hi = t.caption_highlight ?? [p.accent, p.second, p.surface].find(c => contrast(c, "#000000") >= 8 && contrast(c, "#ffffff") > 1.25) ?? "#FFD84D";
  const caseOf = s => (st.upper ? s.toUpperCase() : s), keys = new Set(emphasis.map(e => e.toLowerCase()));
  const bare = s => s.toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{M}\p{N}]+$/gu, "");
  const styleLine = (n, f, em, o, sh) => `Style: ${n},${f.family},${f.fs(em)},&H00FFFFFF,&H00FFFFFF,&H00101010,&H78000000,${f.bold ? -1 : 0},0,0,0,100,100,0,0,1,${o},${sh},2,${LEFT},${1080 - RIGHT},0,1`;
  const ev = [];
  const add = (layer, a, b, s, text) => b > a && ev.push(`Dialogue: ${layer},${stamp(a)},${stamp(b)},${s},,0,0,0,,${text}`);

  if (hook) {
    const hw = clean(hook).split(/\s+/), marks = [];
    let on = false;
    for (const w of hw) { const stars = (w.match(/\*/g) ?? []).length; marks.push(on || stars > 0); if (stars % 2) on = !on; }
    const txt = hw.map(w => caseOf(w.replace(/\*/g, ""))), hf = fontFor(txt.join(" "), [display]), l = layout(txt, hf, { em: 168, min: 72, lines: 4 });
    // Complete on frame 0, then grows slowly so it never sits still.
    l.lines.forEach((x, j) => add(2, 0, cs(hookEnd), "Hook",
      `{\\an5\\pos(${CX},${Math.round(600 + (j - (l.lines.length - 1) / 2) * l.em * LEAD)})\\fn${hf.family}\\b${+hf.bold}\\fs${hf.fs(l.em)}\\fscx96\\fscy96\\t(0,${Math.round(hookEnd * 1000)},\\fscx100\\fscy100)\\fad(0,120)}`
      + x.map(i => `{\\c${ass(marks[i] ? hi : "#ffffff")}}${txt[i]}`).join(" ")));
  }

  const cues = group(words, st.words);
  for (const full of cues) {
    // While the hook is up it is the caption, so nothing is said twice on screen.
    if (hook && (full.start + full.end) / 2 < hookEnd) continue;
    const c = hook ? { ...full, start: Math.max(full.start, hookEnd) } : full;
    const txt = c.words.map(w => caseOf(w.word)), f = fontFor(txt.join(" "), order);
    const pl = places.find(q => c.start >= q.start && c.start < q.end) ?? {}, x0 = pl.x ?? CX, want = pl.y ?? BASE_Y, l = layout(txt, f, st, room(x0));
    if (want > BOTTOM || want < TOP) throw new Error(`the caption "${txt.join(" ")}" at y ${want} is outside the safe area (${TOP}-${BOTTOM})`);
    const y0 = Math.max(want, TOP + l.lines.length * l.em * LEAD); // a tall block moves down, never up under the top bar
    c.words.forEach((w, k) => {
      const a = Math.max(cs(c.start), cs(k ? w.start : c.start)), b = cs(c.words[k + 1]?.start ?? c.end);
      const pop = k === 0 && style === "pop" ? "\\fscx88\\fscy88\\t(0,90,\\fscx100\\fscy100)" : "";
      const colour = i => `\\c${ass((style !== "editorial" && i === k) || (i <= k && keys.has(bare(c.words[i].word))) ? hi : "#ffffff")}`;
      // Words still to come are dimmed, not hidden: a hidden word leaves a hole and the line looks off-centre.
      const show = i => (style === "editorial" ? `\\alpha${i > k ? "&H88&" : "&H00&"}` : "");
      // One event per line: every word on a line shares a baseline, and leading is ours to set.
      l.lines.forEach((x, j) => add(1, a, b, "Cap",
        `{\\an2\\pos(${x0},${Math.round(y0 - (l.lines.length - 1 - j) * l.em * LEAD)})\\fn${f.family}\\b${+f.bold}\\fs${f.fs(l.em)}${pop}}`
        + x.map(i => `{${colour(i)}${show(i)}}${txt[i]}`).join(" ")));
    });
  }
  const header = `[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
${styleLine("Cap", body, st.em, { pop: 7, editorial: 8 }[style] ?? 5, 3)}
${styleLine("Hook", disp, 168, 7, 4)}

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;
  const srt = cues.map((c, i) => `${i + 1}\n${srtStamp(c.start)} --> ${srtStamp(c.end)}\n${c.words.map(w => w.word).join(" ")}\n`).join("\n");
  return { ass: header + ev.join("\n") + "\n", srt, cues };
}

if (isMain(import.meta.url)) {
  const a = args(process.argv.slice(2), { theme: 1, style: 1, hook: 1, "hook-end": 1, places: 1, emphasis: 1, out: 1 });
  if (!a._[0] || !a.theme) fail('usage: captions.mjs words.json --theme id [--style pop|karaoke|editorial] [--hook "Text *accent*"] [--hook-end s] [--places places.json] [--emphasis word,word] [--out captions.ass]');
  try {
    const out = a.out ?? join("output", "captions.ass");
    const r = buildAss(JSON.parse(readFileSync(a._[0], "utf8")), theme(a.theme), {
      style: a.style, hook: a.hook, hookEnd: num(a, "hook-end", 2.6, 0.5, 6), emphasis: a.emphasis?.split(",").map(s => s.trim()) ?? [],
      places: a.places ? JSON.parse(readFileSync(a.places, "utf8")) : [],
    });
    ensureDir(dirname(resolve(out)));
    writeFileSync(out, r.ass); writeFileSync(out.replace(/\.ass$/, "") + ".srt", r.srt);
    console.log(`ok: ${r.cues.length} cues in ${out} and the matching .srt`);
  } catch (e) { fail(e.message); }
}
