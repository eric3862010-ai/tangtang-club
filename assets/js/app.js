/* 糖糖研究所 — Skool-style member app (vanilla JS, hash routes) */
(function () {
  'use strict';

  const TT = window.TT || {};
  const site = TT.site || {};
  const WORKS = TT.works || [];
  const FEED = TT.feed || [];
  const LOG = TT.log || [];
  const FAQ = TT.faq || [];
  const CHAPTERS = (window.TT_CHAPTERS || {})['rainy-street'] || [];

  const view = document.getElementById('view');
  const rail = document.getElementById('rail');
  const tabbar = document.getElementById('tabbar');
  const appbarTitle = document.getElementById('appbar-title');
  const searchForm = document.getElementById('search-form');
  const searchInput = document.getElementById('site-search');
  const modal = document.getElementById('join-modal');
  const toastEl = document.getElementById('toast');

  const state = {
    feedFilter: '全部',
    openComments: new Set(),
    cleanup: null
  };

  /* ── tiny helpers ─────────────────────────────────────────────────── */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = (name, cls) => '<svg class="icon ' + (cls || '') + '" aria-hidden="true"><use href="#i-' + name + '"></use></svg>';
  const pad2 = (n) => String(n).padStart(2, '0');
  const fmtDate = (d) => String(d || '').replace(/-/g, '.');
  const mmss = (sec) => { sec = Math.max(0, Math.round(sec)); return Math.floor(sec / 60) + ':' + pad2(sec % 60); };

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function writeJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }
  function isMember() {
    try { return localStorage.getItem('tt.member') === '1'; } catch (e) { return false; }
  }
  function setMember(v) {
    try { v ? localStorage.setItem('tt.member', '1') : localStorage.removeItem('tt.member'); } catch (e) {}
  }

  let toastTimer = 0;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-on'), 2600);
  }

  function richText(text) {
    return String(text || '').split(/\n{2,}/).map((p) => {
      let s = esc(p);
      s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
      s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
      return '<p>' + s.replace(/\n/g, '<br>') + '</p>';
    }).join('');
  }
  function inline(text) {
    let s = esc(text);
    s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    return s;
  }

  const byId = (id) => WORKS.find((w) => w.id === id);
  const kindChip = (kind) => (kind === 'MV' ? 'pink' : kind === '短劇集' ? 'gold' : 'aqua');

  /* ── routing ──────────────────────────────────────────────────────── */
  function getRoute() {
    let raw = location.hash.replace(/^#\/?/, '');
    const [pathPart, queryPart] = raw.split('?');
    let parts = pathPart.split('/').filter(Boolean);
    try { parts = parts.map(decodeURIComponent); } catch (e) {}
    return { name: parts[0] || 'community', id: parts[1] || null, query: new URLSearchParams(queryPart || '') };
  }

  /* ── rail + tabbar ────────────────────────────────────────────────── */
  function railHTML(route) {
    const active = (n) => (n === route.name || (n === 'works' && route.name === 'work')) ? ' aria-current="page"' : '';
    const mem = isMember();
    const memberBox = mem
      ? '<div class="rail__me rail__me--member"><p class="rail__me-label">MEMBER</p><p class="rail__me-title">你係會員</p><p>已解鎖：全部作品（安全版）。<br>blog 教學就嚟開。</p><button class="rail__linkbtn" type="button" data-action="leave-member">退出示範會員</button></div>'
      : '<div class="rail__me"><p class="rail__me-label">GUEST</p><p class="rail__me-title">你而家係訪客</p><p>睇到作品資料。HK$1／月解鎖全部作品同之後嘅教學。</p><a class="btn btn--pink" href="join.html">加入 HK$1／月</a></div>';
    return (
      '<a class="rail__brand" href="index.html" aria-label="糖糖研究所 — 公開首頁">' +
        '<span class="rail__mark" aria-hidden="true">糖</span>' +
        '<span><span class="rail__brandname">糖糖研究所</span><span class="rail__branden">TONG TONG LAB</span></span>' +
      '</a>' +
      '<p class="rail__sub">會員社群 · HK$1 / 月</p>' +
      '<nav class="rail__nav" aria-label="會員區導覽">' +
        '<a href="#/community"' + active('community') + '>' + ic('home') + '社群</a>' +
        '<a href="#/works"' + active('works') + '>' + ic('film') + '作品</a>' +
        '<a href="#/classroom"' + active('classroom') + '>' + ic('book') + '課室 <small>就嚟開</small></a>' +
        '<a href="#/log"' + active('log') + '>' + ic('clock') + '更新日誌</a>' +
        '<a href="#/about"' + active('about') + '>' + ic('info') + '關於</a>' +
      '</nav>' +
      '<div class="rail__grow"></div>' + memberBox +
      '<a class="rail__back" href="index.html">← 返回公開首頁</a>'
    );
  }

  function tabbarHTML(route) {
    const active = (n) => (n === route.name || (n === 'works' && route.name === 'work')) ? ' aria-current="page"' : '';
    return (
      '<a href="#/community"' + active('community') + '>' + ic('home') + '<span>社群</span></a>' +
      '<a href="#/works"' + active('works') + '>' + ic('film') + '<span>作品</span></a>' +
      '<a href="#/classroom"' + active('classroom') + '>' + ic('book') + '<span>課室</span></a>' +
      '<a href="#/about"' + active('about') + '>' + ic('info') + '<span>關於</span></a>'
    );
  }

  function setDrawer(open) {
    rail.classList.toggle('is-open', open);
    document.body.classList.toggle('drawer-open', open);
    const btn = document.querySelector('[data-drawer-toggle]');
    if (btn) btn.setAttribute('aria-expanded', String(open));
  }

  /* ── community ────────────────────────────────────────────────────── */
  function allFeed() {
    const mine = readJSON('tt.userPosts', []).map((p) => Object.assign({ you: true }, p));
    return [...FEED.filter((p) => p.pinned), ...mine, ...FEED.filter((p) => !p.pinned)];
  }
  function commentsFor(p) {
    const mine = readJSON('tt.userComments', {})[p.id] || [];
    return [...(p.comments || []), ...mine];
  }
  function postHTML(p) {
    const likedMap = readJSON('tt.likes', {});
    const liked = !!likedMap[p.id];
    const comments = commentsFor(p);
    const open = state.openComments.has(p.id);
    const chipCls = { '作品': 'chip--pink', '課室': 'chip--aqua', '公告': 'chip--gold', '糖糖的話': 'chip--outline' }[p.type] || '';
    const avatar = p.you
      ? '<span class="post__avatar post__avatar--you" aria-hidden="true">你</span>'
      : '<img class="post__avatar" src="assets/img/hero-rain-900.webp" alt="" width="38" height="38" loading="lazy">';
    const who = p.you ? '你' : '糖糖 TONG TONG';
    const meta = (p.you ? '你嘅動態' : '創辦人') + ' · <time datetime="' + esc(p.date) + '">' + fmtDate(p.date) + '</time>';
    const cmts = comments.map((c) =>
      '<p class="comment' + (c.who === '你' ? ' comment--you' : '') + '"><b>' + esc(c.who) + '</b><span>' + inline(c.text) + '</span></p>'
    ).join('');
    return (
      '<article class="post' + (p.pinned ? ' post--pinned' : '') + '" id="post-' + esc(p.id) + '">' +
        '<header class="post__head">' + avatar +
          '<div><p class="post__who">' + who + '</p><p class="post__meta">' + meta + '</p></div>' +
          (p.type ? '<span class="chip post__type ' + chipCls + '">' + esc(p.type) + '</span>' : '') +
        '</header>' +
        '<h2 class="post__title">' + inline(p.title) + '</h2>' +
        '<div class="post__text">' + richText(p.text) + '</div>' +
        (p.link ? '<a class="post__link" href="' + p.link + '">' + esc(p.linkLabel || '睇更多') + ' ' + ic('arrow-right') + '</a>' : '') +
        '<footer class="post__foot">' +
          '<button class="post__act' + (liked ? ' is-liked' : '') + '" type="button" data-action="like" data-id="' + esc(p.id) + '" aria-pressed="' + liked + '" aria-label="讚好">' + ic('heart') + '<span>' + ((p.likes || 0) + (liked ? 1 : 0)) + '</span></button>' +
          '<button class="post__act" type="button" data-action="toggle-comments" data-id="' + esc(p.id) + '" aria-expanded="' + open + '">' + ic('comment') + '<span>' + comments.length + '</span><span class="sr-only">留言</span></button>' +
          (p.you ? '' : '<span class="post__act post__act--right">糖糖研究所</span>') +
        '</footer>' +
        '<div class="post__comments"' + (open ? '' : ' hidden') + '>' +
          cmts +
          '<form class="comment-form" data-post="' + esc(p.id) + '">' +
            '<label class="sr-only" for="c-' + esc(p.id) + '">寫個留言</label>' +
            '<input id="c-' + esc(p.id) + '" name="text" type="text" maxlength="500" required placeholder="寫個留言…" autocomplete="off">' +
            '<button class="btn btn--sm btn--ink" type="submit">講兩句</button>' +
          '</form>' +
        '</div>' +
      '</article>'
    );
  }

  function composerHTML() {
    const hint = isMember()
      ? '你嘅會員動態會排最前。示範：只會儲存喺呢部機。'
      : '訪客都可以試出 post。示範：只會儲存喺呢部機。';
    return (
      '<form class="composer" id="composer-form">' +
        '<label class="sr-only" for="composer-text">出一個 post</label>' +
        '<textarea id="composer-text" name="text" rows="2" maxlength="1200" placeholder="想同糖糖講啲咩？"></textarea>' +
        '<div class="composer__foot"><p class="composer__hint">' + hint + '</p>' +
        '<button class="btn btn--sm btn--pink" type="submit">發佈</button></div>' +
      '</form>'
    );
  }

  function communitySideHTML() {
    const links = WORKS.map((w) =>
      '<a class="side-link" href="#/work/' + w.id + '">' +
        '<img src="' + w.poster + '" alt="" loading="lazy">' +
        '<span><b>' + esc(w.title) + '</b><span>' + esc(w.kind) + ' · ' + esc(w.duration) + '</span></span>' +
      '</a>'
    ).join('');
    const mem = isMember();
    return (
      '<aside class="community-side" aria-label="社群資料">' +
        '<section class="side-card">' +
          '<div class="side-card__cover"><img src="assets/img/hero-rain-900.webp" alt="" loading="lazy"></div>' +
          '<h2>糖糖研究所</h2>' +
          '<span class="meta">' + (mem ? 'MEMBER' : 'PRIVATE · HK$1 / MONTH') + '</span>' +
          '<p>' + esc(site.description) + '</p>' +
          (mem ? '' : '<a class="btn btn--pink" href="join.html">加入 HK$1／月 ' + ic('arrow-right') + '</a>') +
        '</section>' +
        '<section class="side-card"><h3>最新作品</h3><div class="side-links">' + links + '</div></section>' +
        '<section class="side-card"><h3>課室 · 就嚟開</h3><p>blog 教學會陸續上線。寫好一篇就放一篇，會員自動解鎖。</p><p><a class="more-link" href="#/classroom">睇課室 ' + ic('arrow-right') + '</a></p></section>' +
      '</aside>'
    );
  }

  function renderCommunity() {
    const filters = ['全部', '作品', '公告', '課室', '糖糖的話', '動態'];
    const all = allFeed();
    const list = state.feedFilter === '全部' ? all : all.filter((p) => p.type === state.feedFilter);
    const tabs = filters.map((f) =>
      '<button class="feed-tab" type="button" data-action="filter" data-filter="' + f + '" aria-pressed="' + (state.feedFilter === f) + '">' + f + '</button>'
    ).join('');
    return (
      '<div class="viewhead"><div><h1>社群</h1><p>糖糖嘅製作動態、作品上新同公告。有新嘢會放喺呢度。</p></div></div>' +
      '<div class="community-grid"><div>' +
        '<div class="feed-tabs" role="group" aria-label="篩選動態">' + tabs + '</div>' +
        composerHTML() +
        '<div class="feed">' + (list.length ? list.map(postHTML).join('') : '<p class="empty">呢個分類暫時未有動態。</p>') + '</div>' +
      '</div>' + communitySideHTML() + '</div>'
    );
  }

  /* ── works index ─────────────────────────────────────────────────── */
  function renderWorks() {
    const hero = WORKS.find((w) => w.featured) || WORKS[0];
    const rest = WORKS.filter((w) => w !== hero);
    const heroHTML = hero ? (
      '<a class="workhero" href="#/work/' + hero.id + '">' +
        '<div class="workhero__poster"><img src="' + hero.poster + '" alt="' + esc(hero.title) + ' 海報" loading="lazy" width="1600" height="900">' +
          '<span class="workhero__play" aria-hidden="true">' + ic('play') + '</span></div>' +
        '<div class="workhero__body">' +
          '<span class="chip chip--' + kindChip(hero.kind) + '">' + esc(hero.kind) + '</span>' +
          '<p class="workhero__jp" lang="ja">' + esc(hero.title) + '</p>' +
          '<h2>' + esc(hero.tagline) + '</h2>' +
          '<p>' + esc(hero.description) + '</p>' +
          '<span class="workhero__meta">' + esc(hero.meta) + '</span>' +
          '<span class="workhero__cta">入去睇 MV ' + ic('arrow-right') + '</span>' +
        '</div>' +
      '</a>'
    ) : '';
    const cards = rest.map((w) =>
      '<a class="workcard' + (w.id === 'rainy-street-vertical' ? ' workcard--vertical' : '') + '" href="#/work/' + w.id + '">' +
        '<div class="workcard__img"><img src="' + w.poster + '" alt="' + esc(w.title) + ' 海報" loading="lazy"></div>' +
        '<div class="workcard__body">' +
          '<span class="chip chip--' + kindChip(w.kind) + '">' + esc(w.kind) + '</span>' +
          '<h2>' + esc(w.title) + '</h2><p>' + esc(w.tagline) + '</p>' +
          '<span class="workcard__meta">' + esc(w.meta) + '</span>' +
        '</div>' +
      '</a>'
    ).join('');
    return (
      '<div class="viewhead"><div><h1>作品</h1><p>糖糖整嘅 MV 同短劇。首發三套，全部有出處、有數字。</p></div></div>' +
      '<div class="rule-note">' + ic('lock') +
        '<p><strong>先打格，後發佈。</strong>所有公開影片都係 FFmpeg 預先烘焙嘅安全母帶；無格母帶只留私人存儲。<strong>會員</strong>解鎖全部作品。<a href="#/about">了解內容尺度 →</a></p>' +
      '</div>' +
      heroHTML +
      '<div class="workgrid">' + cards + '</div>' +
      '<div class="center-line"><a class="btn btn--' + (isMember() ? 'ghost' : 'aqua') + '" href="' + (isMember() ? '#/works' : 'join.html') + '">' + (isMember() ? '你已經係會員' : '加入 HK$1／月 · 解鎖全部作品') + '</a></div>'
    );
  }

  /* ── 鏡頭語言：完成版係一鏡到底，用章節筆記代替 shot list ────────── */
  function takebarHTML() {
    if (!CHAPTERS.length) return '';
    const total = CHAPTERS[CHAPTERS.length - 1].t[1];
    const segs = CHAPTERS.map((c, i) => {
      const w = (((c.t[1] - c.t[0]) / total) * 100).toFixed(2);
      const label = '第 ' + (i + 1) + ' 段 · ' + c.title + ' · ' + mmss(c.t[0]) + ' · ' + c.camera;
      return '<button class="take-seg take-seg--' + (i % 4) + '" type="button" data-chapter="' + c.id + '" data-t="' + c.t[0] + '" style="width:' + w + '%" aria-label="' + esc(label) + '">' +
        '<span class="take-seg__no">' + pad2(i + 1) + '</span><span class="take-seg__name">' + esc(c.title) + '</span></button>';
    }).join('');
    const notes = CHAPTERS.map((c, i) =>
      '<li><button class="takenote" type="button" data-t="' + c.t[0] + '">' +
        '<span class="takenote__time">' + mmss(c.t[0]) + '</span>' +
        '<span class="takenote__text"><b>' + pad2(i + 1) + ' · ' + esc(c.title) + '</b>　' + esc(c.camera) + '</span>' +
      '</button></li>'
    ).join('');
    return (
      '<section class="takebar" aria-label="《雨の街で》完成版：一鏡到底嘅鏡頭語言">' +
        '<div class="takebar__head"><span class="takebar__label">ONE TAKE · 00:26 → 03:59</span><span class="takebar__now" id="take-now" aria-live="off">8 章節 · 一鏡到底</span></div>' +
        '<div class="takebar__strip" id="take-strip">' + segs + '</div>' +
        '<h3 class="takebar__title">鏡頭語言｜8 個章節，一個鏡頭</h3>' +
        '<ol class="takenotes">' + notes + '</ol>' +
      '</section>'
    );
  }

  function versionsHTML(work) {
    if (work.id !== 'rainy-street') return '';
    return (
      '<section class="versions" aria-labelledby="versions-title">' +
        '<h2 id="versions-title">由初稿，到完成版</h2>' +
        '<div class="versions__grid">' +
          '<div class="versions__card"><p class="meta">初稿</p><p>一句歌詞一鏡，52 個鏡頭。</p></div>' +
          '<span class="versions__arrow" aria-hidden="true">→</span>' +
          '<div class="versions__card versions__card--final"><p class="meta">完成版</p><p>由 00:26 起一鏡到底：跟拍、繞到正面、升到頭頂、拉 wide。</p></div>' +
        '</div>' +
        '<p class="versions__line">初稿係必要嘅一步：有咗佢，先知最後要玩嘅係鏡頭語言。</p>' +
      '</section>'
    );
  }

  /* ── work detail ─────────────────────────────────────────────────── */
  function renderWork(route) {
    const work = byId(route.id);
    if (!work) return renderNotFound();
    let ep = null;
    if (work.episodes && work.episodes.length) {
      ep = work.episodes.find((e) => e.id === (route.query.get('ep') || '')) || work.episodes[0];
    }
    const title = work.title;
    const isJp = /[\u3040-\u30ff]/.test(title);
    const vertical = work.id === 'rainy-street-vertical';
    const videoSrc = ep ? ep.video : work.video;
    const poster = ep ? ep.poster : work.poster;
    const ranges = ep ? (ep.mosaic || []) : ((work.mosaic && work.mosaic.ranges) || []);
    const hasMosaic = ranges.length > 0;
    const member = isMember();
    const rangeText = ranges.map((r) => r.start + '–' + r.end + ' 秒（' + r.label + '）').join('、');

    const headMeta = ep ? ('第 ' + ep.num + ' 集 · ' + ep.title) : work.meta;
    let epNow = '';
    if (ep) epNow = '<p class="episode-now"><span class="meta">EP ' + ep.num + ' · ' + (member ? '播放中' : '會員限定') + '</span> ' + esc(ep.logline) + '</p>';

    const playerbar = hasMosaic
      ? '<p class="playernote" id="player-note"><b>安全版 · 已打格。</b> 打格時段：' + esc(rangeText) + '。安全母帶用 FFmpeg 預先烘焙，唔係播放器 overlay。</p>'
      : '<p class="playernote" id="player-note">呢條片冇打格時段。所有影片都只播安全母帶。</p>';

    const playerBlock = member
      ? '<div class="playerbox">' +
          '<div class="player' + (vertical ? ' player--vertical' : '') + '" id="player">' +
            '<video id="work-video" controls playsinline preload="metadata" poster="' + poster + '" src="' + videoSrc + '"></video>' +
          '</div>' +
          '<div class="playerbar">' + playerbar + '</div>' +
        '</div>'
      : '<div class="lockedplayer' + (vertical ? ' lockedplayer--vertical' : '') + '">' +
          '<img src="' + poster + '" alt="" loading="lazy">' +
          '<div class="lockedplayer__inner">' +
            '<p class="lockedplayer__kicker">會員限定 · MEMBERS ONLY</p>' +
            '<h2>呢條片，留俾會員。</h2>' +
            '<p>HK$1／月 解鎖全部作品（安全版）＋ blog 教學（就嚟開）。</p>' +
            '<div class="lockedplayer__actions">' +
              '<a class="btn btn--pink" href="join.html">加入 HK$1／月</a>' +
              '<button class="btn btn--ghost" type="button" data-action="open-join-modal">用示範會員身份解鎖</button>' +
            '</div>' +
          '</div>' +
        '</div>' + playerbar;

    let episodes = '';
    if (work.episodes && work.episodes.length) {
      const prev = work.episodes[work.episodes.findIndex((e) => e.id === ep.id) - 1];
      const next = work.episodes[work.episodes.findIndex((e) => e.id === ep.id) + 1];
      episodes =
        '<section class="episodes" aria-labelledby="episodes-title">' +
          '<div class="episodes__head"><h2 id="episodes-title">第一季 · 8 集</h2><p>每集 30 秒 · 全粵語對白 · 撳封面轉集</p></div>' +
          '<div class="episodes__grid">' + work.episodes.map((e) =>
            '<a class="ep' + (e.id === ep.id ? ' ep--now' : '') + '" href="#/work/streetball?ep=' + e.id + '" aria-current="' + (e.id === ep.id) + '">' +
              '<img src="' + e.poster + '" alt="" loading="lazy">' +
              '<span class="ep__num">EP ' + e.num + '</span><span class="ep__title">' + esc(e.title) + '</span>' +
              (e.id === ep.id ? '<span class="ep__now">' + (member ? '播放中' : '會員限定') + '</span>' : '') +
            '</a>'
          ).join('') + '</div>' +
          '<div class="epnav">' +
            (prev ? '<a class="btn btn--ghost btn--sm" href="#/work/streetball?ep=' + prev.id + '">← EP ' + prev.num + '</a>' : '<span></span>') +
            '<span class="epnav__meta">' + esc(ep.tagline || '') + '</span>' +
            (next ? '<a class="btn btn--ghost btn--sm" href="#/work/streetball?ep=' + next.id + '">EP ' + next.num + ' →</a>' : '<span></span>') +
          '</div>' +
        '</section>';
    }

    const credits = work.credits ? '<p class="workbody__credits">' + esc(work.credits) + '</p>' : '';
    const facts = (work.facts || []).map((f) => '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd></div>').join('');
    const courseTeaser =
      '<a class="teaser-link" href="#/classroom"><span><small>blog 教學 · 就嚟開</small>製作拆解：一鏡到底點做</span>' + ic('arrow-right') + '</a>';

    return (
      '<nav class="backlink"><a href="#/works">' + ic('arrow-left') + ' 全部作品</a></nav>' +
      '<header class="worktitle">' +
        '<div class="worktitle__meta"><span class="chip chip--' + kindChip(work.kind) + '">' + esc(work.kind) + '</span><span class="meta">' + esc(headMeta) + '</span>' +
        (hasMosaic ? '<span class="chip chip--outline">安全版 · 已打格</span>' : '') + (member ? '' : '<span class="chip chip--outline">會員限定</span>') + '</div>' +
        '<h1' + (isJp ? ' lang="ja"' : '') + '>' + esc(title) + '</h1>' +
        '<p class="worktitle__sub">' + esc(work.subtitle) + ' · ' + esc(work.duration) + '</p>' +
        '<p class="worktitle__tagline">' + esc(work.tagline) + '</p>' +
      '</header>' +
      epNow +
      playerBlock +
      (work.id === 'rainy-street' && member ? takebarHTML() : '') +
      versionsHTML(work) +
      episodes +
      '<div class="workbody">' +
        '<div><p class="workbody__desc">' + esc(work.description) + '</p>' + credits + '</div>' +
        '<div><dl class="facts">' + facts + '</dl>' +
          '<div class="workbody__more">' + courseTeaser + '</div>' +
        '</div>' +
      '</div>'
    );
  }

  /* ── classroom / log / about / search ───────────────────────────── */
  function renderClassroom() {
    const c = site.classroomComing || {};
    const items = (c.items || []).map((it, i) =>
      '<li><span class="soon-list__num">' + pad2(i + 1) + '</span>' +
        '<div><h3>' + esc(it.title) + '</h3><p>' + esc(it.note) + '</p></div>' +
        '<span class="chip chip--outline">準備中</span></li>'
    ).join('');
    return (
      '<div class="viewhead"><div><h1>課室</h1><p>blog 教學：由我真係做過嘅嘢開始。首發先放作品，教學會陸續上線。</p></div></div>' +
      '<section class="soon">' +
        '<span class="chip chip--outline">準備中</span>' +
        '<h2>' + esc(c.title || '課室 · 就嚟開') + '</h2>' +
        '<p class="soon__lead">' + esc(c.lead || '') + '</p>' +
        '<ol class="soon-list">' + items + '</ol>' +
        '<p class="soon__foot">' + esc(c.foot || '') + '</p>' +
        '<div class="soon__cta"><a class="btn btn--ink" href="join.html">加入 HK$1／月</a><a class="btn btn--ghost" href="#/works">先睇作品</a></div>' +
      '</section>'
    );
  }

  function renderLog() {
    const items = LOG.map((l) =>
      '<li><time datetime="' + esc(l.date) + '">' + fmtDate(l.date) + '</time>' +
        '<div><span class="chip timeline__kind">' + esc(l.kind) + '</span>' +
        '<h2>' + esc(l.title) + '</h2><p>' + esc(l.text) + '</p>' +
        (l.link ? '<a href="' + l.link + '">' + esc(l.linkLabel || '睇更多') + ' ' + ic('arrow-right') + '</a>' : '') +
        '</div></li>'
    ).join('');
    return (
      '<div class="viewhead"><div><h1>更新日誌</h1><p>最新嘅放最前。每次有新作品、新教學、新動態，都會寫低。</p></div></div>' +
      '<ol class="timeline">' + items + '</ol>'
    );
  }

  function faqHTML() {
    return FAQ.map((f) => '<details><summary>' + esc(f.q) + '</summary><p>' + esc(f.a) + '</p></details>').join('');
  }

  function renderAbout() {
    const mem = isMember();
    const about = (site.about || []).map((p) => '<p>' + esc(p) + '</p>').join('');
    const rules = (site.rules || []).map((r) => '<li>' + esc(r) + '</li>').join('');
    const joinBlock = mem
      ? '<h2>你係會員</h2><p>你已經解鎖全部作品（安全版），同埋之後嘅 blog 教學。多謝你支持糖糖。</p><p><a class="btn btn--ghost btn--sm" href="#/works">去睇作品</a></p>'
      : '<h2>加入糖糖研究所</h2><p>HK$1／月：解鎖全部作品（安全版）、blog 教學（就嚟開）同製作日誌。</p><p><a class="btn btn--pink btn--sm" href="join.html">加入 HK$1／月 ' + ic('arrow-right') + '</a></p>';
    return (
      '<div class="viewhead"><div><h1>關於糖糖研究所</h1><p>糖糖 TONG TONG 嘅創作後台。首發作品，blog 教學陸續上線。</p></div></div>' +
      '<div class="aboutapp">' +
        '<div class="aboutapp__lead">' +
          '<div>' + about + '</div>' +
          '<figure class="aboutapp__photo"><img src="assets/img/about-umbrella-700.webp" alt="糖糖擔住透明傘，企喺雨夜街頭。" loading="lazy"></figure>' +
        '</div>' +
        '<div class="aboutapp__grid">' +
          '<section class="aboutblock aboutblock--aqua"><h2>內容尺度：安全母帶</h2><p>' + esc(site.mosaicNote || '') + '</p><p>目前標記嘅打格時段會喺播放器下面列明。無格母帶唔會上載。</p></section>' +
          '<section class="aboutblock"><h2>會員規則</h2><ul>' + rules + '</ul></section>' +
          '<section class="aboutblock aboutblock--pink">' + joinBlock + '</section>' +
          '<section class="aboutblock"><h2>研究所資料</h2><ul>' +
            '<li>開張：' + fmtDate(site.since || '') + '</li>' +
            '<li>會員月費：HK$1／月</li>' +
            '<li>作品：3 套（《雨の街で》MV、9:16 精華、《街場故事》第一季 8 集）</li>' +
            '<li>課室：就嚟開（blog 教學）</li>' +
            '<li>創辦人：糖糖 TONG TONG</li>' +
            '<li>YouTube：<a href="https://www.youtube.com/@tangtang.tongtong" target="_blank" rel="noopener">@tangtang.tongtong ↗</a></li>' +
            '<li>個人網站：<a href="https://eric3862010-ai.github.io/tangtang/" target="_blank" rel="noopener">糖糖 TONG TONG ↗</a></li>' +
          '</ul></section>' +
        '</div>' +
        '<div class="faq"><h2>常見問題</h2>' + faqHTML() + '</div>' +
      '</div>'
    );
  }

  function renderSearch(route) {
    const q = (route.query.get('q') || '').trim();
    if (!q) return '<div class="viewhead"><div><h1>搵嘢</h1><p>喺上面個搜尋框打啲字。</p></div></div>' + '<p class="empty">試下搵「雨の街で」或者「街場」。</p>';
    const n = q.toLowerCase();
    const hit = (s) => String(s || '').toLowerCase().includes(n);
    const worksHit = WORKS.filter((w) => hit([w.title, w.subtitle, w.tagline, w.description, w.kind].join(' ')));
    const feedHit = FEED.filter((p) => hit([p.title, p.text, p.type].join(' ')));
    let html = '<div class="viewhead"><div><h1>搵「' + esc(q) + '」</h1><p class="searchcount">' + (worksHit.length + feedHit.length) + ' 個結果</p></div></div>';
    if (worksHit.length) {
      html += '<h2 class="searchgroup">作品</h2><div class="resultlist">' + worksHit.map((w) =>
        '<a href="#/work/' + w.id + '"><img src="' + w.poster + '" alt="" loading="lazy"><div><h2>' + esc(w.title) + '</h2><p>' + esc(w.tagline) + ' · ' + esc(w.kind) + '</p></div></a>'
      ).join('') + '</div>';
    }
    if (feedHit.length) {
      html += '<h2 class="searchgroup">社群動態</h2><div class="resultlist">' + feedHit.map((p) =>
        '<a href="#/community"><div><h2>' + esc(p.title) + '</h2><p>' + esc(p.type) + ' · ' + fmtDate(p.date) + '</p></div></a>'
      ).join('') + '</div>';
    }
    if (!worksHit.length && !feedHit.length) html += '<p class="empty">搵唔到。試下搵「雨の街で」、「街場」、「MV」。</p>';
    return html;
  }

  function renderNotFound() {
    return '<div class="viewhead"><div><h1>搵唔到呢頁</h1><p>呢條連結可能已經唔存在。</p></div></div><p><a class="btn btn--pink" href="#/community">返去社群</a></p>';
  }

  /* ── mount + aftercare ───────────────────────────────────────────── */
  function render(opts) {
    opts = opts || {};
    const route = getRoute();
    if (state.cleanup) { try { state.cleanup(); } catch (e) {} state.cleanup = null; }

    let html = '';
    let title = '糖糖研究所';
    let label = '社群';
    let after = null;
    switch (route.name) {
      case 'community': html = renderCommunity(); title = '社群 · 糖糖研究所'; label = '社群'; break;
      case 'works': html = renderWorks(); title = '作品 · 糖糖研究所'; label = '作品'; break;
      case 'work': {
        const w = byId(route.id);
        html = renderWork(route);
        title = (w ? w.title : '作品') + ' · 糖糖研究所';
        label = w ? w.title : '作品';
        after = () => { const w2 = byId(route.id); if (w2) initWorkPlayer(w2, route); };
        break;
      }
      case 'classroom': html = renderClassroom(); title = '課室 · 糖糖研究所'; label = '課室'; break;
      case 'log': html = renderLog(); title = '更新日誌 · 糖糖研究所'; label = '更新日誌'; break;
      case 'about': html = renderAbout(); title = '關於 · 糖糖研究所'; label = '關於'; break;
      case 'search': html = renderSearch(route); title = '搵嘢 · 糖糖研究所'; label = '搵嘢'; break;
      default: html = renderNotFound(); title = '搵唔到 · 糖糖研究所'; label = '搵唔到';
    }

    try { rail.innerHTML = railHTML(route); tabbar.innerHTML = tabbarHTML(route); } catch (e) {}
    view.innerHTML = html;
    appbarTitle.textContent = label;
    document.title = title;
    try { searchInput.value = route.name === 'search' ? (route.query.get('q') || '') : ''; } catch (e) {}

    if (after) after();

    if (!opts.keepScroll) {
      window.scrollTo(0, 0);
      try { view.focus({ preventScroll: true }); } catch (e) {}
    }
    setDrawer(false);
  }

  function initWorkPlayer(work, route) {
    const video = document.getElementById('work-video');
    if (!video) return;

    // One-take chapter notes (member view only — guests have no video element).
    const chapterButtons = Array.from(document.querySelectorAll('.take-seg, .takenote'));
    const takeNow = document.getElementById('take-now');
    if (!chapterButtons.length) return;
    let lastShot = null;

    function updateChapter() {
      if (!CHAPTERS.length) return;
      const t = video.currentTime;
      const idx = CHAPTERS.findIndex((c) => t >= c.t[0] && t < c.t[1]);
      const i = idx < 0 ? 0 : idx;
      const cur = CHAPTERS[i];
      if (cur.id === lastShot) return;
      lastShot = cur.id;
      chapterButtons.forEach((b) => b.classList.toggle('is-current', Number(b.getAttribute('data-t')) === cur.t[0]));
      if (takeNow) takeNow.textContent = '第 ' + (i + 1) + ' / ' + CHAPTERS.length + ' 段 · ' + cur.title + ' · ' + mmss(cur.t[0]);
    }
    chapterButtons.forEach((b) => b.addEventListener('click', () => {
      video.currentTime = parseFloat(b.getAttribute('data-t')) + 0.05;
      updateChapter();
      if (video.paused) { const p = video.play(); if (p && p.catch) p.catch(() => {}); }
    }));
    video.addEventListener('timeupdate', updateChapter);
    video.addEventListener('seeked', updateChapter);
    updateChapter();
  }

  /* ── events ──────────────────────────────────────────────────────── */
  document.addEventListener('click', (e) => {
    const drawerBtn = e.target.closest('[data-drawer-toggle]');
    if (drawerBtn) { setDrawer(!rail.classList.contains('is-open')); return; }
    if (e.target.closest('[data-drawer-scrim]')) { setDrawer(false); return; }
    if (e.target.closest('.rail__nav a')) setDrawer(false);

    const el = e.target.closest('[data-action]');
    if (!el) return;
    const action = el.getAttribute('data-action');
    if (action === 'filter') {
      state.feedFilter = el.getAttribute('data-filter') || '全部';
      render({ keepScroll: true });
    } else if (action === 'like') {
      const id = el.getAttribute('data-id');
      const likes = readJSON('tt.likes', {});
      if (likes[id]) delete likes[id]; else likes[id] = true;
      writeJSON('tt.likes', likes);
      render({ keepScroll: true });
    } else if (action === 'toggle-comments') {
      const id = el.getAttribute('data-id');
      if (state.openComments.has(id)) state.openComments.delete(id); else state.openComments.add(id);
      render({ keepScroll: true });
      if (state.openComments.has(id)) {
        const input = document.getElementById('c-' + CSS.escape(id));
        if (input) input.focus({ preventScroll: true });
      }
    } else if (action === 'open-join-modal') {
      if (modal) modal.showModal();
    } else if (action === 'leave-member') {
      setMember(false);
      toast('已退出示範會員身份。');
      render({ keepScroll: true });
    }
  });

  document.addEventListener('submit', (e) => {
    const form = e.target;
    if (form && form.id === 'composer-form') {
      e.preventDefault();
      const ta = form.querySelector('textarea');
      const text = (ta.value || '').trim();
      if (!text) { toast('寫啲嘢先啦。'); return; }
      const posts = readJSON('tt.userPosts', []);
      const firstLine = text.split('\n')[0].slice(0, 60);
      posts.unshift({
        id: 'you-' + Date.now(), type: '動態', date: new Date().toISOString().slice(0, 10),
        title: firstLine + (text.length > firstLine.length ? '…' : ''), text: text
      });
      writeJSON('tt.userPosts', posts);
      state.feedFilter = '全部';
      toast('發佈咗。呢個係示範 post，只會儲存喺呢部機。');
      render({ keepScroll: true });
      return;
    }
    if (form && form.classList.contains('comment-form')) {
      e.preventDefault();
      const id = form.getAttribute('data-post');
      const input = form.querySelector('input[name=text]');
      const text = (input.value || '').trim();
      if (!text) return;
      const store = readJSON('tt.userComments', {});
      if (!store[id]) store[id] = [];
      store[id].push({ who: '你', text: text });
      writeJSON('tt.userComments', store);
      state.openComments.add(id);
      toast('留言已加入。');
      render({ keepScroll: true });
      const again = document.getElementById('c-' + CSS.escape(id));
      if (again) again.focus({ preventScroll: true });
    }
  });

  if (searchForm) {
    searchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = (searchInput.value || '').trim();
      if (!q) { searchInput.focus(); return; }
      location.hash = '#/search?q=' + encodeURIComponent(q);
    });
  }

  if (modal) {
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.close(); });
    modal.querySelectorAll('[data-dialog-close]').forEach((b) => b.addEventListener('click', () => modal.close()));
    const demoBtn = document.getElementById('modal-demo-join');
    if (demoBtn) demoBtn.addEventListener('click', () => {
      setMember(true);
      modal.close();
      toast('已解鎖示範會員身份：全部作品（安全版）。');
      render({ keepScroll: true });
    });
  }

  window.addEventListener('hashchange', () => render());
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') setDrawer(false); });

  if (!location.hash) {
    try { history.replaceState(null, '', '#/community'); } catch (e) { location.hash = '#/community'; }
  }
  render();
})();
