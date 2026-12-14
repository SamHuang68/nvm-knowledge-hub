/* 閱讀深度基準：捲動深度、H2 章節可見與實際閱讀時間，同來源批次送到 /api/reading-events。
 * 不寫 cookie、localStorage、sessionStorage；瀏覽識別碼只存在本頁記憶體。
 * Do Not Track 或 Global Privacy Control 開啟時完全不追蹤。欄位與查詢見 docs/reading-depth-tracking.md。 */
(function () {
  'use strict';
  if (window.__NVM_READING_DEPTH) return;
  window.__NVM_READING_DEPTH = true;
  const nav = window.navigator || {};
  if (nav.doNotTrack === '1' || window.doNotTrack === '1' || nav.globalPrivacyControl === true) return;
  const script = document.currentScript;
  if (!script || !script.src || !/^https?:$/.test(location.protocol)) return;
  // GitHub Pages 是純靜態鏡像，沒有 Pages Function 可接收。
  if (/\.github\.io$/i.test(location.hostname)) return;

  const siteRoot = new URL('.', script.src);
  const endpoint = new URL('api/reading-events', siteRoot).href;
  // 與 data/public-routes.json 及 functions/api/reading-events.js 同步（tests/reading-depth.test.mjs 核對）。
  const ROUTES = ['/', '/404.html', '/ai-nvm-opportunities.html', '/automotive-nvm.html', '/briefing/',
    '/iot-mcu-envm.html', '/memory-evidence.html', '/memory-physics.html', '/nvm-technology-atlas-zh.html',
    '/nvm-technology-atlas.html', '/oip-secure-storage.html', '/secure-storage.html', '/security-assurance.html',
    '/specialty-nvm.html', '/sram-repair.html', '/technology-comparison.html', '/tools/whitepaper-studio/', '/whitepaper/'];
  const THRESHOLDS = [25, 50, 75, 100];
  const IDLE_MS = 30000;
  const FLUSH_MS = 10000;
  const HEARTBEAT_MS = 30000;
  const MAX_BATCH = 50;
  const SECTION_ID = /^[\p{L}\p{N}_:.-]{1,96}$/u;

  // 依站根取相對路徑；/x、/x.html、/dir、/dir/、/dir/index.html 收斂成 public-routes 的正式形式。
  function canonical(file) {
    if (file === 'index.html') return '/';
    if (file.endsWith('/index.html')) return '/' + file.slice(0, -'index.html'.length);
    return '/' + file;
  }
  function pagePath() {
    let pathname = location.pathname;
    try { pathname = decodeURIComponent(pathname); } catch {}
    let rootPath = siteRoot.pathname;
    try { rootPath = decodeURIComponent(rootPath); } catch {}
    let rel = pathname.startsWith(rootPath) ? pathname.slice(rootPath.length) : pathname.replace(/^\/+/, '');
    const candidates = rel === '' || rel.endsWith('/') ? [rel + 'index.html']
      : /\.[a-z0-9]+$/i.test(rel) ? [rel] : [rel + '.html', rel + '/index.html'];
    for (const file of candidates) {
      const route = canonical(file);
      if (ROUTES.includes(route)) return route;
    }
    // 平台以 404.html 回應任何不存在的網址；只認 noindex 的錯誤頁，避免把未知頁面誤記成 404。
    if (document.querySelector('meta[name="robots"][content*="noindex"]') && !document.querySelector('link[rel="canonical"]')) return '/404.html';
    return null;
  }
  const path = pagePath();
  if (!path) return;

  function language() {
    const html = document.documentElement;
    if (html.dataset.language === 'zh' || html.dataset.language === 'en') return html.dataset.language;
    return /^zh/i.test(html.lang || '') ? 'zh' : 'en';
  }
  function randomId() {
    if (window.crypto && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
    const bytes = new Uint8Array(16);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(bytes);
    else for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
    return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
  }
  const pageview = randomId();
  const queue = [];
  function enqueue(event) {
    queue.push(Object.assign({ name: event.name, path, lang: language() }, event));
  }

  // 傳送：sendBeacon（text/plain，無預檢），失敗再用 keepalive fetch；送不出就丟棄，不重試、不落地保存。
  function send(events) {
    const body = JSON.stringify({ pageview, events });
    try {
      if (nav.sendBeacon && nav.sendBeacon(endpoint, new Blob([body], { type: 'text/plain' }))) return;
    } catch {}
    try {
      fetch(endpoint, { method: 'POST', body, keepalive: true, credentials: 'same-origin',
        headers: { 'Content-Type': 'text/plain' } }).catch(() => {});
    } catch {}
  }

  // ---- 實際閱讀時間 ----
  let activeMs = 0;
  let sentMs = 0;
  let seq = 0;
  let visible = document.visibilityState === 'visible';
  let lastTick = performance.now();
  let lastActivity = lastTick;
  // 只累計可見且未閒置的時間；閒置超過 30 秒時只算到最後活動 + 30 秒。
  function accumulate(now) {
    if (visible) {
      const end = Math.min(now, lastActivity + IDLE_MS);
      if (end > lastTick) activeMs += end - lastTick;
    }
    lastTick = now;
  }
  function activity() {
    const now = performance.now();
    accumulate(now);
    lastActivity = now;
  }
  function snapshotReadingTime() {
    accumulate(performance.now());
    const total = Math.floor(activeMs);
    if (total <= sentMs) return;
    sentMs = total;
    seq += 1;
    enqueue({ name: 'reading_time', activeMs: total, seq });
  }
  function flush(final) {
    if (final) snapshotReadingTime();
    while (queue.length) send(queue.splice(0, MAX_BATCH));
  }
  setInterval(() => {
    accumulate(performance.now());
    if (activeMs - sentMs >= HEARTBEAT_MS) snapshotReadingTime();
    if (queue.length) flush(false);
  }, FLUSH_MS);
  for (const type of ['pointerdown', 'pointermove', 'keydown', 'touchstart', 'wheel']) {
    window.addEventListener(type, activity, { passive: true, capture: true });
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      visible = true;
      lastTick = performance.now();
      lastActivity = lastTick;
    } else {
      accumulate(performance.now());
      visible = false;
      flush(true);
    }
  });
  window.addEventListener('pagehide', () => {
    accumulate(performance.now());
    flush(true);
  });
  // 從往返快取恢復時延續同一次瀏覽，計時從恢復時刻重新起算。
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    visible = document.visibilityState === 'visible';
    lastTick = performance.now();
    lastActivity = lastTick;
  });

  // ---- 捲動深度 ----
  const reached = new Set();
  function measureDepth() {
    const doc = document.documentElement;
    const height = Math.max(doc.scrollHeight, document.body ? document.body.scrollHeight : 0);
    const viewport = window.innerHeight || doc.clientHeight;
    const scrolled = window.scrollY || doc.scrollTop || 0;
    // 2px 容差吸收小數像素；頁面比視窗短時直接視為 100%。
    const depth = height <= viewport ? 1 : Math.min(1, (scrolled + viewport + 2) / height);
    for (const threshold of THRESHOLDS) {
      if (reached.has(threshold) || depth * 100 < threshold) continue;
      reached.add(threshold);
      enqueue({ name: 'scroll_depth', depth: threshold });
    }
  }
  let depthFrame = 0;
  function scheduleDepth() {
    if (depthFrame) return;
    depthFrame = requestAnimationFrame(() => {
      depthFrame = 0;
      measureDepth();
    });
  }
  window.addEventListener('scroll', () => {
    activity();
    scheduleDepth();
  }, { passive: true });
  window.addEventListener('resize', scheduleDepth, { passive: true });

  // ---- H2 章節可見 ----
  const seenSections = new Set();
  const observed = new WeakSet();
  function sectionKey(heading) {
    if (heading.id && SECTION_ID.test(heading.id)) return heading.id;
    const index = Array.prototype.indexOf.call(document.getElementsByTagName('h2'), heading);
    return 'h2-' + (index + 1);
  }
  const sectionObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      sectionObserver.unobserve(entry.target);
      const key = sectionKey(entry.target);
      if (seenSections.has(key)) continue;
      seenSections.add(key);
      enqueue({ name: 'section_visible', section: key });
    }
  }) : null;
  function observeHeadings() {
    if (!sectionObserver) return;
    for (const heading of document.getElementsByTagName('h2')) {
      if (observed.has(heading)) continue;
      observed.add(heading);
      sectionObserver.observe(heading);
    }
  }
  // 腳本後補的 H2 與 hub-pick 展開的內容：DOM 變動後合併成一次重新掃描與深度量測。
  let rescanTimer = 0;
  function scheduleRescan() {
    if (rescanTimer) return;
    rescanTimer = setTimeout(() => {
      rescanTimer = 0;
      observeHeadings();
      scheduleDepth();
    }, 250);
  }

  function start() {
    observeHeadings();
    measureDepth();
    if ('MutationObserver' in window && document.body) {
      new MutationObserver(scheduleRescan).observe(document.body, { childList: true, subtree: true });
    }
    if ('ResizeObserver' in window && document.body) new ResizeObserver(scheduleDepth).observe(document.body);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
