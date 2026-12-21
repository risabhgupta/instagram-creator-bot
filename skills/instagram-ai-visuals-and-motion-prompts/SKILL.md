---
name: Instagram AI Visuals and Motion Prompts
description: "Use when creating AI-generated visuals for Instagram Reels, covers, carousels or Stories: writing image prompts (Nano Banana / Gemini image, Flux and similar), keeping a character or mascot consistent across scenes, making text-free base plates that leave room for graphic overlays, and writing image-to-video motion prompts for Veo, Kling, Seedance, Runway or Sora."
---

# Instagram AI Visuals and Motion Prompts

Produce scene images, consistent characters and animated clips for Instagram content, without garbled text or drifting style.

## 1. Lock the visual system first
Write a short style bible before generating anything and reuse it verbatim in every prompt:
- Style family and render look (e.g. bright 3D clay render, flat vector, editorial photo, paper collage). High-contrast light editorial and neo-brutalist grid styles work alongside dark styles, so the palette can vary by topic while type, layout and cover system stay recognisable.
- Palette with hex codes, lighting (direction, softness, colour temperature), background treatment.
- Line/shape language, texture, camera feel.
- Recurring mascot/character description (see section 3).
- Aspect ratio and resolution for each asset type: 9:16 for Reel scenes and covers, 4:5 or 3:4 for carousel/feed, 9:16 for Stories.
Build a **master image** first (style + character + palette), get it approved, then branch each scene 1-2 edits from the master. Long chains of sequential edits soften detail.

## 2. Image prompt recipe
Write 1-2 natural-language paragraphs in cause-and-effect order, not tag soup:
1. Deliverable and purpose (e.g. "Vertical 9:16 background plate for an explainer Reel scene about ...").
2. Subject and action.
3. Environment.
4. Composition and camera (framing, angle, where the subject sits).
5. Lighting and materials.
6. Style stack from the style bible.
7. Layout instructions (negative space).
8. Constraints / avoid list.
Use physical specifics ("soft window light from the left, matte plastic surfaces") instead of filler like "cinematic, masterpiece, 8k, stunning".
Describe what IS present rather than what is absent; keep negatives for clean exclusions such as "no text, no logos, no watermarks".

## 3. Character / mascot consistency
- Create a **character spec** first: name, species/type, face shape, eyes, colours, outfit, accessories, proportions, personality, signature pose. Get approval before generating many scenes.
- Generate a **character sheet**: front, 3/4, side, back, plus an expression row (neutral, happy, surprised, confused, worried), neutral background, evenly lit.
- In every scene prompt, pass the sheet (and/or master) as a reference image and **repeat the full identity block**. Models have no memory between generations.
- State each reference's role and what NOT to copy: "Image 1 = character sheet: use face, colours, outfit only; ignore its background."
- For edits, change one thing per turn and end with a keep clause: "Keep the exact character, camera angle, lighting and background identical. Change nothing else."
- Never depict real people without consent; avoid real brand logos unless the owner supplied them.

## 4. Text-free base plates
AI text is unreliable, especially small text. Default workflow:
- Generate plates with "no text, no letters, no numbers, no signage" and reserve **clean negative space** where overlays go: top third or centre band inside the safe zone.
- Add all headlines, labels, captions and the handle afterwards as real graphic layers (HTML/CSS, design tool, or video renderer) so spelling, fonts and brand are exact.
- A small in-video beat progress counter (for example `03 / 10`) may be added later as a scene indicator. Do not generate or overlay episode/issue numbering (`#06`, `Ep 7`) on plates, covers or hook cards.
- If text must be generated in-image (rare), use a higher-resolution setting and a model strong at typography, keep it to a few words, and proofread every letter at full size.
Reel safe zone for overlays on 1080x1920: roughly x 90-900, y 250-1440. Cover text must also sit inside the 3:4 grid crop (rows ~280-1640). The cover and first frame are also the Explore tap target: keep the topic readable at thumbnail size.

## 5. Animate stills (image-to-video)
Lock identity, framing, aspect ratio and composition in the still first. The motion prompt then describes only motion, not what is already in the image.
- Lead with subject and action; style goes last.
- **One primary camera move per clip**: slow push-in/dolly forward, pull back, pan left/right, tilt up/down, orbit, crane up, or static with subject motion only. Don't stack moves in a 5-second clip.
- Add subtle ambient motion: "steam rising", "lights gently pulsing", "particles drifting in the light beam", "screen UI elements sliding in".
- Name the end frame: "ends on the finished dish on the table, centred" (or whatever the scene's payoff is).
- Keep clips short (about 4-8 s) and stitch them in the edit; plan which frames must loop or cut cleanly.
- Ask for "no new text, no morphing, no extra objects" where the model accepts constraints.
- Upscale or normalise to 1080x1920, 30 fps after generation; trim any AI-generated audio unless wanted.

Example motion prompt:
```
The mascot leans forward and lifts the lid off the steaming pot; a puff of steam rises and the mascot's eyes light up. Slow push-in on the pot. Warm kitchen lights glow gently. Ends on the mascot smiling at camera. No new text, keep character design identical.
```

## 6. Quality check (look at every asset)
- Character identical across scenes (face, colours, outfit, proportions).
- Style, palette and lighting consistent with the master.
- No garbled text, fake logos, watermarks, extra fingers/limbs, warped objects.
- Negative space is clean where overlays will go; key subject not in UI-covered zones.
- Correct aspect ratio; no letterboxing.
- Rights: use only references the owner owns or may use; label realistic AI media as AI-generated when the platform requires it.

Deliver: style bible, character spec/sheet, per-scene image prompts, generated plates, motion prompts, and a list of any regenerations needed.
