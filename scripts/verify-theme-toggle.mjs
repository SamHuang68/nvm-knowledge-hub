// 日／夜（護眼）模式驗收（v2.8.0）。夜間仍是淡色系（規則 0003），只加視窗覆蓋層，不改元素計算色彩。
// 每頁檢查：
// 1. 預設跟隨系統：prefers-color-scheme 為 light 時是日間，dark 時是夜間；按鈕 aria-pressed 一致。
// 2. 點擊切換後記住選擇（重新載入仍是同一模式），且選擇優先於系統偏好。
// 3. 夜間只多覆蓋層：body 與頁首計算底色、文字色與日間相同；覆蓋層不攔截點擊（pointer-events:none）。
// 4. 按鈕標籤隨語言切換，且不被其他腳本覆寫（與 title 相同）；文獻頁切換日／夜不觸發整頁巡檢（HubLiteraturePaper.stats.full 不變）。
// 5. 版面：17 頁 × 中英 × 7 種寬度，按鈕可見、不超出視窗、不與頁首其他控制項重疊。
import path from 'node:path';
import {chromium} from 'playwright';
import {startTestServer} from './test-server.mjs';

const root = path.resolve(import.meta.dirname, '..');
const pages = process.argv[2] ? process.argv[2].split(',') : ['index.html', 'nvm-technology-atlas.html', 'nvm-technology-atlas-zh.html', 'nvm-patent-maps.html', 'nvm-patent-maps-zh.html',
  'whitepaper/index.html', 'briefing/index.html', 'technology-comparison.html', 'memory-physics.html', 'sram-repair.html', '404.html', 'iot-mcu-envm.html', 'secure-storage.html'];
const server = await startTestServer(root);
const browser = await chromium.launch({headless: true});
const failures = [];
const state = page => page.evaluate(() => {
  const b = document.getElementById('themeToggle');
  const header = b?.closest('header');
  const colors = el => el && [getComputedStyle(el).backgroundColor, getComputedStyle(el).color].join(' ');
  const overlay = getComputedStyle(document.documentElement, '::after');
  return {theme: document.documentElement.dataset.theme, pressed: b?.getAttribute('aria-pressed'), label: b?.getAttribute('aria-label'), title: b?.title,
    body: colors(document.body), header: colors(header), overlay: overlay.content !== 'none' && overlay.display !== 'none',
    overlayPointer: overlay.pointerEvents, fullScans: window.HubLiteraturePaper?.stats.full ?? null};
});
for (const file of pages) {
  const fail = message => failures.push(`${file}：${message}`);
  for (const scheme of ['light', 'dark']) {
    const context = await browser.newContext({serviceWorkers: 'block', viewport: {width: 1280, height: 800}, colorScheme: scheme});
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(server.base + file, {waitUntil: 'load', timeout: 120000});
    await page.waitForTimeout(400);
    const first = await state(page);
    const expected = scheme === 'dark' ? 'night' : 'day';
    if (first.theme !== expected) fail(`系統偏好 ${scheme} 時應為 ${expected}，實際 ${first.theme}`);
    if (first.pressed !== String(expected === 'night')) fail(`系統偏好 ${scheme} 時 aria-pressed=${first.pressed}`);
    if (first.label !== first.title) fail(`按鈕標籤被覆寫：${first.label}（應為 ${first.title}）`);
    if (first.overlay !== (expected === 'night')) fail(`${expected} 覆蓋層狀態錯誤`);
    if (scheme === 'light') {
      await page.click('#themeToggle');
      await page.waitForTimeout(200);
      const night = await state(page);
      if (night.theme !== 'night' || night.pressed !== 'true' || !night.overlay) fail(`點擊後未進入夜間：${JSON.stringify(night)}`);
      if (night.overlayPointer !== 'none') fail(`覆蓋層會攔截點擊：pointer-events=${night.overlayPointer}`);
      if (night.body !== first.body || night.header !== first.header) fail(`夜間改到元素計算色彩：${first.body}/${first.header} → ${night.body}/${night.header}`);
      if (first.fullScans !== null && night.fullScans !== first.fullScans) fail(`切換日／夜觸發整頁巡檢 ${first.fullScans} → ${night.fullScans}`);
      // 頁首按鈕在覆蓋層下仍可點（覆蓋層不擋點擊）：再點一次回到日間。
      await page.reload({waitUntil: 'load'});
      await page.waitForTimeout(300);
      const reloaded = await state(page);
      if (reloaded.theme !== 'night') fail(`重新載入後未記住夜間：${reloaded.theme}`);
      await page.click('#languageToggle');
      await page.waitForTimeout(200);
      const switched = await state(page);
      if (switched.label === reloaded.label) fail(`切換語言後按鈕標籤未改變：${switched.label}`);
      await page.click('#themeToggle');
      await page.waitForTimeout(200);
      const day = await state(page);
      if (day.theme !== 'day' || day.pressed !== 'false' || day.overlay) fail(`再點擊未回到日間：${JSON.stringify(day)}`);
    } else {
      // 系統為深色但使用者選了日間：選擇優先。
      await page.click('#themeToggle');
      const chosen = await state(page);
      if (chosen.theme !== 'day' || chosen.pressed !== 'false') fail(`系統深色時點擊後按鈕狀態不符：${chosen.theme}／aria-pressed=${chosen.pressed}`);
      await page.reload({waitUntil: 'load'});
      await page.waitForTimeout(300);
      const kept = await state(page);
      if (kept.theme !== 'day') fail(`使用者選日間後，系統深色偏好不應覆蓋：${kept.theme}`);
    }
    if (errors.length) fail(`頁面錯誤：${errors.join(' | ').slice(0, 300)}`);
    await context.close();
  }
}
// 5. 版面：所有含按鈕的頁面 × 中英 × 常見寬度，按鈕在視窗內、可見，且不與頁首其他按鈕或連結重疊。
const layoutPages = process.argv[2] ? pages : [...new Set([...pages, 'ai-nvm-opportunities.html', 'automotive-nvm.html',
  'memory-evidence.html', 'oip-secure-storage.html', 'security-assurance.html', 'specialty-nvm.html'])];
for (const file of layoutPages) for (const language of ['en', 'zh']) for (const width of [320, 360, 390, 768, 1024, 1280, 1440]) {
  const context = await browser.newContext({serviceWorkers: 'block', viewport: {width, height: 800}});
  await context.addInitScript(value => { try { localStorage.setItem('nvm-hub-language', value); } catch {} }, language);
  const page = await context.newPage();
  await page.goto(server.base + file, {waitUntil: 'load', timeout: 120000});
  await page.waitForTimeout(250);
  const problem = await page.evaluate(() => {
    const button = document.getElementById('themeToggle');
    const r = button.getBoundingClientRect();
    if (!r.width || getComputedStyle(button).visibility === 'hidden') return '按鈕不可見';
    if (r.left < -0.5 || r.right > innerWidth + 0.5) return `按鈕超出視窗（${Math.round(r.left)}–${Math.round(r.right)}）`;
    const header = button.closest('header') || document.body;
    for (const other of header.querySelectorAll('button, a, input, select')) {
      if (other === button || button.contains(other) || other.contains(button)) continue;
      const o = other.getBoundingClientRect();
      if (!o.width || !o.height || getComputedStyle(other).visibility === 'hidden') continue;
      const overlapX = Math.min(r.right, o.right) - Math.max(r.left, o.left);
      const overlapY = Math.min(r.bottom, o.bottom) - Math.max(r.top, o.top);
      if (overlapX > 1 && overlapY > 1) return `與 ${other.id || other.className || other.tagName} 重疊`;
    }
    return '';
  });
  if (problem) failures.push(`${file}（${language}，${width} 寬）：${problem}`);
  await context.close();
}

await browser.close();
await server.close();
if (failures.length) {
  console.error(`日／夜模式驗收失敗（${failures.length} 項）：\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
console.log(`日／夜模式驗收通過：${pages.length} 頁 × 系統淺色／深色；版面 ${layoutPages.length} 頁 × 中英 × 7 種寬度。`);
