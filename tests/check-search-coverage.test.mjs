// 全站搜尋涵蓋檢查的正反例：修正後的樹應通過；移除任一公開頁面的搜尋登錄、或新增未登錄頁面時應失敗。
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { inspectSearchCoverage } from "../scripts/check-search-coverage.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const gate = path.join(root, "scripts/check-release-gates.mjs");
const inputs = ["data/public-routes.json", "data/nvm-search-index.js", "search-controller.js"];

function fixture(mutate) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nvm-search-coverage-"));
  const routes = JSON.parse(fs.readFileSync(path.join(root, "data/public-routes.json"), "utf8"));
  for (const file of [...inputs, ...routes.pages]) {
    fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    fs.copyFileSync(path.join(root, file), path.join(dir, file));
  }
  mutate?.(dir, routes);
  return dir;
}

function removeCatalogEntries(dir, page) {
  const file = path.join(dir, "search-controller.js");
  const source = fs.readFileSync(file, "utf8");
  const kept = source.split("\n").filter(line => !(line.includes("url:'" + page + "'") && /^\s*\{title_zh:/u.test(line)));
  assert.notEqual(kept.length, source.split("\n").length, "fixture must remove a PAGE_CATALOG entry for " + page);
  fs.writeFileSync(file, kept.join("\n"));
}

test("目前的樹：每個可索引公開頁面都有全站搜尋主題", () => {
  const result = inspectSearchCoverage(root);
  assert.deepEqual(result.failures, []);
  assert.deepEqual(result.excluded.sort(), ["404.html", "tools/whitepaper-studio/index.html"]);
});

for (const page of ["reliability-nvm.html", "security-rot-caliptra-opentitan.html"]) {
  test("移除 " + page + " 的 PAGE_CATALOG 登錄時檢查失敗", () => {
    const dir = fixture(d => removeCatalogEntries(d, page));
    try {
      const result = inspectSearchCoverage(dir);
      assert.equal(result.failures.length, 1);
      assert.match(result.failures[0], new RegExp("^" + page.replace(/\./g, "\\.") + "："));
    } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  });
}

test("新增可索引公開頁面但未登錄搜尋時檢查失敗", () => {
  const dir = fixture((d, routes) => {
    fs.copyFileSync(path.join(root, "memory-physics.html"), path.join(d, "future-topic.html"));
    routes.pages.push("future-topic.html");
    fs.writeFileSync(path.join(d, "data/public-routes.json"), JSON.stringify(routes, null, 2));
  });
  try {
    const result = inspectSearchCoverage(dir);
    assert.equal(result.failures.length, 1);
    assert.match(result.failures[0], /^future-topic\.html：/u);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test("發布閘門（CI 封裝步驟每次執行）在頁面缺少搜尋登錄時失敗", () => {
  const pass = spawnSync(process.execPath, [gate], { cwd: root, encoding: "utf8" });
  assert.equal(pass.status, 0, pass.stderr);
  const backup = fs.readFileSync(path.join(root, "search-controller.js"), "utf8");
  const dir = fixture(d => removeCatalogEntries(d, "security-rot-caliptra-opentitan.html"));
  try {
    fs.writeFileSync(path.join(root, "search-controller.js"), fs.readFileSync(path.join(dir, "search-controller.js")));
    const fail = spawnSync(process.execPath, [gate], { cwd: root, encoding: "utf8" });
    assert.equal(fail.status, 1);
    assert.match(fail.stderr, /security-rot-caliptra-opentitan\.html：全站搜尋沒有任何主題項目/u);
  } finally {
    fs.writeFileSync(path.join(root, "search-controller.js"), backup);
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
