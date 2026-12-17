#!/usr/bin/env node
// 全站搜尋涵蓋檢查（8D：PR #204 Reliability、PR #205 Caliptra／OpenTitan 合併後無法被全站搜尋找到）。
// 全站搜尋由 site-language.js 在每一頁掛載 search-controller.js，其主題來源是
// data/nvm-search-index.js（window.NVMTopicIndex，由 atlas 生成的章節索引）與 search-controller.js 內的 PAGE_CATALOG。
// hub.js 的 SEARCH_INDEX 只在少數頁面載入，不能當作全站涵蓋依據。
// 規則：data/public-routes.json 的每個完整公開頁面，除非 robots 為 noindex，都必須至少有一筆主題項目指向該頁。
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const defaultRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function readTopicIndex(root) {
  const context = { window: {} };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(path.join(root, "data/nvm-search-index.js"), "utf8"), context, { timeout: 5000, filename: "data/nvm-search-index.js" });
  if (!Array.isArray(context.window.NVMTopicIndex)) throw new Error("data/nvm-search-index.js 未定義 window.NVMTopicIndex 陣列");
  return context.window.NVMTopicIndex;
}

function readPageCatalog(root) {
  const source = fs.readFileSync(path.join(root, "search-controller.js"), "utf8");
  const start = source.indexOf("const PAGE_CATALOG = [");
  if (start < 0) throw new Error("search-controller.js 找不到 PAGE_CATALOG");
  const open = source.indexOf("[", start);
  const close = source.indexOf("\n  ];", open);
  if (close < 0) throw new Error("search-controller.js 的 PAGE_CATALOG 結尾無法辨識");
  const literal = source.slice(open, close + 4);
  const catalog = vm.runInNewContext("(" + literal + ")", Object.create(null), { timeout: 5000 });
  if (!Array.isArray(catalog)) throw new Error("PAGE_CATALOG 不是陣列");
  return catalog;
}

function routeOf(url) {
  if (typeof url !== "string" || !url) return null;
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/iu.test(url)) return null;
  let route = url.split("#")[0].split("?")[0].replace(/^\.\//u, "").replace(/^\//u, "");
  if (route === "" || route.endsWith("/")) route += "index.html";
  // 搜尋結果會依語言把 atlas 轉到中文版，兩者視為同一公開內容。
  if (route === "nvm-technology-atlas-zh.html") route = "nvm-technology-atlas.html";
  return route;
}

function isNoindex(root, page) {
  const html = fs.readFileSync(path.join(root, page), "utf8");
  const robots = html.match(/<meta\s+name=["']robots["']\s+content=["']([^"']*)["']/iu);
  return Boolean(robots && /\bnoindex\b/iu.test(robots[1]));
}

export function inspectSearchCoverage(root = defaultRoot) {
  const routes = JSON.parse(fs.readFileSync(path.join(root, "data/public-routes.json"), "utf8"));
  const topicIndex = readTopicIndex(root);
  const pageCatalog = readPageCatalog(root);
  const counts = new Map();
  for (const item of [...topicIndex, ...pageCatalog]) {
    const route = routeOf(item?.url);
    if (route) counts.set(route, (counts.get(route) ?? 0) + 1);
  }
  const failures = [];
  const excluded = [];
  let checked = 0;
  for (const page of routes.pages) {
    if (isNoindex(root, page)) { excluded.push(page); continue; }
    checked += 1;
    if (!counts.get(routeOf(page))) {
      failures.push(page + "：全站搜尋沒有任何主題項目指向此公開頁面（請在 search-controller.js 的 PAGE_CATALOG 登錄，或在 data/nvm-search-index.js 產生對應項目）");
    }
  }
  return { checked, excluded, failures, topicEntries: topicIndex.length, catalogEntries: pageCatalog.length };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const rootArg = process.argv.indexOf("--root");
  const root = rootArg > 0 ? path.resolve(process.argv[rootArg + 1]) : defaultRoot;
  try {
    const result = inspectSearchCoverage(root);
    if (result.failures.length) {
      console.error("全站搜尋涵蓋檢查失敗：\n" + result.failures.map(item => "- " + item).join("\n"));
      process.exitCode = 1;
    } else {
      console.log("通過：" + result.checked + " 個可索引公開頁面都至少有一筆全站搜尋主題（NVMTopicIndex " + result.topicEntries + " 筆、PAGE_CATALOG " + result.catalogEntries + " 筆）；noindex 排除 " + result.excluded.length + " 頁：" + result.excluded.join("、"));
    }
  } catch (error) {
    console.error("全站搜尋涵蓋檢查無法完成：" + error.message);
    process.exitCode = 1;
  }
}
