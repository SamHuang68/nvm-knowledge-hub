/**
 * Objective black-box acceptance verification for the Patent Map remediation.
 * Covers Part A (data completeness, provenance, schema & catalog sync) and
 * Part B (Playwright Chromium interactive, responsive & bilingual parity checks
 * across 1440x960, 390x960, and 312x960 for both ZH and EN atlas pages).
 *
 * Usage: node scripts/verify-patent-map-completion.mjs
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { startTestServer } from './test-server.mjs';
import { validateVendorPatentMaps, patentMapTechnology } from './nvm-vendor-patent-maps-ui.mjs';
import { validateClaimReview } from './patent-builder-helper.mjs';
import { validatePatentDiscoveryCatalog } from './nvm-patent-discovery-ui.mjs';
import { captureLanguageSurface, assessLanguageSurface } from './bilingual-surface-contract.mjs';

const root = path.resolve(import.meta.dirname, '..');
const readText = rel => fs.readFileSync(path.join(root, rel), 'utf8').replace(/^\uFEFF/u, '');
const readJson = rel => JSON.parse(readText(rel));

const results = [];
const recordCheck = (passed, name, detail = {}) => {
  results.push({ passed: Boolean(passed), name, ...detail });
};

const LOCAL_USER_PATH_RE = /[A-Za-z]:(?:\\+|\/)Users(?:\\+|\/)|\/Users\/[A-Za-z0-9._-]+\//u;
const SHA256_RE = /^[a-f0-9]{64}$/u;
const CJK_RE = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/u;

function isAllowedPdfHost(urlString) {
  try {
    const parsed = new URL(urlString);
    return (
      parsed.protocol === 'https:' &&
      !parsed.username &&
      !parsed.password &&
      (parsed.hostname === 'patentimages.storage.googleapis.com' ||
        parsed.hostname === 'uspto.gov' ||
        parsed.hostname.endsWith('.uspto.gov'))
    );
  } catch {
    return false;
  }
}

/**
 * Validate a value against a subset of JSON Schema Draft 2020-12 sufficient
 * for data/nvm-patent-discovery-catalog.schema.json without external deps.
 */
function validateAgainstJsonSchema(rootDoc, schema) {
  const errors = [];
  const resolveRef = ref => {
    if (!ref.startsWith('#/$defs/')) {
      throw new Error(`Unsupported $ref: ${ref}`);
    }
    const key = ref.slice('#/$defs/'.length);
    return schema.$defs?.[key];
  };

  const checkType = (val, expected) => {
    if (expected === 'null') return val === null;
    if (expected === 'array') return Array.isArray(val);
    if (expected === 'object') return val !== null && typeof val === 'object' && !Array.isArray(val);
    if (expected === 'integer') return Number.isInteger(val);
    if (expected === 'boolean') return typeof val === 'boolean';
    if (expected === 'string') return typeof val === 'string';
    return false;
  };

  function validateNode(val, nodeSchema, at) {
    if (!nodeSchema) return;
    if (nodeSchema.$ref) {
      validateNode(val, resolveRef(nodeSchema.$ref), at);
      return;
    }
    if (nodeSchema.oneOf) {
      let matches = 0;
      for (const option of nodeSchema.oneOf) {
        const probeErrors = [];
        const before = errors.length;
        validateNode(val, option, at);
        if (errors.length === before) {
          matches += 1;
        } else {
          probeErrors.push(...errors.splice(before));
        }
      }
      if (matches !== 1) {
        errors.push(`${at}: expected exactly 1 oneOf match, got ${matches}`);
      }
      return;
    }
    if (Object.hasOwn(nodeSchema, 'const') && val !== nodeSchema.const) {
      errors.push(`${at}: expected const ${JSON.stringify(nodeSchema.const)}`);
      return;
    }
    if (nodeSchema.enum && !nodeSchema.enum.includes(val)) {
      errors.push(`${at}: value ${JSON.stringify(val)} not in enum`);
      return;
    }
    if (nodeSchema.type) {
      const allowedTypes = Array.isArray(nodeSchema.type) ? nodeSchema.type : [nodeSchema.type];
      if (!allowedTypes.some(t => checkType(val, t))) {
        errors.push(`${at}: expected type ${allowedTypes.join('|')}, got ${val === null ? 'null' : typeof val}`);
        return;
      }
    }
    if (typeof val === 'string') {
      if (nodeSchema.minLength != null && val.length < nodeSchema.minLength) {
        errors.push(`${at}: string length ${val.length} < minLength ${nodeSchema.minLength}`);
      }
      if (nodeSchema.maxLength != null && val.length > nodeSchema.maxLength) {
        errors.push(`${at}: string length ${val.length} > maxLength ${nodeSchema.maxLength}`);
      }
      if (nodeSchema.pattern && !new RegExp(nodeSchema.pattern, 'u').test(val)) {
        errors.push(`${at}: does not match pattern ${nodeSchema.pattern}`);
      }
      if (nodeSchema.format === 'date' && !/^\d{4}-\d{2}-\d{2}$/u.test(val)) {
        errors.push(`${at}: invalid date format`);
      }
    }
    if (typeof val === 'number') {
      if (nodeSchema.minimum != null && val < nodeSchema.minimum) {
        errors.push(`${at}: ${val} < minimum ${nodeSchema.minimum}`);
      }
      if (nodeSchema.maximum != null && val > nodeSchema.maximum) {
        errors.push(`${at}: ${val} > maximum ${nodeSchema.maximum}`);
      }
    }
    if (Array.isArray(val)) {
      if (nodeSchema.minItems != null && val.length < nodeSchema.minItems) {
        errors.push(`${at}: array length ${val.length} < minItems ${nodeSchema.minItems}`);
      }
      if (nodeSchema.maxItems != null && val.length > nodeSchema.maxItems) {
        errors.push(`${at}: array length ${val.length} > maxItems ${nodeSchema.maxItems}`);
      }
      if (nodeSchema.uniqueItems && new Set(val.map(v => JSON.stringify(v))).size !== val.length) {
        errors.push(`${at}: array items must be unique`);
      }
      if (nodeSchema.items) {
        val.forEach((item, idx) => validateNode(item, nodeSchema.items, `${at}[${idx}]`));
      }
    }
    if (val !== null && typeof val === 'object' && !Array.isArray(val)) {
      const keys = Object.keys(val);
      for (const reqKey of nodeSchema.required ?? []) {
        if (!Object.hasOwn(val, reqKey)) {
          errors.push(`${at}: missing required property ${reqKey}`);
        }
      }
      if (nodeSchema.additionalProperties === false && nodeSchema.properties) {
        for (const key of keys) {
          if (!Object.hasOwn(nodeSchema.properties, key)) {
            errors.push(`${at}: unexpected property ${key}`);
          }
        }
      }
      if (nodeSchema.properties) {
        for (const [key, propSchema] of Object.entries(nodeSchema.properties)) {
          if (Object.hasOwn(val, key)) {
            validateNode(val[key], propSchema, `${at}.${key}`);
          }
        }
      }
    }
  }

  validateNode(rootDoc, schema, '$');
  return errors;
}

// =============================================================================
// Part A: Objective Data & Provenance Checks
// =============================================================================

const zhData = readJson('data/nvm-vendor-patent-maps.json');
const enData = readJson('data/nvm-vendor-patent-maps-en.json');
const discoveryCatalog = readJson('data/nvm-patent-discovery-catalog.json');
const discoverySchema = readJson('data/nvm-patent-discovery-catalog.schema.json');
const knowledgeCatalog = readJson('data/nvm-knowledge-catalog.json');
const figuresData = readJson('data/nvm-patent-figures.json');
const searchControllerSrc = readText('search-controller.js');

// A1. validateVendorPatentMaps on ZH and EN + bilingual record ID parity + no local user paths
try {
  validateVendorPatentMaps(zhData);
  validateVendorPatentMaps(enData);
  const extractIds = d => d.vendors.flatMap(v => v.families.flatMap(f => f.patents.map(p => `${v.id}/${f.id}/${p.id}`)));
  assert.deepEqual(extractIds(zhData), extractIds(enData), 'ZH and EN vendor/family/patent IDs must match');
  const rawCombined = readText('data/nvm-vendor-patent-maps.json') + '\n' + readText('data/nvm-vendor-patent-maps-en.json');
  assert.equal(LOCAL_USER_PATH_RE.test(rawCombined), false, 'Vendor patent maps must contain zero local user paths');
  recordCheck(true, 'A1: validateVendorPatentMaps passes (ZH & EN), identical IDs, no local user paths');
} catch (err) {
  recordCheck(false, 'A1: validateVendorPatentMaps (ZH & EN)', { error: err.message });
}

const zhPatents = zhData.vendors.flatMap(v => v.families.flatMap(f => f.patents.map(p => ({ vendor: v, family: f, patent: p }))));
const enPatents = enData.vendors.flatMap(v => v.families.flatMap(f => f.patents.map(p => ({ vendor: v, family: f, patent: p }))));

// A2. baseline-legacy front-page verification coverage == 462 / 462 (100%) + US9431127B2, US9460807B2, US6724241B1
try {
  const legacyZh = zhPatents.filter(x => x.patent.recordStatus !== 'source-verified');
  const legacyEn = enPatents.filter(x => x.patent.recordStatus !== 'source-verified');
  assert.equal(legacyZh.length, 462, `Expected 462 legacy records in ZH, got ${legacyZh.length}`);
  assert.equal(legacyEn.length, 462, `Expected 462 legacy records in EN, got ${legacyEn.length}`);

  const unverifiedLegacy = [];
  for (const [label, list] of [['zh', legacyZh], ['en', legacyEn]]) {
    for (const { patent: p } of list) {
      const ok =
        p.frontPageSource &&
        p.frontPageSource.page === 1 &&
        isAllowedPdfHost(p.frontPageSource.url) &&
        SHA256_RE.test(p.frontPageSource.pdfSHA256 || '') &&
        p.metadataReview &&
        p.metadataReview.artifactSha256 === p.frontPageSource.pdfSHA256 &&
        p.metadataReview.sourceUrl === p.frontPageSource.url;
      if (!ok) unverifiedLegacy.push(`${label}:${p.id}`);
    }
  }
  assert.deepEqual(unverifiedLegacy, [], `Legacy records missing bound frontPageSource/metadataReview: ${unverifiedLegacy.join(', ')}`);

  for (const [label, list] of [['zh', legacyZh], ['en', legacyEn]]) {
    for (const id of ['US9431127B2', 'US9460807B2']) {
      const entry = list.find(x => x.patent.id === id)?.patent;
      assert.ok(entry, `${label}:${id} missing`);
      assert.equal(entry.identityRole, 'inventor', `${label}:${id} identityRole must be inventor`);
      assert.equal(entry.assignee, 'Attopsemi Technology Co., Ltd.(Shine C. Chung)', `${label}:${id} assignee must be the owner-decided recorded-assignment value`);
      assert.ok(!entry.metadataReview?.fields?.includes('assignee'), `${label}:${id} assignee must not be claimed as front-page reviewed`);
      assert.ok(entry.attributionNote?.includes('039919/0229'), `${label}:${id} attributionNote must cite recorded assignment 039919/0229`);
      assert.equal(entry.printedAssigneeStatus, 'not-listed', `${label}:${id} printedAssigneeStatus must be not-listed`);
      assert.ok(entry.metadataReview?.fields?.includes('inventors'), `${label}:${id} metadataReview.fields must include inventors`);
      assert.ok(entry.metadataReview?.fields?.includes('printedAssigneeStatus'), `${label}:${id} metadataReview.fields must include printedAssigneeStatus`);
    }
    // The assignee basis must be rendered with the card and in the Markdown export, not only stored.
    const atlas = readText(label === 'zh' ? 'nvm-patent-maps-zh.html' : 'nvm-patent-maps.html');
    const topics = readText(label === 'zh' ? 'data/nvm-technology-topics.md' : 'data/nvm-technology-topics-en.md');
    for (const id of ['US9431127B2', 'US9460807B2', 'US6724241B1']) {
      const note = list.find(x => x.patent.id === id).patent.attributionNote;
      const card = atlas.match(new RegExp(`<div data-map-record[^>]*data-map-id="${id}"[\\s\\S]*?<dl class="nvm-patent-card-body">`, 'u'))?.[0] || '';
      assert.ok(card.includes('data-assignee-basis') && card.includes(note.replace(/&/gu, '&amp;').replace(/'/gu, '&#39;').replace(/"/gu, '&quot;')), `${label}:${id} card must render the assignee basis note`);
      assert.ok(topics.includes(note), `${label}:${id} Markdown export must include the assignee basis note`);
    }
    assert.equal((atlas.match(/data-assignee-basis/gu) || []).length, 3, `${label}: only the three owner-decided assignee cards carry an assignee basis note`);
    const sst = list.find(x => x.patent.id === 'US6724241B1')?.patent;
    assert.ok(sst, `${label}:US6724241B1 missing`);
    assert.ok(sst.frontPageSource && sst.metadataReview, `${label}:US6724241B1 must carry frontPageSource and metadataReview`);
    assert.equal(sst.assignee, 'Atmel Corporation', `${label}:US6724241B1 assignee must stay the printed (73) Atmel Corporation`);
    assert.equal(sst.assigneeDecidedOn, '2026-12-20', `${label}:US6724241B1 must record the owner-delegated assignee decision`);
  }
  recordCheck(true, 'A2: baseline-legacy front-page verification == 462/462 (100%) + US9431127B2/US9460807B2/US6724241B1 contracts');
} catch (err) {
  recordCheck(false, 'A2: baseline-legacy 462/462 front-page coverage', { error: err.message });
}

// A3. US10910561B1 Claim 1 status (either valid claimReview 383/383 OR explicit verified glyph-unresolved + bilingual claimReviewNote)
let us10910561Mode = 'unknown';
try {
  const svZh = zhPatents.filter(x => x.patent.recordStatus === 'source-verified');
  const svEn = enPatents.filter(x => x.patent.recordStatus === 'source-verified');
  assert.equal(svZh.length, 389, `Expected 389 source-verified records, got ${svZh.length}`);
  assert.equal(svEn.length, 389);

  const pZh = svZh.find(x => x.patent.id === 'US10910561B1')?.patent;
  const pEn = svEn.find(x => x.patent.id === 'US10910561B1')?.patent;
  assert.ok(pZh && pEn, 'US10910561B1 missing');

  if (pZh.claimReview || pEn.claimReview) {
    assert.ok(pZh.claimReview && pEn.claimReview, 'US10910561B1 claimReview must exist in both ZH and EN');
    validateClaimReview(pZh);
    validateClaimReview(pEn);
    const claimCountZh = svZh.filter(x => Boolean(x.patent.claimReview)).length;
    const claimCountEn = svEn.filter(x => Boolean(x.patent.claimReview)).length;
    assert.equal(claimCountZh, 389, `Expected 389/389 Claim 1 reviews in ZH, got ${claimCountZh}`);
    assert.equal(claimCountEn, 389, `Expected 389/389 Claim 1 reviews in EN, got ${claimCountEn}`);
    us10910561Mode = 'claim-reviewed';
  } else {
    for (const [label, rec] of [['zh', pZh], ['en', pEn]]) {
      assert.equal(rec.claim1Status, 'glyph-unresolved', `${label}:US10910561B1 must have claimReview or claim1Status === 'glyph-unresolved'`);
      assert.ok(
        rec.claimReviewNote &&
          typeof rec.claimReviewNote.zh === 'string' && rec.claimReviewNote.zh.trim().length > 10 &&
          typeof rec.claimReviewNote.en === 'string' && rec.claimReviewNote.en.trim().length > 10,
        `${label}:US10910561B1 must carry bilingual claimReviewNote`
      );
      const noteCombined = `${rec.claimReviewNote.zh} ${rec.claimReviewNote.en}`;
      assert.ok(/(?:page|頁|col|欄|claim\s*1)/iu.test(noteCombined), `${label}:US10910561B1 claimReviewNote must cite page/column provenance`);
    }
    us10910561Mode = 'glyph-unresolved';
  }
  recordCheck(true, `A3: US10910561B1 Claim 1 contract (${us10910561Mode})`, { mode: us10910561Mode });
} catch (err) {
  recordCheck(false, 'A3: US10910561B1 Claim 1 contract', { error: err.message });
}

// A4. companyDisclosures includes adesto and macronix
try {
  for (const [label, d] of [['zh', zhData], ['en', enData]]) {
    const ids = new Set((d.companyDisclosures?.companies || []).map(c => c.companyId));
    assert.ok(ids.has('adesto'), `${label}: companyDisclosures missing adesto`);
    assert.ok(ids.has('macronix'), `${label}: companyDisclosures missing macronix`);
    assert.ok(ids.size >= 16 || (ids.size >= 15 && ids.has('impinj')), `${label}: unexpected companyDisclosures count ${ids.size}`);
  }
  recordCheck(true, 'A4: companyDisclosures includes adesto & macronix and passes manifest validation');
} catch (err) {
  recordCheck(false, 'A4: companyDisclosures coverage', { error: err.message });
}

// A5. summary review marks: parity across ZH and EN; every legacy record is either marked unread or carries a re-read date
let needsRereadIds = [];
try {
  const getRereadIds = list => list.filter(x => x.patent.summaryReviewStatus === 'needs-reread').map(x => `${x.family.id}/${x.patent.id}`).sort();
  const zhReread = getRereadIds(zhPatents);
  const enReread = getRereadIds(enPatents);
  assert.deepEqual(zhReread, enReread, 'summaryReviewStatus === needs-reread IDs must match identically across ZH and EN');
  const marks = list => list.map(({ family, patent }) => `${family.id}/${patent.id}:${patent.summaryReviewStatus || ''}:${patent.summaryReviewedOn || ''}`).sort();
  assert.deepEqual(marks(zhPatents), marks(enPatents), 'Summary review marks must match across ZH and EN');
  for (const list of [zhPatents, enPatents]) {
    for (const { patent } of list) {
      if (patent.summaryReviewStatus !== undefined) {
        assert.ok(['needs-reread', 'shared-template'].includes(patent.summaryReviewStatus), `Unsupported summaryReviewStatus on ${patent.id}`);
      }
      if (patent.recordStatus !== 'source-verified') {
        assert.notEqual(Boolean(patent.summaryReviewStatus), Boolean(patent.summaryReviewedOn), `Legacy record ${patent.id} needs exactly one summary review mark`);
      }
    }
  }
  needsRereadIds = zhReread;
  assert.ok(needsRereadIds.length > 0, 'Expected at least 1 record with summaryReviewStatus === needs-reread');
  recordCheck(true, 'A5: summaryReviewStatus === needs-reread parity across ZH & EN', { count: needsRereadIds.length });
} catch (err) {
  recordCheck(false, 'A5: summaryReviewStatus parity', { error: err.message });
}

// A6. Discovery catalog & schema validation + zero nulls in everspin-q1/nantero-q1 + macronix-q2 + unique IDs
let discoveryEverspinSample = null;
let discoveryNanteroSample = null;
let discoveryOverlapId = null;
try {
  validatePatentDiscoveryCatalog(discoveryCatalog, zhData);
  const schemaErrors = validateAgainstJsonSchema(discoveryCatalog, discoverySchema);
  assert.deepEqual(schemaErrors, [], `Discovery catalog schema errors: ${schemaErrors.slice(0, 10).join('; ')}`);

  const pubIds = discoveryCatalog.publications.map(p => p.id);
  assert.equal(new Set(pubIds).size, pubIds.length, 'Discovery catalog must have zero duplicate publication IDs');

  const nullTitleTargets = [];
  const nullAssigneeTargets = [];
  for (const pub of discoveryCatalog.publications) {
    for (const obs of pub.observations) {
      if (obs.queryId === 'everspin-q1' || obs.queryId === 'nantero-q1') {
        if (obs.title === null) nullTitleTargets.push(`${obs.queryId}:${pub.id}`);
        if (obs.visibleAssignee === null) nullAssigneeTargets.push(`${obs.queryId}:${pub.id}`);
        if (obs.queryId === 'everspin-q1' && !discoveryEverspinSample && obs.title && obs.title.length <= 180) {
          discoveryEverspinSample = { id: pub.id, title: obs.title, kind: pub.kindCode };
        }
        if (obs.queryId === 'nantero-q1' && !discoveryNanteroSample && obs.title && obs.title.length <= 180) {
          discoveryNanteroSample = { id: pub.id, title: obs.title, kind: pub.kindCode };
        }
      }
    }
  }
  assert.deepEqual(nullTitleTargets, [], `everspin-q1/nantero-q1 still have null titles (${nullTitleTargets.length})`);
  assert.deepEqual(nullAssigneeTargets, [], `everspin-q1/nantero-q1 still have null visibleAssignee (${nullAssigneeTargets.length})`);

  const macronixQ2 = discoveryCatalog.companies.find(c => c.id === 'macronix')?.queries.find(q => q.id === 'macronix-q2');
  assert.ok(macronixQ2, 'macronix-q2 missing from discovery catalog');
  assert.ok(
    ['observed-terminal-page', 'observed-ui-limit'].includes(macronixQ2.status) ||
      (macronixQ2.status === 'partial' && macronixQ2.nextCursor !== null),
    `macronix-q2 must have terminal/ui-limit status or explicit non-null nextCursor (got status=${macronixQ2.status}, nextCursor=${JSON.stringify(macronixQ2.nextCursor)})`
  );

  const formalMap = new Map(zhPatents.map(x => [x.patent.id, `vendor-patent-${x.family.id}-${x.patent.id}`]));
  for (const pub of discoveryCatalog.publications) {
    if (formalMap.has(pub.id)) {
      discoveryOverlapId = { id: pub.id, anchor: formalMap.get(pub.id) };
      break;
    }
  }
  assert.ok(discoveryOverlapId, 'Expected at least one overlapping publication ID between discovery and formal map');

  recordCheck(true, 'A6: Discovery catalog passes validator + JSON schema, zero everspin-q1/nantero-q1 nulls, valid macronix-q2, no duplicate IDs');
} catch (err) {
  recordCheck(false, 'A6: Discovery catalog & schema validation', { error: err.message });
}

// A7. nvm-knowledge-catalog.json (P6) and search-controller.js (PAGE_CATALOG) updated to 16 vendors / 845 publications
try {
  const p6 = knowledgeCatalog.sections.flatMap(s => s.items).find(item => item.id === 'P6');
  assert.ok(p6, 'P6 item missing in nvm-knowledge-catalog.json');
  const p6Text = [p6.titleZh, p6.titleEn, p6.descriptionZh, p6.descriptionEn, p6.metaZh, p6.metaEn].join(' ');
  assert.ok(p6Text.includes('17'), 'P6 must reflect 17 vendors');
  assert.ok(p6Text.includes('851'), 'P6 must reflect 851 publications');
  assert.equal(/\b14\b|477/u.test(p6Text), false, `P6 still contains stale 14/477 counts: ${p6Text}`);

  const matrixEntry = searchControllerSrc.match(/\{[^}]*url:'nvm-patent-maps\.html#vendor-patent-matrix'[^}]*\}/u)?.[0];
  assert.ok(matrixEntry, 'PAGE_CATALOG patent matrix entry missing in search-controller.js');
  assert.ok(matrixEntry.includes('17'), 'search-controller.js patent matrix entry must reflect 17 vendors');
  assert.ok(matrixEntry.includes('851'), 'search-controller.js patent matrix entry must reflect 851 publications');
  assert.equal(/\b14\b|477/u.test(matrixEntry), false, `search-controller.js still contains stale 14/477 counts: ${matrixEntry}`);

  recordCheck(true, 'A7: nvm-knowledge-catalog.json (P6) & search-controller.js synced to 17 vendors / 851 publications');
} catch (err) {
  recordCheck(false, 'A7: Home catalog & search-controller counts sync', { error: err.message });
}

// =============================================================================
// Part B: Browser & Interactive Acceptance Checks (Playwright Chromium)
// =============================================================================

const svWithClaim = zhPatents.find(x => x.patent.recordStatus === 'source-verified' && x.patent.claimReview && x.patent.inventors);
const svInventorToken = svWithClaim?.patent.inventors.split(/[;,]/u)[0].trim();
const svClaimTermByLocale = {
  en: svWithClaim?.patent.claimReview?.content?.en?.limitations
    ?.slice(1)
    .join(' ')
    .match(/[A-Za-z][A-Za-z0-9-]{5,}/gu)
    ?.find(w => !/^(?:Preamble|comprising|memory|device|wherein|second|first|through|connected)$/iu.test(w)),
  zh: svWithClaim?.patent.claimReview?.content?.zh?.limitations
    ?.slice(1)
    .join(' ')
    .match(/[\u4e00-\u9fff]{3,5}/gu)
    ?.find(w => !/^(?:非揮發性|其中該|包含一|連接該)$/u.test(w))
};
assert.ok(svWithClaim && svInventorToken && svClaimTermByLocale.en && svClaimTermByLocale.zh, 'Failed to extract bilingual Claim 1 search test terms');

const expectedLegacyFrontVerified = zhPatents.filter(x => x.patent.recordStatus !== 'source-verified' && x.patent.metadataReview).length;
const expectedClaimReviewed = zhPatents.filter(x => x.patent.recordStatus === 'source-verified' && x.patent.claimReview).length;
const expectedApplications = zhPatents.filter(x => x.patent.publicationType === 'application').length;
const expectedGrants = zhPatents.filter(x => x.patent.publicationType === 'grant').length;
const expectedDomOrder = zhPatents.map(x => `vendor-patent-${x.family.id}-${x.patent.id}`);
const figuresOverlapIds = ['US6667902B2', 'US6545906B1'].filter(id => figuresData.patents.some(p => p.id === id) && zhPatents.some(x => x.patent.id === id));
assert.ok(figuresOverlapIds.length >= 2, `Expected >=2 figure overlap IDs, got ${figuresOverlapIds.join(', ')}`);

const server = await startTestServer(root);
const browser = await chromium.launch({ headless: true });

try {
  const locales = [
    { lang: 'zh', file: 'nvm-patent-maps-zh.html', data: zhData },
    { lang: 'en', file: 'nvm-patent-maps.html', data: enData }
  ];

  const openFolds = folds => folds.evaluateAll(nodes => nodes.forEach(node => { node.open = true; }));
  // 案卷卡：先展開所屬廠商，再展開卡片本身，等同讀者依序點開。
  const openCard = card => card.evaluate(node => {
    for (const fold of [node.closest('[data-map-fold="vendor"]'), node.querySelector(':scope > [data-map-fold]')]) fold.open = true;
  });

  // B1. Multi-viewport layout, overflow, clipping, console/pageerror, and bilingual purity
  for (const { lang, file } of locales) {
    for (const width of [1440, 390, 312]) {
      const context = await browser.newContext({
        viewport: { width, height: 960 },
        isMobile: width <= 390,
        hasTouch: width <= 390,
        serviceWorkers: 'block'
      });
      await context.route('**/*', route =>
        new URL(route.request().url()).origin === new URL(server.base).origin ? route.continue() : route.abort()
      );
      const page = await context.newPage();
      page.setDefaultTimeout(15000);
      page.setDefaultNavigationTimeout(45000);

      const pageErrors = [];
      const consoleErrors = [];
      page.on('pageerror', err => pageErrors.push(err.message));
      page.on('console', msg => {
        if (msg.type() === 'error') consoleErrors.push(msg.text());
      });

      try {
        await page.goto(`${server.base}${file}?lang=${lang}#patent-maps`, { waitUntil: 'networkidle' });
        await page.locator('#nvm-map-controls, [data-map-controls]').first().waitFor({ state: 'visible' });

        // v2.15.0 起案卷預設收合：收合狀態與全部展開各量一次，展開後才核對全部文字的語系。
        assert.equal(await page.locator('#patent-maps [data-map-fold][open]').count(), 0, `Folds must start closed on ${lang} ${width}px`);
        const auditLayout = () => page.evaluate(() => {
          const doc = document.documentElement;
          const overflow = Math.max(doc.scrollWidth - window.innerWidth, document.body.scrollWidth - window.innerWidth);
          const clipped = [...document.querySelectorAll('#patent-maps input, #patent-maps select, #patent-maps button')]
            .filter(el => el.getClientRects().length > 0 && el.checkVisibility({ checkVisibilityCSS: true, checkOpacity: true }))
            .filter(el => {
              const box = el.getBoundingClientRect();
              return box.left < -1 || box.right > window.innerWidth + 1 || el.scrollWidth > el.clientWidth + 2;
            })
            .map(el => `${el.tagName}#${el.id}:${el.textContent.trim().slice(0, 30)}`);
          return { overflow, clipped };
        });

        for (const state of ['closed', 'open']) {
          if (state === 'open') await openFolds(page.locator('#patent-maps [data-map-fold]'));
          const layoutAudit = await auditLayout();
          assert.ok(layoutAudit.overflow <= 1, `Horizontal overflow ${layoutAudit.overflow}px on ${lang} ${width}px (${state})`);
          assert.deepEqual(layoutAudit.clipped, [], `Clipped controls on ${lang} ${width}px (${state}): ${layoutAudit.clipped.join(', ')}`);
        }
        assert.deepEqual(pageErrors, [], `pageerror on ${lang} ${width}px`);
        assert.deepEqual(consoleErrors, [], `console.error on ${lang} ${width}px`);

        if (width === 1440) {
          const surface = await page.evaluate(captureLanguageSurface);
          const surfaceFailures = assessLanguageSurface(surface, lang);
          assert.deepEqual(surfaceFailures, [], `${lang.toUpperCase()} surface language contract failures: ${JSON.stringify(surfaceFailures.slice(0, 5))}`);
        }
        recordCheck(true, `B1: Layout, zero errors, zero overflow/clipping (${lang} ${width}x960)`);
      } catch (err) {
        recordCheck(false, `B1: Layout & console check (${lang} ${width}x960)`, { error: err.message });
      } finally {
        await context.close();
      }
    }
  }

  // B2–B7. Interactive acceptance checks in both ZH and EN at 1440x960
  for (const { lang, file, data } of locales) {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 960 },
      permissions: ['clipboard-read', 'clipboard-write'],
      serviceWorkers: 'block'
    });
    await context.route('**/*', route =>
      new URL(route.request().url()).origin === new URL(server.base).origin ? route.continue() : route.abort()
    );
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    page.setDefaultNavigationTimeout(45000);
    const pageErrors = [];
    const consoleErrors = [];
    page.on('pageerror', err => pageErrors.push(err.message));
    page.on('console', msg => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.goto(`${server.base}${file}?lang=${lang}#patent-maps`, { waitUntil: 'networkidle' });
    const map = page.locator('#patent-maps');
    await map.locator('[data-map-controls]').waitFor({ state: 'visible' });

    // B2. Badges (legacy front-page verified, Claim 1 reviewed, summaryReviewStatus === 'needs-reread', US10910561B1)
    try {
      const legacyCard = map.locator('#vendor-patent-attopsemi-ifuse-family-US9431127B2');
      await openCard(legacyCard);
      const legacyText = await legacyCard.innerText();
      assert.equal(/not reverified|未重新核實/iu.test(legacyText), false, `Legacy card ${lang} must not say not reverified`);
      assert.ok(/front-page verified|首頁書目已核對/iu.test(legacyText), `Legacy card ${lang} must display front-page verified badge`);

      if (svWithClaim) {
        const claimCard = map.locator(`#vendor-patent-${svWithClaim.family.id}-${svWithClaim.patent.id}`);
        await openCard(claimCard);
        const claimText = await claimCard.innerText();
        assert.ok(/Claim 1.*reviewed|Claim 1 原文已導讀/iu.test(claimText), `Claim-reviewed card ${lang} must display Claim-1-reviewed badge`);
      }

      if (needsRereadIds.length > 0) {
        const [famId, patId] = needsRereadIds[0].split('/');
        const rereadCard = map.locator(`#vendor-patent-${famId}-${patId}`);
        await openCard(rereadCard);
        const rereadText = await rereadCard.innerText();
        assert.ok(/not checked against the patent text|未逐件對照原文/iu.test(rereadText), `needs-reread card ${lang} must display summary-reread badge`);
      }

      const crossbarCard = map.locator('#vendor-patent-crossbar-reram-publications-family-US10910561B1');
      if (us10910561Mode === 'claim-reviewed') {
        assert.equal(await crossbarCard.locator('[data-claim-review]').count(), 1, `US10910561B1 ${lang} must render Claim 1 review`);
      } else {
        await openCard(crossbarCard);
        const cbText = await crossbarCard.innerText();
        assert.ok(/glyph|unresolved|字形|未解/iu.test(cbText), `US10910561B1 ${lang} must render explicit unresolved glyph notice`);
      }
      recordCheck(true, `B2: Verification & notice badges accurate (${lang})`);
    } catch (err) {
      recordCheck(false, `B2: Verification & notice badges (${lang})`, { error: err.message });
    }

    // B3. New Filters (#nvm-map-tier, #nvm-map-pubtype, #nvm-map-sort), URL params, DOM order preservation, Reset & Search
    try {
      const controlIds = await map.locator('[data-map-controls] input, [data-map-controls] select, [data-map-controls] button').evaluateAll(nodes => nodes.map(n => n.id || n.type));
      const idxStatus = controlIds.indexOf('nvm-map-status');
      const idxTier = controlIds.indexOf('nvm-map-tier');
      const idxPubType = controlIds.indexOf('nvm-map-pubtype');
      const idxSort = controlIds.indexOf('nvm-map-sort');
      const idxReset = controlIds.indexOf('reset');
      assert.ok(idxStatus >= 0 && idxTier > idxStatus && idxPubType > idxTier && idxSort > idxPubType && idxReset > idxSort, `Control DOM order unexpected: ${controlIds.join(', ')}`);

      // Check accessible names on all selects in patent map controls
      const selectA11y = await map.locator('[data-map-controls] select').evaluateAll(selects =>
        selects.map(s => ({
          id: s.id,
          hasLabel: Boolean(s.getAttribute('aria-label')?.trim() || document.querySelector(`label[for="${s.id}"]`))
        }))
      );
      assert.ok(selectA11y.every(s => s.hasLabel), `Unlabelled select in controls: ${JSON.stringify(selectA11y)}`);

      // Filter by tier: claim-reviewed & legacy-front-verified
      const tierSelect = map.locator('#nvm-map-tier');
      const tierOptions = await tierSelect.locator('option').evaluateAll(opts => opts.map(o => o.value));
      const claimTierVal = tierOptions.find(v => /claim/i.test(v));
      const legacyFrontVal = tierOptions.find(v => /legacy.*front/i.test(v));
      assert.ok(claimTierVal && legacyFrontVal, `Missing expected #nvm-map-tier options: ${tierOptions.join(', ')}`);

      await tierSelect.selectOption(claimTierVal);
      assert.equal(new URL(page.url()).searchParams.get('pm_tier'), claimTierVal);
      assert.equal(await map.locator('[data-map-record]:visible').count(), expectedClaimReviewed);

      await tierSelect.selectOption(legacyFrontVal);
      assert.equal(new URL(page.url()).searchParams.get('pm_tier'), legacyFrontVal);
      assert.equal(await map.locator('[data-map-record]:visible').count(), expectedLegacyFrontVerified);
      await tierSelect.selectOption('');

      // Filter by publication type + batching ("Show 50 more")
      const pubTypeSelect = map.locator('#nvm-map-pubtype');
      await pubTypeSelect.selectOption('application');
      assert.equal(new URL(page.url()).searchParams.get('pm_pubtype'), 'application');
      assert.equal(await map.locator('[data-map-record]:visible').count(), expectedApplications);
      await pubTypeSelect.selectOption('grant');
      assert.equal(await map.locator('[data-map-record]:visible').count(), expectedGrants);

      const resultsSummary = map.locator('[data-map-results-summary]');
      const resultsMore = map.locator('[data-map-results-more]');
      assert.equal(await resultsSummary.isVisible(), true, '#nvm-map-results summary must be visible when filtered');
      assert.equal(await map.locator('#nvm-map-results li:visible').count(), 50, 'Initial batched #nvm-map-results must show 50 items');
      assert.equal(await resultsMore.isVisible(), true, '[data-map-results-more] must be visible when >50 results match');
      await resultsMore.click();
      assert.equal(await map.locator('#nvm-map-results li:visible').count(), Math.min(100, expectedGrants), 'Clicking Show 50 more must expand visible results');

      // Sort (#nvm-map-sort) reorders #nvm-map-results without mutating [data-map-record] DOM order
      const sortSelect = map.locator('#nvm-map-sort');
      const currentSort = await sortSelect.inputValue();
      const sortOptions = await sortSelect.locator('option').evaluateAll(
        (opts, cur) => opts.map(o => o.value).filter(v => v && v !== cur),
        currentSort
      );
      assert.ok(sortOptions.length >= 2, `Expected >=2 non-default #nvm-map-sort options, got ${sortOptions.join(', ')}`);
      const defaultResultIds = await map.locator('#nvm-map-results li:visible a').evaluateAll(links => links.map(a => a.getAttribute('href')));
      await sortSelect.selectOption(sortOptions[0]);
      assert.equal(new URL(page.url()).searchParams.get('pm_sort'), sortOptions[0]);
      const sortedResultIds = await map.locator('#nvm-map-results li:visible a').evaluateAll(links => links.map(a => a.getAttribute('href')));
      assert.notDeepEqual(sortedResultIds, defaultResultIds, 'Sorting should change #nvm-map-results order');
      assert.deepEqual(
        await map.locator('[data-map-record]').evaluateAll(nodes => nodes.map(n => n.id)),
        expectedDomOrder,
        '#nvm-map-sort must NEVER mutate [data-map-record] DOM order'
      );

      // Reset clears all new controls & URL params
      await map.locator('[data-map-controls] button[type=reset]').click();
      assert.equal(await tierSelect.inputValue(), '');
      assert.equal(await pubTypeSelect.inputValue(), '');
      assert.equal(await sortSelect.inputValue(), '');
      const resetParams = new URL(page.url()).searchParams;
      assert.equal(resetParams.has('pm_tier') || resetParams.has('pm_pubtype') || resetParams.has('pm_sort'), false, 'Reset must clear pm_tier, pm_pubtype, pm_sort');

      // popstate navigation across pm_tier, pm_pubtype, pm_sort
      await page.goto(`${server.base}${file}?lang=${lang}&pm_tier=${encodeURIComponent(claimTierVal)}&pm_pubtype=grant&pm_sort=${encodeURIComponent(sortOptions[0])}#patent-maps`, { waitUntil: 'load' });
      // Re-navigations wait for load plus the URL-restored filter state; networkidle timed out on a slow runner (main e13f5a6).
      await map.locator('[data-map-controls]').waitFor({ state: 'visible' });
      await page.waitForFunction(tierVal => document.querySelector('#nvm-map-tier')?.value === tierVal, claimTierVal);
      assert.equal(await tierSelect.inputValue(), claimTierVal);
      assert.equal(await pubTypeSelect.inputValue(), 'grant');
      assert.equal(await sortSelect.inputValue(), sortOptions[0]);
      const expectedClaimGrants = data.vendors.flatMap(v => v.families.flatMap(f => f.patents)).filter(p => p.recordStatus === 'source-verified' && p.claimReview && (p.publicationType || 'grant') === 'grant').length;
      assert.equal(await map.locator('[data-map-record]:visible').count(), expectedClaimGrants);
      await map.locator('#nvm-map-results li:visible a').first().click();
      await page.waitForFunction(() => location.hash.startsWith('#vendor-patent-'));
      await map.locator('[data-map-controls] button[type=reset]').click();
      await openFolds(map.locator('[data-map-fold="vendor"]'));
      assert.equal(await map.locator('[data-map-record]:visible').count(), zhPatents.length);
      await page.goBack();
      await page.waitForFunction(
        ({ tierVal, sortVal }) =>
          document.querySelector('#nvm-map-tier')?.value === tierVal &&
          document.querySelector('#nvm-map-pubtype')?.value === 'grant' &&
          document.querySelector('#nvm-map-sort')?.value === sortVal,
        { tierVal: claimTierVal, sortVal: sortOptions[0] }
      );
      assert.equal(await map.locator('[data-map-record]:visible').count(), expectedClaimGrants, 'popstate goBack must restore pm_tier/pm_pubtype/pm_sort filters');
      await page.goForward();
      await page.waitForFunction(() =>
        document.querySelector('#nvm-map-tier')?.value === '' &&
        document.querySelector('#nvm-map-pubtype')?.value === '' &&
        document.querySelector('#nvm-map-sort')?.value === ''
      );
      await openFolds(map.locator('[data-map-fold="vendor"]'));
      assert.equal(await map.locator('[data-map-record]:visible').count(), zhPatents.length, 'popstate goForward must restore cleared filters');
      await page.goto(`${server.base}${file}?lang=${lang}#patent-maps`, { waitUntil: 'load' });
      await map.locator('[data-map-controls]').waitFor({ state: 'visible' });
      await page.waitForFunction(() => document.querySelector('#nvm-map-tier')?.value === '' && document.querySelector('#nvm-map-query')?.value === '');

      // Search inventor on source-verified US10910561B1 (Steven Patrick Maxwell)
      const queryInput = map.locator('#nvm-map-query');
      // The page filters 250 ms after typing stops, so wait until the other record is hidden before asserting a match.
      const maxwellCard = map.locator('#vendor-patent-crossbar-reram-publications-family-US10910561B1');
      const svClaimCard = map.locator(`#vendor-patent-${svWithClaim.family.id}-${svWithClaim.patent.id}`);
      await queryInput.fill('Steven Patrick Maxwell');
      await svClaimCard.waitFor({ state: 'hidden' });
      assert.equal(await maxwellCard.isVisible(), true, 'Inventor search must find source-verified US10910561B1');

      // Search inventor + Claim 1 limitation term on a claim-reviewed source-verified record (per locale)
      const localeClaimTerm = svClaimTermByLocale[lang];
      await queryInput.fill(`${svInventorToken} ${localeClaimTerm}`);
      await maxwellCard.waitFor({ state: 'hidden' });
      assert.equal(
        await svClaimCard.isVisible(),
        true,
        `Combined inventor + ${lang} Claim 1 keyword (${localeClaimTerm}) search must match ${svWithClaim.patent.id}`
      );
      await map.locator('[data-map-controls] button[type=reset]').click();

      recordCheck(true, `B3: New filters, sort, URL sync, DOM order preservation, reset & search (${lang})`);
    } catch (err) {
      recordCheck(false, `B3: Filters/sort/search (${lang})`, { error: err.message });
    }

    // B4. Interactive Priority-Date Timeline
    try {
      const timeline = map.locator('#nvm-priority-timeline');
      await timeline.scrollIntoViewIfNeeded();
      const dot = timeline.locator('.nvm-timeline-dot').first();
      const dotAttrs = await dot.evaluate(el => ({
        role: el.getAttribute('role'),
        tabindex: el.getAttribute('tabindex'),
        ariaLabel: el.getAttribute('aria-label'),
        id: el.dataset.id
      }));
      assert.equal(dotAttrs.role, 'button', 'Timeline dot needs runtime role="button"');
      assert.equal(dotAttrs.tabindex, '0', 'Timeline dot needs runtime tabindex="0"');
      assert.ok(dotAttrs.ariaLabel && dotAttrs.ariaLabel.length > 5, 'Timeline dot needs runtime aria-label');
      if (lang === 'zh') {
        assert.ok(CJK_RE.test(dotAttrs.ariaLabel), `ZH timeline dot aria-label must contain CJK: ${dotAttrs.ariaLabel}`);
      } else {
        assert.equal(CJK_RE.test(dotAttrs.ariaLabel), false, `EN timeline dot aria-label must not contain CJK: ${dotAttrs.ariaLabel}`);
      }

      // Filter by company dims non-matching dots and updates timeline status
      await map.locator('#nvm-map-company').selectOption('ememory');
      const timelineFilterInfo = await timeline.evaluate(sec => {
        const dots = [...sec.querySelectorAll('.nvm-timeline-dot')];
        const nonEmemory = dots.filter(d => d.closest('[data-timeline-vendor]')?.dataset.timelineVendor !== 'ememory');
        const dimmedCount = nonEmemory.filter(d => d.classList.contains('is-dimmed') || parseFloat(getComputedStyle(d).opacity) < 0.8).length;
        return { nonEmemoryCount: nonEmemory.length, dimmedCount, text: sec.innerText };
      });
      assert.ok(timelineFilterInfo.dimmedCount === timelineFilterInfo.nonEmemoryCount && timelineFilterInfo.nonEmemoryCount > 0, 'Filtering by company must dim non-matching timeline dots');
      await map.locator('[data-map-controls] button[type=reset]').click();

      // Clicking / activating dot jumps to and focuses target dossier card
      const targetDot = timeline.locator('.nvm-timeline-dot[data-id="US6678190B2"]').first();
      await targetDot.focus();
      await page.keyboard.press('Enter');
      await page.waitForFunction(() => location.hash.includes('US6678190B2'));
      const focusedInsideTarget = await page.evaluate(() => Boolean(document.activeElement?.closest('[id*="US6678190B2"]')));
      assert.equal(focusedInsideTarget, true, 'Activating timeline dot must focus the target patent card or its heading');

      recordCheck(true, `B4: Interactive timeline keyboard/click jump, bilingual aria-label & filter sync (${lang})`);
    } catch (err) {
      recordCheck(false, `B4: Interactive timeline (${lang})`, { error: err.message });
    }

    // B5. Discovery Search: previously-null Everspin/Nantero titles, Kind filter, Reset, Formal cross-link
    try {
      const discovery = map.locator('#nvm-discovery-search');
      await discovery.evaluate(node => { node.closest('[data-map-fold]').open = true; });
      await discovery.scrollIntoViewIfNeeded();
      const dInput = discovery.locator('[data-discovery-input]');
      const dKind = discovery.locator('select:not([data-discovery-company])').first();
      const dReset = discovery.locator('[data-discovery-reset], button[type="reset"], [data-discovery-form] button').filter({ hasText: /clear|reset|清除/iu }).first();
      assert.equal(await dKind.count(), 1, 'Discovery kind filter <select> missing');
      assert.equal(await dReset.count(), 1, 'Discovery clear/reset button missing');

      const kindHasLabel = await dKind.evaluate(s => Boolean(s.getAttribute('aria-label')?.trim() || document.querySelector(`label[for="${s.id}"]`)));
      assert.equal(kindHasLabel, true, 'Discovery kind <select> must have an accessible label');

      const waitForDiscoveryMatch = async expectedSubstring => {
        await page.waitForFunction(
          ({ needle }) => {
            const list = document.querySelector('[data-discovery-results]');
            const status = document.querySelector('[data-discovery-status]');
            return Boolean(
              list &&
              !list.hidden &&
              list.innerText.includes(needle) &&
              status &&
              !/Loading|載入/u.test(status.textContent || '')
            );
          },
          { needle: expectedSubstring },
          { timeout: 15000 }
        );
      };

      // Search previously-null Everspin title (use Enter to bypass 120ms input debounce race)
      assert.ok(discoveryEverspinSample, 'discoveryEverspinSample missing');
      await dInput.fill(discoveryEverspinSample.title);
      await dInput.press('Enter');
      await waitForDiscoveryMatch(discoveryEverspinSample.id);

      // Search previously-null Nantero title (full title uniquely matches US9917139B2)
      assert.ok(discoveryNanteroSample, 'discoveryNanteroSample missing');
      await dInput.fill(discoveryNanteroSample.title);
      await dInput.press('Enter');
      await waitForDiscoveryMatch(discoveryNanteroSample.id);

      // Kind filter & Reset
      await dInput.fill('');
      await dInput.press('Enter');
      await dKind.selectOption('B2');
      await page.waitForFunction(() => {
        const items = [...document.querySelectorAll('[data-discovery-results] li')];
        return items.length > 0 && items.every(li => li.innerText.includes('B2'));
      });
      await dReset.click();
      await page.waitForFunction(
        ({ total }) => {
          const input = document.querySelector('[data-discovery-input]');
          const kind = document.querySelector('#nvm-discovery-search select:not([data-discovery-company])');
          const status = document.querySelector('[data-discovery-status]');
          const normalizedStatus = (status?.textContent || '').replace(/[,，]/gu, '');
          return input?.value === '' && kind?.value === '' && normalizedStatus.includes(String(total));
        },
        { total: discoveryCatalog.publications.length }
      );
      assert.equal(await dInput.inputValue(), '', 'Discovery reset must clear search input');
      assert.equal(await dKind.inputValue(), '', 'Discovery reset must clear kind filter');

      // Formal-inventory cross-link for overlapping ID
      assert.ok(discoveryOverlapId, 'discoveryOverlapId missing');
      await dInput.fill(discoveryOverlapId.id);
      await dInput.press('Enter');
      await waitForDiscoveryMatch(discoveryOverlapId.id);
      const crossLink = discovery.locator(`[data-discovery-results] a[href^="#vendor-patent-"][href$="-${discoveryOverlapId.id}"]`);
      assert.ok((await crossLink.count()) >= 1, `Discovery result for overlapping ${discoveryOverlapId.id} must link to #vendor-patent-...`);

      recordCheck(true, `B5: Discovery search (backfilled titles, kind filter, reset, formal cross-links) (${lang})`);
    } catch (err) {
      recordCheck(false, `B5: Discovery search enhancements (${lang})`, { error: err.message });
    }

    // B6. Figure cross-links, Copy Link button & Topology labels
    try {
      const atlasFile = lang === 'zh' ? 'nvm-technology-atlas-zh.html' : 'nvm-technology-atlas.html';
      for (const figId of figuresOverlapIds) {
        const card = map.locator(`[data-map-record][id$="-${figId}"]`).first();
        assert.ok((await card.locator(`a[href="${atlasFile}#patent-${figId}"]`).count()) >= 1, `${figId} card must link to ${atlasFile}#patent-${figId}`);
      }

      const copyBtn = map.locator('[data-map-record] button').filter({ hasText: /copy link|複製連結/iu }).first();
      assert.equal(await copyBtn.count(), 1, 'Copy link button missing on formal patent card');
      await openCard(map.locator('[data-map-record]').filter({ has: page.locator('button') }).first());
      await copyBtn.click();
      const copyStatus = await copyBtn.evaluate(btn => {
        const card = btn.closest('[data-map-record]');
        const live = card?.querySelector('[data-map-copy-status], [role="status"]');
        return `${btn.textContent} ${btn.getAttribute('aria-label') || ''} ${live?.textContent || ''}`;
      });
      assert.ok(/copied|複製/iu.test(copyStatus), `Copy link click should update accessible confirmation status, got: ${copyStatus}`);

      if (lang === 'zh') {
        await openFolds(map.locator('#nvm-map-family-topology > [data-map-fold]'));
        const topoDetails = map.locator('#nvm-map-family-topology details:not([data-map-fold])').first();
        if (await topoDetails.count()) {
          await topoDetails.locator('summary').click();
        }
        const topoText = await map.locator('#nvm-map-family-topology').innerText();
        for (const rawKey of ['dateNote:', 'identifierNote:', 'jurisdictionNote:', 'basis:', 'limitation:', 'sourceRelationshipLabel:', 'sourceExcerpt:']) {
          assert.equal(topoText.includes(rawKey), false, `ZH Tier 3 topology leaked raw camelCase key ${rawKey}`);
        }
      }

      // Competitive Matrix Column 4: badge strip with in-page links, bounded source list, and source.note visible in innerText
      const matrix = map.locator('#vendor-patent-landscape-overview');
      await openFolds(matrix.locator('[data-map-fold]'));
      assert.ok((await matrix.locator('.nvm-landscape-badge-strip a[href^="#vendor-patent-"]').count()) >= 1, 'Competitive matrix Column 4 must render .nvm-landscape-badge-strip with in-page #vendor-patent-... links');
      assert.ok((await matrix.locator('.nvm-landscape-source-list').count()) >= 1, 'Competitive matrix Column 4 must render .nvm-landscape-source-list');
      const sampleSourceNote = data.vendors[0].families[0].patents[0].researchSources?.[0]?.note;
      assert.ok(sampleSourceNote, 'Sample vendor researchSources[0].note missing');
      assert.equal((await matrix.innerText()).includes(sampleSourceNote), true, 'Competitive matrix innerText must preserve visible source.note');

      assert.deepEqual(pageErrors, [], `Unexpected pageerror during interactive checks (${lang})`);
      assert.deepEqual(consoleErrors, [], `Unexpected console.error during interactive checks (${lang})`);
      recordCheck(true, `B6: Figure cross-links, Copy Link status, Competitive Matrix Col 4 & Topology localized labels (${lang})`);
    } catch (err) {
      recordCheck(false, `B6: Figure links, Copy Link & Topology (${lang})`, { error: err.message });
    }

    await context.close();
  }
} finally {
  await browser.close();
  await server.close();
}

const failed = results.filter(r => !r.passed);
console.log(JSON.stringify({ passed: results.length - failed.length, total: results.length, failed, results }, null, 2));
if (failed.length) {
  process.exitCode = 1;
}
