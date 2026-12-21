# 糖糖研究所 — 設計系統

> 由 2026-12-21 出貨版整理。方向：**film-club membership desk / cutting continuity sheet**。
> 世界觀、產品事實：`PRODUCT.md`；方向契約：`.impeccable/surfaces/index-html.md`、`app-html.md`。

## Palette — 材質與角色

所有色彩嚟自《雨の街で》嘅雨夜霓虹、街燈暖光同「糖」嘅身份。

| Token | Hex | 角色 |
|---|---|---|
| `--ink` | `#0b1925` | 墨黑夜色：rail、dark section、主要文字、邊框 |
| `--ink-2` | `#122a3a` | hover/hover surface |
| `--ink-3` | `#1b3a4c` | detail shot / 次要深色 |
| `--ink-mute` | `#4e6370` | 次要文字（on cream 5.4:1、on paper 6.1:1）|
| `--cream` | `#f4eee1` | 紙底 |
| `--cream-2` | `#eadfcc` | chips、pressed state |
| `--paper` | `#fffbf3` | 卡／文章紙 |
| `--pink` | `#ff9fbb` | 主要 CTA、ticker、active nav；on ink 9.3:1 |
| `--berry` | `#922b4d` | 連結、強調字、focus-ring |
| `--aqua` | `#a6e8e0` | 課室整塊 band、info banner、member 狀態 |
| `--aqua-2` | `#c7f4ee` | 次要 tint（scale note、join demo）|
| `--gold` | `#e9bd79` | 完成版章節 timeline、短劇 category |
| `--shadow` | `0 18px 50px -24px rgba(11,25,37,.45)` | 立體 lift |

**策略**：Full palette（4 個具名角色），但每塊只用一兩個角色：cream 紙底、ink 深場、pink 行動、aqua 資訊／課室 band。唔用灰；次文字由 `--ink-mute` 或 cream alpha（≥.58）嚟。

## Type

| 角色 | Family | 用法 |
|---|---|---|
| Display | **Chiron GoRound TC** 900 | H1/H2/H3、wordmark、票價 |
| Body | **Noto Sans TC** 400/500/700 | 正文、UI |
| Meta | **Barlow Condensed** 600/700 | 日期、鏡頭號、細標籤（uppercase、letter-spacing .08–.16em）|
| Japanese | **Shippori Mincho** 700 | 只出現喺「雨の街で」 |
| Code | system mono | 文章 code block、studio JSON |

- Display letter-spacing −.035 至 −.06em；H1 clamp 44–122px；每頁恰好一個 H1。
- Body 16px / 1.7；長文 65–75ch max；button label 16px（細掣 14px）。
- 冇 gradient text、冇 Impact／system sans 做 display。
- 字體全部 self-hosted WOFF2 subset；字型缺字 → Noto/系統 fallback；re-run `scripts/build_fonts.py` 跟新字。

## Shape / material

- 圓角：卡片 16–26px；影片 18px；按鈕 999px（ticket capsule）。
- 邊：1px `--ink-line`；強調 1.5px ink；ticket 用 1.5px ink + 兩個 notch 圓（`::before/::after`）＋虛線 stub。
- 陰影：只係 lift；主要 CTA 有 2px hard offset 加 border（世界內嘅「貼紙」），唔係全站硬陰影。
- 圖像：full-bleed 16:9／4:5 plates；圖片一律 WebP，`loading=lazy` 除了 hero。
- Film strip：三格 still + 墨黑框 + 輕旋轉，係 hero 嘅簽名。
- Ticker：一條粉紅 `ticker__track`，paused on hover、`prefers-reduced-motion` 停；`aria-hidden`。
- 印章：SVG textPath 圓印，緩慢旋轉 50s；reduced-motion 停。

## Spacing & layout

- `--max: 1220px`；`--gutter: clamp(20px,5vw,72px)`；section 上下 `clamp(64px,8.5vw,130px)`。
- 公開首頁：hero 1.08fr/0.92fr → 一個 #inside 菜單列表 → 深色 works → aqua 課室 band → 票券 pricing → about/FAQ → ink footer。
- App：rail 252px + main（max 1080）；community 再有 286px side column；≤1080 收 side；≤1000 rail 變 drawer、底 tabbar 4 格。
- 手機 first viewport 390×844：圖片先、巨大 wordmark 疊落圖底、CTA 同 facts 都喺摺線以上。
- 對齊主要用左邊（版面 = 印刷 programme）；只有收尾 CTA／meta 靠右。

## Motion

- 一個 orchestrated moment：scroll reveal（`.reveal` → `is-in`，0.7s `cubic-bezier(.16,1,.3,1)`），外加 hero 印章慢轉、ticker、video mosaic 跟播播放。
- Hover：button −2px / 陰影 +2px；card 圖片 scale 1.03–1.06；link arrow 移 4px。
- 全部有 `prefers-reduced-motion` 路徑：reveal 直接顯示、ticker 停、印章停。JS 失敗時 `.no-js .reveal { opacity:1 }`。
- 進場由預設可見（opacity 0→1 只 apply 落有 JS 嘅 browser）。

## Components

- `.btn`（＋`--pink`, `--ink`, `--aqua`, `--ghost`, `--sm`, `--block`）：膠囊票券按鈕，2px 下壓陰影。
- `.chip`（pink/aqua/gold/ink/outline）：type label；唔用 emoji 代替 icon。
- `.post`：feed 卡 — pin 紅線、header avatar、type chip、title、rich text、link、like/comment。
- `.player`：16:9／9:16 video，只播 FFmpeg 烘焙咗打格嘅安全母帶（冇 canvas overlay、冇切換掣）。`playernote` 列明打格時段。
- `.lockedplayer`：訪客睇到嘅會員 gate — 海報做暗底 + 「呢條片，留俾會員」+ 加入／示範會員掣；唔會 render `<video>`。
- `.takebar`：完成版一鏡到底嘅 **8 個章節 timeline**（闊度 ∝ 章節秒數），點選可 seek；下面 `.takenotes` 係 8 條鏡頭語言筆記（時間／章節／鏡頭運動）。`.versions`：初稿 → 完成版兩格對照。
- `.ticket`：HK$1／月嘅票券 — cream main + ink stub + 虛線 + notch。
- `.rail`：深色側欄；active nav = pink 底。
- `.appbar`：sticky，crumb + search（desktop）+ 頭像。
- `.tabbar`：mobile fixed 4 路。
- `.toast`：底部中央 pill。
- `.modal`：native `<dialog>`，會員限定提示。
- `.studio-*`：本機 content studio 表單。

## States

- Default／hover／active／focus-visible（3px berry，深底用 aqua）／disabled（.btn[disabled]）。
- 會員 vs 訪客：rail 狀態卡、works 說明、播放器預設、鎖 icon、join modal。
- 空 state：feed filter 冇結果、search 冇結果、404 route。
- Loading：native video poster；`studio` status text；`aria-live` toast。
- Errors：studio fetch 失敗提示（用 http server 開）；invalid invite code message。

## Accessibility

- Target WCAG 2.2 AA。已驗：所有 img 有 alt／裝飾 alt=""；所有 button/link 有可存取名稱（除 hidden scrim）；每頁 1 個 H1；無 duplicate id；所有 form 有 label。
- 對比：正文 ink-mute on cream 5.43:1；muted cream on ink ≥5.3:1。低 alpha 文字全部提升到 ≥.58；小字最低 12px，正常 14–16px。
- 焦點：`:focus-visible` 3px berry；深色 context 改 aqua。skip-link。
- Semantics：header/nav/main/footer、article、section + aria-labelledby、table、details/summary、aria-pressed、aria-expanded、aria-current、aria-live toast。
- `prefers-reduced-motion` 停所有非必要 motion。
- 手機 bottom tabbar 有足夠 44px 高；觸控目標 min-height 36–44。
- 打格不只靠顏色：`安全版 · 已打格` chip 同 `playernote` 段時間文字；`會員限定` chip 喺 title meta 同時顯示。

## Responsive

- 主要斷點：900（landing nav）、1000（rail → drawer/tabbar）、1080（community side 收）、860（ticket/join 單欄）、850/800/760（features 單欄）、600（手機細節）。
- 所有 route 喺 1440×900 同 390×844 實測，無 horizontal overflow。
- 已 Playwright 實測 iPhone-size：390×844、desktop 1440×900。

## Deliberate choices / detours

- Cream + ink 世界由《雨の街で》定，唔係路過嘅 AI palate；detector 會 flag `cream-palette`、`cramped-padding`（多數係 `.wrap` 內 padding 造成嘅 false positive）同 ticker `marquee`。Ticker 係世界內嘅簽名、aria-hidden、可停；保留。
- 主頁巨大 wordmark + photo plate 係有意識嘅構圖，唔係 hero-metric template；facts 係真數據（3:59 / 1 take / 8 集 / HK$1），唔係假 proof。
- 顏色：pink 用嚟做 CTA、active、tick 幾乎每個 screen 都有；aqua 用戶資訊 band，ink 用嚟分場。
- 冇做 light/dark theme；世界只有兩張面。

## 改動時

- 改完任何可見字 → `python3 scripts/build_fonts.py`。
- 改 `content/content.json` → `python3 scripts/build_content.py` → commit。
- 新圖／新片：更新 `CREDITS.md`（來源、轉換）同時加入。
- 新 route：加 `aria-current`、appbar title map、404 fallback、底部 padding 確保 tabbar 唔遮。
