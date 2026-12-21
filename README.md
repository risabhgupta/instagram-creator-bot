# Instagram Creator Bot

An end-to-end AI assistant workflow for running an Instagram account in **any niche**: fitness, cooking, personal finance, travel, design, education, parenting, beauty, fashion, lifestyle, local business, pets, crafts, tech, and more.

It covers the whole journey, from creating a brand-new Instagram account to delivering published, amplified and reviewed content:

1. **Onboard**: create or connect an account, capture the niche and brand, set up the profile.
2. **Research**: find what is trending and what actually outperforms in the niche.
3. **Plan**: write Google Drive Markdown content packs (research, brief, AI prompts, caption) that **Nano Banana** or any third-party AI image/video tool can follow: Veo, Kling, Seedance, Runway, Canva, CapCut, Remotion, and others.
4. **Produce**: generate visuals and video from the prompts and drop the finished media back into the Drive folder.
5. **Publish**: run pre-publish QA, post with a custom 3:4-safe cover, and pin a starter comment.
6. **Grow**: amplify with Stories, optimise profile SEO and the grid, and iterate from 48-hour Insights.

The workflow is a set of **12 reusable agent skills** plus a bot profile and operating instructions. It works with Grok Bot, Cursor, Claude, or any agent that can read `SKILL.md` files.

---

## Onboarding guide: Day 0 to published post

### 1. Create or connect the Instagram account
- Create a new Instagram account (or sign in to an existing one) yourself. The bot never asks for or handles passwords or verification codes.
- Switch to a **professional account**: *Creator* for individuals, *Business* for brands and organisations. This unlocks Insights and professional tools.
- Turn on two-factor authentication.

### 2. Import the skills and bot instructions
- Add every folder in [`skills/`](skills/) (each contains a `SKILL.md`) to your agent's skills library.
- Use [`bot/instructions.md`](bot/instructions.md) as the bot's standing instructions and [`bot/profile.json`](bot/profile.json) for its name and description.
- Tell the bot to strictly follow all 12 skills for content guidance, prompting, publishing and iteration.

### 3. Connect Google Drive and create the workspace
- Connect Google Drive to your agent.
- Create a root folder named `instagram-content/`.
- Ask the bot to run onboarding. It saves your brand brief in `instagram-content/_brand/`.

### 4. Research and generate a topic content pack
Ask, for example: *"Research what I should post next and make a new folder."*

The bot creates `instagram-content/<topic-slug>/` containing:

| File | Contents |
|---|---|
| `research-context.md` | Trend signals, locked nameable topic, verified facts with sources, accuracy guardrails, runner-up topics |
| `reel-brief-and-prompts.md` | Locked topic, recognition-hook options, storyboard, voiceover, captions, style bible, Nano Banana scene prompts, motion prompts, 3:4-safe cover prompt |
| `carousel-brief.md` | (optional) Slide-by-slide carousel brief |
| `instagram-description.md` | Ready-to-paste caption locked to one nameable topic, hashtags (tight 3-5 set or up to 30 when the owner prefers maximum discoverability), pinned starter comment, alt text, posting checklist |

Blank templates are in [`templates/google-drive-topic-pack/`](templates/google-drive-topic-pack/).

### 5. Generate the media
- Open the prompts in Nano Banana or your preferred AI image/video model and generate the scene plates, cover, slides or clips.
- Assemble and caption the Reel in your editor (CapCut, Canva, Remotion, FFmpeg, ...).
- Upload the finished files (e.g. `<topic>-reel.mp4`, `<topic>-cover.png`) into the same Drive folder.

### 6. Publish with the bot
Say: *"Folder updated, publish the post."*

The bot re-reads the Markdown instructions, downloads and checks the media (specs, safe zones, loudness, cover crop, caption), and publishes only on your request. It verifies the signed-in handle, uses the custom cover and Original 9:16 crop, keeps Share to Facebook and Trial Reel OFF unless you enabled them, verifies the live post and grid, and posts and pins the starter comment. If Instagram returns a security checkpoint, it checks the grid for duplicates before any retry.

### 7. Amplify, optimise and iterate
- Share the post to Stories with a poll or question sticker in the first hour.
- Audit the profile: searchable name, bio keywords, pinned posts, Highlights, 3:4 grid.
- After ~48 hours, review Insights (3-second hold, `reels_skip_rate` vs the account's 20-Reel median, watch time vs same-length Reels, Explore first-frame tap, sends and saves per reach) and decide what to repeat, re-cut or stop.
- Repeat from step 4 for the next topic.

---

## The 12 skills

| # | Skill | Triggers when... |
|---|---|---|
| 1 | [Instagram Account Onboarding and Delivery](skills/instagram-account-onboarding-and-delivery/SKILL.md) | onboarding a new creator or launching an account, setting up the Drive workspace, and coordinating every stage to delivery |
| 2 | [Instagram Trend Research and Content Ideas](skills/instagram-trend-research-and-content-ideas/SKILL.md) | deciding what to post next and locking one nameable topic |
| 3 | [Instagram Reel Script and Storyboard](skills/instagram-reel-script-and-storyboard/SKILL.md) | writing or fixing a Reel before production, including recognition hooks and a single-topic storyboard |
| 4 | [Instagram AI Visuals and Motion Prompts](skills/instagram-ai-visuals-and-motion-prompts/SKILL.md) | creating AI-generated visuals, consistent characters, text-free plates or image-to-video prompts |
| 5 | [Instagram Reel Voiceover, Captions and Sound Design](skills/instagram-reel-voiceover-captions-and-sound-design/SKILL.md) | building the voiceover, burned-in captions, SFX, music and loudness of a Reel |
| 6 | [Instagram Reel Video Production](skills/instagram-reel-video-production/SKILL.md) | turning a storyboard into a finished 1080x1920 MP4 and cover, or checking one |
| 7 | [Instagram Carousel and Static Post Design](skills/instagram-carousel-and-static-post-design/SKILL.md) | creating a carousel or single-image feed post |
| 8 | [Instagram Caption, Publishing and Growth](skills/instagram-caption-publishing-and-growth/SKILL.md) | preparing and publishing a post: single-topic caption, flexible hashtags, pinned comment, alt text, QA, handle and checkpoint checks, verification |
| 9 | [Instagram Stories, Highlights and Engagement Funnels](skills/instagram-stories-highlights-and-engagement-funnels/SKILL.md) | planning Stories that support a post, organising Highlights, designing opt-in DM flows |
| 10 | [Instagram Profile SEO and Grid Optimization](skills/instagram-profile-seo-and-grid-optimization/SKILL.md) | auditing or improving the profile, pins, Highlights and grid |
| 11 | [Instagram Retention Diagnostics and Iteration](skills/instagram-retention-diagnostics-and-iteration/SKILL.md) | reviewing how published posts performed, including skip rate, same-length watch time and Explore tap, and planning the next iteration |
| 12 | [Instagram Content Repurposing and Series Kits](skills/instagram-content-repurposing-and-series-kits/SKILL.md) | turning one topic into a coordinated Reel, carousel, Story and series kit |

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

## Recent skill updates

- Each post locks **one clear, nameable topic** and repeats it in spoken audio, on-screen text, caption search phrases and alt text, so Instagram *Your Algorithm* (live globally across Feed, Reels and Explore since June 2026) can match viewers who opted into that topic.
- Reel ranking notes: Meta predicts watch time against **same-length Reels**, and predicts whether a viewer taps an Explore Reel open full-screen. `reels_skip_rate` is compared with the account's own 20-Reel median.
- Storyboards default to **recognition hooks** ("Bad news up front", "You know that feeling when…", expectation vs reality) ahead of "How to…" openings.
- Hashtags follow the owner: a tight 3-5 niche set, or up to 30 relevant tags when maximum discoverability is requested.
- Web publishing checks the signed-in handle, Original 9:16 crop, Share to Facebook OFF and Trial Reel OFF unless enabled, and treats `checkpoint_required` as a stop-and-verify event before any retry.
- Visual palettes may vary by topic, including high-contrast light editorial and neo-brutalist grids. In-video beat counters such as `03 / 10` are allowed. Keep episode/issue numbering (`#06`, `Ep 7`) off covers and hook cards.

## Safety and platform rules

- The owner completes every sign-in; credentials are never requested or stored.
- Publishing, commenting, DMs and profile changes happen only on the owner's explicit request.
- Facts are verified and sourced; nothing is invented.
- Only owned or licensed media and music are used; realistic AI media is labelled where required.
- Engagement funnels are opt-in; no bulk unsolicited DMs, engagement pods or scraping.

## License

[MIT](LICENSE)
