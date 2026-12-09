// 共用模板的固定介面文字。專題正文由成對的完整來源檔產生。
const english = {
 '未標示發布日期':'Publication Date Not Stated','；查閱 ':'; Accessed ',
 '專題':'Topic','優先權日':'Priority Date','受讓紀錄':'Assignment Record','代表圖／段落':'Figures and Passages','解法與物理':'Mechanism and Design Solution','權利項導讀':'Reading the Claims','可支持的範圍':'Scope of Support','原始文件':'Original Document','開啟 ':'Open ',' 專利全文':' Full Patent',
 '技術專題 ':'Technology Study ',
 '狀態存在哪裡':'Where the State Is Stored','原理重畫，非比例剖面或特定產品版圖。':'Reconstructed from the cited principles; dimensions and process details are illustrative. ',
 '寫入、反向操作與讀取':'Write, Reverse, and Read',' 操作選擇':' Operation Selection','操作前':'Before','施加的刺激':'Applied Stimulus','操作後':'After',
 '選中、半選與變異':'Selection, Half-Select, and Variability','陣列如何選擇':'How the Array Selects a Cell','哪些分布會拉近讀取邊界':'Which Distributions Reduce the Read Margin',
 '優勢所交換的代價':'Benefits and Their Costs','主要優勢':'Key Advantages','代價與弱點':'Tradeoffs and Weaknesses',
 '四層天花板':'Four Layers of Limits','從單一元件可切換，走到完整系統可靠運作，中間還有四層限制。':'A switching device must still satisfy four layers of constraints before it can serve a reliable system.',
 '單元：物理與材料':'Device: Physics and Materials','陣列：選擇與感測':'Array: Selection and Sensing','製程：整合與成本':'Process: Integration and Cost','系統：可用性與生命週期':'System: Availability and Lifecycle',
 '適合承擔的資料':'Which Data It Can Serve','適用情境':'Where It Fits','先排除的誤用':'Misuse to Rule Out',
 '從專利讀回設計問題':'Read Patents as Design Problems','以下提供代表性研究入口。優先權日與受讓紀錄依文件書目；實施例與權利項的範圍分開閱讀。':'These representative patents are research entry points. Bibliographic records establish priority and assignment; embodiments and claim scope require separate reading.',
 '來源與解讀範圍':'Sources and Interpretation Boundaries','原理示意由所列來源綜合整理；性能、量產與專利主張分別綁定其原始文件。未公開的偏壓、材料配方與製程條件，保留為實作缺口。':'Illustrations synthesize the cited physical principles. Performance, production status, and patent claims remain bound to their original documents. Undisclosed biases, material recipes, and process conditions remain implementation gaps.',
 '檢查理解':'Check Your Understanding','展開推理':'Show the Reasoning','專題接續':'Continue Reading','上一題：':'Previous: ','回到技術全景':'Back to the Technology Atlas','下一題：':'Next: ','接著讀：陣列與系統':'Continue: Arrays and Systems',
 '比較方法與歷史更新':'Comparison Methods and Historical Updates','把舊表更新成有條件的比較':'Compare Implementations with Their Conditions','同一個家族沒有一組能代表所有世代的最快、最省電與最耐久數字。先保留課程表的歷史脈絡，再用具名實作與共同條件補上現在的證據。':'No single set of best-case speed, energy, and endurance numbers represents every generation in a technology family. Preserve the course table as historical context, then compare named implementations with their measurement conditions.',
 '從 2016 文獻到 2021 課程表':'From the 2016 Paper to the 2021 Course Table','展開歷史表：只供課程對照':'Open the Historical Table: Course Context Only','課程截圖的歷史比較，非現行產品規格':'Historical comparison from the course screenshot; not current product specifications','比較項目':'Metric',
 '六個保留條件的實作案例':'Six Implementations with Their Conditions','下列案例分屬成品、研究巨集、晶粒與系統裝置層級。數值用於理解測量邊界，不做跨層級排名。':'These examples span products, research macros, dies, and system devices. Their values explain measurement boundaries; they do not establish a ranking across those levels.',
 '原文數值':'Reported Values','必須一起保留的條件':'Conditions That Must Travel with the Numbers',
 '晶圓代工公開證據 · ':'Public Foundry Evidence · ','MRAM 與 ReRAM 的年度路線圖':'MRAM and ReRAM Roadmap by Year','同一節點可以有消費、車用、高保持、高耐久或高速版本。年度論壇的宣布與目標，透過後續年報、技術頁或產品文件核對後，才更新為已完成狀態。':'A node can support consumer, automotive, high-retention, high-endurance, or high-speed variants. Symposium announcements and targets are marked complete only when subsequent annual reports, technology pages, or product documents confirm them.',
 '選擇晶圓代工公司':'Select a Foundry','全部公司':'All Foundries','各年度論壇資料取得範圍':'Annual Symposium Source Coverage','論壇公開主稿未必附上每個 eNVM 巨集的完整圖表。以下逐年交代已取得的資料，完成事件另以年報與產品文件交叉核對。':'Public symposium releases do not always include complete tables for every eNVM macro. The entries below identify the available material for each year; annual reports and product documents cross-check completed milestones.',
 ' 年公開論壇與平台資料':' Public Symposium and Platform Sources','性能與可靠度條件':'Performance and Reliability Conditions','閱讀路線圖容易混淆的地方':'Common Roadmap Reading Errors',
 '整合專題':'Integration Study','回到全景':'Back to the Atlas','查看有條件的比較':'Compare Implementations',
 '共同導論 · 全景先行':'Start with the Landscape','用三個互相獨立的視角看 NVM':'Three Independent Ways to Classify NVM','十六個技術，同一套問題':'Sixteen Technology and IP Studies, One Set of Questions','表內成熟度對應已查核的具名實作；進入專題可查看完整限制。搜尋也涵蓋操作、用途與來源關鍵字。':'Maturity labels refer to verified, named implementations. Open a study for its full limitations. Search includes operations, applications, and source keywords.',
 '搜尋技術或機制':'Search a Technology or Mechanism','例如：磁化、穿隧、鐵電、校準':'For example: magnetization, tunneling, ferroelectric, trim','儲存物理':'Storage Physics','全部家族':'All Families','具名實作成熟度':'Implementation Maturity','全部狀態':'All Stages','十六個技術專題':'Sixteen Technology and IP Studies',
 '儲存物理、具名商用狀態與主要代價':'Storage physics, named implementation status, and principal tradeoffs','技術與物理家族':'Technology and Physical Family','儲存狀態':'Stored State','現況與主要取捨':'Status and Principal Tradeoffs',
 '沒有符合條件的專題。可縮短關鍵字，或清除家族與成熟度篩選。':'No studies match. Shorten the search term or clear the family and maturity filters.','清除篩選':'Clear Filters','建議閱讀順序':'Suggested Reading Sequence','把技術看完，再看系統':'From Devices to Systems','本輪範圍':'Research Scope',
 '可追溯來源與共用資料':'Traceable Sources and Reusable Content','每一個結論，都能回到它的證據':'Follow Each Conclusion Back to Its Evidence','這個網站以結構化專題資料為共同來源，包含位元單元、操作、天花板、專利、比較條件與年度紀錄。後續簡報可由同一批資料取材，保留來源與限制。':'Structured study records are the shared source for this site: bitcells, operations, limits, patents, comparison conditions, and annual milestones. Future presentations can reuse the same material while preserving sources and boundaries.',
 '下載完整結構化資料':'Download the Structured Dataset','下載完整專題文字':'Download the Complete Study Text','研究版本：':'Research Revision: ','。資料檔的分類、來源、成熟度與限制保留獨立欄位；正式簡報的版面與取材可另外編排。':'. Classification, sources, maturity, and limitations remain separate data fields. Presentation layout and editorial selection can be prepared independently.',
 '搜尋來源':'Search Sources','公司、技術、專利、年份或來源編號':'Company, technology, patent, year, or source ID',' 筆來源紀錄':' Source Records','來源類別':'Source Type','日期／查閱基準':'Publication / Access Date','定位':'Location in the Source','支持範圍與限制':'Scope and Limitations','原始連結':'Original Link','開啟原始來源':'Open the Original Source',
 '代表專利導讀':'Representative Patent Studies',' 件專利，回到具體設計問題':' Patents and the Design Problems They Address','每件先看它要解決的問題，再讀結構、操作與權利項。這裡是種子專利研究索引，未完成全家族法律狀態與自由實施分析。':'Begin with the problem each patent addresses, then read its structure, operations, and claims. This is a seed patent research index; it does not constitute a complete family legal-status review or freedom-to-operate analysis.',
 '優先權日、公開日與核准日不同。專利中的偏壓、材料、圖例與尺寸只屬於該實施例；專利受讓公司與其量產產品採用的實作，須另有證據連結。':'Priority, publication, and grant dates differ. Patent biases, materials, figures, and dimensions describe particular embodiments. Separate evidence is required to connect an assignee with an implementation in its production products.',
 '共同語言':'A Shared Vocabulary','讀懂跨技術比較需要的詞彙':'Terms for Comparing Memory Technologies','先辨別數字的物理意義與測量層級，才能比較其成本與適用範圍。':'Identify the physical meaning and measurement level of a number before comparing cost or suitability.',
 '：十六個 NVM 技術專題、位元單元操作、比較表、專利與 GLOBALFOUNDRIES／TSMC MRAM、ReRAM 年度路線圖。':': sixteen NVM technology studies, bitcell operations, comparisons, patents, and GLOBALFOUNDRIES / TSMC MRAM and ReRAM roadmaps.',
 '跳至主要內容':'Skip to Main Content','NVM 知識中心首頁':'NVM Knowledge Hub Home','知識中心<br>物理與技術全景':'Knowledge Hub<br>Physics and Technology Atlas','知識中心導覽':'Knowledge Hub Navigation','知識中心首頁':'Knowledge Hub Home','晶圓代工路線圖':'Foundry Roadmap','來源與下載':'Sources and Downloads',
 'NVM 技術全景 · 研究版本 ':'NVM Technology Atlas · Revision ','從位元單元<br><em>看懂資料如何留下來</em>':'Inside the Bitcell<br><em>How Memory Retains a State</em>','十六個技術專題，從儲存物理、操作與專利，走向可量產的陣列與系統。每項優勢，都連著一項必須理解的代價。':'Explore sixteen technology and IP studies from storage physics and device operation to patents, arrays, and production systems. Understand each advantage together with the cost that enables it.',
 '六個物理家族':'Six Physical Families','麵包屑導覽':'Breadcrumb','NVM 知識中心':'NVM Knowledge Hub','NVM 技術全景':'NVM Technology Atlas','選擇閱讀主題 ':'Choose a Study ','專題目錄':'Study Contents','全景與共同導論':'Landscape and Introduction','歷史表與現行比較':'Historical and Current Comparisons','GF／TSMC 年度路線圖':'GF / TSMC Roadmap','陣列、系統與證據':'Arrays, Systems, and Evidence',' 件代表專利':' Representative Patents','共同詞彙':'Glossary','來源與資料下載':'Sources and Data Downloads',
 '此頁已包含全部專題文字。啟用 JavaScript 可使用分頁閱讀、篩選與操作切換。':'All study text is included in this page. Enable JavaScript for section navigation, filters, and operation controls.',
 '公開來源研究':'Public-Source Research','返回知識中心':'Return to the Knowledge Hub','查看來源與共用資料':'View Sources and Shared Data','技術全景':'Technology Atlas',
 '公開來源與教學內容查核；網頁為後續簡報的取材來源':'Public-source and educational content review; the website is the source for future presentations',
 '成熟度：':'Maturity: ','儲存與結構':'Storage and Structure','選擇與變異':'Selection and Variability','優勢與代價':'Advantages and Tradeoffs','適用與誤用':'Fit and Misuse','專利導讀':'Patent Study','晶圓代工年度路線圖':'Foundry Roadmap by Year','比較案例':'Comparison Examples','來源紀錄':'Source Records','歷史課程表與現況修正':'Historical Course Table and Current Corrections','專利書目與圖號':'Patent Bibliography and Figures','系統理解題':'System Review Questions','年度論壇資料取得範圍':'Annual Symposium Source Coverage','晶圓代工性能條件':'Foundry Performance Conditions','路線圖閱讀修正':'Roadmap Reading Corrections','權利項導讀：':'Claim Reading: ','條件：':'Conditions: ','限制：':'Limitations: ','刺激：':'Stimulus: ','操作':'Operation','單元':'Device','陣列':'Array','製程':'Process','系統':'System','來源':'Sources','技術':'Technology'
};

export function englishInterface(text) {
  const preserved = [];
  let translated = text.replace(/\bdata-[a-z0-9-]+-zh="[^"]*"/gi, match => {
    const token = `__NVM_PRESERVE_ZH_ATTR_${preserved.length}__`;
    preserved.push(match);
    return token;
  });
  for (const [zh,en] of Object.entries(english).sort((a,b)=>b[0].length-a[0].length)) translated=translated.replaceAll(zh,en);
  for (let i = 0; i < preserved.length; i++) translated = translated.replaceAll(`__NVM_PRESERVE_ZH_ATTR_${i}__`, preserved[i]);
  return translated;
}
