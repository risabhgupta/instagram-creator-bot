---
name: Instagram Account Onboarding and Delivery
description: "Use when onboarding a new creator or launching an Instagram account in any niche, from creating the account and capturing the niche/brand brief to setting up the Google Drive content workspace, generating Markdown content packs for Nano Banana or third-party AI models, publishing finished posts, and running the post-publish growth loop."
---

# Instagram Account Onboarding and Delivery

The end-to-end playbook that ties the other 11 Instagram skills together, for **any niche**: fitness, cooking, personal finance, travel, design, education, parenting, beauty, fashion, lifestyle, local business, pets, crafts, tech, and anything else. It takes a creator from "no account yet" to a published, amplified and reviewed post, and it repeats as a content loop after that.

Folder and file names below are conventions. Adapt them to the owner's tools, but keep one topic per folder and Markdown briefs that any AI image or video model can follow.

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
- **Formats:** faceless illustrated Reels, talking head, voiceover over footage, carousels, static posts, Stories.
- **Visual identity:** style family (e.g. bright 3D clay, flat vector, editorial photo, hand-drawn, paper collage, high-contrast light editorial, neo-brutalist grid, dark editorial), palette, fonts, mascot or on-camera person, cover system. Palette may vary by topic.
- **Voice and tone:** language, humour, formality, words to avoid.
- **Constraints:** claims that need care (health, finance, legal), disclosure rules, licensed media only, brand partners.
- **Cadence and tools:** posts per week, preferred AI models (Nano Banana, Veo, Kling, Seedance, Runway, image tools), editors (CapCut, Canva, Remotion), voiceover tools.
- **Approval rules:** what may be published without asking, and what always needs the owner's explicit approval (default: every publish, comment, DM and profile change).

Save the result as a brand brief (e.g. `instagram-content/_brand/brand-brief.md`) and reuse it for every topic.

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
2. `reel-brief-and-prompts.md`: apply *Instagram Reel Script and Storyboard* for the locked topic, recognition hooks, voiceover, on-screen captions and the timed storyboard; apply *Instagram AI Visuals and Motion Prompts* for the style bible, text-free scene plates, per-scene Nano Banana prompts, motion prompts for video models, and the 1080x1920 cover prompt with the title inside the 3:4 grid crop; apply *Instagram Reel Voiceover, Captions and Sound Design* for voice direction, caption style and the SFX/music map.
3. `carousel-brief.md` when a carousel fits: apply *Instagram Carousel and Static Post Design*.
4. `instagram-description.md`: apply *Instagram Caption, Publishing and Growth* for the caption, the owner's hashtag strategy (tight 3-5 niche tags, or up to 30 relevant tags when the owner prefers maximum discoverability), pinned starter comment, alt text and checklist; add the optional Story plan from *Instagram Stories, Highlights and Engagement Funnels*. Lock one nameable topic across the caption search phrases and alt text.
5. For a multi-format kit, apply *Instagram Content Repurposing and Series Kits* to plan the Reel, carousel, Stories and series episodes together.

Every prompt must be self-contained (models have no memory), ask for no text inside generated images unless intended, and name the aspect ratio.

## Stage 5: Media generation hand-off
- The owner, or a connected generation tool, produces the visuals from the prompts: Nano Banana or another image model for plates, covers and slides; Veo, Kling, Seedance or Runway for motion; Canva, CapCut, Remotion or FFmpeg for assembly, text overlays and captions.
- If the bot itself can generate or render media, it may do so with the owner's agreement, following *Instagram Reel Video Production*.
- Finished files go back into the same topic subfolder with clear names (e.g. `<topic>-reel.mp4`, `<topic>-cover.png`, `slide-01.jpg`).

## Stage 6: Pre-publish QA and publishing
1. Re-read every Markdown file in the folder for the latest instructions; the newest version wins.
2. Download the media and check it with *Instagram Reel Video Production* and *Instagram Caption, Publishing and Growth*: specs (1080x1920, H.264/AAC, ~-14 LUFS), no watermarks, safe zones, captions accurate, cover readable in the 3:4 grid crop, caption and hashtags exactly as written.
3. Publish only when the owner has asked for that post to go out. Use the owner's signed-in session or an official connector; never handle credentials. Verify the signed-in handle before uploading, especially when multiple profiles share Meta Accounts Center.
4. Settings: custom cover, Original 9:16 crop for Reels, Share to Facebook OFF unless the owner explicitly enabled it, Trial Reel OFF unless the owner explicitly requested it, AI label per the owner's preference.
5. If publishing returns `HTTP 400 checkpoint_required`, check the live profile grid for duplicates before any retry, have the owner clear the checkpoint on their device, and never blind double-post.
6. Verify the live post and profile grid; immediately post and pin the starter comment; record the post URL.

## Stage 7: Post-publish growth loop
- Apply *Instagram Stories, Highlights and Engagement Funnels*: first-hour Story amplification with a poll or question sticker, Highlight updates, opt-in comment-keyword replies.
- Reply to early comments (with approval for anything posted in the owner's name).
- After ~48 hours, apply *Instagram Retention Diagnostics and Iteration*: hold at 3 seconds, `reels_skip_rate` versus the account's 20-Reel median, length-normalized watch time, Explore first-frame tap, sends and saves per reach versus the account median; decide on hook re-cuts, series or a stop list.
- Periodically apply *Instagram Profile SEO and Grid Optimization* to keep the name, bio, pins, Highlights and grid consistent.
- Feed the findings back into Stage 3 for the next topic.

## Delivery checklist
- [ ] Account exists, is professional, and the owner controls all sign-ins.
- [ ] Brand brief saved; style bible agreed.
- [ ] `instagram-content/` root and topic subfolder created.
- [ ] Research, brief/prompts and description Markdown files complete and fact-checked.
- [ ] Media generated and uploaded to the topic subfolder.
- [ ] QA passed; owner approved publishing.
- [ ] Signed-in handle verified; Original 9:16 crop set; Share to Facebook and Trial Reel left OFF unless the owner enabled them.
- [ ] Post live, cover correct on the grid, starter comment pinned immediately after verification, URL recorded.
- [ ] Stories amplification planned or posted; 48-hour review scheduled.
