// Computes the reliability tables and figures of reliability-nvm.html and keeps three things in step:
//   data/reliability-ecc-table.json  machine-readable values
//   reliability-nvm.html             the table and figure regions between RELIABILITY-TABLE markers
//   reliability-nvm-model.js         the closed-form model that the page calculator runs
// Every value is computed twice. The closed forms in the model give floating-point results; this
// script independently enumerates every cell-fault pattern through a literal read circuit and
// convolves the stored bits of a word in exact integer arithmetic. The two must agree, and the
// published numbers are the exact results rounded to a fixed number of significant digits, so the
// output does not depend on the platform's floating-point library.
// The ECC codes are checked the same way: each code is built as explicit parity-check columns and
// its correction and detection guarantee is tested on every error pattern it covers.
// --check recomputes everything and fails if the JSON or a table region is stale.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  DATA_BITS, ECC_OPTIONS, MODEL_VERSION, SCHEMES,
  PER_MILLION, bitFailure, cellCode, cellsPerDataBit, decFieldDegree, memoryFailure, secCheckBits, userBitShare,
  voteThreshold, voteWeights, whichIsEnough, wordFailure, wordsFor,
} from '../reliability-nvm-model.js';
import { storyFigures } from './reliability-story-figures.mjs';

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
  tmr: {
    layout: bit => [bit, bit, bit],
    // A cell that reads programmed votes +w1, a cell that reads unprogrammed votes -w0.
    decide: (cells, weights) => {
      let score = 0;
      for (const cell of cells) score += cell ? weights.programmed : -weights.unprogrammed;
      assert.notEqual(score, 0, 'TMR vote must not tie for the tabulated inputs');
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

// The note follows the xCyB code of the scheme (x cells per y user bits).
const SCHEME_LABELS = {
  single: { en: 'Single-ended', zh: '單端', noteEn: 'compared with a reference', noteZh: '與參考準位比較' },
  redundant: { en: 'Redundant', zh: '冗餘', noteEn: 'OR read', noteZh: 'OR 讀取' },
  differential: { en: 'Differential', zh: '差動', noteEn: 'true vs complement', noteZh: '真值胞對互補胞' },
  'differential-redundant': { en: 'Differential redundant', zh: '差動冗餘', noteEn: '2 true vs 2 complement', noteZh: '2 真值胞對 2 互補胞' },
  tmr: { en: 'TMR', zh: 'TMR', noteEn: '2-of-3 majority vote', noteZh: '三取二多數決' },
};

// code is (n,k): n I/O per word, k of them user bits.
const ECC_LABELS = {
  none: { en: 'no ECC', zh: '無 ECC' },
  secded: { en: 'SECDED', zh: 'SECDED' },
  dected: { en: 'DEC-TED', zh: 'DEC-TED' },
};
for (const option of ECC_OPTIONS) ECC_LABELS[option.id].code = `(${option.n},${option.k})`;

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
    short: { en: 'Case A', zh: '情境 A' },
    formulas: { single: 'p', redundant: 'p2', differential: 'p', 'differential-redundant': 'p2', tmr: 'majority' },
  },
  {
    id: 'symmetric',
    rho: 1,
    qExponent: pExponent => pExponent,
    title: { en: 'Case B · symmetric flips (q = p)', zh: '情境 B · 兩個方向對稱翻轉（q = p）' },
    short: { en: 'Case B', zh: '情境 B' },
    formulas: { single: 'p', redundant: 'or2', differential: 'or2', 'differential-redundant': 'dr', tmr: 'majority' },
  },
];

const VOTE_EXAMPLE = { pExponent: 4, qExponents: [null, 9, 6, 4] };

// ---------------------------------------------------------------------------------------------
// Compute

function computeCase(definition) {
  const rows = SCHEMES.map(scheme => {
    const formula = FORMULAS[definition.formulas[scheme.id]];
    const bit = { stored1: [], stored0: [], worst: [], shown: [] };
    const ecc = ECC_OPTIONS.map(option => ({
      id: option.id,
      cellsPerDataBit: cellsPerDataBit(scheme.id, option.id),
      userBitShare: userBitShare(scheme.id, option.id),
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
      const closed = bitFailure(scheme.id, p, q, { voteWeighting: 'equal' });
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

function computeVoteExamples() {
  const pExponent = VOTE_EXAMPLE.pExponent;
  const p = toFloat(pExponent);
  return VOTE_EXAMPLE.qExponents.map(qExponent => {
    const q = toFloat(qExponent);
    const rules = ['llr', 'equal'].map(weighting => {
      const weights = weighting === 'llr' ? voteWeights(p, q) : { programmed: 1, unprogrammed: 1 };
      const threshold = voteThreshold(p, q, weighting);
      const closed = bitFailure('tmr', p, q, { voteWeighting: weighting });
      const exact = enumerateBitFailure('tmr', decimalFraction(pExponent), decimalFraction(qExponent), weights);
      const label = `vote-example/q=${qExponent === null ? 0 : `1e-${qExponent}`}/${weighting}`;
      assert.equal(closed.threshold, threshold, `${label}: threshold`);
      assertAgreement(`${label}/stored1`, closed.stored1, exact.stored1, exact.denominator);
      assertAgreement(`${label}/stored0`, closed.stored0, exact.stored0, exact.denominator);
      return { weighting, weights, threshold, exact };
    });
    return { qExponent, rules };
  });
}

// One whole memory: every word is read once, and one word that is not read right fails the memory.
// The exact value works on the enumerated word failure in fixed point; each of the `words` steps
// rounds by less than one unit of MEMORY_UNIT, far below the digits kept.
const MEMORY_EXAMPLE = { kbit: 64, pExponent: 4, words: wordsFor(64) };
const MEMORY_UNIT = 10n ** 60n;
function exactMemoryFailure(word, words) {
  const survives = ((word.denominator - word.fail) * MEMORY_UNIT) / word.denominator;
  let intact = MEMORY_UNIT;
  for (let index = 0; index < words; index += 1) intact = (intact * survives) / MEMORY_UNIT;
  return MEMORY_UNIT - intact;
}

const MEMORY_CASES = [
  { id: 'symmetric', qExponent: MEMORY_EXAMPLE.pExponent, voteWeighting: 'equal' },
  { id: 'programmed-loss', qExponent: null, voteWeighting: 'or' },
];
function computeMemoryExample({ id, qExponent, voteWeighting }) {
  const p = toFloat(MEMORY_EXAMPLE.pExponent);
  const q = toFloat(qExponent);
  // Equal weights give the 2-of-3 majority; weights 3 and 1 let one programmed reading decide.
  const weights = voteWeighting === 'or' ? { programmed: 3, unprogrammed: 1 } : { programmed: 1, unprogrammed: 1 };
  const rows = SCHEMES.flatMap(scheme => ECC_OPTIONS.map(option => {
    const exactBit = enumerateBitFailure(scheme.id, decimalFraction(MEMORY_EXAMPLE.pExponent), decimalFraction(qExponent), weights);
    const failed = exactMemoryFailure(enumerateWordFailure(exactBit.worst, exactBit.denominator, option), MEMORY_EXAMPLE.words);
    const closedWord = wordFailure(bitFailure(scheme.id, p, q, { voteWeighting }).worst, option.id);
    assertAgreement(`memory/${id}/${scheme.id}/${option.id}`, memoryFailure(closedWord.fail, MEMORY_EXAMPLE.words), failed, MEMORY_UNIT);
    return { scheme: scheme.id, ecc: option.id, perMillion: toNumber(failed * BigInt(PER_MILLION), MEMORY_UNIT) };
  }));
  return { id, q, tmrVote: voteWeighting === 'or' ? '1-of-3' : '2-of-3', rows };
}

const cases = CASES.map(computeCase);
const voteExamples = computeVoteExamples();
const memoryExamples = MEMORY_CASES.map(computeMemoryExample);

// The calculator's verdict, held against the exact counts above: which combinations meet the
// target, and which of those take the fewest cells.
const comboName = row => `${row.scheme}/${row.ecc}`;
const comboCells = row => SCHEMES.find(scheme => scheme.id === row.scheme).cells * ECC_OPTIONS.find(option => option.id === row.ecc).n;
for (const allowed of [1, 100, 50000]) {
  const verdict = whichIsEnough({ kbit: MEMORY_EXAMPLE.kbit, allowed, p: toFloat(MEMORY_EXAMPLE.pExponent) });
  const meets = memoryExamples[0].rows.filter(row => row.perMillion <= allowed);
  const fewest = meets.filter(row => meets.every(other => comboCells(row) <= comboCells(other)));
  assert.deepEqual(verdict.rows.filter(row => row.meets).map(comboName), meets.map(comboName), `allowed ${allowed}: combinations that meet the target`);
  assert.deepEqual(verdict.rows.filter(row => row.fewest).map(comboName), fewest.map(comboName), `allowed ${allowed}: fewest cells`);
  assert.ok(fewest.map(comboName).includes(comboName(verdict.best)), `allowed ${allowed}: the answer is one of the fewest`);
}
assert.equal(whichIsEnough({ kbit: MEMORY_EXAMPLE.kbit, allowed: 1, p: 0.1 }).best, null, 'no combination meets the target');

// The flagged / beyond-guarantee split is shown once, as a function of P_bit. Single-ended cells
// have P_bit = p in both cases, so their rows must be identical in both.
const splitSource = cases[0].rows.find(row => row.scheme === 'single');
assert.deepEqual(
  cases[1].rows.find(row => row.scheme === 'single').ecc.map(entry => [entry.guaranteedFlagged, entry.beyondGuarantee]),
  splitSource.ecc.map(entry => [entry.guaranteedFlagged, entry.beyondGuarantee]),
  'single-ended split must not depend on the case',
);

// ---------------------------------------------------------------------------------------------
// Word layout and code check. The model's ECC options must be the layouts the page states: 32 user
// bits, plus 6 + 1 + 1 I/O for SECDED and 12 + 1 + 1 for DEC-TED (check bits of the correcting
// code, one overall parity bit, one ECC flag). Each code is then built as explicit parity-check
// columns, one per I/O of the word, and the guarantee is tested on every error pattern it covers.

const WORD_LAYOUTS = { none: [0, 0, 0], secded: [6, 1, 1], dected: [12, 1, 1] };
assert.equal(DATA_BITS, 32, 'the page states 32 user bits per word');
assert.equal(secCheckBits(DATA_BITS), Math.log2(DATA_BITS) + 1, 'SEC needs N + 1 check bits for 2^N user bits');
for (const option of ECC_OPTIONS) {
  assert.deepEqual([option.ecc, option.correction, option.flag], WORD_LAYOUTS[option.id], `${option.id}: I/O layout`);
  assert.equal(option.n, option.k + option.ecc + option.correction + option.flag, `${option.id}: I/O per word`);
}

// Primitive polynomials over GF(2) as bit masks: 0b1000011 is x^6 + x + 1.
const PRIMITIVE_POLYNOMIALS = { 6: 0b1000011 };

// powers[i] = x^i in GF(2^m), as an m-bit integer.
function fieldPowers(m) {
  const polynomial = PRIMITIVE_POLYNOMIALS[m];
  assert.ok(polynomial, `no primitive polynomial listed for GF(2^${m})`);
  const order = 2 ** m - 1;
  const powers = [];
  let value = 1;
  for (let i = 0; i < order; i += 1) {
    powers.push(value);
    value <<= 1;
    if (value > order) value ^= polynomial;
  }
  assert.equal(value, 1, `x^${order} must be 1 in GF(2^${m})`);
  assert.equal(new Set(powers).size, order, `x must generate every nonzero element of GF(2^${m})`);
  return powers;
}

// Rows of the parity-check matrix: the check bits of the correcting code plus the overall parity
// bit (`correction` in the model). The user bits and the ECC flag are the protected bits.
const checkRows = code => code.ecc + code.correction;

// SECDED: bit i of the shortened Hamming code has the column i + 1, a distinct nonzero value of
// `ecc` bits. One more row is the overall parity over every I/O, and the parity bit itself is the
// last column.
function secdedColumns(code) {
  const parity = 2 ** code.ecc;
  assert.ok(code.n - 1 < parity, 'the Hamming columns must be distinct and nonzero');
  const columns = [];
  for (let i = 0; i < code.n - 1; i += 1) columns.push(parity + i + 1);
  columns.push(parity);
  return columns;
}

// DEC-TED: bit i of the shortened BCH code has the column (x^i, x^3i). One more row is the overall
// parity over every I/O, and the parity bit itself is the last column.
function dectedColumns(code) {
  const m = decFieldDegree(code.k + code.flag);
  assert.equal(code.ecc, 2 * m, 'the BCH code has 2m check bits');
  const powers = fieldPowers(m);
  const parity = 2 ** (2 * m);
  const columns = [];
  for (let i = 0; i < code.n - 1; i += 1) columns.push(parity + powers[(3 * i) % powers.length] * 2 ** m + powers[i]);
  columns.push(parity);
  return columns;
}

// Rank over GF(2) of integer bit vectors.
function rank(columns) {
  const pivots = new Map();
  for (let value of columns) {
    while (value) {
      const lead = 31 - Math.clz32(value);
      const pivot = pivots.get(lead);
      if (pivot === undefined) {
        pivots.set(lead, value);
        break;
      }
      value ^= pivot;
    }
  }
  return pivots.size;
}

// Calls visit(weight, syndrome) for every pattern of 1 to maxWeight bit errors.
function forEachPattern(columns, maxWeight, visit) {
  const walk = (start, weight, syndrome) => {
    for (let i = start; i < columns.length; i += 1) {
      const next = syndrome ^ columns[i];
      visit(weight + 1, next);
      if (weight + 1 < maxWeight) walk(i + 1, weight + 1, next);
    }
  };
  if (maxWeight > 0) walk(0, 0, 0);
}

function choose(n, r) {
  let value = 1;
  for (let i = 0; i < r; i += 1) value = (value * (n - i)) / (i + 1);
  return value;
}

// Every pattern of up to `correct` errors must have its own nonzero syndrome, and no pattern of up
// to `detect` errors may have syndrome zero or the syndrome of a correctable pattern.
let codePatternsChecked = 0;
function verifyCode(label, code, columns) {
  assert.equal(columns.length, code.n, `${label}: one column per I/O`);
  assert.equal(rank(columns), checkRows(code), `${label}: the check bits must be independent`);
  const correctable = new Set();
  forEachPattern(columns, code.correct, (weight, syndrome) => {
    if (syndrome === 0 || correctable.has(syndrome)) assert.fail(`${label}: a pattern of ${weight} bit errors cannot be corrected`);
    correctable.add(syndrome);
  });
  let patterns = 0;
  forEachPattern(columns, code.detect, (weight, syndrome) => {
    patterns += 1;
    if (syndrome === 0) assert.fail(`${label}: a pattern of ${weight} bit errors is not detected`);
    if (weight > code.correct && correctable.has(syndrome)) assert.fail(`${label}: a pattern of ${weight} bit errors would be miscorrected`);
  });
  let expected = 0;
  for (let weight = 1; weight <= code.detect; weight += 1) expected += choose(code.n, weight);
  assert.equal(patterns, expected, `${label}: every error pattern up to weight ${code.detect} must be visited`);
  codePatternsChecked += patterns;
}

const CODE_COLUMNS = { secded: secdedColumns, dected: dectedColumns };
const verifiedCodes = ECC_OPTIONS.filter(option => option.correct > 0).map(option => {
  verifyCode(`${ECC_LABELS[option.id].en} ${ECC_LABELS[option.id].code}`, option, CODE_COLUMNS[option.id](option));
  return option.id;
});

// ---------------------------------------------------------------------------------------------
// JSON

const roundWeight = value => (Number.isFinite(value) ? Number(value.toFixed(6)) : null);
const roundShare = value => Number(value.toFixed(6));
const texts = shown => shown.map(item => item.text);
const output = {
  schemaVersion: 2,
  model: MODEL_VERSION,
  generatedBy: 'scripts/compute-reliability-ecc.mjs',
  page: HTML_FILE,
  dataBitsPerWord: DATA_BITS,
  cellFailureProbabilities: P_EXPONENTS.map(toFloat),
  definitions: {
    p: 'Probability that a programmed cell is read as unprogrammed.',
    q: 'Probability that an unprogrammed cell is read as programmed; q = rho * p.',
    bitFailure: 'Probability that one stored bit is read wrong or indeterminate. worst = max(stored1, stored0).',
    wordFailure: 'Probability that the n I/O of a word hold more bit errors than the code corrects, computed with the worst-case bit failure.',
    guaranteedFlagged: 'Probability of exactly `detects` bit errors: uncorrectable, and guaranteed to be flagged.',
    beyondGuarantee: 'Probability of more than `detects` bit errors: may be flagged, miscorrected, or missed.',
    cellsPerDataBit: 'Cells per user bit: cells per stored bit times n / k, so the I/O added by ECC are included.',
    userBitShare: 'Share of the array cells that hold a user bit: k / (cells per stored bit times n). The rest is redundant cells and the I/O added by ECC.',
    cellCode: 'xCyB: x cells store y user bits.',
    parityBits: 'I/O that ECC adds to the k user bits of a word: eccCheckBits + correctionBits + flagBits = n - k.',
    eccCheckBits: 'Check bits of the correcting code: 6 for the Hamming code of SECDED, 12 for the shortened BCH code of DEC-TED.',
    correctionBits: 'The overall parity bit, which lets the code detect one error more than it corrects. The field keeps its earlier name.',
    flagBits: 'The ECC flag. The model treats it as a stored bit that the code protects like a user bit.',
    display: 'The value as printed on the page, rounded to 3 significant digits.',
    perMillion: 'Average number of memories in one million that hold at least one word that is not read right: 1e6 * (1 - (1 - wordFailure)^words).',
  },
  assumptions: [
    'Cell failures are independent hard failures: a failed cell reads exactly like a cell in the other state.',
    'The programmed state is the conducting (high read current) state.',
    'An indeterminate sense comparison (equal currents on both inputs) counts as a bit failure.',
    'Every I/O of a word (user bits, check bits, the overall parity bit and the ECC flag) uses the same bit-cell scheme and fails independently with the worst-case bit failure probability, so word values are upper bounds over data patterns.',
    'The 8 I/O that SECDED adds are modelled as 6 check bits, 1 overall parity bit and 1 ECC flag, and the 14 I/O that DEC-TED adds as 12 check bits, 1 overall parity bit and 1 ECC flag. The ECC flag is modelled as one more stored bit that the code protects. A design that defines these bits differently has a different code and different word values; if its ECC flag is not a stored bit, the I/O per word differ as well.',
    'Differential schemes are tabulated with margin-recoverable share m = 0: every raw failure is treated as a hard failure.',
    'The TMR rows use the 2-of-3 majority vote (equal vote weights); voteWeightingExamples shows log-likelihood-ratio weights.',
    'Probabilities are exact rational results rounded half-up to 12 significant digits.',
  ],
  eccOptions: ECC_OPTIONS.map(option => ({
    id: option.id,
    n: option.n,
    k: option.k,
    parityBits: option.n - option.k,
    eccCheckBits: option.ecc,
    correctionBits: option.correction,
    flagBits: option.flag,
    corrects: option.correct,
    detects: option.detect,
    wordFailsAtErrors: option.correct + 1,
  })),
  schemes: SCHEMES.map(scheme => ({ id: scheme.id, cellCode: cellCode(scheme.id), cellsPerBit: scheme.cells })),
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
        userBitShare: roundShare(item.userBitShare),
        wordFailure: item.wordFailure,
        guaranteedFlagged: item.guaranteedFlagged,
        beyondGuarantee: item.beyondGuarantee,
        display: texts(item.shown),
      })),
    })),
  })),
  voteWeightingExamples: {
    note: 'TMR, three cells per bit. A weight of null is infinite (q = 0). average assumes equal priors for a stored 1 and a stored 0.',
    p: toFloat(VOTE_EXAMPLE.pExponent),
    rows: voteExamples.map(row => ({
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
  memoryExample: {
    note: 'Whole memories, every word read once. An example, not product data.',
    kbit: MEMORY_EXAMPLE.kbit,
    words: MEMORY_EXAMPLE.words,
    p: toFloat(MEMORY_EXAMPLE.pExponent),
    cases: memoryExamples,
  },
  verification: {
    method: 'Each probability is computed by the closed forms in reliability-nvm-model.js and by exact enumeration of all cell-fault patterns through a literal read circuit, followed by an exact convolution over the n stored bits of the word.',
    relativeTolerance: TOLERANCE,
    valuesChecked,
    codeMethod: 'The SECDED and DEC-TED codes are built as parity-check columns, one per I/O of the word. Every pattern of up to `corrects` bit errors has its own nonzero syndrome, and no pattern of up to `detects` bit errors has syndrome zero or the syndrome of a correctable pattern.',
    codesChecked: verifiedCodes,
    codeErrorPatternsChecked: codePatternsChecked,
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
            <tr class="rel-bit-row" data-level="bit"><th scope="rowgroup" rowspan="4" class="rel-group"><strong>${bi(label.en, label.zh)}</strong><small>${cellCode(row.scheme)} · ${bi(label.noteEn, label.noteZh)}</small><span class="rel-formula">P<sub>bit</sub> = ${row.formula.html}</span></th><th scope="row">${bi('Per bit', '每位元')} · P<sub>bit</sub></th><td class="num">${row.cellsPerBit}</td><td class="num">—</td>${row.bit.shown.map(numberCell).join('')}</tr>
${eccRows}
          </tbody>`;
  }).join('\n');
  const captionId = `rel-caption-${entry.id}`;
  return scrollRegion(captionId, `        <table class="rel-table rel-table-word" data-case="${entry.id}">
          <caption id="${captionId}">${bi(`${entry.title.en}: bit and word failure probability, ${DATA_BITS} user bits per word`, `${entry.title.zh}：位元與字組失效機率，每字組 ${DATA_BITS} 個使用者位元`)}</caption>
          <thead><tr><th scope="col">${bi('Bit-cell scheme', '位元胞方案')}</th><th scope="col">${bi('Level', '層級')}</th><th scope="col" class="num">${bi('Cells per user bit', '每使用者位元胞數')}</th><th scope="col" class="num">${bi('Cells per word', '每字組胞數')}</th>${head}</tr></thead>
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

function renderVoteTable(rows) {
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
  return scrollRegion('rel-caption-vote-weighting', `        <table class="rel-table rel-table-vote">
          <caption id="rel-caption-vote-weighting">${bi(`TMR vote weights and the resulting per-bit failure probability at p = ${power(VOTE_EXAMPLE.pExponent)}, three cells per bit`, `p = ${power(VOTE_EXAMPLE.pExponent)}、每位元三胞時，TMR 表決權重與對應的每位元失效機率`)}</caption>
          <thead><tr><th scope="col">${bi('Unprogrammed-cell failure', '未燒錄胞失效機率')}</th><th scope="col">${bi('Weights', '權重')}</th><th scope="col" class="num">w<sub>1</sub> / w<sub>0</sub></th><th scope="col">${bi('Resulting rule', '等效判讀規則')}</th><th scope="col" class="num">P<sub>1</sub></th><th scope="col" class="num">P<sub>0</sub></th><th scope="col" class="num">${bi('Average', '平均')}</th></tr></thead>
${groups}
        </table>`);
}

// ---------------------------------------------------------------------------------------------
// Array and I/O figures. They quote the case tables at p = 10^-4 and draw only what the model
// states: cells per user bit, the I/O of a word, and the read rule of each scheme.

const FIGURE_P_EXPONENT = 4;
const FIGURE_P_INDEX = P_EXPONENTS.indexOf(FIGURE_P_EXPONENT);
assert.ok(FIGURE_P_INDEX >= 0, 'the figures need a tabulated p');
const percent = value => `${(value * 100).toFixed(1)}%`;
const percentShort = value => percent(value).replace('.0%', '%');
const barWidth = value => `style="width:${(value * 100).toFixed(2)}%"`;
const caseRow = (entry, schemeId) => entry.rows.find(row => row.scheme === schemeId);
const SVG_ATTRIBUTES = 'aria-hidden="true" focusable="false" data-engineering-palette';
const eccTitle = label => bi(label.en.replace(/^no /u, 'No '), label.zh);

// One I/O slice of the array: cells on the selected word line, their bit lines, the sense
// amplifier and the user bit that leaves the slice. Cells sit on a fixed column grid, so the five
// drawings can be compared side by side. trueCells / complementCells are column centres.
const SCHEME_FIGURES = {
  single: {
    trueCells: [90], complementCells: [], reference: true,
    read: ['One bit line, one reference and one sense amplifier.', '一條位元線、一個參考準位、一個感測放大器。'],
    take: ['Highest capacity. Its failure probability is the baseline for every other scheme.', '容量最大；失效機率是其他方案的比較基準。'],
  },
  redundant: {
    trueCells: [50, 90], complementCells: [], reference: true,
    read: ['Two cells hold the same data. Their currents add on one bit line and are compared with a reference.', '兩胞存同一筆資料，電流在同一條位元線上相加後與參考準位比較。'],
    take: ['Guards against programmed-state loss only. A falsely conducting unprogrammed cell doubles the failure probability.', '只防已燒錄態流失；未燒錄胞誤導通時，失效機率反而加倍。'],
  },
  differential: {
    trueCells: [90], complementCells: [130], reference: false,
    read: ['A true cell and a complement cell drive the two inputs of the sense amplifier. No reference is needed.', '真值胞與互補胞各接感測放大器的一端，不需要參考準位。'],
    take: ['Removes reference-margin failures. A hard failure of either cell still fails the bit.', '消除參考裕度造成的失效；任一胞硬失效時，位元仍然失效。'],
  },
  'differential-redundant': {
    trueCells: [50, 90], complementCells: [130, 170], reference: false,
    read: ['Two true cells against two complement cells. Each side adds its currents before the comparison.', '兩個真值胞對兩個互補胞，兩側電流各自相加後互相比較。'],
    take: ['Second-order failure probability in both directions, at four cells per user bit.', '兩個失效方向都維持二階的失效機率，代價是每個使用者位元四胞。'],
  },
  tmr: {
    vote: [50, 110, 170],
    read: ['Three cells hold the same data. Each cell is read on its own and a 2-of-3 majority vote sets the output.', '三胞存同一筆資料，各自判讀後由三取二多數決決定輸出。'],
    take: ['Tolerates one failed cell in either direction, at three cells per user bit.', '兩個失效方向都能容忍一胞失效，代價是每個使用者位元三胞。'],
  },
};

const wire = d => `<path class="rel-wire" d="${d}"/>`;
const node = (x, y) => `<circle class="rel-node" cx="${x}" cy="${y}" r="2.4"/>`;
const text = (x, y, content, attributes = '') => `<text x="${x}" y="${y}"${attributes}>${content}</text>`;
const block = (x, y, width, height, name) => `<rect class="rel-block" x="${x}" y="${y}" width="${width}" height="${height}" rx="2"/>${text(x + width / 2, y + height / 2 + 4.6, name)}`;
const wordLine = () => `${wire('M16 20H204')}${text(16, 13, 'WL', ' class="rel-start rel-small"')}`;
// A cell on the word line. A complement cell holds the inverted data, drawn as D with an overline.
function cellShape(cx, complement) {
  const overline = complement ? wire(`M${cx - 4.5} 37.5H${cx + 4.5}`) : '';
  return `${wire(`M${cx} 20V32`)}<rect class="rel-cell ${complement ? 'rel-cell-complement' : 'rel-cell-true'}" x="${cx - 15}" y="32" width="30" height="24" rx="2"/>${text(cx, complement ? 51 : 48.8, 'D')}${overline}`;
}
// Reference input: a short tap that ends in an open terminal.
const referenceTap = (x, y, radius) => `${wire(`M${x} ${y}V${y - 8}`)}<circle class="rel-reference" cx="${x}" cy="${y - 8 - radius}" r="${radius}"/>`;
const userBit = fromY => `${wire(`M110 ${fromY}V146`)}<rect class="rel-userbit" x="84" y="146" width="52" height="22" rx="11"/>${text(110, 161.6, '1B', ' class="rel-strong"')}`;

// Cells of one side reach one sense input; a second cell joins the first cell's bit line.
function senseSide(cells, input, complement) {
  return cells.map(cx => `${cellShape(cx, complement)}${cx === input ? wire(`M${cx} 56V96`) : `${wire(`M${cx} 56V74H${input}`)}${node(input, 74)}`}`).join('');
}

function sliceDrawing(figure) {
  if (figure.vote) {
    const cells = figure.vote.map(cx => `${cellShape(cx, false)}${wire(`M${cx - 9} 56V72`)}${referenceTap(cx + 9, 72, 2.6)}${block(cx - 20, 72, 40, 20, 'SA')}${wire(`M${cx} 92V110`)}`).join('');
    return `${wordLine()}${cells}${text(186, 65.5, 'REF', ' class="rel-start rel-small"')}${block(30, 110, 160, 22, 'MAJ 2/3')}${userBit(132)}`;
  }
  const reference = figure.reference ? `${referenceTap(130, 96, 3)}${text(138, 89, 'REF', ' class="rel-start rel-small"')}` : '';
  return `${wordLine()}${senseSide(figure.trueCells, 90, false)}${senseSide(figure.complementCells, 130, true)}${reference}${block(70, 96, 80, 24, 'SA')}${text(80, 112.4, '+', ' class="rel-small"')}${text(140, 112.4, MINUS, ' class="rel-small"')}${userBit(120)}`;
}

function renderSchemeCards() {
  const cards = SCHEMES.map(scheme => {
    const figure = SCHEME_FIGURES[scheme.id];
    const label = SCHEME_LABELS[scheme.id];
    const share = 1 / scheme.cells;
    const bitValues = cases.map(entry => {
      const shown = caseRow(entry, scheme.id).bit.shown[FIGURE_P_INDEX];
      return `<div><dt>P<sub>bit</sub> · ${bi(entry.short.en, entry.short.zh)}</dt><dd data-value="${shown.text}">${shown.html}</dd></div>`;
    }).join('');
    return `          <article class="rel-scheme-card" data-scheme="${scheme.id}">
            <header><span class="rel-code">${cellCode(scheme.id)}</span><h4>${bi(label.en, label.zh)}</h4></header>
            <svg class="rel-slice" viewBox="8 0 204 172" ${SVG_ATTRIBUTES}>${sliceDrawing(figure)}</svg>
            <p class="rel-scheme-read">${bi(figure.read[0], figure.read[1])}</p>
            <dl class="rel-scheme-stats">
              <div><dt>${bi('User bits in the same array area', '同樣陣列面積可存的使用者位元')}</dt><dd><span class="rel-meter" aria-hidden="true"><i ${barWidth(share)}></i></span>${percentShort(share)}</dd></div>
              ${bitValues}
            </dl>
            <p class="rel-scheme-take">${bi(figure.take[0], figure.take[1])}</p>
          </article>`;
  }).join('\n');
  return `        <div class="rel-scheme-grid">
${cards}
        </div>`;
}

// One word as a row of I/O columns in groups of eight: the user bits first, then the I/O that ECC
// adds. Each added role has its own fill and its own mark, so it does not depend on colour alone.
const IO_ROLES = [
  { key: 'user', label: ['User bit', '使用者位元'], count: code => code.k },
  { key: 'ecc', label: ['Check bit', '檢查位元'], count: code => code.ecc, mark: x => `M${x + 2} 8H${x + 6}` },
  { key: 'correction', label: ['Overall parity bit', '整體同位位元'], count: code => code.correction, mark: x => `M${x + 4} 5V11M${x + 1.5} 8H${x + 6.5}` },
  { key: 'flag', label: ['ECC flag', 'ECC flag'], count: code => code.flag, mark: x => `M${x + 2.5} 12V4H${x + 6}L${x + 4.6} 5.8L${x + 6} 7.6H${x + 2.5}` },
];
const IO_HEIGHT = 16;
// Left edge of I/O column `index`: 8 wide, 1 apart, and 4 more between groups of eight.
const ioPosition = index => index * 9 + Math.floor(index / 8) * 4;

function ioStrip(code, slots) {
  let index = 0;
  const cells = IO_ROLES.flatMap(role => Array.from({ length: role.count(code) }, () => {
    const x = ioPosition(index);
    index += 1;
    return `<rect class="rel-io-${role.key}" x="${x}" y="0" width="8" height="${IO_HEIGHT}" rx="1"/>${role.mark ? `<path class="rel-io-mark" d="${role.mark(x)}"/>` : ''}`;
  })).join('');
  assert.equal(index, code.n, 'the strip draws every I/O of the word');
  return `<svg class="rel-io-strip" viewBox="0 0 ${ioPosition(slots - 1) + 8} ${IO_HEIGHT}" ${SVG_ATTRIBUTES}>${cells}</svg>`;
}

// The roles present in one word, with their I/O counts, in the order of the strip.
function ioLegend(code) {
  const items = IO_ROLES.filter(role => role.count(code) > 0)
    .map(role => `<li><i class="rel-key-${role.key}"></i>${bi(role.label[0], role.label[1])} <b>${role.count(code)}</b></li>`).join('');
  return `<ul class="rel-legend rel-io-legend">${items}</ul>`;
}

const OUTCOME_LABELS = {
  ok: ['data correct', '資料正確'],
  corrected: ['corrected', '更正'],
  detected: ['detected and flagged as uncorrectable', '偵測，並標記為無法更正'],
  beyond: ['beyond the guarantee', '超出保證範圍'],
  silent: ['wrong data, no flag', '讀出錯誤資料，沒有任何標記'],
};
const CAPABILITY_LABELS = {
  none: ['No correction · no detection', '不更正 · 不偵測'],
  secded: ['Corrects 1 bit error · detects 2', '更正 1 個位元錯誤 · 偵測 2 個'],
  dected: ['Corrects 2 bit errors · detects 3', '更正 2 個位元錯誤 · 偵測 3 個'],
};

// What the decoder does with 1, 2, 3 ... bit errors in a word, read off correct and detect. The
// last step has no upper end.
function outcomeSteps(code) {
  const steps = [];
  if (code.correct > 0) steps.push({ from: 1, to: code.correct, outcome: 'corrected' });
  if (code.detect > code.correct) steps.push({ from: code.correct + 1, to: code.detect, outcome: 'detected' });
  steps.push({ from: code.detect + 1, to: Infinity, outcome: code.detect > 0 ? 'beyond' : 'silent' });
  return steps;
}

function errorLadder(code) {
  const range = (from, to) => (to === Infinity ? `≥ ${from}` : from === to ? String(from) : `${from}–${to}`);
  const steps = [
    { count: '0', outcome: 'ok', plural: true },
    ...outcomeSteps(code).map(step => ({ count: range(step.from, step.to), outcome: step.outcome, plural: step.from > 1 || (step.to > 1 && step.to !== Infinity) })),
  ];
  return steps.map(step => {
    const [en, zh] = OUTCOME_LABELS[step.outcome];
    return `<li data-outcome="${step.outcome}"><span>${bi(`${step.count} bit ${step.plural ? 'errors' : 'error'}`, `${step.count} 個位元錯誤`)}</span><strong>${bi(en, zh)}</strong></li>`;
  }).join('');
}

function renderEccCards() {
  const slots = Math.max(...ECC_OPTIONS.map(option => option.n));
  const single = caseRow(cases[0], 'single');
  const cards = ECC_OPTIONS.map((option, index) => {
    const label = ECC_LABELS[option.id];
    const added = option.n - option.k;
    const shown = single.ecc[index].shown[FIGURE_P_INDEX];
    const [capabilityEn, capabilityZh] = CAPABILITY_LABELS[option.id];
    const total = added ? `${option.k} + ${option.ecc} + ${option.correction} + ${option.flag} = ${option.n}` : String(option.k);
    return `          <article class="rel-io-card" data-ecc="${option.id}">
            <header><h4>${eccTitle(label)} <small>${label.code}</small></h4><p>${bi(capabilityEn, capabilityZh)}</p></header>
            ${ioStrip(option, slots)}
            ${ioLegend(option)}
            <dl class="rel-io-stats">
              <div><dt>${bi('I/O per word', '每字組 I/O 數')}</dt><dd>${total}</dd></div>
              <div><dt>${bi('I/O added by ECC, share of the array', 'ECC 增加的 I/O 占陣列')}</dt><dd>${percent(added / option.n)}</dd></div>
              <div><dt>${bi('Array growth over no ECC', '相對無 ECC 的陣列增加')}</dt><dd>+${percent(added / option.k)}</dd></div>
              <div><dt>P<sub>word</sub> · 1C1B, p = ${power(FIGURE_P_EXPONENT)}</dt><dd data-value="${shown.text}">${shown.html}</dd></div>
            </dl>
            <ol class="rel-ladder">${errorLadder(option)}</ol>
          </article>`;
  }).join('\n');
  return `        <div class="rel-io-list">
${cards}
        </div>`;
}

// Fifteen combinations at one word width: what the array spends per user bit, and the word failure
// probability it buys in each case. The level bar is the number of decimal orders below 1.
const LEVEL_SCALE = 20;
function levelBar(shown) {
  const [mantissa, exponent] = shown.text.split('e');
  const level = exponent === undefined ? LEVEL_SCALE : -Number(exponent) - Math.log10(Number(mantissa));
  assert.ok(level >= 0 && level <= LEVEL_SCALE, 'word failure level must fit the bar scale');
  return `<span class="rel-level-bar" aria-hidden="true"><i ${barWidth(level / LEVEL_SCALE)}></i></span>`;
}

function renderCostTable() {
  const widest = Math.max(...SCHEMES.flatMap(scheme => ECC_OPTIONS.map(option => cellsPerDataBit(scheme.id, option.id))));
  const segment = (kind, cellCount) => (cellCount > 0 ? `<i class="rel-seg-${kind}" ${barWidth(cellCount / widest)}></i>` : '');
  const groups = SCHEMES.map(scheme => {
    const label = SCHEME_LABELS[scheme.id];
    const rows = ECC_OPTIONS.map((option, index) => {
      const eccLabel = ECC_LABELS[option.id];
      const perDataBit = cellsPerDataBit(scheme.id, option.id);
      const checkCells = (scheme.cells * (option.n - option.k)) / option.k; // cells of the I/O added by ECC
      const stack = `<span class="rel-stack" aria-hidden="true">${segment('user', 1)}${segment('extra', scheme.cells - 1)}${segment('check', checkCells)}</span>`;
      const levels = cases.map(entry => {
        const shown = caseRow(entry, scheme.id).ecc[index].shown[FIGURE_P_INDEX];
        return `<td class="num rel-level" data-value="${shown.text}">${shown.html}${levelBar(shown)}</td>`;
      }).join('');
      const lead = index === 0 ? `<th scope="rowgroup" rowspan="${ECC_OPTIONS.length}" class="rel-group"><strong>${cellCode(scheme.id)}</strong><small>${bi(label.en, label.zh)}</small></th>` : '';
      return `            <tr data-ecc="${option.id}">${lead}<th scope="row">${eccTitle(eccLabel)} <small>${eccLabel.code}</small></th><td class="rel-cost">${stack}<span class="rel-cost-value">${perDataBit.toFixed(3)}</span></td><td class="num">${percent(userBitShare(scheme.id, option.id))}</td>${levels}</tr>`;
    }).join('\n');
    return `          <tbody data-scheme="${scheme.id}">
${rows}
          </tbody>`;
  }).join('\n');
  const caseHeads = cases.map(entry => `<th scope="col" class="num">P<sub>word</sub> · ${bi(entry.short.en, entry.short.zh)}</th>`).join('');
  return scrollRegion('rel-caption-cost', `        <table class="rel-table rel-table-cost">
          <caption id="rel-caption-cost">${bi(`Array cost and word failure probability of the fifteen combinations, ${DATA_BITS} user bits per word, p = ${power(FIGURE_P_EXPONENT)}`, `十五種組合的陣列占用與字組失效機率，每字組 ${DATA_BITS} 個使用者位元，p = ${power(FIGURE_P_EXPONENT)}`)}</caption>
          <thead><tr><th scope="col">${bi('Bit-cell scheme', '位元胞方案')}</th><th scope="col">${bi('Word ECC', '字組 ECC')}</th><th scope="col">${bi('Cells per user bit', '每使用者位元胞數')}</th><th scope="col" class="num">${bi('User bits, share of the array', '使用者位元占陣列')}</th>${caseHeads}</tr></thead>
${groups}
        </table>`);
}

// ---------------------------------------------------------------------------------------------
// Overview figures. They answer the two questions a reader brings to this section: which failure
// does a scheme or a code absorb, and what does it cost in cells and I/O. Every verdict is read
// off the read circuits and the code parameters above, and every count is one the tables print.
// The heading of a figure states its conclusion. Labels are HTML; the drawings hold shapes only.

const ICONS = {
  check: '<circle cx="8" cy="8" r="6.9"/><path d="M4.4 8.3l2.5 2.5 4.8-5.4"/>',
  cross: '<circle cx="8" cy="8" r="6.9"/><path d="M5.2 5.2l5.6 5.6M10.8 5.2l-5.6 5.6"/>',
  flag: '<path d="M4 14.8V1.6M4 2.4h8.6l-2.4 2.9 2.4 2.9H4"/>',
  open: '<circle class="rel-ico-dashed" cx="8" cy="8" r="6.9"/><path d="M8 4.2v4.6M8 11.3v.5"/>',
};
const icon = name => `<svg class="rel-ico" viewBox="0 0 16 16" ${SVG_ATTRIBUTES}>${ICONS[name]}</svg>`;
const ARROW = `<svg class="rel-fm-arrow" viewBox="0 0 22 12" ${SVG_ATTRIBUTES}><path d="M1 6h19M15.5 1.5L20 6l-4.5 4.5"/></svg>`;
// The failed cell carries a bolt, so a cross always means a wrong bit.
const FAILED_MARK = `<svg class="rel-fm-bolt" viewBox="0 0 12 12" ${SVG_ATTRIBUTES}><path d="M7.2 1.2L2.8 6.9h2.7l-.7 3.9 4.4-5.7H6.5z"/></svg>`;
const capital = sentence => sentence[0].toUpperCase() + sentence.slice(1);
const tidy = value => String(Number(value.toFixed(3)));
const shownValue = shown => `<span data-value="${shown.text}">${shown.html}</span>`;
const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;
// Text for assistive technology only.
const unseen = content => `<span class="rel-sr">${content}</span>`;

function figureFrame(id, name, question, title, lede, body, notes) {
  const noteItems = notes.map(([en, zh]) => `            <li>${bi(en, zh)}</li>`).join('\n');
  return `        <figure class="rel-figure rel-figure-${name}" aria-labelledby="${id}">
          <header class="rel-figure-head">
            <p class="rel-figure-kicker">${bi(question[0], question[1])}</p>
            <h4 id="${id}">${bi(title[0], title[1])}</h4>
            <p class="rel-figure-lede">${bi(lede[0], lede[1])}</p>
          </header>
${body}
          <ul class="rel-figure-notes">
${noteItems}
          </ul>
        </figure>`;
}

// The I/O that each code adds, by role, in the words of the I/O cards.
function eccCompositionNote() {
  const coded = ECC_OPTIONS.filter(option => option.n > option.k);
  const lowerFirst = label => (/^[A-Z][a-z]/u.test(label) ? label[0].toLowerCase() + label.slice(1) : label);
  const parts = coded.map(option => {
    const added = option.n - option.k;
    const roles = IO_ROLES.filter(role => role.key !== 'user' && role.count(option) > 0);
    assert.equal(roles.reduce((sum, role) => sum + role.count(option), 0), added, `${option.id}: the roles must add up to the I/O that ECC adds`);
    return [
      `the ${added} I/O that ${ECC_LABELS[option.id].en} adds are ${roles.map(role => plural(role.count(option), lowerFirst(role.label[0]))).join(' + ')}`,
      `${ECC_LABELS[option.id].zh} 增加的 ${added} 個 I/O 是 ${roles.map(role => `${role.count(option)} 個${/^[A-Za-z]/u.test(role.label[1]) ? ' ' : ''}${role.label[1]}`).join(' + ')}`,
    ];
  });
  const flags = new Set(coded.map(option => option.flag));
  assert.equal(flags.size, 1, 'every code stores the same number of ECC flags');
  const [flag] = flags;
  return [
    `In the model of this page, ${parts.map(part => part[0]).join(', and ')}. A design whose ECC flag is a decoder output and not a stored bit has ${flag} I/O fewer per word.`,
    `本頁模型中，${parts.map(part => part[1]).join('；')}。ECC flag 若是解碼器的輸出而不是儲存位元，每個字組少 ${flag} 個 I/O。`,
  ];
}

// ---- Figure 1: one failed cell at a time, through the literal read circuit ----

// `flips` is the stored state of the cell that fails; `storedBit` is the stored value drawn.
const FAILURE_KINDS = [
  {
    id: 'loss', flips: 1, storedBit: 1, symbol: 'p',
    title: ['Programmed-state loss', '已燒錄態流失'],
    reads: ['a programmed cell reads as unprogrammed', '已燒錄的胞讀成未燒錄'],
  },
  {
    id: 'disturb', flips: 0, storedBit: 0, symbol: 'q',
    title: ['False conduction', '未燒錄胞誤導通'],
    reads: ['an unprogrammed cell reads as programmed', '未燒錄的胞讀成已燒錄'],
  },
];
const EQUAL_VOTE = { programmed: 1, unprogrammed: 1 };
const FIRST_ORDER_PROBE = 1e-4; // p or q at which a fault count is compared with the closed form

function singleCellFaults(schemeId, kind) {
  const circuit = READ_CIRCUITS[schemeId];
  return [1, 0].flatMap(bit => {
    const layout = circuit.layout(bit);
    return layout.flatMap((programmed, index) => {
      if (programmed !== kind.flips) return [];
      const conducting = layout.map((state, at) => (at === index ? 1 - state : state));
      const read = circuit.decide(conducting, EQUAL_VOTE);
      return [{ bit, index, conducting, read, fails: read !== bit }];
    });
  });
}

// failing: single-cell faults of this kind that fail the bit, for the stored value with the most.
function failureCoverage(scheme) {
  const kinds = FAILURE_KINDS.map(kind => {
    const faults = singleCellFaults(scheme.id, kind);
    const perBit = [1, 0].map(bit => faults.filter(fault => fault.bit === bit));
    for (const own of perBit) {
      assert.ok(own.every(fault => fault.fails) || own.every(fault => !fault.fails), `${scheme.id}/${kind.id}: cells of one stored value must fail alike`);
    }
    const failing = Math.max(...perBit.map(own => own.filter(fault => fault.fails).length));
    const lossOnly = kind.id === 'loss';
    const closed = bitFailure(scheme.id, lossOnly ? FIRST_ORDER_PROBE : 0, lossOnly ? 0 : FIRST_ORDER_PROBE, { voteWeighting: 'equal' });
    assert.ok(Math.abs(closed.worst - failing * FIRST_ORDER_PROBE) <= 10 * FIRST_ORDER_PROBE ** 2, `${scheme.id}/${kind.id}: ${failing} failing single-cell faults disagree with the closed form ${closed.worst}`);
    const example = faults.find(fault => fault.bit === kind.storedBit);
    assert.ok(example, `${scheme.id}/${kind.id}: no cell of that state when ${kind.storedBit} is stored`);
    assert.equal(example.fails, failing > 0, `${scheme.id}/${kind.id}: the drawn fault must show the verdict`);
    return { kind, faults, failing, example };
  });
  // Both directions hit the same stored value when one bit holds a programmed and an unprogrammed cell.
  const adds = [1, 0].some(bit => kinds.every(entry => entry.faults.some(fault => fault.bit === bit && fault.fails)));
  return { kinds, adds };
}

function cellRoles(schemeId) {
  const figure = SCHEME_FIGURES[schemeId];
  const roles = figure.vote
    ? figure.vote.map(() => 'true')
    : [...figure.trueCells.map(() => 'true'), ...figure.complementCells.map(() => 'complement')];
  assert.deepEqual(roles.map(role => (role === 'true' ? 1 : 0)), READ_CIRCUITS[schemeId].layout(1), `${schemeId}: the drawing and the read circuit disagree on the complement cells`);
  return roles;
}
const usesReference = schemeId => Boolean(SCHEME_FIGURES[schemeId].vote || SCHEME_FIGURES[schemeId].reference);

// What a sentence may quote from the drawn fault: the read value, the cells that conduct on each
// side, and the state of the cells that did not fail.
const STATE_WORDS = { 1: ['programmed', '已燒錄'], 0: ['unprogrammed', '未燒錄'] };
function faultFacts(schemeId, example) {
  const roles = cellRoles(schemeId);
  const conductingOn = role => example.conducting.filter((state, index) => state === 1 && roles[index] === role).length;
  const others = example.conducting.filter((_, index) => index !== example.index);
  if (SCHEME_FIGURES[schemeId].vote) assert.ok(others.every(state => state === example.bit), `${schemeId}: the cells that did not fail read as stored`);
  return { read: example.read, trueOn: conductingOn('true'), complementOn: conductingOn('complement'), others: others.length, intact: STATE_WORDS[example.bit] };
}

// One sentence per drawn fault. `fails` restates the verdict and is checked against the circuit.
const voteStory = fact => [
  `The other ${fact.others} cells read ${fact.intact[0]}, so the vote still gives ${fact.read}.`,
  `另外 ${fact.others} 胞讀成${fact.intact[1]}，多數決仍判 ${fact.read}。`,
];
const FAILURE_STORIES = {
  single: {
    loss: { fails: true, text: fact => [`The only cell stops conducting, so the bit reads ${fact.read}.`, `唯一的胞不導通，位元讀成 ${fact.read}。`] },
    disturb: { fails: true, text: fact => [`The only cell conducts, so the bit reads ${fact.read}.`, `唯一的胞誤導通，位元讀成 ${fact.read}。`] },
  },
  redundant: {
    loss: { fails: false, text: () => ['The other cell still conducts, so the read value holds.', '另一胞仍然導通，讀出值不變。'] },
    disturb: { fails: true, text: fact => [`Either cell conducting is enough to read ${fact.read}.`, `兩胞中任何一胞誤導通，位元就讀成 ${fact.read}。`] },
  },
  differential: {
    loss: { fails: true, text: () => ['Neither side conducts. The comparison is indeterminate and counts as a failure.', '兩端都不導通，無法判定，視為失效。'] },
    disturb: { fails: true, text: () => ['Both sides conduct. The comparison is indeterminate and counts as a failure.', '兩端都導通，無法判定，視為失效。'] },
  },
  'differential-redundant': {
    loss: {
      fails: false,
      text: fact => [
        `The true side still has ${fact.trueOn} conducting ${fact.trueOn === 1 ? 'cell' : 'cells'} and the complement side ${fact.complementOn}, so the bit still reads ${fact.read}.`,
        `真值側還有 ${fact.trueOn} 胞導通，互補側 ${fact.complementOn} 胞，仍讀出 ${fact.read}。`,
      ],
    },
    disturb: {
      fails: false,
      text: fact => [
        `The true side has ${fact.trueOn} conducting ${fact.trueOn === 1 ? 'cell' : 'cells'} against ${fact.complementOn} on the complement side, so the bit still reads ${fact.read}.`,
        `真值側只有 ${fact.trueOn} 胞誤導通，互補側有 ${fact.complementOn} 胞導通，仍讀出 ${fact.read}。`,
      ],
    },
  },
  tmr: {
    loss: { fails: false, text: voteStory },
    disturb: { fails: false, text: voteStory },
  },
};
const REFERENCE_NOTES = {
  single: ['The cell current is compared with a reference.', '胞電流與參考準位比較。'],
  redundant: ['The summed current of the two cells is compared with a reference.', '兩胞電流相加後與參考準位比較。'],
  tmr: ['Each of the three cells is compared with a reference.', '三胞各自與參考準位比較。'],
};
const READ_LABELS = { 1: ['Reads 1', '讀出 1'], 0: ['Reads 0', '讀出 0'], null: ['Indeterminate', '無法判定'] };

function cellGlyph(role, conducting, failed) {
  return `<i class="rel-fm-c${role === 'complement' ? ' is-complement' : ''}${conducting ? ' is-on' : ''}${failed ? ' is-failed' : ''}">${failed ? FAILED_MARK : ''}</i>`;
}

function storyDrawing(schemeId, example) {
  const roles = cellRoles(schemeId);
  const cells = roles.map((role, index) => {
    const divider = index > 0 && roles[index - 1] !== role ? '<i class="rel-fm-versus"></i>' : '';
    return `${divider}${cellGlyph(role, example.conducting[index], index === example.index)}`;
  }).join('');
  const [readEn, readZh] = READ_LABELS[String(example.read)];
  return `<p class="rel-fm-story"><span class="rel-fm-stored">${bi(`Stores ${example.bit}`, `存入 ${example.bit}`)}</span><span class="rel-fm-cells" aria-hidden="true">${cells}</span><span class="rel-fm-out">${ARROW}<span class="rel-fm-read" data-ok="${!example.fails}">${bi(readEn, readZh)}</span></span></p>`;
}

function renderFailureFigure() {
  const baseline = SCHEMES[0];
  assert.equal(baseline.id, 'single', 'the first scheme is the baseline of the figure');
  const baselineCode = cellCode(baseline.id);
  const coverage = new Map(SCHEMES.map(scheme => [scheme.id, failureCoverage(scheme)]));
  const symmetric = cases.find(entry => entry.id === 'symmetric');
  assert.equal(symmetric.rho, 1, 'the row note quotes the symmetric case as q = p');
  const symmetricBit = schemeId => caseRow(symmetric, schemeId).bit;
  // Whole-number ratio of P_bit to the baseline in the symmetric case, at the figure's p.
  const symmetricRatio = schemeId => {
    const ratio = symmetricBit(schemeId).worst[FIGURE_P_INDEX] / symmetricBit(baseline.id).worst[FIGURE_P_INDEX];
    assert.ok(Math.abs(ratio - Math.round(ratio)) < 1e-3, `${schemeId}: P_bit ratio to the baseline must be a whole number to first order`);
    return Math.round(ratio);
  };
  const verdictOf = (scheme, entry) => {
    const reference = coverage.get(baseline.id).kinds.find(item => item.kind.id === entry.kind.id).failing;
    if (entry.failing === 0) return { id: 'tolerated' };
    if (scheme.id === baseline.id) return { id: 'baseline' };
    if (entry.failing === reference) return { id: 'same' };
    assert.ok(entry.failing > reference && entry.failing % reference === 0, `${scheme.id}/${entry.kind.id}: unexpected fault count`);
    return { id: 'worse', factor: entry.failing / reference };
  };
  // The tag speaks of one direction only: the other failure probability is taken as zero.
  const verdictLines = verdict => {
    if (verdict.id === 'tolerated') return `<p class="rel-fm-verdict">${icon('check')}<strong>${bi('Tolerates 1 cell', '容忍 1 胞')}</strong></p>`;
    const tag = {
      baseline: ['Baseline', '比較基準'],
      same: [`Same probability as ${baselineCode} in this direction`, `此方向的機率與 ${baselineCode} 相同`],
      worse: [`About ${verdict.factor}× the ${baselineCode} probability in this direction †`, `此方向的機率約為 ${baselineCode} 的 ${verdict.factor} 倍 †`],
    }[verdict.id];
    return `<p class="rel-fm-verdict">${icon('cross')}<strong>${bi('Bit fails', '位元失效')}</strong></p>
                <p class="rel-fm-tag">${bi(tag[0], tag[1])}</p>`;
  };

  const verdicts = new Map();
  const flagged = []; // schemes whose symmetric-case P_bit is a multiple of the baseline
  const rows = SCHEMES.map(scheme => {
    const label = SCHEME_LABELS[scheme.id];
    const { kinds, adds } = coverage.get(scheme.id);
    const cells = kinds.map(entry => {
      const verdict = verdictOf(scheme, entry);
      verdicts.set(`${scheme.id}/${entry.kind.id}`, verdict);
      const story = FAILURE_STORIES[scheme.id][entry.kind.id];
      assert.equal(story.fails, entry.example.fails, `${scheme.id}/${entry.kind.id}: the sentence and the circuit disagree`);
      if (verdict.id === 'worse') assert.equal(symmetricRatio(scheme.id), verdict.factor, `${scheme.id}: the fault count and the symmetric case disagree`);
      const [storyEn, storyZh] = story.text(faultFacts(scheme.id, entry.example));
      return `              <div class="rel-fm-cell" data-kind="${entry.kind.id}" data-verdict="${verdict.id}">
                <p class="rel-cell-label">${bi(`${entry.kind.title[0]} · <span>probability ${entry.kind.symbol}</span>`, `${entry.kind.title[1]} · <span>機率 ${entry.kind.symbol}</span>`)}</p>
                ${storyDrawing(scheme.id, entry.example)}
                ${verdictLines(verdict)}
                <p class="rel-fm-why">${bi(storyEn, storyZh)}</p>
              </div>`;
    }).join('\n');
    const worse = kinds.some(entry => verdictOf(scheme, entry).id === 'worse');
    if (worse || adds) flagged.push(scheme);
    const rowNote = adds
      ? `\n              <p class="rel-fm-rownote">${bi(`Every bit holds one programmed and one unprogrammed cell, so the two failure probabilities add: at q = p, P<sub>bit</sub> is about ${symmetricRatio(scheme.id)}× that of ${baselineCode}. †`, `每個位元都有一顆已燒錄胞與一顆未燒錄胞，兩個方向的失效機率相加：q = p 時，P<sub>bit</sub> 約為 ${baselineCode} 的 ${symmetricRatio(scheme.id)} 倍。†`)}</p>`
      : '';
    const reference = usesReference(scheme.id);
    const referenceNote = reference ? REFERENCE_NOTES[scheme.id] : ['Reference-margin failures disappear. ‡', '參考裕度造成的失效消失。‡'];
    assert.ok(referenceNote, `${scheme.id}: missing reference note`);
    const share = 1 / scheme.cells;
    const squares = Array.from({ length: scheme.cells }, (_, index) => `<i class="${index === 0 ? 'rel-seg-user' : 'rel-seg-extra'}"></i>`).join('');
    return `            <article class="rel-fm-row${adds ? ' has-note' : ''}" data-scheme="${scheme.id}">
              <header class="rel-row-head"><h5><span class="rel-code">${cellCode(scheme.id)}</span> <span>${bi(label.en, label.zh)}</span></h5><p>${bi(capital(label.noteEn), label.noteZh)}</p></header>
${cells}${rowNote}
              <div class="rel-fm-ref" data-reference="${reference}">
                <p class="rel-cell-label">${bi('Reference', '參考準位')}</p>
                <p class="rel-fm-verdict"><span class="rel-fm-refmark" aria-hidden="true">REF</span><strong>${reference ? bi('Needs a reference', '需要參考準位') : bi('No reference', '不需要參考準位')}</strong></p>
                <p class="rel-fm-why">${bi(referenceNote[0], referenceNote[1])}</p>
              </div>
              <div class="rel-fm-cost">
                <p class="rel-cell-label">${bi('Cost · cells per user bit', '代價 · 每使用者位元胞數')}</p>
                <p class="rel-fm-squares" aria-hidden="true">${squares}</p>
                <p class="rel-cost-line"><strong>${bi(plural(scheme.cells, 'cell'), `${scheme.cells} 胞`)}</strong><span>${bi(`User bits in the same array area: ${percentShort(share)}`, `同樣陣列面積可存的使用者位元 ${percentShort(share)}`)}</span></p>
              </div>
            </article>`;
  }).join('\n');

  const failureHeads = FAILURE_KINDS.map(kind => {
    const before = cellGlyph('true', kind.flips === 1, false);
    const after = cellGlyph('true', kind.flips !== 1, true);
    return `              <div class="rel-col-head"><span class="rel-fm-cells">${before}${ARROW}${after}</span><b>${bi(kind.title[0], kind.title[1])}</b><small>${bi(`${capital(kind.reads[0])} · probability ${kind.symbol}`, `${kind.reads[1]} · 機率 ${kind.symbol}`)}</small></div>`;
  }).join('\n');
  const body = `          <ul class="rel-legend rel-fm-legend">
            <li>${cellGlyph('true', true, false)}${bi('Reads as programmed (conducts)', '讀成已燒錄（導通）')}</li>
            <li>${cellGlyph('true', false, false)}${bi('Reads as unprogrammed (does not conduct)', '讀成未燒錄（不導通）')}</li>
            <li>${cellGlyph('complement', false, false)}${bi('Complement cell, stores the inverted data', '互補胞，存放反相資料')}</li>
            <li>${cellGlyph('true', false, true)}${bi('The failed cell: it reads as the other state', '失效的那一胞，讀成相反的狀態')}</li>
          </ul>
          <div class="rel-fm-grid">
            <div class="rel-fm-head" aria-hidden="true">
              <div class="rel-col-head"><b>${bi('Bit-cell scheme', '位元胞方案')}</b></div>
${failureHeads}
              <div class="rel-col-head"><b>${bi('Reference', '參考準位')}</b><small>${bi('Does the read compare against one?', '讀取時要不要拿它來比')}</small></div>
              <div class="rel-col-head"><b>${bi('Cost', '代價')}</b><small>${bi('Cells per user bit · one box is one cell, the dark one holds the bit', '每使用者位元胞數 · 每格 1 胞，深色那格存放位元')}</small></div>
            </div>
${rows}
          </div>`;

  // The heading and the lede state these verdicts in words.
  const expected = {
    'redundant/loss': 'tolerated', 'redundant/disturb': 'worse',
    'differential/loss': 'same', 'differential/disturb': 'same',
    'differential-redundant/loss': 'tolerated', 'differential-redundant/disturb': 'tolerated',
    'tmr/loss': 'tolerated', 'tmr/disturb': 'tolerated',
  };
  for (const [key, verdict] of Object.entries(expected)) assert.equal(verdicts.get(key).id, verdict, `figure 1 heading no longer matches the circuit at ${key}`);
  assert.equal(usesReference('differential'), false, 'figure 1 lede: differential reads without a reference');
  const name = id => [`${SCHEME_LABELS[id].en} ${cellCode(id)}`, `${SCHEME_LABELS[id].zh} ${cellCode(id)}`];
  const tolerant = SCHEMES.filter(scheme => FAILURE_KINDS.every(kind => verdicts.get(`${scheme.id}/${kind.id}`).id === 'tolerated'));
  assert.equal(tolerant.length, 2, 'figure 1 heading names two schemes');
  const flaggedValues = [baseline, ...flagged].map(scheme => {
    const shown = shownValue(symmetricBit(scheme.id).shown[FIGURE_P_INDEX]);
    return [`${name(scheme.id)[0]} ${shown}`, `${name(scheme.id)[1]} ${shown}`];
  });
  const worseFactor = verdicts.get('redundant/disturb').factor;
  const notes = [
    [
      `Each row is a bit-cell scheme, and each failure direction is drawn with one failed cell. ${FAILURE_KINDS.map(kind => `${kind.symbol} is the probability that ${kind.reads[0]}`).join('; ')}.`,
      `每一列是一種位元胞方案，兩個失效方向各畫一顆胞失效時的讀取結果。${FAILURE_KINDS.map(kind => `${kind.symbol} 是${kind.reads[1]}的機率`).join('，')}。`,
    ],
    ['"Tolerates 1 cell" means that one failed cell does not change the read value. Two or more failed cells in the same bit can still read wrong.', '「容忍 1 胞」指單一胞失效不改變讀出值；同一位元有兩胞以上失效時，仍可能讀錯。'],
    [`† P<sub>bit</sub> in ${symmetric.title.en} at p = ${power(FIGURE_P_EXPONENT)}: ${flaggedValues.map(item => item[0]).join(', ')}.`, `† ${symmetric.title.zh}、p = ${power(FIGURE_P_EXPONENT)} 時的 P<sub>bit</sub>：${flaggedValues.map(item => item[1]).join('、')}。`],
    ['‡ A differential read compares a cell with its complement, so failures caused by too little reference margin disappear. The tables set the margin share to 0, so their values do not include this gain. The calculator lets you set it.', '‡ 差動讀取拿互補胞當比較對象，參考裕度不足造成的失效因此消失。表格把裕度占比設為 0，這項好處沒有計入表列數值，可在計算器調整。'],
    ['Outside the model: correlated failures, such as a shared reference or clustered defects. Every box assumes that cells fail independently.', '模型之外：相關性失效（例如共用參考準位或群聚缺陷）。圖中每一格都假設各胞獨立失效。'],
  ];
  return figureFrame(
    'rel-figure-cell-failures', 'cells',
    ['Figure 1 · What one failed cell does to the bit', '圖 1 · 一顆位元胞失效時，讀出的位元還對不對'],
    [
      `${tolerant.map(scheme => name(scheme.id)[0]).join(' and ')} tolerate one failed cell in either direction`,
      `${tolerant.map(scheme => name(scheme.id)[1]).join(' 與 ')} 在兩個失效方向都容忍一胞失效`,
    ],
    [
      `They cost ${tolerant.map(scheme => scheme.cells).join(' and ')} cells per user bit. ${name('redundant')[0]} tolerates programmed-state loss only, and has about ${worseFactor}× the ${baselineCode} failure probability when an unprogrammed cell conducts. ${name('differential')[0]} tolerates no hard failure of a single cell; what it buys is a read without a reference.`,
      `代價是每個使用者位元 ${tolerant.map(scheme => `${scheme.cells} 胞`).join('與 ')}。${name('redundant')[1]} 只容忍已燒錄態流失，未燒錄胞誤導通的失效機率約為 ${baselineCode} 的 ${worseFactor} 倍。${name('differential')[1]} 不容忍任何一胞的硬失效，換到的是讀取不需要參考準位。`,
    ],
    body, notes,
  );
}

// ---- Figure 2: bit errors in one word against what each code does with them ----

// `short` replaces the label of the I/O cards where a box needs a shorter one.
const ECC_OUTCOMES = {
  corrected: { icon: 'check', why: ['The word reads correctly.', '讀出的資料正確。'] },
  detected: { icon: 'flag', short: ['detected and flagged', '偵測並標記'], why: ['Not corrected, but guaranteed to be flagged.', '無法更正，但保證會被標記。'] },
  beyond: { icon: 'open', why: ['The decoder may flag the word, miss the error, or correct to a wrong word.', '解碼器可能標記、漏掉錯誤，或更正成錯誤的字組。'] },
  silent: { icon: 'cross', why: ['Nothing checks the word, so the error goes unnoticed.', '沒有任何檢查，錯誤不會被發現。'] },
};

// Cells of one word on the column grid of ioStrip: one row per cell of the bit, one column per
// I/O. Each run of cells is one dashed stroke, and CELL_DASHES hands the stylesheet the dashes
// that follow ioPosition. `marks` adds a diagonal to the cells of the I/O that ECC adds.
const CELL_SIZE = 7;
const CELL_DASHES = Array.from({ length: 8 }, (_, index) => `${CELL_SIZE} ${ioPosition(index + 1) - ioPosition(index) - CELL_SIZE}`).join(' ');
function cellRows(cellsPerBit, code, slots, marks) {
  assert.equal(code.k % 8, 0, 'the I/O added by ECC must start a new group of eight');
  const rows = Array.from({ length: cellsPerBit }, (_, row) => {
    const y = row * 9 + CELL_SIZE / 2;
    const user = `<path class="${row === 0 ? 'rel-am-user' : 'rel-am-extra'}" d="M0 ${y}H${ioPosition(code.k - 1) + CELL_SIZE}"/>`;
    if (code.n === code.k) return user;
    const added = `<path class="rel-am-check" d="M${ioPosition(code.k)} ${y}H${ioPosition(code.n - 1) + CELL_SIZE}"/>`;
    const strokes = marks
      ? `<path class="rel-am-mark" d="${Array.from({ length: code.n - code.k }, (_, index) => `M${ioPosition(code.k + index) + 2} ${y + 1.5}l3-3`).join('')}"/>`
      : '';
    return `${user}${added}${strokes}`;
  }).join('');
  return { width: ioPosition(slots - 1) + CELL_SIZE, height: cellsPerBit * 9 - 2, rows };
}
// A line after I/O `count`: the middle of the gap to the next I/O, or the right edge of the drawing.
const tickAfter = (count, slots) => (count === slots ? ioPosition(slots - 1) + CELL_SIZE : (ioPosition(count - 1) + CELL_SIZE + ioPosition(count)) / 2);
// `strip` stretches the drawing to the height its stylesheet rule sets: one bar per I/O.
function cellSvg(drawing, ticks, strip = false) {
  const lines = `<path class="rel-am-tick" d="${ticks.map(tick => `M${tick} 0V${drawing.height}`).join('')}"/>`;
  return `<svg class="rel-am-array${strip ? ' rel-am-strip' : ''}" viewBox="0 0 ${drawing.width} ${drawing.height}"${strip ? ' preserveAspectRatio="none"' : ''} style="--rel-cell:${CELL_SIZE};--rel-dashes:${CELL_DASHES}" ${SVG_ATTRIBUTES}>${drawing.rows}${lines}</svg>`;
}

function renderEccFigure() {
  const slots = Math.max(...ECC_OPTIONS.map(option => option.n));
  const last = Math.max(...ECC_OPTIONS.map(option => option.detect)) + 1; // the last column stands for `last` or more
  const counts = Array.from({ length: last }, (_, index) => index + 1);
  const countLabel = (from, to) => {
    if (to === last) return [`${from} or more bit errors`, `${from} 個以上位元錯誤`];
    if (from === to) return [`${from} bit ${from === 1 ? 'error' : 'errors'}`, `${from} 個位元錯誤`];
    return [`${from}–${to} bit errors`, `${from}–${to} 個位元錯誤`];
  };
  const rows = ECC_OPTIONS.map(option => {
    const label = ECC_LABELS[option.id];
    const runs = outcomeSteps(option).filter(step => step.from <= last).map(step => ({ ...step, to: Math.min(step.to, last) }));
    assert.equal(runs.reduce((sum, run) => sum + run.to - run.from + 1, 0), last, `${option.id}: the boxes must cover every column`);
    const cells = runs.map(run => {
      const [labelEn, labelZh] = countLabel(run.from, run.to);
      const detail = ECC_OUTCOMES[run.outcome];
      const [nameEn, nameZh] = detail.short ?? OUTCOME_LABELS[run.outcome];
      return `              <div class="rel-em-cell" data-outcome="${run.outcome}" style="--rel-span:${run.to - run.from + 1}">
                <p class="rel-cell-label">${bi(labelEn, labelZh)}</p>
                <p class="rel-em-verdict">${icon(detail.icon)}<strong>${bi(capital(nameEn), nameZh)}</strong></p>
                <p class="rel-em-why">${bi(detail.why[0], detail.why[1])}</p>
              </div>`;
    }).join('\n');
    const added = option.n - option.k;
    const cost = added
      ? bi(`${added} more than no ECC · array +${percent(added / option.k)}`, `比無 ECC 多 ${added} 個 · 陣列 +${percent(added / option.k)}`)
      : bi('User bits only', '只有使用者位元');
    return `            <article class="rel-em-row" data-ecc="${option.id}">
              <header class="rel-row-head"><h5>${eccTitle(label)} <small>${label.code}</small></h5></header>
${cells}
              <div class="rel-em-cost">
                <p class="rel-cell-label">${bi('Cost · I/O per word', '代價 · 每字組 I/O 數')}</p>
                ${cellSvg(cellRows(1, option, slots, true), [tickAfter(option.k, slots)], true)}
                <p class="rel-cost-line"><strong>${bi(`${option.n} I/O`, `${option.n} 個 I/O`)}</strong><span>${cost}</span></p>
              </div>
            </article>`;
  }).join('\n');

  const WORD_BARS = 12;
  const countHeads = counts.map(count => {
    const marked = new Set(Array.from({ length: count }, (_, index) => Math.floor(((index + 0.5) * WORD_BARS) / count)));
    assert.equal(marked.size, count, 'each bit error needs its own bar');
    const bars = Array.from({ length: WORD_BARS }, (_, index) => `<i${marked.has(index) ? ' class="is-error"' : ''}></i>`).join('');
    const [labelEn, labelZh] = countLabel(count, count);
    return `              <div class="rel-col-head"><span class="rel-em-word">${bars}</span><b>${bi(labelEn, labelZh)}</b></div>`;
  }).join('\n');
  const body = `          <ul class="rel-legend rel-em-legend">
            <li><i class="rel-seg-user"></i>${bi('I/O of the user bits', '使用者位元的 I/O')}</li>
            <li><i class="rel-seg-check rel-am-key-check"></i>${bi('I/O added by ECC', 'ECC 增加的 I/O')}</li>
          </ul>
          <div class="rel-em-grid" style="--rel-em-counts:${counts.length}">
            <div class="rel-em-head" aria-hidden="true">
              <div class="rel-col-head"><b>${bi('Word ECC', '字組 ECC')}</b></div>
${countHeads}
              <div class="rel-col-head"><b>${bi('Cost', '代價')}</b><small>${bi('I/O per word · one bar is one I/O', '每字組 I/O 數 · 每格 1 個 I/O')}</small></div>
            </div>
${rows}
          </div>`;

  const coded = ECC_OPTIONS.filter(option => option.correct > 0);
  const addedIo = coded.map(option => option.n - option.k);
  const growth = coded.map(option => `+${percent((option.n - option.k) / option.k)}`);
  return figureFrame(
    'rel-figure-word-errors', 'word',
    ['Figure 2 · What ECC does with the bit errors of a word', '圖 2 · 一個字組裡有幾個位元錯誤時，ECC 做什麼'],
    [
      coded.map(option => `${ECC_LABELS[option.id].en} corrects ${plural(option.correct, 'bit error')} and detects ${option.detect}`).join('; '),
      coded.map(option => `${ECC_LABELS[option.id].zh} 更正 ${option.correct} 個位元錯誤、偵測 ${option.detect} 個`).join('；'),
    ],
    [
      `The cost is ${addedIo.join(' or ')} more I/O per word (array ${growth.join(' or ')}). ECC does not look at the failure direction; it only counts how many I/O of a word read wrong. More errors than a code detects are beyond its guarantee: the decoder may flag the word, miss the error, or correct to a wrong word.`,
      `代價是每個字組多 ${addedIo.join(' 或 ')} 個 I/O（陣列 ${growth.join('、')}）。ECC 不分失效方向，只看一個字組裡有幾個位元讀錯。錯誤數超過保證偵測的個數，就超出保證範圍：解碼器可能標記、漏掉錯誤，或更正成錯誤的字組。`,
    ],
    body,
    [
      [`Every word has ${DATA_BITS} user bits. The I/O strips share one scale, and the line marks I/O ${DATA_BITS}.`, `每個字組都是 ${DATA_BITS} 個使用者位元。各列的 I/O 條按同一比例畫出，直線標出第 ${DATA_BITS} 個 I/O。`],
      eccCompositionNote(),
    ],
  );
}

// ---- Figure 3: the cells of one word for the fifteen combinations, at one scale ----

// One band per scheme, as wide as the widest word. A line after the last I/O of each ECC option
// marks where that word ends, and the numbers under a line count the word up to it.
function renderArrayFigure() {
  const options = ECC_OPTIONS;
  const widest = options.at(-1);
  assert.ok(options.every((option, index) => index === 0 || option.n > options[index - 1].n), 'ECC options must be ordered by word width');
  assert.equal(options[0].n, options[0].k, 'the first ECC option adds no I/O');
  const slots = widest.n;
  const ticks = options.map(option => tickAfter(option.n, slots));
  const columns = ticks.map((tick, index) => `${tick - (index === 0 ? 0 : ticks[index - 1])}fr`).join(' ');
  const source = cases[0];
  const words = [];
  const rows = SCHEMES.map(scheme => {
    const label = SCHEME_LABELS[scheme.id];
    const drawing = cellRows(scheme.cells, widest, slots, true);
    assert.equal(drawing.width, ticks.at(-1), 'the band and its lines share one width');
    const totals = options.map((option, index) => {
      const entry = caseRow(source, scheme.id).ecc[index];
      assert.equal(entry.cellsPerWord, scheme.cells * option.n, 'the drawing and the table count the same cells');
      words.push(entry.cellsPerWord);
      return `                    <li data-ecc="${option.id}"><span class="rel-am-ecc">${eccTitle(ECC_LABELS[option.id])}${unseen(': ')}</span><span class="rel-am-io">${option.n}${unseen(bi(' I/O per word, ', ' 個 I/O，'))}</span><strong>${entry.cellsPerWord}${unseen(bi(' cells, ', ' 胞，'))}</strong><span class="rel-am-share">${unseen(bi('user bits, share of the array ', '使用者位元占陣列 '))}${percent(entry.userBitShare)}</span></li>`;
    }).join('\n');
    return `            <article class="rel-am-row" data-scheme="${scheme.id}">
              <header class="rel-row-head"><h5><span class="rel-code">${cellCode(scheme.id)}</span> <span>${bi(label.en, label.zh)}</span></h5><p>${bi(`${plural(scheme.cells, 'cell')} per I/O`, `每個 I/O ${scheme.cells} 胞`)}</p></header>
              <div class="rel-am-band">
                ${cellSvg(drawing, ticks.slice(0, -1))}
                <div class="rel-am-data">
                  <p class="rel-am-keys" aria-hidden="true"><span class="rel-am-io">${bi('I/O per word', '每字組 I/O 數')}</span><span>${bi('Cells per word', '每字組胞數')}</span><span>${bi('User-bit share', '使用者位元占陣列')}</span></p>
                  <ul class="rel-am-totals">
${totals}
                  </ul>
                </div>
              </div>
            </article>`;
  }).join('\n');
  const scale = options.map(option => `<span><b>${eccTitle(ECC_LABELS[option.id])}</b><small>I/O 1–${option.n}</small></span>`).join('');
  const ends = options.map(option => {
    const label = ECC_LABELS[option.id];
    return [`I/O ${option.n} with ${label.en}`, `${label.zh} 到第 ${option.n} 個 I/O`];
  });
  const body = `          <ul class="rel-legend rel-am-legend">
            <li><i class="rel-seg-user"></i>${bi('Cell that holds the user bit', '存放使用者位元的胞')}</li>
            <li><i class="rel-seg-extra"></i>${bi('Redundant or complement cells of the same bit', '同一位元的冗餘胞或互補胞')}</li>
            <li><i class="rel-seg-check rel-am-key-check"></i>${bi('Cells in the I/O that ECC adds', 'ECC 增加的 I/O 的胞')}</li>
            <li><i class="rel-am-key-tick"></i>${bi(`End of the word: ${ends.map(item => item[0]).join(', ')}`, `字組的結尾：${ends.map(item => item[1]).join('，')}`)}</li>
          </ul>
          <div class="rel-am-grid" style="--rel-am-cols:${columns}">
            <div class="rel-am-head" aria-hidden="true">
              <div class="rel-col-head"><b>${bi('Bit-cell scheme', '位元胞方案')}</b></div>
              <div class="rel-am-scale">${scale}</div>
            </div>
${rows}
          </div>`;

  const smallest = Math.min(...words);
  const largest = Math.max(...words);
  const coded = options.filter(option => option.n > option.k);
  const growth = coded.map(option => `+${percent((option.n - option.k) / option.k)}`);
  const addedIo = coded.map(option => option.n - option.k);
  const multiples = SCHEMES.map(scheme => scheme.cells).filter(count => count > 1);
  return figureFrame(
    'rel-figure-array-scale', 'array',
    [`Figure 3 · How much array one word takes for the same ${DATA_BITS} user bits`, `圖 3 · 同樣存 ${DATA_BITS} 個使用者位元，一個字組占多大的陣列`],
    [
      `One word takes ${smallest} to ${largest} cells: the largest is ${tidy(largest / smallest)}× the smallest`,
      `一個字組的陣列從 ${smallest} 胞到 ${largest} 胞，最大是最小的 ${tidy(largest / smallest)} 倍`,
    ],
    [
      `ECC adds ${addedIo.join(' or ')} I/O to the word (array ${growth.join(' or ')}), and cell redundancy multiplies the cells per I/O by ${Math.min(...multiples)} to ${Math.max(...multiples)}. The two multiply.`,
      `ECC 讓字組多 ${addedIo.join(' 或 ')} 個 I/O（陣列 ${growth.join('、')}），位元胞冗餘讓每個 I/O 的胞數變成 ${Math.min(...multiples)} 到 ${Math.max(...multiples)} 倍，兩者相乘。`,
    ],
    body,
    [
      [
        'One box is one cell, and the five rows share one scale. Across: the I/O of one word. Down: the cells per I/O. The numbers for each ECC count the word up to its end line. The user-bit share is the part of those cells that holds user bits. The drawing counts cells; it is not a layout.',
        '每格是一顆位元胞，五列用同一比例：橫向是一個字組的 I/O，縱向是每個 I/O 的胞數。每種 ECC 的數字都算到該字組結尾的直線為止；「使用者位元占陣列」是其中存放使用者位元的比例。這是計數用的比例圖，不是佈局圖。',
      ],
      eccCompositionNote(),
    ],
  );
}

// The plain-language story at the top of the page draws on the same model.
const symmetricCase = cases.find(entry => entry.id === 'symmetric');
assert.equal(MEMORY_EXAMPLE.pExponent, FIGURE_P_EXPONENT, 'the whole-memory example uses the cell probability of the figures');
const memoriesNotRead = (caseId, schemeId, eccId) => memoryExamples.find(entry => entry.id === caseId).rows.find(row => row.scheme === schemeId && row.ecc === eccId).perMillion;
const story = storyFigures({
  schemes: SCHEMES,
  eccOptions: ECC_OPTIONS,
  coverage: schemeId => failureCoverage(SCHEMES.find(scheme => scheme.id === schemeId)),
  roles: cellRoles,
  usesReference,
  outcomeSteps,
  cellCode,
  schemeLabels: SCHEME_LABELS,
  eccLabels: ECC_LABELS,
  symmetricWord: (schemeId, eccId) => caseRow(symmetricCase, schemeId).ecc.find(entry => entry.id === eccId).wordFailure[FIGURE_P_INDEX],
  memory: {
    kbit: MEMORY_EXAMPLE.kbit,
    words: MEMORY_EXAMPLE.words,
    memories: PER_MILLION,
    notRead: (schemeId, eccId) => memoriesNotRead('symmetric', schemeId, eccId),
    notReadLossOnly: (schemeId, eccId) => memoriesNotRead('programmed-loss', schemeId, eccId),
  },
  cellOdds: 10 ** FIGURE_P_EXPONENT,
  percent: percentShort,
});

const regions = {
  ...story,
  'FIGURE-CELL-FAILURES': renderFailureFigure(),
  'FIGURE-WORD-ERRORS': renderEccFigure(),
  'FIGURE-ARRAY-SCALE': renderArrayFigure(),
  'SCHEME-CARDS': renderSchemeCards(),
  'ECC-IO': renderEccCards(),
  'ARRAY-COST': renderCostTable(),
  'VOTE-WEIGHTING': renderVoteTable(voteExamples),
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

const summary = `${valuesChecked} values agree with exact enumeration (largest relative gap ${largestGap.toExponential(2)}, tolerance ${TOLERANCE}); ${verifiedCodes.length} codes hold their guarantee on ${codePatternsChecked} error patterns`;
if (check && stale.length) {
  console.error(`Reliability tables are stale: ${stale.join(', ')}. Run node scripts/compute-reliability-ecc.mjs`);
  process.exit(1);
}
console.log(check ? `Pass: reliability tables are current; ${summary}` : `Reliability tables ${stale.length ? `updated (${stale.join(', ')})` : 'already current'}; ${summary}`);
