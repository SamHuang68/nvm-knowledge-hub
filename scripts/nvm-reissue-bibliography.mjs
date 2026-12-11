// Printed reissue bibliography is not a current-title, term or family conclusion.
const kindAuthority = 'https://www.uspto.gov/patents/search/authority-files/uspto-kind-codes';
const text = value => typeof value === 'string' && value.trim().length > 0;
function date(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/u.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0,10) === value;
}
const applicationKey = value => typeof value === 'string' ? value.replace(/^US/u,'').replace(/[ /,]/gu,'') : '';

export function isReissueGrant(p) {
  return p?.kindCode === 'E1' && /^USRE\d+E1$/u.test(p.id || '');
}

export function validateReissueBibliography(p) {
  const r = p.reissue;
  if (!isReissueGrant(p)) {
    if (r != null) throw new Error('Reissue bibliography is only supported for USRE-number E1 publications');
    return;
  }
  if (p.publicationType !== 'grant' || r?.schemaVersion !== '1.0' || r.scope !== 'front-page-stated-reissue') throw new Error('Reissue grant requires explicit front-page reissue bibliography');
  // USPTO assigns E to the printed document and lists E1 in its data-file column.
  if (r.printedKindCode !== 'E' || r.kindCodeAuthority !== kindAuthority || !text(r.printedPublicationNumber) || r.printedPublicationNumber.replace(/[\s,]/gu,'') !== p.id.replace(/E1$/u,'E')) throw new Error('Printed reissue identifier and E-to-E1 mapping do not match');
  if (!date(r.reissueDate) || p.grantDate !== r.reissueDate || p.publicationDate !== r.reissueDate) throw new Error('Reissue date must be the grant/publication date of this RE document');
  const original = r.originalPatent;
  if (!original || !/^\d+$/u.test(original.number || '') || !date(original.grantDate) || !date(original.filingDate) || !date(p.filingDate)) throw new Error('Original patent and reissue filing bibliography is incomplete');
  const originalApplication = applicationKey(original.applicationNumber), reissueApplication = applicationKey(p.applicationNumber);
  if (!/^\d{8}$/u.test(originalApplication) || !/^\d{8}$/u.test(reissueApplication) || originalApplication === reissueApplication) throw new Error('Reissue and original applications must be distinct, identified US applications');
  if (original.filingDate > original.grantDate || original.grantDate > p.filingDate || p.filingDate > r.reissueDate || original.grantDate >= r.reissueDate) throw new Error('Original grant and reissue chronology is inconsistent');
  const s = r.source;
  if (!s || s.page !== 1 || s.url !== p.frontPageSource?.url || s.pdfSHA256 !== p.frontPageSource?.pdfSHA256) throw new Error('Reissue bibliography must bind to the reviewed front-page PDF');
  if (!p.metadataReview?.fields?.includes('reissue') || !p.metadataReview.fields.includes('filingDate')) throw new Error('Reissue bibliography needs explicit metadata review');
}

export function reissueBibliographyRows(p,en=false) {
  if (!isReissueGrant(p)) return [];
  validateReissueBibliography(p);
  const r=p.reissue, original=r.originalPatent;
  return [
    [en?'Printed reissue identifier':'重發公報印載案號',r.printedPublicationNumber],
    [en?'Printed / normalized kind':'印載／正規化種類碼',`${r.printedKindCode} / ${p.kindCode}`],
    [en?'Reissue grant date':'重發授權日',r.reissueDate],
    [en?'Original patent / original grant date':'原授權案號／原授權日',`US ${original.number} / ${original.grantDate}`],
    [en?'Original application / filing date':'原申請案號／申請日',`${original.applicationNumber} / ${original.filingDate}`],
    [en?'Reissue bibliography scope':'重發書目範圍',en?'Printed front-page relationship only; the original patent kind is not inferred. No current-title, legal-status, effective-priority or complete-family conclusion.':'僅記錄重發公報首頁列載關係，不推定原專利種類碼；未判定現權利人、法律狀態、有效優先權或完整同族。']
  ];
}
