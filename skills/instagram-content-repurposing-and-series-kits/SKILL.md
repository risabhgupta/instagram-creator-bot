---
name: Instagram Content Repurposing and Series Kits
description: "Use when turning one researched topic, script, article, video or winning post into a coordinated Instagram kit: a Reel, a carousel, a Story sequence, cover and thumbnail variants, and motion-graphic explainer assets, with each format rewritten natively, a shared visual system, and a posting order."
---

# Instagram Content Repurposing and Series Kits

One well-researched topic can become a small kit of formats that reinforce each other. Extract standalone pieces; don't summarise.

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
| Claim, news, deadline, story, demo | Reel | needs motion, pace, a payoff |
| Steps, checklist, framework, comparison | Carousel | people re-read and save |
| Single striking number or quote | Static post or Story frame | glanceable |
| Question, opinion, misconception | Story poll/quiz | invites interaction |
| Follow-up questions from comments | Sequel Reel or carousel | series potential |

Each piece must stand on its own; the viewer may never see the others. Never write "as shown in my Reel".

## 3. Plan the kit
```
KIT · <topic>
Day 0  REEL       hook: "..."          angle: news/explainer      CTA: send/save
Day 0  STORIES    3-4 frames           share Reel + poll
Day 2  CAROUSEL   cover: "..."         the checklist/steps        CTA: save
Day 4  REEL #2    sequel answering top comment / FAQ
Assets: Reel cover, carousel cover, Story frames, Highlight candidate
```
- Vary hooks across pieces; the same hook shape repeated reads as a content mill.
- Lead with the strongest piece; schedule the save-worthy carousel while interest is fresh.
- Adapt natively: a Reel script is spoken and timed; a carousel is read and skimmed; Stories are conversational.

## 4. Shared visual system
- One style bible for the kit: palette, fonts, label style, mascot/illustration style, cover layout.
- Covers: Reel cover 1080x1920 with title inside the 3:4 grid crop; carousel cover 1080x1350 or 1080x1440 with text in the centre; Story frames 1080x1920 with text between y ~250 and ~1600.
- Reuse generated plates and graphics across formats by re-cropping and re-laying out, not by stretching.

## 5. Motion-graphic explainer assets
For diagrams, flows, counters, maps or charts inside a Reel or carousel, prefer code-driven graphics over AI video: text stays exact and timing is controllable.
- **HTML/CSS/SVG + headless browser frame capture** (Playwright/Puppeteer): render each frame by setting time deterministically, then encode with FFmpeg. Good for UI mockups, kinetic text, cards.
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
- Facts consistent across formats and sourced.
- Visual system consistent; covers readable on the grid.
- Formats match specs; kit order and dates proposed.
- Deliver: kit plan, per-format briefs or drafts, asset list, and file paths for produced assets.
