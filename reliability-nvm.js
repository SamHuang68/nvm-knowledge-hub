// Page script for reliability-nvm.html: the calculator and the document title. Every formula lives
// in reliability-nvm-model.js; the calculator reads the inputs, calls the model and writes
// language-neutral numbers into the page. The inputs are kept in the address, so a link opens the
// same conditions.
import { whichIsEnough, InputError } from './reliability-nvm-model.js';

const MINUS = '−';
const TIMES = '×';
const BLANK = '—';

// Text inputs, keyed by the field name that InputError reports. `param` is the name in the address;
// `units` are the units a reader may type after the number: the number is divided by the value.
const FIELDS = {
  kbit: { input: 'relKbit', hint: 'relKbitHint', error: 'relKbitError', param: 'kbit', units: { kbit: 1, mbit: 1 / 1024 } },
  allowed: { input: 'relAllowed', hint: 'relAllowedHint', error: 'relAllowedError', param: 'ppm', units: { ppm: 1 } },
  p: { input: 'relP', hint: 'relPHint', error: 'relPError', param: 'p', units: { ppm: 1e6, '%': 100, '％': 100 } },
  rho: { input: 'relRho', hint: 'relRhoHint', error: 'relRhoError', param: 'rho' },
  marginShare: { input: 'relMargin', hint: 'relMarginHint', error: 'relMarginError', param: 'margin' },
};

// Radio groups: address name and input name.
const CHOICES = { scheme: 'relScheme', ecc: 'relEcc', vote: 'relVoteWeighting' };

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

// Failures per million memories: 998,575, 31 or 0.00144; powers of ten below 0.001.
function renderPerMillion(element, value) {
  if (!element) return;
  if (!Number.isFinite(value) || (value > 0 && value < 0.001)) {
    renderProbability(element, value);
    return;
  }
  const shown = value >= 100 ? Math.round(value) : Number(value.toPrecision(3));
  element.textContent = shown.toLocaleString('en-US', { maximumFractionDigits: 6 });
}

// Number('') is 0, so an empty box has to be rejected before the conversion.
function readNumber({ input, units = {} }) {
  const [, figure, unit] = /^(.*?)\s*([a-z%％]+)?$/iu.exec(byId(input).value.trim());
  if (figure === '') return Number.NaN;
  return unit ? Number(figure) / (units[unit.toLowerCase()] ?? Number.NaN) : Number(figure);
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

// All fifteen scheme and code combinations at the current inputs: word failure probability,
// failures per million memories, cells per word, and whether that is enough.
function renderComparison(root, input, answer) {
  for (const cell of root.querySelectorAll('tr[data-scheme] td[data-cell]')) {
    const { scheme } = cell.closest('tr').dataset;
    const ecc = cell.dataset.cell;
    if (ecc === 'bit') {
      renderProbability(cell, answer ? answer.rows.find(row => row.scheme === scheme).result.bit.worst : Number.NaN);
      continue;
    }
    const row = answer?.rows.find(item => item.scheme === scheme && item.ecc === ecc);
    const part = name => cell.querySelector(`[data-part="${name}"]`);
    renderProbability(part('word'), row ? row.result.word.fail : Number.NaN);
    renderPerMillion(part('per-million'), row ? row.perMillion : Number.NaN);
    part('cells').textContent = row ? String(row.cells) : BLANK;
    part('meets').hidden = !row?.meets;
    part('fewest').hidden = !row?.fewest;
    cell.classList.toggle('is-enough', Boolean(row?.meets));
    cell.classList.toggle('rel-calc-selected', Boolean(row) && input.scheme === scheme && input.ecc === ecc);
  }
  for (const row of root.querySelectorAll('tr[data-scheme]')) {
    row.classList.toggle('rel-calc-selected-row', Boolean(answer) && input.scheme === row.dataset.scheme);
  }
}

// The answer to "which one is enough", and what the selected combination comes to.
function renderAnswer(root, input, answer) {
  const best = answer?.best;
  byId('relBest').hidden = !best;
  byId('relBestNone').hidden = !answer || Boolean(best);
  byId('relBestBlank').hidden = Boolean(answer);
  if (best) {
    // The names are the ones on the buttons, in both languages.
    const label = (name, value) => root.querySelector(`input[name="${name}"][value="${value}"] + span`).cloneNode(true);
    byId('relBestName').replaceChildren(label('relScheme', best.scheme), ' + ', label('relEcc', best.ecc));
    byId('relBestCells').textContent = String(best.cells);
    byId('relBestIo').textContent = String(best.io);
    renderPerMillion(byId('relBestPerMillion'), best.perMillion);
  }
  byId('relEnoughCount').textContent = answer ? String(answer.enough) : BLANK;
  const chosen = answer?.rows.find(row => row.scheme === input.scheme && row.ecc === input.ecc);
  renderPerMillion(byId('relOutPerMillion'), chosen ? chosen.perMillion : Number.NaN);
  byId('relOutWords').textContent = answer ? answer.words.toLocaleString('en-US') : BLANK;
  byId('relOutMeets').hidden = !chosen?.meets;
  byId('relOutExceeds').hidden = !chosen || chosen.meets;
}

function readInput(root) {
  return {
    scheme: checkedValue(root, CHOICES.scheme),
    ecc: checkedValue(root, CHOICES.ecc),
    voteWeighting: checkedValue(root, CHOICES.vote),
    ...Object.fromEntries(Object.entries(FIELDS).map(([key, field]) => [key, readNumber(field)])),
  };
}

// Returns true when the inputs could be evaluated.
function update(root) {
  const input = readInput(root);
  let answer = null;
  let errorField = null;
  try {
    answer = whichIsEnough(input);
  } catch (error) {
    if (!(error instanceof InputError)) throw error;
    errorField = error.field;
  }
  const fieldKeys = Object.keys(FIELDS);
  for (const key of fieldKeys) setFieldError(key, key === errorField);
  const generic = byId('relGenericError');
  if (generic) generic.hidden = errorField === null || fieldKeys.includes(errorField);
  renderSelected(answer ? answer.rows.find(row => row.scheme === input.scheme && row.ecc === input.ecc).result : null);
  renderAnswer(root, input, answer);
  renderComparison(root, input, answer);
  return Boolean(answer);
}

// ---- The conditions in the address ----

const radios = (root, name) => [...root.querySelectorAll(`input[name="${name}"]`)];

// The page address with every input that differs from the starting value. Other parameters stay.
function addressOf(root) {
  const url = new URL(location.href);
  const put = (param, value, start) => {
    if (value === start) url.searchParams.delete(param);
    else url.searchParams.set(param, value);
  };
  for (const { input, param } of Object.values(FIELDS)) put(param, byId(input).value.trim(), byId(input).defaultValue);
  for (const [param, name] of Object.entries(CHOICES)) {
    put(param, checkedValue(root, name), radios(root, name).find(radio => radio.defaultChecked).value);
  }
  return url;
}

// Reads the address into the inputs. A value that cannot be used goes back to the starting one.
// Returns true when something was refused.
function readAddress(root) {
  const params = new URL(location.href).searchParams;
  let refused = false;
  for (const { input, param } of Object.values(FIELDS)) {
    if (params.has(param)) byId(input).value = params.get(param).trim();
  }
  for (const [param, name] of Object.entries(CHOICES)) {
    if (!params.has(param)) continue;
    const match = radios(root, name).find(radio => radio.value === params.get(param));
    if (match) match.checked = true;
    else refused = true;
  }
  for (const _ of Object.keys(FIELDS)) {
    try {
      whichIsEnough(readInput(root));
      break;
    } catch (error) {
      if (!(error instanceof InputError)) throw error;
      const field = byId(FIELDS[error.field].input);
      field.value = field.defaultValue;
      refused = true;
    }
  }
  return refused;
}

function initCalculator(root) {
  const template = byId('relCellTemplate');
  for (const cell of root.querySelectorAll('tr[data-scheme] td[data-cell]:not([data-cell="bit"])')) {
    cell.replaceChildren(template.content.cloneNode(true));
  }
  const copy = byId('relCopy');
  const manual = byId('relCopyManual');
  const copied = byId('relCopied');
  const notice = byId('relAddressNotice');
  let valid = false;
  let timer = 0;
  const writeAddress = () => {
    clearTimeout(timer);
    if (!valid) return;
    const url = addressOf(root);
    if (url.href !== location.href) history.replaceState(history.state, '', url);
  };
  const refresh = () => {
    valid = update(root);
    copy.disabled = !valid;
    copied.hidden = true;
    manual.hidden = true;
  };
  const changed = () => {
    refresh();
    notice.hidden = true;
    clearTimeout(timer);
    timer = setTimeout(writeAddress, 300); // browsers limit how often a page may change its address
  };
  root.addEventListener('input', changed);
  root.addEventListener('change', changed);
  root.addEventListener('click', event => {
    const button = event.target instanceof Element ? event.target.closest('button[data-rel-set]') : null;
    if (!button || !root.contains(button)) return;
    const target = byId(button.dataset.relSet);
    if (!target) return;
    target.value = button.dataset.relValue;
    changed();
  });
  copy.addEventListener('click', async () => {
    const url = addressOf(root);
    url.hash = 'calculator';
    let done = false;
    try {
      await navigator.clipboard.writeText(url.href);
      done = true;
    } catch {
      // No clipboard access: show the link, selected, for the reader to copy.
    }
    copied.hidden = !done;
    manual.hidden = done;
    if (done) return;
    byId('relCopyLink').value = url.href;
    byId('relCopyLink').focus();
    byId('relCopyLink').select();
  });
  // Back to an earlier place on the page: the inputs stay as they are, and the address follows them.
  window.addEventListener('popstate', writeAddress);
  notice.hidden = !readAddress(root);
  refresh();
  writeAddress();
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
