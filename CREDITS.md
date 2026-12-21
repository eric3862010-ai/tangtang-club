# Credits & asset provenance — 糖糖研究所

建於 2026-12-21；同日改用《雨の街で》**完成版（一鏡到底）**。冇新生成任何圖片、影片、聲音或音樂；全部係糖糖現有 production 素材嘅衍生。

## 《雨の街で》完成版（一鏡到底）

- YouTube：<https://youtu.be/9RuJ3a8qM0s>（private，未經批准唔會公開）。⚠️ 呢條 private upload 仍係未打格原版；未公開，公開前必須換安全母帶。
- 本地原檔：`/Users/wingkanchan/Desktop/IGOAL/AI 本地模型/Video/糖糖/糖糖MV/雨の街で 《敢愛敢做》翻唱v2  4K.mp4`
  - 1,049,262,383 bytes；3840×2160；30fps；238.866667s（3:58.87）；H.264 + AAC 44.1 kHz stereo。
  - 音量：−16.4 LUFS integrated，true peak −0.3 dBFS（ffmpeg ebur128）。
  - 以上同 YouTube `videos.list(fileDetails)` 對得上（fileSize 1049262383、30fps、durationMs 238866）。
- 章節（YouTube description）：0:00 前奏／0:26 雨の街で／1:27 副歌／1:55 間奏／2:05 第二段／2:34 副歌／3:03 最後副歌／3:32 尾奏。
- `assets/js/chapters.js` 嘅 8 段「鏡頭語言筆記」= 按完成版逐段畫面 + `../mv/v2/previz/timeline.js`（16 段機位運動）人手整理，唔係官方文案。
- 舊 52 鏡初稿（`../mv/SHOTLIST.md`、`../mv/README.md`、`../mv/MODEL_TEST.md`、`../mv/shots.json`：3:53.75、24fps、7 對嘴鏡、8 段 SFX、−14.2 LUFS）已**唔再係網站播放嘅 MV**；只保留概念作「初稿 → 完成版」一句。`assets/js/shots.js`、舊 720p 影片同舊 stills 已刪走。

### 網站影片（安全母帶：先打格，後發佈）

**政策**（2026-12-21 下午，跟 `tangtang` 網站〈敏感畫面怎樣打格？〉）：網站同 YouTube 都只用預先打格嘅安全母帶；無格母帶只留私人存儲，唔放公開網站／repo；唔用播放器 overlay。原本未打格嘅 `rainy-street-final-1080p.mp4` 同 `rainy-street-final-vertical-1080p.mp4` 已由 worktree 及 git history 清除。

| 出貨檔案 | 來源 | ffmpeg 轉換 |
|---|---|---|
| `assets/video/rainy-street-safe-1080p.mp4` | 完成版原檔 | `scale=1920:1080:flags=lanczos,pixelize=w=24:h=24:enable='between(t,60,79)+between(t,131,141)+between(t,160,212)'` · libx264 CRF26 preset medium · yuv420p high@4.2 · AAC 192k · 30fps · faststart · 83.2 MB |
| `assets/video/rainy-street-safe-vertical-1080p.mp4` | 完成版原檔 2:40–3:55（160–235s）| `crop=1215:2160:(iw-1215)/2:0` → `scale=1080:1920` → `pixelize=w=24:h=24:enable='between(t,0,52)'` · libx264 CRF23 · AAC 160k · 75.000s · 29.4 MB |
| `assets/video/bball-ep01.mp4` … `ep08.mp4` | `../muse_bball/out/Seedance26Flash_clip*.mp4`（見下表）| 先 `scale=854:480` · libx264 CRF24 · AAC 128k · faststart；EP04／06／08 再以 `pixelize=w=20:h=20:enable='between(t,…)'` 烘焙打格（EP04 19.5–24.5、EP06 14.5–30、EP08 14–30）|

街場 8 集逐集來源：
1. `Seedance26Flash_clip1_basketball_30s_720p.mp4`
2. `Seedance26Flash_clip2_injury_30s_720p.mp4`
3. `Seedance26Flash_clip3_ditda_30s_720p.mp4`
4. `Seedance26Flash_clip4_v3_ambiguous_30s_720p.mp4`
5. `Seedance26Flash_clip5_rain_30s_720p.mp4`
6. `Seedance26Flash_clip6_rain_hug_30s_720p.mp4`
7. `Seedance26Flash_clip7_facingcar_30s_720p.mp4`
8. `Seedance26Flash_clip8_flowershop_pov_30s_720p.mp4`

## 網站圖片（完成版 stills，全部直接由原檔抽）

| 出貨檔案 | 原檔時間 | 轉換 |
|---|---:|---|
| `assets/img/hero-rain-900.webp`, `hero-rain-1800.webp` | 0:45 | 900／1800 寬，webp q84 |
| `assets/img/film-poster-960.webp`, `film-poster-1600.webp` | 0:40 | 960×540／1600×900，webp q84 |
| `assets/img/about-umbrella-700.webp` | 0:51 | 中央 4:5 crop（1728×2160 → 700×875）|
| `assets/img/world-memory-800.webp` | 3:37 | 800×450（尾奏街頭）|
| `assets/img/lyric-eyes-600.webp` | 2:37 | 600×338（貼面特寫）|
| `assets/img/short-poster-720.webp` | 新 9:16 片 0:55 | 720×1280 |
| `assets/img/og-club.jpg` | HTML 組版（`.review/og.html`）用 `hero-rain-1800.webp` + site fonts | 1200×630 screenshot → JPEG q88 |

## 街場故事圖片

| 出貨檔案 | 來源 | 轉換 |
|---|---|---|
| `assets/img/bball-court-760.webp` | `../muse_bball/final_30s.mp4` 00:00:29.0 | 760 寬（舊 Muse video 版）|
| `assets/img/bball-ep01.webp` | clip1 @7s | 960×540 webp q82 |
| `assets/img/bball-ep02.webp` | clip2 @21s | 同上 |
| `assets/img/bball-ep03.webp` | clip3 @21s | 同上 |
| `assets/img/bball-ep04.webp` | clip4 v3 @7s | 同上 |
| `assets/img/bball-ep05.webp` | clip5 @14s | 同上 |
| `assets/img/bball-ep06.webp` | clip6 @21s | 同上 |
| `assets/img/bball-ep07.webp` | clip7 facingcar @7s | 同上 |
| `assets/img/bball-ep08.webp` | clip8 v5 @21s | 同上 |
| `assets/img/favicon.svg` | authored for this site | ink rounded square + 糖 + 粉紅／aqua 點 |

## 字體

Self-hosted WOFF2 subset（`assets/fonts/`），licences 在 `assets/fonts/licenses/`：Chiron GoRound TC 900、Noto Sans TC 400／500／700、Barlow Condensed 600／700、Shippori Mincho 700 — 全部 SIL OFL 1.1，經 Google Fonts text-subset 下載（`scripts/build_fonts.py`）。

## 其他來源

| 來源 | 用咗乜 |
|---|---|
| `../muse_bball/SHOTLIST.md` | 《街場故事》8 集、7 句對白、canon 聲線 9.507s／5.683s、Seedance 2.6 Flash 資料 |
| `../yt/tangtang_sync.json`、YouTube Data API fileDetails | 完成版 video ID、時長、解像度、30fps、fileSize、章節（description）|
| 參考：<https://www.skool.com/contentisquin/about> | 會員社群結構（社群 feed／課室／價錢／關於）嘅 craft reference；冇抄 code 或圖 |
| 參考：<https://www.freedidi.com/22567.html> | blog 教學語氣同 HeartMuLa 安裝步驟（用於未發布草稿）|

## 代碼與文案

- HTML／CSS／JS 全部為呢個 project 新寫，冇第三方 runtime 依賴。
- 文案按 production 文件同完成版畫面撰写；FAQ 同通知只講真嘅狀態（教學未上線、付款未接駁）。
- 網站冇 analytics、cookies、外連 script。
- 打格時段（已烘焙入安全母帶）：MV `60–79`、`131–141`、`160–212`；75 秒 vertical `0–52`；街場 EP04／06／08 如上述。`content.json` 嘅 mosaic ranges 只剩紀錄／顯示用途；改 range 要重新 FFmpeg encode 安全母帶。
- 所有 stills 都揀打格範圍以外嘅時間（hero 0:45、poster 0:40、strip 3:37、about 0:51、lyric 2:37、short poster 215s）。
- 2026-12-21 最早版用過 52 鏡初稿的 stills／720p；本次換完成版後已刪走（`hero`、`film-poster`、`about-umbrella`、`world-memory`、`lyric-eyes`、`short-poster` 已全部換新；`world-rain`／`memory-twirl`／`bball-smile`／`og-image` 已刪）。
