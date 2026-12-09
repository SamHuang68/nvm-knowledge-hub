(function () {
  'use strict';
  var PAPER = '#f8fafc';
  var CARD = '#fcfcfd';
  var INK = '#0f172a';
  var MUTED = '#475569';
  var SKIP_BTN = 'a.primary, button.primary, .button.primary, .knowledge-primary, .filter-btn.active, [aria-pressed="true"], .view-tab[aria-selected="true"], .ladder button.active, .role-tabs button.active, .skip-link, .lens-vertical-rail';
  var SKIP_STRICT = '.skip-link, .lens-vertical-rail, .site-header, footer, .hub-footer, .f2-hero, .f2-stat-strip, .stat-bridge';
  // 原生工程圖的材料、載子與訊號顏色由圖稿定義，不能套用文章底色轉換。
  function hasEngineeringPalette(el) {
    var svg = el.closest?.('svg');
    return Boolean(svg && (svg.matches('.bc-illustration, [data-topic], [data-engineering-palette]') || svg.closest('.nvm-op-drawing, .nvm-ip-structure-drawing')));
  }
  function parseRgba(str) {
    var m = String(str || '').match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
    if (!m) return null;
    return { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : parseFloat(m[4]) };
  }
  function blend(fg, bg) {
    var a = fg.a + bg.a * (1 - fg.a);
    if (a === 0) return { r: 248, g: 250, b: 252, a: 1 };
    return {
      r: (fg.r * fg.a + bg.r * bg.a * (1 - fg.a)) / a,
      g: (fg.g * fg.a + bg.g * bg.a * (1 - fg.a)) / a,
      b: (fg.b * fg.a + bg.b * bg.a * (1 - fg.a)) / a,
      a: a
    };
  }
  function effBg(el) {
    var chain = [];
    var cur = el;
    while (cur && cur.nodeType === 1) {
      var c = parseRgba(getComputedStyle(cur).backgroundColor);
      if (c && c.a > 0) chain.push(c);
      cur = cur.parentElement;
    }
    var acc = { r: 248, g: 250, b: 252, a: 1 };
    for (var i = chain.length - 1; i >= 0; i--) {
      acc = blend(chain[i], acc);
    }
    return acc;
  }
  function relLum(c) {
    function ch(v) {
      var s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    }
    return 0.2126 * ch(c.r) + 0.7152 * ch(c.g) + 0.0722 * ch(c.b);
  }
  function wcagRatio(c1, c2) {
    var l1 = relLum(c1), l2 = relLum(c2);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }
  function lum(rgb) {
    var m = String(rgb || '').match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
    if (!m) return 255;
    if (m[4] !== undefined && parseFloat(m[4]) < 0.08) return 255;
    return 0.2126 * +m[1] + 0.7152 * +m[2] + 0.0722 * +m[3];
  }
  function hexLum(v) {
    if (!v || v === 'none' || v === 'transparent' || v === 'currentColor') return 255;
    var n = String(v).trim();
    if (n.charAt(0) !== '#') return 255;
    n = n.slice(1);
    if (n.length === 3) n = n.charAt(0)+n.charAt(0)+n.charAt(1)+n.charAt(1)+n.charAt(2)+n.charAt(2);
    if (n.length < 6) return 255;
    var r = parseInt(n.slice(0,2), 16), g = parseInt(n.slice(2,4), 16), b = parseInt(n.slice(4,6), 16);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  function each(scope, selector, fn) {
    if (scope !== document.body && scope.matches(selector)) fn(scope);
    scope.querySelectorAll(selector).forEach(fn);
  }
  // scope 省略時巡檢整頁；點擊後只巡檢實際變動的子樹（見檔尾 MutationObserver）。
  function lift(scope) {
    var root = document.body;
    if (!root || !root.classList.contains('hub-literature-paper')) return;
    scope = scope || root;
    if (scope === root) {
      document.documentElement.style.setProperty('background-color', PAPER, 'important');
      root.style.setProperty('background-color', PAPER, 'important');
      root.style.setProperty('color', INK, 'important');
    }
    each(scope, '*', function (el) {
      if (el.matches && (el.matches(SKIP_STRICT) || el.closest(SKIP_STRICT))) return;
      if (hasEngineeringPalette(el)) return;
      // Hamburger bars are foreground marks, not dark content panels to recolor.
      if (el.matches?.('.menu-button i')) return;
      if (el.matches && (el.matches(SKIP_BTN) || el.closest(SKIP_BTN))) {
        var btnStyle = getComputedStyle(el);
        var bgC = effBg(el);
        var fgRaw = parseRgba(btnStyle.color);
        if (fgRaw) {
          var fgC = blend(fgRaw, bgC);
          if (wcagRatio(fgC, bgC) < 4.5) {
            var bgL = 0.2126 * bgC.r + 0.7152 * bgC.g + 0.0722 * bgC.b;
            el.style.setProperty('color', bgL < 125 ? '#ffffff' : INK, 'important');
          }
        }
        return;
      }
      var tag = el.tagName;
      if (tag === 'IMG' || tag === 'VIDEO' || tag === 'CANVAS' || tag === 'SOURCE') return;
      if (tag === 'SVG' || tag === 'G' || tag === 'PATH' || tag === 'CIRCLE' || tag === 'POLYGON' || tag === 'LINE' || tag === 'POLYLINE' || tag === 'ELLIPSE') return;
      var s = getComputedStyle(el);
      if (tag === 'RECT') {
        if (lum(s.fill) < 120 || hexLum(el.getAttribute('fill')) < 120) {
          el.style.setProperty('fill', '#f1f5f9', 'important');
        }
        return;
      }
      if (tag === 'TEXT' || tag === 'TSPAN') {
        var fillAttr = el.getAttribute('fill') || '';
        var isParticleIon = el.classList.contains('bc-ion') || (el.textContent && /^[+−\-\+]$/.test(el.textContent.trim()) && el.previousElementSibling && el.previousElementSibling.tagName?.toLowerCase() === 'circle');
        if (isParticleIon) {
          el.setAttribute('fill', '#ffffff');
          el.style.setProperty('fill', '#ffffff', 'important');
        } else {
          if (lum(s.fill) > 150 || hexLum(fillAttr) > 150 || fillAttr === '#e2e8f0' || fillAttr === '#ffffff' || fillAttr === '#fff') {
            el.style.setProperty('fill', INK, 'important');
            el.setAttribute('fill', INK);
          } else {
            el.style.setProperty('fill', fillAttr || INK, 'important');
          }
        }
        return;
      }
      // 沒有文字的細長元素（資料長條、進度條、分隔線）是圖形標記，不是內容底；
      // 轉成紙色會和軌道同色而看不見，保留原色。
      if (!el.textContent.trim() && el.getBoundingClientRect().height <= 24) return;
      if (lum(s.backgroundColor) < 140) {
        var useCard = /header|topbar|card|panel|note|toolbar|search|input|button|tab|dock|grid|article|modal/i.test((el.className || '') + ' ' + tag);
        el.style.setProperty('background-color', useCard ? CARD : PAPER, 'important');
        el.style.setProperty('background-image', 'none', 'important');
      } else if (s.backgroundImage && s.backgroundImage !== 'none' && /#(0[0-9a-f]{5}|1[0-6][0-9a-f]{4})|rgb\(\s*(?:[0-9]|1[0-9]|2[0-5])\s*,/i.test(s.backgroundImage)) {
        el.style.setProperty('background-image', 'none', 'important');
      }
      var rawFg = parseRgba(s.color);
      if (rawFg) {
        var curBg = effBg(el);
        var effFg = blend(rawFg, curBg);
        if (wcagRatio(effFg, curBg) < 4.55) {
          var cLum = lum(s.color);
          if (cLum > 165) {
            el.style.setProperty('color', INK, 'important');
          } else if (effFg.r > effFg.g * 1.45 && effFg.r > effFg.b * 1.45) {
            el.style.setProperty('color', '#b91c1c', 'important');
          } else if (effFg.r > effFg.g && effFg.g > effFg.b && (effFg.r - effFg.b) > 32) {
            el.style.setProperty('color', '#6e491d', 'important');
          } else if (effFg.b > effFg.r * 1.25 && effFg.g > effFg.r * 1.25) {
            el.style.setProperty('color', '#006366', 'important');
          } else {
            el.style.setProperty('color', MUTED, 'important');
          }
        }
      }
    });
    each(scope, 'svg [fill], svg [stroke], svg stop[stop-color]', function (el) {
      if (hasEngineeringPalette(el)) return;
      var isText = el.tagName === 'text' || el.tagName === 'TEXT' || el.tagName === 'tspan' || el.tagName === 'TSPAN';
      if (isText) {
        var curFill = el.getAttribute('fill') || '';
        var isParticle = el.classList.contains('bc-ion') || (el.textContent && /^[+−\-\+]$/.test(el.textContent.trim()) && el.previousElementSibling && el.previousElementSibling.tagName?.toLowerCase() === 'circle');
        if (isParticle) {
          el.setAttribute('fill', '#ffffff');
          el.style.setProperty('fill', '#ffffff', 'important');
        } else if (hexLum(curFill) > 150 || curFill === '#e2e8f0') {
          el.setAttribute('fill', INK);
          el.style.setProperty('fill', INK, 'important');
        } else {
          el.style.setProperty('fill', curFill || INK, 'important');
        }
        return;
      }
      ['fill', 'stroke', 'stop-color'].forEach(function (attr) {
        var v = el.getAttribute(attr);
        if (hexLum(v) < 120) {
          el.setAttribute(attr, attr === 'stroke' ? INK : '#e2e8f0');
        }
      });
    });
  }
  // 舊版每次點擊後重巡整頁（大頁一次 70–80 ms，4 倍降速 200–650 ms）。
  // 改為記錄 DOM 實際變動的元素，30 ms 後只巡檢這些子樹；<html>／<body> 屬性真的改變（例如切換語言）仍巡檢整頁。
  // 回呼的第二個參數是 observer 本身，不能直接把 queue 當回呼，否則 quiet 永遠為真而不排程巡檢。
  var observer = typeof MutationObserver === 'function' ? new MutationObserver(function (records) { queue(records, false); }) : null;
  var pending = [];
  var timer = 0;
  var stats = {full: 0, scoped: 0};
  function watch() {
    if (!observer || !document.body) return;
    observer.observe(document.documentElement, {attributes: true, attributeOldValue: true});
    observer.observe(document.body, {subtree: true, childList: true, characterData: true, characterDataOldValue: true, attributes: true, attributeOldValue: true});
  }
  // 巡檢本身會改 style／fill，暫停觀察以免自我觸發；暫停前先收下尚未處理的變動。
  function guarded(scope) {
    if (observer) {
      queue(observer.takeRecords(), true);
      observer.disconnect();
    }
    lift(scope);
    stats[scope ? 'scoped' : 'full']++;
    if (!scope) pending = [];
    watch();
    if (pending.length && !timer) timer = setTimeout(flush, 30);
  }
  function queue(records, quiet) {
    records.forEach(function (r) {
      // 同語言重新同步會把 lang／data-language 寫回相同值；值沒變就不必重巡。
      if (r.type === 'attributes' && r.oldValue === r.target.getAttribute(r.attributeName)) return;
      if (r.type === 'characterData' && r.oldValue === r.target.data) return;
      // 日／夜切換只改視窗覆蓋層（::after），不改任何元素的計算色彩，不必重巡整頁。
      if (r.type === 'attributes' && r.target === document.documentElement && r.attributeName === 'data-theme') return;
      // 直接掛在 <body> 下的新節點（提示、浮層）只巡檢新節點本身，不因此重巡整頁。
      if (r.type === 'childList' && (r.target === document.body || r.target === document.documentElement)) {
        r.addedNodes.forEach(function (node) { if (node.nodeType === 1) pending.push(node); });
        return;
      }
      var el = r.target.nodeType === 1 ? r.target : r.target.parentElement;
      if (el) pending.push(el);
    });
    if (!quiet && pending.length && !timer) timer = setTimeout(flush, 30);
  }
  function flush() {
    timer = 0;
    var targets = pending.filter(function (el) { return el.isConnected; });
    pending = [];
    // 只留最上層的變動元素：祖先也在名單內的子孫會在祖先的巡檢中處理。
    var set = new Set(targets);
    var roots = [];
    set.forEach(function (el) {
      for (var up = el.parentElement; up; up = up.parentElement) if (set.has(up)) return;
      roots.push(el);
    });
    if (set.has(document.documentElement) || set.has(document.body) || roots.length > 400) {
      guarded();
      return;
    }
    roots.forEach(function (el) { guarded(el); });
  }
  // 切換按鈕的底色有過場動畫，變動後 30 ms 讀到的是過場中的顏色；過場結束後再巡檢一次該子樹。
  document.addEventListener('transitionend', function (e) {
    if (e.target.nodeType !== 1 || !/color|background|fill/.test(e.propertyName)) return;
    pending.push(e.target);
    if (!timer) timer = setTimeout(flush, 30);
  }, true);
  // 載入期間只做兩次整頁巡檢：DOMContentLoaded（首屏）與 load（晚到的樣式表不產生 DOM 變動，要在全部載完後再巡一次）。
  // 其他腳本之後插入的內容由 MutationObserver 處理，不再各補一次 150 ms 後的整頁重巡。
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { guarded(); });
  else guarded();
  if (document.readyState === 'complete') guarded();
  else window.addEventListener('load', function () { guarded(); });
  // stats 供驗收腳本確認點擊後沒有退回整頁巡檢（scripts/verify-literature-paper-scope.mjs）。
  window.HubLiteraturePaper = {lift: guarded, stats: stats};
})();
