# Instagram Creator Bot

An end-to-end AI assistant workflow for running an Instagram account in **any niche**: fitness, cooking, personal finance, travel, design, education, parenting, beauty, fashion, lifestyle, local business, pets, crafts, tech, and more.

It covers the whole journey, from creating a brand-new Instagram account to delivering published, amplified and reviewed content:

1. **Onboard**: create or connect an account, capture the niche and brand, set up the profile.
2. **Research**: find what is trending and what actually outperforms in the niche.
3. **Plan**: write Google Drive Markdown content packs (research, brief, AI prompts, caption) that **Nano Banana** or any third-party AI image/video tool can follow: Veo, Kling, Seedance, Runway, Canva, CapCut, Remotion, and others.
4. **Produce**: generate visuals and video from the prompts and drop the finished media back into the Drive folder.
5. **Publish**: run pre-publish QA, post with a custom 3:4-safe cover, and pin a starter comment.
6. **Grow**: amplify with Stories, optimise profile SEO and the grid, and iterate from 48-hour Insights.

The workflow is a set of **12 reusable agent skills**, a bot profile and operating instructions, a **design system** with eight themes, and **production tools** that render the results. It works with Grok Bot, Cursor, Claude, or any agent that can read `SKILL.md` files.

---

## Themes and tools

Eight themes in [`design/`](design/README.md) each combine colour, type, surroundings, voice, ambience and grade, so a carousel and a Reel on the same topic feel like one brand. The tools in [`tools/`](tools/README.md) apply them:

| Tool | Does |
|---|---|
| `make-reel.mjs` | a whole Reel from one project file and your clips: voice, music, captions and edit (3D animated scenes on request) |
| `carousel.mjs` | ten slide layouts with a ribbon that runs through the swipe, plus Reel covers and Story frames |
| `script-check.mjs` | checks a voiceover for length, rhythm and pauses, and prepares it for TTS |
| `audio.mjs` | voice polish, ambience, sound effects, ducking, mastering to about -14 LUFS |
| `words.mjs` | word timing from a transcript, or estimated from pauses |
| `captions.mjs` | three animated caption styles plus SRT, in English and Hindi |
| `reel.mjs` | five moving layouts, transitions, themed grade and quality checks |
| `qc.mjs` | checks any finished Reel, whichever editor made it |
| `post-check.mjs` | checks a caption and its hashtags, with a five-tag fallback |

```bash
npm install
npm install --no-save playwright && npx playwright install chromium
npm run carousel -- examples/deck.json --theme type-poster

pip install -r tools/requirements.txt
npm run make-reel -- examples/reel.json --preview
```

---

## Onboarding guide: Day 0 to published post

### 1. Create or connect the Instagram account
- Create a new Instagram account (or sign in to an existing one) yourself. The bot never asks for or handles passwords or verification codes.
- Switch to a **professional account**: *Creator* for individuals, *Business* for brands and organisations. This unlocks Insights and professional tools.
- Turn on two-factor authentication.

### 2. Import the skills and bot instructions
- Add every folder in [`skills/`](skills/) (each contains a `SKILL.md`) to your agent's skills library.
- Use [`bot/instructions.md`](bot/instructions.md) as the bot's standing instructions and [`bot/profile.json`](bot/profile.json) for its name and description.
- Tell the bot to strictly apply all 12 skills on every job and to cross-verify everything before calling it done.

### 3. Connect Google Drive and create the workspace
- Connect Google Drive to your agent.
- Create a root folder named `instagram-content/`.
- Ask the bot to run onboarding. It saves your brand brief in `instagram-content/_brand/`.

### 4. Research and generate a topic content pack
Ask, for example: *"Research what I should post next and make a new folder."*

The bot creates `instagram-content/<topic-slug>/` containing:

| File | Contents |
|---|---|
| `research-context.md` | Trend signals, outlier structure deconstruction, 5-dimension idea scores, locked nameable topic, verified facts with sources, accuracy guardrails, runner-up topics |
| `reel-brief-and-prompts.md` | Locked topic, recognition-hook options, 50-65 s full-bleed motion-first storyboard with camera/transition and continuity columns, voiceover, kinetic captions, style bible, Verbatim Continuity Block, Nano Banana scene prompts, cinematography-first motion prompts, 3:4-safe cover prompt, Pre-Delivery Quality Gate |
| `carousel-brief.md` | (optional) Slide-by-slide carousel brief. Card layouts belong here, not on Reels |
| `instagram-description.md` | Ready-to-paste caption locked to one nameable topic, **always 15** tiered hashtags (3 exact-topic + 4 niche + 3 format/audience + 3 broader category + 2 series/brand), specific send CTA, debate/identity pinned starter comment, alt text, posting checklist |

Blank templates are in [`templates/google-drive-topic-pack/`](templates/google-drive-topic-pack/).

### 5. Generate the media
- Open the prompts in Nano Banana or your preferred AI image/video model and generate the scene plates, cover, slides or clips.
- Assemble and caption the Reel in your editor (CapCut, Canva, Remotion, FFmpeg, ...).
- Or skip the editor: ask the bot to *"make the Reel here"*, and `tools/make-reel.mjs` adds voice, music, captions and the edit to your real or photorealistic clips. Reels look like real film unless you ask for animation.
- Upload the finished files (e.g. `<topic>-reel.mp4`, `<topic>-cover.png`) into the same Drive folder.

### 6. Publish with the bot
Say: *"Folder updated, publish the post."*

The bot re-reads the Markdown instructions, downloads and checks the media (specs, ≥50.0 s runtime, freeze-detect motion QC, safe zones, loudness, cover crop, caption, 15 hashtags), and publishes only on your request. It verifies the signed-in handle, uses the custom cover and Original 9:16 crop, keeps Share to Facebook and Trial Reel OFF unless you enabled them, verifies the live post and grid, and posts and pins the starter comment. If Instagram returns a security checkpoint, it checks the grid for duplicates before any retry.

### 7. Amplify, optimise and iterate
- Share the post to Stories with a poll or question sticker in the first hour.
- Audit the profile: searchable name, bio keywords, pinned posts, Highlights, 3:4 grid.
- After ~48 hours, review Insights (3-second hold, 50 s+ retention at 3 s, 8 s, 15 s, 32 s, 45 s and the end, `reels_skip_rate` vs the account's 20-Reel median, watch time vs same-length Reels, Explore first-frame tap, sends and saves per reach) and decide what to repeat, re-cut or stop. Feed the winning hook formula, re-hook timestamps and send trigger into the next brief.
- Repeat from step 4 for the next topic.

---

## The 12 skills

| # | Skill | Triggers when... |
|---|---|---|
| 1 | [Instagram Account Onboarding and Delivery](skills/instagram-account-onboarding-and-delivery/SKILL.md) | onboarding a new creator or launching an account, setting up the Drive workspace, and coordinating every stage to delivery |
| 2 | [Instagram Trend Research and Content Ideas](skills/instagram-trend-research-and-content-ideas/SKILL.md) | deciding what to post next, deconstructing outlier structure, scoring ideas on a 5-dimension rubric, and locking one nameable topic |
| 3 | [Instagram Reel Script and Storyboard](skills/instagram-reel-script-and-storyboard/SKILL.md) | writing or fixing a 50-65 s motion-first Reel before production, including recognition hooks, re-hooks and a single-topic storyboard |
| 4 | [Instagram AI Visuals and Motion Prompts](skills/instagram-ai-visuals-and-motion-prompts/SKILL.md) | creating full-bleed AI visuals, consistent characters, video clips, continuity locking or cinematography-first image-to-video prompts |
| 5 | [Instagram Reel Voiceover, Captions and Sound Design](skills/instagram-reel-voiceover-captions-and-sound-design/SKILL.md) | building the 50-65 s voiceover, kinetic in-scene captions, re-hook SFX, music and loudness of a Reel |
| 6 | [Instagram Reel Video Production](skills/instagram-reel-video-production/SKILL.md) | turning a storyboard into a finished ≥50.0 s full-bleed 1080x1920 MP4 and cover, or checking one |
| 7 | [Instagram Carousel and Static Post Design](skills/instagram-carousel-and-static-post-design/SKILL.md) | creating a carousel or single-image feed post |
| 8 | [Instagram Caption, Publishing and Growth](skills/instagram-caption-publishing-and-growth/SKILL.md) | preparing and publishing a post: single-topic caption, always 15 tiered hashtags, pinned comment, alt text, QA, handle and checkpoint checks, verification |
| 9 | [Instagram Stories, Highlights and Engagement Funnels](skills/instagram-stories-highlights-and-engagement-funnels/SKILL.md) | planning Stories that support a post, organising Highlights, designing opt-in DM flows |
| 10 | [Instagram Profile SEO and Grid Optimization](skills/instagram-profile-seo-and-grid-optimization/SKILL.md) | auditing or improving the profile, pins, Highlights and grid |
| 11 | [Instagram Retention Diagnostics and Iteration](skills/instagram-retention-diagnostics-and-iteration/SKILL.md) | reviewing how published posts performed, including 50 s+ retention checkpoints, skip rate, same-length watch time, Explore tap, Trial Reels A/B tests, and closed-loop feedback |
| 12 | [Instagram Content Repurposing and Series Kits](skills/instagram-content-repurposing-and-series-kits/SKILL.md) | turning one topic into a coordinated Reel, carousel, Story and series kit that still obeys ≥50 s, motion-first Reels and 15 hashtags |

---

## Repository structure

```
instagram-creator-bot/
├── README.md
├── LICENSE
├── .gitignore
├── bot/
│   ├── profile.json                 generic bot name and description
│   └── instructions.md              standing operating manual: use all 12 skills in sequence
├── design/                          themes.json, how to choose one, trend sources
├── tools/                           carousel, script, audio, caption and Reel tools
├── examples/                        sample deck, voiceover script and Reel project
├── tests/                           npm test
├── skills/
│   ├── instagram-account-onboarding-and-delivery/SKILL.md
│   ├── instagram-trend-research-and-content-ideas/SKILL.md
│   ├── instagram-reel-script-and-storyboard/SKILL.md
│   ├── instagram-ai-visuals-and-motion-prompts/SKILL.md
│   ├── instagram-reel-voiceover-captions-and-sound-design/SKILL.md
│   ├── instagram-reel-video-production/SKILL.md
│   ├── instagram-carousel-and-static-post-design/SKILL.md
│   ├── instagram-caption-publishing-and-growth/SKILL.md
│   ├── instagram-stories-highlights-and-engagement-funnels/SKILL.md
│   ├── instagram-profile-seo-and-grid-optimization/SKILL.md
│   ├── instagram-retention-diagnostics-and-iteration/SKILL.md
│   └── instagram-content-repurposing-and-series-kits/SKILL.md
└── templates/
    └── google-drive-topic-pack/
        ├── brand-brief.md
        ├── research-context.md
        ├── reel-brief-and-prompts.md
        ├── carousel-brief.md
        └── instagram-description.md
```

---

## Google Drive layout

```
instagram-content/
├── _brand/
│   └── brand-brief.md
└── <topic-slug>/
    ├── research-context.md
    ├── reel-brief-and-prompts.md
    ├── carousel-brief.md          (optional)
    ├── instagram-description.md
    ├── <topic>-reel.mp4           (added after generation)
    └── <topic>-cover.png          (added after generation)
```

---

## Owner rules (December 2026)

- Every Reel is a **complete story of at least 50.0 seconds**. Target **50-65 seconds** (~125-175 spoken words at 150-165 wpm). 2026 length research: 30-60 s maximizes reach (FeedHive 2026) and 45-60 s maximizes engagement (Socialinsider 2026); 65-90 s can be tested selectively; Reels longer than 3 minutes lose non-follower recommendations.
- Reels are **full-bleed continuous-motion 9:16** stories. Slide-style, PowerPoint and static card-deck Reels are banned. Kinetic text sits inside the moving scene. UI safe zones stay `x 90-900, y 250-1440`. Card layouts are reserved for carousels or an explicit owner request. QC fails any shot with no meaningful motion for more than 2-3 seconds (`freezedetect=n=0.003:d=2.5` plus `fps=1,tile=10x6`).
- Every caption uses **always 15** relevant, non-duplicate hashtags: 3 exact-topic + 4 niche + 3 format/audience + 3 broader category + 2 series/brand. No spam tags. Instagram's Help Center documents a 5-tag policy, so if the uploader ever rejects more than 5 tags on a specific account or surface, trim to the top 5 exact-topic/niche tags; otherwise publish all 15 (verified working on Instagram web).
- Each post locks **one clear, nameable topic** and repeats it in spoken audio, on-screen text, caption search phrases and alt text, so Instagram *Your Algorithm* (launched on Reels in December 2025, since extended to Explore and the main feed; availability may vary) can match viewers who opted into that topic.
- Reel ranking notes: Meta predicts watch time against **same-length Reels**, and predicts whether a viewer taps an Explore Reel open full-screen. `reels_skip_rate` is compared with the account's own 20-Reel median. 50 s+ retention is also read at 3 s, 8 s, 15 s, 32 s, 45 s and the end.
- Storyboards default to **recognition hooks** ("Bad news up front", "You know that feeling when…", expectation vs reality) ahead of "How to…" openings, with re-hooks at ~15 s and ~32 s.
- Outlier research borrows **structure**, never material, under Instagram's April 2026 originality rules.
- Web publishing checks the signed-in handle, Original 9:16 crop, Share to Facebook OFF and Trial Reel OFF unless enabled, and treats `checkpoint_required` as a stop-and-verify event before any retry.
- Visual palettes may vary by topic, including high-contrast light editorial and neo-brutalist grids. In-video beat counters such as `03 / 10` are allowed. Keep episode/issue numbering (`#06`, `Ep 7`) off covers and hooks.
- Before a pack is saved to Drive, the **Pre-Delivery Quality Gate** runs deterministic checks, then scores Hook, Motion, Payoff and Send potential from 0-3. Revise any score below 2.
- Whenever skills are upgraded, keep **3-5 fixed test briefs** and compare outputs with those deterministic checks plus blind side-by-side reviews.

## Safety and platform rules

- The owner completes every sign-in; credentials are never requested or stored.
- Publishing, commenting, DMs and profile changes happen only on the owner's explicit request.
- Facts are verified and sourced; nothing is invented.
- Only owned or licensed media and music are used; realistic AI media is labelled where required.
- Engagement funnels are opt-in; no bulk unsolicited DMs, engagement pods or scraping.

## Credits

The story contract, evidence-based review and fix log are adapted from [Video Creation Skills](https://github.com/atlan-oss/video-creation-skills) by Atlan contributors (MIT), reworked for live-action Reels. No code was copied.

## License

[MIT](LICENSE)
