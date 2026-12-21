/* 糖糖研究所 — public site behaviours (vanilla, no dependencies) */
(function () {
  'use strict';

  // Mobile menu
  const toggle = document.querySelector('[data-menu-toggle]');
  const nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      const open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
      const label = toggle.querySelector('[data-menu-label]');
      if (label) label.textContent = open ? '收埋' : '選單';
    });
    nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      const label = toggle.querySelector('[data-menu-label]');
      if (label) label.textContent = '選單';
    }));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) toggle.click();
    });
  }

  // Scroll reveal (content is visible without JS thanks to .no-js)
  const els = Array.from(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && els.length) {
    document.documentElement.classList.add('js');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    els.forEach((el) => io.observe(el));
    // safety net: never leave content hidden if the observer misses a pass
    window.setTimeout(() => els.forEach((el) => el.classList.add('is-in')), 4000);
  } else {
    els.forEach((el) => el.classList.add('is-in'));
  }

  // Header gets a little lift once you leave the top
  const header = document.querySelector('[data-header]');
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // Close any open <details> when another opens — a tidy FAQ
  const details = Array.from(document.querySelectorAll('.faq details'));
  details.forEach((d) => d.addEventListener('toggle', () => {
    if (d.open) details.forEach((other) => { if (other !== d) other.open = false; });
  }));
})();
