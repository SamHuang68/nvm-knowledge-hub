// 閱讀深度基準：用戶端事件（Playwright 夾具頁）、Pages Function 驗證與寫入、路由契約、service worker 直通。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { chromium } from 'playwright';
import { onRequest, onRequestPost } from '../functions/api/reading-events.js';

const root = path.resolve(import.meta.dirname, '..');
const clientSource = fs.readFileSync(path.join(root, 'reading-depth.js'), 'utf8');
const functionSource = fs.readFileSync(path.join(root, 'functions/api/reading-events.js'), 'utf8');
const ORIGIN = 'https://hub.test';
const PAGEVIEW = '0f8b6c2e-1d3a-4b5c-9e7f-a1b2c3d4e5f6';
const EVENT_KEYS = {
  scroll_depth: ['depth', 'lang', 'name', 'path'],
  section_visible: ['lang', 'name', 'path', 'section'],
  reading_time: ['activeMs', 'lang', 'name', 'path', 'seq'],
};

function canonicalRoutes() {
  const { pages } = JSON.parse(fs.readFileSync(path.join(root, 'data/public-routes.json'), 'utf8'));
  return pages.map(file => file === 'index.html' ? '/' : file.endsWith('/index.html') ? '/' + file.slice(0, -10) : '/' + file).sort();
}
function routesIn(source, marker) {
  const block = source.slice(source.indexOf(marker));
  return [...block.slice(0, block.indexOf(']')).matchAll(/'([^']+)'/g)].map(match => match[1]).sort();
}

// ---------- 路由契約 ----------
test('用戶端與 Pages Function 的路徑白名單等於 public-routes.json 的 18 個完整頁面', () => {
  const expected = canonicalRoutes();
  assert.equal(expected.length, 18);
  assert.deepEqual(routesIn(clientSource, 'const ROUTES = ['), expected);
  assert.deepEqual(routesIn(functionSource, 'const ROUTES = new Set(['), expected);
});

test('用戶端原始碼不使用任何持久化 API', () => {
  const code = clientSource.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  assert.doesNotMatch(code, /localStorage|sessionStorage|document\.cookie|indexedDB|caches\./);
});

// ---------- service worker ----------
function loadServiceWorker(swPath = '/sw.js') {
  const listeners = {};
  const manifest = fs.readFileSync(path.join(root, 'data/offline-manifest.js'), 'utf8');
  const self = {
    location: { href: `${ORIGIN}${swPath}` },
    addEventListener: (type, fn) => { listeners[type] = fn; },
  };
  const context = vm.createContext({ self, URL, Headers, Response, TextEncoder, Map, Set, Promise, Error,
    caches: { open: async () => ({ match: async () => undefined, put: async () => {} }), keys: async () => [] },
    fetch: async () => new Response('ok'), crypto: globalThis.crypto });
  context.importScripts = () => vm.runInContext(manifest, context);
  vm.runInContext(fs.readFileSync(path.join(root, 'sw.js'), 'utf8'), context);
  return listeners;
}

test('service worker 對 /api/ 端點直通，不回應也不快取；一般資源仍由快取流程處理', async () => {
  const { fetch: onFetch } = loadServiceWorker();
  const dispatch = (method, url) => {
    let responded = null;
    onFetch({ request: { method, url, mode: 'cors', cache: 'default', headers: new Headers() },
      respondWith: value => { responded = Promise.resolve(value).catch(() => null); } });
    return responded;
  };
  assert.equal(dispatch('POST', `${ORIGIN}/api/reading-events`), null);
  assert.equal(dispatch('GET', `${ORIGIN}/api/reading-events`), null);
  assert.equal(dispatch('GET', `${ORIGIN}/api/reading-events?x=1`), null);
  const control = dispatch('GET', `${ORIGIN}/reading-depth.js`);
  assert.ok(control, '一般 GET 仍交由 service worker');
  await control;
});

test('子路徑部署：/nvm-knowledge-hub/sw.js 對同一子路徑的 api/ 直通', async () => {
  const { fetch: onFetch } = loadServiceWorker('/nvm-knowledge-hub/sw.js');
  const dispatch = (method, url) => {
    let responded = null;
    onFetch({ request: { method, url, mode: 'cors', cache: 'default', headers: new Headers() },
      respondWith: value => { responded = Promise.resolve(value).catch(() => null); } });
    return responded;
  };
  assert.equal(dispatch('POST', `${ORIGIN}/nvm-knowledge-hub/api/reading-events`), null);
  assert.equal(dispatch('GET', `${ORIGIN}/nvm-knowledge-hub/api/reading-events`), null);
  const control = dispatch('GET', `${ORIGIN}/nvm-knowledge-hub/reading-depth.js`);
  assert.ok(control, '子路徑內的一般 GET 仍交由 service worker');
  await control;
});

test('service worker 的 Cloudflare beacon 移除規則不會碰到閱讀深度腳本', () => {
  const source = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  const pattern = new RegExp(source.match(/const CLOUDFLARE_INSIGHTS_BEACON = \/(.+)\/gi;/)[1], 'gi');
  for (const tag of ['<script src="reading-depth.js?v=20261215" async></script>', '<script src="https://hub.samhuang68.org/reading-depth.js"></script>']) {
    assert.equal(tag.replace(pattern, ''), tag);
  }
  assert.ok(fs.readFileSync(path.join(root, 'data/offline-manifest.js'), 'utf8').includes('"reading-depth.js"'));
  assert.ok(!fs.readFileSync(path.join(root, 'data/offline-manifest.js'), 'utf8').includes('functions/'));
});

// ---------- Pages Function ----------
function recorder() {
  const points = [];
  return { points, env: { READING_EVENTS: { writeDataPoint: point => points.push(point) } } };
}
function post(body, headers = {}) {
  return new Request(`${ORIGIN}/api/reading-events`, { method: 'POST',
    body: typeof body === 'string' ? body : JSON.stringify(body),
    headers: { 'Content-Type': 'text/plain;charset=UTF-8', Origin: ORIGIN, ...headers } });
}
const valid = () => ({
  pageview: PAGEVIEW,
  ip: '203.0.113.9',
  events: [
    { name: 'scroll_depth', path: '/memory-physics.html', lang: 'en', depth: 50, userAgent: 'x', section: 'drop-me' },
    { name: 'section_visible', path: '/briefing/', lang: 'zh', section: 'h2-3', depth: 25 },
    { name: 'reading_time', path: '/', lang: 'zh', activeMs: 45210, seq: 4, email: 'a@b.c' },
  ],
});

test('Pages Function 寫入正確的 Analytics Engine 欄位並丟棄未知欄位', async () => {
  const { points, env } = recorder();
  const response = await onRequest({ request: post(valid()), env });
  assert.equal(response.status, 204);
  assert.equal(await response.text(), '');
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
  assert.equal(response.headers.get('Set-Cookie'), null);
  assert.deepEqual(points, [
    { indexes: ['/memory-physics.html'], blobs: ['scroll_depth', '/memory-physics.html', 'en', PAGEVIEW, ''], doubles: [50, 0, 0] },
    { indexes: ['/briefing/'], blobs: ['section_visible', '/briefing/', 'zh', PAGEVIEW, 'h2-3'], doubles: [0, 0, 0] },
    { indexes: ['/'], blobs: ['reading_time', '/', 'zh', PAGEVIEW, ''], doubles: [0, 45210, 4] },
  ]);
  assert.ok(!JSON.stringify(points).includes('203.0.113.9') && !JSON.stringify(points).includes('a@b.c'));
});

test('Pages Function 接受 application/json，未設綁定時回 204', async () => {
  const response = await onRequestPost({ request: post(valid(), { 'Content-Type': 'application/json' }), env: {} });
  assert.equal(response.status, 204);
  assert.equal((await onRequest({ request: post(valid()), env: undefined })).status, 204);
});

test('Pages Function 拒絕不合格的批次且不寫入任何資料', async () => {
  const mutate = change => { const payload = valid(); change(payload); return payload; };
  const cases = [
    ['非 JSON', '{nope', 400],
    ['陣列', '[]', 400],
    ['缺少 pageview', mutate(p => { delete p.pageview; }), 400],
    ['pageview 格式', mutate(p => { p.pageview = 'user@example.com'; }), 400],
    ['空事件', mutate(p => { p.events = []; }), 400],
    ['超過 50 筆', mutate(p => { p.events = Array.from({ length: 51 }, () => p.events[0]); }), 400],
    ['未知事件', mutate(p => { p.events[0].name = 'click'; }), 400],
    ['未知路徑', mutate(p => { p.events[0].path = '/admin.html'; }), 400],
    ['未正規化路徑', mutate(p => { p.events[0].path = '/memory-physics'; }), 400],
    ['語言', mutate(p => { p.events[0].lang = 'fr'; }), 400],
    ['深度門檻', mutate(p => { p.events[0].depth = 30; }), 400],
    ['深度字串', mutate(p => { p.events[0].depth = '50'; }), 400],
    ['章節含文字', mutate(p => { p.events[1].section = 'Read this heading'; }), 400],
    ['章節過長', mutate(p => { p.events[1].section = 'a'.repeat(65); }), 400],
    ['章節含非 ASCII', mutate(p => { p.events[1].section = '章節-1'; }), 400],
    ['章節含重音字母', mutate(p => { p.events[1].section = 'r\u00e9sum\u00e9'; }), 400],
    ['負的時間', mutate(p => { p.events[2].activeMs = -1; }), 400],
    ['小數時間', mutate(p => { p.events[2].activeMs = 1.5; }), 400],
    ['超過一天', mutate(p => { p.events[2].activeMs = 86400001; }), 400],
    ['序號為零', mutate(p => { p.events[2].seq = 0; }), 400],
    ['事件不是物件', mutate(p => { p.events[0] = 'scroll_depth'; }), 400],
    ['超過 16 KB', JSON.stringify({ ...valid(), pad: 'x'.repeat(17000) }), 413],
  ];
  for (const [label, body, status] of cases) {
    const { points, env } = recorder();
    const response = await onRequest({ request: post(body), env });
    assert.equal(response.status, status, label);
    assert.equal(points.length, 0, label);
  }
  const { points, env } = recorder();
  assert.equal((await onRequest({ request: post(valid(), { 'Content-Type': 'application/x-www-form-urlencoded' }), env })).status, 415);
  assert.equal((await onRequest({ request: post(valid(), { Origin: 'https://evil.test' }), env })).status, 403);
  assert.equal((await onRequest({ request: post(valid(), { Origin: 'null' }), env })).status, 403);
  const noOrigin = new Request(`${ORIGIN}/api/reading-events`, { method: 'POST', body: JSON.stringify(valid()),
    headers: { 'Content-Type': 'text/plain;charset=UTF-8' } });
  assert.equal((await onRequest({ request: noOrigin, env })).status, 403, '缺少 Origin');
  assert.equal(points.length, 0);
});

test('Pages Function 在同一批內去除重複：每個門檻與章節一筆，閱讀時間只留序號最大者', async () => {
  const { points, env } = recorder();
  const event = (name, extra) => ({ name, path: '/memory-physics.html', lang: 'en', ...extra });
  const body = { pageview: PAGEVIEW, events: [
    event('scroll_depth', { depth: 25 }),
    event('reading_time', { activeMs: 30000, seq: 1 }),
    event('scroll_depth', { depth: 25 }),
    event('section_visible', { section: 'h2-1' }),
    event('reading_time', { activeMs: 90000, seq: 3 }),
    event('scroll_depth', { depth: 50, lang: 'zh' }),
    event('section_visible', { section: 'h2-1', lang: 'zh' }),
    event('section_visible', { section: 'h2-2' }),
    event('reading_time', { activeMs: 60000, seq: 2 }),
    event('scroll_depth', { depth: 50 }),
  ] };
  assert.equal((await onRequest({ request: post(body), env })).status, 204);
  assert.deepEqual(points.map(point => [point.blobs[0], point.blobs[2], point.blobs[4], ...point.doubles]), [
    ['scroll_depth', 'en', '', 25, 0, 0],
    ['section_visible', 'en', 'h2-1', 0, 0, 0],
    ['scroll_depth', 'zh', '', 50, 0, 0],
    ['section_visible', 'en', 'h2-2', 0, 0, 0],
    ['reading_time', 'en', '', 0, 90000, 3],
  ]);
});

test('Pages Function 對 POST 以外的方法回 405', async () => {
  for (const method of ['GET', 'HEAD', 'PUT', 'DELETE', 'OPTIONS']) {
    const response = await onRequest({ request: new Request(`${ORIGIN}/api/reading-events`, { method }), env: recorder().env });
    assert.equal(response.status, 405, method);
    assert.equal(response.headers.get('Allow'), 'POST');
  }
});

test('Pages Function 只讀取 Origin、Content-Type、Content-Length 標頭，不碰 cf 地理資訊', async () => {
  const real = post(valid());
  const read = new Set();
  const request = {
    method: 'POST', url: real.url, body: real.body,
    headers: { get: name => { read.add(name.toLowerCase()); return real.headers.get(name); } },
    get cf() { read.add('cf'); return { country: 'TW' }; },
  };
  const { points, env } = recorder();
  assert.equal((await onRequest({ request, env })).status, 204);
  assert.equal(points.length, 3);
  assert.deepEqual([...read].sort(), ['content-length', 'content-type', 'origin']);
});

// ---------- 用戶端（瀏覽器夾具） ----------
let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(async () => { await browser?.close(); });

const INIT = `(() => {
  window.__beacons = []; window.__persist = []; window.__beaconResult = true;
  Object.defineProperty(Navigator.prototype, 'sendBeacon', { configurable: true, value(url, data) {
    window.__beacons.push({ url: String(url), data }); return window.__beaconResult; } });
  for (const method of ['getItem', 'setItem', 'removeItem', 'clear', 'key']) {
    const original = Storage.prototype[method];
    Storage.prototype[method] = function (...args) { window.__persist.push('storage.' + method); return original.apply(this, args); };
  }
  const cookie = Object.getOwnPropertyDescriptor(Document.prototype, 'cookie');
  Object.defineProperty(Document.prototype, 'cookie', { configurable: true,
    get() { window.__persist.push('cookie.get'); return cookie.get.call(this); },
    set(value) { window.__persist.push('cookie.set'); cookie.set.call(this, value); } });
  const open = IDBFactory.prototype.open;
  IDBFactory.prototype.open = function (...args) { window.__persist.push('indexedDB'); return open.apply(this, args); };
})();`;

function fixture({ sections = 6, sectionHeight = 900, lang = 'en', extraHead = '', body = '', scriptSrc = '/reading-depth.js' } = {}) {
  const blocks = Array.from({ length: sections }, (_, i) =>
    `<section><h2${i % 2 === 0 ? ` id="sec-${i + 1}"` : ''}>Heading text ${i + 1}</h2><div style="height:${sectionHeight}px"></div></section>`).join('');
  return `<!doctype html><html lang="${lang === 'zh' ? 'zh-Hant' : 'en'}" data-language="${lang}"><head><meta charset="utf-8">
    <meta name="viewport" content="width=device-width">${extraHead}<style>body{margin:0}h2{margin:0;height:40px}</style></head>
    <body>${blocks}${body}<script src="${scriptSrc}"></script></body></html>`;
}

async function open(pages, url, { clock = false, init = '' } = {}) {
  const context = await browser.newContext({ viewport: { width: 1000, height: 800 } });
  const page = await context.newPage();
  const errors = [];
  const posted = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.addInitScript(INIT + init);
  await page.route(`${ORIGIN}/**`, async route => {
    const request = route.request();
    const { pathname } = new URL(request.url());
    if (pathname.endsWith('/api/reading-events')) {
      posted.push({ url: request.url(), method: request.method(), body: request.postData() });
      return route.fulfill({ status: 204 });
    }
    if (pathname.endsWith('/reading-depth.js')) return route.fulfill({ contentType: 'text/javascript', body: clientSource });
    if (pathname in pages) return route.fulfill({ contentType: 'text/html', body: pages[pathname] });
    return route.fulfill({ status: 404, contentType: 'text/html', body: pages['*'] ?? 'missing' });
  });
  if (clock) await page.clock.install();
  await page.goto(ORIGIN + url);
  return { page, context, errors, posted };
}
const frames = page => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 60)))));
const pagehide = page => page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: false })));
async function setVisibility(page, state) {
  await page.evaluate(value => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => value });
    document.dispatchEvent(new Event('visibilitychange'));
  }, state);
}
async function beacons(page) {
  return page.evaluate(() => Promise.all(window.__beacons.map(async beacon =>
    ({ url: beacon.url, type: beacon.data.type, body: JSON.parse(await beacon.data.text()) }))));
}
const allEvents = list => list.flatMap(beacon => beacon.body.events);
const ofType = (list, name) => allEvents(list).filter(event => event.name === name);
const maxActive = list => Math.max(0, ...ofType(list, 'reading_time').map(event => event.activeMs));

test('每個捲動門檻在一次瀏覽中只送一次，即使來回捲動', async () => {
  const { page, context, errors } = await open({ '/memory-physics.html': fixture() }, '/memory-physics.html');
  for (const ratio of [0.1, 0.3, 0.1, 0.55, 0.3, 0.8, 1, 0.2, 1, 0.6]) {
    await page.evaluate(r => window.scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * r), ratio);
    await frames(page);
  }
  await pagehide(page);
  const sent = await beacons(page);
  assert.deepEqual(ofType(sent, 'scroll_depth').map(event => event.depth), [25, 50, 75, 100]);
  assert.ok(sent.every(beacon => beacon.url === `${ORIGIN}/api/reading-events` && beacon.type === 'text/plain'));
  assert.deepEqual(errors, []);
  await context.close();
});

test('比視窗短的頁面載入時即達 100%', async () => {
  const { page, context } = await open({ '/sram-repair.html': fixture({ sections: 1, sectionHeight: 100 }) }, '/sram-repair.html');
  await pagehide(page);
  assert.deepEqual(ofType(await beacons(page), 'scroll_depth').map(event => event.depth), [25, 50, 75, 100]);
  await context.close();
});

test('內容後續變高時重新評估深度（ResizeObserver）', async () => {
  const body = '<div id="grow" style="height:0"></div>';
  const { page, context } = await open({ '/specialty-nvm.html': fixture({ sections: 1, sectionHeight: 100, body }) }, '/specialty-nvm.html');
  await page.evaluate(() => { document.getElementById('grow').style.height = '5000px'; });
  await frames(page);
  await pagehide(page);
  // 載入時已全數達成；長高後不重送。
  assert.deepEqual(ofType(await beacons(page), 'scroll_depth').map(event => event.depth), [25, 50, 75, 100]);
  await context.close();
  const second = await open({ '/specialty-nvm.html': fixture({ sections: 1, sectionHeight: 2400, body }) }, '/specialty-nvm.html');
  await second.page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await frames(second.page);
  await second.page.evaluate(() => { document.getElementById('grow').style.height = '8000px'; });
  await frames(second.page);
  await second.page.evaluate(() => { document.getElementById('grow').style.height = '0'; });
  await frames(second.page);
  await pagehide(second.page);
  assert.deepEqual(ofType(await beacons(second.page), 'scroll_depth').map(event => event.depth), [25, 50, 75, 100]);
  await second.context.close();
});

test('閒置超過 30 秒的時間不計入', async () => {
  const { page, context } = await open({ '/': fixture() }, '/', { clock: true });
  await page.clock.runFor(100_000);
  await setVisibility(page, 'hidden');
  const idle = maxActive(await beacons(page));
  assert.ok(idle >= 29_900 && idle <= 30_000, `閒置後應停在 30 秒，實得 ${idle}`);
  await setVisibility(page, 'visible');
  await page.mouse.move(10, 10);
  await page.clock.runFor(5_000);
  await page.mouse.move(20, 20);
  await page.clock.runFor(4_000);
  await pagehide(page);
  const total = maxActive(await beacons(page));
  assert.ok(total >= 38_900 && total <= 39_100, `恢復活動後再累計 9 秒，實得 ${total}`);
  await context.close();
});

test('頁面隱藏時暫停計時，並在隱藏時送出最終累計', async () => {
  const { page, context } = await open({ '/': fixture() }, '/', { clock: true });
  await page.mouse.move(5, 5);
  await page.clock.runFor(5_000);
  await setVisibility(page, 'hidden');
  const first = await beacons(page);
  assert.equal(first.length, 1, '隱藏時立即送出');
  assert.ok(Math.abs(maxActive(first) - 5_000) <= 50);
  await page.clock.runFor(20_000);
  await setVisibility(page, 'visible');
  await page.clock.runFor(3_000);
  await setVisibility(page, 'hidden');
  const sent = await beacons(page);
  const readings = ofType(sent, 'reading_time');
  assert.ok(Math.abs(maxActive(sent) - 8_000) <= 50, `隱藏 20 秒不計，實得 ${maxActive(sent)}`);
  assert.deepEqual(readings.map(event => event.seq), readings.map((_, i) => i + 1), '序號遞增');
  assert.ok(readings.every((event, i) => i === 0 || event.activeMs > readings[i - 1].activeMs), '累計單調遞增');
  await context.close();
});

test('背景分頁或預先轉譯時不量測；第一次可見後才開始，且只開始一次', async () => {
  const hidden = "Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });";
  const never = await open({ '/memory-physics.html': fixture() }, '/memory-physics.html', { init: hidden });
  await never.page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await frames(never.page);
  await never.page.setViewportSize({ width: 900, height: 700 });
  await frames(never.page);
  await setVisibility(never.page, 'hidden');
  await pagehide(never.page);
  await never.page.waitForTimeout(100);
  assert.equal((await beacons(never.page)).length + never.posted.length, 0, '從未被看見的背景分頁不送任何事件');
  await never.context.close();

  const later = await open({ '/memory-physics.html': fixture() }, '/memory-physics.html', { init: hidden });
  await frames(later.page);
  await setVisibility(later.page, 'visible');
  await frames(later.page);
  await setVisibility(later.page, 'hidden');
  await setVisibility(later.page, 'visible');
  await later.page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await frames(later.page);
  await pagehide(later.page);
  const sent = await beacons(later.page);
  assert.deepEqual(ofType(sent, 'scroll_depth').map(event => event.depth), [25, 50, 75, 100], '可見後開始量測');
  const sections = ofType(sent, 'section_visible').map(event => event.section);
  assert.ok(sections.length > 0 && new Set(sections).size === sections.length, '重複可見不會重複啟動');
  await later.context.close();

  const prerender = "Object.defineProperty(document, 'prerendering', { configurable: true, get: () => window.__prerendering !== false });";
  const pre = await open({ '/memory-physics.html': fixture() }, '/memory-physics.html', { init: prerender });
  await frames(pre.page);
  await pre.page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await frames(pre.page);
  await pre.page.evaluate(() => window.scrollTo(0, 0));
  await frames(pre.page);
  await pagehide(pre.page);
  await pre.page.waitForTimeout(100);
  assert.equal((await beacons(pre.page)).length, 0, '預先轉譯中不送事件');
  await pre.page.evaluate(() => { window.__prerendering = false; document.dispatchEvent(new Event('prerenderingchange')); });
  await frames(pre.page);
  await pagehide(pre.page);
  const activated = await beacons(pre.page);
  assert.deepEqual(ofType(activated, 'scroll_depth'), [], '預先轉譯期間的捲動不補記');
  assert.deepEqual(ofType(activated, 'section_visible').map(event => event.section), ['sec-1'], '啟用後才開始量測');
  await pre.context.close();
});

test('已啟動後轉入背景：背景期間的捲動、版面變動與後補章節不記錄，回到前景才重新量測', async () => {
  const body = '<div id="later"></div>';
  const { page, context, errors } = await open({ '/memory-physics.html': fixture({ sections: 6, body }) }, '/memory-physics.html');
  await frames(page);
  await pagehide(page);
  const initial = ofType(await beacons(page), 'section_visible').map(event => event.section);
  assert.deepEqual(initial, ['sec-1'], '前景時只看到第一個章節');
  const initialDepths = ofType(await beacons(page), 'scroll_depth').map(event => event.depth);

  await setVisibility(page, 'hidden');
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await frames(page);
  await page.evaluate(() => {
    document.getElementById('later').innerHTML = '<h2 id="added-bg">Added in background</h2><div style="height:300px"></div>';
  });
  await page.waitForTimeout(500);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await frames(page);
  await pagehide(page);
  const hidden = await beacons(page);
  assert.deepEqual(ofType(hidden, 'scroll_depth').map(event => event.depth), initialDepths, '背景期間的捲動不記錄深度');
  assert.deepEqual(ofType(hidden, 'section_visible').map(event => event.section), initial, '背景期間不記錄章節');

  // 回到前景時停在頁尾，沒有新的捲動或版面變化，也要補記當時真正可見的深度與章節。
  await setVisibility(page, 'visible');
  await page.waitForTimeout(300);
  await frames(page);
  await pagehide(page);
  const resumed = await beacons(page);
  assert.deepEqual(ofType(resumed, 'scroll_depth').map(event => event.depth), [25, 50, 75, 100], '回到前景後補記深度');
  // 回到前景時在頁尾：只補記當時在視窗內的章節，背景期間捲過但現在不在視窗內的章節不算看見。
  const sections = ofType(resumed, 'section_visible').map(event => event.section);
  assert.ok(sections.includes('added-bg'), '回到前景後記錄 added-bg，實得 ' + sections.join(','));
  assert.ok(!sections.includes('h2-2'), '頁尾看不到的 h2-2 不記錄');
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = height; y >= 0; y -= 400) {
    await page.evaluate(top => window.scrollTo(0, top), y);
    await frames(page);
  }
  await pagehide(page);
  const after = ofType(await beacons(page), 'section_visible').map(event => event.section);
  for (const key of ['sec-1', 'h2-2', 'sec-3', 'h2-4', 'sec-5', 'h2-6', 'added-bg']) assert.ok(after.includes(key), '回到前景後捲動記錄 ' + key + '，實得 ' + after.join(','));
  assert.equal(new Set(after).size, after.length, '章節不重複');
  assert.deepEqual(errors, []);
  await context.close();
});

test('對話框與 sr-only 的 H2 不追蹤，序號只在其餘 H2 之間計算；非 ASCII id 改用序號', async () => {
  const extra = '<h2 class="sr-only">Screen reader only</h2><dialog open><h2 id="bc-zoom-title">Zoom</h2></dialog>'
    + '<dialog><h2 id="nvm-engineering-zoom-title">Zoom</h2></dialog><section><h2 id="章節">Unicode id</h2></section>';
  const html = fixture({ sections: 3 }).replace('<body>', '<body>' + extra);
  const { page, context, errors } = await open({ '/nvm-technology-atlas.html': html }, '/nvm-technology-atlas.html');
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y <= height; y += 400) {
    await page.evaluate(top => window.scrollTo(0, top), y);
    await frames(page);
  }
  await pagehide(page);
  const sent = await beacons(page);
  assert.deepEqual(ofType(sent, 'section_visible').map(event => event.section), ['h2-1', 'sec-1', 'h2-3', 'sec-3']);
  assert.ok(!JSON.stringify(sent).includes('zoom-title') && !JSON.stringify(sent).includes('章節'));
  assert.deepEqual(errors, []);
  await context.close();
});

test('閱讀時間超過一天時以一天上限送出，整批不會被端點拒絕', async () => {
  const { page, context } = await open({ '/': fixture({ sections: 1, sectionHeight: 100 }) }, '/', { clock: true });
  // 每 20 秒一次互動，讓閒置上限不介入；每步快轉 29 秒（每個計時器觸發一次），共約 25 小時。
  await page.evaluate(() => setInterval(() => window.dispatchEvent(new Event('pointermove')), 20_000));
  for (let step = 0; step < 3_100; step += 1) await page.clock.fastForward(29_000);
  await pagehide(page);
  const sent = await beacons(page);
  assert.equal(maxActive(sent), 86_400_000);
  for (const beacon of sent) {
    const { points, env } = recorder();
    assert.equal((await onRequest({ request: post(beacon.body), env })).status, 204);
    assert.ok(points.length > 0);
  }
  await context.close();
});

test('每個 H2 只送一次，含 id 或序號、後補 H2 與 until-found 隱藏區塊', async () => {
  const body = '<div id="later"></div><div id="found" hidden="until-found"><h2 id="hidden-sec">Hidden heading</h2><div style="height:300px"></div></div>';
  const { page, context, errors } = await open({ '/technology-comparison.html': fixture({ sections: 5, body }) }, '/technology-comparison.html');
  const scrollThrough = async () => {
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y <= height; y += 400) {
      await page.evaluate(top => window.scrollTo(0, top), y);
      await frames(page);
    }
  };
  await scrollThrough();
  await page.evaluate(() => {
    const later = document.getElementById('later');
    later.innerHTML = '<h2>Added later</h2><div style="height:600px"></div>';
  });
  await page.waitForTimeout(400);
  await scrollThrough();
  await page.evaluate(() => window.scrollTo(0, 0));
  await frames(page);
  await scrollThrough();
  await pagehide(page);
  let sections = ofType(await beacons(page), 'section_visible').map(event => event.section);
  assert.deepEqual(sections, ['sec-1', 'h2-2', 'sec-3', 'h2-4', 'sec-5', 'h2-6']);
  await page.evaluate(() => { document.getElementById('found').hidden = false; });
  await page.waitForTimeout(400);
  await scrollThrough();
  await pagehide(page);
  const sent = await beacons(page);
  sections = ofType(sent, 'section_visible').map(event => event.section);
  assert.deepEqual(sections, ['sec-1', 'h2-2', 'sec-3', 'h2-4', 'sec-5', 'h2-6', 'hidden-sec']);
  assert.ok(!JSON.stringify(sent).includes('Heading text') && !JSON.stringify(sent).includes('Added later'), '不得送出標題文字');
  assert.deepEqual(errors, []);
  await context.close();
});

test('負載只含允許欄位、瀏覽識別碼只在記憶體且每次載入不同、不使用持久化 API', async () => {
  const { page, context } = await open({ '/memory-evidence.html': fixture() }, '/memory-evidence.html');
  await page.mouse.move(3, 3);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await frames(page);
  await page.evaluate(() => { document.documentElement.dataset.language = 'zh'; window.scrollTo(0, 0); });
  await frames(page);
  await pagehide(page);
  const sent = await beacons(page);
  const ids = new Set(sent.map(beacon => beacon.body.pageview));
  assert.equal(ids.size, 1);
  for (const beacon of sent) {
    assert.deepEqual(Object.keys(beacon.body).sort(), ['events', 'pageview']);
    assert.match(beacon.body.pageview, /^[0-9a-f-]{32,36}$/);
    for (const event of beacon.body.events) {
      assert.deepEqual(Object.keys(event).sort(), EVENT_KEYS[event.name], event.name);
      assert.equal(event.path, '/memory-evidence.html');
    }
  }
  assert.equal(ofType(sent, 'reading_time').at(-1).lang, 'zh', '語言取事件當下的值');
  assert.ok(ofType(sent, 'scroll_depth').every(event => event.lang === 'en'));
  assert.deepEqual(await page.evaluate(() => window.__persist), []);
  assert.deepEqual(await context.cookies(), []);
  await page.reload();
  await pagehide(page);
  const again = await beacons(page);
  assert.ok(again.length && !ids.has(again[0].body.pageview), '重新載入產生新的瀏覽識別碼');
  await context.close();
});

test('事件先排隊：10 秒或 pagehide 才送出，每批最多 50 筆', async () => {
  const timed = await open({ '/iot-mcu-envm.html': fixture({ sections: 1, sectionHeight: 100 }) }, '/iot-mcu-envm.html', { clock: true });
  assert.equal((await beacons(timed.page)).length, 0, '載入後尚未送出');
  await timed.page.clock.runFor(9_000);
  assert.equal((await beacons(timed.page)).length, 0);
  await timed.page.clock.runFor(1_500);
  assert.equal((await beacons(timed.page)).length, 1, '10 秒定時送出');
  await timed.context.close();

  const crowded = await open({ '/nvm-technology-atlas.html': fixture({ sections: 60, sectionHeight: 0 }) }, '/nvm-technology-atlas.html');
  await crowded.page.evaluate(() => { document.querySelectorAll('h2').forEach(h => { h.style.height = '10px'; }); });
  await frames(crowded.page);
  assert.equal((await beacons(crowded.page)).length, 0, 'pagehide 前不送出');
  await pagehide(crowded.page);
  const sent = await beacons(crowded.page);
  assert.ok(sent.length >= 2 && sent.every(beacon => beacon.body.events.length <= 50));
  assert.equal(ofType(sent, 'section_visible').length, 60);
  assert.equal(ofType(sent, 'reading_time').length, 1);
  await crowded.context.close();
});

test('sendBeacon 失敗時改用 keepalive fetch 送到同一端點', async () => {
  const init = 'window.__beaconResult = false; const nativeFetch = window.fetch;'
    + ' window.fetch = function (url, options) { window.__fetchCredentials = options && options.credentials; return nativeFetch.apply(this, arguments); };';
  const { page, context, posted } = await open({ '/': fixture({ sections: 1, sectionHeight: 100 }) }, '/', { init });
  await pagehide(page);
  await page.waitForTimeout(300);
  assert.equal(posted.length, 1);
  assert.equal(posted[0].method, 'POST');
  assert.equal(posted[0].url, `${ORIGIN}/api/reading-events`);
  assert.equal(await page.evaluate(() => window.__fetchCredentials), 'omit');
  assert.deepEqual(JSON.parse(posted[0].body).events.filter(e => e.name === 'scroll_depth').map(e => e.depth), [25, 50, 75, 100]);
  await context.close();
});

test('Do Not Track 與 Global Privacy Control 開啟時完全不追蹤', async () => {
  for (const init of [
    "Object.defineProperty(Navigator.prototype, 'doNotTrack', { configurable: true, get: () => '1' });",
    "Object.defineProperty(Navigator.prototype, 'globalPrivacyControl', { configurable: true, get: () => true });",
  ]) {
    const { page, context, posted } = await open({ '/': fixture({ sections: 1, sectionHeight: 100 }) }, '/', { init });
    await pagehide(page);
    await page.waitForTimeout(100);
    assert.equal((await beacons(page)).length + posted.length, 0, init);
    await context.close();
  }
});

test('路徑正規化：無副檔名、目錄、index.html、子路徑部署與 404', async () => {
  const short = options => fixture({ sections: 1, sectionHeight: 100, ...options });
  const cases = [
    ['/memory-physics', '/memory-physics.html', '/reading-depth.js', `${ORIGIN}/api/reading-events`],
    ['/memory-physics.html?lang=zh#part', '/memory-physics.html', '/reading-depth.js', `${ORIGIN}/api/reading-events`],
    ['/briefing/', '/briefing/', '../reading-depth.js', `${ORIGIN}/api/reading-events`],
    ['/briefing/index.html', '/briefing/', '../reading-depth.js', `${ORIGIN}/api/reading-events`],
    ['/tools/whitepaper-studio/', '/tools/whitepaper-studio/', '../../reading-depth.js', `${ORIGIN}/api/reading-events`],
    ['/index.html', '/', 'reading-depth.js', `${ORIGIN}/api/reading-events`],
    ['/?lang=zh', '/', 'reading-depth.js', `${ORIGIN}/api/reading-events`],
    ['/nvm-knowledge-hub/memory-physics.html', '/memory-physics.html', '/nvm-knowledge-hub/reading-depth.js', `${ORIGIN}/nvm-knowledge-hub/api/reading-events`],
    ['/nvm-knowledge-hub/', '/', '/nvm-knowledge-hub/reading-depth.js', `${ORIGIN}/nvm-knowledge-hub/api/reading-events`],
  ];
  for (const [url, expected, scriptSrc, endpoint] of cases) {
    const pathname = new URL(ORIGIN + url).pathname;
    const { page, context } = await open({ [pathname]: short({ scriptSrc, lang: 'zh' }) }, url);
    await pagehide(page);
    const sent = await beacons(page);
    assert.ok(sent.length, url);
    assert.ok(allEvents(sent).every(event => event.path === expected && event.lang === 'zh'), url);
    assert.equal(sent[0].url, endpoint, url);
    await context.close();
  }
  const notFound = short({ extraHead: '<meta name="robots" content="noindex, nofollow">' });
  const missing = await open({ '*': notFound }, '/no/such/page');
  await pagehide(missing.page);
  assert.ok(allEvents(await beacons(missing.page)).every(event => event.path === '/404.html'));
  await missing.context.close();
  const unknown = await open({ '*': short() }, '/not-a-route.html');
  await pagehide(unknown.page);
  assert.equal((await beacons(unknown.page)).length, 0, '未知頁面不追蹤');
  await unknown.context.close();
});
