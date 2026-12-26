---
name: Instagram AI Visuals and Motion Prompts
description: "Use when creating AI-generated visuals for Instagram Reels, covers, carousels or Stories: writing image prompts (Nano Banana / Gemini image, Flux and similar), keeping a character or mascot consistent across scenes, making continuous live-action film shots for Reels, locking continuity with reference/ingredient tools, and writing cinematography-first image-to-video motion prompts for Veo, Kling, Seedance, Runway or Sora."
---

# Instagram AI Visuals and Motion Prompts

Produce scene images, consistent characters and animated clips for Instagram content, without garbled text or drifting style.

**Reel owner rules**
- Reels are **full-bleed moving worlds**, not static plates with headline boxes.
- Every shot is a **moving video clip**. An image is only the first frame you hand to an image-to-video model.
- Kinetic text is integrated into the scene later: attached to objects, revealed by camera moves, or placed on surfaces.
- Every Reel shot follows **Film Look** (section 0): photorealistic people, objects and places, filmed like cinema.
- Every scene prompt repeats a **Verbatim Continuity Block**.
- Plan **8-12 clips of 4-8 s each** for a 50-65 s Reel.

Card layouts and reserved negative-space headline bands belong on carousels, static posts, covers, or when the owner explicitly requests them.

## 0. Film Look (every Reel and Reel cover)
A viewer should believe a camera was there. This is mandatory unless the owner explicitly asks for an animated Reel.

### Moving film, not a slideshow
A photo with a zoom, pan or parallax is still a photo, and it is banned as a Reel shot. For every shot:
1. Make or choose the first frame.
2. Turn it into a 4-8 s **video** with an image-to-video or text-to-video model (Veo, Kling, Seedance, Runway), or film it.
3. Direct the time inside the clip: `0-2 s she reaches for the phone; 2-4 s she stops and looks up; 4-6 s she turns it face down`.
4. Move three things at once: the person or object (main action), the camera (one move), and the world (steam, traffic, curtains, passers-by).
5. Watch it to the end. If only the camera moves, generate it again.

**Make it one continuous film**
- Write one short scene, or a chain of linked scenes, with a beginning, a turn and an end. Not a list of illustrated points.
- Give the last frame of each clip to the model as the first frame of the next when the action continues.
- Otherwise cut on movement: a hand starts to reach in the wide shot and lands in the close-up.
- Use plain cuts, with an occasional dissolve. Any whip or push-through must happen in the camera, not as an edit effect. No sliding, split or stacked panels.
- Carry sound across the cut: footsteps, room tone, a door before we see it.

**Animation and effects inside the film**
- Captions and titles animate in on the spoken word, tracked to a wall, screen, page or object.
- Add atmosphere and effects to the live action: dust in light, breath, rain, sparks, screen glow, a hologram the actor reacts to. Match the shot's light, blur and perspective.
- Effects support an action already happening. They never bring a picture to life by themselves.

**Source, in this order:** the owner's own footage; licensed live-action stock; photorealistic AI video. Film hands, faces, food and proof for real whenever possible.

**People ("avatars")**
- Photorealistic adults with natural skin texture, pores, stray hair, uneven features, real fabric and believable weight. No waxy skin, perfect symmetry or fixed stare.
- Cast one lead and keep face, hair, wardrobe and age identical in every shot, using a character sheet as reference.
- Direct behaviour, not poses: "she rereads the line, exhales, folds the paper".
- An AI person is an invented one. Never copy a real person's face or voice without their consent, and never present an AI person as a real customer, expert or witness.
- For a speaking shot, check lip sync frame by frame. If it slips, use a cutaway and voiceover.

**Objects and places**
- Real materials at real scale: scratched metal, creased paper, fingerprints on glass. Correct contact shadows, reflections and gravity.
- Real, lived-in locations with practical light sources in frame.
- Add interface text and labels in the edit, tracked to the object.

**Cinematography.** Every shot in the storyboard names all six:
| Choice | Use |
|---|---|
| Shot size | wide, medium, close-up, insert. Change size or angle at every cut |
| Lens | 24-35mm for place, 50mm for people, 85mm for faces, macro for detail |
| Camera move | one motivated move: dolly, slow push, handheld, tracking, rack focus, or locked off with action |
| Light | one motivated key (window, lamp, street), with its direction and colour; let shadows fall |
| Depth | foreground, subject and background; shallow focus on close shots |
| Blocking | what the person does and where they move |

- Cover each beat like a film scene: establish the place, show the action, cut to a detail or reaction.
- Keep screen direction and eyelines consistent (180-degree rule). Cut on action.
- Shoot or prompt 24 fps with natural motion blur (180-degree shutter), then deliver at 30 fps.
- Apply one restrained grade with natural skin, soft highlights and light grain. No neon glow, HDR halos or beauty filter.

**Prompt pattern**
```
Live-action film still, vertical 9:16. {{shot size}} of {{person or object, with physical detail}} {{doing one action}} in {{real place}}. {{lens}}, {{aperture / depth}}, {{camera height and angle}}. Lit by {{motivated source, direction, colour}}. {{Foreground / background}}. Natural skin and material texture, slight imperfections, natural film grain. CONTINUITY: {{verbatim block}}. Photorealistic photography; no illustration, no 3D render, no text, no logos.
```

**Reject and redo a shot if** it looks drawn, rendered or plastic; hands, teeth, eyes or reflections break; objects melt or change size; feet slide; the face changes between shots; or the light contradicts the previous shot.

If you have neither footage nor a photorealistic **video** generator (an image model alone is not enough), tell the owner and hand over the shot list and prompts. Do not fill the gap with animation or pictures.

## 1. Lock the visual system first
Write a short style bible before generating anything and reuse it verbatim in every prompt:
- Style family. **Reels and Reel covers are always live-action film (section 0).** Carousels and static posts may use others (e.g. editorial photo, flat vector, paper collage). High-contrast light editorial and neo-brutalist grid styles work alongside dark styles, so the palette can vary by topic while type, layout and cover system stay recognisable.
- Palette with hex codes, lighting (direction, softness, colour temperature), background treatment.
- Line/shape language, texture, camera feel / lens.
- Recurring lead person (Reels) or character (carousels), described as in section 3, and a recurring hero object.
- Aspect ratio and resolution for each asset type: 9:16 for Reel scenes and covers, 4:5 or 3:4 for carousel/feed, 9:16 for Stories.
Build a **master image** first (style + character + palette), get it approved, then branch each scene 1-2 edits from the master. Long chains of sequential edits soften detail.

Start from a theme in `design/themes.json`: it already has the palette, light, set, props, moving air and camera. Then replace generic props with things from the owner's real life.

### 1.0 Build the surroundings
A subject on a plain gradient looks generated. Describe a place someone could walk into:
- **Set:** where exactly, and what is worn or used there.
- **Light:** source, direction, time of day, colour temperature. One key light, kept across the Reel.
- **Props:** two or three that belong to the story, one of them the hero object.
- **Depth:** something near the lens, the subject, something happening behind.
- **Air:** the ambient motion (steam, dust, ripples, leaves).
- **Imperfection:** a crumb, a crease, an uneven stack. Avoid spotless symmetry and glossy skin.

Fill the frame with the theme's `surroundings` block, then paste the same words into the Continuity Block below.

### 1.1 Verbatim Continuity Block
Write this block once and paste it **unchanged** into every Reel scene prompt and every motion prompt:

```
CONTINUITY: subject identity = {{full character/subject spec}}; palette = {{hex codes}}; lighting = {{direction, softness, colour temperature}}; lens feel = {{e.g. 35mm, slight wide, shallow depth}}; surroundings = {{set, props, air from the theme}}; recurring hero object = {{object, colour, material, scale}}. Keep these identical to the master.
```

Models have no memory between generations. A shortened or paraphrased continuity block is a continuity break.

### 1.2 Reference and ingredient locking
- **Nano Banana 3 (first frames and covers only):** pass the master and character sheet as references on every scene.
- **Veo 3.1 Ingredients:** lock character, hero object, palette and environment as ingredients; reuse the same ingredient set on every clip.
- **Kling 3.0 Elements:** lock Elements for subject identity, wardrobe and hero object; attach the same Elements to every clip.
- Other models: pass the master image plus the continuity block, and state each reference's role.

## 2. Image prompt recipe
Write 1-2 natural-language paragraphs in cause-and-effect order, not tag soup:
1. Deliverable and purpose (e.g. "Vertical 9:16 full-bleed moving-world plate for a Reel scene about ...").
2. Subject and action.
3. Environment that fills the 9:16 frame edge to edge.
4. Composition and camera (framing, angle, where the subject sits). For Reels, compose a world the camera can travel through.
5. Lighting and materials.
6. Style stack from the style bible.
7. Depth: what is in the background and foreground, and any surface where kinetic text can later sit (a label, a wall, a page, a screen in the world).
8. Verbatim Continuity Block.
9. Constraints / avoid list.
Use physical specifics ("soft window light from the left, matte plastic surfaces") instead of filler like "cinematic, masterpiece, 8k, stunning".
Describe what IS present rather than what is absent; keep negatives for clean exclusions such as "no text, no logos, no watermarks".

For **carousels, static posts and covers**, clean negative space for a title is still appropriate. For **Reels**, fill the frame; do not leave a top headline band or a bottom caption band as empty cards.

## 3. Character consistency
Reels use a photorealistic person. Mascots are for carousels and static posts only.
- Create a **character spec** first: name, species/type, face shape, eyes, colours, outfit, accessories, proportions, personality, signature pose. Get approval before generating many scenes.
- Generate a **character sheet**: front, 3/4, side, back, plus an expression row (neutral, happy, surprised, confused, worried), neutral background, evenly lit.
- In every scene prompt, pass the sheet (and/or master) as a reference image and **repeat the full identity block** inside the Continuity Block.
- State each reference's role and what NOT to copy: "Image 1 = character sheet: use face, colours, outfit only; ignore its background."
- For edits, change one thing per turn and end with a keep clause: "Keep the exact character, camera angle, lighting and background identical. Change nothing else."
- Never depict real people without consent; avoid real brand logos unless the owner supplied them.

## 4. Text-free plates, then kinetic in-scene type
AI text is unreliable, especially small text. Default workflow:
- Generate plates with "no text, no letters, no numbers, no signage".
- Add headlines, labels, captions and the handle afterwards as real graphic layers (HTML/CSS, design tool, or video renderer) so spelling, fonts and brand are exact.
- On Reels, place those layers **in the scene**: tracked to an object, revealed by a camera move, or sitting on a surface. Keep them inside the safe zone `x 90-900, y 250-1440` on 1080x1920.
- A small in-video beat progress counter (for example `03 / 10`) may be added later as a scene indicator. Do not generate or overlay episode/issue numbering (`#06`, `Ep 7`) on plates, covers or hooks.
- If text must be generated in-image (rare), use a higher-resolution setting and a model strong at typography, keep it to a few words, and proofread every letter at full size.
Cover text must sit inside the 3:4 grid crop (rows ~280-1640). The cover and first frame are also the Explore tap target: keep the topic readable at thumbnail size.

## 5. Animate stills (image-to-video)

### 5.1 Cinematography-First Motion Prompt Template
Lock identity, framing, aspect ratio and composition in the still first. The motion prompt then describes motion, not a new look.

```
[Camera move] + [Subject] + [Action] + [Secondary ambient motion] + [End-frame matching next shot] + [Continuity block] + No new text
```

Example:
```
Slow push-in, 50mm, on the home cook as she lifts the lid off the steaming pot; steam rises through warm window light from the left. Ends on the open pot centred, matching the next shot's first frame. CONTINUITY: subject identity = ...; palette = ...; lighting = ...; lens feel = ...; recurring hero object = the copper pot. No new text, no morphing, no extra objects.
```

Rules:
- **One primary camera move per clip**: slow push-in/dolly forward, pull back, pan left/right, tilt up/down, orbit, crane up, or a locked camera with strong subject motion. Don't stack moves in a 4-8 s clip.
- Secondary ambient motion is required so the clip never sits still: steam, drifting particles, cloth, light pulse, background traffic, a second object moving.
- Name the end frame so it can seed the next clip.
- Keep clips **4-8 s**. A 50-65 s Reel needs **8-12 clips**.
- Ask for "no new text, no morphing, no extra objects" where the model accepts constraints.
- Upscale or normalise to 1080x1920, 30 fps after generation; trim any AI-generated audio unless wanted.
- Never use a Ken Burns zoom, pan or parallax over an image. The movement must be inside the clip.

### 5.2 Transition Playbook
Plan the handoff in the storyboard's Camera / Transition Out column:
- **Match cuts:** same shape, colour or motion across the cut.
- **First/last frame transitions:** design clip N's last frame to become clip N+1's first frame.
- **Frame chaining:** seed clip N+1's first frame with clip N's last frame (image-to-video start frame).
- **Whip / push-through:** camera travels through a foreground object into the next world.
- **Object match:** cut from the hero object to a similar shape in the next beat. Avoid morphs in Reels; they break the film look.

Avoid hard cuts onto a static card, a freeze, or a new unrelated plate.

### 5.3 Depth inside the clip
Ask for three depths in every video prompt: a background with its own life, the subject acting, and something passing or resting near the lens. Depth must come from the filmed or generated scene. Do not cut an image into layers and slide them.

## 6. Quality check (look at every asset)
- Film Look passed on every Reel shot; nothing on the reject list.
- Character identical across scenes (face, colours, outfit, proportions).
- Continuity Block present and identical in every prompt.
- Style, palette, lighting direction and lens feel consistent with the master.
- Full-bleed 9:16 world; no empty headline band, no caption card baked into the plate.
- Every shot is video with movement inside the scene; no image, zoomed image or sliding layers.
- Motion prompts name camera, subject action, ambient motion, end frame, continuity block, and "No new text".
- No garbled text, fake logos, watermarks, extra fingers/limbs, warped objects.
- Key subject and later kinetic text stay inside UI-safe zones.
- Correct aspect ratio; no letterboxing.
- Rights: use only references the owner owns or may use; label realistic AI media as AI-generated when the platform requires it.

Deliver: style bible, Verbatim Continuity Block, character spec/sheet, per-scene first-frame prompts, timed video prompts, video clips, cinematography-first motion prompts, transition plan, and a list of any regenerations needed.
