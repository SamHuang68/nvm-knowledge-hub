# 閱讀深度基準（Spec A）

v2.10.0 起，18 個公開頁面（`data/public-routes.json` 的完整頁面，含 404 與中文全景頁）收集三種事件：捲動深度、H2 章節可見、實際閱讀時間。目的是建立各頁的閱讀基準，不改任何版面或可見介面。

## 組成

| 檔案 | 角色 |
| --- | --- |
| `reading-depth.js` | 用戶端，經典 script、無相依。由 `site-language.js` 在頁面不轉址時插入一次（`script[data-hub-reading-depth]`），HTML 不需改動。 |
| `functions/api/reading-events.js` | Cloudflare Pages Function，同一個 Pages 專案 `hub-samhuang68`，路徑 `/api/reading-events`。驗證後寫入 Workers Analytics Engine。 |
| `sw.js` | 站根下 `api/` 開頭的請求一律直通網路，不回應、不快取。 |
| `tests/reading-depth.test.mjs` | `npm run qa:reading`。 |

## 傳輸方式與理由

採用同專案的 Pages Function：

- 同來源端點：沒有 CORS、沒有預檢，`navigator.sendBeacon` 可直接用。
- 與網站同一次部署：合併到 `main` 後 Cloudflare Pages 一起發布，不必另外部署 Worker。
- 可直接綁定 Workers Analytics Engine，不需要資料庫或第三方分析服務。

不新增 `wrangler.toml`：Pages 讀到帶 `pages_build_output_dir` 的設定檔會改以它為正式設定來源（見 `docs/CLOUDFLARE_PAGES_HTML.md`），因此綁定在儀表板設定。

`functions/` 只含伺服器程式，不列入離線清單（`scripts/build-offline-manifest.mjs` 只收根目錄檔案）。`scripts/verify-release-artifact.mjs` 的公開目錄範圍契約加入 `functions`，否則發布封裝檢查會拒絕新目錄。GitHub Pages 鏡像沒有 Functions，該檔案只會被當成靜態檔案公開，內容與公開倉庫相同；用戶端在 `*.github.io` 不送事件。

## 隱私

- Do Not Track（`navigator.doNotTrack === '1'` 或 `window.doNotTrack === '1'`）或 Global Privacy Control（`navigator.globalPrivacyControl === true`）開啟時，腳本直接結束：不掛監聽器、不送任何資料。選擇完全不追蹤，而不是只送匿名資料，因為這兩個訊號就是要求不被追蹤。
- 不使用 cookie、localStorage、sessionStorage、IndexedDB。瀏覽識別碼（`pageview`）每次載入以 `crypto.randomUUID()` 在記憶體產生，重新載入即換新，無法跨頁或跨次串接。
- 不送標題文字：章節只用 ASCII 的 `id`（`[A-Za-z0-9_:.-]`，1～64 字元）；`id` 不合格（含中文或其他非 ASCII）時用序號 `h2-N`。
- 背景分頁與預先轉譯（prerender）的頁面不量測：`visibilityState === 'visible'` 且 `document.prerendering !== true` 時才開始；否則等第一次 `visibilitychange` 轉為可見或 `prerenderingchange` 後開始一次。開啟後從未被看見的分頁不送任何事件。已開始量測的頁面轉入背景後，背景期間的捲動、版面變動與章節交集不記錄深度與章節；回到前景時重新量測深度，並重新觀察尚未記錄的 H2，只記錄當時真正在視窗內的內容。
- Pages Function 只讀 `Origin`、`Content-Type`、`Content-Length` 三個標頭；不讀 IP、User-Agent、`request.cf` 地理資訊，程式不記 log（平台層記錄見下方部署步驟 6），不設 cookie，回應一律無內容。

## 事件

用戶端以 `{ pageview, events: [...] }` 批次傳送，`Content-Type: text/plain`（sendBeacon 的 Blob），失敗時改用 `fetch(..., { method: 'POST', keepalive: true, credentials: 'omit' })`。每 10 秒若佇列非空就送出；`visibilitychange → hidden` 與 `pagehide` 立即送出最後累計。每批最多 50 筆。送不出就丟棄，不重試、不落地。

每個事件都帶 `name`、`path`、`lang`：

- `path`：去掉 query／hash、依站根（由 `reading-depth.js` 自己的 `src` 推得，可處理 `/briefing/`、`/whitepaper/`、`/tools/whitepaper-studio/` 與 GitHub Pages 的 `/nvm-knowledge-hub/` 前綴）取相對路徑後收斂成 `public-routes.json` 的正式形式：`/x`、`/x.html` → `/x.html`；`/`、`/index.html` → `/`；`/dir`、`/dir/`、`/dir/index.html` → `/dir/`。`/tools/whitepaper-studio/` 是以腳本轉址到 `/whitepaper/` 的入口，事件記在最終頁；只有腳本在轉址前就執行時才會留下該入口的紀錄。平台以 404.html 回應不存在的網址，只有 `noindex` 且無 canonical 的頁面才記為 `/404.html`；其他未知路徑不追蹤。
- `lang`：事件當下的語言，取 `html[data-language]`，否則依 `documentElement.lang`；只會是 `en` 或 `zh`。

| `name` | 其他欄位 | 觸發 |
| --- | --- | --- |
| `scroll_depth` | `depth`：25／50／75／100 | 深度 =（`scrollY` + 視窗高）÷ 文件 `scrollHeight`，上限 1，2px 容差。頁面比視窗短時載入即達全部門檻。每個門檻每次瀏覽最多一次。被動 `scroll` 監聽、以 `requestAnimationFrame` 節流；`resize`、`ResizeObserver(document.body)` 與 DOM 變動（延遲 250ms 合併）時重新評估。 |
| `section_visible` | `section`：H2 的 ASCII `id` 或 `h2-N` | 不追蹤 `<dialog>` 內的 H2（放大圖對話框 `bc-zoom-title`、`nvm-engineering-zoom-title`）與 `class="sr-only"` 的 H2；`h2-N` 的序號只在其餘 H2 之間計算。IntersectionObserver，任何交集即算。每個 H2 每次瀏覽一次。後補的 H2（MutationObserver）也會納入；hub-pick 以 `hidden="until-found"` 收起的項目在展開前不會交集，展開後才計。 |
| `reading_time` | `activeMs`（累計毫秒，單調遞增）、`seq`（從 1 遞增） | 只在 `visibilityState === 'visible'` 且未閒置時累計。閒置 = 超過 30 秒沒有 scroll／pointer／keyboard／touch／wheel；只算到最後活動 + 30 秒。在送出時附上快照；累計比上次送出多 30 秒以上時，10 秒定時也會補一筆，降低行動裝置漏掉 `pagehide` 的影響。`activeMs` 送出前以 86,400,000（一天）為上限，與端點範圍一致，整批不會因此被拒。查詢取每次瀏覽的最大值。 |

請求量：持續閱讀時每次瀏覽約每 30 秒一次，捲動到新門檻或新章節時最多每 10 秒一次。Pages Function 的請求依 Cloudflare Workers 方案額度計算；Pages 自動產生的路由只讓 `/api/reading-events` 進入 Function，靜態頁面不受影響。

## Pages Function 驗證

- 只接受 `POST`；其他方法回 405（`Allow: POST`）。
- 必須帶 `Origin` 標頭且等於請求網址的來源，缺少或不同時回 403。瀏覽器對 POST（sendBeacon 與 fetch）一律帶 `Origin`；`scripts/verify-reading-depth-pages.mjs` 以實頁送出的請求呼叫本 Function 確認回 204。
- `Content-Type` 只接受 `application/json` 或 `text/plain`，其他回 415。
- 內文上限 16 KB（超過回 413），必須是 UTF-8 JSON 物件，否則 400。
- `pageview` 必須是 UUID 或 32 位十六進位；`events` 為 1～50 筆。
- 事件名稱白名單；`path` 必須是 18 個正式路徑之一；`lang` ∈ {en, zh}；`depth` ∈ {25, 50, 75, 100}；`section` 為 1～64 個 ASCII 字母、數字或 `_:.-`（非 ASCII 一律拒絕）；`activeMs` 為 0～86,400,000 的整數；`seq` 為 1～100,000 的整數。任一筆不合格整批回 400，不寫入。
- 未知欄位一律丟棄，只把上述欄位寫入。
- 同一批內去除重複：每個深度門檻最多一筆 `scroll_depth`、每個章節最多一筆 `section_visible`；`reading_time` 只留 `seq` 最大的一筆。
- 端點不需驗證身分：`Origin` 只擋瀏覽器跨站送出，非瀏覽器用戶端可以偽造，因此資料可能被灌入假事件。查詢結果應視為近似基準；是否在 `/api/reading-events` 加 WAF 速率限制規則，由 Sam 在部署時決定（本 PR 未設定）。
- 綁定 `READING_EVENTS` 不存在（例如未設綁定的預覽部署）時照常回 204。
- 成功回 204、無內容、`Cache-Control: no-store`。

## Analytics Engine 欄位對照

每個事件寫一個資料點（每次請求最多 50 個，低於平台每次呼叫 250 個的上限）。

| 欄位 | 內容 |
| --- | --- |
| `index1` | 頁面路徑（取樣鍵；最長 20 bytes，低於 96 bytes 上限） |
| `blob1` | 事件名稱 |
| `blob2` | 頁面路徑 |
| `blob3` | 語言 `en`／`zh` |
| `blob4` | 瀏覽識別碼（小寫） |
| `blob5` | 章節 id 或 `h2-N`；其他事件為 `''` |
| `double1` | 深度門檻；其他事件為 0 |
| `double2` | 累計實際閱讀毫秒；其他事件為 0 |
| `double3` | `reading_time` 的序號；其他事件為 0 |
| `timestamp`、`_sample_interval` | 平台自動填入 |

資料保留三個月。Analytics Engine 依索引取樣；流量低時通常全數保留，但平台不保證每筆都在。以下查詢以 `_sample_interval` 加權；以單次瀏覽彙總時，權重取該次瀏覽保留列的取樣間隔，屬近似值。

## 需要 Sam 執行的部署步驟

1. 審閱並合併 PR。Cloudflare Pages 專案 `hub-samhuang68` 會從 `main` 自動部署，`functions/` 隨同發布。
2. 在 Cloudflare 儀表板加入綁定：Workers & Pages → `hub-samhuang68` → **Settings** → **Bindings** → **Add** → **Analytics engine**（舊版介面為 Settings → Functions → Analytics Engine bindings）。變數名稱 `READING_EVENTS`，Dataset 填 `nvm_hub_reading_events`。只設 Production。建議 Preview 不綁定，避免預覽與測試流量混入正式資料；若需要在預覽驗證寫入，改綁另一個資料集 `nvm_hub_reading_events_preview`，不要綁到正式資料集。Preview 不設也不會出錯，只是不寫入。
3. 綁定只對之後的部署生效：設定完成後重新部署一次（儀表板 Deployments → 最新一筆 → Retry deployment，或下一次合併）。
4. 資料集在第一次寫入時自動建立，不需預先建立。
5. 合併前未設綁定也安全：端點照常回 204，不寫入任何資料。
6. 平台層的記錄（Workers Logs、Logpush）在儀表板設定，不受程式控制；應保持關閉，避免平台另外保存請求資訊（含 IP）。
7. 舊訪客的生效時間：`sw.js` 沒有 `skipWaiting`，已安裝舊 service worker 的訪客會繼續使用舊快取中的 `site-language.js`（不插入本腳本），直到該站所有分頁都關閉、新版 service worker 啟用後才開始送事件。上線初期的資料量會偏低。
8. CSP：PR #195 目前沒有加入 Content-Security-Policy。日後若加入，須允許 `script-src 'self'`（載入 `reading-depth.js`）與 `connect-src 'self'`（sendBeacon／fetch 到 `/api/reading-events`），否則事件會被擋下。

本 PR 未變更任何 Cloudflare 設定，也未部署。

## 唯讀查詢

建立 API Token：My Profile → API Tokens → Create Token → Custom token，權限 **Account → Account Analytics → Read**，帳戶範圍只選本帳戶。這個權限只能讀分析資料，無法改動網站或綁定。

SQL API：`POST https://api.cloudflare.com/client/v4/accounts/<ACCOUNT_ID>/analytics_engine/sql`，查詢字串直接放在內文。

```bash
curl "https://api.cloudflare.com/client/v4/accounts/<ACCOUNT_ID>/analytics_engine/sql" \
  --header "Authorization: Bearer <API_TOKEN>" \
  --data "SHOW TABLES"
```

把下列任一查詢存成檔案後用 `--data-binary @query.sql` 送出。預設輸出 JSON，也可在結尾加 `FORMAT TabSeparated`。

### 各頁實際閱讀時間中位數

每次瀏覽先取 `reading_time` 的最大累計值，語言取最後一筆（累計最大那筆）的語言，再依路徑＋語言取加權中位數。

```sql
SELECT
  path,
  lang,
  quantileExactWeighted(0.5)(active_ms, weight) AS median_active_ms,
  sum(weight) AS pageviews
FROM (
  SELECT
    blob2 AS path,
    blob4 AS pageview,
    argMax(blob3, double2) AS lang,
    max(double2) AS active_ms,
    argMax(_sample_interval, double2) AS weight
  FROM nvm_hub_reading_events
  WHERE blob1 = 'reading_time'
    AND timestamp >= NOW() - INTERVAL '7' DAY
  GROUP BY path, pageview
)
GROUP BY path, lang
ORDER BY pageviews DESC
```

### 各頁捲動深度分布

分母是有任何事件的瀏覽次數；每欄是到達該門檻的瀏覽比例。依路徑＋語言分組，瀏覽中切換語言時以最後一筆事件的語言為準。

```sql
SELECT
  path,
  lang,
  sum(weight) AS pageviews,
  sum(weight * r25) / sum(weight) AS reach_25,
  sum(weight * r50) / sum(weight) AS reach_50,
  sum(weight * r75) / sum(weight) AS reach_75,
  sum(weight * r100) / sum(weight) AS reach_100
FROM (
  SELECT
    blob2 AS path,
    blob4 AS pageview,
    argMax(blob3, timestamp) AS lang,
    max(_sample_interval) AS weight,
    max(if(blob1 = 'scroll_depth' AND double1 = 25, 1, 0)) AS r25,
    max(if(blob1 = 'scroll_depth' AND double1 = 50, 1, 0)) AS r50,
    max(if(blob1 = 'scroll_depth' AND double1 = 75, 1, 0)) AS r75,
    max(if(blob1 = 'scroll_depth' AND double1 = 100, 1, 0)) AS r100
  FROM nvm_hub_reading_events
  WHERE timestamp >= NOW() - INTERVAL '7' DAY
  GROUP BY path, pageview
)
GROUP BY path, lang
ORDER BY pageviews DESC
```

### 各頁章節到達

每個章節到達的加權瀏覽次數，依事件當下語言分組。SQL API 不支援 JOIN，比例的分母用上一個查詢同路徑＋語言的 `pageviews`。

```sql
SELECT
  blob2 AS path,
  blob3 AS lang,
  blob5 AS section,
  sum(_sample_interval) AS pageviews_reached
FROM nvm_hub_reading_events
WHERE blob1 = 'section_visible'
  AND timestamp >= NOW() - INTERVAL '7' DAY
GROUP BY path, lang, section
ORDER BY path, lang, pageviews_reached DESC
```

`h2-N` 是事件當下在受追蹤 H2（排除對話框與 sr-only）之間的序號；之後若頁面新增或刪除 H2，序號會位移，跨版本比較時以有 `id` 的章節為準。

## 驗證

`npm run qa:reading`（`tests/reading-depth.test.mjs`，25 項）：

- 用戶端（Chromium 夾具頁）：門檻來回捲動仍只送一次；短頁載入即達 100%；內容變高重新評估；閒置超過 30 秒不計；隱藏時暫停並立即送出；背景分頁與預先轉譯不量測、第一次可見後只啟動一次；對話框與 sr-only 的 H2 不追蹤、非 ASCII id 改用序號；閱讀時間超過一天以上限送出且端點接受；每個 H2 一次（id／序號、後補 H2、until-found 展開後）且不含標題文字；欄位白名單、識別碼不持久化、未用持久化 API；10 秒定時與 pagehide 送出、每批 ≤ 50；sendBeacon 失敗改用 keepalive fetch（`credentials: 'omit'`）；DNT／GPC 不追蹤；路徑正規化與子路徑端點。
- Pages Function：欄位對照、丟棄未知欄位、各種不合格批次（含非 ASCII 章節）、415／413／405、Origin 缺少／不同源／`null` 回 403、批次內去重、無綁定回 204、只讀三個標頭。
- 路由契約：用戶端與 Function 的白名單都等於 `data/public-routes.json` 的 18 頁。
- Service worker：`api/` 直通，不呼叫 `respondWith`（含 `/nvm-knowledge-hub/sw.js` 子路徑）；Cloudflare beacon 移除規則不影響本腳本；離線清單含 `reading-depth.js`、不含 `functions/`。
