(function () {
  'use strict';
  function hubPagePath(pathname) {
    let value = pathname || '/';
    try { value = decodeURIComponent(value); } catch {}
    if (value.endsWith('/')) return value;
    if (/\.[a-z0-9]+$/i.test(value)) return value;
    return value + '.html';
  }
  if (!/automotive-nvm\.html/i.test(hubPagePath(location.pathname))) return;
  const T = (en, zh) => '<span data-lang="en">' + en + '</span><span data-lang="zh">' + zh + '</span>';
  function langSync() {
    if (window.HubLanguage) window.HubLanguage.set(window.HubLanguage.get(), false);
  }
  const h1 = document.getElementById('hero-title');
  if (h1) {
    h1.innerHTML = T(
      'Automotive NVM: Grade 0 ambient and 175°C junction are not the same claim',
      '車規 NVM：Grade 0 環境溫度與 175°C 接面溫度不是同一項主張'
    );
  }
  const lead = document.querySelector('.lead-desc');
  if (lead) {
    lead.innerHTML = T(
      'This page uses the mission profile to pick the test gate. It does not issue a certification. AEC-Q100 Grade 0 is an ambient range (−40°C to +150°C Ta). Junction limits stay on the named datasheet.',
      '本頁依任務條件選擇測試關卡，不構成認證。AEC-Q100 Grade 0 是環境溫度（−40°C 至 +150°C Ta）。接面溫度以特定規格書為準。'
    );
  }
  const hero = document.querySelector('.m3-hero-container') || document.querySelector('.m3-hero');
  const fail = document.getElementById('hub-fail-closed');
  if (hero && fail && fail.parentElement === hero) {
    hero.insertAdjacentElement('afterend', fail);
    fail.classList.add('hub-auto-moved');
  }
  if (fail) {
    const title = fail.querySelector('h2, h3');
    if (title) title.innerHTML = T('Four gates before any ASIL sentence', '任何 ASIL 句子之前先走四關');
    const kicker = fail.querySelector('.hub-story-kicker');
    if (kicker) kicker.innerHTML = T('READING PATH', '閱讀路徑');
    const leadP = fail.querySelector('.hub-story-lead');
    if (leadP) leadP.innerHTML = T(
      'Domain and mission profile first. Then Ta versus Tj. Then Q100-005 into HTOL / HTDR / ELFR. Stop at SEooC vocabulary and VERIFY.',
      '先定義領域與任務條件，再分 Ta 與 Tj，再走 Q100-005 到 HTOL／HTDR／ELFR。最後以 SEooC 術語收斂，數字維持待驗證。'
    );
    const steps = [
      { n: '01', en: 'Domain', zh: '域', hintEn: 'Cabin · under-hood · safety', hintZh: '座艙 · 引擎艙 · 安全',
        bodyEn: 'Name the ECU domain and the time-at-temperature budget. That selects the grade conversation.',
        bodyZh: '先點 ECU 域與溫度時間預算。那才決定要談哪一等 Grade。' },
      { n: '02', en: 'Ta vs Tj', zh: 'Ta 對 Tj', hintEn: 'Grade is ambient', hintZh: 'Grade 是環境溫',
        bodyEn: 'Grade 0 is −40°C to +150°C ambient. 175°C is a junction figure. Do not write them as one claim.',
        bodyZh: 'Grade 0 是 −40°C 至 +150°C 環境溫。175°C 是接面溫度數字。不得寫成同一項主張。' },
      { n: '03', en: 'Q100-005 first', zh: '先 Q100-005', hintEn: 'NVM precondition', hintZh: 'NVM 預處理',
        bodyEn: 'Devices with NVM take endurance preconditioning per Q100-005 before HTOL, HTDR or LTDR. Sample counts stay VERIFY.',
        bodyZh: '含 NVM 的晶片要先依 Q100-005 做耐久預處理，再進 HTOL、HTDR 或 LTDR。樣品數仍待驗證。' },
      { n: '04', en: 'Stop at VERIFY', zh: '停在待驗證狀態', hintEn: 'SEooC vocabulary', hintZh: 'SEooC 語彙',
        bodyEn: 'SPFM, LFM and FIT on this page are architectural vocabulary. They do not become ASIL-D Ready.',
        bodyZh: '本頁的 SPFM、LFM、FIT 是架構語彙，不會變成 ASIL-D Ready。' }
    ];
    const nav = fail.querySelector('.hub-story-steps');
    const note = fail.querySelector('.hub-story-note');
    if (nav && note) {
      nav.innerHTML = '';
      steps.forEach(function (s, i) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'hub-story-step' + (i === 0 ? ' is-on' : '');
        b.innerHTML = '<span class="n">' + s.n + '</span><strong>' + T(s.en, s.zh) + '</strong><small>' + T(s.hintEn, s.hintZh) + '</small>';
        b.addEventListener('click', function () {
          nav.querySelectorAll('.hub-story-step').forEach(function (el) { el.classList.toggle('is-on', el === b); });
          note.innerHTML = T(s.bodyEn, s.bodyZh);
          langSync();
        });
        nav.appendChild(b);
      });
      note.innerHTML = T(steps[0].bodyEn, steps[0].bodyZh);
    }
  }
  const gatesTitle = document.getElementById('gates-sec-title');
  if (gatesTitle) {
    gatesTitle.innerHTML = T(
      'Three wafer gates, read as a checklist — not a certificate.',
      '三道晶圓門，當清單讀，不當證書。'
    );
  }
  const stepper = document.getElementById('gate-stepper');
  if (stepper && !document.getElementById('hub-auto-gate-table')) {
    const wrap = document.createElement('div');
    wrap.className = 'hub-auto-table-wrap';
    wrap.id = 'hub-auto-gate-table';
    wrap.classList.add('hub-swipe-table');
    wrap.tabIndex = 0;
    wrap.setAttribute('role', 'region');
    wrap.dataset.ariaEn = 'Automotive gate checklist';
    wrap.dataset.ariaZh = '車規驗證門清單';
    wrap.setAttribute('aria-label', document.documentElement.dataset.language === 'zh' ? '車規驗證門清單' : 'Automotive gate checklist');
    wrap.innerHTML =
      '<table class="hub-auto-table">' +
      '<caption>' + T('Named-condition checklist. Figures stay VERIFY against AEC-Q100 / Q100-005 / Q100-008 and the cited revision.', '特定條件清單。數字須依 AEC-Q100／Q100-005／Q100-008 及所引版本驗證。') + '</caption>' +
      '<thead><tr>' +
      '<th>' + T('Gate', '門') + '</th>' +
      '<th>' + T('Test', '測試') + '</th>' +
      '<th>' + T('Sample class', '樣品') + '</th>' +
      '<th>' + T('Condition class', '條件') + '</th>' +
      '<th>' + T('NVM note', 'NVM 註') + '</th>' +
      '<th>' + T('Source', '來源') + '</th>' +
      '</tr></thead><tbody>' +
      '<tr><td>01</td><td>HTOL</td><td><span data-lang="en">3 lots × 77</span><span data-lang="zh">3 批次 × 77</span> <span class="hub-auto-verify"><span data-lang="en">VERIFY</span><span data-lang="zh">待驗證</span></span></td><td><span data-lang="en">Grade Ta 1000 h; Tj if stated on the datasheet</span><span data-lang="zh">依等級環境溫度 Ta 測試 1000 小時；Tj 須由規格書明列</span></td><td><span data-lang="en">Endurance precondition first</span><span data-lang="zh">先進行耐久性預處理</span></td><td>Q100 B1 + Q100-005</td></tr>' +
      '<tr><td>02</td><td><span data-lang="en">ELFR + thermal cycle</span><span data-lang="zh">ELFR 與溫度循環</span></td><td><span data-lang="en">ELFR 3-lot class</span><span data-lang="zh">ELFR 三批次類別</span> <span class="hub-auto-verify"><span data-lang="en">VERIFY</span><span data-lang="zh">待驗證</span></span></td><td><span data-lang="en">Grade ambient extremes; cycle count per cited flow</span><span data-lang="zh">各等級的環境溫度極值；循環次數依引用流程</span></td><td><span data-lang="en">Does not replace EDR</span><span data-lang="zh">不能取代 EDR</span></td><td>Q100-008 + Q100 A/B</td></tr>' +
      '<tr><td>03</td><td><span data-lang="en">HTDR / bake / reflow class</span><span data-lang="zh">HTDR／烘烤／迴焊類別</span></td><td><span data-lang="en">Per cited EDR cell</span><span data-lang="zh">依引用的 EDR 測試條件</span> <span class="hub-auto-verify"><span data-lang="en">VERIFY</span><span data-lang="zh">待驗證</span></span></td><td><span data-lang="en">Retention bake ≠ operating life</span><span data-lang="zh">資料保存烘烤 ≠ 操作壽命</span></td><td><span data-lang="en">OTP and Flash do not share one EDR cell</span><span data-lang="zh">OTP 與 Flash 不適用同一 EDR 測試條件</span></td><td>Q100-005 EDR</td></tr>' +
      '</tbody></table>';
    stepper.parentNode.insertBefore(wrap, stepper);
  }
  function assume(afterId, id, en, zh) {
    if (document.getElementById(id)) return;
    const h = document.getElementById(afterId);
    if (!h) return;
    const p = document.createElement('p');
    p.id = id;
    p.className = 'hub-auto-assume';
    p.innerHTML = T(en, zh);
    h.insertAdjacentElement('afterend', p);
  }
  assume(
    'lab-thermal-title',
    'hub-auto-assume-thermal',
    'Assumption: the Arrhenius canvas is a teaching model. Ea, Tuse and Tstress must be named before any acceleration factor is treated as evidence.',
    '假設：Arrhenius 畫布是教學模型。Ea、Tuse、Tstress 未明確指定前，加速因子不得當作證據。'
  );
  assume(
    'lab-ecc-title',
    'hub-auto-assume-ecc',
    'Assumption: SECDED (72,64) here is a code-distance demonstration. It is not an ISO 26262 metric and does not become ASIL-D Ready.',
    '假設：此處 SECDED (72,64) 是碼距示範，不是 ISO 26262 度量，也不會變成 ASIL-D Ready。'
  );
  const chainTitle = document.getElementById('auto-value-chain-title');
  if (chainTitle && !document.getElementById('hub-auto-domain-table')) {
    chainTitle.innerHTML = T(
      'Domain × physics: which persistent state belongs where.',
      '域 × 物理：哪一種持久狀態落在哪裡。'
    );
    const wrap = document.createElement('div');
    wrap.className = 'hub-auto-table-wrap';
    wrap.id = 'hub-auto-domain-table';
    wrap.classList.add('hub-swipe-table');
    wrap.tabIndex = 0;
    wrap.setAttribute('role', 'region');
    wrap.dataset.ariaEn = 'Domain and memory fit table';
    wrap.dataset.ariaZh = '域與記憶體適配表';
    wrap.setAttribute('aria-label', document.documentElement.dataset.language === 'zh' ? '域與記憶體適配表' : 'Domain and memory fit table');
    wrap.innerHTML =
      '<table class="hub-auto-table">' +
      '<caption>' + T('Fit class only. Named public examples stay VERIFY. This is not a design-win matrix.', '只標適配等級。特定公開案例仍待驗證；本表不是設計採用（design-win）矩陣。') + '</caption>' +
      '<thead><tr>' +
      '<th>' + T('Domain', '域') + '</th>' +
      '<th>OTP / AF</th><th>eFlash</th><th>RRAM</th><th>PCM</th>' +
      '</tr></thead><tbody>' +
      '<tr><td>BMS AFE LUT</td><td><span data-lang="en">few-write factory table</span><span data-lang="zh">工廠端少次寫入表格</span></td><td><span data-lang="en">if endurance budget is named</span><span data-lang="zh">須明列耐久度預算</span></td><td><span data-lang="en">candidate at a named node</span><span data-lang="zh">特定節點的候選方案</span></td><td><span data-lang="en">only with a named Tj class</span><span data-lang="zh">僅適用於已明列的 Tj 等級</span></td></tr>' +
      '<tr><td>' + T('Vehicle ID / keys', '車輛 ID／金鑰') + '</td><td><span data-lang="en">one-time root</span><span data-lang="zh">一次寫入的信任根</span></td><td><span data-lang="en">not the root</span><span data-lang="zh">不作為信任根</span></td><td><span data-lang="en">not a substitute for OTP root</span><span data-lang="zh">不能取代 OTP 信任根</span></td><td><span data-lang="en">not a substitute for OTP root</span><span data-lang="zh">不能取代 OTP 信任根</span></td></tr>' +
      '<tr><td>' + T('Sensor calibration', '感測校準') + '</td><td><span data-lang="en">end-of-line trim</span><span data-lang="zh">產線末端微調</span></td><td><span data-lang="en">field update if cycles exist</span><span data-lang="zh">循環次數足夠時可現場更新</span></td><td><span data-lang="en">candidate if retention is named</span><span data-lang="zh">資料保存條件明列後的候選方案</span></td><td><span data-lang="en">candidate if thermal class is named</span><span data-lang="zh">溫度等級明列後的候選方案</span></td></tr>' +
      '<tr><td>' + T('ADAS recovery vector', 'ADAS 復原') + '</td><td><span data-lang="en">immutable fallback</span><span data-lang="zh">不可變更的備援</span></td><td><span data-lang="en">maps / firmware class</span><span data-lang="zh">對映表／韌體類別</span></td><td><span data-lang="en">candidate, not Ready</span><span data-lang="zh">候選方案，非 Ready</span></td><td><span data-lang="en">candidate, not Ready</span><span data-lang="zh">候選方案，非 Ready</span></td></tr>' +
      '<tr><td><span data-lang="en">Advanced-node XiP</span><span data-lang="zh">先進節點 XiP</span></td><td><span data-lang="en">config / lock bits</span><span data-lang="zh">組態／鎖定位元</span></td><td><span data-lang="en">code store if the node has it</span><span data-lang="zh">節點支援時可儲存程式碼</span></td><td><span data-lang="en">named 28 nm class only</span><span data-lang="zh">僅限特定 28 nm 類別</span></td><td><span data-lang="en">named FD-SOI class only</span><span data-lang="zh">僅限特定 FD-SOI 類別</span></td></tr>' +
      '</tbody></table>';
    const bar = chainTitle.closest('.panel-hero-bar') || chainTitle.parentElement;
    const grid = bar && bar.nextElementSibling;
    if (bar) bar.insertAdjacentElement('afterend', wrap);
    if (grid && grid.querySelector) {
      grid.classList.add('hub-auto-poster');
      grid.setAttribute('hidden', '');
    }
  }
  langSync();
})();
