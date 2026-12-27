/* 搜尋直接讀取公開總帳，避免維護另一份紀錄清單。全站由 site-language 掛載。 */
if (!window.__NVM_SEARCH_ENHANCED) {
window.__NVM_SEARCH_ENHANCED = true;
(() => {
  const ROOT = new URL('.', document.currentScript.src);
  const PAGE_CATALOG = [
    {title_zh:'NVM 可靠度：位元胞冗餘與 ECC',title_en:'NVM Reliability: Bit-Cell Redundancy and ECC',url:'reliability-nvm.html',tags:'reliability ecc secded dec-ted tmr majority vote redundancy redundant differential read mode bitcell word failure rate probability otp calculator light bulb 32-bit 可靠度 冗餘 差動 多數決 三模冗餘 讀取模式 讀錯 錯誤更正 失效機率 失效率 計算器 試算 燈泡 白話 圖解',summary_zh:'五張燈泡圖說明讀錯怎麼發生；五種位元胞方案搭配無 ECC、SECDED（32+8）與 DEC-TED（32+14）的失效機率與計算器，每字組 32 個使用者位元。',summary_en:'Five light-bulb pictures, then five bit-cell schemes with no ECC, SECDED (32+8) and DEC-TED (32+14), and a calculator. 32 user bits per word.'},
    {title_zh:'開源矽信任根：Caliptra 與 OpenTitan',title_en:'Open Silicon Roots of Trust: Caliptra and OpenTitan',url:'security-rot-caliptra-opentitan.html',tags:'caliptra opentitan root of trust rot dice attestation life cycle otp fuse security 信任根 開源矽 開機 生命週期 裝置證明 熔絲',summary_zh:'兩者的角色、開機流程、DICE 身分、生命週期與 OTP 熔絲。',summary_en:'Roles, boot flow, DICE identity, life cycle and OTP fuses.'},
    {title_zh:'四種讀取模式比較',title_en:'Four Read Modes Compared',url:'technology-comparison.html#sec-read-modes',tags:'read mode single-ended redundant differential 1c1b 2c1b 4c1b reference dpa 讀取模式 單端 冗餘 差動 參考準位',summary_zh:'單端、冗餘、差動、差動＋冗餘：胞數、參考準位、容忍哪一種單胞失效。',summary_en:'Single-ended, redundant, differential, and differential plus redundant: cells, reference, and which single-cell failure each tolerates.'},
    {title_zh:'差動感測裕量',title_en:'Differential Sensing Margin',url:'memory-physics.html#differential-sensing-root',tags:'simulator calculator 試算 模擬器 twin-cell sense margin dpa 感測裕量 差動'},
    {title_zh:'穿隧與介電擊穿',title_en:'Tunneling and Breakdown',url:'memory-physics.html#tunneling-simulator-root',tags:'simulator calculator 試算 模擬器 fowler nordheim tunneling breakdown 穿隧 擊穿'},
    {title_zh:'TDDB／Weibull 假設',title_en:'TDDB / Weibull Assumptions',url:'memory-physics.html#tddb-weibull-root',tags:'simulator calculator 試算 模擬器 tddb weibull reliability lifetime 壽命 擊穿 可靠度'},
    {title_zh:'低溫記憶體物理',title_en:'Cryogenic Memory Physics',url:'memory-physics.html#cryogenic-nvm-simulator-root',tags:'simulator calculator 試算 模擬器 cryogenic 低溫'},
    {title_zh:'低溫量子位讀取',title_en:'Cryogenic Qubit Readout',url:'memory-physics.html#cryo-qubit-simulator-root',tags:'simulator calculator 試算 模擬器 cryogenic qubit quantum 低溫 量子'},
    {title_zh:'背面供電與 IR 壓降',title_en:'Backside Power and IR Drop',url:'memory-physics.html#bspdn-envm-simulator-root',tags:'simulator calculator 試算 模擬器 bspdn backside power ir drop 背面供電 壓降'},
    {title_zh:'Chiplet／3D 封裝',title_en:'Chiplet / 3D Packaging',url:'oip-secure-storage.html#chiplet-simulator-root',tags:'simulator calculator 試算 模擬器 chiplet 3d ucie packaging 封裝'},
    {title_zh:'PUF 重建與模型範圍',title_en:'PUF Reconstruction and Model Range',url:'oip-secure-storage.html#puf-reconstruction-root',tags:'simulator calculator 試算 模擬器 puf bch helper data ber 重建 輔助資料'},
    {title_zh:'HBM4 Base Die 修復與探針',title_en:'HBM4 Base Die Repair & Probing',url:'ai-nvm-opportunities.html#hbm4-repair-probe-simulator-root',tags:'simulator calculator 試算 模擬器 hbm4 repair hppr probe card yield 修復 探針卡 良率'},
    {title_zh:'Cu-Cu 混合鍵合與 KGD',title_en:'Cu-Cu Hybrid Bonding & KGD',url:'specialty-nvm.html#hybrid-bonding-tsv-simulator-root',tags:'simulator calculator 試算 模擬器 hybrid bonding tsv kgd yield 混合鍵合 良率'},
    {title_zh:'後量子 PUF 與 DPA 側信道防禦',title_en:'Post-Quantum PUF & DPA Defense',url:'security-assurance.html#sec-pqc-dpa',tags:'simulator calculator 試算 模擬器 puf dpa cpa mtd pqc 側信道 後量子'},
    {title_zh:'車規 HBM4 巡檢清洗',title_en:'Automotive HBM4 Scrubbing',url:'automotive-nvm.html#auto-hbm4-scrubbing-simulator-root',tags:'simulator calculator 試算 模擬器 hbm4 scrubbing soft error ecc 軟錯誤 巡檢'},
    {title_zh:'SRAM 修復容量估算器',title_en:'SRAM Repair Capacity Estimator',url:'sram-repair.html',tags:'sram repair compression capacity otp efuse 16gb calculator 修復 壓縮 容量 估算'},
    {title_zh:'知識中心首頁',title_en:'NVM Knowledge Hub home',url:'index.html',tags:'home knowledge hub 首頁'},
    {title_zh:'位元胞物理與可靠度',title_en:'Bitcell Physics & Reliability',url:'memory-physics.html',tags:'antifuse gate oxide filament physics fowler nordheim 175 drift evidence'},
    {title_zh:'NVM 技術對比矩陣',title_en:'NVM Technology Comparison Matrix',url:'technology-comparison.html',tags:'comparison matrix eflash emram efuse selection guide arrhenius calculator 試算 加速倍率 foundry tsmc umc TwinBit I-fuse Floadia Actt CFX SST Samsung SF4A',summary_zh:'11 葉選型矩陣、雷達演示與四大晶圓廠。',summary_en:'11-leaf selection matrix, radar demo, and four foundries.'},
    {title_zh:'NVM 技術全景',title_en:'NVM Technology Atlas',url:'nvm-technology-atlas.html',tags:'技術全景 章節目錄 atlas panorama contents named IP lineage foundry physics',summary_zh:'具名 IP 單元、技術沿革、晶圓代工整合、儲存物理與操作圖解的章節目錄。',summary_en:'Chapter contents for named IP cells, technology lineage, foundry integration, device physics and operating diagrams.'},
    {title_zh:'全球 17 家 NVM 先鋒廠商專利全景矩陣',title_en:'17 Global NVM Pioneer Vendors Patent Coverage Matrix',url:'nvm-patent-maps.html#vendor-patent-matrix',tags:'全球 17 家 NVM 先鋒廠商專利收錄矩陣 專利全景矩陣 專利矩陣 851件 17家廠商 力旺 eMemory Kilopass 上峰 Attopsemi Everspin SST NSCore YMC Sidense PUFsecurity Floadia Weebit CrossBar Nantero Impinj Adesto Macronix 旺宏 CFX 創飛芯 Chuangfeixin patent matrix',summary_zh:'全球 17 家先鋒、851 件專利與公開案全譜系收錄矩陣與技術家族分析。',summary_en:'17 global pioneer vendors, 851 patent publications coverage matrix and technology family analysis.'},
    {title_zh:'具名 IP 對應 11 葉',title_en:'Named IPs under the 11 leaves',url:'technology-comparison.html#named-ip-leaves',tags:'named IP TwinBit I-fuse Floadia ZA ZT G1 G2 Actt LogicFlash CFX SST SuperFlash PermSRAM',summary_zh:'OTP／MTP／eFlash 具名 IP 對應既有葉，機制不同者不併欄。',summary_en:'Named OTP / MTP / eFlash IPs map onto existing leaves; distinct physics stay unmerged.'},
    {title_zh:'TSMC 製程路線',title_en:'TSMC process roadmap',url:'technology-comparison.html#foundry-tsmc',tags:'TSMC foundry 28eHV 22ULL N2 eFlash eMRAM eRRAM',summary_zh:'40/28 eFlash、28eHV 校準 OTP、22ULL 與 N2 信任根。',summary_en:'40/28 eFlash, 28eHV trim OTP, 22ULL, and N2 Root of Trust.'},
    {title_zh:'TSMC 28eHV 0-mask OTP 分流',title_en:'TSMC 28eHV 0-mask OTP split',url:'technology-comparison.html#foundry-tsmc-28ehv',tags:'TSMC 28eHV OLED Gamma De-Mura AntiFuse ZA I-fuse trim OTP',summary_zh:'OLED 校準常見閘氧 AntiFuse；同節點仍須分流 ZA 類與 I-fuse。',summary_en:'OLED trim often uses GOX AntiFuse; still split ZA-class and I-fuse.'},
    {title_zh:'TSMC N2 信任根 OTP 分流',title_en:'TSMC N2 Root-of-Trust OTP split',url:'technology-comparison.html#foundry-tsmc-n2',tags:'TSMC N2 GAA nanosheet 0-mask OTP AntiFuse ZA I-fuse RoT',summary_zh:'N2 公開敘事常以 0-mask OTP 作信任根，不得預設單一機制。',summary_en:'N2 public narratives often use 0-mask OTP as RoT; do not assume one mechanism.'},
    {title_zh:'Samsung Foundry',title_en:'Samsung Foundry',url:'technology-comparison.html#foundry-samsung',tags:'Samsung Foundry eMRAM 28FDS 14LPU 8LPU SF4A SF3 SF2',summary_zh:'28FDS／14LPU／8LPU eMRAM 與 SF4A／SF3／SF2 邏輯路線。',summary_en:'28FDS / 14LPU / 8LPU eMRAM and the SF4A / SF3 / SF2 logic path.'},
    {title_zh:'Samsung SF4A／SF3／SF2 0-mask OTP 分流',title_en:'Samsung SF4A / SF3 / SF2 0-mask OTP split',url:'technology-comparison.html#foundry-samsung-sf4a',tags:'Samsung SF4A SF3 SF2 SFF 2024 eMRAM AntiFuse ZA I-fuse MBCFET GAA',summary_zh:'同節點若另採 0-mask OTP，須分流閘氧 AntiFuse、ZA 類與 I-fuse。',summary_en:'If the same node also uses 0-mask OTP, split GOX AntiFuse, ZA-class, and I-fuse.'},
    {title_zh:'TSMC 22ULL 0-mask OTP 分流',title_en:'TSMC 22ULL 0-mask OTP split',url:'technology-comparison.html#foundry-tsmc-22ull',tags:'TSMC 22ULL 22ULP eRRAM eMRAM AntiFuse ZA I-fuse',summary_zh:'22ULL 標配 0-mask OTP 時仍須分流閘氧 AntiFuse、ZA 類與 I-fuse。',summary_en:'When 22ULL ships 0-mask OTP, still split GOX AntiFuse, ZA-class, and I-fuse.'},
    {title_zh:'UMC 製程路線',title_en:'UMC process roadmap',url:'technology-comparison.html#foundry-umc',tags:'UMC SuperFlash 40eHV 28eHV TwinBit YMC NeoBit',summary_zh:'SST SuperFlash、40/28eHV 校準 OTP 與邏輯 0-mask 生態。',summary_en:'SST SuperFlash, 40/28eHV trim OTP, and logic 0-mask ecosystem.'},
    {title_zh:'UMC 40/28eHV 校準 OTP 分流',title_en:'UMC 40/28eHV trim OTP split',url:'technology-comparison.html#foundry-umc-ehv',tags:'UMC 40eHV 28eHV SuperFlash trim OTP AntiFuse ZA I-fuse',summary_zh:'高壓校準 OTP 仍須分流閘氧 AntiFuse、ZA 類與 I-fuse。',summary_en:'HV trim OTP still requires a GOX AntiFuse vs ZA-class vs I-fuse split.'},
    {title_zh:'GlobalFoundries 製程路線',title_en:'GlobalFoundries process roadmap',url:'technology-comparison.html#foundry-gf',tags:'GlobalFoundries 22FDX AutoPro150 I-fuse eMRAM 12LP',summary_zh:'22FDX eMRAM、I-fuse 資格與 12LP FinFET 路線。',summary_en:'22FDX eMRAM, I-fuse qualification, and the 12LP FinFET path.'},
    {title_zh:'GF 22FDX I-fuse 資格',title_en:'GF 22FDX I-fuse qualification',url:'technology-comparison.html#foundry-gf-22fdx',tags:'GlobalFoundries 22FDX I-fuse Attopsemi AutoPro150 eMRAM OxRAM',summary_zh:'I-fuse 是熱輔助電遷移 OTP，不是 22FDX eMRAM。',summary_en:'I-fuse is heat-assisted-EM OTP, not 22FDX eMRAM.'},
    {title_zh:'安全儲存架構',title_en:'Secure Storage Architecture',url:'secure-storage.html',tags:'sram puf aes 256 gcm otp zero rest key security'},
    {title_zh:'安全保證與信任根',title_en:'Security Assurance & Root of Trust',url:'security-assurance.html',tags:'fips 140 caliptra dpa fault injection root trust nist'},
    {title_zh:'STM32U575 與 MSP430FR5994 具名指標',title_en:'STM32U575 and MSP430FR5994 Named Metrics',url:'technology-comparison.html#named-implementations',tags:'ST TI STM32U575xx MSP430FR5994 endurance retention program time eFlash FRAM',summary_zh:'兩個具名 MCU 的耐久、保持與寫入條件，附原廠規格書版本與頁碼；條件不同，不作排名。',summary_en:'Endurance, retention and programming conditions for two named MCUs, with datasheet revisions and pages; differing conditions, no ranking.'},
    {title_zh:'PVT 與金鑰重建驗證',title_en:'PVT and Key-Reconstruction Validation',url:'security-assurance.html#windows',tags:'pvt process voltage temperature 製程 電壓 溫度 老化 重建',summary_zh:'核對製程、電壓、溫度與老化條件下的重建證據及測試窗口。',summary_en:'Review reconstruction evidence and test windows across process, voltage, temperature and aging conditions.'},
    {title_zh:'AI 系統與先進節點',title_en:'AI Systems & Advanced Nodes',url:'ai-nvm-opportunities.html',tags:'xpu ddr5 pmic spd soic chiplet ucie pqc boot accelerator'},
    {title_zh:'HBM4 邏輯 Base Die 與探針卡移轉',title_en:'HBM4 Logic Base Die & Probe Card Shift',url:'ai-nvm-opportunities.html#hbm4-base-die-revolution',tags:'hbm4 base die logic tsmc samsung micron probe card 探針卡 旺矽 精測 Technoprobe FormFactor repair hppr 2048-bit',summary_zh:'HBM4 Base Die 改用邏輯製程：SK 海力士交台積電、三星自家代工、美光自製；AntiFuse 修復與探針卡影響。',summary_en:'HBM4 base dies move to logic processes: TSMC for SK Hynix, Samsung in-house foundry, Micron in-house; AntiFuse repair and probe cards.'},
    {title_zh:'超低功耗 IoT 與 MCU eNVM',title_en:'ULP IoT & Edge MCU eNVM',url:'iot-mcu-envm.html',tags:'iot mcu 22ull n4e eflash cliff 0.5v ntv vector patch'},
    {title_zh:'車規級 NVM',title_en:'Automotive-Grade NVM',url:'automotive-nvm.html',tags:'automotive aec q100 iso 26262 grade 0 175 secded ecc ppm adas ev arrhenius mission profile thermal aging 任務剖面 熱老化 加速倍率 試算'},
    {title_zh:'特種矽與 BCD 製程',title_en:'Specialty Silicon & BCD',url:'specialty-nvm.html',tags:'bcd pmic hv ddi gamma mura eink 110hv cis dram hbm ppr bist bira trim'},
    {title_zh:'白皮書決策工作台',title_en:'Whitepaper Decision Studio',url:'whitepaper/',tags:'whitepaper reader evidence ledger phase search'},
    {title_zh:'高階技術簡報',title_en:'Executive Briefing Deck',url:'briefing/index.html',tags:'briefing deck pptx speaker notes executive v19'},
    {title_zh:'矽驗證證據總帳',title_en:'Evidence Ledger',url:'memory-evidence.html',tags:'evidence 31 claims ledger silicon verified'},
    {title_zh:'OIP Secure Storage Brief (展會版)',title_en:'OIP Secure Storage Brief (Event Edition)',url:'oip-secure-storage.html',tags:'oip tsmc secure storage brief event'}
  ];
  const labels = {
    zh: {
      topic: '主題', tool: '工具', ledger: '證據總帳',
      count: (hits, records) => `${hits} 筆結果 · ${baseCount()} 個主題${records === null ? '' : `、${records} 筆總帳`}。↑ ↓ 選擇，Enter 開啟，Esc 關閉。`,
      empty: '找不到符合的結果，請試試技術名稱、紀錄編號或較短的關鍵字。',
      loading: ' 正在載入總帳…',
      failed: ' 總帳載入失敗；目前僅搜尋主題。可重試載入，保留目前查詢與分類。',
      retry: '重試載入總帳', retrying: '正在重試…',
      categories: '搜尋分類', categoryRule: '分類依既有路徑、標題與標籤判斷；同一紀錄可符合多個分類。',
      linkHint: '網址已保存查詢與分類，可複製分享；關閉搜尋仍保留條件。'
    },
    en: {
      topic: 'Topic', tool: 'Tool', ledger: 'Evidence Ledger',
      count: (hits, records) => `${hits} results · ${baseCount()} topics${records === null ? '' : `, ${records} ledger records`}. ↑ ↓ select, Enter open, Esc close.`,
      empty: 'No matching results. Try a technology name, record ID, or shorter keyword.',
      loading: ' Loading the evidence ledger…',
      failed: ' The ledger could not be loaded; topic search remains available. Retry without changing the query or category.',
      retry: 'Retry ledger loading', retrying: 'Retrying…',
      categories: 'Search categories', categoryRule: 'Categories use existing routes, titles and tags; a record can belong to more than one category.',
      linkHint: 'The URL keeps your query and category for sharing; closing search keeps these conditions.'
    }
  };
  // 分類只判讀既有紀錄，不另建索引；路徑確認主題，標題與標籤補足總帳紀錄。
  const categories = [
    {id:'all', zh:'全部', en:'All', hintZh:'顯示所有分類，保留關鍵字。', hintEn:'Show every category and keep the query.', matches:() => true},
    {id:'physics', zh:'物理模型', en:'Physics', hintZh:'儲存物理路徑、位元胞主題，以及物理機制與可靠度標籤。', hintEn:'Device-physics routes, bitcell topics, and mechanism or reliability tags.', matches:(item, route, text) => /memory-physics\.html$/.test(route.pathname) || /nvm-technology-atlas\.html$/.test(route.pathname) && /^#(?:nvm-physics-overview|topic-|ip-)/.test(route.hash) || /\b(?:physics|bitcell|tunneling|fowler|breakdown|weibull|sense amplifier|reliability)\b|穿隧|擊穿|位元胞|可靠度/u.test(text)},
    {id:'foundry', zh:'晶圓廠路線', en:'Foundry', hintZh:'晶圓廠路線錨點、製程路線標題，以及總帳的晶圓廠標籤。', hintEn:'Foundry-route anchors, process-roadmap titles, and foundry tags in ledger records.', matches:(item, route) => /^#foundry-/.test(route.hash) || /foundry|process roadmap|晶圓廠|製程路線/iu.test(`${item.title_zh} ${item.title_en}`) || Boolean(item.id) && /\b(?:foundry|tsmc|umc|globalfoundries|samsung)\b|台積電/iu.test(item.tags || '')},
    {id:'tools', zh:'工程工具', en:'Tools', hintZh:'既有估算器、比較矩陣、物理模擬頁與決策工作台，或工具標籤。', hintEn:'Existing estimators, comparison matrix, physics simulators, decision studio, or tool tags.', matches:(item, route, text) => /\/(?:sram-repair|technology-comparison|memory-physics)\.html$|\/whitepaper\/(?:index\.html)?$/.test(route.pathname) || /\b(?:calculator|estimator|simulator)\b|估算器|試算器|模擬器|決策工作台/u.test(text)},
    {id:'security', zh:'安全與 PUF', en:'Security', hintZh:'安全架構路徑，以及 PUF、信任根、密碼與安全標籤。', hintEn:'Security routes and PUF, root-of-trust, cryptography, or security tags.', matches:(item, route, text) => /\/(?:secure-storage|oip-secure-storage|security-assurance)\.html$/.test(route.pathname) || /\b(?:puf|security|secure|cryptography|crypto|root of trust|hrot|fips|aes)\b|安全|信任根/u.test(text)},
    {id:'sram', zh:'SRAM 修復', en:'SRAM Repair', hintZh:'修復估算器，或同時含 SRAM／HBM 與修復、BIRA、BIST、hPPR 標籤的紀錄。', hintEn:'The repair estimator, or records tagged with SRAM/HBM and repair, BIRA, BIST, or hPPR.', matches:(item, route, text) => /sram-repair\.html$/.test(route.pathname) || /\b(?:sram|hbm\d*)\b/u.test(text) && /\b(?:repair|bira|bist|hppr)\b|修復/u.test(text)}
  ];
  const index = [];
  const seen = new Set();
  function addItem(item) {
    if (!item?.url || seen.has(item.url)) return;
    seen.add(item.url);
    index.push(item);
  }
  function seedIndex() {
    (window.NVMTopicIndex || []).forEach(addItem);
    PAGE_CATALOG.forEach(addItem);
    (typeof SEARCH_INDEX !== 'undefined' ? SEARCH_INDEX : []).forEach(addItem);
  }
  function baseCount() {
    return index.filter(item => !item.id).length;
  }
  function ensureStyles() {
    if (document.querySelector('link[href*="global-search.css"]')) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = new URL('global-search.css?v=20261008-category', ROOT).href;
    document.head.append(link);
  }
  function ensureShell() {
    if (!document.getElementById('searchOverlay')) {
      const overlay = document.createElement('div');
      overlay.id = 'searchOverlay';
      overlay.className = 'search-overlay';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-hidden', 'true');
      overlay.setAttribute('aria-label', 'Search the knowledge hub');
      overlay.dataset.ariaEn = 'Search the knowledge hub';
      overlay.dataset.ariaZh = '搜尋知識中心';
      overlay.innerHTML = '<div class="search-modal"><div class="search-input-row"><input id="nvmHubSearchInput" type="search" autocomplete="off" aria-label="Search topics and evidence" data-aria-en="Search topics and evidence" data-aria-zh="搜尋主題與證據" aria-describedby="searchStatus" data-placeholder-en="Technology, mechanism, company, or source ID" data-placeholder-zh="技術、機制、公司或來源編號"><button type="button" id="searchClose" aria-label="Close search" data-aria-en="Close search" data-aria-zh="關閉搜尋">×</button></div><p id="searchStatus" class="search-status" role="status" aria-live="polite"></p><div id="searchResults" class="search-results"></div></div>';
      document.body.append(overlay);
    }
    if (!document.getElementById('searchTrigger')) {
      const trigger = document.createElement('button');
      trigger.id = 'searchTrigger';
      trigger.className = 'search-trigger';
      trigger.type = 'button';
      trigger.setAttribute('aria-label', 'Search the knowledge hub');
      trigger.dataset.ariaEn = 'Search the knowledge hub';
      trigger.dataset.ariaZh = '搜尋知識中心';
      trigger.setAttribute('aria-haspopup', 'dialog');
      trigger.setAttribute('aria-controls', 'searchOverlay');
      trigger.setAttribute('aria-expanded', 'false');
      trigger.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg><span><span data-lang="en">Search</span><span data-lang="zh">搜尋</span></span><kbd>Ctrl+K</kbd>';
      const langBtn = document.getElementById('languageToggle') || document.querySelector('.language-toggle');
      const host = langBtn?.parentElement || document.querySelector('.header-actions, .knowledge-controls, .hub-header-ctrls, .nvm-header nav');
      if (host && langBtn) host.insertBefore(trigger, langBtn);
      else if (host) host.append(trigger);
      else document.body.prepend(trigger);
    }
  }
  function start() {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', start, {once: true});
      return;
    }
    ensureStyles();
    seedIndex();
    ensureShell();
    bind();
  }
  function resolveSearchInput(root) {
    if (!root) return null;
    return root.querySelector('#nvmHubSearchInput')
      || root.querySelector('#searchInput')
      || root.querySelector('input[type="search"]');
  }

  function bind() {
    const overlay = document.getElementById('searchOverlay');
    const input = resolveSearchInput(overlay);
    const results = overlay?.querySelector('#searchResults');
    const status = overlay?.querySelector('#searchStatus');
    const trigger = document.getElementById('searchTrigger');
    const close = overlay?.querySelector('#searchClose');
    if (!overlay || !input || !results) return;
    // 新舊搜尋欄位 ID 相容：升級後仍接受舊版快取的 searchInput 綁定。
    if (input.id !== 'nvmHubSearchInput') input.id = 'nvmHubSearchInput';
    // 分類與快捷鍵由同一控制器持有；舊 HUD 資產不再各自覆寫查詢。
    let category = 'all';
    let categoryControls = overlay.querySelector('#searchHudPills');
    if (!categoryControls) {
      categoryControls = document.createElement('div');
      categoryControls.id = 'searchHudPills';
      categoryControls.className = 'search-hud-pills';
      overlay.querySelector('.search-input-row').after(categoryControls);
    }
    categoryControls.setAttribute('role', 'group');
    categoryControls.replaceChildren(...categories.map(entry => {
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'search-hud-pill'; button.dataset.category = entry.id;
      return button;
    }));
    const categoryButtons = [...categoryControls.querySelectorAll('button')];
    const retry = document.createElement('button');
    retry.type = 'button'; retry.id = 'searchRetry'; retry.className = 'search-retry'; retry.hidden = true;
    retry.setAttribute('aria-controls', 'searchResults');
    status.after(retry);
    const linkHint = document.createElement('p');
    linkHint.className = 'search-link-hint';
    results.after(linkHint);
    function syncInterfaceLabels() {
      const language = window.HubLanguage?.get() === 'zh' ? 'zh' : 'en';
      const copy = labels[language];
      input.placeholder = input.dataset[language === 'zh' ? 'placeholderZh' : 'placeholderEn'] || '';
      categoryControls.setAttribute('aria-label', copy.categories);
      categoryControls.title = copy.categoryRule;
      categoryButtons.forEach(button => {
        const entry = categories.find(entry => entry.id === button.dataset.category);
        button.textContent = entry[language];
        button.title = entry[language === 'zh' ? 'hintZh' : 'hintEn'];
        button.setAttribute('aria-pressed', String(entry.id === category));
        button.classList.toggle('active', entry.id === category);
      });
      retry.textContent = loading ? copy.retrying : copy.retry;
      linkHint.textContent = copy.linkHint;
      // 搜尋只同步自身名稱，其他元件的動態狀態由各自控制器維護。
      [overlay, trigger, ...overlay.querySelectorAll('[data-aria-zh][data-aria-en]')].forEach(element => {
        const label = element?.dataset[language === 'zh' ? 'ariaZh' : 'ariaEn'];
        if (label) element.setAttribute('aria-label', label);
      });
    }
    let loading = null, loaded = false, failed = false, previousFocus, previousOverflow;
    let background = [];
    const isOpen = () => overlay.classList.contains('is-open');
    // 只讀寫搜尋自己的三個參數；索引、語系、章節與外部 history.state 維持同一契約。
    function restoreConditions() {
      const params = new URLSearchParams(location.search);
      input.value = params.get('search') || '';
      const candidate = params.get('search-category');
      category = categories.some(entry => entry.id === candidate) ? candidate : 'all';
      return params.get('search-open') === '1';
    }
    function saveConditions() {
      const url = new URL(location.href);
      if (input.value) url.searchParams.set('search', input.value); else url.searchParams.delete('search');
      if (category !== 'all') url.searchParams.set('search-category', category); else url.searchParams.delete('search-category');
      if (isOpen()) url.searchParams.set('search-open', '1'); else url.searchParams.delete('search-open');
      history.replaceState(history.state, '', url);
    }
    // 僅整理檢索詞，不轉換數值或改寫技術內容；保留小數與不同量級。
    const termAliases = [
      [/資料\s*(?:保持|留存|保存)|數據\s*(?:保持|留存)/gu, 'retention'],
      [/耐寫次數|抹寫次數|寫入耐久|耐久度/gu, 'endurance'],
      [/讀取延遲|讀取時延/gu, 'latency'],
      [/寫入電壓|編程電壓/gu, 'program voltage'],
      [/製程\s*電壓\s*溫度|\bprocess\s+voltage(?:\s+and)?\s+temperature\b/gu, 'pvt'],
      [/錯誤更正碼|錯誤校正碼/gu, 'ecc'],
      [/非揮發性?記憶體/gu, 'nvm']
    ];
    const normalize = value => {
      let text = value.normalize('NFKC').toLowerCase()
        .replace(/(\d+(?:\.\d+)?)\s*(nm|[μu]m|mv|v|ns|[μu]s|ms|ghz|mhz|khz|hz)(?![a-z])/gu, (_, amount, unit) => ` ${amount}${unit.replace('μ', 'u')} `)
        .replace(/[^\p{L}\p{N}.]+/gu, ' ').replace(/(?<!\d)\.|\.(?!\d)/gu, ' ');
      for (const [pattern, term] of termAliases) text = text.replace(pattern, ` ${term} `);
      return text.replace(/\s+/gu, ' ').trim();
    };
    const isQuantity = token => /^\d+(?:\.\d+)?(?:nm|um|mv|v|ns|us|ms|ghz|mhz|khz|hz)$/u.test(token);
    function near(a, b) {
      if (a.length < 4 || /\d/u.test(a + b) || Math.abs(a.length-b.length) > 1) return false;
      let i=0, j=0, edits=0;
      while (i<a.length && j<b.length) {
        if (a[i]===b[j]) { i++; j++; continue; }
        if (++edits > 1) return false;
        if (a.length >= b.length) i++;
        if (b.length >= a.length) j++;
      }
      return edits + (a.length-i) + (b.length-j) <= 1;
    }
    function score(item, query) {
      const title = normalize(`${item.title_zh} ${item.title_en} ${item.id || ''}`);
      const text = normalize(`${title} ${item.tags}`);
      if (!query) return 1;
      const tokens = query.split(' ');
      if (title.includes(query) && tokens.filter(isQuantity).every(token => title.split(' ').includes(token))) return 100;
      const words = text.split(' ');
      return tokens.every(token => isQuantity(token) ? words.includes(token) : text.includes(token) || words.some(word => near(token, word))) ? 10 : 0;
    }
    function resolveUrl(url) {
      const language = window.HubLanguage?.get() === 'zh' ? 'zh' : 'en';
      const resolved = new URL(url, ROOT);
      resolved.pathname = resolved.pathname.replace(/\/nvm-(technology-atlas|patent-maps)(?:-zh)?\.html$/i, `/nvm-$1${language === 'zh' ? '-zh' : ''}.html`);
      return resolved.href;
    }
    function matchesCategory(item, entry) {
      const route = new URL(item.url, ROOT);
      return entry.matches(item, route, `${item.title_zh} ${item.title_en} ${item.tags || ''}`.normalize('NFKC').toLowerCase());
    }
    function render() {
      const q = normalize(input.value);
      const selectedCategory = categories.find(entry => entry.id === category);
      const items = index.filter(item => matchesCategory(item, selectedCategory)).map(item => ({item, score:score(item,q)})).filter(hit => hit.score).sort((a,b)=>b.score-a.score);
      const focusedUrl = results.contains(document.activeElement) ? document.activeElement.closest('a')?.href : null;
      results.replaceChildren();
      const language = window.HubLanguage?.get() === 'zh' ? 'zh' : 'en';
      const copy = labels[language];
      const toolPages = new Set(['sram-repair.html', 'technology-comparison.html', 'whitepaper/', 'whitepaper/index.html']);
      for (const {item} of items) {
        const link = document.createElement('a');
        link.className = 'search-result-item';
        link.href = resolveUrl(item.url);
        if (item.language) link.lang = item.language;
        const title = document.createElement('div'); title.className = 'sr-title';
        title.textContent = language === 'zh' ? item.title_zh : item.title_en;
        const desc = document.createElement('div'); desc.className = 'sr-desc';
        const summary = item[`summary_${language}`] || '';
        const kind = item.id ? 'ledger' : toolPages.has(item.url) ? 'tool' : 'topic';
        link.dataset.resultKind = kind === 'ledger' ? 'evidence' : kind;
        desc.textContent = `${copy[kind]}${item.id ? ` · ${item.id}` : ''}${summary ? ` · ${summary}` : ''}`;
        link.append(title, desc); results.append(link);
      }
      if (focusedUrl) {
        const replacement = [...results.querySelectorAll('a')].find(link => link.href === focusedUrl);
        (replacement || input).focus({preventScroll:true});
      }
      status.textContent = `${category === 'all' ? '' : `${selectedCategory[language]} · `}${items.length ? copy.count(items.length, loaded ? index.length-baseCount() : null) : copy.empty}`;
      if (loading && !loaded) status.textContent += copy.loading;
      if (failed) status.textContent += copy.failed;
      const retryHadFocus = document.activeElement === retry;
      retry.hidden = !failed && !retry.dataset.retrying;
      retry.disabled = Boolean(loading);
      overlay.dataset.searchCategory = category;
      syncInterfaceLabels();
      if (retryHadFocus && retry.hidden) input.focus({preventScroll:true});
    }
    async function loadLedger() {
      if (loaded || loading) return loading;
      failed = false;
      loading = (async () => {
        try {
          const response = await fetch(new URL('memory-evidence.html', ROOT), {signal: AbortSignal.timeout(10000)});
          if (!response.ok) throw new Error('總帳讀取失敗');
          const document = new DOMParser().parseFromString(await response.text(), 'text/html');
          const cards = [...document.querySelectorAll('.source-card')];
          if (!cards.length) throw new Error('總帳沒有可搜尋紀錄');
          const records = cards.map(card => {
            const id = card.querySelector('.source-index b').textContent.trim();
            if (card.id !== `evidence-${id}`) throw new Error('總帳缺少穩定錨點');
            const heading = card.querySelector('h3');
            const title_zh = (heading.querySelector('[data-lang="zh"]') || heading).textContent.trim();
            const title_en = (heading.querySelector('[data-lang="en"]') || heading).textContent.trim();
            const summary = card.querySelector('.source-content > p:not(.source-meta) [data-lang="zh"]')?.textContent.trim() || '';
            const summary_en = card.querySelector('.source-content > p:not(.source-meta) [data-lang="en"]')?.textContent.trim() || '';
            return {id, title_zh, title_en, summary, summary_zh: summary, summary_en, url:`memory-evidence.html#${card.id}`, tags:`${card.dataset.keywords} ${card.textContent}`};
          });
          records.forEach(addItem);
          loaded = true;
        } catch { failed = true; }
        finally { loading = null; if (isOpen()) render(); }
      })();
      return loading;
    }
    function openSearch(event) {
      if (isOpen()) { input.focus(); return; }
      // 原生 modal 位於 top layer；先關閉並讓瀏覽器恢復觸發按鈕的焦點。
      // 搜尋關閉時再回到該按鈕，不保留已關閉視窗內的無效焦點。
      [...document.querySelectorAll('dialog:modal')].reverse().forEach(dialog => dialog.close());
      // WebKit 的指標點擊不一定聚焦按鈕；明確保留實際觸發控制項。
      previousFocus = event?.currentTarget === trigger || [document.body, document.documentElement].includes(document.activeElement)
        ? trigger : document.activeElement;
      previousOverflow = document.body.style.overflow;
      const menu = document.getElementById('menuToggle');
      const nav = document.getElementById(menu?.getAttribute('aria-controls'));
      if (menu && nav?.classList.contains('open')) {
        // 沿用本頁選單的關閉行為，避免兩個鍵盤焦點範圍同時攔截事件。
        if (nav.contains(previousFocus)) previousFocus = menu;
        menu.click();
      }
      background = [...document.body.children].filter(element => element !== overlay && !['SCRIPT','STYLE'].includes(element.tagName)).map(element => [element,element.inert]);
      background.forEach(([element]) => {element.inert = true;});
      document.body.style.overflow = 'hidden';
      overlay.classList.add('is-open'); overlay.setAttribute('aria-hidden','false');
      trigger?.setAttribute('aria-expanded','true');
      loadLedger(); render(); input.focus(); saveConditions();
    }
    function closeSearch() {
      if (!isOpen()) return;
      overlay.classList.remove('is-open'); overlay.setAttribute('aria-hidden','true');
      trigger?.setAttribute('aria-expanded','false');
      document.body.style.overflow = previousOverflow;
      background.forEach(([element,inert]) => {element.inert = inert;});
      saveConditions();
      const restoreFocus = previousFocus?.isConnected && previousFocus.getClientRects().length
        && getComputedStyle(previousFocus).visibility !== 'hidden'
        && !previousFocus.closest('dialog:not([open]), [inert]') ? previousFocus : trigger;
      restoreFocus?.focus({preventScroll:true});
    }
    trigger?.addEventListener('click',openSearch); close?.addEventListener('click',closeSearch);
    overlay.addEventListener('click',event => {if (event.target === overlay) closeSearch();});
    input.addEventListener('input',() => {saveConditions(); render();});
    categoryControls.addEventListener('click', event => {
      const button = event.target.closest('button[data-category]');
      if (!button || !categoryControls.contains(button)) return;
      category = button.dataset.category;
      saveConditions(); render();
    });
    retry.addEventListener('click', async () => {
      const retryHadFocus = document.activeElement === retry;
      retry.dataset.retrying = 'true';
      const attempt = loadLedger();
      render();
      await attempt;
      // 原生 disabled 會移開按鈕焦點；只有使用者未移往其他控制項時才復原。
      const restoreRetryFocus = retryHadFocus && (document.activeElement === retry || [document.body, document.documentElement].includes(document.activeElement));
      delete retry.dataset.retrying;
      render();
      if (restoreRetryFocus) (retry.hidden ? input : retry).focus({preventScroll:true});
    });
    results.addEventListener('click',event => {
      const link = event.target.closest('a');
      if (!link) return;
      closeSearch();
      const url = new URL(link.href);
      if (url.origin === location.origin && url.pathname === location.pathname && url.search === location.search && url.hash === location.hash) {
        // 相同 hash 不會再觸發 hashchange，仍須解除本頁篩選造成的遮蔽。
        window.dispatchEvent(new CustomEvent('hub:reveal-anchor'));
      }
    });
    document.addEventListener('click', event => {
      const link = event.target.closest('a[href*="searchTrigger"]');
      if (!link) return;
      event.preventDefault();
      openSearch();
    });
    window.addEventListener('hub:language-change',() => {syncInterfaceLabels(); if (isOpen()) render();});
    const mac = /Mac|iPhone|iPad/.test(navigator.userAgentData?.platform || navigator.platform || navigator.userAgent);
    if (trigger?.querySelector('kbd')) trigger.querySelector('kbd').textContent = mac ? '⌘K' : 'Ctrl+K';
    trigger?.setAttribute('aria-keyshortcuts',mac ? 'Meta+K' : 'Control+K');
    document.addEventListener('keydown',event => {
      if (event.isComposing) return;
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault(); openSearch(); return;
      }
      if (!isOpen()) return;
      if (event.key === 'Escape') {event.preventDefault(); closeSearch(); return;}
      const links = [...results.querySelectorAll('a')];
      if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && (document.activeElement === input || results.contains(document.activeElement))) {
        event.preventDefault();
        if (!links.length) return;
        const current = links.indexOf(document.activeElement);
        const next = current < 0 ? (event.key === 'ArrowDown' ? 0 : links.length-1) : (current + (event.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length;
        links[next].focus(); links[next].scrollIntoView({block:'nearest'}); return;
      }
      if (event.key === 'Enter' && document.activeElement === input && links.length) {event.preventDefault(); links[0].click();}
      if (event.key === 'Tab') {
        // 依實際 DOM 順序納入分類與重試，並排除隱藏或不可用的控制項。
        const focusable = [...overlay.querySelectorAll('input, button, a[href]')].filter(element => !element.disabled && !element.hidden && element.getClientRects().length && getComputedStyle(element).visibility !== 'hidden');
        const current = focusable.indexOf(document.activeElement);
        if (event.shiftKey && current <= 0) {event.preventDefault(); focusable.at(-1).focus();}
        else if (!event.shiftKey && current === focusable.length-1) {event.preventDefault(); input.focus();}
      }
    });
    if (typeof syncHubLanguage === 'function') syncHubLanguage();
    const restoreOpen = restoreConditions();
    syncInterfaceLabels();
    if (restoreOpen) openSearch();
    window.addEventListener('popstate', () => {
      const shouldOpen = restoreConditions();
      if (shouldOpen && !isOpen()) openSearch();
      else if (!shouldOpen && isOpen()) closeSearch();
      else if (isOpen()) render();
      syncInterfaceLabels();
    });
    window.NVMHub = Object.assign(window.NVMHub || {}, {syncLanguage: typeof syncHubLanguage === 'function' ? syncHubLanguage : window.NVMHub?.syncLanguage || (() => {}), searchIndex:index});
  }
  start();
})();
}
