#!/usr/bin/env node
// 檢查 sitemap.xml 與 _headers：網址與各頁 canonical 一一對應、lastmod 格式正確且與頁內日期相同、不列 noindex 頁，
// 以及 Cloudflare Pages 全站安全標頭仍在。只讀檔案，不連網。
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const base = 'https://hub.samhuang68.org/';
const failures = [];
// Windows 工作副本可能是 CRLF；JS 的 . 不吃 \r，先統一成 LF 再比對。
const read = file => fs.readFileSync(path.join(root, file), 'utf8').replaceAll('\r\n', '\n');

const sitemap = read('sitemap.xml');
const entries = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(match => ({
  loc: match[1].match(/<loc>([^<]+)<\/loc>/)?.[1]?.trim(),
  lastmod: match[1].match(/<lastmod>([^<]+)<\/lastmod>/)?.[1]?.trim()
}));
if (!entries.length) failures.push('sitemap.xml 沒有任何 <url>');
const today = new Date().toISOString().slice(0, 10);
const seen = new Set();
for (const {loc, lastmod} of entries) {
  if (!loc?.startsWith(base)) { failures.push(`sitemap 網址必須以 ${base} 開頭：${loc}`); continue; }
  if (seen.has(loc)) failures.push(`sitemap 網址重複：${loc}`);
  seen.add(loc);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(lastmod ?? '')) failures.push(`${loc} 的 lastmod 不是 YYYY-MM-DD：${lastmod}`);
  else if (lastmod > today) failures.push(`${loc} 的 lastmod 在未來：${lastmod}`);
  const relative = loc.slice(base.length);
  // Cloudflare Pages 以 308 把 .html 導向無副檔名路徑，sitemap 與 canonical 一律使用最終網址。
  if (relative.endsWith('.html')) failures.push(`sitemap 網址不可帶 .html（Cloudflare 會 308 轉址）：${loc}`);
  const file = relative === '' || relative.endsWith('/') ? `${relative}index.html` : relative.endsWith('.html') ? relative : `${relative}.html`;
  if (!fs.existsSync(path.join(root, file))) { failures.push(`sitemap 指向不存在的檔案：${file}`); continue; }
  const html = read(file);
  const canonical = html.match(/<link\b[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["']/i)?.[1];
  if (canonical !== loc) failures.push(`${file} 的 canonical（${canonical}）與 sitemap（${loc}）不一致`);
  if (/<meta\b[^>]*name=["']robots["'][^>]*noindex/i.test(html)) failures.push(`${file} 標了 noindex，不可列入 sitemap`);
  for (const [, label, date] of html.matchAll(/(dateModified|article:modified_time)["'](?:\s*:\s*|\s+content=)["'](\d{4}-\d{2}-\d{2})/g)) {
    if (date !== lastmod) failures.push(`${file} 的 ${label}（${date}）與 sitemap lastmod（${lastmod}）不同`);
  }
}

const headers = read('_headers');
const globalBlock = headers.match(/^\/\*\s*\n((?:[ \t]+.+\n?)+)/m)?.[1] ?? '';
for (const required of ['X-Content-Type-Options: nosniff', 'Referrer-Policy:', 'X-Frame-Options:', 'Permissions-Policy:']) {
  if (!globalBlock.includes(required)) failures.push(`_headers 的 /* 區塊缺少 ${required}`);
}
for (const line of headers.split('\n')) {
  if (/^[ \t]+\S/.test(line) && !/^[ \t]+[A-Za-z-]+: \S/.test(line)) failures.push(`_headers 標頭格式錯誤：${line.trim()}`);
}

if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}
console.log(`sitemap 與標頭檢查通過：${entries.length} 個網址與 canonical 一致，全站安全標頭齊全。`);
