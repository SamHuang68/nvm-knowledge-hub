import {syncPatentReferenceCorpus} from './跨章節引用同步.mjs';
import {validateRewriteCycle, renderRewriteCycle, rewriteCycleMarkdown} from './nvm-rewrite-cycle.mjs';
import {splitAtlasDiagrams} from './split-atlas-diagrams.mjs';
import {validateResearch, renderResearch, researchMarkdown, renderLandscape, landscapeMarkdown} from './nvm-industry-research-ui.mjs';
import {validateVendorPatentMaps, renderVendorPatentMaps, vendorPatentMapsMarkdown, patentMapSearchEntries} from './nvm-vendor-patent-maps-ui.mjs';
import {updatePatentMapArtifacts, formatAtlasHtml, formatAtlasMarkdown} from './build-patent-map-artifacts.mjs';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { bitcellFigure } from './nvm-bitcell-figures.mjs';
import { isometricFigure } from './nvm-isometric-diagrams.mjs';
import { collectEngineeringStudies, renderOperationStudy, renderPatentGuide, renderPatentTeaser } from './nvm-engineering-diagrams-ui.mjs';
import {collectIPCurriculum, renderIPDirectory, renderIPNavigation, renderIPPanels, renderIPLineage, ipCurriculumMarkdown, ipLineageMarkdown} from './nvm-ip-curriculum-ui.mjs';
import {getIPStudy as ememoryIPStudy} from './nvm-ememory-ip-diagrams.mjs';
import {getIPStudy as emergingIPStudy} from './nvm-emerging-ip-diagrams.mjs';
import {getIPStudy as ymcIPStudy} from './nvm-ymc-ip-diagrams.mjs';
import {getIPStudy as synopsysOTPStudy} from './nvm-synopsys-otp-diagrams.mjs';
import {getIPStudy as impinjIPStudy} from './nvm-impinj-ip-diagrams.mjs';
import {getIPStudy as supplementIPStudy} from './nvm-supplement-ip-diagrams.mjs';
import { aiMediaNote } from './ai-media-notes.mjs';
import { applySharedStyles } from './hub-shared-styles.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');
if (process.argv.includes('--patent-map-only')) {
  if (process.argv.some(value=>value.startsWith('--locale='))) throw new Error('--patent-map-only updates both locales; do not combine with --locale');
  const result = updatePatentMapArtifacts({root,check});
  console.log(`Patent map only: ${result.checked.length} files with bounded ranges ${check ? 'checked' : 'planned'}; ${result.changed.length} files updated. Other atlas chapters, llms-full and diagram artifacts were not generated.`);
  process.exit(0);
}
const language = process.argv.find(value => value.startsWith('--locale='))?.split('=')[1];
if (!language) {
  for (const locale of ['zh', 'en']) {
    const result = spawnSync(process.execPath, [fileURLToPath(import.meta.url), `--locale=${locale}`, ...(check ? ['--check'] : [])], { stdio: 'inherit' });
    if (result.status !== 0) process.exit(result.status || 1);
  }
  process.exit(0);
}
if (!['en', 'zh'].includes(language)) throw new Error('不支援的語系');
const isEnglish = language === 'en';
const dataSuffix = isEnglish ? '-en' : '';
const pageFile = isEnglish ? 'nvm-technology-atlas.html' : 'nvm-technology-atlas-zh.html';
const read = name => JSON.parse(fs.readFileSync(path.join(root, 'data', name.replace('.json', `${dataSuffix}.json`)), 'utf8'));
const intro = read('nvm-atlas-intro.json');
const charge = read('nvm-charge-topics.json');
const emerging = read('nvm-emerging-topics.json');
const comparison = read('nvm-comparison-systems.json');
const foundry = read('nvm-foundry-roadmap.json');
const research = read('nvm-industry-research.json');
validateResearch(research);
const vendorPatentMaps = read('nvm-vendor-patent-maps.json');
const discoveryCatalog = JSON.parse(fs.readFileSync(path.join(root,'data/nvm-patent-discovery-catalog.json'),'utf8'));
validateVendorPatentMaps(vendorPatentMaps);
const topics = [...charge.topics, ...emerging.topics];
const engineering = collectEngineeringStudies(topics,language);
const ipIndex = read('nvm-ip-cells-intro.json');
const supplementIds = ['actt-cmt','nscore-twinbit','floadia-zt','cfx-otp','attopsemi-ifuse','floadia-za','floadia-g1','floadia-g2','sst-superflash','chingis-pfusion','iotmemory-silvoflash'];
const ipCurriculum = collectIPCurriculum(ipIndex, language, id => ['neobit','neofuse','neoee','neomtp'].includes(id) ? ememoryIPStudy : id === 'ymc-mtp' ? ymcIPStudy : ['kilopass-xpm','sidense-1t-fuse'].includes(id) ? synopsysOTPStudy : id === 'impinj-aeon' ? impinjIPStudy : supplementIds.includes(id) ? supplementIPStudy : emergingIPStudy);
const originalSources = [...intro.sources, ...charge.sources, ...emerging.sources, ...comparison.sources, ...foundry.sources, ...ipCurriculum.sources, ...research.sources];
const operationSources = engineering.operations.flatMap(study=>[...study.sources,...study.variants.flatMap(variant=>variant.sources||[])]);
// 同一來源可能在資料檔與操作圖模組重複定義；後者覆蓋其餘欄位，但同網址的查閱日不能因此遺失。
const sources = [...[...originalSources,...operationSources].reduce((map,source)=>{
  const previous = map.get(source.id);
  const accessedAt = [previous?.url === source.url ? previous.accessedAt : null, source.accessedAt].filter(Boolean).sort().at(-1);
  return map.set(source.id, accessedAt && accessedAt !== source.accessedAt ? {...source, accessedAt} : source);
}, new Map()).values()];
const engineeringOperations = new Map(engineering.operations.map(study=>[study.topicId+'-'+study.operationId,study]));
const engineeringPatents = new Map(engineering.patents.map(study=>[study.id,study]));
const sourceMap = new Map(sources.map(item => [item.id, item]));
const sourceDate = source => `${source.date ?? '未標示發布日期'}${source.accessedAt ? '；查閱 '+source.accessedAt : ''}`;
const familyFor = id => intro.families.find(family => family.topics.includes(id));
const patents = topics.flatMap(topic => topic.patents.map(patent => ({ ...patent, topicId: topic.id, topicTitle: topic.title })));
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const list = value => Array.isArray(value) ? value : [value];
const paras = value => list(value).filter(Boolean).flatMap(text => String(text).split(/\n\s*\n/u)).map(text => `<p>${esc(text)}</p>`).join('');
const bullets = value => `<ul>${list(value).filter(Boolean).map(text => `<li>${esc(text)}</li>`).join('')}</ul>`;
const cite = ids => `<div class="nvm-source-links">${(ids || []).map(id => `<a href="#source-${esc(id)}">${esc(id)} · ${esc(sourceMap.get(id)?.label ?? id)}</a>`).join('')}</div>`;
const citeResearch = ids => `<div class="nvm-source-links research-citations"><span class="nvm-citation-label">${isEnglish?'Sources':'來源'}</span>${(ids||[]).map(id=>`<a href="#source-${esc(id)}" title="${esc(id)}">${esc(sourceMap.get(id)?.label??id)}</a>`).join('')}</div>`;
const tag = stage => `<span class="nvm-tag" data-stage="${esc(stage)}">${esc(stage)}</span>`;
const panelHeader = (kicker, title, body) => `<header><p class="nvm-kicker">${esc(kicker)}</p><h2 tabindex="-1">${esc(title)}</h2><div class="nvm-lede">${paras(body)}</div></header>`;
const failures = [];

if (sourceMap.size !== sources.length) failures.push('來源識別碼重複');
const expectedTopicIds = intro.families.flatMap(family => family.topics);
if (new Set(topics.map(topic => topic.id)).size !== expectedTopicIds.length || expectedTopicIds.some(id => !topics.some(topic => topic.id === id))) failures.push('技術主題識別碼與物理家族目錄不一致');
for (const source of sources) {
  if (!source.id || !source.label || !/^https:\/\//u.test(source.url || '') || !source.kind || !source.locator || (!source.date && !source.accessedAt) || !source.limit) failures.push(`來源欄位不完整：${source.id}`);
}
const validateRefs = (value, location) => {
  if (Array.isArray(value)) return value.forEach((item, index) => validateRefs(item, `${location}[${index}]`));
  if (!value || typeof value !== 'object') return;
  for (const [key, child] of Object.entries(value)) {
    if (key === 'sourceIds') for (const id of child) if (!sourceMap.has(id)) failures.push(`${location} 的來源不存在：${id}`);
    validateRefs(child, `${location}.${key}`);
  }
};
validateRefs({ topics, comparison, foundry, ipCurriculum, research }, '內容');
const namedLogicIds = ['cfx-otp','attopsemi-ifuse','floadia-za','actt-cmt','nscore-twinbit','floadia-zt','neomtp','ymc-mtp','floadia-g1','floadia-g2','sst-superflash','chingis-pfusion','iotmemory-silvoflash'];
const mappedLogicIds = (comparison.logicIpMap?.groups || []).flatMap(group => (group.items || []).map(item => item.id));
if (!comparison.logicIpMap?.title || namedLogicIds.some(id => !mappedLogicIds.includes(id)) || mappedLogicIds.length !== namedLogicIds.length) failures.push(`比較專題缺少 ${namedLogicIds.length} 款具名邏輯製程 IP 對照`);
for (const unit of ipCurriculum.units) if (!topics.some(topic => topic.id === unit.hostTopic)) failures.push(`${unit.id} 的物理背景不存在`);
for (const topic of topics) {
  if (!['efuse','antifuse'].includes(topic.id)) validateRewriteCycle(topic);
  for (const field of ['title', 'storage', 'structure', 'summary', 'selection', 'variability', 'fit', 'avoid']) if (!String(topic[field] || '').trim()) failures.push(`${topic.id} 缺少 ${field}`);
  for (const field of ['device', 'array', 'process', 'system']) if (!topic.ceilings?.[field]) failures.push(`${topic.id} 缺少 ${field} 限制`);
  if (!familyFor(topic.id) || !topic.sourceIds?.length || !topic.patents?.length || !topic.quiz?.answer || !topic.maturity?.sourceIds?.length) failures.push(`${topic.id} 的專題契約不完整`);
  if (!topic.operations?.some(item => item.id === 'read') || !topic.operations?.some(item => item.id === 'write')) failures.push(`${topic.id} 缺少讀寫操作`);
  if (new Set(topic.operations.map(item => item.id)).size !== topic.operations.length) failures.push(`${topic.id} 操作識別碼重複`);
}
const serialized = JSON.stringify({ intro, topics, sources, comparison, foundry, engineering, ipCurriculum, research, vendorPatentMaps });
if (/[A-Z]:[\\/]Users[\\/]|INTERNAL\s+CONFIDENTIAL|Customer\s+Restricted\s+NDA/iu.test(serialized)) failures.push('內容帶有不應公開的路徑或標記');
if (failures.length) throw new Error(`NVM 內容驗證失敗：\n${failures.join('\n')}`);

function patentDetail(patent, topic) {
  const study = engineeringPatents.get(patent.id);
  const guide = study ? renderPatentGuide(study, language) : '';
  return `<details class="nvm-disclosure nvm-patent-record" id="patent-${esc(patent.id)}" data-patent-record data-patent-topic="${esc(topic.id)}" data-reference-search="${esc(JSON.stringify([topic.title,patent]))}"><summary><span class="nvm-patent-id">${esc(patent.id)}</span><strong>${esc(patent.problem)}</strong><span class="nvm-patent-meta">${esc(patent.priority)} · ${esc(patent.assignee)}</span></summary><div>${guide}<dl><dt>專題</dt><dd><a href="#topic-${esc(topic.id)}">${esc(topic.title)}</a></dd><dt>優先權日</dt><dd>${esc(patent.priority)}</dd><dt>受讓紀錄</dt><dd>${esc(patent.assignee)}</dd><dt>代表圖／段落</dt><dd>${esc(patent.figures)}</dd><dt>解法與物理</dt><dd>${esc(patent.mechanism)}</dd><dt>權利項導讀</dt><dd>${esc(patent.claimReading)}</dd><dt>可支持的範圍</dt><dd>${esc(patent.limit)}</dd><dt>原始文件</dt><dd><a href="${esc(patent.url)}" target="_blank" rel="noopener noreferrer">開啟 ${esc(patent.id)} 專利全文</a></dd></dl></div></details>`;
}

// 代工雙層多晶矽 EEPROM 選配屬代工製程方案，放在 EEPROM 專題；MTP 專題只列第三方單層多晶矽路徑，並保留舊錨點指向新位置。
const routeCopy = topic => topic.id === 'eeprom'
  ? {heading: isEnglish ? 'Foundry Process Solution: Double-Poly EEPROM Option' : '代工製程方案：雙層多晶矽 EEPROM 選配', lede: isEnglish ? 'A foundry double-poly EEPROM option is filed with foundry process solutions, not with third-party MTP IP. Check the NVM stack and its integration contract against the target foundry process.' : '代工雙層多晶矽 EEPROM 選配歸入代工製程方案，不列為第三方 MTP IP；依目標代工製程核對 NVM 堆疊與整合條件。', link: ['#topic-mtp', isEnglish ? 'Compare with Third-Party Single-Poly MTP IP' : '對照第三方單層多晶矽 MTP IP']}
  : {heading: isEnglish ? 'Process Route for Embedded MTP IP' : '嵌入式 MTP IP 的製程路徑', lede: isEnglish ? 'Separate the embedded macro from a packaged EEPROM component, then identify the NVM stack and its integration contract.' : '先區分晶片內的記憶體巨集與獨立封裝 EEPROM，再核對 NVM 堆疊與製程整合條件。', link: ['#topic-eeprom', isEnglish ? 'Compare with Conventional Standalone EEPROM' : '對照傳統獨立式 EEPROM'], moved: `<p id="${esc(topic.id)}-foundry-double-poly" class="nvm-small">${isEnglish ? 'The foundry double-poly EEPROM option is a foundry process solution: ' : '代工雙層多晶矽 EEPROM 選配屬代工製程方案：'}<a href="#eeprom-foundry-double-poly">${isEnglish ? 'see the EEPROM topic' : '見 EEPROM 專題'}</a></p>`};

function integrationRoutes(topic) {
  if (!topic.integrationRoutes?.length) return '';
  const labels = isEnglish ? ['IP and Provider', 'Poly Layers and Control', 'Process and Operation Contract'] : ['IP 與提供者', '多晶矽層數與控制方式', '製程與操作條件'];
  const copy = routeCopy(topic);
  return `<section id="${esc(topic.id)}-integration-routes"><h3>${copy.heading}</h3><p>${copy.lede}</p><table class="nvm-table nvm-tech-table"><caption class="nvm-small">${copy.heading}</caption><thead><tr>${labels.map(label=>`<th scope="col">${label}</th>`).join('')}</tr></thead><tbody>${topic.integrationRoutes.map(route=>`<tr id="${esc(topic.id)}-${esc(route.id)}"><td data-label="${labels[0]}"><strong>${esc(route.title)}</strong>${paras(route.provider)}</td><td data-label="${labels[1]}"><strong>${esc(route.polyLayers)}</strong>${paras(route.controlTopology)}</td><td data-label="${labels[2]}">${paras(route.processContract)}${paras(route.operationContract)}${cite(route.sourceIds)}</td></tr>`).join('')}</tbody></table>${copy.moved || ''}<p><a href="${copy.link[0]}">${copy.link[1]}</a></p></section>`;
}

function integrationRoutesMarkdown(topic) {
  let out = '';
  if (topic.integrationRoutes?.length) {
    out += '\n\n### ' + routeCopy(topic).heading + '\n\n' + topic.integrationRoutes.map(route=>`#### ${route.title}\n\n${route.provider}\n\n${route.polyLayers}\n\n${route.controlTopology}\n\n${route.processContract}\n\n${route.operationContract}\n\n${sourceMarkdown(route.sourceIds)}`).join('\n\n');
  }
  if (topic.implementations?.length) {
    const isNor = topic.id === 'nor';
    const isMram = topic.id === 'stt' || topic.id === 'sot';
    const isReram = topic.id === 'vcm' || topic.id === 'ecm';
    const heading = isNor ? (isEnglish ? 'Named eFlash IP: Compare the Actual Mechanisms' : '具名 eFlash IP：比較各自的操作機制') :
                    isMram ? (isEnglish ? 'Named MRAM Vendors: Patent Reverse Engineering and Mechanisms' : '具名 MRAM 技術廠家：專利反推與操作機制') :
                    isReram ? (isEnglish ? 'Named ReRAM Vendors: Patent Reverse Engineering and Mechanisms' : '具名 ReRAM 技術廠家：專利反推與操作機制') :
                    (isEnglish ? 'Single-Poly IP: Compare the Actual Mechanisms' : '單層多晶矽 IP：比較各自的操作機制');
    const pLabel = isMram ? (isEnglish ? 'Write / Flip' : '寫入／翻轉') : isReram ? (isEnglish ? 'SET' : '寫入 (SET)') : (isEnglish ? 'Program' : '寫入');
    const eLabel = isMram ? (isEnglish ? 'Reverse Flip' : '反向翻轉') : isReram ? (isEnglish ? 'RESET' : '抹除 (RESET)') : (isEnglish ? 'Erase' : '抹除');
    const colon = isEnglish ? ': ' : '：';
    const impls = topic.implementations.map(item=>`#### ${item.vendor} · ${item.title}\n\n${item.polyLayers}\n\n${item.storage}\n\n${pLabel}${colon}${item.program}\n\n${eLabel}${colon}${item.erase}\n\n${item.integration}\n\n${item.limit}\n\n${sourceMarkdown(item.sourceIds)}`).join('\n\n');
    out += (out ? '\n\n' : '\n\n') + '### ' + heading + '\n\n' + impls;
  }
  return out;
}

function implementationTable(topic) {
  if (!topic.implementations?.length) return '';
  const isNor = topic.id === 'nor';
  const isMram = topic.id === 'stt' || topic.id === 'sot';
  const isReram = topic.id === 'vcm' || topic.id === 'ecm';

  let heading, caption, labels, programLabel, eraseLabel;
  if (isMram) {
    heading = isEnglish ? 'Named MRAM Vendors: Patent Reverse Engineering and Mechanisms' : '具名 MRAM 技術廠家：專利反推與操作機制';
    caption = isEnglish ? 'Named MRAM vendors patent reverse engineering and switching mechanisms comparison' : '具名 MRAM 技術廠家專利反推與操作機制比較';
    labels = isEnglish ? ['Vendor & Core Patent', 'Magnetic Stack & Interface Physics', 'Switching & Foundry Integration'] : ['具名 MRAM 廠家與核心專利', '磁性堆疊與界面物理', '翻轉機制／寫入控制與代工整合'];
    programLabel = isEnglish ? 'Write / Flip' : '寫入／翻轉';
    eraseLabel = isEnglish ? 'Reverse Flip' : '反向翻轉';
  } else if (isReram) {
    heading = isEnglish ? 'Named ReRAM Vendors: Patent Reverse Engineering and Mechanisms' : '具名 ReRAM 技術廠家：專利反推與操作機制';
    caption = isEnglish ? 'Named ReRAM vendors patent reverse engineering and switching mechanisms comparison' : '具名 ReRAM 技術廠家專利反推與操作機制比較';
    labels = isEnglish ? ['Vendor & Core Patent', 'Resistive Stack & Filament Physics', 'SET / RESET & Foundry Integration'] : ['具名 ReRAM 廠家與核心專利', '阻變材料堆疊與成絲機制', 'SET／RESET 操作與代工整合'];
    programLabel = isEnglish ? 'SET' : '寫入 (SET)';
    eraseLabel = isEnglish ? 'RESET' : '抹除 (RESET)';
  } else if (isNor) {
    heading = isEnglish ? 'Named eFlash IP: Compare the Actual Mechanisms' : '具名 eFlash IP：比較各自的操作機制';
    caption = isEnglish ? 'Named eFlash IP operating mechanisms comparison' : '具名 eFlash IP 操作機制比較';
    labels = isEnglish ? ['Named eFlash IP', 'Gate Stack and Storage', 'Program / Erase and Integration'] : ['具名 eFlash IP', '閘極堆疊與儲存結構', '寫入／抹除與整合'];
    programLabel = isEnglish ? 'Program' : '寫入';
    eraseLabel = isEnglish ? 'Erase' : '抹除';
  } else {
    heading = isEnglish ? 'Single-Poly IP: Compare the Actual Mechanisms' : '單層多晶矽 IP：比較各自的操作機制';
    caption = isEnglish ? 'Single-poly IP operating mechanisms comparison' : '單層多晶矽 IP 操作機制比較';
    labels = isEnglish ? ['Named MTP IP', 'Poly and Storage', 'Program / Erase and Integration'] : ['具名 MTP IP', '多晶矽與儲存結構', '寫入／抹除與整合'];
    programLabel = isEnglish ? 'Program' : '寫入';
    eraseLabel = isEnglish ? 'Erase' : '抹除';
  }
  const colon = isEnglish ? ': ' : '：';

  return `<section id="${esc(topic.id)}-implementations"><h3>${heading}</h3><table class="nvm-table nvm-tech-table"><caption class="nvm-small">${caption}</caption><thead><tr>${labels.map(label=>`<th scope="col">${label}</th>`).join('')}</tr></thead><tbody>${topic.implementations.map(item=>`<tr><td data-label="${labels[0]}"><strong>${esc(item.vendor)} · ${esc(item.title)}</strong></td><td data-label="${labels[1]}">${paras(item.polyLayers)}${paras(item.storage)}</td><td data-label="${labels[2]}"><p><b>${programLabel}${colon}</b>${esc(item.program)}</p><p><b>${eraseLabel}${colon}</b>${esc(item.erase)}</p>${paras(item.integration)}<p class="nvm-maturity-limit">${esc(item.limit)}</p>${cite(item.sourceIds)}</td></tr>`).join('')}</tbody></table></section>`;
}

// 專題「來源最後查證」：專題資料內（含成熟度、整合路徑、具名實作）引用的所有來源中，最新的 accessedAt；同時列出有查閱日的來源數。
const topicSourceIds = value => Array.isArray(value) ? value.flatMap(topicSourceIds) : value && typeof value === 'object' ? Object.entries(value).flatMap(([key, child]) => key === 'sourceIds' ? child : topicSourceIds(child)) : [];
function lastVerified(topic) {
  const ids = [...new Set(topicSourceIds(topic))];
  const dates = ids.map(id => sourceMap.get(id)?.accessedAt).filter(Boolean).sort();
  if (!dates.length) return `<p class="nvm-small nvm-last-verified">${isEnglish ? 'No access date is recorded for this topic\'s sources.' : '本專題來源尚無查閱日期紀錄。'}</p>`;
  const date = dates.at(-1), time = `<time datetime="${esc(date)}">${esc(date)}</time>`;
  // 只有一個查閱日時直接寫明；部分來源缺日期時不能說「全部」。
  if (dates[0] === date) return `<p class="nvm-small nvm-last-verified" data-last-verified="${esc(date)}">${dates.length === ids.length
    ? (isEnglish ? `All ${ids.length} cited sources accessed ${time}` : `${ids.length} 筆引用來源皆於 ${time} 查閱`)
    : (isEnglish ? `${dates.length} of ${ids.length} cited sources have an access date, all ${time}` : `引用 ${ids.length} 筆來源，${dates.length} 筆有查閱日期，皆為 ${time}`)}</p>`;
  return `<p class="nvm-small nvm-last-verified" data-last-verified="${esc(date)}">${isEnglish ? `Most recent recorded source access <time datetime="${esc(date)}">${esc(date)}</time> · access dates vary by source · ${dates.length} of ${ids.length} cited sources have an access date` : `來源最近一次查閱紀錄 <time datetime="${esc(date)}">${esc(date)}</time> · 各來源查閱日期不一 · 引用 ${ids.length} 筆來源，${dates.length} 筆有查閱日期`}</p>`;
}

function topicPanel(topic, index) {
  const family = familyFor(topic.id);
  const readingSections = [["storage","狀態存在哪裡","Stored State"],["operations","寫入、反向操作與讀取","Write, Reverse and Read"],["selection","選中、半選與變異","Selection and Variation"],["tradeoffs","優勢所交換的代價","Advantages and Tradeoffs"],["ceilings","四層天花板","Four Layers of Limits"],["fit","適合承擔的資料","Application Fit"],["patents","從專利讀回設計問題","Patent Reading"],["sources","來源與解讀範圍","Sources and Scope"],["quiz","檢查理解","Check Your Understanding"]];
  const referenceOnly = topic.id === 'eeprom';
  return `<article id="topic-${esc(topic.id)}" class="nvm-panel nvm-topic-editorial" data-nvm-panel>
  ${panelHeader(`${isEnglish?'Physics Background':'物理背景'} ${String(index+1).padStart(2,'0')} · ${family.title}`, topic.title, topic.summary)}

  <nav class="nvm-topic-index" aria-label="${isEnglish?'On This Page: '+esc(topic.title):esc(topic.title)+' 閱讀索引'}">${readingSections.map(([id,zh,en],i)=>`<a href="#topic-${esc(topic.id)}-${id}"><span>${String(i+1).padStart(2,'0')}</span><strong>${isEnglish?en:zh}</strong></a>`).join('')}</nav>
${referenceOnly ? `<aside class="nvm-reference-intro"><p>${isEnglish ? 'A standalone EEPROM is a packaged component with a controller and external interface. Use it here to understand the component boundary; the main learning path follows embedded IP cells and their operating mechanisms.' : '獨立式 EEPROM 是帶控制器與外部介面的封裝元件。此處只用它理解元件邊界；主要閱讀路徑放在嵌入式 IP 單元與各自操作機制。'}</p><a href="#ip-neoee">${isEnglish ? 'Continue with NeoEE FN/FN MTP' : '接著看 NeoEE FN／FN MTP'}</a> · <a href="#ip-neomtp">${isEnglish ? 'Compare NeoMTP CHI/FN' : '比較 NeoMTP CHI／FN'}</a></aside>${integrationRoutes(topic)}${lastVerified(topic)}<details class="nvm-reference-body" id="eeprom-reference"><summary>${isEnglish ? 'Optional Reference: Standalone EEPROM Details' : '背景補充：獨立式 EEPROM 詳細資料'}</summary>` : ''}
  <aside class="nvm-topic-evidence"><div>${tag(topic.maturity.stage)}<span class="nvm-meta">${esc(topic.maturity.claim)}</span></div>${cite(topic.maturity.sourceIds)}${referenceOnly ? '' : lastVerified(topic)}
  <p class="nvm-maturity-limit">${esc(topic.maturity.limit)}</p></aside>
${renderRewriteCycle(topic,language,cite)}
${referenceOnly ? '' : integrationRoutes(topic)}
${implementationTable(topic)}
  <section class="nvm-topic-section" id="topic-${esc(topic.id)}-storage"><h3>狀態存在哪裡</h3><div class="nvm-prose">${paras(topic.storage)}</div><figure class="nvm-cell">${bitcellFigure(topic.id,topic.title,language)}<figcaption>原理重畫，非比例剖面或特定產品版圖。${esc(topic.structure)}</figcaption></figure>${isometricFigure(topic.id,language)}</section>
  <section class="nvm-topic-section" id="topic-${esc(topic.id)}-operations"><h3>寫入、反向操作與讀取</h3><div class="nvm-operation" data-operation-widget${topic.eraseCycle ? ' data-complete-cycle' : ''}><div class="nvm-operation-buttons" role="group" aria-label="${esc(topic.title)} 操作選擇">${topic.operations.map((operation,i) => `<button type="button" data-operation-select="${esc(operation.id)}" aria-controls="op-${esc(topic.id)}-${esc(operation.id)}" aria-pressed="${i===0}">${esc(operation.title)}</button>`).join('')}</div>
  ${topic.operations.map((operation,i) => `<div id="op-${esc(topic.id)}-${esc(operation.id)}" data-operation-detail="${esc(operation.id)}"><h4>${esc(operation.title)}</h4>${renderOperationStudy(engineeringOperations.get(topic.id+'-'+operation.id),language)}<details class="nvm-operation-text"${topic.eraseCycle ? ' open' : ''}><summary>${isEnglish?'Read the Full Operation Explanation':'閱讀完整操作解釋'}</summary><dl class="nvm-state-sequence"><div><dt>操作前</dt><dd>${esc(operation.before)}</dd></div><div><dt>施加的刺激</dt><dd>${esc(operation.stimulus)}</dd></div><div><dt>操作後</dt><dd>${esc(operation.after)}</dd></div></dl>${paras(operation.explanation)}</details></div>`).join('')}</div></section>
  <section class="nvm-topic-section" id="topic-${esc(topic.id)}-selection"><h3>選中、半選與變異</h3><div class="nvm-prose"><h4>陣列如何選擇</h4>${paras(topic.selection)}<h4>哪些分布會拉近讀取邊界</h4>${paras(topic.variability)}</div></section>
  <section class="nvm-topic-section" id="topic-${esc(topic.id)}-tradeoffs"><h3>優勢所交換的代價</h3><div class="nvm-two"><article><h4>主要優勢</h4>${bullets(topic.advantages)}</article><article><h4>代價與弱點</h4>${bullets(topic.tradeoffs)}</article></div></section>
  <section class="nvm-topic-section" id="topic-${esc(topic.id)}-ceilings"><h3>四層天花板</h3><p class="nvm-subheading">從單一元件可切換，走到完整系統可靠運作，中間還有四層限制。</p><div class="nvm-four">${[['device','單元：物理與材料'],['array','陣列：選擇與感測'],['process','製程：整合與成本'],['system','系統：可用性與生命週期']].map(([key,title])=>`<article><h4>${title}</h4>${paras(topic.ceilings[key])}</article>`).join('')}</div></section>
  <section class="nvm-topic-section" id="topic-${esc(topic.id)}-fit"><h3>適合承擔的資料</h3><div class="nvm-prose"><h4>適用情境</h4>${paras(topic.fit)}<h4>先排除的誤用</h4>${paras(topic.avoid)}</div></section>
  <section class="nvm-topic-section" id="topic-${esc(topic.id)}-patents"><h3>從專利讀回設計問題</h3><p>以下提供代表性研究入口。優先權日與受讓紀錄依文件書目；實施例與權利項的範圍分開閱讀。</p>${topic.patents.map(patent=>{const study=engineeringPatents.get(patent.id);return study?renderPatentTeaser(study,language):'';}).join('')}</section>
  <section class="nvm-topic-section" id="topic-${esc(topic.id)}-sources"><h3>來源與解讀範圍</h3>${cite(topic.sourceIds)}<p class="nvm-small">原理示意由所列來源綜合整理；性能、量產與專利主張分別綁定其原始文件。未公開的偏壓、材料配方與製程條件，保留為實作缺口。</p></section>
  <section class="nvm-topic-section nvm-quiz" id="topic-${esc(topic.id)}-quiz"><h3>檢查理解</h3><p>${esc(topic.quiz.question)}</p><details><summary>展開推理</summary>${paras(topic.quiz.answer)}</details></section>
${referenceOnly ? '</details>' : ''}
  <nav class="nvm-bottom-nav" aria-label="${isEnglish?'Continue Reading: '+esc(topic.title):esc(topic.title)+' 專題接續'}"><a href="#panorama">${isEnglish?'Return to the IP Cell Overview':'回到 IP 單元主線'}</a><a href="#${index<topics.length-1?'topic-'+topics[index+1].id:'system-array'}">${index<topics.length-1?(isEnglish?'Next: '+esc(topics[index+1].title):'下一題：'+esc(topics[index+1].title)):(isEnglish?'Continue: Arrays and Systems':'接著讀：陣列與系統')}</a></nav>
  </article>`;
}

function historicalComparison(historical) {
  return `<section id="comparison-history" class="nvm-comparison-history nvm-history-editorial"><p class="nvm-kicker">${isEnglish?'HISTORICAL REFERENCE':'歷史資料對照'}</p><h3>${isEnglish?'From 2016 Literature to 2021 Course Table':'從 2016 文獻到 2021 課程表'}</h3>${paras(historical.intro)}
  <nav class="nvm-history-index" aria-label="${isEnglish?'Historical Reference Sections':'歷史資料章節'}"><a href="#comparison-history-table"><span>01</span><strong>${isEnglish?'Explore the Historical Table':'查閱歷史比較表'}</strong><small>${historical.columns.length} ${isEnglish?'technologies':'類技術'} · ${historical.rows.length} ${isEnglish?'metrics':'個指標'}</small></a><a href="#comparison-corrections"><span>02</span><strong>${isEnglish?'Read the Evidence Corrections':'閱讀差異校正'}</strong><small>${historical.corrections.length} ${isEnglish?'corrections with sources':'則校正與來源'}</small></a></nav>
  <details id="comparison-history-table" class="nvm-disclosure nvm-history-disclosure"><summary>${isEnglish?'Historical Table — Course Reference Only':'歷史比較表：僅供課程對照'}</summary><div class="nvm-history-body"><div class="nvm-reference-controls nvm-history-controls"><label>${isEnglish?'Comparison Metric':'比較指標'}<select id="nvm-history-metric" aria-label="${isEnglish?'Filter by comparison metric':'依比較指標篩選'}"><option value="">${isEnglish?'All Metrics':'全部指標'}</option>${historical.rows.map((row,i)=>`<option value="${i}">${esc(row.metric)}</option>`).join('')}</select></label><button type="button" id="nvm-history-reset">${isEnglish?'Show All Metrics':'顯示全部指標'}</button></div><p id="nvm-history-count" class="nvm-reference-count" role="status">${isEnglish?'Historical course values; not current product specifications.':'以下為歷史課程數值，不是現行產品規格。'}</p>
  <details class="nvm-history-notes"><summary>${isEnglish?'Measurement Conditions and Limits':'測量條件與限制'}</summary><div>${historical.rows.map((row,i)=>row.note?`<p data-history-metric="${i}"><strong>${esc(row.metric)}</strong>${esc(row.note)}</p>`:'').join('')}</div></details>
  <div class="nvm-history-matrix"><table class="nvm-table nvm-history-table"><caption>${isEnglish?'Historical course comparison, not current product specifications':'課程截圖的歷史比較，非現行產品規格'}</caption><thead><tr><th scope="col">${isEnglish?'Comparison Metric':'比較項目'}</th>${historical.columns.map(column=>`<th scope="col">${esc(column)}</th>`).join('')}</tr></thead><tbody>${historical.rows.map((row,i)=>`<tr data-history-metric="${i}"><th scope="row">${esc(row.metric)}</th>${row.values.map(value=>`<td>${esc(value)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
  <div class="nvm-history-cards">${historical.columns.map((column,i)=>`<article><h4>${esc(column)}</h4><dl>${historical.rows.map((row,j)=>`<div data-history-metric="${j}"><dt>${esc(row.metric)}</dt><dd>${esc(row.values[i])}</dd></div>`).join('')}</dl></article>`).join('')}</div></div></details>
  <section id="comparison-corrections" class="nvm-corrections"><h3>${isEnglish?'Read the Evidence Corrections':'閱讀差異校正'}</h3>${historical.corrections.map((item,i)=>`<article class="nvm-correction" id="comparison-correction-${i+1}"><div class="nvm-correction-question"><p class="nvm-correction-label"><span>${String(i+1).padStart(2,'0')}</span>${isEnglish?'Claim to Correct':'需校正的說法'}</p><h4>${esc(item.old)}</h4></div><div class="nvm-correction-answer"><h5>${isEnglish?'Updated Interpretation':'更新判讀'}</h5>${paras(item.current)}<div class="nvm-correction-reason"><h5>${isEnglish?'Why It Matters':'差異原因'}</h5>${paras(item.reason)}</div>${cite(item.sourceIds)}<a class="nvm-benchmark-return" href="#comparison-corrections">${isEnglish?'Back to the Corrections':'回到差異校正'} ↑</a></div></article>`).join('')}</section></section>`;
}

function comparisonPanel() {
  const historical = comparison.historicalTable;
  const map = comparison.logicIpMap;
  const logicSection = `<section id="comparison-logic-ip" class="nvm-logic-ip-map"><p class="nvm-kicker">${esc(map.kicker)}</p><h3>${esc(map.title)}</h3>${paras(map.intro)}<p class="nvm-logic-ip-actions"><a href="${esc(map.matrixUrl)}">${esc(map.matrixLabel)}</a><a href="#comparison-history">${esc(map.historyLabel)} <span aria-hidden="true">↓</span></a></p><div class="nvm-logic-ip-groups">${map.groups.map(group=>`<article class="nvm-logic-ip-group"><h4>${esc(group.leaf)}</h4><p class="nvm-small">${esc(group.leafNote)}</p><ul>${group.items.map(item=>`<li><a href="#ip-${esc(item.id)}">${esc(item.name)}</a><span>${esc(item.map)}</span></li>`).join('')}</ul></article>`).join('')}</div><p class="nvm-small">${esc(map.atlasNote)}</p></section>`;
  const extraComparisonLink = isEnglish
    ? '<p class="nvm-lede-action" style="margin-top:12px;"><a class="nvm-action-link" href="technology-comparison.html#sec-ip-comparison-master" style="display:inline-flex; align-items:center; gap:6px; font-weight:600; color:#006f70; text-decoration:none; background:#f1f5f9; padding:6px 14px; border-radius:20px; border:1px solid #cddbdc;"><span>📊</span> <span>Explore Full-Spectrum 11 NVM IP Architectural Decision Master Matrix (13 System Dimensions)</span> <i>&rarr;</i></a></p>'
    : '<p class="nvm-lede-action" style="margin-top:12px;"><a class="nvm-action-link" href="technology-comparison.html#sec-ip-comparison-master" style="display:inline-flex; align-items:center; gap:6px; font-weight:600; color:#006f70; text-decoration:none; background:#f1f5f9; padding:6px 14px; border-radius:20px; border:1px solid #cddbdc;"><span>📊</span> <span>前往查閱「全譜系 11 大 NVM IP 實務決策總表」（13 大系統級整合維度）</span> <i>&rarr;</i></a></p>';
  const compHeaderHtml = panelHeader(isEnglish?'ENGINEERING COMPARISONS':'工程比較與條件',isEnglish?'Compare Implementations, Keep the Conditions':'用相同問題，閱讀不同實作',isEnglish?'Start with a named device, macro or system. Read each value alongside its measurement conditions; these examples do not form a ranking across implementation levels.':'從具名器件、研究巨集或系統開始，將每個數值與測量條件一起閱讀；不同層級的案例不構成效能排名。').replace('</div></header>', `${extraComparisonLink}</div></header>`);
  return `<article id="comparison" class="nvm-panel nvm-comparison-editorial" data-nvm-panel>${compHeaderHtml}
  <nav class="nvm-benchmark-index" aria-label="${isEnglish?'Implementation examples':'實作案例'}">${comparison.benchmarks.map((item,i)=>`<a href="#benchmark-${esc(item.id)}"><span>${String(i+1).padStart(2,'0')}</span><strong>${esc(item.technology)}</strong><small>${esc(item.level)}</small><span aria-hidden="true">↗</span></a>`).join('')}</nav>
  <p class="nvm-comparison-history-link"><a href="#comparison-logic-ip">${esc(map.kicker)} <span aria-hidden="true">↓</span></a><a href="#comparison-history">${esc(map.historyLabel)} <span aria-hidden="true">↓</span></a></p>
  ${logicSection}
  <section class="nvm-benchmark-studies"><h3 class="nvm-benchmark-section-title">${isEnglish?'Six Implementation Case Studies with Preserved Conditions':'六個保留條件的實作案例'}</h3><p>${isEnglish?'The following case studies span production products, research macros, dies, and system-level devices. Values are provided to understand measurement boundaries, not cross-level rankings.':'下列案例分屬成品、研究巨集、晶粒與系統裝置層級。數值用於理解測量邊界，不做跨層級排名。'}</p>${comparison.benchmarks.map((item,i)=>`<article class="nvm-benchmark nvm-benchmark-study" id="benchmark-${esc(item.id)}"><header><span class="nvm-benchmark-number" aria-hidden="true">${String(i+1).padStart(2,'0')}</span><div><p class="nvm-kicker">${esc(item.technology)} · ${esc(item.level)}</p><h3>${esc(item.implementation)}</h3></div></header><div class="nvm-two"><div class="nvm-benchmark-values"><h4>${isEnglish?'Original Values':'原文數值'}</h4>${bullets(item.values)}</div><div class="nvm-benchmark-conditions"><h4>${isEnglish?'Conditions Preserved Together':'必須一起保留的條件'}</h4>${bullets(item.conditions)}</div></div><div class="nvm-lesson"><strong>${isEnglish?'Engineering Interpretation':'工程判讀'}</strong>${esc(item.lesson)}</div>${cite(item.sourceIds)}<a class="nvm-benchmark-return" href="#comparison">${isEnglish?'Back to the Comparison Index':'回到比較索引'} <span aria-hidden="true">↑</span></a></article>`).join('')}</section>
  ${historicalComparison(historical)}</article>`;
}

function foundryStage(item) {
  const labels={
    'FND-M18':isEnglish?'22/16nm in Production; 12/5nm in Development':'22／16nm 量產；12／5nm 開發中',
    'FND-M19':isEnglish?'40/28/22/12nm in Volume Production; 6nm in Development':'40／28／22／12nm 量產；6nm 開發中'
  };
  return labels[item.id]||item.stage;
}
function foundryPanel() {
  const companies = [...new Set(foundry.milestones.map(item => item.foundry))];
  const years=[...new Set(foundry.milestones.map(item=>item.year))].sort((a,b)=>b-a);
  return `<article id="foundry" class="nvm-panel nvm-foundry-editorial" data-nvm-panel>${panelHeader(isEnglish?'FOUNDRY PUBLIC EVIDENCE · '+intro.revision:'晶圓代工公開證據 · '+intro.revision,isEnglish?'MRAM and ReRAM Annual Roadmaps':'MRAM 與 ReRAM 的年度路線圖',isEnglish?'The same node may offer consumer, automotive, high-retention, high-endurance or high-speed variants. Forum announcements and targets are marked completed only after verification against subsequent annual reports, tech pages, or product briefs.':'同一節點可以有消費、車用、高保持、高耐久或高速版本。年度論壇的宣布與目標，透過後續年報、技術頁或產品文件核對後，才更新為已完成狀態。')}
  <dl class="nvm-foundry-coverage"><div><dt>${isEnglish?'Named Milestones':'具名里程碑'}</dt><dd>${foundry.milestones.length}</dd></div><div><dt>${isEnglish?'Foundry Platforms':'晶圓代工平台'}</dt><dd>${companies.length}</dd></div><div><dt>${isEnglish?'Event-Year Groups':'事件年度分組'}</dt><dd>${years.length}</dd></div></dl>
  <aside class="nvm-note">${bullets(foundry.takeaways)}</aside><div class="nvm-filters"><label>${isEnglish?'Filter by Foundry':'選擇晶圓代工公司'}<select id="nvm-foundry-filter" aria-label="${isEnglish?'Filter by foundry company':'依晶圓代工公司篩選'}"><option value="">${isEnglish?'All Foundries':'全部公司'}</option>${companies.map(company=>`<option>${esc(company)}</option>`).join('')}</select></label></div>
  <nav class="nvm-year-index" aria-label="${isEnglish?'Browse Event Years':'依事件年度查閱'}">${years.map(year=>`<a href="#foundry-year-${year}" data-foundry-year-link="${year}">${year}<span>${foundry.milestones.filter(item=>item.year===year).length}</span></a>`).join('')}</nav><p class="nvm-foundry-order">${isEnglish?'Newest event years first. The count shows entries, not shipments or qualification results.':'依事件年度由近至遠排列；數字代表紀錄筆數，不代表出貨量或驗證成果。'}</p>
  <div class="nvm-roadmap nvm-year-roadmap">${years.map(year=>`<section class="nvm-roadmap-year" id="foundry-year-${year}" data-foundry-year="${year}"><h3>${year}</h3><div>${foundry.milestones.filter(item=>item.year===year).map(item=>`<article class="nvm-milestone" id="milestone-${esc(item.id)}" data-foundry="${esc(item.foundry)}"><header><span class="nvm-year">${esc(item.foundry)}</span>${tag(foundryStage(item))}</header><h4>${esc(item.technology)} · ${esc(item.node)}</h4>${paras(item.claim)}<p class="nvm-maturity-limit"><strong>${isEnglish?'Evidence Boundary':'證據邊界'}</strong>${esc(item.limit)}</p>${citeResearch(item.sourceIds)}</article>`).join('')}</div></section>`).join('')}</div>
  <section><h3>各年度論壇資料取得範圍</h3><p>論壇公開主稿未必附上每個 eNVM 巨集的完整圖表。以下逐年交代已取得的資料，完成事件另以年報與產品文件交叉核對。</p>${foundry.annualForumCoverage.map(item=>`<details class="nvm-disclosure"><summary>${esc(item.year)} 年公開論壇與平台資料</summary><div>${paras(item.finding)}${cite([item.tsmcSourceId,item.gfSourceId])}</div></details>`).join('')}</section>
  <section><h3>性能與可靠度條件</h3>${foundry.performanceBoundaries.map(item=>`<article class="nvm-benchmark"><h4>${esc(item.platform)}</h4>${paras(item.values)}${paras(item.conditions)}<p class="nvm-maturity-limit">${esc(item.limit)}</p>${cite(item.sourceIds)}</article>`).join('')}</section>
  <section><h3>閱讀路線圖容易混淆的地方</h3>${foundry.corrections.map(item=>`<details class="nvm-disclosure"><summary>${esc(item.issue)}</summary><div>${paras(item.replacement)}${cite(item.sourceIds)}</div></details>`).join('')}</section></article>`;
}

function systemPanel(system) {
  const prefix='system-'+esc(system.id);
  return `<article id="${prefix}" class="nvm-panel nvm-system-editorial" data-nvm-panel>${panelHeader('整合專題',system.title,system.summary)}
  <nav class="nvm-system-index" id="${prefix}-contents" aria-label="${isEnglish?'Study Sections: '+esc(system.title):esc(system.title)+' 專題章節'}">${system.sections.map((section,i)=>`<a href="#${prefix}-section-${i+1}"><span>${String(i+1).padStart(2,'0')}</span><strong>${esc(section.title)}</strong></a>`).join('')}</nav>
  <div class="nvm-system-evidence-links"><span>${system.sections.length} ${isEnglish?'Reading Sections':'個閱讀章節'}</span><a href="#${prefix}-sources">${isEnglish?'Sources and References':'來源與參考資料'} · ${system.sourceIds.length}</a><a href="#${prefix}-quiz">${isEnglish?'Check Your Understanding':'檢查理解'}</a></div>
  ${system.sections.map((section,i)=>`<section class="nvm-system-section" id="${prefix}-section-${i+1}"><span class="nvm-system-section-number" aria-hidden="true">${String(i+1).padStart(2,'0')}</span><div class="nvm-system-prose"><h3>${esc(section.title)}</h3>${paras(section.body)}<a class="nvm-system-return" href="#${prefix}-contents">${isEnglish?'Back to the Section Index':'回到章節索引'} ↑</a></div></section>`).join('')}
  <section class="nvm-system-end" id="${prefix}-sources"><h3>來源</h3>${cite(system.sourceIds)}</section><section class="nvm-system-end nvm-quiz" id="${prefix}-quiz"><h3>檢查理解</h3><p>${esc(system.quiz.question)}</p><details><summary>展開推理</summary>${paras(system.quiz.answer)}</details></section>
  <nav class="nvm-bottom-nav" aria-label="${isEnglish?'System study navigation: '+esc(system.title):esc(system.title)+' 整合專題導覽'}"><a href="#panorama">${isEnglish?'Back to the Atlas':'回到全景'}</a><a href="#comparison">${isEnglish?'Compare Implementations':'查看有條件的比較'}</a></nav></article>`;
}

const libraryEntries=[
{id:'ip-directory',zh:'IP 單元與操作原理',en:'IP Cells and Operating Principles',descZh:'依 OTP、MTP、eFlash、MRAM、ReRAM 查閱具名 IP 的結構與操作圖。',descEn:'Explore named OTP, MTP, eFlash, MRAM and ReRAM cell structures and operating diagrams.'},
{id:'ip-lineage',zh:'IP 技術沿革與承接關係',en:'IP Technology Lineage',descZh:'追蹤 Kilopass、Sidense、Impinj／Virage 與 Synopsys 的技術及產品。',descEn:'Trace technologies and products across Kilopass, Sidense, Impinj/Virage and Synopsys.'},
{id:'patent-maps',zh:'涵蓋廠商與核心專利地圖全景盤點',en:'Global NVM Vendor Patent Landscape and Portfolios',descZh:`系統性追蹤全球 ${vendorPatentMaps.vendors.length} 家 NVM 領導廠商的核心專利家族、第一性原理權利項解析與晶圓製程相容性。`,descEn:`Systematic tracking of core patent families, first-principles claims, and foundry compatibility across ${vendorPatentMaps.vendors.length} leading NVM IP vendors.`},
{id:'ecosystem',zh:'全球產業與研究地圖',en:'Global Industry and Research Map',descZh:'依技術家族查找主要廠商、研究機構與具名產品。',descEn:'Find leading suppliers, research organizations and named products by technology family.'},
{id:'research',zh:'主要產研路線深度比較',en:'In-Depth Industry and Research Studies',descZh:'深入 Everspin、UMC、Panasonic、IBM 與工研院的實作與證據。',descEn:'Explore Everspin, UMC, Panasonic, IBM and ITRI implementations and evidence.'},
{id:'foundry',zh:'晶圓代工製程與路線圖',en:'Foundry Processes and Roadmaps',descZh:'查看 TSMC／GF／UMC／Samsung／Intel 的嵌入式記憶體整合與公開進度。',descEn:'Follow TSMC, GF, UMC, Samsung and Intel embedded-memory integration and public milestones.'},
{id:'physics-library',zh:'儲存機制與技術家族',en:'Storage Mechanisms and Technology Families',descZh:'查閱十六類物理背景、獨立式元件與進一步閱讀。',descEn:'Browse sixteen device-physics and standalone-component reference topics.'},
{id:'comparison',zh:'技術比較與整合條件',en:'Technology Comparisons and Integration Conditions',descZh:`在相同條件下閱讀數值、歷史表與具名實作案例；${mappedLogicIds.length} 款邏輯製程 IP 對照選型矩陣葉，不改寫 2016／2021 歷史表。`,descEn:`Read figures, historical comparisons and named implementations within their stated conditions. ${mappedLogicIds.length} logic-process IPs map onto selection-matrix leaves; they do not rewrite the 2016/2021 course table.`},
{id:'system-array',zh:'陣列、感測與系統整合',en:'Arrays, Sensing and System Integration',descZh:'從單一位元進一步理解選擇、感測、驗證與持久狀態。',descEn:'Connect one bit to selection, sensing, verification and persistent state.'},
{id:'patents',zh:'專利原圖與來源',en:'Patent Drawings and Sources',descZh:'查閱原始附圖、權利項導讀及文獻來源。',descEn:'Inspect original drawings, claim-reading guides and literature sources.'}
];
const panorama=`<article id="panorama" class="nvm-panel nvm-library-index" data-nvm-panel><header class="nvm-atlas-cover"><div><p class="nvm-kicker">${isEnglish?'NVM · REFERENCE LIBRARY':'NVM · 技術資料庫'}</p><h2 tabindex="-1">${isEnglish?'Browse the Technology Atlas':'瀏覽技術全景'}</h2><div class="nvm-lede">${paras(intro.intro)}</div></div><aside><strong>${String(libraryEntries.length).padStart(2,'0')}</strong><span>${isEnglish?'Reading Sections':'主題閱讀章節'}</span><small>${topics.length} ${isEnglish?'technology studies':'個技術專題'} · ${patents.length} ${isEnglish?'representative patents':'件代表專利'} · ${isEnglish?`patent map ${vendorPatentMaps.totalPatents} publications`:`專利地圖 ${vendorPatentMaps.totalPatents} 件公報`}</small></aside></header><nav class="nvm-library-entries" aria-label="${isEnglish?'Atlas Topics':'全景主題'}">${libraryEntries.map((entry,index)=>`<a href="#${entry.id}"><span>${String(index+1).padStart(2,'0')}</span><div><h3>${esc(isEnglish?entry.en:entry.zh)}</h3><p>${esc(isEnglish?entry.descEn:entry.descZh)}</p></div><span aria-hidden="true">→</span></a>`).join('')}</nav></article>`;
const physicsPanel=`<article id="physics-library" class="nvm-panel nvm-physics-editorial" data-nvm-panel>${panelHeader(isEnglish?'TECHNOLOGY FOUNDATIONS':'技術基礎',isEnglish?'Storage Mechanisms and Technology Families':'儲存機制與技術家族',isEnglish?'Use the reference table to compare stored states, operating paths and implementation conditions. Standalone devices remain background references.':'由背景總表比較儲存狀態、操作路徑與實作條件；獨立式元件保留為背景參考。')}
<details class="nvm-physical-background" id="nvm-physics-overview" open><summary>${isEnglish?'Device-Physics Background, Standalone Components and Further Reading':'物理背景、獨立式元件與延伸閱讀'}</summary>
<aside class="nvm-note">${esc(intro.terminology)}</aside><div class="nvm-axes">${intro.axes.map(axis=>`<article><h3>${esc(axis.title)}</h3>${paras(axis.body)}</article>`).join('')}</div>
<section><h3>${isEnglish?'Sixteen Technologies, One Set of Questions':'十六個技術，同一套問題'}</h3><p>${isEnglish?'Maturity in the table corresponds to verified named implementations; enter a topic to review complete constraints. Search also covers operations, use cases, and source keywords.':'表內成熟度對應已查核的具名實作；進入專題可查看完整限制。搜尋也涵蓋操作、用途與來源關鍵字。'}</p><div class="nvm-filters"><label>${isEnglish?'Search technology or mechanism':'搜尋技術或機制'}<input type="search" id="nvm-search" data-topic-filter placeholder="${isEnglish?'e.g. Magnetization, Tunneling, Ferroelectric, Trim':'例如：磁化、穿隧、鐵電、校準'}" aria-label="${isEnglish?'Search technology or mechanism':'搜尋技術或機制'}"></label><label>${isEnglish?'Storage Physics':'儲存物理'}<select id="nvm-family" data-topic-filter aria-label="${isEnglish?'Filter by storage physics':'依儲存物理篩選'}"><option value="">${isEnglish?'All Families':'全部家族'}</option>${intro.families.map(family=>`<option value="${family.id}">${esc(family.title)}</option>`).join('')}</select></label><label>${isEnglish?'Named Maturity Stage':'具名實作成熟度'}<select id="nvm-stage" data-topic-filter aria-label="${isEnglish?'Filter by named maturity stage':'依具名實作成熟度篩選'}"><option value="">${isEnglish?'All Stages':'全部狀態'}</option>${[...new Set(topics.map(topic=>topic.maturity.stage))].map(stage=>`<option>${esc(stage)}</option>`).join('')}</select></label></div><p id="nvm-count" class="nvm-results" role="status">${isEnglish?topics.length+' technology studies':topics.length+' 個技術專題'}</p>
<table class="nvm-table nvm-tech-table"><caption class="nvm-small">${isEnglish?'Storage physics, named commercial maturity, and key tradeoffs':'儲存物理、具名商用狀態與主要代價'}</caption><thead><tr><th scope="col">${isEnglish?'Technology & Physical Family':'技術與物理家族'}</th><th scope="col">${isEnglish?'Stored State':'儲存狀態'}</th><th scope="col">${isEnglish?'Status & Primary Tradeoffs':'現況與主要取捨'}</th></tr></thead><tbody>${topics.map(topic=>`<tr data-topic-row data-family="${familyFor(topic.id).id}" data-stage="${esc(topic.maturity.stage)}" data-search="${esc(JSON.stringify(topic))}"><td data-label="${isEnglish?'Technology':'技術'}"><a href="#topic-${topic.id}">${esc(topic.title)}</a><p class="nvm-small">${esc(familyFor(topic.id).title)}</p></td><td data-label="${isEnglish?'Stored State':'儲存狀態'}">${esc(topic.storage)}</td><td data-label="${isEnglish?'Status & Primary Tradeoffs':'現況與主要取捨'}">${tag(topic.maturity.stage)}<p>${esc(topic.maturity.claim)}</p><p class="nvm-maturity-limit">${esc(topic.tradeoffs[0])}</p></td></tr>`).join('')}</tbody></table><div class="nvm-empty" id="nvm-empty" hidden><p>${isEnglish?'No topics match the criteria. Shorten your keyword or clear the family and maturity filters.':'沒有符合條件的專題。可縮短關鍵字，或清除家族與成熟度篩選。'}</p><button type="button" id="nvm-reset">${isEnglish?'Clear Filters':'清除篩選'}</button></div></section>
<section><h3>${isEnglish?'Recommended Reading Sequence':'建議閱讀順序'}</h3><ol class="nvm-reading-list">${intro.reading.map(item=>`<li><div><b>${esc(item.title)}</b>${paras(item.body)}</div></li>`).join('')}</ol></section>
<section><h3>${isEnglish?'Review Technologies First, Then Systems':'把技術看完，再看系統'}</h3><div class="nvm-two">${comparison.systems.map(system=>`<article><h4><a href="#system-${esc(system.id)}">${esc(system.title)}</a></h4>${paras(system.summary)}</article>`).join('')}</div></section>
<aside class="nvm-note"><b>${isEnglish?'Current Scope':'本輪範圍'}</b>${paras(intro.scope)}</aside>${cite(['INTRO-COURSE','INTRO-2016','INTRO-IRDS'])}</details></article>`;

const sourcePanel = `<article id="sources" class="nvm-panel nvm-sources-editorial" data-nvm-panel>${panelHeader(isEnglish?'Traceable Sources and Shared Data':'可追溯來源與共用資料',isEnglish?'Every Conclusion Traces Back to Its Evidence':'每一個結論，都能回到它的證據',isEnglish?'This website uses structured topic data as a shared source, including bitcells, operations, ceilings, patents, comparison conditions, and annual records. Subsequent presentations can draw from the same data while preserving sources and limits.':'這個網站以結構化專題資料為共同來源，包含位元單元、操作、天花板、專利、比較條件與年度紀錄。後續簡報可由同一批資料取材，保留來源與限制。')}<div class="nvm-note">${bullets(intro.evidenceRules)}</div><div class="nvm-actions"><a href="data/nvm-knowledge-data.json" download>${isEnglish?'Download Complete Structured Data':'下載完整結構化資料'}</a><a href="data/nvm-technology-topics.md" download>${isEnglish?'Download Complete Topic Text':'下載完整專題文字'}</a></div><p class="nvm-small">${isEnglish?'Research revision: '+intro.revision+'. Categories, sources, maturity, and limitations in data files retain separate fields; layout and selection for formal decks may be arranged separately.':'研究版本：'+intro.revision+'。資料檔的分類、來源、成熟度與限制保留獨立欄位；正式簡報的版面與取材可另外編排。'}</p><div class="nvm-filters nvm-source-filters"><label>${isEnglish?'Search Sources':'搜尋來源'}<input id="nvm-source-search" type="search" placeholder="${isEnglish?'Company, technology, patent, year or source ID':'公司、技術、專利、年份或來源編號'}" aria-label="${isEnglish?'Search sources':'搜尋來源'}"></label><button type="button" id="nvm-source-reset">${isEnglish?'Clear Search':'清除搜尋'}</button></div><p id="nvm-source-count" role="status" class="nvm-results">${sources.length} ${isEnglish?'source records':'筆來源紀錄'}</p><p id="nvm-source-empty" class="nvm-source-empty" role="status" hidden>${isEnglish?'No sources match. Clear the search or use a company, title or source ID.':'沒有符合的來源。請清除搜尋，或改用公司、文獻標題與來源編號。'}</p>${sources.map(source=>`<details class="nvm-disclosure" id="source-${esc(source.id)}" data-source-record><summary><span class="nvm-source-id">${esc(source.id)}</span><span class="nvm-source-title">${esc(source.label)}</span><span class="nvm-source-meta">${esc(source.kind)} · ${esc(sourceDate(source))}</span></summary><div><dl><dt>${isEnglish?'Source Type':'來源類別'}</dt><dd>${esc(source.kind)}</dd><dt>${isEnglish?'Date / Access Baseline':'日期／查閱基準'}</dt><dd>${esc(sourceDate(source))}</dd><dt>${isEnglish?'Locator':'定位'}</dt><dd>${esc(source.locator)}</dd><dt>${isEnglish?'Scope and Limitations':'支持範圍與限制'}</dt><dd>${esc(source.limit)}</dd><dt>${isEnglish?'Original Link':'原始連結'}</dt><dd><a href="${esc(source.url)}" target="_blank" rel="noopener noreferrer">${isEnglish?'Open Original Source':'開啟原始來源'}</a></dd></dl></div></details>`).join('')}</article>`;
const patentPanel = `<article id="patents" class="nvm-panel nvm-patents-editorial" data-nvm-panel>${panelHeader(isEnglish?'Representative Patent Studies':'代表專利導讀',isEnglish?`${patents.length} Patents, Returning to Concrete Design Problems`:`${patents.length} 件專利，回到具體設計問題`,isEnglish?'Review the problem to solve first, then inspect structure, operation and claims. This is a seed research index; full freedom-to-operate and jurisdictional legal analyses remain separate.':'每件先看它要解決的問題，再讀結構、操作與權利項。這裡是種子專利研究索引，未完成全家族法律狀態與自由實施分析。')}<aside class="nvm-note">${isEnglish?'Priority date, publication date and grant date differ. Biases, materials, illustrations and dimensions in a patent belong only to that embodiment; commercial implementations used in production require separate evidence.':'優先權日、公開日與核准日不同。專利中的偏壓、材料、圖例與尺寸只屬於該實施例；專利受讓公司與其量產產品採用的實作，須另有證據連結。'}</aside><div class="nvm-reference-controls nvm-patent-controls"><label>${isEnglish?'Search Patents':'搜尋專利'}<input id="nvm-patent-search" type="search" placeholder="${isEnglish?'Patent ID, design problem or assignee':'專利編號、設計問題或受讓機構'}" aria-label="${isEnglish?'Search patents':'搜尋專利'}"></label><label>${isEnglish?'Technology':'技術專題'}<select id="nvm-patent-topic" aria-label="${isEnglish?'Filter by technology topic':'依技術專題篩選'}"><option value="">${isEnglish?'All Technologies':'全部技術'}</option>${topics.filter(topic=>topic.patents.length).map(topic=>`<option value="${esc(topic.id)}">${esc(topic.title)}</option>`).join('')}</select></label><button id="nvm-patent-reset" type="button">${isEnglish?'Clear Filters':'清除篩選'}</button></div><p class="nvm-reference-count" id="nvm-patent-count" role="status">${patents.length} ${isEnglish?'patent studies':'件研究專利'}</p><p class="nvm-reference-empty" id="nvm-patent-empty" role="status" hidden>${isEnglish?'No matching patents. Clear the filters or try a shorter keyword.':'沒有符合的專利。請清除篩選，或縮短關鍵字。'}</p>${topics.filter(topic=>topic.patents.length).map(topic=>`<section class="nvm-patent-group" data-patent-group="${esc(topic.id)}"><h3>${esc(topic.title)}</h3>${topic.patents.map(patent=>patentDetail(patent,topic)).join('')}</section>`).join('')}</article>`;
const glossaryPanel = `<article id="glossary" class="nvm-panel nvm-glossary-editorial" data-nvm-panel>${panelHeader(isEnglish?'Shared Terminology':'共同語言',isEnglish?'Vocabulary Required for Cross-Technology Comparison':'讀懂跨技術比較需要的詞彙',isEnglish?'Distinguish physical meanings and measurement levels before comparing cost and application bounds.':'先辨別數字的物理意義與測量層級，才能比較其成本與適用範圍。')}<div class="nvm-reference-controls nvm-glossary-controls"><label>${isEnglish?'Search Terms and Definitions':'搜尋術語與定義'}<input id="nvm-glossary-search" type="search" placeholder="${isEnglish?'Term, abbreviation or concept':'術語、縮寫或概念'}" aria-label="${isEnglish?'Search terms and definitions':'搜尋術語與定義'}"></label><button id="nvm-glossary-reset" type="button">${isEnglish?'Clear Search':'清除搜尋'}</button></div><p class="nvm-reference-count" id="nvm-glossary-count" role="status">${comparison.glossary.length} ${isEnglish?'terms':'個詞彙'}</p><p class="nvm-reference-empty" id="nvm-glossary-empty" role="status" hidden>${isEnglish?'No matching terms. Clear the search or try another keyword.':'沒有符合的詞彙。請清除搜尋，或更換關鍵字。'}</p><dl class="nvm-glossary">${comparison.glossary.map((item,i)=>`<div id="glossary-term-${String(i+1).padStart(2,'0')}" data-glossary-record data-reference-search="${esc(item.term+' '+item.definition)}"><dt><span class="nvm-term-number" aria-hidden="true">${String(i+1).padStart(2,'0')}</span><a href="#glossary-term-${String(i+1).padStart(2,'0')}">${esc(item.term)}</a></dt><dd>${esc(item.definition)}</dd></div>`).join('')}</dl></article>`;

let html = `<!doctype html>
<html lang="${isEnglish ? 'en' : 'zh-Hant'}" data-language="${language}" data-content-language="${language}" data-language-en="nvm-technology-atlas.html" data-language-zh="nvm-technology-atlas-zh.html" data-title-en="NVM Technology Atlas · NVM Knowledge Hub" data-title-zh="NVM 技術全景 · NVM 知識中心" data-description-en="An NVM reference library covering named IP cells, technology lineage, foundry integration, device physics, patents and operating diagrams." data-description-zh="NVM 專題資料庫：具名 IP 單元、技術沿革、晶圓代工整合、儲存物理、專利與操作圖解。"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="${esc(isEnglish ? 'An NVM reference library covering named IP cells, technology lineage, foundry integration, device physics, patents and operating diagrams.' : 'NVM 專題資料庫：具名 IP 單元、技術沿革、晶圓代工整合、儲存物理、專利與操作圖解。')}"><meta name="author" content="NVM Knowledge Hub Editorial Board"><meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"><meta name="theme-color" content="#f8fafc"><meta name="color-scheme" content="light"><meta name="apple-mobile-web-app-title" content="NVM Hub"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="default"><title>${esc(intro.title)} · ${isEnglish ? 'NVM Knowledge Hub' : 'NVM 知識中心'}</title><link rel="canonical" href="${isEnglish ? 'https://hub.samhuang68.org/nvm-technology-atlas.html' : 'https://hub.samhuang68.org/nvm-technology-atlas-zh.html'}"><link rel="alternate" type="text/plain" href="llms.txt" title="LLM-friendly text version"><link rel="alternate" hreflang="en" href="https://hub.samhuang68.org/nvm-technology-atlas.html"><link rel="alternate" hreflang="zh-TW" href="https://hub.samhuang68.org/nvm-technology-atlas-zh.html"><link rel="alternate" hreflang="x-default" href="https://hub.samhuang68.org/nvm-technology-atlas.html"><link rel="icon" href="assets/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="assets/apple-touch-icon.png"><link rel="manifest" href="site.webmanifest"><meta property="og:type" content="article"><meta property="og:site_name" content="NVM Knowledge Hub"><meta property="og:url" content="${isEnglish ? 'https://hub.samhuang68.org/nvm-technology-atlas.html' : 'https://hub.samhuang68.org/nvm-technology-atlas-zh.html'}"><meta property="og:title" content="${esc(intro.title)} · NVM Knowledge Hub"><meta property="og:description" content="${esc(isEnglish ? 'An NVM reference library covering named IP cells, technology lineage, foundry integration, device physics, patents and operating diagrams.' : 'NVM 專題資料庫：具名 IP 單元、技術沿革、晶圓代工整合、儲存物理、專利與操作圖解。')}"><meta property="og:locale" content="${isEnglish ? 'en_US' : 'zh_TW'}"><meta property="og:locale:alternate" content="${isEnglish ? 'zh_TW' : 'en_US'}"><meta property="og:image" content="https://hub.samhuang68.org/assets/nvm-state-atlas-hero-r17.webp"><meta property="og:image:type" content="image/webp"><meta property="og:image:alt" content="${isEnglish ? 'NVM Technology Atlas Architecture and Cell Hierarchy Diagram' : 'NVM 技術全景架構與記憶體單元層次圖'}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="675"><meta property="article:published_time" content="2026-08-29T00:00:00+08:00"><meta property="article:modified_time" content="2026-10-08T00:00:00+08:00"><meta property="article:author" content="NVM Knowledge Hub Editorial Board"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(intro.title)} · NVM Knowledge Hub"><meta name="twitter:description" content="${esc(isEnglish ? 'An NVM reference library covering named IP cells, technology lineage, foundry integration, device physics, patents and operating diagrams.' : 'NVM 專題資料庫：具名 IP 單元、技術沿革、晶圓代工整合、儲存物理、專利與操作圖解。')}"><meta name="twitter:image" content="https://hub.samhuang68.org/assets/nvm-state-atlas-hero-r17.webp"><meta name="twitter:image:alt" content="${isEnglish ? 'NVM Technology Atlas Architecture and Cell Hierarchy Diagram' : 'NVM 技術全景架構與記憶體單元層次圖'}"><script type="application/ld+json">{"@context":"https://schema.org","@type":"TechArticle","headline":"${esc(intro.title)} · NVM Knowledge Hub","description":"${esc(isEnglish ? 'An NVM reference library covering named IP cells, technology lineage, foundry integration, device physics, patents and operating diagrams.' : 'NVM 專題資料庫：具名 IP 單元、技術沿革、晶圓代工整合、儲存物理、專利與操作圖解。')}","url":"${isEnglish ? 'https://hub.samhuang68.org/nvm-technology-atlas.html' : 'https://hub.samhuang68.org/nvm-technology-atlas-zh.html'}","image":"https://hub.samhuang68.org/assets/nvm-state-atlas-hero-r17.webp","inLanguage":"${isEnglish ? 'en' : 'zh-TW'}","mainEntityOfPage":{"@type":"WebPage","@id":"${isEnglish ? 'https://hub.samhuang68.org/nvm-technology-atlas.html' : 'https://hub.samhuang68.org/nvm-technology-atlas-zh.html'}"},"author":{"@type":"Organization","name":"NVM Knowledge Hub Editorial Board","url":"https://hub.samhuang68.org/"},"publisher":{"@type":"Organization","name":"NVM Knowledge Hub Editorial Board","url":"https://hub.samhuang68.org/"},"datePublished":"2026-08-29T00:00:00+08:00","dateModified":"2026-10-08T00:00:00+08:00"}</script><script type="application/ld+json">{"@context":"https://schema.org","@type":"FAQPage","mainEntity":[${isEnglish ? `{"@type":"Question","name":"How many non-volatile memory technology families are mapped in this reference atlas?","acceptedAnswer":{"@type":"Answer","text":"The NVM Technology Atlas catalogs ${topics.length} device-physics studies across charge-storage and emerging resistance/polarization memories, citing ${sources.length} traceable sources, ${patents.length} representative patents (${vendorPatentMaps.totalPatents} patents across ${vendorPatentMaps.vendors.length} vendor patent maps), and ${ipCurriculum.units.length} named IP cell studies."}},{"@type":"Question","name":"What distinguishes charge-based from resistance-based eNVM?","acceptedAnswer":{"@type":"Answer","text":"Charge-based memories (Floating Gate, SONOS) store discrete electrons in potential energy wells and typically require high program/erase voltages (>10V) and thicker tunnel oxides. Resistance-based memories (MRAM, ReRAM, PCM) alter magnetic, ionic, or phase states at lower supply rails (commonly 0.8V to 2.5V core/I/O depending on macro and PDK), improving integration into sub-28nm FinFET/GAA nodes."}},{"@type":"Question","name":"Which major foundries offer qualified eMRAM and eRRAM PDKs?","acceptedAnswer":{"@type":"Answer","text":"TSMC reports qualified 22nm/16nm eMRAM and volume 40nm/28nm/22nm/12nm eRRAM (with 12nm/5nm MRAM and 6nm RRAM in development); UMC provides 22nm pMTJ STT-MRAM (Avalanche P-SRAM) and 22ULL/22ULP RRAM platforms; GlobalFoundries manufactures 22FDX FD-SOI eMRAM; Samsung Foundry produces 28FDS FD-SOI eMRAM with extensions to 14LPU and 8LPU FinFET."}}` : `{"@type":"Question","name":"此技術全景圖涵蓋多少種非揮發性記憶體家族？","acceptedAnswer":{"@type":"Answer","text":"本 NVM 技術全景圖涵蓋 ${topics.length} 個電荷儲存與新興阻變／極化記憶體專題，收錄 ${sources.length} 筆可追溯來源、${patents.length} 件代表專利（另含 ${vendorPatentMaps.vendors.length} 家廠商 ${vendorPatentMaps.totalPatents} 件專利地圖）與 ${ipCurriculum.units.length} 款具名 IP 單元研究。"}},{"@type":"Question","name":"電荷儲存型與阻變型 eNVM 的本質差異為何？","acceptedAnswer":{"@type":"Answer","text":"電荷型記憶體（浮閘、SONOS）在位能阱儲存電子，通常需要大於 10V 的高寫入／抹除電壓與較厚穿隧氧化層。阻變型記憶體（MRAM、ReRAM、PCM）以較低供電（依巨集與 PDK 常見 0.8V–2.5V 核心／I/O 電壓）改變磁態、離子分布或晶相，較利於整合至 28nm 以下 FinFET／GAA 節點。"}},{"@type":"Question","name":"哪些主要晶圓代工廠提供量產級 eMRAM 與 eRRAM PDK？","acceptedAnswer":{"@type":"Answer","text":"TSMC 公開 22nm／16nm eMRAM 與 40nm／28nm／22nm／12nm eRRAM 量產（12nm／5nm MRAM 與 6nm RRAM 研發中）；聯電 UMC 提供 22nm pMTJ STT-MRAM（Avalanche P-SRAM）與 22ULL／22ULP RRAM 平台；GlobalFoundries 於 22FDX FD-SOI 量產 eMRAM；Samsung 於 28FDS 量產並延伸至 14LPU 與 8LPU FinFET。"}}`}]}</script><script type="application/ld+json">{"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"NVM Knowledge Hub","item":"https://hub.samhuang68.org/"},{"@type":"ListItem","position":2,"name":"${isEnglish ? 'IP and Processes' : 'IP 與製程'}","item":"https://hub.samhuang68.org/#layer-ip-process"},{"@type":"ListItem","position":3,"name":"${isEnglish ? 'NVM Technology Atlas' : 'NVM 技術全景'}","item":"${isEnglish ? 'https://hub.samhuang68.org/nvm-technology-atlas.html' : 'https://hub.samhuang68.org/nvm-technology-atlas-zh.html'}"}]}</script><link rel="stylesheet" href="nvm-technology-atlas.css?v=20260916-keepout"><link rel="stylesheet" href="章節閱讀導覽.css?v=20261008"><link rel="stylesheet" href="nvm-bitcell-figures.css?v=20260910"><link rel="stylesheet" href="nvm-engineering-diagrams.css?v=20261103-p7"><link rel="stylesheet" href="nvm-ip-cells.css?v=20260910-lineage"><link rel="stylesheet" href="nvm-vendor-patent-maps.css?v=20261102-p4"><link rel="stylesheet" href="nvm-industry-research.css?v=20260910-editorial6"><link rel="stylesheet" href="editorial-reading-ui.css?v=20261102"><script src="site-language.js?v=20261209-theme"></script></head>
<body class="nvm-atlas-page" data-language="${language}" data-pov-contract-id="POV-NVM-WEB-2026-08-29" data-pov-scope-id="POV-NVM-HUB-NEUTRAL-2026-08-29" data-artifact-mode="neutral-editorial" data-accountable-owner-key="sam-huang"><a class="nvm-skip" href="#main-content">${isEnglish ? 'Skip to Main Content' : '跳至主要內容'}</a>
<header class="nvm-header"><a class="brand" href="index.html" aria-label="${isEnglish ? 'NVM Knowledge Hub Home' : 'NVM 知識中心首頁'}"><strong>NVM</strong><span>${isEnglish ? 'Knowledge Hub<br>Physics and Technology Atlas' : '知識中心<br>物理與技術全景'}</span></a><nav id="primaryNav" class="nvm-primary-nav" aria-label="${isEnglish ? 'Knowledge Hub Navigation' : '知識中心導覽'}"><a href="index.html#layer-foundations">${isEnglish?'Technology Foundations':'技術基礎'}</a><a href="index.html#layer-ip-process">${isEnglish?'IP and Processes':'IP 與製程'}</a><a href="index.html#layer-applications">${isEnglish?'Applications and Systems':'應用與系統'}</a><a href="index.html#layer-resources">${isEnglish?'Literature and Tools':'文獻與工具'}</a></nav><div class="nvm-header-actions"><button id="searchTrigger" class="search-trigger" type="button" aria-label="Search the knowledge hub" data-aria-en="Search the knowledge hub" data-aria-zh="搜尋知識中心" aria-haspopup="dialog" aria-controls="searchOverlay" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg><span><span data-lang="en">Search</span><span data-lang="zh">搜尋</span></span><kbd>Ctrl+K</kbd></button><button type="button" id="languageToggle" class="language-toggle" aria-label="${isEnglish ? 'Switch to Traditional Chinese' : '切換為英文'}"><span data-lang-option="en" lang="en">EN</span><i aria-hidden="true">/</i><span data-lang-option="zh" lang="zh-Hant">中文</span></button><button type="button" id="themeToggle" class="theme-toggle" aria-pressed="false" aria-label="${isEnglish ? 'Night reading mode' : '夜間護眼模式'}" data-aria-en="Night reading mode" data-aria-zh="夜間護眼模式"><svg class="theme-icon-night" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg><svg class="theme-icon-day" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg></button><button type="button" id="menuToggle" class="nvm-menu-button" aria-expanded="false" aria-controls="primaryNav" aria-label="${isEnglish ? 'Open menu' : '開啟選單'}" data-aria-en="Open menu" data-aria-zh="開啟選單"><i aria-hidden="true"></i><i aria-hidden="true"></i></button></div></header><nav class="nvm-reading-position" aria-label="${isEnglish ? 'Current chapter and chapter navigation' : '目前章節與前後章導覽'}"><label for="nvm-current-chapter">${isEnglish ? 'Chapter' : '章節'} 1/__NVM_PANEL_COUNT__</label><select id="nvm-current-chapter"></select><button type="button" data-chapter-previous aria-label="${isEnglish ? 'Previous chapter' : '上一章'}" disabled>←</button><button type="button" data-chapter-next aria-label="${isEnglish ? 'Next chapter' : '下一章'}">→</button></nav>
<header class="nvm-library-header"><p class="nvm-kicker">${isEnglish?'NVM KNOWLEDGE HUB · REFERENCE LIBRARY':'NVM 知識中心 · 專題資料庫'}</p><h1>${isEnglish?'NVM Technology Atlas':'NVM 技術全景'}</h1><p>${isEnglish?'IP cell studies, technology lineage, process integration and device-physics references.':'IP 單元原理、技術沿革、製程整合與儲存物理參考。'}</p></header>
<nav class="nvm-breadcrumb" aria-label="${isEnglish ? 'Breadcrumb' : '麵包屑導覽'}"><a href="index.html">${isEnglish ? 'NVM Knowledge Hub' : 'NVM 知識中心'}</a> ${isEnglish ? '/' : '／'} <a href="index.html#layer-ip-process">${isEnglish?'IP and Processes':'IP 與製程'}</a> ${isEnglish ? '/' : '／'} <span>${isEnglish?'NVM Technology Atlas':'NVM 技術全景'}</span></nav>
<div class="nvm-layout"><aside class="nvm-sidebar"><button type="button" class="nvm-contents-button" id="nvm-contents-toggle" aria-expanded="false" aria-controls="nvm-contents">${isEnglish ? 'Choose a Study' : '選擇閱讀主題'} <span aria-hidden="true">${isEnglish ? '+' : '＋'}</span></button><nav id="nvm-contents" aria-label="${isEnglish ? 'Study Contents' : '專題目錄'}"><h2 class="sr-only">${isEnglish?'Atlas Contents':'專題目錄'}</h2><a href="#panorama">${isEnglish?'Technology Atlas Contents':'技術全景目錄'}</a>${renderIPNavigation(ipCurriculum,language)}<a href="#ip-lineage">${isEnglish?'IP Technology Lineage':'IP 技術沿革'}</a><a href="#patent-maps">${isEnglish?'NVM Patent Maps (By Filing Company)':'具名機構核心專利地圖（By Filing Company 分析）'}</a><a href="#ecosystem">${isEnglish?'Global Industry and Research Map':'全球產業與研究地圖'}</a><a href="#research">${isEnglish?'In-Depth Research Studies':'產研深度專題'}</a><a href="#foundry">${isEnglish?'Foundry Processes and Roadmaps':'晶圓代工製程與路線圖'}</a><details class="nvm-background-nav"><summary>${isEnglish?'Storage Mechanisms and Technology Families':'儲存機制與技術家族'}</summary><a href="#physics-library">${isEnglish?'Browse the Physics Reference':'查看物理背景總表'}</a>${intro.families.map(family=>`<h3>${esc(family.title)}</h3>${family.topics.map(id=>`<a class="nvm-topic-link" href="#topic-${id}">${esc(topics.find(topic=>topic.id===id).title)}</a>`).join('')}`).join('')}</details><a href="#comparison">${isEnglish?'Technology Comparisons':'技術比較'}</a><a href="#comparison-logic-ip">${esc(comparison.logicIpMap.kicker)}</a><h3>${isEnglish?'Arrays, Systems, and Evidence':'陣列、系統與證據'}</h3>${comparison.systems.map(system=>`<a href="#system-${esc(system.id)}">${esc(system.title)}</a>`).join('')}<a href="#patents">${isEnglish ? `${patents.length} Representative Patents` : `${patents.length} 件代表專利`}</a><a href="#glossary">${isEnglish ? 'Glossary' : '共同詞彙'}</a><a href="#sources">${isEnglish ? 'Sources and Shared Data' : '來源與資料下載'}</a></nav></aside>
<main class="nvm-main" id="main-content"><noscript><p class="nvm-nojs">${isEnglish ? 'All study text is included in this page. Enable JavaScript for section navigation, filters, and operation controls.' : '此頁已包含全部專題文字。啟用 JavaScript 可使用分頁閱讀、篩選與操作切換。'}</p></noscript>${panorama}${renderIPDirectory(ipCurriculum,language)}${renderIPLineage(ipCurriculum,language,cite)}${renderVendorPatentMaps(vendorPatentMaps,language,cite,discoveryCatalog)}${physicsPanel}${renderIPPanels(ipCurriculum,language,cite)}${comparisonPanel()}${foundryPanel()}${renderLandscape(research,language,citeResearch)}${renderResearch(research,language,citeResearch)}${topics.map(topicPanel).join('')}${comparison.systems.map(systemPanel).join('')}${patentPanel}${glossaryPanel}${sourcePanel}</main></div>
<footer class="nvm-footer"><p>${isEnglish ? 'NVM Knowledge Hub · Public-Source Research · ' + intro.revision : 'NVM 知識中心 · 公開來源研究 · ' + intro.revision}</p><a href="index.html">${isEnglish ? 'Return to the Knowledge Hub' : '返回知識中心'}</a> · <a href="#sources">${isEnglish ? 'View Sources and Shared Data' : '查看來源與共用資料'}</a>${aiMediaNote(pageFile, language)}</footer><script type="module" src="nvm-technology-atlas.js?v=20261105-f1"></script><script type="module" src="nvm-engineering-diagrams.js?v=20261103-p7"></script></body></html>\n`;
// 全頁標題使用標籤語法，不保留句尾標點。
html = html.replace(/<h([1-6])\b[^>]*>[\s\S]*?<\/h\1>/giu, heading => heading.replace(/[。.!?！？](?=(?:[”’"'）)}\]】》]+)?\s*(?:<br\b[^>]*>|<\/(?:span|em|h[1-6])>))/giu,''));
const packageData = { schemaVersion: '1.4', revision: intro.revision, language: isEnglish ? 'en' : 'zh-Hant', classification: 'Public', title: intro.title, intro, topics, comparison, foundry, research, vendorPatentMaps, sources, engineering, ipCurriculum, provenance: { sourceFiles: ['nvm-atlas-intro.json','nvm-charge-topics.json','nvm-emerging-topics.json','nvm-comparison-systems.json','nvm-foundry-roadmap.json','nvm-ip-cells-intro.json','nvm-industry-research.json','nvm-vendor-patent-maps.json'].map(name => name.replace('.json', `${dataSuffix}.json`)), engineeringSources: ['nvm-patent-figures.json', '../scripts/nvm-charge-operation-diagrams.mjs', '../scripts/nvm-emerging-operation-diagrams.mjs', '../scripts/nvm-patent-diagrams.mjs','../scripts/nvm-ememory-ip-diagrams.mjs','../scripts/nvm-emerging-ip-diagrams.mjs','../scripts/nvm-ymc-ip-diagrams.mjs','../scripts/nvm-synopsys-otp-diagrams.mjs','../scripts/nvm-impinj-ip-diagrams.mjs','../scripts/nvm-supplement-ip-diagrams.mjs','../scripts/nvm-vendor-patent-maps-ui.mjs'], reviewScope: isEnglish ? 'Public-source research and instructional review; shared source for future presentations' : '公開來源與教學內容查核；網頁為後續簡報的取材來源' } };
const sourceMarkdown = ids => (ids || []).map(id => `- [${id}：${sourceMap.get(id).label}](${sourceMap.get(id).url})`).join('\n');
let markdown = `# ${intro.title}\n\n研究版本：${intro.revision}\n\n${intro.intro}\n\n${intro.axes.map(axis=>`## ${axis.title}\n\n${axis.body}`).join('\n\n')}\n\n${ipCurriculumMarkdown(ipCurriculum,language,sourceMarkdown)}\n\n${ipLineageMarkdown(ipCurriculum,language,sourceMarkdown)}\n\n${topics.map(topic=>`## ${topic.title}\n\n${topic.summary}${rewriteCycleMarkdown(topic,language,sourceMarkdown)}\n\n成熟度：${topic.maturity.stage}。${topic.maturity.claim}\n\n${topic.maturity.limit}${integrationRoutesMarkdown(topic)}\n\n### 儲存與結構\n\n${topic.storage}\n\n${topic.structure}\n\n### 操作\n\n${topic.operations.map(operation=>`#### ${operation.title}\n\n操作前：${operation.before}\n\n刺激：${operation.stimulus}\n\n操作後：${operation.after}\n\n${operation.explanation}`).join('\n\n')}\n\n### 選擇與變異\n\n${topic.selection}\n\n${topic.variability}\n\n### 優勢與代價\n\n${[...topic.advantages,...topic.tradeoffs].map(item=>'- '+item).join('\n')}\n\n### 四層天花板\n\n${[['device','單元'],['array','陣列'],['process','製程'],['system','系統']].map(([key,label])=>`- ${label}：${topic.ceilings[key]}`).join('\n')}\n\n### 適用與誤用\n\n${topic.fit}\n\n${topic.avoid}\n\n### 專利導讀\n\n${topic.patents.map(patent=>`- [${patent.id}](${patent.url})：${patent.problem}。${patent.mechanism}。權利項導讀：${patent.claimReading}。限制：${patent.limit}`).join('\n')}\n\n### 檢查理解\n\n${topic.quiz.question}\n\n${topic.quiz.answer}\n\n### 來源\n\n${sourceMarkdown([...new Set([...topic.sourceIds,...topic.maturity.sourceIds])])}`).join('\n\n')}\n\n## 晶圓代工年度路線圖\n\n${foundry.milestones.map(item=>`### ${item.year} · ${item.foundry} · ${item.technology} · ${item.node}\n\n${item.stage}：${item.claim}\n\n限制：${item.limit}\n\n${sourceMarkdown(item.sourceIds)}`).join('\n\n')}\n\n## 比較案例\n\n${comparison.benchmarks.map(item=>`### ${item.implementation}\n\n${item.level}\n\n${list(item.values).join('；')}\n\n條件：${list(item.conditions).join('；')}\n\n${item.lesson}\n\n${sourceMarkdown(item.sourceIds)}`).join('\n\n')}\n\n${comparison.systems.map(system=>`## ${system.title}\n\n${system.summary}\n\n${system.sections.map(section=>`### ${section.title}\n\n${section.body}`).join('\n\n')}\n\n${sourceMarkdown(system.sourceIds)}`).join('\n\n')}\n\n## 共同詞彙\n\n${comparison.glossary.map(item=>`- ${item.term}：${item.definition}`).join('\n')}\n\n## 來源紀錄\n\n${sources.map(source=>`- [${source.id}：${source.label}](${source.url})。${source.kind}；${sourceDate(source)}；定位：${source.locator}；限制：${source.limit}`).join('\n')}\n`;
markdown += `

## 歷史課程表與現況修正

${comparison.historicalTable.intro}

| 比較項目 | ${comparison.historicalTable.columns.join(' | ')} |
|---|${comparison.historicalTable.columns.map(()=> '---').join('|')}|
${comparison.historicalTable.rows.map(row=>`| ${row.metric} | ${row.values.join(' | ')} |`).join('\n')}

${comparison.historicalTable.rows.filter(row=>row.note).map(row=>`- ${row.metric}：${row.note}`).join('\n')}

${comparison.historicalTable.corrections.map(item=>`### ${item.old}\n\n${item.current}\n\n${item.reason}\n\n${sourceMarkdown(item.sourceIds)}`).join('\n\n')}

## ${comparison.logicIpMap.title}

${comparison.logicIpMap.intro}

${comparison.logicIpMap.groups.map(group=>`### ${group.leaf}\n\n${group.leafNote}\n\n${group.items.map(item=>`- ${item.name}（#ip-${item.id}）：${item.map}`).join('\n')}`).join('\n\n')}

${comparison.logicIpMap.atlasNote}

## 專利書目與圖號

${patents.map(item=>`### ${item.id}\n\n優先權日：${item.priority}；受讓紀錄：${item.assignee}；代表圖／段落：${item.figures}。`).join('\n\n')}

## 系統理解題

${comparison.systems.map(item=>`### ${item.title}\n\n${item.quiz.question}\n\n${item.quiz.answer}`).join('\n\n')}

## 年度論壇資料取得範圍

${foundry.annualForumCoverage.map(item=>`### ${item.year}\n\n${item.finding}\n\n${sourceMarkdown([item.tsmcSourceId,item.gfSourceId])}`).join('\n\n')}

## 晶圓代工性能條件

${foundry.performanceBoundaries.map(item=>`### ${item.platform}\n\n${item.values}\n\n${item.conditions}\n\n${item.limit}\n\n${sourceMarkdown(item.sourceIds)}`).join('\n\n')}

## 路線圖閱讀修正

${foundry.corrections.map(item=>`### ${item.issue}\n\n${item.replacement}\n\n${sourceMarkdown(item.sourceIds)}`).join('\n\n')}
`;
markdown += `\n\n## ${isEnglish?'Operation State Diagrams':'操作狀態圖'}\n\n${engineering.operations.map(study=>`### ${study.topicId} · ${study.title}\n\n${study.variants.map(variant=>`#### ${variant.title}\n\n${variant.summary||''}\n\n${variant.frames.map((frame,index)=>`${index+1}. **${frame.title}** — ${frame.caption}${frame.state?' '+frame.state:''}${frame.stimulus?' '+frame.stimulus:''}`).join('\n')}\n\n${sourceMarkdown((variant.sources||study.sources).map(source=>source.id))}`).join('\n\n')}`).join('\n\n')}\n\n## ${isEnglish?'Original Patent Drawings and Claim Reading':'專利原始附圖與權利項導讀'}\n\n${engineering.patents.map(study=>`### ${study.id} · ${study.focus}\n\n${study.trace}\n\n${study.figures.map(figure=>`![${study.id} ${figure.label}](../${figure.asset})\n\n[${figure.label} · PDF ${figure.page}](${figure.pdfUrl}#page=${figure.page})`).join('\n\n')}\n\n${study.callouts.map(item=>'- '+item.number+' · '+item.meaning).join('\n')}\n\n${study.claim}\n\n${study.bridge}`).join('\n\n')}\n`;
markdown += researchMarkdown(research,sourceMarkdown)+landscapeMarkdown(research,sourceMarkdown,isEnglish)+vendorPatentMapsMarkdown(vendorPatentMaps,sourceMarkdown,language,discoveryCatalog);
const chineseResearch = isEnglish ? JSON.parse(fs.readFileSync(path.join(root,'data/nvm-industry-research.json'),'utf8')) : research;
const chineseIntro = isEnglish ? JSON.parse(fs.readFileSync(path.join(root,'data/nvm-atlas-intro.json'),'utf8')) : intro;
const chineseTopics = isEnglish ? ['nvm-charge-topics.json','nvm-emerging-topics.json'].flatMap(name=>JSON.parse(fs.readFileSync(path.join(root,'data',name),'utf8')).topics) : topics;
const chineseComparison = isEnglish ? JSON.parse(fs.readFileSync(path.join(root,'data/nvm-comparison-systems.json'),'utf8')) : comparison;
const chineseSystems = chineseComparison.systems;
const chineseIPIndex = isEnglish ? JSON.parse(fs.readFileSync(path.join(root,'data/nvm-ip-cells-intro.json'),'utf8')) : ipIndex;
const chineseVendorPatentMaps = isEnglish ? JSON.parse(fs.readFileSync(path.join(root,'data/nvm-vendor-patent-maps.json'),'utf8')) : vendorPatentMaps;
const englishVendorPatentMaps = isEnglish ? vendorPatentMaps : JSON.parse(fs.readFileSync(path.join(root,'data/nvm-vendor-patent-maps-en.json'),'utf8'));
const searchEntries = [
 {title_zh:chineseIntro.title,title_en:intro.title,url:'nvm-technology-atlas.html',tags:'NVM 全景 物理 比較 bitcell MRAM ReRAM GLOBALFOUNDRIES TSMC'},
 {title_zh:'IP 單元與操作原理',title_en:'IP Cells and Operating Principles',url:'nvm-technology-atlas.html#ip-directory',tags:'IP 單元 目錄 operating principles directory'},
 {title_zh:'IP 技術沿革與產品承接',title_en:'IP Technology Lineage and Product Succession',url:'nvm-technology-atlas.html#ip-lineage',tags:'Synopsys 收購 承接 技術沿革 acquisition lineage Kilopass Sidense Impinj Virage Logic AEON'},
 ...patentMapSearchEntries(chineseVendorPatentMaps,englishVendorPatentMaps),
 {title_zh:'儲存物理專題',title_en:'Device Physics Topics',url:'nvm-technology-atlas.html#nvm-physics-overview',tags:'物理 基礎 儲存 standalone physics background'},
 ...ipCurriculum.units.map(unit=>({title_zh:chineseIPIndex.units.find(item=>item.id===unit.id).title,title_en:unit.title,url:`nvm-technology-atlas.html#ip-${unit.id}`,tags:[unit.vendor,unit.shortTitle,unit.summary,unit.program,unit.reverse,unit.readout,chineseIPIndex.units.find(item=>item.id===unit.id).summary].join(' ')})),
 ...topics.map(topic=>({title_zh:chineseTopics.find(t=>t.id===topic.id).title,title_en:topic.title,url:`nvm-technology-atlas.html#topic-${topic.id}`,tags:[topic.storage,topic.summary,topic.maturity.claim,chineseTopics.find(t=>t.id===topic.id).storage,chineseTopics.find(t=>t.id===topic.id).summary,...(topic.integrationRoutes||[]).flatMap(route=>[route.title,route.provider,route.polyLayers,route.controlTopology]),...topic.sourceIds.map(id=>sourceMap.get(id)?.label||''),...topic.patents.map(p=>p.id)].join(' ')})),
 ...comparison.systems.map(system=>({title_zh:chineseSystems.find(s=>s.id===system.id).title,title_en:system.title,url:`nvm-technology-atlas.html#system-${system.id}`,tags:system.summary})),
 ...research.landscape.map(r=>({title_zh:chineseResearch.landscape.find(c=>c.id===r.id).name+' · '+r.technology,title_en:r.name+' · '+r.technology,url:'nvm-technology-atlas.html#company-'+r.id,tags:[r.name,r.technology,r.claim,r.search,chineseResearch.landscape.find(c=>c.id===r.id).claim].join(' ')})),
 ...research.profiles.map(p=>({title_zh:chineseResearch.profiles.find(c=>c.id===p.id).title,title_en:p.title,url:'nvm-technology-atlas.html#research-'+p.id,tags:p.name+' '+p.summary})),
 {title_zh:'全球 NVM 產業與研究地圖',title_en:'Global NVM Industry and Research Map',url:'nvm-technology-atlas.html#ecosystem',tags:'Everspin Samsung Intel MRAM ReRAM PCM FeRAM FeFET 產業 研究 工研院'},
 {title_zh:'TSMC／GF／UMC／Samsung／Intel 年度路線圖',title_en:'TSMC / GF / UMC / Samsung / Intel Roadmap',url:'nvm-technology-atlas.html#foundry',tags:'GLOBALFOUNDRIES TSMC UMC Samsung Intel eMRAM ReRAM RRAM eNVM roadmap 22FDX 12LP AutoPro150 28FDS 14LPU 8LPU 22FFL'},
 {title_zh:'歷史總表與有條件比較',title_en:'Historical and Current Comparisons',url:'nvm-technology-atlas.html#comparison',tags:'2016 2021 2026 比較 能量 耐久 保持 延遲 endurance retention latency energy Actt TwinBit Floadia CFX Attopsemi SST I-fuse ZA ZT G1 G2 SuperFlash LogicFlash'},
 {title_zh:chineseComparison.logicIpMap.title,title_en:isEnglish?comparison.logicIpMap.title:chineseComparison.logicIpMap.title,url:'nvm-technology-atlas.html#comparison-logic-ip',tags:'Actt TwinBit Floadia CFX Attopsemi SST I-fuse ZA ZT G1 G2 SuperFlash LogicFlash 選型矩陣 具名 IP'}
];
html = formatAtlasHtml(html,language);
markdown = formatAtlasMarkdown(markdown,language);
// 頁首的搜尋按鈕與章節導覽列直接寫在 HTML，載入後不再插入而把內容往下推；章節數取實際的 data-nvm-panel，選項仍由 nvm-technology-atlas.js 填入。
html = html.replace('__NVM_PANEL_COUNT__', String(html.match(/\sdata-nvm-panel(?=[\s>])/g).length));
html = applySharedStyles(html, pageFile);
const separated = splitAtlasDiagrams(html, language);
const outputs = [[pageFile,separated.html],...separated.outputs,[`data/nvm-knowledge-data${dataSuffix}.json`,JSON.stringify(packageData,null,2)+'\n'],[`data/nvm-technology-topics${dataSuffix}.md`,markdown]];
if(isEnglish) outputs.push(['llms-full.txt',syncPatentReferenceCorpus(fs.readFileSync(path.join(root,'llms-full.txt'),'utf8'),markdown)]);
if(isEnglish) outputs.push(['data/nvm-search-index.js','window.NVMTopicIndex = '+JSON.stringify(searchEntries,null,2)+';\n']);
for (const [file,bytes] of outputs) {
  const target = path.join(root,file);
  if (check) {
    if (!fs.existsSync(target) || fs.readFileSync(target,'utf8') !== bytes) throw new Error(`衍生檔未同步：${file}`);
  } else { fs.mkdirSync(path.dirname(target),{recursive:true}); fs.writeFileSync(target,bytes,'utf8'); }
}
const contentHash = crypto.createHash('sha256').update(serialized).digest('hex');
console.log(`通過：${topics.length} 個技術、${comparison.systems.length} 個整合專題、${patents.length} 件專利、${sources.length} 筆來源、${foundry.milestones.length} 筆路線圖；${check?'衍生內容一致':'已完成靜態網頁與資料匯出'}；內容雜湊 ${contentHash}`);
