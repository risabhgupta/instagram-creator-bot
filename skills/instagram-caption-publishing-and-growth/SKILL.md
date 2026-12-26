---
name: Instagram Caption, Publishing and Growth
description: "Use when preparing and publishing an Instagram Reel, carousel or post: writing a single-topic caption with always 15 tiered hashtags, SEO alignment across caption, alt text, on-screen text and spoken audio, a specific send CTA, a debate or identity pinned starter comment, running the pre-publish checklist (≥50 s runtime, motion QC, 15 hashtags, signed-in handle, media specs, cover, Original 9:16 crop, Facebook and Trial Reel defaults), publishing only with the owner's approval, handling checkpoint_required without double-posting, verifying the live post and grid, and reviewing Insights to improve the next post."
---

# Instagram Caption, Publishing and Growth

Prepare the post package, publish safely with approval, verify, and learn from results.

## 1. Caption
Decide the caption's job first:
- **Job A - the Reel already hooked them.** The caption adds context, the ask and search terms; it does not compete with the video's hook.
- **Job B - the caption is the content** (photo, single image, or a carousel whose cover used its few words). Line 1 is the hook: concrete and short.

Shape:
```
Line 1    The visible part before "... more": ~125 characters on feed posts/carousels,
          ~90 on Reels in the feed. Job A: the key point or ask. Job B: the hook.
          Never start with a greeting, a hashtag or an emoji.
Body      2-6 short paragraphs separated by blank lines; put search phrases here
          as words a person would type ("high-protein breakfast", "budget travel tips", "client proposals").
The ask   One only: send to a specific named person, save, comment a keyword, or follow.
Hashtags  Always 15 relevant, non-duplicate tags in the tiered mix below, on their own line at the end.
```
- Limit 2,200 characters; most good captions are far shorter.
- Lock the caption to the same **one clear, nameable topic** as the post. Instagram's *Your Algorithm* launched on Reels in December 2025 and has since been extended to Explore and the main feed (availability may vary). Put that topic in the search phrases a person would type, and keep it consistent with the spoken audio, on-screen text and alt text so viewers who opted into the topic get matched reliably.

### 1.1 SEO alignment across all 4 surfaces
The locked topic and its keywords must be recoverable from:
1. **First caption line**
2. **Custom alt text**
3. **On-screen text** (kinetic, in-scene on Reels)
4. **Spoken audio** (the hook and payoff)

If any surface uses a different topic, *Your Algorithm* matching splits.

### 1.2 Always 15 hashtags
**Put the five strongest first** (3 exact-topic, then the 2 best niche tags). Many 2026 guides report a hard limit of five per post, so an upload may be rejected or trimmed. Run `node tools/post-check.mjs caption.txt --topic "<locked topic>"`; `--five` prints the fallback version. After publishing, confirm how many tags are live and tell the owner if Instagram dropped any.

Every post and Reel caption includes **always 15 relevant, non-duplicate hashtags** in this clean tiered mix:

| Tier | Count | Role | Example shape (any niche) |
|---|---|---|---|
| Exact-topic | 3 | the locked nameable topic and its closest variants | `#weeknightpasta` `#20minutepasta` `#easypastarecipe` |
| Niche | 4 | the account's niche | `#homecooking` `#pastarecipes` `#weeknightdinner` `#cookingtips` |
| Format / audience | 3 | who it is for or how it is packaged | `#beginnercook` `#busycooking` `#recipevideo` |
| Broader category | 3 | the wider category a searcher might browse | `#dinnerideas` `#foodtutorial` `#kitchenhacks` |
| Series / brand | 2 | the account's series or brand tags | `#weeknightkitchen` `#fromscratchseries` |

Rules:
- Exactly 15. No duplicates. No spam tags (`#viral`, `#fyp`, `#explorepage`, `#foryou`).
- Every tag must describe this post.
- Keep the caption keyword-rich; hashtags support discovery, they do not replace search phrases.

**Practical fallback:** Instagram's Help Center documents a 5-tag policy. If the uploader ever rejects more than 5 tags on a specific account or surface, trim to the **top 5 exact-topic/niche tags** and retry. Otherwise publish all 15 (verified working on Instagram web).

- No URLs in captions (not clickable); use bio or DM, and put a link in the first comment if needed.
- Keyword comment asks must be one typeable word, and said in the video too ("Comment GUIDE").
- Emoji as punctuation, not decoration.
- Write like a person: no filler, no AI-sounding constructions.
- Verify every factual claim against the sources used for the post.
- **Send-per-reach CTA:** name a specific recipient ("Send this to the friend who always packs too much"), never a vague "share this".

## 2. Pinned starter comment and alt text
- Starter comment: a **specific debate or identity question** that invites a side or a self-recognition reply, posted and pinned right after publishing. Never a generic "Thoughts?". Examples: "Would you trust this, or is it overreach?" / "Are you the friend who always packs too much?" Do not repeat the caption.
- Alt text: one or two sentences describing what is shown, including the locked topic and its keywords. Instagram's web uploader may not offer alt text for Reels; note it so it can be added in the mobile app (Edit > Advanced settings / accessibility).

## 3. Pre-publish checklist
Media
- Reel: MP4, 1080x1920, 9:16, H.264 + AAC, 30 fps, audio present, loudness around -14 LUFS.
- **Runtime ≥50.0 s** (`ffprobe`). Target 50-65 s.
- **Motion QC passed:** `freezedetect=n=0.003:d=2.5` reports no freeze ≥2.5 s; `fps=1,tile=10x6` contact sheet shows full-bleed continuous motion and zero slide/card beats.
- Carousel/feed: JPEG preferred, 1080x1350 (4:5) or 1080x1440 (3:4), all slides same ratio, correct order.
- Kinetic text inside safe zones; no watermarks from other apps; no black frames at start/end.
Caption package
- Exactly **15 hashtags** in the 3+4+3+3+2 mix, unless the uploader rejected >5 tags and the fallback top 5 was used.
- SEO aligned across first caption line, alt text, on-screen text and spoken audio.
- Specific send trigger and specific debate/identity comment prompt.
Cover
- Custom 1080x1920 cover uploaded; title inside the 3:4 grid crop (rows ~280-1640).
- Check the grid/profile preview before sharing: a Reel cover may not be changeable after posting.
Settings
- Verify the signed-in handle **before** uploading. This is critical when multiple profiles share Meta Accounts Center.
- Crop set to **Original (9:16)** for Reels, not a square crop.
- **Share to Facebook: OFF**, unless the owner has explicitly enabled cross-posting.
- **Trial Reel: OFF**, unless the owner explicitly requested a trial.
- Collaborators, location, AI-content label: follow the owner's preference; disclose realistic AI-generated media when required.

## 4. Publish (approval required)
- Publishing is externally visible. Only publish when the owner has asked for this post to go out; show the media, cover, caption and settings first if anything is ambiguous.
- Never ask for or store Instagram passwords; use an existing signed-in session or an official connector/API the owner connected.
- Before upload, re-check the signed-in handle, Original 9:16 crop, Share to Facebook OFF (unless enabled), and Trial Reel OFF (unless requested).
- Upload, choose cover, set crop, paste the caption exactly, apply settings, share.
- If publishing returns `HTTP 400 checkpoint_required` (including on `configure_to_clips`): stop. Check the live profile grid for a duplicate before any retry. Ask the owner to clear the security checkpoint on their own device. Retry only after the grid is confirmed clear and the checkpoint is resolved. Never blind double-post.
- After publishing: open the live post, confirm it plays, the caption is intact (including all 15 hashtags, or the documented 5-tag fallback), and the cover appears correctly on the profile grid. Immediately post and pin the starter comment. Capture the post URL and a grid screenshot.

## 5. Growth after publishing
- Reply to early comments while the post is fresh (with the owner's approval for anything posted in their name).
- Optional Story share with a poll or question sticker to drive engagement back to the post; keep Story text inside its safe zone (roughly y 250-1620 on 1080x1920).
- Trial Reels (eligible accounts) can test a Reel with non-followers before it reaches the follower feed. Leave Trial Reel OFF on a normal publish unless the owner explicitly requested a trial. Compare trials only against other trials. Rebuild a winner with a fresh opening, edit, voiceover or caption rather than reposting an identical video. Owner approval is required.

## 6. Review Insights (after ~24-72 h)
Read, do not invent, the metrics: views/reach, average watch time, skip rate / 3-second hold, sends (shares) per reach, saves, likes, comments, follows from the post.
- High skip in first 3 s -> hook problem (first frame, on-screen text, sound-off clarity). Compare `reels_skip_rate` with the account's own 20-Reel median; a rough 2026 directional guide is `<20%` strong, `20–30%` healthy, `>40%` rework the hook.
- Average watch time is judged against same-length Reels. A 50-65 s complete story can still be healthy when it outperforms same-length peers.
- On 50 s+ Reels, read retention at 3 s, 8 s, 15 s, 32 s, 45 s and the end (see *Instagram Retention Diagnostics and Iteration*).
- Weak Explore distribution -> check the first-frame / cover tap: Meta predicts whether a viewer opens a tall Explore Reel full-screen.
- Good retention but low sends -> payoff not framed as something to share; change CTA to a named-persona send.
- Reach without follows -> topic not legible; make the locked nameable topic clear on screen.
- Possible originality/watermark issue -> check footage and edits.
Compare against the account's own median, state the sample, and propose one concrete change for the next post. Sends and watch time matter most for reaching non-followers.

## Deliver
Copy-ready caption with 15 tiered hashtags, pinned debate/identity comment, alt text, checklist results, live post URL, verification screenshot, and later an Insights readout with next-post recommendations.

## 7. Delivery & Distribution Accelerator
Use after the post is prepared. Publishing and any comment or Story posted in the owner's name still need the owner's approval (section 4).

### 7.1 Trial Reels testing ladder (eligible accounts)
Trial Reels are shown to non-followers first and do not appear on the profile grid until shared more widely. Availability depends on account type and follower thresholds, so check the option in the app.
1. **Hypothesis:** write what you are testing (e.g. recognition hook vs news hook, first-frame motion A vs B, cover A vs cover B). Change one variable per trial. Keep runtime ≥50.0 s on every variant.
2. **Trial:** publish the variant as a Trial Reel, only with owner approval.
3. **Read (~24 h):** compare trials only against other trials (views, likes, comments, shares, skip/hold). Do not judge a trial against a grid post.
4. **Decide:** rebuild a clear winner with a fresh opening, edit, voiceover or caption before sharing more widely; re-cut losers and trial again; drop ideas that lose twice. Do not repost an identical video.
5. **Log** each trial's variable and result so future hooks are chosen from evidence.

### 7.2 First-hour velocity protocol
- **Minute 0-5:** verify the live post, then immediately post and pin a debate- or identity-style starter comment (a question with two defensible sides, e.g. "Would you trust this, or is it overreach?").
- **Minute 0-15:** share the post to Stories with a bridge: one line of context plus a poll, quiz or slider sticker that sends viewers back to the Reel.
- **First 60 minutes:** reply to early comments with substance (answer, follow-up question, or "good point, here's why"). Heart genuine comments. Never post spammy or automated replies.
- **Same day:** note recurring questions for comment-mined follow-ups.

### 7.3 Sends-per-reach optimisation checklist
Sends (shares) per reach are a key signal for reaching people who do not follow the account.
- [ ] The payoff is useful or meaningful to one specific person the viewer knows.
- [ ] The ask names that person ("Send this to the friend who always ...") and appears once, at the payoff.
- [ ] The idea maps to a share pillar: identity/relatability, utility/warning, debate/hot take, or aha/how-it-works.
- [ ] On-screen text is understandable with sound off, so a forwarded Reel still makes sense.
- [ ] Caption line 1 supports the send or save rather than repeating the hook.
- [ ] Original footage/edit, no other app's watermark, not a repost.
- [ ] After 24-72 h, compare sends per reach with the account median; low sends with good retention means reframe the payoff and CTA.

### 7.4 Carousel-after-Reel follow-up cadence
1. **Day 0:** publish the Reel (≥50.0 s, motion-first, 15 hashtags).
2. **Day 1-3:** publish a companion carousel that turns the Reel into a saveable sequence (steps, checklist, timeline, myth vs fact). The carousel also uses 15 tiered hashtags. Link them: mention the carousel in a Story, and point carousel readers to the Reel.
3. **Day 3-7:** use comment questions from the Reel for a Part 2 Reel or FAQ carousel.
4. **Weekly:** review which pairing (Reel alone vs Reel + carousel) produced more saves, sends and follows, and repeat the better pattern.
Keep each piece original in format; do not re-upload the same video.
