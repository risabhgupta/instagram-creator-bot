import { readFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const DESIGN = JSON.parse(readFileSync(join(ROOT, "design/themes.json"), "utf8"));

export function fail(msg) { console.error(`error: ${msg}`); process.exit(1); }

export function theme(id) {
  const t = DESIGN.themes[id];
  if (!t) throw new Error(`unknown theme "${id}". Choose: ${Object.keys(DESIGN.themes).join(", ")}`);
  return { id, ...t };
}

export function font(key) {
  const f = DESIGN.fonts[key];
  if (!f) throw new Error(`unknown font "${key}"`);
  return { ...f, path: join(ROOT, "node_modules/@expo-google-fonts", f.file) };
}

/** Parse --key value and --flag. Unknown options are an error, so typos never pass silently. */
export function args(argv, spec) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith("--")) { out._.push(argv[i]); continue; }
    const k = argv[i].slice(2);
    if (!(k in spec)) fail(`unknown option --${k}. Options: ${Object.keys(spec).map(s => "--" + s).join(" ")}`);
    if (spec[k] === "flag") out[k] = true;
    else if (++i >= argv.length) fail(`--${k} needs a value`);
    else out[k] = argv[i];
  }
  return out;
}

export function run(cmd, a) {
  const r = spawnSync(cmd, a, { encoding: "utf8", maxBuffer: 1 << 28 });
  if (r.error) throw new Error(`${cmd}: ${r.error.message}`);
  if (r.status !== 0) throw new Error(`${cmd} failed:\n${r.stderr.slice(-1500)}`);
  return r.stdout + r.stderr;
}

export const duration = f => {
  const d = parseFloat(run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]));
  if (!(d > 0)) throw new Error(`cannot read duration of ${f}`);
  return d;
};

export const ensureDir = d => (mkdirSync(d, { recursive: true }), d);

const lum = hex => {
  const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
export const contrast = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
