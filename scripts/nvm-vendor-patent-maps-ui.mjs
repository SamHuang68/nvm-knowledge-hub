import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {isReissueGrant, reissueBibliographyRows} from './nvm-reissue-bibliography.mjs';
import {historicalAttributionRows, validatePublicationIdentity} from './nvm-historical-attribution.mjs';
import {renderPatentDiscovery, patentDiscoveryMarkdown} from './nvm-patent-discovery-ui.mjs';
import {publicationBibliographyRows} from './nvm-publication-bibliography.mjs';
import {validateFamilyTopology, renderFamilyTopology, familyTopologyMarkdown} from './nvm-patent-family-topology.mjs';
import { validateMetadataRecord, rejectSyntheticPublicationEvidence, validateDossierSourceContract } from './patent-builder-helper.mjs';
import { mapFold } from './nvm-map-fold.mjs';
import { validateCandidateAdjudication, renderCandidateAdjudication, candidateAdjudicationMarkdown } from './nvm-candidate-adjudication.mjs';

const patentFiguresPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../data/nvm-patent-figures.json');
const figurePatentIds = (() => {
  try {
    const figuresData = JSON.parse(fs.readFileSync(patentFiguresPath, 'utf8'));
    return new Set((figuresData.patents || []).map(item => item.id).filter(Boolean));
  } catch {
    return new Set();
  }
})();

/**
 * @fileoverview NVM 廠商核心專利地圖 UI 渲染器 (Vendor Patent Maps UI Renderer)
 * 嚴格遵循 Patent Map 定義：以專利申請機構 (By Filing Company / Assignee) 為主體展開分析，
 * 扁平化架構杜絕多層過度嵌套，直觀呈現公司專利佈局、第一性原理獨立權利項 (Claim 1) 邊界、
 * 晶圓製程相容性與商用產品承接脈絡。
 */

const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const paragraphs = value => (Array.isArray(value) ? value : [value]).filter(Boolean).flatMap(text => String(text).split(/\n\s*\n/u)).map(text => `<p>${esc(text)}</p>`).join('');
// Candidate text is never interpreted as Markdown, HTML or source links.
const plainMarkdown = value => esc(value).replace(/[\\`*_\[\]{}()#!|+~.\-]/gu, character => `&#${character.codePointAt(0)};`).replace(/\r?\n/gu, ' ');
const recordKey = p => `${p.jurisdiction || p.id.slice(0, 2)}:${p.id}`;
const metadataOnly = p => p.recordStatus === 'source-verified' && p.tier === 2;
const metadataVendorOnly = vendor => vendor.recordScope === 'publication-metadata';
const metadataFamilyOnly = family => family.recordScope === 'publication-metadata';
const neutralPublicationFamilies = {
  'macronix-nvm-publications-family': {vendorId:'macronix', technologyType:'NVM'},
  'impinj-nvm-publications-family': {vendorId:'impinj-aeon', technologyType:'NVM'},
  'adesto-nvm-publications-family': {vendorId:'adesto', technologyType:'NVM'},
  'everspin-mram-publications-family': {vendorId:'everspin', technologyType:'MRAM'},
  'everspin-nvm-publications-family': {vendorId:'everspin', technologyType:'NVM'},
  'ememory-nvm-publications-family': {vendorId:'ememory', technologyType:'NVM'},
  'attopsemi-nvm-publications-family': {vendorId:'attopsemi', technologyType:'NVM'},
  'floadia-nvm-publications-family': {vendorId:'floadia', technologyType:'NVM'},
  'crossbar-reram-publications-family': {vendorId:'crossbar', technologyType:'ReRAM'},
  'nantero-nram-publications-family': {vendorId:'nantero', technologyType:'NRAM'},
  'nantero-nvm-publications-family': {vendorId:'nantero', technologyType:'NVM'},
  'kilopass-nvm-publications-family': {vendorId:'kilopass', technologyType:'NVM'},
  'sidense-nvm-publications-family': {vendorId:'sidense', technologyType:'NVM'},
  'sst-nvm-publications-family': {vendorId:'sst', technologyType:'NVM'}
};
const knownOrUnknown = (value,en) => typeof value === 'string' && value.trim() ? value : (en ? 'Unknown / not reviewed' : '未知／未核對');
const evidenceTier = p => {
  if (p.recordStatus === 'source-verified') return p.claimReview ? 'claim-reviewed' : 'metadata-verified';
  return p.metadataReview ? 'legacy-front-verified' : 'legacy-unverified';
};
const sourceStateLabel = (p, en) => {
  const tier = evidenceTier(p);
  if (tier === 'claim-reviewed') return en ? 'Claim 1 text reviewed · Tier 2' : 'Claim 1 原文已導讀・Tier 2';
  if (tier === 'metadata-verified') return en ? 'Source-verified publication metadata · Tier 2' : '公報 metadata 來源已核對・Tier 2';
  if (tier === 'legacy-front-verified') return en ? 'Legacy dossier · front-page verified' : '歷史案卷・首頁書目已核對';
  return en ? 'Legacy record · not reverified' : '歷史紀錄・未重新核實';
};
// 歷史案卷的技術說明：共用說明或未對照者標示，已重讀者寫出日期。
export const summaryReviewLabel = (p, en) => ['needs-reread', 'shared-template'].includes(p.summaryReviewStatus)
  ? (en ? 'Summary not checked against the patent text' : '技術說明未逐件對照原文')
  : p.summaryReviewedOn ? (en ? `Summary checked against claim 1 on ${p.summaryReviewedOn}` : `技術說明已對照權利項 1（${p.summaryReviewedOn}）`) : '';
const summaryReviewHtml = (p, en) => {
  const label = summaryReviewLabel(p, en);
  return label ? ` <span class="${p.summaryReviewedOn ? 'nvm-evidence-tier-badge nvm-tier-claim-reviewed' : 'nvm-reread-badge'}">${esc(label)}</span>` : '';
};
const summaryReviewMarkdown = (p, en) => summaryReviewLabel(p, en) ? ` · ${summaryReviewLabel(p, en)}` : '';
const sharedSummaryNote = en => en
  ? 'This text is shared by a group of similar patents. Claim 1 of this patent has not been read individually; read the original publication before relying on it.'
  : '本段是同類專利共用的說明，尚未逐件閱讀這件專利的權利項 1；引用前請先看原公報。';
const sourceBadgesHtml = (p, en) => {
  const tier = evidenceTier(p);
  return `<p class="nvm-map-source-badges" data-map-source-state="${esc(p.recordStatus || 'baseline-legacy')}" data-map-evidence-tier="${esc(tier)}"><span class="nvm-evidence-tier-badge nvm-tier-${esc(tier)}">${esc(sourceStateLabel(p, en))}</span>${summaryReviewHtml(p, en)}</p>`;
};
function claimReviewNoteText(p, en) {
  if (typeof p.claimReviewNote === 'string' && p.claimReviewNote.trim()) return p.claimReviewNote.trim();
  if (p.claimReviewNote && typeof p.claimReviewNote === 'object') {
    const localized = p.claimReviewNote[en ? 'en' : 'zh'];
    if (typeof localized === 'string' && localized.trim()) return localized.trim();
  }
  if (p.claim1Status === 'glyph-unresolved') {
    return en
      ? 'Claim 1 text review withheld: a material formula glyph in printed Claim 1 could not be resolved unambiguously from the source PDF.'
      : 'Claim 1 原文導讀暫緩：公報印刷本 Claim 1 中有材料公式字形尚待無歧義辨識。';
  }
  return '';
}
function claimReviewNoteHtml(p, en) {
  const note = claimReviewNoteText(p, en);
  if (!note) return '';
  return `<aside class="nvm-map-status-note" data-claim-review-note><strong>${en ? 'Claim 1 Review Status' : 'Claim 1 導讀狀態'}</strong><p>${esc(note)}</p></aside>`;
}
const recordFold = (p, en, body) => mapFold('record', `<span class="sr-only">${esc(p.id)} </span>${en ? 'Reading guide and sources' : '導讀與來源'}`, body);
const vendorFold = (vendor, en, body) => {
  const total = vendor.families.reduce((sum, family) => sum + family.patents.length, 0);
  const groups = vendor.families.length;
  return mapFold('vendor', `<span class="sr-only">${esc(vendor.shortName)} </span>${en ? `Dossier: ${total} ${total === 1 ? 'publication' : 'publications'} · ${groups} technology ${groups === 1 ? 'portfolio' : 'portfolios'}` : `案卷內容：${total} 筆公報・${groups} 個技術組合`}<span data-map-fold-match></span>`, body);
};
function recordActionsHtml(p, family, en) {
  const figureLink = figurePatentIds.has(p.id)
    ? `<a class="nvm-map-action-link" href="#patent-${esc(p.id)}">${en ? 'Original Figure Study' : '專利原圖導讀'}</a>`
    : '';
  const copyLabel = en ? `Copy dossier link for ${p.id}` : `複製 ${p.id} 案卷連結`;
  return `<div class="nvm-map-record-actions"><a data-map-return href="#nvm-map-heading">${en ? 'Back to map search' : '返回地圖搜尋'}</a><a class="nvm-map-action-link" href="#nvm-entity-nav">${en ? 'Company nav' : '廠商導覽'}</a>${figureLink}<button type="button" class="nvm-map-copy-link" data-map-copy-link="vendor-patent-${esc(family.id)}-${esc(p.id)}" aria-label="${esc(copyLabel)}">${en ? 'Copy link' : '複製連結'}</button><span class="nvm-map-copy-status" role="status" aria-live="polite"></span></div>`;
}
const historicalStatsNote = en => en
  ? 'Company statistics and profile notes are historical entries awaiting a new source review. Publication metadata verification does not verify company totals or present ownership.'
  : '公司統計與背景筆記為歷史收錄，待重新核對來源。公報 metadata 核對不代表公司總量或目前所有權已核實。';

function disclosureText(value, field) {
  if (typeof value !== 'string' || !value.trim()) throw new Error(`Company disclosure text missing: ${field}`);
}
function disclosureDate(value, field, nullable = false, partial = false) {
  if (nullable && value === null) return;
  if (typeof value !== 'string' || !(partial ? /^\d{4}(?:-\d{2}(?:-\d{2})?)?$/u : /^\d{4}-\d{2}-\d{2}$/u).test(value)) throw new Error(`Invalid disclosure date: ${field}`);
  const full = value.length === 4 ? `${value}-01-01` : value.length === 7 ? `${value}-01` : value;
  const parsed = new Date(`${full}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0,10) !== full) throw new Error(`Invalid disclosure calendar date: ${field}`);
}
function disclosureHref(value) {
  if (typeof value !== 'string' || /[\u0000-\u0020\u007f]/u.test(value)) throw new Error('Disclosure URL contains whitespace or controls');
  let url;
  try { url = new URL(value); } catch { throw new Error('Invalid company disclosure URL'); }
  if (url.protocol !== 'https:' || url.username || url.password) throw new Error('Company disclosure URL must use HTTPS without credentials');
  // Encode Markdown link delimiters as well as escaping the HTML attribute.
  return url.href.replace(/[()<>"'`\\]/gu, character=>`%${character.codePointAt(0).toString(16).toUpperCase()}`);
}
function validateCompanyDisclosures(manifest) {
  if (manifest == null) return;
  if (manifest.schemaVersion !== '1.0' || manifest.aggregationAllowed !== false || manifest.coverageDenominator !== null || !Array.isArray(manifest.companies) || !manifest.companies.length) throw new Error('Invalid company disclosure manifest or aggregation policy');
  disclosureDate(manifest.reviewedOn,'reviewedOn');
  disclosureText(manifest.purpose,'purpose');
  disclosureText(manifest.countPolicy?.textZh,'countPolicy.textZh');
  disclosureText(manifest.countPolicy?.textEn,'countPolicy.textEn');
  const ids = new Set();
  const metric = (item,field) => {
    if (item === null) return;
    if (!item || !Number.isSafeInteger(item.value) || item.value < 0 || !['eq','gt','plus'].includes(item.operator)) throw new Error(`Invalid disclosure count: ${field}`);
    disclosureText(item.unit,`${field}.unit`);
  };
  for (const company of manifest.companies) {
    if (!/^[a-z][a-z0-9-]*$/u.test(company.companyId || '') || ids.has(company.companyId)) throw new Error('Missing or duplicate company disclosure ID');
    ids.add(company.companyId);
    for (const key of ['name','sourceTitle','countBasis','textZh','textEn']) disclosureText(company[key],key);
    disclosureText(company.qualification?.zh,'qualification.zh');
    disclosureText(company.qualification?.en,'qualification.en');
    disclosureHref(company.sourceUrl);
    disclosureDate(company.accessedOn,'accessedOn');
    disclosureDate(company.sourcePublishedOn,'sourcePublishedOn',true,true);
    disclosureDate(company.asOf,'asOf',true,true);
    if (company.accessedOn > manifest.reviewedOn) throw new Error('Disclosure access date is later than the manifest review');
    if (typeof company.historical !== 'boolean' || !['company-reported','company-reported-undefined-scope','company-reported-qualitative','no-supported-total-located','historical-transaction-disclosure'].includes(company.status)) throw new Error('Invalid disclosure status');
    if (company.jurisdiction !== null) disclosureText(company.jurisdiction,'jurisdiction');
    for (const key of ['issued','pending','combined']) metric(company[key],key);
    if (company.evidenceBasis != null) disclosureText(company.evidenceBasis,'evidenceBasis');
    if (company.reportPeriod != null) disclosureDate(company.reportPeriod,'reportPeriod',false,true);
    if (company.jurisdictionBreakdown != null) {
      if (!Array.isArray(company.jurisdictionBreakdown)) throw new Error('Invalid disclosure jurisdiction breakdown');
      const jurisdictions = new Set();
      for (const item of company.jurisdictionBreakdown) {
        if (!/^[A-Z]{2}$/u.test(item.jurisdiction || '') || jurisdictions.has(item.jurisdiction)) throw new Error('Invalid or duplicate disclosure jurisdiction');
        jurisdictions.add(item.jurisdiction);
        metric(item.issued,'jurisdictionBreakdown.issued');
      }
    }
  }
}
function disclosureDates(company,en) {
  const unknown = en ? 'Not disclosed' : '未揭露';
  return [
    `${en ? 'Source published' : '來源發布'}: ${company.sourcePublishedOn ?? unknown}`,
    `${en ? 'Statistical cutoff' : '統計截止'}: ${company.asOf ?? unknown}`,
    `${en ? 'Accessed' : '查閱'}: ${company.accessedOn}`
  ];
}
function companyDisclosuresHtml(data,en) {
  const manifest = data.companyDisclosures;
  if (!manifest) return '';
  const headings = en ? ['Company / disclosed scope','Company disclosure','Source dates','Qualification','Source'] : ['公司／揭露範圍','公司揭露內容','來源日期','口徑與限制','來源'];
  return `<section id="nvm-company-disclosures" class="nvm-map-evidence"><h3>${en ? 'Company Disclosures · Definitions and Dates' : '公司官方資料揭露・口徑與日期對照'}</h3><p>${esc(en ? manifest.countPolicy.textEn : manifest.countPolicy.textZh)}</p>${mapFold('reference',en?`Disclosures and sources: ${manifest.companies.length} companies`:`揭露內容與來源：${manifest.companies.length} 家公司`,`<p>${en ? 'Reviewed' : '本輪核對日期'}: ${esc(manifest.reviewedOn)}</p><div class="nvm-map-matrix-wrap" role="region" tabindex="0" aria-label="${headings.join(' / ')}"><table class="nvm-map-matrix"><caption>${en ? 'Source-dated disclosures, separate from the publication inventory' : '有來源日期的公司揭露，與本站公報收錄分開呈現'}</caption><thead><tr>${headings.map(label=>`<th scope="col">${label}</th>`).join('')}</tr></thead><tbody>${manifest.companies.map(company=>`<tr><th scope="row">${esc(company.name)}${company.historical ? `<br><small>${en ? 'Historical disclosure' : '歷史揭露'}</small>` : ''}</th><td>${esc(en ? company.textEn : company.textZh)}</td><td>${disclosureDates(company,en).map(esc).join('<br>')}</td><td>${esc(en ? company.qualification.en : company.qualification.zh)}${company.evidenceBasis ? `<p>${esc(company.evidenceBasis)}</p>` : ''}</td><td><a href="${esc(disclosureHref(company.sourceUrl))}" target="_blank" rel="noopener noreferrer">${esc(company.sourceTitle)}</a></td></tr>`).join('')}</tbody></table></div>`)}</section>`;
}
function companyDisclosuresMarkdown(data,en) {
  const manifest = data.companyDisclosures;
  if (!manifest) return '';
  const headings = en ? ['Company / disclosed scope','Company disclosure','Source dates','Qualification','Source'] : ['公司／揭露範圍','公司揭露內容','來源日期','口徑與限制','來源'];
  return `### ${en ? 'Company Disclosures · Definitions and Dates' : '公司官方資料揭露・口徑與日期對照'}\n\n${plainMarkdown(en ? manifest.countPolicy.textEn : manifest.countPolicy.textZh)}\n\n${en ? 'Reviewed' : '本輪核對日期'}: ${manifest.reviewedOn}\n\n| ${headings.join(' | ')} |\n|---|---|---|---|---|\n${manifest.companies.map(company=>`| ${plainMarkdown(company.name)}${company.historical ? `<br>${en ? 'Historical disclosure' : '歷史揭露'}` : ''} | ${plainMarkdown(en ? company.textEn : company.textZh)} | ${disclosureDates(company,en).map(plainMarkdown).join('<br>')} | ${plainMarkdown(en ? company.qualification.en : company.qualification.zh)}${company.evidenceBasis ? '<br>'+plainMarkdown(company.evidenceBasis) : ''} | [${plainMarkdown(company.sourceTitle)}](${disclosureHref(company.sourceUrl)}) |`).join('\n')}\n\n`;
}

export function patentMapSourceCounts(data) {
  const records = [...new Map(data.vendors.flatMap(v => v.families.flatMap(f => f.patents)).map(p => [recordKey(p), p])).values()];
  return {
    legacy: records.filter(p => p.recordStatus !== 'source-verified').length,
    legacyFrontVerified: records.filter(p => p.recordStatus !== 'source-verified' && p.metadataReview != null).length,
    legacyUnverified: records.filter(p => p.recordStatus !== 'source-verified' && p.metadataReview == null).length,
    verifiedGrants: records.filter(p => p.recordStatus === 'source-verified' && p.publicationType === 'grant').length,
    verifiedApplications: records.filter(p => p.recordStatus === 'source-verified' && p.publicationType === 'application').length,
    claimReviewed: records.filter(p => p.recordStatus === 'source-verified' && p.claimReview != null).length,
    metadataOnly: records.filter(p => p.recordStatus === 'source-verified' && p.claimReview == null).length,
    candidates: (data.candidateRecords || []).filter(c => c.resolution == null).length,
    publications: records.length
  };
}

// Shared by the full atlas build and its bounded patent-map artifact update.
// Candidates contribute only an aggregate count, never draft IDs or evidence.
export function patentMapSearchEntries(zh, en) {
  validateVendorPatentMaps(zh);
  validateVendorPatentMaps(en);
  const localeShape = data => data.vendors.map(v => ({id:v.id, recordScope:v.recordScope, families:v.families.map(f => ({id:f.id, patents:f.patents.map(p => ({id:p.id, recordStatus:p.recordStatus, tier:p.tier, publicationType:p.publicationType})).sort((a,b)=>a.id.localeCompare(b.id))})).sort((a,b)=>a.id.localeCompare(b.id))})).sort((a,b)=>a.id.localeCompare(b.id));
  if (JSON.stringify(localeShape(zh)) !== JSON.stringify(localeShape(en)) || JSON.stringify(patentMapSourceCounts(zh)) !== JSON.stringify(patentMapSourceCounts(en))) throw new Error('Patent-map search requires matching bilingual publication states');
  const base = 'nvm-patent-maps.html#';
  const counts = patentMapSourceCounts(en);
  const summary = `歷史紀錄 ${counts.legacy} legacy records; 已核對授權公報 ${counts.verifiedGrants} source-verified grant publications; 已核對申請公開公報 ${counts.verifiedApplications} source-verified application publications; 隔離原候選 ${counts.candidates} quarantined original candidates`;
  const recordTags = records => records.flatMap(p => [p.id,p.applicationNumber,p.originalTitle,p.title,p.assignee,p.recordStatus || 'baseline-legacy']).filter(Boolean).join(' ');
  const countRecords = records => new Set(records.map(recordKey)).size;
  const entries = [
    {title_zh:'NVM 廠商公報收錄矩陣・來源狀態分列',title_en:'NVM Company Publication Inventory · Source States',url:base+'vendor-patent-matrix',tags:`專利矩陣 patent matrix ${summary}`},
    {title_zh:'具名機構專利地圖・歷史案卷與已核對公報',title_en:'NVM Patent Maps · Legacy Records and Verified Publications',url:base+'patent-maps',tags:`專利地圖 patent map company IP lineage ${summary}`}
  ];
  for (const vendor of en.vendors) {
    const zhVendor = zh.vendors.find(v => v.id === vendor.id);
    const records = vendor.families.flatMap(f => f.patents);
    const zhRecords = zhVendor.families.flatMap(f => f.patents);
    const count = countRecords(records);
    entries.push({
      title_zh:`${zhVendor.name} (${zhVendor.shortName}) · ${count} 份收錄公報`,
      title_en:`${vendor.name} (${vendor.shortName}) · ${count} Publication Records`,
      url:base+'vendor-'+vendor.id,
      tags:[zhVendor.name,zhVendor.shortName,vendor.name,vendor.shortName,'歷史技術沿革 historical IP lineage; current ownership unverified',...sourceCountEntries({vendors:[vendor],candidateRecords:[]},true).map(([label,value])=>`${label} ${value}`),recordTags(records),recordTags(zhRecords)].join(' ')
    });
  }
  for (const vendor of en.vendors) {
    const zhVendor = zh.vendors.find(v => v.id === vendor.id);
    for (const family of vendor.families) {
      const zhFamily = zhVendor.families.find(f => f.id === family.id);
      const count = countRecords(family.patents);
      entries.push({
        title_zh:`${zhFamily.name} · ${count} 份收錄公報`,
        title_en:`${family.name} · ${count} Publication Records`,
        url:base+'family-'+family.id,
        tags:[zhFamily.name,family.name,zhFamily.technologyType,family.technologyType,vendor.shortName,'技術分組 technology grouping; not a legal patent family',recordTags(family.patents),recordTags(zhFamily.patents)].join(' ')
      });
    }
  }
  if (new Set(entries.map(entry=>entry.url)).size !== entries.length) throw new Error('Duplicate patent-map search URL');
  return entries;
}
function sourceCountEntries(data, en) {
  const counts = patentMapSourceCounts(data);
  return [
    [en ? 'Distinct publications' : '不同公報總數', counts.publications],
    [en ? 'Claim 1 text reviewed · Tier 2' : 'Claim 1 原文已導讀・Tier 2', counts.claimReviewed],
    [en ? 'Source-verified metadata only · Tier 2' : '公報 metadata 來源已核對・Tier 2', counts.metadataOnly],
    [en ? 'Legacy dossier · front-page verified' : '歷史案卷・首頁書目已核對', counts.legacyFrontVerified],
    [en ? 'Legacy record · not reverified' : '歷史紀錄・未重新核實', counts.legacyUnverified],
    [en ? 'Source-verified grant publications' : '來源已核對的授權公報', counts.verifiedGrants],
    [en ? 'Source-verified application publications' : '來源已核對的申請公開公報', counts.verifiedApplications],
    [en ? 'Quarantined original candidates' : '隔離原候選', counts.candidates]
  ];
}
function sourceCountsHtml(data, en) {
  return `<section class="nvm-map-evidence" data-map-source-counts><h3>${en ? 'Publication Sources and Coverage' : '公報來源與收錄範圍'}</h3><dl>${sourceCountEntries(data,en).map(([label,count])=>`<div><dt>${label}</dt><dd>${count}</dd></div>`).join('')}</dl><p>${en ? 'Counts use distinct publication numbers. They are not active rights, pending applications or patent families. Candidate material is excluded from the map and source-verified totals.' : '按不同公報號去重；不是有效權利數、待審申請案數或專利家族數。候選內容不列入正式地圖與已核實數量。'}</p><p>${historicalStatsNote(en)}</p></section>`;
}
function candidateSummaryHtml(data, en) {
  if (data.candidateAdjudication != null) return renderCandidateAdjudication(data, en ? 'en' : 'zh');
  const candidates = (data.candidateRecords || []).filter(c => c.resolution == null);
  if (!candidates.length) return '';
  return `<section class="nvm-map-evidence" id="nvm-map-candidates"><h3>${en ? 'Quarantined Candidate Inventory · Classification Unavailable' : '隔離候選清單・尚未提供判定分類'} (${candidates.length})</h3><p>${en ? 'Original grouping is retained for research; it does not establish ownership. Original claims and source links are quarantined.' : '保留原分組供研究追查，不代表所有權；原始分析與來源連結已隔離。'}</p><details><summary>${en ? 'Show publication numbers and original groups' : '查看公報號與原分組'}</summary><ul>${candidates.map(c=>`<li>${esc(c.originalRecord.id)} · ${esc(c.vendorId)} / ${esc(c.familyId)} · ${en ? 'Quarantined · classification unavailable' : '隔離・尚未提供判定分類'}</li>`).join('')}</ul></details></section>`;
}
function candidateSummaryMarkdown(data, en) {
  if (data.candidateAdjudication != null) return candidateAdjudicationMarkdown(data, en ? 'en' : 'zh');
  const candidates = (data.candidateRecords || []).filter(c => c.resolution == null);
  if (!candidates.length) return '';
  return `### ${en ? 'Quarantined Candidate Inventory · Classification Unavailable' : '隔離候選清單・尚未提供判定分類'} (${candidates.length})\n\n${en ? 'Original grouping only; ownership, claims and source links are not verified.' : '僅保留原分組；所有權、權利項與來源連結尚未核實。'}\n\n${candidates.map(c=>`- ${plainMarkdown(c.originalRecord.id)} · ${plainMarkdown(c.vendorId)} / ${plainMarkdown(c.familyId)} · ${en ? 'Quarantined · classification unavailable' : '隔離・尚未提供判定分類'}`).join('\n')}\n\n`;
}

function validateTieredRecords(data) {
  if (!Array.isArray(data.candidateRecords)) throw new Error('schema 2.0 requires candidateRecords');
  const records = new Map();
  const groups = new Set();
  for (const vendor of data.vendors) for (const family of vendor.families || []) {
    groups.add(`${vendor.id}/${family.id}`);
    for (const p of family.patents || []) {
      if (!p.id || !['baseline-legacy', 'source-verified'].includes(p.recordStatus) || !p.origin?.cohort || !p.origin.sourceRef) throw new Error('Formal records need explicit source state and origin');
      if (p.recordStatus === 'baseline-legacy' && ![1,2].includes(p.tier)) throw new Error('Legacy tier is missing');
      const previous = records.get(p.id);
      if (previous && JSON.stringify(previous) !== JSON.stringify(p)) throw new Error(`Conflicting duplicate publication: ${p.id}`);
      records.set(p.id, p);
    }
  }
  const candidates = new Set();
  for (const c of data.candidateRecords) {
    const id = c.originalRecord?.id;
    if (c.recordStatus !== 'unverified-candidate' || c.tier !== 2 || typeof id !== 'string' || !/^[A-Z]{2}\d+[A-Z]\d?$/u.test(id) || !c.origin?.cohort || !c.origin.sourceRef || !c.reason || !groups.has(`${c.vendorId}/${c.familyId}`)) throw new Error('Candidate wrapper or original grouping is incomplete');
    if (candidates.has(id)) throw new Error(`Duplicate candidate: ${id}`);
    candidates.add(id);
    if (c.resolution == null) {
      if (records.has(id)) throw new Error(`Unresolved candidate also appears in formal records: ${id}`);
    } else {
      const resolvedId = c.resolution.publishedId;
      const resolved =
        typeof resolvedId === 'string' &&
        /^[A-Z]{2}\d+[A-Z]\d?$/u.test(resolvedId) &&
        resolvedId.replace(/[A-Z]\d?$/u, '') === id.replace(/[A-Z]\d?$/u, '')
          ? records.get(resolvedId)
          : null;
      if ((resolvedId !== id && records.has(id)) || resolved?.recordStatus !== 'source-verified' || c.resolution.artifactSha256 !== resolved.frontPageSource?.pdfSHA256 || c.resolution.reviewedOn !== resolved.metadataReview?.reviewedOn) {
        throw new Error(`Candidate resolution does not match a source-verified record: ${id}`);
      }
    }
  }
}

function metadataRows(p, en) {
  const unknown = en ? 'Unknown / not checked' : '未知／未核對';
  return [
    [en ? 'Application number' : '申請號', p.applicationNumber],
    [en ? 'Original publication title' : '公報原文標題', p.originalTitle],
    [en ? 'Jurisdiction / kind code' : '法域／種類碼', `${p.jurisdiction} / ${p.kindCode}`],
    [en ? 'Publication type / date' : '公報種類／日期', `${isReissueGrant(p) ? (en ? 'Reissue grant' : '重發授權公報') : p.publicationType === 'grant' ? (en ? 'Grant' : '授權公報') : (en ? 'Application publication' : '申請公開公報')} / ${p.publicationDate}`],
    [p.identityRole === 'applicant' ? (en ? 'Applicant on publication' : '公報列載申請人') : (en ? 'Assignee on publication' : '公報列載受讓人'), p.identityRole === 'inventor' ? (en ? 'Not listed; front page identifies inventors under (76)' : '未列受讓人；首頁以 (76) 列出發明人') : p.assignee],
    [en ? 'Inventors' : '發明人', p.inventors ?? unknown],
    [en ? 'Earliest stated priority date' : '最早列載優先權日', p.priorityDate ?? unknown],
    ...publicationBibliographyRows(p,en),
    ...reissueBibliographyRows(p,en),
    ...historicalAttributionRows(p,en),
    [en ? 'Legal status / term / international family' : '法律狀態／期限／國際同族', unknown],
    [en ? 'PDF fetched / metadata reviewed' : 'PDF 取得日／metadata 核對日', `${p.sourceIntegrity.fetchedOn} / ${p.metadataReview.reviewedOn}`],
    [en ? 'PDF SHA256' : 'PDF SHA256', p.frontPageSource.pdfSHA256],
    ...(p.attributionNote ? [[en ? 'Historical grouping note' : '歷史分組說明', p.attributionNote]] : [])
  ];
}

function metadataScopeNote(p,en,markdown=false) {
  if (p.claimReview) return en ? 'Publication metadata checked; a separate Claim 1 text review follows. Current ownership remains unverified.' : '公報書目已核對；下列另附 Claim 1 原文導讀。現有所有權仍未核實。';
  return en ? (markdown ? 'Publication metadata only; claim analysis and current ownership are not established.' : 'Publication metadata only. Claim analysis and current ownership have not been established.') : '僅核對公報 metadata；尚未完成權利項分析與現有所有權核對。';
}
function claimReviewHtml(p,en) {
  const r=p.claimReview;
  if (!r) return '';
  const language=en?'en':'zh', c=r.content[language], s=r.source;
  const sections=[[en?'Dependent claims':'從屬權利項',c.dependentClaimBoundary],[en?'Specification boundary':'說明書證據界線',c.specificationBoundary],[en?'Not established':'尚未核實',c.unknowns]];
  return `<section class="nvm-map-status-note" data-claim-review><h6>${en?'Claim 1 · Printed-Text Review':'Claim 1・公報原文導讀'}</h6><p>${esc(c.summary)}</p><ol>${c.limitations.map(text=>`<li>${esc(text)}</li>`).join('')}</ol><p><a href="${esc(s.url)}#page=${s.page}" target="_blank" rel="noopener noreferrer">${en?'Official PDF':'官方公報 PDF'} · ${en?'page':'頁'} ${s.page}, ${en?'printed column':'印刷欄'} ${s.printedColumn}</a> · ${en?'Reviewed':'核對日'} ${esc(r.reviewedOn)}</p><h6>${en?'Figure alignment':'附圖對照'}</h6><ul>${r.figureAlignment.map(f=>`<li><a href="${esc(s.url)}#page=${f.page}" target="_blank" rel="noopener noreferrer">Fig. ${f.figure} · ${en?'page':'頁'} ${f.page}</a> — ${esc(f.note[language])} (${en?'discussion':'說明'}: ${en?'page':'頁'} ${f.discussionPage}, ${en?'column':'欄'} ${f.discussionColumn})</li>`).join('')}</ul><dl>${sections.map(([label,text])=>`<div><dt>${label}</dt><dd>${esc(text)}</dd></div>`).join('')}</dl></section>`;
}
function claimReviewMarkdown(p,en) {
  const r=p.claimReview;
  if (!r) return '';
  const language=en?'en':'zh', c=r.content[language], s=r.source;
  let md=`**${en?'Claim 1 · Printed-Text Review':'Claim 1・公報原文導讀'}**\n\n${plainMarkdown(c.summary)}\n\n`;
  md+=c.limitations.map((text,index)=>`${index+1}. ${plainMarkdown(text)}`).join('\n')+'\n\n';
  md+=`[${en?'Official PDF':'官方公報 PDF'} · ${en?'page':'頁'} ${s.page}, ${en?'printed column':'印刷欄'} ${s.printedColumn}](${s.url}#page=${s.page}) · ${en?'Reviewed':'核對日'} ${r.reviewedOn}\n\n`;
  md+=r.figureAlignment.map(f=>`- [Fig. ${f.figure} · ${en?'page':'頁'} ${f.page}](${s.url}#page=${f.page}) — ${plainMarkdown(f.note[language])} (${en?'discussion':'說明'}: ${en?'page':'頁'} ${f.discussionPage}, ${en?'column':'欄'} ${f.discussionColumn})`).join('\n')+'\n\n';
  for (const [label,text] of [[en?'Dependent claims':'從屬權利項',c.dependentClaimBoundary],[en?'Specification boundary':'說明書證據界線',c.specificationBoundary],[en?'Not established':'尚未核實',c.unknowns]]) md+=`- **${label}**: ${plainMarkdown(text)}\n\n`;
  return md;
}

// level：卡片標題層級，直接放在群組標題（h4）下時用 5。
function renderMetadataRecord(p, family, vendor, en, level = 6) {
  const language = en ? 'en' : 'zh';
  const tier = evidenceTier(p);
  const pubtype = p.publicationType || 'grant';
  const claimContent = p.claimReview?.content?.[language];
  const categoryTerms = en ? [p.patentCategoryEn, p.generationEn] : [p.patentCategory, p.patentCategoryEn, p.generation, p.generationEn];
  const search = [
    vendor.name, vendor.shortName, family.name, family.technologyType,
    p.id, ...(p.correctedFrom ? [p.correctedFrom.id] : []),
    p.applicationNumber, p.title, p.originalTitle, p.assignee, p.inventors,
    claimContent?.summary, ...(claimContent?.limitations || []),
    ...categoryTerms
  ].filter(Boolean).join(' ').normalize('NFKC').toLocaleLowerCase();
  const statusValue = p.legalStatus || 'unverified';
  const cardStatusClass = statusValue === 'unverified' ? 'nvm-card-unverified' : statusValue === 'active' ? 'nvm-card-active' : 'nvm-card-expired';
  return `<div data-map-record data-map-status="${esc(statusValue)}" data-map-source-state="${esc(p.recordStatus || 'source-verified')}" data-map-evidence-tier="${esc(tier)}" data-map-pubtype="${esc(pubtype)}" data-map-priority="${esc(p.priorityDate || '')}" data-map-pubdate="${esc(p.publicationDate || p.grantDate || '')}" data-map-id="${esc(p.id)}" data-map-search="${esc(search)}" class="nvm-vendor-patent-card ${cardStatusClass} nvm-card-tier-${esc(tier)}" id="vendor-patent-${esc(family.id)}-${esc(p.id)}"><div class="nvm-patent-card-head"><h${level} class="nvm-patent-card-title" tabindex="-1"><a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${esc(p.id)}</a> · ${esc(p.title)}</h${level}></div>${sourceBadgesHtml(p,en)}<p>${metadataScopeNote(p,en)}</p>${recordFold(p,en,`<dl class="nvm-patent-card-body">${metadataRows(p,en).map(([label,value])=>`<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>${correctionHtml(p,en,family)}${attributionHtml(p,en)}${claimReviewHtml(p,en)}${claimReviewNoteHtml(p,en)}${recordActionsHtml(p,family,en)}`)}</div>`;
}
function metadataMarkdown(p, en) {
  const claimNote = claimReviewNoteText(p, en);
  return `##### [${p.id}](${p.url}) · ${plainMarkdown(p.title)}\n\n${sourceStateLabel(p,en)}${summaryReviewMarkdown(p,en)}\n\n${metadataScopeNote(p,en,true)}\n\n${metadataRows(p,en).map(([label,value])=>`- **${label}**: ${plainMarkdown(value)}`).join('\n')}\n\n${correctionMarkdown(p,en)}\n\n${p.attributionReview ? sourcedNoteMarkdown(p.attributionReview,en,Boolean(p.historicalAttribution))+'\n\n' : ''}${claimReviewMarkdown(p,en)}${claimNote ? `> **${en ? 'Claim 1 Review Status' : 'Claim 1 導讀狀態'}**: ${plainMarkdown(claimNote)}\n\n` : ''}`;
}

function metadataVendorHtml(vendor,en) {
  return `<section id="vendor-${esc(vendor.id)}" data-map-vendor="${esc(vendor.id)}" class="nvm-vendor-study nvm-patent-dossier" tabindex="-1"><header class="nvm-vendor-profile-header"><h3>${esc(vendor.name)} (${esc(vendor.shortName)})</h3></header>${vendorFold(vendor,en,`<p>${en ? 'Publication metadata collection. Company history, personnel, portfolio totals and current ownership have not been reviewed.' : '公報書目收錄；公司沿革、人員、資產總量與現有所有權尚未核對。'}</p><p>${en ? 'Headquarters / business model' : '總部／商業模式'}: ${esc(knownOrUnknown(vendor.headquarters,en))} / ${esc(knownOrUnknown(vendor.businessModel,en))}</p>${vendor.attributionNote ? `<p>${esc(vendor.attributionNote)}</p>` : ''}${vendor.families.map(family=>metadataFamilyOnly(family) ? metadataFamilyHtml(family,vendor,en) : `<section class="nvm-patent-portfolio-group" id="family-${esc(family.id)}" data-map-family data-map-technology="${patentMapTechnology(family)}"><header class="nvm-portfolio-group-header"><h4>${esc(family.name)} (${esc(family.technologyType)})</h4></header><p>${esc(family.summary)}</p><div class="nvm-patent-cards-stack">${family.patents.map(p=>renderMetadataRecord(p,family,vendor,en,5)).join('')}</div></section>`).join('')}`)}</section>`;
}
function metadataVendorMarkdown(vendor,en) {
  let md = `### ${plainMarkdown(vendor.name)} (${plainMarkdown(vendor.shortName)})\n\n${en ? 'Publication metadata collection. Company history, personnel, portfolio totals and current ownership have not been reviewed.' : '公報書目收錄；公司沿革、人員、資產總量與現有所有權尚未核對。'}\n\n`;
  md += `- **${en ? 'Headquarters / business model' : '總部／商業模式'}**: ${plainMarkdown(knownOrUnknown(vendor.headquarters,en))} / ${plainMarkdown(knownOrUnknown(vendor.businessModel,en))}\n\n`;
  if (vendor.attributionNote) md += `${plainMarkdown(vendor.attributionNote)}\n\n`;
  for (const family of vendor.families) {
    if (metadataFamilyOnly(family)) { md += metadataFamilyMarkdown(family,en); continue; }
    md += `#### ${plainMarkdown(family.name)} (${plainMarkdown(family.technologyType)})\n\n${plainMarkdown(family.summary)}\n\n`;
    for (const p of family.patents) md += metadataMarkdown(p,en);
  }
  return md;
}

// 分類只引用既有技術組合 ID；新增組合必須明確分類，不能靜默猜測。
export const patentMapTechnologies = {
  otp: {label: 'OTP', families: ['neobit-family', 'neofuse-family', 'kilopass-xpm-family', 'kilopass-secretcode-family', 'sidense-1tfuse-family', 'attopsemi-ifuse-family', 'ymc-otp-fuse-family', 'cfx-gox-otp-family']},
  mtp: {label: 'MTP', families: ['neoee-family', 'neomtp-family', 'ymc-mtp-family', 'aeon-fnfn-family', 'nscore-spacer-family', 'floadia-zt-family']},
  eflash: {label: 'eFlash', families: ['floadia-g1g2-family', 'sst-superflash-family', 'macronix-flash-family']},
  mram: {label: 'MRAM', families: ['everspin-toggle-family', 'everspin-stt-family', 'spinmem-mram-family', 'everspin-mram-publications-family']},
  reram: {label: 'ReRAM', families: ['weebit-oxram-family', 'crossbar-reram-family', 'adesto-cbram-family', 'crossbar-reram-publications-family']},
  nram: {label: 'NRAM', families: ['nantero-nram-family', 'nantero-nram-publications-family']},
  security: {label: 'PUF / RoT', families: ['neopuf-family', 'pufsecurity-rot-family']},
  nvm: {label: 'NVM (general)', families: ['ememory-nvm-publications-family', 'everspin-nvm-publications-family', 'nantero-nvm-publications-family', 'sst-nvm-publications-family', 'attopsemi-nvm-publications-family', 'floadia-nvm-publications-family', 'kilopass-nvm-publications-family', 'sidense-nvm-publications-family', 'adesto-nvm-publications-family', 'macronix-nvm-publications-family', 'impinj-nvm-publications-family']}
};
export function patentMapTechnology(family) {
  const key = Object.keys(patentMapTechnologies).find(key => patentMapTechnologies[key].families.includes(family.id));
  if (!key) throw new Error(`技術組合尚未分類：${family.id}`);
  return key;
}
const recordedStatus = (status, en) => status === 'active'
  ? (en ? 'Listed active in index' : '索引標示有效') : status === 'expired'
  ? (en ? 'Expired (index or computed)' : '屆滿（索引標示或推算）') : (en ? 'Needs verification' : '待核對');
// 單一公報寫出狀態來源：索引查閱日，或依首頁推算。
const patentStatus = (p, en) => {
  if (p.termBasis === 'front-page-computation') return en ? 'Computed as expired' : '依首頁推算已屆滿';
  if (!p.reviewedOn || p.legalStatus === 'unverified') return recordedStatus(p.legalStatus, en);
  return p.legalStatus === 'active'
    ? (en ? `Listed active in index, ${p.reviewedOn}` : `${p.reviewedOn} 索引標示有效`)
    : (en ? `Listed expired in index, ${p.reviewedOn}` : `${p.reviewedOn} 索引標示屆滿`);
};
const evidenceNote = en => en
  ? 'Status comes from the Google Patents index on the date shown; some entries are computed as expired from the publication front page. Neither is a current legal determination. Expiration of one patent does not establish freedom to operate: jurisdiction, related rights, claim scope, maintenance and term adjustments require case-specific review.'
  : '狀態取自標示日期當天的 Google Patents 索引，部分依公報首頁推算為已屆滿；兩者都不是即時法律查證。單一專利屆滿不能直接判定可自由實施；仍須按司法管轄地、相關權利、權利項、維持費與期間調整逐案核對。';
const evidenceLinks = en => `<a href="https://www.uspto.gov/patents/basics/essentials" target="_blank" rel="noopener noreferrer">${en ? 'USPTO: scope of patent rights' : 'USPTO：專利權範圍'}</a> · <a href="https://www.uspto.gov/patents/laws/patent-term-calculator" target="_blank" rel="noopener noreferrer">${en ? 'Patent term calculation' : '專利期間計算'}</a>`;

function renderMapExplorer(data, en) {
  const entries = Object.entries(patentMapTechnologies).filter(([key]) => key !== 'nvm' || data.vendors.some(v => v.families.some(f => patentMapTechnology(f) === key)));
  return `<section class="nvm-map-explorer" aria-labelledby="nvm-map-heading">
    <header><p class="nvm-kicker">${en ? '01 · FIND → COMPARE → READ' : '01 · 查找 → 比較 → 讀案卷'}</p><h3 id="nvm-map-heading">${en ? 'Explore the Patent Map' : '探索專利地圖'}</h3><p>${en ? 'Search a publication number, company, product or mechanism. Combine filters to narrow the dossiers below.' : '以公報號、廠商、產品或物理機制查找，搭配篩選縮小下方案卷範圍。'}</p></header>
    <form class="nvm-map-controls" role="search" aria-label="${en ? 'Search patent map' : '搜尋專利地圖'}" data-map-controls hidden>
      <label for="nvm-map-query">${en ? 'Search the map' : '搜尋地圖'}<input id="nvm-map-query" type="search" placeholder="${en ? 'e.g. US6678190B2, NeoBit, tunneling' : '例如 US6678190B2、NeoBit、穿隧'}" autocomplete="off" aria-controls="nvm-map-results nvm-map-dossiers" aria-label="${en ? 'Search patent map' : '搜尋專利地圖'}"></label>
      <label for="nvm-map-company">${en ? 'Company / IP lineage' : '廠商／IP 沿革'}<select id="nvm-map-company" aria-label="${en ? 'Filter by company or IP lineage' : '依廠商或 IP 沿革篩選'}"><option value="">${en ? 'All companies / lineages' : '全部廠商／沿革'}</option>${data.vendors.map(v=>`<option value="${esc(v.id)}">${esc(v.shortName)}</option>`).join('')}</select></label>
      <label for="nvm-map-technology">${en ? 'Technology' : '技術分類'}<select id="nvm-map-technology" aria-label="${en ? 'Filter by technology' : '依技術分類篩選'}"><option value="">${en ? 'All technologies' : '全部技術'}</option>${entries.map(([key,value]) => `<option value="${key}">${value.label}</option>`).join('')}</select></label>
      <label for="nvm-map-status">${en ? 'Recorded status' : '收錄狀態'}<select id="nvm-map-status" aria-label="${en ? 'Filter by recorded status' : '依收錄狀態篩選'}"><option value="">${en ? 'All statuses' : '全部狀態'}</option><option value="active">${recordedStatus('active',en)}</option><option value="expired">${recordedStatus('expired',en)}</option><option value="unverified">${recordedStatus('unverified',en)}</option></select></label>
      <label for="nvm-map-tier">${en ? 'Evidence tier' : '證據層級'}<select id="nvm-map-tier" aria-label="${en ? 'Filter by evidence tier' : '依證據層級篩選'}"><option value="">${en ? 'All evidence tiers' : '全部證據層級'}</option><option value="claim-reviewed">${en ? 'Claim 1 reviewed' : 'Claim 1 原文已導讀'}</option><option value="metadata-verified">${en ? 'Metadata verified only' : '僅公報 metadata 核對'}</option><option value="legacy-front-verified">${en ? 'Legacy · front-page verified' : '歷史案卷・首頁已核對'}</option><option value="legacy-unverified">${en ? 'Legacy · unverified' : '歷史紀錄・未重新核實'}</option></select></label>
      <label for="nvm-map-pubtype">${en ? 'Publication type' : '公報種類'}<select id="nvm-map-pubtype" aria-label="${en ? 'Filter by publication type' : '依公報種類篩選'}"><option value="">${en ? 'All types' : '全部公報種類'}</option><option value="grant">${en ? 'Grant' : '授權公報'}</option><option value="application">${en ? 'Application' : '申請公開公報'}</option></select></label>
      <label for="nvm-map-sort">${en ? 'Result order' : '結果排序'}<select id="nvm-map-sort" aria-label="${en ? 'Sort matching results' : '排列符合結果'}"><option value="">${en ? 'Default grouping' : '預設分組'}</option><option value="priority-desc">${en ? 'Priority date (newest)' : '優先權日（新到舊）'}</option><option value="priority-asc">${en ? 'Priority date (oldest)' : '優先權日（舊到新）'}</option><option value="pubdate-desc">${en ? 'Publication date (newest)' : '公報日（新到舊）'}</option><option value="id-asc">${en ? 'Publication ID (A–Z)' : '公報號（A–Z）'}</option></select></label>
      <button type="reset">${en ? 'Reset filters' : '清除篩選'}</button>
    </form>
    <p id="nvm-map-count" role="status" aria-live="polite" aria-atomic="true"></p>
    <div class="nvm-map-matrix-wrap" role="region" tabindex="0" aria-label="${en ? 'Company and technology matrix; scroll horizontally on small screens' : '廠商與技術矩陣；窄螢幕可橫向捲動'}"><table class="nvm-map-matrix"><caption>${en ? 'Company × technology · counts are curated records, not portfolio size. Select a cell to read its first matching portfolio.' : '廠商 × 技術；數字為收錄紀錄數，非廠商專利總量。選取數字可前往首個符合的技術組合。'}</caption><thead><tr><th scope="col">${en ? 'Company / IP lineage' : '廠商／IP 沿革'}</th>${entries.map(([,value])=>`<th scope="col">${value.label}</th>`).join('')}<th scope="col">${en ? 'Records' : '紀錄'}</th></tr></thead><tbody>${data.vendors.map(v=>`<tr data-map-vendor-row="${esc(v.id)}"><th scope="row"><a href="#vendor-${esc(v.id)}">${esc(v.shortName)}</a></th>${entries.map(([key,value])=>{
      const families = v.families.filter(f=>patentMapTechnology(f)===key);
      const count = families.reduce((sum,f)=>sum+f.patents.length,0);
      return `<td data-map-cell="${key}" data-label="${esc(value.label)}">${count ? `<a href="#family-${esc(families[0].id)}" aria-label="${esc(v.shortName)} · ${value.label} · ${count} ${en?'records':'筆紀錄'}">${count}</a>` : '<span aria-label="'+(en?'Not covered':'未收錄')+'">—</span>'}</td>`;
    }).join('')}<td data-map-row-total data-label="${en ? 'Total Records' : '總收錄'}">${v.families.reduce((sum,f)=>sum+f.patents.length,0)}</td></tr>`).join('')}</tbody></table></div>
    
    <div class="nvm-map-summary-matrix-wrap" id="vendor-patent-matrix" role="region" tabindex="0" aria-label="${en ? 'NVM Company Publication Inventory' : 'NVM 廠商公報收錄矩陣'}">
      <table class="nvm-map-summary-table">
        <caption>${en ? 'NVM Publication Inventory · source states shown separately' : 'NVM 公報收錄矩陣・來源狀態分列'}</caption>
        <thead>
          <tr>
            <th scope="col">${en ? 'Company / IP Lineage' : '廠商／IP 沿革'}</th>
            <th scope="col">${en ? 'Headquarters' : '總部／區域'}</th>
            <th scope="col">${en ? 'Core Technology Domain' : '核心技術領域'}</th>
            <th scope="col">${en ? 'Publication Records' : '公報紀錄'}</th>
            <th scope="col">${en ? 'Technology Groups' : '技術分組'}</th>
          </tr>
        </thead>
        <tbody>
          ${data.vendors.map(v => {
            const total = v.families.reduce((sum, f) => sum + f.patents.length, 0);
            return `<tr data-map-vendor-summary-row="${esc(v.id)}">
              <th scope="row"><a href="#vendor-${esc(v.id)}"><strong>${esc(v.name)}</strong> <span class="nvm-vendor-alias">(${esc(v.shortName)})</span></a></th>
              <td data-label="${en ? 'Headquarters' : '總部／區域'}">${esc(knownOrUnknown(v.headquarters,en))}</td>
              <td data-label="${en ? 'Core Technology' : '核心技術領域'}">${esc(knownOrUnknown(v.businessModel || v.strategy,en))}</td>
              <td data-label="${en ? 'Publication Records' : '公報紀錄'}" class="nvm-map-grant-cell"><span class="nvm-map-grant-badge" data-map-summary-count>${total} ${en ? 'Publications' : '份公報'}</span></td>
              <td data-label="${en ? 'Technology Groups' : '技術分組'}" class="nvm-map-families-cell"><ul class="nvm-map-fam-list">${v.families.map(f => `<li><a href="#family-${esc(f.id)}">${esc(f.name)}</a> <span class="nvm-fam-count">(${f.patents.length})</span></li>`).join('')}</ul></td>
            </tr>`;
          }).join('')}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">${en ? 'All Companies / Lineages' : '全部廠商／沿革'}</th>
            <td>${en ? 'Global Multi-Jurisdiction' : '全球半導體重鎮'}</td>
            <td>${en ? 'Full-Spectrum OTP / MTP / Flash / MRAM / ReRAM / NRAM / PUF' : '全譜系 OTP / MTP / Flash / MRAM / ReRAM / NRAM / PUF'}</td>
            <td class="nvm-map-grant-cell"><strong class="nvm-map-grant-total">${data.vendors.reduce((acc, v) => acc + v.families.reduce((s, f) => s + f.patents.length, 0), 0)} ${en ? 'Publications' : '份公報'}</strong></td>
            <td>${data.vendors.reduce((acc, v) => acc + v.families.length, 0)} ${en ? 'Technology Groups' : '個技術分組'}</td>
          </tr>
        </tfoot>
      </table>
    </div>
    <p class="nvm-map-empty" id="nvm-map-empty" hidden>${en ? 'No matching records. Try a shorter search or reset the filters.' : '沒有符合的紀錄。請縮短關鍵字或清除篩選。'} <button type="button" class="nvm-map-reset-btn" data-map-reset>${en ? 'Clear all filters' : '清除所有篩選'}</button></p>
    <div id="nvm-map-results" hidden><h4>${en ? 'Matching Publications' : '符合的公報紀錄'}</h4><p class="nvm-map-results-summary" data-map-results-summary></p><ul>${data.vendors.flatMap(v=>v.families.flatMap(f=>f.patents.map(p=>`<li data-map-result="vendor-patent-${esc(f.id)}-${esc(p.id)}" data-map-priority="${esc(p.priorityDate || '')}" data-map-pubdate="${esc(p.publicationDate || p.grantDate || '')}" data-map-id="${esc(p.id)}"><a href="#vendor-patent-${esc(f.id)}-${esc(p.id)}"><strong>${esc(p.id)}</strong> · ${esc(v.shortName)} · ${esc(f.name)}</a><span>${esc(p.title)}</span></li>`))).join('')}</ul><button type="button" class="nvm-map-reset-btn" data-map-results-more hidden>${en ? 'Show 50 more' : '再顯示 50 筆'}</button></div>
    <nav class="nvm-map-reading-links" aria-label="${en ? 'Map reading paths' : '專利地圖閱讀路徑'}"><a href="#nvm-map-dossiers">${en ? 'Read all company dossiers' : '閱讀廠商案卷'}</a><a href="#vendor-patent-matrix">${en ? 'Company Publication Inventory' : '廠商公報收錄矩陣'}</a><a href="#vendor-patent-landscape-overview">${en ? 'Business comparison appendix' : '商業比較附錄'}</a><a href="#nvm-map-evidence">${en ? 'Sources and reading boundaries' : '來源與判讀界線'}</a></nav>
  </section>`;
}

/**
 * 驗證廠商專利地圖資料契約之完整性
 * @param {object} data 專利地圖資料物件
 */
function validateResearchSource(source){
  if(!source?.title||!source.note||!/^https:\/\//u.test(source.url||'')||!/^\d{4}-\d{2}-\d{2}$/u.test(source.date||'')||!['published','checked'].includes(source.dateKind))throw new Error('研究來源不完整');
  for(const reference of source.references||[])validateResearchSource(reference);
}
function publicationPdfUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password &&
      (url.hostname === 'patentimages.storage.googleapis.com' || url.hostname === 'uspto.gov' || url.hostname.endsWith('.uspto.gov'));
  } catch { return false; }
}
// A baseline-legacy dossier whose bibliographic fields were re-read from the publication front page (Legacy477, 2026-11-12)
// carries frontPageSource and metadataReview bound to the same page-1 PDF SHA-256, and then follows the source-verified identity
// contract. Only such a record may leave priorityDate or assignee null where the front page prints none; every other legacy
// record keeps the required-field contract below.
function legacyFrontPageReview(p) {
  if (p.metadataReview == null) return false;
  if (p.recordStatus !== 'baseline-legacy') throw new Error(`Only a baseline-legacy dossier may carry a legacy front-page review: ${p.id}`);
  const front = p.frontPageSource, review = p.metadataReview;
  if (front?.page !== 1 || !publicationPdfUrl(front.url) || !/^[a-f0-9]{64}$/u.test(front.pdfSHA256 || '') || front.dateKind !== 'published' || front.date !== p.publicationDate || review.artifactSha256 !== front.pdfSHA256 || review.sourceUrl !== front.url || !/^\d{4}-\d{2}-\d{2}$/u.test(review.reviewedOn || '') || !Array.isArray(review.fields)) throw new Error(`Legacy front-page review must bind the page-1 publication PDF: ${p.id}`);
  validatePublicationIdentity(p);
  return true;
}
const notPrinted = en => en ? 'Not printed on the front page' : '首頁未印載';

// Known recipe checks are shared with the builders; candidate payloads stay isolated.
function rejectSyntheticEvidence(data) {
  for (const vendor of data.vendors || []) for (const family of vendor.families || []) for (const patent of family.patents || []) rejectSyntheticPublicationEvidence(patent);
}
function dossierSources(patent) {
  return [...patent.researchSources, ...(patent.correctedFrom?.source ? [patent.correctedFrom.source] : []), ...(patent.frontPageSource ? [patent.frontPageSource] : [])];
}

export function validateVendorPatentMaps(data) {
  if (!data || !Array.isArray(data.vendors) || !data.vendors.length) {
    throw new Error('廠商專利地圖缺少 vendors 陣列');
  }
  if (data.schemaVersion != null && !['1.0', '2.0'].includes(data.schemaVersion)) throw new Error('Unsupported patent map schema version');
  validateCandidateAdjudication(data.candidateAdjudication, data);
  validateCompanyDisclosures(data.companyDisclosures);
  validateFamilyTopology(data.familyTopology);
  for (const family of data.familyTopology?.families || []) if (!data.vendors.some(v=>v.id===family.vendorId && v.families.some(f=>f.patents.some(p=>p.id===family.rootPublicationId && p.recordStatus==='source-verified')))) throw new Error('Topology root must match a source-verified publication in its vendor');
  const tiered = data.schemaVersion === '2.0';
  if (tiered) validateTieredRecords(data);
  else if (data.candidateRecords?.length) throw new Error('Candidate records require schema 2.0');
  rejectSyntheticEvidence(data);
  const ids = new Set();
  for (const vendor of data.vendors) {
    if (ids.has(vendor.id)) throw new Error(`重複廠商 ID：${vendor.id}`);
    ids.add(vendor.id);
    const metadataVendor = metadataVendorOnly(vendor);
    if (vendor.recordScope != null && !metadataVendor) throw new Error('Unknown vendor recordScope');
    if (metadataVendor) {
      if (!tiered) throw new Error('Publication-metadata vendors require schema 2.0');
      for (const key of ['id','name','shortName']) {
        if (typeof vendor[key] !== 'string' || !vendor[key].trim()) throw new Error(`Metadata vendor field missing: ${key}`);
      }
    } else {
    if(vendor.id==='attopsemi'){
      const source=vendor.nameSource;
      if(!source?.note||!source.title||!source.url?.startsWith('https://www.attopsemi.com/')||!source.date||source.dateKind!=='checked'||!vendor.attributionNote)throw new Error('上峰科技名稱來源不完整');
      if(!vendor.personnelSource||vendor.researchSources?.length!==2||!vendor.founders.includes('Shine Chung')||/[鍾鐘]/u.test(vendor.founders)||vendor.families.flatMap(f=>f.patents).length<2)throw new Error('上峰人員與研究來源不完整');
      for(const source of [vendor.personnelSource,...vendor.researchSources])validateResearchSource(source);
      if(vendor.name.includes('寬緯')||vendor.name.includes('Technology Inc.'))throw new Error('上峰科技公司名稱不符合官方來源');
    }
    if(vendor.id!=='attopsemi'){
      if(vendor.dossierReview!=='original-publication-2026-10-15'||!vendor.personnelSource||!vendor.researchSources?.length)throw new Error('案卷原件核對紀錄不完整');
      for(const source of [vendor.personnelSource,...vendor.researchSources])validateResearchSource(source);
    }
    for (const key of ['id', 'name', 'shortName', 'headquarters', 'founded', 'founders', 'businessModel', 'strategy']) {
      if (!vendor[key]) throw new Error(`廠商 ${vendor.id || '未知'} 缺少必要欄位：${key}`);
    }
    if (!vendor.patentStats || !vendor.patentStats.totalGrantedWorldwide) {
      throw new Error(`廠商 ${vendor.id} 缺少專利統計數據`);
    }
    for (const key of metricKeys) {
      const stats=vendor.patentStats, source=stats.metricSources?.[key];
      if (!stats[key]) throw new Error(`廠商 ${vendor.id} 缺少統計值：${key}`);
      if (key==='totalGrantedWorldwide' && stats.grantedSource && !source) continue;
      for (const item of source ? [source,...(source.references||[])] : [null]) {
        if (!item?.title || !item.note || !/^https:\/\//u.test(item.url||'') || !/^\d{4}-\d{2}(?:-\d{2})?$/u.test(item.date||'') || !['published','checked'].includes(item.dateKind) || !source.label) {
          throw new Error(`廠商 ${vendor.id} 統計來源不完整：${key}`);
        }
      }
    }
    }
    if (!Array.isArray(vendor.families) || !vendor.families.length) {
      throw new Error(`廠商 ${vendor.id} 缺少 families 專利家族`);
    }
    for (const family of vendor.families) {
      patentMapTechnology(family);
      if (ids.has(family.id)) throw new Error(`重複技術組合 ID：${family.id}`);
      ids.add(family.id);
      const patentIds = new Set();
      const explicitMetadataFamily = metadataFamilyOnly(family);
      const metadataFamily = metadataVendor || explicitMetadataFamily;
      if (family.recordScope != null && !explicitMetadataFamily) throw new Error('Unknown family recordScope');
      if (explicitMetadataFamily && !tiered) throw new Error('Publication-metadata family requires schema 2.0');
      const neutral = neutralPublicationFamilies[family.id];
      if (neutral && (!explicitMetadataFamily || vendor.id !== neutral.vendorId || family.technologyType !== neutral.technologyType)) throw new Error('Neutral publication family requires its declared vendor, topic and metadata scope');
      if (explicitMetadataFamily && ['tagline','cellTopology','physicalMechanism','processNode'].some(key => family[key] != null)) throw new Error('Publication-metadata family must not carry unreviewed technical specifications');
      for (const fkey of metadataFamily ? ['id','name','technologyType','summary'] : ['id', 'name', 'tagline', 'technologyType', 'cellTopology', 'physicalMechanism', 'processNode', 'summary']) {
        if (!family[fkey]) throw new Error(`專利家族 ${family.id || '未知'} 缺少必要欄位：${fkey}`);
        if (metadataFamily && (typeof family[fkey] !== 'string' || !family[fkey].trim())) throw new Error(`Metadata family field invalid: ${fkey}`);
      }
      if (!Array.isArray(family.patents) || !family.patents.length) {
        throw new Error(`專利家族 ${family.id} 缺少 patents 列表`);
      }
      for (const patent of family.patents) {
        if (metadataFamily && !metadataOnly(patent)) throw new Error('Publication-metadata group may only contain source-verified Tier 2 publications');
        if (tiered && patent.recordStatus === 'source-verified') {
          validateMetadataRecord(patent);
          if (patentIds.has(patent.id)) throw new Error(`同組合重複公報：${patent.id}`);
          patentIds.add(patent.id);
          for (const source of [...patent.researchSources, patent.frontPageSource, ...(patent.attributionReview ? [patent.attributionReview] : [])]) validateResearchSource(source);
          continue;
        }
        validateDossierSourceContract(patent);
        const frontReviewed=legacyFrontPageReview(patent);
        if(!frontReviewed&&patent.printedAssigneeStatus!=null)throw new Error(`Printed assignee status needs a legacy front-page review: ${patent.id}`);
        if(vendor.id==='attopsemi'){
          const pairs={US9711237B2:['US9165979B2',86],US10923204B2:['US9613943B2',104]},expected=pairs[patent.id];
          if(expected){
            if(patent.correctedFrom?.id!==expected[0]||patent.correctedFrom.url!==`https://patents.google.com/patent/${expected[0]}/en`||!patent.correctedFrom.note)throw new Error('上峰案卷公報或更正對應不正確');
            if(!patent.assignee.includes('Attopsemi Technology Co., Ltd.')||patent.inventors!=='Shine C. Chung')throw new Error('上峰案卷首頁身分不正確');
            if(patent.researchSources?.length!==3||patent.researchSources[0].page!==expected[1]||!patent.researchSources[0].url.startsWith('https://patentimages.storage.googleapis.com/'))throw new Error('上峰案卷權利項來源不完整');
            for(const source of dossierSources(patent))validateResearchSource(source);
          } else {
            const first=patent.researchSources?.[0];
            if(!/^\d{4}-\d{2}-\d{2}$/u.test(patent.reviewedOn||'')||!publicationPdfUrl(first?.url)||!Number.isInteger(first.page)||first.page<2||!/^([a-f0-9]{64})$/u.test(first.pdfSHA256||'')||!(patent.correctedFrom?.id&&patent.correctedFrom.note||patent.frontPageSource?.url&&patent.sourceIntegrity?.status==='bytes-fingerprinted'))throw new Error('案卷原件與更正來源不完整');
            for(const source of dossierSources(patent))validateResearchSource(source);
            if(!['grant','application'].includes(patent.publicationType)||!/^\d{4}-\d{2}-\d{2}$/u.test(patent.publicationDate||'')||!(['assignee','applicant'].includes(patent.identityRole)||frontReviewed&&patent.identityRole==='inventor'))throw new Error('公報種類或首頁身分不完整');
            if(patent.id.endsWith('A1')!==(patent.publicationType==='application')||(patent.publicationType==='application'&&(patent.grantDate!=='—'||patent.legalStatus!=='unverified')))throw new Error('申請公開案不得視為已核准');
          }
        }
        if(vendor.id!=='attopsemi'){
          const first=patent.researchSources?.[0];
          if(!/^\d{4}-\d{2}-\d{2}$/u.test(patent.reviewedOn||'')||!publicationPdfUrl(first?.url)||!Number.isInteger(first.page)||first.page<2||!/^([a-f0-9]{64})$/u.test(first.pdfSHA256||'')||!(patent.correctedFrom?.id&&patent.correctedFrom.note||patent.frontPageSource?.url&&patent.sourceIntegrity?.status==='bytes-fingerprinted'))throw new Error('案卷原件與更正來源不完整');
          for(const source of dossierSources(patent))validateResearchSource(source);
          if(!['grant','application'].includes(patent.publicationType)||!/^\d{4}-\d{2}-\d{2}$/u.test(patent.publicationDate||'')||!(['assignee','applicant'].includes(patent.identityRole)||frontReviewed&&patent.identityRole==='inventor'))throw new Error('公報種類或首頁身分不完整');
          if(patent.id.endsWith('A1')!==(patent.publicationType==='application')||(patent.publicationType==='application'&&(patent.grantDate!=='—'||patent.legalStatus!=='unverified')))throw new Error('申請公開案不得視為已核准');
        }
        if (patentIds.has(patent.id)) throw new Error(`同組合重複公報：${patent.id}`);
        patentIds.add(patent.id);
        if (!['active','expired','unverified'].includes(patent.legalStatus)) throw new Error(`未支援的收錄狀態：${patent.id}`);
        if (!/^https:\/\/patents\.google\.com\/patent\//u.test(patent.url)) throw new Error(`專利來源網址無效：${patent.id}`);
        for (const pkey of ['id', 'title', 'grantDate', 'priorityDate', 'inventors', 'assignee', 'url', 'coreProblem', 'mechanism', 'claimFocus', 'productLink', 'legalStatus', 'expirationDate', 'patentCategory', 'generation', 'ftoStatus']) {
          if (patent[pkey]) continue;
          // Null only where the bound front-page review covers the field and the front page prints none.
          if (frontReviewed && patent[pkey] === null && (pkey === 'priorityDate' ? patent.metadataReview.fields.includes('priorityDate') : pkey === 'assignee' && patent.identityRole === 'inventor')) continue;
          throw new Error(`專利 ${patent.id || '未知'} 缺少必要欄位：${pkey}`);
        }
      }
    }
    if (!metadataVendor && (!Array.isArray(vendor.milestones) || !vendor.milestones.length)) {
      throw new Error(`廠商 ${vendor.id} 缺少 milestones 演進里程碑`);
    }
  }
  validateSummaryReview(data);
}
// 歷史案卷必須標示技術說明是否對照過原文；不同公報不得共用同一段權利項導讀，已標為共用說明者除外。
function validateSummaryReview(data) {
  const readings = new Map();
  for (const patent of data.vendors.flatMap(v => v.families.flatMap(f => f.patents))) {
    if (patent.recordStatus === 'source-verified') continue;
    const unread = ['needs-reread', 'shared-template'].includes(patent.summaryReviewStatus);
    const reread = /^\d{4}-\d{2}-\d{2}$/u.test(patent.summaryReviewedOn || '');
    if (unread === reread || (patent.summaryReviewStatus && !unread)) throw new Error(`專利 ${patent.id} 須標示技術說明未對照原文，或已重讀的日期`);
    if (patent.summaryReviewStatus === 'shared-template') continue;
    const reading = patent.claimFocus.replace(/（[^）]*[頁欄][^）]*）|\([^)]*(?:Page|Col)[^)]*\)/gu, '').replace(/\s+/gu, '');
    if (readings.has(reading) && readings.get(reading) !== patent.id) throw new Error(`${patent.id} 與 ${readings.get(reading)} 的權利項導讀相同，須逐件重讀或標為共用說明`);
    readings.set(reading, patent.id);
  }
}

/**
 * 產生編輯式面板標頭
 */
function editorialHeader(data, en) {
  const records = data.vendors.flatMap(v=>v.families.flatMap(f=>f.patents));
  const unique = new Set(records.map(p=>p.id)).size;
  const families = data.vendors.reduce((sum,v)=>sum+v.families.length,0);
  return `<header class="nvm-editorial-header nvm-map-header"><div><p class="nvm-kicker">NVM · PATENT MAP</p><h2 tabindex="-1">${en ? 'From Technology to Patent Evidence' : '從技術路線讀懂專利布局'}</h2><p class="nvm-lede">${en ? 'Compare companies and technology portfolios, then trace each publication to its technical mechanism, claim reading and source.' : '先比較廠商與技術組合，再追到每份公報的物理機制、權利項導讀與來源。'}</p><p class="nvm-map-asof">${en?'Dataset date':'資料日期'}：<time datetime="${esc(data.asOf)}">${esc(data.asOf)}</time> · ${en?'Curated coverage; not an exhaustive patent search.':'選錄研究，非完整專利檢索。'}</p></div><dl class="nvm-map-stats"><div><dt>${en?'Companies':'廠商'}</dt><dd>${data.vendors.length}</dd></div><div><dt>${en?'Technology portfolios':'技術組合'}</dt><dd>${families}</dd></div><div><dt>${en?'Distinct publications':'不同公報'}</dt><dd>${unique}</dd></div><div><dt>${en?'Curated records':'收錄紀錄'}</dt><dd>${records.length}</dd></div></dl></header>`;
}

/**
 * 渲染單一專利分析卡片（扁平化直接呈現，包含法律狀態與詳細分類）
 */
function renderPatentRecord(patent, family, vendor, en) {
  if (metadataOnly(patent)) return renderMetadataRecord(patent, family, vendor, en);
  const labels = en
    ? {
        problem: 'Technical & Physical Problem Addressed',
        mechanism: 'First-Principles Solution & Device Structure',
        claim: 'Independent Claim Reading · Editorial Interpretation',
        fto: 'Existing FTO Research Note · Requires Case Review',
        product: 'Product / Foundry Linkage · Recorded Research',
        priority: 'Priority Date',
        grant: 'Grant Date',
        expiry: 'Term Completion',
        inventors: 'Inventors',
        assignee: 'Assignee',
        viewFull: 'View Full Patent Gazette at Google Patents'
      }
    : {
        problem: '欲解決之核心物理與工程問題',
        mechanism: '第一性原理實施機制與單元結構',
        claim: '獨立權利項導讀・編輯解讀',
        fto: '既有 FTO 研究筆記・待個案核對',
        product: '產品／代工承接・收錄研究',
        priority: '優先權日',
        grant: '核准日',
        expiry: '專利期滿日',
        inventors: '發明人',
        assignee: '專利受讓權人',
        viewFull: '開啟 Google Patents 原始專利公報全文'
      };

  if(patent.publicationType==='application')labels.grant=en?'Application Publication Date':'申請公開日';
  if(patent.identityRole==='applicant')labels.assignee=en?'Applicant on Publication':'公報列載申請人';
  const familyId = family.id;
  const tier = evidenceTier(patent);
  const pubtype = patent.publicationType || 'grant';
  const categoryTerms = en ? [patent.patentCategoryEn, patent.generationEn] : [patent.patentCategory, patent.patentCategoryEn, patent.generation, patent.generationEn];
  const searchText = [
    vendor.name, vendor.shortName, family.name, family.technologyType, family.physicalMechanism,
    patent.id, ...(patent.correctedFrom ? [patent.correctedFrom.id] : []),
    patent.applicationNumber, patent.title, patent.originalTitle, patent.inventors, patent.assignee,
    patent.coreProblem, patent.mechanism, patent.claimFocus, patent.productLink,
    ...categoryTerms
  ].filter(Boolean).join(' ').normalize('NFKC').toLocaleLowerCase();
  const isActive = patent.legalStatus === 'active';
  const statusBadge = `<span class="nvm-patent-badge-status ${patent.legalStatus==='unverified'?'nvm-status-unverified':isActive?'nvm-status-active':'nvm-status-expired'}"><span class="nvm-status-indicator" aria-hidden="true"></span>${patentStatus(patent,en)}</span>`;
  const expiryText = `${en?'Recorded term date':'收錄期滿日'}: ${esc(patent.expirationDate)}`;

  const categoryBadge = `<span class="nvm-patent-badge-pill nvm-badge-cat" title="${en ? 'Claim Scope Type' : '權利項範疇類型'}">${esc(en ? patent.patentCategoryEn : patent.patentCategory)}</span>`;
  const genBadge = `<span class="nvm-patent-badge-pill nvm-badge-gen" title="${en ? 'Technology Generation' : '技術世代分類'}">${esc(en ? patent.generationEn : patent.generation)}</span>`;

  return `<div data-map-record data-map-status="${esc(patent.legalStatus)}" data-map-source-state="${esc(patent.recordStatus || 'baseline-legacy')}" data-map-evidence-tier="${esc(tier)}" data-map-pubtype="${esc(pubtype)}" data-map-priority="${esc(patent.priorityDate || '')}" data-map-pubdate="${esc(patent.publicationDate || patent.grantDate || '')}" data-map-id="${esc(patent.id)}" data-map-search="${esc(searchText)}" class="nvm-vendor-patent-card ${patent.legalStatus==='unverified'?'nvm-card-unverified':isActive ? 'nvm-card-active' : 'nvm-card-expired'} nvm-card-tier-${esc(tier)}" id="vendor-patent-${esc(familyId)}-${esc(patent.id)}"><div class="nvm-patent-card-head"><div class="nvm-patent-card-identity"><a href="${esc(patent.url)}" target="_blank" rel="noopener noreferrer" class="nvm-patent-id-badge">${esc(patent.id)} <span aria-hidden="true">↗</span></a><h6 class="nvm-patent-card-title" tabindex="-1">${esc(patent.title)}</h6></div><div class="nvm-patent-card-badges">${statusBadge}<span class="nvm-patent-expiry-tag">${expiryText}</span>${categoryBadge}${genBadge}</div></div>${patent.recordStatus ? sourceBadgesHtml(patent,en) : ''}${recordFold(patent,en,`${attributionHtml(patent,en)}${assigneeBasisHtml(patent,en)}${correctionHtml(patent,en,family)}${recordActionsHtml(patent,family,en)}<dl class="nvm-patent-card-body"><div class="nvm-patent-grid-row nvm-patent-claim-row"><dt>${labels.claim}</dt><dd class="nvm-patent-claim-text">${patent.summaryReviewStatus === 'shared-template' ? `<p class="nvm-map-status-note" data-shared-summary>${sharedSummaryNote(en)}</p>` : ''}${esc(patent.claimFocus)}${researchHtml(patent.researchSources,en)}</dd></div><div class="nvm-patent-grid-row nvm-patent-fto-row"><dt>${labels.fto}</dt><dd class="nvm-patent-fto-text"><p>${esc(en ? patent.ftoStatusEn : patent.ftoStatus)}</p></dd></div><div class="nvm-patent-grid-row"><dt>${labels.mechanism}</dt><dd>${esc(patent.mechanism)}</dd></div><div class="nvm-patent-grid-row"><dt>${labels.problem}</dt><dd>${esc(patent.coreProblem)}</dd></div><div class="nvm-patent-grid-row"><dt>${labels.product}</dt><dd><strong>${esc(patent.productLink)}</strong></dd></div><div class="nvm-patent-footer-meta"><dt>${labels.assignee}</dt><dd>${esc(patent.assignee ?? notPrinted(en))}</dd><dt>${labels.inventors}</dt><dd>${esc(patent.inventors)} · ${labels.priority}: ${esc(patent.priorityDate ?? notPrinted(en))} · ${labels.grant}: ${esc(patent.publicationDate||patent.grantDate)} · <a href="${esc(patent.url)}" target="_blank" rel="noopener noreferrer">${labels.viewFull} <span aria-hidden="true">↗</span></a></dd></div></dl>`)}</div>`;
}

/**
 * 渲染單一專利組合群組 (Patent Portfolio Group)
 */

function metadataFamilyScope(en) {
  return en ? 'Publication metadata grouping. It does not establish a product mapping, a shared cell mechanism or a statutory patent family.' : '公報書目分組；不表示已建立產品對應、共同單元機制或法定專利同族。';
}
function metadataFamilyHtml(family,vendor,en) {
  return `<section class="nvm-patent-portfolio-group" id="family-${esc(family.id)}" data-map-family data-map-technology="${patentMapTechnology(family)}" data-family-record-scope="publication-metadata"><header class="nvm-portfolio-group-header"><h4>${esc(family.name)} (${esc(family.technologyType)})</h4></header><p>${metadataFamilyScope(en)}</p><p>${esc(family.summary)}</p><div class="nvm-patent-cards-stack">${family.patents.map(p=>renderMetadataRecord(p,family,vendor,en,5)).join('')}</div></section>`;
}
function metadataFamilyMarkdown(family,en) {
  return `#### ${plainMarkdown(family.name)} (${plainMarkdown(family.technologyType)})\n\n${metadataFamilyScope(en)}\n\n${plainMarkdown(family.summary)}\n\n${family.patents.map(p=>metadataMarkdown(p,en)).join('')}`;
}

function renderPatentFamily(family, vendor, en) {
  if (metadataFamilyOnly(family)) return metadataFamilyHtml(family,vendor,en);
  const specs = en
    ? [
        { label: 'Technology Type', value: family.technologyType },
        { label: 'Bitcell Topology', value: family.cellTopology },
        { label: 'Physical Mechanism', value: family.physicalMechanism },
        { label: 'Process Compatibility', value: family.processNode }
      ]
    : [
        { label: '技術類型', value: family.technologyType },
        { label: '單元拓撲結構', value: family.cellTopology },
        { label: '第一性原理儲存物理', value: family.physicalMechanism },
        { label: '晶圓代工節點相容性', value: family.processNode }
      ];

  const activePatents = family.patents.filter(p => p.legalStatus === 'active').length;
  const expiredPatents = family.patents.filter(p => p.legalStatus === 'expired').length;
  const unverifiedPatents = family.patents.filter(p => p.legalStatus === 'unverified').length;

  const patentCountLabel = en
    ? `${family.patents.length} Curated Records (${activePatents} listed active in index, ${expiredPatents} expired${unverifiedPatents?', '+unverifiedPatents+' Needs verification':''})`
    : `${family.patents.length} 筆收錄紀錄（${activePatents} 筆索引標示有效，${expiredPatents} 筆屆滿${unverifiedPatents?'，'+unverifiedPatents+' 筆待核對':''}）`;

  return `<section class="nvm-patent-portfolio-group" id="family-${esc(family.id)}" data-map-family data-map-technology="${patentMapTechnology(family)}"><header class="nvm-portfolio-group-header"><div class="nvm-portfolio-group-title"><span class="nvm-portfolio-tagline">${esc(family.tagline)}</span><h4>${esc(family.name)}</h4></div><div class="nvm-portfolio-specs"><dl>${specs.map(item => `<div><dt>${esc(item.label)}</dt><dd>${esc(item.value)}</dd></div>`).join('')}</dl></div></header><div class="nvm-portfolio-summary"><p>${esc(family.summary)}</p></div><div class="nvm-portfolio-patents-section"><h5 class="nvm-portfolio-patents-heading">${patentCountLabel}</h5><div class="nvm-patent-cards-stack">${family.patents.map(patent => renderPatentRecord(patent, family, vendor, en)).join('')}</div></div></section>`;
}

/**
 * 渲染專利攻防、訴訟爭點與 FTO 深度案卷 (Patent Litigation & Defense Dossier)
 */
function renderLitigationDefense(lit, en) {
  if (!lit) return '';
  const title = lit.title || (en ? 'Patent Defense Strategy & Landmark Litigation' : '專利防禦戰略與指標訴訟攻防');
  return `<section class="nvm-vendor-litigation-section"><header class="nvm-litigation-header"><span class="nvm-litigation-kicker">${en ? 'PATENT DEFENSE & LITIGATION DOSSIER' : '專利攻防與訴訟案卷'}</span><h4>${esc(title)}</h4><p class="nvm-litigation-overview">${esc(lit.overview)}</p></header><div class="nvm-litigation-battles">${(lit.keyBattles || []).map(b => `<article class="nvm-battle-card"><h5>${esc(b.heading)}</h5><p>${esc(b.detail)}</p></article>`).join('')}</div><div class="nvm-litigation-fto-box"><strong>${en ? 'Existing FTO Research Note · Requires Case Review:' : '既有 FTO 研究筆記・待個案核對：'}</strong><p>${esc(lit.ftoVerdict)}</p></div></section>`;
}

/**
 * 渲染專利戰略演進時序線 (Patent Roadmap & Evolution Timeline)
 */
function renderMilestones(milestones, en, reviewed=false) {
  const sectionTitle = reviewed ? (en?'Selected Publication Timeline':'選錄公報時間序列') : (en ? 'Patent Strategy & Technology Evolution Roadmap' : '專利戰略佈局與技術演進時序線');
  const introText = reviewed ? (en?'Dates refer to the selected publications. Product generations and foundry qualification require separate evidence.':'日期對應所選公報；產品世代與晶圓製程資格須另有證據。') : en
    ? 'Multi-decade tracking of how patent claims and application boundaries co-evolved alongside foundry process technology breakthroughs.'
    : '追蹤該專利申請機構數十年專利權利項如何與全球晶圓代工先進製程同頻演進。';

  return `<section class="nvm-patent-timeline-section"><h4>${sectionTitle}</h4><p class="nvm-timeline-intro">${introText}</p><div class="nvm-patent-timeline">${milestones.map(node => `<article class="nvm-timeline-node"><div class="nvm-timeline-period"><span>${esc(node.period)}</span><small>${esc(node.era)}</small></div><div class="nvm-timeline-content"><h5>${esc(node.theme)}</h5><p>${esc(node.summary)}</p><dl><dt>${en ? 'Foundry Node' : '代表節點'}</dt><dd>${esc(node.nodes)}</dd><dt>${en ? 'Key Patents' : '代表專利'}</dt><dd>${esc(node.keyPatents)}</dd></dl></div></article>`).join('')}</div></section>`;
}

// 四項統計的來源由既有資料欄位共用，卡片、矩陣與匯出保持同一口徑。
const metricKeys = ['totalGrantedWorldwide', 'keyJurisdictions', 'foundryCoverage', 'waferShipment'];
const metricUrl = source => source.url + (source.page ? `#page=${source.page}` : '');
const metricCitation = (source, en) => `${source.title} · ${source.dateKind === 'checked' ? (en ? 'Checked ' : '查核 ') : (en ? 'Published ' : '發布 ')}${source.date}${source.page ? (en ? ` · p. ${source.page}` : ` · 第 ${source.page} 頁`) : ''}`;
function metricSourceHtml(stats, key, en) {
  const source = stats.metricSources?.[key];
  return source ? [source,...(source.references||[])].map(item=>`<p class="nvm-stat-source"><a href="${esc(metricUrl(item))}" target="_blank" rel="noopener noreferrer">${esc(metricCitation(item,en))}</a><br>${esc(item.note)}</p>`).join('') : '';
}
function metricSourceMarkdown(stats, key, en) {
  const source = stats.metricSources?.[key];
  return source ? [source,...(source.references||[])].map(item=>`[${metricCitation(item,en)}](${metricUrl(item)}) — ${item.note}`).join(' / ') : '';
}

/**
 * 渲染以申請機構為核心的專利地圖檔案 (Patent Map Dossier by Filing Company)
 */
function sourcedNoteHtml(source,en){
  return source ? metricSourceHtml({metricSources:{note:source}},'note',en) : '';
}
function sourcedNoteMarkdown(source,en,escapeText=false){
  if (source && escapeText) return [source,...(source.references||[])].map(item=>`[${plainMarkdown(metricCitation(item,en))}](${metricUrl(item)}) — ${plainMarkdown(item.note)}`).join(' / ');
  return source ? metricSourceMarkdown({metricSources:{note:source}},'note',en) : '';
}
function researchHtml(sources,en){
  return (sources||[]).map(source=>sourcedNoteHtml(source,en)).join('');
}
function correctionHtml(p,en,family){
  const c=p.correctedFrom;
  const front=p.frontPageSource?`<aside class="nvm-map-status-note" data-patent-front-page><strong>${en?'Publication Front Page':'公報首頁來源'}</strong>${sourcedNoteHtml(p.frontPageSource,en)}</aside>`:'';
  if(!c)return front;
  // 舊公報號若已在同組合另成正式紀錄，錨點留給該紀錄，避免重複 ID。
  const anchor=family&&c.id!==p.id&&!family.patents.some(x=>x.id===c.id)?` id="vendor-patent-${esc(family.id)}-${esc(c.id)}" tabindex="-1"`:'';
  return `${front}<aside class="nvm-map-status-note" data-patent-correction${anchor}><strong>${en?'Correction History':'案卷更正紀錄'} · <a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">${esc(c.id)}</a></strong><p>${esc(c.note)}</p>${sourcedNoteHtml(c.source,en)}</aside>`;
}
function correctionMarkdown(p,en){
  const c=p.correctedFrom;
  const front=p.frontPageSource?`${en?'Publication Front Page':'公報首頁來源'} — ${sourcedNoteMarkdown(p.frontPageSource,en)}`:'';
  const correction=c?`${en?'Correction History':'案卷更正紀錄'} · [${c.id}](${c.url}) — ${c.note} ${sourcedNoteMarkdown(c.source,en)}`:'';
  return [front,correction].filter(Boolean).join('<br>');
}
// An inventor-only front page may carry an owner-decided assignee, and a record whose assignee the owner settled
// (assigneeDecidedOn) explains the decision; either way the basis travels with the card.
function assigneeBasisNote(p){
  return (p.identityRole==='inventor' || p.assigneeDecidedOn) && p.assignee && p.attributionNote ? p.attributionNote : '';
}
function assigneeBasisHtml(p,en){
  const note=assigneeBasisNote(p);
  return note ? `<aside class="nvm-map-status-note" data-assignee-basis><strong>${en?'Assignee Basis':'受讓人依據'}</strong><p>${esc(note)}</p></aside>` : '';
}
function attributionHtml(p,en){
  return p.attributionReview ? `<aside class="nvm-map-status-note" data-attribution-review><strong>${p.historicalAttribution ? (en?'Historical Transfer Evidence':'歷史轉讓證據') : (en?'Attribution Conflict':'歸屬衝突')}</strong>${sourcedNoteHtml(p.attributionReview,en)}</aside>` : '';
}
function renderVendorStudy(vendor, en, cite) {
  if (metadataVendorOnly(vendor)) return metadataVendorHtml(vendor,en);
  const stats = vendor.patentStats;
  const source=stats.grantedSource;
  const sourceText=source ? (en?`Company briefing · ${source.date} · p. ${source.page}`:`公司簡報・${source.date}・第 ${source.page} 頁`) : '';
  const sourceNote=source ? `<p class="nvm-stat-source"><a href="${esc(source.url)}#page=${esc(source.page)}" target="_blank" rel="noopener noreferrer">${esc(sourceText)}</a><br>${en?'Company-reported total; not the map count or currently active patents.':'公司揭露總量，非本地圖收錄數或目前有效件數。'}</p>` : '';
  const statLabels = en
    ? [
        { label: 'Global Granted Patents', value: stats.totalGrantedWorldwide, sourceNote },
        { label: 'Key Filing Jurisdictions', value: stats.keyJurisdictions },
        { label: 'Foundry Integration', value: stats.foundryCoverage },
        { label: 'Silicon Production Track Record', value: stats.waferShipment }
      ]
    : [
        { label: '全球核准專利總量', value: stats.totalGrantedWorldwide, sourceNote },
        { label: '主要專利申請管轄地', value: stats.keyJurisdictions },
        { label: '晶圓代工驗證平台', value: stats.foundryCoverage },
        { label: '商用晶片量產規模', value: stats.waferShipment }
      ];

  metricKeys.forEach((key,index) => {
    const item=statLabels[index], source=stats.metricSources?.[key];
    if(source){item.label=source.label;item.sourceNote=metricSourceHtml(stats,key,en);}
  });

  const metaLabels = en
    ? {
        headquarters: 'Headquarters',
        founded: 'Founded',
        founders: 'Key R&D Leadership / Inventors',
        businessModel: 'Business Model',
        strategy: 'Patent Moat & IP Strategy',
        portfoliosNav: 'Patent Portfolios by Technology'
      }
    : {
        headquarters: '全球總部',
        founded: '創立年份',
        founders: '核心研發與專利發明人團隊',
        businessModel: '商業營運模式',
        strategy: '專利護城河與佈局戰略',
        portfoliosNav: '專利組合群組導航'
      };

  const allPatents = vendor.families.flatMap(f => f.patents);
  const activeCount = allPatents.filter(p => p.legalStatus === 'active').length;
  const expiredCount = allPatents.filter(p => p.legalStatus === 'expired').length;
  const unverifiedCount=allPatents.filter(p=>p.legalStatus==='unverified').length;
  if(vendor.dossierReview)metaLabels.founders=en?'Inventors in Selected Publications':'所選公報發明人';

  return `<section id="vendor-${esc(vendor.id)}" data-map-vendor="${esc(vendor.id)}" class="nvm-vendor-study nvm-patent-dossier" tabindex="-1"><header class="nvm-vendor-profile-header"><div class="nvm-dossier-kicker-strip"><span class="nvm-dossier-kicker">${en ? 'COMPANY / IP LINEAGE DOSSIER' : '廠商／IP 沿革案卷'}</span><span class="nvm-dossier-model">${esc(knownOrUnknown(vendor.businessModel,en))}</span></div><h3 class="nvm-dossier-title">${esc(vendor.name)} <small>(${esc(vendor.shortName)})</small></h3></header>${vendorFold(vendor,en,`${sourcedNoteHtml(vendor.nameSource,en)}${sourcedNoteHtml(vendor.personnelSource,en)}${vendor.attributionNote?`<p class="nvm-map-status-note">${esc(vendor.attributionNote)}</p>`:""}<div class="nvm-vendor-meta-strip"><span><strong>${metaLabels.headquarters}:</strong> ${esc(vendor.headquarters)}</span><span><strong>${metaLabels.founded}:</strong> ${esc(vendor.founded)}</span><span><strong>${metaLabels.founders}:</strong> ${esc(vendor.founders)}</span><span class="nvm-meta-status-pill"><strong>${en ? 'Recorded Status:' : '收錄狀態：'}</strong> <span class="nvm-meta-active">${activeCount} ${en ? 'Recorded active' : '筆標示有效'}</span> · <span class="nvm-meta-expired">${expiredCount} ${en ? 'Recorded expired' : '筆標示屆滿'}</span>${unverifiedCount?` · <span>${unverifiedCount} ${en?'Needs verification':'筆待核對'}</span>`:''}</span></div><details class="nvm-map-historical-stats"><summary>${en ? 'Historical Company Statistics · Not Reverified' : '歷史公司統計・未重新核實'}</summary><p class="nvm-map-status-note">${historicalStatsNote(en)}</p><dl class="nvm-vendor-stats-grid">${statLabels.map(item => `<div class="nvm-vendor-stat-card"><dt>${esc(item.label)}</dt><dd>${esc(item.value)}${item.sourceNote||''}</dd></div>`).join('')}</dl></details><div class="nvm-vendor-strategy"><h4>${metaLabels.strategy}</h4><p>${esc(vendor.strategy)}</p>${researchHtml(vendor.researchSources,en)}</div><nav class="nvm-family-jump-nav" aria-label="${esc(vendor.shortName)} ${metaLabels.portfoliosNav}"><span class="nvm-family-jump-title">${metaLabels.portfoliosNav}：</span>${vendor.families.map(f => `<a href="#family-${esc(f.id)}">${esc(f.name.split(' ')[0])} (${f.patents.length})</a>`).join('')}</nav><div class="nvm-patent-families">${vendor.families.map(f => renderPatentFamily(f, vendor, en)).join('')}</div>${renderLitigationDefense(vendor.litigationDefense, en)}${renderMilestones(vendor.milestones, en, Boolean(vendor.dossierReview))}`)}</section>`;
}

/**
 * 渲染橫向產業競爭格局與商業矩陣（作為獨立附錄，不冒充 Patent Map）
 */
function renderCompetitiveMatrix(data, en) {
  const sectionTitle = en
    ? 'Appendix: NVM Industry Competitive Landscape & Business Matrix'
    : '附錄：NVM 全球產業競爭格局與營運矩陣';
  const sectionIntro = en
    ? `Compare the ${data.vendors.length} curated companies by business model, technology, mechanism and recorded foundry linkage. Company totals and production claims are contextual research, not counts of the publications covered here.`
    : `橫向比較 ${data.vendors.length} 家收錄廠商的商業模式、技術組合、物理機制與代工承接。公司總量與量產主張屬背景研究，並非本地圖所收錄公報的數量。`;

  const colLabels = en
    ? [
        'Company / IP Lineage & Business Model',
        'Technology Portfolios',
        'Physical Mechanism',
        'Publications (Recorded Status)',
        'Foundry Platform & Scale'
      ]
    : [
        '廠商／IP 沿革與商業模式',
        '代表技術群組',
        '儲存物理機制',
        '代表公報（資料收錄狀態）',
        '代工平台覆蓋與量產規模'
      ];

  const rows = data.vendors.map((vendor, index) => {
    const no = String(index + 1).padStart(2, '0');
    const familiesSummary = vendor.families.map(f => `<span class="nvm-landscape-family-item"><strong>${esc(f.name.split(' ')[0])}</strong> <small>(${esc(f.technologyType)})</small></span>`).join('<br>');
    const physicsSummary = vendor.families.map(f => `<p class="nvm-landscape-physics-p"><strong>${esc(f.name.split(' ')[0])}：</strong>${esc(knownOrUnknown(f.physicalMechanism,en))}</p>`).join('');
    const vendorRecords = vendor.families.flatMap(f => f.patents.map(p => ({f, p})));
    const badgeStrip = vendorRecords.map(({f, p}) => {
      const isActive = p.legalStatus === 'active';
      const statusClass = p.legalStatus==='unverified'?'nvm-patent-tag-unverified':isActive ? 'nvm-patent-tag-active' : 'nvm-patent-tag-expired';
      const tooltip = `${esc(p.title)} · ${patentStatus(p,en)}`;
      const extLabel = `${esc(p.id)} · ${en ? 'Open on Google Patents' : '在 Google Patents 開啟原文'}`;
      return `<span class="nvm-landscape-badge-group"><a href="#vendor-patent-${esc(f.id)}-${esc(p.id)}" class="nvm-landscape-patent-badge ${statusClass}" title="${tooltip}"><span class="nvm-status-dot" aria-hidden="true">${p.legalStatus==='unverified'?'?':isActive ? '●' : '○'}</span> ${esc(p.id)}</a><a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer" class="nvm-landscape-ext-link" aria-label="${extLabel}">↗</a></span>`;
    }).join(' ');
    const sourceItems = vendorRecords.map(({f, p}) => {
      return `<li class="nvm-landscape-source-item"><div class="nvm-landscape-source-head"><a href="#vendor-patent-${esc(f.id)}-${esc(p.id)}"><strong>${esc(p.id)}</strong></a>${p.recordStatus ? ` <span class="nvm-landscape-source-state">${esc(sourceStateLabel(p,en))}</span>` : ''}${summaryReviewHtml(p,en)}</div>${p.researchSources?`<p class="nvm-landscape-source-title">${esc(p.title)}</p>`:''}${attributionHtml(p,en)}${researchHtml(p.researchSources,en)}${correctionHtml(p,en)}${claimReviewNoteHtml(p,en)}</li>`;
    }).join('');
    const patentsSummary = `<div class="nvm-landscape-badge-strip">${badgeStrip}</div><ul class="nvm-landscape-source-list">${sourceItems}</ul>`;
    const foundrySummary = metadataVendorOnly(vendor) ? `<p>${en ? 'Foundry platform and shipment scale: unknown / not reviewed.' : '代工平台與出貨規模：未知／未核對。'}</p>` : `<p class="nvm-landscape-foundry-p"><strong>${en ? 'Foundries:' : '代工平台：'}</strong>${esc(vendor.patentStats.foundryCoverage)}</p>${metricSourceHtml(vendor.patentStats,'foundryCoverage',en)}<p class="nvm-landscape-foundry-p"><strong>${en ? 'Shipment:' : '量產實績：'}</strong>${esc(vendor.patentStats.waferShipment)}</p>${metricSourceHtml(vendor.patentStats,'waferShipment',en)}`;

    return `<tr><td data-label="${colLabels[0]}"><span class="nvm-landscape-vendor-no">${no}</span><a href="#vendor-${esc(vendor.id)}" class="nvm-landscape-vendor-link"><strong>${esc(vendor.shortName)}</strong></a><p class="nvm-landscape-vendor-sub">${esc(vendor.name)}</p>${sourcedNoteHtml(vendor.nameSource,en)}${sourcedNoteHtml(vendor.personnelSource,en)}${vendor.attributionNote?`<p class="nvm-map-status-note">${esc(vendor.attributionNote)}</p>`:""}<small class="nvm-landscape-model">${esc(knownOrUnknown(vendor.businessModel,en))}</small></td><td data-label="${colLabels[1]}">${familiesSummary}</td><td data-label="${colLabels[2]}">${physicsSummary}</td><td data-label="${colLabels[3]}"><div class="nvm-landscape-patents">${patentsSummary}</div></td><td data-label="${colLabels[4]}">${foundrySummary}</td></tr>`;
  }).join('');

  const legend = `<p class="nvm-map-status-note">${esc(evidenceNote(en))}</p>`;

  return `<section id="vendor-patent-landscape-overview" class="nvm-vendor-landscape-overview nvm-competitive-appendix" tabindex="-1"><header class="nvm-landscape-header"><p class="nvm-kicker">${en ? 'INDUSTRY COMPETITIVE MATRIX' : '產業競爭關係對照'}</p><h3>${esc(sectionTitle)}</h3><p class="nvm-landscape-lede">${esc(sectionIntro)}</p>${legend}</header>${mapFold('reference',en?`Comparison table: ${data.vendors.length} companies`:`對照表：${data.vendors.length} 家廠商`,`<div class="nvm-landscape-table-wrap" role="region" tabindex="0" aria-label="${esc(sectionTitle)}"><table class="nvm-table nvm-vendor-landscape-table"><caption class="nvm-small">${esc(sectionTitle)}</caption><thead><tr>${colLabels.map(l => `<th scope="col">${esc(l)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`)}</section>`;
}

/**
 * 渲染全頁廠商專利地圖面板
 * 扁平化結構：標頭 ➔ 查找 ➔ 判讀說明 ➔ 優先權日時間軸 ➔ Filing Company 快速導覽 ➔ 各公司專利地圖案卷 ➔ 競爭關係附錄
 * @param {object} data 專利資料物件
 * @param {string} language 語系 ('zh' | 'en')
 * @param {function} cite 引用輔助函式
 */
export function renderVendorPatentMaps(data, language, cite, discoveryCatalog = null) {
  const en = language === 'en';
  validateVendorPatentMaps(data);

  const vendorNavTitle = en ? 'Company dossier shortcuts:' : '廠商案卷快速連結：';

  return `<article id="patent-maps" class="nvm-panel nvm-patent-maps-editorial" data-nvm-panel>${editorialHeader(data, en)}${sourceCountsHtml(data,en)}${renderMapExplorer(data,en)}${candidateSummaryHtml(data,en)}${companyDisclosuresHtml(data,en)}${discoveryCatalog ? renderPatentDiscovery(discoveryCatalog,data,language) : ''}${renderFamilyTopology(data.familyTopology,language)}<section id="nvm-map-evidence" class="nvm-map-evidence" tabindex="-1"><h3>${en?'How to Read This Map':'如何判讀這張地圖'}</h3><p>${esc(evidenceNote(en))} ${evidenceLinks(en)}</p><p>${en?'Technology portfolios are editorial groupings, not legal patent families. One publication may appear in several portfolios. Company headings follow product lineage; the assignee on each record remains separate.':'技術組合是編輯分類，不等於法律上的專利家族；同一公報可能跨組合收錄。廠商標題沿產品承接脈絡整理，各筆公報的受讓人另行列示。'}</p></section>${renderPriorityTimeline(data,en)}<nav id="nvm-entity-nav" class="nvm-vendor-nav nvm-entity-nav" tabindex="-1" aria-label="${en ? 'Company Dossiers' : '廠商案卷選單'}"><span class="nvm-vendor-nav-title">${vendorNavTitle}</span><div class="nvm-entity-pills">${data.vendors.map(v => {
    const vPatents = v.families.flatMap(f => f.patents);
    return `<a href="#vendor-${esc(v.id)}" class="nvm-entity-pill"><strong>${esc(v.shortName)}</strong><span>(${vPatents.length} ${en ? 'records' : '筆'})</span></a>`;
  }).join('')}</div></nav><div class="nvm-vendor-studies" id="nvm-map-dossiers" tabindex="-1">${data.vendors.map(v => renderVendorStudy(v, en, cite)).join('')}</div>${renderCompetitiveMatrix(data, en)}<nav class="nvm-bottom-nav" aria-label="${en ? 'Patent Maps Navigation' : '專利地圖章節導覽'}"><a href="#panorama">${en ? 'Return to the Atlas Overview' : '回到技術全景目錄'}</a><a href="#ip-directory">${en ? 'Continue to IP Cells Directory' : '接著讀：IP 單元與操作原理'}</a></nav></article>`;
}

// 優先權日時間軸：每家廠商一列、每筆收錄一點，依優先權年排列、依收錄狀態上色。
// 只讀既有的 priorityDate 與 legalStatus；期滿日多數未核定，所以不推算到期年。
// 建置時輸出靜態 SVG，不需要 JavaScript，也能列印；表格版列出同一份統計。
function renderPriorityTimeline(data, en) {
  const allRecords = data.vendors.flatMap(vendor => vendor.families.flatMap(family => family.patents.map(patent => ({vendor, patent}))));
  const records = allRecords.filter(({patent}) => typeof patent.priorityDate === 'string' && /^\d{4}-\d{2}-\d{2}$/u.test(patent.priorityDate)).map(record => ({...record, year: Number(record.patent.priorityDate.slice(0, 4))}));
  const unknownCount = allRecords.length - records.length;
  const unknownNote = en ? `${unknownCount} records with unknown priority dates are excluded from the timeline.` : `${unknownCount} 筆優先權日未知，未列入時間軸。`;
  if (!records.length) return `<section class="nvm-priority-timeline" id="nvm-priority-timeline"><h3>${en ? 'Priority-Date Timeline' : '優先權日時間軸'}</h3><p>${unknownNote}</p></section>`;
  const years = records.map(record => record.year);
  const first = Math.floor(Math.min(...years) / 5) * 5;
  const last = Math.ceil((Math.max(...years) + 1) / 5) * 5;
  const left = 190, right = 965, top = 30, lane = 38, rows = 5;
  const yearWidth = (right - left) / (last - first);
  const height = top + data.vendors.length * lane + 30;
  const x = year => left + (year - first) * yearWidth;
  const statuses = ['active', 'expired', 'unverified'];
  const count = (list, status) => list.filter(record => record.patent.legalStatus === status).length;
  const ticks = [];
  for (let year = first; year <= last; year += 5) ticks.push(`<line class="nvm-timeline-grid" x1="${x(year)}" y1="${top - 6}" x2="${x(year)}" y2="${height - 24}"/><text x="${x(year)}" y="${height - 8}" text-anchor="middle">${year}</text>`);
  const lanes = data.vendors.map((vendor, index) => {
    const y = top + index * lane;
    const own = records.filter(record => record.vendor === vendor).sort((a, b) => a.patent.priorityDate.localeCompare(b.patent.priorityDate) || a.patent.id.localeCompare(b.patent.id));
    const seen = new Map();
    const perYear = own.reduce((counts, {year}) => counts.set(year, (counts.get(year) || 0) + 1), new Map());
    const dots = own.map(({patent, year}) => {
      const slot = seen.get(year) || 0;
      seen.set(year, slot + 1);
      // 同年多筆時先往下堆 5 列，再往右開新欄；欄數放不下時縮小欄距，點仍留在該年的寬度內。
      const columns = Math.ceil(perYear.get(year) / rows);
      const step = columns > 1 ? Math.min(5.2, (yearWidth - 3 - 2.4) / (columns - 1)) : 5.2;
      const cx = x(year) + 3 + Math.floor(slot / rows) * step;
      const cy = y + 7 + (slot % rows) * 6;
      return `<circle class="nvm-timeline-dot" data-status="${esc(patent.legalStatus)}" data-id="${esc(patent.id)}" data-priority="${esc(patent.priorityDate)}" cx="${cx.toFixed(1)}" cy="${cy}" r="2.4"><title>${esc(`${patent.id} · ${en ? 'priority' : '優先權日'} ${patent.priorityDate} · ${patentStatus(patent, en)} · ${patent.title}`)}</title></circle>`;
    }).join('');
    return `<g data-timeline-vendor="${esc(vendor.id)}"><line class="nvm-timeline-lane" x1="${left - 180}" y1="${y + lane - 3}" x2="${right}" y2="${y + lane - 3}"/><text x="${left - 12}" y="${y + 22}" text-anchor="end">${esc(vendor.shortName)} · ${own.length}</text>${dots}</g>`;
  }).join('');
  const total = statuses.map(status => `${recordedStatus(status, en)} ${count(records, status)}`).join(en ? ', ' : '、');
  const summary = en
    ? `${data.vendors.length} companies, ${records.length} records by priority year (${first}–${last - 1}): ${total}.`
    : `${data.vendors.length} 家廠商、${records.length} 筆收錄依優先權年排列（${first}–${last - 1}）：${total}。`;
  const rowsHtml = data.vendors.map(vendor => {
    const own = records.filter(record => record.vendor === vendor);
    const ownYears = own.map(record => record.year);
    return `<tr><th scope="row">${esc(vendor.shortName)}</th><td>${own.length}</td>${statuses.map(status => `<td>${count(own, status)}</td>`).join('')}<td>${ownYears.length ? Math.min(...ownYears) : '—'}</td><td>${ownYears.length ? Math.max(...ownYears) : '—'}</td></tr>`;
  }).join('');
  return `<section class="nvm-priority-timeline" id="nvm-priority-timeline" aria-labelledby="nvm-priority-timeline-heading"><h3 id="nvm-priority-timeline-heading">${en ? 'Priority-Date Timeline' : '優先權日時間軸'}</h3><p>${unknownNote}</p><p>${en ? `Each dot is one record, placed by its priority year and coloured by recorded status. Most term dates are not determined in this dataset, so the timeline does not project expiry years; recorded status is not a current legal determination.` : `每一點是一筆收錄，依優先權年排列、依收錄狀態上色。本資料多數期滿日未核定，所以時間軸不推算到期年；收錄狀態也不是即時法律判定。`}</p><ul class="nvm-timeline-legend">${statuses.map(status => `<li><span class="nvm-timeline-key" data-status="${status}" aria-hidden="true"></span>${recordedStatus(status, en)} ${count(records, status)}</li>`).join('')}</ul><p class="nvm-timeline-hint">${en ? 'Scroll the timeline sideways to see every year.' : '請左右捲動時間軸，查看所有年份。'}</p><div class="nvm-timeline-wrap" role="region" tabindex="0" aria-label="${en ? 'Priority-date timeline; scroll horizontally on small screens' : '優先權日時間軸；窄螢幕可橫向捲動'}"><svg viewBox="0 0 1000 ${height}" role="img" aria-labelledby="nvm-priority-timeline-title nvm-priority-timeline-desc"><title id="nvm-priority-timeline-title">${en ? 'Patent records by company and priority year' : '各廠商收錄的優先權年分布'}</title><desc id="nvm-priority-timeline-desc">${esc(summary)}</desc>${ticks.join('')}${lanes}</svg></div><details class="nvm-timeline-table"><summary>${en ? 'Show the timeline as a table' : '以表格檢視時間軸'}</summary><table><caption>${esc(summary)}</caption><thead><tr><th scope="col">${en ? 'Company / IP lineage' : '廠商／IP 沿革'}</th><th scope="col">${en ? 'Records' : '收錄'}</th>${statuses.map(status => `<th scope="col">${recordedStatus(status, en)}</th>`).join('')}<th scope="col">${en ? 'Earliest priority year' : '最早優先權年'}</th><th scope="col">${en ? 'Latest priority year' : '最晚優先權年'}</th></tr></thead><tbody>${rowsHtml}</tbody></table></details></section>`;
}

/**
 * 匯出專利地圖為 Markdown 格式
 */
export function vendorPatentMapsMarkdown(data, sourceMarkdown, language, discoveryCatalog = null) {
  validateVendorPatentMaps(data);
  const en = language === 'en';
  let md = `\n\n## ${en ? 'NVM Patent Maps · By Filing Company' : '具名機構核心專利地圖（By Filing Company 分析）'}\n\n`;
  md += `${sourceCountEntries(data,en).map(([label,count])=>`- **${label}**: ${count}`).join('\n')}\n\n${en ? 'Distinct publication counts; not active rights, pending applications or patent families.' : '按不同公報號計數，不是有效權利、待審申請案或專利家族數。'}\n\n${historicalStatsNote(en)}\n\n${candidateSummaryMarkdown(data,en)}`;
  if (discoveryCatalog) md += patentDiscoveryMarkdown(discoveryCatalog,data,language).replaceAll('(data/nvm-patent-discovery-catalog.json)','(nvm-patent-discovery-catalog.json)');
  md += companyDisclosuresMarkdown(data,en);
  md += familyTopologyMarkdown(data.familyTopology,language);
  md += `${en?'Dataset date':'資料日期'}: ${data.asOf}\n\n${evidenceNote(en)}\n\n[USPTO](https://www.uspto.gov/patents/basics/essentials) · [${en?'Patent term':'專利期間'}](https://www.uspto.gov/patents/laws/patent-term-calculator)\n\n`;

  md += `### ${en ? 'NVM Company Publication Inventory' : 'NVM 廠商公報收錄矩陣'}\n\n`;
  md += `| ${en ? 'Vendor' : '廠商 (Vendor)'} | ${en ? 'Headquarters' : '總部／區域'} | ${en ? 'Core Technology Domain' : '核心技術領域'} | ${en ? 'Publication Records' : '公報紀錄數'} | ${en ? 'Technology Groups' : '技術分組'} |\n`;
  md += `|---|---|---|:---:|---|\n`;
  for (const v of data.vendors) {
    const total = v.families.reduce((sum, f) => sum + f.patents.length, 0);
    const fams = v.families.map(f => `${f.name} (${f.patents.length})`).join('; ');
    md += `| **${v.name}** (${v.shortName}) | ${plainMarkdown(knownOrUnknown(v.headquarters,en))} | ${plainMarkdown(knownOrUnknown(v.businessModel || v.strategy,en))} | **${total}** | ${fams} |\n`;
  }
  const allTotal = data.vendors.reduce((acc, v) => acc + v.families.reduce((s, f) => s + f.patents.length, 0), 0);
  const allFams = data.vendors.reduce((acc, v) => acc + v.families.length, 0);
  md += `| **${en ? 'All Companies / Lineages' : '全部廠商／沿革'}** | ${en ? 'Global Multi-Jurisdiction' : '全球半導體重鎮'} | ${en ? 'Full-Spectrum OTP / MTP / Flash / MRAM / ReRAM / NRAM / PUF' : '全譜系 OTP / MTP / Flash / MRAM / ReRAM / NRAM / PUF'} | **${allTotal}** | ${allFams} ${en ? 'Technology Groups' : '個技術分組'} |\n\n`;

  for (const v of data.vendors) {
    const vPatents = v.families.flatMap(f => f.patents);
    if (metadataVendorOnly(v)) { md += metadataVendorMarkdown(v,en); continue; }
    const vActive = vPatents.filter(p => p.legalStatus === 'active').length;
    const vExpired = vPatents.filter(p => p.legalStatus === 'expired').length;
    const vUnverified=vPatents.filter(p=>p.legalStatus==='unverified').length;

    md += `### ${v.name} (${v.shortName})\n\n`;
    if(v.nameSource)md+=`${sourcedNoteMarkdown(v.nameSource,en)}\n\n${v.attributionNote}\n\n`;
    else if(v.attributionNote)md+=`${v.attributionNote}\n\n`;
    if(v.personnelSource)md+=`${sourcedNoteMarkdown(v.personnelSource,en)}\n\n`;
    md += `- **${en ? 'Headquarters' : '總部'}**: ${v.headquarters}\n`;
    md += `- **${en ? 'Founded' : '創立年份'}**: ${v.founded}\n`;
    md += `- **${v.dossierReview?(en?'Inventors in Selected Publications':'所選公報發明人'):(en ? 'Leadership' : '核心研發/發明人')}**: ${v.founders}\n`;
    md += `- **${en ? 'Business Model' : '商業模式'}**: ${v.businessModel}\n`;
    md += `- **${en ? 'Recorded Portfolio Status' : '組合收錄狀態'}**: ${en ? `${vActive} listed active in index · ${vExpired} expired${vUnverified?' · '+vUnverified+' Needs verification':''}` : `索引標示有效 ${vActive} 筆 · 屆滿 ${vExpired} 筆${vUnverified?' · 待核對 '+vUnverified+' 筆':''}`}\n`;
    md += `\n#### ${en ? 'Historical Company Statistics · Not Reverified' : '歷史公司統計・未重新核實'}\n\n${historicalStatsNote(en)}\n\n`;
    if(!v.patentStats.metricSources?.totalGrantedWorldwide) md += `- **${en ? 'Global Patents' : '全球核准專利'}**: ${v.patentStats.totalGrantedWorldwide}\n`;
    if(v.patentStats.grantedSource){
      const s=v.patentStats.grantedSource;
      md+=`- [${en?'Company briefing':'公司簡報'} · ${s.date} · ${en?'p.':'第'} ${s.page}${en?'':' 頁'}](${s.url}#page=${s.page}) — ${en?'Company-reported total; not the map count or currently active patents.':'公司揭露總量，非本地圖收錄數或目前有效件數。'}\n`;
    }
    for(const key of metricKeys){
      const source=v.patentStats.metricSources?.[key];
      if(source)md+=`- **${source.label}**: ${v.patentStats[key]} — ${metricSourceMarkdown(v.patentStats,key,en)}\n`;
    }
    md += `- **${en ? 'Patent Strategy' : '專利護城河戰略'}**: ${v.strategy}\n\n`;

    for(const source of v.researchSources||[])md+=`${sourcedNoteMarkdown(source,en)}\n\n`;
    for (const f of v.families) {
      if (metadataFamilyOnly(f)) { md += metadataFamilyMarkdown(f,en); continue; }
      md += `#### ${f.name} (${f.technologyType})\n\n`;
      md += `*${f.tagline}*\n\n`;
      md += `- **${en ? 'Cell Topology' : '單元拓撲'}**: ${f.cellTopology}\n`;
      md += `- **${en ? 'Physical Mechanism' : '儲存物理'}**: ${f.physicalMechanism}\n`;
      md += `- **${en ? 'Process Node' : '製程節點'}**: ${f.processNode}\n\n${f.summary}\n\n`;

      for (const p of f.patents) {
        if (metadataOnly(p)) { md += metadataMarkdown(p,en); continue; }
        md += `##### [${p.id}](${p.url}) · ${p.title}\n\n`;
        if (p.recordStatus) md += `${sourceStateLabel(p,en)}${summaryReviewMarkdown(p,en)}\n\n`;
        if (p.summaryReviewStatus === 'shared-template') md += `> ${sharedSummaryNote(en)}\n\n`;
        if(p.correctedFrom||p.frontPageSource)md+=`> ${correctionMarkdown(p,en)}\n\n`;
        for(const source of p.researchSources||[])md+=`${sourcedNoteMarkdown(source,en)}\n\n`;
        if(p.attributionReview)md+=`> ${sourcedNoteMarkdown(p.attributionReview,en,Boolean(p.historicalAttribution))}\n\n`;
        if(assigneeBasisNote(p))md+=`> **${en?'Assignee Basis':'受讓人依據'}**: ${assigneeBasisNote(p)}\n\n`;
        md += `- **${en ? 'Recorded Status' : '收錄狀態'}**: ${patentStatus(p,en)} (${en ? 'Recorded term date:' : '收錄期滿日:'} ${p.expirationDate})\n`;
        md += `- **${en ? 'Category & Generation' : '分類與世代'}**: ${en ? p.patentCategoryEn : p.patentCategory} · ${en ? p.generationEn : p.generation}\n`;
        md += `- **${p.publicationType==='application'?(en?'Priority / Application Publication':'優先權日 / 申請公開日'):(en ? 'Priority / Grant' : '優先權日 / 核准日')}**: ${p.priorityDate ?? notPrinted(en)} / ${p.publicationDate||p.grantDate}\n`;
        md += `- **${p.identityRole==='applicant'?(en?'Applicant on Publication':'公報列載申請人'):(en ? 'Assignee' : '收錄受讓人')}**: ${p.assignee ?? notPrinted(en)}\n`;
        md += `- **${en ? 'Technical Problem' : '技術問題'}**: ${p.coreProblem}\n`;
        md += `- **${en ? 'Product Linkage' : '產品承接'}**: ${p.productLink}\n`;
        md += `- **${en ? 'Inventors' : '發明人'}**: ${p.inventors}\n`;
        md += `- **${en ? 'Claim 1 Reading' : '獨立權利項導讀'}**: ${p.claimFocus}\n`;
        md += `- **${en ? 'Existing FTO Note · Requires Case Review' : '既有 FTO 筆記・待個案核對'}**: ${en ? p.ftoStatusEn : p.ftoStatus}\n`;
        md += `- **${en ? 'Physical Solution' : '物理機制'}**: ${p.mechanism}\n`;
      }
    }

    md += `#### ${en?'Technology Milestones':'技術里程碑'}\n\n`;
    for (const m of v.milestones) md += `- **${m.period} · ${m.theme}** (${m.era}) — ${m.summary} ${m.nodes} · ${m.keyPatents}\n`;

    if (v.litigationDefense) {
      const lit = v.litigationDefense;
      md += `#### ${v.dossierReview?(en?'Claim Boundaries and Comparison':'權利項邊界與比較'):(en ? 'Patent Defense Strategy & Landmark Litigation' : '專利防禦戰略與指標訴訟攻防')}: ${lit.title}\n\n`;
      md += `${lit.overview}\n\n`;
      for (const b of (lit.keyBattles || [])) {
        md += `##### ${b.heading}\n\n${b.detail}\n\n`;
      }
      md += `> **${en ? 'Existing FTO Note · Requires Case Review' : '既有 FTO 筆記・待個案核對'}**: ${lit.ftoVerdict}\n\n`;
    }
  }

  md += `### ${en ? 'Appendix: Industry Competitive Landscape Matrix' : '附錄：NVM 全球產業競爭格局與營運矩陣'}\n\n`;
  md += `| ${en ? 'No. & Filing Entity' : '序號與專利申請機構'} | ${en ? 'Key Portfolios' : '代表專利組合'} | ${en ? 'Physical Mechanism' : '儲存物理機制'} | ${en ? 'Milestone Patents' : '代表專利公報'} | ${en ? 'Foundry & Scale' : '代工平台與量產規模'} |\n`;
  md += `| :--- | :--- | :--- | :--- | :--- |\n`;
  for (let i = 0; i < data.vendors.length; i++) {
    const v = data.vendors[i];
    const no = String(i + 1).padStart(2, '0');
    const fam = v.families.map(f => `${f.name.split(' ')[0]} (${f.technologyType})`).join('；');
    const phy = v.families.map(f => `${f.name.split(' ')[0]}: ${knownOrUnknown(f.physicalMechanism,en)}`).join('；');
    const pat = v.families.flatMap(f => f.patents).map(p => `[${p.id} (${patentStatus(p,en)})](${p.url})${p.recordStatus ? ' — '+sourceStateLabel(p,en) : ''}${p.attributionReview?" — "+sourcedNoteMarkdown(p.attributionReview,en,Boolean(p.historicalAttribution)):""}${p.researchSources?"<br>"+p.title+"<br>"+p.researchSources.map(source=>sourcedNoteMarkdown(source,en)).join("<br>"):""}${p.correctedFrom||p.frontPageSource?"<br>"+correctionMarkdown(p,en):""}`).join(', ');
    const fnd = metadataVendorOnly(v) ? (en ? 'Unknown / not reviewed' : '未知／未核對') : `${v.patentStats.foundryCoverage} (${v.patentStats.waferShipment})${v.patentStats.metricSources ? '<br>'+['foundryCoverage','waferShipment'].map(key=>metricSourceMarkdown(v.patentStats,key,en)).join('<br>') : ''}`;
    md += `| ${no}. ${v.shortName}${v.nameSource?"<br>"+v.name+"<br>"+sourcedNoteMarkdown(v.nameSource,en):""}${v.attributionNote?"<br>"+v.attributionNote:""}${v.personnelSource?"<br>"+sourcedNoteMarkdown(v.personnelSource,en):""} | ${fam} | ${phy} | ${pat} | ${fnd} |\n`;
  }
  md += '\n\n';

  return md;
}
