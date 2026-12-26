# {{ACCOUNT_NAME}}: Reel Brief: "{{TOPIC_TITLE}}"

**Account:** {{ACCOUNT_NAME}} ({{HANDLE}})
**Niche:** {{NICHE}}
**Format:** {{50-65}}-second full-bleed motion-first 9:16 vertical Instagram Reel (1080x1920), **{{VISUAL STYLE}}**. Finished runtime **≥50.0 s**.
**Deliverable:** Brief and AI visual prompts. Generate layered keyframes in Nano Banana (or another image model), animate with a video model (Veo, Kling, Seedance, Runway) or the editor of choice, and upload the finished MP4 and cover to this folder.

**Theme:** {{id from design/themes.json}} (from the brand brief)

**Owner rules:** no slide-style / PowerPoint / card-deck beats; kinetic text integrated into the moving scene; safe zones `x 90-900, y 250-1440`; re-hooks at ~15 s and ~32 s.

---

## 1. Topic overview

{{Two or three short paragraphs explaining the topic accurately.}}

**The core story, in one line:** {{one sentence}}
**Locked nameable topic (Your Algorithm):** {{one short noun phrase, used in spoken audio, on-screen text, caption and alt text}}
**Send trigger:** Send this to {{specific person}}
**Comment trigger:** {{specific debate or identity question; never generic "Thoughts?"}}

### Why it's trending right now ({{DATE}})
- **{{DATE}}:** {{signal + source}}
- **{{DATE}}:** {{signal + source}}

---

## 2. Hook options

Default to recognition hooks. Include at least two recognition formulas. Use a "How to..." opening only if it clearly beats the recognition options.

| # | Formula | Spoken hook | On-screen hook (3-7 words, kinetic, in-scene) |
|---|---|---|---|
| 1 | {{Bad news up front}} | "{{...}}" | "{{...}}" |
| 2 | {{You know that feeling when}} | "{{...}}" | "{{...}}" |
| 3 | {{Expectation vs reality}} | "{{...}}" | "{{...}}" |
| 4 | {{Number / stat / question / other}} | "{{...}}" | "{{...}}" |

**Chosen hook:** #{{n}}, because {{reason}}.
**Three-layer hook:** visual motion from frame 0 + spoken line + kinetic on-screen line.

---

## 2b. Story contract

**One example used throughout:** {{person, object or case}}

| Beat | Question it answers for the viewer | Why it matters to them | Why the next beat follows |
|---|---|---|---|
| {{hook}} | {{...}} | {{...}} | {{...}} |

---

## 3. Storyboard ({{50-65}} s, 50-65 s Retention Architecture)

Write every shot as live-action film: name its shot size, lens, camera move, light source and action.

Give each shot a layout (`full`, `split`, `wipe`, `pip`, `strips`) at the start of its Visual / motion cell. Film Reels are `full` throughout. Every shot is moving video, never a picture.

| Time | Beat | Voiceover | On-screen text | Visual / motion | Camera / Transition Out | Continuity Anchor | Audio cue |
|---|---|---|---|---|---|---|---|
| 0:00-0:02 | Hook | {{...}} | {{kinetic, in-scene}} | {{motion from frame 0}} | {{camera move / match}} | {{subject, palette, hero object}} | {{...}} |
| 0:02-0:08 | Setup / stakes | {{1-2 sentences; open main loop}} | {{...}} | {{...}} | {{...}} | {{...}} | {{...}} |
| 0:08-0:15 | Beat 1 | {{first mini-payoff; open next loop}} | {{...}} | {{...}} | {{...}} | {{...}} | {{...}} |
| ~0:15 | Re-hook 1 | {{verbal turn}} | {{...}} | {{camera/scene turn}} | {{whip / push-through / match cut}} | {{...}} | {{0.5-1 s riser + hit}} |
| 0:15-0:30 | Beat 2 | {{escalate}} | {{...}} | {{...}} | {{...}} | {{...}} | {{...}} |
| ~0:30-0:33 | Re-hook 2 | {{twist, reversal, or new question}} | {{...}} | {{camera move}} | {{...}} | {{...}} | {{riser + hit/whoosh/drop}} |
| 0:33-0:45 | Beat 3 | {{proof, demo, or visual process}} | {{...}} | {{...}} | {{...}} | {{...}} | {{...}} |
| ~0:45-0:52 | Optional Re-hook 3 + Build | {{...}} | {{...}} | {{...}} | {{...}} | {{...}} | {{...}} |
| 0:52-0:60 | Payoff | {{deliver promise + one specific send or save CTA; no filler outro}} | {{...}} | {{...}} | {{...}} | {{...}} | {{chime / payoff hit}} |
| Last 1-2 s | Seamless loop | {{echo hook's opening word}} | {{...}} | {{echo hook's motion/frame}} | {{match back to frame 0}} | {{...}} | {{audio loop bridge}} |

Plan 8-12 clips of 4-8 s each. No shot without meaningful motion for more than 2-3 seconds.

---

## 4. Voiceover script

```
{{Full voiceover, ~150-165 words per minute, 125-175 words, ≥50.0 s}}
```

Word count: {{n}}. Estimated length: {{s}} s (must be ≥50.0; target 50-65). Voice direction: {{preset, tone, pace}}. Stressed words: {{one per sentence}}. `script-check.mjs` result: {{pass / warnings}}. Micro-pauses before re-hooks at ~15 s and ~32 s.

## 5. On-screen captions

- Kinetic burned-in captions, max 2 lines, 3-5 words per line, integrated into the moving scene, inside the safe zone (x 90-900, y 250-1440 on 1080x1920).
- Attach text to objects, reveal it with camera moves, or place it on surfaces. Never standalone static text cards.
- Highlight 1-3 keywords per scene in {{ACCENT COLOUR}}.
- Caption phrases: {{list with timings}}

---

## 6. Style bible (reuse verbatim in every prompt)

- **Style:** live-action film, photorealistic; {{film reference in plain words, e.g. quiet handheld documentary}}
- **Palette:** {{hex codes}}
- **Lighting:** {{direction, softness, colour temperature}}
- **Lenses:** {{e.g. 35mm for place, 50mm for people, macro for detail}}; 24 fps motion blur, light grain
- **Surroundings:** set {{...}}; props {{...}}; moving air {{...}}; one imperfection {{...}}
- **Background:** {{full-bleed world}}
- **Lead person:** {{age, face, hair, skin detail, wardrobe; real person with consent, or an invented one}}
- **Recurring hero object:** {{object, colour, material, scale}}
- **Typography for overlays:** {{font, weight}} (added in editing as kinetic in-scene type, not generated)

### Verbatim Continuity Block (paste unchanged into every scene and motion prompt)

```
CONTINUITY: subject identity = {{...}}; palette = {{hex codes}}; lighting = {{direction, softness, colour temperature}}; lens feel = {{...}}; surroundings = {{...}}; recurring hero object = {{...}}. Keep these identical to the master.
```

Reference locking: Nano Banana 3 for first frames only; Veo 3.1 Ingredients; Kling 3.0 Elements.

---

## 7. Scene prompts (Nano Banana or other image model)

These images are **first frames only**. Turn every one into a video clip with the matching prompt in section 8; never put an image in the Reel. Add all kinetic text later, in the scene.

**Scene 1: Hook**
```
Live-action film still, vertical 9:16 full-bleed, for an Instagram Reel scene about {{topic}}. {{Shot size, lens, depth}}. Natural skin and material texture. Photorealistic photography; no illustration, no 3D render. {{Subject and action}}. {{Environment filling the frame}}. {{Composition and camera}}. {{Lighting and materials}}. {{Style bible line}}. {{Depth: background and foreground; surface where kinetic text can later sit}}. CONTINUITY: subject identity = {{...}}; palette = {{...}}; lighting = {{...}}; lens feel = {{...}}; surroundings = {{...}}; recurring hero object = {{...}}. No text, no letters, no logos, no watermarks.
```

**Scene 2: {{Beat}}**
```
{{prompt with Continuity Block}}
```

**Scene 3: {{Beat}}**
```
{{prompt with Continuity Block}}
```

*(Repeat for every scene. 8-12 scenes for a 50-65 s Reel.)*

## 8. Motion prompts (cinematography-first, for image-to-video models)

Template: `[Camera move] + [Subject] + [Action] + [Secondary ambient motion] + [End-frame matching next shot] + [Continuity block] + No new text`

**Scene 1**
```
{{Camera move}} on {{subject}}. 0-2 s: {{action}}. 2-4 s: {{action}}. 4-6 s: {{action, continuing into the next shot}}. In the background, {{secondary ambient motion}}. Ends on {{end frame matching next shot}}. CONTINUITY: {{verbatim block}}. No new text, no morphing, no extra objects.
```

**Transitions:** match cuts, first/last-frame transitions, frame chaining (clip N last frame seeds clip N+1 first frame), whip / push-through, cut on action.

---

## 9. Cover prompt (1080x1920, 3:4 grid safe)

```
Live-action film still, vertical 9:16, Instagram Reel cover background for "{{topic}}". Photorealistic photography; no illustration, no 3D render. {{Subject}}. {{Style bible line}}. {{Continuity Block}}. Keep the central area calm for a large title. No text, no logos, no watermarks.
```

- Add the cover title (3-7 words) in editing: "{{COVER TITLE}}".
- Title must sit inside rows ~280-1640 so it survives the 3:4 profile grid crop.
- Cover and frame 0 must earn an Explore tap to full-screen: readable locked topic, strong contrast.
- Optional in-video beat counter (`03 / 10`) is allowed. Do not put episode/issue numbering (`#06`, `Ep 7`) on the cover or hook.

---

## 10. Audio and SFX notes

- **Voice:** {{voice / TTS engine, settings}}; 125-175 words at 150-165 wpm.
- **Ambience:** {{recording of the real place, or room / wind / water / city / rain}}; one natural sound left clear at {{time}}
- **Caption style:** {{pop / karaoke / editorial}}
- **Music:** {{mood, energy}}; licensed or platform library only; ducked 12-18 dB under the voice; energy shifts across acts.
- **SFX map:** 0.5-1 s riser into ~15 s and ~32 s re-hooks, then hit/whoosh/drop on the transition; {{other beat -> sound}}.
- **Loop:** last 1-2 s echo the opening word, motion or sting.
- **Loudness:** about -14 LUFS integrated, true peak at or below -1 dBTP.

---

## 11. Accuracy notes

- {{Facts used, sources, placeholders}}

---

## 12. Pre-Delivery Quality Gate

**Deterministic checks**
- [ ] Runtime plan ≥50.0 s (target 50-65 s; 125-175 words)
- [ ] All 12 skills accounted for and every check cross-verified in the log in `research-context.md`
- [ ] Every shot is moving video with people or objects acting; no image, zoomed image or slide transition
- [ ] One continuous film: each shot picks up the action of the last
- [ ] Text alignment: one axis, true centre, nothing cut, touching or covering the subject
- [ ] Review with evidence: every row 4 or more, timestamps for anything lower than 5
- [ ] Film Look: every shot photorealistic, with shot size, lens, camera move and light named
- [ ] Zero slide / card beats; no planned static hold >2-3 s
- [ ] Re-hooks at ~15 s and ~32 s
- [ ] Motion + Continuity Block in every prompt
- [ ] Specific send trigger and specific debate/identity comment prompt
- [ ] Single locked topic
- [ ] Facts sourced

**Scores (0-3; revise any score <2 before saving to Drive)**
| Hook | Motion | Payoff | Send potential |
|---|---|---|---|
| {{0-3}} | {{0-3}} | {{0-3}} | {{0-3}} |

**Finished-media QC (after upload)**
- [ ] `ffprobe` duration ≥50.0 s
- [ ] `freezedetect=n=0.003:d=2.5` shows no freeze ≥2.5 s
- [ ] Contact sheet `fps=1,tile=10x6` shows full-bleed motion
- [ ] First/last frames support the seamless loop
