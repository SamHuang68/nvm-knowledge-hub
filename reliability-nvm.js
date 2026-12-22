// Page script for reliability-nvm.html: the calculator and the document title. Every formula lives
// in reliability-nvm-model.js; the calculator reads the inputs, calls the model and writes
// language-neutral numbers into the page.
import { SCHEMES, ECC_OPTIONS, evaluate, InputError } from './reliability-nvm-model.js';

const MINUS = '−';
const TIMES = '×';
const BLANK = '—';

// Text inputs, keyed by the field name that InputError reports.
const FIELDS = {
  p: { input: 'relP', hint: 'relPHint', error: 'relPError' },
  rho: { input: 'relRho', hint: 'relRhoHint', error: 'relRhoError' },
  marginShare: { input: 'relMargin', hint: 'relMarginHint', error: 'relMarginError' },
};

const PROBABILITY_OUTPUTS = {
  relOutWord: result => result.word.fail,
  relOutQ: result => result.input.q,
  relOutP1: result => result.bit.stored1,
  relOutP0: result => result.bit.stored0,
  relOutPbit: result => result.bit.worst,
  relOutFlagged: result => result.word.flagged,
  relOutBeyond: result => result.word.beyond,
};

const TEXT_OUTPUTS = {
  relOutCode: result => `(${result.code.n},${result.code.k})`,
  // I/O that ECC adds to the word: check bits + overall parity bit + ECC flag.
  relOutParity: result => (result.code.parity ? `${result.code.parity} = ${result.code.ecc} + ${result.code.correction} + ${result.code.flag}` : '0'),
  relOutCorrect: result => String(result.code.correct),
  relOutDetect: result => String(result.code.detect),
  relOutCellsBit: result => `${result.cells.perStoredBit} · ${result.cells.code}`,
  relOutCellsData: result => result.cells.perDataBit.toFixed(3),
  relOutCellsWord: result => String(result.cells.perWord),
  relOutShare: result => `${(result.cells.userBitShare * 100).toFixed(1)}%`,
};

const byId = id => document.getElementById(id);

// Same presentation as the generated tables: three significant digits, 2.30 x 10^-12.
function renderProbability(element, value) {
  if (!element) return;
  if (!Number.isFinite(value)) {
    element.textContent = BLANK;
    return;
  }
  if (value === 0) {
    element.textContent = '0';
    return;
  }
  const [mantissa, exponent] = value.toExponential(2).split('e');
  const power = Number(exponent);
  if (power === 0) {
    element.textContent = mantissa;
    return;
  }
  const sup = document.createElement('sup');
  sup.textContent = `${power < 0 ? MINUS : ''}${Math.abs(power)}`;
  element.replaceChildren(`${mantissa} ${TIMES} 10`, sup);
}

// Number('') is 0, so an empty box has to be rejected before the conversion.
function readNumber(id) {
  const element = byId(id);
  const text = element ? element.value.trim() : '';
  return text === '' ? Number.NaN : Number(text);
}

function checkedValue(root, name) {
  const input = root.querySelector(`input[name="${name}"]:checked`);
  return input ? input.value : undefined;
}

function setFieldError(key, invalid) {
  const ids = FIELDS[key];
  const input = byId(ids.input);
  const error = byId(ids.error);
  if (!input || !error) return;
  error.hidden = !invalid;
  if (invalid) input.setAttribute('aria-invalid', 'true');
  else input.removeAttribute('aria-invalid');
  input.setAttribute('aria-describedby', invalid ? `${ids.hint} ${ids.error}` : ids.hint);
}

function renderSelected(result) {
  for (const [id, pick] of Object.entries(PROBABILITY_OUTPUTS)) {
    renderProbability(byId(id), result ? pick(result) : Number.NaN);
  }
  for (const [id, pick] of Object.entries(TEXT_OUTPUTS)) {
    const element = byId(id);
    if (element) element.textContent = result ? pick(result) : BLANK;
  }
  const row = byId('relRowThreshold');
  if (!row) return;
  const threshold = result ? result.bit.threshold : null;
  row.hidden = threshold == null;
  for (const option of row.querySelectorAll('[data-rel-threshold]')) {
    option.hidden = Number(option.dataset.relThreshold) !== threshold;
  }
}

// All fifteen scheme and code combinations at the current p, rho, vote weights and margin share.
function renderComparison(root, input) {
  for (const scheme of SCHEMES) {
    const row = root.querySelector(`tr[data-scheme="${scheme.id}"]`);
    if (!row) continue;
    row.classList.toggle('rel-calc-selected-row', Boolean(input) && input.scheme === scheme.id);
    let bitFailure = Number.NaN;
    for (const ecc of ECC_OPTIONS) {
      const cell = row.querySelector(`[data-cell="${ecc.id}"]`);
      const result = input ? evaluate({ ...input, scheme: scheme.id, ecc: ecc.id }) : null;
      if (result) bitFailure = result.bit.worst;
      renderProbability(cell, result ? result.word.fail : Number.NaN);
      if (cell) {
        cell.classList.toggle('rel-calc-selected', Boolean(result) && input.scheme === scheme.id && input.ecc === ecc.id);
      }
    }
    renderProbability(row.querySelector('[data-cell="bit"]'), bitFailure);
  }
}

function update(root) {
  const input = {
    scheme: checkedValue(root, 'relScheme'),
    ecc: checkedValue(root, 'relEcc'),
    voteWeighting: checkedValue(root, 'relVoteWeighting'),
    p: readNumber(FIELDS.p.input),
    rho: readNumber(FIELDS.rho.input),
    marginShare: readNumber(FIELDS.marginShare.input),
  };
  let result = null;
  let errorField = null;
  try {
    result = evaluate(input);
  } catch (error) {
    if (!(error instanceof InputError)) throw error;
    errorField = error.field;
  }
  const fieldKeys = Object.keys(FIELDS);
  for (const key of fieldKeys) setFieldError(key, key === errorField);
  const generic = byId('relGenericError');
  if (generic) generic.hidden = errorField === null || fieldKeys.includes(errorField);
  renderSelected(result);
  renderComparison(root, result ? input : null);
}

function initCalculator(root) {
  const refresh = () => update(root);
  root.addEventListener('input', refresh);
  root.addEventListener('change', refresh);
  root.addEventListener('click', event => {
    const button = event.target instanceof Element ? event.target.closest('button[data-rel-set]') : null;
    if (!button || !root.contains(button)) return;
    const target = byId(button.dataset.relSet);
    if (!target) return;
    target.value = button.dataset.relValue;
    refresh();
  });
  refresh();
}

// research.js gives research pages without a branch of their own a fixed English title, so put
// back the title this page declares on <html> whenever something else overwrites it.
function keepDeclaredTitle() {
  const root = document.documentElement;
  const title = document.querySelector('title');
  if (!title) return;
  const restore = () => {
    const declared = root.dataset.language === 'zh' ? root.dataset.titleZh : root.dataset.titleEn;
    if (declared && document.title !== declared) document.title = declared;
  };
  new MutationObserver(restore).observe(title, { childList: true });
  new MutationObserver(restore).observe(root, { attributes: true, attributeFilter: ['data-language'] });
  restore();
}

keepDeclaredTitle();

const calculator = byId('relCalc');
if (calculator) initCalculator(calculator);
