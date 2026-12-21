import {isReissueGrant, validateReissueBibliography} from './nvm-reissue-bibliography.mjs';
import {validatePublicationIdentity, validateHistoricalAttribution} from './nvm-historical-attribution.mjs';
import {validatePublicationBibliography} from './nvm-publication-bibliography.mjs';
import crypto from 'node:crypto';

const defaultReviewTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

// Date-only review records use a declared IANA calendar, not the UTC date of
// the same instant. New records persist this calendar with their fingerprint.
export function reviewCalendarDate(now = new Date(), timeZone = defaultReviewTimeZone) {
  const parts = new Intl.DateTimeFormat('en-CA', {timeZone, year:'numeric', month:'2-digit', day:'2-digit'}).formatToParts(now);
  const part = name => parts.find(item => item.type === name).value;
  return `${part('year')}-${part('month')}-${part('day')}`;
}

// All 396 preserved fabricated records used pages 9..26. Include 1..26 so
// correcting the current page cannot erase that known evidence. The current
// page is also checked if it falls outside this range. This is a denylist of
// observed recipes, never proof that an unlisted URL or fingerprint is valid.
const knownSyntheticCache = new Map();
function syntheticRecipes(p) {
  const key = `${p.id}|${p.grantDate}`;
  if (knownSyntheticCache.has(key)) return knownSyntheticCache.get(key);
  const urlFor = hash => `https://patentimages.storage.googleapis.com/${hash.slice(0,2)}/${hash.slice(2,4)}/${hash.slice(4,6)}/${hash.slice(0,14)}/${p.id.replace(/B[12]|A[12]/, '')}.pdf`;
  const pages = new Map();
  for (let page = 1; page <= 26; page++) {
    const hash = crypto.createHash('sha256').update(`${p.id}-${p.grantDate}-${page}`).digest('hex');
    pages.set(hash, urlFor(hash));
  }
  const correction = crypto.createHash('sha256').update(`corr-${p.id}-${p.grantDate}`).digest('hex');
  const recipes = {pages, urls:new Set(pages.values()), correction, correctionUrl:urlFor(correction), urlFor};
  if (knownSyntheticCache.size >= 1024) knownSyntheticCache.delete(knownSyntheticCache.keys().next().value);
  knownSyntheticCache.set(key, recipes);
  return recipes;
}

export function rejectSyntheticPublicationEvidence(p, sources = [...(p.researchSources || []), p.frontPageSource, p.correctedFrom?.source]) {
  const recipes = syntheticRecipes(p);
  const seen = new Set();
  function visit(source) {
    if (!source || seen.has(source)) return;
    seen.add(source);
    if (source.pdfSHA256 === recipes.correction || source.url === recipes.correctionUrl) throw new Error(`首頁證據不得使用案號與日期的合成更正網址或雜湊：${p.id}`);
    let current;
    if (Number.isInteger(source.page) && (source.page < 1 || source.page > 26)) current = crypto.createHash('sha256').update(`${p.id}-${p.grantDate}-${source.page}`).digest('hex');
    if (recipes.pages.has(source.pdfSHA256) || recipes.urls.has(source.url) || current && (source.pdfSHA256 === current || source.url === recipes.urlFor(current))) throw new Error(`公報證據不得使用案號、日期與頁碼的合成雜湊或網址：${p.id}`);
    const gcsMatch = typeof source.url === 'string' && source.url.match(/patentimages\.storage\.googleapis\.com\/([0-9a-f]{2})\/([0-9a-f]{2})\/([0-9a-f]{2})\/([0-9a-f]{14})\//i);
    if (gcsMatch && typeof source.pdfSHA256 === 'string') {
      const seg = (gcsMatch[1] + gcsMatch[2] + gcsMatch[3] + gcsMatch[4]).toLowerCase();
      const sha = source.pdfSHA256.toLowerCase();
      if (sha.startsWith(seg) || seg === sha.slice(0, 6) + sha.slice(0, 14)) {
        throw new Error(`公報證據不得以 pdfSHA256 拼接 patentimages 路徑：${p.id}`);
      }
    }
    for (const reference of source.references || []) visit(reference);
  }
  for (const source of sources) visit(source);
}

// Preserve legacy dossiers without inventing a fingerprint attestation. When
// the new attestation exists, its fields must agree with the publication PDF.
export function validateDossierSourceContract(p) {
  if (p.correctedFrom != null) {
    for (const key of ['id', 'note']) requiredText(p.correctedFrom[key], `correctedFrom.${key}`);
    sourceUrl(p.correctedFrom.url, 'correctedFrom.url');
    if (!p.correctedFrom.source) throw new Error('更正來源缺少 correctedFrom.source');
  }
  const integrity = p.sourceIntegrity;
  if (integrity == null) return;
  if (integrity.status !== 'bytes-fingerprinted' || integrity.method !== 'sha256-of-supplied-pdf-bytes' || !Number.isInteger(integrity.pdfByteLength) || integrity.pdfByteLength <= 0) throw new Error('案卷 PDF 位元組來源契約不完整');
  const first = p.researchSources?.[0], front = p.frontPageSource;
  if (!first || !front || front.page !== 1 || front.url !== first.url || front.pdfSHA256 !== first.pdfSHA256 || front.date !== first.date || front.dateKind !== 'published' || first.dateKind !== 'published') throw new Error('案卷首頁與權利項來源必須對應同一公報 PDF');
  const fetchedOn = dateOnly(integrity.fetchedOn, 'sourceIntegrity.fetchedOn');
  const reviewedOn = dateOnly(p.reviewedOn, 'reviewedOn');
  const publishedOn = dateOnly(first.date, 'publication.date');
  const today = reviewCalendarDate(new Date(), integrity.reviewTimeZone || defaultReviewTimeZone);
  if (fetchedOn < publishedOn || fetchedOn > today || reviewedOn < fetchedOn || reviewedOn > today) throw new Error('案卷來源抓取與判讀日期矛盾');
  if (p.legalStatus !== 'unverified') {
    const status = p.statusSource;
    if (!status || !p.researchSources.slice(1).some(source => JSON.stringify(source) === JSON.stringify(status))) throw new Error('有效或屆滿案卷缺少獨立狀態來源');
  }
}

const metadataFields = ['id', 'applicationNumber', 'originalTitle', 'jurisdiction', 'kindCode', 'publicationType', 'publicationDate', 'identityRole', 'assignee'];

// Serialized records retain a review attestation, not PDF bytes. This validates
// the contract; only the builder below computes the fingerprint from bytes.
export function validateMetadataRecord(p) {
  if (p?.recordStatus !== 'source-verified' || p.tier !== 2) throw new Error('Metadata record must be source-verified Tier 2');
  for (const field of ['id', 'applicationNumber', 'originalTitle', 'title', 'jurisdiction', 'kindCode']) requiredText(p[field], field);
  const supportedUtility = ['A', 'A1', 'A2', 'B1', 'B2'].includes(p.kindCode) && new RegExp(`^US\\d+${p.kindCode}$`, 'u').test(p.id);
  if (p.jurisdiction !== 'US' || !(supportedUtility || isReissueGrant(p))) throw new Error('Unsupported or inconsistent publication jurisdiction / kind code');
  const type = ['A1', 'A2'].includes(p.kindCode) ? 'application' : 'grant';
  if (p.publicationType !== type || !['assignee', 'applicant', 'inventor'].includes(p.identityRole)) throw new Error('Publication type or identity role is inconsistent');
  dateOnly(p.publicationDate, 'publicationDate');
  if (type === 'application' ? p.grantDate !== null : dateOnly(p.grantDate, 'grantDate') !== p.publicationDate) throw new Error('Grant date must match the grant publication, and be null for applications');
  if (p.priorityDate != null && dateOnly(p.priorityDate, 'priorityDate') > p.publicationDate) throw new Error('Priority date is later than publication');
  if (p.inventors != null) requiredText(p.inventors, 'inventors');
  if (p.legalStatus !== 'unverified' || p.expirationDate !== null || p.globalFamily !== null) throw new Error('Metadata-only records must keep legal status, term and family unknown');
  if (p.correctedFrom != null || ['claimFocus', 'coreProblem', 'mechanism', 'productLink'].some(field => p[field] != null)) throw new Error('Metadata-only records must not carry unreviewed dossier analysis');
  requiredText(p.origin?.cohort, 'origin.cohort');
  requiredText(p.origin?.sourceRef, 'origin.sourceRef');
  const url = new URL(sourceUrl(p.url, 'url'));
  if (url.hostname !== 'patents.google.com' || !url.pathname.startsWith(`/patent/${p.id}/`)) throw new Error('Publication landing page must match the publication ID');
  const front = p.frontPageSource;
  requiredText(front?.title, 'frontPageSource.title');
  requiredText(front?.note, 'frontPageSource.note');
  const pdfUrl = sourceUrl(front?.url, 'frontPageSource.url');
  const host = new URL(pdfUrl).hostname;
  if (host !== 'patentimages.storage.googleapis.com' && host !== 'uspto.gov' && !host.endsWith('.uspto.gov')) throw new Error('Unsupported publication PDF host');
  if (front.page !== 1 || front.date !== p.publicationDate || front.dateKind !== 'published' || !/^[a-f0-9]{64}$/u.test(front.pdfSHA256 || '')) throw new Error('Publication front-page evidence is incomplete');
  const integrity = p.sourceIntegrity;
  if (integrity?.status !== 'bytes-fingerprinted' || integrity.method !== 'sha256-of-supplied-pdf-bytes' || !Number.isInteger(integrity.pdfByteLength) || integrity.pdfByteLength <= 0) throw new Error('Actual PDF fingerprint record is required');
  const fetchedOn = dateOnly(integrity.fetchedOn, 'sourceIntegrity.fetchedOn');
  const review = p.metadataReview;
  const reviewedOn = dateOnly(review?.reviewedOn, 'metadataReview.reviewedOn');
  requiredText(review.reviewer, 'metadataReview.reviewer');
  requiredText(review.note, 'metadataReview.note');
  if (!Array.isArray(review.fields) || metadataFields.some(field => !review.fields.includes(field))) throw new Error('Metadata review does not cover required fields');
  if (review.artifactSha256 !== front.pdfSHA256 || review.sourceUrl !== pdfUrl || p.reviewedOn !== reviewedOn || fetchedOn < p.publicationDate || reviewedOn < fetchedOn || fetchedOn > reviewCalendarDate(new Date(), integrity.reviewTimeZone || defaultReviewTimeZone) || reviewedOn > reviewCalendarDate(new Date(), integrity.reviewTimeZone || defaultReviewTimeZone)) throw new Error('Metadata review, source fingerprint or dates do not match');
  if (!Array.isArray(p.researchSources) || p.researchSources.length !== 1 || p.researchSources[0].url !== pdfUrl || p.researchSources[0].pdfSHA256 !== front.pdfSHA256 || p.researchSources[0].page !== 1 || p.researchSources[0].date !== p.publicationDate || p.researchSources[0].dateKind !== 'published') throw new Error('Metadata source must be the reviewed front page');
  validatePublicationIdentity(p);
  validateHistoricalAttribution(p);
  validatePublicationBibliography(p);
  validateReissueBibliography(p);
  rejectSyntheticPublicationEvidence(p);
  validateClaimReview(p);
}


/** Optional technical reading; metadata provenance and unknown legal/family fields stay mandatory. */
export function validateClaimReview(p) {
  const r = p.claimReview;
  if (r == null) return;
  if (r.schemaVersion !== '1.0' || r.status !== 'claim1-text-reviewed' || r.claimNumber !== 1 || r.publicationId !== p.id) throw new Error('Unsupported Claim 1 review status or publication');
  requiredText(r.reviewer, 'claimReview.reviewer');
  const reviewedOn = dateOnly(r.reviewedOn, 'claimReview.reviewedOn');
  if (reviewedOn < p.sourceIntegrity.fetchedOn || reviewedOn > reviewCalendarDate(new Date(), r.reviewTimeZone || defaultReviewTimeZone)) throw new Error('Claim review date is inconsistent');
  if (!Number.isInteger(r.pdfPageCount) || r.pdfPageCount < 2) throw new Error('Claim review PDF page count missing');
  const validPage = page => Number.isInteger(page) && page >= 2 && page <= r.pdfPageCount;
  const s = r.source;
  if (!s || sourceUrl(s.url, 'claimReview.source.url') !== p.frontPageSource.url || s.pdfSHA256 !== p.frontPageSource.pdfSHA256 || s.date !== p.publicationDate || s.dateKind !== 'published' || !validPage(s.page) || !Number.isInteger(s.printedColumn) || s.printedColumn < 1) throw new Error('Claim review source, hash or page does not match publication');
  if (typeof r.auditRef !== 'string' || !/^docs\/research\/patent-map\/[a-z0-9-]+\.json#[A-Z0-9]+$/u.test(r.auditRef) || !r.auditRef.endsWith(`#${p.id}`)) throw new Error('Claim review audit reference missing');
  const availableFigures = r.evidenceScope?.figures === 'available-figures-aligned';
  const scope = {claim1:'text-reviewed', dependentClaims:'boundary-notes-only', figures:availableFigures ? 'available-figures-aligned' : 'figures-1-to-3-aligned', specification:'disclosure-only', currentTitle:'unverified', legalStatus:'unverified', globalFamily:'unverified', measuredPerformance:'unverified'};
  if (!r.evidenceScope || Object.keys(r.evidenceScope).length !== Object.keys(scope).length || Object.entries(scope).some(([key,value]) => r.evidenceScope[key] !== value)) throw new Error('Claim review must preserve evidence boundaries and unknowns');
  for (const language of ['zh','en']) {
    const c = r.content?.[language];
    for (const key of ['summary','dependentClaimBoundary','specificationBoundary','unknowns']) requiredText(c?.[key], `claimReview.content.${language}.${key}`);
    if (!Array.isArray(c.limitations) || !c.limitations.length) throw new Error('Claim limitations missing');
    for (const item of c.limitations) requiredText(item, 'claimReview.limitation');
  }
  if (r.content.zh.limitations.length !== r.content.en.limitations.length) throw new Error('Claim limitations must align across languages');
  if (availableFigures) {
    validateAvailableClaimFigures(p, r, validPage);
  } else {
    if (r.figureInventory != null) throw new Error('A complete figure inventory requires the available-figures evidence scope');
    if (!Array.isArray(r.figureAlignment) || r.figureAlignment.length !== 3 || r.figureAlignment.some((f,index) => f.figure !== index + 1 || !validPage(f.page) || !validPage(f.discussionPage) || !Number.isInteger(f.discussionColumn) || f.discussionColumn < 1)) throw new Error('Claim review requires aligned Figures 1–3 with page references');
  }
  for (const f of r.figureAlignment) for (const language of ['zh','en']) requiredText(f.note?.[language], `claimReview.figure.${language}`);
}

/** A shorter alignment needs a source-bound, complete drawing inventory; an omitted figure alone is not evidence. */
function validateAvailableClaimFigures(p, r, validPage) {
  const aligned = r.figureAlignment;
  if (!Array.isArray(aligned) || aligned.length < 1 || aligned.length > 2 || aligned.some((f,index) => f.figure !== index + 1 || !validPage(f.page) || !validPage(f.discussionPage) || !Number.isInteger(f.discussionColumn) || f.discussionColumn < 1)) throw new Error('Available-figure review requires one or two actual, sequential figures with page references');
  const figures = aligned.map(f => f.figure), inventory = r.figureInventory;
  const sameNumbers = value => Array.isArray(value) && value.length === figures.length && value.every((n,index) => n === figures[index]);
  const imageHash = value => typeof value === 'string' && /^[a-f0-9]{64}$/u.test(value);
  if (!inventory || inventory.schemaVersion !== '1.0' || inventory.status !== 'all-drawing-sheets-visually-reviewed' || inventory.auditRef !== r.auditRef || !sameNumbers(inventory.figureNumbers)) throw new Error('Available-figure review requires a complete source-audited figure inventory');
  const source = inventory.source;
  if (!source || sourceUrl(source.url, 'claimReview.figureInventory.source.url') !== p.frontPageSource.url || source.pdfSHA256 !== p.frontPageSource.pdfSHA256 || source.date !== p.publicationDate || source.dateKind !== 'published' || source.page !== 1 || !imageHash(inventory.frontPageImageSHA256)) throw new Error('Figure inventory must bind the actual publication and printed front page');
  const absent = [1,2,3].filter(n => !figures.includes(n));
  if (!Array.isArray(inventory.absentStandardFigures) || inventory.absentStandardFigures.length !== absent.length || inventory.absentStandardFigures.some((n,index) => n !== absent[index])) throw new Error('Figure inventory must explicitly account for unavailable standard figures');
  const sheets = inventory.drawingSheets;
  if (!Number.isInteger(inventory.printedDrawingSheetCount) || inventory.printedDrawingSheetCount < 1 || !Array.isArray(sheets) || sheets.length !== inventory.printedDrawingSheetCount) throw new Error('Figure inventory must cover the printed drawing-sheet count');
  if (new Set(sheets.map(sheet => sheet?.pageImageSHA256)).size !== sheets.length) throw new Error('Drawing sheets must have distinct page-image evidence');
  const observed = new Set();
  for (const [index,sheet] of sheets.entries()) {
    if (!sheet || sheet.sheetNumber !== index + 1 || !validPage(sheet.page) || (index > 0 && sheet.page <= sheets[index-1].page) || sheet.visuallyReviewed !== true || !imageHash(sheet.pageImageSHA256) || !Array.isArray(sheet.figureLabels) || sheet.figureLabels.length === 0 || new Set(sheet.figureLabels).size !== sheet.figureLabels.length) throw new Error('Figure inventory has an incomplete, duplicate or invalid drawing sheet');
    for (const label of sheet.figureLabels) {
      const match = typeof label === 'string' && /^([1-9]\d*)(?:[A-Za-z](?:-[1-9]\d*)?)?$/u.exec(label);
      if (!match || !figures.includes(Number(match[1]))) throw new Error('Drawing-sheet labels disagree with the complete figure inventory');
      observed.add(Number(match[1]));
    }
  }
  if (observed.size !== figures.length || figures.some(n => !observed.has(n)) || aligned.some(f => !sheets.some(sheet => sheet.page === f.page && sheet.figureLabels.some(label => Number(/^([1-9]\d*)/u.exec(label)[1]) === f.figure)))) throw new Error('Each aligned figure must occur on its inventoried drawing page');
  const brief = inventory.briefDescription;
  if (!brief || !validPage(brief.page) || !Number.isInteger(brief.printedColumn) || brief.printedColumn < 1 || brief.visuallyReviewed !== true || !sameNumbers(brief.figureNumbers) || !imageHash(brief.pageImageSHA256)) throw new Error('Figure inventory requires the matching printed brief description');
  requiredText(brief.text, 'claimReview.figureInventory.briefDescription.text');
  for (const language of ['zh','en']) requiredText(inventory.note?.[language], `claimReview.figureInventory.note.${language}`);
}

/** Metadata-only entry point in the existing builder; no fetching or claim generation. */
export function buildMetadataRecord(p, isEnglish) {
  const e = p?.sourceEvidence;
  if (!e || !(e.pdfBytes instanceof Uint8Array) || e.publicationNumber !== p.id) throw new Error('Actual downloaded PDF bytes and matching publication number are required');
  const pdf = Buffer.from(e.pdfBytes);
  if (!pdf.subarray(0, 5).equals(Buffer.from('%PDF-')) || !/%%EOF\s*$/u.test(pdf.subarray(-1024).toString('latin1')) || !Number.isInteger(e.pageCount) || e.pageCount < 1) throw new Error('Invalid PDF bytes or page count');
  if (p.legalStatus != null && p.legalStatus !== 'unverified') throw new Error('Metadata review does not establish legal status');
  if (p.publicationType === 'application' && p.grantDate != null) throw new Error('An application publication cannot supply a grant date');
  const pdfSHA256 = crypto.createHash('sha256').update(pdf).digest('hex');
  const frontPageSource = {
    title: `${p.id} · ${isEnglish ? 'Publication Front Page' : '公報首頁'}`,
    url: sourceUrl(e.pdfUrl, 'sourceEvidence.pdfUrl'),
    date: p.publicationDate, dateKind: 'published', page: 1, pdfSHA256,
    note: requiredText(isEnglish ? e.identityNoteEn : e.identityNoteZh, 'sourceEvidence.identityNote')
  };
  const record = {
    id: p.id, applicationNumber: p.applicationNumber, originalTitle: p.originalTitle,
    title: (isEnglish ? p.titleEn : p.titleZh) || p.originalTitle,
    jurisdiction: p.jurisdiction, kindCode: p.kindCode,
    publicationType: p.publicationType, publicationDate: p.publicationDate,
    grantDate: p.publicationType === 'application' ? null : p.grantDate,
    priorityDate: p.priorityDate ?? null, inventors: p.inventors ?? null,
    identityRole: p.identityRole, assignee: p.assignee,
    url: p.url || `https://patents.google.com/patent/${p.id}/en`,
    recordStatus: 'source-verified', tier: 2,
    origin: { cohort: p.origin?.cohort, sourceRef: p.origin?.sourceRef },
    legalStatus: 'unverified', expirationDate: null, globalFamily: null,
    correctedFrom: null, frontPageSource, researchSources: [{ ...frontPageSource }],
    reviewedOn: e.reviewedOn,
    metadataReview: p.metadataReview ? { ...p.metadataReview, fields: [...(p.metadataReview.fields || [])] } : null,
    sourceIntegrity: { method: 'sha256-of-supplied-pdf-bytes', status: 'bytes-fingerprinted', fetchedOn: e.fetchedOn, reviewTimeZone: e.reviewTimeZone || defaultReviewTimeZone, pdfByteLength: pdf.length }
  };
  if (p.printedAssigneeStatus != null) record.printedAssigneeStatus = p.printedAssigneeStatus;
  if (p.historicalAttribution != null) record.historicalAttribution = structuredClone(p.historicalAttribution);
  if (p.reissue != null) record.reissue = structuredClone(p.reissue);
  if (p.claimReview != null) record.claimReview = structuredClone(p.claimReview);
  if (p.filingDate != null) record.filingDate = p.filingDate;
  if (p.frontPageBibliography != null) record.frontPageBibliography = structuredClone(p.frontPageBibliography);
  if (p.attributionNote) record.attributionNote = requiredText(p.attributionNote, 'attributionNote');
  if (p.attributionReview) record.attributionReview = researchSource(p.attributionReview, isEnglish, 'attributionReview');
  validateMetadataRecord(record);
  return record;
}

function requiredText(value, field) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(`專利來源缺少必要文字：${field}`);
  }
  return value.trim();
}

function dateOnly(value, field) {
  requiredText(value, field);
  const parsed = new Date(`${value}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/u.test(value) || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
    throw new Error(`專利來源日期無效：${field}`);
  }
  return value;
}

function sourceUrl(value, field) {
  let url;
  try { url = new URL(requiredText(value, field)); } catch { throw new Error(`專利來源網址無效：${field}`); }
  if (url.protocol !== 'https:' || url.username || url.password) {
    throw new Error(`專利來源必須使用無帳密的 HTTPS 網址：${field}`);
  }
  return url.href;
}

function researchSource(source, isEnglish, field) {
  if (!source || !['published', 'checked'].includes(source.dateKind)) {
    throw new Error(`專利來源缺少日期類型：${field}`);
  }
  return {
    title: requiredText(isEnglish ? source.titleEn : source.titleZh, `${field}.title`),
    url: sourceUrl(source.url, `${field}.url`),
    date: dateOnly(source.date, `${field}.date`),
    dateKind: source.dateKind,
    note: requiredText(isEnglish ? source.noteEn : source.noteZh, `${field}.note`)
  };
}

/**
 * sourceEvidence 必須由研究者提供實際下載的 PDF 位元組及相應來源紀錄。
 * 本函式不抓取網址、不驗證 PDF 內容與案號的語意對應，也不把雜湊視為審閱證明。
 * 接收 pdfSHA256 字串不能代替 pdfBytes；輸出 SHA256 一律由本次 PDF bytes 計算。
 */
function publicationEvidence(p, isEnglish) {
  const e = p.sourceEvidence;
  if (!e || !(e.pdfBytes instanceof Uint8Array)) {
    throw new Error(`專利 ${p.id || '未知'} 缺少實際下載的 PDF 位元組與來源紀錄，禁止建立已收錄案卷`);
  }
  if (e.publicationNumber !== p.id) throw new Error('公報來源紀錄與專利號不一致');
  const pdf = Buffer.from(e.pdfBytes);
  if (!pdf.subarray(0, 5).equals(Buffer.from('%PDF-')) || !/%%EOF\s*$/u.test(pdf.subarray(-1024).toString('latin1'))) {
    throw new Error('來源位元組缺少 PDF 標頭或結尾；不可用字串、HTML 或雜湊代替公報');
  }
  const url = sourceUrl(e.pdfUrl, 'sourceEvidence.pdfUrl');
  const host = new URL(url).hostname;
  if (host !== 'patentimages.storage.googleapis.com' && host !== 'uspto.gov' && !host.endsWith('.uspto.gov')) {
    throw new Error('公報來源須為已查得的 USPTO 或 Google Patents PDF 網址');
  }
  const fetchedOn = dateOnly(e.fetchedOn, 'sourceEvidence.fetchedOn');
  const reviewedOn = dateOnly(e.reviewedOn, 'sourceEvidence.reviewedOn');
  const reviewTimeZone = e.reviewTimeZone || defaultReviewTimeZone;
  const today = reviewCalendarDate(new Date(), reviewTimeZone);
  if (reviewedOn < fetchedOn || reviewedOn > today || fetchedOn > today || fetchedOn < p.grantDate) {
    throw new Error('來源抓取與判讀日期矛盾，禁止套用預設或回溯的審閱日期');
  }
  if (!Number.isInteger(e.pageCount) || e.pageCount < 2 || !Number.isInteger(e.claimPage) || e.claimPage < 2 || e.claimPage > e.pageCount) {
    throw new Error('權利項頁碼必須落在來源紀錄的 PDF 頁數內');
  }
  const pdfSHA256 = crypto.createHash('sha256').update(pdf).digest('hex');
  rejectSyntheticPublicationEvidence(p, [{url, pdfSHA256, page:e.claimPage}]);
  return {
    url, fetchedOn, reviewedOn, reviewTimeZone, page: e.claimPage,
    pdfSHA256,
    pdfByteLength: pdf.length,
    claimNote: requiredText(isEnglish ? e.claimNoteEn : e.claimNoteZh, 'sourceEvidence.claimNote'),
    identityNote: requiredText(isEnglish ? e.identityNoteEn : e.identityNoteZh, 'sourceEvidence.identityNote')
  };
}

export function buildPatentRecord(p, isEnglish) {
  if (!p || !/^US\d+(?:B[12]|A)$/u.test(p.id || '')) {
    throw new Error('此建構器只接受美國授權公報號；申請公開案須使用申請案契約');
  }
  dateOnly(p.grantDate, 'grantDate');
  dateOnly(p.priorityDate, 'priorityDate');
  if (p.priorityDate > p.grantDate) throw new Error('優先權日不得晚於授權日');
  const evidence = publicationEvidence(p, isEnglish);
  const legalStatus = p.legalStatus ?? 'unverified';
  if (!['active', 'expired', 'unverified'].includes(legalStatus)) throw new Error('專利法律狀態不受支援');
  if (legalStatus !== 'unverified' && !p.statusSource) throw new Error('標示有效或屆滿前須提供狀態來源');
  const statusSource = p.statusSource ? researchSource(p.statusSource, isEnglish, 'statusSource') : null;
  const hasFamily = [p.globalFamilyZh, p.globalFamilyEn, p.familySource].some(value => value != null);
  let globalFamily = null, familySource = null;
  if (hasFamily) {
    if (!p.familySource) throw new Error('宣稱跨國同族關係前須提供同族來源');
    const zh = requiredText(p.globalFamilyZh, 'globalFamilyZh'), en = requiredText(p.globalFamilyEn, 'globalFamilyEn');
    const sources = [researchSource(p.familySource, false, 'familySource'), researchSource(p.familySource, true, 'familySource')];
    globalFamily = isEnglish ? en : zh;
    familySource = sources[isEnglish ? 1 : 0];
  }
  const title = requiredText(isEnglish ? p.titleEn : p.titleZh, 'title');
  const publicationSource = {
    title: isEnglish ? `${p.id} · Recorded Publication PDF` : `${p.id} · 收錄公報 PDF`,
    url: evidence.url,
    date: p.grantDate,
    dateKind: 'published',
    note: evidence.claimNote,
    pdfSHA256: evidence.pdfSHA256,
    page: evidence.page
  };
  const indexUrl = `https://patents.google.com/patent/${p.id}/en`;
  return {
    id: p.id,
    title,
    grantDate: p.grantDate,
    publicationDate: p.grantDate,
    publicationType: 'grant',
    identityRole: 'assignee',
    priorityDate: p.priorityDate,
    inventors: requiredText(p.inventors, 'inventors'),
    assignee: requiredText(p.assignee, 'assignee'),
    url: indexUrl,
    coreProblem: requiredText(isEnglish ? p.coreProblemEn : p.coreProblemZh, 'coreProblem'),
    mechanism: requiredText(isEnglish ? p.mechanismEn : p.mechanismZh, 'mechanism'),
    claimFocus: requiredText(isEnglish ? p.claimFocusEn : p.claimFocusZh, 'claimFocus'),
    patentCategory: requiredText(isEnglish ? p.categoryEn : p.categoryZh, 'patentCategory'),
    patentCategoryEn: requiredText(p.categoryEn, 'categoryEn'),
    generation: requiredText(isEnglish ? p.genEn : p.genZh, 'generation'),
    generationEn: requiredText(p.genEn, 'genEn'),
    tier: p.tier ?? 2,
    globalFamily: globalFamily || (isEnglish ? 'International family not verified' : '國際同族尚未核對'),
    legalStatus,
    expirationDate: isEnglish ? 'Not determined in this dataset' : '本次未核定',
    ftoStatus: isEnglish ? 'This reading does not determine current enforceability or freedom to operate; prosecution, fees, term and related rights require separate review.' : '本導讀不判定即時效力或自由實施；須另查審查歷程、維持費、期間與相關權利。',
    ftoStatusEn: 'This reading does not determine current enforceability or freedom to operate; prosecution, fees, term and related rights require separate review.',
    reviewedOn: evidence.reviewedOn,
    productLink: isEnglish ? `Technical reference for ${p.familyTopicEn || 'NVM architecture'}; not an approved product mapping.` : `與「${p.familyTopicZh || 'NVM 架構'}」作技術對照；非已核定的逐產品權利項映射。`,
    researchSources: [publicationSource, ...(statusSource ? [statusSource] : []), ...(familySource ? [familySource] : [])],
    ...(statusSource ? {statusSource} : {}),
    // 新增公報沒有「更正前案號」；首頁判讀另存，不以同號紀錄冒充更正。
    correctedFrom: null,
    frontPageSource: { ...publicationSource, page: 1, note: evidence.identityNote },
    sourceIntegrity: {
      method: 'sha256-of-supplied-pdf-bytes',
      fetchedOn: evidence.fetchedOn,
      reviewTimeZone: evidence.reviewTimeZone,
      pdfByteLength: evidence.pdfByteLength,
      // 位元組指紋與研究者提供的判讀分開；此狀態不代表內容或所有權已驗證。
      status: 'bytes-fingerprinted'
    }
  };
}
