// Pure projection and presentation. No ledger files, raw records, source paths,
// hashes, arbitrary review notes or source links enter the public projection.
import { mapFold } from './nvm-map-fold.mjs';
const legacyOutcomes = ['promoted-corrected','audited-mismatch/not-attributable','retrieval-unresolved','not-yet-reviewed'];
const outcomes = [
  'promoted-corrected',
  'audited-mismatch/not-attributable',
  'audited-attribution-pending',
  'verified-identity/pdf-pending',
  'official-no-grant',
  'retrieval-unresolved',
  'not-yet-reviewed'
];
const incompleteIdentityOutcomes = ['retrieval-unresolved','not-yet-reviewed'];
const completedIdentityOutcomes = outcomes.filter(outcome=>!incompleteIdentityOutcomes.includes(outcome));
const quarantinedOutcomes = outcomes.filter(outcome=>outcome!=='promoted-corrected');
const labels = {
  'promoted-corrected':['修正後已晉升','Corrected and promoted'],
  'audited-mismatch/not-attributable':['已查錯配／無法支持原歸屬','Reviewed mismatch / original attribution unsupported'],
  'audited-attribution-pending':['身分已核・歷史歸屬待核','Identity reviewed · historical attribution pending'],
  'verified-identity/pdf-pending':['官方確認公報・PDF 待取得','Official publication identity verified · PDF pending'],
  'official-no-grant':['官方更正：該次未授權','Official correction: not granted on the specified occasion'],
  'retrieval-unresolved':['取回未解・身分判定未完成','Retrieval unresolved · identity review incomplete'],
  'not-yet-reviewed':['尚無逐案身分判定紀錄','No completed individual identity review recorded']
};
const descriptions = {
  'promoted-corrected':['原候選仍保全；修正後的公報另有正式紀錄與 resolution。','The original candidate is retained; its corrected publication has a formal record and resolution.'],
  'audited-mismatch/not-attributable':['已有逐案判定，仍隔離；不能概稱尚待查找，也不表示專利不存在。','An individual review is recorded, but the candidate remains quarantined. This does not imply that the patent does not exist.'],
  'audited-attribution-pending':['公報身分已逐案核對，歷史權利歸屬仍待查證；已完成身分判定但仍隔離，尚未晉升正式庫。','Publication identity has been individually reviewed; historical attribution remains pending. Identity review is complete, but the candidate remains quarantined and outside the formal inventory.'],
  'verified-identity/pdf-pending':['官方資料已確認公報身分，但尚未取得 PDF；已完成身分判定，仍隔離且不得宣稱 PDF 或雜湊已驗證。','Official evidence confirms publication identity, but the PDF has not been obtained. Identity review is complete; the candidate remains quarantined, without a claim of PDF or hash verification.'],
  'official-no-grant':['指定官方更正公報註明該次未授權；已完成該項身分判定且仍隔離，不推定其後事件或當前法律狀態。','A specified official correction states that no grant occurred on that occasion. This individual identity review is complete and the candidate remains quarantined; no later event or current legal status is inferred.'],
  'retrieval-unresolved':['已嘗試取得來源但尚未解決；包含於尚未完成身分判定的集合。','Source retrieval has been attempted but remains unresolved; these records are included in incomplete identity review.'],
  'not-yet-reviewed':['本次 ledger 尚無逐案身分判定紀錄；不推論所有記錄都從未嘗試搜尋。','The ledger has no completed individual identity review for these records; this does not establish that no search was ever attempted.']
};
const idPattern = /^[A-Z]{2}[A-Z]?\d+[A-Z]\d?$/u;
const groupPattern = /^[a-z][a-z0-9-]*$/u;
const shaPattern = /^[a-f0-9]{64}$/u;
const esc = value => String(value ?? '').replace(/[&<>"']/gu, char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const md = value => esc(value).replace(/[\\`*_\[\]{}()#!|+~.\-]/gu, char=>`&#${char.codePointAt(0)};`).replace(/\r?\n/gu,' ');
function locale(language) {
  if (!['zh','en'].includes(language)) throw new Error('Unsupported adjudication language');
  return language === 'en';
}
function summaryOf(records) {
  const outcomeCounts = Object.fromEntries(outcomes.map(outcome=>[outcome,0]));
  for (const record of records) outcomeCounts[record.outcome]++;
  return {
    preservedOriginalCandidates: records.length,
    outcomeCounts,
    completedIndividualIdentityReviews: completedIdentityOutcomes.reduce((sum,outcome)=>sum+outcomeCounts[outcome],0),
    quarantinedCandidates: quarantinedOutcomes.reduce((sum,outcome)=>sum+outcomeCounts[outcome],0),
    withoutCompletedIdentityReview: incompleteIdentityOutcomes.reduce((sum,outcome)=>sum+outcomeCounts[outcome],0)
  };
}
function inspect(ledger,data) {
  if (!ledger || !['1.0','1.1','1.2'].includes(ledger.schemaVersion) || !Array.isArray(ledger.records) || !ledger.summary) throw new Error('Candidate adjudication needs a supported ledger, records and summary');
  const allowedOutcomes = ledger.schemaVersion === '1.2' ? outcomes : legacyOutcomes;
  if (typeof ledger.generatedAt !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/u.test(ledger.generatedAt) || Number.isNaN(Date.parse(ledger.generatedAt))) throw new Error('Candidate ledger generation timestamp is invalid');
  if (ledger.batch != null && (typeof ledger.batch !== 'string' || !/^[a-zA-Z0-9._-]{1,80}$/u.test(ledger.batch))) throw new Error('Candidate ledger batch ID is invalid');
  if (ledger.mappingIssues != null && (!Array.isArray(ledger.mappingIssues) || ledger.mappingIssues.length)) throw new Error('Candidate ledger contains unresolved mapping issues');
  if (!data || !Array.isArray(data.candidateRecords) || !Array.isArray(data.vendors)) throw new Error('Actual candidateRecords and formal vendor records are required for adjudication reconciliation');
  const formal = new Map(), groups = new Set();
  for (const vendor of data.vendors) {
    if (!Array.isArray(vendor.families)) throw new Error('Formal vendor families missing');
    for (const family of vendor.families) {
      groups.add(`${vendor.id}/${family.id}`);
      if (!Array.isArray(family.patents)) throw new Error('Formal publication list missing');
      for (const patent of family.patents) {
        const matches = formal.get(patent.id) || [];
        matches.push({patent,vendorId:vendor.id,familyId:family.id});
        formal.set(patent.id,matches);
      }
    }
  }
  const actual = new Map();
  for (const candidate of data.candidateRecords) {
    const id = candidate.originalRecord?.id;
    if (!idPattern.test(id || '') || actual.has(id) || candidate.recordStatus !== 'unverified-candidate' || !groupPattern.test(candidate.vendorId || '') || !groupPattern.test(candidate.familyId || '') || !groups.has(`${candidate.vendorId}/${candidate.familyId}`)) throw new Error('Actual candidate identity or original grouping is invalid');
    if (candidate.resolution !== null && (!candidate.resolution || typeof candidate.resolution !== 'object' || Array.isArray(candidate.resolution))) throw new Error(`Candidate resolution must be explicit: ${id}`);
    actual.set(id,candidate);
  }
  const seen = new Set();
  const records = ledger.records.map(record=>{
    const id = record.candidateId;
    if (typeof id !== 'string' || !idPattern.test(id) || seen.has(id) || !groupPattern.test(record.originalVendorId || '') || !groupPattern.test(record.originalFamilyId || '') || !allowedOutcomes.includes(record.outcome)) throw new Error('Invalid or duplicate adjudication record');
    seen.add(id);
    const candidate = actual.get(id);
    if (!candidate || candidate.vendorId !== record.originalVendorId || candidate.familyId !== record.originalFamilyId) throw new Error(`Ledger does not match the actual candidate ID/vendor/family: ${id}`);
    const promoted = record.outcome === 'promoted-corrected';
    const resolution = candidate.resolution;
    if (promoted !== (resolution !== null)) throw new Error(`Ledger outcome disagrees with actual resolution: ${id}`);
    if (record.remainsQuarantined != null && record.remainsQuarantined !== !promoted) throw new Error(`Ledger quarantine flag disagrees with outcome: ${id}`);
    if (Object.hasOwn(record,'currentResolution')) {
      if (promoted ? !record.currentResolution || ['publishedId','artifactSha256','reviewedOn'].some(key=>record.currentResolution[key]!==resolution[key]) : record.currentResolution !== null) throw new Error(`Ledger resolution snapshot is stale: ${id}`);
    }
    if (promoted) {
      if (!idPattern.test(resolution.publishedId || '') || !shaPattern.test(resolution.artifactSha256 || '') || !/^\d{4}-\d{2}-\d{2}$/u.test(resolution.reviewedOn || '')) throw new Error(`Promoted candidate resolution is incomplete: ${id}`);
      const publications = formal.get(resolution.publishedId);
      if (!publications?.length || publications.some(({patent})=>patent.recordStatus !== 'source-verified' || patent.frontPageSource?.pdfSHA256 !== resolution.artifactSha256 || patent.metadataReview?.reviewedOn !== resolution.reviewedOn || patent.metadataReview?.artifactSha256 !== resolution.artifactSha256)) throw new Error(`Resolution does not match a source-verified formal publication: ${id}`);
      if (record.correctedPublicationId != null && record.correctedPublicationId !== resolution.publishedId) throw new Error(`Corrected publication ID disagrees with resolution: ${id}`);
      if (record.promotedFormalRecord != null && !publications.some(entry=>entry.patent.id===record.promotedFormalRecord.id && entry.vendorId===record.promotedFormalRecord.vendorId && entry.familyId===record.promotedFormalRecord.familyId)) throw new Error(`Ledger formal publication grouping is stale: ${id}`);
    } else if (formal.has(id)) {
      throw new Error(`An unresolved candidate ID also appears in the formal inventory: ${id}`);
    }
    // Deliberately construct a fresh allowlisted object, never spread record.
    return {candidateId:id,originalVendorId:record.originalVendorId,originalFamilyId:record.originalFamilyId,outcome:record.outcome};
  });
  if (records.length !== actual.size || [...actual.keys()].some(id=>!seen.has(id))) throw new Error('Ledger and actual candidate sets differ');
  const summary = summaryOf(records);
  for (const key of ['preservedOriginalCandidates','completedIndividualIdentityReviews','quarantinedCandidates','withoutCompletedIdentityReview']) {
    if (!Number.isSafeInteger(ledger.summary[key]) || ledger.summary[key] !== summary[key]) throw new Error(`Ledger summary disagrees with individual adjudications: ${key}`);
  }
  const recordedCounts = ledger.summary.outcomeCounts;
  // Legacy ledgers require their original four totals. The added categories may
  // be absent or explicitly zero, so a fresh seven-count projection round-trips.
  // Schema 1.2 requires every total, even when zero; new outcomes cannot appear
  // in a legacy record merely by adding a summary key.
  if (!recordedCounts || Array.isArray(recordedCounts) || typeof recordedCounts !== 'object' || Object.keys(recordedCounts).some(key=>!outcomes.includes(key)) || outcomes.some(key=>{
    const missingLegacyZero = ledger.schemaVersion !== '1.2' && !legacyOutcomes.includes(key) && !Object.hasOwn(recordedCounts,key);
    return !missingLegacyZero && recordedCounts[key] !== summary.outcomeCounts[key];
  })) throw new Error('Ledger outcome totals disagree with individual adjudications');
  const resolvedCount = [...actual.values()].filter(candidate=>candidate.resolution!==null).length;
  if (resolvedCount !== summary.outcomeCounts['promoted-corrected'] || actual.size-resolvedCount !== summary.quarantinedCandidates) throw new Error('Adjudication counts disagree with actual candidate resolutions');
  return {records,summary};
}

/** Attach this result to data.candidateAdjudication, never the private ledger. */
export function publicCandidateAdjudication(ledger,data) {
  const {records,summary} = inspect(ledger,data);
  return {
    schemaVersion:ledger.schemaVersion,
    generatedAt:ledger.generatedAt,
    ...(ledger.batch != null ? {batch:ledger.batch} : {}),
    summary,
    records
  };
}
export function validateCandidateAdjudication(adjudication,data) {
  if (adjudication == null) return;
  inspect(adjudication,data);
}
export function candidateAdjudicationSummary(adjudication,data) {
  return inspect(adjudication,data).summary;
}
function explanation(summary,en) {
  const c = summary.outcomeCounts;
  const term = outcome=>`${c[outcome]} ${labels[outcome][en?1:0]}`;
  const fullSum = outcomes.map(term).join(' + ');
  const incompleteSum = incompleteIdentityOutcomes.map(term).join(' + ');
  const completedDifference = `${summary.preservedOriginalCandidates} − ${incompleteIdentityOutcomes.map(term).join(' − ')}`;
  const quarantineDifference = `${summary.preservedOriginalCandidates} − ${term('promoted-corrected')}`;
  return en
    ? `${summary.preservedOriginalCandidates} preserved original candidates = ${fullSum}. Completed individual identity reviews: ${summary.completedIndividualIdentityReviews} = ${completedDifference}. Quarantined: ${summary.quarantinedCandidates} = ${quarantineDifference}. Identity review incomplete: ${summary.withoutCompletedIdentityReview} = ${incompleteSum}. These summary groups overlap and are not additional publications. A completed identity review does not establish formal promotion, verified historical attribution, a verified PDF, or current legal status.`
    : `${summary.preservedOriginalCandidates} 筆保全原候選 = ${fullSum}。已完成逐案身分判定 ${summary.completedIndividualIdentityReviews} 筆 = ${completedDifference}。隔離候選 ${summary.quarantinedCandidates} 筆 = ${quarantineDifference}。尚未完成身分判定 ${summary.withoutCompletedIdentityReview} 筆 = ${incompleteSum}。這些摘要集合有包含關係，不能相加成新增公報數；身分判定完成不等於已晉升正式庫、歷史歸屬已核實、PDF 已驗證或當前法律狀態已確認。`;
}
const boundary = en => en
  ? 'Known synthetic source evidence is a separate integrity issue; it does not establish an individual identity decision. IDs and groups below are the preserved original inputs, not claims about correct publication identity or current ownership. No original claims, source URLs or private audit paths are displayed.'
  : '已知合成來源是另一個來源完整性問題，不代表逐筆身分都已判定。下列案號與分組為保全原輸入，不表示公報身分或現有所有權已核實；不展示原始分析、來源網址或本機查核路徑。';

export function renderCandidateAdjudication(data,language='zh') {
  if (data.candidateAdjudication == null) return '';
  const en = locale(language), snapshot = publicCandidateAdjudication(data.candidateAdjudication,data);
  const summary = snapshot.summary;
  const rows = outcomes.map(outcome=>`<tr><th scope="row">${labels[outcome][en?1:0]}</th><td>${summary.outcomeCounts[outcome]}</td><td>${descriptions[outcome][en?1:0]}</td></tr>`).join('');
  const groups = outcomes.map(outcome=>{
    const records = snapshot.records.filter(record=>record.outcome===outcome);
    return `<details><summary>${labels[outcome][en?1:0]} (${records.length})</summary><ul>${records.map(record=>`<li>${esc(record.candidateId)} · ${esc(record.originalVendorId)} / ${esc(record.originalFamilyId)} · ${labels[outcome][en?1:0]}</li>`).join('')}</ul></details>`;
  }).join('');
  return `<section id="nvm-map-candidates" class="nvm-map-evidence" aria-labelledby="nvm-candidate-adjudication-heading"><h3 id="nvm-candidate-adjudication-heading">${en?'Original Candidate Adjudication':'原候選逐案判定對帳'}</h3><p>${boundary(en)}</p>${mapFold('reference',en?`Outcomes and candidate lists: ${summary.preservedOriginalCandidates} candidates`:`判定結果與逐案清單：${summary.preservedOriginalCandidates} 筆候選`,`<p>${esc(explanation(summary,en))}</p><p>${en?'Ledger generated':'對帳產生時間'}: ${esc(snapshot.generatedAt)}</p><div class="nvm-map-matrix-wrap"><table class="nvm-map-matrix"><caption>${en?`${outcomes.length} mutually exclusive outcomes; counts reconciled with actual resolutions`:`${outcomes.length} 種互斥結果，數字與實際 resolution 對帳`}</caption><thead><tr><th scope="col">${en?'Outcome':'判定結果'}</th><th scope="col">${en?'Original candidates':'原候選筆數'}</th><th scope="col">${en?'Meaning':'意義'}</th></tr></thead><tbody>${rows}</tbody></table></div>${groups}`)}</section>`;
}
export function candidateAdjudicationMarkdown(data,language='zh') {
  if (data.candidateAdjudication == null) return '';
  const en = locale(language), snapshot = publicCandidateAdjudication(data.candidateAdjudication,data);
  let out = `### ${en?'Original Candidate Adjudication':'原候選逐案判定對帳'}\n\n${md(explanation(snapshot.summary,en))}\n\n${md(boundary(en))}\n\n${en?'Ledger generated':'對帳產生時間'}: ${md(snapshot.generatedAt)}\n\n`;
  out += `| ${en?'Outcome':'判定結果'} | ${en?'Original candidates':'原候選筆數'} | ${en?'Meaning':'意義'} |\n|---|---:|---|\n${outcomes.map(outcome=>`| ${md(labels[outcome][en?1:0])} | ${snapshot.summary.outcomeCounts[outcome]} | ${md(descriptions[outcome][en?1:0])} |`).join('\n')}\n\n`;
  for (const outcome of outcomes) {
    const records = snapshot.records.filter(record=>record.outcome===outcome);
    out += `#### ${md(labels[outcome][en?1:0])} (${records.length})\n\n${records.map(record=>`- ${md(record.candidateId)} · ${md(record.originalVendorId)} / ${md(record.originalFamilyId)} · ${md(labels[outcome][en?1:0])}`).join('\n')}\n\n`;
  }
  return out;
}
