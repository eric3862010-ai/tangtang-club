/* Join page: payment state + demo member switch. */
(function () {
  'use strict';
  const cfg = window.TT_CONFIG || {};
  const MEMBER_KEY = 'tt.member';
  const payLink = document.getElementById('join-pay-link');
  const note = document.getElementById('join-note');
  const stateText = document.getElementById('join-state');
  const demoBtn = document.getElementById('join-demo-btn');
  const demoBox = document.getElementById('join-demo');
  const codeForm = document.getElementById('join-code-form');
  const codeMsg = document.getElementById('join-code-msg');

  const isMember = () => { try { return localStorage.getItem(MEMBER_KEY) === '1'; } catch (e) { return false; } };

  function refresh() {
    if (isMember()) {
      stateText.textContent = '你已經係會員。會員身份儲存喺呢部機嘅瀏覽器入面。';
      demoBox.hidden = true;
      payLink.textContent = '入會員區 →';
      payLink.href = 'app.html#/works';
      payLink.classList.remove('btn--pink'); payLink.classList.add('btn--aqua');
      note.textContent = '已解鎖示範會員身份。';
      return false;
    }
    if (cfg.paymentUrl) {
      payLink.textContent = (cfg.paymentLabel || '前往付款頁') + ' →';
      payLink.href = cfg.paymentUrl;
      note.textContent = '付款後會收到邀請碼；撳右邊「已經付款？」輸入就解鎖。';
      stateText.textContent = '付款連結已經接好。';
      return true;
    }
    payLink.href = '#join-demo';
    note.textContent = '示範站：付款連結未接駁。你可以先用下面嘅示範會員身份預覽。';
    return true;
  }

  function setMember() {
    try { localStorage.setItem(MEMBER_KEY, '1'); } catch (e) {}
    location.href = 'app.html#/works';
  }

  payLink.addEventListener('click', function (e) {
    if (!cfg.paymentUrl && !isMember()) {
      e.preventDefault();
      const target = document.getElementById('join-demo');
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });
  demoBtn.addEventListener('click', setMember);

  codeForm.addEventListener('submit', function (e) {
    e.preventDefault();
    const input = document.getElementById('join-code');
    const val = (input.value || '').trim().toUpperCase();
    if (!val) { codeMsg.textContent = '請輸入邀請碼。'; return; }
    if (cfg.demoCode && val === String(cfg.demoCode).toUpperCase()) {
      setMember();
    } else {
      codeMsg.textContent = '邀請碼唔啱，請再試一次。';
    }
  });

  refresh();
})();
