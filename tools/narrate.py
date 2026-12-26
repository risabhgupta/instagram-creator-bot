#!/usr/bin/env python3
"""Speak a list of lines with a local neural voice and time every word.

Usage: narrate.py lines.json out_dir
lines.json: {"voice": 5, "lang": "en", "speed": 0.93, "pause": 1.2, "pronounce": {"astra": "AE S T R AH"},
             "lines": [{"text": "...", "say": "...", "pause": 0.4, "speed": 1.0}]}
Writes voice.wav and narration.json. The voice model (about 150 MB) downloads once.
"""
import base64, hashlib, io, json, os, re, subprocess, sys, tarfile, urllib.request, wave
from pathlib import Path

CACHE = Path(os.environ.get("ICB_CACHE", Path.home() / ".cache/instagram-creator-bot")) / "supertonic-3"
# Supertonic 3 (Supertone, OpenRAIL-M licence), as repackaged on npm. Only data is read; no package code runs.
PACKAGES = {
    "donki-lle-voice-multi": "pe1OCsPhCti+EePT8G6L/jEqTuQV8uF7d0hOlyYHVGF3WSBbR+P7ffF3cNDEP/arF2OWlmbRFvbNAUmUGtAJBw==",
    "donki-lle-voice-multi-2": "bVgNjfBfSGHl45+OTYNY9eI4qWQOa1PKlnCCWWGLiK6+w8BlhRqZI62am01bQ4F4tQkPI7AZsJXilUer1ZZR6A==",
    "donki-lle-voice-multi-3": "nwNCbKbkSovvloXo7n649d4IbDdl76RpdC4om6PFBKKK6VtEU5w0sMSOazjmUcBQsT8QcXlJ6oyO1s//NqnvRA==",
}
FILES = ["duration_predictor.onnx", "text_encoder.onnx", "vector_estimator.onnx", "vocoder.onnx", "tts.json", "unicode_indexer.bin", "voice.bin"]


def fetch_model():
    if all((CACHE / f).exists() for f in FILES):
        return
    print("downloading the voice model (once, about 150 MB)", flush=True)
    parts = {}
    for name, digest in PACKAGES.items():
        url = f"https://registry.npmjs.org/@3sln/{name}/-/{name}-0.1.1.tgz"
        data = urllib.request.urlopen(url, timeout=120).read()
        if base64.b64encode(hashlib.sha512(data).digest()).decode() != digest:
            sys.exit(f"error: {name} does not match its known checksum; nothing was used")
        with tarfile.open(fileobj=io.BytesIO(data)) as tar:
            for m in tar:
                if m.isfile() and (m.name.startswith("package/c/") or m.name == "package/voice.js"):
                    parts[f"{name}/{m.name[8:]}"] = tar.extractfile(m).read().decode()
    index = parts["donki-lle-voice-multi/voice.js"]
    files = json.loads(index[index.index("export default") + 14:].strip().rstrip(";"))["files"]
    CACHE.mkdir(parents=True, exist_ok=True)
    for f in FILES:
        blob = b"".join(base64.b64decode(parts[re.sub(r"^@3sln/([\w-]+)@[\d.]+/", r"\1/", p)].split('"')[1]) for p in files[f]["parts"])
        if len(blob) != files[f]["size"]:
            sys.exit(f"error: {f} is incomplete")
        tmp = CACHE / (f + ".part")
        tmp.write_bytes(blob)
        tmp.replace(CACHE / f)


def load_voice():
    import sherpa_onnx as so
    c = so.OfflineTtsConfig()
    s = c.model.supertonic
    for attr, f in zip(["duration_predictor", "text_encoder", "vector_estimator", "vocoder", "tts_json", "unicode_indexer", "voice_style"], FILES):
        setattr(s, attr, str(CACHE / f))
    c.model.num_threads = min(4, os.cpu_count() or 1)
    return so, so.OfflineTts(c)


def pcm16k(samples, rate):
    import numpy as np
    raw = (np.clip(samples, -1, 1) * 32767).astype(np.int16).tobytes()
    return subprocess.run(["ffmpeg", "-v", "error", "-f", "s16le", "-ar", str(rate), "-ac", "1", "-i", "-", "-ar", "16000", "-f", "s16le", "-"],
                          input=raw, capture_output=True, check=True).stdout


class Aligner:
    """Finds each English word in the audio. Returns None when it cannot, so the caller can estimate instead."""

    def __init__(self, pronounce):
        from pocketsphinx import Decoder
        self.d = Decoder(samprate=16000, loglevel="FATAL")
        for w, p in pronounce.items():
            if not self.d.lookup_word(w.lower()):
                self.d.add_word(w.lower(), p, True)

    def __call__(self, words, pcm, seconds):
        plain = [re.sub(r"[^a-z']", "", w.lower().replace("’", "'")) for w in words]
        if not all(p and self.d.lookup_word(p) for p in plain):
            return None
        try:
            self.d.set_align_text(" ".join(plain))
            self.d.start_utt(); self.d.process_raw(pcm, full_utt=True); self.d.end_utt()
            seg = [(s.start_frame / 100, (s.end_frame + 1) / 100) for s in self.d.seg() if s.word[0] not in "<["] if self.d.hyp() else []
        except RuntimeError:
            return None
        if seg and len(seg) == len(words) - 1:  # the last short word is sometimes swallowed
            mid = (seg[-1][0] + seconds) / 2 + 0.08
            seg.append((mid, max(mid, seconds - 0.04)))
        return seg if len(seg) == len(words) else None


def estimate(words, seconds):
    size = [len(w) + 1.5 for w in words]
    t, out = 0.0, []
    for s in size:
        e = t + seconds * s / sum(size)
        out.append((t, e))
        t = e
    return out


def main():
    if len(sys.argv) != 3:
        sys.exit("usage: narrate.py lines.json out_dir")
    try:
        import numpy as np
        import pocketsphinx, sherpa_onnx  # noqa: F401
    except ImportError as e:
        sys.exit(f"error: {e.name} is missing; run: pip install -r tools/requirements.txt")
    spec, out = json.loads(Path(sys.argv[1]).read_text()), Path(sys.argv[2])
    out.mkdir(parents=True, exist_ok=True)
    fetch_model()
    so, tts = load_voice()
    voice, lang = spec.get("voice", 5), spec.get("lang", "en")
    if not 0 <= voice < tts.num_speakers:
        sys.exit(f"error: voice must be 0 to {tts.num_speakers - 1}")
    align = Aligner(spec.get("pronounce", {})) if lang == "en" else None
    rate, t, audio, lines, guessed = tts.sample_rate, 0.12, [], [], []
    audio.append(np.zeros(int(t * rate), np.float32))
    for n, line in enumerate(spec["lines"]):
        g = so.GenerationConfig()
        g.sid, g.speed, g.num_steps, g.extra = voice, line.get("speed", 1) * spec.get("speed", 0.93), 16, {"lang": lang}
        a = np.array(tts.generate(line.get("say") or line["text"], g).samples, np.float32)
        loud = np.where(np.abs(a) > 0.008)[0]
        if not len(loud):
            sys.exit(f'error: the voice produced silence for "{line["text"]}"')
        a = a[max(0, loud[0] - int(0.03 * rate)):loud[-1] + int(0.06 * rate)]
        words, sec = line["text"].split(), len(a) / rate
        times = align(words, pcm16k(a, rate), sec) if align else None
        if times is None:
            guessed.append(n + 1)
            times = estimate(words, sec)
        lines.append([{"word": w, "start": round(t + s, 3), "end": round(t + e, 3)} for w, (s, e) in zip(words, times)])
        gap = np.zeros(int(line.get("pause", 0.35) * spec.get("pause", 1.2) * rate), np.float32) if n < len(spec["lines"]) - 1 else np.zeros(0, np.float32)
        audio += [a, gap]
        t += (len(a) + len(gap)) / rate
    x = np.concatenate(audio)
    with wave.open(str(out / "voice.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
    (out / "narration.json").write_text(json.dumps({"seconds": round(len(x) / rate, 3), "lines": lines}, ensure_ascii=False))
    print(f"ok: {len(x) / rate:.1f} s of narration in {out}/voice.wav")
    if guessed:
        print(f"note: word times inside line {', '.join(map(str, guessed))} are estimated" + ("" if lang == "en" else " (exact timing is English only)"))


if __name__ == "__main__":
    main()
