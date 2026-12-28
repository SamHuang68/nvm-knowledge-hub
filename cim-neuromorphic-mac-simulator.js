import { wrapChartText, chartText } from './chart-labels.js';
import { syncMetricCopy } from './模型數值複製.js';

/**
 * @file cim-neuromorphic-mac-simulator.js
 * @description First-Principles Physics & Circuit Simulator for Compute-in-Memory (CiM),
 *              Neuromorphic Synaptic Arrays, Kirchhoff-Ohm Matrix-Vector Multiplication (MAC),
 *              Conductance Drift, Parasitic Wire IR-Drop, and Analog-to-Digital Conversion (ADC) Efficiency.
 *
 * @version 1.0.0 (2026-10-07)
 * @author Neuromorphic Hardware & In-Memory Computing Architecture Team
 * @license Grounded in IEEE IEDM, ISSCC CiM publications & physical device benchmarking.
 */

/**
 * @typedef {Object} CimSystemPreset
 * @property {string} id - Unique preset identifier
 * @property {string} nameZh - Traditional Chinese name
 * @property {string} nameEn - English name
 * @property {number} arrayRows - Number of wordlines (WL / inputs)
 * @property {number} arrayCols - Number of bitlines (BL / outputs)
 * @property {number} inputPrecisionBits - Input DAC activation precision (bits)
 * @property {number} weightPrecisionBits - Weight cell storage precision (bits)
 * @property {number} clockFreqMhz - Operating clock frequency (MHz)
 * @property {string} descriptionZh - Architecture description in Traditional Chinese
 * @property {string} descriptionEn - Architecture description in English
 */

/**
 * @typedef {Object} CimMemoryMedium
 * @property {string} id - Medium identifier
 * @property {string} nameZh - Traditional Chinese name
 * @property {string} nameEn - English name
 * @property {number} gMaxUs - Maximum conductance G_max in micro-Siemens (uS)
 * @property {number} onOffRatio - Dynamic On/Off conductance ratio
 * @property {number} driftCoeffNu - Conductance drift coefficient nu (G(t) = G0 * (t/t0)^(-nu))
 * @property {number} writeEnergyPj - Synaptic weight programming energy per cell (pJ)
 * @property {number} readLatencyNs - Single MAC read cycle latency (ns)
 * @property {number} maskAdders - Foundry process mask adder count
 * @property {string} notesZh - Traditional Chinese engineering notes
 * @property {string} notesEn - English engineering notes
 */

/**
 * Standard System Architecture Presets for Compute-in-Memory
 * @type {Record<string, CimSystemPreset>}
 */
export const CIM_SYSTEM_PRESETS = {
  edge_keyword_spotting_kws: {
    id: 'edge_keyword_spotting_kws',
    nameZh: '超低功耗語音邊緣喚醒 (Edge KWS, 28nm eNVM)',
    nameEn: 'Ultra-Low-Power Edge Keyword Spotting (KWS, 28nm)',
    arrayRows: 128,
    arrayCols: 64,
    inputPrecisionBits: 4,
    weightPrecisionBits: 4,
    clockFreqMhz: 50,
    descriptionZh: '常時啟用 (Always-On) 聲學應用的 128×64 陣列教學預設；未執行聲學網路，也未估算待機漏電或喚醒延遲。',
    descriptionEn: 'A 128×64 teaching preset for always-on acoustic applications; it does not execute an acoustic network or estimate standby leakage or wakeup latency.'
  },
  vision_transformer_vit_patch: {
    id: 'vision_transformer_vit_patch',
    nameZh: '視覺 Transformer 嵌入投影 (ViT-Patch, 16nm FinFET)',
    nameEn: 'Vision Transformer Embedding Projection (ViT-Patch, 16nm)',
    arrayRows: 256,
    arrayCols: 128,
    inputPrecisionBits: 8,
    weightPrecisionBits: 4,
    clockFreqMhz: 200,
    descriptionZh: '注意力投影應用的陣列尺寸與時脈教學預設；未載入 ViT 權重，也未模擬完整注意力層或 ADC 排程。',
    descriptionEn: 'Teaching array-size and clock presets for attention projection; no ViT weights, full attention layer or ADC scheduling are simulated.'
  },
  neuromorphic_spiking_snn: {
    id: 'neuromorphic_spiking_snn',
    nameZh: '事件驅動脈衝神經網路 (SNN / TrueNorth / Loihi 架構)',
    nameEn: 'Event-Driven Spiking Neural Network (SNN / Neuromorphic)',
    arrayRows: 512,
    arrayCols: 256,
    inputPrecisionBits: 1, // 1-bit event spikes
    weightPrecisionBits: 2,
    clockFreqMhz: 100,
    descriptionZh: '脈衝神經網路應用的陣列與位元數教學預設；本模型未執行事件排程、脈衝稀疏度或 LIF 神經元動態。',
    descriptionEn: 'Teaching array and bit-width presets for spiking networks; event scheduling, spike sparsity and LIF neuron dynamics are not executed.'
  },
  deep_learning_llm_quantized: {
    id: 'deep_learning_llm_quantized',
    nameZh: '邊緣量化大型語言模型加速 (W4A4 LLM Gemini/Llama Accel)',
    nameEn: 'Quantized Edge LLM Accelerator (W4A4 Matrix Engine)',
    arrayRows: 512,
    arrayCols: 512,
    inputPrecisionBits: 4,
    weightPrecisionBits: 4,
    clockFreqMhz: 400,
    descriptionZh: '512×512 交叉陣列教學預設，用於比較線阻、ADC 與吞吐量估算；未執行語言模型，也未實作 IR-Drop 補償。',
    descriptionEn: 'A 512×512 crossbar teaching preset for wire-resistance, ADC and throughput estimates; no language model or IR-drop compensation is executed.'
  }
};

/**
 * Synaptic eNVM Storage Media Profiles for CiM
 * @type {Record<string, CimMemoryMedium>}
 */
export const CIM_MEMORY_MEDIA = {
  analog_reram_crossbar: {
    id: 'analog_reram_crossbar',
    nameZh: '類比 ReRAM (OxRAM 多階微絲電導, 4-bit/cell)',
    nameEn: 'Analog ReRAM (OxRAM Multi-Level Filament, 4-bit)',
    gMaxUs: 50.0, // 50 uS max conductance
    onOffRatio: 100.0,
    driftCoeffNu: 0.08, // Moderate conductance drift over time
    writeEnergyPj: 12.0,
    readLatencyNs: 15.0,
    maskAdders: 4,
    notesZh: '以多階電導與 ν=0.08 漂移係數代表 ReRAM 的教學假設；未計算實體密度或溫度依賴，須以製程與元件量測校準。',
    notesEn: 'Teaching assumptions represent ReRAM with multilevel conductance and drift coefficient ν=0.08; physical density and temperature dependence are not calculated and require process and device calibration.'
  },
  stt_mram_binary_xbar: {
    id: 'stt_mram_binary_xbar',
    nameZh: '自旋 STT-MRAM 差分雙態陣列 (Binary Spintronic MTJ)',
    nameEn: 'Spintronic STT-MRAM Differential Pair (Binary MTJ)',
    gMaxUs: 15.0,
    onOffRatio: 2.5, // TMR typically 150% -> Gmax/Gmin ~ 2.5
    driftCoeffNu: 0.001, // Near-zero drift over decades
    writeEnergyPj: 8.5,
    readLatencyNs: 6.0,
    maskAdders: 3,
    notesZh: '本模型為 MTJ 設定 ν=0.001 與 2.5 倍電導開關比；低漂移是教學參數，未模擬耐久度或完整差動感測電路。',
    notesEn: 'The model assigns MTJs ν=0.001 and a 2.5 conductance on/off ratio; low drift is a teaching parameter, with no endurance or full differential-sensing simulation.'
  },
  antifuse_stochastic_puf: {
    id: 'antifuse_stochastic_puf',
    nameZh: '0-Mask AntiFuse 隨機突觸 (OTP 固化推論 / 單次寫入)',
    nameEn: '0-Mask AntiFuse Stochastic Synapse (OTP Fixed Inference / WORM)',
    gMaxUs: 25.0,
    onOffRatio: 10000.0, // Extreme on/off ratio
    driftCoeffNu: 0.0, // Zero drift (solid-state physical silicon filament)
    writeEnergyPj: 15.0, // High-voltage programming breakdown pulse energy
    readLatencyNs: 3.5,
    maskAdders: 0,
    notesZh: '本教學設定假設零額外光罩與 ν=0，並不保證實際製程相容性或永久零漂移。OTP/WORM 權重寫入後不能線上覆寫；固化推論或機率位元流仍需個別電路驗證。',
    notesEn: 'This teaching profile assumes zero extra masks and ν=0; it does not establish process compatibility or permanent zero drift. OTP/WORM weights cannot be rewritten online; fixed inference or stochastic bitstreams require circuit validation.'
  },
  sram_standard_digital_mac: {
    id: 'sram_standard_digital_mac',
    nameZh: '傳統數位 SRAM MAC 基準 (8T/10T Digital Compute-in-SRAM)',
    nameEn: 'Conventional Digital SRAM CiM Baseline (8T/10T Array)',
    gMaxUs: 10.0,
    onOffRatio: 1000.0,
    driftCoeffNu: 0.0,
    writeEnergyPj: 0.1,
    readLatencyNs: 2.0,
    maskAdders: 0,
    notesZh: '以 ν=0 表示 SRAM 的教學參考設定；仍沿用本模擬器的共用 SNR 與能耗公式，未模擬完整數位 MAC、單元面積或待機漏電。',
    notesEn: 'The SRAM teaching reference uses ν=0 and the shared SNR and energy formulas; it does not simulate a full digital MAC, cell area or standby leakage.'
  }
};

/**
 * First-Principles Physics & Microarchitectural Metric Solver for Compute-in-Memory
 *
 * @param {Object} params
 * @param {string} params.presetKey - Key from CIM_SYSTEM_PRESETS
 * @param {string} params.mediaKey - Key from CIM_MEMORY_MEDIA
 * @param {number} [params.wireResistanceOhm=1.5] - Unit wire segment resistance (Ohm/cell)
 * @param {number} [params.adcResolutionBits=6] - Column Flash/SAR ADC resolution (bits)
 * @param {number} [params.driftTimeHours=1000] - Operating lifetime elapsed time for conductance drift (hours)
 * @returns {Object} Calculated metrics
 */
export function calculateCimMacMetrics(params = {}) {
  const safeParams = params && typeof params === 'object' ? params : {};
  const pKey = typeof safeParams.presetKey === 'string' && Object.hasOwn(CIM_SYSTEM_PRESETS, safeParams.presetKey)
    ? safeParams.presetKey
    : 'edge_keyword_spotting_kws';
  const mKey = typeof safeParams.mediaKey === 'string' && Object.hasOwn(CIM_MEMORY_MEDIA, safeParams.mediaKey)
    ? safeParams.mediaKey
    : 'analog_reram_crossbar';
  const preset = CIM_SYSTEM_PRESETS[pKey];
  const media = CIM_MEMORY_MEDIA[mKey];
  const rWire = Number.isFinite(Number(safeParams.wireResistanceOhm)) ? Math.max(0.1, Number(safeParams.wireResistanceOhm)) : 1.5;
  const adcBits = Number.isFinite(Number(safeParams.adcResolutionBits)) ? Math.max(2, Math.min(10, Math.round(Number(safeParams.adcResolutionBits)))) : 6;
  const driftHours = Number.isFinite(Number(safeParams.driftTimeHours)) ? Math.max(0.1, Number(safeParams.driftTimeHours)) : 1000.0;

  // 1. First-Principles Parasitic Wire IR-Drop along Wordline and Bitline
  // Total wire resistance across row/column network
  const totalRowR = preset.arrayCols * rWire;
  const totalColR = preset.arrayRows * rWire;
  // Effective cell resistance R_cell at G_max
  const rCellOhms = 1.0 / (media.gMaxUs * 1e-6);

  // Worst-case cumulative IR-Drop at the furthest corner (N-1, M-1)
  // Analytical approximation for distributed ladder: V_drop_ratio ~ (N * M * rWire) / (2 * R_cell + N * rWire)
  const irDropFactor = (preset.arrayRows * preset.arrayCols * rWire) / (2 * rCellOhms + preset.arrayRows * rWire);
  const worstCaseIrDropPct = Math.min(35.0, irDropFactor * 100.0);
  const worstCaseIrDropMv = (0.8 * worstCaseIrDropPct) / 100.0 * 1000.0; // Assuming 0.8V nominal read bias

  // 2. Physical Conductance Drift Model: G(t) = G0 * (t / t0)^(-nu)
  // t0 normalized to 1 hour
  const driftDecayFactor = Math.pow(Math.max(1.0, driftHours), -media.driftCoeffNu);
  const conductanceLossPct = (1.0 - driftDecayFactor) * 100.0;

  // 3. Analog Quantization Noise and Signal-to-Noise Ratio (SNR)
  // Ideal SNR for B-bit ADC = 6.02 * B + 1.76 dB
  // Degradation caused by IR-Drop and Conductance Drift
  const idealAdcSnrDb = 6.02 * adcBits + 1.76;
  const irDropSnrPenaltyDb = 20.0 * Math.log10(1.0 + (worstCaseIrDropPct / 100.0) * 1.5);
  const driftSnrPenaltyDb = 20.0 * Math.log10(1.0 + (conductanceLossPct / 100.0) * 2.0);
  const effectiveSnrDb = Math.max(6.0, idealAdcSnrDb - irDropSnrPenaltyDb - driftSnrPenaltyDb);

  // 4. Inferred Neural Network Accuracy Retention (% of FP32 baseline)
  // Accuracy drops steeply when SNR falls below ~18 dB (equivalent to < 3-bit effective precision)
  const baselineAccuracy = 98.5; // Benchmark FP32 baseline accuracy %
  const snrDeficit = Math.max(0, 28.0 - effectiveSnrDb);
  const accuracyPenaltyPct = (snrDeficit * snrDeficit) * 0.12 + (worstCaseIrDropPct * 0.15) + (conductanceLossPct * 0.25);
  const retainedAccuracyPct = Math.max(45.0, Math.min(99.0, baselineAccuracy - accuracyPenaltyPct));

  // 5. Throughput and Energy Efficiency (TOPS and TOPS/W)
  // 1 MAC = 2 Operations (Multiply + Accumulate)
  // MACs per cycle = arrayRows * arrayCols
  const macsPerCycle = preset.arrayRows * preset.arrayCols;
  const opsPerCycle = macsPerCycle * 2;
  const throughputTops = (opsPerCycle * (preset.clockFreqMhz * 1e6)) / 1e12;

  // Energy consumption breakdown:
  // E_cell_mac = V_read^2 * G_avg * t_read
  const gAvgUs = media.gMaxUs / 2.0;
  const cellEnergyPj = Math.pow(0.8, 2) * (gAvgUs * 1e-6) * (media.readLatencyNs * 1e-9) * 1e12;
  // Peripheral ADC energy scaling ~ 2^adcBits * constant (fJ per conversion)
  const adcEnergyPjPerCol = (Math.pow(2, adcBits) * 0.015) + 0.2; // ~ 1.16 pJ for 6-bit ADC
  const totalArrayCycleEnergyPj = (macsPerCycle * cellEnergyPj) + (preset.arrayCols * adcEnergyPjPerCol);
  const energyPerMacPj = totalArrayCycleEnergyPj / macsPerCycle;
  const energyPerOpPj = energyPerMacPj / 2.0;
  const energyEfficiencyTopsPerWatt = 1.0 / (energyPerOpPj); // 1 / pJ = TOPS/W

  // System Verdict & Compliance
  let ratingZh = '模型門檻：較低損失';
  let ratingEn = 'MODEL THRESHOLD: LOWER LOSS';
  let gradeColor = '#047857';

  if (retainedAccuracyPct < 85.0 || worstCaseIrDropPct > 15.0) {
    ratingZh = '模型門檻：損失升高';
    ratingEn = 'MODEL THRESHOLD: ELEVATED LOSS';
    gradeColor = '#b45309';
  }
  if (retainedAccuracyPct < 70.0 || worstCaseIrDropPct > 25.0) {
    ratingZh = '模型門檻：較高損失';
    ratingEn = 'MODEL THRESHOLD: HIGHER LOSS';
    gradeColor = '#dc2626';
  }

  let verdictZh = `未校準教學估算：在 ${preset.nameZh}、${media.nameZh} 的 ${preset.arrayRows}×${preset.arrayCols} 陣列設定下，最遠單元壓降估算為 ${worstCaseIrDropMv.toFixed(1)} mV (${worstCaseIrDropPct.toFixed(1)}%)，${driftHours} 小時後的電導損失估算為 ${conductanceLossPct.toFixed(1)}%，SNR 為 ${effectiveSnrDb.toFixed(1)} dB。百分比 ${retainedAccuracyPct.toFixed(1)}% 由固定 98.5 基線扣除 SNR、壓降與漂移懲罰項，再依公式上下限夾限；不是相對 FP32 的實測保留率，也未實跑網路或資料集。能效 ${energyEfficiencyTopsPerWatt.toFixed(1)} TOPS/W 與吞吐量 ${throughputTops.toFixed(2)} TOPS 也屬模型估算。可比較線阻、ADC 與時間的趨勢；分級只反映預設門檻，實際準確率、功耗與可靠度須以目標電路及工作負載量測確認。`;
  let verdictEn = `Uncalibrated teaching estimate: for the ${preset.nameEn} preset and ${media.nameEn} in a ${preset.arrayRows}×${preset.arrayCols} array, estimated farthest-cell IR-drop is ${worstCaseIrDropMv.toFixed(1)} mV (${worstCaseIrDropPct.toFixed(1)}%), conductance loss after ${driftHours} hours is ${conductanceLossPct.toFixed(1)}%, and SNR is ${effectiveSnrDb.toFixed(1)} dB. The ${retainedAccuracyPct.toFixed(1)}% output subtracts SNR, IR-drop and drift penalties from a fixed 98.5 baseline and applies formula limits. It is not measured retention relative to FP32; no network or dataset is executed. Efficiency of ${energyEfficiencyTopsPerWatt.toFixed(1)} TOPS/W and throughput of ${throughputTops.toFixed(2)} TOPS are also modeled estimates. Compare wire resistance, ADC and time trends; ratings reflect preset thresholds only. Actual accuracy, power and reliability require target-circuit and workload measurements.`;

  if (media.id === 'antifuse_stochastic_puf') {
    verdictZh += ' (架構邊界提示：AntiFuse 為單次物理擊穿 OTP，僅支援靜態固化推論或隨機機率流運算，不具備線上動態權重覆寫能力；若需頻繁更新權重，應選擇 ReRAM/MRAM 或 SRAM。)';
    verdictEn += ' (Architectural Boundary: AntiFuse relies on irreversible physical breakdown OTP, suitable exclusively for fixed inference or stochastic computing without online rewritability; for frequent weight updates, select ReRAM/MRAM or SRAM.)';
  }

  return {
    preset,
    media,
    rWire,
    adcBits,
    driftHours,
    worstCaseIrDropPct,
    worstCaseIrDropMv,
    conductanceLossPct,
    effectiveSnrDb,
    retainedAccuracyPct,
    throughputTops,
    energyEfficiencyTopsPerWatt,
    ratingZh,
    ratingEn,
    gradeColor,
    verdictZh,
    verdictEn
  };
}

/**
 * Canvas Rendering Routine for CiM Visualization
 *
 * @param {HTMLCanvasElement} canvas
 * @param {Object} metrics
 * @param {'crossbar_heatmap' | 'energy_accuracy_tradeoff'} [mode='crossbar_heatmap']
 */
export function drawCimMacCanvas(canvas, metrics, mode = 'crossbar_heatmap') {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const isZh = (window.HubLanguage?.get() || document.documentElement.lang || 'en').startsWith('zh');

  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const width = canvas.clientWidth || 420;
  const height = canvas.clientHeight || 180;

  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.scale(dpr, dpr);

  ctx.clearRect(0, 0, width, height);
  // Background - Surgical Light Mode (Rule 0003)
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#f8fafc');
  bgGrad.addColorStop(1, '#f1f5f9');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, width - 1, height - 1);

  if (mode === 'crossbar_heatmap') {
    // Mode 1: 16x16 Crossbar Heatmap with IR-Drop Degradation Gradient
    const gridCols = 16;
    const gridRows = 16;
    const paddingLeft = 40;
    ctx.font = '600 10.5px IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace';
    const titleParts = isZh ? ['模型壓降示意', '（16×16）'] : ['ILLUSTRATIVE IR-DROP', 'MAP (16×16)'];
    const title = titleParts.join(isZh ? '' : ' ');
    const titleLines = ctx.measureText(title).width <= width - 16 ? [title] : titleParts;
    const paddingTop = titleLines.length > 1 ? 36 : 25;
    const gridWidth = width - 110;
    const gridHeight = height - paddingTop - 29;
    const cellW = gridWidth / gridCols;
    const cellH = gridHeight / gridRows;

    // Title / Kicker
    ctx.fillStyle = '#0284c7';
    ctx.font = '600 10.5px IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace';
    titleLines.forEach((line, index) => ctx.fillText(line, 8, 14 + index * 12));

    for (let r = 0; r < gridRows; r++) {
      for (let c = 0; c < gridCols; c++) {
        // Distance from driver at (0, 0)
        const distRatio = (r + c) / (gridRows + gridCols - 2);
        const irDropLocalPct = distRatio * (metrics.worstCaseIrDropPct / 100.0);

        // Color ramp from cyan/emerald (#0284c7) to degraded orange/red (#ef4444)
        const red = Math.round(14 + irDropLocalPct * 220);
        const green = Math.round(165 - irDropLocalPct * 110);
        const blue = Math.round(233 - irDropLocalPct * 160);

        ctx.fillStyle = `rgb(${red}, ${Math.max(20, green)}, ${Math.max(20, blue)})`;
        ctx.fillRect(paddingLeft + c * cellW + 1, paddingTop + r * cellH + 1, cellW - 2, cellH - 2);
      }
    }

    // Draw Column Current Integrator Bars at the bottom
    ctx.fillStyle = '#059669';
    for (let c = 0; c < gridCols; c++) {
      const colDist = c / (gridCols - 1);
      const colDrop = colDist * (metrics.worstCaseIrDropPct / 100.0);
      const barH = Math.max(3, (1.0 - colDrop) * 12);
      ctx.fillRect(paddingLeft + c * cellW + 1, paddingTop + gridHeight + 2, cellW - 2, barH);
    }

    // Legend card on the right side
    const legendCardW = 68;
    const legendCardH = 88;
    const legendCardX = width - legendCardW - 4;
    const legendCardY = paddingTop;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(legendCardX, legendCardY, legendCardW, legendCardH, 4);
    else ctx.rect(legendCardX, legendCardY, legendCardW, legendCardH);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#475569';
    ctx.font = '500 9px IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace';
    ctx.fillText('V_bias: 0.8V', legendCardX + 5, legendCardY + 12);
    ctx.fillText(chartText('Max IR-Drop:', '最大 IR-Drop'), legendCardX + 5, legendCardY + 30);
    ctx.fillStyle = metrics.gradeColor;
    ctx.font = '700 10.5px IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace';
    ctx.fillText(`${metrics.worstCaseIrDropPct.toFixed(1)}%`, legendCardX + 5, legendCardY + 44);

    ctx.fillStyle = '#0284c7';
    ctx.font = '500 9px IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace';
    ctx.fillText(chartText('Array SNR:', '陣列 SNR'), legendCardX + 5, legendCardY + 62);
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 10.5px IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace';
    ctx.fillText(`${metrics.effectiveSnrDb.toFixed(1)} dB`, legendCardX + 5, legendCardY + 76);

    ctx.fillStyle = '#475569';
    ctx.font = '500 8.5px IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace';
    wrapChartText(ctx, chartText('Row Driver →', '列驅動 →'), paddingLeft - 6).forEach((line, i) => ctx.fillText(line, 2, paddingTop + 20 + i * 11));
    ctx.fillText(chartText('Col ADC ↓', '行 ADC ↓'), paddingLeft, height - 4);

  } else {
    // Mode 2: Energy Efficiency (TOPS/W) vs Accuracy Retention Curve
    const padX = 45;
    ctx.font = '600 10.5px IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace';
    const titleParts = isZh ? ['公式映射百分比與能效估算', '（線阻掃描）'] : ['MODEL % / TOPS/W', '(WIRE SWEEP)'];
    const title = titleParts.join(isZh ? '' : ' ');
    const titleLines = ctx.measureText(title).width <= width - 16 ? [title] : titleParts;
    const padY = titleLines.length > 1 ? 36 : 25;
    const plotW = width - 65;
    const plotH = height - padY - 30;

    ctx.fillStyle = '#059669';
    titleLines.forEach((line, index) => ctx.fillText(line, 8, 14 + index * 12));

    // Axes
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padX, padY);
    ctx.lineTo(padX, padY + plotH);
    ctx.lineTo(padX + plotW, padY + plotH);
    ctx.stroke();

    // Grid lines & labels
    ctx.fillStyle = '#475569';
    ctx.font = '500 8.5px IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace';
    ctx.fillText('100%', padX - 28, padY + 6);
    ctx.fillText('80%', padX - 24, padY + plotH * 0.4);
    ctx.fillText('60%', padX - 24, padY + plotH * 0.8);
    ctx.fillText('1 TOPS/W', padX, padY + plotH + 14);
    ctx.fillText('50', padX + plotW * 0.45, padY + plotH + 14);
    ctx.fillText('150 TOPS/W', padX + plotW - 40, padY + plotH + 14);

    // Plot simulated curve across varying wire resistance
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 2;
    ctx.beginPath();

    const maxEff = 150.0;
    for (let i = 0; i <= 50; i++) {
      const testR = 0.2 + (i / 50) * 8.0;
      const sim = calculateCimMacMetrics({
        presetKey: metrics.preset.id,
        mediaKey: metrics.media.id,
        wireResistanceOhm: testR,
        adcResolutionBits: metrics.adcBits,
        driftTimeHours: metrics.driftHours
      });

      const eff = Math.min(maxEff, sim.energyEfficiencyTopsPerWatt);
      const x = padX + (eff / maxEff) * plotW;
      const y = padY + plotH - ((sim.retainedAccuracyPct - 40.0) / 60.0) * plotH;

      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Current operating point dot
    const curEff = Math.min(maxEff, metrics.energyEfficiencyTopsPerWatt);
    const curX = padX + (curEff / maxEff) * plotW;
    const curY = padY + plotH - ((metrics.retainedAccuracyPct - 40.0) / 60.0) * plotH;

    ctx.fillStyle = metrics.gradeColor;
    ctx.beginPath();
    ctx.arc(curX, curY, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Operating point label backdrop badge to prevent overlap with curve
    const opLabel = isZh ? `估算 ${metrics.energyEfficiencyTopsPerWatt.toFixed(1)} T/W (${metrics.retainedAccuracyPct.toFixed(1)}%)` : `Estimate: ${metrics.energyEfficiencyTopsPerWatt.toFixed(1)} T/W (${metrics.retainedAccuracyPct.toFixed(1)}%)`;
    ctx.font = '600 9.5px IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace';
    const opTextW = ctx.measureText(opLabel).width;
    const opBadgeX = Math.min(width - opTextW - 14, curX + 6);
    const opBadgeY = Math.max(padY + 4, curY - 18);

    ctx.fillStyle = 'rgba(8, 19, 30, 0.90)';
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.85)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(opBadgeX - 4, opBadgeY - 10, opTextW + 8, 16, 3);
    else ctx.rect(opBadgeX - 4, opBadgeY - 10, opTextW + 8, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.fillText(opLabel, opBadgeX, opBadgeY + 2);
  }
}

/**
 * Interactive Workbench Initializer for CiM Neuromorphic MAC Simulator
 */
export function initCimMacSimulator() {
  const root = document.getElementById('cim-neuromorphic-simulator-root');
  if (!root) return;

  const presetSelect = document.getElementById('cim-preset-select');
  const mediaSelect = document.getElementById('cim-media-select');
  const wireSlider = document.getElementById('cim-wire-slider');
  const adcSlider = document.getElementById('cim-adc-slider');
  const driftSlider = document.getElementById('cim-drift-slider');

  const wireVal = document.getElementById('cim-wire-val');
  const adcVal = document.getElementById('cim-adc-val');
  const driftVal = document.getElementById('cim-drift-val');

  const outEnergy = document.getElementById('cim-out-energy');
  const outThroughput = document.getElementById('cim-out-throughput');
  const outSnr = document.getElementById('cim-out-snr');
  const outIrDrop = document.getElementById('cim-out-irdrop');
  const outAccuracy = document.getElementById('cim-out-accuracy');
  const outRating = document.getElementById('cim-out-rating');
  const outVerdict = document.getElementById('cim-out-verdict');

  const canvas = document.getElementById('cim-neuro-mac-canvas');
  const btnModeHeatmap = document.getElementById('cim-mode-heatmap');
  const btnModeTradeoff = document.getElementById('cim-mode-tradeoff');

  let activeMode = 'crossbar_heatmap';

  function readConfig() {
    return {
      presetKey: presetSelect ? presetSelect.value : 'edge_keyword_spotting_kws',
      mediaKey: mediaSelect ? mediaSelect.value : 'analog_reram_crossbar',
      wireResistanceOhm: wireSlider ? parseFloat(wireSlider.value) : 1.5,
      adcResolutionBits: adcSlider ? parseInt(adcSlider.value, 10) : 6,
      driftTimeHours: driftSlider ? parseFloat(driftSlider.value) : 1000.0
    };
  }

  function update() {
    const config = readConfig();
    if (wireVal && wireSlider) wireVal.textContent = parseFloat(wireSlider.value).toFixed(1) + ' Ω/cell';
    if (adcVal && adcSlider) adcVal.textContent = adcSlider.value + ' Bits';
    if (driftVal && driftSlider) driftVal.textContent = parseInt(driftSlider.value, 10).toLocaleString() + ' Hours';

    const metrics = calculateCimMacMetrics(config);

    if (outEnergy) outEnergy.textContent = metrics.energyEfficiencyTopsPerWatt.toFixed(1) + ' TOPS/W';
    if (outThroughput) outThroughput.textContent = metrics.throughputTops.toFixed(2) + ' TOPS';
    if (outSnr) outSnr.textContent = metrics.effectiveSnrDb.toFixed(1) + ' dB';
    if (outIrDrop) {
      outIrDrop.textContent = metrics.worstCaseIrDropMv.toFixed(1) + ' mV (' + metrics.worstCaseIrDropPct.toFixed(1) + '%)';
      outIrDrop.style.color = metrics.worstCaseIrDropPct < 15 ? '#047857' : (metrics.worstCaseIrDropPct < 25 ? '#b45309' : '#dc2626');
    }
    if (outAccuracy) {
      outAccuracy.textContent = metrics.retainedAccuracyPct.toFixed(1) + '%';
      outAccuracy.style.color = metrics.retainedAccuracyPct > 85 ? '#047857' : (metrics.retainedAccuracyPct > 70 ? '#b45309' : '#dc2626');
    }
    if (outRating) {
      outRating.innerHTML = `<span data-lang="zh">${metrics.ratingZh}</span><span data-lang="en">${metrics.ratingEn}</span>`;
      outRating.style.color = metrics.gradeColor;
    }

    if (outVerdict) {
      outVerdict.innerHTML = `
        <span data-lang="zh">${metrics.verdictZh}</span>
        <span data-lang="en">${metrics.verdictEn}</span>
      `;
    }

    if (canvas) {
      drawCimMacCanvas(canvas, metrics, activeMode);
    }

    // 複製狀態獨立呈現，不改動模型數值。
    syncMetricCopy([outEnergy, outThroughput, outSnr, outIrDrop, outAccuracy]);
    const exportControl = root.querySelector('#cim-neuromorphic-export-csv-btn');
    if (exportControl) {
      const isZh = (window.HubLanguage?.get() || document.documentElement.lang || 'en').startsWith('zh');
      exportControl.textContent = isZh ? '📥 匯出線阻與 ADC 掃描 CSV' : '📥 Export Wire Resistance / ADC Sweep CSV';
      exportControl.setAttribute('aria-label', isZh ? '依目前架構、介質與漂移時間，匯出四種線阻與三種 ADC 解析度的 CSV 掃描' : 'Export four wire resistances and three ADC resolutions using the current architecture, medium and drift time');
    }
  }

  // Export CSV Action for Neuromorphic CiM MAC Simulator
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

  const presetContainer = presetSelect?.parentNode;
  if (presetContainer && !presetContainer.querySelector('#cim-neuromorphic-export-csv-btn')) {
    const exportBtn = document.createElement('button');
    exportBtn.id = 'cim-neuromorphic-export-csv-btn';
    exportBtn.type = 'button';
    exportBtn.style.cssText = 'margin-top: 6px; padding: 4px 10px; font-size: 12px; font-weight: 600; border-radius: 4px; border: 1px solid #0284c7; background: #f0f9ff; color: #0284c7; cursor: pointer;';
    const isZhLang = (window.HubLanguage?.get() || document.documentElement.lang || 'en').startsWith('zh');
    exportBtn.textContent = isZhLang ? '📥 匯出線阻與 ADC 掃描 CSV' : '📥 Export Wire Resistance / ADC Sweep CSV';
    exportBtn.setAttribute('aria-label', isZhLang ? '依目前架構、介質與漂移時間，匯出四種線阻與三種 ADC 解析度的 CSV 掃描' : 'Export four wire resistances and three ADC resolutions using the current architecture, medium and drift time');
    exportBtn.addEventListener('click', () => {
      const config = readConfig();
      let csv = '預設,介質,線阻_Ohm,ADC_位元,漂移時間_小時,吞吐量_TOPS,能效_TOPS每W,最差壓降_mV,精度保留率_pct\n';
      const testWires = [0.5, 1.5, 3.0, 5.0];
      const testAdcs = [4, 6, 8];
      for (const w of testWires) {
        for (const a of testAdcs) {
          const res = calculateCimMacMetrics({...config, wireResistanceOhm: w, adcResolutionBits: a});
          csv += `${res.preset.id},${res.media.id},${res.rWire},${res.adcBits},${res.driftHours},${res.throughputTops.toFixed(2)},${res.energyEfficiencyTopsPerWatt.toFixed(2)},${res.worstCaseIrDropMv.toFixed(2)},${res.retainedAccuracyPct.toFixed(2)}\n`;
        }
      }
      downloadCsv(`CiM_線阻與ADC掃描_${config.presetKey}_${config.mediaKey}_漂移${config.driftTimeHours}小時.csv`, csv);
    });
    presetContainer.appendChild(exportBtn);
  }

  function syncCimModeBtnStyles() {
    if (btnModeHeatmap && btnModeTradeoff) {
      const isHeatmap = activeMode === 'crossbar_heatmap';
      btnModeHeatmap.style.background = isHeatmap ? '#0284c7' : '#f1f5f9';
      btnModeHeatmap.style.color = isHeatmap ? '#ffffff' : '#475569';
      btnModeHeatmap.style.borderColor = isHeatmap ? '#0284c7' : '#cbd5e1';
      btnModeHeatmap.setAttribute('aria-pressed', isHeatmap ? 'true' : 'false');

      btnModeTradeoff.style.background = !isHeatmap ? '#0284c7' : '#f1f5f9';
      btnModeTradeoff.style.color = !isHeatmap ? '#ffffff' : '#475569';
      btnModeTradeoff.style.borderColor = !isHeatmap ? '#0284c7' : '#cbd5e1';
      btnModeTradeoff.setAttribute('aria-pressed', !isHeatmap ? 'true' : 'false');
    }
  }

  if (presetSelect) presetSelect.addEventListener('change', update);
  if (mediaSelect) mediaSelect.addEventListener('change', update);
  if (wireSlider) wireSlider.addEventListener('input', update);
  if (adcSlider) adcSlider.addEventListener('input', update);
  if (driftSlider) driftSlider.addEventListener('input', update);

  if (btnModeHeatmap) {
    btnModeHeatmap.addEventListener('click', () => {
      activeMode = 'crossbar_heatmap';
      btnModeHeatmap.classList.add('active');
      if (btnModeTradeoff) btnModeTradeoff.classList.remove('active');
      syncCimModeBtnStyles();
      update();
    });
  }

  if (btnModeTradeoff) {
    btnModeTradeoff.addEventListener('click', () => {
      activeMode = 'energy_accuracy_tradeoff';
      btnModeTradeoff.classList.add('active');
      if (btnModeHeatmap) btnModeHeatmap.classList.remove('active');
      syncCimModeBtnStyles();
      update();
    });
  }

  syncCimModeBtnStyles();

  if (typeof window !== 'undefined') {
    window.addEventListener('resize', () => {
      if (canvas) update();
    });
    window.addEventListener('hub:language-change', () => {
      if (canvas) update();
    });
  }

  update();
}

if (typeof window !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCimMacSimulator);
  } else {
    initCimMacSimulator();
  }
}
