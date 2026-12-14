// 選項比較選單（hub-pick.js）驗收：凡是帶 data-hub-pick 的根目錄頁面，在 1440／390 寬、中英文各載入一次。
// 每組：載入後只顯示一項；逐一點選單按鈕都只顯示該項，項目內圖與畫布有寬度、圖解文字沒有描邊；
// 「全部展開」還原全部項目；整頁沒有水平溢出、沒有頁面錯誤。另驗兩個落在未選項目內的深層連結會切換並對齊。
import fs from 'node:fs';
import path from 'node:path';
import {chromium} from 'playwright';
import {startTestServer} from './test-server.mjs';

const root = path.resolve(import.meta.dirname, '..');
const pages = fs.readdirSync(root).filter(f => f.endsWith('.html') && fs.readFileSync(path.join(root, f), 'utf8').includes(' data-hub-pick')).map(f => f.replace('.html', ''));
if (pages.length < 7) throw new Error(`帶 data-hub-pick 的頁面只剩 ${pages.length} 個，預期至少 7 個`);
const server = await startTestServer(root);
const base = server.base;
const browser = await chromium.launch();
let fail = 0;
for (const page of pages) for (const [w, h] of [[1440, 900], [390, 844]]) for (const lang of ['zh', 'en']) {
  const ctx = await browser.newContext({viewport: {width: w, height: h}, serviceWorkers: 'block'});
  const p = await ctx.newPage(); const errors = [];
  p.on('pageerror', e => errors.push(String(e).slice(0, 120)));
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 120)); });
  await p.goto(`${base}${page}.html?lang=${lang}`, {waitUntil: 'load', timeout: 60000});
  await p.waitForTimeout(1500);
  const r = await p.evaluate(async () => {
    const res = [];
    for (const g of document.querySelectorAll('[data-hub-pick]')) {
      const items = [...g.children].filter(c => c.hasAttribute('data-pick-item'));
      const tabs = [...g.querySelectorAll(':scope > .hub-pick-head .hub-pick-tab')];
      const vis = () => items.filter(i => i.getBoundingClientRect().height > 0).length;
      const e = {sel: (g.className || g.parentElement.id).toString().slice(0, 30), n: items.length, ready: g.classList.contains('hub-pick-ready'), tabs: tabs.length, v0: vis(), bad: []};
      if (g.hasAttribute('hidden')) e.groupHiddenAttr = true;
      e.headH = Math.round(g.querySelector('.hub-pick-head')?.getBoundingClientRect().height || 0);
      if (e.headH < 40) e.bad.push('head');
      tabs.forEach((t, i) => {
        t.click();
        if (vis() !== 1 || items[i].getBoundingClientRect().height < 50) e.bad.push('tab' + i);
        if (!t.innerText.trim()) e.bad.push('empty' + i);
        for (const m of items[i].querySelectorAll('svg,canvas,img')) { const b = m.getBoundingClientRect(); if (b.width === 0 && m.offsetParent) e.bad.push('zero-media' + i); }
        for (const tx of items[i].querySelectorAll('svg[viewBox] text')) { if (tx.closest('svg').viewBox.baseVal.width >= 300 && getComputedStyle(tx).stroke !== 'none') { e.bad.push('stroke' + i); break; } }
      });
      const all = g.querySelector('.hub-pick-all');
      all.click(); if (vis() !== items.length) e.bad.push('all');
      all.click(); tabs[0].click();
      res.push(e);
    }
    return {res, overflow: document.documentElement.scrollWidth > innerWidth + 1, H: document.documentElement.scrollHeight};
  });
  const bad = r.overflow || errors.length || r.res.some(e => !e.ready || e.v0 !== 1 || e.bad.length || e.tabs !== e.n);
  if (bad) fail++;
  console.log(`${bad ? 'FAIL' : 'ok  '} ${page} ${w} ${lang} H=${r.H} groups=${r.res.length}` + (bad ? ' ' + JSON.stringify({r, errors}) : ' heads=' + r.res.map(e => e.headH).join('/')));
  await ctx.close();
}
{
  const ctx = await browser.newContext({viewport: {width: 1440, height: 900}, serviceWorkers: 'block'});
  const p = await ctx.newPage();
  for (const u of ['ai-nvm-opportunities.html?lang=zh#hbm4-bonding-power-evidence', 'technology-comparison.html?lang=zh#foundry-samsung']) {
    await p.goto(base + u, {waitUntil: 'load', timeout: 60000});
    await p.waitForTimeout(4000);
    const top = await p.evaluate(() => Math.round(document.getElementById(location.hash.slice(1)).getBoundingClientRect().top));
    const ok = top > -50 && top < 400; if (!ok) fail++;
    console.log(`${ok ? 'ok  ' : 'FAIL'} deep-link ${u} top=${top}`);
  }
  await ctx.close();
}
await browser.close();
await server.close();
console.log(fail ? `失敗：${fail} 項` : `通過：${pages.length} 個頁面 × 2 寬度 × 2 語言與 2 個深層連結`);
process.exit(fail ? 1 : 0);
