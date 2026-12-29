// 已查證不成立或沒有來源支持的說法，不得再出現在網站。只比對文字，不判斷新說法是否正確。
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ANTIFUSE_RETENTION, antifuseRetentionYears } from '../teaching-model-shared.js';
import { AUTOMOTIVE_NVM_PHYSICS } from '../automotive-mission-profile.js';
import { AUTOMOTIVE_HIGH_TEMP_TECH_PROFILES } from '../automotive-high-temp-sic-gan-simulator.js';
import { calculateBlackboxJournal } from '../automotive-blackbox-journal-calculator.js';
import { OPTICAL_NVM_TECHS } from '../cpo-siph-nvm-simulator.js';
import { DEEP_SPACE_TECH_PROFILES } from '../deep-space-sel-retention-simulator.js';
import { PQC_ALGORITHMS } from '../pqc-hardware-rot-ledger-simulator.js';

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
  [/(?:ISO 26262|AEC-Q100|\bFIPS[ _]\d)[^。;<'"`]{0,24}(?:Verified|Qualified|Compliant|COMPLIANT|安全合規】)|ASIL-[A-D] (?:Fully Compliant|COMPLIANT|Verified|Qualified|滿分適配)/u, '試算器只能說達到模型門檻，不能說符合或通過標準'],
  [/(?:完全符合|嚴格達標|嚴格符合|完整合規)[^。]{0,60}(?:ISO 26262|AEC-Q100|FIPS|標準|預算)|嚴格達標 \(PASS\)|設計評估合格|Design Qualified:|Silicon Proven Closure/u, '試算結果不是合格判定'],
  [/引腳實測|實測壓降|晶片實測結案|（實測 \$\{|\(measured \$\{/u, '這是計算值，不是實測'],
  [/(?:SK 海力士|SK Hynix)[^。;；]{0,60}(?:N12FFC\+|16-Hi \((?:TSMC|台積電) 12nm)|下一代邁入 3nm|advancing to 3nm class/iu, 'SK 海力士 HBM4 底座晶粒用台積電哪個製程，沒有第一方說法；原廠公告的 HBM4E 為 12nm'],
  [/極敏感（磁退火風險）|Sensitive \(Demag Risk\)/iu, '台積電與 GF 的嵌入式 MRAM 公開寫支援迴焊；能否迴焊依巨集'],
  [/orbitFitPerMbit|太空軌道 FIT 率|軌道 FIT 失效率|軌道(?:預測|預估)?失效率(?:僅約|為)|ORBITAL FIT RATE|estimated orbital failure rate/iu, '重離子截面不能乘質子通量得到軌道失效率；本站沒有計算這個值'],
  [/WL=BL=V_INH|3 倍速(?:雙脈衝|寫入)|3x dual-pulse|共用(?:擴散)?井[^。]{0,24}縮減 35%|[-–]35% (?:shared-well |macro )*area/iu, '億而得 5 件美國反熔絲公報的權利項與說明書沒有這些數字'],
];
const genericLinks = new Set(['www.nxp.com', 'www.infineon.com', 'www.st.com', 'www.synopsys.com']);
const files = [
  ...readdirSync(root).filter(name => /\.(?:html|js)$/u.test(name)),
  ...['comparison-systems', 'industry-research', 'knowledge-data'].flatMap(name => [`data/nvm-${name}.json`, `data/nvm-${name}-en.json`]),
  'data/nvm-search-index.js',
  'whitepaper/index.html', 'whitepaper/assets/whitepaper.js', 'whitepaper/assets/whitepaper_i18n.js',
];

// 先確認每條規則真的抓得到舊句，避免檢查空轉。
const samples = ['28nm FD-SOI 整合 ePCM；相變材料為 Ge2Sb2Te5 (GST)', 'tRoot 模組，符合 PSA Certified Level 3。', '100% Immune to Reflow', 'Global Benchmark (10B+ dies)', '零電容斷電保護 (Capacitor-Free PLP)', '支援無停機 OTA', '車規 Grade 0 (45nm/28nm) NOR Flash', 'achieving sub-50ms instant-on boot', '次微安級 (Sub-µA) 感測放大器', '0.0 (IMMUNE)', '100M+ 出貨 · PSA L3', 'ISO 26262 ASIL-D Verified', '完全符合 ISO 26262 ASIL-D 汽車最高安全完整性。', '晶圓輸入引腳實測', 'SK 海力士 HBM4 Base Die 委託台積電 12nm (N12FFC+) 代工', 'Sensitive (Demag Risk)', '太空軌道 FIT 率', '交錯 3 倍速雙脈衝寫入與共用井單高壓軌（面積縮減 35%）'];
assert.equal(samples.length, retired.length);
retired.forEach(([pattern], index) => assert.match(samples[index], pattern));

const failures = [];
// AntiFuse 留存只能有一組教學假設；種子長度依 FIPS 203（64 bytes）與 FIPS 204（32 bytes）。
const near = (actual, expected) => Math.abs(actual / expected - 1) < 1e-9;
const { activationEnergyEv } = ANTIFUSE_RETENTION;
const antifuse = [
  ['車用任務剖面', AUTOMOTIVE_NVM_PHYSICS.antifuse_otp.eaEV === activationEnergyEv],
  ['高溫功率元件', AUTOMOTIVE_HIGH_TEMP_TECH_PROFILES.antifuse.activationEnergyEa === activationEnergyEv && near(AUTOMOTIVE_HIGH_TEMP_TECH_PROFILES.antifuse.baseLifetimeYears, antifuseRetentionYears(125))],
  ['矽光子', OPTICAL_NVM_TECHS.antifuse_zero_static.activationEnergyEv === activationEnergyEv && near(OPTICAL_NVM_TECHS.antifuse_zero_static.baseRetentionYears85C, antifuseRetentionYears(85))],
  ['深空', Object.values(DEEP_SPACE_TECH_PROFILES)[0].activationEnergyEv === activationEnergyEv && near(Object.values(DEEP_SPACE_TECH_PROFILES)[0].baseRetentionYears125C, antifuseRetentionYears(125))],
  ['事件記錄器', near(calculateBlackboxJournal({ nvmTechKey: 'antifuse_dense', junctionTempC: 175 }).deratedRetentionYears, antifuseRetentionYears(175))],
];
for (const [name, same] of antifuse) if (!same) failures.push(`${name}試算器的 AntiFuse 留存假設和 teaching-model-shared.js 不同`);
for (const { nameEn, seedBytes } of Object.values(PQC_ALGORITHMS)) {
  if (seedBytes !== (nameEn.includes('ML-KEM') ? 64 : 32)) failures.push(`${nameEn} 的種子長度是 ${seedBytes} bytes，與 FIPS 203／204 不符`);
}
for (const [row] of readFileSync(resolve(root, 'memory-evidence.html'), 'utf8').matchAll(/<tr[\s\S]*?<\/tr>/gu)) {
  if (/ML-DSA-\d+ \(FIPS 204\)/u.test(row) && /64 Bytes/u.test(row)) failures.push('memory-evidence.html 的 ML-DSA 種子應為 32 bytes（FIPS 204）');
}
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
