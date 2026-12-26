---
name: Instagram Carousel and Static Post Design
description: "Use when creating an Instagram carousel (swipe post) or a single-image feed post: choosing carousel vs Reel, slide structure and copy, cover hook, 1080x1350 or 1080x1440 layout, building slides as HTML and rendering PNGs/JPEGs, and checking overflow, contrast and grid crop before handoff."
---

# Instagram Carousel and Static Post Design

Make finished, post-ready carousel slides or a single feed image, plus the caption brief.

## When to use which
- **Carousel**: the idea has sequence and rewards re-reading: steps, checklist, framework, comparison, before/after, a list worth screenshotting. A swipe is an interaction; carousels can be re-shown starting from a later slide to people who skipped, so slide 2 must stand on its own.
- **Single image**: one claim, quote, announcement or striking visual.
- **Reel**: motion, a face, a process/journey/transformation, or a payoff that must be seen happening. Reels are full-bleed and ≥50.0 s; they are not slide decks.
- Card layouts, headline cards and list slides belong on carousels and static posts. Use them on a Reel only when the owner explicitly requests a card treatment.
If the idea is one claim with no visual, say so and suggest the better format.

## Sizes
| Use | Size | Notes |
|---|---|---|
| Carousel / feed, portrait | 1080x1350 (4:5) | Most feed space; safe default |
| Tallest feed format | 1080x1440 (3:4) | Matches the profile grid tile |
| Square | 1080x1080 (1:1) | Quotes, simple graphics |
| Avoid | 1.91:1 landscape | Least feed space |

- All slides in a carousel must share one ratio; the first slide sets it.
- Format: JPEG or PNG (JPEG is the safest for upload), up to 20 slides; keep images under ~8 MB.
- Profile grid shows 3:4 tiles. A 4:5 slide loses ~67 px top and bottom on the grid; a 3:4 slide is shown whole. Keep cover text in the central area, clear of ~120 px on every side, so any crop stays fine.

## Slide structure (6-10 slides; under 5 the swipe rarely starts, 20 is rarely finished)
```
1        COVER    hook, 6-8 words max, biggest type in the deck, legible at thumbnail size. Optional one-line promise.
2        STAKE    why it matters, one sentence. Works as a second cover, so no pure setup.
3..N-2   VALUE    one idea per slide: headline 3-7 words, at most ~25 words total (ideally <=15 on-slide words).
N-1      RECAP    the whole thing as a list. The screenshot/send slide: readable with no context.
N        CTA      one action: save, send to someone, comment a keyword, or follow.
```
- Each slide should give a reason to swipe to the next (open loop, numbering, partial reveal).
- Number slides (3/8) so readers see the end.
- Put the handle small in the footer of every slide, same position; screenshots travel.
- Do not put a logo on the cover if it competes with the hook.

## Plan before rendering
Offer 3 cover hook options from different angles (numbered list, contrarian, mistake, question, bold claim, before/after) and a one-line outline per slide. Then write final slide text.

## Design rules
- One visual system across the deck: same theme, margins, type scale and footer.
- Margins ~88 px on every side; nothing important closer than that to an edge.
- One dominant element per slide; align left edges; leave space. If a slide feels full, split it.
- Type: body no smaller than ~32 px (read on a phone at a third of size); strong contrast (aim for 7:1 for text).
- Use brand colours/fonts if a brand kit exists; otherwise pick one palette and one accent colour.
- Images: only the user's own or licensed images, screenshots or logos. Do not fabricate screenshots of real products. Otherwise design with type, numbers, cards and simple shapes.
- Build each element as its own positioned layer so later edits ("move the title up") are one change.

## Themes and layouts
Pick the account's theme from `design/themes.json`, write a deck JSON and render it:
```bash
node tools/carousel.mjs deck.json --theme <id> --out output/carousel
```
- **Vary the rhythm.** Never use the same layout three times in a row. A strong default: cover, statement, compare, number, photo, steps, recap, cta.
- **One idea per slide:** one sentence, one number or one image.
- **Carry the swipe.** The continuous ribbon runs through the whole deck, so each edge shows something unfinished. Do not add "swipe" text or arrows.
- **Include real evidence.** At least one `photo` slide when the topic can be photographed.
- **Cutout covers:** a transparent PNG of the subject under a huge headline is the strongest option when you have a clean photo.
- **One accent word per headline**, marked with `*asterisks*`.
- **Consider music.** Instagram's head has said carousels with music seem to do better; use a licensed track that suits the theme.
- If the tool says copy does not fit, cut words. Do not shrink the type.

Layouts and fields are in `tools/README.md`. Hand-build only what the tool cannot do.

## Build by hand (HTML -> image)
```html
<!-- slide-01.html -->
<style>
  html,body{margin:0}
  .slide{position:relative;width:1080px;height:1350px;overflow:hidden;background:#F7F1E6;color:#1B1B1B;font-family:Inter,Arial,sans-serif}
  .L{position:absolute}
  .hook{font-size:112px;font-weight:800;line-height:1.05}
  .foot{left:88px;right:88px;bottom:60px;display:flex;font-size:30px;opacity:.7}
</style>
<div class="slide">
  <div class="L hook" style="left:88px;top:380px;width:904px">Your 6-word cover hook</div>
  <div class="L foot"><span>@handle</span><span style="margin-left:auto">1/8</span></div>
</div>
```
```bash
# Playwright (Node or Python) screenshot at exact size
npx playwright screenshot --viewport-size=1080,1350 slide-01.html slide-01.png
# or headless Chrome
google-chrome --headless --disable-gpu --hide-scrollbars --window-size=1080,1350 --screenshot=slide-01.png slide-01.html
# contact sheet to review the whole deck
ffmpeg -pattern_type glob -i 'slide-*.png' -vf "scale=270:-1,tile=4x2" -frames:v 1 sheet.png
# JPEG for upload
python3 -c "from PIL import Image; Image.open('slide-01.png').convert('RGB').save('slide-01.jpg', quality=92)"
```
Wait for web fonts to load before capturing.

## Check before handoff (open the sheet and full-size slides)
- No text overflow, clipping, or elements off canvas.
- Nothing important within ~88 px of an edge or touching another layer.
- No slide over ~30 words; no dangling 1-2 word last lines.
- Contrast is strong; all slides look like one deck.
- Cover readable at thumbnail size and inside the grid crop (simulate: crop the centre 3:4 or compare with neighbouring posts).
- Handle and numbering consistent; last slide has exactly one CTA.
Re-render after every fix.

## Deliver
Slides in posting order (paths), the HTML sources, the contact sheet, alt text for each slide (at least the cover; describe the content with the topic keywords), and the caption direction (for carousels the caption's first line is a hook, since the cover already used its few words). Every carousel caption uses **always 15** tiered hashtags per *Instagram Caption, Publishing and Growth*.

## Alignment (every slide)
Follow **Text and layout alignment** in `instagram-reel-voiceover-captions-and-sound-design`. Keep the title, body, rows and handle on the same edges on every slide, so nothing jumps during the swipe. `carousel.mjs` stops and names any block that is out of line, but still look at each slide at full size.
