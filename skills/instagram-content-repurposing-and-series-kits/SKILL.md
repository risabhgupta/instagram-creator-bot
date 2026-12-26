---
name: Instagram Content Repurposing and Series Kits
description: "Use when turning one researched topic, script, article, video or winning post into a coordinated Instagram kit: a ≥50 second motion-first Reel, a carousel, a Story sequence, cover and thumbnail variants, and motion-graphic explainer assets, with each format rewritten natively, 15 tiered hashtags on every feed post, a shared visual system, and a posting order."
---

# Instagram Content Repurposing and Series Kits

One well-researched topic can become a small kit of formats that reinforce each other. Extract standalone pieces; don't summarise.

**Every Reel in a kit obeys the same owner rules as a standalone Reel:** finished runtime **≥50.0 seconds** (target 50-65 s), **full-bleed motion-first** storytelling with no slide-style / PowerPoint / card-deck beats, and **always 15** tiered hashtags on the caption (3 exact-topic + 4 niche + 3 format/audience + 3 broader category + 2 series/brand). Card layouts belong on the carousel, not the Reel.

## 1. Build the source brief
From the topic research or source asset, list:
- The one core message (one sentence).
- **Extracts** that stand alone: claims, numbers, steps/mechanisms, mistakes, stories, quotable lines, FAQs.
- Verified facts with sources; mark anything unverified.
- Audience and goal.
If there are fewer than ~4 solid extracts, the source is thin for a multi-format kit; say so.

## 2. Map extracts to formats
| Extract | Best format | Why |
|---|---|---|
| Claim, news, deadline, story, demo, process/journey | Reel | needs motion, pace, a ≥50 s complete payoff |
| Steps, checklist, framework, comparison, card list | Carousel | people re-read and save; card layouts belong here |
| Single striking number or quote | Static post or Story frame | glanceable |
| Question, opinion, misconception | Story poll/quiz | invites interaction |
| Follow-up questions from comments | Sequel Reel or carousel | series potential |

Each piece must stand on its own; the viewer may never see the others. Never write "as shown in my Reel".

## 3. Plan the kit
```
KIT · <topic>
Day 0  REEL       hook: "..."          50-65 s motion-first      CTA: send to <specific person>
Day 0  STORIES    3-4 frames           share Reel + poll
Day 2  CAROUSEL   cover: "..."         the checklist/steps        CTA: save
Day 4  REEL #2    sequel answering top comment / FAQ   ≥50.0 s, motion-first
Assets: Reel cover, carousel cover, Story frames, Highlight candidate
```
- Vary hooks across pieces; the same hook shape repeated reads as a content mill.
- Lead with the strongest piece; schedule the save-worthy carousel while interest is fresh.
- Adapt natively: a Reel script is spoken and timed; a carousel is read and skimmed; Stories are conversational.

## 4. Shared visual system
- One style bible for the kit: palette, fonts, label style, lead person, cover layout. The Reel and its cover stay live-action film; illustration or mascots are for carousels only.
- Covers: Reel cover 1080x1920 with title inside the 3:4 grid crop; carousel cover 1080x1350 or 1080x1440 with text in the centre; Story frames 1080x1920 with text between y ~250 and ~1600.
- Reuse generated plates and graphics across formats by re-cropping and re-laying out, not by stretching.

## 5. Motion-graphic explainer assets
For diagrams, flows, counters, maps or charts, prefer code-driven graphics over AI video: text stays exact and timing is controllable. In a Reel, place them inside a filmed shot (on a screen, page or wall); never cut to a full-screen graphic.
- **HTML/CSS/SVG + headless browser frame capture** (Playwright/Puppeteer): render each frame by setting time deterministically, then encode with FFmpeg. Good for UI mockups and kinetic text integrated into a moving Reel scene. Card layouts stay on carousels.
- **Remotion** (React): reusable components, data-driven scenes, captions.
- **Manim Community** (Python): precise diagrams, graphs, transformations. Vertical output:
```python
from manim import *
config.pixel_width = 1080
config.pixel_height = 1920
config.frame_height = 16
config.frame_width = 9
```
```bash
manim render -qh --fps 30 scene.py Explain      # 1080p-class render; check output size is 1080x1920
```
- **Motion Canvas** or similar TypeScript animation tools for timeline-based vector animation.
Keep graphics inside safe zones, animate one idea per beat, and time reveals to voiceover keywords.

## 6. Cross-posting outside Instagram (optional)
If asked to adapt to TikTok, YouTube Shorts or LinkedIn: remove Instagram watermarks, adjust safe zones and caption conventions, rewrite the caption natively, and never copy-paste captions unchanged.

## 7. Check
- Each piece has its own hook and stands alone.
- Every Reel in the kit is **≥50.0 s**, full-bleed motion-first, with re-hooks at ~15 s and ~32 s, a specific send trigger, and a seamless loop.
- Zero slide-style / card-deck beats on Reels; card layouts used only on carousels or when the owner explicitly requests them.
- Every feed caption uses **exactly 15** relevant, non-duplicate hashtags in the 3+4+3+3+2 mix (fallback to the top 5 exact-topic/niche tags only if the uploader rejects more than 5).
- Facts consistent across formats and sourced.
- Visual system consistent; covers readable on the grid.
- Formats match specs; kit order and dates proposed.
- Deliver: kit plan, per-format briefs or drafts, asset list, and file paths for produced assets.
