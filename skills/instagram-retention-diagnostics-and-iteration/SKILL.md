---
name: Instagram Retention Diagnostics and Iteration
description: "Use when reviewing how published Instagram Reels or posts performed: reading Insights and retention graphs, computing hold at 3 seconds, average watch time versus duration, skip rate, sends- and saves-per-reach and follows-per-reach against the account's own median, diagnosing why a post flopped or took off, planning hook re-cuts or A/B tests, and turning a winner into a repeatable series."
---

# Instagram Retention Diagnostics and Iteration

The most honest source of what works is the account's own history. Turn Insights into specific, testable changes. Never estimate or invent metrics; if a number is missing, say "not reported".

## 1. Collect
- Per post: views, reach, % non-follower reach, average watch time, skip rate / 3-second views, retention graph, likes, comments, saves, shares (sends), profile visits, follows.
- Screenshots of Insights and especially the retention graph are fine.
- Context: format, length, hook line and formula, topic, cover, posting date/time, whether comments were answered early.
- Use at least ~15-30 posts for pattern claims; with fewer, label findings as tentative.

## 2. Compute comparable metrics
| Metric | Formula | Tells you |
|---|---|---|
| Outlier multiple | views / account median views | real hit vs normal day |
| Hold at 3 s | 1 - skip rate (or viewers at 3 s / starts) | hook grade |
| Watch ratio | average watch time / duration | middle and ending |
| Sends per reach | shares / reach | strongest share signal, drives non-follower reach |
| Saves per reach | saves / reach | reference value |
| Follows per reach | follows / reach | did attention convert |
| Engagement rate | (likes + comments + saves + shares) / reach | overall response |
Rank by outlier multiple and sends per reach, not raw views. Compare with the account's own median, never with other accounts.

## 3. Diagnose
Separate the problems before recommending anything:
- **Low reach / low non-follower reach**: distribution problem. Check hook hold, originality/watermark issues, Account Status, topic legibility.
- **Low hold at 3 s**: hook problem. First frame static, hook text late or covered by UI, unclear topic with sound off, slow intro.
- **Good hold, low watch ratio / mid-video cliff**: pacing or payoff problem. Beats too long, repeated points, payoff delayed, no re-hook.
- **Sawtooth retention**: viewers scrubbing to find the answer; restructure.
- **Drop at the end / no loop**: ending drags or ends on a fade.
- **High reach, low sends/saves**: entertaining but not useful or shareable; add a payoff someone would send or save.
- **High reach and sends, low follows / profile visits**: profile conversion problem, not a content problem; fix the profile and pinned posts.
- **Views but no engagement**: topic may be broad but not relevant to the target audience.
Read the retention graph shape: steep first-seconds drop, cliffs, gradual decline, flat tail (strong ending).
Check posting time last; it is rarely the main cause.

## 4. Find patterns
Put the top 5 and bottom 5 side by side. Compare hook hold, hook formula, format, length bucket (<15 s, 15-30 s, 30-60 s, >60 s), topic, visual style, CTA type, and early comment replies. State each finding as a claim with evidence and confidence (n = ...).

## 5. Iterate
- **Hook re-cut**: keep the body, replace only the first 2-3 s (new first frame, new on-screen hook, faster start). Test as Trial Reels where eligible, or as a new post later; change one variable at a time.
- **A/B plan**: variant A vs B, metric to compare (hold at 3 s, sends per reach), read window (24-72 h), decision rule.
- **Series**: when a post beats the median clearly (e.g. ≥3x) with strong sends/saves, turn it into a named series: same cover system and structure, new episode topic, "Part 2" follow-ups answering top comments, and a carousel or Story companion.
- **Stop list**: formats or topics that repeatedly underperform on sends and follows.

## Output
```
AUDIT · <n> posts · <date range> · median views <x>
TOP 5 BY OUTLIER MULTIPLE
  12.4x | <post> | non-follower 61% | hold@3s 70% | watch ratio 78% | sends/reach 2.1% | follows/reach 0.4%
BOTTOM 5
  ...
DIAGNOSIS
  1. <claim> — evidence — confidence
WHAT WORKED / WHAT TO STOP
NEXT ACTIONS
  - Re-cut: <post> with hook "<new hook>"
  - Series: <name> episodes 2-4
  - Profile fix if follows-per-reach is the gap
```
Nothing is posted, deleted or changed by this skill.
