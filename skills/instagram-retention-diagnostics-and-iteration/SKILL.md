---
name: Instagram Retention Diagnostics and Iteration
description: "Use when reviewing how published Instagram Reels or posts performed: reading Insights and retention graphs, checking 50 s+ retention curve checkpoints at 3 s, 8 s, 15 s, 32 s, 45 s and the end, computing hold at 3 seconds, reels_skip_rate versus the account's 20-Reel median, length-normalized watch time, Explore first-frame tap, sends- and saves-per-reach and follows-per-reach against the account's own median, diagnosing why a post flopped or took off, running Trial Reels A/B hook tests, feeding closed-loop notes into the next brief, and turning a winner into a repeatable series."
---

# Instagram Retention Diagnostics and Iteration

The most honest source of what works is the account's own history. Turn Insights into specific, testable changes. Never estimate or invent metrics; if a number is missing, say "not reported".

## 1. Collect
- Per post: views, reach, % non-follower reach, average watch time, duration, `reels_skip_rate` / skip rate / 3-second views, retention graph, likes, comments, saves, shares (sends), profile visits, follows. Note Explore vs Reels vs Feed distribution when Insights shows it.
- Screenshots of Insights and especially the retention graph are fine.
- Context: format, length, hook line and formula, topic, cover, posting date/time, whether comments were answered early, re-hook timestamps, send trigger, comment prompt.
- Use at least ~15-30 posts for pattern claims; with fewer, label findings as tentative.
- Confirm the published Reel met owner gates: ≥50.0 s runtime, motion-first (no slide/card beats), 15 hashtags (or the documented 5-tag fallback).

## 2. Compute comparable metrics
| Metric | Formula | Tells you |
|---|---|---|
| Outlier multiple | views / account median views | real hit vs normal day |
| Hold at 3 s | 1 - skip rate (or viewers at 3 s / starts) | hook grade |
| `reels_skip_rate` | Insights / API skip rate for the Reel | first-3-second skip; compare with the account's own 20-Reel median |
| Watch ratio | average watch time / duration | middle and ending |
| Same-length watch | average watch time vs other Reels of similar duration | Meta predicts whether a viewer watches longer than 95% of viewers of **same-length Reels** |
| Sends per reach | shares / reach | strongest share signal, drives non-follower reach |
| Saves per reach | saves / reach | reference value |
| Follows per reach | follows / reach | did attention convert |
| Engagement rate | (likes + comments + saves + shares) / reach | overall response |
Rank by outlier multiple and sends per reach, not raw views. Compare with the account's own median, never with other accounts.

### Length-normalized watch time and Explore tap
Meta's Reels Chaining AI system card lists two predictions that change how to read Insights:
- **Same-length watch:** the system predicts whether a viewer watches more of a Reel than 95% of users who watched Reels of the **same length**. Signals include Reel length and time spent viewing. A 50-65 s complete story is therefore judged on whether it outperforms same-length peers. Compare it with other 50-65 s Reels on this account.
- **Explore first-frame tap:** the system predicts whether a viewer clicks a tall, rectangular Reel in Explore to open it full-screen in the Reels tab. Weak Explore pickup with a decent in-Reels hold often means the Explore first frame / cover hook failed to earn the tap.

2026 length research: 30-60 s maximizes reach (FeedHive 2026) and 45-60 s maximizes engagement (Socialinsider 2026). 65-90 s can be tested selectively. Reels longer than 3 minutes lose non-follower recommendations. Owner default remains ≥50.0 s finished, target 50-65 s.

### `reels_skip_rate` benchmarks
- Primary comparison: the account's own **20-Reel median** `reels_skip_rate`. Meta marks the metric estimated and in development, so wait ~48 h and compare like with like (same format, similar length).
- Rough 2026 directional guide, used only alongside that median: `<20%` strong, `20–30%` healthy, `>40%` rework the hook.
- High skip with decent average watch time = opening problem. Low skip with a mid-video cliff = body/payoff problem.

### 50 s+ Retention Curve Checkpoints
On every Reel of 50 s or longer, read the retention graph at these marks:

| Checkpoint | Expected story beat | Drop-point diagnosis |
|---|---|---|
| **3 s** | Hook complete | 0-3 s drop = hook problem (static first frame, late text, unclear topic with sound off) |
| **8 s** | Setup / stakes done, main loop open | 3-8 s drop = setup too long, stakes unclear, or motion died after the hook |
| **15 s** | Re-hook 1 (verbal turn + camera/scene turn) | slope after 8-15 s with no recovery = missing re-hook or stale visual |
| **32 s** | Re-hook 2 (twist, reversal, or new question + camera move) | mid-video slope = missing second re-hook or repeated beat |
| **45 s** | Proof / demo done; optional Re-hook 3 and build | pre-payoff cliff = payoff arriving too late, or build dragging |
| **End** | Payoff + specific send/save CTA + seamless loop | end drop = filler outro, frozen end card, or loop that does not echo the hook |

Record viewers remaining (or % of starts) at each checkpoint when Insights shows the curve. If a mark is not readable, say "not reported".

## 3. Diagnose
Separate the problems before recommending anything:
- **Low reach / low non-follower reach**: distribution problem. Check hook hold, originality/watermark issues, Account Status, topic legibility.
- **Low hold at 3 s / high `reels_skip_rate`**: hook problem. First frame static, hook text late or covered by UI, unclear topic with sound off, slow intro. If skip rate is above 40% or clearly worse than the 20-Reel median, rework the hook.
- **Drop between 3 s and 8 s**: setup too long. Cut to 1-2 sentences and open the main loop sooner.
- **Low Explore reach, healthy in-Reels hold**: Explore first-frame / cover tap problem. Strengthen frame 0 and the cover so the topic and payoff are obvious at a glance.
- **Good hold, low watch ratio / mid-video cliff**: pacing or payoff problem. Beats too long, repeated points, missing re-hook at ~15 s or ~32 s, stale visual, payoff delayed. Judge watch time against same-length Reels before calling a 50-65 s story "too long".
- **Pre-payoff cliff near 45 s**: payoff too late. Move the answer into 52-60 s and cut the build.
- **Sawtooth retention**: viewers scrubbing to find the answer; restructure.
- **Drop at the end / no loop**: ending drags, filler outro, or ends on a freeze.
- **High reach, low sends/saves**: entertaining but not useful or shareable; add a payoff someone would send or save, with a named recipient.
- **High reach and sends, low follows / profile visits**: profile conversion problem, not a content problem; fix the profile and pinned posts.
- **Views but no engagement**: topic may be broad but not relevant to the target audience.
- **Slide-style or static holds**: if the contact sheet or retention cliff lines up with a card beat or a >2-3 s freeze, recut as full-bleed motion.
Read the retention graph shape: steep first-seconds drop, cliffs, gradual decline, flat tail (strong ending).
Check posting time last; it is rarely the main cause.

## 4. Find patterns
Put the top 5 and bottom 5 side by side. Compare hook hold, `reels_skip_rate` vs the 20-Reel median, hook formula, format, length bucket (under 50 s if any legacy post exists, 50-65 s, 65-90 s, >90 s), same-length watch, Explore first-frame performance, locked topic, visual style, CTA type, send trigger, comment prompt, re-hook timestamps, and early comment replies. State each finding as a claim with evidence and confidence (n = ...).

## 5. Iterate
- **Hook re-cut**: keep the body, replace only the first 2-3 s (new first frame, new on-screen hook, faster start). Prefer a recognition hook over a "How to..." opening. If Explore pickup is the gap, recut the cover / first frame for the tap.
- **A/B plan**: variant A vs B, metric to compare (hold at 3 s, sends per reach), read window (24-72 h), decision rule.

### 5.1 Trial Reels A/B hook testing
Owner approval is required before any trial is published.
1. Write one hypothesis and change **one** variable (hook line, first-frame motion, or cover). Keep runtime ≥50.0 s.
2. Publish variants as Trial Reels on eligible accounts.
3. **Compare trials only against other trials.** Do not judge a trial against a grid post or the follower feed.
4. Read after ~24-72 h: non-follower views, skip/hold, sends, comments.
5. **Rebuild winners** with a fresh opening, edit, voiceover or caption before any wider share. Do not repost an identical video.
6. Re-cut losers and trial again; drop ideas that lose twice.
7. Log the variable, result, winning hook formula, re-hook timestamps and send trigger.

### 5.2 Closed-loop feedback
After every review, feed these three fields into the next brief and the idea bank:
- Winning **hook formula**
- Winning **re-hook timestamps** (confirm ~15 s and ~32 s, or note what actually held)
- Winning **send trigger** (who forwards it to whom)

Pass the same notes to *Instagram Trend Research and Content Ideas* and *Instagram Reel Script and Storyboard*.

- **Series**: when a post beats the median clearly (e.g. ≥3x) with strong sends/saves, turn it into a named series: same cover system and structure, new episode topic, "Part 2" follow-ups answering top comments, and a carousel or Story companion. Each sequel Reel still clears ≥50.0 s, motion-first storytelling, and 15 hashtags.
- **Stop list**: formats or topics that repeatedly underperform on sends and follows. Add slide-style / card-deck Reels to the stop list.

## Output
```
AUDIT · <n> posts · <date range> · median views <x>
TOP 5 BY OUTLIER MULTIPLE
  12.4x | <post> | non-follower 61% | skip 22% (median 28%) | hold@3s 78% | watch ratio 78% | same-length watch: above peers | sends/reach 2.1% | follows/reach 0.4%
  checkpoints: 3s _% · 8s _% · 15s _% · 32s _% · 45s _% · end _%
BOTTOM 5
  ...
DIAGNOSIS
  1. <claim> — evidence — confidence
WHAT WORKED / WHAT TO STOP
CLOSED LOOP
  hook formula: ...
  re-hook timestamps: ...
  send trigger: ...
NEXT ACTIONS
  - Re-cut: <post> with hook "<new hook>"
  - Trial A/B (owner approval): <variable>
  - Series: <name> episodes 2-4
  - Profile fix if follows-per-reach is the gap
```
Nothing is posted, deleted or changed by this skill.
