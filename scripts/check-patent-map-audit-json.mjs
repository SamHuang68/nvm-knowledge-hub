// 專利地圖稽核檔核對：docs/research/patent-map/ 下每個 JSON 與探索目錄 schema 都能解析，
// 且不含本機使用者資料夾路徑（發布前路徑清理的守門）。目前沒有產生器讀取這些稽核檔，這裡是它們唯一的自動檢查。
// 只核對 git 追蹤的檔案：工作區內未追蹤的本機草稿不會發布，也不在 CI 的 checkout 裡。
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..');
const tracked = execFileSync('git', ['ls-files', '-z', '--', 'docs/research/patent-map', 'data/nvm-patent-discovery-catalog.schema.json'], {cwd: root, encoding: 'utf8'})
  .split('\0').filter(name => name.endsWith('.json')).sort();
if (!tracked.includes('data/nvm-patent-discovery-catalog.schema.json')) throw new Error('缺少 data/nvm-patent-discovery-catalog.schema.json');
const files = tracked.map(name => path.join(root, name));
const localUserPath = /[A-Za-z]:(?:\\+|\/)Users(?:\\+|\/)/u;
const failures = [];
for (const file of files) {
  const rel = path.relative(root, file).split(path.sep).join('/');
  const text = fs.readFileSync(file, 'utf8').replace(/^﻿/u, '');
  try { JSON.parse(text); } catch (error) { failures.push(`${rel}：JSON 無法解析（${error.message}）`); continue; }
  if (localUserPath.test(text)) failures.push(`${rel}：含本機使用者資料夾路徑`);
}
if (failures.length) {
  console.error(failures.join('\n'));
  console.error(`未通過：${failures.length} / ${files.length} 個檔案。`);
  process.exit(1);
}
console.log(`通過：${files.length} 個專利地圖稽核 JSON 可解析，且不含本機使用者資料夾路徑。`);
