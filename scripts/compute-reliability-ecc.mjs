// Computes the reliability tables of reliability-nvm.html and keeps three things in step:
//   data/reliability-ecc-table.json  machine-readable values
//   reliability-nvm.html             the table regions between RELIABILITY-TABLE markers
//   reliability-nvm-model.js         the closed-form model that the page calculator runs
// Every value is computed twice. The closed forms in the model give floating-point results; this
// script independently enumerates every cell-fault pattern through a literal read circuit and
// convolves the stored bits of a word in exact integer arithmetic. The two must agree, and the
// published numbers are the exact results rounded to a fixed number of significant digits, so the
// output does not depend on the platform's floating-point library.
// --check recomputes everything and fails if the JSON or a table region is stale.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  DATA_BITS, ECC_OPTIONS, MODEL_VERSION, SCHEMES,
  bitFailure, cellsPerDataBit, mapThreshold, mapWeights, wordFailure,
} from '../reliability-nvm-model.js';

const root = path.resolve(import.meta.dirname, '..');
const check = process.argv.includes('--check');
const JSON_FILE = 'data/reliability-ecc-table.json';
const HTML_FILE = 'reliability-nvm.html';

const P_EXPONENTS = [3, 4, 5, 6]; // raw cell failure probability p = 10^-3 ... 10^-6
const SCALE_EXPONENT = 12; // every cell probability is an integer multiple of 10^-12
const SCALE = 10n ** BigInt(SCALE_EXPONENT);
const STORED_DIGITS = 12; // significant digits kept in the JSON
const DISPLAY_DIGITS = 3; // significant digits printed on the page
const TOLERANCE = 1e-10; // allowed relative gap between closed form and exact enumeration
const MINUS = '−';

const bi = (en, zh) => `<span data-lang="en">${en}</span><span data-lang="zh">${zh}</span>`;
const power = exponent => `10<sup>${MINUS}${exponent}</sup>`;

// ---------------------------------------------------------------------------------------------
// Exact arithmetic

const decimalFraction = exponent => {
  if (exponent === null) return 0n;
  assert.ok(Number.isInteger(exponent) && exponent >= 0 && exponent <= SCALE_EXPONENT, 'probability exponent in range');
  return 10n ** BigInt(SCALE_EXPONENT - exponent);
};
const toFloat = exponent => (exponent === null ? 0 : Number(`1e-${exponent}`));

// Rounds numerator/denominator half-up to `digits` significant digits.
// Returns null for zero, otherwise value = mantissa * 10^(exponent - digits + 1).
function roundSignificant(numerator, denominator, digits) {
  if (numerator === 0n) return null;
  const atLeast = k => (k >= 0 ? numerator >= denominator * 10n ** BigInt(k) : numerator * 10n ** BigInt(-k) >= denominator);
  let exponent = String(numerator).length - String(denominator).length;
  while (!atLeast(exponent)) exponent -= 1;
  while (atLeast(exponent + 1)) exponent += 1;
  const shift = digits - 1 - exponent;
  const top = shift >= 0 ? numerator * 10n ** BigInt(shift) : numerator;
  const bottom = shift >= 0 ? denominator : denominator * 10n ** BigInt(-shift);
  let mantissa = (2n * top + bottom) / (2n * bottom);
  if (mantissa === 10n ** BigInt(digits)) {
    mantissa /= 10n;
    exponent += 1;
  }
  return { mantissa, exponent };
}

function toNumber(numerator, denominator, digits = STORED_DIGITS) {
  const rounded = roundSignificant(numerator, denominator, digits);
  return rounded ? Number(`${rounded.mantissa}e${rounded.exponent - digits + 1}`) : 0;
}

// Display form with DISPLAY_DIGITS significant digits: text for data attributes, html for cells.
function scientific(numerator, denominator) {
  const rounded = roundSignificant(numerator, denominator, DISPLAY_DIGITS);
  if (!rounded) return { text: '0', html: '0' };
  const digits = String(rounded.mantissa);
  const mantissa = `${digits[0]}.${digits.slice(1)}`;
  const exponent = rounded.exponent;
  return {
    text: `${mantissa}e${exponent}`,
    html: `${mantissa} × 10<sup>${exponent < 0 ? `${MINUS}${-exponent}` : exponent}</sup>`,
  };
}

// ---------------------------------------------------------------------------------------------
// Second, independent computation: literal read circuits and exact enumeration

// layout(bit): which cells are programmed (1) when the bit is stored.
// decide(conducting): 1, 0, or null when the sense comparison is indeterminate.
const READ_CIRCUITS = {
  single: {
    layout: bit => [bit],
    decide: ([cell]) => cell,
  },
  redundant: {
    layout: bit => [bit, bit],
    // The two cell currents add on one bit line; the reference sits below one cell current.
    decide: ([a, b]) => (a + b >= 1 ? 1 : 0),
  },
  differential: {
    layout: bit => [bit, 1 - bit],
    decide: ([truth, complement]) => (truth > complement ? 1 : truth < complement ? 0 : null),
  },
  'differential-redundant': {
    layout: bit => [bit, bit, 1 - bit, 1 - bit],
    decide: ([t1, t2, c1, c2]) => (t1 + t2 > c1 + c2 ? 1 : t1 + t2 < c1 + c2 ? 0 : null),
  },
  map: {
    layout: bit => [bit, bit, bit],
    // A cell that reads programmed votes +w1, a cell that reads unprogrammed votes -w0.
    decide: (cells, weights) => {
      let score = 0;
      for (const cell of cells) score += cell ? weights.programmed : -weights.unprogrammed;
      assert.notEqual(score, 0, 'MAP vote must not tie for the tabulated inputs');
      return score > 0 ? 1 : 0;
    },
  },
};

// Sums the probability of every fault pattern that makes the read decision differ from the stored bit.
function enumerateBitFailure(schemeId, pFraction, qFraction, weights) {
  const circuit = READ_CIRCUITS[schemeId];
  const failing = {};
  let cells = 0;
  for (const bit of [1, 0]) {
    const layout = circuit.layout(bit);
    cells = layout.length;
    failing[bit] = 0n;
    let total = 0n;
    for (let mask = 0; mask < 1 << cells; mask += 1) {
      let weight = 1n;
      const conducting = layout.map((programmed, index) => {
        const faulty = (mask >> index) & 1;
        const flip = programmed ? pFraction : qFraction;
        weight *= faulty ? flip : SCALE - flip;
        return faulty ? 1 - programmed : programmed;
      });
      total += weight;
      if (weight !== 0n && circuit.decide(conducting, weights) !== bit) failing[bit] += weight;
    }
    assert.equal(total, SCALE ** BigInt(cells), 'fault patterns must sum to probability 1');
  }
  const stored1 = failing[1];
  const stored0 = failing[0];
  return { stored1, stored0, worst: stored1 > stored0 ? stored1 : stored0, denominator: SCALE ** BigInt(cells) };
}

// Convolves the n stored bits of a word one at a time. counts[j] = P(exactly j failing bits) for
// j <= detect; overflow = P(more failing bits than the code is guaranteed to detect).
function enumerateWordFailure(bitNumerator, bitDenominator, ecc) {
  let counts = Array.from({ length: ecc.detect + 1 }, (_, errors) => (errors === 0 ? 1n : 0n));
  let overflow = 0n;
  for (let bit = 0; bit < ecc.n; bit += 1) {
    const next = counts.map(() => 0n);
    let nextOverflow = overflow * bitDenominator;
    counts.forEach((value, errors) => {
      next[errors] += value * (bitDenominator - bitNumerator);
      if (errors < ecc.detect) next[errors + 1] += value * bitNumerator;
      else nextOverflow += value * bitNumerator;
    });
    counts = next;
    overflow = nextOverflow;
  }
  const denominator = bitDenominator ** BigInt(ecc.n);
  assert.equal(counts.reduce((sum, value) => sum + value, overflow), denominator, 'word outcomes must sum to probability 1');
  let fail = overflow;
  for (let errors = ecc.correct + 1; errors <= ecc.detect; errors += 1) fail += counts[errors];
  return { fail, flagged: ecc.detect > ecc.correct ? counts[ecc.detect] : 0n, beyond: overflow, denominator };
}

let valuesChecked = 0;
let largestGap = 0;
function assertAgreement(label, closedForm, numerator, denominator) {
  valuesChecked += 1;
  if (numerator === 0n) {
    assert.equal(closedForm, 0, `${label}: closed form must be exactly 0`);
    return;
  }
  const exact = toNumber(numerator, denominator, 17);
  const gap = Math.abs(closedForm - exact) / exact;
  largestGap = Math.max(largestGap, gap);
  assert.ok(gap <= TOLERANCE, `${label}: closed form ${closedForm} differs from exact ${exact} (relative gap ${gap})`);
}

// ---------------------------------------------------------------------------------------------
// Table definitions

const SCHEME_LABELS = {
  single: { en: 'Single-ended', zh: '單端', noteEn: '1 cell per bit', noteZh: '每位元 1 胞' },
  redundant: { en: 'Redundant', zh: '冗餘', noteEn: '2 cells per bit · OR read', noteZh: '每位元 2 胞 · OR 讀取' },
  differential: { en: 'Differential', zh: '差動', noteEn: '2 cells per bit · true vs complement', noteZh: '每位元 2 胞 · 真值胞對互補胞' },
  'differential-redundant': { en: 'Differential redundant', zh: '差動冗餘', noteEn: '4 cells per bit · 2 true vs 2 complement', noteZh: '每位元 4 胞 · 2 真值胞對 2 互補胞' },
  map: { en: 'MAP · equal weights', zh: 'MAP · 等權重', noteEn: '3 cells per bit · 2-of-3 vote', noteZh: '每位元 3 胞 · 三取二表決' },
};

const ECC_LABELS = {
  none: { en: 'no ECC', zh: '無 ECC', code: '(64,64)' },
  secded: { en: 'SECDED', zh: 'SECDED', code: '(72,64)' },
  dected: { en: 'DEC-TED', zh: 'DEC-TED', code: '(79,64)' },
};

// Worst-case per-bit formula printed for each case. `evaluate` restates it numerically so the
// printed formula is itself checked against the enumeration.
const sup = (base, exponent) => `${base}<sup>${exponent}</sup>`;
const FORMULAS = {
  p: { text: 'p', html: 'p', evaluate: p => p },
  p2: { text: 'p^2', html: sup('p', 2), evaluate: p => p ** 2 },
  or2: { text: '2p - p^2', html: `2p ${MINUS} ${sup('p', 2)}`, evaluate: p => 2 * p - p ** 2 },
  majority: { text: '3p^2 - 2p^3', html: `${sup('3p', 2)} ${MINUS} ${sup('2p', 3)}`, evaluate: p => 3 * p ** 2 - 2 * p ** 3 },
  dr: { text: '6p^2 - 8p^3 + 3p^4', html: `${sup('6p', 2)} ${MINUS} ${sup('8p', 3)} + ${sup('3p', 4)}`, evaluate: p => 6 * p ** 2 - 8 * p ** 3 + 3 * p ** 4 },
};

const CASES = [
  {
    id: 'programmed-loss',
    rho: 0,
    qExponent: () => null,
    title: { en: 'Case A · programmed-state loss only (q = 0)', zh: '情境 A · 只有已燒錄態流失（q = 0）' },
    formulas: { single: 'p', redundant: 'p2', differential: 'p', 'differential-redundant': 'p2', map: 'majority' },
  },
  {
    id: 'symmetric',
    rho: 1,
    qExponent: pExponent => pExponent,
    title: { en: 'Case B · symmetric flips (q = p)', zh: '情境 B · 兩個方向對稱翻轉（q = p）' },
    formulas: { single: 'p', redundant: 'or2', differential: 'or2', 'differential-redundant': 'dr', map: 'majority' },
  },
];

const MAP_EXAMPLE = { pExponent: 4, qExponents: [null, 9, 6, 4] };

// ---------------------------------------------------------------------------------------------
// Compute

function computeCase(definition) {
  const rows = SCHEMES.map(scheme => {
    const formula = FORMULAS[definition.formulas[scheme.id]];
    const bit = { stored1: [], stored0: [], worst: [], shown: [] };
    const ecc = ECC_OPTIONS.map(option => ({
      id: option.id,
      cellsPerDataBit: cellsPerDataBit(scheme.id, option.id),
      cellsPerWord: scheme.cells * option.n,
      wordFailure: [],
      guaranteedFlagged: [],
      beyondGuarantee: [],
      shown: [],
      flaggedShown: [],
      beyondShown: [],
    }));
    for (const pExponent of P_EXPONENTS) {
      const qExponent = definition.qExponent(pExponent);
      const p = toFloat(pExponent);
      const q = toFloat(qExponent);
      const label = `${definition.id}/${scheme.id}/p=1e-${pExponent}`;
      const closed = bitFailure(scheme.id, p, q, { mapWeighting: 'equal' });
      const exact = enumerateBitFailure(scheme.id, decimalFraction(pExponent), decimalFraction(qExponent), { programmed: 1, unprogrammed: 1 });
      assertAgreement(`${label}/stored1`, closed.stored1, exact.stored1, exact.denominator);
      assertAgreement(`${label}/stored0`, closed.stored0, exact.stored0, exact.denominator);
      assertAgreement(`${label}/formula ${formula.text}`, formula.evaluate(p), exact.worst, exact.denominator);
      bit.stored1.push(toNumber(exact.stored1, exact.denominator));
      bit.stored0.push(toNumber(exact.stored0, exact.denominator));
      bit.worst.push(toNumber(exact.worst, exact.denominator));
      bit.shown.push(scientific(exact.worst, exact.denominator));
      ECC_OPTIONS.forEach((option, index) => {
        const closedWord = wordFailure(closed.worst, option.id);
        const exactWord = enumerateWordFailure(exact.worst, exact.denominator, option);
        assertAgreement(`${label}/${option.id}/fail`, closedWord.fail, exactWord.fail, exactWord.denominator);
        assertAgreement(`${label}/${option.id}/flagged`, closedWord.flagged, exactWord.flagged, exactWord.denominator);
        assertAgreement(`${label}/${option.id}/beyond`, closedWord.beyond, exactWord.beyond, exactWord.denominator);
        const entry = ecc[index];
        entry.wordFailure.push(toNumber(exactWord.fail, exactWord.denominator));
        entry.guaranteedFlagged.push(toNumber(exactWord.flagged, exactWord.denominator));
        entry.beyondGuarantee.push(toNumber(exactWord.beyond, exactWord.denominator));
        entry.shown.push(scientific(exactWord.fail, exactWord.denominator));
        entry.flaggedShown.push(scientific(exactWord.flagged, exactWord.denominator));
        entry.beyondShown.push(scientific(exactWord.beyond, exactWord.denominator));
      });
    }
    return { scheme: scheme.id, cellsPerBit: scheme.cells, formula, bit, ecc };
  });
  return { ...definition, rows };
}

function computeMapExamples() {
  const pExponent = MAP_EXAMPLE.pExponent;
  const p = toFloat(pExponent);
  return MAP_EXAMPLE.qExponents.map(qExponent => {
    const q = toFloat(qExponent);
    const rules = ['llr', 'equal'].map(weighting => {
      const weights = weighting === 'llr' ? mapWeights(p, q) : { programmed: 1, unprogrammed: 1 };
      const threshold = mapThreshold(p, q, weighting);
      const closed = bitFailure('map', p, q, { mapWeighting: weighting });
      const exact = enumerateBitFailure('map', decimalFraction(pExponent), decimalFraction(qExponent), weights);
      const label = `map-example/q=${qExponent === null ? 0 : `1e-${qExponent}`}/${weighting}`;
      assert.equal(closed.threshold, threshold, `${label}: threshold`);
      assertAgreement(`${label}/stored1`, closed.stored1, exact.stored1, exact.denominator);
      assertAgreement(`${label}/stored0`, closed.stored0, exact.stored0, exact.denominator);
      return { weighting, weights, threshold, exact };
    });
    return { qExponent, rules };
  });
}

const cases = CASES.map(computeCase);
const mapExamples = computeMapExamples();

// The flagged / beyond-guarantee split is shown once, as a function of P_bit. Single-ended cells
// have P_bit = p in both cases, so their rows must be identical in both.
const splitSource = cases[0].rows.find(row => row.scheme === 'single');
assert.deepEqual(
  cases[1].rows.find(row => row.scheme === 'single').ecc.map(entry => [entry.guaranteedFlagged, entry.beyondGuarantee]),
  splitSource.ecc.map(entry => [entry.guaranteedFlagged, entry.beyondGuarantee]),
  'single-ended split must not depend on the case',
);

// ---------------------------------------------------------------------------------------------
// JSON

const roundWeight = value => (Number.isFinite(value) ? Number(value.toFixed(6)) : null);
const texts = shown => shown.map(item => item.text);
const output = {
  schemaVersion: 1,
  model: MODEL_VERSION,
  generatedBy: 'scripts/compute-reliability-ecc.mjs',
  page: HTML_FILE,
  dataBitsPerWord: DATA_BITS,
  cellFailureProbabilities: P_EXPONENTS.map(toFloat),
  definitions: {
    p: 'Probability that a programmed cell is read as unprogrammed.',
    q: 'Probability that an unprogrammed cell is read as programmed; q = rho * p.',
    bitFailure: 'Probability that one stored bit is read wrong or indeterminate. worst = max(stored1, stored0).',
    wordFailure: 'Probability that a word holds more bit errors than the code corrects, computed with the worst-case bit failure.',
    guaranteedFlagged: 'Probability of exactly `detects` bit errors: uncorrectable, and guaranteed to be flagged.',
    beyondGuarantee: 'Probability of more than `detects` bit errors: may be flagged, miscorrected, or missed.',
    cellsPerDataBit: 'Cells per stored bit times n / k, so ECC parity is included.',
    display: 'The value as printed on the page, rounded to 3 significant digits.',
  },
  assumptions: [
    'Cell failures are independent hard failures: a failed cell reads exactly like a cell in the other state.',
    'The programmed state is the conducting (high read current) state.',
    'An indeterminate sense comparison (equal currents on both inputs) counts as a bit failure.',
    'Data bits and parity bits use the same bit-cell scheme and fail independently with the worst-case bit failure probability, so word values are upper bounds over data patterns.',
    'Differential schemes are tabulated with margin-recoverable share m = 0: every raw failure is treated as a hard failure.',
    'The MAP rows use equal vote weights (2-of-3 majority); mapWeightingExamples shows log-likelihood-ratio weights.',
    'Probabilities are exact rational results rounded half-up to 12 significant digits.',
  ],
  eccOptions: ECC_OPTIONS.map(option => ({
    id: option.id,
    n: option.n,
    k: option.k,
    parityBits: option.n - option.k,
    corrects: option.correct,
    detects: option.detect,
    wordFailsAtErrors: option.correct + 1,
  })),
  schemes: SCHEMES.map(scheme => ({ id: scheme.id, cellsPerBit: scheme.cells })),
  cases: cases.map(entry => ({
    id: entry.id,
    rho: entry.rho,
    rows: entry.rows.map(row => ({
      scheme: row.scheme,
      cellsPerBit: row.cellsPerBit,
      worstCaseBitFormula: row.formula.text,
      bitFailure: { stored1: row.bit.stored1, stored0: row.bit.stored0, worst: row.bit.worst, display: texts(row.bit.shown) },
      ecc: row.ecc.map(item => ({
        id: item.id,
        cellsPerDataBit: item.cellsPerDataBit,
        cellsPerWord: item.cellsPerWord,
        wordFailure: item.wordFailure,
        guaranteedFlagged: item.guaranteedFlagged,
        beyondGuarantee: item.beyondGuarantee,
        display: texts(item.shown),
      })),
    })),
  })),
  mapWeightingExamples: {
    note: 'Three cells per bit. A weight of null is infinite (q = 0). average assumes equal priors for a stored 1 and a stored 0.',
    p: toFloat(MAP_EXAMPLE.pExponent),
    rows: mapExamples.map(row => ({
      q: toFloat(row.qExponent),
      rules: row.rules.map(rule => ({
        weighting: rule.weighting,
        weightProgrammedReading: roundWeight(rule.weights.programmed),
        weightUnprogrammedReading: roundWeight(rule.weights.unprogrammed),
        decideProgrammedAtCount: rule.threshold,
        stored1: toNumber(rule.exact.stored1, rule.exact.denominator),
        stored0: toNumber(rule.exact.stored0, rule.exact.denominator),
        average: toNumber(rule.exact.stored1 + rule.exact.stored0, 2n * rule.exact.denominator),
      })),
    })),
  },
  verification: {
    method: 'Each probability is computed by the closed forms in reliability-nvm-model.js and by exact enumeration of all cell-fault patterns through a literal read circuit, followed by an exact convolution over the n stored bits of the word.',
    relativeTolerance: TOLERANCE,
    valuesChecked,
  },
};

// ---------------------------------------------------------------------------------------------
// HTML regions

const numberCell = shown => `<td class="num" data-value="${shown.text}">${shown.html}</td>`;
const scrollRegion = (captionId, table) => `      <div class="rel-table-scroll" role="region" tabindex="0" aria-labelledby="${captionId}">
${table}
      </div>`;

function renderCaseTable(entry) {
  const head = P_EXPONENTS.map(exponent => `<th scope="col" class="num">p = ${power(exponent)}</th>`).join('');
  const groups = entry.rows.map(row => {
    const label = SCHEME_LABELS[row.scheme];
    const eccRows = row.ecc.map(item => {
      const eccLabel = ECC_LABELS[item.id];
      return `            <tr data-ecc="${item.id}"><th scope="row">${bi(`Word · ${eccLabel.en}`, `字組 · ${eccLabel.zh}`)} <small>${eccLabel.code}</small></th><td class="num">${item.cellsPerDataBit.toFixed(3)}</td><td class="num">${item.cellsPerWord}</td>${item.shown.map(numberCell).join('')}</tr>`;
    }).join('\n');
    return `          <tbody data-scheme="${row.scheme}">
            <tr class="rel-bit-row" data-level="bit"><th scope="rowgroup" rowspan="4" class="rel-group"><strong>${bi(label.en, label.zh)}</strong><small>${bi(label.noteEn, label.noteZh)}</small><span class="rel-formula">P<sub>bit</sub> = ${row.formula.html}</span></th><th scope="row">${bi('Per bit', '每位元')} · P<sub>bit</sub></th><td class="num">${row.cellsPerBit}</td><td class="num">—</td>${row.bit.shown.map(numberCell).join('')}</tr>
${eccRows}
          </tbody>`;
  }).join('\n');
  const captionId = `rel-caption-${entry.id}`;
  return scrollRegion(captionId, `        <table class="rel-table rel-table-word" data-case="${entry.id}">
          <caption id="${captionId}">${bi(`${entry.title.en}: bit and word failure probability, ${DATA_BITS} data bits per word`, `${entry.title.zh}：位元與字組失效機率，每字組 ${DATA_BITS} 個資料位元`)}</caption>
          <thead><tr><th scope="col">${bi('Bit-cell scheme', '位元胞方案')}</th><th scope="col">${bi('Level', '層級')}</th><th scope="col" class="num">${bi('Cells per data bit', '每資料位元胞數')}</th><th scope="col" class="num">${bi('Cells per word', '每字組胞數')}</th>${head}</tr></thead>
${groups}
        </table>`);
}

function renderSplitTable(row) {
  const head = P_EXPONENTS.map(exponent => `<th scope="col" class="num">P<sub>bit</sub> = ${power(exponent)}</th>`).join('');
  const groups = row.ecc.filter(item => item.id !== 'none').map(item => {
    const option = ECC_OPTIONS.find(candidate => candidate.id === item.id);
    const eccLabel = ECC_LABELS[item.id];
    return `          <tbody data-ecc="${item.id}">
            <tr data-outcome="flagged"><th scope="rowgroup" rowspan="2" class="rel-group"><strong>${eccLabel.en}</strong><small>${eccLabel.code}</small></th><th scope="row">${bi(`Exactly ${option.detect} bit errors · flagged as uncorrectable, guaranteed`, `恰好 ${option.detect} 個位元錯誤 · 保證標記為無法更正`)}</th>${item.flaggedShown.map(numberCell).join('')}</tr>
            <tr data-outcome="beyond"><th scope="row">${bi(`${option.detect + 1} or more bit errors · beyond the guarantee`, `${option.detect + 1} 個以上位元錯誤 · 超出保證範圍`)}</th>${item.beyondShown.map(numberCell).join('')}</tr>
          </tbody>`;
  }).join('\n');
  return scrollRegion('rel-caption-ecc-split', `        <table class="rel-table rel-table-split">
          <caption id="rel-caption-ecc-split">${bi('How an uncorrectable word splits into a guaranteed flag and a beyond-guarantee remainder, as a function of the per-bit failure probability', '無法更正的字組如何分成「保證標記」與「超出保證範圍」兩部分，以每位元失效機率為變數')}</caption>
          <thead><tr><th scope="col">${bi('Word ECC', '字組 ECC')}</th><th scope="col">${bi('Decoder outcome', '解碼結果')}</th>${head}</tr></thead>
${groups}
        </table>`);
}

const RULE_LABELS = {
  1: { en: '1-of-3 · one programmed reading decides', zh: '三取一 · 任一胞讀成已燒錄即判 1' },
  2: { en: '2-of-3 · majority', zh: '三取二 · 多數決' },
  3: { en: '3-of-3 · all three must read programmed', zh: '三取三 · 三胞都讀成已燒錄才判 1' },
};

function renderMapTable(rows) {
  const weight = value => (Number.isFinite(value) ? value.toFixed(2) : '∞');
  const groups = rows.map(row => {
    const qText = row.qExponent === null ? '0' : `1e-${row.qExponent}`;
    const qHtml = row.qExponent === null ? 'q = 0' : `q = ${power(row.qExponent)}`;
    const ruleRows = row.rules.map((rule, index) => {
      const { exact } = rule;
      const numbers = [
        scientific(exact.stored1, exact.denominator),
        scientific(exact.stored0, exact.denominator),
        scientific(exact.stored1 + exact.stored0, 2n * exact.denominator),
      ].map(numberCell).join('');
      const lead = index === 0 ? `<th scope="rowgroup" rowspan="2" class="rel-group"><strong>${qHtml}</strong></th>` : '';
      const kind = rule.weighting === 'llr' ? bi('Likelihood-matched', '依概似比') : bi('Equal', '等權重');
      const rule3 = RULE_LABELS[rule.threshold];
      return `            <tr data-weighting="${rule.weighting}">${lead}<th scope="row">${kind}</th><td class="num">${weight(rule.weights.programmed)} / ${weight(rule.weights.unprogrammed)}</td><td>${bi(rule3.en, rule3.zh)}</td>${numbers}</tr>`;
    }).join('\n');
    return `          <tbody data-q="${qText}">
${ruleRows}
          </tbody>`;
  }).join('\n');
  return scrollRegion('rel-caption-map-weighting', `        <table class="rel-table rel-table-map">
          <caption id="rel-caption-map-weighting">${bi(`MAP vote weights and the resulting per-bit failure probability at p = ${power(MAP_EXAMPLE.pExponent)}, three cells per bit`, `p = ${power(MAP_EXAMPLE.pExponent)}、每位元三胞時，MAP 表決權重與對應的每位元失效機率`)}</caption>
          <thead><tr><th scope="col">${bi('Unprogrammed-cell failure', '未燒錄胞失效機率')}</th><th scope="col">${bi('Weights', '權重')}</th><th scope="col" class="num">w<sub>1</sub> / w<sub>0</sub></th><th scope="col">${bi('Resulting rule', '等效判讀規則')}</th><th scope="col" class="num">P<sub>1</sub></th><th scope="col" class="num">P<sub>0</sub></th><th scope="col" class="num">${bi('Average', '平均')}</th></tr></thead>
${groups}
        </table>`);
}

const regions = {
  'MAP-WEIGHTING': renderMapTable(mapExamples),
  'ECC-SPLIT': renderSplitTable(splitSource),
  'CASE-PROGRAMMED-LOSS': renderCaseTable(cases[0]),
  'CASE-SYMMETRIC': renderCaseTable(cases[1]),
};

function applyRegions(html) {
  let next = html;
  for (const [name, body] of Object.entries(regions)) {
    const start = `<!-- RELIABILITY-TABLE:${name}:START -->`;
    const end = `<!-- RELIABILITY-TABLE:${name}:END -->`;
    assert.equal(next.split(start).length, 2, `${HTML_FILE} needs exactly one ${start}`);
    assert.equal(next.split(end).length, 2, `${HTML_FILE} needs exactly one ${end}`);
    const from = next.indexOf(start) + start.length;
    const to = next.indexOf(end);
    assert.ok(to >= from, `${HTML_FILE} markers for ${name} are out of order`);
    next = `${next.slice(0, from)}\n${body}\n      ${next.slice(to)}`;
  }
  return next;
}

// ---------------------------------------------------------------------------------------------
// Write or check. Line endings follow the file already on disk, as the other generators do.

const withLineEndings = (text, reference) => (reference.includes('\r\n') ? text.replaceAll('\n', '\r\n') : text);
const stale = [];

const jsonPath = path.join(root, JSON_FILE);
const jsonCurrent = fs.existsSync(jsonPath) ? fs.readFileSync(jsonPath, 'utf8') : '';
const jsonExpected = withLineEndings(`${JSON.stringify(output, null, 2)}\n`, jsonCurrent);
if (jsonCurrent !== jsonExpected) {
  stale.push(JSON_FILE);
  if (!check) fs.writeFileSync(jsonPath, jsonExpected);
}

const htmlPath = path.join(root, HTML_FILE);
const htmlCurrent = fs.readFileSync(htmlPath, 'utf8');
const htmlExpected = withLineEndings(applyRegions(htmlCurrent.replaceAll('\r\n', '\n')), htmlCurrent);
if (htmlCurrent !== htmlExpected) {
  stale.push(HTML_FILE);
  if (!check) fs.writeFileSync(htmlPath, htmlExpected);
}

const summary = `${valuesChecked} values agree with exact enumeration (largest relative gap ${largestGap.toExponential(2)}, tolerance ${TOLERANCE})`;
if (check && stale.length) {
  console.error(`Reliability tables are stale: ${stale.join(', ')}. Run node scripts/compute-reliability-ecc.mjs`);
  process.exit(1);
}
console.log(check ? `Pass: reliability tables are current; ${summary}` : `Reliability tables ${stale.length ? `updated (${stale.join(', ')})` : 'already current'}; ${summary}`);
