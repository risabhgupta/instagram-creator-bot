// Tell real moving footage from a photo that is only panned, zoomed or turned.
// For each pair of frames: find the camera move that best explains the change, undo it, and
// measure what still moved. A photo leaves nothing; people, objects and depth always leave something.
import { spawnSync } from "node:child_process";

const W = 72, H = 128, FPS = 5, GAP = 2; // compare frames 0.4 s apart
const CELL = 8, COLS = W / CELL, ROWS = H / CELL;

function frames(file, from, seconds) {
  const r = spawnSync("ffmpeg", ["-v", "error", "-ss", String(from), ...(seconds ? ["-t", String(seconds)] : []), "-i", file, "-an", "-vf", `fps=${FPS},scale=${W}:${H}:flags=area,gblur=sigma=1.4,format=gray`, "-f", "rawvideo", "-"], { maxBuffer: 1 << 28 });
  if (r.status !== 0) throw new Error(`could not read ${file}: ${r.stderr}`);
  return Array.from({ length: Math.floor(r.stdout.length / (W * H)) }, (_, i) => Float32Array.from(r.stdout.subarray(i * W * H, (i + 1) * W * H)));
}

function solve(A, b) {
  const n = b.length;
  for (let i = 0; i < n; i++) {
    let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
    if (Math.abs(A[p][i]) < 1e-9) return null;
    [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]];
    for (let r = i + 1; r < n; r++) { const k = A[r][i] / A[i][i]; for (let c = i; c < n; c++) A[r][c] -= k * A[i][c]; b[r] -= k * b[i]; }
  }
  for (let i = n - 1; i >= 0; i--) { for (let c = i + 1; c < n; c++) b[i] -= A[i][c] * b[c]; b[i] /= A[i][i]; }
  return b;
}

/** Share of picture cells that moved on their own between two frames, per row. null when the pair is a cut. */
function ownMotion(a, b) {
  // b(x + u) = a(x) * gain + bias, with u affine. Robust weights let moving parts drop out of the fit.
  const q = [0, 0, 0, 0, 0, 0, 1, 0], res = new Float32Array(W * H), tex = new Float32Array(W * H); let spread = 20;
  for (let it = 0; it < 14; it++) {
    const A = Array.from({ length: 8 }, () => new Float64Array(8)), g = new Float64Array(8), abs = [];
    for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
      const i = y * W + x, X = (x - W / 2) / 32, Y = (y - H / 2) / 32, px = x + q[0] + q[1] * X + q[2] * Y, py = y + q[3] + q[4] * X + q[5] * Y;
      if (px < 1 || py < 1 || px > W - 3 || py > H - 3) { res[i] = NaN; continue; }
      const u = Math.floor(px), v = Math.floor(py), fx = px - u, fy = py - v, k = v * W + u;
      const val = (b[k] * (1 - fx) + b[k + 1] * fx) * (1 - fy) + (b[k + W] * (1 - fx) + b[k + W + 1] * fx) * fy;
      const gx = ((b[k + 1] - b[k]) * (1 - fy) + (b[k + W + 1] - b[k + W]) * fy), gy = ((b[k + W] - b[k]) * (1 - fx) + (b[k + W + 1] - b[k + 1]) * fx);
      const r = val - (a[i] * q[6] + q[7]), w = 1 / (1 + (r / spread) ** 2) ** 2, J = [gx, gx * X, gx * Y, gy, gy * X, gy * Y, -a[i], -1];
      res[i] = r; tex[i] = Math.hypot(gx, gy); abs.push(Math.abs(r));
      for (let m = 0; m < 8; m++) { g[m] -= w * J[m] * r; for (let n = 0; n < 8; n++) A[m][n] += w * J[m] * J[n]; }
    }
    if (abs.length < W * H * 0.4) return null;
    for (let m = 0; m < 8; m++) A[m][m] += 1e-3;
    const s = solve(A, g); if (!s) break;
    for (let m = 0; m < 8; m++) q[m] += s[m];
    const step = Math.max(...s.slice(0, 6).map(Math.abs));
    abs.sort((x, y) => x - y); spread = Math.max(2, 2.5 * abs[abs.length >> 1]);
    if (it > 2 && step < 0.004) break;
  }
  const rows = new Float32Array(ROWS); let big = 0;
  for (let cy = 0; cy < ROWS; cy++) for (let cx = 0; cx < COLS; cx++) {
    let e = 0, t = 0, n = 0;
    for (let y = cy * CELL; y < (cy + 1) * CELL; y++) for (let x = cx * CELL; x < (cx + 1) * CELL; x++) { const r = res[y * W + x]; if (r === r && y > 1 && x > 1 && y < H - 2 && x < W - 2) { e += r * r; t += tex[y * W + x]; n++; } }
    if (n < 20) continue;
    const rms = Math.sqrt(e / n), limit = 2 + 0.25 * t / n; // detailed areas leave a little resampling error
    if (rms > limit) rows[cy] += 1 / (ROWS * COLS);
    if (rms > 25) big++;
  }
  return big > ROWS * COLS * 0.5 ? null : rows;
}

/**
 * How much of the picture moves by itself, every 0.4 s, as a share from 0 to 1 (null at a cut).
 * With captions, the three busiest neighbouring rows are left out, so moving text does not count.
 */
export function sceneMotion(file, { captions = false, from = 0, seconds } = {}) {
  const f = frames(file, from, seconds), out = [];
  for (let i = 0; i + GAP < f.length; i += GAP) {
    const r = ownMotion(f[i], f[i + GAP]);
    if (!r) { out.push(null); continue; }
    let drop = 0; if (captions) for (let k = 0; k + 3 <= ROWS; k++) drop = Math.max(drop, r[k] + r[k + 1] + r[k + 2]);
    out.push(r.reduce((a, v) => a + v, 0) - drop);
  }
  return out;
}

const LIMIT = 0.012, STEP = GAP / FPS;

/** True when a clip is a photo, even one with a zoom, pan or film grain added. */
export function isPhoto(file, from, seconds) {
  const m = sceneMotion(file, { from, seconds }).filter(x => x !== null).sort((a, b) => a - b);
  return m.length > 0 && m[Math.floor(m.length * 0.7)] < LIMIT;
}

/** Stretches of a finished Reel, 0.8 s or longer, that look like a photo: [{ start, end }]. */
export function photoSpans(file) {
  const m = sceneMotion(file, { captions: true }), spans = [];
  for (let i = 0, from = -1; i <= m.length; i++) {
    const photo = i < m.length && m[i] !== null && m[i] < LIMIT;
    if (photo && from < 0) from = i;
    if (!photo && from >= 0) { if (i - from >= 2) spans.push({ start: from * STEP, end: i * STEP }); from = -1; }
  }
  return spans;
}
