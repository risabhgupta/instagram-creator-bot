// An original, rights-free music bed: soft kick, sub bass, ticks and a plucked pattern that can drop out.
import { SR, rng, writeWav } from "./synth.mjs";
const TAU = 2 * Math.PI;
const ROOTS = [87.3, 87.3, 103.8, 77.8], PLUCK = [[349.2, 523.3, 415.3, 523.3], [349.2, 523.3, 415.3, 622.3], [415.3, 523.3, 311.1, 523.3], [311.1, 466.2, 392, 466.2]];
const within = (t, spans) => spans.some(([a, b]) => t >= a && t < b);

/** quiet: spans with only a drone. full: when the beat fills in. scratch: spans with pen-on-paper sound. */
export function music(file, { seconds, bpm = 100, quiet = [], full = seconds * 0.2, scratch = [] }) {
  const n = Math.round(seconds * SR), L = new Float32Array(n), R = new Float32Array(n), beat = 60 / bpm, r = rng(3);
  const add = (at, d, fn, pan = 0) => { const s = Math.round(at * SR), m = Math.min(Math.round(d * SR), n - s); for (let i = 0; i < m; i++) { const v = fn(i / SR); L[s + i] += v * Math.min(1, 1 - pan); R[s + i] += v * Math.min(1, 1 + pan); } };
  const pluck = (f, decay, g) => t => g * Math.min(1, t / 0.004) * Math.exp(-t * decay) * (Math.sin(TAU * f * t) + 0.2 * Math.sin(2 * TAU * f * t));
  for (let k = 0, t = 0; t < seconds; k++, t += beat) {
    if (within(t, quiet) || t < 0.35 || t > seconds - 1.1) continue;
    const on = t > full, bar = Math.floor(k / 4) % 4;
    if (on || k % 2 === 0) add(t, 0.35, x => 0.55 * Math.sin(TAU * (46 * x + 3.4 * (1 - Math.exp(-28 * x)))) * Math.exp(-x * 11));
    add(t, 0.5, pluck(ROOTS[bar], 6, 0.24));
    for (const h of [0, 1]) {
      let last = 0; const g = on ? 0.09 : 0.045;
      add(t + h * beat / 2, 0.05, x => { const w = r(), y = w - last; last = w; return g * y * Math.exp(-x * 110); }, k % 2 ? 0.4 : -0.4);
      add(t + h * beat / 2, 0.6, pluck(PLUCK[bar][(k * 2 + h) % 4], 8, 0.085), h ? 0.5 : -0.5);
    }
  }
  let lo = 0, band = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR, drone = 0.03 * (0.5 + 0.5 * Math.sin(TAU * 0.11 * t)) * (Math.sin(TAU * 87.3 * t) + Math.sin(TAU * 87.9 * t + 1) + Math.sin(TAU * 130.8 * t + 2));
    const f = 2 * Math.sin(Math.PI * 3100 / SR); lo += f * band; band += f * (r() - lo - 0.9 * band);
    const pen = within(t, scratch) ? 0.16 * band * (0.7 * Math.abs(Math.cos(21 * t)) + 0.3 * Math.abs(Math.cos(33 * t + 1))) ** 1.5 : 0; // same strokes as the drawn pen
    L[i] += drone + pen; R[i] += drone + pen * 0.8;
  }
  let peak = 1e-6; for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  for (let i = 0; i < n; i++) { L[i] *= 0.8 / peak; R[i] *= 0.8 / peak; }
  writeWav(file, L, R);
}
