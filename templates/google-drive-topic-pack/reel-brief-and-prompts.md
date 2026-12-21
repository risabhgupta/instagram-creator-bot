# {{ACCOUNT_NAME}}: Reel Brief: "{{TOPIC_TITLE}}"

**Account:** {{ACCOUNT_NAME}} ({{HANDLE}})
**Niche:** {{NICHE}}
**Format:** {{~45}}-second 9:16 vertical Instagram Reel (1080x1920), **{{VISUAL STYLE}}**
**Deliverable:** Brief and AI visual prompts. Generate the keyframes in Nano Banana (or another image model), animate with a video model (Veo, Kling, Seedance, Runway) or the editor of choice, and upload the finished MP4 and cover to this folder.

---

## 1. Topic overview

{{Two or three short paragraphs explaining the topic accurately.}}

**The core story, in one line:** {{one sentence}}
**Locked nameable topic (Your Algorithm):** {{one short noun phrase, used in spoken audio, on-screen text, caption and alt text}}

### Why it's trending right now ({{DATE}})
- **{{DATE}}:** {{signal + source}}
- **{{DATE}}:** {{signal + source}}

---

## 2. Hook options

Default to recognition hooks. Include at least two recognition formulas. Use a "How to..." opening only if it clearly beats the recognition options.

| # | Formula | Spoken hook | On-screen hook (3-7 words) |
|---|---|---|---|
| 1 | {{Bad news up front}} | "{{...}}" | "{{...}}" |
| 2 | {{You know that feeling when}} | "{{...}}" | "{{...}}" |
| 3 | {{Expectation vs reality}} | "{{...}}" | "{{...}}" |
| 4 | {{Number / stat / question / other}} | "{{...}}" | "{{...}}" |

**Chosen hook:** #{{n}}, because {{reason}}.

---

## 3. Storyboard ({{~45}} s, 9 beats)

| Time | Beat | Voiceover | On-screen text | Visual / motion | Audio cue |
|---|---|---|---|---|---|
| 0:00-0:02 | Hook | {{...}} | {{...}} | {{motion from frame 1}} | {{...}} |
| 0:02-0:07 | Stake | {{...}} | {{...}} | {{...}} | {{...}} |
| 0:07-0:12 | Point 1 | {{...}} | {{...}} | {{...}} | {{...}} |
| 0:12-0:17 | Point 2 | {{...}} | {{...}} | {{...}} | {{...}} |
| 0:17-0:22 | Re-hook | {{...}} | {{...}} | {{...}} | {{...}} |
| 0:22-0:28 | Point 3 | {{...}} | {{...}} | {{...}} | {{...}} |
| 0:28-0:34 | Checklist / payoff build | {{...}} | {{...}} | {{...}} | {{...}} |
| 0:34-0:40 | Payoff | {{...}} | {{...}} | {{...}} | {{...}} |
| 0:40-0:45 | Ask + loop | {{...}} | {{...}} | {{echo the hook}} | {{...}} |

---

## 4. Voiceover script

```
{{Full voiceover, ~150-165 words per minute}}
```

Word count: {{n}}. Estimated length: {{s}} s. Voice direction: {{tone, pace, emphasis}}.

## 5. On-screen captions

- Burned-in captions, max 2 lines, 3-5 words per line, inside the safe zone (x 90-900, y 250-1440 on 1080x1920).
- Highlight 1-3 keywords per scene in {{ACCENT COLOUR}}.
- Caption phrases: {{list with timings}}

---

## 6. Style bible (reuse verbatim in every prompt)

- **Style:** {{e.g. bright 3D clay render / flat vector / editorial photo / high-contrast light editorial / neo-brutalist grid / dark editorial}}
- **Palette:** {{hex codes}}
- **Lighting:** {{direction, softness, colour temperature}}
- **Background:** {{treatment}}
- **Characters / mascot:** {{character spec, if any}}
- **Typography for overlays:** {{font, weight}} (added in editing, not generated)

---

## 7. Scene prompts (Nano Banana or other image model)

Generate text-free base plates and add all text later as graphic layers.

**Scene 1: Hook**
```
Vertical 9:16 background plate for an Instagram Reel scene about {{topic}}. {{Subject and action}}. {{Environment}}. {{Composition and camera}}. {{Lighting and materials}}. {{Style bible line}}. Leave clean negative space in the {{top third / centre band}} for text overlays. No text, no letters, no logos, no watermarks.
```

**Scene 2: {{Beat}}**
```
{{prompt}}
```

**Scene 3: {{Beat}}**
```
{{prompt}}
```

*(Repeat for every scene.)*

## 8. Motion prompts (optional, for image-to-video models)

**Scene 1**
```
{{Subject action}}. {{One camera move}}. {{Subtle ambient motion}}. Ends on {{end frame}}. No new text, keep character design identical.
```

---

## 9. Cover prompt (1080x1920, 3:4 grid safe)

```
Vertical 9:16 Instagram Reel cover background for "{{topic}}". {{Subject}}. {{Style bible line}}. Keep the central area calm for a large title. No text, no logos, no watermarks.
```

- Add the cover title (3-7 words) in editing: "{{COVER TITLE}}".
- Title must sit inside rows ~280-1640 so it survives the 3:4 profile grid crop.
- Cover and frame 0 must earn an Explore tap to full-screen: readable locked topic, strong contrast.
- Optional in-video beat counter (`03 / 10`) is allowed. Do not put episode/issue numbering (`#06`, `Ep 7`) on the cover or hook card.

---

## 10. Audio and SFX notes

- **Voice:** {{voice / TTS engine, settings}}
- **Music:** {{mood, energy}}; licensed or platform library only; ducked 12-18 dB under the voice.
- **SFX map:** {{beat -> sound, e.g. whoosh on transitions, pop on icons, chime on payoff}}
- **Loudness:** about -14 LUFS integrated, true peak at or below -1 dBTP.

---

## 11. Accuracy notes

- {{Facts used, sources, placeholders}}
