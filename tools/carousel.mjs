#!/usr/bin/env node
// Render a themed Instagram carousel from a deck JSON. See tools/README.md for the format.
import { readFileSync, writeFileSync, existsSync, readdirSync, rmSync } from "node:fs";
import { dirname, extname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { DESIGN, args, ensureDir, fail, font, isMain, loadPlaywright, missing, theme } from "./lib.mjs";

const W = 1080, SIZES = { "4:5": 1350, "3:4": 1440, "9:16": 1920 };
const REQUIRED = {
  cover: ["title"], statement: ["title"], photo: ["title", "image"], number: ["number", "title"],
  list: ["title", "items"], steps: ["title", "items"], recap: ["title", "items"],
  compare: ["left", "right"], quote: ["title"], cta: ["title"],
};

export function validateDeck(deck, base = ".") {
  const errs = [];
  if (!SIZES[deck.size ?? "4:5"]) errs.push(`size must be one of ${Object.keys(SIZES).join(", ")}`);
  if (!deck.handle) errs.push("handle is required");
  const slides = deck.slides ?? [];
  const tall = deck.size === "9:16"; // Reel covers and Story frames, which can stand alone
  if (slides.length < (tall ? 1 : 2) || slides.length > 20) errs.push("a carousel needs 2-20 slides");
  const fonts = DESIGN.themes[deck.theme]?.fonts;
  if (!fonts) errs.push(`theme must be one of ${Object.keys(DESIGN.themes).join(", ")}`);
  slides.forEach((s, i) => {
    const at = `slide ${i + 1}`;
    if (!REQUIRED[s.layout]) return errs.push(`${at}: unknown layout "${s.layout}"`);
    for (const k of REQUIRED[s.layout]) if (!s[k] || s[k].length === 0) errs.push(`${at} (${s.layout}): "${k}" is required`);
    for (const k of ["image", "cutout"]) if (s[k] && !existsSync(resolve(base, s[k]))) errs.push(`${at}: ${k} not found: ${s[k]}`);
    if ((s.items?.length ?? 0) > 6) errs.push(`${at}: max 6 items, split the slide`);
    if (s.layout === "compare") for (const k of ["left", "right"]) if (s[k] && !(s[k].label && s[k].text)) errs.push(`${at}: ${k} needs label and text`);
    const copy = [s.title, s.body, s.number, ...(s.items ?? []), s.left?.text, s.right?.text].filter(Boolean).join(" "), words = copy.split(/\s+/).length;
    const all = [copy, s.kicker, s.button, s.left?.label, s.right?.label].filter(Boolean).join(" ");
    const gap = !fonts ? [] : [...new Set(all.replace(/[\s*]/g, ""))].filter(c => [fonts.display, fonts.body, DESIGN.fallback_font].every(k => missing(k, c).length));
    if (gap.length) errs.push(`${at}: no theme font can draw ${gap.join(" ")}`);
    if (words > (s.layout === "recap" ? 45 : 30)) errs.push(`${at}: ${words} words is too many to read on a phone`);
  });
  return errs;
}

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const rich = s => esc(s).replace(/\*([^*]+)\*/g, "<em>$1</em>").replace(/\n/g, "<br>")
  .replace(/[\p{L}\p{M}\p{N}]+(?:-[\p{L}\p{M}\p{N}]+)+/gu, '<span class="nb">$&</span>');

function dataUri(file) {
  const mime = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp" }[extname(file).toLowerCase()];
  if (!mime) throw new Error(`unsupported image type: ${file}`);
  return `data:${mime};base64,${readFileSync(file).toString("base64")}`;
}

// One ribbon drawn across the whole deck; each slide shows its own window, so it joins on the swipe.
function ribbon(i, n, H, color, torn) {
  // Tangents are flat at every join, so the curve is smooth across the swipe.
  const y = k => H * (k % 2 ? 0.2 : 0.82);
  let d = `M -200 ${y(0)} L 0 ${y(0)}`;
  for (let k = 0; k <= n; k++) {
    const x = k * W;
    d += ` C ${x + 440} ${y(k)}, ${x + 640} ${y(k + 1)}, ${x + W} ${y(k + 1)}`;
  }
  const filter = torn ? `<filter id="torn" filterUnits="userSpaceOnUse" x="${i * W - 100}" y="0" width="${W + 200}" height="${H}"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="4" seed="4"/><feDisplacementMap in="SourceGraphic" scale="34"/><feDropShadow dx="0" dy="7" stdDeviation="7" flood-opacity=".28"/></filter>` : "";
  return `<svg class="ribbon" viewBox="${i * W} 0 ${W} ${H}" width="${W}" height="${H}">${filter}<path d="${d}" fill="none" stroke="${color}" stroke-width="150" ${torn ? 'filter="url(#torn)"' : ""}/></svg>`;
}

function css(t, H, indic) {
  const p = t.palette, d = font(t.fonts.display), b = font(t.fonts.body), z = font(DESIGN.fallback_font);
  const stack = `"${b.family}","${z.family}",sans-serif`;
  const face = f => `@font-face{font-family:"${f.family}";src:url(data:font/ttf;base64,${readFileSync(f.path).toString("base64")});font-weight:${f.weight}}`;
  const tight = indic ? 1.24 : { anton: 1.06, archivo: 1.02 }[t.fonts.display] ?? 1.03;
  const looks = {
    glow: `.bgfx{background:radial-gradient(620px circle at 100% 0,${p.accent}66,transparent 70%),radial-gradient(520px circle at 0 100%,${p.second}38,transparent 70%)}`,
    grid: `.bgfx{background-image:linear-gradient(#ffffff1c 2px,transparent 2px),linear-gradient(90deg,#ffffff1c 2px,transparent 2px);background-size:135px 135px}`,
    paper: `.bgfx{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.8' numOctaves='3'/%3E%3CfeColorMatrix values='0 0 0 0 .3 0 0 0 0 .2 0 0 0 0 .1 0 0 0 .22 0'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)'/%3E%3C/svg%3E")}
      em{background:${p.accent};color:${p.accent_ink};padding:0 .16em;box-decoration-break:clone;-webkit-box-decoration-break:clone}
      .row,.panel{box-shadow:0 10px 22px #0003;border-radius:4px}.row:nth-child(odd){transform:rotate(-.8deg)}.row:nth-child(even){transform:rotate(.7deg)}
      .kicker{font:700 50px/1.1 Caveat;background:${p.surface};padding:12px 28px;transform:rotate(-2deg);box-shadow:0 6px 14px #0003}`,
    brutal: `em{background:linear-gradient(transparent 15%,${p.accent} 15% 84%,transparent 84%);color:${p.accent_ink};padding:0 .12em;box-decoration-break:clone;-webkit-box-decoration-break:clone}
      .row,.panel{border:6px solid ${p.ink};box-shadow:12px 12px 0 ${p.ink}}.title{text-transform:uppercase}.items{gap:34px}
      .kicker{background:${p.surface};border:5px solid ${p.ink};padding:12px 26px}`,
    arch: `.slide.cover .bgfx::before,.slide.quote .bgfx::before,.slide.number .bgfx::before,.slide.cta .bgfx::before{content:"";position:absolute;left:44px;right:44px;top:44px;bottom:0;border-radius:500px 500px 0 0;background:${p.surface}}
      .slide.cover .box,.slide.cta .box,.slide.quote .box,.slide.number .box{text-align:center;align-items:center;padding-top:150px${H === 1920 ? ";left:180px" : ""}}
      .slide.cover .grow,.slide.cta .grow,.slide.quote .grow,.slide.number .grow{align-items:center}.slide.cover .body,.slide.cta .body,.slide.quote .body,.slide.number .body{text-wrap:balance}.row,.panel{border-radius:36px}`,
    swiss: `.bgfx::before{content:"";position:absolute;left:88px;right:88px;top:72px;height:10px;background:${p.ink}}.row{background:none;border-top:3px solid ${p.ink};border-radius:0;padding-left:0}
      .box{padding-top:44px}`,
    chrome: `.bgfx{background:radial-gradient(700px circle at 85% 8%,#7a5cff55,transparent 70%),radial-gradient(600px circle at 0 100%,${p.second}40,transparent 70%)}
      em,.num{background:linear-gradient(175deg,#fff 12%,#a9a4c4 42%,#f4f1ff 54%,#b9a6f0 78%,#fff);-webkit-background-clip:text;color:transparent}
      .row,.panel{border:2px solid #ffffff30;border-radius:28px}`,
  };
  return `${face(d)}${face(b)}${indic ? face(z) : ""}${t.look === "paper" ? face(font("caveat")) : ""}
  *{box-sizing:border-box;margin:0}body{margin:0}
  .slide{position:relative;width:${W}px;height:${H}px;overflow:hidden;background:${p.bg};color:${p.ink};font:${b.weight} 40px/1.38 ${stack}}
  .bgfx,.ribbon,.photo,.shade{position:absolute;inset:0}.photo{width:100%;height:100%;object-fit:cover}
  .shade{background:linear-gradient(180deg,#0009 0,#0003 26%,#0006 48%,#000d 82%)}
  .cutout{position:absolute;left:0;right:0;bottom:0;width:100%;height:62%;object-fit:contain;object-position:bottom}
  .onphoto{color:#fff}${["paper", "brutal"].includes(t.look) ? "" : `.onphoto em{color:${t.captionHex}}`}
  .box{position:absolute;left:88px;right:${H === 1920 ? 180 : 88}px;top:${H === 1920 ? 290 : 88}px;bottom:${H === 1920 ? 672 : 160}px;display:flex;flex-direction:column;gap:36px;align-items:flex-start}
  .kicker{font-size:34px;line-height:1.2}
  .title{font-family:"${d.family}",${stack};font-weight:${d.weight};line-height:${tight};letter-spacing:${indic || t.fonts.display === "anton" ? 0 : "-.025em"};text-wrap:balance;width:100%}
  em{font-style:normal;color:${p.accent}}
  .body{font-size:42px;text-wrap:pretty;max-width:860px}
  .grow{flex:1;min-height:0;width:100%;display:flex;flex-direction:column;justify-content:center;gap:36px}
  .end{justify-content:flex-end}
  .num{font-family:"${d.family}",${stack};font-weight:${d.weight};line-height:1;letter-spacing:-.04em;color:${p.accent};white-space:nowrap;width:100%}
  .nb{white-space:nowrap}.items{display:flex;flex-direction:column;gap:22px;width:100%;flex:1;min-height:0;justify-content:center}.title,.kicker,.body{flex-shrink:0}
  .row{display:flex;gap:28px;align-items:center;background:${p.surface};border-radius:22px;padding:20px 38px;font-size:48px;line-height:1.2;flex:0 1 190px;box-shadow:0 0 0 10px ${p.bg}}
  .row b{font-family:"${d.family}",${stack};font-weight:${d.weight};font-size:76px;line-height:1;color:${p.accent};min-width:78px}
  .recap .row{font-size:42px}.recap .row b{font-size:60px}
  .halves{display:grid;grid-template-rows:1fr 1fr;gap:32px;flex:1;min-height:0;width:100%}
  .panel{background:${p.surface};border-radius:28px;padding:44px;display:flex;flex-direction:column;justify-content:space-between;gap:20px;min-height:0}
  .panel.after{background:${p.accent};color:${p.accent_ink}}.panel .label{font-size:36px}
  .foot{position:absolute;left:88px;right:88px;bottom:72px;display:flex;justify-content:space-between;font-size:32px;line-height:1.2}
  .panel{box-shadow:0 0 0 10px ${p.bg}}.pill{display:inline-block;margin-top:28px;background:${p.accent};color:${p.accent_ink};padding:24px 44px;border-radius:${t.look === "brutal" || t.look === "swiss" ? 0 : 99}px;font-size:44px;line-height:1.2}
  ${looks[t.look] ?? ""}
  .onphoto .kicker{color:${t.look === "paper" || t.look === "brutal" ? p.ink : "#fff"}}`;
}

function slideHtml(s, i, n, deck, t, H, base) {
  const img = s.image && dataUri(resolve(base, s.image));
  const title = (max, min = 56) => `<h1 class="title" data-fit="${max},${min}">${rich(s.title)}</h1>`;
  const kicker = s.kicker ? `<div class="kicker">${rich(s.kicker)}</div>` : "";
  const body = s.body ? `<p class="body">${rich(s.body)}</p>` : "";
  const rows = numbered => `<div class="items">${s.items.map((x, k) => `<div class="row">${numbered ? `<b>${k + 1}</b>` : ""}<span>${rich(x)}</span></div>`).join("")}</div>`;
  const inner = {
    cover: () => `${kicker}<div class="grow${s.cutout ? `" style="justify-content:flex-start;flex:none;height:${Math.round(H * 0.38 + 30 - (H === 1920 ? 290 : 88) - (s.kicker ? 80 : 0))}px` : img ? " end" : ""}">${title(210, 84)}${body}</div>`,
    statement: () => `${kicker}<div class="grow">${title(150, 72)}${body}</div>`,
    photo: () => `${kicker}<div class="grow end">${title(120, 64)}${body}</div>`,
    number: () => `${kicker}<div class="grow"><div class="num" data-fit="460,160">${rich(s.number)}</div>${title(84, 52)}${body}</div>`,
    list: () => `${kicker}${title(96, 60)}<div class="grow">${rows(false)}</div>`,
    steps: () => `${kicker}${title(96, 60)}<div class="grow">${rows(true)}</div>`,
    recap: () => `${kicker}${title(88, 56)}<div class="grow">${rows(true)}</div>`,
    compare: () => `${s.title ? title(76, 52) : kicker}<div class="halves">${["left", "right"].map((k, j) => `<div class="panel${j ? " after" : ""}"><div class="label">${rich(s[k].label)}</div><div class="title" data-fit="140,56">${rich(s[k].text)}</div></div>`).join("")}</div>`,
    quote: () => `<div class="grow">${title(118, 64)}${body}</div>`,
    cta: () => `${kicker}<div class="grow">${title(150, 72)}${body}${s.button ? `<div><span class="pill">${rich(s.button)}</span></div>` : ""}</div>`,
  }[s.layout]();
  return `<!doctype html><html lang="${esc(deck.lang ?? "en")}"><meta charset="utf-8"><style>${css(t, H, /\p{Script=Devanagari}/u.test(JSON.stringify(deck)))}</style>
<div class="slide ${s.layout}${img ? " onphoto" : ""}">
${img ? `<img class="photo" src="${img}" alt=""><div class="shade"></div>` : `<div class="bgfx"></div>${deck.thread === false || t.look === "arch" ? "" : ribbon(i, n, H, t.palette.surface, t.look === "paper")}`}
<div class="box">${inner}</div>
${s.cutout ? `<img class="cutout" src="${dataUri(resolve(base, s.cutout))}" alt="">` : ""}
${H === 1920 ? "" : `<div class="foot"><span>${esc(deck.handle)}</span><span>${i + 1}/${n}</span></div>`}</div></html>`;
}

// Runs in the page: shrink display type to fit, then report anything clipped, overlapping or outside the margins.
function fitAndCheck(H) {
  const box = document.querySelector(".box"), errs = [];
  const over = el => el.scrollWidth > el.clientWidth + 1;
  // Compare layout boxes, not scrollHeight: tight line-heights let glyphs overhang their line harmlessly.
  const cramped = () => [box, ...box.querySelectorAll(".grow,.items,.panel")].some(e => {
    const o = e.getBoundingClientRect();
    return [...e.children].some(c => { const r = c.getBoundingClientRect(); return r.top < o.top - 12 || r.bottom > o.bottom + 12; });
  });
  for (const el of [...box.querySelectorAll("[data-fit]")]) {
    const [max, min] = el.dataset.fit.split(",").map(Number);
    let px = max; el.style.fontSize = px + "px";
    while (px > min && (over(el) || cramped())) el.style.fontSize = (px -= 2) + "px";
    if (over(el)) errs.push(`"${el.textContent}" is too wide`);
  }
  const pair = [...box.querySelectorAll(".panel .title")];
  const same = Math.min(...pair.map(e => parseFloat(e.style.fontSize)));
  for (const e of pair) e.style.fontSize = same + "px";
  if (cramped()) errs.push("content does not fit; shorten the copy");
  // Every block starts on one left edge, or is centred on the slide. A pixel or two is rounding.
  const inner = box.getBoundingClientRect(), centred = getComputedStyle(box).textAlign === "center";
  for (const el of box.querySelectorAll(".title,.body,.kicker,.num,.items,.halves,.pill")) {
    if (el.closest(".panel") || getComputedStyle(el).transform !== "none") continue;
    const r = el.getBoundingClientRect(), off = centred ? (r.left + r.right) / 2 - 540 : r.left - inner.left;
    if (Math.abs(off) > 2) errs.push(`"${el.textContent.slice(0, 40)}" is ${Math.round(Math.abs(off))} px out of line`);
  }
  for (const el of box.querySelectorAll(".row span")) if (over(el)) errs.push(`"${el.textContent}" is too wide`);
  for (const el of box.querySelectorAll(".title,.body,.kicker,.num,.row,.pill")) {
    const r = el.getBoundingClientRect();
    if (r.left < 60 || r.right > 1020 || r.top < 60 || r.bottom > H - (H === 1920 ? 660 : 130)) errs.push(`"${el.textContent.slice(0, 40)}" leaves the margins`);
  }
  return errs;
}

export async function render(deck, { base, out, themeId }) {
  const t = theme(themeId ?? deck.theme ?? "(none)");
  t.captionHex = t.palette.accent; // on a darkened photo, use the accent only if it is light enough
  if (parseInt(t.captionHex.slice(3, 5), 16) < 0xa0) t.captionHex = "#FFD84D";
  const errs = validateDeck({ ...deck, theme: t.id }, base);
  if (errs.length) throw new Error(errs.join("\n"));
  const H = SIZES[deck.size ?? "4:5"], n = deck.slides.length;
  ensureDir(out);
  for (const f of readdirSync(out)) if (/^slide-\d\d\.(png|jpg|html)$/.test(f)) rmSync(join(out, f));
  const browser = await loadPlaywright().chromium.launch();
  const problems = [];
  try {
    const page = await browser.newPage({ viewport: { width: W, height: H } });
    for (let i = 0; i < n; i++) {
      const name = join(out, `slide-${String(i + 1).padStart(2, "0")}`);
      writeFileSync(`${name}.html`, slideHtml(deck.slides[i], i, n, deck, t, H, base));
      await page.goto(pathToFileURL(resolve(`${name}.html`)).href);
      await page.evaluate(() => document.fonts.ready);
      problems.push(...(await page.evaluate(fitAndCheck, H)).map(e => `slide ${i + 1}: ${e}`));
      await page.screenshot({ path: `${name}.jpg`, type: "jpeg", quality: 93 });
      // What the 3:4 profile grid keeps of a tall cover.
      if (H === 1920 && i === 0) await page.screenshot({ path: join(out, "grid-crop.jpg"), type: "jpeg", quality: 90, clip: { x: 0, y: 240, width: W, height: 1440 } });
    }
    const cells = deck.slides.map((_, i) => `<img src="slide-${String(i + 1).padStart(2, "0")}.jpg" width="360">`).join("");
    writeFileSync(join(out, "sheet.html"), `<body style="margin:0;font-size:0;background:#888">${cells}`);
    await page.setViewportSize({ width: 360 * Math.min(n, 4), height: Math.ceil(n / 4) * (H / 3) });
    await page.goto(pathToFileURL(resolve(out, "sheet.html")).href);
    await page.screenshot({ path: join(out, "contact-sheet.jpg"), type: "jpeg", quality: 90 });
    rmSync(join(out, "sheet.html"));
  } finally { await browser.close(); }
  return problems;
}

if (isMain(import.meta.url)) {
  const a = args(process.argv.slice(2), { theme: 1, out: 1 });
  if (!a._[0]) fail("usage: carousel.mjs deck.json [--theme id] [--out dir]");
  try {
    const out = a.out ?? "output/carousel";
    const problems = await render(JSON.parse(readFileSync(a._[0], "utf8")), { base: dirname(resolve(a._[0])), out, themeId: a.theme });
    if (problems.length) fail(`rendered to ${out}, but not ready to post:\n- ${problems.join("\n- ")}`);
    console.log(`ok: slides and contact-sheet.jpg in ${out}`);
  } catch (e) { fail(e.message); }
}
