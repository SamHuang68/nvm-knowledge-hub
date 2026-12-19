// Cloudflare Pages Function：接收 reading-depth.js 的閱讀深度批次，寫入 Workers Analytics Engine。
// 不讀取、記錄或保存任何識別使用者的標頭（IP、User-Agent、CF 地理資訊），不設 cookie，不回傳內容。
// 綁定：Pages 專案 Settings > Functions > Analytics Engine bindings，變數 READING_EVENTS。
// 欄位對照見 docs/reading-depth-tracking.md。

const MAX_BODY_BYTES = 16 * 1024;
const MAX_EVENTS = 50;
const MAX_ACTIVE_MS = 24 * 60 * 60 * 1000;
const MAX_SEQ = 100000;
// 與 data/public-routes.json 的完整頁面同步（tests/reading-depth.test.mjs 核對）。
const ROUTES = new Set(['/', '/404.html', '/ai-nvm-opportunities.html', '/automotive-nvm.html', '/briefing/',
  '/iot-mcu-envm.html', '/memory-evidence.html', '/memory-physics.html', '/nvm-technology-atlas-zh.html',
  '/nvm-technology-atlas.html', '/oip-secure-storage.html', '/reliability-nvm.html', '/secure-storage.html', '/security-assurance.html',
  '/security-rot-caliptra-opentitan.html',
  '/specialty-nvm.html', '/sram-repair.html', '/technology-comparison.html', '/tools/whitepaper-studio/', '/whitepaper/']);
const LANGUAGES = new Set(['en', 'zh']);
const DEPTHS = new Set([25, 50, 75, 100]);
const PAGEVIEW_ID = /^[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}$/i;
// 只收 ASCII 的 H2 id 或 h2-N 序號；與 reading-depth.js 同步。
const SECTION_ID = /^[A-Za-z0-9_:.-]{1,64}$/;

function empty(status, extra = {}) {
  return new Response(null, { status, headers: { 'Cache-Control': 'no-store', ...extra } });
}

async function readLimited(request) {
  const declared = Number(request.headers.get('Content-Length'));
  if (Number.isFinite(declared) && declared > MAX_BODY_BYTES) return null;
  if (!request.body) return '';
  const reader = request.body.getReader();
  const chunks = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BODY_BYTES) {
      await reader.cancel().catch(() => {});
      return null;
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

const isInteger = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;

// 只取白名單欄位；任何欄位不合格就整批拒絕。
function normalizeEvent(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const { name, path, lang } = raw;
  if (!ROUTES.has(path) || !LANGUAGES.has(lang)) return null;
  if (name === 'scroll_depth') {
    return DEPTHS.has(raw.depth) ? { name, path, lang, depth: raw.depth } : null;
  }
  if (name === 'section_visible') {
    return typeof raw.section === 'string' && SECTION_ID.test(raw.section) ? { name, path, lang, section: raw.section } : null;
  }
  if (name === 'reading_time') {
    return isInteger(raw.activeMs, 0, MAX_ACTIVE_MS) && isInteger(raw.seq, 1, MAX_SEQ)
      ? { name, path, lang, activeMs: raw.activeMs, seq: raw.seq } : null;
  }
  return null;
}

function dataPoint(pageview, event) {
  return {
    indexes: [event.path],
    blobs: [event.name, event.path, event.lang, pageview, event.section || ''],
    doubles: [event.depth || 0, event.activeMs || 0, event.seq || 0],
  };
}

export async function onRequestPost({ request, env }) {
  // 瀏覽器的 POST 一律帶 Origin；缺少或不同源都拒絕。非瀏覽器用戶端可偽造，見 docs/reading-depth-tracking.md。
  const origin = request.headers.get('Origin');
  if (origin === null || origin !== new URL(request.url).origin) return empty(403);
  const type = (request.headers.get('Content-Type') || '').split(';')[0].trim().toLowerCase();
  if (type !== 'application/json' && type !== 'text/plain') return empty(415);
  let text;
  try { text = await readLimited(request); } catch { return empty(400); }
  if (text === null) return empty(413);
  let payload;
  try { payload = JSON.parse(text); } catch { return empty(400); }
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return empty(400);
  const { pageview, events } = payload;
  if (typeof pageview !== 'string' || !PAGEVIEW_ID.test(pageview)) return empty(400);
  if (!Array.isArray(events) || events.length === 0 || events.length > MAX_EVENTS) return empty(400);
  // 同一批內每個深度門檻、每個章節只留一筆；閱讀時間只留序號最大的一筆。
  const kept = [];
  const seen = new Set();
  let reading = null;
  for (const raw of events) {
    const event = normalizeEvent(raw);
    if (!event) return empty(400);
    if (event.name === 'reading_time') {
      if (!reading || event.seq > reading.seq) reading = event;
      continue;
    }
    const key = event.name === 'scroll_depth' ? 'depth:' + event.depth : 'section:' + event.section;
    if (seen.has(key)) continue;
    seen.add(key);
    kept.push(event);
  }
  if (reading) kept.push(reading);
  const points = kept.map(event => dataPoint(pageview.toLowerCase(), event));
  const dataset = env && env.READING_EVENTS;
  // 預覽環境未設綁定時照常回 204，不讓頁面看到錯誤。
  if (dataset && typeof dataset.writeDataPoint === 'function') {
    for (const point of points) {
      try { dataset.writeDataPoint(point); } catch {}
    }
  }
  return empty(204);
}

export async function onRequest(context) {
  if (context.request.method === 'POST') return onRequestPost(context);
  return empty(405, { Allow: 'POST' });
}
