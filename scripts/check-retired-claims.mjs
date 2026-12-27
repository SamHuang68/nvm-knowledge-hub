// 已查證不成立或沒有來源支持的說法，不得再出現在網站。只比對文字，不判斷新說法是否正確。
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const retired = [
  [/(?:Stellar|ePCM|FD-SOI|STMicro)[^。]{0,160}Ge2Sb2Te5|Ge2Sb2Te5[^。]{0,80}(?:Stellar|ePCM|FD-SOI|STMicro)/u, 'ST 的原廠簡報說明一般 Ge2Sb2Te5 不適用車用溫度；ST 只公開 GST 合金，沒有比例（V17）'],
  [/tRoot.{0,200}(?:符合|compliant with|compliant).{0,20}PSA Certified Level 3/iu, 'Synopsys 頁面沒有指明 tRoot 的 PSA 等級'],
  [/100% 免疫迴焊|100% Immune to Reflow|100% 絕對免疫|100% Absolute Immune/iu, '回焊能力看具名 IP 的資格報告'],
  [/全球量產標竿（數百億顆出貨）|Global Benchmark \(10B\+ dies\)/iu, '「數百億顆」是 NeoBit（浮閘）的數字；Synopsys 反熔絲是「原廠稱超過 100 億顆」，要寫明是誰說的'],
  [/零電容斷電保護|無電容斷電保護|Capacitor-Free P(?:LP|ower)/iu, '原廠文件只支持減少備援電容（V15）'],
  [/無停機 OTA|zero-downtime OTA/iu, 'ST 頁面沒有證明更新時不停機'],
  [/45nm\/28nm\)? NOR|NOR Flash[^。.]{0,20}\(45nm\/28nm\)/iu, '華邦公開到 45nm，沒有 28nm NOR 或 Grade 0 的公開依據'],
  [/50ms 內極速冷啟動|sub-50ms instant-on/iu, '冷啟動時間沒有出處，取決於容量、介面與驗證流程'],
  [/次微安級 \(Sub-µA\)|sub-microampere read sensing/iu, 'Synopsys 的 AEON 頁面沒有列讀取電流'],
  [/0(?:\.0)? \(immune\)|極限環境驗證通過|Extreme Environment Qualified|Deep Space Qualified|Rad-Hard Verified/iu, '這是試算結果，不是認證或免疫'],
  [/100M\+ (?:出貨|Shipped)|累計出貨超過 100 億顆 · 晶圓代工基準|10B\+ Units Shipped · Foundry/iu, '出貨量要寫明是誰說的；OTP-PUF 的 1 億顆沒有公開出處'],
];
const genericLinks = new Set(['www.nxp.com', 'www.infineon.com', 'www.st.com', 'www.synopsys.com']);
const files = [
  ...readdirSync(root).filter(name => /\.(?:html|js)$/u.test(name)),
  ...['comparison-systems', 'industry-research', 'knowledge-data'].flatMap(name => [`data/nvm-${name}.json`, `data/nvm-${name}-en.json`]),
  'data/nvm-search-index.js',
  'whitepaper/index.html', 'whitepaper/assets/whitepaper.js', 'whitepaper/assets/whitepaper_i18n.js',
];

// 先確認每條規則真的抓得到舊句，避免檢查空轉。
const samples = ['28nm FD-SOI 整合 ePCM；相變材料為 Ge2Sb2Te5 (GST)', 'tRoot 模組，符合 PSA Certified Level 3。', '100% Immune to Reflow', 'Global Benchmark (10B+ dies)', '零電容斷電保護 (Capacitor-Free PLP)', '支援無停機 OTA', '車規 Grade 0 (45nm/28nm) NOR Flash', 'achieving sub-50ms instant-on boot', '次微安級 (Sub-µA) 感測放大器', '0.0 (IMMUNE)', '100M+ 出貨 · PSA L3'];
assert.equal(samples.length, retired.length);
retired.forEach(([pattern], index) => assert.match(samples[index], pattern));

const failures = [];
for (const file of files) {
  readFileSync(resolve(root, file), 'utf8').split('\n').forEach((line, index) => {
    const text = line.replace(/<[^>]+>/gu, '');
    for (const [pattern, reason] of retired) if (pattern.test(text)) failures.push(`${file}:${index + 1} ${pattern}：${reason}`);
    if (/documentElement\.lang\s*===\s*'zh(?:-TW)?'/u.test(line)) failures.push(`${file}:${index + 1} 網站中文代碼是 zh-Hant，請用 startsWith('zh')，否則中文讀者會看到英文`);
  });
}
for (const suffix of ['', '-en']) {
  const { sources } = JSON.parse(readFileSync(resolve(root, `data/nvm-industry-research${suffix}.json`), 'utf8'));
  assert.ok(sources.length > 0);
  for (const source of sources) {
    const url = new URL(source.url);
    if (genericLinks.has(url.hostname) && url.pathname === '/') failures.push(`來源 ${source.id} 只指到首頁：${source.url}`);
  }
}
if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}
console.log(`已撤回說法檢查通過：${retired.length} 條規則、${files.length} 個檔案。`);
