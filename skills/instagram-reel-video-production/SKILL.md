---
name: Instagram Reel Video Production
description: "Use when turning a Reel script or storyboard into a finished vertical 1080x1920 MP4 and cover: choosing a renderer (Remotion, HTML/canvas frame capture, or FFmpeg), AI or stock visuals, voiceover and music, burned-in captions, loudness mastering, export settings, and visual/audio quality checks."
---

# Instagram Reel Video Production

Produce a finished, checked 9:16 Reel from a script/storyboard.

## Target specs
| Item | Value |
|---|---|
| Canvas | 1080x1920 (9:16) |
| Frame rate | 30 fps (60 fps only if the motion style needs it) |
| Video | H.264, yuv420p, CRF ~18, MP4 with `-movflags +faststart` |
| Audio | AAC, 48 kHz, stereo (or mono voice), ~192 kbps |
| Length | 15-45 s typical; 45-60 s explainers are valid when they outperform same-length peers |
| Loudness | about -14 LUFS integrated, true peak at or below -1 dBTP |

## Safe zones (1080x1920)
Instagram draws UI over the video. Keep all critical text, logos and key graphics inside:
- Top: start below y ≈ 250
- Bottom: end above y ≈ 1440 (caption, username, audio strip and nav cover the bottom ~480 px)
- Left: x ≥ 90
- Right: x ≤ 900 (action rail: like, comment, share)
Published guides vary slightly; when unsure, use the more conservative box. The vertical centre band is the safest place for the hook headline.

Cover / profile grid: the grid shows a 3:4 tile, i.e. the middle 1080x1440 of a 1080x1920 cover, cutting rows 0-239 and 1680-1919. Keep cover text and key graphics within rows ~280-1640 and clear of the bottom corners where grid icons sit.

## 1. Prepare
- Check tools: `node -v`, `ffmpeg -version`, `ffprobe -version`, a headless browser (Playwright/Chromium) if rendering HTML, Python + Pillow for sheets.
- Collect assets: scene images/clips (AI-generated, stock with a licence, screen recordings, user footage), fonts (open-licence such as Inter, Poppins, Montserrat, Anton), music and SFX the creator has rights to. Avoid third-party watermarks (they reduce distribution).
- Pick the renderer:
  - **Remotion** (React): best for reusable templates, kinetic text, data-driven scenes. `npx create-video@latest`, preview with `npx remotion studio`, render with `npx remotion render <comp-id> out.mp4 --codec h264`. Remotion is free for individuals and small companies; larger companies need a licence.
  - **HTML/CSS/canvas or Three.js + frame capture**: deterministic frame-by-frame screenshots (e.g. Playwright driving `window.renderAt(t)`), then encode the frames with FFmpeg. Good for custom animated explainers.
  - **FFmpeg only**: Ken Burns pans/zooms over stills, concatenating clips, overlays, captions and audio mixing.

## 2. Audio first, then time the visuals
- Generate or record the voiceover per scene/beat. Measure each clip: `ffprobe -v error -show_entries format=duration -of csv=p=0 s1.mp3`.
- Build the master track by concatenating scene clips with small gaps (e.g. 0.15-0.3 s), and record each scene's start/end in a timings file.
- Find pauses to place cuts: `ffmpeg -i vo.wav -af silencedetect=noise=-35dB:d=0.25 -f null -`.
- Music bed: lower it under voice (roughly -18 to -24 dB relative, or sidechain ducking), fade in/out.
- Scene boundaries, caption cues and visual triggers follow the real audio, not the script's estimates.

## 3. Visual rules
- Frame 0 already shows the full hook text and motion; no blank or fade-in intro. Frame 0 and the cover must also earn an Explore tap to full-screen.
- A small in-video beat progress counter (for example `03 / 10`) is allowed. Do not burn in episode/issue numbering (`#06`, `Ep 7`).
- One focal point per scene; change the frame every beat.
- Continuous, purposeful motion (push-ins, parallax, progressive reveals) rather than static slides.
- Type: bold sans-serif (700+), high contrast (white with dark outline/shadow or a boxed panel). Headline large (on 1080 width, roughly 80 px+), body captions roughly 48-64 px. Minimum supporting text ~44 px.
- Headline + body pattern: static hook headline near the top of the safe zone; burned-in body captions phrase-by-phrase in sync with the voice. Do not repeat the headline as the first caption.
- Captions: max 2 lines, split at natural phrases, 1-3 highlighted keywords per scene.
- For AI-generated images, check for garbled text, warped hands/logos and inconsistent style before use.

## 4. Burned-in captions
Burn captions into the file; platform auto-captions are optional overlays the viewer must enable.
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

# verify
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,sample_rate,channels:format=duration -of compact reel.mp4
ffmpeg -i reel.mp4 -af ebur128=peak=true -f null - 2>&1 | tail -12
```
Always include an audio track (a silent AAC track if there is no sound) so uploads behave consistently.

## 6. Cover
- Export a 1080x1920 cover PNG: either a designed frame or a strong frame from the video with the title added.
- Title 3-7 words, large, inside the 3:4 grid crop (rows ~280-1640). Keep a consistent cover style across the account.
- Simulate the grid crop to check it:
```bash
ffmpeg -i cover.png -vf "crop=1080:1440:0:240" cover-grid-3x4.png
```

## 7. Quality check (look at the frames yourself)
```bash
mkdir -p qc
ffmpeg -i reel.mp4 -vf "select='eq(n\,0)+eq(n\,30)+eq(n\,150)+eq(n\,300)',scale=360:-1,tile=4x1" -frames:v 1 qc/sheet.png
ffmpeg -i reel.mp4 -vf "fps=1,scale=216:-1,drawbox=x=0:y=0:w=iw:h=ih:color=red@0.0,tile=6x4" -frames:v 1 qc/contact.png
```
Check:
- Frame 0 shows the complete hook; no black or empty frames at start/end.
- All text inside safe zones, not cut off, not overlapping, readable at phone size.
- Captions match the voiceover word for word and stay in sync; spelling of names and terms.
- Visuals consistent in style; no artefacts, watermarks or garbled AI text.
- Audio: voice clear, music not masking it, no clipping, loudness near -14 LUFS, no abrupt cut at the end.
- Duration matches the plan; specs match the table above.
- Cover reads correctly in the 3:4 grid simulation.

Fix, re-render and re-check until clean. Deliver the MP4, the cover, the QC sheets, and a short technical summary (duration, resolution, fps, loudness).

## Non-Negotiable Layout, Animation & Visual QC Guardrails

### 1. Three-Band Zero-Overlap Layout Architecture (1080×1920)
Never overlay text directly onto raw full-height generated plates without checking illustration bounds. Enforce three non-overlapping horizontal bands all centered on the Instagram safe-zone midpoint (`x = 495`, inside `x 90–900, y 250–1440`):
- **Top Headline Band (`y 255–485`):** Category pill (`y 258–314`) + neo-brutalist headline card (`y 330–476`, ≤6 words, max 2 lines).
- **Middle Illustration Stage (`x 95–895, y 505–1135`, center `(495, 820)`):** Extract foreground artwork from each generated plate (removing uniform background) and scale proportionally to fit strictly inside `770×600 px` centered at `(495, 820)`. This prevents any collision between headlines, illustrations, captions, and footers and eliminates horizontal offset between art and UI overlays.
- **Lower Caption & Footer Band (`y 1175–1432`):** Burned-in karaoke captions at `y 1185–1345`; optional end-card footer pill at `y 1372–1428`.

### 2. True Motion Graphics Over Flat Slideshows
Ken Burns zooms/pans alone are not sufficient. Every scene must combine:
- Spring-eased entrance transitions (`ease_out_back`) on beat changes, and
- Subject-specific layered animations tied to the storyboard (e.g., expanding soundwave rings, traveling data dots, live equalizer bars, blinking live indicators, falling drips, SFX-synced stamped crosses, pulsing halos, twinkling sparkles, spring-popping checkmarks, and callback arrow pulses).

### 3. Export Quality & Drive Upload Balance
- Target `libx264` `yuv420p`, `30 fps`, `-preset slow -tune animation`, `-crf 18–21`, `AAC 48 kHz 192 kbps`, `-movflags +faststart`.
- Do not degrade flat-illustration Reels past CRF 21 unless explicitly required by a platform size cap.

### 4. Mandatory Visual QC Gate Before Upload
Before delivering or uploading any rendered Reel to Drive, extract and visually inspect:
1. Full `6×4` contact sheet (`fps=0.55,scale=216:-1,tile=6x4`).
2. Frame 0 (verify full hook card + motion, zero black frames).
3. Full-resolution frames of at least 3 dense scenes (multi-card scene, checklist scene, and end card with footer) to confirm:
   - Zero overlap between headlines, illustrations, captions, and footer.
   - Flat horizontal caption baselines and high-contrast amber active words.
   - Zero AI watermarks, stray generated text, or off-center UI elements.
