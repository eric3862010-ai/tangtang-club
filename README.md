# 糖糖研究所 · TONG TONG LAB

糖糖 TONG TONG 嘅 Skool 式付費會員社群網站。純靜態 HTML／CSS／JavaScript，冇 build step、冇後端、冇追蹤碼。

**本地預覽**：`python3 -m http.server 4175` → <http://127.0.0.1:4175/>（想影片 seek 得順，用 `node .review/rangeserver.cjs 4176`，佢支援 HTTP Range。）

**上線網址**：<https://eric3862010-ai.github.io/tangtang-club/>

## 而家個狀態（2026-12-21 首發）

- **只放作品**：按你嘅回答，首發先放《雨の街で》完成版（一鏡到底）、75 秒 9:16 精華、同《街場故事》第一季 8 集；blog 教學**未發布**，課室頁係「就嚟開」嘅預告。
- **MV 完成版（2026-12-21 替換）**：完成版＝你 upload 嘅 YouTube `9RuJ3a8qM0s`（private）—— 3840×2160、30fps、3 分 58.87 秒；由 00:26 起一鏡到尾。網站放 1080p 打格安全版（83MB）＋ 由完成版 2:40–3:55 裁嘅 75 秒 9:16 安全版。舊 52 鏡初稿已經唔再喺網站播放。
- **HK$1／月**：單一月費會員方案，價錢喺公開首頁、加入頁同會員區都有寫。
- **打格＝安全母帶**（2026-12-21 下午修正，跟糖糖教室〈敏感畫面怎樣打格？〉）：先打格、後發佈；網站同 YouTube 都只用預先烘焙格仔嘅安全母帶，**唔用播放器 overlay、唔會將無格母帶放上公開網站或 repo**。訪客只睇到作品資料；HK$1／月會員解鎖全部作品（安全版）。打格時段喺播放器下面列明。
- **付款未接駁**：`assets/js/config.js` 嘅 `paymentUrl` 係空字串，所以加入頁顯示「示範站」狀態，並提供「用示範會員身份入去」同邀請碼 `TANGTANG`。
- **教學草稿**：已寫好嘅 11 篇 blog 教學**未發布**（你揀咗「只放作品，教學遲啲」），已移出公開 repo，暫存喺 workspace 嘅 `../tangtang-club-drafts/`。

### MV 完成版（一鏡到底）

- YouTube：<https://youtu.be/9RuJ3a8qM0s>（private；未經你批准唔會公開）。⚠️ 呢條 private upload 仲係未打格原版；公開前要換成安全母帶（或者重新上載打格版）。
- 原檔：`/Users/wingkanchan/Desktop/IGOAL/AI 本地模型/Video/糖糖/糖糖MV/雨の街で 《敢愛敢做》翻唱v2  4K.mp4` — 1,049,262,383 bytes、3840×2160、30fps、238.866s（同 YouTube fileDetails 對得上）。
- 網頁安全版：`assets/video/rainy-street-safe-1080p.mp4`（1920×1080、30fps、H.264 CRF26、AAC 192k、faststart、83.2MB，已烘焙格仔）；`rainy-street-safe-vertical-1080p.mp4`（1080×1920、75s，由 2:40–3:55 中間裁切、29.4MB，已打格 0–52s）。
- `rainy-street-final-1080p.mp4`／`rainy-street-final-vertical-1080p.mp4`（未打格）已由 worktree 及 git history 清除；原檔只留 `/Users/wingkanchan/Desktop/...` 私人存儲。
- 章節（YouTube description）：0:00 前奏／0:26 雨の街で／1:27 副歌／1:55 間奏／2:05 第二段／2:34 副歌／3:03 最後副歌／3:32 尾奏。
- `assets/js/chapters.js` 嘅 8 段「鏡頭語言筆記」係按完成版畫面 + `mv/v2/previz/timeline.js`（16 段機位運動）寫嘅；唔係官方文案。
- 舊 52 鏡初稿（3:53.75、24fps）已由 `content.json` 移除並刪走舊 video／stills；只喺作品頁「初稿 → 完成版」一句交代。
- 如要再改片：`content.json` → `works[0].video` / `works[1].video`；`chapters.js` 嘅時間要跟新片對齊。

## 頁面

| 檔案 | 係咩 |
|---|---|
| `index.html` | 公開首頁：hero、入面有咩、作品、課室預告、HK$1／月、關於＋FAQ |
| `join.html` | 加入頁：HK$1／月方案、付款狀態、示範會員、邀請碼 |
| `app.html` | Skool 式會員區（hash routing）：`#/community`、`#/works`、`#/work/<id>`、`#/classroom`、`#/log`、`#/about`、`#/search?q=…` |
| `studio.html` | 內容工作室（本機用）：加社群動態／更新日誌，下載 `content.json`；亦可以直接改完整 JSON |
| `content/content.json` | 唯一內容來源：site、works、feed、log、faq（+ 空嘅 courses / lessons） |
| `assets/js/data.js` | 由 `content.json` build 出嚟嘅 `window.TT`，網站實際讀呢份 |
| `assets/js/chapters.js` | 《雨の街で》完成版 8 章節＋鏡頭語言筆記（代替 52 鏡 shot strip）；`window.TT_CHAPTERS` |
| `assets/js/config.js` | `paymentUrl`、`paymentLabel`、`demoCode` |
| `assets/js/app.js` | 會員區 router／views／播放器／mosaic／互動 |
| `assets/js/site.js`、`join.js` | 公開頁選單、reveal；加入頁狀態與邀請碼 |

## 內容流程

1. 改 `content/content.json`（或用 `studio.html` 加 dynamic，下載新 JSON 蓋返）。
2. `python3 scripts/build_content.py` → 重新產生 `assets/js/data.js`（亦會將 lesson 嘅 `md` 轉做 `body` HTML）。
3. 有新字 → `python3 scripts/build_fonts.py`（由 Google Fonts 重新抽 exact glyph subset）。
4. commit + push。

最初嘅 seed script 同 11 篇教學草稿已經移出公開 repo（`../tangtang-club-drafts/`）；現時嘅 truth 係 `content/content.json`。

### 發布 blog 教學（之後）

`../tangtang-club-drafts/drafts/tutorials.json` 有 11 篇已寫好嘅教學（mv-01…07、music-01…02、bball-01…02；**唔喺公開 repo**）。要發布時：
1. 將 drafts 嘅 `courses` / `lessons` 放返 `content/content.json`；
2. `build_content.py` 會將 lesson `md` 轉做 `body`；
3. `app.js` 目前未接 lesson view（課室頁只係 soon state）——發布前要加返課室列表／閱讀頁；
4. 重新 build、測試。

## 會員／付款

- **示範會員**：加入頁或播放器彈窗嘅「用示範會員身份」→ `localStorage['tt.member'] = '1'`。只儲存喺睇緊嘅 browser。
- **退出示範會員**：會員區左欄最底「退出示範會員」。
- **接真付款**：喺 `assets/js/config.js` 填 `paymentUrl`（Stripe Payment Link／PayMe 連結／其他付款頁），加入頁主掣會直接去付款頁；`demoCode` 係手動發邀請碼用（大寫、`TANGTANG` 預設）。
- 呢個係靜態站：**冇 server-side 驗證**。真收費＋會員權限需要 payment provider／後端；付款後請用 payment provider 嘅方式（或 invite code）解鎖。要正式營運，建議直接用有付款同帳戶系統嘅平台或者補一個小 backend。
- 交易費提醒：Skool 官方只支援 USD 定價，Hobby 月費 US$9 + 10% + US$0.30 每單，所以 HK$1／月 唔適合放上 Skool；自建站亦要留意 Stripe HK 每單手續費（HK$1 交易會蝕手續費）。可以考慮年付 HK$12 一次，或當呢個係「支持／解鎖」嘅象徵價。

## 打格（安全母帶）

- **政策**：跟 `tangtang` 網站〈敏感畫面怎樣打格？〉一致——**先打格，後發佈**。網站同 YouTube 都只用預先烘焙格仔嘅安全母帶；無格母帶只留私人存儲。唔用播放器 overlay，亦唔會將無格母帶放入公開 repo／網站。
- **會員 gate**：訪客睇到作品資料＋鎖住嘅海報，冇 `<video>`；HK$1／月（示範 membership）解鎖全部作品（安全版）。`localStorage['tt.member']='1'` 係示範用，冇 server-side 驗證。
- **已烘焙 ranges**（`content.json` `works[].mosaic.ranges` / `episodes[].mosaic` 剩作記錄）：
  -《雨の街で》安全版：60–79（回憶：街邊擁抱）、131–141（回憶：咖啡店外親吻）、160–212（雨中濕身 · 特寫至跳舞）。
  - 75 秒 9:16（由完成版 2:40–3:55 = 160–235s 裁）：0–52 秒。
  - 街場故事：EP04 19.5–24.5、EP06 14.5–30、EP08 14–30（已烘入該 3 個 ep04/06/08 mp4）。
- **技術**：FFmpeg `pixelize`（MV 1080p `w=24:h=24`、街場 854×480 `w=20:h=20`）加 `enable='between(t,…)'`，由 4K 原檔一次過 encode。舊 canvas overlay／切換掣／`state.mode` 已刪。
- **未打格 assets**：`rainy-street-final-1080p.mp4`、`rainy-street-final-vertical-1080p.mp4` 已刪。公開 repo 已重新建立（唯一 commit `8b46a7f`）；舊 repo（連舊 commit）改名做 `tangtang-club-uncensored-archive` 並設 private。
- 改 ranges 之後要重新 encode safe master（唔係改 JS）；`content.json` 嘅 ranges 只用嚟顯示打格時段。

## 檔案結構

```
index.html · join.html · app.html · studio.html
assets/css/base.css   tokens、reset、button、ticker
assets/css/site.css   公開首頁 + 加入頁
assets/css/app.css    會員區
assets/css/studio.css studio
assets/js/app.js      app router
assets/js/site.js     公開頁（menu／reveal）
assets/js/join.js     加入頁狀態
assets/js/studio.js   studio
assets/img/           海報、劇照、episode 海報
assets/video/         1080p 完成版 MV、9:16 精華、8 條 480p 街場 episode
assets/fonts/         self-hosted WOFF2 subsets + OFL licences
scripts/              build_content.py / build_fonts.py
.review/              QA 截圖／測試 script（唔係正式頁面）
.impeccable/          PRODUCT.md 以外嘅設計紀錄（surface brief）
PRODUCT.md           產品事實（Impeccable init）
CREDITS.md           所有素材出處
```

## 部署（GitHub Pages）

- Repo：<https://github.com/eric3862010-ai/tangtang-club>（public）
- Pages：Deploy from branch `main` → `/ (root)`
- 網址：<https://eric3862010-ai.github.io/tangtang-club/>
- 改完：`git add -A && git commit -m "…" && git push` → Pages 自動 rebuild（通常 1 分鐘內）。
- 教學草稿已經移出 public repo（暫存 `../tangtang-club-drafts/`）；呢個 repo 只有首發作品同 coming-soon 課室。

## 素材

全部圖片／影片都係糖糖現有 production 素材（《雨の街で》MV、街場故事）衍生，冇新生成圖／片。詳細出處：`CREDITS.md`。

## 已知限制

- 付款／帳號／留言／讚好／草稿全部係 client-side localStorage（示範）。
- 目前只係 Chromium 實測（Playwright + Chrome）；Safari／手機真機未試。
- 搜尋只覆蓋 works + feed。
- `assets/js/data.js` 嘅字型子集要跟新文案重新 build；若見缺字會 fallback。
- 教學區未實作（預告 only）。
