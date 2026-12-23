---
name: Instagram Profile SEO and Grid Optimization
description: "Use when auditing or improving an Instagram profile as a whole: searchable name field and bio keywords, link and category, the three pinned posts, Highlight order, a cohesive 3:4 profile grid and cover system, Trial Reels testing, and account health checks such as originality, watermarks and Account Status."
---

# Instagram Profile SEO and Grid Optimization

The profile is a decision screen. A visitor arrives from one Reel and takes about three seconds to decide: is there more of this here, and is it for me?

## Input
Ask for a screenshot of the profile header plus the first two or three grid rows, or the text of: name field, handle, bio, link, category, Highlight names, pinned posts. Note the goal (grow followers, sell, get clients, build authority) and account type. Never log in on the owner's behalf.

## 1. Scorecard
Score each part pass / needs work / fail, then fix in order of impact:
| Part | Pass looks like |
|---|---|
| Profile photo | clear subject or logo, fills the frame, high contrast, readable small |
| Name field (30 chars) | name/brand + the words people search, e.g. "Brand | Easy Home Cooking", "Brand | Budget Travel Tips" or "Brand | Beginner Strength Training" |
| Handle | short, memorable, matches the brand |
| Bio (150 chars) | who it's for + what you post + one proof or offer; benefit first, not a job title |
| Link | one goal-matched destination (or a link hub) |
| Category label | one clear niche label (professional accounts) |
| Highlights | 4-6, ordered by visitor questions, consistent covers, short names |
| Pinned posts (up to 3) | best proof, clearest intro/offer, best "start here" |
| First 9 grid tiles | consistent look, readable covers, shows range without chaos |

The name field, not the handle, is what Instagram search matches most directly. Instagram limits how often the name can change (reported as twice per 14 days), so present the best options rather than cycling through them.

## 2. Rewrites
- Give 3 name-field options and 3 bio versions (direct, proof-led, personality-led), each with exact character counts.
- Put one searchable keyword phrase in plain words in the bio; public professional content can also appear in Google results.
- Never invent proof ("trusted by 10K"); use `{{placeholder}}`.
- Pinned three: choose posts that show what a new follower will keep getting. Pins override grid order, so use them deliberately.
- Header test: reading only photo, name, bio, link and first grid row, would a stranger know who this is for and want to follow?

## 3. 3:4 grid system
- Since January 2025 the profile grid shows 3:4 tiles. A 9:16 Reel cover shows its middle 1080x1440 (rows ~240-1680); a 4:5 post loses thin strips at the sides; 3:4 uploads show whole.
- Design every cover in one system: same palette, type style, label position, and a 2-6 word title placed inside the 3:4 crop (rows ~280-1640 for 1080x1920 covers), clear of corner icons.
- Rhythm: keep a recognisable signature (e.g. series label, colour coding per topic) so the grid reads as a set; vary visuals enough to avoid monotony.
- Simulate the grid before posting:
```bash
ffmpeg -i cover.png -vf "crop=1080:1440:0:240,scale=270:360" tile.png
ffmpeg -pattern_type glob -i 'covers/*.png' -vf "crop=iw:iw*4/3:0:(ih-iw*4/3)/2,scale=270:360,tile=3x3" -frames:v 1 grid-preview.png
```
(For 4:5 inputs the side crop differs; check the actual profile screenshot after posting.)
- A Reel cover may not be changeable after posting, so check the grid preview before sharing.

## 4. Trial Reels testing
- Trial Reels are shown to non-followers first; later you (or automatic rules) decide whether followers see them. Available to eligible professional accounts above a follower minimum.
- Good use: test two hooks or two covers/openings of the same Reel as trials, compare trials only against other trials (non-follower views, skip rate and shares) after ~24-72 h, then rebuild the winner with a fresh opening, edit, voiceover or caption before sharing more widely. Do not repost an identical video.
- Change one variable per test and record the result. Owner approval is required. Keep every trial ≥50.0 s and motion-first.

## 5. Account health and originality
- Check Account Status (Settings > Account Status) for recommendation eligibility or content issues.
- Originality: Instagram reduces recommendations for accounts that mostly repost. Use original footage, graphics and edits; don't upload other creators' clips with only a border or headline added; remove watermarks from other apps' exports.
- Multiple accounts: don't post identical media across them; make a real variant.
- Realistic AI-generated images, video or voices: add the AI label where required.
- Avoid spam patterns: mass following/unfollowing, engagement pods, bulk unsolicited DMs, posting near platform rate limits.

## Output
```
PROFILE SCORECARD
  name field ... | bio ... | pins ... | highlights ... | grid ...
PRIORITY FIXES (impact order)
  1. ...
BEFORE -> AFTER
  Name: "..." -> "..." (chars)
  Bio:  "..." -> "..." (chars)
PINNED THREE: post, reason
GRID PLAN: cover system rules, tiles to replace/reorder, grid preview
TRIAL REELS PLAN: variants, metric, decision rule
ACCOUNT HEALTH: findings
```
Nothing is changed on Instagram by this skill; the owner applies edits.
