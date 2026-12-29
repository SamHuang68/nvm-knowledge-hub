// 技術全景與專利地圖兩頁共用；專利地圖頁只有 #patent-maps 一章，沒有的區塊以是否存在判斷。
import {ensureDiagrams} from './atlas-diagram-loader.js';
const patentMapController = initializePatentMap();
document.documentElement.classList.add('nvm-enhanced');
const panels = [...document.querySelectorAll('[data-nvm-panel]')];
const homePanel = document.getElementById('panorama') || panels[0];
const contents = document.querySelector('.nvm-sidebar');
const contentsButton = document.querySelector('#nvm-contents-toggle');
const baseTitle = document.title;
const isEnglish = () => (window.HubLanguage?.get() || document.documentElement.lang) === 'en';
function updatePanelTitle(next) {
  document.title = next === homePanel ? (isEnglish() ? baseTitle : (document.documentElement.dataset.titleZh || baseTitle.replace('NVM Knowledge Hub', 'NVM 知識中心'))) : `${next.querySelector('h2')?.textContent || (isEnglish() ? 'NVM Study' : 'NVM 專題')} · ${isEnglish() ? 'NVM Knowledge Hub' : 'NVM 知識中心'}`;
}
window.addEventListener('hub:language-change', () => {
  const active = panels.find(panel => !panel.hidden);
  if (active) updatePanelTitle(active);
});
document.addEventListener('keydown', event => {
  if (['Tab','Enter',' ','ArrowUp','ArrowDown','Home','End'].includes(event.key)) document.documentElement.classList.add('nvm-keyboard-navigation');
});
document.addEventListener('pointerdown', () => document.documentElement.classList.remove('nvm-keyboard-navigation'));
const pageHeader = document.querySelector('.nvm-header');
// 章節位置與前後章由既有側欄／panel 契約產生，沒有第二份目錄。
// 導覽列與章節選項由 build-nvm-atlas.mjs 寫在頁首之後（避免載入後把內容往下推），這裡接手操作；
// 選項涵蓋兩頁的全部章節，另一頁的章節帶 data-page。
const chapterNav = document.querySelector('.nvm-reading-position');
const chapterSelect = chapterNav.querySelector('select');
const chapterLabel = chapterNav.querySelector('label');
const chapterPrevious = chapterNav.querySelector('[data-chapter-previous]');
const chapterNext = chapterNav.querySelector('[data-chapter-next]');
const chapters = [...chapterSelect.options];
function updatePosition(panel) {
  const index = chapters.findIndex(option => option.value === panel.id);
  chapterSelect.value = panel.id;
  chapterLabel.textContent = `${isEnglish() ? 'Chapter' : '章節'} ${index + 1}/${chapters.length}`;
  chapterNav.setAttribute('aria-label', isEnglish() ? 'Current chapter and chapter navigation' : '目前章節與前後章導覽');
  chapterPrevious.setAttribute('aria-label', isEnglish() ? 'Previous chapter' : '上一章');
  chapterNext.setAttribute('aria-label', isEnglish() ? 'Next chapter' : '下一章');
  chapterPrevious.disabled = index <= 0; chapterNext.disabled = index >= chapters.length - 1;
}
const currentChapter = () => { const active = panels.find(panel => !panel.hidden); return chapters.findIndex(option => option.value === active?.id); };
function openChapter(option) {
  if (!option) return;
  if (!option.dataset.page) { navigateHash(`#${option.value}`); return; }
  // 離開前先放回目前章節，按上一頁回來時選單才不會停在另一頁。
  chapterSelect.selectedIndex = currentChapter();
  recordReadingPosition();
  location.href = `${option.dataset.page}#${option.value}`;
}
chapterSelect.addEventListener('change', () => openChapter(chapterSelect.selectedOptions[0]));
function goChapter(offset) { openChapter(chapters[currentChapter() + offset]); }
chapterPrevious.addEventListener('click', () => goChapter(-1));
chapterNext.addEventListener('click', () => goChapter(1));
window.addEventListener('hub:language-change', () => { const active = panels.find(panel => !panel.hidden); if (active) updatePosition(active); });
const measureHeader = () => {
  const height = pageHeader?.getBoundingClientRect().height || 76;
  document.documentElement.style.setProperty('--nvm-header-height', `${height}px`);
  document.documentElement.style.setProperty('--nvm-anchor-top', `${height + chapterNav.getBoundingClientRect().height + 24}px`);
};
if (pageHeader) new ResizeObserver(measureHeader).observe(pageHeader);
new ResizeObserver(measureHeader).observe(chapterNav);
measureHeader();

// 只保存本頁各歷史項目的座標；查詢參數由各自控制器管理，不改全域 scrollRestoration。
const readingStateKey = '__nvmReadingPosition';
// Navigation API 也會為純 history.state 寫入發出 replace 事件。
// 只隔離本頁內部座標書記的事件；保留原生寫入及真正的 query／hash 導覽。
let writingReadingState = false;
window.navigation?.addEventListener('navigate', event => {
  if (writingReadingState && event.navigationType === 'replace' && event.destination.url === location.href) event.stopImmediatePropagation();
}, {capture:true});
const readingRoute = () => location.pathname + location.hash;
let readingTimer, restoreFrame, pendingRoute, poppedRoute, routedReadingRoute = readingRoute();
let recordedPosition;
function readingPosition() {
  const panel = panels.find(item => !item.hidden);
  if (!panel) return null;
  // 專利地圖展開的區塊會改變頁高；座標須與當時的展開狀態一起保存。
  const folds = panel.id === 'patent-maps' ? patentMapController?.openFolds() : undefined;
  return {version:1, route:readingRoute(), panelId:panel.id, x:Math.round(scrollX), y:Math.round(scrollY), ...(folds && {folds})};
}
function recordReadingPosition() {
  clearTimeout(readingTimer);
  readingTimer = null;
  if (restoreFrame) return;
  const state = history.state;
  // 外來純量、陣列與特殊物件維持原型態，不為了加名稱空間改寫呼叫端的契約。
  if (state !== null && Object.prototype.toString.call(state) !== '[object Object]') return;
  const position = readingPosition();
  if (!position) return;
  writingReadingState = true;
  try { history.replaceState({...state, [readingStateKey]:position}, ''); } finally { writingReadingState = false; }
  recordedPosition = JSON.stringify(position);
}
function savedReadingPosition(state) {
  const position = state?.[readingStateKey];
  let target;
  try { target = decodeURIComponent(location.hash.slice(1)) || homePanel.id; } catch { return null; }
  const anchor = document.getElementById(target);
  const panel = target === 'main-content' ? panels.find(item => item.id === position?.panelId) : anchor?.closest('[data-nvm-panel]') || homePanel;
  return Boolean(panel) && position?.version === 1 && position.route === readingRoute()
    && typeof position.panelId === 'string' && position.panelId.length > 0 && position.panelId === panel.id
    && Number.isSafeInteger(position.x) && position.x >= 0 && Number.isSafeInteger(position.y) && position.y >= 0 ? position : null;
}
function routeReadingPosition(position = null, focus = true) {
  clearTimeout(readingTimer);
  cancelAnimationFrame(restoreFrame);
  restoreFrame = null;
  const heading = showRoute({focus, scroll:!position, readingPanel:position?.panelId});
  routedReadingRoute = readingRoute();
  if (!position) { recordReadingPosition(); return; }
  if (Array.isArray(position.folds)) patentMapController?.restoreFolds(position.folds);
  const route = readingRoute();
  // 等原生歷史還原與 panel 顯示完成，再套用該項目座標，不讓 hash 定位蓋掉閱讀位置。
  restoreFrame = requestAnimationFrame(() => {
    restoreFrame = null;
    if (readingRoute() !== route) return;
    heading?.focus({preventScroll:true});
    window.scrollTo({left:position.x, top:position.y, behavior:'instant'});
    recordReadingPosition();
  });
}
function navigateHash(hash) {
  recordReadingPosition();
  pendingRoute = location.pathname + hash;
  if (hash === location.hash) { pendingRoute = null; routeReadingPosition(); }
  else location.hash = hash;
}
window.addEventListener('scroll', () => {
  if (!restoreFrame && !readingTimer) readingTimer = setTimeout(recordReadingPosition, 120);
}, {passive:true});
window.addEventListener('scrollend', recordReadingPosition);
document.getElementById('patent-maps')?.addEventListener('toggle', () => {
  if (!restoreFrame && !readingTimer) readingTimer = setTimeout(recordReadingPosition, 120);
}, {capture:true});
// 離頁時只補寫還沒記錄的座標：WebKit 按上一頁時，歷史已指向目的頁，重複寫入會清掉目的頁自己的紀錄。
window.addEventListener('pagehide', () => { if (JSON.stringify(readingPosition()) !== recordedPosition) recordReadingPosition(); });
window.addEventListener('pageshow', event => {
  if (event.persisted) routeReadingPosition(savedReadingPosition(history.state));
});

function showRoute({ focus = false, scroll = true, readingPanel = null } = {}) {
  let target;
  try { target = decodeURIComponent(location.hash.slice(1)) || homePanel.id; } catch { target = homePanel.id; }
  const anchor = document.getElementById(target);
  patentMapController?.reveal(anchor);
  for (const kind of ['patent', 'glossary']) {
    if (anchor?.matches(`[data-${kind}-record]`) && anchor.hidden) {
      document.querySelector(`#nvm-${kind}-search`).value = '';
      const topic = document.querySelector(`#nvm-${kind}-topic`);
      if (topic) topic.value = '';
      filterReference(kind);
    }
  }
  if (anchor?.matches('[data-landscape-row]') && anchor.hidden) {
    document.querySelector('#nvm-landscape-family').value = '';
    const query = document.querySelector('#nvm-landscape-search');
    query.value = '';
    query.dispatchEvent(new Event('input'));
  }
  if (anchor?.matches('[data-foundry],[data-foundry-year]') && (anchor.hidden || anchor.closest('[data-foundry-year]')?.hidden)) {
    const select = document.querySelector('#nvm-foundry-filter');
    select.value = '';
    select.dispatchEvent(new Event('change'));
  }
  const panel = target === 'main-content' ? panels.find(item => item.id === readingPanel) || panels.find(item => !item.hidden) || panels[0] : anchor?.matches('[data-nvm-panel]') ? anchor : anchor?.closest('[data-nvm-panel]');
  const next = panel || homePanel;
  panels.forEach(item => { item.hidden = item !== next; });
  void ensureDiagrams(next);
  if (next?.id === 'patent-maps') patentMapController?.syncTimeline();
  const operation = anchor?.matches('[data-operation-detail]') ? anchor : anchor?.closest('[data-operation-detail]');
  if (operation) {
    const widget = operation.closest('[data-operation-widget]');
    widget.querySelectorAll('[data-operation-detail]').forEach(item => { item.hidden = !widget.hasAttribute('data-complete-cycle') && item !== operation; });
    widget.querySelectorAll('[data-operation-select]').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.operationSelect===operation.dataset.operationDetail)));
  }
  document.querySelectorAll('.nvm-sidebar details').forEach(detail => {
    detail.open=[...detail.querySelectorAll('a')].some(link=>link.hash===`#${next.id}`);
  });
  document.querySelectorAll('.nvm-sidebar a').forEach(link => {
    if (link.hash === `#${next.id}`) {
      link.setAttribute('aria-current', 'page');
      const parentDisclosure = link.closest('details');
      if (parentDisclosure) parentDisclosure.open = true;
    }
    else link.removeAttribute('aria-current');
  });
  updatePanelTitle(next);
  updatePosition(next);
  const syncContentsToggle = open => {
    contents.classList.toggle('open', open);
    contentsButton.setAttribute('aria-expanded', String(open));
    const icon = contentsButton.querySelector('span[aria-hidden="true"]');
    if (icon) icon.textContent = open ? '−' : (isEnglish() ? '+' : '＋');
  };
  syncContentsToggle(false);
  for (let disclosure = anchor?.closest('details'); disclosure; disclosure = disclosure.parentElement?.closest('details')) disclosure.open = true;
  patentMapController?.openAnchor(anchor);
  if (focus) {
    const destination = target === 'main-content' ? next : anchor || next;
    const heading = destination.matches('[data-map-record]') ? destination.querySelector('.nvm-patent-card-title') : destination.matches('[data-map-family]') ? destination.querySelector('h4') : destination.matches('[data-map-vendor]') ? destination.querySelector('h3') : destination.matches('[data-nvm-panel]') ? destination.querySelector('h2') : destination.matches('.nvm-research-study,.nvm-benchmark-study,.nvm-topic-section,.nvm-ip-group,.nvm-system-section,.nvm-system-end,.nvm-history-editorial,.nvm-corrections,.nvm-lineage-entry,[data-foundry-year]') ? destination.querySelector('h3') : destination.matches('[data-foundry],.nvm-correction,.nvm-lineage-events-block,.nvm-lineage-current,.nvm-lineage-boundary') ? destination.querySelector('h4') : destination.matches('.nvm-lineage-event') ? destination.querySelector('h5') : destination.matches('.nvm-system-index,.nvm-lineage-index') ? destination.querySelector('a') : destination.matches('[data-source-record],[data-patent-record],.nvm-history-disclosure') ? destination.querySelector('summary') : destination.matches('[data-glossary-record]') ? destination.querySelector('dt') : destination;
    heading?.setAttribute('tabindex', '-1');
    if (heading?.matches('h2,h3,h4,h5:not(.nvm-patent-card-title)')) heading.dataset.routeHeading = '';
    heading?.focus({ preventScroll: true });
    if (scroll) destination.scrollIntoView({ block: 'start', behavior:'instant' });
    return heading;
  }
}

contentsButton.addEventListener('click', () => {
  const open = !contents.classList.contains('open');
  contents.classList.toggle('open', open);
  contentsButton.setAttribute('aria-expanded', String(open));
  const icon = contentsButton.querySelector('span[aria-hidden="true"]');
  if (icon) icon.textContent = open ? '−' : (isEnglish() ? '+' : '＋');
  if (open) {
    const firstLink = contents.querySelector('#nvm-contents a[href]');
    if (firstLink) firstLink.focus({ preventScroll: true });
  }
});

document.addEventListener('click', event => {
  const link = event.target.closest('a[href]');
  if (!link || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || link.target || link.hasAttribute('download')) return;
  recordReadingPosition();
  const url = new URL(link.href);
  if (url.origin !== location.origin || url.pathname !== location.pathname || url.search !== location.search || !url.hash) return;
  let anchor;
  try { anchor = document.getElementById(decodeURIComponent(url.hash.slice(1))); } catch { return; }
  if (!anchor?.closest('[data-nvm-panel]') && anchor?.id !== 'main-content') return;
  event.preventDefault();
  navigateHash(url.hash);
}, {capture:true});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && contents.classList.contains('open')) {
    contents.classList.remove('open');
    contentsButton.setAttribute('aria-expanded', 'false');
    const icon = contentsButton.querySelector('span[aria-hidden="true"]');
    if (icon) icon.textContent = isEnglish() ? '+' : '＋';
    contentsButton.focus();
  }
});
window.addEventListener('popstate', event => {
  poppedRoute = readingRoute();
  const activeNavigation = pendingRoute === poppedRoute;
  pendingRoute = null;
  // 新的 hash 導航仍會收到 popstate；讓後續 hashchange 在原生定位之後處理。
  if (activeNavigation) { poppedRoute = null; return; }
  // 搜尋等控制器只改查詢參數時，不移動閱讀焦點或捲動位置。
  if (poppedRoute === routedReadingRoute) return;
  const position = savedReadingPosition(event.state);
  if (position) routeReadingPosition(position);
  else poppedRoute = null;
});
let interruptedRoute = false;
window.addEventListener('hashchange', event => {
  // 換章後立刻返回時，前一次換章的 hashchange 會晚到；它的目的地已不是目前位置，處理它會捲回章節開頭。
  if (event.newURL && new URL(event.newURL).hash !== location.hash) { interruptedRoute = true; return; }
  const alreadyRouted = poppedRoute === readingRoute();
  // 這時瀏覽器可能已開始平滑捲向章節開頭，須主動套用該項目保存的座標。
  const interrupted = interruptedRoute && alreadyRouted ? savedReadingPosition(history.state) : null;
  interruptedRoute = false;
  poppedRoute = pendingRoute = null;
  if (interrupted) routeReadingPosition(interrupted);
  else if (!alreadyRouted) routeReadingPosition();
});

document.querySelectorAll('[data-operation-widget]').forEach(widget => {
  const completeCycle = widget.hasAttribute('data-complete-cycle');
  widget.querySelectorAll('[data-operation-detail]').forEach((item, index) => { item.hidden = !completeCycle && index > 0; });
  widget.querySelectorAll('[data-operation-select]').forEach(button => {
    button.addEventListener('click', () => {
      widget.querySelectorAll('[data-operation-select]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      widget.querySelectorAll('[data-operation-detail]').forEach(item => { item.hidden = !completeCycle && item.dataset.operationDetail !== button.dataset.operationSelect; });
      history.replaceState(history.state,'',`#${button.getAttribute('aria-controls')}`);
      if (completeCycle) {
        const destination = document.getElementById(button.getAttribute('aria-controls'));
        destination.setAttribute('tabindex', '-1');
        destination.focus({preventScroll:true});
        destination.scrollIntoView({block:'start'});
      }
      recordReadingPosition();
      routedReadingRoute = readingRoute();
    });
  });
});
// 重新整理或從別頁返回時，歷史項目留有離開前的座標；新開的網址沒有，才定位到錨點。
// WebKit 與 Firefox 的原生還原早於這段程式，不沿用座標就會被錨點定位蓋掉。
const returningPosition = savedReadingPosition(history.state);
if (returningPosition) routeReadingPosition(returningPosition, Boolean(location.hash));
else showRoute({ focus: Boolean(location.hash) });
// 導覽列寫在 HTML，一開始就存在；選項、目前章節與按鈕都接好之後才標記可用（驗收以此判斷初始化完成）。
chapterNav.dataset.chapterReady = '';
recordReadingPosition();
if (document.readyState !== 'complete') {
  const initialRoute=readingRoute();
  let interacted=false;
  const interactionEvents=['pointerdown','keydown','wheel','touchstart','focusin'];
  let initialAnchor=null;
  try { initialAnchor=document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch {}
  // 錨點目標本身可聚焦（tabindex="-1" 的節）時，瀏覽器在載入期間會把焦點移到該節；還原座標時也會聚焦標題。
  // 兩者都不是使用者操作，不能擋掉 load 後的定位。
  const markInteraction=event=>{if(event.type!=='focusin'||event.target!==initialAnchor&&!event.target.matches('[data-route-heading]'))interacted=true;};
  // 晚載入的資源可補正初始錨點，但不能蓋掉已開始的搜尋、捲動或導覽。
  for(const name of interactionEvents) window.addEventListener(name,markInteraction,{capture:true,passive:true});
  window.addEventListener('load', () => {
    requestAnimationFrame(() => {
      for(const name of interactionEvents) window.removeEventListener(name,markInteraction,true);
      if (!interacted && readingRoute()===initialRoute && (location.hash || returningPosition)) routeReadingPosition(returningPosition, Boolean(location.hash));
      else recordReadingPosition();
    });
  }, {once:true});
}

function filterHistoricalMetrics() {
  const select = document.querySelector('#nvm-history-metric');
  if (!select) return;
  const total = select.options.length - 1;
  document.querySelectorAll('[data-history-metric]').forEach(item => { item.hidden = select.value !== '' && item.dataset.historyMetric !== select.value; });
  document.querySelector('.nvm-history-notes').open = select.value !== '';
  document.querySelector('#nvm-history-count').textContent = isEnglish() ? `Showing ${select.value === '' ? total : 1} of ${total} historical metrics. These are course values, not current product specifications.` : `顯示 ${select.value === '' ? total : 1}／${total} 個歷史指標。數值僅供課程對照，不是現行產品規格。`;
}
document.querySelector('#nvm-history-metric')?.addEventListener('change', filterHistoricalMetrics);
document.querySelector('#nvm-history-reset')?.addEventListener('click', () => {
  const select = document.querySelector('#nvm-history-metric');
  select.value = '';
  filterHistoricalMetrics();
  select.focus();
});
filterHistoricalMetrics();

function filterReference(kind) {
  const search = document.querySelector(`#nvm-${kind}-search`);
  if (!search) return;
  const query = search.value.normalize('NFKC').toLocaleLowerCase().trim();
  const topic = document.querySelector(`#nvm-${kind}-topic`)?.value || '';
  const records = [...document.querySelectorAll(`[data-${kind}-record]`)];
  let count = 0;
  records.forEach(record => {
    record.hidden = Boolean(query && !record.dataset.referenceSearch.normalize('NFKC').toLocaleLowerCase().includes(query)) || Boolean(topic && record.dataset.patentTopic !== topic);
    if (!record.hidden) count++;
  });
  if (kind === 'patent') document.querySelectorAll('[data-patent-group]').forEach(group => { group.hidden = ![...group.querySelectorAll('[data-patent-record]')].some(record => !record.hidden); });
  document.querySelector(`#nvm-${kind}-count`).textContent = isEnglish() ? `Showing ${count} of ${records.length} ${kind === 'patent' ? 'patent studies' : 'terms'}` : `顯示 ${count}／${records.length} ${kind === 'patent' ? '件研究專利' : '個詞彙'}`;
  document.querySelector(`#nvm-${kind}-empty`).hidden = count > 0;
}
for (const kind of ['patent', 'glossary']) {
  const search = document.querySelector(`#nvm-${kind}-search`);
  if (!search) continue;
  const topic = document.querySelector(`#nvm-${kind}-topic`);
  search.addEventListener('input', () => filterReference(kind));
  topic?.addEventListener('change', () => filterReference(kind));
  document.querySelector(`#nvm-${kind}-reset`).addEventListener('click', () => {
    search.value = '';
    if (topic) topic.value = '';
    filterReference(kind);
    search.focus();
  });
  filterReference(kind);
}

const filters = [...document.querySelectorAll('[data-topic-filter]')];
const rows = [...document.querySelectorAll('[data-topic-row]')];
function filterTopics() {
  if (!filters.length) return;
  const query = document.querySelector('#nvm-search').value.normalize('NFKC').toLocaleLowerCase().trim();
  const family = document.querySelector('#nvm-family').value;
  const stage = document.querySelector('#nvm-stage').value;
  let count = 0;
  rows.forEach(row => {
    const families = (row.dataset.family || '').split(',').map(item => item.trim()).filter(Boolean);
    const match = (!query || row.dataset.search.normalize('NFKC').toLocaleLowerCase().includes(query)) && (!family || families.includes(family)) && (!stage || row.dataset.stage === stage);
    row.hidden = !match;
    if (match) count++;
  });
  document.querySelector('#nvm-count').textContent = isEnglish() ? `Showing ${count} of ${rows.length} technology studies` : `顯示 ${count}／${rows.length} 個技術專題`;
  document.querySelector('#nvm-empty').hidden = count > 0;
}
filters.forEach(input => input.addEventListener(input.tagName === 'INPUT' ? 'input' : 'change', filterTopics));
document.querySelector('#nvm-reset')?.addEventListener('click', () => { filters.forEach(input => { input.value = ''; }); filterTopics(); document.querySelector('#nvm-search').focus(); });
filterTopics();

const foundryFilter = document.querySelector('#nvm-foundry-filter');
foundryFilter?.addEventListener('change', () => {
  document.querySelectorAll('[data-foundry]').forEach(item => { item.hidden = Boolean(foundryFilter.value) && item.dataset.foundry !== foundryFilter.value; });
  document.querySelectorAll('[data-foundry-year]').forEach(group => {
    const count=[...group.querySelectorAll('[data-foundry]')].filter(item=>!item.hidden).length;
    group.hidden=count===0;
    const link=document.querySelector(`[data-foundry-year-link="${group.dataset.foundryYear}"]`);
    if(link){link.hidden=count===0;link.querySelector('span').textContent=count;}
  });
});

const landscapeSearch = document.querySelector('#nvm-landscape-search');
const landscapeFamily = document.querySelector('#nvm-landscape-family');
const landscapeRows = [...document.querySelectorAll('[data-landscape-row]')];
function filterLandscape() {
  if (!landscapeSearch || !landscapeFamily) return;
  const query = landscapeSearch.value.normalize('NFKC').toLocaleLowerCase().trim();
  let count = 0;
  for (const row of landscapeRows) {
    const families = (row.dataset.family || '').split(',').map(item => item.trim()).filter(Boolean);
    row.hidden = Boolean(query && !row.dataset.search.normalize('NFKC').toLocaleLowerCase().includes(query)) || Boolean(landscapeFamily.value && !families.includes(landscapeFamily.value));
    if (!row.hidden) count++;
  }
  document.querySelector('#nvm-landscape-count').textContent = isEnglish() ? `Showing ${count} of ${landscapeRows.length} named routes` : `顯示 ${count}／${landscapeRows.length} 條具名路線`;
  document.querySelector('#nvm-landscape-empty').hidden = count !== 0;
  document.querySelectorAll('[data-landscape-family-shortcut]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.landscapeFamilyShortcut === landscapeFamily.value));
  });
}
landscapeSearch?.addEventListener('input', filterLandscape);
landscapeFamily?.addEventListener('change', filterLandscape);
document.querySelectorAll('[data-landscape-family-shortcut]').forEach(button => {
  button.addEventListener('click', () => {
    landscapeFamily.value = button.dataset.landscapeFamilyShortcut;
    filterLandscape();
  });
});
document.querySelector('#nvm-landscape-reset')?.addEventListener('click', () => {
  landscapeSearch.value = '';
  landscapeFamily.value = '';
  filterLandscape();
  landscapeSearch.focus();
});
filterLandscape();

const sourceSearch = document.querySelector('#nvm-source-search');
function filterSources() {
  if (!sourceSearch) return;
  const query = sourceSearch.value.normalize('NFKC').toLocaleLowerCase().trim();
  let count = 0;
  document.querySelectorAll('[data-source-record]').forEach(item => {
    item.hidden = Boolean(query) && !item.textContent.normalize('NFKC').toLocaleLowerCase().includes(query);
    if (!item.hidden) count++;
  });
  document.querySelector('#nvm-source-count').textContent = isEnglish() ? `Showing ${count} source records` : `顯示 ${count} 筆來源`;
  const empty=document.querySelector('#nvm-source-empty');
  if(empty)empty.hidden=count!==0;
}
sourceSearch?.addEventListener('input', filterSources);
document.querySelector('#nvm-source-reset')?.addEventListener('click',()=>{
  sourceSearch.value='';filterSources();sourceSearch.focus();
});

// 來源的深層連結需優先顯示目標，避免先前的搜尋條件隱藏它。
window.addEventListener('hashchange', () => {
  const id = location.hash.slice(1);
  if (id.startsWith('source-') && sourceSearch?.value) {
    sourceSearch.value = '';
    sourceSearch.dispatchEvent(new Event('input'));
    showRoute({ focus: true });
  }
});

// 保留可縮放向量與完整圖例；手機可在大圖中水平移動檢視材料接點。
const diagramDialog = document.createElement('dialog');
diagramDialog.className = 'bc-zoom-dialog';
diagramDialog.setAttribute('aria-labelledby', 'bc-zoom-title');
diagramDialog.innerHTML = `<div class="bc-zoom-heading"><h2 id="bc-zoom-title"></h2><button type="button" aria-label="${isEnglish() ? 'Close enlarged diagram' : '關閉放大元件圖'}">×</button></div><div class="bc-zoom-canvas"><p class="bc-pan-hint">${isEnglish() ? 'Drag or scroll sideways to inspect the complete diagram.' : '左右拖曳或水平捲動，查看完整元件圖。'}</p><div class="bc-zoom-scroll" tabindex="0" aria-label="${isEnglish() ? 'Enlarged diagram; scroll horizontally' : '放大元件圖，可水平捲動'}"></div><div class="bc-zoom-notes"></div></div>`;
document.body.append(diagramDialog);
const diagramCanvas = diagramDialog.querySelector('.bc-zoom-canvas');
diagramDialog.querySelector('button').addEventListener('click', () => diagramDialog.close());
diagramDialog.addEventListener('click', event => { if (event.target === diagramDialog) diagramDialog.close(); });

window.addEventListener('hub:language-change', () => {
  filterHistoricalMetrics();
  filterReference('patent');
  filterReference('glossary');
  filterTopics();
  filterLandscape();
  filterSources();
  diagramDialog.querySelector('.bc-zoom-heading button')?.setAttribute('aria-label', isEnglish() ? 'Close enlarged diagram' : '關閉放大元件圖');
  const panHint = diagramDialog.querySelector('.bc-pan-hint');
  if (panHint) panHint.textContent = isEnglish() ? 'Drag or scroll sideways to inspect the complete diagram.' : '左右拖曳或水平捲動，查看完整元件圖。';
  diagramDialog.querySelector('.bc-zoom-scroll')?.setAttribute('aria-label', isEnglish() ? 'Enlarged diagram; scroll horizontally' : '放大元件圖，可水平捲動');
});

document.querySelectorAll('[data-zoom-diagram]').forEach(button => {
  button.addEventListener('click', async () => {
    const figure = button.closest('.nvm-cell');
    if (!await ensureDiagrams(figure)) return;
    if (!figure.querySelector('svg')) return;
    const svg = figure.querySelector('svg').cloneNode(true);
    const ids = new Map([...svg.querySelectorAll('[id]')].map(element => [element.id, `${element.id}--zoom`]));
    for (const element of [svg, ...svg.querySelectorAll('*')]) {
      if (ids.has(element.id)) element.id = ids.get(element.id);
      for (const attribute of [...element.attributes]) {
        let value = attribute.value;
        for (const [oldId,newId] of ids) value = value.replaceAll(`url(#${oldId})`, `url(#${newId})`);
        if (['aria-labelledby','aria-describedby'].includes(attribute.name)) value = value.split(' ').map(id => ids.get(id) || id).join(' ');
        if (value !== attribute.value) element.setAttribute(attribute.name, value);
      }
    }
    diagramDialog.querySelector('h2').textContent = figure.querySelector('.bc-figure-head>span')?.textContent || '';
    const scroller = diagramCanvas.querySelector('.bc-zoom-scroll');
    scroller.replaceChildren(svg);
    const legend = figure.querySelector('.bc-legend');
    const mechanism = figure.querySelector('.bc-mechanism');
    const notesChildren = [];
    if (legend) notesChildren.push(legend.cloneNode(true));
    if (mechanism) notesChildren.push(mechanism.cloneNode(true));
    diagramCanvas.querySelector('.bc-zoom-notes').replaceChildren(...notesChildren);
    // Preserve the actual opener for native focus restoration, including pointer activation in WebKit.
    button.focus({preventScroll:true});
    diagramDialog.showModal();
    diagramCanvas.scrollTop = 0;
    scroller.scrollLeft = Math.max(0, (scroller.scrollWidth-scroller.clientWidth)/2);
  });
});

// Patent Map 使用原有 JSON 生成的 DOM；篩選不另建資料來源。
function initializePatentMap() {
  const root = document.getElementById('patent-maps');
  const form = root?.querySelector('[data-map-controls]');
  if (!form) return null;
  const isEnglishMode = document.documentElement.lang === 'en';
  const copy = isEnglishMode ? {
    publicationsUnit: 'Publications',
    recordsUnit: 'records',
    countSummary: (vis, total, uniq, vCount) => `${vis} / ${total} records · ${uniq} distinct publications · ${vCount} companies`,
    backToSearch: 'Back to map search',
    backToResults: 'Back to matching publications',
    clearedNote: ' · Filters cleared to show the linked record.',
    resultsSummary: (shownCount, totalCount) => `Showing ${shownCount} of ${totalCount} matching publications`,
    showMore: remaining => `Show ${remaining} more`,
    timelineDotLabel: (id, priority) => `Inspect patent ${id}, priority date ${priority}`,
    timelineFilterStatus: (matched, total) => `Timeline filter: ${matched} of ${total} plotted records match.`,
    foldMatch: matched => ` · matching the filters: ${matched}`,
    linkCopied: 'Link copied',
    linkFallback: id => `Link ready: #${id}`
  } : {
    publicationsUnit: '份公報',
    recordsUnit: '筆紀錄',
    countSummary: (vis, total, uniq, vCount) => `${vis}／${total} 筆紀錄 · ${uniq} 個不同公報 · ${vCount} 家廠商`,
    backToSearch: '返回地圖搜尋',
    backToResults: '返回公報結果',
    clearedNote: ' · 已清除篩選以顯示連結內容。',
    resultsSummary: (shownCount, totalCount) => `已顯示 ${shownCount}／${totalCount} 筆符合公報`,
    showMore: remaining => `再顯示 ${remaining} 筆`,
    timelineDotLabel: (id, priority) => `查看專利 ${id}，優先權日 ${priority}`,
    timelineFilterStatus: (matched, total) => `時間軸篩選：${matched}／${total} 筆已繪製紀錄符合目前條件。`,
    foldMatch: matched => `・符合篩選 ${matched} 筆`,
    linkCopied: '已複製連結',
    linkFallback: id => `連結已備妥：#${id}`
  };
  const RESULT_BATCH_SIZE = 50;
  const query = root.querySelector('#nvm-map-query');
  const company = root.querySelector('#nvm-map-company');
  const technology = root.querySelector('#nvm-map-technology');
  const status = root.querySelector('#nvm-map-status');
  const tier = root.querySelector('#nvm-map-tier');
  const pubType = root.querySelector('#nvm-map-pubtype');
  const sort = root.querySelector('#nvm-map-sort');
  const count = root.querySelector('#nvm-map-count');
  const results = root.querySelector('#nvm-map-results');
  const resultsList = results?.querySelector('ul');
  const resultsSummary = results?.querySelector('[data-map-results-summary]');
  const resultsMore = results?.querySelector('[data-map-results-more]');
  const records = [...root.querySelectorAll('[data-map-record]')];
  const families = [...root.querySelectorAll('[data-map-family]')];
  const vendors = [...root.querySelectorAll('[data-map-vendor]')];
  const resultLinks = [...root.querySelectorAll('[data-map-result]')];
  resultLinks.forEach((item, index) => { item.dataset.defaultOrder = String(index); });
  let resultsLimit = RESULT_BATCH_SIZE;
  let appliedFilterKey = null;
  let queryTimer = 0;
  let activeMatchingItems = [];
  let activeNonMatchingItems = [];
  // 公報、廠商案卷與參考區塊預設收合。
  const folds = [...root.querySelectorAll('[data-map-fold]')];
  const openFolds = () => folds.flatMap((fold, index) => fold.open ? [index] : []);
  const restoreFolds = indexes => {
    const open = new Set(indexes);
    folds.forEach((fold, index) => { fold.open = open.has(index); });
  };
  // 連結指到公報、廠商或參考區塊時，展開它自己的內容；讀者正在看的案卷不隨清除篩選收合。
  function openAnchor(anchor) {
    if (!anchor || !root.contains(anchor)) return;
    const own = anchor.querySelector(':scope > [data-map-fold]');
    if (own) own.open = true;
    delete (own || anchor).closest('[data-map-fold="vendor"]')?.dataset.mapAutoOpen;
  }
  // 有篩選條件時展開符合的廠商；清除後只收合由篩選展開的案卷。
  function syncVendorFold(vendor, matched, filtered) {
    const fold = vendor.querySelector(':scope > [data-map-fold]');
    fold.querySelector('[data-map-fold-match]').textContent = filtered && matched ? copy.foldMatch(matched) : '';
    if (filtered && matched && !fold.open) { fold.open = true; fold.dataset.mapAutoOpen = ''; }
    else if (!filtered && 'mapAutoOpen' in fold.dataset) { fold.open = false; delete fold.dataset.mapAutoOpen; }
  }
  // 列印完整內容，結束後還原讀者原本的展開狀態。
  let foldsBeforePrint = null;
  window.addEventListener('beforeprint', () => { foldsBeforePrint ??= openFolds(); folds.forEach(fold => { fold.open = true; }); });
  window.addEventListener('afterprint', () => { if (foldsBeforePrint) restoreFolds(foldsBeforePrint); foldsBeforePrint = null; });
  const normalized = value => value.normalize('NFKC').toLocaleLowerCase().trim();
  const controls = [
    [query, 'pm_q'],
    [company, 'pm_company'],
    [technology, 'pm_tech'],
    [status, 'pm_status'],
    [tier, 'pm_tier'],
    [pubType, 'pm_pubtype'],
    [sort, 'pm_sort']
  ].filter(([control]) => Boolean(control));

  const timelineSection = root.querySelector('#nvm-priority-timeline');
  const timelineWrap = timelineSection?.querySelector('.nvm-timeline-wrap');
  let timelineStatus = timelineSection?.querySelector('[data-timeline-filter-status]');
  if (timelineSection && timelineWrap && !timelineStatus) {
    timelineStatus = document.createElement('p');
    timelineStatus.className = 'nvm-timeline-filter-status';
    timelineStatus.dataset.timelineFilterStatus = '';
    timelineStatus.setAttribute('role', 'status');
    timelineStatus.setAttribute('aria-live', 'polite');
    timelineWrap.insertAdjacentElement('beforebegin', timelineStatus);
  }
  const recordById = new Map();
  for (const record of records) {
    const id = record.dataset.mapId || record.id.split('-').at(-1);
    if (!id) continue;
    if (!recordById.has(id)) recordById.set(id, []);
    recordById.get(id).push(record);
  }
  function activateTimelineDot(event) {
    if (event.type === 'keydown' && event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    const id = event.currentTarget?.dataset.id || '';
    const candidates = recordById.get(id) || [];
    const target = candidates.find(el => !el.hidden) || candidates[0];
    if (!target) return;
    if (target.hidden) reveal(target);
    navigateHash(`#${target.id}`);
  }
  function syncTimeline(visibleRecords = null) {
    if (!timelineSection) return;
    const timelineDots = [...timelineSection.querySelectorAll('.nvm-timeline-dot')];
    const timelineLanes = [...timelineSection.querySelectorAll('g[data-timeline-vendor]')];
    for (const dot of timelineDots) {
      if (dot.dataset.timelineBound === '1') continue;
      dot.dataset.timelineBound = '1';
      const id = dot.dataset.id || '';
      const priority = dot.dataset.priority || '';
      dot.setAttribute('tabindex', '0');
      dot.setAttribute('role', 'button');
      dot.setAttribute('aria-label', copy.timelineDotLabel(id, priority));
      dot.addEventListener('click', activateTimelineDot);
      dot.addEventListener('keydown', activateTimelineDot);
    }
    if (!timelineDots.length) return;
    const vis = visibleRecords || records.filter(record => !record.hidden);
    const hasTimelineFilter = [query, company, technology, status, tier, pubType].some(c => c && c.value.trim());
    const visibleIds = new Set(vis.map(r => r.dataset.mapId || r.id.split('-').at(-1)));
    let matchedDots = 0;
    for (const dot of timelineDots) {
      const matched = visibleIds.has(dot.dataset.id);
      if (matched) matchedDots++;
      dot.classList.toggle('is-dimmed', Boolean(hasTimelineFilter && !matched));
      dot.classList.toggle('is-highlighted', Boolean(hasTimelineFilter && matched));
    }
    for (const lane of timelineLanes) {
      const laneVendor = lane.dataset.timelineVendor;
      const laneActive = !hasTimelineFilter || ((!company.value || company.value === laneVendor) && [...lane.querySelectorAll('.nvm-timeline-dot')].some(d => !d.classList.contains('is-dimmed')));
      lane.classList.toggle('is-dimmed', !laneActive);
    }
    if (timelineStatus) {
      timelineStatus.textContent = hasTimelineFilter ? copy.timelineFilterStatus(matchedDots, timelineDots.length) : '';
    }
  }

  function readURL() {
    const params = new URL(location.href).searchParams;
    for (const [control, key] of controls) {
      control.value = params.get(key) || '';
      if (control.tagName === 'SELECT' && control.value && ![...control.options].some(opt => opt.value === control.value)) {
        control.value = '';
      }
    }
  }
  function writeURL(fromControls = false) {
    const url = new URL(location.href);
    for (const [control, key] of controls) {
      if (control.value) url.searchParams.set(key, control.value);
      else url.searchParams.delete(key);
    }
    // 使用者改篩選時只移除失效的案卷錨點；外部深層連結仍由 reveal 優先揭露。
    if (fromControls) {
      let anchor;
      try { anchor = document.getElementById(decodeURIComponent(url.hash.slice(1))); } catch { /* 無效錨點不影響篩選。 */ }
      if (anchor && root.contains(anchor) && anchor.closest('[hidden]')) url.hash = 'nvm-map-heading';
    }
    history.replaceState(history.state, '', url);
  }
  function compareDatesDesc(a, b, idA, idB) {
    if (a && b) return b.localeCompare(a) || idA.localeCompare(idB);
    if (a) return -1;
    if (b) return 1;
    return idA.localeCompare(idB);
  }
  function compareDatesAsc(a, b, idA, idB) {
    if (a && b) return a.localeCompare(b) || idA.localeCompare(idB);
    if (a) return -1;
    if (b) return 1;
    return idA.localeCompare(idB);
  }
  function renderResultBatch(focusFirstNew = false) {
    const prevShown = Math.max(0, resultsLimit - RESULT_BATCH_SIZE);
    let firstNewLink = null;
    activeMatchingItems.forEach((item, index) => {
      const shouldHide = index >= resultsLimit;
      item.hidden = shouldHide;
      if (focusFirstNew && !shouldHide && index >= prevShown && !firstNewLink) {
        firstNewLink = item.querySelector('a');
      }
    });
    for (const item of activeNonMatchingItems) item.hidden = true;
    const shownCount = Math.min(resultsLimit, activeMatchingItems.length);
    if (resultsSummary) {
      resultsSummary.textContent = activeMatchingItems.length ? copy.resultsSummary(shownCount, activeMatchingItems.length) : '';
    }
    if (resultsMore) {
      const remaining = activeMatchingItems.length - shownCount;
      resultsMore.hidden = remaining <= 0;
      if (remaining > 0) resultsMore.textContent = copy.showMore(Math.min(RESULT_BATCH_SIZE, remaining));
    }
    if (focusFirstNew && firstNewLink) firstNewLink.focus();
  }
  function apply() {
    clearTimeout(queryTimer); queryTimer = 0;
    const words = normalized(query.value).split(/\s+/u).filter(Boolean);
    for (const record of records) {
      const family = record.closest('[data-map-family]');
      record.hidden = !words.every(word => record.dataset.mapSearch.includes(word))
        || Boolean(company.value && company.value !== record.closest('[data-map-vendor]').dataset.mapVendor)
        || Boolean(technology.value && technology.value !== family.dataset.mapTechnology)
        || Boolean(status.value && status.value !== record.dataset.mapStatus)
        || Boolean(tier?.value && tier.value !== record.dataset.mapEvidenceTier)
        || Boolean(pubType?.value && pubType.value !== record.dataset.mapPubtype);
    }
    for (const family of families) family.hidden = ![...family.querySelectorAll('[data-map-record]')].some(record => !record.hidden);
    const filtered = [query, company, technology, status, tier, pubType].some(control => control?.value.trim());
    for (const vendor of vendors) {
      const visible = [...vendor.querySelectorAll('[data-map-record]')].filter(record => !record.hidden);
      vendor.hidden = visible.length === 0;
      syncVendorFold(vendor, visible.length, filtered);
      const row = root.querySelector(`[data-map-vendor-row="${vendor.dataset.mapVendor}"]`);
      row.hidden = vendor.hidden;
      row.querySelector('[data-map-row-total]').textContent = visible.length;
      const summaryRow = root.querySelector(`[data-map-vendor-summary-row="${vendor.dataset.mapVendor}"]`);
      if (summaryRow) {
        summaryRow.hidden = vendor.hidden;
        const countBadge = summaryRow.querySelector('[data-map-summary-count]');
        if (countBadge) countBadge.textContent = `${visible.length} ${copy.publicationsUnit}`;
      }
      for (const cell of row.querySelectorAll('[data-map-cell]')) {
        const hits = visible.filter(record => record.closest('[data-map-family]').dataset.mapTechnology === cell.dataset.mapCell);
        const link = cell.querySelector('a');
        if (link) {
          link.hidden = !hits.length;
          link.textContent = hits.length;
          if (hits.length) link.setAttribute('href', `#${hits[0].closest('[data-map-family]').id}`);
          link.setAttribute('aria-label', `${vendor.querySelector('h3').textContent.trim()} · ${cell.dataset.mapCell} · ${hits.length} ${copy.recordsUnit}`);
        }
      }
    }
    const visible = records.filter(record => !record.hidden);
    const unique = new Set(visible.map(record => record.dataset.mapId || record.id.split('-').at(-1))).size;
    count.textContent = copy.countSummary(visible.length, records.length, unique, vendors.filter(v => !v.hidden).length);
    root.querySelector('#nvm-map-empty').hidden = visible.length > 0;
    results.hidden = !controls.some(([control]) => control.value.trim()) || !visible.length;

    // 條件沒變（例如看完一筆返回）時保留已展開的筆數。
    const filterKey = controls.map(([control]) => control.value.trim()).join('\n');
    if (filterKey !== appliedFilterKey) resultsLimit = RESULT_BATCH_SIZE;
    appliedFilterKey = filterKey;
    activeMatchingItems = [];
    activeNonMatchingItems = [];
    for (const item of resultLinks) {
      if (document.getElementById(item.dataset.mapResult).hidden) activeNonMatchingItems.push(item);
      else activeMatchingItems.push(item);
    }
    const sortMode = sort?.value || '';
    activeMatchingItems.sort((a, b) => {
      const idA = a.dataset.mapId || '';
      const idB = b.dataset.mapId || '';
      if (sortMode === 'priority-desc') return compareDatesDesc(a.dataset.mapPriority || '', b.dataset.mapPriority || '', idA, idB);
      if (sortMode === 'priority-asc') return compareDatesAsc(a.dataset.mapPriority || '', b.dataset.mapPriority || '', idA, idB);
      if (sortMode === 'pubdate-desc') return compareDatesDesc(a.dataset.mapPubdate || '', b.dataset.mapPubdate || '', idA, idB);
      if (sortMode === 'id-asc') return idA.localeCompare(idB) || Number(a.dataset.defaultOrder) - Number(b.dataset.defaultOrder);
      return Number(a.dataset.defaultOrder) - Number(b.dataset.defaultOrder);
    });
    if (resultsList) {
      const fragment = document.createDocumentFragment();
      for (const item of activeMatchingItems) fragment.append(item);
      for (const item of activeNonMatchingItems) fragment.append(item);
      resultsList.append(fragment);
    }
    renderResultBatch(false);

    for (const link of root.querySelectorAll('[data-map-return]')) {
      link.setAttribute('href', results.hidden ? '#nvm-map-heading' : '#nvm-map-results');
      link.textContent = results.hidden ? copy.backToSearch : copy.backToResults;
    }

    syncTimeline(visible);
  }
  function reset(fromControls = false) {
    for (const [control] of controls) control.value = '';
    apply(); writeURL(fromControls);
  }
  function flushQuery() {
    if (!queryTimer) return;
    apply(); writeURL(true);
  }
  function reveal(anchor) {
    flushQuery();
    if (!anchor || !root.contains(anchor) || anchor === root) return;
    if (anchor === results) {
      if (!records.some(record => !record.hidden)) reset();
      results.hidden = false;
      return;
    }
    for (let element = anchor; element && element !== root; element = element.parentElement) {
      if (element.hidden) {
        reset();
        count.textContent += copy.clearedNote;
        break;
      }
    }
  }
  syncTimeline();
  form.hidden = false;
  form.addEventListener('submit', event => { event.preventDefault(); flushQuery(); });
  form.addEventListener('reset', event => { event.preventDefault(); reset(true); query.focus(); });
  root.querySelector('[data-map-reset]')?.addEventListener('click', () => { reset(true); query.focus(); });
  resultsMore?.addEventListener('click', () => {
    resultsLimit += RESULT_BATCH_SIZE;
    renderResultBatch(true);
  });
  query.addEventListener('keydown', event => { if (event.key === 'Escape' && query.value) { event.preventDefault(); query.value = ''; apply(); writeURL(true); } });
  // 停止輸入 250 ms 後才篩選，避免每個按鍵都重排八百多筆公報；網址先更新，重新整理不會漏字。
  query.addEventListener('input', () => {
    clearTimeout(queryTimer);
    writeURL();
    queryTimer = setTimeout(flushQuery, 250);
  });
  root.addEventListener('click', flushQuery, true);
  for (const select of [company, technology, status, tier, pubType, sort].filter(Boolean)) {
    select.addEventListener('change', () => { apply(); writeURL(true); });
  }
  root.querySelector('.nvm-entity-pills')?.addEventListener('click', event => {
    const pill = event.target.closest('a[href^="#vendor-"]');
    if (!pill) return;
    const target = document.getElementById(pill.getAttribute('href').slice(1));
    if (target) setTimeout(() => { try { target.focus({ preventScroll: true }); } catch { target.focus(); } }, 100);
  });
  root.addEventListener('click', async event => {
    const button = event.target.closest('[data-map-copy-link]');
    if (!button) return;
    const targetId = button.dataset.mapCopyLink;
    const url = new URL(location.href);
    url.hash = targetId;
    const statusEl = button.parentElement?.querySelector('.nvm-map-copy-status');
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url.href);
        copied = true;
      }
    } catch {
      copied = false;
    }
    if (statusEl) {
      statusEl.textContent = copied ? copy.linkCopied : copy.linkFallback(targetId);
      clearTimeout(Number(statusEl.dataset.timerId || 0));
      const timerId = setTimeout(() => { statusEl.textContent = ''; }, 3000);
      statusEl.dataset.timerId = String(timerId);
    }
  });
  window.addEventListener('popstate', () => { readURL(); apply(); });
  readURL(); apply();
  return { reveal, syncTimeline, openAnchor, openFolds, restoreFolds };
}
