# Production tools

Command-line tools that turn a content pack into finished files. All output goes to `output/`, which git ignores.

## Setup
Needs Node 20+ and FFmpeg (with libass).

```bash
npm install
npm install --no-save playwright && npx playwright install chromium   # carousels only
```

For the Reel maker's built-in voice, also run `pip install -r tools/requirements.txt` (Python 3.10+).

## Quick route: a whole Reel from one file
```bash
node tools/make-reel.mjs examples/reel.json --preview --out output/my-reel
node tools/make-reel.mjs examples/reel.json --out output/my-reel
```
For animated projects, `--preview` speaks the script and draws three moments from every scene into `preview.jpg`, in about a minute. The full run writes `reel.mp4`, `reel-cover.jpg` and `captions.srt`; it took 6 minutes on a 4-core machine. Later runs reuse finished scenes, so changing captions, music or one scene's text is much quicker. Changing the script speaks it again, which shifts the timing and redraws everything. Copy `examples/reel.json` to start and delete its `"look": "animated"` line; its claims are an example and must be checked before anyone posts them.

**Reels must look like real film.** By default every shot needs a `file` with real or photorealistic footage, and the build stops if one uses a built-in 3D scene:
```json
"shots": [{ "file": "clips/01-desk-close-up.mp4", "from": 0.5, "transition": "cut" }]
```
Set `"look": "animated"` only when the owner asks for an animated Reel, as the example does. A film project is one full-frame story, so it accepts only `cut` and `fade`, and no panels. The build also stops if a clip is a picture, or a picture with only a zoom or pan: people or objects must really move. The tool cannot judge whether a clip looks real, so check each one.

A project is a theme plus **beats**. A beat has spoken `lines` and the `shots` shown while they are heard:
```json
{ "id": "turn", "lines": [{ "text": "So reporters tested it.", "pause": 0.6 }],
  "shots": [{ "scene": "cameras-wake", "cues": { "on": "tested" }, "transition": "push" }] }
```
| Field | Meaning |
|---|---|
| line `say` | how to pronounce it when that differs from the caption ("red" for the past tense of "read") |
| line `pause`, `speed` | seconds after the line; 1 is normal pace |
| shot `at` | the word that starts this shot; `"word#2"` is its second use in the beat |
| shot `cues` | what happens in the scene on which word |
| shot `options` | the scene's own text and settings |
| shot `layout`, `panels` | `split`, `strips`, `wipe` or `pip`, with one scene per panel |
| shot `caption` | `{ "y": 480 }` moves captions off the subject; `"from": "word"` delays it |
| shot or panel `file` | your own footage instead of a scene, with `from` in seconds |
| beat `music` | `"quiet"` drops the beat out |
| beat `sfx` | extra sounds: `[{ "type": "riser", "at": "word", "gain": -4 }]` |

`node tools/make-reel.mjs --scenes` lists the animated scenes with their cues and options. They suit technology, privacy and writing topics. For other topics, use your own footage, or add a scene to `tools/scenes/library.js` from the parts in `kit.js` and list it in `catalog.mjs`. Scenes take their colours from the theme.

**Voice.** `"voice": { "voice": 5 }` picks one of ten: 0-4 are higher, 5-9 lower. The model (Supertonic 3, OpenRAIL-M licence, which has use restrictions) downloads once, about 150 MB, checked against a fixed checksum, and then runs offline. `lang` accepts `en`, `hi` and others; words are timed exactly in English and estimated inside each line in other languages. `pronounce` teaches the timing step an unusual English word. To use a real recording, set `"voice": { "file": "me.wav", "heard": "transcript.json" }`.

**Music** is generated and rights-free. Use `"music": { "file": "bed.wav" }` for your own, or `false` for none.

Label a Reel with a synthetic voice as AI when you post it.

## 1. Carousel
```bash
node tools/carousel.mjs examples/deck.json --theme paper-collage --out output/carousel
```
Writes numbered JPEGs, their HTML sources and `contact-sheet.jpg`. It shrinks headlines to fit, and exits with an error naming the slide if copy still does not fit.

| Layout | Fields | Use |
|---|---|---|
| `cover` | `title`, `kicker`, `body`, `image` or `cutout` | `image` fills the slide; `cutout` (transparent PNG) stands below the headline |
| `statement` | `title`, `body` | one sentence |
| `number` | `number`, `title`, `body` | one figure |
| `compare` | `left`, `right`, each `{label, text}` | before and after, myth and fact |
| `list`, `steps`, `recap` | `title`, `items` (max 6) | scan, follow, save |
| `photo` | `title`, `image` | real evidence |
| `quote` | `title`, `body` | a line worth sharing |
| `cta` | `title`, `button` | one action |

Wrap words in `*asterisks*` for the accent. `size` is `4:5` or `3:4`. The ribbon that runs through the swipe is on by default; `"thread": false` removes it, and the arch themes (`clay-home`, `meadow`) never use it.

### Reel covers and Story frames
Set `"size": "9:16"`. One slide is enough. Text stays between y=290 and y=1248, and `grid-crop.jpg` shows what the profile grid keeps.
```bash
node tools/carousel.mjs examples/cover.json --theme clay-home --out output/cover
```

### Hindi and other text
Hindi, Hinglish and `₹` work in slides and captions: any text the theme font cannot draw switches to Baloo 2. Characters no font covers stop the render instead of printing boxes.

## 2. Voice
```bash
node tools/script-check.mjs examples/script.txt --theme aqua-current --mode tags --out output/tts.txt
```
Checks length, hook, rhythm, numerals and pauses before you spend TTS credits. `--mode tags` keeps `[curious]`-style tags for engines that perform them. `--mode plain` removes them and turns pauses into punctuation, so no engine reads a tag aloud. This tool does not generate speech: record it, use your TTS engine, or let `make-reel.mjs` speak it.

```bash
node tools/audio.mjs voice.wav --theme aqua-current --music bed.wav --sfx sfx.json --out output/audio
```
Cleans and levels the voice, adds ambience, ducks the beds, masters to about -14 LUFS and writes stems.
- `--preset` `clear`, `warm`, `intimate` or `energetic` (default: the theme's).
- `--ambience` `room`, `wind`, `water`, `city`, `rain`, `none`, or a recording of the real place. The built-in ones are synthetic texture; a real recording is better.
- `--sfx` is a list such as `[{"t": 15, "type": "riser"}, {"t": 15, "type": "hit"}]`. Types: `whoosh`, `riser`, `hit`, `pop`, `tick`, `chime`. `t` is when the sound lands, so a riser starts earlier by itself. Optional `gain` in dB.
- `--denoise` for noisy recordings. Leave it off for TTS.

## 3. Word timing
```bash
node tools/words.mjs script.txt --heard transcript.json --out output/words.json
```
Takes the timing from a faster-whisper transcript and the spelling from your script, so misheard names never reach the screen. It stops if the recording does not match the script.

No transcript? `--voice output/audio/voiceover.wav` estimates timing from the pauses. On synthetic speech with added noise, uneven pauses and hesitations, sentence starts were off by about 0.05 s on average and 0.7 s at worst. Real speech will be less regular: check it by eye, and use a transcript for the final cut.

## 4. Captions
```bash
node tools/captions.mjs words.json --theme aqua-current --hook "Your fridge door is *lying* to you" --out output/captions.ass
```
`words.json` comes from step 3. Styles: `pop` (1-3 big words), `karaoke` (full phrase, active word lit), `editorial` (words appear as spoken; `--emphasis word,word` colours the key ones). While the hook is on screen it replaces the spoken captions; the `.srt` keeps every word. `--places` moves captions to suit the scene: `[{"start": 8, "end": 15, "x": 495, "y": 700}]`.

## 5. Reel
```bash
node tools/reel.mjs reel.json --out output/reel/reel.mp4
```
```json
{
  "theme": "aqua-current",
  "audio": "output/audio/master.wav",
  "captions": "output/captions.ass",
  "shots": [
    { "layout": "full", "clips": ["hook.mp4"], "duration": 5, "transition": "whip" },
    { "layout": "wipe", "clips": ["before.mp4", "after.mp4"], "from": [0, 2.5], "duration": 6, "transition": "cut" }
  ]
}
```
Paths are relative to the JSON file. Shot durations must add up to the audio length. A shot followed by any transition except `cut` needs 0.3 s of spare footage.

| Layout | Clips | Use |
|---|---|---|
| `full` | 1 | default; most of the Reel |
| `split` | 2 | two things happening at once |
| `wipe` | 2 | before and after with the same framing |
| `pip` | 2 | process with a face or detail inset (top left) |
| `strips` | 3 | three quick proofs |

Transitions: `cut`, `whip`, `push`, `zoom`, `reveal`, `fade`. The theme's grade and light grain are applied; turn them off with `"grade": false` or `"grain": false`.

It refuses anything under 50 s unless you pass `--draft`, reports frozen stretches of 2.5 s or more, and writes a contact sheet, the frames either side of every cut (`cuts.jpg`), and the first and last frames to `qc/`. It refuses pictures, and clips that are only a picture with a zoom or pan. Look at them before posting. A one-minute Reel can take a few minutes to render.

## 6. Final checks
```bash
node tools/qc.mjs output/reel/reel.mp4
```
Checks any finished Reel, including one exported from CapCut or Canva: size, codec, length, frozen shots (even under grain), black frames, loudness, peak and silent gaps. Moving captions can hide a frozen background, so look at the contact sheet too.

```bash
node tools/post-check.mjs caption.txt --topic "fridge storage"
```
Checks 15 unique hashtags, spam tags, length, placeholders and the locked topic. `--five` prints a version with only the first five hashtags, for accounts where Instagram rejects more.

## Tests
```bash
npm test
```
