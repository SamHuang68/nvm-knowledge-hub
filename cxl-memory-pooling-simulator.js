/**
 * @file cxl-memory-pooling-simulator.js
 * @description CXL 3.1 Fabric-Attached Memory Pooling, Hardware CAM Tag Cache,
 * AntiFuse Hardware Root-of-Trust, and Dynamic Poison Alert Architectural Simulator.
 * Models end-to-end memory access latencies, NUMA link hops, hardware CAM lookup
 * speeds, stranded memory recovery curves, and poison isolation responsiveness.
 * @version 1.0.0
 * @license MIT
 */

/**
 * System presets for CXL 3.1 pooling architectures.
 */
import { labelledContext, drawChartLegend, chartSize } from './chart-labels.js';
export const CXL_SYSTEM_PRESETS = {
  llm_shared_inference_8host: {
    nameEn: '8-Host Distributed LLM KV-Cache Pool (CXL 3.1 Multi-Headed)',
    nameZh: '8 主機分散式 LLM KV 快取共享池 (CXL 3.1 多主機埠)',
    linkSpeedGbps: 64, // PCIe 6.0 PAM4
    flitLatencyNs: 28.5,
    defaultHops: 1,
    defaultCapacityGb: 2048, // 2 TB
    defaultHitRate: 98.5,
    switchLatencyNs: 35.0,
    mediaBaseLatencyNs: 82.0, // DDR5-6400 ECC
    antiFuseTagLatencyNs: 6.8, // On-die fast CAM/LUT tag filter (with AntiFuse RoT)
    softwareOsMissLatencyNs: 1150.0,
    directUnpooledUtilization: 0.58, // 58% baseline usage
  },
  hpc_matrix_fabric_direct: {
    nameEn: 'HPC Supercomputing Direct Fabric Pool (CXL 3.1 P2P Direct)',
    nameZh: 'HPC 超算直接網絡共享池 (CXL 3.1 P2P 零交換機直連)',
    linkSpeedGbps: 64,
    flitLatencyNs: 24.0,
    defaultHops: 0,
    defaultCapacityGb: 4096, // 4 TB
    defaultHitRate: 99.2,
    switchLatencyNs: 0.0,
    mediaBaseLatencyNs: 78.0,
    antiFuseTagLatencyNs: 5.5,
    softwareOsMissLatencyNs: 980.0,
    directUnpooledUtilization: 0.65,
  },
  dynamic_capacity_dcd_cloud: {
    nameEn: 'Cloud Datacenter Dynamic Capacity Device (CXL 3.1 DCD Switched)',
    nameZh: '雲端資料中心動態容量設備 (CXL 3.1 DCD 雙層交換)',
    linkSpeedGbps: 64,
    flitLatencyNs: 32.0,
    defaultHops: 2,
    defaultCapacityGb: 8192, // 8 TB
    defaultHitRate: 96.0,
    switchLatencyNs: 38.0,
    mediaBaseLatencyNs: 88.0,
    antiFuseTagLatencyNs: 8.2,
    softwareOsMissLatencyNs: 1450.0,
    directUnpooledUtilization: 0.52,
  },
  legacy_cxl2_pcie5_comparison: {
    nameEn: 'Legacy CXL 2.0 / PCIe 5.0 NRZ Baseline (Single-Switch Host Tree)',
    nameZh: '傳統 CXL 2.0 / PCIe 5.0 NRZ 基準 (單交換器主機樹狀對照)',
    linkSpeedGbps: 32, // PCIe 5.0 NRZ
    flitLatencyNs: 58.0,
    defaultHops: 1,
    defaultCapacityGb: 1024,
    defaultHitRate: 91.5,
    switchLatencyNs: 65.0,
    mediaBaseLatencyNs: 95.0,
    antiFuseTagLatencyNs: 14.5,
    softwareOsMissLatencyNs: 1850.0,
    directUnpooledUtilization: 0.50,
  },
};

/**
 * Cache & fault isolation policies.
 */
export const CXL_POLICIES = {
  antifuse_hardware_tag: {
    nameEn: 'On-Die HW CAM Tag Cache with AntiFuse RoT (Sub-10ns Filter)',
    nameZh: '晶片內硬體 CAM 標籤快取與 AntiFuse 信任根 (次 10ns 快速過濾)',
    tagLatencyFactor: 1.0,
    poisonInterceptTimeNs: 8.5,
    securityGrade: 'Hardware Trust Boundary',
    eccOverhead: 0.015,
  },
  pure_software_kernel: {
    nameEn: 'Pure Software OS Kernel Interrupt Table (Legacy Trap)',
    nameZh: '純軟體 OS 核心中斷查表 (傳統陷阱中斷)',
    tagLatencyFactor: 12.0,
    poisonInterceptTimeNs: 850.0,
    securityGrade: 'OS Kernel Ring-0 (Vulnerable)',
    eccOverhead: 0.045,
  },
  broadcast_snooping_nop: {
    nameEn: 'Broadcast Cache Invalidation (No Tag Cache, Full Bus Walk)',
    nameZh: '廣播失效嗅探 (無標籤快取，全匯流排遍歷)',
    tagLatencyFactor: 5.5,
    poisonInterceptTimeNs: 240.0,
    securityGrade: 'Fabric Broadcast (High Snoop Traffic)',
    eccOverhead: 0.020,
  },
};

/**
 * Architectural simulation of CXL 3.1 pooling metrics.
 * @param {string} presetKey - Selected preset key.
 * @param {string} policyKey - Selected policy key.
 * @param {number} hops - Network switch hop count (0 to 3).
 * @param {number} capacityGb - Pool memory capacity in gigabytes.
 * @param {number} hitRatePct - Tag cache hit rate (70.0% to 99.9%).
 * @returns {Object} Calculated metrics and ratings.
 */
export function calculateCxlPoolingMetrics(
  presetKey = 'llm_shared_inference_8host',
  policyKey = 'antifuse_hardware_tag',
  hops = 1,
  capacityGb = 2048,
  hitRatePct = 95
) {
  let pKey = presetKey;
  let polKey = policyKey;
  let h = hops;
  let cap = capacityGb;
  let hr = hitRatePct;

  if (presetKey && typeof presetKey === 'object') {
    pKey = presetKey.presetKey || presetKey.presetId || 'llm_shared_inference_8host';
    polKey = presetKey.policyKey || presetKey.policyId || 'antifuse_hardware_tag';
    h = presetKey.hops !== undefined ? presetKey.hops : 1;
    cap = presetKey.capacityGb !== undefined ? presetKey.capacityGb : 2048;
    hr = presetKey.hitRatePct !== undefined ? presetKey.hitRatePct : 95;
  }

  const preset = (typeof pKey === 'string' && Object.hasOwn(CXL_SYSTEM_PRESETS, pKey))
    ? CXL_SYSTEM_PRESETS[pKey] : CXL_SYSTEM_PRESETS.llm_shared_inference_8host;
  const policy = (typeof polKey === 'string' && Object.hasOwn(CXL_POLICIES, polKey))
    ? CXL_POLICIES[polKey] : CXL_POLICIES.antifuse_hardware_tag;

  const validHops = Number.isFinite(Number(h)) ? Math.max(0, Math.round(Number(h))) : 1;
  const validCapacityGb = Number.isFinite(Number(cap)) ? Math.max(128, Number(cap)) : 2048;
  const validHitRatePct = Number.isFinite(Number(hr)) ? Number(hr) : 95.0;
  const hitRate = Math.max(0.5, Math.min(0.9999, validHitRatePct / 100.0));
  const effectiveTagLatency = preset.antiFuseTagLatencyNs * policy.tagLatencyFactor;

  // 1. End-to-end Latency Breakdown
  // tau_link = tau_flit * 2 (request + response) + hops * (switch_latency * 2)
  const linkTransportLatency = (preset.flitLatencyNs * 2) + (validHops * preset.switchLatencyNs * 2);

  // Effective tag lookup delay taking hits and misses into account
  const tagLookupDelay = (hitRate * effectiveTagLatency) + ((1.0 - hitRate) * preset.softwareOsMissLatencyNs);

  // Media access latency (DRAM read cycle)
  const mediaDelay = preset.mediaBaseLatencyNs;

  // Total access latency
  const totalLatencyNs = linkTransportLatency + tagLookupDelay + mediaDelay;

  // Baseline local DDR5 access for comparison (~80ns)
  const localDramLatencyNs = 80.0;
  const latencyPenaltyFactor = totalLatencyNs / localDramLatencyNs;

  // 2. Stranded Memory Recovery & Utilization
  // Exponential recovery model as pool size scales:
  // Utilization increases asymptotically from unpooled base toward ~94%
  const scaleRatio = Math.min(4.0, Math.max(0.5, capacityGb / 2048.0));
  const maxPossibleUtilization = 0.94;
  const poolUtilization = maxPossibleUtilization - (
    (maxPossibleUtilization - preset.directUnpooledUtilization) * Math.exp(-0.45 * scaleRatio)
  );

  const utilizationGainPct = (poolUtilization - preset.directUnpooledUtilization) * 100.0;
  const strandedMemoryRecoveredGb = capacityGb * (poolUtilization - preset.directUnpooledUtilization);

  // Capital savings estimate based on server DRAM at ~$4.5 per GB
  const capexSavedDollars = strandedMemoryRecoveredGb * 4.5;

  // 3. Poison Isolation Response Time
  const poisonInterceptNs = policy.poisonInterceptTimeNs;
  const isZeroPanicGuaranteed = poisonInterceptNs < 20.0;

  // 4. Comprehensive Rating
  let rating = 'OPTIMAL';
  let verdictEn = '';
  let verdictZh = '';

  if (totalLatencyNs <= 185.0 && isZeroPanicGuaranteed) {
    rating = 'OPTIMAL';
    verdictEn = `Latency within the threshold: end-to-end latency is ${totalLatencyNs.toFixed(1)} ns (${latencyPenaltyFactor.toFixed(2)}x of local DRAM). Hardware CAM tag cache achieves ${hitRatePct.toFixed(1)}% hit rate, isolating poison faults in ${poisonInterceptNs.toFixed(1)} ns before host register commit (sub-20ns target met). Rescues ${strandedMemoryRecoveredGb.toFixed(0)} GB of stranded capacity, reducing estimated datacenter TCO by $${capexSavedDollars.toLocaleString(undefined, { maximumFractionDigits: 0 })}.`;
    verdictZh = `延遲在門檻內：端到端存取延遲為 ${totalLatencyNs.toFixed(1)} ns（約為本機 DRAM 的 ${latencyPenaltyFactor.toFixed(2)} 倍）。硬體 CAM 標籤快取達成 ${hitRatePct.toFixed(1)}% 命中率，控制器在主機暫存器提交前於 ${poisonInterceptNs.toFixed(1)} ns 內完成毒化標記轉發與隔離（符合次 20ns 阻斷目標）。推估回收 ${strandedMemoryRecoveredGb.toFixed(0)} GB 閒置記憶體，降低資料中心 TCO 約 $${capexSavedDollars.toLocaleString(undefined, { maximumFractionDigits: 0 })} 美元。`;
  } else if (totalLatencyNs <= 300.0) {
    rating = 'VIABLE';
    verdictEn = `VIABLE FABRIC CONFIGURATION: Latency increases to ${totalLatencyNs.toFixed(1)} ns due to ${hops} switch hops and cache miss overhead. Memory utilization reaches ${(poolUtilization * 100).toFixed(1)}%, but software fallback introduces latency jitter. Recommended for background batch inference workloads.`;
    verdictZh = `可行網絡配置：由於 ${hops} 層交換機跳數與快取未命中懲罰，存取延遲上升至 ${totalLatencyNs.toFixed(1)} ns。記憶體利用率達到 ${(poolUtilization * 100).toFixed(1)}%，但軟體查表引入延遲抖動。建議部署於背景批次推論運算工作。`;
  } else {
    rating = 'SUB-OPTIMAL';
    verdictEn = `Latency above the threshold: end-to-end latency rises to ${totalLatencyNs.toFixed(1)} ns (${latencyPenaltyFactor.toFixed(2)}x slower than DRAM). Lack of dedicated hardware CAM tag cache causes excessive OS kernel interrupts, risking PCIe Completion Timeout (CTO) and system stalls. Dedicated hardware tag acceleration required.`;
    verdictZh = `延遲高於門檻：端到端延遲上升至 ${totalLatencyNs.toFixed(1)} ns（比本地 DRAM 慢 ${latencyPenaltyFactor.toFixed(2)} 倍）。缺少專屬硬體 CAM 標籤快取導致龐大 OS 核心中斷，面臨 PCIe 完成逾時 (Completion Timeout, CTO) 與系統卡頓風險。強烈建議導入硬體標籤加速。`;
  }

  return {
    linkTransportLatency,
    tagLookupDelay,
    mediaDelay,
    totalLatencyNs,
    latencyPenaltyFactor,
    poolUtilization,
    unpooledUtilization: preset.directUnpooledUtilization,
    utilizationGainPct,
    strandedMemoryRecoveredGb,
    capexSavedDollars,
    poisonInterceptNs,
    isZeroPanicGuaranteed,
    rating,
    verdictEn,
    verdictZh,
  };
}

/**
 * Draws the high-DPI CXL 3.1 Simulation Canvas in dual modes.
 * @param {HTMLCanvasElement} canvas - HTML Canvas element.
 * @param {Object} metrics - Output from calculateCxlPoolingMetrics.
 * @param {string} mode - 'latency_breakdown' or 'stranded_memory_economics'.
 * @param {string} language - 'zh' or 'en'.
 */
export function drawCxlPoolingCanvas(canvas, metrics, mode = 'latency_breakdown', language = 'zh') {
  if (!canvas) return;
  const ctx = labelledContext(canvas);
  if (!ctx) return;

  const dpr = window.devicePixelRatio || 1;
  const legendFont = '500 9.5px IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace';
  const legend = mode === 'latency_breakdown' ? [
    { color: '#0284c7', label: `${language === 'zh' ? '鏈路' : 'Link'} (${metrics.linkTransportLatency.toFixed(1)}ns)` },
    { color: metrics.tagLookupDelay > 50 ? '#d97706' : '#059669', label: `${language === 'zh' ? '標籤' : 'Tag'} (${metrics.tagLookupDelay.toFixed(1)}ns)` },
    { color: '#6366f1', label: `${language === 'zh' ? '介質' : 'Media'} (${metrics.mediaDelay.toFixed(1)}ns)` }
  ] : [];
  const { width, height, band } = chartSize(canvas, ctx, legend, legendFont, [420, 200]);

  canvas.width = width * dpr;
  canvas.height = (height + band) * dpr;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.scale(dpr, dpr);

  // Background - Surgical Light Mode (Rule 0003)
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#f8fafc');
  bgGrad.addColorStop(1, '#f1f5f9');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, width - 1, height - 1);

  // Subtle grid
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.06)';
  ctx.lineWidth = 1;
  for (let x = 40; x < width; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 30; y < height; y += 30) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  if (mode === 'latency_breakdown') {
    // Mode 1: Stacked Latency Breakdown Bar Chart
    const padding = { top: 32, bottom: 35, left: band ? 14 : 55, right: band ? 14 : 25 };
    const chartW = width - padding.left - padding.right;
    const chartH = height - padding.top - padding.bottom;

    // Component segments
    const transport = metrics.linkTransportLatency;
    const tag = metrics.tagLookupDelay;
    const media = metrics.mediaDelay;
    const total = metrics.totalLatencyNs;

    // Max scale (at least 250ns)
    const maxVal = Math.max(250, total * 1.2);

    // Title
    ctx.font = "600 11px IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace";
    ctx.fillStyle = '#0284c7';
    const titleText = language === 'zh'
      ? `CXL 3.1 端到端存取延遲分解 (總計: ${total.toFixed(1)} ns)`
      : `CXL 3.1 End-to-End Latency Breakdown (Total: ${total.toFixed(1)} ns)`;
    ctx.fillText(titleText, padding.left, 20);

    // Baseline local DRAM comparison bar (Top bar)
    const localDramY = padding.top + 15;
    const localDramW = (80.0 / maxVal) * chartW;
    ctx.fillStyle = 'rgba(100, 116, 139, 0.15)';
    ctx.fillRect(padding.left, localDramY, localDramW, 24);
    ctx.strokeStyle = '#cbd5e1';
    ctx.strokeRect(padding.left, localDramY, localDramW, 24);

    ctx.fillStyle = '#475569';
    ctx.font = "500 10px IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace";
    ctx.fillText(
      language === 'zh' ? '本機 DDR5 基準: 80.0 ns' : 'Local DDR5 Base: 80.0 ns',
      padding.left + localDramW + 8,
      localDramY + 16
    );

    // CXL Stacked Bar (Bottom bar)
    const cxlY = localDramY + 45;
    const barH = 32;

    const transportW = (transport / maxVal) * chartW;
    const tagW = (tag / maxVal) * chartW;
    const mediaW = (media / maxVal) * chartW;

    // Segment 1: Link Transport (Cyan)
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(padding.left, cxlY, transportW, barH);

    // Segment 2: AntiFuse Tag Cache (Emerald / Amber depending on hit)
    ctx.fillStyle = tag > 50 ? '#d97706' : '#059669';
    ctx.fillRect(padding.left + transportW, cxlY, tagW, barH);

    // Segment 3: Media DRAM Access (Indigo)
    ctx.fillStyle = '#6366f1';
    ctx.fillRect(padding.left + transportW + tagW, cxlY, mediaW, barH);

    // Stacked bar outline
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(padding.left, cxlY, transportW + tagW + mediaW, barH);

    // Value annotation
    ctx.fillStyle = '#0f172a';
    ctx.font = "700 11px IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace";
    const totalText = `${total.toFixed(1)} ns`;
    const barEnd = padding.left + transportW + tagW + mediaW;
    if (barEnd + 12 + ctx.measureText(totalText).width <= width) ctx.fillText(totalText, barEnd + 8, cxlY + 20);
    else { ctx.textAlign = 'right'; ctx.fillText(totalText, barEnd, cxlY + barH + 15); ctx.textAlign = 'left'; }

    drawChartLegend(ctx, legend, band ? { x: 4, y: height + 2, maxWidth: width - 8, font: legendFont } : { x: padding.left, y: height - 26, maxWidth: width - padding.left - 20, font: legendFont });

  } else {
    // Mode 2: Stranded Memory Recovery & Economics
    const padding = { top: 30, bottom: 35, left: 55, right: 35 };
    const chartW = width - padding.left - padding.right;
    const chartH = height - padding.top - padding.bottom;

    // Title
    ctx.font = "600 11px IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace";
    ctx.fillStyle = '#059669';
    const titleText = language === 'zh'
      ? `記憶體池化回收曲線 (回收: ${metrics.strandedMemoryRecoveredGb.toFixed(0)} GB · 節省 $${metrics.capexSavedDollars.toFixed(0)})`
      : `Stranded Memory Recovery (Rescued: ${metrics.strandedMemoryRecoveredGb.toFixed(0)} GB · Saved $${metrics.capexSavedDollars.toFixed(0)})`;
    ctx.fillText(titleText, padding.left, 20);

    // Axes
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padding.left, padding.top);
    ctx.lineTo(padding.left, padding.top + chartH);
    ctx.lineTo(padding.left + chartW, padding.top + chartH);
    ctx.stroke();

    // Draw Stranded Memory reduction curve
    // X axis: Pool capacity (256GB to 8192GB)
    // Y axis: Utilization (40% to 100%)
    ctx.beginPath();
    ctx.strokeStyle = '#059669';
    ctx.lineWidth = 2.5;

    const points = 25;
    const baseUtil = metrics.unpooledUtilization || 0.55;
    for (let i = 0; i <= points; i++) {
      const t = i / points;
      const cap = 256 + t * (8192 - 256);
      const ratio = cap / 2048.0;
      const util = 0.94 - ((0.94 - baseUtil) * Math.exp(-0.45 * ratio));

      const px = padding.left + t * chartW;
      const py = padding.top + chartH - ((util - 0.4) / 0.6) * chartH;

      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Baseline unpooled line (dashed)
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 1.5;
    const unpooledY = padding.top + chartH - ((baseUtil - 0.4) / 0.6) * chartH;
    ctx.beginPath();
    ctx.moveTo(padding.left, unpooledY);
    ctx.lineTo(padding.left + chartW, unpooledY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Current point marker
    const currentUtil = metrics.poolUtilization;
    const currentRatio = (currentUtil - 0.4) / 0.6;
    const currentY = padding.top + chartH - currentRatio * chartH;
    const currentX = padding.left + 0.5 * chartW; // center representation

    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.arc(currentX, currentY, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Point annotation
    ctx.fillStyle = '#0f172a';
    ctx.font = "700 10.5px IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace";
    ctx.fillText(`${(currentUtil * 100).toFixed(1)}%`, currentX + 10, currentY - 6);

    // Y Axis Labels
    ctx.fillStyle = '#475569';
    ctx.font = "500 9px IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace";
    ctx.fillText('100%', padding.left - 30, padding.top + 8);
    ctx.fillText('70%', padding.left - 25, padding.top + chartH * 0.5);
    ctx.fillText('40%', padding.left - 25, padding.top + chartH);

    // X Axis Labels
    ctx.fillText('256GB', padding.left, height - 14);
    ctx.fillText('4TB', padding.left + chartW * 0.5, height - 14);
    ctx.fillText('8TB', padding.left + chartW - 20, height - 14);
  }
}

/**
 * Initializes the CXL 3.1 pooling simulator inside its DOM container.
 * Binds preset select, policy select, hop/capacity/hit-rate sliders, and canvas mode buttons.
 * @param {string} rootId - Container element ID.
 */
export function initCxlPoolingSimulator(rootId = 'cxl-memory-pooling-simulator-root') {
  const container = document.getElementById(rootId);
  if (!container) return;

  const presetSelect = container.querySelector('#cxl-preset-select');
  const policySelect = container.querySelector('#cxl-policy-select');
  const hopsSlider = container.querySelector('#cxl-hops-slider');
  const capacitySlider = container.querySelector('#cxl-capacity-slider');
  const hitrateSlider = container.querySelector('#cxl-hitrate-slider');

  const hopsVal = container.querySelector('#cxl-hops-val');
  const capacityVal = container.querySelector('#cxl-capacity-val');
  const hitrateVal = container.querySelector('#cxl-hitrate-val');

  const outLatency = container.querySelector('#cxl-out-latency');
  const outUtilization = container.querySelector('#cxl-out-utilization');
  const outPoisonTime = container.querySelector('#cxl-out-poison-time');
  const outSaved = container.querySelector('#cxl-out-saved');
  const outRating = container.querySelector('#cxl-out-rating');
  const outVerdict = container.querySelector('#cxl-out-verdict');

  const canvas = container.querySelector('#cxl-pooling-canvas');
  const modeLatencyBtn = container.querySelector('#cxl-mode-latency');
  const modePoolingBtn = container.querySelector('#cxl-mode-pooling');

  let currentMode = 'latency_breakdown';

  function getLanguage() {
    return document.documentElement.getAttribute('data-language') === 'zh' ? 'zh' : 'en';
  }

  function update() {
    const presetKey = presetSelect ? presetSelect.value : 'llm_shared_inference_8host';
    const policyKey = policySelect ? policySelect.value : 'antifuse_hardware_tag';
    const hops = hopsSlider ? parseInt(hopsSlider.value, 10) : 1;
    const capacityGb = capacitySlider ? parseInt(capacitySlider.value, 10) : 2048;
    const hitRatePct = hitrateSlider ? parseFloat(hitrateSlider.value) : 98.5;

    // Update slider label texts
    if (hopsVal) hopsVal.textContent = `${hops} ${hops === 1 ? 'hop' : 'hops'}`;
    if (capacityVal) {
      capacityVal.textContent = capacityGb >= 1024
        ? `${(capacityGb / 1024).toFixed(1)} TB (${capacityGb} GB)`
        : `${capacityGb} GB`;
    }
    if (hitrateVal) hitrateVal.textContent = `${hitRatePct.toFixed(1)}%`;

    const metrics = calculateCxlPoolingMetrics(presetKey, policyKey, hops, capacityGb, hitRatePct);

    // Update KPI outputs
    if (outLatency) {
      outLatency.textContent = `${metrics.totalLatencyNs.toFixed(1)} ns`;
      outLatency.style.color = metrics.totalLatencyNs <= 185 ? '#0e7490' : (metrics.totalLatencyNs <= 300 ? '#b45309' : '#b91c1c');
    }
    if (outUtilization) {
      outUtilization.textContent = `${(metrics.poolUtilization * 100).toFixed(1)}% (+${metrics.utilizationGainPct.toFixed(1)}%)`;
    }
    if (outPoisonTime) {
      outPoisonTime.textContent = `${metrics.poisonInterceptNs.toFixed(1)} ns`;
      outPoisonTime.style.color = metrics.isZeroPanicGuaranteed ? '#047857' : '#b91c1c';
    }
    if (outSaved) {
      outSaved.textContent = `$${metrics.capexSavedDollars.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
    }
    if (outRating) {
      const isZh = getLanguage() === 'zh';
      outRating.textContent = metrics.totalLatencyNs <= 185
        ? (isZh ? '延遲低於 185 ns' : 'Latency below 185 ns')
        : metrics.totalLatencyNs <= 300
          ? (isZh ? '延遲 185–300 ns' : 'Latency 185–300 ns')
          : (isZh ? '延遲高於 300 ns' : 'Latency above 300 ns');
      outRating.style.color = metrics.rating === 'OPTIMAL' ? '#0369a1' : (metrics.rating === 'VIABLE' ? '#b45309' : '#b91c1c');
    }
    if (outVerdict) {
      const lang = getLanguage();
      outVerdict.textContent = lang === 'zh' ? metrics.verdictZh : metrics.verdictEn;
    }

    if (canvas) {
      drawCxlPoolingCanvas(canvas, metrics, currentMode, getLanguage());
    }
  }

  // Preset switch applies preset defaults
  if (presetSelect) {
    presetSelect.addEventListener('change', () => {
      const preset = CXL_SYSTEM_PRESETS[presetSelect.value];
      if (preset) {
        if (hopsSlider) hopsSlider.value = preset.defaultHops;
        if (capacitySlider) capacitySlider.value = preset.defaultCapacityGb;
        if (hitrateSlider) hitrateSlider.value = preset.defaultHitRate;
      }
      update();
    });
  }

  if (policySelect) policySelect.addEventListener('change', update);
  if (hopsSlider) hopsSlider.addEventListener('input', update);
  if (capacitySlider) capacitySlider.addEventListener('input', update);
  if (hitrateSlider) hitrateSlider.addEventListener('input', update);

  function syncCxlModeBtnStyles() {
    if (modeLatencyBtn && modePoolingBtn) {
      const isLatency = currentMode === 'latency_breakdown';
      modeLatencyBtn.style.background = isLatency ? '#0284c7' : '#f1f5f9';
      modeLatencyBtn.style.color = isLatency ? '#ffffff' : '#475569';
      modeLatencyBtn.style.borderColor = isLatency ? '#0284c7' : '#cbd5e1';
      modeLatencyBtn.setAttribute('aria-pressed', isLatency ? 'true' : 'false');

      modePoolingBtn.style.background = !isLatency ? '#059669' : '#f1f5f9';
      modePoolingBtn.style.color = !isLatency ? '#ffffff' : '#475569';
      modePoolingBtn.style.borderColor = !isLatency ? '#059669' : '#cbd5e1';
      modePoolingBtn.setAttribute('aria-pressed', !isLatency ? 'true' : 'false');
    }
  }

  if (modeLatencyBtn && modePoolingBtn) {
    modeLatencyBtn.addEventListener('click', () => {
      currentMode = 'latency_breakdown';
      modeLatencyBtn.classList.add('active');
      modePoolingBtn.classList.remove('active');
      syncCxlModeBtnStyles();
      update();
    });

    modePoolingBtn.addEventListener('click', () => {
      currentMode = 'stranded_memory_economics';
      modePoolingBtn.classList.add('active');
      modeLatencyBtn.classList.remove('active');
      syncCxlModeBtnStyles();
      update();
    });
  }

  syncCxlModeBtnStyles();

  // Language switch observation
  const observer = new MutationObserver(() => update());
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-language'] });
  window.addEventListener('resize', update);

  // Initial calculation
    window.addEventListener('hub:language-change', () => update());
  window.addEventListener('languagechange', () => update());
  window.addEventListener('resize', () => update());
  update();
}

// Auto-boot if container is present
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initCxlPoolingSimulator());
  } else {
    initCxlPoolingSimulator();
  }
}
