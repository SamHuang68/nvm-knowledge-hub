import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chromium, firefox, webkit } from 'playwright';
import { startTestServer } from './test-server.mjs';

const root = path.resolve(import.meta.dirname, '..');
const server = process.env.NVM_QA_BASE ? null : await startTestServer(root);
const base = new URL(process.env.NVM_QA_BASE || server.base);
const output = path.resolve(process.env.NVM_QA_OUTPUT || path.join(root, 'qa', 'search-and-state'));
fs.mkdirSync(output, { recursive: true });
const channel = process.env.NVM_QA_CHANNEL || 'msedge';
const engine = process.env.NVM_QA_ENGINE || 'chromium';
const browserType = { chromium, firefox, webkit }[engine];
assert.ok(browserType, `Unsupported test engine: ${engine}`);
const browser = await browserType.launch({ headless: true, ...(engine !== 'chromium' || channel === 'chromium' ? {} : { channel }) });
const results = [];

async function captureNativeIdLookup(page) {
  await page.addInitScript(() => {
    window.__qaNativeIdLookup = document.getElementById;
    window.__qaIdLookupOwnProperty = Object.hasOwn(document, 'getElementById');
  });
}

async function assertNativeIdLookup(page) {
  assert.deepEqual(await page.evaluate(() => ({
    sameFunction: document.getElementById === window.__qaNativeIdLookup,
    sameOwnership: Object.hasOwn(document, 'getElementById') === window.__qaIdLookupOwnProperty,
    missingIsNull: document.getElementById('不存在的搜尋驗證元素') === null,
  })), { sameFunction: true, sameOwnership: true, missingIsNull: true }, '保留原生 ID 查詢函式及語意');
}

async function check(name, test) {
  if (process.env.NVM_QA_FILTER && !name.includes(process.env.NVM_QA_FILTER)) return;
  const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  try {
    await test(page, context);
    assert.deepEqual(errors, [], '頁面不得出現未處理例外');
    results.push({ name, passed: true });
    console.log(`通過：${name}`);
  } catch (error) {
    results.push({ name, passed: false, error: error.message, stack: error.stack, errors });
    await page.screenshot({ path: path.join(output, 'failure-screen.png'), fullPage: false }).catch(() => {});
    console.error(`失敗：${name}：${error.message}`);
  } finally {
    await context.close();
  }
}

async function visit(page, url) {
  await page.goto(new URL(url, base).href, { waitUntil: 'domcontentloaded' });
  await page.locator('#nvmHubSearchInput').waitFor({ state: 'attached' });
}

async function openSearch(page, query) {
  await page.locator('#searchTrigger').click();
  const input = page.locator('#searchOverlay input[type="search"]');
  await input.fill(query);
  return input;
}

async function closedKnowledge(page) {
  assert.equal(await page.locator('.ai-nvm-page').getAttribute('data-knowledge-state'), 'error');
  assert.equal(await page.locator('.opportunity-record:visible').count(), 0);
  assert.equal(await page.locator('#opportunityCount').innerText(), '00');
  assert.equal(await page.locator('#opportunityEmpty').isVisible(), true);
}

for (const language of ['zh', 'en']) {
  for (const file of ['automotive-nvm.html', 'secure-storage.html']) {
    await check(`手機選單與搜尋交接_${file}_${language}`, async page => {
      await page.setViewportSize({ width: 390, height: 844 });
      await visit(page, `${file}?lang=${language}`);
      const menu = page.locator('#menuToggle');
      const nav = page.locator('#primaryNav');
      const input = page.locator('#nvmHubSearchInput');
      await menu.click();
      assert.equal(await menu.getAttribute('aria-expanded'), 'true');
      await page.keyboard.press('Control+k');
      assert.equal(await menu.getAttribute('aria-expanded'), 'false', '搜尋開啟前關閉既有選單');
      assert.equal(await nav.evaluate(element => element.classList.contains('open')), false);
      assert.equal(await input.evaluate(element => element === document.activeElement), true);
      await page.keyboard.press('Tab');
      assert.equal(await page.locator('#searchClose').evaluate(element => element === document.activeElement), true, '選單不攔截搜尋的 Tab');
      await page.keyboard.press('Shift+Tab');
      assert.equal(await input.evaluate(element => element === document.activeElement), true);
      await page.keyboard.press('Escape');
      assert.equal(await menu.evaluate(element => element === document.activeElement), true, '不返回已隱藏的選單連結');
      assert.equal(await menu.isVisible(), true);
      assert.equal(await page.locator('#searchOverlay').getAttribute('aria-hidden'), 'true');
      assert.equal(await page.locator('[inert]').count(), 0);
      await menu.click();
      await page.locator('#searchTrigger').click();
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('#searchTrigger').evaluate(element => element === document.activeElement), true, '按鈕開啟仍返回搜尋按鈕');
      await menu.click();
      await page.keyboard.press('Control+k');
      await page.setViewportSize({ width: 1440, height: 1000 });
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('#searchTrigger').evaluate(element => element === document.activeElement), true, '視窗變寬後不返回隱藏的手機選單按鈕');
    });
  }
  for (const focus of ['result', 'close-button', 'closed']) {
    await check(`總帳更新保留搜尋焦點_${focus}_${language}`, async page => {
      let release;
      const gate = new Promise(resolve => { release = resolve; });
      await page.route('**/memory-evidence.html', async route => { await gate; await route.continue(); });
      try {
        await visit(page, `index.html?lang=${language}`);
        await openSearch(page, 'SRAM Repair Capacity');
        await page.keyboard.press(focus === 'result' ? 'ArrowDown' : focus === 'close-button' ? 'Tab' : 'Escape');
        const focusedElement = page.locator(focus === 'result' ? '#searchResults a[href$="sram-repair.html"]' : focus === 'close-button' ? '#searchClose' : '#searchTrigger');
        assert.equal(await focusedElement.evaluate(element => element === document.activeElement), true);
        release();
        await page.waitForFunction(() => window.NVMHub?.searchIndex.some(item => item.id));
        assert.equal(await focusedElement.evaluate(element => element === document.activeElement), true, '非同步結果更新保留目前焦點');
        assert.equal(await page.locator('#searchOverlay').getAttribute('aria-hidden'), focus === 'closed' ? 'true' : 'false');
        if (focus === 'result') {
          await page.keyboard.press('Enter');
          // 正式網站（Cloudflare Pages）把 .html 轉成無副檔名網址；比對前去掉副檔名，本機與正式網站都適用（同 verify-task-search.mjs）。
          await page.waitForURL(url => url.pathname.replace(/\.html$/, '').endsWith('sram-repair'));
        }
      } finally { release(); }
    });
  }
  for (const file of ['index.html', 'secure-storage.html']) {
    await check(`搜尋鍵盤與欄位隔離_${file}_${language}`, async page => {
      await captureNativeIdLookup(page);
      await visit(page, `${file}?lang=${language}`);
      await assertNativeIdLookup(page);
      const pageSearch = page.locator('#searchInput');
      if (file === 'secure-storage.html') await pageSearch.fill('PUF');
      const input = await openSearch(page, 'zzzz987654321完全無匹配');
      assert.equal(await input.evaluate(element => element === document.activeElement), true);
      assert.equal(await page.locator('#nvmHubSearchInput').count(), 1);
      assert.equal(await page.locator('#searchResults a').count(), 0);
      await page.keyboard.press('Shift+Tab');
      assert.equal(await page.locator('#searchHudPills button').last().evaluate(element => element === document.activeElement), true, '空結果仍可反向到達最後分類控制');
      await page.keyboard.press('Tab');
      assert.equal(await input.evaluate(element => element === document.activeElement), true);
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('#searchOverlay').getAttribute('aria-hidden'), 'true');
      assert.equal(await page.locator('#searchTrigger').evaluate(element => element === document.activeElement), true);
      if (file === 'secure-storage.html') assert.equal(await pageSearch.inputValue(), 'PUF');
      await openSearch(page, '安全儲存架構');
      const first = page.locator('#searchResults a').first();
      await first.waitFor();
      assert.match(await first.getAttribute('href'), /secure-storage\.html/);
      await page.keyboard.press('Enter');
      await page.waitForURL(url => url.pathname.replace(/\.html$/, '').endsWith('secure-storage'));
      await page.waitForFunction(() => document.getElementById('searchOverlay')?.getAttribute('aria-hidden') === 'true');
    });
  }
  await check(`資料失敗後維持關閉_${language}`, async page => {
    await page.route('**/data/ai-nvm-opportunities-knowledge.json', route => route.fulfill({ status: 503, body: '{}' }));
    await visit(page, `ai-nvm-opportunities.html?lang=${language}`);
    await page.waitForFunction(() => document.querySelector('.ai-nvm-page').dataset.knowledgeState === 'error');
    await closedKnowledge(page);
    for (const selector of ['button[data-write-filter]', 'button[data-opportunity-view]']) {
      for (const button of await page.locator(selector).all()) {
        await button.click();
        await closedKnowledge(page);
      }
    }
    await page.locator('#languageToggle').click();
    await closedKnowledge(page);
  });
}

for (const inputId of ['nvmHubSearchInput', 'searchInput']) {
  for (const order of ['hub先載入', '控制器先載入']) {
    await check(`搜尋相容與原生API_${inputId}_${order}`, async (page, context) => {
      await captureNativeIdLookup(page);
      await context.route('**/*', route => new URL(route.request().url()).origin === base.origin ? route.continue() : route.abort());
      await page.route('**/index.html?lang=zh', async route => {
        const response = await route.fetch();
        let html = await response.text();
        const hubTag = html.match(/<script src="hub\.js[^\"]*"><\/script>/)?.[0];
        const controllerTag = html.match(/<script src="search-controller\.js[^\"]*"><\/script>/)?.[0];
        assert.ok(hubTag && controllerTag, '首頁保留兩個真正的搜尋程式來源');
        const scripts = order === 'hub先載入' ? [hubTag, controllerTag] : [controllerTag, hubTag];
        const replacement = scripts.map((tag, index) => `${tag}<script>window.__qaSearchScriptOrder=(window.__qaSearchScriptOrder||[]);window.__qaSearchScriptOrder.push(${JSON.stringify(index === 0 ? order : '第二個程式已執行')});</script>`).join('');
        html = html.replace(hubTag, '').replace(controllerTag, replacement);
        html = html.replace('<input id="nvmHubSearchInput"', `<input id="${inputId}"`);
        html = html.replace('<main ', '<section data-qa-page-search><label>頁內查詢<input id="searchInput" type="search" placeholder="頁內固定提示" value="頁內保留值"></label></section><main ');
        await route.fulfill({ response, body: html });
      });
      await visit(page, 'index.html?lang=zh');
      const pageInput = page.locator('[data-qa-page-search] input');
      const overlayInput = page.locator('#searchOverlay input[type="search"]');
      await assertNativeIdLookup(page);
      assert.deepEqual(await page.evaluate(() => window.__qaSearchScriptOrder), [order, '第二個程式已執行'], '確實執行指定的程式載入順序');
      assert.equal(await overlayInput.getAttribute('id'), 'nvmHubSearchInput', '舊 overlay ID 正規化為專用 ID');
      assert.equal(await page.locator('#searchInput').count(), 1, '頁內欄位保留原 ID，沒有重複 ID');
      assert.equal(await page.locator('#nvmHubSearchInput').count(), 1, '全站搜尋只有一個專用欄位');
      assert.equal(await page.evaluate(() => document.getElementById('searchInput') === document.querySelector('[data-qa-page-search] input')), true, '原生 ID 查詢取得真正的頁內欄位');
      assert.equal(await pageInput.inputValue(), '頁內保留值');
      assert.equal(await pageInput.getAttribute('placeholder'), '頁內固定提示');
      await page.evaluate(() => {
        window.__qaInputEvents = { page: 0, overlay: 0 };
        document.querySelector('[data-qa-page-search] input').addEventListener('input', () => window.__qaInputEvents.page++);
        document.querySelector('#searchOverlay input').addEventListener('input', () => window.__qaInputEvents.overlay++);
      });
      await pageInput.fill('頁內更新值');
      assert.deepEqual(await page.evaluate(() => window.__qaInputEvents), { page: 1, overlay: 0 });
      await page.keyboard.press('Control+k');
      assert.equal(await overlayInput.evaluate(element => element === document.activeElement), true, '快捷鍵把焦點交給 overlay');
      await overlayInput.fill('zzzz987654321');
      assert.equal(await page.locator('#searchResults a').count(), 0, 'overlay 事件只更新全站搜尋結果');
      assert.equal(await pageInput.inputValue(), '頁內更新值', '開啟與輸入全站搜尋不清空頁內值');
      assert.deepEqual(await page.evaluate(() => window.__qaInputEvents), { page: 1, overlay: 1 }, '事件不互相觸發');
      await page.keyboard.press('Escape');
      assert.equal(await pageInput.evaluate(element => element === document.activeElement), true, '關閉後還原頁內欄位焦點');
      assert.equal(await page.locator('[inert]').count(), 0, '清除搜尋使用的背景隔離');
      await page.locator('#languageToggle').click();
      assert.equal(await pageInput.getAttribute('placeholder'), '頁內固定提示', '語系同步不改寫頁內欄位提示');
      assert.equal(await pageInput.inputValue(), '頁內更新值');
      assert.equal(await overlayInput.getAttribute('placeholder'), 'Technology, mechanism, company, or source ID');
      const input = await openSearch(page, '安全儲存架構');
      await page.locator('#searchResults a[href$="secure-storage.html"]').waitFor();
      assert.equal(await input.evaluate(element => element === document.activeElement), true);
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('#searchTrigger').evaluate(element => element === document.activeElement), true, '按鈕開啟後還原至按鈕');
      assert.equal(await pageInput.inputValue(), '頁內更新值');
      await assertNativeIdLookup(page);
    });
  }
}

await check('資料載入中不顯示待核對卡片', async page => {
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  await page.route('**/data/ai-nvm-opportunities-knowledge.json', async route => { await gate; await route.continue(); });
  try {
    await visit(page, 'ai-nvm-opportunities.html');
    assert.equal(await page.locator('.ai-nvm-page').getAttribute('data-knowledge-state'), 'loading');
    assert.equal(await page.locator('.opportunity-record:visible').count(), 0);
    await page.locator('button[data-write-filter="all"]').click();
    assert.equal(await page.locator('.opportunity-record:visible').count(), 0);
  } finally { release(); }
  await page.waitForFunction(() => document.querySelector('.ai-nvm-page').dataset.knowledgeState === 'canonical');
  assert.ok(await page.locator('.opportunity-record:visible').count() > 0);
});

for (const selector of ['[data-engineering-zoom]', '[data-zoom-diagram]']) {
  await check(`放大圖與搜尋互斥_${selector.replace(/[^a-z-]/g, '')}`, async page => {
    await visit(page, 'nvm-technology-atlas.html?lang=en#ip-kilopass-xpm');
    const target = page.locator(selector).first();
    const panelId = await target.evaluate(element => element.closest('[data-nvm-panel]')?.id);
    if (panelId) await page.evaluate(id => { location.hash = id; }, panelId);
    await page.waitForFunction(selector => Boolean(document.querySelector(selector)?.closest('[data-engineering-figure], .nvm-cell')?.querySelector('svg')), selector);
    await target.click();
    assert.equal(await page.locator('dialog:modal').count(), 1);
    await page.keyboard.press('Control+k');
    assert.equal(await page.locator('dialog[open]').count(), 0);
    assert.equal(await page.locator('#nvmHubSearchInput').evaluate(element => element === document.activeElement), true);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('[inert]').count(), 0);
    assert.equal(await target.evaluate(element => element === document.activeElement), true);
    await target.click();
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('dialog[open]').count(), 0);
    assert.equal(await target.evaluate(element => element === document.activeElement), true);
  });
}

await check('總帳深層連結解除篩選與相同錨點', async page => {
  await visit(page, 'memory-evidence.html#evidence-P01');
  const record = page.locator('#evidence-P01');
  assert.equal(await record.isVisible(), true);
  assert.equal(await record.evaluate(element => element === document.activeElement), true);
  await page.locator('#evidenceSearch').fill('zzzz987654321無匹配');
  assert.equal(await record.isHidden(), true);
  await openSearch(page, 'P01');
  await page.locator('#searchResults a[href$="#evidence-P01"]').click();
  assert.equal(await record.isVisible(), true);
  assert.equal(await page.locator('#evidenceSearch').inputValue(), '');
  assert.equal(await record.evaluate(element => element === document.activeElement), true);
  await page.locator('#evidenceFilters button:not([data-type="all"])').last().click();
  await page.locator('#evidenceSearch').fill('zzzz987654321無匹配');
  await openSearch(page, 'P02');
  await page.locator('#searchResults a[href$="#evidence-P02"]').click();
  await page.waitForURL(url => url.hash === '#evidence-P02');
  await page.waitForFunction(() => document.activeElement?.id === 'evidence-P02');
  assert.equal(await page.locator('#evidence-P02').isVisible(), true);
  await page.goBack();
  await page.waitForURL(url => url.hash === '#evidence-P01');
  await page.waitForFunction(() => document.activeElement?.id === 'evidence-P01');
  assert.equal(await record.isVisible(), true);
  assert.equal(await record.evaluate(element => element === document.activeElement), true);
  await page.goForward();
  await page.waitForURL(url => url.hash === '#evidence-P02');
  await page.waitForFunction(() => document.activeElement?.id === 'evidence-P02');
  assert.equal(await page.locator('#evidence-P02').isVisible(), true);
});

for (const mode of ['成功', '拒絕', '缺少API']) {
  await check(`複製清單_${mode}`, async (page, context) => {
    await context.addInitScript(mode => {
      Object.defineProperty(navigator, 'clipboard', { configurable: true, value: mode === '缺少API' ? undefined : {
        writeText: async text => {
          if (mode === '拒絕') throw new DOMException('測試拒絕', 'NotAllowedError');
          window.__copiedChecklist = text;
        }
      } });
    }, mode);
    await visit(page, 'technology-comparison.html?lang=zh');
    const button = page.locator('.hub-verify-copy');
    await button.click();
    const manual = page.locator('#hub-decision-flow textarea');
    if (mode === '成功') {
      assert.match(await button.innerText(), /已複製/);
      assert.match(await page.evaluate(() => window.__copiedChecklist), /VERIFY checklist/);
      assert.equal(await manual.isHidden(), true);
    } else {
      assert.match(await button.innerText(), /重試複製/);
      assert.doesNotMatch(await button.innerText(), /Copied|已複製/);
      assert.equal(await manual.isVisible(), true);
      assert.match(await manual.inputValue(), /VERIFY checklist/);
      assert.equal(await manual.evaluate(element => element.selectionEnd - element.selectionStart === element.value.length), true);
    }
  });
}

// 返回頁面時，瀏覽器會放回讀者先前的輸入；顯示的結果必須與放回的輸入一致，正常開啟時不得補發事件。
// Firefox 與 WebKit 不放回由腳本建立的欄位，無法逐項比對，因此只在 Chromium 系列執行。
function installRestoredInputProbe() {
  Math.random = () => 0.5; // 雜訊固定，前後畫面才能逐項比較
  const key = field => (field.type === 'checkbox' || field.type === 'radio' ? 'checked' : 'value');
  const fields = () => [...document.querySelectorAll(':is(select, [type="range"], [type="number"], [type="checkbox"], [type="radio"]):enabled')]
    .filter(field => !field.closest('nav, .reading-controls'));
  const values = () => fields().map(field => `${field.id || field.name}=${field[key(field)]}`);
  const tell = field => { for (const type of ['input', 'change']) field.dispatchEvent(new Event(type, { bubbles: true })); };
  const move = field => {
    if (field.options) field.selectedIndex = field.selectedIndex === field.options.length - 1 ? 0 : field.options.length - 1;
    else if (key(field) === 'checked') field.checked = !field.checked;
    else {
      const [low, high] = [Number(field.min), Number(field.max) || 100];
      field.value = Math.round(low + (Number(field.value) > (low + high) / 2 ? 0.3 : 0.7) * (high - low));
    }
    tell(field);
  };
  // 包含收合區塊與另一種語言的文字；選單的選項清單、已關閉的錯誤提示與切換語言的播報不是結果。
  const texts = () => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const found = [];
    while (walker.nextNode()) if (walker.currentNode.data.trim() && !walker.currentNode.parentElement.closest('script, style, select, [role="alert"][hidden], #hubLanguageAnnouncer')) found.push(walker.currentNode.data.trim());
    return found;
  };
  let events = 0;
  for (const type of ['input', 'change']) document.addEventListener(type, () => { events += 1; }, true);
  // 合成到白底後取出像素；透明邊緣的顏色值才不會放大差異。
  const pixels = async url => {
    const image = new Image(); image.src = url; await image.decode();
    const brush = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height }).getContext('2d', { willReadFrequently: true });
    brush.fillStyle = '#fff'; brush.fillRect(0, 0, image.width, image.height); brush.drawImage(image, 0, 0);
    return brush.getImageData(0, 0, image.width, image.height).data;
  };
  window.__restoredInputs = {
    events: () => events,
    snapshot: () => ({
      inputs: values(),
      texts: texts(),
      // canvasCapsule 每次重畫都會移動粒子，不能逐點比較。
      canvases: [...document.querySelectorAll('canvas:not(#canvasCapsule)')].map(canvas => [canvas.id, canvas.toDataURL()]),
    }),
    // Edge 重畫同一張圖時，部分像素的顏色會差幾階（實測最多 5 階）；沒有更新的圖則差 179 階以上。相差 16 階以內視為相同。
    async differentCanvases(before, after) {
      const different = [];
      for (const [index, [id, url]] of before.entries()) {
        if (url === after[index][1]) continue;
        const [left, right] = await Promise.all([pixels(url), pixels(after[index][1])]);
        if (left.length !== right.length || left.some((value, at) => Math.abs(value - right[at]) > 16)) different.push(id);
      }
      return different;
    },
    // 改變選單後若其他欄位跟著變，就是預設組合選單；其餘欄位再逐一調回初始值。
    選預設組合後調回() {
      const first = fields().map(field => [field, field[key(field)]]);
      const presets = first.filter(([field]) => field.options).filter(([field]) => {
        const others = () => first.filter(([other]) => other !== field).map(([other]) => other[key(other)]).join();
        const before = others(); move(field); return others() !== before;
      }).map(([field]) => field);
      for (const [field, value] of first) if (!presets.includes(field) && field[key(field)] !== value) { field[key(field)] = value; tell(field); }
    },
    改變全部欄位() {
      const groups = new Set();
      for (const field of fields().sort((a, b) => Boolean(b.options) - Boolean(a.options))) {
        if (field.type !== 'radio') move(field);
        else if (!groups.has(field.name)) { groups.add(field.name); move(fields().filter(other => other.name === field.name && !other.checked).pop()); }
      }
    },
    切換語言: () => window.HubLanguage.toggle(),
  };
}
const calculatorPages = ['reliability-nvm.html', 'ai-nvm-opportunities.html', 'automotive-nvm.html', 'iot-mcu-envm.html', 'memory-physics.html', 'oip-secure-storage.html',
  'secure-storage.html', 'security-assurance.html', 'specialty-nvm.html', 'sram-repair.html', 'technology-comparison.html', 'whitepaper/'];
if (engine === 'chromium') for (const file of calculatorPages) {
  await check(`返回後結果符合輸入_${file}`, async (page, context) => {
    await context.route(url => url.hostname !== base.hostname, route => route.abort());
    await page.addInitScript(installRestoredInputProbe);
    // 搜尋按鈕由腳本稍後加入；圖的大小要到下一次畫面更新才固定。
    const settled = async () => {
      await page.locator('#searchTrigger').waitFor({ state: 'attached' });
      await page.evaluate(() => new Promise(done => { requestAnimationFrame(() => requestAnimationFrame(done)); }));
      await page.waitForTimeout(300);
    };
    await page.goto(new URL(file, base).href, { waitUntil: 'networkidle' }); // 部分選單的選項由資料檔產生
    await settled();
    assert.equal(await page.evaluate(() => window.__restoredInputs.events()), 0, '正常開啟時不補發事件');
    const initial = await page.evaluate(() => window.__restoredInputs.snapshot().inputs);
    for (const action of ['選預設組合後調回', '改變全部欄位', '切換語言']) {
      await page.evaluate(name => window.__restoredInputs[name](), action);
      await settled();
      const before = await page.evaluate(() => window.__restoredInputs.snapshot());
      if (action === '改變全部欄位') assert.notDeepEqual(before.inputs, initial, '測試必須真的改變輸入');
      await page.goto(new URL('404.html', base).href);
      await page.goBack({ waitUntil: 'networkidle' });
      await settled();
      const after = await page.evaluate(() => window.__restoredInputs.snapshot());
      const changed = part => before[part].flatMap((item, index) => (item === after[part][index] ? [] : [`${item} → ${after[part][index]}`]));
      assert.deepEqual(changed('inputs'), [], `${action}：保留讀者的輸入`);
      assert.deepEqual(changed('texts').slice(0, 5), [], `${action}：文字結果符合輸入與語言`);
      // 圖上英數字的備援字型隨語言不同，切換語言後不逐點比較。
      if (action !== '切換語言') assert.deepEqual(await page.evaluate(images => window.__restoredInputs.differentCanvases(...images), [before.canvases, after.canvases]), [], `${action}：圖形符合輸入`);
    }
  });
}

await browser.close();
if (server) await server.close();
fs.writeFileSync(path.join(output, 'verification-results.json'), JSON.stringify({ base: base.href, results }, null, 2));
const failures = results.filter(result => !result.passed);
console.log(`搜尋與狀態驗證：${results.length - failures.length}/${results.length} 通過`);
if (failures.length) process.exitCode = 1;
