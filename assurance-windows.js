/* 根金鑰時窗圖（security-assurance.html #windows）
   文字全部取自 assurance.js 的 phases，這裡只負責排版；由 renderPhase() 呼叫 drawAttackWindows(id)。
   桌機畫成五階段泳道 SVG，窄版改為依序相連的階段卡，詳情接在目前階段之後。 */
(() => {
  const C = { ink:'#18394f', copper:'#a77742', copperFill:'#f8f0e6', danger:'#b91c1c', line:'#cfdee3', zone:'#f1f6f7', persist:'#e3ebf0', white:'#ffffff' };
  const FS = 13.5, LH = 18, LABEL = 132;
  const $ = selector => document.querySelector(selector);
  const chart = $('#attackChart'), lanesBox = $('#attackLanes'), detail = $('#attackDetail');
  const buttons = [...document.querySelectorAll('.phase-tabs button')];
  const narrow = matchMedia('(max-width:960px)');
  const family = getComputedStyle(chart).fontFamily;
  const ctx = document.createElement('canvas').getContext('2d');
  const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
  const parts = value => t(value).split(' · ').map(s => s[0].toUpperCase() + s.slice(1));
  let current = 'off', drawnKey = '', tappedTop = null;

  // 泳道歸屬：每格只引用同一階段的 asset、method、key。
  const lanes = () => [
    { id:'persistent', name:L('持久項目', 'Persistent items') },
    { id:'puf', name:L('PUF 回應與\n重建中間值', 'PUF response and\nreconstruction\nintermediate'), at:{ boot:parts(phases.boot.asset) } },
    { id:'keys', name:L('根金鑰與\n工作金鑰', 'Root and\nworking keys'), at:{ derive:parts(phases.derive.asset), zeroize:parts(phases.zeroize.asset) } },
    { id:'data', name:L('明文、存取政策\n與匯流排資料', 'Plaintext,\naccess policy\nand bus data'), at:{ access:parts(phases.access.asset) } },
    { id:'attack', name:L('攻擊方法', 'Attack methods') }
  ];

  const measure = (text, weight = 600) => { ctx.font = `${weight} ${FS}px ${family}`; return ctx.measureText(text).width; };
  // 中文逐字、英文逐詞換行；標點不落行首。
  function wrap(text, max, weight = 600) {
    if (text.includes('\n')) return text.split('\n').flatMap(s => wrap(s, max, weight));
    const tokens = text.match(/[A-Za-z0-9\-]+[／\/]?(?:\u00a0·)?|\s+|[^\sA-Za-z0-9][，、；。／\/]?(?:\u00a0·)?/g) || [text];
    const lines = [''];
    for (const token of tokens) {
      const next = lines.at(-1) + token;
      if (lines.at(-1).trim() && measure(next.trimEnd(), weight) > max) lines.push(token.trimStart());
      else lines[lines.length - 1] = next;
    }
    return lines.map(line => line.trim()).filter(Boolean);
  }
  // 以項目為單位換行，單項過長才拆開。
  function joinItems(items, max) {
    const out = [];
    items.forEach((item, i) => {
      const text = item + (i < items.length - 1 ? '\u00a0·' : '');
      if (out.length && measure(`${out.at(-1)} ${text}`) <= max) out[out.length - 1] += ` ${text}`;
      else out.push(...wrap(text, max));
    });
    return out;
  }
  // 站上樣式會把 SVG 文字統一改成深色，所以顏色寫在 style。
  const label = (x, y, lines, { fill = C.ink, anchor = 'start', weight = 600 } = {}) => lines.map((line, i) =>
    `<text x="${x}" y="${(y + i * LH).toFixed(1)}" text-anchor="${anchor}" style="fill:${fill}" stroke="none" font-size="${FS}" font-weight="${weight}">${esc(line)}</text>`).join('');
  // 三角形表示此階段面對的攻擊，不是已擋下。
  const threat = (x, y, r = 6) => `<path d="M${x} ${y - r}l${r} ${r * 2 - 1}h${-2 * r}z" fill="${C.white}" stroke="${C.danger}" stroke-width="1.5" stroke-linejoin="round"/><path d="M${x} ${y - 2}v3.4M${x} ${y + 2.4}v1.4" stroke="${C.danger}" stroke-width="1.5" fill="none"/>`;

  function laneSvg(W) {
    const ids = Object.keys(phases), zh = language === 'zh';
    const cw = (W - LABEL) / 5, pad = 8, padY = 7, inner = cw - pad * 2, textMax = inner - 14;
    const col = i => LABEL + cw * i;
    const mid = (top, h, n) => top + h / 2 - (n - 1) * LH / 2 + FS * .36;
    let y = 0, marks = '', grid = '';
    for (const lane of lanes()) {
      const top = y, yy = y + padY;
      let h = 0;
      if (lane.id === 'persistent') {
        // 四項持久項目合成一條：首段列名稱，延伸段只標一次。
        const lines = joinItems(parts(phases.off.asset), textMax), bh = lines.length * LH + 10;
        const x0 = col(0) + pad, x1 = col(1), x2 = col(5) - pad;
        marks += `<rect x="${x1}" y="${yy}" width="${x2 - x1}" height="${bh}" fill="${C.persist}" stroke="${C.ink}" stroke-width="1.5"/>`
          + `<rect x="${x0}" y="${yy}" width="${x1 - x0}" height="${bh}" fill="${C.ink}" stroke="${C.ink}" stroke-width="1.5"/>`
          + label((x0 + x1) / 2, mid(yy, bh, lines.length), lines, { anchor:'middle', fill:C.white })
          + label(x1 + 12, mid(yy, bh, 1), [t(L('延伸自架構圖＊', 'From architecture figure *'))], { weight:500 });
        h = bh + padY * 2;
      } else if (lane.id === 'keys') {
        // 重建根金鑰：啟動到清除是一條連續長條，斷電以虛線框表示未通電。
        const cells = ids.map(id => ({ state:wrap(t(phases[id].key), textMax, 700), names:lane.at[id] ? joinItems(lane.at[id], textMax) : [] }));
        const bh = Math.max(Math.max(...cells.map(c => c.state.length + c.names.length)) * LH + 12, (zh ? 4 : 5) * LH);
        const on = ids.map((id, i) => phases[id].active ? i : -1).filter(i => i >= 0), first = on[0], last = on.at(-1);
        marks += `<rect x="${col(first) + pad}" y="${yy}" width="${col(last + 1) - col(first) - pad * 2}" height="${bh}" rx="3" fill="${C.copperFill}" stroke="${C.copper}" stroke-width="2"/>`
          + on.slice(1).map(i => `<path d="M${col(i)} ${yy + 1}v${bh - 2}" stroke="${C.copper}" stroke-width="1" fill="none"/>`).join('')
          + `<rect x="${col(0) + pad}" y="${yy}" width="${inner}" height="${bh}" rx="3" fill="${C.white}" stroke="${C.ink}" stroke-width="1.5" stroke-dasharray="5 4"/>`;
        cells.forEach((cell, i) => {
          const y0 = mid(yy, bh, cell.state.length + cell.names.length), cx = col(i) + cw / 2 + (i === first ? pad / 2 : i === last ? -pad / 2 : 0);
          marks += label(cx, y0, cell.state, { anchor:'middle', weight:700 }) + label(cx, y0 + cell.state.length * LH, cell.names, { anchor:'middle', weight:500 });
        });
        h = bh + padY * 2;
      } else if (lane.id === 'attack') {
        ids.forEach((id, i) => {
          let cy = yy;
          for (const method of parts(phases[id].method)) {
            const lines = wrap(method, inner - 20), x = col(i) + pad;
            marks += threat(x + 7, cy + LH / 2) + label(x + 20, cy + LH / 2 + FS * .36, lines, { fill:C.danger });
            cy += lines.length * LH + 1;
          }
          h = Math.max(h, cy - yy + padY * 2);
        });
      } else {
        ids.forEach((id, i) => {
          if (!lane.at[id]) return;
          const lines = joinItems(lane.at[id], textMax), bh = lines.length * LH + 12, x = col(i) + pad;
          marks += `<rect x="${x}" y="${yy}" width="${inner}" height="${bh}" rx="3" fill="${C.copperFill}" stroke="${C.copper}" stroke-width="2"/>`
            + label(x + inner / 2, mid(yy, bh, lines.length), lines, { anchor:'middle' });
          h = Math.max(h, bh + padY * 2);
        });
      }
      const name = wrap(t(lane.name), LABEL - 26, 650);
      const sub = lane.id === 'keys' ? wrap(t(L('長條為重建\n根金鑰狀態', 'Bar: state of\nreconstructed root')), LABEL - 26, 400) : [];
      h = Math.max(h, (name.length + sub.length) * LH + padY * 2);
      grid += `<rect x="0" y="${top}" width="${LABEL}" height="${h}" fill="${C.zone}" stroke="none"/><path d="M0 ${top}H${W}" stroke="${C.line}" stroke-width="1" fill="none"/>`;
      marks += label(14, top + padY + LH / 2 + FS * .36, name, { weight:650 }) + label(14, top + padY + name.length * LH + LH / 2 + FS * .36, sub, { weight:400 });
      y += h;
    }
    y = Math.ceil(y);
    ids.forEach((_, i) => { grid += `<path d="M${col(i)} 0V${y}" stroke="${C.line}" stroke-width="1" fill="none"/>`; });
    const axis = y + 14;
    marks += `<path d="M0 ${y}H${W}" stroke="${C.line}" stroke-width="1" fill="none"/><path d="M${LABEL} ${axis}H${W - 24}" stroke="${C.ink}" stroke-width="1.5" fill="none"/><path d="M${W - 14} ${axis}l-11 -5v10z" fill="${C.ink}" stroke="none"/>`
      + ids.map((_, i) => `<circle cx="${col(i) + cw / 2}" cy="${axis}" r="3.5" fill="${C.white}" stroke="${C.ink}" stroke-width="1.5"/>`).join('')
      + label(14, axis + FS * .36, [t(L('階段順序', 'Phase order'))], { weight:650 });
    const title = t(L('根金鑰沒有永久位址，風險仍有明確時窗', 'The root has no permanent address; risk still has windows'));
    const desc = ids.map(id => zh
      ? `${t(phases[id].number)}：${t(phases[id].asset)}；攻擊方法：${t(phases[id].method)}；重建根金鑰狀態：${t(phases[id].key)}`
      : `${t(phases[id].number)}: ${t(phases[id].asset)}; attack methods: ${t(phases[id].method)}; reconstructed root state: ${t(phases[id].key)}`).join(zh ? '。' : '. ');
    return `<svg data-engineering-palette viewBox="0 0 ${W} ${y + 30}" role="img" aria-labelledby="attackLanesTitle attackLanesDesc" font-family="${esc(family)}"><title id="attackLanesTitle">${esc(title)}</title><desc id="attackLanesDesc">${esc(desc)}</desc>${grid}${marks}</svg>`;
  }

  const threatIcon = `<svg data-engineering-palette width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">${threat(7, 7)}</svg>`;
  function renderCards() {
    const chips = (items, kind) => items.map(item => `<span class="aw-chip aw-${kind}">${esc(item)}</span>`).join('');
    document.querySelectorAll('.aw-card').forEach(card => card.remove());
    // 卡片直接接在各自的按鈕後面，手機的閱讀順序就是畫面順序；桌機由 CSS 隱藏。
    Object.keys(phases).forEach((id, i) => {
      const rows = lanes().map(lane => {
        let value = '';
        if (lane.id === 'attack') value = parts(phases[id].method).map(m => `<span class="aw-chip aw-attack">${threatIcon}${esc(m)}</span>`).join('');
        else if (lane.id === 'keys') value = chips([t(L('狀態：', 'State: ')) + t(phases[id].key)], phases[id].active ? 'window' : 'none') + chips(lane.at[id] || [], 'window');
        else if (lane.at?.[id]) value = chips(lane.at[id], 'window');
        // 持久項目只在最上方列一次，左側直條貫穿全程。
        return value && `<div class="aw-row"><dt>${esc(t(lane.name)).replace(/\n/g, language === 'zh' ? '<br>' : ' ')}</dt><dd>${value}</dd></div>`;
      }).join('');
      buttons[i].insertAdjacentHTML('afterend', `<div class="aw-card" role="group" aria-label="${esc(t(phases[id].number))}" data-card="${id}"><dl>${rows}</dl></div>`);
    });
    $('#attackPersist').innerHTML = `<p><b>${t(L('持久項目', 'Persistent items'))}</b>${esc(parts(phases.off.asset).join(' · '))}</p><p>${t(L('斷電階段列出；02–05 延伸自架構圖＊', 'Listed for Power-off; 02–05 extended from the architecture figure *'))}</p>`;
  }

  function renderLegend() {
    const swatch = (fill, stroke, extra) => `<svg data-engineering-palette width="30" height="16" viewBox="0 0 30 16" aria-hidden="true"><rect x="1.5" y="1.5" width="27" height="13" rx="2" fill="${fill}" stroke="${stroke}" ${extra}/></svg>`;
    $('#attackLegend').innerHTML = [
      [swatch(C.ink, C.ink, 'stroke-width="1.5"'), L('持久項目：本階段列出的資產', 'Persistent items: assets listed for this phase')],
      [swatch(C.persist, C.ink, 'stroke-width="1.5"'), L('持久項目延伸＊', 'Persistent items, extended *')],
      [swatch(C.copperFill, C.copper, 'stroke-width="2"'), L('敏感時窗', 'Sensitive window')],
      [swatch(C.white, C.ink, 'stroke-width="1.5" stroke-dasharray="5 4"'), L('未通電；不代表絕無殘留', 'Not powered; does not mean zero residue')],
      [threatIcon, L('此階段面對的攻擊方法，不表示已擋下', 'Attack method faced in this phase, not one already blocked')],
      ['', L('空白格：該階段未列出', 'Blank cell: not listed for that phase'), 'aw-wide-only'],
      ['', L('階段順序：只表示順序，不表示時間長短', 'Phase order: shows order only, not duration'), 'aw-wide-only'],
      ['', L('左側直條：深色與較淺的延伸段＊為持久項目，銅色為重建根金鑰的敏感時窗，虛線為未通電', 'Left bars: navy and the lighter extension * are persistent items, copper is the sensitive window of the reconstructed root, dashed is not powered'), 'aw-narrow-only'],
      ['', L('卡片未出現的項目：該階段未列出', 'Items missing from a card: not listed for that phase'), 'aw-narrow-only']
    ].map(([icon, text, kind]) => `<li class="${kind || ''}">${icon}<span>${esc(t(text))}</span></li>`).join('');
  }

  function placeRails() {
    const tab = i => buttons[i].offsetTop, end = chart.clientHeight - 12, persist = $('#attackPersist');
    const set = (name, from, to) => { const rail = $(`#attackRails .aw-${name}`); rail.style.top = `${from}px`; rail.style.height = `${to - from}px`; };
    set('p0', persist.offsetTop + persist.offsetHeight - 3, tab(1));
    set('p1', tab(1), end);
    set('k0', tab(0), tab(1) - 6);
    set('k1', tab(1), end);
  }

  function layout() {
    if (narrow.matches) {
      const card = $('.aw-card.aw-current');
      if (card.nextElementSibling !== detail) card.after(detail);
      placeRails();
      return;
    }
    if (chart.contains(detail)) chart.after(detail);
    const width = Math.round(lanesBox.clientWidth), key = `${width}|${language}`;
    if (!width || key === drawnKey) return;
    drawnKey = key;
    lanesBox.innerHTML = laneSvg(width);
  }

  let textLanguage = '';
  window.drawAttackWindows = id => {
    current = id;
    if (textLanguage !== language) { textLanguage = language; renderCards(); renderLegend(); }
    const index = Object.keys(phases).indexOf(id);
    document.querySelectorAll('.aw-card').forEach(card => card.classList.toggle('aw-current', card.dataset.card === id));
    chart.style.setProperty('--at', index);
    layout();
    // 手機上詳情會移到目前階段之後；把按下的按鈕留在原位，畫面才不會跳走。
    if (tappedTop !== null && narrow.matches) scrollBy({ top:buttons[index].getBoundingClientRect().top - tappedTop, behavior:'instant' });
    tappedTop = null;
  };

  $('.phase-tabs').addEventListener('click', event => {
    const button = event.target.closest('button[data-phase]');
    if (button) tappedTop = button.getBoundingClientRect().top;
  }, true);
  lanesBox.addEventListener('click', event => {
    const box = lanesBox.getBoundingClientRect(), index = Math.floor((event.clientX - box.left - LABEL) / ((box.width - LABEL) / 5));
    if (index >= 0) buttons[index]?.click();
  });
  new ResizeObserver(() => { if (textLanguage) layout(); }).observe(chart);
  document.fonts?.ready.then(() => { drawnKey = ''; if (textLanguage) window.drawAttackWindows(current); });
})();
