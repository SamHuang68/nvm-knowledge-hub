// Pure validation, projection and rendering. No I/O and no inventory mutation.
import { mapFold } from './nvm-map-fold.mjs';
export const PATENT_DISCOVERY_SCHEMA = 'nvm-patent-discovery/1.0';
export const PATENT_DISCOVERY_CATALOG_HREF = 'data/nvm-patent-discovery-catalog.json';
const PREVIEW_LIMIT = 10;
const slugPattern = /^[a-z][a-z0-9-]{0,79}$/u;
const publicationPattern = /^([A-Z]{2})((?:RE|[A-Z])?\d+)([A-Z]\d?)$/u;
const queryKeys = new Set(['assignee','country','status','num','dups','oq','page','q']);
const esc = value => String(value ?? '').replace(/[&<>"']/gu, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])).replace(/[\r\n]+/gu,' ');
const md = value => esc(value).replace(/[\\`*_\[\]{}()#!|+~.\-]/gu, c => `&#${c.codePointAt(0)};`).replace(/[\r\n]+/gu,' ');
const fail = message => { throw new Error(`Patent discovery: ${message}`); };
function object(value, keys, required, at) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) fail(`${at} must be an object`);
  if (Object.keys(value).some(key => !keys.includes(key)) || required.some(key => !Object.hasOwn(value,key))) fail(`${at} has missing or unexpected fields`);
}
function text(value, at, max = 1000, nullable = false) {
  if (nullable && value === null) return;
  if (typeof value !== 'string' || !value.trim() || value.length > max || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/u.test(value)) fail(`${at} must be bounded plain text`);
}
function array(value, at) { if (!Array.isArray(value)) fail(`${at} must be an array`); }
function index(value, at) { if (!Number.isSafeInteger(value) || value < 0) fail(`${at} must be a nonnegative integer`); }
function slug(value, at) { if (typeof value !== 'string' || !slugPattern.test(value)) fail(`${at} is invalid`); }
function publicationId(value, at) {
  if (typeof value !== 'string' || value.length > 40 || !publicationPattern.test(value)) fail(`${at} is invalid`);
  return value.match(publicationPattern);
}
function date(value, at) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/u.test(value)) fail(`${at} must be YYYY-MM-DD`);
  const parsed = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0,10) !== value) fail(`${at} is not a calendar date`);
}
function url(value, type, id) {
  if (typeof value !== 'string' || value.length > 4096 || /[\u0000-\u0020\u007f\\]/u.test(value)) fail('URL contains whitespace, controls or a backslash');
  if (!value.startsWith('https://patents.google.com/')) fail('URL must use the exact canonical host without credentials or an explicit port');
  let parsed;
  try { parsed = new URL(value); } catch { fail('invalid URL'); }
  if (parsed.protocol !== 'https:' || parsed.hostname !== 'patents.google.com' || parsed.username || parsed.password || parsed.port || parsed.hash) fail('URL is outside the Google Patents allowlist');
  if (type === 'publication') {
    if (parsed.pathname !== `/patent/${id}/en` || parsed.search) fail('publication URL must match the exact publication ID');
  } else {
    if (parsed.pathname !== '/' || !parsed.searchParams.get('assignee')?.trim()) fail('query URL must be an assignee search');
    const seen = new Set();
    for (const [key,value] of parsed.searchParams) {
      if (!queryKeys.has(key) || seen.has(key) || /[\u0000-\u001f\u007f]/u.test(value)) fail('query URL has unsupported or repeated parameters');
      seen.add(key);
    }
    if (parsed.searchParams.get('country') !== 'US' || parsed.searchParams.get('status') !== 'GRANT' || parsed.searchParams.get('dups') !== 'language') fail('query URL must retain US/GRANT/publication-deduplication filters');
    if (parsed.searchParams.has('page') && !/^(?:0|[1-9]\d{0,5})$/u.test(parsed.searchParams.get('page'))) fail('query page parameter is invalid');
    if (parsed.searchParams.has('num') && !/^(?:10|25|50|100)$/u.test(parsed.searchParams.get('num'))) fail('query page size is invalid');
    if (parsed.searchParams.has('q')) text(parsed.searchParams.get('q'),'query text filter',1000);
  }
  // Markdown destination delimiters are encoded; HTML attributes are escaped later.
  return parsed.href.replace(/[()<>"'`|\[\]{}]/gu, c => `%${c.codePointAt(0).toString(16).toUpperCase()}`);
}
function technicalSubset(query) { return new URL(query.url).searchParams.has('q'); }
function queryIdentity(value) {
  const parsed = new URL(value);
  parsed.searchParams.delete('page');
  // oq is a Google UI echo of the original query, not an effective filter.
  parsed.searchParams.delete('oq');
  parsed.searchParams.sort();
  return parsed.href;
}
function sameQuery(pageUrl, queryUrl, pageIndex) {
  url(pageUrl,'query');
  if (queryIdentity(pageUrl) !== queryIdentity(queryUrl)) fail('page or cursor URL changes its query filters');
  if (Number(new URL(pageUrl).searchParams.get('page') ?? 0) !== pageIndex) fail('page URL and pageIndex disagree');
}
function inspect(catalog, data) {
  object(catalog,['schemaVersion','generatedOn','companies','publications'],['schemaVersion','generatedOn','companies','publications'],'catalog');
  if (catalog.schemaVersion !== PATENT_DISCOVERY_SCHEMA) fail('unsupported schema version');
  date(catalog.generatedOn,'generatedOn');
  array(catalog.companies,'companies'); array(catalog.publications,'publications');
  const companyIds = new Set(), queries = new Map(), publications = new Map();
  for (const company of catalog.companies) {
    object(company,['id','name','queries'],['id','name','queries'],'company');
    slug(company.id,'company.id'); text(company.name,'company.name',200); array(company.queries,'company.queries');
    if (companyIds.has(company.id)) fail('duplicate company ID');
    companyIds.add(company.id);
    if (company.queries.filter(query => query?.role === 'primary').length !== 1) fail('each company requires exactly one primary query');
    for (const query of company.queries) {
      object(query,['id','role','assigneeQuery','url','status','nextCursor','pages','note'],['id','role','assigneeQuery','url','status','nextCursor','pages','note'],'query');
      slug(query.id,'query.id'); text(query.assigneeQuery,'query.assigneeQuery',1000);
      // note 可為單一字串（中英頁共用），或 {zh,en}：各語言頁只顯示該語言，避免英文頁殘留中文
      if (typeof query.note === 'string') text(query.note,'query.note',2000);
      else { object(query.note,['zh','en'],['zh','en'],'query.note'); text(query.note.zh,'query.note.zh',2000); text(query.note.en,'query.note.en',2000); }
      if (queries.has(query.id) || !['primary','alias','broad'].includes(query.role) || !['observed-terminal-page','partial','observed-ui-limit'].includes(query.status)) fail('query identity, role or status is invalid');
      url(query.url,'query');
      const queryParameters = new URL(query.url).searchParams;
      const queryLabel = `assignee:${queryParameters.get('assignee')} country:US status:GRANT${queryParameters.has('q') ? ` text:${queryParameters.get('q')}` : ''}`;
      if (query.assigneeQuery !== queryLabel) fail('assigneeQuery must describe the effective URL filters exactly');
      if (Number(new URL(query.url).searchParams.get('page') ?? 0) !== 0) fail('query.url must identify the first result page');
      array(query.pages,'query.pages');
      const pageIds = new Set();
      let lastIndex = -1;
      for (const page of query.pages) {
        object(page,['pageIndex','url','terminal','observedRowCount'],['pageIndex','url','terminal','observedRowCount'],'page');
        index(page.pageIndex,'page.pageIndex');
        index(page.observedRowCount,'page.observedRowCount');
        if(page.observedRowCount>Number(new URL(query.url).searchParams.get('num')||10))fail('page row count exceeds query page size');
        if (page.pageIndex !== lastIndex + 1 || typeof page.terminal !== 'boolean') fail('captured query pages must be ordered and contiguous from zero');
        sameQuery(page.url,query.url,page.pageIndex);
        pageIds.add(page.pageIndex); lastIndex = page.pageIndex;
        if (page.terminal && (page !== query.pages.at(-1) || !['observed-terminal-page','observed-ui-limit'].includes(query.status))) fail('terminal-page evidence conflicts with query status');
      }
      if (['observed-terminal-page','observed-ui-limit'].includes(query.status) && (!query.pages.length || !query.pages.at(-1).terminal || query.nextCursor !== null)) fail('observed tail or UI limit needs a terminal page and no cursor');
      if (query.nextCursor !== null) {
        object(query.nextCursor,['url','pageIndex'],['url','pageIndex'],'nextCursor');
        index(query.nextCursor.pageIndex,'nextCursor.pageIndex');
        if (query.status !== 'partial' || query.nextCursor.pageIndex !== lastIndex + 1) fail('continuation cursor must identify the next uncaptured page');
        sameQuery(query.nextCursor.url,query.url,query.nextCursor.pageIndex);
      }
      queries.set(query.id,{query,companyId:company.id,pageIds,ids:new Set()});
    }
  }
  for (const publication of catalog.publications) {
    object(publication,['id','kindCode','jurisdiction','publicationUrl','observations','evidenceStatus','currentOwnerStatus','nvmStatus'],['id','kindCode','jurisdiction','publicationUrl','observations','evidenceStatus','currentOwnerStatus','nvmStatus'],'publication');
    const match = publicationId(publication.id,'publication.id');
    if (publications.has(publication.id)) fail('publication IDs must be globally unique, including across companies');
    if (publication.jurisdiction !== match[1] || publication.kindCode !== match[3]) fail('publication jurisdiction/kind must match its ID');
    if (publication.evidenceStatus !== 'search-index-only' || publication.currentOwnerStatus !== 'unknown' || publication.nvmStatus !== 'unreviewed') fail('index observations cannot claim verified ownership or NVM relevance');
    url(publication.publicationUrl,'publication',publication.id);
    array(publication.observations,'publication.observations');
    if (!publication.observations.length) fail('publication has no source observation');
    const occurrences = new Set(), companyMatches = new Set();
    for (const observation of publication.observations) {
      object(observation,['queryId','pageIndex','title','visibleAssignee','flags'],['queryId','pageIndex','title','visibleAssignee'],'observation');
      text(observation.title,'observation.title',1200,true); text(observation.visibleAssignee,'observation.visibleAssignee',400,true);
      const source = queries.get(observation.queryId);
      index(observation.pageIndex,'observation.pageIndex');
      if (!source || !source.pageIds.has(observation.pageIndex)) fail('observation references an unknown query or uncaptured page');
      const key = `${observation.queryId}/${observation.pageIndex}`;
      if (occurrences.has(key)) fail('duplicate observation for one publication/query/page');
      occurrences.add(key); companyMatches.add(source.companyId); source.ids.add(publication.id);
      if (observation.flags !== undefined) {
        array(observation.flags,'observation.flags');
        if (observation.flags.length > 20 || new Set(observation.flags).size !== observation.flags.length) fail('observation flags must be bounded and unique');
        observation.flags.forEach(flag => text(flag,'observation.flag',160));
      }
    }
    publications.set(publication.id,{publication,companyMatches});
  }
  let formal = null, sourceVerified = null;
  const observedCounts=new Map();
  for(const {publication} of publications.values())for(const observation of publication.observations){
    const key=`${observation.queryId}/${observation.pageIndex}`;
    observedCounts.set(key,(observedCounts.get(key)||0)+1);
  }
  for(const {query} of queries.values())for(const page of query.pages)if((observedCounts.get(`${query.id}/${page.pageIndex}`)||0)!==page.observedRowCount)fail('publication observations do not match captured page row count');
  if (data != null) {
    if (!data || !Array.isArray(data.vendors)) fail('formal comparison needs the actual vendor map');
    formal = new Set(); sourceVerified = new Set();
    for (const vendor of data.vendors) {
      if (!Array.isArray(vendor.families)) fail('formal vendor families are missing');
      for (const family of vendor.families) {
        if (!Array.isArray(family.patents)) fail('formal publications are missing');
        for (const patent of family.patents) {
          publicationId(patent.id,'formal publication.id'); formal.add(patent.id);
          if (patent.recordStatus === 'source-verified') sourceVerified.add(patent.id);
        }
      }
    }
  }
  return {catalog,queries,publications,formal,sourceVerified};
}
export function validatePatentDiscoveryCatalog(catalog, data) {
  inspect(catalog,data); return catalog;
}
function countKinds(ids, publications) {
  const counts = {};
  for (const id of ids) { const kind = publications.get(id).publication.kindCode; counts[kind] = (counts[kind] ?? 0) + 1; }
  return Object.fromEntries(Object.entries(counts).sort(([a],[b]) => a.localeCompare(b)));
}
function counts(ids, state) {
  return {uniquePublications:ids.size,kindCounts:countKinds(ids,state.publications),formalIntersection:state.formal ? [...ids].filter(id => state.formal.has(id)).length : null,sourceVerifiedMetadataIntersection:state.sourceVerified ? [...ids].filter(id => state.sourceVerified.has(id)).length : null};
}
function summarize(state) {
  return {
    schemaVersion:PATENT_DISCOVERY_SCHEMA,generatedOn:state.catalog.generatedOn,
    ...counts(new Set(state.publications.keys()),state),
    sharedAcrossCompanies:[...state.publications.values()].filter(entry => entry.companyMatches.size > 1).length,
    companies:state.catalog.companies.map(company => {
      const ids = new Set(company.queries.flatMap(query => [...state.queries.get(query.id).ids]));
      const primary = company.queries.find(query => query.role === 'primary');
      return {id:company.id,name:company.name,...counts(ids,state),primaryStatus:primary.status,primaryTechnicalSubset:technicalSubset(primary),queries:company.queries.map(query => ({id:query.id,role:query.role,technicalSubset:technicalSubset(query),status:query.status,capturedPages:query.pages.length,uniquePublications:state.queries.get(query.id).ids.size}))};
    })
  };
}
export function summarizePatentDiscoveryCatalog(catalog, data) { return summarize(inspect(catalog,data)); }
function english(language) { if (!['zh','en'].includes(language)) fail('unsupported language'); return language === 'en'; }
function kinds(value) { return Object.entries(value).map(([kind,count]) => `${kind}: ${count}`).join(' · ') || '—'; }
function statusLabel(status,en) { return status === 'observed-ui-limit' ? (en ? 'Visible pagination boundary reached; full results not enumerated' : '已達可見分頁邊界；未列舉全部結果') : status === 'observed-terminal-page' ? (en ? 'Limited query captured through the observed last page' : '限定查詢已列舉至觀測末頁') : (en ? 'Partial capture of the limited query' : '限定查詢部分列舉'); }
function roleLabel(role,en) { return ({primary:en?'Primary query':'主查詢',alias:en?'Name variant query':'名稱變體查詢',broad:en?'Broader query':'較寬查詢'})[role]; }
function queryRoleLabel(query,en) {
  if (!technicalSubset(query)) return roleLabel(query.role,en);
  return `${query.role === 'primary' ? `${roleLabel('primary',en)} · ` : ''}${en?'Technology-filtered subset':'技術條件子集'}`;
}
function missing(en) { return en ? 'Not captured' : '未擷取'; }
function comparison(value,en) { return value === null ? (en ? 'Not compared' : '未提供比對') : String(value); }
function formalLabel(id,state,en) {
  if (!state.formal) return en ? 'Formal comparison unavailable' : '未提供正式庫比對';
  if (state.sourceVerified.has(id)) return en ? 'ID matches source-verified metadata' : 'ID 對應來源核實 metadata';
  if (state.formal.has(id)) return en ? 'ID matches a formal record; metadata not source-verified' : 'ID 對應正式記錄；metadata 尚無來源核實標記';
  return en ? 'ID not in the formal inventory' : 'ID 不在正式庫';
}
function preview(company,state) {
  return [...state.publications.values()].filter(entry => entry.companyMatches.has(company.id)).sort((a,b) => a.publication.id.localeCompare(b.publication.id)).slice(0,PREVIEW_LIMIT).map(entry => ({...entry,observations:entry.publication.observations.filter(observation => state.queries.get(observation.queryId).companyId === company.id)}));
}
const scopeNote = en => en
  ? 'These are candidates transcribed from public Google Patents search-index pages. Counts describe captured unique publication IDs, not company portfolio coverage, active rights or NVM patents. This list does not add to the legacy inventory, source-verified metadata or original synthetic-candidate ledger. A completed query means its observed last result page was captured; other names, jurisdictions and publication types may remain outside it.'
  : '這是從公開 Google Patents 搜尋索引逐頁擷取的來源候選清單。數量只表示實際列舉的唯一公報 ID，不代表公司資產覆蓋率、有效權利總數或 NVM 專利數；不加進歷史庫、來源核實 metadata 或原始合成候選 ledger。查詢完成僅表示已擷取該查詢的觀測末頁，其他名稱、法域與公報種類仍可能未涵蓋。';
const reviewNote = en => en
  ? 'Individual publication verification is a separate step. Formal overlap is exact ID matching only; a pre-existing source-verified metadata flag does not verify present ownership, legal status or NVM relevance. Search-card assignee text is not proof of current ownership. Current owner: unknown. NVM relevance: unreviewed. Kind codes are retained as observed; a GRANT query may still return A or reissue kinds.'
  : '逐案公報核實另行處理。與正式庫交集僅依完整 ID 比對；既有 metadata 的來源核實標記不代表現有所有權、法律狀態或 NVM 關聯已核實。搜尋卡片的可見名稱不等於現有權利人證據。現有權利人：未知；NVM 關聯：尚未核對。種類碼按觀測保留，GRANT 查詢仍可能出現 A 類或再公告種類。';
const queryNote = (query,en) => typeof query.note === 'string' ? query.note : query.note[en ? 'en' : 'zh'];
function queryHtml(query,state,en) {
  const count = state.queries.get(query.id).ids.size;
  const cursor = query.nextCursor ? `<a href="${esc(url(query.nextCursor.url,'query'))}" target="_blank" rel="noopener noreferrer">${en?'Continue at page':'續查頁'} ${query.nextCursor.pageIndex + 1}</a>` : query.status === 'partial' ? (en?'Continuation cursor not captured':'未擷取續查游標') : (en?'No next cursor':'無後續游標');
  return `<li><strong>${queryRoleLabel(query,en)}</strong> · ${statusLabel(query.status,en)} · ${query.pages.length} ${en?'captured pages':'頁已擷取'} · ${count} ${en?'unique IDs':'唯一 ID'}<br><a href="${esc(url(query.url,'query'))}" target="_blank" rel="noopener noreferrer">${esc(query.assigneeQuery)}</a><br>${cursor}<br>${esc(queryNote(query,en))}</li>`;
}
function discoverySearchHtml(summary, en) {
  const options = summary.companies.map(company => `<option value="${esc(company.id)}">${esc(company.name)}</option>`).join('');
  const kindOptions = Object.keys(summary.kindCounts || {}).sort().map(kind => `<option value="${esc(kind)}">${esc(kind)}</option>`).join('');
  return `<section id="nvm-discovery-search" class="nvm-discovery-search" data-nvm-discovery-search data-language="${en?'en':'zh'}" aria-labelledby="nvm-discovery-search-heading">
<h4 id="nvm-discovery-search-heading">${en?'Search Source-Index Candidates':'搜尋來源索引候選'}</h4>
<p id="nvm-discovery-search-scope" data-discovery-scope>${en?'Search all captured IDs and the titles or visible names that were captured. Company filters refer to source queries, not current ownership. Results remain source-index candidates, separate from formal dossiers.':'可搜尋全部已擷取 ID，以及有擷取的題名或可見名稱。公司篩選代表來源查詢，不代表現有權利人。結果仍是來源索引候選，與正式案卷分開呈現。'}</p>
<form class="nvm-map-controls" data-discovery-form role="search" aria-label="${en?'Search captured source-index candidates':'搜尋已擷取來源索引候選'}" action="#nvm-discovery-search">
<label for="nvm-discovery-search-input">${en?'Publication ID, title or visible name':'公報案號、題名或可見名稱'}<input id="nvm-discovery-search-input" data-discovery-input type="search" maxlength="200" autocomplete="off" aria-describedby="nvm-discovery-search-scope" aria-controls="nvm-discovery-search-results"></label>
<label for="nvm-discovery-search-company">${en?'Source query company':'來源查詢公司'}<select id="nvm-discovery-search-company" data-discovery-company aria-label="${en?'Filter by source query company':'依來源查詢公司篩選'}" aria-controls="nvm-discovery-search-results"><option value="">${en?'All source query companies':'全部來源查詢公司'}</option>${options}</select></label>
<label for="nvm-discovery-search-kind">${en?'Kind code':'公報種類碼'}<select id="nvm-discovery-search-kind" data-discovery-kind aria-label="${en?'Filter by kind code':'依公報種類碼篩選'}" aria-controls="nvm-discovery-search-results"><option value="">${en?'All kind codes':'全部種類碼'}</option>${kindOptions}</select></label>
<div class="nvm-map-control-actions"><button type="submit">${en?'Load and search':'載入並搜尋'}</button><button type="button" data-discovery-reset>${en?'Clear filters':'清除篩選'}</button></div>
</form>
<p id="nvm-discovery-search-status" data-discovery-status role="status" aria-live="polite" aria-atomic="true">${en?`The ${summary.uniquePublications} captured IDs load when you first use these controls. Results appear 25 at a time.`:`首次操作上方控制項時，才載入 ${summary.uniquePublications} 個已擷取 ID；每批顯示 25 筆。`}</p>
<button type="button" class="nvm-map-reset-btn" data-discovery-retry hidden>${en?'Retry loading source index':'重試載入來源索引'}</button>
<p class="nvm-map-empty" data-discovery-empty hidden></p>
<ol id="nvm-discovery-search-results" class="nvm-discovery-search-results" data-discovery-results aria-label="${en?'Matching source-index candidates':'符合條件的來源索引候選'}" aria-busy="false" hidden></ol>
<button type="button" class="nvm-map-reset-btn" data-discovery-more aria-controls="nvm-discovery-search-results" hidden>${en?'Load 25 more':'再載入 25 筆'}</button>
<noscript><p>${en?'Enable JavaScript to search the complete source index. The company previews and downloadable JSON below remain available.':'啟用 JavaScript 才能搜尋完整來源索引；下方公司預覽與 JSON 下載仍可閱讀。'}</p></noscript>
</section>`;
}


export function renderPatentDiscovery(catalog, data, language = 'zh') {
  const en = english(language), state = inspect(catalog,data), summary = summarize(state);
  const companyHtml = catalog.companies.map((company,i) => {
    const companySummary = summary.companies[i];
    const rows = preview(company,state).map(({publication,observations}) => {
      const observationHtml = observations.map(observation => {
        const source = state.queries.get(observation.queryId).query;
        const page = source.pages.find(item => item.pageIndex === observation.pageIndex);
        return `<div><span>${esc(observation.title ?? missing(en))}</span><br><span>${en?'Visible assignee':'可見名稱'}: ${esc(observation.visibleAssignee ?? missing(en))}</span><br><a href="${esc(url(page.url,'query'))}" target="_blank" rel="noopener noreferrer">${queryRoleLabel(source,en)} · ${en?'page':'頁'} ${page.pageIndex + 1}</a>${observation.flags?.length ? `<br><span>${esc(observation.flags.join(' · '))}</span>` : ''}</div>`;
      }).join('');
      return `<tr><th scope="row"><a href="${esc(url(publication.publicationUrl,'publication',publication.id))}" target="_blank" rel="noopener noreferrer">${esc(publication.id)}</a></th><td>${esc(publication.kindCode)}</td><td>${observationHtml}</td><td>${formalLabel(publication.id,state,en)}</td></tr>`;
    }).join('');
    return `<section id="discovery-${esc(company.id)}" class="nvm-map-discovery-company"><h4>${esc(company.name)}</h4><p>${en?'Captured unique IDs':'實際列舉唯一 ID'}: <strong>${companySummary.uniquePublications}</strong> · ${en?'Kinds':'種類碼'}: ${esc(kinds(companySummary.kindCounts))}<br>${en?'Formal ID overlap':'正式庫 ID 交集'}: ${comparison(companySummary.formalIntersection,en)} · ${en?'With an existing source-verified metadata flag':'其中既有來源核實 metadata 標記'}: ${comparison(companySummary.sourceVerifiedMetadataIntersection,en)}</p><ul>${company.queries.map(query => queryHtml(query,state,en)).join('')}</ul><details><summary>${en?'Preview':'預覽'} ${Math.min(PREVIEW_LIMIT,companySummary.uniquePublications)} / ${companySummary.uniquePublications} ${en?'IDs — at most 10 per company':'筆 ID，每公司最多 10 筆'}</summary><div class="nvm-map-matrix-wrap"><table class="nvm-map-matrix"><caption>${esc(company.name)} · ${en?'Source-index candidates':'來源索引候選'}</caption><thead><tr><th scope="col">${en?'Publication':'公報'}</th><th scope="col">${en?'Kind':'種類'}</th><th scope="col">${en?'Observed source card and query':'觀測卡片與查詢'}</th><th scope="col">${en?'Formal ID comparison':'正式庫 ID 比對'}</th></tr></thead><tbody>${rows || `<tr><td colspan="4">${en?'No captured IDs':'尚無擷取 ID'}</td></tr>`}</tbody></table></div></details></section>`;
  }).join('');
  return `<section id="nvm-map-discovery" class="nvm-map-discovery" tabindex="-1"><h3>${en?'Public Source-Index Candidates':'公開來源索引候選清單'}</h3><p>${scopeNote(en)}</p>${mapFold('reference',en?`Search the catalog and view query results: ${catalog.companies.length} companies`:`搜尋候選清單與查詢結果：${catalog.companies.length} 家公司`,`<p>${en?'Catalog date':'清單日期'}: ${esc(catalog.generatedOn)} · ${en?'Globally unique captured IDs':'跨公司全域去重 ID'}: <strong>${summary.uniquePublications}</strong> · ${en?'IDs observed under multiple companies':'跨公司查詢重複出現 ID'}: ${summary.sharedAcrossCompanies}</p><p>${en?'Company counts are captured document IDs; their sum is not a global portfolio total.':'各公司計數是查詢文件數；相加不能推算全球專利資產。'} ${en?'Formal ID overlap':'正式庫 ID 交集'}: ${comparison(summary.formalIntersection,en)} · ${en?'With existing source-verified metadata':'其中既有來源核實 metadata'}: ${comparison(summary.sourceVerifiedMetadataIntersection,en)}</p><p>${reviewNote(en)}</p><p><a href="${PATENT_DISCOVERY_CATALOG_HREF}">${en?'Complete discovery catalog (JSON)':'完整來源候選清單（JSON）'}</a></p>${discoverySearchHtml(summary,en)}${companyHtml}`)}</section><script defer src="nvm-patent-discovery.js"></script>`;
}
export function patentDiscoveryMarkdown(catalog, data, language = 'zh') {
  const en = english(language), state = inspect(catalog,data), summary = summarize(state);
  let output = `### ${en?'Public Source-Index Candidates':'公開來源索引候選清單'}\n\n${scopeNote(en)}\n\n${en?'Catalog date':'清單日期'}: ${md(catalog.generatedOn)}; ${en?'globally unique captured IDs':'跨公司全域去重 ID'}: ${summary.uniquePublications}; ${en?'IDs observed under multiple companies':'跨公司查詢重複 ID'}: ${summary.sharedAcrossCompanies}. ${en?'Company counts are captured document IDs; their sum is not a global portfolio total.':'各公司計數是查詢文件數；相加不能推算全球專利資產。'}\n\n${en?'Formal ID overlap':'正式庫 ID 交集'}: ${comparison(summary.formalIntersection,en)}; ${en?'with existing source-verified metadata':'其中既有來源核實 metadata'}: ${comparison(summary.sourceVerifiedMetadataIntersection,en)}.\n\n${reviewNote(en)}\n\n[${en?'Complete discovery catalog (JSON)':'完整來源候選清單（JSON）'}](${PATENT_DISCOVERY_CATALOG_HREF})\n\n`;
  catalog.companies.forEach((company,i) => {
    const companySummary = summary.companies[i];
    output += `#### ${md(company.name)}\n\n${en?'Captured unique IDs':'實際列舉唯一 ID'}: ${companySummary.uniquePublications}; ${en?'kinds':'種類碼'}: ${md(kinds(companySummary.kindCounts))}; ${en?'formal ID overlap':'正式庫 ID 交集'}: ${comparison(companySummary.formalIntersection,en)}; ${en?'with existing source-verified metadata':'其中既有來源核實 metadata'}: ${comparison(companySummary.sourceVerifiedMetadataIntersection,en)}.\n\n`;
    for (const query of company.queries) {
      const cursor = query.nextCursor ? `[${en?'Continue at page':'續查頁'} ${query.nextCursor.pageIndex + 1}](${url(query.nextCursor.url,'query')})` : query.status === 'partial' ? (en?'Continuation cursor not captured':'未擷取續查游標') : (en?'No next cursor':'無後續游標');
      output += `- ${queryRoleLabel(query,en)}: [${md(query.assigneeQuery)}](${url(query.url,'query')}) — ${statusLabel(query.status,en)}; ${query.pages.length} ${en?'captured pages':'頁已擷取'}; ${state.queries.get(query.id).ids.size} ${en?'unique IDs':'唯一 ID'}; ${cursor}. ${md(queryNote(query,en))}\n`;
    }
    output += `\n${en?'Preview':'預覽'} ${Math.min(PREVIEW_LIMIT,companySummary.uniquePublications)} / ${companySummary.uniquePublications} ${en?'IDs; at most 10 per company':'筆 ID，每公司最多 10 筆'}\n\n| ${en?'Publication':'公報'} | ${en?'Kind':'種類'} | ${en?'Observed source card / query':'觀測卡片／查詢'} | ${en?'Formal ID comparison':'正式庫 ID 比對'} |\n| --- | --- | --- | --- |\n`;
    for (const {publication,observations} of preview(company,state)) {
      const details = observations.map(observation => {
        const query = state.queries.get(observation.queryId).query, page = query.pages.find(item => item.pageIndex === observation.pageIndex);
        return `${md(observation.title ?? missing(en))}; ${en?'visible assignee':'可見名稱'}: ${md(observation.visibleAssignee ?? missing(en))}; [${queryRoleLabel(query,en)} ${en?'page':'頁'} ${page.pageIndex + 1}](${url(page.url,'query')})${observation.flags?.length ? `; ${md(observation.flags.join(' · '))}` : ''}`;
      }).join('<br>');
      output += `| [${md(publication.id)}](${url(publication.publicationUrl,'publication',publication.id)}) | ${md(publication.kindCode)} | ${details} | ${formalLabel(publication.id,state,en)} |\n`;
    }
    output += '\n';
  });
  return output;
}
