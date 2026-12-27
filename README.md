> **專利地圖目前進度（Claim89 與第四個文字更正批：FED 五案 FED1–FED12 開關連接的「較佳」限定語，2026-12-08）：** 隔離工作庫有 **845 筆唯一公報＝462 筆 legacy＋383 筆 source-reviewed metadata**（Legacy477 依公報首頁更正 321 筆 legacy，並把 15 筆他廠紀錄移到隔離候選；2026-12-11／12 第一至十三批 L1–L13 再核對 eMemory 15 筆、YMC 12 筆、SST 11 筆、Everspin 12 筆、Kilopass 11 筆、Impinj-AEON 11 筆、nscore 11 筆、Attopsemi 9 筆、Floadia 10 筆、PUFsecurity 10 筆、Sidense 9 筆、Weebit 10 筆與 eMemory 7 筆，有首頁核對紀錄的 legacy 增為 459 筆）；383 筆來源核實資料中，382 筆另有 Claim 1 review，1 筆尚待深度審查。這些是本地資料與審查進度，並非全公司專利資產分母。
>
> 詳細來源、未決案件與驗證層級見[剩餘工作帳冊](docs/research/patent-map/overall-remaining-work-ledger.md)。A、B、C 仍進行中，尚未發布；Claim review 不表示材料化學、全部附圖、其他請求項、現行所有權、法律狀態或完整全球同族已全面驗證。公司全量與覆蓋率分母仍未知；H524 歷史候選與 D4301 探索索引都不是已證實的全公司專利缺口。

# NVM 知識中心

以非揮發性記憶體為主題的中性工程知識庫，涵蓋技術基礎、IP 與製程、應用與系統，以及文獻與工具。讀者可依問題直接進入原理、具名實作、設計條件或公開來源；安全儲存、AI 系統與 IP 單元都是其中的項目。

## 本機執行

在儲存庫根目錄使用 Node.js 24：

```powershell
npm ci
npm ci --prefix tools/whitepaper-studio
npm run serve
```

開啟 [本機知識中心](http://127.0.0.1:8765/)。

## 目錄與閱讀路徑

正式目錄來源為 `data/nvm-knowledge-catalog.json`。首頁由 `scripts/build-knowledge-hub-home.mjs` 產生，使用緊湊站名、範圍說明與分類條目；不要直接修改生成的首頁。

| 類別 | 首頁入口 | 內容範圍 |
| --- | --- | --- |
| 技術基礎 | `index.html#layer-foundations` | 位元單元物理、儲存機制與技術家族、選型比較。 |
| IP 與製程 | `index.html#layer-ip-process` | 具名 IP 單元、操作原理、技術沿革與晶圓代工路線圖。 |
| 應用與系統 | `index.html#layer-applications` | 安全架構、安全保證、AI、IoT／MCU、車用及特種製程應用。 |
| 文獻與工具 | `index.html#layer-resources` | 證據總帳、白皮書決策工作台、簡報講稿及 OIP 專頁。 |

品牌連結回到根目錄 `index.html`；`index.html#topics` 指向完整目錄。原 `#layer-architecture` 錨點保留在應用與系統中的安全架構入口附近。

首頁另提供三條任務路徑：選 NVM 先確認五個設計條件、估算 SRAM 修復容量，以及準備技術說明。四類目錄仍保留全部專題。搜尋正規化 PVT／製程電壓溫度、retention／資料保持，以及 `28nm`／`28 nm` 的字詞與格式，不換算數值單位或推論規格。

## 技術全景與深層連結

技術全景有英文 `nvm-technology-atlas.html` 與繁體中文 `nvm-technology-atlas-zh.html`，兩者共用相同章節識別碼：

| 路由 | 角色 |
| --- | --- |
| `#panorama` | 中性章節目錄。 |
| `#ip-directory` | 具名 IP 單元及操作名錄。 |
| `#physics-library` | 儲存物理、獨立式元件與技術背景。 |
| `#nvm-physics-overview` | 物理總表的既有直達錨點。 |
| `#ip-lineage` | 公司／業務承接與技術機制對應的證據。 |
| `#foundry`、`#comparison` | 晶圓代工進度與有條件的技術比較。 |
| `#system-array`、`#system-scm` | 陣列選擇／感測、持久性與系統責任。 |
| `#patents`、`#glossary`、`#sources` | 代表專利、共同詞彙及來源下載。 |

專利地圖（`#patent-maps`）是獨立的兩頁：英文 `nvm-patent-maps.html` 與繁體中文 `nvm-patent-maps-zh.html`，由同一個 `scripts/build-nvm-atlas.mjs` 產生，兩類頁面共用章節選單、側欄與 `nvm-technology-atlas.js`。原本指向技術全景的專利地圖錨點（`#patent-maps`、`#vendor-…`、`#family-…`、`#discovery-…`、`#nvm-map-…` 等）由 `site-language.js` 自動帶到新頁，並保留查詢參數與錨點；哪些錨點屬於專利地圖，由 `scripts/atlas-page-links.mjs` 的 `PATENT_ANCHOR` 規定，產生器會核對兩處一致。未啟用 JavaScript 時，舊連結停在技術全景，頁首提示附新頁連結。

原 `#topic-<id>`、`#ip-<id>`、`#op-<topic>-<operation>`、`#ip-op-<id>-<operation>` 與 `#source-<id>` 仍是可引用的深層連結。公司承接事件、專利受讓資訊、具名產品與 cell 機制須分別保留來源，不能互相代替。

`site-language.js` 管理全站語言。首次造訪預設英文；讀者可切換繁體中文，直接開啟 `nvm-technology-atlas-zh.html` 這類中文網址則以中文呈現（網址帶 `?lang=` 時以它為準），技術全景跨語言頁切換會保留原 hash。每頁主導覽提供同一套四類入口；麵包屑表達所在位置，本頁章節列及少量相關閱讀負責局部跳轉。

共用樣式表（閱讀系統、章節導覽、文章版面、應用頁外框等）與對應的 body 類別直接寫在 HTML 裡，第一次繪製就是最終版面，不會等腳本載入後再跳動。哪一頁套哪些樣式記在 `scripts/hub-shared-styles.mjs`；手寫頁由 `node scripts/build-shared-styles.mjs` 寫進 `<head>` 的標記區段（`npm run build` 會執行，`--check` 只比對），atlas、首頁與白皮書由各自的產生器輸出。頁面帶 `data-hub-static-styles` 時，`site-language.js` 不再插入這些樣式表；沒有標記的舊頁面仍由它插入。改動後執行 `npm run qa:shared-styles`，它會比對兩種載入方式的最終樣式表順序與類別是否相同。

第一屏原本由腳本在載入後插入的內容也直接寫在 HTML：5 頁的「失敗即關閉」區塊（步驟說明放在按鈕的 `data-note-en`／`data-note-zh`，由 `hub-story-maps.js` 接手），以及 atlas 的章節導覽列與搜尋按鈕（由 `build-nvm-atlas.mjs` 輸出，`nvm-technology-atlas.js` 接手操作後標記 `data-chapter-ready`；章節選項含兩類頁面的全部章節，只寫在 HTML，不由腳本建立）。其餘區塊在沒有靜態內容的舊頁面仍由腳本建立。改動這些區塊或腳本後執行 `node scripts/verify-first-paint.mjs`，它會比對兩種載入方式的最終內容、位置與步驟說明。

## 來源、生成物與工作台

- `data/nvm-knowledge-catalog.json`：首頁分類、資源標題、簡介與目的地。
- `data/NVM全景導論*.json`、`data/NVM電荷專題*.json`、`data/NVM新興專題*.json`、`data/NVM比較與系統*.json`、`data/NVM晶圓代工路線圖*.json`：技術、操作、比較、年度證據及雙語內容的來源資料。
- `data/NVMIP單元導論*.json` 與對應的 IP 圖解模組：具名單元、操作及來源界線；公司沿革資料依正式全景生成器所引用的來源維護。
- `scripts/build-nvm-atlas.mjs`：生成兩語全景、整合知識資料、專題文字及搜尋索引。
- `data/NVM知識資料*.json`、`data/NVM技術專題*.md`、`data/nvm-search-index.js`：共同生成輸出，供網站搜尋、資料下載及後續簡報取材。
- `whitepaper/index.html`：公開白皮書與決策工作台；`tools/whitepaper-studio/index.html` 是同一網站內的另一個工作台入口。次入口保留 query/hash 並轉向正式入口，避免形成另一套資料與介面。
- `briefing/index.html`：既有簡報與講稿入口；`memory-evidence.html` 提供逐筆公開來源及支持範圍。

白皮書來源位於 `tools/whitepaper-studio/src/`。修改來源後應核對實際載入的部署資產與靜態備援，不能只因來源檔改動就宣稱執行版已更新，也不要為了同步導覽而重新加入未經核對的舊資料。

## 生成與驗證

```powershell
npm run build
npm run check:content
npm run qa:regression
npm test --prefix tools/whitepaper-studio
```

`build:nvm` 會更新生成物；`check:nvm` 檢查語法與生成同步。資訊架構檢查涵蓋公開頁面、目的地、品牌首頁與章節參照。

版面、雙語及操作改動另執行與改動相符的瀏覽器驗證：

```powershell
npm run qa:render
npm run qa:bilingual
npm run qa:ip
```

動到頁首、頁尾、配色或模擬器 canvas 時，另執行 `npm run qa:light`：以實際渲染檢查頁首、頁尾、麵包屑、大型容器與 canvas 不是深色底，語言切換鈕文字對比至少 4.5:1。加上 `--source-only`（或 `NVM_QA_SOURCE_ONLY=1`）會擋下執行期淡色轉換 `literature-paper.js`，確認原始碼本身就是淡色。

圖解與模擬器的材料、載子與圖表色取自 `visual-tokens.js`，不要在產生器裡另寫色表。新增或替換 `assets/` 的檔案時，同步更新 `data/media-manifest.json`（種類、雜湊、權利與證據）；AI 生成圖以 `<img>` 呈現時，旁邊要有中英「AI 生成」可見標示。`check-release-gates.mjs` 會檢查這兩項。

步進演示的示意動態由產生器在 SVG 內標記：`data-motion` 為 `along`（載子沿同圖 `data-motion-track` 路徑移動）、`pulse`（電場或電流脈動）或 `appear`（本格新狀態淡入），並附 `data-motion-source`（這組圖既有的來源條目）與 `data-motion-claim`。只標記圖中已畫出的元素；原始比較圖、減少動態效果、`?motion=static` 與列印都不動。6 組試點（11 個操作）在產生器裡手動標記；其餘操作序列由 `scripts/nvm-engineering-diagrams-ui.mjs` 的 `withArrowMotion` 讓已畫出的箭頭（`marker-end`，或產生器以 `data-flow` 標記的手繪箭頭）脈動，來源取該格綁定的條目；沒有箭頭的序列不加動態，演示框會說明。播放器的控制列另有可點選與拖曳的時間軸、速度（0.5×／1×／2×）與字幕（步驟標題加狀態，跟頁面語言）。改動後執行 `npm run qa:motion` 與 `node scripts/操作圖步進驗證.mjs`。

記憶體物理頁的穿隧模擬器有三個連動視圖：J–V 曲線、能帶圖與剖面，全部讀同一組 `tox`／`Vox` 與 `tunneling-breakdown-simulator.js` 的模型（能障幾何由 `tunnelingBarrierGeometry` 提供）。專利地圖的優先權日時間軸由 `data/nvm-vendor-patent-maps*.json` 的 `priorityDate` 與 `legalStatus` 在建置時產生，不使用期滿日；專利附圖的權利說明取自 `data/nvm-patent-figures.json` 的 `rights`。改動後執行 `node scripts/驗證穿隧與高溫模型契約.mjs` 與 `npm run qa:timeline`。

操作影片（`assets/video/`）由 `node scripts/build-operation-videos.mjs <repo 外母帶資料夾>` 從 atlas 步進演示逐格錄製：同一組原始影格加示意動態，中英各一版，AV1 WebM 為主、H.264 MP4 備援，附 WebP 海報與中英 WebVTT。腳本會更新 `data/media-manifest.json`，播放器標記由 `scripts/nvm-engineering-diagrams-ui.mjs` 依清單產生（`preload="none"`、不自動播放）。逐格 PNG 留在母帶資料夾，不進 repo。改動步進演示、示意動態或影片後，重新產製並執行 `npm run qa:video`；單支影片上限 2 MB，由 `check-release-gates.mjs` 檢查。

等角爆炸圖由 `scripts/nvm-isometric-diagrams.mjs` 定義方塊與層次：atlas 的 STT、VCM、反熔絲專題在建置時插入；`technology-comparison.html` 的 hybrid bonding 圖由 `node scripts/build-isometric-sections.mjs` 寫進標記區段（`npm run build` 會執行，`--check` 只比對）。圖內只有編號，名稱放在 HTML。STT 的 3D 檢視（`iso-3d-view.js`）用同一組方塊建成 CSS 3D，不使用 3D 函式庫。改動後執行 `npm run qa:isometric`。

頁面背景或分享預覽用了 AI 生成圖、圖旁卻沒有圖說時，頁尾有一行 AI 媒體說明，寫明工具與日期。頁面與圖的對應記在 `scripts/ai-media-notes.mjs`，文字由 `data/media-manifest.json` 產生；手寫頁由 `node scripts/build-ai-media-notes.mjs` 寫進標記區段（`npm run build` 會執行，`--check` 只比對），atlas、首頁與白皮書由各自的產生器輸出。發布門禁會擋下「分享預覽圖是 AI 生成圖卻沒有說明」的頁面；改動後執行 `npm run qa:ai-notes`，它會逐頁實測實際套用的背景與預覽圖。

插圖的 AVIF 與手機裁切由 `node scripts/build-image-variants.mjs <內含 media-masters/ 的資料夾>` 從 repo 外的母帶產生，並更新 `data/media-manifest.json`。頁面以 AVIF 為優先，原 WebP／JPG 保留為備援。手機裁切（4:5、1:1）對齊目前 `object-fit: cover` 實際顯示的區域，只在顯示框比例不超過裁切比例的寬度使用，可見區域不變；蓋著白色漸層的背景改用低解析 AVIF。改動後執行 `npm run qa:image-variants`。

驗證須使用最新正式目錄與路由，不能把過期的固定產品數量、首屏內容或折疊狀態保留成驗收條件。桌面與手機都應檢查焦點、語言切換、返回／前進、深層連結及橫向溢出。

## 應用資料與 SharePoint 匯出

OIP 的正式論點資料為 `data/oip-secure-storage-knowledge.json`。修改資料後重新生成並核對匯出：

```powershell
node scripts/build-oip-sharepoint.mjs
node scripts/build-oip-sharepoint.mjs --check
```

AI 系統的應用資料與獨立驗證流程：

```powershell
node scripts/build-ai-nvm-sharepoint.mjs
node scripts/build-ai-nvm-sharepoint.mjs --check
node scripts/check-ai-nvm-integrity.mjs
```

AI 資料位於 `data/ai-nvm-opportunities-knowledge.json`，結構由 `data/ai-nvm-opportunities-schema.json` 約束。共用安全知識結構及 SharePoint 欄位映射分別位於 `data/assurance-knowledge-schema.json` 與 `data/sharepoint-field-map.md`。

來源類別 `EvidenceClass` 與驗證成熟度 `AssuranceMaturity` 是不同維度。重用到 SharePoint、Copilot 或簡報時，保留每筆主張的範圍、限制、來源、查閱日期及尚未封閉的問題。

## 專業風格與證據邊界

沿用深藍、紙色、青色與節制銅色的企業技術風格。用分類、條目、表格及具體物理圖承載內容；精確圖解保留標籤、材料界面、載子方向與圖例。首頁不因某次新增研究而改成單一產品的宣傳頁。

公開資料依原始文件區分標準要求、原作者研究、供應商主張、具名量測與有限推論。未公開的實作、跨條件性能、認證與量產狀態不得自行補足。網站提供工程理解與可追溯材料，不把候選適配直接寫成已完成設計導入或量產。

本機驗證、提交與對外發布是不同操作；實際對外狀態以發布流程及當次線上證據為準。

## 審查修正後的建置契約

`npm run build` 依序同步證據總帳數量、具名比較表、技術全景與首頁、白皮書、SharePoint 匯出及離線清單。`npm run check:content` 只驗證不覆寫產物，逐檔檢查所有 JavaScript；白皮書會重新建置到記憶體，確認與提交產物一致。請先完成內容建置與回歸，再提交內容。

`data/public-routes.json` 明列 20 個完整頁面及 1 個 HTML 片段；新增頁面必須更新契約。片段保留內容與參照檢查，不能成為完整頁面的豁免方式。

白皮書的唯一資料來源是 `tools/whitepaper-studio/src/data/nvm_specs.js`。13 筆資料、靜態畫面、互動篩選及 CSV／JSON 匯出共用同一來源。資料逐筆標示待查證範圍；發現超出來源的主張應修正來源及生成物，不能以保留原稿為由延續無條件規格。建置一致不代表數值或認證已取得獨立證明。

證據總帳以 `memory-evidence.html` 的實際 `source-card` 為唯一計數來源，`sync-evidence-summary.mjs` 同步首屏及無 JavaScript 備援；搜尋與篩選使用相同逐筆紀錄。V16／V17 等產品揭露按供應商主張分類，來源類型與證據等級分開判斷。

`data/named-nvm-comparison.json` 保存兩個具名 MCU 的三項指標、條件、規格書版次／頁碼及未知欄位。`build-named-comparison.mjs` 生成比較頁中的靜態區塊，`--check` 只驗證不寫入。TA／TJ、P/E／read-write、128-bit programming／word access 定義不同，不合併排名。28 nm 是製程產品組合查核點，額外光罩、供電、保持、耐久及資格仍須具名製程與巨集資料。

安全儲存頁保留原首屏圖片及全部原圖，十個頁下節點共用九個背景 URL；`deferred-backgrounds.js` 只在支援 IntersectionObserver 時延後尚未接近的背景下載，停用 JavaScript 或載入失敗時回到原有 CSS。直接錨點及列印保持可用。本機量測中，正常 JavaScript 首載避免 1,042,464 bytes 的頁下 WebP：660,384 bytes 延後至閱讀時請求，另外 382,080 bytes 原本載入後被既有章節樣式遮蔽，現在不再產生這些浪費請求。停用 JavaScript 時保留原圖與版面。此改動有資源位元組驗證，不以單次速度樣本承諾延遲改善。

全景頁保留所有章節及原始 SVG，以 `noscript` 存放尚未閱讀章節的向量內容。JavaScript 啟用時按章節建立 SVG DOM；停用時仍直接顯示圖形。列印前同步展開全部圖解，列印後還原先前尚未閱讀的章節。這項改善降低初始活躍 DOM，不宣稱 HTML 下載位元組減少。

`data/offline-manifest.js` 由必要頁面、程式、樣式與資料內容雜湊產生；清單必須最後建置。Service Worker 只移除本站前綴與明確列出的舊版快取，保留同來源其他專案。核心資源先整批通過版本雜湊驗證，通過後立即啟用，不等本站舊分頁關閉。已開啟的分頁不會被重新載入，下一次載入起 HTML 與程式一起換成新版；尚未重新整理的舊分頁之後才讀取的檔案會是新版，重新整理即可恢復一致。升版時，內容未變的檔案直接沿用舊快取（逐檔重新核對雜湊），只下載有變動的檔案；清單版本的尾段由 `sw.js` 與 `_headers` 算出，這兩個檔案有變時整批重新下載，修改後須重建清單。大型下載附件不預載，未下載附件離線時顯示可返回首頁的說明。

## 本機來源紀錄與持續整合

完成所有內容與生成物檢查後，先以明列檔案提交內容，再執行：

```powershell
npm run release:lineage
git add -- data/release-lineage.json
git commit -m "更新本機來源驗證紀錄"
npm run check
```

來源紀錄狀態為 `LOCAL_VALIDATED`，綁定內容提交、Git 檔案樹與治理資料雜湊。後續變更內容會使紀錄失效，須再次生成；本機紀錄不代表推送、部署或線上驗收。

`.github/workflows/validate-and-deploy.yml` 在分支推送、針對 `main` 的拉取請求及手動觸發時，安裝鎖定套件、驗證已提交產物、重建並確認無差異，接著跑門禁反例、備援容量、搜尋／焦點、全景圖解、真實離線升版、雙語與白皮書瀏覽器回歸，保存本次 QA 證據。

發布產物從同一提交以 `git archive` 封裝，逐檔比對相同 Git blob 依儲存庫屬性匯出的實際位元組與完整檔案集合，再執行公開內容與附件政策。這保留 SharePoint CSV 的 CRLF 契約，不把合法換行轉換當成內容變動。既有非隱藏公開檔案及大型下載均保留；執行期、環境設定、本機檔案與未核准目錄會使發布失敗。上傳流程排除隱藏維護檔案。

只有 `main` 通過上述驗證，部署工作才可使用同一次執行保存的 Pages 產物；發布前再核對遠端 `main` 提交，防止舊執行覆蓋新版本。GitHub Pages 的發布來源須設定為 GitHub Actions，主分支保護須要求 GitHub Actions 提供的「生成一致性與瀏覽器回歸」通過、分支保持最新，並對管理員生效。手動執行也經過相同驗證，不是略過門禁的通道。

請使用保留祖先歷史的合併提交。來源紀錄的內容提交必須在完整 checkout 中仍可取得；壓縮合併或重訂基底後若移除該來源提交，驗證會拒絕發布。合併後的實際部署提交與執行紀錄是上線證據，不能用內容提交或先前的綠燈代替。

`qa:regression` 自動啟動臨時本機伺服器。Windows 預設使用 Edge；其他環境可設定 `NVM_QA_BROWSER=chromium` 並先執行 `npx playwright install chromium`。舊專題 QA 命令保留，新增回歸以本次產物為準，不沿用歷史輸出充當通過證據。

## SRAM 修復容量估算器

從首頁「應用與系統」或 `sram-repair.html` 開啟。支援繁中／英文、十進位／二進位容量、三種壓縮定義、OTP／eFuse 獨立配置參數、趨勢圖與 CSV 匯出。預設 16 Gb × 1/1000 ÷ 100 = 160,000 bits（20,000 B）有效資料；配置參數與壓縮率均為規劃假設，不代表 IP 規格或面積、可靠度與修復率結論。

計算模型：`sram-repair-model.js` 使用整數分數與逐階段向上取整。執行 `npm run qa:sram` 驗證計算、雙語切換、輸入驗證、圖表、匯出與手機版；此檢查納入整站回歸。

SRAM 工具可將完整輸入保存為 A／B 兩組情境，每組獨立計算 OTP 與 eFuse。儲存限於此瀏覽器；跨瀏覽器請下載 JSON。匯入上限 64 KiB，嚴格檢查 schema、modelVersion、欄位與輸入範圍，先預覽後套用，重新計算結果；拒絕無效檔案時不改動目前輸入。載入情境前保留未儲存輸入，可逐份返回；儲存不可用時明示分頁暫存及 JSON 備份。

摘要提供 A／B 完整輸入與結果、假設、單位、逐階段取整、模型版本及待答問題，可下載獨立 HTML 或以 A4 列印。來源識別是保存時讀取或匯入的內容提交，不代表部署 SHA，也不證明匯入檔的真實性；讀不到紀錄時明示未知。模型輸入皆為規劃假設，不推論面積、成本、可靠度或技術排名。

## 證據總帳互動

總帳使用原生 JavaScript 與瀏覽器 details 元素，提供可移除的篩選條件、清除與結果播報，同來源類型的紀錄索引，以及次要來源揭露。排序只涉及紀錄識別碼／來源年份；未知或範圍年份不補值，不排序異質記憶體的性能。重要支持範圍、限制、證據級別與摘要保留直接可見，完整來源仍在靜態 HTML，搜尋與無 JavaScript 閱讀可取用。列印與匯出保留完整文字。

互動理念參考 Arc 的公開免費 [Filter toolbar](https://uiarc.dev/components/filter-toolbar)、[Sortable data table](https://uiarc.dev/components/sortable-data-table) 與 [Accordion](https://uiarc.dev/components/accordion) 說明；程式由本站獨立實作，未複製其元件原始碼、引入 React／動畫套件、讀取 Arc 技能或使用 Pro 內容。
