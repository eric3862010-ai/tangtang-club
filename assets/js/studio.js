/* 糖糖研究所 — local content studio. Nothing is uploaded; you download the JSON. */
(function () {
  'use strict';
  const statusEl = document.getElementById('studio-status');
  const draftCount = document.getElementById('draft-count');
  const draftList = document.getElementById('draft-list');
  const raw = document.getElementById('raw-json');
  let content = null;
  let dirty = 0;

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const today = () => new Date().toISOString().slice(0, 10);

  function setStatus(msg, isError) {
    statusEl.textContent = msg;
    statusEl.classList.toggle('is-error', !!isError);
  }

  function syncDrafts() {
    draftCount.textContent = dirty ? ('已加入 ' + dirty + ' 項改動（仲未下載）。') : '未加入任何改動。';
    draftList.innerHTML = (window.__studioDrafts || []).map((d) => '<li><b>' + esc(d.label) + '</b></li>').join('');
    raw.value = JSON.stringify(content, null, 2);
  }

  async function boot() {
    try {
      const res = await fetch('content/content.json', { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      content = await res.json();
      window.__studioDrafts = [];
      dirty = 0;
      setStatus('已載入 content.json。改動只會留喺呢個 tab；記得下載。');
      document.querySelectorAll('input[type=date]').forEach((i) => { if (!i.value) i.value = today(); });
      syncDrafts();
    } catch (e) {
      setStatus('載入唔到 content/content.json：' + e.message + '。請用 `python3 -m http.server` 開呢頁（file:// 會 fetch 失敗）。', true);
    }
  }

  document.getElementById('post-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!content) return;
    const f = new FormData(e.target);
    const post = {
      id: 'post-' + Date.now().toString(36),
      type: f.get('type') || '動態',
      date: f.get('date') || today(),
      title: (f.get('title') || '').trim(),
      text: (f.get('text') || '').trim(),
      link: (f.get('link') || '').trim(),
      linkLabel: (f.get('linkLabel') || '').trim()
    };
    if (!post.title) return;
    content.feed.unshift(post);
    window.__studioDrafts.push({ label: post.title });
    dirty++;
    e.target.reset();
    e.target.querySelector('input[type=date]').value = today();
    syncDrafts();
    setStatus('已加入社群動態。記住下載 content.json。');
  });

  document.getElementById('log-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!content) return;
    const f = new FormData(e.target);
    const item = {
      date: f.get('date') || today(), kind: (f.get('kind') || '').trim(),
      title: (f.get('title') || '').trim(), text: (f.get('text') || '').trim(),
      link: (f.get('link') || '').trim(), linkLabel: (f.get('linkLabel') || '').trim()
    };
    if (!item.title) return;
    content.log.unshift(item);
    window.__studioDrafts.push({ label: '日誌：' + item.title });
    dirty++;
    e.target.reset();
    e.target.querySelector('input[type=date]').value = today();
    syncDrafts();
    setStatus('已加入更新日誌。記住下載 content.json。');
  });

  document.getElementById('download-btn').addEventListener('click', () => {
    if (!content) return;
    const blob = new Blob([JSON.stringify(content, null, 2) + '\n'], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'content.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus('已下載 content.json。下一步：放返 content/content.json → python3 scripts/build_content.py → push。');
  });

  document.getElementById('copy-btn').addEventListener('click', async () => {
    if (!content) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(content, null, 2) + '\n');
      setStatus('已複製 JSON 到剪貼簿。');
    } catch (e) { setStatus('複製失敗：' + e.message, true); }
  });

  document.getElementById('reset-btn').addEventListener('click', () => {
    if (confirm('由伺服器重新載入 content.json，未下載嘅改動會冇咗。繼續？')) boot();
  });

  document.getElementById('apply-raw').addEventListener('click', () => {
    try {
      const next = JSON.parse(raw.value);
      if (!next.site || !Array.isArray(next.works)) throw new Error('唔似係有效嘅 content.json');
      content = next;
      setStatus('已套用你編輯嘅 JSON（未下載）。');
      syncDrafts();
    } catch (e) {
      setStatus('JSON 有錯：' + e.message, true);
    }
  });

  boot();
})();
