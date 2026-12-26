---
name: Instagram Account Onboarding and Delivery
description: "Use when onboarding a new creator or launching an Instagram account in any niche, from creating the account and capturing the niche/brand brief to setting up the Google Drive content workspace, generating Markdown content packs for Nano Banana or third-party AI models, running the Pre-Delivery Quality Gate (≥50 s motion-first Reels, 15 hashtags), publishing finished posts, and running the post-publish growth loop."
---

# Instagram Account Onboarding and Delivery

The end-to-end playbook that ties the other 11 Instagram skills together, for **any niche**: fitness, cooking, personal finance, travel, design, education, parenting, beauty, fashion, lifestyle, local business, pets, crafts, tech, and anything else. It takes a creator from "no account yet" to a published, amplified and reviewed post, and it repeats as a content loop after that.

Folder and file names below are conventions. Adapt them to the owner's tools, but keep one topic per folder and Markdown briefs that any AI image or video model can follow.

## Strict rule: apply every skill, cross-verify everything
This applies to every stage below, on every job.

**Apply all 12 skills**
- At the start of a job, list all 12 skills. Mark each one *apply* or *not applicable*, with a one-line reason for the second. "Short on time" and "not asked for" are not reasons.
- Open and read each applied skill before its stage. Never work from memory or from an earlier job.
- Follow every step and gate in it. When two skills disagree, use the stricter rule.
- Applying a skill never replaces the owner's permission: publishing, commenting, messaging and profile changes still need an explicit request. Until then, prepare a plan or draft.

**Cross-verification**
| Item | Check it a second way |
|---|---|
| Facts, numbers, quotes | two independent reliable sources, at least one primary. Two articles repeating one report count as one source. With only one, say so in the wording or cut the claim |
| Names, dates, prices, rules | the official page, on the day of delivery |
| Script, captions, on-screen text, caption copy | compare them with each other and with `research-context.md`; the same claim must match everywhere |
| Reel file | `qc.mjs`, then look at the frames: hook, every cut, payoff, last frame |
| Film Look and continuity | compare each shot with the master and with the shots either side of it |
| Voice | compare a transcript of the finished audio with the script; ask the owner to listen |
| Caption and hashtags | `post-check.mjs`, then read it once as a stranger |
| Published post | open the live post and the grid; do not trust the upload message |

- If two checks disagree, stop, find out which is wrong, fix it and run both again. After any fix, repeat every check the fix could affect.
- If a check cannot be run, mark it *not verified* and tell the owner. Never guess a pass.

**Skill and verification log.** Keep it at the end of `research-context.md`, and give the owner a short summary:
| Skill or item | Applied / N/A (reason) | First check | Second check | Result |
|---|---|---|---|---|

## Stage 0: Account creation and setup
1. **Create or connect the account.** The owner creates the Instagram account themselves (app or web) or signs in to an existing one. Never ask for, type, store or transmit passwords, one-time codes or recovery codes; the owner completes every sign-in, verification and security step personally.
2. **Switch to a professional account** (Creator for individuals and personalities, Business for brands, shops and organisations) so Insights, scheduling, category labels and professional tools are available.
3. **Secure the account:** the owner turns on two-factor authentication and reviews login activity.
4. **Profile basics** (apply *Instagram Profile SEO and Grid Optimization*): profile photo or logo, searchable name field (brand + niche keywords people type), handle, 150-character bio (who it's for + what you post + proof or offer), link, category.
5. Record the account handle, account type and owner preferences (cross-posting, AI-content labelling, language, tone) in the brand brief.

## Stage 1: Niche and brand intake
Capture only what is missing; propose sensible defaults for the rest:
- **Niche and sub-niche**, and the audience (who, what they struggle with or want, where they are).
- **Goal:** reach, followers, saves/sends, community, leads, sales or bookings.
- **Content pillars:** 3-5 recurring themes the account will own.
- **Formats:** faceless motion-first Reels (≥50.0 s, full-bleed), talking head, voiceover over footage, carousels, static posts, Stories. Card layouts belong on carousels unless the owner explicitly requests them on a Reel.
- **Visual identity:** Reels are always live-action film with real or photorealistic people and objects. For carousels, a style family (e.g. bright 3D clay, flat vector, editorial photo, hand-drawn, paper collage, high-contrast light editorial, neo-brutalist grid, dark editorial), palette, fonts, mascot or on-camera person, cover system. Palette may vary by topic.
- **Voice and tone:** language, humour, formality, words to avoid.
- **Constraints:** claims that need care (health, finance, legal), disclosure rules, licensed media only, brand partners.
- **Cadence and tools:** posts per week, preferred AI models (Nano Banana, Veo, Kling, Seedance, Runway, image tools), editors (CapCut, Canva, Remotion), voiceover tools.
- **Approval rules:** what may be published without asking, and what always needs the owner's explicit approval (default: every publish, comment, DM and profile change).

Show the owner two or three themes from `design/themes.json` that suit the niche, rendered with their own words (`node tools/carousel.mjs`), and let them choose a home theme. Existing brand colours always win.

Save the result as `instagram-content/_brand/brand-brief.md`, using `templates/google-drive-topic-pack/brand-brief.md`, and reuse it for every topic. It fixes the theme, surroundings, voice and sound.

## Stage 2: Google Drive content workspace
Create (or locate) a root folder named `instagram-content/` with this layout:

```
instagram-content/
  _brand/
    brand-brief.md            niche, audience, pillars, style bible, voice, preferences
    style-bible-master.png    approved master image (optional)
  <topic-slug>/               one subfolder per post or content kit
    research-context.md       trend evidence, verified facts, guardrails, runner-ups
    reel-brief-and-prompts.md storyboard, voiceover, captions, style bible, AI prompts, cover prompt
    carousel-brief.md         optional: slide-by-slide carousel brief
    instagram-description.md  caption, hashtags, pinned comment, alt text, posting checklist
    <finished media>          MP4 Reel, cover PNG, carousel slides, Story frames (added later)
```

Blank starting points are in `templates/google-drive-topic-pack/` in this repository. Markdown files are the hand-off format: the owner (or another AI tool) can open them, generate media with Nano Banana or any third-party model, and upload the results back into the same folder.

## Stage 3: Research and pick the next topic
- Apply *Instagram Trend Research and Content Ideas*: gather trend signals, outlier posts in the niche, upcoming dates and evergreen questions; score candidates; recommend one topic plus runner-ups.
- For an existing account, also apply *Instagram Retention Diagnostics and Iteration* to learn from past posts before choosing.

## Stage 4: Write the content pack
Create the topic subfolder and fill it using the templates:
1. `research-context.md`: why this topic now, the locked nameable topic, verified facts with sources, accuracy guardrails, runner-ups.
2. `reel-brief-and-prompts.md`: apply *Instagram Reel Script and Storyboard* for the locked topic, recognition hooks, a 50-65 s voiceover (~125-175 words), kinetic in-scene captions and the timed full-bleed storyboard with Camera / Transition Out and Continuity Anchor columns; apply *Instagram AI Visuals and Motion Prompts* for the style bible, Verbatim Continuity Block, layered text-free scene plates, per-scene Nano Banana prompts, cinematography-first motion prompts for video models, and the 1080x1920 cover prompt with the title inside the 3:4 grid crop; apply *Instagram Reel Voiceover, Captions and Sound Design* for voice direction, kinetic caption style and the SFX/music map including re-hook risers.
3. `carousel-brief.md` when a carousel fits: apply *Instagram Carousel and Static Post Design*.
4. `instagram-description.md`: apply *Instagram Caption, Publishing and Growth* for the caption, **always 15** tiered hashtags (3 exact-topic + 4 niche + 3 format/audience + 3 broader category + 2 series/brand), a specific send CTA, a debate/identity pinned starter comment, alt text and checklist; add the optional Story plan from *Instagram Stories, Highlights and Engagement Funnels*. Lock one nameable topic across spoken audio, on-screen text, caption search phrases and alt text.
5. For a multi-format kit, apply *Instagram Content Repurposing and Series Kits* to plan the Reel, carousel, Stories and series episodes together.

Every prompt must be self-contained (models have no memory), ask for no text inside generated images unless intended, name the aspect ratio, and repeat the Verbatim Continuity Block.

## Stage 4b: Pre-Delivery Quality Gate
Run this gate before saving a content pack to Drive, and again before publishing finished media. Deterministic checks first; then score. Revise any score below 2 before saving to Drive.

**Deterministic checks**
- [ ] Reel runtime plan and, once media exists, `ffprobe` duration **≥50.0 s** (target 50-65 s).
- [ ] Zero slide / PowerPoint / card-deck beats; no shot or frame range without meaningful motion for >2-3 s (`freezedetect=n=0.003:d=2.5` on finished media).
- [ ] Re-hooks planned (and present) at ~15 s and ~32 s.
- [ ] Motion + Verbatim Continuity Block in every scene and motion prompt.
- [ ] Specific send trigger naming a recipient, and a specific debate/identity comment prompt (never generic "Thoughts?").
- [ ] Exactly **15** relevant, non-duplicate hashtags in the 3+4+3+3+2 mix (fallback to the top 5 exact-topic/niche tags only if the uploader rejects more than 5).
- [ ] Single locked nameable topic across spoken audio, on-screen text, caption and alt text.
- [ ] Facts sourced and cross-verified; placeholders flagged.
- [ ] Skill and verification log complete: all 12 skills accounted for, evidence for every check, nothing unverified left unsaid.

**0-3 scores** (revise any score <2 before saving to Drive):

| Dimension | Score (0-3) |
|---|---|
| Hook | |
| Motion | |
| Payoff | |
| Send potential | |

A pack with any deterministic fail, or any score below 2, is not ready for Drive.

## Stage 5: Media generation hand-off
- The owner, or a connected generation tool, produces the visuals from the prompts: Nano Banana or another image model for plates, covers and slides; Veo, Kling, Seedance or Runway for motion; Canva, CapCut, Remotion or FFmpeg for assembly, text overlays and captions.
- If the bot itself can generate or render media, it may do so with the owner's agreement, following *Instagram Reel Video Production*.
- Finished files go back into the same topic subfolder with clear names (e.g. `<topic>-reel.mp4`, `<topic>-cover.png`, `slide-01.jpg`).

## Stage 6: Pre-publish QA and publishing
1. Re-read every Markdown file in the folder for the latest instructions; the newest version wins.
2. Download the media and check it with *Instagram Reel Video Production* and *Instagram Caption, Publishing and Growth*: specs (1080x1920, H.264/AAC, ~-14 LUFS), runtime ≥50.0 s, motion QC (`freezedetect` + `fps=1,tile=10x6` contact sheet), no watermarks, safe zones, kinetic captions accurate, cover readable in the 3:4 grid crop, caption and 15 hashtags exactly as written. Re-run the Pre-Delivery Quality Gate.
3. Publish only when the owner has asked for that post to go out. Use the owner's signed-in session or an official connector; never handle credentials. Verify the signed-in handle before uploading, especially when multiple profiles share Meta Accounts Center.
4. Settings: custom cover, Original 9:16 crop for Reels, Share to Facebook OFF unless the owner explicitly enabled it, Trial Reel OFF unless the owner explicitly requested it, AI label per the owner's preference.
5. If publishing returns `HTTP 400 checkpoint_required`, check the live profile grid for duplicates before any retry, have the owner clear the checkpoint on their device, and never blind double-post.
6. Verify the live post and profile grid; immediately post and pin the starter comment; record the post URL.

## Stage 7: Post-publish growth loop
- Apply *Instagram Stories, Highlights and Engagement Funnels*: first-hour Story amplification with a poll or question sticker, Highlight updates, opt-in comment-keyword replies.
- Reply to early comments (with approval for anything posted in the owner's name).
- After ~48 hours, apply *Instagram Retention Diagnostics and Iteration*: hold at 3 seconds, 50 s+ retention checkpoints (3 s, 8 s, 15 s, 32 s, 45 s, end), `reels_skip_rate` versus the account's 20-Reel median, length-normalized watch time, Explore first-frame tap, sends and saves per reach versus the account median; decide on hook re-cuts, series or a stop list. Feed the winning hook formula, re-hook timestamps and send trigger into the next brief.
- Periodically apply *Instagram Profile SEO and Grid Optimization* to keep the name, bio, pins, Highlights and grid consistent.
- Feed the findings back into Stage 3 for the next topic.

## Skill Evaluation
Whenever these skills are upgraded, keep **3-5 fixed test briefs** (different niches, same constraints) and compare outputs with the deterministic checks above plus blind side-by-side reviews. Lock a skill change only when the new outputs clear ≥50.0 s planning, zero slide/card beats, re-hooks at ~15 s and ~32 s, 15 hashtags, and scores of 2+ on Hook, Motion, Payoff and Send potential.

## Delivery checklist
- [ ] Account exists, is professional, and the owner controls all sign-ins.
- [ ] Brand brief saved; style bible agreed.
- [ ] `instagram-content/` root and topic subfolder created.
- [ ] Research, brief/prompts and description Markdown files complete and fact-checked.
- [ ] All 12 skills applied or marked not applicable with a reason; every item cross-verified and logged.
- [ ] Pre-Delivery Quality Gate passed (deterministic checks + Hook/Motion/Payoff/Send scores ≥2).
- [ ] Media generated and uploaded to the topic subfolder.
- [ ] QA passed: ≥50.0 s runtime, motion QC, 15 hashtags; owner approved publishing.
- [ ] Signed-in handle verified; Original 9:16 crop set; Share to Facebook and Trial Reel left OFF unless the owner enabled them.
- [ ] Post live, cover correct on the grid, starter comment pinned immediately after verification, URL recorded.
- [ ] Stories amplification planned or posted; 48-hour review scheduled.
