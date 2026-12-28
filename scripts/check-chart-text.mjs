import fs from "node:fs";
import path from "node:path";
import * as playwright from "playwright";
import { loadPublicRoutes } from "./public-routes.mjs";
import { startTestServer } from "./test-server.mjs";

// 圖表文字門禁：每張 canvas 圖在手機與桌面、中英文、每一個模式下，字都不能切掉，也不能互相疊住。
// 有網路字型與沒有網路字型（離線開啟）各量一次，兩者字寬不同。
// 直接記錄瀏覽器實際畫字的位置，不看原始碼怎麼寫。
// 用法：node scripts/check-chart-text.mjs [chromium|webkit] [寬,寬] [頁面.html]
const root = path.resolve(import.meta.dirname, "..");
const [engine = "chromium", widthList = "390,1440", onlyPage] = process.argv.slice(2);
const widths = widthList.split(",").map(Number);
const hasCanvas = page => /<canvas/i.test(fs.readFileSync(path.join(root, page), "utf8"));
const pages = onlyPage ? [onlyPage] : [...loadPublicRoutes(root).pages].filter(hasCanvas);
const TOLERANCE = 2;

// 攔下 fillText，留下每張圖最後一次畫面的文字方框；整張清空或重設尺寸就重新開始記。
function recordChartText() {
  const proto = CanvasRenderingContext2D.prototype;
  const drawn = window.__chartText = new Map();
  const reset = canvas => drawn.set(canvas, []);
  const toBox = (ctx, x0, y0, x1, y1) => {
    const t = ctx.getTransform();
    const points = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(([x, y]) => [t.a * x + t.c * y + t.e, t.b * x + t.d * y + t.f]);
    const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  };
  for (const name of ["clearRect", "fillRect"]) {
    const native = proto[name];
    proto[name] = function (x, y, w, h) {
      const box = toBox(this, x, y, x + w, y + h);
      if (box[0] <= 2 && box[1] <= 2 && box[2] >= this.canvas.width * .98 && box[3] >= this.canvas.height * .98) reset(this.canvas);
      return native.apply(this, arguments);
    };
  }
  for (const name of ["width", "height"]) {
    const property = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, name);
    Object.defineProperty(HTMLCanvasElement.prototype, name, { ...property, set(value) { reset(this); property.set.call(this, value); } });
  }
  const fillText = proto.fillText;
  proto.fillText = function (text, x, y) {
    if (!drawn.has(this.canvas)) reset(this.canvas);
    const m = this.measureText(text);
    const box = toBox(this, x - m.actualBoundingBoxLeft, y - m.actualBoundingBoxAscent, x + m.actualBoundingBoxRight, y + m.actualBoundingBoxDescent);
    if (String(text).trim()) drawn.get(this.canvas).push({ text: String(text), box, rotated: Math.abs(this.getTransform().b) > .01 });
    return fillText.apply(this, arguments);
  };
}

function readCharts([ids, tolerance]) {
  const charts = [];
  for (const canvas of document.querySelectorAll("canvas")) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || (ids && !ids.includes(canvas.id))) continue;
    const kx = rect.width / canvas.width, ky = rect.height / canvas.height;
    const labels = (window.__chartText.get(canvas) || []).map(({ text, box, rotated }) => ({ text, rotated, box: [box[0] * kx, box[1] * ky, box[2] * kx, box[3] * ky] }));
    if (!labels.length) continue;
    const problems = [];
    labels.forEach((a, i) => {
      const cut = -Math.min(a.box[0], a.box[1], rect.width - a.box[2], rect.height - a.box[3]);
      if (cut >= tolerance) problems.push(`切掉 ${Math.round(cut)}px「${a.text}」`);
      for (const b of labels.slice(i + 1)) {
        if (a.rotated && b.rotated) continue;
        if (a.text === b.text && Math.abs(a.box[0] - b.box[0]) < 1) continue;
        const w = Math.min(a.box[2], b.box[2]) - Math.max(a.box[0], b.box[0]);
        const h = Math.min(a.box[3], b.box[3]) - Math.max(a.box[1], b.box[1]);
        if (w > tolerance && h > tolerance) problems.push(`疊字「${a.text}」×「${b.text}」`);
      }
    });
    charts.push({ id: canvas.id || "(無 id)", problems });
  }
  return charts;
}

// 離圖最近、含有按鈕或選單的外框就是同一個試算器；逐一切換它的模式。
function findControls() {
  const groups = [];
  const usable = frame => [...frame.querySelectorAll("button,select")].filter(control => control.offsetWidth && !control.closest("nav,header")
    && !/reset|copy|export|download|csv|print|複製|匯出|下載|重設/i.test(`${control.id} ${control.textContent}`));
  const seen = new Map();
  for (const canvas of document.querySelectorAll("canvas")) {
    let frame = canvas.parentElement;
    while (frame && frame !== document.body && !usable(frame).length && !/^(SECTION|ARTICLE)$/.test(frame.tagName)) frame = frame.parentElement;
    if (!frame || frame === document.body) continue;
    if (!seen.has(frame)) {
      seen.set(frame, groups.length);
      groups.push({ ids: [], steps: usable(frame).flatMap((control, i) => {
        control.dataset.chartCheck = `${groups.length}-${i}`;
        const key = control.dataset.chartCheck;
        return control.tagName === "SELECT" ? [...control.options].map(option => [key, option.value]) : [[key, null, control.textContent.trim().replace(/\s+/g, " ").slice(0, 24)]];
      }) });
    }
    groups[seen.get(frame)].ids.push(canvas.id);
  }
  return groups;
}

const server = process.env.NVM_QA_BASE ? null : await startTestServer(root);
const base = process.env.NVM_QA_BASE || server.base;
const browser = await playwright[engine].launch();
const jobs = pages.flatMap(page => widths.flatMap(width => ["zh", "en"].flatMap(lang => [true, false].map(webfonts => ({ page, width, lang, webfonts })))));
const failures = new Map();
const charts = new Set();
let states = 0;

async function checkPage({ page: file, width, lang, webfonts }) {
  const where = `${width}px ${lang}${webfonts ? "" : " 無網路字型"}`;
  const context = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: width < 800 ? 2 : 1, serviceWorkers: "block", reducedMotion: "reduce" });
  try {
    await context.addInitScript(recordChartText);
    if (!webfonts) await context.route(url => url.origin !== new URL(base).origin, route => route.abort());
    const page = await context.newPage();
    page.setDefaultTimeout(45000);
    await page.goto(`${base}${file}?lang=${lang}`, { waitUntil: "load" });
    await page.evaluate(async () => {
      document.querySelectorAll("details").forEach(details => { details.open = true; });
      for (const canvas of document.querySelectorAll("canvas")) { canvas.scrollIntoView({ block: "center" }); await new Promise(resolve => setTimeout(resolve, 40)); }
      window.dispatchEvent(new Event("resize"));
      await new Promise(resolve => setTimeout(resolve, 200));
    });
    const collect = async (mode, ids) => {
      for (const chart of await page.evaluate(readCharts, [ids, TOLERANCE])) {
        states += 1;
        charts.add(`${file}#${chart.id}`);
        for (const problem of chart.problems) failures.set(`${file}#${chart.id} ${where} ${problem}`, mode);
      }
    };
    await collect("預設", null);
    for (const { ids, steps } of await page.evaluate(findControls)) {
      for (const [key, value, name] of steps) {
        await page.evaluate(async ([key, value]) => {
          const control = document.querySelector(`[data-chart-check="${key}"]`);
          if (value === null) control?.click();
          else if (control) { control.value = value; for (const type of ["input", "change"]) control.dispatchEvent(new Event(type, { bubbles: true })); }
          await new Promise(resolve => setTimeout(resolve, 60));
        }, [key, value]);
        await collect(value ?? name, ids);
      }
    }
  } catch (error) {
    failures.set(`${file} ${where} 檢查中斷：${error.message.slice(0, 200)}`, "-");
  } finally {
    await context.close();
  }
}

await Promise.all(Array.from({ length: 6 }, async () => { for (let job; (job = jobs.shift());) await checkPage(job); }));
await browser.close();
await server?.close();

// 一張圖都沒量到代表檢查本身失效，不能算通過。
if (!charts.size) failures.set("沒有量到任何圖表文字", "-");
for (const [problem, mode] of failures) console.error(`FAIL ${problem}（模式：${mode}）`);
console.log(`Chart text check (${engine}, ${widths.join("/")}px, zh/en, with/without web fonts): ${charts.size} charts, ${states} states, ${failures.size} problems.`);
process.exit(failures.size ? 1 : 0);
