// 試算圖的文字排版。各模擬器照原本的位置呼叫 fillText；這裡先收集，等整張圖畫完再一次畫上去：
// 放不下就換行並收回圖內，刻度互相重疊就縮字、錯開或抽稀，其餘標籤往旁邊讓開。
// 只動文字的位置、換行與字級，不改內容。旋轉過的字只縮到放得進圖高。
const MARGIN = 4;
const GAP = 3;
const MIN_PX = 8;
const contexts = new WeakMap();

const pxOf = font => parseFloat(font.match(/([\d.]+)px/)?.[1] || 10);
const withPx = (font, px) => font.replace(/[\d.]+px/, `${Math.round(px * 10) / 10}px`);
const isLight = fill => /^#[ef]/i.test(fill) || typeof fill !== 'string';
const hit = (a, b, gap = 0) => a.x0 < b.x1 + gap && a.x1 + gap > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;

// 圖上文字依頁面語言取用；圖由 hub:language-change 重畫時會跟著換。
export function chartText(en, zh) {
  const lang = window.HubLanguage?.get() || document.documentElement.lang || 'zh';
  return lang.startsWith('zh') ? zh : en;
}

// 數值跨好幾個數量級的縱軸：以 10 的次方為界，涵蓋所有傳入的值，不截頂。
export function logAxis(values) {
  const logs = values.filter(v => v > 0 && Number.isFinite(v)).map(Math.log10);
  if (!logs.length) logs.push(0);
  const lo = Math.floor(Math.min(...logs) + 1e-9);
  const span = Math.max(1, Math.ceil(Math.max(...logs) - 1e-9) - lo);
  const step = Math.ceil(span / 4);
  const hi = lo + Math.ceil(span / step) * step; // 對齊刻度，頂端一定有標示
  const ticks = [];
  for (let k = lo; k <= hi; k += step) ticks.push({ value: 10 ** k, label: k >= 6 ? `${10 ** (k - 6)}M` : k >= 3 ? `${10 ** (k - 3)}k` : `${Number((10 ** k).toPrecision(1))}` });
  return { norm: v => v > 0 ? (Math.log10(v) - lo) / (hi - lo) : 0, ticks };
}

// 先在「|」分段，再依空白、括號前或中文字之間斷行；沒有可斷處才拆字。
export function wrapChartText(ctx, text, maxWidth, font) {
  if (font) ctx.font = font;
  if (ctx.measureText(text).width <= maxWidth) return [text];
  const segments = text.split(/\s*\|\s*/);
  if (segments.length > 1) {
    const rows = [];
    for (const segment of segments) {
      const joined = rows.length ? `${rows[rows.length - 1]} | ${segment}` : segment;
      if (rows.length && ctx.measureText(joined).width <= maxWidth) rows[rows.length - 1] = joined; else rows.push(segment);
    }
    return rows.flatMap(row => wrapChartText(ctx, row, maxWidth));
  }
  const tokens = text.match(/\s+|[（(][^（()）]{1,14}[)）]|[\u3000-\u9fff\uff00-\uffef]|[^\s\u3000-\u9fff\uff00-\uffef]+/g) || [text];
  // 整組括號放不下時改在括號內的空白處斷。
  const parts = [];
  for (const token of tokens.flatMap(t => ctx.measureText(t).width > maxWidth ? t.match(/\s+|\S+/g) : [t])) {
    // 句尾標點跟著前一個字走，不單獨掉到下一行，也不硬塞在行末。
    if (/^[，。、；：）)!?！？%]/.test(token) && parts.at(-1)?.trim()) parts[parts.length - 1] += token; else parts.push(token);
  }
  const lines = [];
  let line = '';
  const push = () => { const t = line.trim(); if (t) lines.push(t); line = ''; };
  for (const part of parts) {
    if (line && ctx.measureText((line + part).trimEnd()).width > maxWidth) push();
    if (!line && ctx.measureText(part).width > maxWidth) {
      for (const ch of part) { if (line && ctx.measureText(line + ch).width > maxWidth) push(); line += ch; }
    } else line += part;
  }
  push();
  return lines;
}

function measure(ctx, label) {
  ctx.font = label.font;
  const px = pxOf(label.font);
  const width = Math.max(...label.lines.map(line => ctx.measureText(line).width));
  const left = label.align === 'center' ? label.x - width / 2 : /right|end/.test(label.align) ? label.x - width : label.x;
  const top = label.baseline === 'middle' ? label.y - px * .5 : /top|hanging/.test(label.baseline) ? label.y : label.y - px * (label.baseline === 'bottom' ? 1.1 : .8);
  Object.assign(label, { px, x0: left, x1: left + width, y0: top, y1: top + px + (label.lines.length - 1) * px * 1.25 });
  return label;
}

function shift(label, dx, dy) {
  label.x += dx; label.x0 += dx; label.x1 += dx;
  label.y += dy; label.y0 += dy; label.y1 += dy;
}

function clamp(label, W, H) {
  const dx = label.x0 < MARGIN ? MARGIN - label.x0 : label.x1 > W - MARGIN ? W - MARGIN - label.x1 : 0;
  const dy = label.y0 < 2 ? 2 - label.y0 : label.y1 > H - 2 ? H - 2 - label.y1 : 0;
  if (dx || dy) shift(label, dx, dy);
}

const overlaps = row => row.some((a, i) => row.some((b, j) => j > i && hit(a, b, GAP)));

// 同一列刻度：依序試原字級、縮字、錯成兩列、拆成兩行，最後才抽稀。
function settleRow(ctx, row, W, H) {
  row.sort((a, b) => a.x0 - b.x0);
  if (!overlaps(row)) return row;
  const attempt = change => {
    const copy = row.map((label, i) => ({ ...label, ...change(label, i) }));
    copy.forEach(label => { measure(ctx, label); clamp(label, W, H); });
    // 數字刻度幾乎不移；帶文字的刻度可以左右讓開一些。
    const slack = copy.every(label => /^[-+\d.,^°%]+\s?\D{0,4}$/.test(label.text)) ? 4 : 32;
    const home = copy.map(label => label.x);
    for (let i = 1; i < copy.length; i++) {
      const over = copy[i - 1].x1 + GAP + 1 - copy[i].x0;
      if (over > 0 && copy[i].y0 < copy[i - 1].y1) { shift(copy[i], over, 0); clamp(copy[i], W, H); }
    }
    for (let i = copy.length - 2; i >= 0; i--) {
      const over = copy[i].x1 + GAP + 1 - copy[i + 1].x0;
      if (over > 0 && copy[i].y0 < copy[i + 1].y1) { shift(copy[i], -over, 0); clamp(copy[i], W, H); }
    }
    return overlaps(copy) || copy.some((label, i) => Math.abs(label.x - home[i]) > slack) ? null : copy;
  };
  const same = attempt(() => ({})); if (same) return same;
  const smaller = [.5, 1, 1.5, 2].filter(cut => row[0].px - cut >= MIN_PX);
  for (const cut of smaller) { const r = attempt(l => ({ font: withPx(l.font, l.px - cut) })); if (r) return r; }
  const step = row[0].px * 1.15;
  if (row[0].y1 + step <= H - 2) { const r = attempt((l, i) => ({ y: l.y + (i % 2) * step })); if (r) return r; }
  for (const cut of [0, ...smaller]) {
    const r = attempt(l => {
      const font = withPx(l.font, l.px - cut);
      ctx.font = font;
      const words = l.lines[0].match(/^(.*?\S)[\s_]+(\S.*)$/);
      return words ? { font, lines: [words[1], words[2]], y: l.y - (l.px - cut) * .55 } : { font };
    });
    if (r) return r;
  }
  for (let every = 2; row.length > 4 && every < row.length; every++) {
    const kept = row.filter((_, i) => i % every === 0);
    if (!overlaps(kept)) return kept;
  }
  return null;
}

function place(ctx, labels, keepClear, W, H) {
  for (const label of labels) {
    label.lines = label.fixed ? [label.text] : wrapChartText(ctx, label.text, W - MARGIN * 2, label.font);
    measure(ctx, label);
    if (!label.fixed) clamp(label, W, H);
  }
  const done = labels.filter(label => label.fixed);
  let rest = labels.filter(label => !label.fixed);
  const group = same => {
    for (const first of [...rest]) {
      if (!rest.includes(first)) continue;
      const row = rest.filter(label => label.lines.length === 1 && label.font === first.font && same(first, label));
      if (row.length < 3) continue;
      // 排不開的一列當成一般標籤，各自找空位。
      const settled = settleRow(ctx, row, W, H);
      if (!settled) continue;
      rest = rest.filter(label => !row.includes(label));
      done.push(...settled);
    }
  };
  group((a, b) => Math.abs(a.y - b.y) < 1);
  group((a, b) => a.align === b.align && Math.abs(a.x - b.x) < 1);
  done.forEach(label => { label.settled = true; });
  const boxes = [...keepClear, ...done];
  for (const label of rest) {
    const free = () => !boxes.some(box => hit(label, box, 1));
    if (!free()) {
      const { x, y } = label;
      const reach = Math.max(label.px * 1.2, 6);
      const tries = [];
      for (let k = 1; k <= 8; k++) for (const dy of [-k, k]) tries.push([0, dy * reach / 2]);
      for (const dx of [-24, 24, -48, 48, -80, 80]) for (let k = 0; k <= 6; k++) for (const dy of [-k, k]) tries.push([dx, dy * reach / 2]);
      tries.sort((a, b) => Math.hypot(a[0], a[1]) - Math.hypot(b[0], b[1]));
      let found = false;
      for (const [dx, dy] of tries) {
        shift(label, x + dx - label.x, y + dy - label.y);
        clamp(label, W, H);
        if (free()) { found = label.moved = true; break; }
      }
      if (!found) shift(label, x - label.x, y - label.y);
    }
    boxes.push(label);
    done.push(label);
  }
  return done;
}

// 用法：const ctx = labelledContext(canvas)，取代 canvas.getContext('2d')。
export function labelledContext(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx || !ctx.measureText || !ctx.getTransform) return ctx;
  let state = contexts.get(ctx);
  if (!state) {
    state = { queue: [], clear: [], pending: false };
    contexts.set(ctx, state);
    const native = Object.getPrototypeOf(ctx).fillText;
    const toBox = (x, y) => { const t = ctx.getTransform(); return [t.a * x + t.c * y + t.e, t.b * x + t.d * y + t.f]; };
    const add = (text, x, y, fixed) => {
      const t = ctx.getTransform();
      const ratio = window.devicePixelRatio || 1;
      text = String(text);
      if (!text.trim()) return;
      if (Math.abs(t.b) > .01) {
        // 直排的座標軸名稱：太長就縮字，並以原位置為中心收回圖內。
        const font = ctx.font;
        const width = ctx.measureText(text).width;
        const near = Math.min(t.f, canvas.height - t.f) / Math.hypot(t.c, t.d) - MARGIN;
        const room = ctx.textAlign === 'center' && Math.abs(t.a) < .01 ? near * 2 : width;
        if (width > room) ctx.font = withPx(font, Math.max(MIN_PX, pxOf(font) * room / width));
        native.call(ctx, text, x, y);
        // 直排的字已經畫上去，其他標籤要避開它。
        const drawn = ctx.measureText(text).width, px = pxOf(ctx.font);
        const left = ctx.textAlign === 'center' ? x - drawn / 2 : x;
        ctx.keepClear(left, y - px * .8, drawn, px);
        ctx.font = font;
        return;
      }
      const [px, py] = toBox(x, y);
      const zoom = Math.abs(t.a) / ratio || 1;
      state.queue.push({ text, x: px / ratio, y: py / ratio, fixed, font: zoom === 1 ? ctx.font : withPx(ctx.font, pxOf(ctx.font) * zoom), align: ctx.textAlign, baseline: ctx.textBaseline, fill: ctx.fillStyle, alpha: ctx.globalAlpha });
      if (!state.pending) { state.pending = true; queueMicrotask(flush); }
    };
    const flush = () => {
      state.pending = false;
      const ratio = window.devicePixelRatio || 1;
      ctx.save();
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.setLineDash([]);
      ctx.shadowBlur = 0;
      const placed = place(ctx, state.queue, state.clear, canvas.width / ratio, canvas.height / ratio);
      state.queue = [];
      for (const label of placed) {
        Object.assign(ctx, { font: label.font, textAlign: label.align, textBaseline: label.baseline, globalAlpha: label.alpha });
        // 圖中的標籤可能壓在曲線上，墊一圈淡色邊；刻度、圖例與淺色字不用。
        const halo = !label.settled && !isLight(label.fill);
        label.lines.forEach((line, i) => {
          const y = label.y + i * label.px * 1.25;
          if (halo) { ctx.strokeStyle = 'rgba(255,255,255,.86)'; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.strokeText(line, label.x, y); }
          ctx.fillStyle = label.fill;
          native.call(ctx, line, label.x, y);
        });
      }
      ctx.restore();
    };
    // 沿用同一個 ctx 連續重畫時，整張清空就丟掉還沒畫的舊字，免得新舊疊在一起。
    const clearRect = ctx.clearRect;
    ctx.clearRect = (x, y, w, h) => {
      const [x0, y0] = toBox(x, y), [x1, y1] = toBox(x + w, y + h);
      if (x0 <= 1 && y0 <= 1 && x1 >= canvas.width * .98 && y1 >= canvas.height * .98) { state.queue = []; state.clear = []; }
      clearRect.call(ctx, x, y, w, h);
    };
    ctx.fillText = (text, x, y) => add(text, x, y, false);
    // 圖例等已排好位置的字用 fixedText；keepClear 登記的區塊，其他標籤會避開。
    ctx.fixedText = (text, x, y) => add(text, x, y, true);
    ctx.keepClear = (x, y, w, h) => {
      const ratio = window.devicePixelRatio || 1;
      const [x0, y0] = toBox(x, y), [x1, y1] = toBox(x + w, y + h);
      state.clear.push({ x0: Math.min(x0, x1) / ratio, y0: Math.min(y0, y1) / ratio, x1: Math.max(x0, x1) / ratio, y1: Math.max(y0, y1) / ratio });
    };
  }
  state.queue = [];
  state.clear = [];
  return ctx;
}

// 圖例：色塊或線段加文字（沒有 color 就只寫字），放不下就換列。回傳高度；measureOnly 只算高度不畫。
// right 為真時 x 是右緣。
export function drawChartLegend(ctx, items, { x, y, maxWidth, font, color = '#334155', right = false, measureOnly = false }) {
  ctx.save();
  ctx.font = font;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  const px = pxOf(font), lineHeight = Math.round(px * 1.55), pad = 7;
  const room = maxWidth - pad * 2;
  const rows = [];
  let row = null;
  for (const item of items) {
    const indent = item.color ? 18 : 0;
    ctx.font = item.bold ? `600 ${font}` : font;
    const lines = wrapChartText(ctx, item.label, room - indent);
    const width = indent + Math.max(...lines.map(line => ctx.measureText(line).width));
    if (!row || row.width + 12 + width > room) rows.push(row = { width: -12, cells: [], lines: 1 });
    row.cells.push({ item, lines, indent, dx: row.width + 12 });
    row.width += 12 + width;
    row.lines = Math.max(row.lines, lines.length);
  }
  const w = Math.min(maxWidth, Math.max(...rows.map(r => r.width)) + pad * 2);
  const h = rows.reduce((sum, r) => sum + r.lines, 0) * lineHeight + 6;
  if (!measureOnly) {
    if (right) x -= w;
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,255,255,.94)';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, 4); else ctx.rect(x, y, w, h);
    ctx.fill();
    ctx.stroke();
    ctx.keepClear?.(x, y, w, h);
    const write = ctx.fixedText || ctx.fillText;
    let top = y + 3;
    for (const r of rows) {
      for (const { item, lines, indent, dx } of r.cells) {
        const cx = x + pad + dx, mid = top + lineHeight / 2;
        if (item.line) {
          ctx.strokeStyle = item.color; ctx.lineWidth = 2; ctx.setLineDash(item.dash || []);
          ctx.beginPath(); ctx.moveTo(cx, mid); ctx.lineTo(cx + 12, mid); ctx.stroke(); ctx.setLineDash([]);
        } else if (item.color) { ctx.fillStyle = item.color; ctx.fillRect(cx, mid - 4, 11, 8); }
        ctx.font = item.bold ? `600 ${font}` : font;
        ctx.fillStyle = item.text || color;
        lines.forEach((line, i) => write.call(ctx, line, cx + indent, mid + px * .35 + i * lineHeight));
      }
      top += r.lines * lineHeight;
    }
  }
  ctx.restore();
  return h;
}

const originals = new WeakMap();
const NARROW = 460;

// 畫布與固定高度的外框先還原成原本高度再量，避免重畫時一次比一次高。
function originalSize(canvas, fallback) {
  const frame = canvas.parentElement;
  let was = originals.get(canvas);
  if (!was) originals.set(canvas, was = { canvas: canvas.style.height, frame: frame?.style.height || '' });
  canvas.style.height = was.canvas;
  if (was.frame) frame.style.height = was.frame;
  const rect = canvas.getBoundingClientRect();
  const width = rect.width || fallback[0], height = rect.height || fallback[1];
  const grow = extra => {
    canvas.style.height = `${height + extra}px`;
    if (was.frame) frame.style.height = `${height + extra}px`;
  };
  return { width, height, grow };
}

// 窄於 below 時把畫布加高 extra；用在左右並排改成上下排的圖。
export function growChart(canvas, below, extra, fallback) {
  const { width, height, grow } = originalSize(canvas, fallback);
  const narrow = width < below;
  if (narrow) grow(extra);
  return { width, height: height + (narrow ? extra : 0), narrow };
}

// 窄螢幕放不下圖例時把畫布加高 band，圖例改排在圖下方；寬螢幕維持原本的高度。
export function chartSize(canvas, ctx, legend, font, fallback = [640, 320]) {
  const { width, height, grow } = originalSize(canvas, fallback);
  if (width >= NARROW || !legend.length) return { width, height, band: 0 };
  const band = drawChartLegend(ctx, legend, { x: 0, y: 0, maxWidth: width - 8, font, measureOnly: true }) + 6;
  grow(band);
  return { width, height, band };
}
