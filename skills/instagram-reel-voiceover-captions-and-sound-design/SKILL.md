---
name: Instagram Reel Voiceover, Captions and Sound Design
description: "Use when building the audio and caption layer of an Instagram Reel or short: generating or cleaning a 50-65 second voiceover, getting word-level timestamps, syncing scenes and kinetic in-scene captions to words, designing SFX at re-hooks, multi-act music, ducking music under speech, an audio loop bridge, and mastering loudness with stems."
---

# Instagram Reel Voiceover, Captions and Sound Design

Make the voice clear, the captions exact and in sync, and the sound designed rather than pasted on. The voice carries the meaning; music and effects support it.

Every Reel voiceover is a **complete 50-65 second** read. Target **125-175 spoken words** at **150-165 wpm**. Finished runtime stays **≥50.0 seconds**.

## 1. Voiceover
- Prepare the script for speech: write numbers, dates, abbreviations and acronyms the way they should be spoken ("1 January 2027", "DIY" as letters or word), and mark emphasis and pauses.
- Choose the engine available: ElevenLabs (expressive, multilingual, stable brand voice via a fixed voice ID), OpenAI TTS, Edge TTS, Kokoro (local, free), or the creator's own recording.
- Keep one voice and the same settings across a series for brand consistency. Never clone someone's voice without their consent.
- Generate per scene/beat so timing can be adjusted per beat. For long text split at sentence boundaries; use previous/next text context if the provider supports stitching.
- Listen to every clip: mispronunciations, odd pacing, clipped endings. Regenerate problem lines instead of patching.
- Clean voice: high-pass around 80 Hz, reduce mud at 200-400 Hz, gentle presence at 3-5 kHz, de-ess lightly (3-6 dB max). Trim long silences but keep natural breaths (~0.15-0.3 s gaps between beats).

### 1.1 Direct the performance
A flat read loses people even when the words are good. Give every beat one intention.

| Beat | Intention | Delivery |
|---|---|---|
| Hook | tell a friend something they missed | slightly faster, no warm-up, smile or raised brow |
| Setup | "you know this feeling" | conversational, contractions |
| Re-hooks | lean in | micro-pause, then lower and slower for the first few words |
| Proof | certain | steady, land the number, brief silence after it |
| Payoff and CTA | warm, to one person | slow down slightly, no announcer voice |

- **Vary sentence length.** Three sentences of the same length in a row sound robotic. Follow a long one with two to four words.
- **One stressed word per sentence.** Mark it in the script.
- **Tags** such as `[curious]`, `[whispers]` or `[short pause]`: only for engines that perform them, about one per beat, and matched to the voice. Eleven v3 does not read SSML break tags, so use pause tags, ellipses or paragraph breaks. Its Creative and Natural stability settings follow tags more closely than Robust. ElevenLabs also lists a v4 that takes the same tags; check its docs for the current model before generating.
- **Other engines:** put the direction in the instructions field if there is one, and strip the tags so they are not read aloud (`--mode plain`).
- Generate 2-3 takes of the hook and payoff and choose by ear. Keep breaths and small imperfections.
- Run `node tools/script-check.mjs script.txt --theme <id>` before generating, and fix every error.
- No TTS engine? `tools/make-reel.mjs` has a built-in neural voice with exact English word timing. Use `say` for words it could misread, such as "read" in the past tense.

### 1.2 Voice presets
`node tools/audio.mjs voice.wav --theme <id>` applies the theme's preset. Override with `--preset`.

| Preset | Character | Use |
|---|---|---|
| `clear` | clean, light presence | explainers, tutorials |
| `warm` | fuller low end, gentle control | cooking, home, stories |
| `intimate` | close microphone, tighter control | essays, beauty, quiet reveals |
| `energetic` | bright and dense | news, sport, opinions |

### 1.3 50-65 s pacing
- Count words before generating. **125-175 spoken words** at 150-165 wpm fills 50-65 s. Under ~125 words usually finishes short of 50.0 s; over ~175 words rushes or overruns 65 s.
- Keep ~150-165 wpm. Longer Reels need more story, not faster speech.
- Place a **micro-pause** (about 0.2-0.4 s) immediately before Re-hook 1 (~15 s) and Re-hook 2 (~32 s) so the verbal turn lands.
- Optional micro-pause before Re-hook 3 (~45 s) when that turn is used.
- After the payoff CTA (52-60 s), stop. No filler outro, no "thanks for watching".
- Leave 1-2 s at the end for the seamless loop: the last spoken word or sound should echo the opening.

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
- Save the list as `transcript.json`, then run `node tools/words.mjs script.txt --heard transcript.json`. It keeps the script's spelling and the transcript's timing. Without a transcript, `--voice voiceover.wav` estimates timing from pauses for a draft.
- For Hindi or Hinglish, set `language="hi"` in the transcription step. Write the script in the script you want on screen; Hinglish typed in Latin letters will not match a Devanagari transcript.
- For TTS, the script text is the ground truth: align the transcript words to the script and fix misheard brand names, numbers and niche-specific terms before captioning.
- If the voiceover was built from separate scene clips, offset each clip's word times by its start in the master timeline.
- Never cut inside a word; snap cuts to word boundaries with 30-200 ms padding because timestamps drift.

## 3. Sync visuals to words
- Build a timing table: beat, start, end, first/last word, visual trigger, camera/transition.
- Land scene changes, graphic pops and keyword highlights on the word they illustrate (animation lands on the keyword, not before the sentence).
- Land Re-hook 1 near 15 s and Re-hook 2 near 32 s on both the verbal turn and the camera/scene turn.
- Keep a short tail (~1-2 s) after the last word for the seamless loop. Do not freeze on an end card.

## 4. Captions (burned in, kinetic, in-scene)
Defaults for 1080x1920. Captions are kinetic and integrated into the moving scene. Never park them as a slide-like caption block in a reserved band.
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
| Placement | inside safe zone x 90-900, y 250-1440; attached to objects, revealed by camera, or sitting on a surface; never over a face |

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
PrimaryColour is the colour of the active (sung) word and SecondaryColour the colour before it; ASS colours are &HAABBGGRR. `\k` durations are in centiseconds. Alignment 2 = bottom centre; MarginV lifts the text above the bottom UI. When the scene needs the caption higher or tracked to an object, override placement per cue so the type stays in-scene and inside the safe zone.
```bash
ffmpeg -i reel.mp4 -vf "ass=captions.ass:fontsdir=fonts" -c:a copy reel_captioned.mp4
```
Check the ffmpeg log for font fallback. Karaoke plates: avoid inline colour changes inside a BorderStyle=3 box (causes seams).

### 4.1 Caption styles
`node tools/captions.mjs words.json --theme <id> --hook "Text with *accent*"` builds these with exact font measurement, one baseline per line and an SRT.

| Style | Look | Use |
|---|---|---|
| `pop` | 1-3 big words, active word lit | fast, high energy |
| `karaoke` | phrase of up to 7 words, active word lit | tutorials, sound-off viewing |
| `editorial` | words appear as spoken, key words coloured | calm, premium, essays |

- One style per Reel. Never stack the hook title and a spoken caption: the tool shows only the hook until `--hook-end`.
- Published guides disagree on the bottom UI margin. End captions above **y=1248** (bottom 35% clear), which satisfies the strictest one and the wider zone above.
- Use `--places` to move captions with the scene and off faces.

## 5. Sound effects and music
- Map each visual event to one sound: whoosh/swish for whips and push-throughs, pop for icons/badges, click for UI taps, tick for counters, thud for landings, riser before a reveal, chime for the payoff. Nothing harsh in the first ~0.4 s.
- **Sound design at re-hooks:** a **0.5-1 s riser** into the ~15 s and ~32 s turns, then a **hit, whoosh or drop** on the transition. Repeat the pattern at optional Re-hook 3 (~45 s).
- Vary repeated sounds slightly (pitch ±1 semitone, alternate variants); avoid the same sample twice within ~2 s; don't stack more than ~8 events in 0.25 s.
- High-pass small UI sounds around 160 Hz; high-pass music around 55 Hz so phone speakers stay clean.
- **Multi-act music:** shift energy with the story (hook/setup, escalate, proof, payoff). Duck every act under speech. Choose by mood, only tracks the creator has rights to use commercially (platform library or licensed library); never rip audio.
- For music-led edits, measure the beat grid (BPM, beat times, downbeats), land emphasis cuts on downbeats, place cuts 1-2 frames early, and land the last cut on a beat. Emphasis, not every beat.
- Before a big hit, a 0.5-1 s near-silence makes the hit feel loud.
- **Audio loop bridge:** the last 1-2 s should echo the opening (same bed sting, same first word pickup, or a matched whoosh) so a replay feels continuous. Do not fade to silence on a frozen end card.

### 5.1 Surroundings you can hear
Give every scene a place. A quiet bed of the real location makes a voiceover feel filmed, not pasted on.
- Best: 30 s recorded on a phone where the clip was shot. Next: licensed ambience. Fallback: the built-in `room`, `wind`, `water`, `city` or `rain`.
- Keep it well under the voice; it should be missed when muted, not noticed when on.
- Let one real sound finish on its own per Reel (a pour, a zip, a latch), with music down and no speech.
- Built-in effects land on their cue: `{"t": 15, "type": "riser"}` peaks at 15 s.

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
ffprobe -v error -show_entries format=duration -of csv=p=0 master.wav
```
- Targets: about -14 LUFS integrated (some short-form guides use -13), true peak ≤ -1 dBTP. AAC encoding can raise peaks slightly, so leave headroom.
- Master duration must be **≥50.0 s**.

## 8. Check
- Word count 125-175; pace 150-165 wpm; finished audio ≥50.0 s.
- Micro-pauses sit before the ~15 s and ~32 s re-hooks.
- Every word intelligible on a phone speaker at ~30% volume; music never masks speech.
- Captions match the spoken words exactly, appear with the words, stay kinetic/in-scene, and sit in the safe zone on rendered frames.
- SFX land on their visual events; risers and hits land on re-hooks; no clipping; no unintended silence gaps; loudness measured, not guessed.
- Audio loop bridge echoes the opening; no filler outro.

## Non-Negotiable Karaoke Caption, Sync & SFX Guardrails

- **Shared typographic baseline:** Always render every word in a caption line on a single shared baseline (e.g., Pillow `anchor="ls"` with `font.getmetrics()` ascent/descent). Never offset individual words by their own bounding-box top (`bb[1]`), which causes vertical jumping between tall and short words.
- **High-contrast active highlight:** Render the active spoken word in a bright colour that reads against a black outline (the caption tool picks one from the theme, or amber) or, when using a plate, bright amber (`#FBBF24`) on an 85–90% opaque dark plate (`#0F172A`). Never draw a semi-transparent colored fill rectangle on an RGBA Pillow `ImageDraw` canvas (it replaces pixels instead of alpha-blending and creates unreadable yellow-on-yellow boxes).
- **Pause-anchored word timing:** When `faster-whisper` is unavailable, run 10 ms RMS energy VAD on each beat WAV to detect internal silence islands (`>140 ms`) and align script clauses to actual speech islands before distributing word timestamps so `<short pause>` beats never drift.
- **Layered UI foley SFX:** Avoid bare single sine-wave beeps. Layer harmonic overtones, short attack transients, and subtle stereo panning, high-passed at 160 Hz, before sidechain ducking and two-pass `loudnorm` (`I=-14`, `TP=-1.5`).
- **Kinetic in-scene captions:** Caption type travels with the moving scene. A static caption bar that reads like a slide fails this guardrail.

## Text and layout alignment
Applies to every artifact with text: Reels, covers, carousels, Stories and documents.

**Place it**
- Choose one alignment per frame: everything centred on the frame's true middle (x 540 of 1080), or everything starting on one left edge. Never mix them, and never judge the middle from the safe area, which is lopsided.
- To stay clear of the buttons on the right, make centred text narrower on both sides. Do not slide it left.
- Stacked lines share one axis and even spacing. Numbers, icons and labels in a row share one baseline or one centre line.
- Break lines by meaning and balance their lengths. No single word alone on a line, unless it is the punchline.
- Text on an object (label, screen, sign) is centred in that object, follows its angle, and keeps clear space of at least half its letter height on every side.

**Keep it clean**
- Nothing is cut by the frame, a crop or an object. Nothing touches: keep at least 27 px between text and any edge, and 8 px between neighbouring boxes.
- Captions never cover a face, hands doing the action, a label or a screen that matters. Move the caption, not the subject.
- Reserve the full space from the start. When a word or number appears, nothing already on screen may shift. Show words still to come dimmed, never as an invisible gap.
- Settled text stays perfectly still. Move it in, then stop it; no drifting or shimmering.
- Contrast is at least 4.5:1, or 3:1 for large type, against what is really behind it in every frame.
- Caption lines hold at most about 26 characters and two lines, with one consistent size per style.

**Check it**
1. The tools centre captions and refuse text outside the safe area. `carousel.mjs` names any block that is out of line.
2. Open the hook, one frame per caption position, every label, the cover and the last frame at full size. Compare the space left and right of the text.
3. For text added in another editor or by an AI model, draw a line down x 540 and measure. More than about 10 px off is a fail.
4. If anything is off, fix it and look again. Never hand over a file with known misaligned text.
