import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { loadPublicRoutes, assertDeclaredHtml } from "./public-routes.mjs";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(scriptDir, "..");
const dataDir = path.join(root, "data");
const failures = [];
const policy = JSON.parse(fs.readFileSync(path.join(dataDir, "public-release-policy.json"), "utf8"));
const pov = JSON.parse(fs.readFileSync(path.join(dataDir, "institutional-pov-contract.json"), "utf8"));
const ai = JSON.parse(fs.readFileSync(path.join(dataDir, "ai-nvm-opportunities-knowledge.json"), "utf8"));

const normalize = value => value.replace(/\s+/gu, " ").trim();
const stripMarkup = value => normalize(value.replace(/<script\b[\s\S]*?<\/script>/giu, " ").replace(/<style\b[\s\S]*?<\/style>/giu, " ").replace(/<[^>]+>/gu, " ").replace(/&[^;]+;/gu, " "));
const stripClosingGlyphs = value => value.replace(/[”’"'）)}\]】》]+$/gu, "").trimEnd();
const endsWithSentencePunctuation = value => /[。.!?！？]$/u.test(stripClosingGlyphs(value));
const hash = value => crypto.createHash("sha256").update(value, "utf8").digest("hex");

const walk = directory => fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
  if ([".git", "node_modules", "qa", ".loop-engineering"].includes(entry.name)) return [];
  const target = path.join(directory, entry.name);
  return entry.isDirectory() ? walk(target) : [target];
});

const files = walk(root);
// 本輪 AGENTS.md 明示新檔名使用臺灣繁體中文；僅接受有依據的確切來源路徑。
const localizedSourcePaths = new Set();
for (const exception of policy.localizedSourcePathExceptions ?? []) {
  const relative = exception.path;
  const resolved = typeof relative === 'string' ? path.resolve(root, relative) : '';
  if (!relative || !exception.basis || !/\.(?:css|js|mjs|md|py|json|yml)$/u.test(relative) || relative.includes('\\') || relative.split('/').includes('..') || !resolved.startsWith(root + path.sep) || !fs.existsSync(resolved) || !fs.lstatSync(resolved).isFile() || localizedSourcePaths.has(relative)) {
    failures.push(`繁體中文來源路徑例外無效：${relative ?? '未指定'}`);
    continue;
  }
  localizedSourcePaths.add(relative);
}
for (const file of files) {
  const relative = path.relative(root, file).replaceAll("\\", "/");
  if (/[^\x00-\x7F]/u.test(relative) && !localizedSourcePaths.has(relative)) {
    failures.push(`non-ASCII path prohibited by naming policy: ${relative}`);
  }
}
const attachmentEvidence = new Map((policy.attachmentExceptionEvidence ?? []).map(record => [record.path, record]));
for (const exception of policy.allowedAttachmentExceptions) {
  const record = attachmentEvidence.get(exception);
  const file = path.resolve(root, exception);
  if (!record || !/^[a-f0-9]{64}$/u.test(record.sha256 ?? '') || !/^[a-f0-9]{40}$/u.test(record.releasedBaseline ?? '') || !record.basis) {
    failures.push(`附件例外缺少確切的既有發布證據：${exception}`);
    continue;
  }
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex') !== record.sha256) {
    failures.push(`附件與核對過的既有公開版本不同：${exception}`);
  }
}
for (const file of files) {
  const relative = path.relative(root, file).replaceAll("\\", "/");
  const extension = path.extname(file).toLowerCase();
  if (policy.blockedAttachmentExtensions.includes(extension) && !policy.allowedAttachmentExceptions.includes(relative)) {
    failures.push(`blocked public attachment: ${relative}`);
  }
}

const inspectClassification = (value, locator) => {
  if (Array.isArray(value)) return value.forEach((item, index) => inspectClassification(item, `${locator}[${index}]`));
  if (!value || typeof value !== "object") return;
  for (const [key, child] of Object.entries(value)) {
    if (key === "classification" && typeof child === "string" && policy.blockedClassifications.includes(child)) {
      failures.push(`${locator}.${key}: public data contains ${child}`);
    }
    inspectClassification(child, `${locator}.${key}`);
  }
};

for (const file of files.filter(file => file.startsWith(dataDir) && file.endsWith(".json"))) {
  inspectClassification(JSON.parse(fs.readFileSync(file, "utf8")), path.relative(root, file));
}

if (policy.failMode !== "closed") failures.push("public release policy must fail closed");
if (pov.povContractId !== policy.requiredPovContractId) failures.push("POV contract and release policy are not bound");
if (pov.schemaVersion !== "2.0") failures.push("POV contract package must use schemaVersion 2.0");
if (pov.defaultScopeId !== pov.contracts?.knowledgeHub?.contractId) failures.push("POV default scope must resolve to the neutral Hub contract");
const validArtifactModes = new Set(["neutral-editorial", "neutral-comparison", "first-party-paper", "first-party-sales"]);
const contractIds = new Set();
for (const [name, contract] of Object.entries(pov.contracts ?? {})) {
  for (const key of ["contractId", "scope", "authorOrganization", "sponsorOrganization", "artifactMode", "audience", "institutionalStance", "sponsorActorLabel", "allowedSpeakerConstructions", "externalActorLabels", "evidenceTaxonomyLabels", "responsibilityOwners", "closingOwner", "flagPatterns", "allowedContexts", "domBinding"]) {
    if (contract[key] === undefined || contract[key] === "") failures.push(`POV contract ${name} lacks ${key}`);
  }
  if (contractIds.has(contract.contractId)) failures.push(`duplicate POV contract ID: ${contract.contractId}`);
  contractIds.add(contract.contractId);
  if (!validArtifactModes.has(contract.artifactMode)) failures.push(`POV contract ${name} uses unsupported artifact mode ${contract.artifactMode}`);
}
if (pov.sharePointOwnerMapping?.ContentOwnerKey?.type !== "Single line text") failures.push("ContentOwnerKey must remain a text key");
if (pov.sharePointOwnerMapping?.ContentOwnerUPN?.type !== "Person" || pov.sharePointOwnerMapping.ContentOwnerUPN.publicValue !== null) {
  failures.push("ContentOwnerUPN must remain an unresolved corporate Person field in the public package");
}

const htmlFiles = files.filter(file => file.endsWith(".html"));
const routes = loadPublicRoutes(root);
// 站內搜尋的清單是手寫的；新頁或首頁工具漏登時在這裡擋下。
const searchUrls = [...fs.readFileSync(path.join(root, "search-controller.js"), "utf8").matchAll(/\burl:'([^']+)'/gu)].map(match => match[1]);
const searchPages = new Set(searchUrls.map(url => url.split("#")[0].replace(/(^|\/)$/u, "$1index.html")));
const catalog = JSON.parse(fs.readFileSync(path.join(dataDir, "nvm-knowledge-catalog.json"), "utf8"));
for (const link of catalog.experiments.flatMap(group => group.links)) {
  if (!searchUrls.includes(link.url)) failures.push(`${link.url}: home-page tool is missing from the site search catalog`);
}
// 頁內試算器的容器 id 都以 -root 結尾；同一工具已由其他錨點登記時列在這裡。
const searchAliases = new Map([["security-assurance.html#pqc-dpa-simulator-root", "security-assurance.html#sec-pqc-dpa"]]);
// Cloudflare Pages 的單檔上限是 25 MiB，超過就無法部署；留 1 MiB 提前擋下。
const maxFileBytes = 24 * 1024 * 1024;
for (const file of files) {
  const { size } = fs.statSync(file);
  if (size > maxFileBytes) failures.push(`${path.relative(root, file).replaceAll("\\", "/")}: ${size} bytes exceeds the 24 MiB publishing limit`);
}
for (const file of htmlFiles) {
  const relative = path.relative(root, file).replaceAll("\\", "/");
  assertDeclaredHtml(routes, relative);
  const html = fs.readFileSync(file, "utf8");
  const body = html.match(/<body\b[^>]*>/iu)?.[0] ?? "";
  if (routes.pages.has(relative)) {
    for (const [, id] of html.matchAll(/\bid="([\w-]+-root)"/gu)) {
      const url = `${relative}#${id}`;
      if (!searchUrls.includes(searchAliases.get(url) ?? url)) failures.push(`${url}: on-page tool is missing from the site search catalog`);
    }
    if (!body.includes(`data-pov-contract-id="${pov.povContractId}"`)) failures.push(`${relative}: body lacks POV contract binding`);
    if (!body.includes(`data-pov-scope-id="${pov.defaultScopeId}"`)) failures.push(`${relative}: body lacks neutral POV scope binding`);
    if (!body.includes('data-artifact-mode="neutral-editorial"')) failures.push(`${relative}: undeclared artifact mode`);
    if (!body.includes('data-accountable-owner-key="sam-huang"')) failures.push(`${relative}: accountable owner key missing`);
    const searchPage = html.match(/<html\b[^>]*\bdata-language-en="([^"]+)"/iu)?.[1] ?? relative;
    if (!/<meta\s+name="robots"\s+content="noindex/iu.test(html) && !searchPages.has(searchPage)) failures.push(`${relative}: public page is missing from the site search catalog`);
    if (!/<meta\s+name=["']color-scheme["']\s+content=["']light["']/iu.test(html)) failures.push(`${relative}: lacks light color-scheme meta`);
    for (const canonical of html.matchAll(/<link\b[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["']/giu)) {
      if (!canonical[1].startsWith("https://hub.samhuang68.org/")) failures.push(`${relative}: canonical URL must use https://hub.samhuang68.org/ (${canonical[1]})`);
    }
    for (const ogUrl of html.matchAll(/<meta\b[^>]*property=["']og:url["'][^>]*content=["']([^"']+)["']/giu)) {
      if (!ogUrl[1].startsWith("https://hub.samhuang68.org/")) failures.push(`${relative}: og:url must use https://hub.samhuang68.org/ (${ogUrl[1]})`);
    }
  }

  for (const match of html.matchAll(/<h([1-6])\b([^>]*)>([\s\S]*?)<\/h\1>/giu)) {
    const headingAttributes = match[2];
    const headingMarkup = match[3];
    if (/[。.!?！？](?:[”’"'）)}\]】》]+)?\s*(?:<br\b|<\/(?:span|em)>)/iu.test(headingMarkup)) failures.push(`${relative}: split display heading contains sentence punctuation`);
    const localizedRuns = [...headingMarkup.matchAll(/<span\b[^>]*data-lang=["'][^"']+["'][^>]*>([\s\S]*?)<\/span>/giu)];
    const runs = localizedRuns.length ? localizedRuns.map(run => stripMarkup(run[1])) : [stripMarkup(headingMarkup)];
    for (const heading of runs) {
      if (endsWithSentencePunctuation(heading)) failures.push(`${relative}: display heading ends with sentence punctuation: ${heading}`);
    }
    for (const localizedAttribute of headingAttributes.matchAll(/\bdata-(?:zh|en)="([^"]+)"/gu)) {
      if (endsWithSentencePunctuation(localizedAttribute[1].trim())) failures.push(`${relative}: localized display heading ends with sentence punctuation: ${localizedAttribute[1]}`);
    }
  }
}

const publicSource = files
  .filter(file => [".html", ".js", ".json", ".csv", ".md"].includes(path.extname(file).toLowerCase()))
  .map(file => fs.readFileSync(file, "utf8"))
  .join("\n");

for (const sourceFile of files.filter(file => [".js", ".mjs"].includes(path.extname(file).toLowerCase()))) {
  const relative = path.relative(root, sourceFile).replaceAll("\\", "/");
  const sourceText = fs.readFileSync(sourceFile, "utf8");
  for (const match of sourceText.matchAll(/\btitle\s*:\s*(?:localized|L)\(\s*"([^"]*)"\s*,\s*"([^"]*)"/gu)) {
    for (const runtimeTitle of match.slice(1)) {
      if (endsWithSentencePunctuation(runtimeTitle.trim())) failures.push(`${relative}: runtime display title ends with sentence punctuation: ${runtimeTitle}`);
    }
  }
  for (const match of sourceText.matchAll(/\b(?:zh|en)\s*:\s*\[\s*"[^"]*"\s*,\s*"([^"]*)"/gu)) {
    if (endsWithSentencePunctuation(match[1].trim())) failures.push(`${relative}: runtime display heading ends with sentence punctuation: ${match[1]}`);
  }
}
for (const [label, pattern] of [
  ["absolute power-off key claim", /(?:ROOT:\s*ABSENT|No root key is present\.|Root key 不存在。|root key is absent at power-off|斷電時 root key 不存在)/iu],
  ["unconditional protected-data result", /PROTECTED DATA ONLY/u],
  ["incorrect disappearance of startup physics", /SRAM startup state 與衍生根金鑰皆不存在/u],
  ["unsupported 28nm commercialization label", /PUBLIC VOLUME PLATEAU|28nm is a public volume plateau/u],
  ["overstated BMC deployment wording", /BMC-integrated silicon deploys OTP and PUF|OTP\/PUF deployment proven|部署已確證|PUF Is Productized|PUF 已產品化/u],
  ["unconditional protected-data result", /Protected data only|CIPHERTEXT ONLY/u],
  ["unbounded reconstructed-root state", /SRAM PUF ROOT[\s\S]{0,80}NOT PRESENT|Root key 不存在|root 不存在/u]
]) {
  if (pattern.test(publicSource)) failures.push(label);
}

const source = ai.sourceDocument ?? {};
for (const field of ["publicationStatus", "officialListingUrl", "documentUrl", "contributor", "custodian", "authorityScope"]) {
  if (!source[field]) failures.push(`sourceDocument.${field} is required`);
}
if (!/not an adopted OCP specification/iu.test(source.publicationStatus ?? "")) failures.push("OCP contribution status is not bounded");
for (const record of ai.records.filter(record => /^AI-NVM-OCP-00[1-4]$/u.test(record.recordId))) {
  if (record.evidenceClass === "DIRECT_REQUIREMENT" || record.claimStatus === "Public Requirement") failures.push(`${record.recordId}: workgroup contribution is mislabeled as a requirement`);
  if (!record.sourceUrl || !/drive\.google\.com/u.test(record.sourceUrl)) failures.push(`${record.recordId}: official document locator missing`);
  if (!/Lightmatter/iu.test(record.sourceOwner)) failures.push(`${record.recordId}: contributor attribution missing`);
}

const aiHtml = fs.readFileSync(path.join(root, "ai-nvm-opportunities.html"), "utf8");
const aiJs = fs.readFileSync(path.join(root, "ai-nvm.js"), "utf8");
const opportunityCards = [...aiHtml.matchAll(/<article\b[^>]*class="[^"]*opportunity-record[^"]*"[^>]*>/giu)].map(match => match[0]);
if (opportunityCards.length !== 12) failures.push(`expected 12 governed opportunity cards; found ${opportunityCards.length}`);
for (const [index, card] of opportunityCards.entries()) {
  if (!/data-fit-record-ids="[^"]+"/u.test(card)) failures.push(`opportunity card ${index + 1}: candidate-fit lineage is missing`);
  if (!/data-copy-revision="AI-OPPORTUNITY-VIEW-R27"/u.test(card)) failures.push(`opportunity card ${index + 1}: copy revision is missing`);
}
for (const label of ["EVIDENCE / MATURITY", "CANDIDATE NVM FIT", "VALIDATION GATE", "LIMIT / BOUNDARY", "RECORD LINEAGE / WHY IT MATTERS"]) {
  if (!aiJs.includes(label)) failures.push(`canonical opportunity renderer lacks ${label}`);
}
for (const label of ["PUBLIC → INTERNAL SEMANTIC BOUNDARY", "OPPORTUNITY CLASS", "PORTFOLIO DISPOSITION", "RESPONSIBILITY OWNER"]) {
  if (!aiHtml.includes(label)) failures.push(`AI opportunity page lacks semantic namespace label ${label}`);
}
if (!aiHtml.includes('data-opportunity-view="source-grounded"') || !aiHtml.includes('data-evidence="source-grounded"')) failures.push("AI opportunity page is not bound to the source-grounded view contract");
if (/Proof only|只看實證|VISIBLE RECORDS/iu.test(aiHtml)) failures.push("deprecated proof-mode UI language remains visible");
const ddr5Pmic = ai.records.find(record => record.recordId === "AI-NVM-DDR5-001");
const ddr5Spd = ai.records.find(record => record.recordId === "AI-NVM-DDR5-002");
const spdCandidateBasis = new Map((ddr5Spd?.storageCandidateProvenance ?? []).map(item => [item.candidate, item.basis]));
if (!ddr5Pmic?.storageCandidate?.includes("MTP / Managed NVM") || ddr5Pmic.isInference) failures.push("DDR5 PMIC MTP source requirement regressed");
if (spdCandidateBasis.get("EEPROM / Managed NVM") !== "SOURCE_DEFINED_FUNCTION") failures.push("SPD Hub EEPROM function lacks source-defined provenance");
if (spdCandidateBasis.get("MTP / Managed NVM") !== "BOUNDED_IMPLEMENTATION_CANDIDATE") failures.push("SPD Hub MTP is not bounded as an implementation candidate");
if (/direct MTP\/EEPROM-class socket|SOURCE-DISCLOSED FIT[^\n]*MTP \/ Managed NVM/iu.test(`${aiHtml}\n${aiJs}`)) failures.push("SPD Hub MTP is overstated as JEDEC-disclosed physical technology");
if (!aiJs.includes('fetch("data/ai-nvm-opportunities-knowledge.json"')) failures.push("opportunity renderer is not bound to canonical JSON");
// 此處確認共用狀態契約；錯誤後切換篩選的實際隱藏行為由瀏覽器回歸驗證。
for (const state of ['loading', 'canonical', 'error']) {
  if (!aiJs.includes(`page.dataset.knowledgeState = "${state}"`)) failures.push(`機會頁缺少正式資料狀態：${state}`);
}
if (!aiJs.includes('const ready = state === "canonical"') || !aiJs.includes('const show = ready && evidenceMatch && writeMatch') || !aiJs.includes('record.hidden = !show')) {
  failures.push('機會頁顯示條件未受正式資料就緒狀態控管。');
}
for (const csvName of ["ai-nvm-sharepoint-import.csv", "oip-sharepoint-import.csv"]) {
  const header = fs.readFileSync(path.join(dataDir, csvName), "utf8").split(/\r?\n/u, 1)[0];
  for (const forbiddenColumn of ["CanonicalCommit", "GeneratedAt", "ContentOwnerUPN"]) {
    if (header.split(",").includes(forbiddenColumn)) failures.push(`${csvName}: source-controlled export must omit ${forbiddenColumn}`);
  }
  for (const requiredColumn of ["PackageRevision", "CanonicalContentSHA256", "RecordRevision", "RecordSHA256", "POVScopeID", "AccountableOwnerPersonKey", "EditorialPublisherKey"]) {
    if (!header.split(",").includes(requiredColumn)) failures.push(`${csvName}: missing deterministic lineage column ${requiredColumn}`);
  }
}
if (!aiHtml.includes("OCP-LISTED LIGHTMATTER CONTRIBUTION · NOT AN ADOPTED OCP SPECIFICATION")) failures.push("OCP authority label is not bounded to an OCP-listed Lightmatter contribution");
for (const note of pov.ownerProvidedPublicNotes ?? []) {
  if (!aiHtml.includes(`data-note-id="${note.noteId}"`)) failures.push(`${note.noteId}: DOM note binding missing`);
  if (!aiHtml.includes(`data-pov-scope-id="${note.povScopeId}"`)) failures.push(`${note.noteId}: scoped POV binding missing`);
  if (!aiHtml.includes(note.label)) failures.push(`${note.noteId}: visible owner-note label missing`);
}
if ((aiHtml.match(/data-source-role="owner-provided"/gu) ?? []).length !== 2) failures.push("expected exactly two owner-provided public notes");
if ((aiHtml.match(/data-release-approval="user-authorized-2026-08-29"/gu) ?? []).length !== 2) failures.push("owner-provided notes lack release approval bindings");
if (!aiHtml.includes("PUBLISHED IMPLEMENTATION EXAMPLE")) failures.push("28nm evidence wording is not bounded to an implementation example");
const lifecycleSource = ["secure-storage.html", "app.js", "assurance.js", "security-assurance.html"]
  .map(name => fs.readFileSync(path.join(root, name), "utf8"))
  .join("\n");
for (const requiredBoundary of ["validated shutdown", "helper data", "device mismatch", "remanence", "zeroization", "composed controls hold", "NOT POWERED"]) {
  if (!lifecycleSource.toLowerCase().includes(requiredBoundary.toLowerCase())) failures.push(`secure-storage lifecycle boundary is missing ${requiredBoundary}`);
}

// 圖解產生器的材料與載子色只從 visual-tokens.js 取，避免各檔再寫一份而漂移。
for (const file of files.filter(file => /^scripts\/nvm-[a-z-]+-diagrams\.mjs$/u.test(path.relative(root, file).replaceAll("\\", "/")))) {
  const palette = fs.readFileSync(file, "utf8").match(/const C\s*=\s*(?:Object\.freeze\()?\{[^}]*\}/u)?.[0];
  if (palette && /#[0-9a-f]{3,8}\b/iu.test(palette)) failures.push(`${path.relative(root, file).replaceAll("\\", "/")}: diagram palette must take colors from visual-tokens.js`);
}

// 媒體出處清單：assets/ 每個檔都要有條目、雜湊相符、在大小預算內、有人引用；
// 以 <img>／<source> 當內容呈現的 AI 生成圖，旁邊要有中英可見揭露。
const media = JSON.parse(fs.readFileSync(path.join(dataDir, "media-manifest.json"), "utf8"));
const mediaKinds = new Set(Object.keys(media.kinds ?? {}));
const assetFiles = files.map(file => path.relative(root, file).replaceAll("\\", "/")).filter(relative => /^assets\/(?:video\/)?[^/]+$/u.test(relative));
const entries = new Map();
for (const entry of media.assets ?? []) {
  if (entries.has(entry.path)) failures.push(`media manifest lists ${entry.path} twice`);
  entries.set(entry.path, entry);
}
const referencing = files.filter(file => /\.(?:html|css|js|json|webmanifest|xml|txt)$/u.test(file) && !file.endsWith(`${path.sep}media-manifest.json`));
const referenceText = new Map(referencing.map(file => [path.relative(root, file).replaceAll("\\", "/"), fs.readFileSync(file, "utf8")]));
for (const relative of assetFiles) {
  const entry = entries.get(relative);
  if (!entry) { failures.push(`media manifest missing ${relative}`); continue; }
  const bytes = fs.readFileSync(path.join(root, relative));
  const vector = /\.(?:svg|vtt)$/u.test(relative);
  const budget = /\.(?:webm|mp4)$/u.test(relative) ? media.budgetBytes.video : vector ? media.budgetBytes.vector : media.budgetBytes.raster;
  if (crypto.createHash("sha256").update(bytes).digest("hex") !== entry.sha256 || bytes.length !== entry.bytes) failures.push(`${relative}: bytes differ from media manifest`);
  if (!budget || bytes.length > budget) failures.push(`${relative}: ${bytes.length} bytes exceeds the media budget`);
  // 影片：每支 WebM 都要有 MP4 備援、海報與中英字幕，且都登記在清單；字幕須是 WebVTT。
  if (relative.endsWith(".webm")) {
    const video = entry.video;
    const parts = video ? [video.fallback, video.poster, video.captions?.zh, video.captions?.en] : [];
    if (!video || parts.some(part => !part || !entries.has(part) || !fs.existsSync(path.join(root, part)))) failures.push(`${relative}: video needs a registered MP4 fallback, poster and zh/en captions`);
    for (const caption of [video?.captions?.zh, video?.captions?.en].filter(Boolean)) if (fs.existsSync(path.join(root, caption)) && !fs.readFileSync(path.join(root, caption), "utf8").startsWith("WEBVTT")) failures.push(`${caption}: captions must be WebVTT`);
  }
  if (!mediaKinds.has(entry.kind) || !entry.rights || !entry.evidence) failures.push(`${relative}: media manifest needs a known kind, rights and evidence`);
  const name = path.basename(relative);
  const users = [...referenceText].filter(([, text]) => text.includes(name));
  if (!users.length) failures.push(`${relative}: orphan asset (no public file references it)`);
  if (entry.kind !== "ai-generated") continue;
  if (!entry.tool || !entry.visibleDisclosure?.zh || !entry.visibleDisclosure?.en) failures.push(`${relative}: AI-generated entry needs tool and visibleDisclosure`);
  for (const [page, text] of users.filter(([page]) => page.endsWith(".html"))) {
    for (const match of text.matchAll(new RegExp(`<(?:img|source)\\b[^>]*${name.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")}[^>]*>`, "gu"))) {
      // 「旁邊」指同一個 figure 或 section 之內；只看標籤以外的可見文字，alt 等屬性不算可見揭露。
      const ends = ["</figure>", "</section>"].map(tag => text.indexOf(tag, match.index)).filter(index => index > match.index);
      const end = Math.min(...ends, match.index + 2000);
      const nearby = text.slice(match.index, ends.length && Math.min(...ends) - match.index < 8000 ? Math.min(...ends) : end).replace(/<[^>]*>/gu, " ");
      if (!nearby.includes(entry.visibleDisclosure.zh) || !nearby.toLowerCase().includes(entry.visibleDisclosure.en.toLowerCase())) failures.push(`${page}: ${name} is shown without a visible AI-generated disclosure`);
    }
  }
}
// 分享預覽圖是 AI 生成圖、頁面上卻沒有以 <img>／<source> 顯示時，頁尾要有 AI 媒體說明（scripts/ai-media-notes.mjs）。
for (const page of routes.pages) {
  const text = referenceText.get(page);
  if (!text) continue;
  const tags = [...text.matchAll(/<(?:img|source)\b[^>]*>/gu)].map(match => match[0]);
  for (const meta of text.matchAll(/<meta\b[^>]*(?:property="og:image"|name="twitter:image")[^>]*>/gu)) {
    const name = path.basename(meta[0].match(/content="([^"]+)"/u)?.[1] ?? "");
    if (entries.get(`assets/${name}`)?.kind !== "ai-generated" || tags.some(tag => tag.includes(name))) continue;
    if (!text.includes("data-ai-media-note")) failures.push(`${page}: AI-generated share image ${name} needs a visible AI media note`);
  }
}
for (const relative of entries.keys()) if (!assetFiles.includes(relative)) failures.push(`media manifest lists missing file ${relative}`);
const patentFigures = JSON.parse(fs.readFileSync(path.join(dataDir, "nvm-patent-figures.json"), "utf8"));
for (const patent of patentFigures.patents ?? []) if (!patent.rights) failures.push(`${patent.id}: patent figures lack a rights statement`);

if (failures.length) {
  console.error("Release gate failed:\n" + failures.map(item => `- ${item}`).join("\n"));
  process.exit(1);
}

console.log(`通過：${routes.pages.size} 個完整頁面綁定 ${pov.povContractId}；${routes.fragments.size} 個明列片段保留公開內容檢查。來源權限、擁有者註記、標題與主張邊界均通過。政策 SHA-256：${hash(JSON.stringify(policy)).slice(0, 16)}。`);
