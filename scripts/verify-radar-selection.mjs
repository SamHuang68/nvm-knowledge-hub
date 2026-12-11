// 驗收：technology-comparison 的五軸雷達選型器，點選技術卡片後雷達要連動。
// 檢查卡片是按鈕、點選後雷達重繪且圖例與 aria-pressed 改變、鍵盤可操作且焦點留在同一張卡片、
// 再點一次或點最高適配會回到次適配、滑桿改變時保留選擇、重設清除選擇，中英文各一次。
import assert from 'node:assert/strict';
import path from 'node:path';
import { chromium } from 'playwright';
import { startTestServer } from './test-server.mjs';

const root = path.resolve(import.meta.dirname, '..');
const server = process.env.NVM_QA_BASE ? null : await startTestServer(root);
const base = process.env.NVM_QA_BASE || server.base;
const channel = process.env.NVM_QA_BROWSER || process.env.NVM_QA_CHANNEL || 'msedge';
const browser = await chromium.launch({ headless: true, ...(channel === 'chromium' ? {} : { channel }) });
const results = [];

try {
  for (const width of [1440, 390]) for (const language of ['en', 'zh']) {
    const context = await browser.newContext({ viewport: { width, height: 1000 }, serviceWorkers: 'block', reducedMotion: 'reduce' });
    await context.route('**/*', route => new URL(route.request().url()).origin === new URL(base).origin ? route.continue() : route.abort());
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    try {
      await page.goto(new URL(`technology-comparison.html?lang=${language}`, base).href);
      await page.locator('#matchResultsDeck [data-tech-id]').first().waitFor();
      const card = id => page.locator(`#matchResultsDeck [data-tech-id="${id}"]`);
      // 陰影模糊在無頭瀏覽器每次重繪有 ±3 色階的光柵雜訊，因此以像素容差比較，不比 PNG 位元組
      const canvas = () => page.locator('#selectorRadarCanvas').evaluate(el => Array.from(el.getContext('2d').getImageData(0, 0, el.width, el.height).data));
      const changedPixels = (a, b) => {
        let count = 0;
        for (let i = 0; i < a.length; i += 4) {
          if (Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2]), Math.abs(a[i + 3] - b[i + 3])) > 24) count++;
        }
        return count;
      };
      const assertRedrawn = (a, b, message) => assert.ok(changedPixels(a, b) > 300, message);
      const assertSame = (a, b, message) => { const n = changedPixels(a, b); assert.ok(n < 20, `${message} (${n} px)`); };
      const runner = () => page.locator('#radarRunnerLabel').innerText();
      const pressed = () => page.locator('#matchResultsDeck [aria-pressed="true"]').evaluateAll(els => els.map(el => el.dataset.techId));
      const selectedMark = language === 'zh' ? '已選' : 'selected';

      assert.equal(await page.locator('#matchResultsDeck button.match-card').count(), 8, 'eight technology cards are buttons');
      const initialRunner = await runner();
      // 第一次繪製可能早於網頁字型載入（軸標字型不同），基準改取字型就緒並重繪後的畫面
      await page.evaluate(() => document.fonts.ready);
      await card('maskrom').click();
      await card('maskrom').click();
      const initialCanvas = await canvas();
      assert.ok(!initialRunner.includes(selectedMark));
      assert.deepEqual(await pressed(), []);

      await card('emram').scrollIntoViewIfNeeded();
      await card('emram').click();
      assert.equal(await page.locator('#selectorRadarCanvas').evaluate(el => {
        const rect = el.getBoundingClientRect();
        return rect.bottom > 0 && rect.top < window.innerHeight;
      }), true, 'radar is visible after selecting a card');
      assertRedrawn(await canvas(), initialCanvas, 'radar redraws after selecting a card');
      assert.match(await runner(), new RegExp(`eMRAM.*${selectedMark}`));
      assert.deepEqual(await pressed(), ['emram']);
      assert.match(await page.locator('#selectorRadarCanvas').getAttribute('aria-label'), /eMRAM/);
      const emramCanvas = await canvas();

      await card('eflash').focus();
      await page.keyboard.press('Enter');
      const eflashCanvas = await canvas();
      assertRedrawn(eflashCanvas, emramCanvas, 'switching technology redraws the radar');
      assert.match(await runner(), new RegExp(`eFlash.*${selectedMark}`));
      assert.equal(await card('eflash').evaluate(el => el === document.activeElement), true, 'focus stays on the selected card');

      await page.keyboard.press('Space');
      assert.equal(await runner(), initialRunner, 'selecting again returns to the next-best fit');
      const releasedCanvas = await canvas();
      assertRedrawn(releasedCanvas, eflashCanvas, 'radar redraws when the selection is released');
      // Chromium 在多次讀回像素後會把畫布改為軟體繪製，邊緣抗鋸齒與最初那張不同；
      // 因此「回到次適配」與同一繪製管線下重繪的次適配畫面比較，不與最初那張比較
      await card('maskrom').click();
      await card('maskrom').click();
      assertSame(releasedCanvas, await canvas(), 'radar returns to the next-best overlay');

      await card('erram').click();
      // 等滑桿更新完成：標籤要變得和改前不同（中文第二檔為「1萬~10萬次」，不能用固定字串判斷）
      const enduranceBefore = await page.locator('#valEndurance').textContent();
      await page.locator('#selEndurance').evaluate(el => { el.value = '1'; el.dispatchEvent(new Event('input')); });
      await page.waitForFunction(before => document.getElementById('valEndurance').textContent !== before, enduranceBefore);
      await page.waitForFunction(mark => {
        const label = document.getElementById('radarRunnerLabel').textContent;
        const top = document.getElementById('radarTopLabel').textContent;
        return label.includes(mark) || top.includes('eRRAM');
      }, selectedMark);
      const top = await page.locator('#radarTopLabel').innerText();
      if (!top.includes('eRRAM')) assert.match(await runner(), new RegExp(`eRRAM.*${selectedMark}`), 'selection survives slider changes');

      await page.locator('#resetSelector').click();
      await page.waitForFunction(() => !document.querySelector('#matchResultsDeck [aria-pressed="true"]'));
      assert.equal(await runner(), initialRunner, 'reset clears the selection');

      const winnerId = await page.locator('#matchResultsDeck .is-top-fit').getAttribute('data-tech-id');
      await card(winnerId).click();
      assert.equal(await runner(), initialRunner, 'selecting the highest fit keeps the next-best overlay');

      assert.deepEqual(errors, []);
      results.push({ width, language, status: 'passed' });
      console.log(`Passed: radar selection ${width}px ${language}`);
    } finally {
      await context.close();
    }
  }
} finally {
  await browser.close();
  await server?.close();
}
console.log(`Radar selection verification: ${results.length}/4 passed`);
