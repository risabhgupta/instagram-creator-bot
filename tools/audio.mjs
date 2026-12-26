#!/usr/bin/env node
// Polish a voiceover, build ambience and effects around it, duck the beds and master for Instagram.
import { existsSync, readFileSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { args, duration, ensureDir, fail, run, theme } from "./lib.mjs";
import { AMBIENCE, SFX, SR, ambience, rng, writeWav } from "./synth.mjs";

// EQ then control. Input is levelled to -18 LUFS first, so thresholds mean the same on every recording.
export const VOICE = {
  clear: "highpass=f=85,equalizer=f=300:t=q:w=1:g=-2.5,equalizer=f=3500:t=q:w=1:g=2.5,deesser=i=0.35,acompressor=threshold=-22dB:ratio=2.5:attack=8:release=120",
  warm: "highpass=f=70,equalizer=f=160:t=q:w=0.9:g=2,equalizer=f=420:t=q:w=1:g=-2.5,equalizer=f=3000:t=q:w=1:g=1.5,deesser=i=0.35,acompressor=threshold=-22dB:ratio=2.2:attack=15:release=180",
  intimate: "highpass=f=65,equalizer=f=140:t=q:w=0.9:g=2.5,equalizer=f=350:t=q:w=1:g=-2,equalizer=f=5000:t=q:w=0.8:g=2,deesser=i=0.5,acompressor=threshold=-26dB:ratio=3.5:attack=5:release=150",
  energetic: "highpass=f=95,equalizer=f=280:t=q:w=1:g=-3,equalizer=f=3200:t=q:w=0.9:g=3.5,deesser=i=0.45,acompressor=threshold=-24dB:ratio=3.5:attack=4:release=80",
};
const FMT = `aformat=sample_rates=${SR}:channel_layouts=stereo`;

export function loudness(file) {
  const o = run("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", "ebur128=peak=true", "-f", "null", "-"]);
  const tail = o.slice(o.lastIndexOf("Summary:"));
  return { lufs: +/I:\s+(-?[\d.]+|-inf) LUFS/.exec(tail)?.[1], peak: +/Peak:\s+(-?[\d.]+|-inf) dBFS/.exec(tail)?.[1] };
}

function gainTo(file, target) {
  const { lufs } = loudness(file);
  if (!Number.isFinite(lufs) || lufs < -65) throw new Error(`${file} is silent or nearly silent`);
  return target - lufs;
}

export function sfxTrack(cues, seconds, file) {
  const n = Math.round(seconds * SR), L = new Float32Array(n), R = new Float32Array(n);
  cues.forEach((c, k) => {
    if (!SFX[c.type]) throw new Error(`sfx ${k + 1}: unknown type "${c.type}". Choose: ${Object.keys(SFX).join(", ")}`);
    if (!(c.t >= 0 && c.t < seconds)) throw new Error(`sfx ${k + 1}: t=${c.t} is outside the ${seconds.toFixed(1)} s track`);
    const s = SFX[c.type](rng(k + 1)), at = Math.round((c.t - s.land) * SR), g = 10 ** ((c.gain ?? 0) / 20);
    for (let i = 0; i < s.L.length; i++) if (at + i >= 0 && at + i < n) { L[at + i] += s.L[i] * g; R[at + i] += s.R[i] * g; }
  });
  writeWav(file, L, R);
}

export function build({ voice, preset, music, amb, cues = [], tail = 1.2, denoise, out }) {
  if (!VOICE[preset]) throw new Error(`unknown voice preset "${preset}". Choose: ${Object.keys(VOICE).join(", ")}`);
  for (const f of [voice, music]) if (f && !existsSync(f)) throw new Error(`file not found: ${f}`);
  ensureDir(out);
  const len = duration(voice) + tail, p = n => join(out, n);
  const ff = (...a) => run("ffmpeg", ["-hide_banner", "-y", ...a]);

  ff("-i", voice, "-af", `volume=${gainTo(voice, -18)}dB,${denoise ? "afftdn=nr=10:nf=-45," : ""}${VOICE[preset]},alimiter=limit=0.8:level=false,${FMT},apad=whole_dur=${len}`, "-t", len, p("raw-voice.wav"));
  ff("-i", p("raw-voice.wav"), "-af", `volume=${gainTo(p("raw-voice.wav"), -16)}dB,alimiter=limit=0.8:level=false`, p("voiceover.wav"));

  const stems = ["voiceover.wav"];
  // Beds sit below the voice and dip further while it speaks. The long release rides over short pauses.
  const bed = (src, name, level, hp, duck) => {
    ff("-stream_loop", "-1", "-i", src, "-i", p("voiceover.wav"), "-filter_complex",
      `[0:a]${FMT},highpass=f=${hp},volume=${gainTo(src, level)}dB,atrim=0:${len},afade=t=in:d=0.15,afade=t=out:st=${len - 0.4}:d=0.4[b];[1:a]${FMT}[v];[b][v]sidechaincompress=threshold=0.02:ratio=${duck}:attack=60:release=700[o]`,
      "-map", "[o]", "-t", len, p(name));
    stems.push(name);
  };
  if (music) bed(music, "music.wav", -27, 55, 3);
  if (amb && amb !== "none") {
    let src = amb;
    if (AMBIENCE.includes(amb)) { src = p("raw-ambience.wav"); writeWav(src, ...ambience(amb, len)); }
    else if (!existsSync(amb)) throw new Error(`ambience must be a file or one of: ${AMBIENCE.join(", ")}, none`);
    bed(src, "ambience.wav", -36, 80, 1.5);
  }
  if (cues.length) {
    sfxTrack(cues, len, p("raw-sfx.wav"));
    ff("-i", p("raw-sfx.wav"), "-af", "volume=-9dB", p("sfx.wav"));
    stems.push("sfx.wav");
  }
  const mix = p("raw-mix.wav");
  ff(...stems.flatMap(s => ["-i", p(s)]), "-filter_complex", `amix=inputs=${stems.length}:normalize=0:duration=first`, "-c:a", "pcm_f32le", mix);

  // Limiting lowers loudness a little, so correct the gain until it lands.
  let gain = gainTo(mix, -14), m;
  for (let i = 0; i < 4; i++) {
    ff("-i", mix, "-af", `volume=${gain}dB,alimiter=limit=0.76:attack=3:release=60:level=false`, "-ar", SR, p("master.wav"));
    m = loudness(p("master.wav"));
    if (Math.abs(m.lufs + 14) <= 0.3) break;
    gain += -14 - m.lufs;
  }
  for (const f of ["raw-voice.wav", "raw-ambience.wav", "raw-sfx.wav", "raw-mix.wav"]) rmSync(p(f), { force: true });
  return { ...m, seconds: duration(p("master.wav")), stems };
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname)) {
  const a = args(process.argv.slice(2), { theme: 1, preset: 1, music: 1, ambience: 1, sfx: 1, tail: 1, denoise: "flag", draft: "flag", out: 1 });
  if (!a._[0]) fail("usage: audio.mjs voice.wav --theme id [--preset p] [--music f] [--ambience kind|file|none] [--sfx cues.json] [--denoise] [--draft] [--out dir]");
  try {
    const t = a.theme && theme(a.theme), out = a.out ?? "output/audio";
    const r = build({
      voice: a._[0], preset: a.preset ?? t?.voice.preset ?? "clear", music: a.music, amb: a.ambience ?? t?.ambience,
      cues: a.sfx ? JSON.parse(readFileSync(a.sfx, "utf8")) : [], tail: Number(a.tail ?? 1.2), denoise: a.denoise, out,
    });
    console.log(`master.wav: ${r.seconds.toFixed(1)} s, ${r.lufs} LUFS, peak ${r.peak} dBTP. Stems: ${r.stems.join(", ")} (in ${out})`);
    const bad = [];
    if (Math.abs(r.lufs + 14) > 1) bad.push("loudness is not within 1 LU of -14");
    if (r.peak > -1) bad.push("true peak is above -1 dBTP");
    if (r.seconds < 50 && !a.draft) bad.push("shorter than 50 s (use --draft for test cuts)");
    if (bad.length) fail(bad.join("; "));
  } catch (e) { fail(e.message); }
}
