# Cloudflare Pages：驗證通過後才部署

## 為什麼改

原本 Cloudflare Pages 專案 `hub-samhuang68` 以 Git 整合部署：`main` 一有新提交就直接上線，不等 GitHub Actions 的「生成一致性與瀏覽器回歸」。驗證失敗的提交（例如 main `e13f5a6`）在 GitHub Pages 會被擋下，在 Cloudflare 卻已上線。

## 改成什麼

`.github/workflows/validate-and-deploy.yml` 新增 `deploy-cloudflare` 工作，只在 `main` 的 push 且 `validate` 通過後執行：

1. 確認 `main` 仍指向本次提交（與 GitHub Pages 部署相同的保護）。
2. 以 `git archive` 封裝同一提交，重新執行 `verify-release-artifact.mjs` 與 `check-release-gates.mjs`。
3. 移除隱藏維護檔（與 GitHub Pages 上傳相同）。
4. 在站點目錄內執行固定版本的 `wrangler pages deploy`，部署到 `hub-samhuang68` 的 `main`（正式環境）。`functions/` 與 `_headers` 隨同一份產物部署。

`scripts/check-cloudflare-deploy-workflow.mjs` 檢查這個工作的條件、步驟與順序。

Cloudflare 的 Git 整合專案不能改成 Direct Upload，但官方文件說明：關閉自動部署後，可以用 Wrangler 直接部署到同一個專案（<https://developers.cloudflare.com/pages/configuration/git-integration/>）。

## 需要 Sam 在儀表板做的事

以下步驟只能由帳號擁有者操作，repo 內無法代做：

1. **建立 API Token**：Cloudflare 儀表板 → My Profile → API Tokens → Create Token → Custom token，權限 `Account` · `Cloudflare Pages` · `Edit`，帳戶限定為擁有 `hub-samhuang68` 的帳戶。同時記下該帳戶的 Account ID（Workers & Pages 概覽頁右側）。
2. **加入 GitHub Actions secrets**：repo → Settings → Secrets and variables → Actions → New repository secret，加入 `CLOUDFLARE_API_TOKEN` 與 `CLOUDFLARE_ACCOUNT_ID`。缺少任一個時，`deploy-cloudflare` 會以錯誤結束並指向本文件，不會略過。
3. **合併這個 PR**，等第一次 `main` 推送的 `deploy-cloudflare` 成功，並在 Cloudflare 儀表板的 Deployments 看到來源為 Wrangler、commit 相同的正式部署。
4. **關閉自動正式部署**：Workers & Pages → `hub-samhuang68` → Settings → Build → Branch control，關閉 production branch 的自動部署並儲存。PR 分支的預覽部署可以保留。

在第 4 步之前，Git 整合仍會照舊直接部署，等於同一提交部署兩次，結果相同。

## 回復方式

在 Branch control 重新開啟 production 自動部署即可回到原本行為；`deploy-cloudflare` 工作可同時刪除或保留（保留時同一提交會部署兩次）。
