import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import os from 'node:os';
import {execFileSync} from 'node:child_process';

const root=path.resolve(import.meta.dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8').replace(/^\uFEFF/u,'').replaceAll('\r\n','\n');
// 比對基準預設為 main 的分岔點；可用 VALIDATION_BASE 指定。原本固定在 v1.6.0 的一次性更正比對已隨該版完成，不再重跑。
const git=args=>execFileSync('git',args,{cwd:root,encoding:'utf8',maxBuffer:64*1024*1024});
const base=process.env.VALIDATION_BASE||git(['merge-base','HEAD','origin/main']).trim();
const original=file=>git(['show',`${base}:${file}`]).replaceAll('\r\n','\n');
const {validateVendorPatentMaps}=await import('./nvm-vendor-patent-maps-ui.mjs');
const {PATENT_ANCHOR}=await import('./atlas-page-links.mjs');
const pkg=JSON.parse(read('package.json')), lock=JSON.parse(read('package-lock.json'));
assert.match(pkg.version,/^\d+\.\d+\.\d+$/); assert.equal(lock.version,pkg.version); assert.equal(lock.packages[''].version,pkg.version);
const idsIn=html=>[...html.matchAll(/\sid="([^"]+)"/g)].map(match=>match[1]);
const publicationsByLanguage=[];
for (const [suffix,patentPage,atlasPage] of [['','nvm-patent-maps-zh.html','nvm-technology-atlas-zh.html'],['-en','nvm-patent-maps.html','nvm-technology-atlas.html']]) {
  const actual=JSON.parse(read(`data/nvm-vendor-patent-maps${suffix}.json`));
  validateVendorPatentMaps(actual);
  assert.deepEqual(JSON.parse(read(`data/nvm-knowledge-data${suffix}.json`)).vendorPatentMaps,actual,'生成資料套件共用同一統計來源');
  const records=actual.vendors.flatMap(vendor=>vendor.families.flatMap(family=>family.patents.map(patent=>({anchor:`vendor-patent-${family.id}-${patent.id}`,id:patent.id}))));
  publicationsByLanguage.push(records.map(record=>record.anchor));
  // 專利地圖頁：每筆案卷恰有一張卡片與可引用的錨點，沒有重複錨點。
  const html=read(patentPage),anchors=idsIn(html),anchorSet=new Set(anchors);
  assert.equal(anchorSet.size,anchors.length,`${patentPage} 沒有重複錨點`);
  assert.deepEqual([...html.matchAll(/<div data-map-record[^>]*data-map-id="([^"]+)"/g)].map(match=>match[1]).sort(),records.map(record=>record.id).sort(),`${patentPage} 案卷與來源資料逐筆相同`);
  for(const {anchor} of records)assert.ok(anchorSet.has(anchor),`${patentPage} 缺少案卷錨點：${anchor}`);
  // 技術全景頁：專利地圖只在獨立頁，兩頁不各留一份。
  const atlas=read(atlasPage);
  assert.ok(!atlas.includes('data-map-record')&&!idsIn(atlas).some(id=>PATENT_ANCHOR.test(id)),`${atlasPage} 不再含專利地圖內容`);
}
assert.deepEqual(publicationsByLanguage[0],publicationsByLanguage[1],'中英文案卷相同、順序相同');
// 隔離執行保留的六個入口：修復指定廠商、保留其他資料、再次執行冪等。
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'nvm-reviewed-'));
try {
 fs.mkdirSync(path.join(temp,'data'));
 const scopes=[null,['ememory','kilopass','sidense','attopsemi'],['ymc','impinj-aeon','nscore'],['sst','floadia'],['everspin','weebit'],['pufsecurity']];
 for(const [index,scope] of scopes.entries()){
  const expected={};
  for(const suffix of ['','-en']){
   const sourceFile=`data/nvm-vendor-patent-maps${suffix}.json`,targetFile=`data/nvm-knowledge-data${suffix}.json`;
   fs.writeFileSync(path.join(temp,sourceFile),read(sourceFile));
   const target=JSON.parse(read(targetFile)); expected[suffix]=structuredClone(target);
   target.vendorPatentMaps.vendors.forEach(v=>{if(!scope||scope.includes(v.id))v.strategy='待同步';});
   fs.writeFileSync(path.join(temp,targetFile),JSON.stringify(target));
  }
  const script=index?`update-stage${index}-dossiers.mjs`:'enrich-patents.mjs';
  for(let repeat=0;repeat<2;repeat++){
   execFileSync(process.execPath,[path.join(root,'scripts',script)],{cwd:temp,stdio:'pipe'});
   for(const suffix of ['','-en']){
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(temp,`data/nvm-knowledge-data${suffix}.json`),'utf8')),expected[suffix],'入口同步及冪等，其他知識保全');
    assert.equal(fs.readFileSync(path.join(temp,`data/nvm-vendor-patent-maps${suffix}.json`),'utf8'),read(`data/nvm-vendor-patent-maps${suffix}.json`),'正式來源不被寫入');
   }
  }
  const broken=JSON.parse(read('data/nvm-vendor-patent-maps-en.json'));
  delete broken.vendors.find(v=>v.id==='ememory').families[0].patents[0].researchSources;
  fs.writeFileSync(path.join(temp,'data/nvm-vendor-patent-maps-en.json'),JSON.stringify(broken));
  const before=['','-en'].map(suffix=>fs.readFileSync(path.join(temp,`data/nvm-knowledge-data${suffix}.json`),'utf8'));
  assert.throws(()=>execFileSync(process.execPath,[path.join(root,'scripts',script)],{cwd:temp,stdio:'pipe'}),'缺來源案卷拒絕同步');
  assert.deepEqual(['','-en'].map(suffix=>fs.readFileSync(path.join(temp,`data/nvm-knowledge-data${suffix}.json`),'utf8')),before,'英文失敗時中文亦不寫入');
 }
} finally {assert.equal(path.dirname(path.resolve(temp)),path.resolve(os.tmpdir()));fs.rmSync(temp,{recursive:true,force:true});}
const sandbox={self:{}}; vm.runInNewContext(read('data/offline-manifest.js'),sandbox);
for (const file of ['nvm-technology-atlas.html','nvm-technology-atlas-zh.html','nvm-patent-maps.html','nvm-patent-maps-zh.html','nvm-technology-atlas.js','nvm-vendor-patent-maps.css']) {
  assert.equal(sandbox.self.NVMOfflineManifest.digests[file],crypto.createHash('sha256').update(read(file)).digest('hex'),`離線資源同步：${file}`);
}
const policy=JSON.parse(read('data/public-release-policy.json'));
const originalPolicy=JSON.parse(original('data/public-release-policy.json'));
for (const key of ['allowedClassifications','blockedClassifications','blockedAttachmentExtensions','allowedAttachmentExceptions','attachmentExceptionEvidence']) assert.deepEqual(policy[key],originalPolicy[key],'公開資料／附件限制未降低');
for (const item of policy.localizedSourcePathExceptions) assert.ok(item.basis && fs.statSync(path.join(root,item.path)).isFile(),'來源路徑例外均有實體檔與說明');
const sourceExceptions=new Set(policy.localizedSourcePathExceptions.map(item=>item.path));
const addedPaths=execFileSync('git',['diff','--name-only','--diff-filter=A','-z',base,'HEAD'],{cwd:root,encoding:'utf8'}).split('\0').filter(Boolean);
for (const file of addedPaths) {
  if (/[^\x00-\x7F]/u.test(file)) assert.ok(sourceExceptions.has(file),`新增繁體中文來源路徑須登記精確例外：${file}`);
}
console.log(`專利地圖產物核對通過：版本一致、兩種語言各 ${publicationsByLanguage[0].length} 筆案卷逐筆對應、技術全景不留第二份、六項離線資源同步、公開範圍與新增來源命名保持。`);
execFileSync(process.execPath,['scripts/build-release-lineage.mjs','--check'],{cwd:root,stdio:'inherit'});
