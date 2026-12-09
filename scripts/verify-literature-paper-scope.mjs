// literature-paper.js 點擊後只巡檢變動子樹的驗收（v2.8.0）。
// 1. 等價：先切換語言兩次（會整頁巡檢），再點遍頁內按鈕與分頁；之後做一次整頁巡檢不得改到任何元素
//    （與舊版每次點擊重巡整頁的結果一致）。語言切換放在點擊之前，避免它的整頁巡檢掩蓋點擊後的漏巡。
// 2. 成本：把 <html> 的 lang／data-language 寫回相同值不得觸發整頁巡檢；按鈕點擊只在 <html>／<body> 屬性
//    真的改變時才可整頁巡檢，其餘只巡檢變動子樹。以 HubLiteraturePaper.stats 計數判斷。
import fs from 'node:fs';
import path from 'node:path';
import {chromium} from 'playwright';
import {startTestServer} from './test-server.mjs';

const root = path.resolve(import.meta.dirname, '..');
// 可用參數指定頁面（逗號分隔），預設為所有套用文獻底色的根目錄頁。
const pages = process.argv[2] ? process.argv[2].split(',')
  : fs.readdirSync(root).filter(f => f.endsWith('.html') && !/^(index|nvm-technology-atlas(-zh)?|sram-repair|404)\.html$/.test(f));
const server = await startTestServer(root);
const browser = await chromium.launch({headless: true});
const results = [];
for (const file of pages) {
  const context = await browser.newContext({serviceWorkers: 'block', viewport: {width: 1440, height: 900}});
  const page = await context.newPage();
  page.on('dialog', dialog => dialog.dismiss().catch(() => {}));
  page.on('popup', popup => popup.close().catch(() => {}));
  try {
    await page.goto(server.base + file, {waitUntil: 'load', timeout: 120000});
    await page.waitForTimeout(600);
    const r = await page.evaluate(async () => {
      if (!document.body.classList.contains('hub-literature-paper')) return {skipped: true};
      if (!window.HubLiteraturePaper) return {error: 'HubLiteraturePaper 未載入'};
      const settle = ms => new Promise(done => setTimeout(done, ms));
      const snap = () => [...document.querySelectorAll('*')].map(el => (el.getAttribute('style') || '') + '|' + (el.getAttribute('fill') || '') + '|' + (el.getAttribute('stroke') || ''));
      const diff = (a, b) => a.length !== b.length ? -1 : a.reduce((n, v, i) => n + (v !== b[i]), 0);
      const stats = window.HubLiteraturePaper.stats;
      const rootChanges = {count: 0};
      const watcher = new MutationObserver(records => records.forEach(rec => {
        if (rec.oldValue !== rec.target.getAttribute(rec.attributeName)) rootChanges.count++;
      }));
      watcher.observe(document.documentElement, {attributes: true, attributeOldValue: true});
      watcher.observe(document.body, {attributes: true, attributeOldValue: true});
      const elements = document.querySelectorAll('body *').length;
      const toggle = document.getElementById('languageToggle');
      if (toggle) { toggle.click(); await settle(200); toggle.click(); await settle(200); }
      watcher.takeRecords();
      // 同值寫回（例如同語言重新同步）；頁面自身動畫造成的子樹巡檢不計。
      let full = stats.full, scoped = stats.scoped;
      const html = document.documentElement;
      html.setAttribute('lang', html.getAttribute('lang') || 'en');
      html.setAttribute('data-language', html.getAttribute('data-language') || 'en');
      await settle(150);
      const sameValueFull = stats.full - full;
      // 一般點擊（不含語言切換）
      const skip = /export|download|csv|png|svg|copy|print|share|匯出|下載|複製|列印|分享|全螢幕|fullscreen|播放|play/i;
      const targets = [...document.querySelectorAll('main button, main [role="tab"], main summary, .hub-story button')]
        .filter(el => el.id !== 'languageToggle' && !skip.test(el.textContent + ' ' + (el.getAttribute('aria-label') || '') + ' ' + el.id + ' ' + el.className));
      const picked = targets.filter((_, i) => i % Math.max(1, Math.floor(targets.length / 40)) === 0).slice(0, 40);
      let unexpectedFull = 0, scopedLifts = 0;
      for (const el of picked) {
        full = stats.full; scoped = stats.scoped; rootChanges.count = 0;
        try { el.click(); } catch {}
        await settle(120);
        watcher.takeRecords().forEach(rec => { if (rec.oldValue !== rec.target.getAttribute(rec.attributeName)) rootChanges.count++; });
        if (stats.full > full && rootChanges.count === 0) unexpectedFull++;
        scopedLifts += stats.scoped - scoped;
      }
      watcher.disconnect();
      await settle(600);
      const nodes = [...document.querySelectorAll('*')];
      const before = snap();
      window.HubLiteraturePaper.lift();
      const now = snap();
      const after = diff(before, now);
      // 失敗時列出前 5 個仍被整頁巡檢改到的元素，方便定位漏巡的變動來源。
      const missed = [];
      before.forEach((value, i) => {
        if (value === now[i] || missed.length >= 5) return;
        const el = nodes[i];
        missed.push({tag: el.tagName, id: el.id, cls: String(el.getAttribute('class') || '').slice(0, 50), parent: (el.parentElement?.getAttribute('class') || el.parentElement?.tagName || '').slice(0, 40), before: value.slice(0, 100), after: now[i].slice(0, 100)});
      });
      return {elements, clicks: picked.length, sameValueFull, unexpectedFull, scopedLifts, after, missed};
    });
    const passed = Boolean(r.skipped) || (!r.error && r.after === 0 && r.sameValueFull === 0 && r.unexpectedFull === 0);
    results.push({page: file, passed, ...r});
  } catch (error) {
    results.push({page: file, passed: false, error: String(error?.message || error).slice(0, 200)});
  }
  await context.close();
}
await browser.close();
await server.close();
for (const r of results) console.log(`${r.passed ? '通過' : '失敗'} ${r.page} ${JSON.stringify(r)}`);
const failed = results.filter(r => !r.passed);
console.log(`文獻頁巡檢範圍：${results.length - failed.length}/${results.length} 通過`);
process.exit(failed.length ? 1 : 0);
