// Plain-language picture story for reliability-nvm.html: five figures for readers without a chip
// background, placed before the engineering material. compute-reliability-ecc.mjs passes in its
// model. Every verdict, count, share and distance below is read off that model, and the sentences
// that state a conclusion are asserted against it, so the story cannot drift from the tables.
//
// One bit cell is drawn as one light bulb: lit when read = 1, dark = 0. All five figures are read
// the same way, one choice per row: what you do, what you pay, what you get.

import assert from 'node:assert/strict';

const SVG = 'aria-hidden="true" focusable="false" data-engineering-palette';
const bi = (en, zh) => `<span data-lang="en">${en}</span><span data-lang="zh">${zh}</span>`;
// '|' marks the places where a Chinese heading or caption may break.
const say = ([en, zh]) => bi(en, zh.split('|').map(part => `<span class="rel-lay-nb">${part}</span>`).join(''));
const count = (number, word) => `${number} ${word}${number === 1 ? '' : 's'}`;
const joined = parts => parts.join('');

// ---- Drawn parts ----

const BOLT_BADGE = '<circle class="rel-lay-bolt-disc" r="7.5"/><path class="rel-lay-bolt-mark" d="M1.6-5L-3.2.9H-.4L-1.6 5 3.2-.9H.4z"/>';
const LIT = '<circle class="rel-lay-halo" cx="28" cy="27" r="22"/><path class="rel-lay-rays" d="M28 7v4M13.9 12.9l2.8 2.8M42.1 12.9l-2.8 2.8M8 27h4M48 27h-4"/><circle class="rel-lay-glass is-lit" cx="28" cy="27" r="12"/><rect class="rel-lay-socket" x="22.5" y="38" width="11" height="9" rx="2"/>';
const DARK = '<circle class="rel-lay-glass" cx="28" cy="27" r="12"/><rect class="rel-lay-socket is-dim" x="22.5" y="38" width="11" height="9" rx="2"/>';
const FAILED = `<circle class="rel-lay-ring" cx="28" cy="28" r="24"/><g transform="translate(10 10) scale(1.2)">${BOLT_BADGE}</g>`;
// Drawn in place, not through <use>: rules scoped to the page do not reach the copies of a symbol.
const bulb = (lit, failed = false) => `<svg class="rel-lay-bulb" viewBox="0 0 56 56" ${SVG}>${lit ? LIT : DARK}${failed ? FAILED : ''}</svg>`;
const BOLT = `<svg class="rel-lay-bolt" viewBox="-9 -9 18 18" ${SVG}>${BOLT_BADGE}</svg>`;
const STRIKE = `<svg class="rel-lay-strike" viewBox="0 0 32 52" ${SVG}><path d="M15.4 1.5H1.5l9 19H1.5l25.6 29-6.4-23h9z"/></svg>`;
const ARROW = `<svg class="rel-lay-arrow" viewBox="0 0 24 12" ${SVG}><path d="M1 6h20M16 1.5L21 6l-5 4.5"/></svg>`;
const MARKS = {
  right: '<circle cx="10" cy="10" r="8.4"/><path d="M6 10.4l2.7 2.7 5.4-5.6"/>',
  wrong: '<circle cx="10" cy="10" r="8.4"/><path d="M6.8 6.8l6.4 6.4M13.2 6.8l-6.4 6.4"/>',
  flag: '<path d="M5 18V2.8M5 3.6h10.2l-2.6 3.6 2.6 3.6H5"/>',
  open: '<circle class="rel-ico-dashed" cx="10" cy="10" r="8.4"/><path d="M10 5.4v5.8M10 14.1v.5"/>',
};
const mark = name => `<svg class="rel-lay-mark" viewBox="0 0 20 20" ${SVG}>${MARKS[name]}</svg>`;
// The value that travels: written, or read back right or wrong.
const bitToken = (value, state) => `<b class="rel-lay-bit" data-state="${state}">${value}</b>`;

const COLUMNS = 16;
const PITCH = 11;
const SQUARE = 9;
// One square per cell: user bits first, then the extra cells of the same bits, then check bits.
// `lifted` is a square that a stem connects to the bit drawn above the plot.
function plot({ user, extra = 0, check = 0 }, lifted = null) {
  const total = user + extra + check;
  const columns = Math.min(total, COLUMNS);
  const stem = lifted ? 14 : 0;
  const spot = index => [(index % COLUMNS) * PITCH, stem + Math.floor(index / COLUMNS) * PITCH];
  const squares = Array.from({ length: total }, (_, index) => {
    const [x, y] = spot(index);
    const kind = index < user ? 'user' : index < user + extra ? 'extra' : 'check';
    const hatch = kind === 'check' ? `<path class="rel-lay-hatch" d="M${x + 1.8} ${y + SQUARE - 1.8}l5.4-5.4"/>` : '';
    return `<rect class="rel-lay-${kind}" x="${x}" y="${y}" width="${SQUARE}" height="${SQUARE}" rx="1.5"/>${hatch}`;
  });
  let pin = '';
  if (lifted) {
    const [x, y] = spot(lifted.index);
    pin = `<g class="rel-lay-pin" data-state="${lifted.state}"><path d="M${x + SQUARE / 2} 0V${y - 2}"/><rect x="${x - 2}" y="${y - 2}" width="${SQUARE + 4}" height="${SQUARE + 4}" rx="3"/></g>`;
  }
  const width = columns * PITCH - (PITCH - SQUARE) + (lifted ? 4 : 0);
  const height = stem + Math.ceil(total / COLUMNS) * PITCH - (PITCH - SQUARE) + (lifted ? 2 : 0);
  return `<svg class="rel-lay-plot" viewBox="${lifted ? -2 : 0} 0 ${width} ${height}" width="${width}" height="${height}" ${SVG}>${joined(squares)}${pin}</svg>`;
}

const shareBar = share => `<span class="rel-lay-share" aria-hidden="true"><i style="width:${(share * 100).toFixed(2)}%"></i></span>`;
const holds = (share, percent) => say(share === 1 ? ['Same array area holds 100%', '同樣的陣列面積|能存 100%'] : [`Same array area holds only ${percent(share)}`, `同樣的陣列面積|只能存 ${percent(share)}`]);
const growth = (share, percent) => say(share === 0 ? ['The starting point', '比較的起點'] : [`${percent(share)} more cells`, `要蓋的胞|多 ${percent(share)}`]);
const SQUARE_KEYS = {
  user: ['A cell that holds a user bit', '存使用者位元的胞'],
  extra: ['An extra cell for the same bit', '同一個位元多放的胞'],
  check: ['A cell that holds a check bit', '檢查位元用的胞'],
};
// `words` replaces the text of a key where a picture needs to say more; `more` adds items.
const squareLegend = (kinds, words = {}, more = '') => `          <ul class="rel-legend rel-lay-legend">
${kinds.map(kind => `            <li><svg class="rel-lay-key" viewBox="0 0 9 9" ${SVG}><rect class="rel-lay-${kind}" width="9" height="9" rx="1.5"/>${kind === 'check' ? '<path class="rel-lay-hatch" d="M1.8 7.2l5.4-5.4"/>' : ''}</svg>${bi(...(words[kind] ?? SQUARE_KEYS[kind]))}</li>`).join('\n')}${more}
          </ul>`;
// A conclusion that must not be missed: set in body size below the rows, not in the notes.
const takeaway = lines => `          <div class="rel-lay-end is-note">
${lines.map(([point, text]) => `            <p><strong>${bi(...point)}</strong> ${bi(...text)}</p>`).join('\n')}
          </div>`;

function frame({ number, kicker, title, lede, body, notes = [] }) {
  const id = `rel-story-${number}`;
  const noteList = notes.length
    ? `
          <ul class="rel-figure-notes">
${notes.map(note => `            <li>${bi(...note)}</li>`).join('\n')}
          </ul>`
    : '';
  return `        <figure class="rel-figure rel-lay rel-lay-${number}" aria-labelledby="${id}">
          <header class="rel-figure-head">
            <p class="rel-figure-kicker">${bi(`Episode ${number} · ${kicker[0]}`, `第 ${number} 話 · ${kicker[1]}`)}</p>
            <h3 class="rel-lay-title" id="${id}">${say(title)}</h3>
            <p class="rel-figure-lede">${bi(...lede)}</p>
          </header>
${body}${noteList}
        </figure>`;
}

const rowLabel = (index, name, how, term) => `<div class="rel-lay-label"><i>${index}</i><div><strong>${say(name)}</strong><span>${bi(...how)}</span><small>${bi(...term)}</small></div></div>`;
const columnHead = (content, attributes = '') => `<div class="rel-lay-colhead"${attributes}>${content}</div>`;
// Three steps side by side: write, mishap, read.
const STEP_NAMES = [['Write', '寫入'], ['Mishap', '出事'], ['Read', '讀出']];
const stepHeads = STEP_NAMES.map((name, index) => columnHead(`<i>${index + 1}</i>${bi(...name)}`)).join('');
const step = (state, art, caption) => `<div class="rel-lay-step"${state ? ` data-state="${state}"` : ''}><div class="rel-lay-art">${art}</div><p>${say(caption)}</p></div>`;

// ---- The story ----

const MISHAPS = {
  loss: {
    short: ['Mishap 1', '意外一'],
    what: ['Should be lit, goes dark', '該亮的，暗了'],
    how: ['The stored 1 is lost', '存好的 1 不見了'],
    term: ['Engineers say: programmed-state loss', '專業說法：已燒錄態流失'],
  },
  disturb: {
    short: ['Mishap 2', '意外二'],
    what: ['Should be dark, lights up', '該暗的，亮了'],
    how: ['The stored 0 turns into a 1', '存好的 0 變成 1'],
    term: ['Engineers say: false conduction', '專業說法：未燒錄胞誤導通'],
  },
};

// Schemes in the order of what they cost. `why` gets the drawn fault: bulbs lit on each side.
const LAYOUTS = [
  {
    id: 'single', name: ['1 cell', '1 顆'], rule: ['Is it lit?', '看它亮不亮'],
    why: { loss: () => ['The only bulb is dark.', '唯一的燈泡暗了'], disturb: () => ['The only bulb is lit.', '唯一的燈泡亮了'] },
  },
  {
    id: 'redundant', name: ['2 cells, same value', '2 顆・|存一樣的'], rule: ['Any lit bulb means 1', '有一顆亮就算 1'],
    why: {
      loss: () => ['The other bulb is still lit.', '另一顆還亮著'],
      disturb: (fact, factor) => [`Either bulb can do this: about ${factor}× the chance with 1 cell.`, `任一顆誤亮就錯，|機會約是 1 顆的 ${factor} 倍`],
    },
  },
  {
    id: 'differential', name: ['2 cells, opposite pair', '2 顆・|一正一反'], rule: ['One stores the value, one the opposite: which is lit?', '一顆照存、一顆存相反，比哪邊亮'],
    why: { loss: () => ['Both sides dark: no way to tell, so it counts as wrong.', '兩邊一樣暗，|分不出來，|算讀錯'], disturb: () => ['Both sides lit: no way to tell, so it counts as wrong.', '兩邊一樣亮，|分不出來，|算讀錯'] },
  },
  {
    id: 'tmr', name: ['3 cells, vote', '3 顆・|投票'], rule: ['The majority wins', '少數服從多數'],
    why: {
      loss: fact => [`${fact.trueOn} to ${fact.trueDark}: lit wins.`, `${fact.trueOn} 比 ${fact.trueDark}，|亮的多`],
      disturb: fact => [`${fact.trueDark} to ${fact.trueOn}: dark wins.`, `${fact.trueDark} 比 ${fact.trueOn}，|暗的多`],
    },
  },
  {
    id: 'differential-redundant', name: ['4 cells, two opposite pairs', '4 顆・|兩正兩反'], rule: ['Two store the value, two the opposite: which side has more lit?', '兩顆照存、兩顆存相反，比哪邊亮得多'],
    why: {
      loss: fact => [`${fact.trueOn} lit against ${fact.complementOn}: the original side has more, so it reads ${fact.bit}.`, `亮 ${fact.trueOn} 顆比 ${fact.complementOn} 顆，|原值那邊多，|讀成 ${fact.bit}`],
      disturb: fact => [`${fact.trueOn} lit against ${fact.complementOn}: the opposite side has more, so it reads ${fact.bit}.`, `亮 ${fact.trueOn} 顆比 ${fact.complementOn} 顆，|相反那邊多，|讀成 ${fact.bit}`],
    },
  },
];

const ECC_WORDS = {
  none: { name: ['No check bits', '不帶檢查位元'], term: ['no ECC', '無 ECC'] },
  secded: { term: ['SECDED', 'SECDED'] },
  dected: { term: ['DEC-TED', 'DEC-TED'] },
};
const OUTCOMES = {
  corrected: { icon: 'right', word: ['Fixed', '改正'], more: ['The data is right.', '資料正確'] },
  detected: { icon: 'flag', word: ['Caught', '發現'], more: ['Cannot be fixed, but a warning is guaranteed.', '改不了，|但保證示警'] },
  beyond: { icon: 'open', word: ['No promise', '不保證'], more: ['It may warn, miss the error, or fix it wrongly.', '可能示警、漏掉，|或改成錯的'] },
  silent: { icon: 'wrong', word: ['Wrong data comes out', '讀到錯的資料'], more: ['No warning at all.', '沒有任何提示'] },
};

// The four combinations of the last figure, from no protection to the most cells.
const COMBINATIONS = [
  { scheme: 'single', ecc: 'none', name: () => ['Nothing added', '什麼都不加'] },
  { scheme: 'single', ecc: 'secded', name: check => [`${check} check bits only`, `只加 ${check} 個檢查位元`] },
  { scheme: 'tmr', ecc: 'secded', name: (check, cells) => [`${cells}-cell vote + ${check} check bits`, `${cells} 顆投票|＋${check} 個檢查位元`] },
  { scheme: 'differential-redundant', ecc: 'dected', name: (check, cells) => [`${cells} cells in opposite pairs + ${check} check bits`, `${cells} 顆兩正兩反|＋${check} 個檢查位元`] },
];

// The four choices of the last figure: shared check bits against extra cells for every bit.
const CROWD_CHOICES = [
  { scheme: 'single', ecc: 'none', name: () => ['Nothing added', '什麼都不加'] },
  { scheme: 'single', ecc: 'secded', name: check => [`${check} check bits only`, `只加 ${check} 個檢查位元`] },
  { scheme: 'single', ecc: 'dected', name: check => [`${check} check bits only`, `只加 ${check} 個檢查位元`] },
  { scheme: 'tmr', ecc: 'none', name: (check, cells) => [`${cells}-cell vote only`, `只用 ${cells} 顆投票`] },
];

// "About one word in N", to two significant digits.
const twoDigits = value => Number(value.toPrecision(2));
const NAMED = {
  en: [[1e18, ' quintillion'], [1e15, ' quadrillion'], [1e12, ' trillion'], [1e9, ' billion'], [1e6, ' million'], [1e3, ' thousand']],
  zh: [[1e16, ' 萬兆'], [1e12, ' 兆'], [1e8, ' 億'], [1e4, ' 萬']],
};
function spoken(value, lang) {
  const rounded = twoDigits(value);
  const [size, name] = NAMED[lang].find(([limit]) => rounded >= limit) ?? [1, ''];
  return `${Number((rounded / size).toPrecision(2)).toLocaleString('en-US')}${name}`;
}
// How long it takes to count that many groups, one a second. It only gives the number a size.
function countingTime(value) {
  const seconds = twoDigits(value);
  const [size, en, zh] = [[31557600, 'years', '年'], [86400, 'days', '天'], [60, 'minutes', '分鐘']].find(([limit]) => seconds >= limit);
  return [`${spoken(seconds / size, 'en')} ${en}`, `${spoken(seconds / size, 'zh').replace(/(\d)$/u, '$1 ')}${zh}`];
}
const groupsZh = value => spoken(value, 'zh').replace(/(\d)$/u, '$1 ') + '組';

// A crowd of dots, one per `perDot` memories; the first ones are red. A red dot that stands for less
// than `perDot` memories is smaller by area, and a crowd with less than one red dot gets a ring.
const CROWD = { columns: 50, rows: 20, pitch: 10, red: 3.4 };
function crowd(dots) {
  const { columns, rows, pitch, red } = CROWD;
  const centre = index => [pitch / 2 + (index % columns) * pitch, pitch / 2 + Math.floor(index / columns) * pitch];
  // One dashed line per row: a dash of length 0 with round caps is a dot.
  const line = (row, length) => `M${pitch / 2} ${pitch / 2 + row * pitch}h${(length - 1) * pitch + 0.1}`;
  const whole = Math.floor(dots);
  const lines = total => Array.from({ length: Math.ceil(total / columns) }, (_, row) => line(row, Math.min(columns, total - row * columns))).join('');
  const [x, y] = centre(whole);
  const part = `<circle class="rel-lay-dot-part" cx="${x}" cy="${y}" r="${(red * Math.sqrt(dots - whole)).toFixed(2)}"/>`;
  const ring = whole === 0 ? `<circle class="rel-lay-dot-ring" cx="${x}" cy="${y}" r="7"/>` : '';
  return `<svg class="rel-lay-crowd" viewBox="-4 -4 ${columns * pitch + 8} ${rows * pitch + 8}" ${SVG}><path class="rel-lay-dots" d="${lines(columns * rows)}"/>${whole ? `<path class="rel-lay-dots is-bad" d="${lines(whole)}"/>` : ''}${part}${ring}</svg>`;
}

export function storyFigures(model) {
  const { schemes, eccOptions, coverage, roles, usesReference, outcomeSteps, cellCode, schemeLabels, eccLabels, symmetricWord, memory, cellOdds, percent } = model;
  const eccOf = id => eccOptions.find(option => option.id === id);
  const cellsOf = id => schemes.find(scheme => scheme.id === id).cells;
  const addedBy = option => option.n - option.k;
  const [bare] = eccOptions;
  assert.equal(bare.id, 'none', 'the first ECC option is the bare word');
  assert.deepEqual([...LAYOUTS.map(layout => layout.id)].sort(), schemes.map(scheme => scheme.id).sort(), 'the story shows every scheme');

  const faultOf = (schemeId, kindId) => {
    const entry = coverage(schemeId).kinds.find(item => item.kind.id === kindId);
    const cellRoles = roles(schemeId);
    const on = role => entry.example.conducting.filter((state, index) => state === 1 && cellRoles[index] === role).length;
    const trueCells = cellRoles.filter(role => role === 'true').length;
    return {
      ...entry.example, failing: entry.failing, roles: cellRoles,
      trueOn: on('true'), trueDark: trueCells - on('true'), complementOn: on('complement'), complementCells: cellRoles.length - trueCells,
    };
  };

  // ---- Episode 1: one bulb, two mishaps ----
  function episodeOne() {
    const rows = ['loss', 'disturb'].map((kindId, index) => {
      const fault = faultOf('single', kindId);
      const mishap = MISHAPS[kindId];
      assert.ok(fault.fails && fault.read === 1 - fault.bit, `${kindId}: a single cell reads the other value`);
      const lit = fault.bit === 1;
      return `            <div class="rel-lay-row">
              ${rowLabel(index + 1, [`${mishap.what[0]}`, mishap.what[1].replace('，', '，|')], mishap.how, mishap.term)}
              ${step('', `${bitToken(fault.bit, 'in')}${ARROW}${bulb(lit)}`, lit ? ['Store a 1: the bulb will light', '存 1，|燈泡會亮'] : ['Store a 0: the bulb stays dark', '存 0，|燈泡不亮'])}
              ${step('', `${STRIKE}${bulb(!lit, true)}`, lit ? ['It fails and stays dark', '它壞了，|不亮了'] : ['It fails and lights up', '它壞了，|自己亮了'])}
              ${step('bad', `${bulb(!lit, true)}${ARROW}${bitToken(fault.read, 'bad')}`, [`Reads ${fault.read}: <b>wrong</b>`, `讀成 ${fault.read}，|<b>錯了</b>`])}
            </div>`;
    });
    return frame({
      number: 1,
      kicker: ['One bit, one bulb', '一個位元，一顆燈泡'],
      title: ['A bit cell is like a light bulb: when it fails, the bit reads wrong', '一顆「位元胞」像一顆燈泡：|它一出錯，|讀出來就錯'],
      lede: [
        'Memory keeps every 0 or 1 in a tiny bit cell. When it is read, a lit bulb means 1 and a dark one means 0. Each cell has a small chance of failing, in one of two ways.',
        '記憶體把每個 0 或 1，存在一顆很小的位元胞裡。讀取時，燈泡亮算 1，暗算 0。它有很小的機會出錯，錯法有兩種。',
      ],
      body: `          <div class="rel-lay-table rel-lay-story">
            <div class="rel-lay-row rel-lay-heads" aria-hidden="true">${columnHead(bi('Two mishaps', '兩種意外'))}${stepHeads}</div>
${rows.join('\n')}
          </div>
          <p class="rel-lay-end"><strong>${say(['Without an extra check, a wrong read comes with no warning.', '沒有額外檢查時，|錯了也不會有任何提示。'])}</strong></p>`,
    });
  }

  // ---- Episode 2: more bulbs for each bit ----
  function episodeTwo() {
    const survivors = LAYOUTS.filter(layout => ['loss', 'disturb'].every(kindId => !faultOf(layout.id, kindId).fails)).map(layout => cellsOf(layout.id));
    assert.deepEqual(survivors, [3, 4], 'the heading names the layouts that read right in both mishaps');
    const costs = LAYOUTS.map(layout => cellsOf(layout.id));
    assert.deepEqual(costs, [...costs].sort((a, b) => a - b), 'the rows run from the fewest cells to the most');

    const drawing = fault => {
      const bulbs = role => fault.conducting.map((state, index) => (fault.roles[index] === role ? bulb(state === 1, index === fault.index) : '')).join('');
      if (fault.complementCells === 0) return `<span class="rel-lay-tray">${bulbs('true')}</span>`;
      const sign = fault.trueOn === fault.complementOn ? '=' : fault.trueOn > fault.complementOn ? '&gt;' : '&lt;';
      const side = (name, role) => `<span class="rel-lay-side"><small>${bi(...name)}</small><span class="rel-lay-tray" data-role="${role}">${bulbs(role)}</span></span>`;
      return `${side(['original', '原值'], 'true')}<b class="rel-lay-sign">${sign}</b>${side(['opposite', '相反值'], 'complement')}`;
    };
    const ending = (layout, kindId) => {
      const fault = faultOf(layout.id, kindId);
      const mishap = MISHAPS[kindId];
      const factor = fault.failing / faultOf('single', kindId).failing;
      return `<div class="rel-lay-ending" data-state="${fault.fails ? 'bad' : 'good'}">
                <p class="rel-lay-when">${bi(`<b>${mishap.short[0]}</b> ${mishap.what[0]}`, `<b>${mishap.short[1]}</b> ${mishap.what[1]}`)}</p>
                <div class="rel-lay-bulbs" aria-hidden="true">${drawing(fault)}</div>
                <div class="rel-lay-verdict"><strong>${mark(fault.fails ? 'wrong' : 'right')}${fault.fails ? bi('Wrong', '讀錯') : bi('Right', '讀對')}</strong><span>${say(layout.why[kindId](fault, factor))}</span></div>
              </div>`;
    };
    const rows = LAYOUTS.map((layout, index) => {
      const cells = cellsOf(layout.id);
      const label = schemeLabels[layout.id];
      const code = cellCode(layout.id);
      const rule = usesReference(layout.id)
        ? layout.rule
        : [`${layout.rule[0]} <em>No need to set how bright counts as lit</em>`, `${layout.rule[1]}<em>不必先訂「多亮才算亮」</em>`];
      return `            <div class="rel-lay-row">
              ${rowLabel(index + 1, layout.name, rule, [`${code} ${label.en}`, `${code} ${label.zh}`])}
              <div class="rel-lay-cost">${plot({ user: 1, extra: cells - 1 })}<b>${bi(count(cells, 'cell'), `${cells} 顆胞`)}</b>${shareBar(1 / cells)}<span>${holds(1 / cells, percent)}</span></div>
              ${ending(layout, 'loss')}
              ${ending(layout, 'disturb')}
            </div>`;
    });
    const when = kindId => `<span>${bi(...MISHAPS[kindId].short)}<small>${bi(...MISHAPS[kindId].what)}</small></span>`;
    return frame({
      number: 2,
      kicker: ['Trick one: more cells for each bit', '第一招：一個位元多放幾顆胞'],
      title: ['When one cell fails, only the 3-cell and 4-cell layouts read right in both mishaps', '壞一顆胞時，|只有 3 顆和 4 顆的放法，|兩種意外都讀得對'],
      lede: ['More cells for the same bit can save the read, but the same array area then holds less data.', '同一個位元多放幾顆，壞了一顆還有機會讀對；代價是同樣的陣列面積，能存的資料變少。'],
      body: `${squareLegend(['user', 'extra'])}
          <div class="rel-lay-table rel-lay-layouts">
            <div class="rel-lay-row rel-lay-heads" aria-hidden="true">${columnHead(bi('Five layouts', '五種放法'))}${columnHead(bi('You pay: cells', '付出：要蓋的胞'))}<div class="rel-lay-colhead rel-lay-twin"><span>${bi('You get: when one cell fails, does the bit still read right?', '換到：壞了 1 顆，還讀得對嗎')}</span>${when('loss')}${when('disturb')}</div></div>
${rows.join('\n')}
          </div>`,
      notes: [
        [`${BOLT} marks the failed cell; each box draws one case. "Right" holds for one failed cell. With two or more failed cells in the same bit, the read can still be wrong.`, `${BOLT} 是壞掉的那顆，每格只畫其中一種情形。「讀對」只保證到壞 1 顆；同一個位元壞 2 顆以上，仍可能讀錯。`],
        ['Layouts 1, 2 and 4 must first set how bright counts as lit. Engineers call it the reference level. If it drifts, reads can go wrong as well; the pictures leave that out.', '第 1、2、4 種要先訂好「多亮才算亮」，專業說法是「參考準位」。這個標準偏了，也會讀錯；圖中沒有算進這一項。'],
        ['"Array area" is the part of the memory filled with cells. The circuits that read the cells, which engineers call sense amplifiers and decoders, are not counted.', '「陣列面積」是排滿位元胞的那一塊。把胞讀出來的電路不算在內，專業說法是感測放大器與解碼電路。'],
      ],
    });
  }

  // ---- Episode 3: check bits ----
  function episodeThree() {
    const shown = eccOf('secded');
    assert.deepEqual([shown.correct, shown.detect], [1, 2], 'the heading and the strip: one wrong bit is put right, two are caught');
    const word = state => plot({ user: shown.k, check: addedBy(shown) }, { index: 8, state });
    const strip = `            <div class="rel-lay-row">
              ${rowLabel('✓', [`With ${addedBy(shown)} check bits`, `帶 ${addedBy(shown)} 個檢查位元`], [`Stored together with ${shown.k} data bits`, `跟 ${shown.k} 個資料位元一起存`], [`Engineers say: a ${shown.k}-bit word with ECC`, `專業說法：${shown.k} 位元字組加 ECC`])}
              ${step('', `<div class="rel-lay-hero">${bitToken(1, 'in')}${ARROW}${bulb(true)}</div>${word('in')}`, ['One of them holds a 1', '其中一個|存 1'])}
              ${step('', `<div class="rel-lay-hero">${STRIKE}${bulb(false, true)}</div>${word('bad')}`, ['Its bulb fails: reads 0', '它壞了，|讀成 0'])}
              ${step('good', `<div class="rel-lay-hero">${bitToken(0, 'struck')}${ARROW}${bitToken(1, 'ok')}</div>${word('ok')}`, ['Check bits find it: <b>it is read out as 1</b>', '檢查位元|找出它，|<b>讀出來</b>|<b>改回 1</b>'])}
            </div>`;

    const condition = step => {
      if (step.to === Infinity) return [`${step.from} or more wrong`, `錯 ${step.from} 個以上`];
      if (step.from === step.to) return [`${step.from} wrong`, `錯 ${step.from} 個`];
      assert.equal(step.to, step.from + 1, 'a range of wrong bits spans two counts');
      return [`${step.from} or ${step.to} wrong`, `錯 ${step.from} 或 ${step.to} 個`];
    };
    const lastCount = Math.max(...eccOptions.flatMap(option => outcomeSteps(option).map(item => item.from)));
    const rows = eccOptions.map((option, index) => {
      const added = addedBy(option);
      const words = ECC_WORDS[option.id];
      const steps = outcomeSteps(option);
      const boxes = steps.map(item => {
        const outcome = OUTCOMES[item.outcome];
        const span = (item.to === Infinity ? lastCount : item.to) - item.from + 1;
        const drawn = item.to === Infinity ? item.from : item.to;
        const pips = `<span class="rel-lay-pips" aria-hidden="true">${'<i></i>'.repeat(drawn)}${item.to === Infinity ? '<em>+</em>' : ''}</span>`;
        return `<div class="rel-lay-outcome" data-outcome="${item.outcome}" style="grid-column:span ${span}"><p>${pips}${bi(...condition(item))}</p><strong>${mark(outcome.icon)}${bi(...outcome.word)}</strong><span>${say(outcome.more)}</span></div>`;
      });
      return `            <div class="rel-lay-row">
              ${rowLabel(index + 1, words.name ?? [`${added} check bits`, `多帶 ${added} 個`], [`${option.n} bits per group`, `一組 ${option.n} 個位元`], words.term)}
              <div class="rel-lay-cost">${plot({ user: option.k, check: added })}<b>${bi(count(option.n, 'cell'), `${option.n} 顆胞`)}</b><span>${growth(added / option.k, percent)}</span>${shareBar(option.k / option.n)}<span>${holds(option.k / option.n, percent)}</span></div>
              <div class="rel-lay-outcomes" style="--rel-lay-counts:${lastCount}">${joined(boxes)}</div>
            </div>`;
    });
    return frame({
      number: 3,
      kicker: ['Trick two: bring check bits', '第二招：帶上檢查位元'],
      title: [`${addedBy(shown)} extra check bits: ${shown.correct} wrong bit is fixed automatically, ${shown.detect} wrong bits are still caught`, `多帶 ${addedBy(shown)} 個「檢查位元」：|錯 ${shown.correct} 個，自動改正；|錯 ${shown.detect} 個，也會發現`],
      lede: ['This trick is called ECC, an error-correcting code. It does not care which mishap happened, only how many bits of the group are wrong.', '這一招叫 ECC（錯誤更正碼）。它不管是哪一種意外，只看一組裡錯了幾個。'],
      body: `          <div class="rel-lay-table rel-lay-story">
            <div class="rel-lay-row rel-lay-heads" aria-hidden="true">${columnHead(bi('How it works', '怎麼做到'))}${stepHeads}</div>
${strip}
          </div>
${squareLegend(['user', 'check'])}
          <div class="rel-lay-table rel-lay-codes">
            <div class="rel-lay-row rel-lay-heads" aria-hidden="true">${columnHead(bi('Three choices', '三種帶法'))}${columnHead(bi('You pay: cells', '付出：一組要蓋的胞'))}${columnHead(bi('You get: how many wrong bits it can handle', '換到：一組裡錯幾個，還救得回來'))}</div>
${rows.join('\n')}
          </div>`,
      notes: [
        ['How do they find it? The check bits watch different, overlapping groups of bits and record whether each holds an odd or an even number of 1s. On reading, the count is made again; the groups that no longer match point to the wrong bit.', '怎麼找到的？檢查位元分頭盯住幾群互相重疊的位元，記下每一群裡的 1 是單數還是雙數。讀出時重數一次，哪幾群對不上，交叉起來就指向錯的那一個。'],
        ['The value that comes out is put right; the failed cell stays failed. The check bits sit in the same kind of cells and can go wrong too, so they count towards the wrong bits.', '改正的是讀出來的值，壞掉的那顆胞還是壞的。檢查位元也存在同樣的胞裡，一樣會錯，也算在錯的個數內。'],
      ],
    });
  }

  // ---- Episode 4: what you pay, how far you get ----
  function episodeFour() {
    const bill = COMBINATIONS.map(entry => {
      const option = eccOf(entry.ecc);
      const cells = cellsOf(entry.scheme);
      const added = addedBy(option);
      const total = cells * option.n;
      const failure = symmetricWord(entry.scheme, entry.ecc);
      return { ...entry, option, cells, added, total, share: option.k / total, distance: 1 / failure };
    });
    const [first] = bill;
    const last = bill.at(-1);
    for (const [index, row] of bill.entries()) {
      if (index === 0) continue;
      assert.ok(row.total > bill[index - 1].total && row.distance > bill[index - 1].distance, 'each row pays more and gets farther than the one above');
    }
    const times = last.total / first.total;
    const MILESTONES = [[3, 'thousand', '千', true], [6, 'million', '百萬'], [9, 'billion', '十億', true], [12, 'trillion', '兆'], [15, 'quadrillion', '千兆', true], [18, 'quintillion', '百萬兆']];
    const ROAD_END = 19;
    assert.ok(Math.log10(last.distance) < ROAD_END, 'the longest distance fits the road');
    const at = exponent => `${((exponent / ROAD_END) * 100).toFixed(2)}%`;
    const milestones = extra => `<span class="rel-lay-miles${extra}" aria-hidden="true">${MILESTONES.map(([exponent, en, zh, minor]) => `<i${minor ? ' class="is-minor"' : ''} style="left:${at(exponent)}">${bi(en, zh)}</i>`).join('')}</span>`;
    const road = distance => `<div class="rel-lay-road" style="--rel-lay-at:${at(Math.log10(distance))}" aria-hidden="true"><i class="rel-lay-done"></i>${MILESTONES.map(([exponent]) => `<i class="rel-lay-post" style="left:${at(exponent)}"></i>`).join('')}<b class="rel-lay-bit" data-state="in">1</b>${BOLT}</div>`;
    const rows = bill.map((row, index) => {
      const label = schemeLabels[row.scheme];
      const ecc = eccLabels[row.ecc];
      const code = cellCode(row.scheme);
      return `            <div class="rel-lay-row">
              ${rowLabel(index + 1, row.name(row.added, row.cells), [`${row.option.n} bits per group, ${count(row.cells, 'cell')} each`, `一組 ${row.option.n} 個位元，每個 ${row.cells} 顆胞`], [`${code} ${label.en} · ${ecc.en}`, `${code} ${label.zh}・${ecc.zh}`])}
              <div class="rel-lay-cost">${plot({ user: row.option.k, extra: (row.cells - 1) * row.option.k, check: row.cells * row.added })}<b>${bi(count(row.total, 'cell'), `${row.total} 顆胞`)}</b>${row === last ? `<em>${bi(`${times}× row 1`, `第 1 種的 ${times} 倍`)}</em>` : ''}${shareBar(row.share)}<span>${holds(row.share, percent)}</span></div>
              <div class="rel-lay-reach"><p>${bi(`<b>1 in about ${spoken(row.distance, 'en')}</b> groups is not read right`, `<b>平均約 ${groupsZh(row.distance)}</b>，才有 1 組沒讀對`)}</p>${road(row.distance)}${milestones(' is-own')}</div>
            </div>`;
    });
    const single = 1 / symmetricWord('single', 'none');
    const pairs = ['redundant', 'differential'].map(id => 1 / symmetricWord(id, 'none'));
    assert.equal(spoken(pairs[0], 'en'), spoken(pairs[1], 'en'), 'both 2-cell layouts are quoted with one number');
    assert.ok(pairs[0] < single, 'the 2-cell layouts are worse than one cell in this case');
    const rival = { cells: cellsOf('tmr'), option: eccOf('dected') };
    const rivalTotal = rival.cells * rival.option.n;
    const rivalDistance = 1 / symmetricWord('tmr', 'dected');
    assert.ok(rivalTotal < last.total && rivalDistance > last.distance, 'the 3-cell vote with the longer code takes fewer cells and gets farther than the last row');
    const waits = bill.map(row => countingTime(row.distance));
    const odds = [cellOdds.toLocaleString('en-US'), { 10000: '萬分之一' }[cellOdds]];
    assert.ok(odds[1], 'the cell failure probability has a Chinese name');
    return frame({
      number: 4,
      kicker: ['On the road: what you pay and how far you get', '上路：付出多少，換到多遠'],
      title: [`The same ${first.option.k} bits take ${first.total} to ${last.total} cells (${times}×), and you travel much farther before a group is not read right`, `同樣 ${first.option.k} 個位元，|從 ${first.total} 顆胞|蓋到 ${last.total} 顆（${times} 倍），|換到走很遠，|才有一組沒讀對`],
      lede: ['Each group you read for the first time is one step forward. The red bolt marks where, on average, one group is not read right. The milestones look evenly spaced, but each one is really 1,000 times farther than the one before.', '每讀一組沒讀過的資料，就往前走一步。紅色閃電：平均走到這裡，才有一組沒讀對。路標看起來等距，其實每過一個，就遠 1,000 倍。'],
      body: `${squareLegend(['user', 'extra', 'check'], { check: ['A cell that holds a check bit (each one is also stored 1, 3 or 4 times)', '檢查位元用的胞（每個也放 1、3 或 4 顆）'] }, `
            <li>${bitToken(1, 'in')}${bi('The data on its way', '一路讀過來的資料')}</li>`)}
          <div class="rel-lay-table rel-lay-bill">
            <div class="rel-lay-row rel-lay-heads" aria-hidden="true">${columnHead(bi('Four combinations', '四種組合'))}${columnHead(bi('You pay: cells to build', '付出：要蓋的胞'))}${columnHead(`${bi('You get: how far (each milestone is 1,000× farther)', '換到：路有多長（每過一個路標，遠 1,000 倍）')}${milestones('')}`)}</div>
${rows.join('\n')}
          </div>
${takeaway([
        [['More cells do not always get you farther.', '蓋得多，不一定走得遠。'], [
          `Here a tie counts as wrong, and the opposite pair is assumed to prevent neither mishap. Under these assumptions, both 2-cell layouts without check bits get 1 in about ${spoken(pairs[0], 'en')} groups wrong, worse than the ${spoken(single, 'en')} for 1 cell. And a ${rival.cells}-cell vote with ${addedBy(rival.option)} check bits takes only ${rivalTotal} cells, yet gets farther than row ${bill.length}: about ${spoken(rivalDistance, 'en')} groups.`,
          `這裡把分不出來也算讀錯，並且假設「一正一反」的比法沒有讓任何一種意外變少。在這些假設下，2 顆的兩種放法若不帶檢查位元，約 ${groupsZh(pairs[0])}就有 1 組沒讀對，比 1 顆的 ${groupsZh(single)}還差；${rival.cells} 顆投票＋${addedBy(rival.option)} 個檢查位元只要 ${rivalTotal} 顆胞，卻能走約 ${groupsZh(rivalDistance)}，比第 ${bill.length} 種還遠。`,
        ]],
        [['How large are these numbers?', '這些數字有多大？'], [
          `Counting one group a second, rows 1 to ${bill.length} take about ${waits.slice(0, -1).map(wait => wait[0]).join(', ')} and ${waits.at(-1)[0]}. This only gives the numbers a size; it is not how long a chip lasts.`,
          `一秒數一組，第 1 到第 ${bill.length} 種依序要數約 ${waits.map(wait => wait[1]).join('、')}。這只是幫忙感受數字，不是晶片能用多久。`,
        ]],
      ])}`,
      notes: [
        ['The distance is an average: a wrong read can come sooner, and however rare, it is never impossible. "Not read right" includes errors that are caught but cannot be fixed.', '這是平均值，也可能更早遇到；再少見，也不是零。「沒讀對」包括發現了、但改不回來的情形。'],
        [`The numbers are calculated, not measured. They assume that each cell has a 1-in-${odds[0]} chance of reading wrong, that both mishaps are equally likely, and that cells fail independently. Where a stored 0 and a stored 1 differ, the worse one is used. Failures that strike together, such as clustered defects, are not counted.`, `數字是模型算的，不是量測值：假設每顆胞有${odds[1]}的機率讀錯，兩種意外機率相同，各自獨立出錯；存 0 和存 1 的結果不同時，取較差的那個。一起壞的情形（例如缺陷成群）不在計算內。`],
      ],
    });
  }

  // ---- Episode 5: whole memories ----
  function episodeFive() {
    const { kbit, words, memories, notRead, notReadLossOnly } = memory;
    const perDot = memories / (CROWD.columns * CROWD.rows);
    const choices = CROWD_CHOICES.map(entry => {
      const option = eccOf(entry.ecc);
      const cells = cellsOf(entry.scheme);
      return { ...entry, option, cells, added: addedBy(option), total: cells * option.n, wrong: notRead(entry.scheme, entry.ecc) };
    });
    const costs = choices.map(row => row.total);
    assert.deepEqual(costs, [...costs].sort((a, b) => a - b), 'the rows run from the fewest cells to the most');
    const shared = choices.find(row => row.ecc === 'dected');
    const vote = choices.find(row => row.scheme === 'tmr');
    assert.equal(shared, choices.reduce((low, row) => (row.wrong < low.wrong ? row : low)), 'the heading names the choice with the fewest failures');
    assert.ok(shared.total < vote.total, 'the shared check bits also take fewer cells than the vote');
    // The explanation: two failed cells in one bit defeat the vote, three wrong bits in a group defeat the code.
    assert.equal(vote.cells - Math.floor(vote.cells / 2), 2, 'two failed cells in one bit defeat the vote');
    assert.equal(shared.option.correct + 1, 3, 'three wrong bits in a group defeat the longer code');
    const lossOnly = notReadLossOnly('tmr', 'none');
    assert.equal(Math.round(notReadLossOnly('single', 'dected')), Math.round(shared.wrong), 'one mishap alone leaves the shared check bits where they are');
    assert.ok(lossOnly < 0.1 && lossOnly < shared.wrong, 'with one mishap alone, any-lit-means-1 leaves fewer than 0.1');

    const exact = value => Math.round(value).toLocaleString('en-US');
    const oneIn = wrong => {
      if (wrong / memories > 0.99) return ['Nearly every one', '幾乎每一顆都沒讀對'];
      return [`1 in about ${spoken(memories / wrong, 'en')}`, `平均約每 ${groupsZh(memories / wrong).replace(/組$/u, '顆')}有 1 顆`];
    };
    const rows = choices.map((row, index) => {
      const label = schemeLabels[row.scheme];
      const ecc = eccLabels[row.ecc];
      const code = cellCode(row.scheme);
      const odds = oneIn(row.wrong);
      const tiny = row.wrong < perDot ? [' Less than one dot: look inside the ring.', '，不到 1 點，在圈起來的地方'] : ['', ''];
      return `            <div class="rel-lay-row">
              ${rowLabel(index + 1, row.name(row.added, row.cells), [`${row.option.n} bits per group, ${count(row.cells, 'cell')} each`, `一組 ${row.option.n} 個位元，每個 ${row.cells} 顆胞`], [`${code} ${label.en} · ${ecc.en}`, `${code} ${label.zh}・${ecc.zh}`])}
              <div class="rel-lay-cost">${plot({ user: row.option.k, extra: (row.cells - 1) * row.option.k, check: row.cells * row.added })}<b>${bi(count(row.total, 'cell'), `${row.total} 顆胞`)}</b><span>${bi(`${row.option.n} I/O`, `${row.option.n} 個 I/O`)}</span></div>
              <div class="rel-lay-reach"><p>${bi(`<b>About ${exact(row.wrong)}</b> not read right`, `<b>約 ${exact(row.wrong)} 顆</b>沒讀對`)}<small>${bi(`${odds[0]}${tiny[0] && '.'}${tiny[0]}`, `${odds[1]}${tiny[1]}`)}</small></p>${crowd(row.wrong / perDot)}</div>
            </div>`;
    });
    const dotKey = (name, text) => `
            <li><svg class="rel-lay-key" viewBox="0 0 10 10" ${SVG}><path class="rel-lay-dots${name}" d="M5 5h0.1"/></svg>${bi(...text)}</li>`;
    const million = { 1000000: ['one million', '一百萬'] }[memories];
    const odds = { 10000: '萬分之一' }[cellOdds];
    assert.ok(million && odds, 'the example numbers have names');
    return frame({
      number: 5,
      kicker: [`Whole memories: how many in ${million[0]} are not read right`, `整顆記憶體：${million[1]}顆裡，幾顆沒讀對`],
      title: [
        `When both mishaps are equally likely, ${shared.added} check bits shared by the group beat ${vote.cells - 1} extra cells for every bit`,
        `兩種意外一樣多時，|一組共用 ${shared.added} 個檢查位元，|勝過每個位元多放 ${vote.cells - 1} 顆胞`,
      ],
      lede: [
        `Take ${million[0]} memories of ${kbit}&nbsp;Kbit. Each holds ${words.toLocaleString('en-US')} groups of ${shared.option.k} bits, and every group is read once. If even one group is not read right, the whole memory counts as not read right. Each cell has a 1-in-${cellOdds.toLocaleString('en-US')} chance of reading wrong.`,
        `拿${million[1]}顆 ${kbit}&nbsp;Kbit 的記憶體，每顆有 ${words.toLocaleString('en-US')} 組、每組 ${shared.option.k} 個位元，全部讀一遍。只要有一組沒讀對，這顆記憶體就算沒讀對。每顆胞有${odds}的機率讀錯。`,
      ],
      body: `${squareLegend(['user', 'extra', 'check'], {}, `${dotKey(' is-bad', [`${perDot.toLocaleString('en-US')} memories not read right`, `${perDot.toLocaleString('en-US')} 顆記憶體，沒讀對`])}${dotKey('', [`${perDot.toLocaleString('en-US')} memories read right`, `${perDot.toLocaleString('en-US')} 顆記憶體，讀對`])}`)}
          <div class="rel-lay-table rel-lay-bill">
            <div class="rel-lay-row rel-lay-heads" aria-hidden="true">${columnHead(bi('Four choices', '四種做法'))}${columnHead(bi('You pay: cells to build, bits read at a time (I/O)', '付出：一組要蓋的胞、一次讀出的位元（I/O）'))}${columnHead(bi(`You get: how many of ${million[0]} memories are not read right`, `換到：${million[1]}顆記憶體裡，幾顆沒讀對`))}</div>
${rows.join('\n')}
          </div>
${takeaway([
        [['Why does sharing win?', '為什麼共用比較划算？'], [
          `The vote is lost as soon as 2 of the ${vote.cells} cells of one bit fail, and a group has ${vote.option.n} bits where that can happen. Shared check bits fix any ${shared.option.correct} wrong bits of the group; ${shared.option.correct + 1} must be wrong at once before the group is lost, and that is much rarer. The price is I/O: ${shared.option.n} bits read at a time instead of ${vote.option.n}.`,
          `${vote.cells} 顆投票，只要同一個位元壞 2 顆就沒救，而一組有 ${vote.option.n} 個位元都可能碰上。共用的檢查位元，一組裡任何 ${shared.option.correct} 個錯了都能改回來，要同時錯 ${shared.option.correct + 1} 個才沒救，這少見得多。代價是一次要讀出 ${shared.option.n} 個位元，而不是 ${vote.option.n} 個。`,
        ]],
        [['Change the assumption and the order changes.', '前提換了，名次會變。'], [
          `If only mishap 1 can happen (a lit bulb goes dark), ${vote.cells} cells can switch to "any lit bulb means 1". On average fewer than 0.1 of ${million[0]} memories are then not read right, which beats the ${exact(shared.wrong)} of the ${shared.added} check bits.`,
          `如果只會發生意外一（該亮的，暗了），${vote.cells} 顆可以改成「有一顆亮就算 1」，${million[1]}顆裡平均不到 0.1 顆沒讀對，反而勝過 ${shared.added} 個檢查位元的 ${exact(shared.wrong)} 顆。`,
        ]],
      ])}`,
      notes: [
        [`The numbers are averages calculated by the model, not measurements. As in episode 4, cells fail independently, and where a stored 0 and a stored 1 differ, the worse one is used. ${kbit}&nbsp;Kbit and 1 in ${cellOdds.toLocaleString('en-US')} are examples, not product data.`, `數字是模型算的平均值，不是量測值。和第 4 話一樣，每顆胞各自獨立出錯；存 0 和存 1 的結果不同時，取較差的那個。${kbit}&nbsp;Kbit 和${odds}都是例子，不是產品數據。`],
        ['Only the cells are counted. The circuits that make and check the check bits, and those that read the cells, also take area. In a small memory they weigh more, and they can change which choice is smaller.', '這裡只算位元胞。產生和核對檢查位元的電路，以及把胞讀出來的電路，也要占面積。記憶體越小，這些電路的比重越大，哪一種比較小可能因此改變。'],
      ],
    });
  }

  return {
    'STORY-ONE-CELL': episodeOne(),
    'STORY-MORE-CELLS': episodeTwo(),
    'STORY-CHECK-BITS': episodeThree(),
    'STORY-PAY-AND-GET': episodeFour(),
    'STORY-ONE-MILLION': episodeFive(),
  };
}
