/* Source-index search only. No formal-inventory mutation or external dependencies. */
(() => {
  'use strict';

  const BATCH_SIZE = 25;
  const CATALOG_PATH = 'data/nvm-patent-discovery-catalog.json';
  const PUBLICATION_ID = /^([A-Z]{2})((?:RE|[A-Z])?\d+)([A-Z]\d?)$/u;
  const QUERY_STATES = new Set(['partial', 'observed-terminal-page', 'observed-ui-limit']);
  const fold = value => value.normalize('NFKC').toLowerCase().trim();
  const compact = value => fold(value).replace(/[^a-z0-9]/gu, '');
  function compactIdQuery(query) {
    // Only an entire ID/number expression may bypass text token matching.
    // Do not drop arbitrary words (especially non-ASCII text) from a mixed query.
    if (!/^[a-z0-9\s,./-]+$/u.test(query)) return null;
    const value = compact(query);
    return /^\d+$/u.test(value) || /^[a-z]{2}(?:re|[a-z])?\d+(?:[a-z]\d?)?$/u.test(value) ? value : null;
  }
  const unique = values => [...new Set(values.filter(value => value !== null))];
  const plain = (value, maximum) => typeof value === 'string' && value.trim().length > 0 && value.length <= maximum;
  let catalogPromise = null;

  function prepareCatalog(catalog) {
    if (catalog?.schemaVersion !== 'nvm-patent-discovery/1.0' ||
        !/^\d{4}-\d{2}-\d{2}$/u.test(catalog.generatedOn) ||
        !Array.isArray(catalog.companies) || !Array.isArray(catalog.publications)) {
      throw new Error('Unsupported discovery catalog.');
    }
    const companies = new Map();
    const queries = new Map();
    for (const company of catalog.companies) {
      if (!plain(company?.id, 80) || !plain(company.name, 200) ||
          companies.has(company.id) || !Array.isArray(company.queries)) {
        throw new Error('Invalid discovery company.');
      }
      companies.set(company.id, { id: company.id, name: company.name, limited: false, subset: false });
      for (const query of company.queries) {
        if (!plain(query?.id, 80) || queries.has(query.id) || !QUERY_STATES.has(query.status)) {
          throw new Error('Invalid discovery query.');
        }
        const queryUrl = new URL(query.url);
        if (queryUrl.origin !== 'https://patents.google.com' || queryUrl.pathname !== '/' ||
            queryUrl.username || queryUrl.password) throw new Error('Invalid discovery query URL.');
        const subset = queryUrl.searchParams.has('q');
        const limited = query.status === 'observed-ui-limit';
        queries.set(query.id, { companyId: company.id, subset, limited });
        companies.get(company.id).limited ||= limited;
        companies.get(company.id).subset ||= subset;
      }
    }
    const ids = new Set();
    const publications = catalog.publications.map(publication => {
      const match = typeof publication?.id === 'string' && publication.id.length <= 40
        ? publication.id.match(PUBLICATION_ID) : null;
      if (!match || ids.has(publication.id) || publication.kindCode !== match[3] ||
          publication.jurisdiction !== match[1] || publication.evidenceStatus !== 'search-index-only' ||
          publication.currentOwnerStatus !== 'unknown' || publication.nvmStatus !== 'unreviewed' ||
          !Array.isArray(publication.observations) || !publication.observations.length) {
        throw new Error('Invalid discovery publication.');
      }
      ids.add(publication.id);
      const observations = publication.observations.map(observation => {
        const query = queries.get(observation?.queryId);
        if (!query || !(observation.title === null || plain(observation.title, 1200)) ||
            !(observation.visibleAssignee === null || plain(observation.visibleAssignee, 400))) {
          throw new Error('Invalid discovery observation.');
        }
        return { ...query, title: observation.title, visibleName: observation.visibleAssignee };
      });
      return { id: publication.id, kind: publication.kindCode, observations };
    }).sort((a, b) => a.id.localeCompare(b.id));
    return { companies, publications, generatedOn: catalog.generatedOn };
  }

  function loadCatalog() {
    if (!catalogPromise) {
      const url = new URL(CATALOG_PATH, document.baseURI);
      if (url.origin !== window.location.origin) return Promise.reject(new Error('Catalog must be same-origin.'));
      catalogPromise = fetch(url.href, { credentials: 'same-origin', mode: 'same-origin', redirect: 'error' })
        .then(response => {
          if (!response.ok) throw new Error('Discovery catalog could not be loaded.');
          return response.json();
        })
        .then(prepareCatalog)
        .catch(error => { catalogPromise = null; throw error; });
    }
    return catalogPromise;
  }

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function buildFormalMap() {
    const map = new Map();
    for (const card of document.querySelectorAll('#patent-maps [data-map-record]')) {
      const id = card.dataset.mapId || card.id.split('-').at(-1);
      if (!id || !card.id) continue;
      if (!map.has(id)) map.set(id, []);
      map.get(id).push(`#${card.id}`);
    }
    return map;
  }

  function initialize(root) {
    if (root.dataset.discoveryReady === 'true') return;
    root.dataset.discoveryReady = 'true';
    const isEnglish = root.dataset.language === 'en';
    const formalMap = buildFormalMap();
    const text = isEnglish ? {
      loading: 'Loading the captured source-index catalog…',
      error: 'The source-index catalog could not be loaded. Retry below; the static company previews remain available.',
      empty: 'No captured source-index IDs match these filters. Try another ID, title or visible name, or choose all companies.',
      titleMissing: 'Title not captured', nameMissing: 'Not captured',
      title: 'Observed title', name: 'Visible source-card name', company: 'Source query company',
      boundary: 'Search-index observation only; current owner unknown; NVM relevance unreviewed.',
      limited: 'Some source queries reached a visible pagination boundary; the captured IDs are not the full results.',
      subset: 'These queries include technology-filtered subsets; their counts are not a company portfolio total.',
      scope: 'Search covers only captured IDs, titles and visible names. A company filter selects source queries, not current ownership. Missing fields cannot be searched.',
      all: 'All source query companies', allKinds: 'All kind codes', kind: 'Kind', more: count => `Load ${count} more`,
      formalLabel: 'Formal inventory', inFormalMap: 'In Patent Map →',
      count: (shown, total, catalogSize, date) => `${total.toLocaleString('en')} matching unique IDs; showing ${shown.toLocaleString('en')} of ${total.toLocaleString('en')}. Captured catalog: ${catalogSize.toLocaleString('en')} IDs (${date}).`,
    } : {
      loading: '正在載入已擷取的來源索引清單…',
      error: '來源索引清單載入失敗。可按下方按鈕重試；原有公司靜態預覽仍可閱讀。',
      empty: '已擷取的來源索引中沒有符合條件的 ID。請改用其他案號、題名或可見名稱，或選擇全部公司。',
      titleMissing: '題名未擷取', nameMissing: '未擷取',
      title: '觀測題名', name: '來源卡片可見名稱', company: '來源查詢公司',
      boundary: '僅為搜尋索引觀測；現有權利人未知；NVM 關聯尚未核對。',
      limited: '部分來源查詢已達可見分頁邊界；目前擷取的 ID 並非完整查詢結果。',
      subset: '這些查詢包含技術篩選子集；數量不代表公司的完整專利資產。',
      scope: '只搜尋已擷取的 ID、題名與可見名稱。公司篩選代表來源查詢，不代表現有權利人；未擷取欄位無法用來搜尋。',
      all: '全部來源查詢公司', allKinds: '全部種類碼', kind: '種類碼', more: count => `再載入 ${count} 筆`,
      formalLabel: '正式庫對照', inFormalMap: '正式地圖案卷 →',
      count: (shown, total, catalogSize, date) => `共 ${total.toLocaleString('zh-TW')} 個符合條件的唯一 ID，已顯示 ${shown.toLocaleString('zh-TW')}／${total.toLocaleString('zh-TW')} 筆。已擷取清單：${catalogSize.toLocaleString('zh-TW')} 個 ID（${date}）。`,
    };
    const form = root.querySelector('[data-discovery-form]');
    const input = root.querySelector('[data-discovery-input]');
    const companySelect = root.querySelector('[data-discovery-company]');
    const kindSelect = root.querySelector('[data-discovery-kind]');
    const resetButton = root.querySelector('[data-discovery-reset]');
    const status = root.querySelector('[data-discovery-status]');
    const scope = root.querySelector('[data-discovery-scope]');
    const list = root.querySelector('[data-discovery-results]');
    const empty = root.querySelector('[data-discovery-empty]');
    const more = root.querySelector('[data-discovery-more]');
    const retry = root.querySelector('[data-discovery-retry]');
    if (![form, input, companySelect, status, scope, list, empty, more, retry].every(Boolean)) return;
    let catalog = null;
    let matches = [];
    let shown = 0;
    let request = 0;
    let timer = null;
    let composing = false;

    function syncCompanies() {
      const selected = companySelect.value;
      const expected = [{ id: '', name: text.all }, ...catalog.companies.values()];
      if (companySelect.options.length === expected.length &&
          expected.every((company, index) => companySelect.options[index].value === company.id && companySelect.options[index].textContent === company.name)) return;
      companySelect.replaceChildren(element('option', text.all));
      companySelect.firstElementChild.value = '';
      for (const company of catalog.companies.values()) {
        const option = element('option', company.name);
        option.value = company.id;
        companySelect.append(option);
      }
      if (catalog.companies.has(selected)) companySelect.value = selected;
    }

    function syncKinds() {
      if (!kindSelect) return;
      const selected = kindSelect.value;
      const kinds = [...new Set(catalog.publications.map(item => item.kind))].sort((a, b) => a.localeCompare(b));
      const expected = [{ value: '', label: text.allKinds }, ...kinds.map(kind => ({ value: kind, label: kind }))];
      if (kindSelect.options.length === expected.length &&
          expected.every((item, index) => kindSelect.options[index].value === item.value && kindSelect.options[index].textContent === item.label)) return;
      kindSelect.replaceChildren(element('option', text.allKinds));
      kindSelect.firstElementChild.value = '';
      for (const kind of kinds) {
        const option = element('option', kind);
        option.value = kind;
        kindSelect.append(option);
      }
      if (kinds.includes(selected)) kindSelect.value = selected;
    }

    function resultNode(result) {
      const item = element('li', undefined, 'nvm-discovery-search-result');
      const heading = element('h5');
      const link = element('a', result.id);
      // IDs were validated against the known catalog. Never use a catalog-provided href.
      link.href = `https://patents.google.com/patent/${result.id}/en`;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      heading.append(link, document.createTextNode(` · ${text.kind}: ${result.kind}`));
      const titles = unique(result.observations.map(observation => observation.title));
      const names = unique(result.observations.map(observation => observation.visibleName));
      const companies = unique(result.observations.map(observation => catalog.companies.get(observation.companyId).name));
      item.append(heading,
        element('p', `${text.title}: ${titles.join(' / ') || text.titleMissing}`),
        element('p', `${text.name}: ${names.join(' / ') || text.nameMissing}`),
        element('p', `${text.company}: ${companies.join(' / ')}`));
      const formalTargets = formalMap.get(result.id);
      if (formalTargets?.length) {
        const formalLine = element('p', `${text.formalLabel}: `, 'nvm-discovery-formal-link');
        formalTargets.forEach((href, index) => {
          if (index > 0) formalLine.append(document.createTextNode(' · '));
          const anchor = element('a', text.inFormalMap);
          anchor.href = href;
          formalLine.append(anchor);
        });
        item.append(formalLine);
      }
      item.append(element('p', text.boundary, 'nvm-discovery-search-boundary'));
      if (result.observations.some(observation => observation.subset)) item.append(element('p', text.subset, 'nvm-discovery-search-boundary'));
      return item;
    }

    function appendBatch(focusNewResult = false) {
      const batch = matches.slice(shown, shown + BATCH_SIZE);
      const fragment = document.createDocumentFragment();
      let firstLink = null;
      for (const result of batch) {
        const item = resultNode(result);
        firstLink ||= item.querySelector('a');
        fragment.append(item);
      }
      list.append(fragment);
      shown += batch.length;
      list.hidden = !shown;
      more.hidden = shown >= matches.length;
      more.disabled = false;
      more.textContent = text.more(Math.min(BATCH_SIZE, matches.length - shown));
      status.textContent = text.count(shown, matches.length, catalog.publications.length, catalog.generatedOn);
      if (focusNewResult && firstLink) firstLink.focus();
    }

    async function search() {
      clearTimeout(timer);
      const version = ++request;
      retry.hidden = true;
      empty.hidden = true;
      more.disabled = true;
      if (!catalog) {
        status.textContent = text.loading;
        list.setAttribute('aria-busy', 'true');
        try {
          const loaded = await loadCatalog();
          if (version !== request) return;
          catalog = loaded;
          syncCompanies();
          syncKinds();
        } catch {
          if (version !== request) return;
          list.setAttribute('aria-busy', 'false');
          list.replaceChildren();
          list.hidden = true;
          more.hidden = true;
          status.textContent = text.error;
          retry.hidden = false;
          return;
        }
      }
      if (version !== request) return;
      list.setAttribute('aria-busy', 'false');
      const companyId = companySelect.value;
      const kindCode = kindSelect?.value || '';
      const query = fold(input.value);
      const terms = query.split(/\s+/u).filter(Boolean);
      const compactQuery = compactIdQuery(query);
      matches = [];
      for (const publication of catalog.publications) {
        if (kindCode && publication.kind !== kindCode) continue;
        const observations = companyId
          ? publication.observations.filter(observation => observation.companyId === companyId)
          : publication.observations;
        if (!observations.length) continue;
        const haystack = fold([publication.id, ...observations.flatMap(observation => [observation.title || '', observation.visibleName || ''])].join(' '));
        const idMatch = compactQuery && compact(publication.id).includes(compactQuery);
        if (terms.length && !idMatch && !terms.every(term => haystack.includes(term))) continue;
        matches.push({ ...publication, observations });
      }
      const companies = companyId ? [catalog.companies.get(companyId)] : [...catalog.companies.values()];
      scope.textContent = [text.scope,
        companies.some(company => company?.limited) ? text.limited : '',
        companies.some(company => company?.subset) ? text.subset : ''].filter(Boolean).join(' ');
      shown = 0;
      list.replaceChildren();
      empty.textContent = text.empty;
      empty.hidden = matches.length > 0;
      appendBatch();
    }

    // The first keyboard focus, edit, select or submit initiates the one shared request.
    const resetFilters = event => {
      event.preventDefault();
      input.value = '';
      companySelect.value = '';
      if (kindSelect) kindSelect.value = '';
      void search();
      input.focus();
    };
    form.addEventListener('focusin', () => { void search(); }, { once: true });
    form.addEventListener('submit', event => { event.preventDefault(); void search(); });
    form.addEventListener('reset', resetFilters);
    resetButton?.addEventListener('click', resetFilters);
    input.addEventListener('compositionstart', () => { composing = true; });
    input.addEventListener('compositionend', () => { composing = false; void search(); });
    input.addEventListener('input', () => {
      if (composing) return;
      clearTimeout(timer);
      timer = setTimeout(() => { void search(); }, 120);
    });
    companySelect.addEventListener('change', () => { void search(); });
    kindSelect?.addEventListener('change', () => { void search(); });
    retry.addEventListener('click', async () => {
      const restoreFocus = document.activeElement === retry;
      await search();
      if (restoreFocus && document.activeElement === document.body) (retry.hidden ? input : retry).focus();
    });
    more.addEventListener('click', () => { if (catalog && !more.disabled) appendBatch(true); });
  }

  document.querySelectorAll('[data-nvm-discovery-search]').forEach(initialize);
})();
