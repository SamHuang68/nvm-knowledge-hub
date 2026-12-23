import path from "node:path";
import { chromium } from "playwright";
import { loadPublicRoutes } from "./public-routes.mjs";
import { startTestServer } from "./test-server.mjs";

// 規則 0003 的渲染門禁：頁首、頁尾、麵包屑、可見的大型容器與 canvas 都不得是深色底，
// 語言切換鈕與頁首、麵包屑、頁尾的文字對比至少 4.5:1（大字 3:1）。以實際渲染結果判定，避免只改外框或覆寫不完整。
const root = path.resolve(import.meta.dirname, "..");
// --source-only（或 NVM_QA_SOURCE_ONLY=1）擋下執行期的淡色轉換，確認原始碼本身就是淡色。
const sourceOnly = process.argv.includes("--source-only") || process.env.NVM_QA_SOURCE_ONLY === "1";
const args = process.argv.slice(2).filter(arg => !arg.startsWith("--"));
const pages = args[0] ? [args[0]] : [...loadPublicRoutes(root).pages];
const widths = args[1] ? [Number(args[1])] : [1440, 390];
const DARK_LUMINANCE = 0.2;
const MIN_AREA = 10000;
// 單頁上限：瀏覽器停止回應時，直接報出卡住的頁面與寬度，不默默等到外層案例逾時。
// 正常每頁只需數秒；atlas 等大頁也遠低於此值。
const PAGE_LIMIT_MS = 120000;
// 逾時後的診斷也有上限：診斷用的 CDP 呼叫同樣可能等不到回應，時間到仍以失敗結束，不拖到外層案例逾時。
const DIAGNOSE_LIMIT_MS = 15000;
const failures = [];
const server = process.env.NVM_QA_BASE ? null : await startTestServer(root);
const base = process.env.NVM_QA_BASE || server.base;
const browser = await chromium.launch({ headless: true });
// 瀏覽器層級的工作階段不經過頁面主執行緒，頁面卡住時仍可查各程序的 CPU 時間。
const browserCdp = await browser.newBrowserCDPSession();
const within = (promise, ms) => Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(new Error(`no answer within ${ms / 1000} s`)), ms))]);

// 單頁逾時的診斷，每個呼叫各自限時：先取樣兩次各程序 CPU 時間（renderer 持續增加表示仍在計算，
// 幾乎不變表示停住等待），再暫停頁面主執行緒取得呼叫堆疊。CallFrame.url 已不再填值，檔名改由 scriptId 對回。
async function diagnose(cdp, scriptUrls) {
  try {
    const before = await within(browserCdp.send("SystemInfo.getProcessInfo"), 3000);
    await new Promise(resolve => setTimeout(resolve, 1000));
    const after = await within(browserCdp.send("SystemInfo.getProcessInfo"), 3000);
    for (const { type, id, cpuTime } of after.processInfo) {
      const earlier = before.processInfo.find(item => item.id === id);
      console.error(`  process ${type} ${id}: cpu time ${earlier ? `${earlier.cpuTime.toFixed(2)} s, 1 s later ` : ""}${cpuTime.toFixed(2)} s`);
    }
  } catch (error) {
    console.error(`  process info failed: ${error.message}`);
  }
  if (!cdp) return;
  try {
    const paused = new Promise(resolve => cdp.once("Debugger.paused", resolve));
    await within(cdp.send("Debugger.pause"), 5000);
    const event = await within(paused, 5000);
    for (const frame of event.callFrames.slice(0, 15)) {
      const url = frame.url || scriptUrls.get(frame.location.scriptId) || "";
      console.error(`  at ${frame.functionName || "(anonymous)"} ${url.split("/").pop()}:${frame.location.lineNumber + 1}:${frame.location.columnNumber + 1}`);
    }
  } catch (error) {
    console.error(`  page main thread did not pause (${error.message}): not running JavaScript, or the renderer is unresponsive`);
  }
}

for (const pageName of pages) {
  for (const width of widths) {
    console.log(`checking ${pageName}@${width}`);
    // 逾時時記下卡在哪一步並診斷，供找根因（2026-12-09 起 CI 偶發卡住，本機無法穩定重現）。
    let phase = "newPage";
    let cdp = null;
    const scriptUrls = new Map();
    const watchdog = setTimeout(async () => {
      console.error(`${pageName}@${width}: no result within ${PAGE_LIMIT_MS / 1000} s at step "${phase}"; the page or browser stopped responding`);
      setTimeout(() => {
        console.error(`  diagnostics did not finish within ${DIAGNOSE_LIMIT_MS / 1000} s`);
        process.exit(1);
      }, DIAGNOSE_LIMIT_MS);
      await diagnose(cdp, scriptUrls);
      process.exit(1);
    }, PAGE_LIMIT_MS);
    const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 1, colorScheme: "light" });
    cdp = await page.context().newCDPSession(page);
    cdp.on("Debugger.scriptParsed", ({ scriptId, url }) => scriptUrls.set(scriptId, url));
    // Debugger 必須在卡住前啟用：主執行緒卡在 JavaScript 時，Debugger.pause 以中斷送達仍能暫停；
    // 卡住後才送的 Debugger.enable 排在卡住的主執行緒後面，永遠等不到回應（2026-12-16 PR #204 CI）。
    await cdp.send("Debugger.enable");
    phase = "emulateMedia";
    await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
    if (sourceOnly) await page.route("**/literature-paper.js*", route => route.abort());
    // 先等 load 再等網路靜止，才量頁高：networkidle 可能在文件還在解析時就成立。全景頁解析期間各章節
    // 全部展開（約 290 萬／670 萬 px），到 DOMContentLoaded 前 module 腳本才收合，只讀一次會排出數千步捲動。
    phase = "goto";
    await page.goto(new URL(pageName, base).href, { waitUntil: "load" });
    phase = "networkidle";
    await page.waitForLoadState("networkidle");
    // 模擬器在進入視窗時才繪製 canvas，逐段捲動後再量測。每步重新量頁高，迴圈長度以當下版面為準。
    phase = "scroll";
    let height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < height; y += 800) {
      phase = `scroll to ${y} of ${height} px`;
      height = await page.evaluate(top => {
        window.scrollTo(0, top);
        return document.documentElement.scrollHeight;
      }, y);
      await page.waitForTimeout(40);
    }
    phase = "scroll back";
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(100);

    phase = "audit";
    const audit = await page.evaluate(({ DARK_LUMINANCE, MIN_AREA }) => {
      const colors = value => [...value.matchAll(/rgba?\(([^)]+)\)/g)].map(match => {
        const [r, g, b, a = 1] = match[1].split(/[\s,/]+/).filter(Boolean).map(Number);
        return { r, g, b, a };
      });
      const luminance = ({ r, g, b }) => {
        const channel = value => {
          const normalized = value / 255;
          return normalized <= .03928 ? normalized / 12.92 : ((normalized + .055) / 1.055) ** 2.4;
        };
        return .2126 * channel(r) + .7152 * channel(g) + .0722 * channel(b);
      };
      const contrast = (a, b) => {
        const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
        return (high + .05) / (low + .05);
      };
      const blend = (top, bottom, alpha) => ({ r: top.r * alpha + bottom.r * (1 - alpha), g: top.g * alpha + bottom.g * (1 - alpha), b: top.b * alpha + bottom.b * (1 - alpha) });
      const ownBackground = element => {
        const style = getComputedStyle(element);
        const color = colors(style.backgroundColor)[0];
        if (color && color.a >= .5) return color;
        if (style.backgroundImage.includes("gradient")) {
          const stops = colors(style.backgroundImage).filter(stop => stop.a >= .5);
          if (stops.length) return stops.reduce((sum, stop) => ({ r: sum.r + stop.r / stops.length, g: sum.g + stop.g / stops.length, b: sum.b + stop.b / stops.length }), { r: 0, g: 0, b: 0 });
        }
        return null;
      };
      const effectiveBackground = element => {
        for (let node = element; node; node = node.parentElement) {
          const color = ownBackground(node);
          if (color) return color;
        }
        return { r: 255, g: 255, b: 255 };
      };
      const visible = element => {
        const style = getComputedStyle(element);
        return element.getClientRects().length > 0 && style.visibility !== "hidden" && Number(style.opacity) > 0;
      };
      const label = element => {
        const id = element.id ? `#${element.id}` : "";
        const name = typeof element.className === "string" && element.className.trim() ? `.${element.className.trim().split(/\s+/).slice(0, 2).join(".")}` : "";
        return `${element.tagName.toLowerCase()}${id}${name}`;
      };
      const dark = [];
      const shell = document.querySelectorAll(".site-header, .knowledge-header, header[role=banner], .site-breadcrumb, footer, .site-footer, .knowledge-footer, .hub-footer");
      for (const element of shell) {
        if (!visible(element)) continue;
        const color = effectiveBackground(element);
        if (luminance(color) < DARK_LUMINANCE) dark.push(`${label(element)} shell ${luminance(color).toFixed(3)}`);
      }
      // 按鈕與連結的填色是強調色，不是內容載體；圖片與 SVG 由各自的圖稿檢查負責。
      const skipped = ["A", "BUTTON", "IMG", "PICTURE", "VIDEO", "SVG", "CANVAS", "IFRAME"];
      for (const element of document.body.querySelectorAll("*")) {
        if (skipped.includes(element.tagName.toUpperCase()) || element.closest("svg")) continue;
        const color = ownBackground(element);
        if (!color || luminance(color) >= DARK_LUMINANCE || !visible(element)) continue;
        const box = element.getBoundingClientRect();
        // 沒有文字的細長元素是資料長條或分隔線，屬圖形標記，不是內容底。
        if (box.height <= 24 && !element.textContent.trim()) continue;
        if (box.width * box.height >= MIN_AREA) dark.push(`${label(element)} ${Math.round(box.width)}x${Math.round(box.height)} ${luminance(color).toFixed(3)}`);
      }
      for (const canvas of document.querySelectorAll("canvas")) {
        const box = canvas.getBoundingClientRect();
        if (!visible(canvas) || box.width * box.height < MIN_AREA || !canvas.width || !canvas.height) continue;
        const carrier = effectiveBackground(canvas);
        let total = 0;
        let samples = 0;
        try {
          const data = canvas.getContext("2d")?.getImageData(0, 0, canvas.width, canvas.height).data;
          if (!data) continue;
          for (let index = 0; index < data.length; index += 4 * 16) {
            const pixel = { r: data[index], g: data[index + 1], b: data[index + 2] };
            total += luminance(blend(pixel, carrier, data[index + 3] / 255));
            samples += 1;
          }
        } catch {
          continue;
        }
        if (samples && total / samples < DARK_LUMINANCE) dark.push(`${label(canvas)} canvas ${(total / samples).toFixed(3)}`);
      }
      const toggles = [];
      for (const option of document.querySelectorAll(".language-toggle [data-lang-option], .language-toggle")) {
        if (!visible(option) || !option.textContent.trim() || option.querySelector("[data-lang-option]")) continue;
        const toggle = option.closest(".language-toggle");
        let alpha = colors(getComputedStyle(option).color)[0]?.a ?? 1;
        for (let node = option; node && node !== toggle.parentElement; node = node.parentElement) alpha *= Number(getComputedStyle(node).opacity);
        const background = effectiveBackground(option);
        const ratio = contrast(blend(colors(getComputedStyle(option).color)[0], background, alpha), background);
        if (ratio < 4.5) toggles.push(`${option.textContent.trim()} ${ratio.toFixed(2)}:1`);
      }
      const textContrast = [];
      const header = ".site-header, .knowledge-header, .nvm-header, header[role=banner], .site-breadcrumb";
      for (const container of document.querySelectorAll(`${header}, footer, .hub-footer, .site-footer, .knowledge-footer, .nvm-footer, .control-matrix`)) {
        if (!visible(container)) continue;
        // 頁首與麵包屑的「/」「›」只是分隔符號，只量含文字或數字的項目。
        const content = container.matches(header) ? /[\p{L}\p{N}]/u : /\S/;
        for (const element of [container, ...container.querySelectorAll("*")]) {
          if (!visible(element) || element.closest("svg")) continue;
          const hasDirectText = Array.from(element.childNodes).some(node => node.nodeType === 3 && content.test(node.textContent));
          if (!hasDirectText) continue;
          const style = getComputedStyle(element);
          const fg = colors(style.color)[0];
          if (!fg) continue;
          let alpha = fg.a ?? 1;
          for (let node = element; node && node !== document.body; node = node.parentElement) alpha *= Number(getComputedStyle(node).opacity);
          const background = effectiveBackground(element);
          const ratio = contrast(blend(fg, background, alpha), background);
          const size = parseFloat(style.fontSize) || 14;
          const weight = parseFloat(style.fontWeight) || 400;
          const threshold = (size >= 24 || (size >= 18.66 && weight >= 700)) ? 3.0 : 4.5;
          if (ratio < threshold) {
            textContrast.push(`${label(element)} "${element.textContent.trim().slice(0, 28)}" ${ratio.toFixed(2)}:1`);
          }
        }
      }
      return { dark: [...new Set(dark)], toggles, textContrast: [...new Set(textContrast)] };
    }, { DARK_LUMINANCE, MIN_AREA });

    if (audit.dark.length) failures.push(`${pageName}@${width}: dark background ${audit.dark.slice(0, 12).join(" | ")}${audit.dark.length > 12 ? ` (+${audit.dark.length - 12})` : ""}`);
    if (audit.toggles.length) failures.push(`${pageName}@${width}: language toggle contrast ${audit.toggles.join(" | ")}`);
    if (audit.textContrast.length) failures.push(`${pageName}@${width}: header/footer/matrix text contrast ${audit.textContrast.slice(0, 12).join(" | ")}${audit.textContrast.length > 12 ? ` (+${audit.textContrast.length - 12})` : ""}`);
    phase = "close";
    await page.close();
    clearTimeout(watchdog);
  }
}

await browser.close();
await server?.close();
if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log(`light theme gate passed${sourceOnly ? " (source only)" : ""}: ${pages.length} pages x ${widths.length} widths`);
