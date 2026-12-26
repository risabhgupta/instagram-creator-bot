# Design system

[`themes.json`](themes.json) holds eight themes. Each one ties together everything a post needs to feel like one world: palette, fonts, carousel look, video grade, surroundings, voice direction, ambience, music and caption style.

| Theme | Best for | Look | Voice | Ambience | Captions |
|---|---|---|---|---|---|
| `aqua-current` | wellness, travel, tech, skincare | deep teal, aqua glow | clear | water | pop |
| `luminous-blue` | business, finance, news, sport | saturated blue, grid | energetic | city | pop |
| `paper-collage` | behind the scenes, crafts, parenting, books | torn paper, handwritten labels | warm | room | karaoke |
| `type-poster` | opinions, myths, lists, food | huge condensed type, pink and yellow | energetic | none | pop |
| `clay-home` | interiors, cooking, local business, beauty | terracotta, arches, serif | warm | room | editorial |
| `meadow` | outdoors, fitness, pets, sustainability | soft green, arches | clear | wind | karaoke |
| `mono-signal` | design, photography, fashion, essays | black and white, one red accent | intimate | none | editorial |
| `chrome-night` | music, gaming, beauty, launches | dark glow, metallic type | intimate | rain | pop |

## Choosing
1. Start from the brand brief. An existing brand palette beats any trend: copy the nearest theme in `themes.json`, rename it and change the colours.
2. Pick **one home theme** and at most **one alternate** per account, so the grid stays recognisable.
3. Keep `ink` on `bg` or `surface`, and `accent_ink` on `accent`. `second` is decoration only. `npm test` checks contrast for every theme, including ones you add.

## Surroundings
Each theme's `surroundings` block has a set, light, props, moving air and camera. Paste it into the style bible and the Verbatim Continuity Block. `air` (steam, dust, ripples, wind) is the secondary motion that every Reel shot needs. Match the light to the grade: do not put a golden-hour grade on noon footage.

## What the trends are based on (checked 26 December 2026)
The research used search results. The article pages could not be opened from the build environment, so treat summaries as leads.

| Finding | Strength | Used for |
|---|---|---|
| Pantone's 2027 Color of the Year is Aqua Splash, 14-4812 ([Dezeen](https://www.dezeen.com/?p=2390397), [Pantone](https://www.pantone.com/na/en-us/color-of-the-year)) | Fact. The screen hex `#85CED1` is a [third-party approximation](https://hextoral.com/hex-color/85CED1/pantone-fashion-home-interiors/) | `aqua-current` |
| WGSN and Coloro named Luminous Blue for 2027, with Energy Orange, Pop Pink, Meadowland Green and Clay for S/S 27 ([WGSN](https://www.wgsn.com/en/wgsn/press/press-releases/wgsn-and-coloro-reveal-colour-year-2027-luminous-blue-and-s-s-27-key)) | Fact that they chose them. Our hexes are approximations by eye | four themes |
| Seamless swipes, collage, soft glow, chrome numerals, one idea per slide, mono plus one accent ([Paletoo](https://paletoo.com/learn/social-media-design-trends-2027), [Supaslides](https://supaslides.app/blog/carousel-design-trends-2027), [Ella Creative Studio](https://www.ellacreativestudio.com/blog/design-trends-2027-canva)) | Opinion from design-tool vendors and studios | carousel layouts and looks |
| "Functional, not fancy" ([Social Media Examiner](https://www.socialmediaexaminer.com/instagram-content-in-2027-whats-worth-your-time-and-what-isnt/)) | Opinion | word limits, minimum type sizes |
| Instagram's head expects raw, human content to stand out from AI material ([Nation Thailand](https://www.nationthailand.com/news/general/40060637)) | Reported statement about 2026 | real footage first, small voice imperfections kept |
| Reels UI margins of 14% top, 35% bottom, 6% sides ([Zeely](https://zeely.ai/blog/master-instagram-safe-zones/), [Influencer Marketing Hub](https://influencermarketinghub.com/resources/instagram-video-sizes-safe-zones-and-crop-guide-for-2026/)) | Third-party reports that disagree with each other | captions end above `y=1248` |

## Cross-check of the bot's own rules (26 December 2026)
| Rule in this repository | What other sources say | Result |
|---|---|---|
| Always 15 hashtags | Many guides report that Instagram's Help Center now caps posts at **five**, announced on 18 December 2025 ([Ignis](https://ignisapp.co/blog/instagram-hashtag-limit-2026), [Instapect](https://instapect.com/blog/do-hashtags-work-on-instagram)). Some note that Meta's API text still says 30 | **At risk.** Kept as the owner's rule. Put the five strongest tags first, and use `post-check.mjs --five` if a post is rejected |
| Reels of 50-65 s | [FeedHive](https://www.feedhive.com/blog/instagram-reels-length) favours 30-60 s for reach. Socialinsider, as reported by others, favours 45-60 s for engagement. [Buffer](https://buffer.com/resources/instagram-reels-length/) found the most reach at 90 s to 3 min | **Reasonable, not settled.** Test longer cuts against the account's own data |
| *Your Algorithm* is global on Reels, Explore and Feed since June 2026 | Launched on Reels in December 2025 ([Instagram](https://about.instagram.com/blog/announcements/reels-algorithm-control)). Later reports cover Explore and the main feed | **Partly confirmed.** No source found confirms a complete global rollout |
| Captions above y=1248 | The 35% bottom margin is widely repeated by third parties. No page by Meta stating it was found | **Cautious choice**, not an official number |

Nothing here promises reach. Test one variable at a time and let the account's own Insights decide.
