// 專利地圖獨立成頁（v2.16.0）的行為檢查：舊連結轉址、跨頁章節切換、上一頁與重新整理的閱讀位置、語言切換與搜尋連結。
// 用法：node scripts/verify-patent-page-split.mjs [--engine=chromium|firefox|webkit]；設定 NVM_QA_BASE 時改驗該網址。
import path from 'node:path';
import playwright from 'playwright';
import {startTestServer} from './test-server.mjs';

const root = path.resolve(import.meta.dirname, '..');
const engine = process.argv.find(arg => arg.startsWith('--engine='))?.split('=')[1] || 'chromium';
const ATLAS = 'nvm-technology-atlas-zh.html', PATENTS = 'nvm-patent-maps-zh.html';
const base = process.env.NVM_QA_BASE, server = base ? {base, close() {}} : await startTestServer(root);
const browser = await playwright[engine].launch();
const results = [];
const note = (passed, label, detail) => results.push({passed: Boolean(passed), label, ...(!passed && {detail})});

async function scenario(name, run, viewport = {width: 1280, height: 800}) {
  const context = await browser.newContext({viewport, serviceWorkers: 'block', locale: 'zh-TW'});
  await context.route('**/*', route => new URL(route.request().url()).origin === new URL(server.base).origin ? route.continue() : route.abort());
  const page = await context.newPage(), errors = [];
  page.setDefaultTimeout(20000);
  page.on('pageerror', error => errors.push(error.message));
  try { await run(page); } catch (error) { note(false, `${name}：中途停止`, error.message.slice(0, 400)); }
  note(!errors.length, `${name}：沒有頁面錯誤`, errors);
  await context.close();
}
const ready = async page => {
  await page.waitForFunction(() => document.readyState === 'complete' && document.querySelector('.nvm-reading-position')?.dataset.chapterReady === '');
  await page.waitForTimeout(800);
};
const open = async (page, url) => { await page.goto(server.base + url, {waitUntil: 'load', timeout: 60000}); await ready(page); };
// 正式站會去掉 .html，檔名比對兩種寫法都接受。
const arrive = async (page, file, hash) => {
  await page.waitForURL(url => url.pathname.split('/').pop().replace(/\.html$/, '') === file.replace(/\.html$/, '') && (hash === undefined || url.hash === hash), {timeout: 60000});
  await ready(page);
};
const scrollTo = async (page, top) => { await page.evaluate(top => window.scrollTo({top, behavior: 'instant'}), top); await page.waitForTimeout(800); };
const scrollTop = page => page.evaluate(() => Math.round(scrollY));
const chapter = page => page.evaluate(() => [document.querySelector('.nvm-reading-position label').textContent, document.querySelector('#nvm-current-chapter').value].join('|'));
const near = (a, b) => Math.abs(a - b) < 3;

await Promise.all([
  scenario('技術全景重新整理', async page => {
    for (const url of [`${ATLAS}#topic-nor`, ATLAS]) {
      await open(page, url);
      await scrollTo(page, await page.evaluate(() => Math.min(3000, document.documentElement.scrollHeight - innerHeight - 50)));
      const before = await scrollTop(page);
      await page.reload({waitUntil: 'load'}); await ready(page);
      const after = await scrollTop(page);
      note(before > 200 && near(before, after), `重新整理停在原處（${url}）`, {before, after});
    }
  }),
  scenario('專利地圖重新整理', async page => {
    await open(page, PATENTS);
    note(await page.evaluate(() => scrollY === 0 && document.querySelectorAll('#patent-maps [data-map-fold][open]').length === 0), '直接開啟時從頁首開始、案卷收合');
    await page.evaluate(() => { const vendor = document.querySelector('#vendor-ememory'); vendor.querySelector('details').open = true; vendor.scrollIntoView(); window.scrollBy({top: 1500, behavior: 'instant'}); });
    await page.waitForTimeout(800);
    const before = await scrollTop(page);
    await page.reload({waitUntil: 'load'}); await ready(page);
    const after = await scrollTop(page);
    note(before >= 1500 && near(before, after) && await page.evaluate(() => document.querySelector('#vendor-ememory details').open), '重新整理保留展開狀態與位置', {before, after});
  }),
  scenario('舊連結', async page => {
    await open(page, PATENTS);
    const record = await page.evaluate(() => document.querySelector('[data-map-record]').id);
    for (const [url, file, company] of [[`${ATLAS}#patent-maps`, PATENTS], [`${ATLAS}#${record}`, PATENTS], [`${ATLAS}?pm_company=ymc#nvm-map-heading`, PATENTS, 'ymc'], ['nvm-technology-atlas.html?lang=en#vendor-sst', 'nvm-patent-maps.html']]) {
      await page.goto(server.base + url); await arrive(page, file);
      const hash = url.slice(url.indexOf('#'));
      const landed = await page.evaluate(id => ({hash: location.hash, top: document.getElementById(id).getBoundingClientRect().top, company: document.querySelector('#nvm-map-company').value}), decodeURIComponent(hash.slice(1)));
      // 專利卡片上方保留頁首、章節列與廠商標題，上限與拆頁前相同。
      note(landed.hash === hash && landed.top >= 0 && landed.top < 345 && landed.company === (company || ''), `舊連結帶到新頁的同一處（${url}）`, landed);
    }
    await open(page, ATLAS);
    await page.evaluate(() => { location.hash = 'vendor-floadia'; });
    await arrive(page, PATENTS);
    note(new URL(page.url()).hash === '#vendor-floadia', '停在技術全景時改用舊錨點也會到新頁', page.url());
  }),
  scenario('跨頁章節', async page => {
    await open(page, `${ATLAS}#ip-lineage`);
    note(await chapter(page) === '章節 3/61|ip-lineage', '章節數包含兩頁', await chapter(page));
    await scrollTo(page, 900);
    // 以腳本點擊，避免測試工具先捲動頁面而改變要還原的位置。
    await page.evaluate(() => document.querySelector('[data-chapter-next]').click());
    await arrive(page, PATENTS, '#patent-maps');
    note(await chapter(page) === '章節 4/61|patent-maps', '下一章到專利地圖頁', await chapter(page));
    await page.goBack({waitUntil: 'load'}); await ready(page);
    note(near(await scrollTop(page), 900) && (await chapter(page)).endsWith('|ip-lineage'), '上一頁回到原位置，選單停在原章節', [await scrollTop(page), await chapter(page)]);
    await page.goForward({waitUntil: 'load'}); await ready(page);
    await page.locator('[data-chapter-next]').click(); await arrive(page, ATLAS);
    note((await chapter(page)).startsWith('章節 5/61|'), '專利地圖的下一章回到技術全景', await chapter(page));
    await page.locator('#nvm-current-chapter').selectOption('patent-maps'); await arrive(page, PATENTS, '#patent-maps');
    await page.locator('#nvm-contents a[href$="#glossary"]').click(); await arrive(page, ATLAS, '#glossary');
    note(true, '章節選單與側欄都能跨頁');
  }),
  scenario('語言與搜尋', async page => {
    await open(page, `${PATENTS}?pm_company=ymc#vendor-ymc`);
    await page.locator('#languageToggle').click(); await arrive(page, 'nvm-patent-maps.html');
    const state = await page.evaluate(() => ({company: document.querySelector('#nvm-map-company').value, hash: location.hash, lang: document.documentElement.lang}));
    note(state.company === 'ymc' && state.hash === '#vendor-ymc' && state.lang === 'en', '切換語言保留篩選與錨點', state);
    await page.locator('#searchTrigger').click(); await page.locator('#searchOverlay input').fill('Floadia');
    const link = page.locator('#searchOverlay a.search-result-item[href$="nvm-patent-maps.html#vendor-floadia"]');
    await link.first().waitFor();
    note(await link.count() === 1, '搜尋結果直接指向專利地圖頁');
  }),
  scenario('一般頁面重新整理', async page => {
    // WebKit 會在頁面腳本補進圖解之前還原捲動位置；這兩頁在 v2.15.0 正式站實測分別偏移 859 與 633 px。
    for (const url of ['technology-comparison.html?lang=zh', 'secure-storage.html?lang=zh']) {
      await page.goto(server.base + url, {waitUntil: 'load'}); await page.waitForTimeout(1200);
      await scrollTo(page, 4000);
      const text = () => page.evaluate(() => {
        const node = [...document.querySelectorAll('body *')].find(item => { const box = item.getBoundingClientRect(); return !item.children.length && item.textContent.trim().length > 3 && box.height > 0 && box.top >= 120 && box.top < 700; });
        return [node?.textContent.trim().slice(0, 24), Math.round(node?.getBoundingClientRect().top)].join('|');
      });
      const before = await text();
      await page.reload({waitUntil: 'load'}); await page.waitForTimeout(1500);
      note(before === await text() && !before.startsWith('|'), `重新整理後畫面上是同一段文字（${url}）`, {before, after: await text()});
    }
  }, {width: 390, height: 844})
]);
await browser.close();
await server.close();
const failed = results.filter(result => !result.passed);
console.log(JSON.stringify({engine, passed: results.length - failed.length, total: results.length, failed}, null, 2));
process.exitCode = failed.length ? 1 : 0;
