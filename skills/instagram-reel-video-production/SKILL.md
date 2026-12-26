---
name: Instagram Reel Video Production
description: "Use when turning a Reel script or storyboard into a finished vertical 1080x1920 MP4 and cover: choosing a renderer (Remotion, HTML/canvas frame capture, or FFmpeg), AI or stock visuals, voiceover and music, kinetic in-scene captions, loudness mastering, export settings, a ≥50.0 s runtime gate, a freeze-detect anti-slide gate, and visual/audio quality checks."
---

# Instagram Reel Video Production

Produce a finished, checked 9:16 Reel from a script/storyboard. Every finished Reel is a **full-bleed continuous-motion** story of **≥50.0 seconds**.

## Target specs
| Item | Value |
|---|---|
| Canvas | 1080x1920 (9:16), full-bleed |
| Frame rate | 30 fps (60 fps only if the motion style needs it) |
| Video | H.264, yuv420p, CRF ~18, MP4 with `-movflags +faststart` |
| Audio | AAC, 48 kHz, stereo (or mono voice), ~192 kbps |
| Length | **≥50.0 s finished**; target **50-65 s** |
| Loudness | about -14 LUFS integrated, true peak at or below -1 dBTP |

2026 length research: 30-60 s maximizes reach (FeedHive 2026) and 45-60 s maximizes engagement (Socialinsider 2026). 65-90 s can be tested selectively. Reels longer than 3 minutes lose non-follower recommendations. Default to 50-65 s so the finished file clears the owner minimum and sits in both 2026 bands.

## Safe zones (1080x1920)
Instagram draws UI over the video. Keep all critical kinetic text, logos and key graphics inside:
- Top: start below y ≈ 250
- Bottom: end above y ≈ 1440 (caption, username, audio strip and nav cover the bottom ~480 px)
- Left: x ≥ 90
- Right: x ≤ 900 (action rail: like, comment, share)
Published guides vary slightly; when unsure, use the more conservative box. Safe zone: **x 90-900, y 250-1440**.

Cover / profile grid: the grid shows a 3:4 tile, i.e. the middle 1080x1440 of a 1080x1920 cover, cutting rows 0-239 and 1680-1919. Keep cover text and key graphics within rows ~280-1640 and clear of the bottom corners where grid icons sit.

## 0. Fast path: the repository tools

### Make the whole Reel here
When the owner asks for a finished Reel, use `tools/make-reel.mjs` (format in `tools/README.md`) with real footage or photorealistic clips. If there are none, say so and deliver the Film Look shot list and prompts first.
1. Finish the research and the script first. Every spoken claim needs a source in `research-context.md`.
2. Copy `examples/reel.json`, delete its `"look": "animated"` line, and write one beat per idea. Start shots and cues on the spoken word they illustrate.
3. Give every shot or panel a `file` that passes **Film Look** in `instagram-ai-visuals-and-motion-prompts`. The built-in scenes are 3D animation: use them only when the owner explicitly asks for an animated Reel, and set `"look": "animated"` in the project.
   Clips are moving video only. The tool rejects pictures, pictures with a zoom or pan, panel layouts and sliding transitions.
4. Look at every clip (for animated scenes, run `--preview`). Fix cropped subjects, and move captions off faces, labels and screens with `caption`.
5. Render, run `qc.mjs`, then look at `qc/cuts.jpg`, the hook, every caption position and the last frame at full size. Then do **Review with evidence** below.
6. Tell the owner what you could not check: you cannot hear the voice, and invented props (digits, notes, scores) are illustrations. Ask them to listen once and to turn on Instagram's AI label.

### Assemble clips that already exist
When this repository is available and the clips exist, use `tools/` first (see `tools/README.md`) and hand-build only what it cannot do:
1. `audio.mjs` for voice polish, ambience, ducking and mastering.
2. `captions.mjs` for themed kinetic captions and the frame-0 hook.
3. `reel.mjs` for layouts, transitions, themed grade, encode and QC.

4. `carousel.mjs` with `"size": "9:16"` for the cover, including its 3:4 grid crop.
5. `qc.mjs reel.mp4` on every finished file, whoever edited it.

### Moving layouts
Film Reels use `full` for the whole runtime. The other layouts are for Reels the owner asked to have animated, or to show footage side by side.
Every panel must contain moving footage; a panel holding a text card is still a slide.
| Layout | Use | Limit |
|---|---|---|
| `full` | default | at least two thirds of the runtime |
| `split` | two things at once, reaction and process | up to 6 s at a time |
| `wipe` | before and after, same framing | once per Reel, ideally at the payoff |
| `pip` | process with a face or detail inset | keep captions below the inset |
| `strips` | three quick proofs | once, under 4 s |

Change layout **on a re-hook** (~15 s, ~32 s) so the visual turn lands with the verbal one. Use at most two transition types plus cuts; most joins should be cuts.

### Colour and surroundings
- Use one theme from `design/themes.json` for the whole Reel. Its grade unifies clips from different sources; fix exposure and white balance first.
- Check skin after grading. If it turns blue, green or orange, set `"grade": false` and grade by hand.
- Each shot shows the place: set, light, one or two props and something moving in the air.
- Follow **Film Look** in `instagram-ai-visuals-and-motion-prompts` on every shot. Prefer real footage for proof, hands, food and faces; use photorealistic AI shots for what cannot be filmed.
- Match exposure, white balance, grain and motion blur across clips so real and AI shots feel like one camera.

## 1. Prepare
- Check tools: `node -v`, `ffmpeg -version`, `ffprobe -version`, a headless browser (Playwright/Chromium) if rendering HTML, Python + Pillow for sheets.
- Collect assets: moving video clips (user footage, licensed stock video, AI video, screen recordings; no images), fonts (open-licence such as Inter, Poppins, Montserrat, Anton), music and SFX the creator has rights to. Avoid third-party watermarks (they reduce distribution).
- Pick the renderer:
  - **Remotion** (React): best for reusable templates, kinetic text tracked into the scene, data-driven scenes. `npx create-video@latest`, preview with `npx remotion studio`, render with `npx remotion render <comp-id> out.mp4 --codec h264`. Remotion is free for individuals and small companies; larger companies need a licence.
  - **HTML/CSS/canvas or Three.js + frame capture**: deterministic frame-by-frame screenshots (e.g. Playwright driving `window.renderAt(t)`), then encode the frames with FFmpeg. Good for tracked text over footage, or an animated Reel the owner explicitly asked for.
  - **FFmpeg**: concatenating clips, overlays, captions, and audio mixing. Never animate an image with zoom or pan.

## 2. Audio first, then time the visuals
- Generate or record the voiceover per scene/beat. Measure each clip: `ffprobe -v error -show_entries format=duration -of csv=p=0 s1.mp3`.
- Build the master track by concatenating scene clips with small gaps (e.g. 0.15-0.3 s), and record each scene's start/end in a timings file. The finished mix must land at **≥50.0 s**.
- Find pauses to place cuts: `ffmpeg -i vo.wav -af silencedetect=noise=-35dB:d=0.25 -f null -`.
- Music bed: lower it under voice (roughly -18 to -24 dB relative, or sidechain ducking), fade in/out. Shift energy across acts; duck under speech.
- Scene boundaries, caption cues and visual triggers follow the real audio, not the script's estimates.
- Place a 0.5-1 s riser into the ~15 s and ~32 s re-hooks, and a hit/whoosh/drop on those transitions.

## 3. Visual rules: full-bleed motion-first layout
Ban slide-style, PowerPoint and static card-deck Reels. Use a **full-bleed continuous-motion 9:16 layout**.

- The moving scene fills 1080x1920 edge to edge.
- Kinetic text is integrated **into** the moving scene: attached to objects, revealed by camera moves, or placed on surfaces. Never standalone static text cards.
- Keep kinetic text inside safe zones `x 90-900, y 250-1440`.
- Frame 0 already shows the full hook text and motion; no blank or fade-in intro. Frame 0 and the cover must also earn an Explore tap to full-screen.
- A small in-video beat progress counter (for example `03 / 10`) is allowed. Do not burn in episode/issue numbering (`#06`, `Ep 7`).
- Every shot looks like live-action film: photorealistic people, objects and places. Fail any shot that looks drawn, rendered or plastic.
- One focal point per scene; change the frame every beat.
- Continuous, purposeful motion (people acting, objects moving, a motivated camera, living background). Images with a zoom, pan or parallax are not allowed.
- Type: bold sans-serif (700+), high contrast (white with dark outline/shadow). Headline large (on 1080 width, roughly 80 px+), body captions roughly 48-64 px. Minimum supporting text ~44 px.
- Captions: max 2 lines, split at natural phrases, 1-3 highlighted keywords per scene. Do not repeat the hook line as the first caption.
- For AI-generated images, check for garbled text, warped hands/logos and inconsistent style before use.
- Reserve card layouts for carousels or an explicit owner request.
- Plan 8-12 clips of 4-8 s. Chain clip N's last frame into clip N+1's first frame where the storyboard asks for it.
- No shot or frame range without meaningful motion for more than 2-3 seconds.

## 4. Burned-in captions
Burn captions into the file; platform auto-captions are optional overlays the viewer must enable. Captions stay kinetic and in-scene, never a slide-like caption block sitting in a reserved band.
- Render captions as HTML/React layers (full styling control), or with FFmpeg libass:
```bash
ffmpeg -i video.mp4 -vf "subtitles=captions.ass" -c:a copy captioned.mp4
# SRT with styling:
ffmpeg -i video.mp4 -vf "subtitles=captions.srt:force_style='FontName=Inter,FontSize=16,Bold=1,PrimaryColour=&H00FFFFFF,OutlineColour=&H00000000,Outline=3,Alignment=2,MarginV=300'" -c:a copy captioned.mp4
```
(ASS sizes are relative to the script's PlayRes; set `PlayResX: 1080`, `PlayResY: 1920`.)
- If transcribing real speech, fix misheard words and timestamps before burning.

## 5. Assemble and master
```bash
# frames -> video
ffmpeg -framerate 30 -i frames/f_%05d.png -c:v libx264 -pix_fmt yuv420p -crf 18 silent.mp4

# mix voice + ducked music, then loudness-normalise (two-pass loudnorm is more accurate)
ffmpeg -i silent.mp4 -i master_audio.wav -map 0:v -map 1:a -c:v copy \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11" -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart reel.mp4

# verify specs and runtime (must be ≥50.0 s)
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,sample_rate,channels:format=duration -of compact reel.mp4
ffmpeg -i reel.mp4 -af ebur128=peak=true -f null - 2>&1 | tail -12
```
Always include an audio track (a silent AAC track if there is no sound) so uploads behave consistently.

Export balance: target `libx264` `yuv420p`, `30 fps`, `-preset slow -tune animation` when the motion is graphic, `-crf 18-21`, `AAC 48 kHz 192 kbps`, `-movflags +faststart`. Do not degrade motion-graphic Reels past CRF 21 unless a platform size cap requires it.

## 6. Cover
- Export a 1080x1920 cover PNG: either a designed frame or a strong frame from the video with the title added.
- Title 3-7 words, large, inside the 3:4 grid crop (rows ~280-1640). Keep a consistent cover style across the account.
- Simulate the grid crop to check it:
```bash
ffmpeg -i cover.png -vf "crop=1080:1440:0:240" cover-grid-3x4.png
```

## 7. Deterministic QC gates (run before looking at frames)
```bash
mkdir -p qc

# 1. Runtime gate: duration must be ≥ 50.0
ffprobe -v error -show_entries format=duration -of csv=p=0 reel.mp4

# 2. Anti-slide / freeze gate: any freeze ≥ 2.5 s fails QC
ffmpeg -i reel.mp4 -vf freezedetect=n=0.003:d=2.5 -map 0:v:0 -f null -

# Run the freeze gate on the cut BEFORE grain and captions: both hide a frozen shot.
# (tools/reel.mjs does this for you.)

# 3. Dense contact sheet across the full runtime
ffmpeg -i reel.mp4 -vf "fps=1,scale=108:-1,tile=10x6" -frames:v 1 qc/contact-10x6.png

# 4. First / last frame loop check
ffmpeg -i reel.mp4 -vf "select=eq(n\,0)" -vframes 1 qc/first.png
ffmpeg -sseof -0.1 -i reel.mp4 -vframes 1 qc/last.png
```
Fail the render if:
- `ffprobe` duration is **< 50.0** seconds.
- `freezedetect` reports any freeze of **≥2.5 s** (a static stretch longer than 2-3 s).
- The 10x6 contact sheet shows a slide/card beat, a reserved headline band, a caption card, or a frozen stretch.
- First and last frames do not echo each other (opening word, motion or composition) as planned in the storyboard.

## 8. Visual QC (look at the frames yourself)
Also inspect frame 0 and at least 3 dense motion scenes at full resolution.

Check:
- Frame 0 shows the complete kinetic hook and motion; no black or empty frames at start/end.
- Full-bleed moving world; no stacked headline/illustration/caption cards; no static text cards.
- All kinetic text inside safe zones, not cut off, not overlapping, readable at phone size.
- Captions match the voiceover word for word and stay in sync; spelling of names and terms.
- Visuals consistent in style and continuity; no artefacts, watermarks or garbled AI text.
- Audio: voice clear, music not masking it, no clipping, loudness near -14 LUFS, no abrupt cut at the end; re-hook risers land near 15 s and 32 s.
- Duration ≥50.0 s and inside the planned 50-65 s window unless a selective 65-90 s test was approved.
- Cover reads correctly in the 3:4 grid simulation.
- First/last frames support the seamless loop.

Fix, re-render and re-check until clean. Deliver the MP4, the cover, the QC sheets (including `contact-10x6.png`, `first.png`, `last.png`), freeze-detect output, and a short technical summary (duration, resolution, fps, loudness).

## Non-Negotiable Motion, Runtime & Visual QC Guardrails

### 1. Full-bleed continuous-motion layout (1080×1920)
- Fill the frame with the moving world.
- Integrate kinetic text into the scene, inside `x 90–900, y 250–1440`.
- Keep UI-safe zones clear of critical type.
- Card layouts stay on carousels unless the owner explicitly requests a card Reel.

### 2. True motion graphics over flat slideshows
Every scene must combine:
- Camera or subject motion from the first frame of the clip, and
- Subject-specific layered animations tied to the storyboard (e.g., expanding soundwave rings, traveling data dots, live equalizer bars, blinking live indicators, falling drips, SFX-synced stamped crosses, pulsing halos, twinkling sparkles, spring-popping checkmarks, and callback arrow pulses), plus secondary ambient motion.

Any still image fails this guardrail, with or without a zoom, pan, parallax or headline. `qc.mjs` checks this as "real movement".

### 3. Runtime and anti-slide gates
- Finished runtime **≥50.0 s** (`ffprobe`).
- No freeze or static hold **>2-3 s** (`freezedetect=n=0.003:d=2.5`).
- Dense contact sheet: `fps=1,tile=10x6`.
- First/last-frame loop check.

### 4. Mandatory Visual QC Gate Before Upload
Before delivering or uploading any rendered Reel to Drive, extract and visually inspect:
1. Full `10×6` contact sheet (`fps=1,scale=108:-1,tile=10x6`).
2. Frame 0 and the last frame (hook + motion, loop echo, zero black frames).
3. Full-resolution frames of at least 3 dense motion scenes to confirm:
   - Kinetic text sits in the scene, inside safe zones, with no overlap.
   - Flat horizontal caption baselines and high-contrast active words.
   - Zero AI watermarks, stray generated text, or off-center UI elements.
   - No slide/card beat and no static hold longer than 2-3 s.

## Review with evidence
Passing the checks means the Reel is not broken. This review says whether it is good. Do it as a fresh viewer: use only the finished file, the contact sheet, `qc/cuts.jpg` (the frames either side of every cut) and the transcript.

Score each row 2-5. Every score under 5 names the timestamp and what is wrong there; a score without a timestamp does not count. **Ship only when every row is 4 or more.**
| Row | 2 | 4 | 5 |
|---|---|---|---|
| Hook | the claim comes late | frame 0 shows the claim, clear by 5 s | frame 0 alone gives the stake and the voice lands it by 3 s |
| Story | beats do not connect | one clear arc, payoff shown on screen | every beat answers its question, nothing to cut |
| Film look | looks generated, or like photos | believable, one small slip | a viewer would take it for a real shoot |
| Continuity | face, light or place changes | same world throughout, one small slip | each shot continues the last one's action |
| Camera | random or cut-off framing | each move has a reason | every move leads the eye to the word being spoken |
| Pacing | picture trails the voice, or a dead stretch | something develops every 3 s | every change lands on its word, with room to breathe |
| Text | misaligned, cut or covering the subject | aligned and readable on a phone | invisible craft: always clear, never in the way |
| Sound | unclear voice or abrupt music | clear voice, sounds match actions | sound carries across cuts and tells part of the story |

**Automatic limits:** any still picture used as a shot caps Film look at 2. Any cut-off, off-centre or overlapping text caps Text at 2. A lead whose face changes caps Continuity at 2. A check you could not run, such as listening, is *not verified*, never a 5.

**Compare with the last approved Reel.** Put it beside the new one and compare look, movement, text and pace. If the new one is worse on any of them, fix that first. The first Reel the owner approves becomes the baseline.

## Fix and learn
1. Write the note down in the owner's own words, with the timestamp if there is one.
2. Find the cause, not only the symptom. The same cause in two Reels means the rule or tool is wrong, so fix that.
3. Rebuild the smallest part that fixes it. Two structural notes on one Reel mean the story needs replanning, not patching.
4. Run the checks again, look at that exact moment, then tell the owner what changed and where.
5. If the note is a lasting preference, add it to **House rules** in `brand-brief.md`.

| The owner says | Usual cause | Fix |
|---|---|---|
| "It looks like a slideshow" | pictures with a zoom, sliding transitions, unrelated shots | real video for every shot, one lead and place, cuts on action |
| "Nothing is moving" | only the camera moves | direct the person and the background second by second; generate or film again |
| "It looks fake" | waxy skin, perfect light, floating objects | real footage first; otherwise add skin detail, one motivated light, contact shadows |
| "The text is not aligned" | centred on the safe area, hidden words, mixed alignment | one axis at x 540, dim upcoming words, check at full size |
| "The text is cut" or "covers it" | crop, long line, caption over the subject | shorter line, or move the caption for that shot |
| "It feels rushed" | picture behind the voice, no pauses | bring the picture in earlier, add a pause at the turn |
| "It drags" | a shot with nothing new for over 3 s | cut it, or add an action or a new angle |
| "The zoom is annoying" | a push on every shot, or in and straight out | one move per idea, then hold |
| "A word sounds wrong" | the voice read it literally | spell it as spoken in `say`; keep the caption as written |
| "They all look the same" | same opening, place and shot order | change the opening, setting and shot order; keep the brand |

This review and fix method is adapted from [Video Creation Skills](https://github.com/atlan-oss/video-creation-skills) (MIT), reworked for live-action Reels.
