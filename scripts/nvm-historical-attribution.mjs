// A recorded transfer supports a dated relationship, not present ownership.
function text(value, name) {
  if (typeof value !== 'string' || !value.trim()) throw new Error(`Historical attribution requires ${name}`);
}
function date(value, name) {
  text(value, name);
  const d = new Date(`${value}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/u.test(value) || Number.isNaN(d.getTime()) || d.toISOString().slice(0,10) !== value) throw new Error(`Invalid historical attribution date: ${name}`);
}
const applicationKey = value => String(value).replace(/^US/u, '').replace(/[^0-9]/gu, '');
const grantNumberBasis = 'matching-us-grant-number-and-original-publication';
const fingerprint = (hash, bytes) => /^[a-f0-9]{64}$/u.test(hash || '') && Number.isInteger(bytes) && bytes > 0;

function validateGrantNumberBinding(p, h, l, s) {
  const id = /^US([1-9]\d{6,7})(B[12])$/u.exec(p.id);
  if (!id || p.jurisdiction !== 'US' || p.publicationType !== 'grant' || p.kindCode !== id[2] || p.grantDate !== p.publicationDate) throw new Error('Number binding requires an exact original US utility grant');
  if (h.applicationNumber !== null || l.assignmentApplicationNumber !== null || l.assignmentTitle !== null || h.statedEffectiveDate !== null) throw new Error('Number-only deed must leave unprinted application, title and effective date null');
  if (l.publicationApplicationNumber !== p.applicationNumber || applicationKey(p.applicationNumber).length !== 8) throw new Error('Original-publication application number mismatch');
  const f = p.frontPageSource, i = p.sourceIntegrity, m = p.metadataReview, r = p.researchSources;
  if (p.tier !== 2 || p.recordStatus !== 'source-verified' || p.legalStatus !== 'unverified' || !f || f.page !== 1 || f.dateKind !== 'published' || f.date !== p.publicationDate || !fingerprint(f.pdfSHA256,i?.pdfByteLength) || i.status !== 'bytes-fingerprinted' || i.method !== 'sha256-of-supplied-pdf-bytes') throw new Error('Number binding requires fingerprinted original publication metadata');
  if (!Array.isArray(r) || r.length !== 1 || r[0]?.url !== f.url || r[0]?.pdfSHA256 !== f.pdfSHA256 || r[0]?.page !== 1 || r[0]?.date !== p.publicationDate || r[0]?.dateKind !== 'published' || m?.artifactSha256 !== f.pdfSHA256 || m?.sourceUrl !== f.url || m?.reviewedOn !== p.reviewedOn) throw new Error('Number binding must use the reviewed original front page');
  const a = l.publicationGrantEvidence, d = l.assignmentGrantEvidence;
  if (!a || a.jurisdiction !== 'US' || a.publicationId !== p.id || a.patentNumber !== id[1] || a.kindCode !== id[2] || a.sourceUrl !== f.url || a.pdfSHA256 !== f.pdfSHA256 || a.pdfByteLength !== i.pdfByteLength || a.page !== 1 || a.visuallyReviewed !== true || a.reviewedOn !== m.reviewedOn || !fingerprint(a.pageImageSHA256,a.pageImageByteLength)) throw new Error('Original grant number requires a bound visually reviewed front page');
  date(a.reviewedOn, 'publicationGrantEvidence.reviewedOn');
  if (!d || d.jurisdiction !== 'US' || d.propertyType !== 'patent' || d.patentNumber !== id[1] || d.kindCode !== null || d.title !== null || d.applicationNumber !== null || d.sourceUrl !== s.url || d.pdfSHA256 !== s.pdfSHA256 || d.pdfByteLength !== s.pdfByteLength) throw new Error('Deed US patent number or original-source binding mismatch');
  const pages = d.reviewedPages;
  if (!Array.isArray(pages) || pages.length !== l.assignmentSourcePages.length || new Set(pages.map(v=>v?.page)).size !== pages.length || new Set(pages.map(v=>v?.pageImageSHA256)).size !== pages.length || !pages.some(v=>v?.fieldLabel === 'A. U.S. PATENTS')) throw new Error('Number binding requires the reviewed explicit US-patent schedule');
  for (const entry of pages) {
    if (!Number.isInteger(entry?.page) || !l.assignmentSourcePages.includes(entry.page) || !s.reviewedPages.includes(entry.page) || entry.visuallyReviewed !== true || !fingerprint(entry.pageImageSHA256,entry.pageImageByteLength) || !['Patent Number','A. U.S. PATENTS'].includes(entry.fieldLabel)) throw new Error('Invalid US-patent deed page evidence');
    if (typeof entry.patentNumberAsPrinted !== 'string' || !/^(?:[1-9]\d{6,7}|[1-9]\d?(?:,\d{3}){2})$/u.test(entry.patentNumberAsPrinted) || entry.patentNumberAsPrinted.replaceAll(',','') !== id[1]) throw new Error('Printed deed patent number does not exactly match the original grant');
  }
}

export function validatePublicationIdentity(p) {
  if (!['assignee','applicant','inventor'].includes(p.identityRole)) throw new Error('Unsupported publication identity role');
  if (p.identityRole === 'inventor') {
    if (p.printedAssigneeStatus !== 'not-listed') throw new Error('Inventor-only front page must record printed assignee absence');
    // An owner-decided assignee from a recorded assignment may be shown, but never as a front-page value.
    if (p.assignee !== null && (typeof p.assignee !== 'string' || !p.assignee.trim() || p.metadataReview?.fields?.includes('assignee') || typeof p.attributionNote !== 'string' || !p.attributionNote.includes(p.assignee))) throw new Error('Inventor-only front page must not supply an assignee');
    text(p.inventors, 'inventors');
    if (!p.metadataReview?.fields?.includes('inventors') || !p.metadataReview.fields.includes('printedAssigneeStatus')) throw new Error('Inventor-only identity requires explicit front-page review');
  } else {
    text(p.assignee, 'publication assignee or applicant');
    if (p.printedAssigneeStatus != null) throw new Error('Printed assignee absence is only supported for inventor-only front pages');
  }
}

export function validateHistoricalAttribution(p) {
  const h = p.historicalAttribution;
  if (h == null) return;
  if (h.status !== 'historical-transfer-supported' || h.currentTitleVerified !== false || h.completeOwnershipChainVerified !== false) throw new Error('Historical attribution must leave current title and complete chain unverified');
  if (!Array.isArray(h.assignors) || !h.assignors.length) throw new Error('Historical attribution requires assignors');
  h.assignors.forEach(v => text(v, 'assignor'));
  for (const key of ['assignee','reelFrame','scopeNoteEn','scopeNoteZh']) text(h[key], key);
  if (!/^\d+\/\d+$/u.test(h.reelFrame)) throw new Error('Historical attribution requires reel/frame');
  date(h.recordationDate, 'recordationDate');
  if (!Array.isArray(h.executionDates) || !h.executionDates.length) throw new Error('Historical attribution requires execution dates');
  for (const d of h.executionDates) { date(d,'executionDates'); if (d > h.recordationDate) throw new Error('Execution follows recordation'); }
  if (h.statedEffectiveDate !== null) date(h.statedEffectiveDate, 'statedEffectiveDate');
  const s = h.source;
  if (!s) throw new Error('Historical attribution requires original deed evidence');
  const u = new URL(s.url);
  const [reel,frame] = h.reelFrame.split('/').map(Number);
  if (u.protocol !== 'https:' || u.username || u.password || u.hostname !== 'assignmentcenter.uspto.gov' || u.pathname !== `/ipas/search/api/v3/public/download/patent/${reel}/${frame}` || u.search || u.hash) throw new Error('Historical deed URL must match the official reel/frame');
  if (!/^[a-f0-9]{64}$/u.test(s.pdfSHA256 || '') || !Number.isInteger(s.pdfByteLength) || s.pdfByteLength <= 0 || !Number.isInteger(s.pageCount) || s.pageCount < 1) throw new Error('Historical deed fingerprint is incomplete');
  if (!Array.isArray(s.reviewedPages) || !s.reviewedPages.length || new Set(s.reviewedPages).size !== s.reviewedPages.length || s.reviewedPages.some(page => !Number.isInteger(page) || page < 1 || page > s.pageCount)) throw new Error('Invalid reviewed deed pages');
  date(s.reviewedOn,'source.reviewedOn');
  if (s.reviewedOn < h.recordationDate || s.reviewedOn > p.reviewedOn) throw new Error('Historical deed review date does not match record review');
  const l = h.applicationLink;
  if (l?.publicationId !== p.id || !['matching-application-number-and-title','matching-patent-number-and-title-plus-official-index-application-binding',grantNumberBasis].includes(l.basis)) throw new Error('Historical assignment lacks publication identity binding');
  if (l.basis !== grantNumberBasis) {
    text(h.applicationNumber, 'applicationNumber');
    const numbers = [p.applicationNumber,h.applicationNumber,l.publicationApplicationNumber,l.assignmentApplicationNumber].map(applicationKey);
    if (numbers.some(n => n.length !== 8 || n !== numbers[0])) throw new Error('Historical assignment application number mismatch');
  }
  if (!Array.isArray(l.publicationSourcePages) || l.publicationSourcePages.length !== 1 || l.publicationSourcePages[0] !== 1 || !Array.isArray(l.assignmentSourcePages) || !l.assignmentSourcePages.length || l.assignmentSourcePages.some(page => !s.reviewedPages.includes(page))) throw new Error('Historical publication binding requires reviewed page references');
  text(l.assignmentNumberEvidence, 'application-number evidence');
  if (l.basis === grantNumberBasis) validateGrantNumberBinding(p,h,l,s);
  if (l.basis === 'matching-patent-number-and-title-plus-official-index-application-binding' && (!/^[a-f0-9]{64}$/u.test(l.officialIndex?.sha256 || '') || !Number.isInteger(l.officialIndex?.bytes) || l.officialIndex.bytes <= 0)) throw new Error('Index-based application binding requires a fingerprinted official response');
  if (!p.attributionReview || p.attributionReview.url !== s.url || p.attributionReview.date !== s.reviewedOn || p.attributionReview.dateKind !== 'checked') throw new Error('Historical attribution citation must match the deed review');
  if (p.attributionReview.references != null && (!Array.isArray(p.attributionReview.references) || p.attributionReview.references.length)) throw new Error('Historical attribution citation may only reference the bound official deed');
}

export function historicalAttributionRows(p, en) {
  const h = p.historicalAttribution;
  if (!h) return [];
  return [
    [en ? 'Historical transfer' : '已核對的歷史轉讓', `${h.assignors.join('; ')} → ${h.assignee}`],
    [en ? 'Execution / stated effective / recordation dates' : '簽署／文件所載生效／登錄日期', `${h.executionDates.join(', ')} / ${h.statedEffectiveDate ?? (en ? 'Not stated' : '未載明')} / ${h.recordationDate}`],
    [en ? 'Official reel / frame; reviewed PDF pages' : '官方卷／頁號；已視讀 PDF 頁', `${h.reelFrame}; ${h.source.reviewedPages.join(', ')}`],
    [en ? 'Assignment PDF SHA256' : '轉讓文件 PDF SHA256', h.source.pdfSHA256],
    [en ? 'Historical attribution scope' : '歷史歸屬證據範圍', en ? h.scopeNoteEn : h.scopeNoteZh],
    ...(h.applicationLink?.basis === grantNumberBasis ? [
      [en ? 'Original US grant / deed US patent number' : '原美國授權公報／契約美國專利號', `${p.id} / ${h.applicationLink.assignmentGrantEvidence.patentNumber}`],
      [en ? 'Original-publication application / deed application' : '原公報申請號／契約所列申請號', `${h.applicationLink.publicationApplicationNumber} / ${en ? 'Not stated for this grant' : '未列此授權案的申請號'}`],
      [en ? 'Deed title / kind code' : '契約題名／種類碼', en ? 'Not stated; kind code comes only from the original grant' : '未列；種類碼僅來自原授權公報']
    ] : []),
    [en ? 'Current ownership / complete ownership chain' : '現行所有權／完整權利鏈', en ? 'Not verified' : '未核實']
  ];
}
