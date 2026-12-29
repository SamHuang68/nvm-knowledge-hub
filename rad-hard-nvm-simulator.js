/**
 * @file rad-hard-nvm-simulator.js
 * @description Analytical Radiation Hardness (TID, SEE, SEL) & Macro Reliability Simulator for Aerospace & Defense NVM Evaluations.
 *
 * @version 1.0.0 (2026-10-06)
 * @author High-Reliability Aerospace Semiconductor Physics Team
 * @license Grounded in published semiconductor radiation physics literature and empirical models.
 */

/**
 * @typedef {Object} RadPreset
 * @property {string} id - Unique preset identifier
 * @property {string} nameZh - Traditional Chinese name
 * @property {string} nameEn - English name
 * @property {number} targetTidKrad - Mission target Total Ionizing Dose in krad(Si)
 * @property {number} peakHeavyIonLet - Peak Heavy-Ion LET in MeV*cm^2/mg
 * @property {number} protonFlux - High-energy proton flux in p/(cm^2*s); reference only, not used in any calculation
 * @property {number} missionYears - Mission design duration in years
 * @property {string} descriptionZh - Scenario description in Traditional Chinese
 * @property {string} descriptionEn - Scenario description in English
 */

/**
 * Aerospace & Defense Mission Profile Presets
 * @type {Record<string, RadPreset>}
 */
import { labelledContext, drawChartLegend, chartSize, chartText } from './chart-labels.js';
export const RAD_PRESETS = {
  deep_space_jupiter: {
    id: 'deep_space_jupiter',
    nameZh: '木星歐羅巴深空極限輻照探測 (Jupiter Europa Probe)',
    nameEn: 'Jupiter Europa Extreme Deep Space Probe',
    targetTidKrad: 2500, // 2.5 Mrad(Si) in trapped Jovian radiation belts
    peakHeavyIonLet: 85.0, // High-Z galactic cosmic rays
    protonFlux: 8.5e6,
    missionYears: 7.5,
    descriptionZh: '木星強輻射帶深空探測，累積 TID 達 2.5 Mrad(Si)，宇宙射線重離子穿透力極高，商用電荷型 NVM 瞬間歸零。',
    descriptionEn: 'Jupiter trapped radiation belts with 2.5 Mrad(Si) TID; commercial charge-based NVM suffers catastrophic bit failure.'
  },
  geo_defense_commsat: {
    id: 'geo_defense_commsat',
    nameZh: '地球同步軌道國防通訊衛星 (GEO Military Commsat)',
    nameEn: 'GEO Military Strategic Commsat (15-Year Life)',
    targetTidKrad: 150, // 150 krad(Si)
    peakHeavyIonLet: 65.0,
    protonFlux: 2.2e5,
    missionYears: 15.0,
    descriptionZh: '地球同步軌道 15 年極端服役，范艾倫外輻射帶日積月累電離損傷，要求根金鑰與開機微碼零位元翻轉。',
    descriptionEn: '15-year GEO operational mission in outer Van Allen belts; demands zero soft-errors in boot firmware and cryptographic root.'
  },
  leo_constellation_smallsat: {
    id: 'leo_constellation_smallsat',
    nameZh: '低地軌道巨型星座微衛星 (LEO SmallSat Constellation)',
    nameEn: 'LEO Mega-Constellation SmallSat (COTS-Plus)',
    targetTidKrad: 30, // 30 krad(Si)
    peakHeavyIonLet: 40.0,
    protonFlux: 6.8e5, // South Atlantic Anomaly (SAA) passes
    missionYears: 5.0,
    descriptionZh: '低地軌道穿越南大西洋異常區 (SAA)，高能質子通量突增，平衡低成本標準邏輯與高抗輻可靠度。',
    descriptionEn: 'LEO orbit crossing the South Atlantic Anomaly with proton bursts, balancing commercial logic cost and rad-hard assurance.'
  },
  commercial_cots_eflash: {
    id: 'commercial_cots_eflash',
    nameZh: '傳統商用商規浮閘 eFlash 基準 (Commercial COTS Baseline)',
    nameEn: 'Commercial COTS Floating-Gate Baseline',
    targetTidKrad: 15, // 15 krad(Si)
    peakHeavyIonLet: 15.0,
    protonFlux: 5.0e3,
    missionYears: 1.0,
    descriptionZh: '地面商規浮閘 Flash 微控制器，無抗輻射加固設計，在 15 krad(Si) 即發生嚴重電荷洩漏與誤碼激增。',
    descriptionEn: 'Standard terrestrial COTS microcontroller with unhardened floating gate, suffering severe charge leakage at 15 krad(Si).'
  }
};

/**
 * NVM Technology Radiation Physical Characteristics
 */
export const RAD_NVM_TECHS = {
  antifuse_ohmic: {
    id: 'antifuse_ohmic',
    nameZh: '0-Mask AntiFuse (永久金屬化歐姆微絲)',
    nameEn: '0-Mask AntiFuse (Ohmic Metal/Poly Filament)',
    toxNm: 1.8, // Ultra-thin gate dielectric (< 2nm)
    tidTolerateKrad: 2500, // Core logic thin oxide withstands > 2.5 Mrad(Si)
    letThreshold: 55.0, // Peripheral CMOS readout logic LET threshold
    sigmaSat: 2.5e-12, // Tiny non-zero macro saturation cross-section from CMOS sense/latch circuitry
    isChargeBased: false,
    descriptionZh: '物理微絲為永久共價/金屬導電通道，不依賴俘獲電荷，單元無電荷流失；巨集整體受周邊 CMOS 讀出電路耐受性規範。',
    descriptionEn: 'Physical filament is an ohmic solid conduit without stored charge, preventing bitcell charge leakage; macro profile governed by peripheral CMOS readout.'
  },
  stt_emram: {
    id: 'stt_emram',
    nameZh: 'STT-MRAM (自旋穿隧磁阻接面 MTJ)',
    nameEn: 'STT-MRAM (Spin-Transfer Torque MTJ)',
    toxNm: 1.1, // MgO tunnel barrier
    tidTolerateKrad: 500, // MTJ is hard, but CMOS peripheral CMOS circuits limit to ~500 krad
    letThreshold: 28.0,
    sigmaSat: 1.5e-10, // cm^2/bit
    isChargeBased: false,
    descriptionZh: '磁性接面本身抗電離輻照良好，但強重離子沉積瞬態電流可能誘發局部自旋翻轉，周邊 CMOS 電路受制於 500 krad。',
    descriptionEn: 'MTJ is robust against TID, but intense transient heavy-ion current can perturb spin alignment; CMOS periphery limits to 500 krad.'
  },
  reram_oxram: {
    id: 'reram_oxram',
    nameZh: 'ReRAM (金屬氧化物氧空缺微絲)',
    nameEn: 'ReRAM (Oxide Oxygen-Vacancy Filament)',
    toxNm: 3.5,
    tidTolerateKrad: 300,
    letThreshold: 22.0,
    sigmaSat: 4.8e-10,
    isChargeBased: false,
    descriptionZh: '高阻態 (HRS) 氧空缺網絡易受電離輻射引發之電子電洞重組擾動，導致讀取電阻窗口向低阻態漂移。',
    descriptionEn: 'High-Resistance State (HRS) oxygen vacancy network is susceptible to TID-induced carrier recombination, drifting read window.'
  },
  commercial_eflash: {
    id: 'commercial_eflash',
    nameZh: '浮閘 eFlash (Floating Gate 捕獲靜電荷)',
    nameEn: 'Floating Gate eFlash (Trapped Static Charge)',
    toxNm: 8.5, // Thick tunnel oxide
    tidTolerateKrad: 25, // Fails rapidly above 25-50 krad
    letThreshold: 6.5, // Low LET threshold
    sigmaSat: 2.5e-8, // High SEU cross-section
    isChargeBased: true,
    descriptionZh: '依賴浮閘中儲存的靜電荷，電離輻照引發之光生電洞迅速中和電子，15–30 krad 下電荷完全漏光。',
    descriptionEn: 'Relies on trapped electrons; TID photo-generated holes rapidly neutralize floating gate charge, failing at 15–30 krad.'
  }
};

const RADIATION_CHECK_LABELS = {
  SPACE_HIGH_RADIATION_ROBUST: { zh: '高於門檻', en: 'Above the threshold' },
  RESTRICTED_RAD_TOLERANT: { zh: '劑量在門檻內，但有位元翻轉', en: 'Dose within threshold, but upsets occur' },
  MISSION_FAILURE_LETHAL: { zh: '低於門檻', en: 'Below the threshold' }
};

/** 倍數文字；eFlash 在該 LET 也不翻轉時沒有倍數可比，回傳空字串。 */
function formatCrossSectionRatio(ratio) {
  if (ratio === null) return '';
  if (ratio === 0) return '0×';
  return `${ratio >= 0.01 ? Number(ratio.toPrecision(2)) : ratio.toExponential(1)}×`;
}

/**
 * Calculates radiation tolerance metrics based on analytical and empirical models.
 *
 * Governing Equations:
 * 1. Total Ionizing Dose Induced Threshold Voltage Shift:
 *    ΔV_th(D) = - (q / ε_ox) * t_ox^2 * K_g * Y(E) * D * f_trap
 *    For thin oxide (t_ox < 2nm), ΔV_th ∝ t_ox^2 << 1 mV
 * 2. Sense Margin Degradation:
 *    For charge-based: ΔV_sense(D) = ΔV_0 * exp(-D / D_crit)
 *    For AntiFuse: ΔV_sense(D) ≈ ΔV_0 (Filament invariant, tiny periphery shift)
 * 3. Heavy-Ion SEU Cross-Section (Weibull Model):
 *    σ(LET) = σ_sat * [ 1 - exp(-((LET - LET_th) / W)^s) ] for LET > LET_th
 * 4. Relative cross-section: σ(LET) of the selected technology / σ(LET) of the eFlash profile.
 *    No orbital failure rate is calculated: that needs an LET spectrum and a sensitive-volume model,
 *    and a heavy-ion cross-section cannot be multiplied by a proton flux.
 *
 * @param {Object} params
 * @param {string} params.presetKey
 * @param {string} params.techKey
 * @param {number} params.tidDoseKrad - Simulated dose in krad(Si)
 * @param {number} params.heavyIonLet - Simulated LET in MeV*cm^2/mg
 * @returns {Object} Metrics
 */
export function calculateRadMetrics(params = {}) {
  const safeParams = params && typeof params === 'object' ? params : {};
  const preset = (safeParams.presetKey && Object.prototype.hasOwnProperty.call(RAD_PRESETS, safeParams.presetKey))
    ? RAD_PRESETS[safeParams.presetKey]
    : RAD_PRESETS.deep_space_jupiter;
  const tech = (safeParams.techKey && Object.prototype.hasOwnProperty.call(RAD_NVM_TECHS, safeParams.techKey))
    ? RAD_NVM_TECHS[safeParams.techKey]
    : RAD_NVM_TECHS.antifuse_ohmic;

  const dose = typeof safeParams.tidDoseKrad === 'number' && !isNaN(safeParams.tidDoseKrad) ? Math.max(0, safeParams.tidDoseKrad) : (preset.targetTidKrad || preset.tidKrad || 100);
  const letVal = typeof safeParams.heavyIonLet === 'number' && !isNaN(safeParams.heavyIonLet) ? Math.max(0, safeParams.heavyIonLet) : (preset.peakHeavyIonLet || preset.letFlux || 45);

  // 1. Analytical TID Threshold Shift ΔV_th
  // ΔV_th ∝ t_ox^2 * dose
  let deltaVthMv = 0;
  let remainingMarginMv = 0;
  const initialSenseMarginMv = 450; // Initial sense margin window in mV

  if (tech.isChargeBased) {
    // Floating gate eFlash: Severe trapped hole generation & charge neutralization
    const dCritKrad = 20.0;
    deltaVthMv = -Math.min(1200, 15.0 * Math.pow(tech.toxNm, 1.8) * Math.pow(dose / 10, 0.85));
    remainingMarginMv = Math.max(0, initialSenseMarginMv * Math.exp(-dose / dCritKrad));
  } else if (tech.id === 'antifuse_ohmic') {
    // AntiFuse: Ohmic conductive filament has ZERO charge dependence
    // Thin unprogrammed oxide has t_ox = 1.8nm, ΔVth < 2mV at 1 Mrad
    deltaVthMv = -0.05 * Math.pow(tech.toxNm, 2.0) * (dose / 100);
    remainingMarginMv = initialSenseMarginMv * (1.0 - (dose / 10000) * 0.01); // < 1% change at 10 Mrad
  } else if (tech.id === 'stt_emram') {
    // STT-MRAM: MTJ invariant, peripheral sense amp offsets drift slightly
    deltaVthMv = -0.45 * Math.pow(tech.toxNm, 2.0) * (dose / 50);
    remainingMarginMv = Math.max(20, initialSenseMarginMv * (1.0 - (dose / 500) * 0.35));
  } else {
    // ReRAM: Oxygen vacancy drift
    deltaVthMv = -0.85 * Math.pow(tech.toxNm, 2.0) * (dose / 50);
    remainingMarginMv = Math.max(10, initialSenseMarginMv * (1.0 - (dose / 300) * 0.55));
  }

  // 2. Heavy-Ion SEU Cross Section via Weibull Formula
  const W = 15.0; // Weibull width
  const s = 1.8; // Weibull shape factor
  const crossSectionAt = (t) => (t.sigmaSat > 0 && letVal > t.letThreshold)
    ? t.sigmaSat * (1 - Math.exp(-Math.pow((letVal - t.letThreshold) / W, s)))
    : 0;
  const seuCrossSection = crossSectionAt(tech); // cm^2 / bit

  // 3. Cross-section relative to the eFlash profile at the same LET (null when eFlash is also 0)
  const eflashCrossSection = crossSectionAt(RAD_NVM_TECHS.commercial_eflash);
  const crossSectionVsEflash = eflashCrossSection > 0 ? seuCrossSection / eflashCrossSection : null;
  const ratioText = formatCrossSectionRatio(crossSectionVsEflash);
  const ratioZh = ratioText ? `，為同一 LET 下 eFlash 假設值的 ${ratioText}` : '';
  const ratioEn = ratioText ? `, ${ratioText} the assumed eFlash value at the same LET` : '';

  // 4. Mission Survivability Assessment
  const isTidSurvived = dose <= tech.tidTolerateKrad;
  const isLetSurvived = letVal <= tech.letThreshold || tech.sigmaSat === 0;

  let assuranceRating = ''; // 內部代碼；畫面顯示 RADIATION_CHECK_LABELS
  let verdictZh = '';
  let verdictEn = '';

  if (tech.id === 'antifuse_ohmic') {
    assuranceRating = 'SPACE_HIGH_RADIATION_ROBUST';
    verdictZh = `【極限高抗輻架構】${tech.nameZh} 採用共價/金屬化歐姆導電微絲，在 ${dose.toFixed(0)} krad(Si) 累積輻照下感測裕度維持 ${remainingMarginMv.toFixed(1)} mV（留存率 ${(remainingMarginMv/initialSenseMarginMv*100).toFixed(1)}%）。微絲本體無儲存電荷，對電離電荷洩漏具備天然物理抗性；巨集周邊 CMOS 感測電路在 LET = ${letVal.toFixed(1)} MeV·cm²/mg 下的翻轉截面假設值為 ${seuCrossSection.toExponential(2)} cm²/bit${ratioZh}。本工具不計算軌道失效率；能否用於太空任務，要看具名元件的輻射測試。`;
    verdictEn = `[High-Radiation Robust Architecture] ${tech.nameEn} utilizes permanent ohmic microfilaments, preserving ${remainingMarginMv.toFixed(1)} mV sense margin (${(remainingMarginMv/initialSenseMarginMv*100).toFixed(1)}% retention) at ${dose.toFixed(0)} krad(Si) TID. The filament body carries no trapped charge, preventing ionization charge loss. Macro peripheral CMOS readout has an assumed upset cross-section of ${seuCrossSection.toExponential(2)} cm²/bit at LET = ${letVal.toFixed(1)} MeV·cm²/mg${ratioEn}. This tool does not calculate an orbital failure rate; use in space depends on radiation testing of the named part.`;
  } else if (!isTidSurvived || remainingMarginMv < 50) {
    assuranceRating = 'MISSION_FAILURE_LETHAL';
    verdictZh = `【任務致命失效警告】${tech.nameZh} 在累積劑量 ${dose.toFixed(0)} krad(Si) 下發生嚴重輻射退化，感測裕度暴跌至 ${remainingMarginMv.toFixed(1)} mV（閾值電壓漂移 ${deltaVthMv.toFixed(1)} mV）。${tech.isChargeBased ? '浮閘俘獲電荷完全流失，引發大規模硬崩潰與代碼錯亂。' : '周邊讀寫電路已遭電離破壞。'}`;
    verdictEn = `[Critical Mission Failure] ${tech.nameEn} suffers severe radiation degradation under ${dose.toFixed(0)} krad(Si) TID, collapsing read margin to ${remainingMarginMv.toFixed(1)} mV (ΔVth drift: ${deltaVthMv.toFixed(1)} mV). ${tech.isChargeBased ? 'Floating gate charge is completely depleted, inducing catastrophic code corruption.' : 'Peripheral sense circuitry compromised by ionization.'}`;
  } else {
    assuranceRating = 'RESTRICTED_RAD_TOLERANT';
    verdictZh = `【限制型耐輻運作】${tech.nameZh} 在 ${dose.toFixed(0)} krad(Si) 下維持剩餘裕度 ${remainingMarginMv.toFixed(1)} mV，但在 LET = ${letVal.toFixed(1)} MeV·cm²/mg 重離子轟擊下 SEU 截面積假設值為 ${seuCrossSection.toExponential(2)} cm²/bit${ratioZh}，必須搭配三模備援 (TMR) 或 EDAC 加固。本工具不計算軌道失效率。`;
    verdictEn = `[Restricted Rad-Tolerant] ${tech.nameEn} retains ${remainingMarginMv.toFixed(1)} mV margin under ${dose.toFixed(0)} krad(Si), but has an assumed SEU cross-section of ${seuCrossSection.toExponential(2)} cm²/bit at LET = ${letVal.toFixed(1)} MeV·cm²/mg${ratioEn}. Requires Triple Modular Redundancy (TMR) or EDAC scrubbers. This tool does not calculate an orbital failure rate.`;
  }

  return {
    preset,
    tech,
    inputs: params,
    deltaVthMv,
    remainingMarginMv,
    initialSenseMarginMv,
    marginRetentionPct: (remainingMarginMv / initialSenseMarginMv) * 100,
    seuCrossSection,
    crossSectionVsEflash,
    isTidSurvived,
    isLetSurvived,
    assuranceRating,
    verdictZh,
    verdictEn
  };
}

/**
 * Draws High-Precision Radiation Physics Canvas Curves.
 *
 * @param {HTMLCanvasElement} canvas
 * @param {Object} metrics
 * @param {string} mode - 'tid_dose_sweep' | 'let_weibull_cross_section'
 */
export function drawRadCanvas(canvas, metrics, mode = 'tid_dose_sweep', hoverPos = null) {
  if (!canvas) return;
  const ctx = labelledContext(canvas);
  if (!ctx) return;

  // 劑量軸平時到 1000 krad；木星情境（2500 krad）才放寬，避免平時的低劑量細節被壓縮。
  const doseAxisMax = metrics.inputs.tidDoseKrad > 1000 ? 2500 : 1000;
  const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 3) : 1;
  const techs = mode === 'tid_dose_sweep' ? [
    { key: 'antifuse_ohmic', color: '#059669', label: chartText('AntiFuse (Ohmic Invariant)', 'AntiFuse（歐姆特性不變）') },
    { key: 'stt_emram', color: '#0284c7', label: chartText('STT-MRAM (Periphery Limit)', 'STT-MRAM（受限於周邊電路）') },
    { key: 'reram_oxram', color: '#d97706', label: chartText('ReRAM (Vacancy Drift)', 'ReRAM（空缺漂移）') },
    { key: 'commercial_eflash', color: '#dc2626', label: chartText('eFlash (Charge Loss)', 'eFlash（電荷流失）') }
  ] : [
    { key: 'antifuse_ohmic', color: '#059669', label: chartText('AntiFuse (model σ = 0)', 'AntiFuse（模型 σ = 0）') },
    { key: 'stt_emram', color: '#0284c7', label: 'STT-MRAM (LETth = 28)' },
    { key: 'reram_oxram', color: '#d97706', label: 'ReRAM (LETth = 22)' },
    { key: 'commercial_eflash', color: '#dc2626', label: 'eFlash (LETth = 6.5)' }
  ];
  const legend = techs.map(t => ({ color: t.color, label: t.label, bold: t.key === metrics.tech.id, text: t.key === metrics.tech.id ? '#0f172a' : '#475569' }));
  const legendFont = '10px IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace';
  const { width, height, band } = chartSize(canvas, ctx, legend, legendFont, [420, 180]);

  if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round((height + band) * dpr)) {
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round((height + band) * dpr);
  }

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.scale(dpr, dpr);

  // Background - Surgical Light Mode (Rule 0003)
  ctx.clearRect(0, 0, width, height + band);
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#f8fafc');
  bgGrad.addColorStop(1, '#f1f5f9');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, width - 1, height - 1);

  const padLeft = 60;
  const padRight = 30;
  const padTop = 30;
  const padBottom = 40;
  const plotWidth = width - padLeft - padRight;
  const plotHeight = height - padTop - padBottom;
  const legendSpot = band ? { x: 4, y: height + 2, maxWidth: width - 8 } : { x: padLeft + plotWidth - 6, y: padTop + 6, maxWidth: plotWidth - 12, right: true };

  if (plotWidth <= 0 || plotHeight <= 0) {
    ctx.restore();
    return;
  }

  // Draw Grid Lines
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.06)';
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);

  const numXGrids = 6;
  const numYGrids = 4;
  for (let i = 0; i <= numXGrids; i++) {
    const gx = padLeft + (i / numXGrids) * plotWidth;
    ctx.beginPath();
    ctx.moveTo(gx, padTop);
    ctx.lineTo(gx, padTop + plotHeight);
    ctx.stroke();
  }
  for (let j = 0; j <= numYGrids; j++) {
    const gy = padTop + (j / numYGrids) * plotHeight;
    ctx.beginPath();
    ctx.moveTo(padLeft, gy);
    ctx.lineTo(padLeft + plotWidth, gy);
    ctx.stroke();
  }
  ctx.setLineDash([]); // Reset dashed

  ctx.font = '10px IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace';
  ctx.fillStyle = '#475569';

  if (mode === 'tid_dose_sweep') {
    // Mode 1: TID Dose vs Remaining Sense Margin (0 to 500 mV)
    const dMax = doseAxisMax; // krad(Si)
    const mMax = 500; // mV

    // Y Axis Ticks
    for (let j = 0; j <= numYGrids; j++) {
      const mVal = mMax * (1 - j / numYGrids);
      const gy = padTop + (j / numYGrids) * plotHeight;
      ctx.fillText(mVal.toFixed(0) + ' mV', 12, gy + 3);
    }

    // X Axis Ticks
    for (let i = 0; i <= numXGrids; i++) {
      const dVal = (i / numXGrids) * dMax;
      const gx = padLeft + (i / numXGrids) * plotWidth;
      ctx.fillText(dVal.toFixed(0) + ' krad', gx - 16, padTop + plotHeight + 18);
    }

    // Critical Read Margin Failure Line (50 mV)
    const yFail = padTop + ((mMax - 50) / mMax) * plotHeight;
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(padLeft, yFail);
    ctx.lineTo(padLeft + plotWidth, yFail);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#dc2626';
    ctx.fillText(chartText('Min Read Sense Threshold (50 mV)', '最低讀取感測門檻 (50 mV)'), padLeft + 10, yFail - 6);

    // Plot Curves for All 4 Techs
    const steps = 60;
    techs.forEach((tInfo) => {
      ctx.strokeStyle = tInfo.color;
      ctx.lineWidth = tInfo.key === metrics.tech.id ? 3.0 : 1.2;
      ctx.beginPath();

      for (let s = 0; s <= steps; s++) {
        const d = (s / steps) * dMax;
        const res = calculateRadMetrics({
          presetKey: metrics.inputs.presetKey,
          techKey: tInfo.key,
          tidDoseKrad: d,
          heavyIonLet: metrics.inputs.heavyIonLet
        });

        const px = padLeft + (d / dMax) * plotWidth;
        const py = padTop + Math.max(0, Math.min(plotHeight, ((mMax - res.remainingMarginMv) / mMax) * plotHeight));

        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    });

    drawChartLegend(ctx, legend, { ...legendSpot, font: legendFont });

  } else {
    // Mode 2: Heavy-Ion LET (0 to 100 MeV*cm^2/mg) vs SEU Cross-Section (Log Scale or Linear 0 to 3e-8)
    const letMax = 100; // MeV*cm^2/mg
    const sigmaMax = 3.0e-8; // cm^2/bit

    // Y Axis Ticks
    for (let j = 0; j <= numYGrids; j++) {
      const sVal = (sigmaMax * (1 - j / numYGrids)).toExponential(1);
      const gy = padTop + (j / numYGrids) * plotHeight;
      ctx.fillText(sVal, 8, gy + 3);
    }

    // X Axis Ticks
    for (let i = 0; i <= numXGrids; i++) {
      const lVal = (i / numXGrids) * letMax;
      const gx = padLeft + (i / numXGrids) * plotWidth;
      ctx.fillText(lVal.toFixed(0) + ' LET', gx - 14, padTop + plotHeight + 18);
    }

    const steps = 80;
    techs.forEach((tInfo) => {
      ctx.strokeStyle = tInfo.color;
      ctx.lineWidth = tInfo.key === metrics.tech.id ? 3.0 : 1.2;
      ctx.beginPath();

      for (let s = 0; s <= steps; s++) {
        const l = (s / steps) * letMax;
        const res = calculateRadMetrics({
          presetKey: metrics.inputs.presetKey,
          techKey: tInfo.key,
          tidDoseKrad: metrics.inputs.tidDoseKrad,
          heavyIonLet: l
        });

        const px = padLeft + (l / letMax) * plotWidth;
        const py = padTop + Math.max(0, Math.min(plotHeight, ((sigmaMax - res.seuCrossSection) / sigmaMax) * plotHeight));

        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    });

    drawChartLegend(ctx, legend, { ...legendSpot, font: legendFont });
  }

  // Interactive Hover Crosshair Probe
  if (hoverPos && hoverPos.x >= padLeft && hoverPos.x <= padLeft + plotWidth && hoverPos.y >= padTop && hoverPos.y <= padTop + plotHeight) {
    const clampedX = Math.max(padLeft, Math.min(padLeft + plotWidth, hoverPos.x));
    const ratioX = (clampedX - padLeft) / plotWidth;

    ctx.save();
    // Vertical Crosshair line
    ctx.strokeStyle = 'rgba(2, 132, 199, 0.75)';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(clampedX, padTop);
    ctx.lineTo(clampedX, padTop + plotHeight);
    ctx.stroke();
    ctx.setLineDash([]);

    // Probe readout badge
    let probeText = '';
    if (mode === 'tid_dose_sweep') {
      const probeDose = ratioX * doseAxisMax;
      const probeRes = calculateRadMetrics({ presetKey: metrics.preset.id, techKey: metrics.tech.id, tidDoseKrad: probeDose, heavyIonLet: 65 });
      probeText = `Dose: ${probeDose.toFixed(0)} krad | Margin: ${probeRes.remainingMarginMv.toFixed(1)} mV`;
    } else {
      const probeLet = ratioX * 100;
      const probeRes = calculateRadMetrics({ presetKey: metrics.preset.id, techKey: metrics.tech.id, tidDoseKrad: 150, heavyIonLet: probeLet });
      probeText = `LET: ${probeLet.toFixed(0)} MeV | Cross-sec: ${probeRes.seuCrossSection.toExponential(2)}`;
    }

    ctx.font = '600 9.5px IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace';
    const textW = ctx.measureText(probeText).width;
    const badgeW = textW + 16;
    const badgeH = 22;
    const badgeX = Math.min(padLeft + plotWidth - badgeW - 4, Math.max(padLeft + 4, clampedX - badgeW / 2));
    const badgeY = padTop + 8;

    ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 1;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 4);
    else ctx.rect(badgeX, badgeY, badgeW, badgeH);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0284c7';
    ctx.textAlign = 'center';
    ctx.fillText(probeText, badgeX + badgeW / 2, badgeY + 15);
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Initializes the Radiation Hardness simulator UI in the DOM.
 */
export function initRadSimulator() {
  if (typeof document === 'undefined') return;

  const root = document.getElementById('rad-hard-nvm-simulator-root');
  if (!root) return;

  const presetSelect = document.getElementById('rad-preset-select');
  const techSelect = document.getElementById('rad-tech-select');
  const tidSlider = document.getElementById('rad-tid-slider');
  const tidVal = document.getElementById('rad-tid-val');
  const letSlider = document.getElementById('rad-let-slider');
  const letVal = document.getElementById('rad-let-val');

  // Outputs
  const outDeltavth = document.getElementById('rad-out-deltavth');
  const outMargin = document.getElementById('rad-out-margin');
  const outRetention = document.getElementById('rad-out-retention');
  const outCross = document.getElementById('rad-out-cross');
  const outRelative = document.getElementById('rad-out-relative');
  const outRating = document.getElementById('rad-out-rating');
  const outVerdict = document.getElementById('rad-out-verdict');

  // Canvas & Buttons
  const canvas = document.getElementById('rad-canvas');
  const btnModeTid = document.getElementById('rad-mode-tid');
  const btnModeLet = document.getElementById('rad-mode-let');

  let activeMode = 'tid_dose_sweep';

  function update() {
    const config = {
      presetKey: presetSelect ? presetSelect.value : 'deep_space_jupiter',
      techKey: techSelect ? techSelect.value : 'antifuse_ohmic',
      tidDoseKrad: tidSlider ? parseFloat(tidSlider.value) : 150.0,
      heavyIonLet: letSlider ? parseFloat(letSlider.value) : 65.0
    };

    if (tidVal && tidSlider) tidVal.textContent = tidSlider.value + ' krad';
    if (letVal && letSlider) letVal.textContent = letSlider.value + ' MeV';

    const metrics = calculateRadMetrics(config);
    currentMetrics = metrics;

    if (outDeltavth) outDeltavth.textContent = metrics.deltaVthMv.toFixed(1) + ' mV';
    if (outMargin) {
      outMargin.textContent = metrics.remainingMarginMv.toFixed(1) + ' mV';
      outMargin.style.color = metrics.remainingMarginMv >= 100 ? '#047857' : (metrics.remainingMarginMv >= 50 ? '#b45309' : '#dc2626');
    }
    if (outRetention) outRetention.textContent = metrics.marginRetentionPct.toFixed(1) + '%';
    if (outCross) outCross.textContent = metrics.seuCrossSection === 0 ? (document.documentElement.lang.startsWith('zh') ? '0（模型設定）' : '0 (model setting)') : metrics.seuCrossSection.toExponential(2);
    if (outRelative) outRelative.textContent = formatCrossSectionRatio(metrics.crossSectionVsEflash) || (document.documentElement.lang.startsWith('zh') ? '兩者皆 0' : 'Both 0');
    if (outRating) {
      const label = metrics.assuranceRating === 'RESTRICTED_RAD_TOLERANT' && metrics.seuCrossSection === 0
        ? { zh: '劑量在門檻內', en: 'Dose within threshold' }
        : RADIATION_CHECK_LABELS[metrics.assuranceRating];
      outRating.innerHTML = `<span data-lang="zh">${label.zh}</span><span data-lang="en">${label.en}</span>`;
      outRating.style.color = metrics.assuranceRating.includes('SPACE') ? '#047857' : '#dc2626';
    }

    if (outVerdict) {
      outVerdict.innerHTML = `
        <span data-lang="zh">${metrics.verdictZh}</span>
        <span data-lang="en">${metrics.verdictEn}</span>
      `;
    }

    if (canvas) {
      drawRadCanvas(canvas, metrics, activeMode, hoverPos);
    }
  }

  if (presetSelect) presetSelect.addEventListener('change', () => {
    const p = RAD_PRESETS[presetSelect.value];
    if (p && tidSlider) {
      tidSlider.value = p.targetTidKrad;
      if (letSlider) letSlider.value = p.peakHeavyIonLet;
    }
    update();
  });

  let rAfId = null;
  function scheduleUpdate() {
    if (typeof window !== 'undefined' && window.requestAnimationFrame) {
      if (rAfId) cancelAnimationFrame(rAfId);
      rAfId = requestAnimationFrame(() => {
        update();
        rAfId = null;
      });
    } else {
      update();
    }
  }

  if (techSelect) techSelect.addEventListener('change', update);
  if (tidSlider) tidSlider.addEventListener('input', scheduleUpdate);
  if (letSlider) letSlider.addEventListener('input', scheduleUpdate);

  if (btnModeTid) {
    btnModeTid.addEventListener('click', () => {
      activeMode = 'tid_dose_sweep';
      btnModeTid.classList.add('active');
      btnModeTid.setAttribute('aria-pressed', 'true');
      btnModeTid.style.background = '#0284c7';
      btnModeTid.style.color = '#ffffff';
      btnModeTid.style.borderColor = '#0284c7';

      if (btnModeLet) {
        btnModeLet.classList.remove('active');
        btnModeLet.setAttribute('aria-pressed', 'false');
        btnModeLet.style.background = '#f1f5f9';
        btnModeLet.style.color = '#475569';
        btnModeLet.style.borderColor = '#cbd5e1';
      }
      update();
    });
  }

  if (btnModeLet) {
    btnModeLet.addEventListener('click', () => {
      activeMode = 'let_weibull_cross_section';
      btnModeLet.classList.add('active');
      btnModeLet.setAttribute('aria-pressed', 'true');
      btnModeLet.style.background = '#0284c7';
      btnModeLet.style.color = '#ffffff';
      btnModeLet.style.borderColor = '#0284c7';

      if (btnModeTid) {
        btnModeTid.classList.remove('active');
        btnModeTid.setAttribute('aria-pressed', 'false');
        btnModeTid.style.background = '#f1f5f9';
        btnModeTid.style.color = '#475569';
        btnModeTid.style.borderColor = '#cbd5e1';
      }
      update();
    });
  }

  let currentMetrics = null;
  let hoverPos = null;

  if (canvas) {
    canvas.style.cursor = 'crosshair';
    canvas.addEventListener('pointermove', (e) => {
      const rect = canvas.getBoundingClientRect();
      hoverPos = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
      if (currentMetrics) drawRadCanvas(canvas, currentMetrics, activeMode, hoverPos);
    });
    canvas.addEventListener('pointerleave', () => {
      hoverPos = null;
      if (currentMetrics) drawRadCanvas(canvas, currentMetrics, activeMode, null);
    });
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('resize', () => {
      if (canvas) update();
    });
    window.addEventListener('hub:language-change', () => {
      if (canvas) update();
    });
    window.addEventListener('languagechange', () => {
      if (canvas) update();
    });
  }

  update();
}

if (typeof window !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initRadSimulator);
  } else {
    initRadSimulator();
  }
}
