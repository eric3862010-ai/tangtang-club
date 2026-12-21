# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

delegated: static HTML, CSS and vanilla JavaScript with no build step. Chosen so the community can be hosted on GitHub Pages, opens fast on a phone from an Instagram bio link, and can be handed over without a server to maintain.

## Users

People arriving from 糖糖 TONG TONG's Instagram / YouTube bio or a shared link, mostly on a phone in Hong Kong. They have seen a clip of the virtual singer or the streetball story and want to watch the finished works, understand how they were made, and decide whether HK$1/month is worth joining.

## Product Purpose

糖糖研究所 is 糖糖 TONG TONG's Skool-style membership community. It is the place where her original works live together with the making-of blog tutorials that will keep arriving. First launch is works-first: 《雨の街で》, its 75-second 9:16 cut, and the eight-episode 《街場故事》. The classroom follows with blog tutorials.

Success: a visitor sees the works and where membership starts, understands what the membership is for, and joins at HK$1/month; a member can watch every work (baked-safe masters) and later find the growing tutorials in one calm place.

## Positioning

A virtual singer's own backstage, written by her: finished works first, then the exact way they were made — the one-take camera language, the model comparison, the 8 SFX cues, the credits and the dead ends. Not another prompt pack and not a one-click tool reel.

## Operating Context

- The owner is 糖糖 TONG TONG (virtual singer; made with AI tools). Her works and numbers come from the production files in `../mv/` and `../muse_bball/`.
- The reference for the paid-community shape is Skool's content-is-quin community (community feed, classroom, pricing, about). The reference for the blog tutorial tone is freedidi.com/22567.html.
- The owner confirmed: build a self-hosted Skool-style membership site; launch with works only, tutorials later; “打格仔” refers to scale-sensitive shots in the works.
- **2026-12-21 later correction (owner linked 糖糖教室’s〈敏感畫面怎樣打格？〉):** public site AND YouTube must use only pre-pixelated safe masters (FFmpeg), never a player overlay and never an uncensored master in the public repo. This overrides the earlier “member unlocks original + toggle” plan. Guests now see a locked poster (no `<video>`); members unlock all works (safe versions).
- Real payment is not connected yet. The site is an honest preview with a demo-member switch; a payment link can be configured later.
- 2026-12-21 is the opening day. Site copy uses written Cantonese with technical terms in English.

## Capabilities and Constraints

- Public landing page (what is inside, about, pricing HK$1/month, FAQ) and a Skool-style member app: community feed, works library, update log, about; classroom is a "coming soon" surface until tutorials are published.
- Works: 《雨の街で》 final MV (3:58.87, 16:9, 4K 30fps master, 1080p baked-safe web copy, one continuous take from 00:26 to the end; the 52-shot draft is superseded and only referenced as the previous step), a 75s 9:16 cut made from the final 2:40–3:55, 《街場故事》 season 1 (8 × 30s, Cantonese dialogue).
- Safe masters only: FFmpeg `pixelize` is baked into the served files (MV 60–79/131–141/160–212; 9:16 0–52; streetball EP04/06/08). There is no canvas overlay and no uncensored toggle. Guests see a locked poster; members unlock all works (safe versions).
- Content is data-driven (`content/content.json` → `assets/js/data.js`) so new works, feed posts and later tutorials can be added without touching markup. An owner-facing studio page edits/adds entries and exports content.json.
- Members state, likes, comments and progress persist in the browser (localStorage) only — no server, accounts or real payments in this build.
- All media is self-hosted. No fabricated social counts, testimonials, awards or customer figures.

## Brand Commitments

- Name: 糖糖研究所 / TONG TONG LAB. Founder: 糖糖 TONG TONG.
- Price: HK$1 / 月 (HKD), the single membership tier.
- Voice: 書面廣東話, plain and honest; short sentences; no hype. “有歌聽，有戲睇，有嘢學。”
- World comes from 《雨の街で》: ink-blue rain night, cream paper, sugar pink, cool aqua, amber memory; 糖糖's canonical look (black bob, wispy fringe, cream knit, camel coat, clear umbrella). 《街場故事》 adds streetball at blue hour.
- Reference sites are craft references, not layouts to copy: Skool (content-is-quin), freedidi.com/22567.html.

## Evidence on Hand

- Final MV master `/Users/wingkanchan/Desktop/IGOAL/AI 本地模型/Video/糖糖/糖糖MV/雨の街で 《敢愛敢做》翻唱v2  4K.mp4`: 1,049,262,383 bytes, 3840×2160, 30fps, 238.866s, −16.4 LUFS / −0.3 dBTP; matches YouTube upload `9RuJ3a8qM0s` fileDetails. 8 chapters from the YouTube description; `assets/js/chapters.js` camera-language notes from viewing + `../mv/v2/previz/timeline.js`.
- `../mv/SHOTLIST.md`, `../mv/README.md`, `../mv/MODEL_TEST.md`, `../mv/shots.json`: the superseded 52-shot 3:53.75 24fps draft (7 lip-sync shots, 8 SFX, −14.2 LUFS, HappyWan vs MAGI-2 measurements) — kept as production evidence, not displayed as the current MV.
- `../muse_bball/SHOTLIST.md`: 《街場故事》 8 accepted episodes, canon voices (糖糖 9.507s, Jun 5.683s), Seedance 2.6 Flash, dialogue lines.
- `assets/video/rainy-street-safe-1080p.mp4`, `rainy-street-safe-vertical-1080p.mp4`, the three baked-safe streetball episodes, and the final-MV stills in `assets/img/`: derived only from the final master (see CREDITS.md). Uncensored web copies were removed from reachable git history.
- `../muse_bball/out/Seedance26Flash_clip*_30s_720p.mp4`: accepted streetball clips (re-encoded to 854×480 for this site).
- `../tangtang-club-drafts/drafts/tutorials.json`: 11 finished tutorial drafts held back from launch by the owner's “只放作品，教學遲啲” answer; held OUTSIDE the public repo after the finish review.

## Product Principles

- The work leads; the interface recedes.
- Show the real thing, with its real numbers.
- Honest about what is not ready yet (tutorials, payment).
- One clear door: join for HK$1/month.
- Every claim has a source in the production files.

## Accessibility & Inclusion

Target WCAG 2.2 AA: semantic landmarks and heading order, keyboard-operable video and toggles, visible focus, ≥4.5:1 body contrast, reduced-motion support, captions via self-hosted transcript notes where available. Mobile-first at 390px.
