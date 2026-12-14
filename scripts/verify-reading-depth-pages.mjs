// 閱讀深度基準實頁驗收：18 個公開頁面各載入 reading-depth.js 一次、捲動後送出正確路徑與語言的事件、
// 不產生與本腳本相關的錯誤，且與擋下本腳本的同頁比較版面不變。另驗語言轉址、頁內切換語言與 service worker 控制下的送出。
// 攔下的請求以瀏覽器實際帶的 Origin 與 Content-Type 交給 functions/api/reading-events.js，確認 sendBeacon 與 keepalive fetch 都得到 204。
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { startTestServer } from './test-server.mjs';
import { onRequest } from '../functions/api/reading-events.js';

const root = path.resolve(import.meta.dirname, '..');
const { pages } = JSON.parse(fs.readFileSync(path.join(root, 'data/public-routes.json'), 'utf8'));
const canonical = file => file === 'index.html' ? '/' : file.endsWith('/index.html') ? '/' + file.slice(0, -10) : '/' + file;
const results = [];
const note = (passed, label, detail = {}) => results.push({ passed: Boolean(passed), label, ...detail });

const server = await startTestServer(root);
const browser = await chromium.launch({ headless: true });

async function load(url, { block = false, serviceWorkers = 'block', init = '' } = {}) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers });
  const page = await context.newPage();
  const posted = [];
  const scripts = [];
  const errors = [];
  page.on('pageerror', error => errors.push(String(error.stack || error.message)));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text() + ' @ ' + (message.location()?.url || '')); });
  page.on('request', request => { if (/\/reading-depth\.js(?:\?|$)/.test(request.url())) scripts.push(request.url()); });
  if (init) await context.addInitScript(init);
  await context.route('**/api/reading-events', async route => {
    const request = route.request();
    const headers = request.headers();
    const forwarded = { 'Content-Type': headers['content-type'] || '' };
    if (headers.origin) forwarded.Origin = headers.origin;
    const response = await onRequest({ request: new Request(request.url(), { method: request.method(), body: request.postData(), headers: forwarded }), env: {} });
    posted.push({ method: request.method(), url: request.url(), body: request.postData(), origin: headers.origin || null, status: response.status });
    return route.fulfill({ status: response.status });
  });
  if (block) await context.route('**/reading-depth.js*', route => route.abort());
  await page.goto(server.base + url, { waitUntil: 'load' });
  await page.waitForTimeout(600);
  return { context, page, posted, scripts, errors };
}
const layout = page => page.evaluate(() => ({
  height: document.documentElement.scrollHeight,
  headings: [...document.querySelectorAll('h1, h2')].slice(0, 12).map(h => { const r = h.getBoundingClientRect(); return [Math.round(r.top + scrollY), Math.round(r.left), Math.round(r.width)]; }),
}));
// technology-comparison 等頁在擋下或載入本腳本時都會出現 ±1px 的載入間差異，比較時容許 2px。
const sameLayout = (a, b) => Math.abs(a.height - b.height) <= 2 && a.headings.length === b.headings.length
  && a.headings.every((box, i) => box.every((value, j) => Math.abs(value - b.headings[i][j]) <= 2));
async function scrollThrough(page) {
  for (let round = 0; round < 4; round += 1) {
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    const step = Math.max(900, Math.ceil(height / 30));
    for (let y = 0; y <= height; y += step) {
      await page.evaluate(top => window.scrollTo(0, top), y);
      await page.waitForTimeout(40);
    }
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(300);
    if (await page.evaluate(h => document.documentElement.scrollHeight === h, height)) break;
  }
}
const pagehide = page => page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: false })));
const events = posted => posted.flatMap(item => JSON.parse(item.body).events);
const ownErrors = errors => errors.filter(text => /reading-depth|reading-events/.test(text));

try {
  for (const file of pages) {
    const language = file === 'nvm-technology-atlas-zh.html' ? 'zh' : 'en';
    const url = file + (language === 'zh' ? '?lang=zh' : '');
    const control = await load(url, { block: true });
    const before = await layout(control.page);
    await control.context.close();
    const run = await load(url);
    // tools/whitepaper-studio/ 是轉址到 whitepaper/ 的入口：事件記在最終頁，每份文件各請求一次腳本。
    const final = decodeURIComponent(new URL(run.page.url()).pathname).slice(1);
    const redirected = final !== file;
    const expected = canonical(final);
    const after = await layout(run.page);
    const loaded = await run.page.evaluate(() => ({ tags: document.querySelectorAll('script[data-hub-reading-depth]').length, flag: window.__NVM_READING_DEPTH === true }));
    await scrollThrough(run.page);
    await pagehide(run.page);
    await run.page.waitForTimeout(400);
    const sent = events(run.posted);
    const sections = sent.filter(e => e.name === 'section_visible').length;
    const h2 = await run.page.evaluate(() => [...document.getElementsByTagName('h2')].filter(h => !h.closest('dialog') && !h.classList.contains('sr-only')).length);
    note(loaded.tags === 1 && loaded.flag && run.scripts.length === (redirected ? 2 : 1), `${file}：reading-depth.js 每份文件載入一次`, { ...loaded, requests: run.scripts.length, final });
    note(run.posted.length > 0 && run.posted.every(p => p.method === 'POST' && new URL(p.url).pathname === '/api/reading-events'), `${file}：POST 到 /api/reading-events`, { requests: run.posted.length });
    note(run.posted.every(p => p.origin === new URL(server.base).origin && p.status === 204), `${file}：帶同源 Origin，端點回 204`, { origins: [...new Set(run.posted.map(p => p.origin))], statuses: [...new Set(run.posted.map(p => p.status))] });
    note(sent.length > 0 && sent.every(e => e.path === expected && e.lang === language), `${file}：路徑 ${expected}、語言 ${language}`, { paths: [...new Set(sent.map(e => e.path + ':' + e.lang))] });
    note(sent.filter(e => e.name === 'scroll_depth').map(e => e.depth).join() === '25,50,75,100', `${file}：四個深度門檻各一次`, { depths: sent.filter(e => e.name === 'scroll_depth').map(e => e.depth) });
    note(h2 === 0 || sections > 0, `${file}：章節事件`, { h2, sections });
    note(sent.some(e => e.name === 'reading_time'), `${file}：pagehide 送出閱讀時間`);
    note(ownErrors(run.errors).length === 0, `${file}：無本腳本相關錯誤`, { errors: ownErrors(run.errors), otherErrors: run.errors.length });
    note(sameLayout(before, after), `${file}：版面與擋下本腳本時相同（容差 2px）`, { before: before.height, after: after.height });
    await run.context.close();
  }

  // sendBeacon 不可用時改走 keepalive fetch（credentials: 'omit'）：同樣帶 Origin 且端點回 204。
  const fallback = await load('memory-physics.html', { init: "Object.defineProperty(Navigator.prototype, 'sendBeacon', { configurable: true, value: () => false });" });
  await pagehide(fallback.page);
  await fallback.page.waitForTimeout(400);
  note(fallback.posted.length > 0 && fallback.posted.every(p => p.origin === new URL(server.base).origin && p.status === 204), 'keepalive fetch 後備：帶 Origin，端點回 204', { requests: fallback.posted.length, statuses: fallback.posted.map(p => p.status) });
  await fallback.context.close();

  // 中文全景頁在偏好為英文時轉址：只在最終頁追蹤。
  const routed = await load('nvm-technology-atlas-zh.html');
  await pagehide(routed.page);
  await routed.page.waitForTimeout(300);
  const routedEvents = events(routed.posted);
  note(routed.page.url().includes('nvm-technology-atlas.html') && routed.scripts.length === 1 && routedEvents.length > 0
    && routedEvents.every(e => e.path === '/nvm-technology-atlas.html' && e.lang === 'en'), '語言轉址：只在最終頁載入並記錄', { url: routed.page.url(), requests: routed.scripts.length });
  await routed.context.close();

  // 頁內切換語言：之後的事件帶新語言。
  const switched = await load('memory-physics.html');
  await switched.page.evaluate(() => window.HubLanguage.set('zh'));
  await scrollThrough(switched.page);
  await pagehide(switched.page);
  await switched.page.waitForTimeout(300);
  const switchedEvents = events(switched.posted);
  note(switchedEvents.some(e => e.lang === 'zh') && switchedEvents.filter(e => e.name === 'reading_time').at(-1)?.lang === 'zh', '頁內切換語言後事件帶 zh');
  await switched.context.close();

  // service worker 控制頁面時，POST 仍直接送到網路。
  const controlled = await load('briefing/index.html', { serviceWorkers: 'allow' });
  await controlled.page.evaluate(() => navigator.serviceWorker.ready);
  await controlled.page.reload({ waitUntil: 'load' });
  await controlled.page.waitForTimeout(600);
  const hasController = await controlled.page.evaluate(() => Boolean(navigator.serviceWorker.controller));
  controlled.posted.length = 0;
  await pagehide(controlled.page);
  await controlled.page.waitForTimeout(400);
  note(hasController && controlled.posted.length > 0 && events(controlled.posted).every(e => e.path === '/briefing/')
    && controlled.posted.every(p => p.status === 204), 'service worker 控制下仍送出 /briefing/ 事件，端點回 204', { hasController, requests: controlled.posted.length });
  await controlled.context.close();
} finally {
  await browser.close();
  await server.close();
}

const otherErrors = results.filter(result => result.otherErrors).map(result => `${result.label.split('：')[0]} ${result.otherErrors}`);
console.log('既有主控台錯誤（與本腳本無關，僅供參考）：' + (otherErrors.join('、') || '無'));
const failed = results.filter(result => !result.passed);
for (const result of failed) console.error('未通過：' + JSON.stringify(result));
console.log(`${failed.length ? '未通過' : '通過'}：閱讀深度實頁驗收 ${results.length - failed.length}/${results.length}`);
if (failed.length) process.exitCode = 1;
