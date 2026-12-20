---
name: Instagram Reel Voiceover, Captions and Sound Design
description: "Use when building the audio and caption layer of an Instagram Reel or short: generating or cleaning a voiceover, getting word-level timestamps, syncing scenes and karaoke captions to words, styling and placing captions, designing SFX and music, ducking music under speech, beat-synced cuts, and mastering loudness with stems."
---

# Instagram Reel Voiceover, Captions and Sound Design

Make the voice clear, the captions exact and in sync, and the sound designed rather than pasted on. The voice carries the meaning; music and effects support it.

## 1. Voiceover
- Prepare the script for speech: write numbers, dates, abbreviations and acronyms the way they should be spoken ("1 January 2027", "DIY" as letters or word), and mark emphasis and pauses.
- Choose the engine available: ElevenLabs (expressive, multilingual, stable brand voice via a fixed voice ID), OpenAI TTS, Edge TTS, Kokoro (local, free), or the creator's own recording.
- Keep one voice and the same settings across a series for brand consistency. Never clone someone's voice without their consent.
- Generate per scene/beat so timing can be adjusted per beat. For long text split at sentence boundaries; use previous/next text context if the provider supports stitching.
- Listen to every clip: mispronunciations, odd pacing, clipped endings. Regenerate problem lines instead of patching.
- Clean voice: high-pass around 80 Hz, reduce mud at 200-400 Hz, gentle presence at 3-5 kHz, de-ess lightly (3-6 dB max). Trim long silences but keep natural breaths (~0.15-0.3 s gaps between beats).

## 2. Word-level timestamps
```bash
# faster-whisper (local)
pip install faster-whisper
python3 - <<'PY'
from faster_whisper import WhisperModel
import json
m = WhisperModel("small", compute_type="int8")
segs, _ = m.transcribe("voiceover.wav", word_timestamps=True, language="en")
words = [{"word": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3)} for s in segs for w in s.words]
json.dump(words, open("words.json", "w"), indent=1)
PY
ffmpeg -i voiceover.wav -af silencedetect=noise=-35dB:d=0.25 -f null -   # pauses for scene cuts
```
- For TTS, the script text is the ground truth: align the transcript words to the script and fix misheard brand names, numbers and niche-specific terms before captioning.
- If the voiceover was built from separate scene clips, offset each clip's word times by its start in the master timeline.
- Never cut inside a word; snap cuts to word boundaries with 30-200 ms padding because timestamps drift.

## 3. Sync visuals to words
- Build a timing table: beat, start, end, first/last word, visual trigger.
- Land scene changes, graphic pops and keyword highlights on the word they illustrate (animation lands on the keyword, not before the sentence).
- Keep a short tail (~0.5-1 s) after the last word for the end card/loop.

## 4. Captions (burned in)
Defaults for 1080x1920:
| Setting | Default |
|---|---|
| Lines per cue | max 2 |
| Grouping | 3-5 words per line for readable; 1-3 words for punchy |
| Reading speed | ≤ 17 characters per second |
| Cue duration | 1-6 s; gaps of 0 or ≥ 2 frames (never 1 frame) |
| Sentence style size | 64-72 px |
| Punchy 1-3 word style | ~140-150 px |
| Font | one heavy sans-serif |
| Contrast | off-white on 70-80% dark plate, or 3-5 px dark outline + soft shadow |
| Karaoke | one accent colour on the active word only |
| Placement | above the bottom ~420 px (22%), below the top ~12%, inside left/right safe margins; never over a face or the headline card |

Segment at clause boundaries; don't split article from noun, first from last name, or number from unit. Break lines so both lines are similar length. Check line width on a rendered frame, not by estimate. Deliver a sidecar .srt as well when useful.

Karaoke ASS example (units are pixels because PlayRes equals the video size):
```
[Script Info]
PlayResX: 1080
PlayResY: 1920

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV
Style: Cap,Inter,68,&H0000FFFF,&H00F2F2F2,&H00000000,&H80000000,-1,0,1,4,2,2,90,180,500

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
Dialogue: 0,0:00:00.20,0:00:01.90,Cap,,0,0,0,,{\k40}Save {\k35}this {\k60}quick {\k45}recipe
```
PrimaryColour is the colour of the active (sung) word and SecondaryColour the colour before it; ASS colours are &HAABBGGRR. `\k` durations are in centiseconds. Alignment 2 = bottom centre; MarginV lifts the text above the bottom UI.
```bash
ffmpeg -i reel.mp4 -vf "ass=captions.ass:fontsdir=fonts" -c:a copy reel_captioned.mp4
```
Check the ffmpeg log for font fallback. Karaoke plates: avoid inline colour changes inside a BorderStyle=3 box (causes seams).

## 5. Sound effects and music
- Map each visual event to one sound: whoosh/swish for slides and whips, pop for icons/badges, click for UI taps, tick for counters, thud for landings, riser before a reveal, chime for the payoff. Nothing harsh in the first ~0.4 s.
- Vary repeated sounds slightly (pitch ±1 semitone, alternate variants); avoid the same sample twice within ~2 s; don't stack more than ~8 events in 0.25 s.
- High-pass small UI sounds around 160 Hz; high-pass music around 55 Hz so phone speakers stay clean.
- Music: choose by mood and energy, only tracks the creator has rights to use commercially (platform library or licensed library); never rip audio. For music-led edits, measure the beat grid (BPM, beat times, downbeats), land emphasis cuts on downbeats, place cuts 1-2 frames early, and land the last cut on a beat. Emphasis, not every beat.
- Before a big hit, a 0.5-1 s near-silence makes the hit feel loud.

## 6. Ducking music under speech
- Music sits 12-18 dB below the voice (bed ~18-25 dB below when it should be barely noticed).
- Automation from speech timings: ramp down over ~150 ms ending at the first syllable, hold ~200 ms after the last word, ramp up over ~500 ms. Stay ducked through pauses shorter than ~0.85 s to avoid pumping.
- Sidechain when no timings exist:
```bash
ffmpeg -i music.wav -i voice.wav -filter_complex \
 "[0:a]aformat=sample_rates=48000:channel_layouts=stereo[m];[1:a]aformat=sample_rates=48000:channel_layouts=stereo,asplit=2[v1][v2];\
  [m][v1]sidechaincompress=threshold=0.05:ratio=4:attack=50:release=400[md];\
  [md][v2]amix=inputs=2:normalize=0:duration=longest[mix]" -map "[mix]" mix.wav
```
Adjust threshold so the duck is about 6-12 dB. Always use `normalize=0` with amix, otherwise levels drop and music swells when an input ends. Prefer instrumental music; vocals in music fight the voice.

## 7. Master and deliver stems
- Keep separate stems: `voiceover.wav`, `music.wav`, `sfx.wav`, plus `master.wav`, so audio can be changed without re-rendering video.
- Master with two-pass loudnorm, linear mode, 48 kHz:
```bash
ffmpeg -i mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null -   # read measured_* values
ffmpeg -i mix.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=..:measured_TP=..:measured_LRA=..:measured_thresh=..:linear=true" -ar 48000 master.wav
ffmpeg -i master.wav -af ebur128=peak=true -f null -
```
- Targets: about -14 LUFS integrated (some short-form guides use -13), true peak ≤ -1 dBTP. AAC encoding can raise peaks slightly, so leave headroom.

## 8. Check
- Every word intelligible on a phone speaker at ~30% volume; music never masks speech.
- Captions match the spoken words exactly, appear with the words, and sit in the safe zone on rendered frames.
- SFX land on their visual events; no clipping; no unintended silence gaps; loudness measured, not guessed.

## Non-Negotiable Karaoke Caption, Sync & SFX Guardrails

- **Shared typographic baseline:** Always render every word in a caption line on a single shared baseline (e.g., Pillow `anchor="ls"` with `font.getmetrics()` ascent/descent). Never offset individual words by their own bounding-box top (`bb[1]`), which causes vertical jumping between tall and short words.
- **High-contrast active highlight:** Render the active spoken word in bright amber (`#FBBF24`) directly on an 85–90% opaque dark plate (`#0F172A`). Never draw a semi-transparent colored fill rectangle on an RGBA Pillow `ImageDraw` canvas (it replaces pixels instead of alpha-blending and creates unreadable yellow-on-yellow boxes).
- **Pause-anchored word timing:** When `faster-whisper` is unavailable, run 10 ms RMS energy VAD on each beat WAV to detect internal silence islands (`>140 ms`) and align script clauses to actual speech islands before distributing word timestamps so `<short pause>` beats never drift.
- **Layered UI foley SFX:** Avoid bare single sine-wave beeps. Layer harmonic overtones, short attack transients, and subtle stereo panning, high-passed at 160 Hz, before sidechain ducking and two-pass `loudnorm` (`I=-14`, `TP=-1.5`).
