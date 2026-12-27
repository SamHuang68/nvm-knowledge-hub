(function () {
  'use strict';
  const rootURL = new URL('.', document.currentScript.src);
  const STORAGE_KEY = 'nvm-hub-language';
  // GitHub Pages 保留 .html；Cloudflare Pages 會 308 到無副檔名。判斷頁面時補回 .html，目錄路徑（/briefing/、/whitepaper/）維持原樣。
  function hubPagePath(pathname) {
    let path = pathname || '/';
    try { path = decodeURIComponent(path); } catch {}
    if (path.endsWith('/')) return path;
    if (/\.[a-z0-9]+$/i.test(path)) return path;
    return path + '.html';
  }
  const html = document.documentElement;
  // 頁面已在 HTML 寫好共用樣式表（scripts/hub-shared-styles.mjs）時，不再插入或搬移，第一次繪製即是最終版面；舊頁面仍由這裡插入。
  const staticStyles = html.hasAttribute('data-hub-static-styles');
  function appendSheet(href) {
    if (staticStyles) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = new URL(href, rootURL).href;
    document.head.append(link);
  }
  function savedLanguage() {
    try { return localStorage.getItem(STORAGE_KEY) || localStorage.getItem('nvm-language') || localStorage.getItem('hub-lang');
    } catch { return null; }
  }
  function locationLanguage() {
    const requested = new URL(location.href).searchParams.get('lang');
    if (requested === 'zh' || requested === 'en') return requested;
    // 中文網址沒有指定語言時就用中文，不因預設英文或舊的語言紀錄被轉走。
    return html.dataset.contentLanguage === 'zh' || savedLanguage() === 'zh' ? 'zh' : 'en';
  }
  const initial = locationLanguage();
  try { localStorage.setItem(STORAGE_KEY, initial); } catch {}
  // 日／夜（護眼）模式：夜間仍是淡色系（規則 0003），由 global-reading-system.css 以暖色相乘覆蓋層降低亮度與藍光。
  // 在 <head> 同步設定 html[data-theme]，第一次繪製即是正確模式；未手動選擇時跟隨系統深淺色偏好。
  (function setupTheme() {
    const THEME_KEY = 'nvm-hub-theme';
    const media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    const saved = () => { try { const value = localStorage.getItem(THEME_KEY); return value === 'night' || value === 'day' ? value : null; } catch { return null; } };
    const preferred = () => saved() || (media && media.matches ? 'night' : 'day');
    const labels = {en: 'Night reading mode', zh: '夜間護眼模式'};
    function syncButtons() {
      const night = html.dataset.theme === 'night';
      const language = html.dataset.language === 'zh' ? 'zh' : 'en';
      document.querySelectorAll('#themeToggle').forEach(button => {
        button.setAttribute('aria-pressed', String(night));
        button.setAttribute('aria-label', labels[language]);
        button.title = labels[language];
      });
    }
    function apply(theme) {
      html.dataset.theme = theme;
      syncButtons();
    }
    apply(preferred());
    media?.addEventListener?.('change', () => { if (!saved()) apply(preferred()); });
    window.addEventListener('hub:language-change', syncButtons);
    const bind = () => {
      syncButtons();
      document.querySelectorAll('#themeToggle').forEach(button => button.addEventListener('click', () => {
        const next = html.dataset.theme === 'night' ? 'day' : 'night';
        try { localStorage.setItem(THEME_KEY, next); } catch {}
        apply(next);
      }));
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind, {once: true}); else bind();
  })();
  function routeToLanguage(language) {
    const file = html.dataset[language === 'zh' ? 'languageZh' : 'languageEn'];
    if (!html.dataset.contentLanguage || !file || html.dataset.contentLanguage === language) return false;
    const destination = new URL(file, location.href);
    destination.search = location.search;
    destination.searchParams.set('lang', language);
    destination.hash = location.hash;
    location.replace(destination.href);
    return true;
  }
  // 專利地圖原本是技術全景的一章（v2.16.0 起為獨立頁）；舊網址的錨點與篩選條件原樣帶到新頁。
  const PATENT_ANCHOR = /^(?:patent-maps$|vendor-|family-|discovery-|nvm-map-|nvm-discovery-|nvm-priority-timeline|nvm-entity-nav$|nvm-candidate-|nvm-company-disclosures$)/;
  function routeToPatentMaps(language) {
    if (html.dataset.languageEn !== 'nvm-technology-atlas.html') return false;
    let anchor;
    try { anchor = decodeURIComponent(location.hash.slice(1)); } catch { return false; }
    if (!PATENT_ANCHOR.test(anchor)) return false;
    const destination = new URL(language === 'zh' ? 'nvm-patent-maps-zh.html' : 'nvm-patent-maps.html', location.href);
    destination.search = location.search;
    destination.hash = location.hash;
    location.replace(destination.href);
    return true;
  }
  const ATLAS_FILE = /nvm-(technology-atlas|patent-maps)(?:-zh)?\.html/i;
  function localizeAtlasHref(rawHref, language) {
    if (!rawHref || rawHref.startsWith('#')) return rawHref;
    let target;
    try { target = new URL(rawHref, location.href); } catch { return rawHref; }
    if (target.origin !== location.origin || !/\/nvm-(?:technology-atlas|patent-maps)(?:-zh)?\.html$/i.test(hubPagePath(target.pathname))) return rawHref;
    const file = `nvm-${hubPagePath(target.pathname).match(ATLAS_FILE)[1].toLowerCase()}${language === 'zh' ? '-zh' : ''}.html`;
    if (ATLAS_FILE.test(rawHref)) return rawHref.replace(ATLAS_FILE, file);
    target.pathname = target.pathname.replace(/[^/]+$/, encodeURIComponent(file));
    return target.href;
  }
  function syncAtlasLinks(language) {
    document.querySelectorAll('a[href]').forEach(link => {
      if (link.hasAttribute('data-lang')) return;
      const rawHref = link.getAttribute('href');
      const nextHref = localizeAtlasHref(rawHref, language);
      if (nextHref && nextHref !== rawHref) link.setAttribute('href', nextHref);
    });
  }
  function syncInterface(language, announce) {
    const title = html.dataset[language === 'zh' ? 'titleZh' : 'titleEn'];
    const description = html.dataset[language === 'zh' ? 'descriptionZh' : 'descriptionEn'];
    if (title) {
      document.title = title;
      document.querySelector('meta[property="og:title"]')?.setAttribute('content', title);
      document.querySelector('meta[name="twitter:title"]')?.setAttribute('content', title);
    }
    if (description) {
      document.querySelector('meta[name="description"]')?.setAttribute('content', description);
      document.querySelector('meta[property="og:description"]')?.setAttribute('content', description);
      document.querySelector('meta[name="twitter:description"]')?.setAttribute('content', description);
    }
    document.querySelectorAll('[data-aria-en], [data-aria-zh]').forEach(element => {
      const label = element.dataset[language === 'zh' ? 'ariaZh' : 'ariaEn'];
      if (label) element.setAttribute('aria-label', label);
    });
    document.querySelectorAll('[data-alt-en], [data-alt-zh]').forEach(element => {
      const alt = element.dataset[language === 'zh' ? 'altZh' : 'altEn'];
      if (alt) element.setAttribute('alt', alt);
    });
    document.querySelectorAll('[data-placeholder-en], [data-placeholder-zh]').forEach(element => {
      const value = element.dataset[language === 'zh' ? 'placeholderZh' : 'placeholderEn'];
      if (value) element.setAttribute('placeholder', value);
    });
    document.querySelectorAll('[data-title-en], [data-title-zh]').forEach(element => {
      const title = element.dataset[language === 'zh' ? 'titleZh' : 'titleEn'];
      if (title) element.setAttribute('title', title);
    });
    // 選項的英文就是 HTML 原文，中文寫在 data-zh；只換文字，選項的值不變。
    document.querySelectorAll('option[data-zh]').forEach(option => {
      option.dataset.optionEn ??= option.textContent.trim();
      const label = language === 'zh' ? option.dataset.zh : option.dataset.optionEn;
      if (option.textContent !== label) option.textContent = label;
    });
    document.querySelectorAll('.language-toggle, #languageToggle').forEach(button => {
      button.setAttribute('aria-label', language === 'en' ? 'Switch to Traditional Chinese' : '切換為英文');
      button.setAttribute('title', language === 'en' ? 'Switch to Traditional Chinese' : '切換為英文');
      button.querySelectorAll('[data-lang-option]').forEach(option => {
        const active = option.dataset.langOption === language;
        option.classList.toggle('is-active', active);
        if (active) option.setAttribute('aria-current', 'true');
        else option.removeAttribute('aria-current');
      });
    });
    syncAtlasLinks(language);
    let announcer = document.getElementById('hubLanguageAnnouncer');
    if (!announcer && document.body) {
      announcer = document.createElement('div');
      announcer.id = 'hubLanguageAnnouncer';
      announcer.className = 'sr-only';
      announcer.setAttribute('aria-live', 'polite');
      announcer.setAttribute('aria-atomic', 'true');
      announcer.style.cssText = 'position:absolute;left:-9999px;top:auto;width:1px;height:1px;overflow:hidden;';
      document.body.appendChild(announcer);
    }
    // 只在語言真的改變時播報；同語言的介面重新同步（例如步驟按鈕點擊後）不播報。
    if (announcer && announce) announcer.textContent = language === 'zh' ? '已切換為繁體中文' : 'Language switched to English';
  }
  window.HubLanguage = {
    STORAGE_KEY,
    localizeAtlasHref,
    get() { return html.dataset.language || 'en'; },
    set(language, persist = true) {
      const target = language === 'zh' ? 'zh' : 'en';
      if (persist) { try { localStorage.setItem(STORAGE_KEY, target); } catch {} }
      if (routeToLanguage(target)) return;
      if (persist && new URL(location.href).searchParams.has('lang')) {
        const address = new URL(location.href); address.searchParams.set('lang', target);
        history.replaceState(history.state, '', address.href);
      }
      const changed = html.dataset.language !== target;
      html.lang = target === 'zh' ? 'zh-Hant' : 'en'; html.dataset.language = target;
      if (document.body) document.body.dataset.language = target;
      syncInterface(target, changed);
      window.dispatchEvent(new CustomEvent('hub:language-change', {detail:{language:target}}));
    },
    toggle() { const next = this.get() === 'en' ? 'zh' : 'en'; this.set(next); return next; }
  };
  window.addEventListener('popstate', () => {
    const language = locationLanguage();
    // 歷史網址是本次導覽的語言來源；同步偏好但不覆寫歷史項目。
    try { localStorage.setItem(STORAGE_KEY, language); } catch {}
    window.HubLanguage.set(language, false);
  });
  if (routeToPatentMaps(initial) || routeToLanguage(initial)) return;
  window.addEventListener('hashchange', () => routeToPatentMaps(window.HubLanguage.get()));
  html.lang = initial === 'zh' ? 'zh-Hant' : 'en'; html.dataset.language = initial;
  // WebKit 重新整理時，先還原捲動位置，頁面腳本才在上方補進圖解，內容因此往下移；載入完成且讀者還沒操作時，放回離開前的座標。
  // 技術全景與專利地圖（data-content-language）另有自己的閱讀位置紀錄，不在這裡處理。
  if (!html.dataset.contentLanguage) {
    const SCROLL_KEY = 'nvm-hub-reload-scroll', route = () => location.pathname + location.hash;
    let left = null, touched = false;
    try { left = JSON.parse(sessionStorage.getItem(SCROLL_KEY)); } catch {}
    const save = () => { try { sessionStorage.setItem(SCROLL_KEY, JSON.stringify({ route: route(), y: Math.round(scrollY) })); } catch {} };
    window.addEventListener('pagehide', save);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') save(); });
    for (const type of ['pointerdown', 'keydown', 'wheel', 'touchstart']) window.addEventListener(type, () => { touched = true; }, { capture: true, passive: true, once: true });
    window.addEventListener('load', () => requestAnimationFrame(() => {
      if (touched || left?.route !== route() || performance.getEntriesByType('navigation')[0]?.type !== 'reload') return;
      if (Math.abs(scrollY - left.y) > 2) window.scrollTo({ top: left.y, behavior: 'instant' });
    }), { once: true });
  }
  // 按「上一頁」或重新開啟分頁時，瀏覽器會放回讀者先前的輸入，但不發出事件；Chromium 還晚於各頁腳本，計算結果因此停在預設值。
  // 載入完成後，替不是預設值的欄位補發 input／change，各頁便像讀者剛輸入一樣重算。跳轉選單會換位置，不處理。
  window.addEventListener('pageshow', () => {
    // 全新開啟時沒有放回的輸入；分享連結帶入的條件與讀者搶先的操作，各頁已自行處理。
    if (performance.getEntriesByType('navigation')[0]?.type === 'navigate') return;
    const key = field => (field.type === 'checkbox' || field.type === 'radio' ? 'checked' : 'value');
    // 用同一段 HTML 造一個全新欄位，讀出瀏覽器認定的預設值（滑桿會把預設值對齊刻度，不能直接比屬性）。
    const original = field => { const copy = document.createElement('template'); copy.innerHTML = field.outerHTML; return copy.content.firstChild[key(field)]; };
    const inputs = [...document.querySelectorAll('input:not([type="file"], [readonly]), select, textarea')]
      .filter(field => !field.closest('nav, .reading-controls')).map(field => [field, key(field), field[key(field)]]);
    const restored = inputs.filter(([field, , value]) => value !== original(field) && !(field.type === 'radio' && !value));
    if (!restored.length) return;
    for (const [field] of restored) {
      for (const type of ['input', 'change']) field.dispatchEvent(new Event(type, { bubbles: true }));
      // 有些選單會帶入整組預設值，每次都放回讀者的輸入。
      for (const [other, name, value] of inputs) if (other[name] !== value) other[name] = value;
    }
    // 最後依放回後的輸入重算一次。
    window.dispatchEvent(new CustomEvent('hub:language-change', { detail: { language: html.dataset.language } }));
  }, { once: true });
  const appsPages = /secure-storage\.html|security-assurance\.html|ai-nvm-opportunities\.html|iot-mcu-envm\.html|automotive-nvm\.html|specialty-nvm\.html|oip-secure-storage\.html|sram-repair\.html/i.test(hubPagePath(location.pathname));
  const sheets = [
    ['surface-radius.css?v=20260929-v5', true],
    ['chapter-lens.css?v=20260929-v5', true],
    ['memory-physics-contrast.css?v=20260929-v5', /memory-physics\.html/i.test(hubPagePath(location.pathname))],
    ['ai-nvm-node.css?v=20260929-v5', /ai-nvm-opportunities\.html/i.test(hubPagePath(location.pathname))],
    ['ai-nvm-tune.css?v=20260929-v5', /ai-nvm-opportunities\.html/i.test(hubPagePath(location.pathname))],
    ['global-reading-system.css?v=20261209-theme', true],
    ['hub-apps-chrome.css?v=20260929-v5', appsPages]
  ];
  for (const [href, enabled] of sheets) {
    if (!enabled || staticStyles) continue;
    const link = document.createElement('link'); link.rel = 'stylesheet';
    link.href = new URL(href, rootURL).href; link.dataset.hubSharedStyle = href.split('?')[0]; document.head.append(link);
  }
  if (/memory-physics\.html/i.test(hubPagePath(location.pathname))) {
    const script = document.createElement('script'); script.src = new URL('f1-card-align.js?v=20260929-v5', rootURL).href;
    script.async = false; document.head.append(script);
  }
  // 滑桿的報讀文字原本寫死在 HTML；旁邊看得到的數值（X-slider 對應 X-val）一變，就同步過去。
  // 已經自行更新報讀文字的模擬器，偵測到後就不再介入。
  function syncSliderText() {
    document.querySelectorAll('input[type="range"][id$="-slider"][aria-valuetext]').forEach(slider => {
      const output = document.getElementById(slider.id.replace(/-slider$/, '-val'));
      if (!output) return;
      let last = slider.getAttribute('aria-valuetext');
      const observer = new MutationObserver(() => {
        if (slider.getAttribute('aria-valuetext') !== last) { observer.disconnect(); return; }
        last = output.innerText.trim() || last;
        slider.setAttribute('aria-valuetext', last);
      });
      observer.observe(output, { childList: true, characterData: true, subtree: true });
    });
  }
  function ready() {
    // A head redirect can stop parsing before body exists (notably in WebKit).
    // The destination document initializes its own controls and announcements.
    if (!document.body) return;
    if (appsPages && document.body) document.body.classList.add('hub-apps-page');
    document.querySelectorAll('.language-toggle, #languageToggle').forEach(button => {
      if (button._hubLangBound) return;
      button._hubLangBound = true;
      button.addEventListener('click', event => { event.preventDefault(); window.HubLanguage.toggle(); });
    });
    window.HubLanguage.set(initial, false);
    syncSliderText();
    const menuBtn = document.querySelector('#menuToggle');
    const nav = document.querySelector('#primaryNav, #globalNav, .primary-nav');
    if (menuBtn && nav && !menuBtn._hubNavBound) {
      menuBtn._hubNavBound = true;
      const closeNav = (restoreFocus = false) => {
        nav.classList.remove('open');
        menuBtn.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
        const isChinese = window.HubLanguage?.get() === 'zh';
        menuBtn.setAttribute('aria-label', isChinese ? '開啟選單' : 'Open menu');
        if (restoreFocus) menuBtn.focus();
      };
      menuBtn.addEventListener('click', e => {
        e.preventDefault();
        const isOpen = nav.classList.toggle('open');
        menuBtn.classList.toggle('open', isOpen);
        menuBtn.setAttribute('aria-expanded', String(isOpen));
        const isChinese = window.HubLanguage?.get() === 'zh';
        menuBtn.setAttribute('aria-label', isChinese ? (isOpen ? '關閉選單' : '開啟選單') : (isOpen ? 'Close menu' : 'Open menu'));
        if (isOpen) {
          const firstLink = nav.querySelector('a');
          if (firstLink) firstLink.focus();
        }
      });
      nav.addEventListener('click', e => { if (e.target.closest('a')) closeNav(); });
      document.addEventListener('keydown', e => {
        if (!nav.classList.contains('open')) return;
        if (e.key === 'Escape') { e.preventDefault(); closeNav(true); return; }
        if (e.key === 'Tab') {
          const focusable = [menuBtn, ...nav.querySelectorAll('a[href], button:not([disabled]), [tabindex="0"]')].filter(Boolean);
          if (!focusable.length) return;
          const index = focusable.indexOf(document.activeElement);
          if (e.shiftKey) {
            if (index <= 0) { e.preventDefault(); focusable[focusable.length - 1].focus(); }
          } else {
            if (index === focusable.length - 1 || index === -1) { e.preventDefault(); focusable[0].focus(); }
          }
        }
      });
      window.addEventListener('resize', () => { if (getComputedStyle(menuBtn).display === 'none' || window.innerWidth > 1320) closeNav(); }, { passive: true });
      window.addEventListener('hub:language-change', () => {
        const isOpen = nav.classList.contains('open');
        const isChinese = window.HubLanguage?.get() === 'zh';
        menuBtn.setAttribute('aria-label', isChinese ? (isOpen ? '關閉選單' : '開啟選單') : (isOpen ? 'Close menu' : 'Open menu'));
      });
    }
    syncAtlasLinks(window.HubLanguage.get());
    function syncExternalLinks(lang) {
      const isZh = (lang || window.HubLanguage?.get()) === 'zh';
      let notice = document.getElementById('hubExternalLinkNotice');
      if (!notice) {
        notice = document.createElement('span');
        notice.id = 'hubExternalLinkNotice';
        notice.hidden = true;
        document.body.appendChild(notice);
      }
      notice.textContent = isZh ? '另開新分頁' : 'opens in a new tab';
      document.querySelectorAll('a[target="_blank"]').forEach(link => {
        // 保留原生可及性名稱及既有說明，避免讀取 CSS 隱藏的另一語言。
        const descriptions = new Set((link.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean));
        descriptions.add(notice.id);
        link.setAttribute('aria-describedby', [...descriptions].join(' '));
      });
    }
    syncExternalLinks(window.HubLanguage?.get());
    window.addEventListener('hub:language-change', (e) => { syncExternalLinks(e.detail?.language); });
    (function bootHubSearch() {
      if (window.__NVM_SEARCH_BOOTSTRAP) return;
      window.__NVM_SEARCH_BOOTSTRAP = true;
      appendSheet('global-search.css?v=20260929-v5');
      const startController = () => {
        if (window.__NVM_SEARCH_ENHANCED) return;
        const ctrl = document.createElement('script');
        ctrl.src = new URL('search-controller.js?v=20260929-v5', rootURL).href;
        document.head.append(ctrl);
      };
      if (window.NVMTopicIndex) { startController(); return; }
      const index = document.createElement('script');
      index.src = new URL('data/nvm-search-index.js?v=20260929-v5', rootURL).href;
      index.onload = startController;
      index.onerror = startController;
      document.head.append(index);
    })();
    const storyPages = /technology-comparison\.html|secure-storage\.html|memory-physics\.html|automotive-nvm\.html|iot-mcu-envm\.html|security-assurance\.html|specialty-nvm\.html|ai-nvm-opportunities\.html/i.test(hubPagePath(location.pathname));
    // 以下腳本由這裡插入，defer 對插入的 <script> 無效；改用 async = false 依插入順序執行。
    // 例如 hub-auto-tune.js 要改寫 hub-story-maps.js 建立的區塊，先後顛倒時車用頁會隨機呈現兩種版面。
    if (storyPages) {
      appendSheet('hub-story-maps.css?v=20260929-v5');
      const js = document.createElement('script');
      js.src = new URL('hub-story-maps.js?v=20261104-s2', rootURL).href;
      js.async = false;
      document.head.append(js);
      if (/specialty-nvm\.html|ai-nvm-opportunities\.html/i.test(hubPagePath(location.pathname))) {
        const apps = document.createElement('script');
        apps.src = new URL('hub-story-apps.js?v=20261104-s2', rootURL).href;
        apps.async = false;
        document.head.append(apps);
      }
    }
    // 以正規化後的最後檔名分類；根目錄與副目錄首頁皆視為 index.html。
    const pageFile = hubPagePath(location.pathname).split('/').pop() || 'index.html';
    const literaturePages = !/^(?:index\.html|nvm-(?:technology-atlas|patent-maps)(?:-zh)?\.html|sram-repair\.html)$/i.test(pageFile);
    if (literaturePages) {
      document.body.classList.add('hub-literature-paper');
      appendSheet('literature-editorial.css?v=20261102-p2');
      const lift = document.createElement('script');
      lift.src = new URL('literature-paper.js?v=20261209-p2', rootURL).href;
      lift.async = false;
      document.head.append(lift);
    }
    if (/automotive-nvm\.html|iot-mcu-envm\.html|specialty-nvm\.html/i.test(hubPagePath(location.pathname))) {
      const demote = document.createElement('script');
      demote.src = new URL('claim-scope.js?v=20260929-v5', rootURL).href;
      demote.async = false;
      document.head.append(demote);
    }
    if (/automotive-nvm\.html/i.test(hubPagePath(location.pathname))) {
      appendSheet('hub-auto-tune.css?v=20260929-v5');
      const tune = document.createElement('script');
      tune.src = new URL('hub-auto-tune.js?v=20261104-s2', rootURL).href;
      tune.async = false;
      document.head.append(tune);
    }
    if (!staticStyles) {
      const readingStyle = document.querySelector('link[data-hub-shared-style="global-reading-system.css"]');
      const appsChrome = document.querySelector('link[data-hub-shared-style="hub-apps-chrome.css"]');
      const chapterLens = document.querySelector('link[data-hub-shared-style="chapter-lens.css"]');
      if (readingStyle) document.head.append(readingStyle);
      if (appsChrome) document.head.append(appsChrome);
      if (chapterLens) document.head.append(chapterLens);
    }
    document.querySelectorAll('aside.lens-vertical-rail').forEach(rail => {
      if (rail._hubLensBound) return;
      rail._hubLensBound = true;
      rail.classList.remove('is-open');
      const links = Array.from(rail.querySelectorAll('a.lens-node-item[href^="#"], a.nav-pill[href^="#"]'));
      if (!links.length) return;
      const tagEl = rail.querySelector('.rail-tag');
      const resolveTargets = () => links.map(link => {
        const id = (link.getAttribute('href') || '').slice(1);
        return id ? document.getElementById(id) : null;
      });
      const syncProgress = () => {
        const targets = resolveTargets();
        const vh = window.innerHeight || document.documentElement.clientHeight || 800;
        const triggerY = vh * 0.34;
        let activeIdx = 0;
        targets.forEach((sec, idx) => {
          if (!sec) return;
          const rect = sec.getBoundingClientRect();
          if (rect.top <= triggerY) activeIdx = idx;
        });
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
        const scrollTop = Math.max(0, window.scrollY || document.documentElement.scrollTop || 0);
        if (scrollTop >= maxScroll - 8) activeIdx = links.length - 1;
        let intraRatio = 0;
        const activeSec = targets[activeIdx];
        const nextSec = targets[activeIdx + 1];
        if (activeSec) {
          const startTop = activeSec.getBoundingClientRect().top;
          const endTop = nextSec
            ? nextSec.getBoundingClientRect().top
            : activeSec.getBoundingClientRect().bottom;
          const span = Math.max(1, endTop - startTop);
          intraRatio = Math.max(0, Math.min(1, (triggerY - startTop) / span));
        }
        const stepPct = ((activeIdx + intraRatio) / Math.max(1, links.length)) * 100;
        const docPct = (scrollTop / maxScroll) * 100;
        const progressPct = scrollTop <= 4 ? 0 : (scrollTop >= maxScroll - 4 ? 100 : Math.max(stepPct, docPct * 0.25));
        rail.style.setProperty('--lens-progress', `${Math.min(100, Math.max(0, progressPct)).toFixed(1)}%`);
        links.forEach((link, idx) => {
          const isActive = idx === activeIdx;
          const isPassed = idx < activeIdx;
          link.classList.toggle('active', isActive);
          link.classList.toggle('is-passed', isPassed);
          if (isActive) {
            link.setAttribute('aria-current', 'location');
          } else {
            link.removeAttribute('aria-current');
          }
        });
        if (tagEl) {
          tagEl.textContent = `${String(activeIdx + 1).padStart(2, '0')} / ${String(links.length).padStart(2, '0')}`;
        }
      };
      let ticking = false;
      const onScrollOrResize = () => {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(() => {
          ticking = false;
          syncProgress();
        });
      };
      window.addEventListener('scroll', onScrollOrResize, { passive: true });
      window.addEventListener('resize', onScrollOrResize, { passive: true });
      links.forEach(link => {
        link.addEventListener('click', () => {
          window.setTimeout(syncProgress, 60);
          window.setTimeout(syncProgress, 320);
        });
      });
      syncProgress();
    });
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      const swPath = hubPagePath(location.pathname).includes('/tools/whitepaper-studio/')
        ? '../../sw.js'
        : (hubPagePath(location.pathname).includes('/briefing/') || hubPagePath(location.pathname).includes('/whitepaper/'))
          ? '../sw.js'
          : './sw.js';
      // 版本寫在 sw.js 匯入的 data/offline-manifest.js。預設的 updateViaCache 會讓匯入檔走 HTTP 快取，
      // 主機若讓它快取數小時，瀏覽器在這段時間內查不到新版；改成每次檢查都向主機確認。
      navigator.serviceWorker.register(swPath, { updateViaCache: 'none' }).catch(() => {});
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();
