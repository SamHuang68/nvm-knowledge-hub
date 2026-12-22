// Reliability model for reliability-nvm.html.
// Single source for every closed-form formula on the page: imported by the browser calculator
// (reliability-nvm.js) and by scripts/compute-reliability-ecc.mjs, which also re-derives each
// value by exact enumeration before it writes data/reliability-ecc-table.json.
//
// Conventions
//   p  probability that a programmed cell is read as unprogrammed
//   q  probability that an unprogrammed cell is read as programmed
//   Cell failures are independent hard failures. The programmed state is the conducting state.
//   An indeterminate comparison (equal currents on both sense inputs) counts as a failure.

export const MODEL_VERSION = 'reliability-nvm-v2';
export const DATA_BITS = 64;
export const P_MIN = 1e-12;
export const P_MAX = 0.5;

export class InputError extends Error {
  constructor(field, message) {
    super(message);
    this.name = 'InputError';
    this.field = field;
  }
}

// tmr: triple modular redundancy, three cells that store the same bit and a vote over the readings.
export const SCHEMES = Object.freeze([
  Object.freeze({ id: 'single', cells: 1 }),
  Object.freeze({ id: 'redundant', cells: 2 }),
  Object.freeze({ id: 'differential', cells: 2 }),
  Object.freeze({ id: 'differential-redundant', cells: 4 }),
  Object.freeze({ id: 'tmr', cells: 3 }),
]);

// xCyB naming: x cells store y user bits. Every scheme stores one user bit, so the code is xC1B.
export function cellCode(schemeId) {
  return `${schemeById(schemeId).cells}C1B`;
}

export const ECC_IDS = Object.freeze(['none', 'secded', 'dected']);

// Check bits of a single-error-correcting Hamming code for k data bits: the smallest r with
// 2^r >= k + r + 1. For k = 2^N data bits (N >= 2) this is N + 1.
export function secCheckBits(k) {
  let r = 1;
  while (2 ** r < k + r + 1) r += 1;
  return r;
}

// Field degree m of the double-error-correcting binary BCH code that is shortened to k data bits:
// the smallest m with 2^m - 1 >= k + 2m. The code has 2m check bits.
export function decFieldDegree(k) {
  let m = 3;
  while (2 ** m - 1 < k + 2 * m) m += 1;
  return m;
}

// Code for k data bits. correct: errors corrected per word. detect: errors guaranteed to be
// flagged when not corrected.
//   secded  Hamming code plus one overall parity bit
//   dected  shortened BCH code plus one overall parity bit
export function codeFor(k, eccId) {
  if (!Number.isInteger(k) || k < 1) throw new InputError('dataBits', 'dataBits must be a positive integer');
  if (eccId === 'none') return { id: eccId, n: k, k, correct: 0, detect: 0 };
  if (eccId === 'secded') return { id: eccId, n: k + secCheckBits(k) + 1, k, correct: 1, detect: 2 };
  if (eccId === 'dected') return { id: eccId, n: k + 2 * decFieldDegree(k) + 1, k, correct: 2, detect: 3 };
  throw new InputError('ecc', `Unknown ECC option: ${eccId}`);
}

// The three options at the page's word width: (64,64), (72,64) and (79,64).
export const ECC_OPTIONS = Object.freeze(ECC_IDS.map(id => Object.freeze(codeFor(DATA_BITS, id))));

// TMR vote: decide "programmed" when at least `threshold` of the three cells read as programmed.
// equal is the 2-of-3 majority of standard TMR; llr matches the weights to the two failure
// probabilities (a maximum a posteriori decision); or and and fix the threshold at 1 and 3.
export const VOTE_WEIGHTINGS = Object.freeze(['equal', 'llr', 'or', 'and']);

const TRIPLE_CHOOSE = Object.freeze([1, 3, 3, 1]);

export function schemeById(id) {
  const scheme = SCHEMES.find(item => item.id === id);
  if (!scheme) throw new InputError('scheme', `Unknown bit-cell scheme: ${id}`);
  return scheme;
}

export function eccById(id) {
  const ecc = ECC_OPTIONS.find(item => item.id === id);
  if (!ecc) throw new InputError('ecc', `Unknown ECC option: ${id}`);
  return ecc;
}

// Log-likelihood-ratio weights of the vote. A cell that reads programmed votes w1 = ln((1-p)/q)
// for "1"; a cell that reads unprogrammed votes w0 = ln((1-q)/p) for "0".
export function voteWeights(p, q) {
  return {
    programmed: q > 0 ? Math.log((1 - p) / q) : Infinity,
    unprogrammed: p > 0 ? Math.log((1 - q) / p) : Infinity,
  };
}

// With equal priors the vote decides "1" when k*w1 > (3-k)*w0, k = cells that read programmed.
// The inequalities are compared as products so that p = 0 or q = 0 needs no logarithm.
export function voteThreshold(p, q, weighting = 'equal') {
  if (weighting === 'equal') return 2;
  if (weighting === 'or') return 1;
  if (weighting === 'and') return 3;
  if (weighting !== 'llr') throw new InputError('voteWeighting', `Unknown vote weighting: ${weighting}`);
  if (q * (1 - q) ** 2 < p ** 2 * (1 - p)) return 1; // w1 > 2*w0: one programmed reading decides
  if (p * (1 - p) ** 2 < q ** 2 * (1 - q)) return 3; // w0 > 2*w1: one unprogrammed reading decides
  return 2;
}

export function voteBitFailure(p, q, threshold) {
  let stored1 = 0; // stored 1: k ~ Bin(3, 1-p), wrong when k < threshold
  for (let k = 0; k < threshold; k += 1) stored1 += TRIPLE_CHOOSE[k] * (1 - p) ** k * p ** (3 - k);
  let stored0 = 0; // stored 0: k ~ Bin(3, q), wrong when k >= threshold
  for (let k = threshold; k <= 3; k += 1) stored0 += TRIPLE_CHOOSE[k] * q ** k * (1 - q) ** (3 - k);
  return { stored1, stored0 };
}

// Per-bit failure probability for a stored 1 and a stored 0.
// marginShare: fraction of the raw single-ended failures that are reference-margin failures and
// therefore disappear when a cell is compared with its complement (differential schemes only).
export function bitFailure(schemeId, p, q, options = {}) {
  const { voteWeighting = 'equal', marginShare = 0 } = options;
  schemeById(schemeId);
  let stored1;
  let stored0;
  let threshold = null;
  if (schemeId === 'single') {
    stored1 = p;
    stored0 = q;
  } else if (schemeId === 'redundant') {
    stored1 = p * p; // both parallel cells must fail
    stored0 = q * (2 - q); // 1 - (1-q)^2: either cell conducting flips the bit
  } else if (schemeId === 'differential') {
    const ph = (1 - marginShare) * p;
    const qh = (1 - marginShare) * q;
    stored1 = ph + qh * (1 - ph); // 1 - (1-ph)(1-qh)
    stored0 = stored1;
  } else if (schemeId === 'differential-redundant') {
    const ph = (1 - marginShare) * p;
    const qh = (1 - marginShare) * q;
    // nT ~ Bin(2, 1-ph) conducting cells on the true side, nC ~ Bin(2, qh) on the complement side.
    // Wrong or indeterminate when nT <= nC.
    stored1 = ph * ph + 2 * ph * (1 - ph) * qh * (2 - qh) + (1 - ph) ** 2 * qh * qh;
    stored0 = stored1;
  } else {
    threshold = voteThreshold(p, q, voteWeighting);
    ({ stored1, stored0 } = voteBitFailure(p, q, threshold));
  }
  return { stored1, stored0, worst: Math.max(stored1, stored0), threshold };
}

function logBinomialTerm(n, x, errors) {
  let logTerm = errors * Math.log(x) + (n - errors) * Math.log1p(-x);
  for (let i = 0; i < errors; i += 1) logTerm += Math.log((n - i) / (i + 1));
  return logTerm;
}

// P(X = errors), X ~ Bin(n, x).
export function binomialPmf(n, x, errors) {
  if (errors < 0 || errors > n) return 0;
  if (x <= 0) return errors === 0 ? 1 : 0;
  if (x >= 1) return errors === n ? 1 : 0;
  return Math.exp(logBinomialTerm(n, x, errors));
}

// P(X >= minErrors), X ~ Bin(n, x). The upper tail is summed directly: every term is positive,
// so probabilities far below 1e-16 keep full relative precision (no 1 - P subtraction).
export function binomialTail(n, x, minErrors) {
  if (minErrors <= 0) return 1;
  if (minErrors > n || x <= 0) return 0;
  if (x >= 1) return 1;
  let term = Math.exp(logBinomialTerm(n, x, minErrors));
  const odds = x / (1 - x);
  let sum = 0;
  for (let i = minErrors; i <= n; i += 1) {
    sum += term;
    term *= ((n - i) / (i + 1)) * odds;
  }
  return Math.min(1, sum);
}

// Word failure = the decoder does not deliver the correct data word = more than `correct` bit errors.
//   flagged: exactly `detect` errors, the pattern the code is guaranteed to flag as uncorrectable.
//   beyond:  more errors than the code guarantees to detect (may be miscorrected or missed).
export function wordFailure(pBit, eccId) {
  const ecc = eccById(eccId);
  const fail = binomialTail(ecc.n, pBit, ecc.correct + 1);
  const flagged = ecc.detect > ecc.correct ? binomialPmf(ecc.n, pBit, ecc.detect) : 0;
  const beyond = binomialTail(ecc.n, pBit, ecc.detect + 1);
  return { fail, flagged, beyond };
}

export function cellsPerDataBit(schemeId, eccId) {
  const ecc = eccById(eccId);
  return (schemeById(schemeId).cells * ecc.n) / ecc.k;
}

// Share of the array cells that hold a user bit: k user bits in a word of n stored bits, each
// stored bit built from `cells` cells. The rest is redundant cells and check bits.
export function userBitShare(schemeId, eccId) {
  const ecc = eccById(eccId);
  return ecc.k / (schemeById(schemeId).cells * ecc.n);
}

function requireFinite(field, value, min, max) {
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new InputError(field, `${field} must be a finite number`);
  if (value < min || value > max) throw new InputError(field, `${field} must be between ${min} and ${max}`);
}

export function evaluate(input) {
  const { scheme, ecc, p, rho = 1, voteWeighting = 'equal', marginShare = 0 } = input;
  const schemeDef = schemeById(scheme);
  const eccDef = eccById(ecc);
  if (!VOTE_WEIGHTINGS.includes(voteWeighting)) throw new InputError('voteWeighting', `Unknown vote weighting: ${voteWeighting}`);
  requireFinite('p', p, P_MIN, P_MAX);
  requireFinite('rho', rho, 0, 1e6);
  requireFinite('marginShare', marginShare, 0, 0.999);
  const q = rho * p;
  if (q > P_MAX) throw new InputError('rho', `q = rho * p must not exceed ${P_MAX}`);
  const bit = bitFailure(scheme, p, q, { voteWeighting, marginShare });
  const word = wordFailure(bit.worst, ecc);
  return {
    model: MODEL_VERSION,
    input: { scheme, ecc, p, rho, q, voteWeighting, marginShare },
    bit,
    word,
    code: { n: eccDef.n, k: eccDef.k, parity: eccDef.n - eccDef.k, correct: eccDef.correct, detect: eccDef.detect },
    cells: {
      perStoredBit: schemeDef.cells,
      perDataBit: (schemeDef.cells * eccDef.n) / eccDef.k,
      perWord: schemeDef.cells * eccDef.n,
      code: `${schemeDef.cells}C1B`,
      userBitShare: eccDef.k / (schemeDef.cells * eccDef.n),
    },
  };
}
