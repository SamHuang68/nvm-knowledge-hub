// 選項比較選單：把一組並列的長卡片改成「先並排比較、再選一項展開」。
// 標記方式：容器加 data-hub-pick，每個並列項目加 data-pick-item。
//   容器可選：data-pick-label-zh／-en（選單提示）、data-pick-kicker="<selector>"（項目內的小標，取代序號）、
//     data-pick-preview="<selector>"（把項目內該元素複製進選單，供並排比較）。
//   項目可選：data-pick-title-zh／-en、data-pick-note-zh／-en（一行比較重點）；沒寫標題時取項目內第一個 h3／h4。
// 沒有 JavaScript 時所有項目照原樣全部顯示；未選項目用 hidden="until-found"，頁內尋找與錨點仍可找到並自動切換。
(() => {
  const bi = (zh, en) => `<span data-lang="zh">${zh}</span><span data-lang="en">${en}</span>`;
  const esc = text => String(text).replace(/[&<>"]/g, ch => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[ch]));
  const groups = [];
  let serial = 0;

  function labelFor(item, kind, selector) {
    const zh = item.getAttribute(`data-pick-${kind}-zh`), en = item.getAttribute(`data-pick-${kind}-en`);
    if (zh || en) return bi(esc(zh || en), esc(en || zh));
    const source = selector && item.querySelector(selector);
    return source ? source.innerHTML.trim() : '';
  }

  function setup(group) {
    const items = [...group.children].filter(child => child.hasAttribute('data-pick-item'));
    if (items.length < 2 || group.classList.contains('hub-pick-ready')) return;
    const gid = `hub-pick-${++serial}`;
    const previewSelector = group.getAttribute('data-pick-preview');
    const kickerSelector = group.getAttribute('data-pick-kicker');

    const bar = document.createElement('div');
    bar.className = 'hub-pick-bar';
    const prompt = document.createElement('p');
    prompt.className = 'hub-pick-prompt';
    prompt.id = `${gid}-prompt`;
    const zh = group.getAttribute('data-pick-label-zh'), en = group.getAttribute('data-pick-label-en');
    prompt.innerHTML = bi(esc(zh || `共 ${items.length} 項，先比較再選一項展開`), esc(en || `${items.length} items — compare, then pick one to open`));
    const all = document.createElement('button');
    all.type = 'button';
    all.className = 'hub-pick-all';
    all.setAttribute('aria-pressed', 'false');
    all.innerHTML = bi('全部展開', 'Show all');
    bar.append(prompt, all);

    const menu = document.createElement('div');
    menu.className = 'hub-pick-menu';
    menu.setAttribute('role', 'tablist');
    menu.setAttribute('aria-labelledby', prompt.id);
    menu.style.setProperty('--hub-pick-count', items.length);

    const tabs = items.map((item, index) => {
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.className = 'hub-pick-tab';
      tab.id = `${gid}-tab-${index + 1}`;
      tab.setAttribute('role', 'tab');
      if (!item.id) item.id = `${gid}-item-${index + 1}`;
      tab.setAttribute('aria-controls', item.id);
      const title = labelFor(item, 'title', 'h3, h4');
      const note = labelFor(item, 'note');
      const kicker = kickerSelector && item.querySelector(kickerSelector);
      let html = kicker ? `<span class="hub-pick-kicker">${kicker.innerHTML.trim()}</span>` : `<span class="hub-pick-num" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span>`;
      html += `<span class="hub-pick-title">${title}</span>`;
      if (note) html += `<span class="hub-pick-note">${note}</span>`;
      tab.innerHTML = html;
      const preview = previewSelector && item.querySelector(previewSelector);
      if (preview) {
        const copy = preview.cloneNode(true);
        copy.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
        copy.removeAttribute('id');
        const box = document.createElement('span');
        box.className = 'hub-pick-preview';
        box.setAttribute('aria-hidden', 'true');
        // 按鈕內只能放行內內容：把複製來的區塊攤平成 span。
        box.innerHTML = copy.innerHTML;
        tab.append(box);
      }
      item.setAttribute('role', 'tabpanel');
      item.setAttribute('aria-labelledby', tab.id);
      tab.addEventListener('click', () => select(index));
      tab.addEventListener('keydown', event => {
        const step = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[event.key];
        const target = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : step ? (index + step + items.length) % items.length : null;
        if (target === null) return;
        event.preventDefault();
        select(target);
        tabs[target].focus();
      });
      item.addEventListener('beforematch', () => select(index));
      menu.append(tab);
      return tab;
    });

    let current = -1, showAll = false;
    function render() {
      items.forEach((item, index) => {
        const picked = index === current;
        item.classList.toggle('is-picked', picked);
        if (picked || showAll) item.removeAttribute('hidden'); else item.setAttribute('hidden', 'until-found');
        tabs[index].setAttribute('aria-selected', String(picked));
        tabs[index].tabIndex = picked ? 0 : -1;
      });
      group.classList.toggle('is-all', showAll);
      all.setAttribute('aria-pressed', String(showAll));
      all.innerHTML = showAll ? bi('只看選取項', 'Show selected only') : bi('全部展開', 'Show all');
    }
    function select(index) {
      if (index === current && !showAll) return;
      current = index;
      render();
      group.dispatchEvent(new CustomEvent('hub-pick:change', {bubbles: true, detail: {index, item: items[index]}}));
      // 展開後寬度改變：通知依視窗大小重畫的圖表。
      window.dispatchEvent(new Event('resize'));
    }
    all.addEventListener('click', () => {
      showAll = !showAll;
      render();
      window.dispatchEvent(new Event('resize'));
    });

    // 選單放在容器內最前面：容器後面緊鄰的兄弟關係不變（其他腳本用 nextElementSibling 找這個容器）。
    const head = document.createElement('div');
    head.className = 'hub-pick-head';
    head.append(bar, menu);
    group.prepend(head);
    current = 0;
    render();
    group.classList.add('hub-pick-ready');
    groups.push({group, items, select});
  }

  // 目標元素落在未選項目內時，先切到該項目；回傳是否有切換。
  function reveal(target) {
    let switched = false;
    for (const entry of groups) {
      const index = entry.items.findIndex(item => item.contains(target));
      if (index >= 0 && entry.items[index].hasAttribute('hidden')) { entry.select(index); switched = true; }
    }
    return switched;
  }
  function revealHash() {
    let target = null;
    try { target = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch { target = null; }
    if (!target || !reveal(target)) return;
    // 載入時其他腳本還會在上方插入內容；載入完成後再對齊幾次，使用者一操作就停。
    let stop = false;
    const cancel = () => { stop = true; };
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(type => window.addEventListener(type, cancel, {once: true, passive: true}));
    const align = () => { if (!stop) target.scrollIntoView({block: 'start', behavior: 'instant'}); };
    align();
    if (document.readyState !== 'complete') window.addEventListener('load', align, {once: true});
    [400, 1200, 2500].forEach(delay => setTimeout(align, delay));
  }

  function init() {
    document.querySelectorAll('[data-hub-pick]').forEach(setup);
    revealHash();
  }
  window.HubPick = {reveal, refresh: init};
  window.addEventListener('hashchange', revealHash);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
