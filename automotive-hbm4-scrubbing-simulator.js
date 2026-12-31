import { labelledContext, chartText, logAxis } from './chart-labels.js';
import {syncMetricCopy} from './模型數值複製.js';

/**
 * @file automotive-hbm4-scrubbing-simulator.js
 * @description First-principles simulator for Automotive ASIL-D Autonomous HPC HBM4 extreme mission profiles,
 * dynamic sPPR (Soft PPR) vs. permanent hPPR (Hard AntiFuse PPR) scrubbing cycles, and FIT rate degradation.
 * @version 1.0.0
 * @license MIT
 */

/**
 * @typedef {Object} AutomotiveMissionPreset
 * @property {string} id
 * @property {string} nameZh
 * @property {string} nameEn
 * @property {number} ambientTempC - Ambient operating temperature (-40 to 125 C)
 * @property {number} defaultJunctionTempC - Base die junction temperature (Tj)
 * @property {number} thermalCycles - Thermal stress cycles per operational year
 * @property {number} altitudeMeters - Operating altitude in meters (cosmic neutron flux scaling)
 * @property {number} hbmLayers - HBM4 stack height (8, 12, 16)
 * @property {string} asilTarget - 'ASIL-D' | 'ASIL-B' | 'QM'
 * @property {string} descZh
 * @property {string} descEn
 */

/**
 * Standard Automotive Mission Presets
 * @type {Record<string, AutomotiveMissionPreset>}
 */
export const AUTOMOTIVE_MISSION_PRESETS = {
  l4_robotaxi_extreme: {
    id: 'l4_robotaxi_extreme',
    nameZh: 'L4/L5 無人自駕計程車 (24/7 連續極限運轉 · 115°C Tj)',
    nameEn: 'L4/L5 Robo-Taxi Autonomous HPC (24/7 Continuous · 115°C Tj)',
    ambientTempC: 85,
    defaultJunctionTempC: 115,
    thermalCycles: 1800,
    altitudeMeters: 500,
    hbmLayers: 16,
    asilTarget: 'ASIL-D',
    descZh: '全天候連續載客自駕計算晶片，高負載 650W TDP，Base Die 長期處於 115°C 高溫，需藉由極致巡檢抑制雙錯。',
    descEn: '24/7 continuous autonomous driving HPC at 650W TDP; Base Die operates at 115°C, demanding rigorous scrubbing.'
  },
  highway_adas_pilot: {
    id: 'highway_adas_pilot',
    nameZh: '高速領航自駕 ADAS 晶片 (高海拔巡航 · 95°C Tj)',
    nameEn: 'Highway Pilot Autonomous ADAS (High Altitude · 95°C Tj)',
    ambientTempC: 65,
    defaultJunctionTempC: 95,
    thermalCycles: 1200,
    altitudeMeters: 2200,
    hbmLayers: 12,
    asilTarget: 'ASIL-D',
    descZh: '高原高速公路自動導航駕駛，高海拔快中子通量增長達 4.3 倍，著重抗單粒子翻轉 (SEU) 與軟硬混合修復。',
    descEn: 'High-altitude highway autopilot where fast neutron flux scales 4.3x; emphasizes SEU mitigation and hybrid PPR.'
  },
  in_cabin_ai_cockpit: {
    id: 'in_cabin_ai_cockpit',
    nameZh: '智慧座艙多模態 AI 晶片 (智慧娛樂與駕駛監控 · 85°C Tj)',
    nameEn: 'Intelligent AI Cockpit (Infotainment & DMS · 85°C Tj)',
    ambientTempC: 50,
    defaultJunctionTempC: 85,
    thermalCycles: 800,
    altitudeMeters: 200,
    hbmLayers: 8,
    asilTarget: 'ASIL-B',
    descZh: '座艙大型語言模型 (LLM) 與視線即時監控，要求高性價比與低修復開銷，以 sPPR 軟體修復為主。',
    descEn: 'Cabin LLM and driver monitoring with cost-optimized repair overhead, primarily utilizing soft PPR.'
  },
  heavy_truck_powertrain: {
    id: 'heavy_truck_powertrain',
    nameZh: '重型商用卡車自駕大腦 (極限震動與熱衝擊 · 125°C Tj)',
    nameEn: 'Heavy Commercial Truck Brain (Severe Shock & Thermal · 125°C Tj)',
    ambientTempC: 105,
    defaultJunctionTempC: 125,
    thermalCycles: 2500,
    altitudeMeters: 1200,
    hbmLayers: 16,
    asilTarget: 'ASIL-D',
    descZh: '40 噸重卡無人幹線物流，引擎艙近端熱輻射與持續振動，TSV 焊點熱疲勞硬失效率顯著攀升，必須具備永久 AntiFuse hPPR 備援。',
    descEn: '40-ton commercial truck logistics near engine compartment; high vibration accelerates TSV fatigue, requiring permanent hPPR.'
  }
};

/**
 * Scrubbing and PPR Architecture Presets
 * @type {Record<string, { id: string, nameZh: string, nameEn: string, repairEfficiency: number, spprLatencyNs: number, hpprCyclesMax: number, descZh: string, descEn: string }>}
 */
export const REPAIR_ARCHITECTURES = {
  hybrid_tier_scrubbing: {
    id: 'hybrid_tier_scrubbing',
    nameZh: '分層混合修復 (動態 sPPR 快取 + 永久 0-Mask AntiFuse hPPR)',
    nameEn: 'Tiered Hybrid (Dynamic sPPR Cache + 0-Mask AntiFuse hPPR)',
    repairEfficiency: 0.998,
    spprLatencyNs: 0.8,
    hpprCyclesMax: 512,
    descZh: '運行時以片上 sPPR 暫存器遮蔽單一位元故障，位址比對延遲仍計入存取時序；累計多位元嚴重異常時，觸發片內幫浦永久燒斷 AntiFuse 歐姆矽微絲。',
    descEn: 'Runtime single-bit faults are masked by sPPR registers, with the address-compare delay counted in access timing; severe multi-bit errors trigger permanent AntiFuse hPPR.'
  },
  dynamic_sppr_only: {
    id: 'dynamic_sppr_only',
    nameZh: '純動態軟體修復 (sPPR Register-Based Only)',
    nameEn: 'Dynamic Soft PPR Only (Register-Based)',
    repairEfficiency: 0.940,
    spprLatencyNs: 0.8,
    hpprCyclesMax: 0,
    descZh: '每次開機重置由 BIST 填入暫存器，無永久非揮發性熔斷能力，斷電後需重新掃描重映射。',
    descEn: 'Registers populated on every boot; lacks non-volatile retention and requires complete rescan upon power loss.'
  },
  hard_anti_fuse_only: {
    id: 'hard_anti_fuse_only',
    nameZh: '純硬體永久反熔絲修復 (Hard AntiFuse hPPR Only)',
    nameEn: 'Permanent AntiFuse Hard PPR Only (hPPR)',
    repairEfficiency: 0.985,
    spprLatencyNs: 45.0,
    hpprCyclesMax: 512,
    descZh: '每次修復均進行晶片內非揮發性反熔絲熔斷，耐溫 260°C 零回彈，但單次熔斷需毫秒級電荷幫浦編程脈衝。',
    descEn: 'Direct non-volatile AntiFuse programming with 260°C zero-rebound; requires millisecond-scale on-chip charge pump pulses.'
  },
  legacy_ecc_unmanaged: {
    id: 'legacy_ecc_unmanaged',
    nameZh: '無修復純 ECC (Baseline SEC-DED without PPR)',
    nameEn: 'Baseline SEC-DED ECC Only (No PPR Remapping)',
    repairEfficiency: 0.720,
    spprLatencyNs: 0,
    hpprCyclesMax: 0,
    descZh: '僅依賴 DRAM 內部 On-Die ECC 與控制器 SEC-DED，無壞列/壞道替換備援，累積雙錯率隨時間急劇劣化。',
    descEn: 'Relies solely on on-die ECC without row redundancy; multi-bit error accumulation degrades drastically over time.'
  }
};

// Arrhenius 軟錯誤熱加速倍率（Ea = 0.65 eV、Tref = 25°C）；FIT 模型與模式 2 曲線共用同一組常數與公式。
function serThermalAcceleration(junctionTempC) {
  const kB = 8.617333e-5;
  const Ea = 0.65;
  const tKelvin = Math.max(1.0, junctionTempC + 273.15);
  const tRefKelvin = 298.15;
  return Math.exp(Math.max(-50, Math.min(50, (-Ea / kB) * (1.0 / tKelvin - 1.0 / tRefKelvin))));
}

// 量測斷行：英文在空白處斷開，中日韓字元可逐字斷開；閉合標點不放在行首。
const CANVAS_WRAP_TOKENS = /[⺀-鿿豈-﫿！-｠]|[^\s⺀-鿿豈-﫿！-｠]+|\s+/g;
function wrapCanvasText(ctx, text, maxWidth) {
  const lines = [];
  let line = '';
  (String(text).match(CANVAS_WRAP_TOKENS) || []).forEach(token => {
    const candidate = line + token;
    if (!line.trim() || /^[)）,，、。:：;；]/.test(token) || ctx.measureText(candidate.trim()).width <= maxWidth) {
      line = candidate;
    } else {
      lines.push(line.trim());
      line = /^\s+$/.test(token) ? '' : token;
    }
  });
  if (line.trim()) lines.push(line.trim());
  return lines;
}

// 圖例逐項排列：同列放不下就換列，單項比可用寬度還長才斷行。回傳各段位置與最後一列基線。
function layoutCanvasLegend(ctx, items, x0, y0, maxWidth, lineHeight, gap = 16) {
  const placed = [];
  let x = x0;
  let y = y0;
  items.forEach(({ text, color }) => {
    const w = ctx.measureText(text).width;
    if (x > x0 && x + w > x0 + maxWidth) { x = x0; y += lineHeight; }
    if (x + w <= x0 + maxWidth) {
      placed.push({ text, color, x, y });
      x += w + gap;
      return;
    }
    const lines = wrapCanvasText(ctx, text, maxWidth);
    lines.forEach((line, i) => placed.push({ text: line, color, x: x0, y: y + i * lineHeight }));
    y += (lines.length - 1) * lineHeight;
    x = x0 + ctx.measureText(lines[lines.length - 1] || '').width + gap;
  });
  return { placed, lastY: y };
}

// x 軸刻度標籤：夾在 [minX, maxX] 內；與同列已放標籤重疊時改放下一列。
function drawCanvasTickLabels(ctx, ticks, baseline, rowHeight, minX, maxX, maxRows = 2) {
  const rows = [];
  ctx.textAlign = 'left';
  ticks.forEach(({ text, x }) => {
    const w = ctx.measureText(text).width;
    const left = Math.max(minX, Math.min(x - w / 2, maxX - w));
    let row = 0;
    while (row < maxRows - 1 && (rows[row] || []).some(([l, r]) => left < r + 6 && left + w > l - 6)) row++;
    (rows[row] = rows[row] || []).push([left, left + w]);
    ctx.fillText(text, left, baseline + row * rowHeight);
  });
}

/**
 * First-principles Automotive Mission and Scrubbing FIT calculations
 * @param {Object} params
 * @param {string} params.missionId
 * @param {string} params.repairArchId
 * @param {number} params.junctionTempC - 80 to 135 C
 * @param {number} params.scrubbingPeriodSec - 0.01 to 60.0 s
 * @param {number} params.stackDensityGb - 32, 64, 96 GB
 * @returns {Object}
 */
export function calculateAutomotiveHbm4Metrics(params = {}) {
  const safeParams = params && typeof params === 'object' ? params : {};
  const {
  missionId = 'l4_robotaxi_extreme',
  repairArchId = 'hybrid_tier_scrubbing',
  junctionTempC = 115.0,
  scrubbingPeriodSec = 1.0,
  stackDensityGb = 64
  } = safeParams;
  const mission = (missionId && Object.hasOwn(AUTOMOTIVE_MISSION_PRESETS, missionId)) ? AUTOMOTIVE_MISSION_PRESETS[missionId] : AUTOMOTIVE_MISSION_PRESETS.l4_robotaxi_extreme;
  const arch = (repairArchId && Object.hasOwn(REPAIR_ARCHITECTURES, repairArchId)) ? REPAIR_ARCHITECTURES[repairArchId] : REPAIR_ARCHITECTURES.hybrid_tier_scrubbing;

  // 1. Cosmic Fast-Neutron Altitude Factor: F_alt = exp(altitude / 1500m)
  const altitudeFactor = Math.exp(mission.altitudeMeters / 1500.0);

  // 2. Arrhenius Thermal Acceleration for Soft-Errors:
  // Ea = 0.65 eV, kB = 8.617333e-5 eV/K, Tref = 298.15 K (25 C)
  const thermalAccel = serThermalAcceleration(junctionTempC);

  // Base soft-error rate in FIT per gigabyte (GB) at sea level, 25C. Teaching assumption, not HBM product data.
  const baseSerFitPerGB = 1.8;
  const rawSerFit = baseSerFitPerGB * stackDensityGb * altitudeFactor * thermalAccel;

  // 3. TSV / Micro-bump Solder Fatigue Hard Failure Rate (Coffin-Manson model approximation)
  // Scaled with thermal cycles and junction temperature
  const deltaT = Math.max(10, junctionTempC - mission.ambientTempC);
  const fatigueFactor = Math.pow(deltaT / 45.0, 2.2) * (mission.thermalCycles / 1000.0);
  const baseHardFailureFit = 0.45 * (mission.hbmLayers / 8.0) * fatigueFactor;

  // 4. Scrubbing Elimination of Dual-Bit Failure (MBF)
  // Two single-bit events colliding within scrubbing interval Ts
  // Residual dual-bit FIT = (Raw_SER)^2 * Ts * (1 - RepairEfficiency) [Statistical Heuristic Model]
  const collisionRate = Math.pow(rawSerFit * 1e-4, 2) * (scrubbingPeriodSec / 1.0);
  const residualSerFit = collisionRate * (1.0 - arch.repairEfficiency) * 8.5;

  // Residual Hard Failure FIT after PPR row remapping
  const residualHardFit = baseHardFailureFit * (1.0 - arch.repairEfficiency);

  // Total Residual FIT Rate
  const totalResidualFit = Math.max(0.01, residualSerFit + residualHardFit);

  // 5. ISO 26262 ASIL Metrics (Simplified Diagnostic Coverage Heuristic)
  const totalRawFailures = rawSerFit + baseHardFailureFit;
  const spfmPercent = Math.min(99.99, Math.max(80.0, 100.0 * (1.0 - (totalResidualFit / totalRawFailures))));
  const lfmPercent = Math.min(99.5, Math.max(70.0, 100.0 * (1.0 - (totalResidualFit * 0.45 / totalRawFailures))));

  // AntiFuse OTP hPPR Row Allocation Budget
  const estimatedBadRowsPerStack = Math.round(mission.hbmLayers * 12 * (fatigueFactor * 0.4 + 1.0));
  const maxAvailableHpprRows = arch.hpprCyclesMax;
  const hpprUsagePercent = maxAvailableHpprRows > 0
    ? Math.min(100.0, (estimatedBadRowsPerStack / maxAvailableHpprRows) * 100.0)
    : 0.0;

  // 與 ASIL 的 SPFM、FIT 參考值比較（D: 99%/10、C: 97%/100、B: 90%/100）；不含 LFM，不是認證
  let asilRating = 'ASIL D reference range (not a certification)';
  let asilRatingZh = 'ASIL-D 參考範圍（非認證）';
  let ratingColor = '#047857';

  if (spfmPercent < 90.0 || totalResidualFit > 100.0) {
    asilRating = 'Below ASIL B reference values';
    asilRatingZh = '未達 ASIL-B 參考值';
    ratingColor = '#b91c1c';
  } else if (spfmPercent < 97.0) {
    asilRating = 'ASIL B reference range (not a certification)';
    asilRatingZh = 'ASIL-B 參考範圍（非認證）';
    ratingColor = '#b45309';
  } else if (spfmPercent < 99.0 || totalResidualFit > 10.0) {
    asilRating = 'ASIL C reference range (not a certification)';
    asilRatingZh = 'ASIL-C 參考範圍（非認證）';
    ratingColor = '#0369a1';
  }

  // Verdict Narrative
  const verdictZh = `在 ${mission.nameZh} 極限任務剖面 (${junctionTempC}°C Tj, 海拔 ${mission.altitudeMeters}m) 下，` +
    `週期性清洗 (${scrubbingPeriodSec.toFixed(2)}s) 與 ${arch.nameZh} 協同運作：` +
    `將未修復之 ${totalRawFailures.toFixed(0)} FIT 壓制至殘餘 ${totalResidualFit.toFixed(2)} FIT (SPFM: ${spfmPercent.toFixed(2)}%)，` +
    `Base Die 0-Mask AntiFuse OTP 累積修復預算佔比 ${hpprUsagePercent.toFixed(1)}%。度量值：${asilRatingZh}。這裡只比對 SPFM 與殘餘 FIT，沒有把潛伏故障度量 (LFM) 納入，不能判定 ASIL 等級。`;

  const verdictEn = `Under ${mission.nameEn} extreme mission profile (${junctionTempC}°C Tj, ${mission.altitudeMeters}m altitude), ` +
    `periodic scrubbing (${scrubbingPeriodSec.toFixed(2)}s) paired with ${arch.nameEn} ` +
    `suppresses raw ${totalRawFailures.toFixed(0)} FIT down to residual ${totalResidualFit.toFixed(2)} FIT (SPFM: ${spfmPercent.toFixed(2)}%), ` +
    `utilizing ${hpprUsagePercent.toFixed(1)}% of Base Die AntiFuse hPPR budget. Metrics: ${asilRating}. Only SPFM and residual FIT are compared; the latent-fault metric (LFM) is left out, so this cannot assign an ASIL.`;

  return {
    // 畫圖時用同一組條件重算曲線，與上方指標同源。
    inputs: { missionId, repairArchId, junctionTempC, scrubbingPeriodSec, stackDensityGb },
    rawSerFit,
    baseHardFailureFit,
    totalRawFailures,
    residualSerFit,
    residualHardFit,
    totalResidualFit,
    spfmPercent,
    lfmPercent,
    estimatedBadRowsPerStack,
    hpprUsagePercent,
    asilRating,
    asilRatingZh,
    ratingColor,
    verdictZh,
    verdictEn
  };
}

/**
 * Draw interactive dual-mode simulation visualization on HTML5 Canvas
 * @param {HTMLCanvasElement} canvas
 * @param {Object} metrics
 * @param {'scrubbing_period_vs_residual_fit'|'junction_temp_mission_lifetime'} mode
 * @param {boolean} [isZh=true]
 */
export function drawAutomotiveHbm4Canvas(canvas, metrics, mode = 'scrubbing_period_vs_residual_fit', isZh = true) {
  if (!canvas) return;
  const ctx = labelledContext(canvas);
  if (!ctx) return;

  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const width = rect.width;
  const height = rect.height;

  if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
    canvas.width = width * dpr;
    canvas.height = height * dpr;
  }

  ctx.save();
  try {
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

  // Background
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#f8fafc');
  bgGrad.addColorStop(1, '#f8fafc');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  const padLeft = 56;
  const padRight = 32;
  const padBottom = 48;
  const plotW = width - padLeft - padRight;

  // 圖例／標題依畫布寬度量測後換列，plot 上緣跟著下移，窄畫布不再裁切或疊字。
  const headerFont = '600 10px IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace';
  const headerItems = mode === 'scrubbing_period_vs_residual_fit'
    ? [
      { text: isZh ? '— 無修復純 ECC' : '— Baseline ECC Only', color: '#dc2626' },
      { text: isZh ? '— sPPR + AntiFuse hPPR 混合修復' : '— Hybrid sPPR + AntiFuse hPPR', color: '#0e7490' },
      { text: isZh ? '--- ASIL-D 門檻 (< 10 FIT)' : '--- ASIL-D limit < 10 FIT', color: '#047857' },
      { text: isZh ? '對數刻度' : 'Log scale', color: '#475569' }
    ]
    : [{ text: isZh ? '■ Arrhenius 接面溫度熱活化失效率加速曲線 (Ea = 0.65 eV)' : '■ Arrhenius Thermal Acceleration vs Junction Temp (Ea = 0.65 eV)', color: '#b45309' }, { text: isZh ? '縱軸：原始累積失效率，對數刻度' : 'Y axis: raw accumulated FIT, log scale', color: '#475569' }];
  const headerX = width < 480 ? 8 : padLeft + 10;
  ctx.font = headerFont;
  const header = layoutCanvasLegend(ctx, headerItems, headerX, 20, width - headerX - 8, 13, 24);
  const padTop = 32 + (header.lastY - 20);
  const plotH = height - padTop - padBottom;
  const tickBaseline = height - padBottom + 16;

  // 縱軸：由曲線與門檻的實際數值決定範圍，不截頂。
  const drawFitAxis = values => {
    const axis = logAxis(values);
    const getY = fit => padTop + plotH * (1.0 - axis.norm(fit));
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.font = '600 11px IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace';
    ctx.fillStyle = '#475569';
    ctx.textAlign = 'right';
    axis.ticks.forEach(({ value, label }) => {
      const y = getY(value);
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(padLeft + plotW, y);
      ctx.stroke();
      ctx.fillText(`${label} FIT`, padLeft - 8, y + 4);
    });
    return getY;
  };
  const drawCurve = (points, getX, getY, color, lineWidth) => {
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    points.forEach(([x, fit], i) => {
      if (i === 0) ctx.moveTo(getX(x), getY(fit));
      else ctx.lineTo(getX(x), getY(fit));
    });
    ctx.stroke();
  };

  if (mode === 'scrubbing_period_vs_residual_fit') {
    // Mode 1: Scrubbing Interval (0.01s to 10s) vs Residual Dual-Bit FIT
    const residualOver = repairArchId => Array.from({ length: 100 }, (_, i) => {
      const s = (i + 1) / 10;
      return [s, calculateAutomotiveHbm4Metrics({ ...metrics.inputs, repairArchId, scrubbingPeriodSec: s }).totalResidualFit];
    });
    const unmanaged = residualOver('legacy_ecc_unmanaged');
    const hybrid = residualOver('hybrid_tier_scrubbing');
    const getX = sec => padLeft + plotW * (sec / 10.0);
    const getY = drawFitAxis([...unmanaged, ...hybrid].map(([, fit]) => fit).concat(10.0));

    // ASIL-D 10 FIT Safety Limit Line
    const yAsilD = getY(10.0);
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#059669';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(padLeft, yAsilD);
    ctx.lineTo(padLeft + plotW, yAsilD);
    ctx.stroke();
    ctx.setLineDash([]);

    drawCurve(unmanaged, getX, getY, '#dc2626', 2.0);
    drawCurve(hybrid, getX, getY, '#0891b2', 2.5);

    ctx.font = '600 10px IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace';
    ctx.fillStyle = '#475569';
    drawCanvasTickLabels(ctx, [
      { text: '1s', x: getX(1.0) },
      { text: '5s', x: getX(5.0) },
      { text: chartText('10s (Scrub Interval)', '10s（巡檢週期）'), x: getX(10.0) }
    ], tickBaseline, 12, 2, width - 2);

  } else {
    // Mode 2: Junction Temp (70C to 135C) vs Lifetime Failure Rate
    const tMin = 70;
    const tMax = 135;
    const getX = t => padLeft + plotW * ((t - tMin) / (tMax - tMin));
    // 曲線與上方「原始累積失效率」用同一個模型；過去寫死係數，和指標差了一個數量級以上。
    const points = [];
    for (let temp = tMin; temp <= tMax; temp += 1) points.push([temp, calculateAutomotiveHbm4Metrics({ ...metrics.inputs, junctionTempC: temp }).totalRawFailures]);
    const getY = drawFitAxis(points.map(([, fit]) => fit));

    drawCurve(points, getX, getY, '#d97706', 2.5);

    ctx.font = '600 10px IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace';
    ctx.fillStyle = '#475569';
    drawCanvasTickLabels(ctx, [
      { text: '85°C', x: getX(85) },
      { text: '105°C', x: getX(105) },
      { text: '125°C', x: getX(125) },
      { text: '135°C (Tj)', x: getX(135) }
    ], tickBaseline, 12, 2, width - 2);
  }

  ctx.textAlign = 'left';
  ctx.font = headerFont;
  header.placed.forEach(entry => {
    ctx.fillStyle = entry.color;
    ctx.fillText(entry.text, entry.x, entry.y);
  });
  } catch (err) {
    console.warn('drawAutomotiveHbm4Canvas caught error:', err);
  } finally {
    ctx.restore();
  }
}

/**
 * Initialize Automotive HBM4 Scrubbing Simulator DOM bindings
 * @param {string} rootSelector
 */
export function initAutomotiveHbm4Simulator(rootSelector = '#auto-hbm4-scrubbing-simulator-root') {
  const root = document.querySelector(rootSelector);
  if (!root) return;

  const missionSelect = root.querySelector('#hbm4-scrub-mission-select');
  const repairSelect = root.querySelector('#hbm4-scrub-repair-select');
  const tempSlider = root.querySelector('#hbm4-scrub-temp-slider');
  const periodSlider = root.querySelector('#hbm4-scrub-period-slider');
  const densitySlider = root.querySelector('#hbm4-scrub-density-slider');

  const tempVal = root.querySelector('#hbm4-scrub-temp-val');
  const periodVal = root.querySelector('#hbm4-scrub-period-val');
  const densityVal = root.querySelector('#hbm4-scrub-density-val');

  const outRawFit = root.querySelector('#hbm4-scrub-out-raw-fit');
  const outResFit = root.querySelector('#hbm4-scrub-out-res-fit');
  const outSpfm = root.querySelector('#hbm4-scrub-out-spfm');
  const outHppr = root.querySelector('#hbm4-scrub-out-hppr');
  const outRating = root.querySelector('#hbm4-scrub-out-rating');
  const outVerdict = root.querySelector('#hbm4-scrub-out-verdict');

  const canvas = root.querySelector('#hbm4-scrub-canvas');
  const modeScrubBtn = root.querySelector('#hbm4-scrub-mode-interval');
  const modeTempBtn = root.querySelector('#hbm4-scrub-mode-temp');

  let currentMode = 'scrubbing_period_vs_residual_fit';

  function update() {
    const isZh = document.documentElement.lang.startsWith('zh');
    const missionId = missionSelect ? missionSelect.value : 'l4_robotaxi_extreme';
    const repairArchId = repairSelect ? repairSelect.value : 'hybrid_tier_scrubbing';
    const junctionTempC = tempSlider ? parseFloat(tempSlider.value) : 115.0;
    const scrubbingPeriodSec = periodSlider ? parseFloat(periodSlider.value) : 1.0;
    const stackDensityGb = densitySlider ? parseInt(densitySlider.value, 10) : 64;

    // Dynamic select option localization
    if (missionSelect) {
      Array.from(missionSelect.options).forEach(opt => {
        const item = AUTOMOTIVE_MISSION_PRESETS[opt.value];
        if (item) opt.textContent = isZh ? item.nameZh : item.nameEn;
      });
    }
    if (repairSelect) {
      Array.from(repairSelect.options).forEach(opt => {
        const item = REPAIR_ARCHITECTURES[opt.value];
        if (item) opt.textContent = isZh ? item.nameZh : item.nameEn;
      });
    }

    if (tempVal) tempVal.textContent = `${junctionTempC.toFixed(0)} °C`;
    if (periodVal) periodVal.textContent = `${scrubbingPeriodSec.toFixed(2)} s`;
    if (densityVal) densityVal.textContent = `${stackDensityGb} GB`;

    if (tempSlider) tempSlider.setAttribute('aria-valuetext', `${junctionTempC.toFixed(0)} °C`);
    if (periodSlider) periodSlider.setAttribute('aria-valuetext', `${scrubbingPeriodSec.toFixed(2)} s`);
    if (densitySlider) densitySlider.setAttribute('aria-valuetext', `${stackDensityGb} GB`);

    const metrics = calculateAutomotiveHbm4Metrics({
      missionId,
      repairArchId,
      junctionTempC,
      scrubbingPeriodSec,
      stackDensityGb
    });

    if (outRawFit) outRawFit.textContent = `${metrics.totalRawFailures.toFixed(0)} FIT`;
    if (outResFit) outResFit.textContent = `${metrics.totalResidualFit.toFixed(2)} FIT`;
    if (outSpfm) outSpfm.textContent = `${metrics.spfmPercent.toFixed(2)} %`;
    if (outHppr) outHppr.textContent = `${metrics.hpprUsagePercent.toFixed(1)}% (${metrics.estimatedBadRowsPerStack} bad rows)`;

    if (outRating) {
      outRating.textContent = isZh ? metrics.asilRatingZh : metrics.asilRating;
      outRating.style.color = metrics.ratingColor;
    }

    if (outVerdict) {
      outVerdict.textContent = isZh ? metrics.verdictZh : metrics.verdictEn;
    }

    // 複製狀態獨立呈現，不改動模型數值。
    syncMetricCopy([outRawFit, outResFit, outSpfm, outHppr, outRating]);
    const exportControl=root.querySelector('#hbm4-scrub-export-csv-btn');
    if (exportControl) {
      const chinese=(window.HubLanguage?.get() || document.documentElement.lang || 'en').startsWith('zh');
      exportControl.textContent=chinese ? '📥 匯出 HBM4 巡檢 CSV' : '📥 Export HBM4 CSV';
      exportControl.setAttribute('aria-label',chinese ? '匯出 HBM4 巡檢 CSV' : 'Export HBM4 CSV');
    }

    if (canvas) {
      drawAutomotiveHbm4Canvas(canvas, metrics, currentMode, isZh);
    }
  }

  // Handle Preset change
  if (missionSelect) {
    missionSelect.addEventListener('change', () => {
      const preset = AUTOMOTIVE_MISSION_PRESETS[missionSelect.value];
      if (preset) {
        if (tempSlider) tempSlider.value = preset.defaultJunctionTempC;
      }
      update();
    });
  }

  if (repairSelect) repairSelect.addEventListener('change', update);
  if (tempSlider) tempSlider.addEventListener('input', update);
  if (periodSlider) periodSlider.addEventListener('input', update);
  if (densitySlider) densitySlider.addEventListener('input', update);

  if (modeScrubBtn && modeTempBtn) {
    modeScrubBtn.addEventListener('click', () => {
      currentMode = 'scrubbing_period_vs_residual_fit';
      modeScrubBtn.classList.add('active');
      modeScrubBtn.setAttribute('aria-pressed', 'true');
      modeTempBtn.classList.remove('active');
      modeTempBtn.setAttribute('aria-pressed', 'false');
      modeScrubBtn.style.background = '#0369a1';
      modeScrubBtn.style.borderColor = '#0369a1';
      modeScrubBtn.style.color = '#ffffff';
      modeTempBtn.style.background = '#ffffff';
      modeTempBtn.style.borderColor = '#cbd5e1';
      modeTempBtn.style.color = '#334155';
      update();
    });

    modeTempBtn.addEventListener('click', () => {
      currentMode = 'junction_temp_mission_lifetime';
      modeTempBtn.classList.add('active');
      modeTempBtn.setAttribute('aria-pressed', 'true');
      modeScrubBtn.classList.remove('active');
      modeScrubBtn.setAttribute('aria-pressed', 'false');
      modeTempBtn.style.background = '#0369a1';
      modeTempBtn.style.borderColor = '#0369a1';
      modeTempBtn.style.color = '#ffffff';
      modeScrubBtn.style.background = '#ffffff';
      modeScrubBtn.style.borderColor = '#cbd5e1';
      modeScrubBtn.style.color = '#334155';
      update();
    });
  }

  // Export CSV Action for HBM4 Scrubbing
  function downloadCsv(filename, csvContent) {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  const btnContainer = modeTempBtn?.parentNode;
  if (btnContainer && !btnContainer.querySelector('#hbm4-scrub-export-csv-btn')) {
    const exportBtn = document.createElement('button');
    exportBtn.id = 'hbm4-scrub-export-csv-btn';
    exportBtn.type = 'button';
    exportBtn.style.cssText = 'margin-left: auto; padding: 4px 10px; font-size: 12px; font-weight: 600; border-radius: 4px; border: 1px solid rgba(56, 189, 248, 0.4); background: #f8fafc; color: #0369a1; cursor: pointer;';
    const isZh = document.documentElement.lang.startsWith('zh');
    exportBtn.textContent = isZh ? '📥 匯出 HBM4 巡檢 CSV' : '📥 Export HBM4 CSV';
    exportBtn.addEventListener('click', () => {
      const missionId = missionSelect ? missionSelect.value : 'l4_robotaxi_extreme';
      const repairArchId = repairSelect ? repairSelect.value : 'hybrid_tier_scrubbing';
      const junctionTempC = tempSlider ? parseFloat(tempSlider.value) : 115.0;
      const stackDensityGb = densitySlider ? parseInt(densitySlider.value, 10) : 64;

      let csv = 'ScrubbingPeriod_s,RawFit,ResidualFit,SpfmPercent,HpprUsagePercent\n';
      for (let s = 0.1; s <= 10.0; s += 0.2) {
        const m = calculateAutomotiveHbm4Metrics({
          missionId,
          repairArchId,
          junctionTempC,
          scrubbingPeriodSec: s,
          stackDensityGb,
        });
        csv += `${s.toFixed(2)},${m.totalRawFailures.toFixed(1)},${m.totalResidualFit.toFixed(3)},${m.spfmPercent.toFixed(2)},${m.hpprUsagePercent.toFixed(1)}\n`;
      }
      downloadCsv(`automotive_hbm4_scrubbing_${missionId}_${junctionTempC}C.csv`, csv);
    });
    btnContainer.appendChild(exportBtn);
  }

  // Language & theme mutation observer
  const observer = new MutationObserver(() => update());
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'data-theme'] });

  if (typeof ResizeObserver !== 'undefined' && canvas) {
    const ro = new ResizeObserver(() => update());
    ro.observe(canvas);
  }

  window.addEventListener('resize', update);
  window.addEventListener('hub:language-change', () => update());
  window.addEventListener('languagechange', () => update());
  update();
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initAutomotiveHbm4Simulator());
  } else {
    initAutomotiveHbm4Simulator();
  }
}
