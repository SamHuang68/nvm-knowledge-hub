// 檢查 Cloudflare Pages 部署只在驗證通過後、以同一提交的公開產物執行（見 docs/CLOUDFLARE_PAGES_DEPLOY.md）。
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const workflow = fs.readFileSync(path.join(root, '.github/workflows/validate-and-deploy.yml'), 'utf8').replaceAll('\r\n', '\n');
const start = workflow.indexOf('\n  deploy-cloudflare:\n');
const failures = [];
if (start < 0) failures.push('缺少 deploy-cloudflare 工作');
const rest = start < 0 ? '' : workflow.slice(start + 1);
const nextJob = rest.slice(1).search(/\n {2}[A-Za-z0-9_-]+:\n/u);
const job = nextJob < 0 ? rest : rest.slice(0, nextJob + 1);
const expect = (pattern, message) => { if (!pattern.test(job)) failures.push(message); };
expect(/\n {4}needs: validate\n/u, 'deploy-cloudflare 必須 needs: validate');
expect(/\n {4}if: github\.ref == 'refs\/heads\/main' && github\.event_name != 'pull_request'\n/u, 'deploy-cloudflare 只能在 main 的 push 執行');
expect(/ACTUAL_SHA=.*\n\s+test "\$ACTUAL_SHA" = "\$EXPECTED_SHA"/u, '部署前必須確認 main 仍是本次提交');
expect(/git archive HEAD \| tar -x --directory "\$RUNNER_TEMP\/site"/u, '必須以 git archive 封裝同一提交');
expect(/node scripts\/verify-release-artifact\.mjs "\$RUNNER_TEMP\/site"/u, '必須重新核對公開產物位元組');
expect(/node "\$RUNNER_TEMP\/site\/scripts\/check-release-gates\.mjs"/u, '必須執行發布閘門');
expect(/find "\$RUNNER_TEMP\/site" -mindepth 1 -name '\.\*' -prune -exec rm -rf \{\} \+/u, '上傳前必須移除隱藏維護檔');
expect(/working-directory: \$\{\{ runner\.temp \}\}\/site\n/u, 'wrangler 必須在站點目錄內執行，functions\/ 才會一起部署');
expect(/npx --yes wrangler@\d+\.\d+\.\d+ pages deploy \. --project-name=hub-samhuang68 --branch=main /u, 'wrangler 版本必須固定，並部署到 hub-samhuang68 的 main');
expect(/CLOUDFLARE_API_TOKEN: \$\{\{ secrets\.CLOUDFLARE_API_TOKEN \}\}/u, 'Cloudflare 憑證必須來自 Actions secrets');
const order = ['ACTUAL_SHA=', 'verify-release-artifact.mjs', 'check-release-gates.mjs', "-name '.*'", 'pages deploy'].map(token => job.indexOf(token));
if (order.some((index, i) => index < 0 || (i > 0 && index < order[i - 1]))) failures.push('部署步驟順序必須是：確認提交、核對產物、發布閘門、移除隱藏檔、上傳');
if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}
console.log('通過：Cloudflare Pages 只在驗證通過後，以同一提交的公開產物部署到 main。');
