/* Vanilla JS: consent (Google Consent Mode v2 + GTM after opt-in), video facade, tea calculator. */
(function () {
  'use strict';

  const GTM_ID = 'GTM-5RMJX8LR';
  const STORAGE_KEY = 'hrb-consent-v1';
  const GOOGLE_COOKIE = /^(_ga|_gid|_gat|_gcl|_dc_gtm)/;

  /* ---------- Consent Mode v2 ---------- */
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  // Default state, set before anything from Google is loaded.
  gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied'
  });

  function readChoice() {
    try { return window.localStorage.getItem(STORAGE_KEY); } catch { return null; }
  }
  function saveChoice(value) {
    try { window.localStorage.setItem(STORAGE_KEY, value); } catch { /* storage unavailable */ }
  }

  let gtmLoaded = false;
  function loadGtm() {
    if (gtmLoaded) { return; }
    gtmLoaded = true;
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=' + GTM_ID;
    document.head.appendChild(s);
  }

  function clearGoogleCookies() {
    document.cookie.split(';').forEach(function (c) {
      const name = c.split('=')[0].trim();
      if (!GOOGLE_COOKIE.test(name)) { return; }
      const host = location.hostname.split('.');
      for (let i = 0; i < host.length - 1; i++) {
        document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=.' + host.slice(i).join('.');
      }
      document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
    });
  }

  function grant() {
    gtag('consent', 'update', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    window.dataLayer.push({ event: 'consent_granted' });
    loadGtm();
  }

  function track(name, params) {
    if (readChoice() !== 'granted') { return; }
    window.dataLayer.push(Object.assign({ event: name }, params || {}));
  }

  const banner = document.getElementById('consent');

  let lastTrigger = null;

  function showBanner(moveFocus) {
    if (!banner) { return; }
    banner.hidden = false;
    if (moveFocus) {
      const first = banner.querySelector('button');
      if (first) { first.focus(); }
    }
  }
  function hideBanner() {
    if (banner) { banner.hidden = true; }
    if (lastTrigger && document.contains(lastTrigger)) { lastTrigger.focus(); }
    lastTrigger = null;
  }

  function decide(value) {
    const previous = readChoice();
    saveChoice(value);
    hideBanner();
    if (value === 'granted') {
      grant();
      return;
    }
    gtag('consent', 'update', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    if (previous === 'granted' || gtmLoaded) {
      // GTM cannot be unloaded: drop Google cookies and reload without it.
      clearGoogleCookies();
      window.location.reload();
    }
  }

  const stored = readChoice();
  if (stored === 'granted') {
    grant();
  } else if (stored !== 'denied') {
    showBanner(false);
  }

  document.addEventListener('click', function (e) {
    const t = e.target.closest ? e.target.closest('[data-consent],[data-consent-open],a[data-cta]') : null;
    if (!t) { return; }
    if (t.hasAttribute('data-consent')) {
      decide(t.getAttribute('data-consent') === 'accept' ? 'granted' : 'denied');
    } else if (t.hasAttribute('data-consent-open')) {
      lastTrigger = t;
      showBanner(true);
    } else if (t.hasAttribute('data-cta')) {
      track('cta_click', { cta_location: t.getAttribute('data-cta') });
    }
  });

  /* ---------- YouTube facade: no request to YouTube until the user clicks ---------- */
  const facade = document.querySelector('[data-video-id]');
  if (facade) {
    facade.addEventListener('click', function () {
      const id = facade.getAttribute('data-video-id');
      if (!/^[A-Za-z0-9_-]{11}$/.test(id)) { return; }
      const iframe = document.createElement('iframe');
      iframe.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0&playsinline=1';
      iframe.title = 'YouTube Shorts: першоджерело мему про книгу';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      facade.replaceWith(iframe);
      iframe.tabIndex = -1;
      iframe.focus();
      track('video_play', { video_id: id });
    });
  }

  /* ---------- Tea temperature calculator ---------- */
  const form = document.getElementById('tea-form');
  const out = document.getElementById('tea-result');
  if (form && out) {
    const randomTemp = function (min, max) { return (min + Math.random() * (max - min)).toFixed(1).replace('.', ','); };
    const results = [
      function () { return 'Помилка 418: Якщо ти питаєш у сайту, ти вже програв. Правильна температура — та, про яку треба було здогадатися 5 хвилин тому.'; },
      function () { return randomTemp(70, 78) + ' °C — але поки ти тиснув кнопку, правильна відповідь змінилася на «Я взагалі каву хотіла».'; },
      function () { return '«Нормальна». Це не температура, це діагноз. Рекомендація: мовчки поставити чайник удруге.'; },
      function () { return 'Рівно ' + randomTemp(62, 68) + ' °C. Але це було вчора. Сьогодні в неї «настрій не про чай».'; },
      function () { return 'Температура не підлягає розрахунку. Принеси чай і не питай. Хоча ні, не приноси: вона вже передумала.'; }
    ];
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      let score = 0;
      form.querySelectorAll('select').forEach(function (s) { score += Number(s.value); });
      // 0 → 0, 1–2 → 1, 3 → 2, 4–5 → 3, 6 → 4
      const idx = score === 0 ? 0 : score <= 2 ? 1 : score === 3 ? 2 : score <= 5 ? 3 : 4;
      out.textContent = results[idx]();
      track('calculator_used', { score: score });
    });
  }
})();
