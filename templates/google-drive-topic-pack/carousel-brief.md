# {{ACCOUNT_NAME}}: Carousel Brief: "{{TOPIC_TITLE}}"

**Account:** {{ACCOUNT_NAME}} ({{HANDLE}})
**Niche:** {{NICHE}}
**Slides:** {{6-10}}
**Size:** 1080x1350 (4:5) or 1080x1440 (3:4); all slides the same ratio; JPEG preferred, under ~8 MB each.
**Theme:** {{id from design/themes.json}}
**Style:** {{VISUAL STYLE, palette, fonts from the brand brief}}

---

## 1. Cover hook options

1. {{Numbered list hook}}
2. {{Contrarian hook}}
3. {{Mistake / question hook}}

**Chosen:** {{n}}

---

## 2. Slides

| Slide | Role and layout | Headline (3-7 words) | Body (max ~25 words) | Visual | Image prompt (text-free plate, optional) |
|---|---|---|---|---|---|
| 1 | Cover: `cover` | {{hook, 6-8 words max}} | {{optional one-line promise}} | {{...}} | {{prompt}} |
| 2 | Stake: `statement` | {{why it matters}} | {{one sentence}} | {{...}} | {{prompt}} |
| 3 | Value: `compare` | {{...}} | {{...}} | {{...}} | {{prompt}} |
| 4 | Value: `number` | {{...}} | {{...}} | {{...}} | {{prompt}} |
| 5 | Value: `photo` | {{...}} | {{...}} | {{...}} | {{prompt}} |
| 6 | Value: `steps` | {{...}} | {{...}} | {{...}} | {{prompt}} |
| {{n-1}} | Recap: `recap` | {{the whole thing as a list}} | {{...}} | {{...}} | {{prompt}} |
| {{n}} | CTA: `cta` | {{one action: save / send / comment keyword / follow}} | {{...}} | {{...}} | {{prompt}} |

---

Layouts: `cover`, `statement`, `number`, `compare`, `list`, `steps`, `photo`, `quote`, `recap`, `cta`. Never the same one three times in a row. Render with `tools/carousel.mjs`.

---

## 3. Design rules

- Margins ~88 px on every side; body text no smaller than ~32 px; strong contrast.
- One visual system across the deck; handle small in the footer; slide numbers (3/8).
- Keep cover text in the central area, clear of ~120 px on every side, for the 3:4 grid crop.
- Use only owned or licensed images; do not fabricate screenshots of real products or people.
- Card layouts belong on this carousel. A companion Reel for the same topic is a separate ≥50.0 s full-bleed motion-first video, not a slide deck of these cards.
- The carousel caption uses always 15 tiered hashtags (see instagram-description.md).

## 4. Checks before upload

- [ ] No overflow, clipping or cramped text
- [ ] Cover readable at thumbnail size and in the grid crop
- [ ] Facts checked against research-context.md
- [ ] Last slide has exactly one CTA
- [ ] Caption prepared with exactly 15 tiered hashtags
