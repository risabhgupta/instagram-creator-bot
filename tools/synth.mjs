// Rights-free sound effects and ambience, generated from noise and sine waves.
import { writeFileSync } from "node:fs";
export const SR = 48000;

export function writeWav(file, L, R = L) {
  const n = L.length, b = Buffer.alloc(44 + n * 4);
  b.write("RIFF", 0); b.writeUInt32LE(36 + n * 4, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28);
  b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(n * 4, 40);
  const c = v => Math.round(Math.max(-1, Math.min(1, v)) * 32767);
  for (let i = 0; i < n; i++) { b.writeInt16LE(c(L[i]), 44 + i * 4); b.writeInt16LE(c(R[i]), 46 + i * 4); }
  writeFileSync(file, b);
}

export function rng(seed) { // deterministic, so the same edit always sounds the same
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32 * 2 - 1; };
}
function svf() { // state-variable filter: band and low outputs
  let lo = 0, bd = 0;
  return (x, f, q = 0.7) => { const k = 2 * Math.sin(Math.PI * Math.min(f, 7500) / SR); lo += k * bd; const hi = x - lo - q * bd; bd += k * hi; return { lo, bd, hi }; };
}
const S = Math.sin, TAU = 2 * Math.PI;

// Each effect returns samples plus `land`: seconds from its start to the moment it should hit.
export const SFX = {
  whoosh(r) { const d = 0.5, f = svf(); return make(d, 0.25, (t, p) => f(r(), 400 + 3800 * S(Math.PI * p) ** 2, 0.5).bd * S(Math.PI * p) ** 2 * 0.8, p => p * 1.4 - 0.7); },
  riser(r) { const d = 0.9, f = svf(); let ph = 0; return make(d, d, (t, p) => { ph += TAU * (180 + 620 * p * p) / SR; return (f(r(), 500 + 5500 * p * p, 0.4).bd * 0.55 + S(ph) * 0.16 + S(ph * 1.505) * 0.08) * p ** 2.2; }); },
  hit(r) { const f = svf(); let ph = 0; return make(0.7, 0, (t) => { ph += TAU * (48 + 110 * Math.exp(-t * 28)) / SR; return Math.tanh(S(ph) * 1.5) * Math.exp(-t * 7) * 0.75 + f(r(), 2600).bd * Math.exp(-t * 55) * 0.5; }); },
  pop() { let ph = 0; return make(0.12, 0, t => { ph += TAU * (420 + 700 * Math.exp(-t * 60)) / SR; return (S(ph) + 0.3 * S(2.01 * ph)) * Math.exp(-t * 42) * 0.55; }); },
  tick(r) { const f = svf(); return make(0.05, 0, t => (f(r(), 4200, 0.25).bd * 0.7 + S(TAU * 2300 * t) * 0.25) * Math.exp(-t * 150)); },
  chime() { return make(1.4, 0, t => [[1, 0.3, 3], [2.01, 0.16, 4.2], [3.02, 0.09, 6], [1.5, 0.18, 3.4]].reduce((s, [k, g, dk]) => s + S(TAU * 880 * k * t) * g * Math.exp(-t * dk), 0)); },
};
function make(d, land, fn, pan = () => 0) {
  const n = Math.round(d * SR), L = new Float32Array(n), R = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const p = i / n, edge = Math.min(1, i / 48, (n - i) / 240), v = fn(i / SR, p) * edge, a = pan(p);
    L[i] = v * Math.min(1, 1 - a); R[i] = v * Math.min(1, 1 + a);
  }
  return { L, R, land };
}

const ROOMS = {
  room: { f: () => 260, g: () => 1 },
  wind: { f: t => 420 + 220 * S(t * 0.7) + 90 * S(t * 1.9), g: t => 0.65 + 0.35 * S(t * 0.45) },
  water: { f: t => 700 + 260 * S(t * 2.3) + 160 * S(t * 5.1), g: t => 0.75 + 0.25 * S(t * 1.1) },
  city: { f: t => 300 + 90 * S(t * 0.33), g: t => 0.8 + 0.2 * S(t * 0.21) },
  rain: { f: () => 3400, g: () => 1, drops: true },
};
export const AMBIENCE = Object.keys(ROOMS);
export function ambience(kind, seconds) {
  const spec = ROOMS[kind];
  if (!spec) throw new Error(`unknown ambience "${kind}". Choose: ${AMBIENCE.join(", ")}, or give a file`);
  const n = Math.round(seconds * SR);
  return [11, 29].map(seed => { // decorrelated channels give width
    const r = rng(seed), f = svf(), out = new Float32Array(n); let drop = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR, y = f(r(), spec.f(t), 1);
      if (spec.drops) { if (r() > 0.99985) drop = 1; drop *= 0.994; }
      out[i] = ((spec.drops ? y.bd * 0.25 : y.lo * 0.5) + (spec.drops ? r() * drop * 0.2 : 0)) * spec.g(t) * Math.min(1, t / 0.4, (seconds - t) / 0.4);
    }
    return out;
  });
}
