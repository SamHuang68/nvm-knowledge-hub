import { labelledContext, chartText, drawChartLegend } from './chart-labels.js';
import {syncMetricCopy} from './模型數值複製.js';
import {ANTIFUSE_RETENTION, antifuseRetentionYears, formatYears, THRESHOLD_LABELS} from './teaching-model-shared.js';

/**
 * @file cpo-siph-nvm-simulator.js
 * @description First-principles simulator for Co-Packaged Optics (CPO) and Silicon Photonics (SiPh)
 * optical engine calibration, micro-ring resonator (MRR) wavelength drift, laser self-heating thermal
 * crosstalk, and non-volatile optical weight/trim retention economics.
 * @version 1.0.0
 * @license MIT
 */

/**
 * @typedef {Object} CpoPreset
 * @property {string} id
 * @property {string} nameZh
 * @property {string} nameEn
 * @property {number} laserPowerMw - Optical power per channel (mW)
 * @property {number} channelCount - Number of optical WDM channels
 * @property {number} laserWallPlugEff - Laser wall-plug efficiency (0.10 - 0.35)
 * @property {number} asicThermalPowerW - ASIC thermal load in CPO substrate (W)
 * @property {number} thermalResistanceKPerW - Thermal cross-resistance from ELS/OE to NVM (K/W)
 * @property {string} descZh
 * @property {string} descEn
 */

/**
 * @typedef {Object} OpticalNvmTech
 * @property {string} id
 * @property {string} nameZh
 * @property {string} nameEn
 * @property {number} staticPowerMw - Static tuning power consumption (mW per channel)
 * @property {number} activationEnergyEv - Arrhenius thermal retention activation energy (eV)
 * @property {number} baseRetentionYears85C - Base retention years at 85°C (years)
 * @property {number} tuningResolutionBits - Trim resolution (bits)
 * @property {number} writeEndurance - Write cycle endurance
 * @property {string} trimMechanismZh
 * @property {string} trimMechanismEn
 */

/**
 * Standard CPO and Silicon Photonics system presets
 * @type {Record<string, CpoPreset>}
 */
export const CPO_SYSTEM_PRESETS = {
  hyperscale_cpo_51t: {
    id: 'hyperscale_cpo_51t',
    nameZh: '51.2T 超算交換機 CPO (TSMC COUPE 3D)',
    nameEn: '51.2T Switch CPO (TSMC COUPE 3D)',
    laserPowerMw: 100,
    channelCount: 64,
    laserWallPlugEff: 0.18,
    asicThermalPowerW: 800,
    thermalResistanceKPerW: 0.045,
    descZh: '3D 晶圓級光電共封裝 (COUPE)，64 通道 CW-WDM，ASIC 高功耗密集散熱環境。',
    descEn: '3D wafer-scale Co-Packaged Optics (COUPE) with 64-ch CW-WDM in dense 800W ASIC thermal environment.'
  },
  ai_accelerator_oio: {
    id: 'ai_accelerator_oio',
    nameZh: 'AI 加速器光學 I/O 小晶片 (2.5D CPO)',
    nameEn: 'AI Accelerator Optical I/O Chiplet (2.5D)',
    laserPowerMw: 60,
    channelCount: 32,
    laserWallPlugEff: 0.22,
    asicThermalPowerW: 450,
    thermalResistanceKPerW: 0.065,
    descZh: '2.5D 中介層光學小晶片，高頻寬晶片間光互連，雷射熱沉局部聚集。',
    descEn: '2.5D interposer optical chiplet for D2D optical interconnect with localized laser thermal concentration.'
  },
  external_laser_els: {
    id: 'external_laser_els',
    nameZh: '遠端雷射模組 (ELS-FP 外部雷射光纖耦合)',
    nameEn: 'External Laser Source (ELS-FP Fiber-Coupled)',
    laserPowerMw: 150,
    channelCount: 16,
    laserWallPlugEff: 0.20,
    asicThermalPowerW: 120,
    thermalResistanceKPerW: 0.020,
    descZh: '盲插式外部可插拔雷射模組 (ELS)，雷射發熱與主 PIC 實體隔離，熱串擾大幅降低。',
    descEn: 'Blind-mate External Laser Source (ELS-FP) module with thermal decoupling from primary PIC.'
  },
  neuromorphic_photonic_gemm: {
    id: 'neuromorphic_photonic_gemm',
    nameZh: '神經形態光子計算矩陣 (Photonic GEMM)',
    nameEn: 'Neuromorphic Photonic GEMM Engine',
    laserPowerMw: 40,
    channelCount: 128,
    laserWallPlugEff: 0.25,
    asicThermalPowerW: 250,
    thermalResistanceKPerW: 0.050,
    descZh: '超密集光學張量矩陣乘法器，微環權重陣列對溫度微漂移極度敏感。',
    descEn: 'Ultra-dense optical tensor matrix multiplier with micro-ring weights sensitive to micro-thermal drift.'
  }
};

/**
 * Optical trim & weighting non-volatile technology profiles
 * @type {Record<string, OpticalNvmTech>}
 */
export const OPTICAL_NVM_TECHS = {
  antifuse_zero_static: {
    id: 'antifuse_zero_static',
    nameZh: 'AntiFuse OTP (零待機靜態功耗波長校準鎖定)',
    nameEn: 'AntiFuse OTP (Zero-Static Laser Trim Lock)',
    staticPowerMw: 0.0,
    activationEnergyEv: ANTIFUSE_RETENTION.activationEnergyEv,
    baseRetentionYears85C: antifuseRetentionYears(85),
    tuningResolutionBits: 12,
    writeEndurance: 1,
    trimMechanismZh: '高溫金屬/矽化物導電微絲永久寫入，完全零靜態漏能，抗雷射高溫退化。',
    trimMechanismEn: 'Permanent silicided ohmic filament, zero static leakage, immune to laser thermal degradation.'
  },
  optical_pcm_gst: {
    id: 'optical_pcm_gst',
    nameZh: 'Optical PCM (波導整合 GSST 非揮發光相變權重)',
    nameEn: 'Optical PCM (Waveguide GSST Non-Volatile Weight)',
    staticPowerMw: 0.0,
    activationEnergyEv: 1.45,
    baseRetentionYears85C: 15.0,
    tuningResolutionBits: 8,
    writeEndurance: 100000,
    trimMechanismZh: '波導上方沉積非晶態/結晶態相變材料，直接調制光折射率與吸收率，零持續熱能。',
    trimMechanismEn: 'Waveguide-integrated amorphous/crystalline phase change, direct optical refractive tuning.'
  },
  active_thermal_heater: {
    id: 'active_thermal_heater',
    nameZh: '傳統主動式微加熱器 (TiN/NiCr Micro-Heater)',
    nameEn: 'Active Micro-Heater (TiN/NiCr Continuous Tuning)',
    isMemory: false, // 加熱器不存資料，沒有留存壽命
    staticPowerMw: 24.0,
    activationEnergyEv: 0.90,
    baseRetentionYears85C: 10.0,
    tuningResolutionBits: 16,
    writeEndurance: 1e9,
    trimMechanismZh: '傳統電阻加熱調諧：必須持續通電加熱以鎖定共振峰，產生巨大靜態熱功耗。',
    trimMechanismEn: 'Resistive micro-heater: requires continuous static heating power to hold resonance peak.'
  },
  reram_analog_trim: {
    id: 'reram_analog_trim',
    nameZh: 'BEOL ReRAM OxRAM (類比阻變連續偏壓微調)',
    nameEn: 'BEOL ReRAM OxRAM (Analog Conductance Trim)',
    staticPowerMw: 0.02,
    activationEnergyEv: 1.25,
    baseRetentionYears85C: 10.0,
    tuningResolutionBits: 6,
    writeEndurance: 1000000,
    trimMechanismZh: '後段金屬化氧化物導電微絲，多級阻值記憶，可重構但具熱擾動隨機漂移。',
    trimMechanismEn: 'Back-end metal oxide filament, multi-level analog states, reconfigurable with thermal drift.'
  }
};

/**
 * Constants for Silicon Photonics physical calculations
 */
export const SIPH_CONSTANTS = {
  LAMBDA_0_NM: 1310.0, // Center wavelength (nm)
  THERMO_OPTIC_DN_DT: 1.86e-4, // Silicon thermo-optic coefficient (1/K)
  GROUP_INDEX_NG: 4.10, // Silicon strip waveguide group index
  BOLTZMANN_EV: 8.617333262145e-5 // eV/K
};

/**
 * Calculate CPO optical engine, thermal crosstalk, and eNVM retention metrics
 * @param {Object} params
 * @param {string} params.presetId
 * @param {string} params.techId
 * @param {number} params.ambientTempC
 * @param {number} params.laserPowerMw
 * @param {number} params.channelCount
 * @returns {Object} Comprehensive calculation metrics
 */
export function calculateCpoSiphMetrics(params = {}) {
  const safeParams = params && typeof params === 'object' ? params : {};
  const pKey = typeof safeParams.presetId === 'string' ? safeParams.presetId : (typeof safeParams.presetKey === 'string' ? safeParams.presetKey : 'hyperscale_cpo_51t');
  const tKey = typeof safeParams.techId === 'string' ? safeParams.techId : (typeof safeParams.techKey === 'string' ? safeParams.techKey : 'antifuse_zero_static');
  const preset = Object.hasOwn(CPO_SYSTEM_PRESETS, pKey)
    ? CPO_SYSTEM_PRESETS[pKey]
    : CPO_SYSTEM_PRESETS.hyperscale_cpo_51t;
  const tech = Object.hasOwn(OPTICAL_NVM_TECHS, tKey)
    ? OPTICAL_NVM_TECHS[tKey]
    : OPTICAL_NVM_TECHS.antifuse_zero_static;

  const ambientTempC = Number.isFinite(Number(safeParams.ambientTempC)) ? Number(safeParams.ambientTempC) : (Number.isFinite(Number(safeParams.tempC)) ? Number(safeParams.tempC) : 45.0);
  const laserPowerMw = Number.isFinite(Number(safeParams.laserPowerMw)) ? Math.max(0.1, Number(safeParams.laserPowerMw)) : 100.0;
  const channelCount = Number.isFinite(Number(safeParams.channelCount)) ? Math.max(1, Math.round(Number(safeParams.channelCount))) : 64;

  // 1. Laser self-heating power calculation
  // Total optical power = channelCount * laserPowerMw (mW)
  const totalOpticalPowerMw = channelCount * laserPowerMw;
  const totalOpticalPowerW = totalOpticalPowerMw / 1000.0;
  // Electrical input power to laser = OpticalPower / WallPlugEfficiency
  const laserElectricalInputW = totalOpticalPowerW / preset.laserWallPlugEff;
  // Dissipated heat power by laser = ElectricalPower - OpticalPower
  const laserDissipatedHeatW = laserElectricalInputW - totalOpticalPowerW;

  // 2. Thermal coupling to eNVM / PIC junction
  // Combined heat flow into substrate
  const totalHeatLoadW = laserDissipatedHeatW + (preset.asicThermalPowerW * 0.15); // 15% local coupling
  const deltaT = totalHeatLoadW * preset.thermalResistanceKPerW;
  const junctionTempC = ambientTempC + deltaT;
  const junctionTempK = Math.max(1.0, junctionTempC + 273.15);
  const baseTempK = 85.0 + 273.15; // 85°C in Kelvin

  // 3. Silicon Micro-Ring Resonator (MRR) Wavelength Thermal Drift
  // Delta lambda_res = lambda_0 * (dn/dT / n_g) * deltaT (nm)
  const driftRateNmPerK = (SIPH_CONSTANTS.LAMBDA_0_NM * SIPH_CONSTANTS.THERMO_OPTIC_DN_DT) / SIPH_CONSTANTS.GROUP_INDEX_NG;
  const wavelengthDriftNm = driftRateNmPerK * deltaT;

  // 4. Static tuning power comparison
  // Traditional active heater power = channelCount * 24 mW
  const baselineHeaterPowerTotalW = (channelCount * 24.0) / 1000.0;
  // Non-volatile / tech static power = channelCount * tech.staticPowerMw
  const actualTechPowerTotalW = (channelCount * tech.staticPowerMw) / 1000.0;
  const savedTuningPowerW = Math.max(0, baselineHeaterPowerTotalW - actualTechPowerTotalW);
  const powerSavingsPercent = baselineHeaterPowerTotalW > 0
    ? (savedTuningPowerW / baselineHeaterPowerTotalW) * 100.0
    : 0.0;

  // 5. Arrhenius NVM Thermal Retention Degradation
  // AF = exp[ (Ea / k) * (1/T_base - 1/T_j) ]
  // Retention(T_j) = BaseRetention / AF
  const arrheniusExponent = (tech.activationEnergyEv / SIPH_CONSTANTS.BOLTZMANN_EV) * ((1.0 / baseTempK) - (1.0 / junctionTempK));
  const accelerationFactor = Math.exp(Math.max(-50, Math.min(50, arrheniusExponent)));
  const estimatedRetentionYears = tech.baseRetentionYears85C / Math.max(0.001, accelerationFactor);

  // 6. Overall CPO Optical System Grade
  const isMemory = tech.isMemory !== false;
  const retentionText = formatYears(estimatedRetentionYears);
  let ratingLevel = 'above';
  let ratingColor = '#047857';
  let verdictZh = '';
  let verdictEn = '';
  const powerNoteZh = isMemory
    ? `${tech.nameZh} 省去微加熱器的靜態功耗（省下 ${savedTuningPowerW.toFixed(2)} W），留存估計 ${retentionText} 年。`
    : `${tech.nameZh} 要持續供電 ${actualTechPowerTotalW.toFixed(2)} W 才能鎖定波長；它不是記憶體，沒有留存壽命。`;
  const powerNoteEn = isMemory
    ? `${tech.nameEn} avoids static micro-heater power (saving ${savedTuningPowerW.toFixed(2)} W), with ${retentionText} yrs estimated retention.`
    : `${tech.nameEn} needs ${actualTechPowerTotalW.toFixed(2)} W continuously to hold the wavelength; it is not a memory and has no retention life.`;

  if (junctionTempC > 115.0 || (isMemory && estimatedRetentionYears < 5.0)) {
    ratingLevel = 'below';
    ratingColor = '#b91c1c';
    verdictZh = `未達門檻：雷射發熱疊加 ASIC 熱阻使接面溫度達 ${junctionTempC.toFixed(1)}°C，微環漂移 ${wavelengthDriftNm.toFixed(2)} nm${isMemory ? `，留存估計 ${retentionText} 年` : ''}。可考慮把雷射移到外部 (ELS) 或強化散熱。`;
    verdictEn = `Below the threshold: combined laser and ASIC heat drives junction temp to ${junctionTempC.toFixed(1)}°C with ${wavelengthDriftNm.toFixed(2)} nm MRR drift${isMemory ? ` and ${retentionText} yrs estimated retention` : ''}. Consider external lasers (ELS) or stronger cooling.`;
  } else if (junctionTempC > 95.0 || (isMemory && estimatedRetentionYears < 10.0)) {
    ratingLevel = 'near';
    ratingColor = '#b45309';
    verdictZh = `接近門檻：接面溫度 ${junctionTempC.toFixed(1)}°C，微環漂移 ${wavelengthDriftNm.toFixed(2)} nm。${powerNoteZh}`;
    verdictEn = `Near the threshold: junction temp ${junctionTempC.toFixed(1)}°C, MRR drift ${wavelengthDriftNm.toFixed(2)} nm. ${powerNoteEn}`;
  } else {
    ratingColor = '#047857';
    verdictZh = `達到門檻：接面溫度 ${junctionTempC.toFixed(1)}°C。${powerNoteZh}`;
    verdictEn = `Meets the threshold: junction temp ${junctionTempC.toFixed(1)}°C. ${powerNoteEn}`;
  }

  return {
    preset,
    tech,
    ambientTempC,
    laserPowerMw,
    channelCount,
    totalOpticalPowerW,
    laserDissipatedHeatW,
    totalHeatLoadW,
    deltaT,
    junctionTempC,
    driftRateNmPerK,
    wavelengthDriftNm,
    baselineHeaterPowerTotalW,
    actualTechPowerTotalW,
    savedTuningPowerW,
    powerSavingsPercent,
    accelerationFactor,
    estimatedRetentionYears,
    isMemory,
    systemRating: THRESHOLD_LABELS[ratingLevel].en,
    systemRatingZh: THRESHOLD_LABELS[ratingLevel].zh,
    ratingColor,
    verdictZh,
    verdictEn
  };
}

/**
 * Draw CPO and Silicon Photonics visualization onto HTML Canvas
 * @param {HTMLCanvasElement} canvas
 * @param {Object} metrics
 * @param {'mrr_resonance_shift' | 'laser_thermal_retention'} mode
 */
export function drawCpoSiphCanvas(canvas, metrics, mode = 'mrr_resonance_shift') {
  if (!canvas) return;
  const ctx = labelledContext(canvas);
  if (!ctx) return;

  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const width = rect.width || canvas.width || 480;
  const height = rect.height || canvas.height || 200;

  if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
    canvas.width = width * dpr;
    canvas.height = height * dpr;
  }
  ctx.save();
  ctx.scale(dpr, dpr);

  // Background - Surgical Light Mode (Rule 0003)
  ctx.clearRect(0, 0, width, height);
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#f8fafc');
  bgGrad.addColorStop(1, '#f1f5f9');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, width - 1, height - 1);

  const padLeft = 48;
  const padRight = 24;
  // 微環圖的圖例放在圖框上方，窄螢幕換成兩列也不壓到曲線。虛線是溫升為零的位置，也就是目前的環境溫度。
  const legend = mode === 'mrr_resonance_shift' ? [
    { label: chartText(`Ambient (${metrics.ambientTempC}°C)`, `環境溫度 (${metrics.ambientTempC}°C)`), color: '#0284c7', text: '#0369a1', line: true, dash: [4, 3] },
    { label: chartText(`Hot (+${metrics.deltaT.toFixed(0)}°C, Δλ=${metrics.wavelengthDriftNm.toFixed(2)}nm)`, `高溫 (+${metrics.deltaT.toFixed(0)}°C, Δλ=${metrics.wavelengthDriftNm.toFixed(2)}nm)`), color: '#e11d48', text: '#be123c', line: true }
  ] : null;
  const legendX = width < 460 ? 6 : padLeft;
  const legendSpot = { x: legendX, y: 4, maxWidth: width - legendX - 6, font: '10px IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace' };
  const padTop = legend ? drawChartLegend(ctx, legend, legendSpot) + 10 : 24;
  const padBottom = 28;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  // Grid
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.06)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i <= 4; i++) {
    const y = padTop + (plotH / 4) * i;
    ctx.moveTo(padLeft, y);
    ctx.lineTo(padLeft + plotW, y);
  }
  for (let i = 0; i <= 4; i++) {
    const x = padLeft + (plotW / 4) * i;
    ctx.moveTo(x, padTop);
    ctx.lineTo(x, padTop + plotH);
  }
  ctx.stroke();

  if (mode === 'mrr_resonance_shift') {
    // Mode 1: MRR Transmission Spectrum Shift (Lorentzian drop vs Wavelength)
    // Center at 1310nm, sweep +/- 3nm (1307 to 1313 nm)
    const lambdaMin = 1308.0;
    const lambdaMax = 1312.0;
    const peak0 = 1310.0;
    const peakShifted = 1310.0 + metrics.wavelengthDriftNm;
    const fwhm = 0.25; // 0.25 nm FWHM for high-Q ring resonator

    const getTransmission = (lambda, center) => {
      // Lorentzian notch filter (MRR drop port / thru port)
      const gamma = fwhm / 2.0;
      const notch = (gamma * gamma) / ((lambda - center) * (lambda - center) + gamma * gamma);
      return 1.0 - (0.85 * notch);
    };

    // Draw baseline spectrum (no temperature rise)
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    for (let xPix = 0; xPix <= plotW; xPix++) {
      const lam = lambdaMin + (xPix / plotW) * (lambdaMax - lambdaMin);
      const trans = getTransmission(lam, peak0);
      const yPix = padTop + plotH * (1.0 - trans);
      if (xPix === 0) ctx.moveTo(padLeft + xPix, yPix);
      else ctx.lineTo(padLeft + xPix, yPix);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw shifted spectrum (Hot / Drifted)
    ctx.strokeStyle = '#e11d48';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let xPix = 0; xPix <= plotW; xPix++) {
      const lam = lambdaMin + (xPix / plotW) * (lambdaMax - lambdaMin);
      const trans = getTransmission(lam, peakShifted);
      const yPix = padTop + plotH * (1.0 - trans);
      if (xPix === 0) ctx.moveTo(padLeft + xPix, yPix);
      else ctx.lineTo(padLeft + xPix, yPix);
    }
    ctx.stroke();

    // Mark drift offset arrow
    const x0 = padLeft + ((peak0 - lambdaMin) / (lambdaMax - lambdaMin)) * plotW;
    const x1 = padLeft + ((Math.min(lambdaMax, peakShifted) - lambdaMin) / (lambdaMax - lambdaMin)) * plotW;
    const yArrow = padTop + 20;

    ctx.strokeStyle = '#059669';
    ctx.fillStyle = '#059669';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x0, yArrow);
    ctx.lineTo(x1, yArrow);
    ctx.stroke();

    // Draw arrowheads
    ctx.beginPath();
    ctx.arc(x1, yArrow, 3, 0, Math.PI * 2);
    ctx.fill();

    // Text labels
    ctx.font = '600 10px IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace';
    ctx.fillStyle = '#475569';
    ctx.fillText('1308nm', padLeft, height - 10);
    ctx.fillText('1310nm', padLeft + plotW * 0.5 - 18, height - 10);
    ctx.fillText('1312nm', padLeft + plotW - 36, height - 10);
  } else {
    // Mode 2: Laser Power vs Junction Temp & Arrhenius Retention
    // Sweep laser power from 20mW to 200mW
    const pMin = 20;
    const pMax = 200;
    // 滑桿範圍內接面溫度約 25–96°C
    const tjMin = 20;
    const tjMax = 140; // 上方留給說明文字
    const toY = tj => padTop + plotH * (1 - Math.max(0, Math.min(1, (tj - tjMin) / (tjMax - tjMin))));

    // Draw Temp line
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let xPix = 0; xPix <= plotW; xPix++) {
      const p = pMin + (xPix / plotW) * (pMax - pMin);
      const testTotalOptW = (metrics.channelCount * p) / 1000.0;
      const testElecW = testTotalOptW / metrics.preset.laserWallPlugEff;
      const testDissW = testElecW - testTotalOptW;
      const testTotalHeatW = testDissW + (metrics.preset.asicThermalPowerW * 0.15);
      const testTj = metrics.ambientTempC + (testTotalHeatW * metrics.preset.thermalResistanceKPerW);

      const yPix = toY(testTj);
      if (xPix === 0) ctx.moveTo(padLeft + xPix, yPix);
      else ctx.lineTo(padLeft + xPix, yPix);
    }
    ctx.stroke();

    // Draw current operating point
    const currentX = padLeft + ((metrics.laserPowerMw - pMin) / (pMax - pMin)) * plotW;
    const currentY = toY(metrics.junctionTempC);

    ctx.fillStyle = '#059669';
    ctx.beginPath();
    ctx.arc(currentX, currentY, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Labels
    ctx.font = '600 10px IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace';
    ctx.fillStyle = '#475569';
    ctx.textAlign = 'right';
    for (const tj of [20, 80, 140]) ctx.fillText(`${tj}°C`, padLeft - 6, toY(tj) + 4);
    ctx.textAlign = 'left';
    ctx.fillText('20mW', padLeft, height - 10);
    ctx.textAlign = 'center';
    ctx.fillText(chartText('100mW (Laser/Ch)', '100mW（每通道雷射）'), padLeft + plotW * (100 - pMin) / (pMax - pMin), height - 10);
    ctx.textAlign = 'left';
    ctx.fillText('200mW', padLeft + plotW - 32, height - 10);

    ctx.fillStyle = '#d97706';
    ctx.fillText(chartText(`Junction Temp: ${metrics.junctionTempC.toFixed(1)}°C ${metrics.isMemory ? ` (Retention ~ ${formatYears(metrics.estimatedRetentionYears)} yrs)` : ''}`, `接面溫度：${metrics.junctionTempC.toFixed(1)}°C${metrics.isMemory ? `（留存約 ${formatYears(metrics.estimatedRetentionYears)} 年）` : ''}`), padLeft + 6, padTop + 14);
  }

  ctx.restore();
}

/**
 * Initialize CPO and Silicon Photonics eNVM simulator DOM bindings
 * @param {string} rootSelector
 */
export function initCpoSiphSimulator(rootSelector = '#cpo-siph-simulator-root') {
  const root = document.querySelector(rootSelector);
  if (!root) return;

  const presetSelect = root.querySelector('#cpo-preset-select');
  const techSelect = root.querySelector('#cpo-tech-select');
  const ambientSlider = root.querySelector('#cpo-ambient-slider');
  const laserSlider = root.querySelector('#cpo-laser-slider');
  const channelSlider = root.querySelector('#cpo-channel-slider');

  const ambientVal = root.querySelector('#cpo-ambient-val');
  const laserVal = root.querySelector('#cpo-laser-val');
  const channelVal = root.querySelector('#cpo-channel-val');

  const outJunction = root.querySelector('#cpo-out-junction');
  const outDrift = root.querySelector('#cpo-out-drift');
  const outPowerSave = root.querySelector('#cpo-out-powersave');
  const outRetention = root.querySelector('#cpo-out-retention');
  const outRating = root.querySelector('#cpo-out-rating');
  const outVerdict = root.querySelector('#cpo-out-verdict');

  const canvas = root.querySelector('#cpo-siph-canvas');
  const modeMrrBtn = root.querySelector('#cpo-mode-mrr');
  const modeLaserBtn = root.querySelector('#cpo-mode-laser');

  let currentMode = 'mrr_resonance_shift';

  function update() {
    const isZh = document.documentElement.lang.startsWith('zh');
    const presetId = presetSelect ? presetSelect.value : 'hyperscale_cpo_51t';
    const techId = techSelect ? techSelect.value : 'antifuse_zero_static';
    const ambientTempC = ambientSlider ? parseFloat(ambientSlider.value) : 45.0;
    const laserPowerMw = laserSlider ? parseFloat(laserSlider.value) : 100.0;
    const channelCount = channelSlider ? parseInt(channelSlider.value, 10) : 64;

    if (ambientVal) ambientVal.textContent = `${ambientTempC}°C`;
    if (laserVal) laserVal.textContent = `${laserPowerMw} mW`;
    if (channelVal) channelVal.textContent = `${channelCount} ch`;

    if (ambientSlider) ambientSlider.setAttribute('aria-valuetext', `${ambientTempC}°C`);
    if (laserSlider) laserSlider.setAttribute('aria-valuetext', `${laserPowerMw} mW`);
    if (channelSlider) channelSlider.setAttribute('aria-valuetext', `${channelCount} ch`);

    const metrics = calculateCpoSiphMetrics({
      presetId,
      techId,
      ambientTempC,
      laserPowerMw,
      channelCount
    });

    if (outJunction) outJunction.textContent = `${metrics.junctionTempC.toFixed(1)} °C`;
    if (outDrift) outDrift.textContent = `+${metrics.wavelengthDriftNm.toFixed(2)} nm`;
    if (outPowerSave) outPowerSave.textContent = `${metrics.powerSavingsPercent.toFixed(0)} %`;
    if (outRetention) outRetention.textContent = metrics.isMemory
      ? `${formatYears(metrics.estimatedRetentionYears)} yrs`
      : (isZh ? '不適用（非記憶體）' : 'N/A (not a memory)');

    if (outRating) {
      outRating.textContent = isZh ? metrics.systemRatingZh : metrics.systemRating;
      outRating.style.color = metrics.ratingColor;
    }

    if (outVerdict) {
      outVerdict.textContent = isZh ? metrics.verdictZh : metrics.verdictEn;
    }

    if (canvas) {
      drawCpoSiphCanvas(canvas, metrics, currentMode);
    }

    // 複製狀態獨立呈現，不改動模型數值。
    syncMetricCopy([outJunction, outDrift, outPowerSave, outRetention, outRating]);
    const exportControl=root.querySelector('#cpo-export-csv-btn');
    if (exportControl) {
      const chinese=(window.HubLanguage?.get() || document.documentElement.lang || 'en').startsWith('zh');
      exportControl.textContent=chinese ? '📥 匯出 CPO 微環調諧 CSV' : '📥 Export CPO SiPh CSV';
      exportControl.setAttribute('aria-label',chinese ? '匯出 CPO 光學微環調諧數值資料集為 CSV 檔案' : 'Export CPO optical micro-ring tuning metrics dataset as CSV file');
    }
  }

  // Export CSV Action for CPO Silicon Photonics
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
  if (presetContainer && !presetContainer.querySelector('#cpo-export-csv-btn')) {
    const exportBtn = document.createElement('button');
    exportBtn.id = 'cpo-export-csv-btn';
    exportBtn.type = 'button';
    exportBtn.style.cssText = 'margin-top: 6px; padding: 4px 10px; font-size: 12px; font-weight: 600; border-radius: 4px; border: 1px solid #0284c7; background: #f0f9ff; color: #0284c7; cursor: pointer;';
    const isZhLang = (window.HubLanguage?.get() || document.documentElement.dataset.language || document.documentElement.lang || 'zh').startsWith('zh');
    exportBtn.textContent = isZhLang ? '📥 匯出 CPO 微環調諧 CSV' : '📥 Export CPO SiPh CSV';
    exportBtn.setAttribute('aria-label', isZhLang ? '匯出 CPO 光學微環調諧數值資料集為 CSV 檔案' : 'Export CPO optical micro-ring tuning metrics dataset as CSV file');
    exportBtn.addEventListener('click', () => {
      const pid = presetSelect ? presetSelect.value : 'hyperscale_cpo_51t';
      const tid = techSelect ? techSelect.value : 'antifuse_zero_static';
      const chCount = channelSlider ? parseInt(channelSlider.value, 10) : 64;
      let csv = 'AmbientTemp_C,LaserPower_mW,ChannelCount,JunctionTemp_C,WavelengthDrift_nm,SavedPower_W,EstimatedRetention_Years\n';
      for (let t = 25; t <= 105; t += 10) {
        for (let p = 20; p <= 160; p += 20) {
          const m = calculateCpoSiphMetrics({
            presetId: pid,
            techId: tid,
            ambientTempC: t,
            laserPowerMw: p,
            channelCount: chCount
          });
          csv += `${t},${p},${chCount},${m.junctionTempC.toFixed(2)},${m.wavelengthDriftNm.toFixed(4)},${m.savedTuningPowerW.toFixed(2)},${m.isMemory ? m.estimatedRetentionYears.toFixed(2) : 'N/A'}\n`;
        }
      }
      downloadCsv(`cpo_siph_${pid}_${tid}.csv`, csv);
    });
    presetContainer.appendChild(exportBtn);
  }

  function syncCpoModeBtnStyles() {
    if (modeMrrBtn && modeLaserBtn) {
      const isMrr = currentMode === 'mrr_resonance_shift';
      modeMrrBtn.style.background = isMrr ? '#0284c7' : '#f1f5f9';
      modeMrrBtn.style.borderColor = isMrr ? '#0284c7' : '#cbd5e1';
      modeMrrBtn.style.color = isMrr ? '#ffffff' : '#475569';
      modeMrrBtn.setAttribute('aria-pressed', isMrr ? 'true' : 'false');

      modeLaserBtn.style.background = !isMrr ? '#0284c7' : '#f1f5f9';
      modeLaserBtn.style.borderColor = !isMrr ? '#0284c7' : '#cbd5e1';
      modeLaserBtn.style.color = !isMrr ? '#ffffff' : '#475569';
      modeLaserBtn.setAttribute('aria-pressed', !isMrr ? 'true' : 'false');
    }
  }

  if (presetSelect) presetSelect.addEventListener('change', update);
  if (techSelect) techSelect.addEventListener('change', update);
  if (ambientSlider) ambientSlider.addEventListener('input', update);
  if (laserSlider) laserSlider.addEventListener('input', update);
  if (channelSlider) channelSlider.addEventListener('input', update);

  if (modeMrrBtn && modeLaserBtn) {
    modeMrrBtn.addEventListener('click', () => {
      currentMode = 'mrr_resonance_shift';
      modeMrrBtn.classList.add('active');
      modeLaserBtn.classList.remove('active');
      syncCpoModeBtnStyles();
      update();
    });

    modeLaserBtn.addEventListener('click', () => {
      currentMode = 'laser_thermal_retention';
      modeLaserBtn.classList.add('active');
      modeMrrBtn.classList.remove('active');
      syncCpoModeBtnStyles();
      update();
    });
  }

  syncCpoModeBtnStyles();

  // Language mutation observer
  const observer = new MutationObserver(() => update());
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  window.addEventListener('resize', update);
  window.addEventListener('hub:language-change', () => update());
  window.addEventListener('languagechange', () => update());
  update();
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initCpoSiphSimulator());
  } else {
    initCpoSiphSimulator();
  }
}
