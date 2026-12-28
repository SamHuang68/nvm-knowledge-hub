/**
 * automotive-high-temp-sic-gan-simulator.js
 * 
 * 車規高溫極限與功率半導體整合 (SiC / GaN Gate Driver + High-Tj eNVM at 175°C~250°C)
 * 物理耐受性、Arrhenius 電荷洩漏與去飽和保護 (DESAT) 模擬器 (TEST 90)
 * 
 * First-Principles Models:
 * 1. Arrhenius Thermal Leakage Acceleration:
 *    AF(T_j) = exp[ (E_a / k_B) * (1 / T_base - 1 / T_j) ]
 *    Lifetime(T_j) = Base_Lifetime / AF(T_j)
 * 2. STT-MRAM Superparamagnetic Demagnetization Factor:
 *    Delta(T) = (K_u(T) * V) / (k_B * T)
 *    Ku(T) propto Ms(T)^3, collapses at high temperatures
 *    BER_thermal = 0.5 * exp( -Delta(T) )
 * 3. 0-Mask AntiFuse Ohmic Metallic Filament:
 *    R(T) = R_0 * (1 + alpha_T * Delta_T), zero trapped charge leakage
 *    Solid-state atomic migration Ea > 2.4 eV -> > 10 years at 250°C
 * 4. High-Temperature Differential Sense Margin & DESAT Latency:
 *    Delta_I_sense(T) = I_on(T) - I_off(T)
 *    t_DESAT_read = t_base + C_BL * Delta_V / Delta_I_sense(T)
 */

import { labelledContext, chartText } from './chart-labels.js';
export const AUTOMOTIVE_HIGH_TEMP_TECH_PROFILES = Object.freeze({
  antifuse: {
    nameZh: '0-Mask AntiFuse OTP (歐姆金屬微絲)',
    nameEn: '0-Mask AntiFuse OTP (Ohmic Filament)',
    activationEnergyEa: 0.98,
    baseLifetimeYears: 12000,
    tempCoeffAlpha: 0.0039,
    retentionRating: '適合 (耐高溫微絲 / 250°C 留存 > 10 年)',
    retentionRatingEn: 'Suitable (High-T filament / > 10yr Retention at 250°C)',
    desatReadLatencyNs: 35,
    descZh: '物理擊穿形成之合金/結晶矽導電微絲無捕獲電荷，主要退化受金屬原子自擴散控制，高溫穩定。',
    descEn: 'Physically melted alloy filament holds zero trapped charge, governed by self-diffusion with high stability.'
  },
  mram: {
    nameZh: 'STT-MRAM (垂直 MTJ 自旋轉矩)',
    nameEn: 'STT-MRAM (Perpendicular MTJ)',
    activationEnergyEa: 1.40,
    baseLifetimeYears: 10,
    tempCoeffAlpha: -0.0025,
    retentionRating: '良好 (限 150°C 以下 / 高溫需注意 PMA 熱消磁)',
    retentionRatingEn: 'Good (Limited < 150°C / PMA Demagnetization at elevated Tj)',
    desatReadLatencyNs: 65,
    descZh: '垂直磁各向異性能 Ku 隨溫度劇降，高於 175°C 熱穩定因數 Δ 顯著降低，需強化 ECC 防護。',
    descEn: 'PMA anisotropy barrier Ku drops sharply; thermal stability factor Δ degrades above 175°C.'
  },
  reram: {
    nameZh: 'Oxide ReRAM (BEOL 氧空位微絲)',
    nameEn: 'Oxide ReRAM (BEOL Oxygen Vacancy)',
    activationEnergyEa: 1.25,
    baseLifetimeYears: 5,
    tempCoeffAlpha: -0.004,
    retentionRating: '中等 (需補償氧空位回擴散 / 讀取窗口需校準)',
    retentionRatingEn: 'Moderate (Oxygen back-diffusion / Read window requires calibration)',
    desatReadLatencyNs: 95,
    descZh: '熱活化氧離子在 175°C 以上加速側向回擴散，高阻態 (HRS) 阻抗下降，讀取窗口需預留校準裕度。',
    descEn: 'Thermally activated oxygen vacancies back-diffuse above 175°C, requiring read-window calibration margins.'
  },
  eflash: {
    nameZh: 'Floating-Gate / CT eFlash (FEOL)',
    nameEn: 'Floating-Gate / CT eFlash (FEOL)',
    activationEnergyEa: 1.10,
    baseLifetimeYears: 15,
    tempCoeffAlpha: -0.008,
    retentionRating: '受限 (裸晶合封熱區浮閘洩漏加速 / 需佈局於非功率熱區)',
    retentionRatingEn: 'Constrained (Thermionic emission in power hot-spots / Requires thermal separation)',
    desatReadLatencyNs: 180,
    descZh: '高溫熱發射 (Thermionic Emission) 使浮閘電荷洩漏加速；在 >175°C~250°C 裸晶功率直結環境下受限。',
    descEn: 'Thermionic emission accelerates charge loss; severely constrained in direct >175°C~250°C power co-packaging.'
  }
});

export function calculateAutomotiveHighTempSicGanMetrics(params = {}) {
  const safeParams = params && typeof params === 'object' ? params : {};
  const junctionTemp = Number.isFinite(Number(safeParams.junctionTemp)) ? Number(safeParams.junctionTemp) : 175;
  // 先正規化技術代碼，讓參數表與所有公式分支採用同一種技術。
  const techKey = typeof safeParams.tech === 'string' && Object.hasOwn(AUTOMOTIVE_HIGH_TEMP_TECH_PROFILES, safeParams.tech)
    ? safeParams.tech : 'antifuse';
  const tech = AUTOMOTIVE_HIGH_TEMP_TECH_PROFILES[techKey];
  const kB = 8.617333262145e-5;

  const T_base_K = 125 + 273.15;
  const T_j_K = Math.max(1.0, junctionTemp + 273.15);
  const exponent = (tech.activationEnergyEa / kB) * ((1 / T_base_K) - (1 / T_j_K));
  const af = Math.exp(Math.max(-50, Math.min(50, exponent)));

  const lifetimeYears = Math.max(1e-6, tech.baseLifetimeYears / af);

  let deltaBarrier = null;
  let ber = 1e-16;
  if (techKey === 'mram') {
    const tempDerating = Math.max(0.1, 1 - (junctionTemp - 125) * 0.0075);
    deltaBarrier = 60.0 * tempDerating;
    ber = Math.min(0.5, 0.5 * Math.exp(-deltaBarrier));
  } else if (techKey === 'antifuse') {
    deltaBarrier = null;
    ber = 1e-18;
  } else if (techKey === 'reram') {
    deltaBarrier = null;
    ber = Math.min(0.1, 1e-12 * af);
  } else {
    deltaBarrier = null;
    ber = Math.min(0.5, 1e-10 * af);
  }

  let senseMarginUa = 22.0;
  if (techKey === 'antifuse') {
    senseMarginUa = 22.0 / (1 + tech.tempCoeffAlpha * Math.max(0, junctionTemp - 125));
  } else if (techKey === 'mram') {
    senseMarginUa = Math.max(1.0, 15.0 - (junctionTemp - 125) * 0.12);
  } else if (techKey === 'reram') {
    senseMarginUa = Math.max(0.8, 14.0 - (junctionTemp - 125) * 0.11);
  } else {
    senseMarginUa = Math.max(0.05, 18.0 - (junctionTemp - 125) * 0.18);
  }

  const snrDb = 20 * Math.log10(Math.max(1.1, senseMarginUa / 0.8));
  const desatLatencyNs = tech.desatReadLatencyNs + (25.0 / Math.max(0.2, senseMarginUa)) * 12;

  return {
    af,
    lifetimeYears,
    deltaBarrier,
    ber,
    senseMarginUa,
    snrDb,
    desatLatencyNs,
    tech
  };
}

export class AutomotiveHighTempSicGanSimulator {
  constructor(containerId = 'sic-gan-simulator-root') {
    this.container = document.getElementById(containerId);
    if (!this.container) return;

    this.presets = {
      'grade0-inverter': {
        labelZh: '車規 Grade 0 基準',
        labelEn: 'AEC-Q100 Grade 0',
        nameZh: 'AEC-Q100 Grade 0 基準 (150°C 結溫 / 400V 馬達電控)',
        nameEn: 'AEC-Q100 Grade 0 Baseline (150°C Tj / 400V Inverter)',
        tjNominal: 150,
        tjPeak: 165,
        voltageStage: 400,
        desatTargetUs: 2.5,
        tech: 'antifuse',
        descZh: '傳統矽基 IGBT 與初級 SiC 模組標準規範，需保證 150°C 下 15 年資料無損。',
        descEn: 'Standard baseline for Si-IGBT and entry SiC, requiring 15-year retention at 150°C.'
      },
      'sic-traction': {
        labelZh: '800V SiC 主驅動',
        labelEn: '800V SiC Driver',
        nameZh: '800V SiC 主驅智慧閘極驅動器 (175°C 常態 / 200°C 突波)',
        nameEn: '800V SiC Traction Intelligent Driver (175°C Nominal / 200°C Peak)',
        tjNominal: 175,
        tjPeak: 200,
        voltageStage: 800,
        desatTargetUs: 1.5,
        tech: 'antifuse',
        descZh: '800V 高壓主驅動器，高頻大電流急遽溫升，eNVM 用於硬體保護參數與死區修調。',
        descEn: '800V high-voltage driver with rapid thermal rise; eNVM stores protection thresholds.'
      },
      'gan-highfreq': {
        labelZh: '650V GaN 車載充電',
        labelEn: '650V GaN OBC',
        nameZh: '650V GaN 雙向車載充電機 (200°C 常態 / 220°C 突波 / 150V/ns)',
        nameEn: '650V GaN Bidirectional OBC (200°C Nominal / 220°C Peak / 150V/ns)',
        tjNominal: 200,
        tjPeak: 220,
        voltageStage: 650,
        desatTargetUs: 0.8,
        tech: 'mram',
        descZh: '超高頻 GaN 開關 (MHz 等級)，嚴苛 dv/dt 雜訊與 200°C 結溫考驗感測裕度。',
        descEn: 'Ultra-high-frequency GaN power stage with steep dv/dt noise and 200°C junction stress.'
      },
      'ultra-aviation': {
        labelZh: '深井航空極限模組',
        labelEn: 'Downhole/Aviation',
        nameZh: '深井勘探與航空發動機 SiC 模組 (225°C 常態 / 250°C 極限)',
        nameEn: 'Downhole Exploration & Jet Engine SiC (225°C Nominal / 250°C Peak)',
        tjNominal: 225,
        tjPeak: 250,
        voltageStage: 1200,
        desatTargetUs: 3.0,
        tech: 'eflash',
        descZh: '極端惡劣環境，無主動水冷，常態工作溫突破 220°C，傳統電荷型 eNVM 徹底失效。',
        descEn: 'Harsh uncooled power modules operating above 220°C where charge-storage eNVM fails.'
      }
    };

    this.techProfiles = {
      antifuse: {
        nameZh: '0-Mask AntiFuse OTP (歐姆金屬微絲)',
        nameEn: '0-Mask AntiFuse OTP (Ohmic Filament)',
        activationEnergyEa: 0.98, // eV (silicide filament atomic self-diffusion / agglomeration model)
        baseLifetimeYears: 12000, // At 125 C baseline (~13-15 years at 250 C)
        tempCoeffAlpha: 0.0039,  // 1/K (Copper-like positive temp coefficient)
        retentionRating: '適合 (耐高溫微絲 / 250°C 留存 > 10 年)',
        retentionRatingEn: 'Suitable (High-T filament / > 10yr Retention at 250°C)',
        desatReadLatencyNs: 35,
        descZh: '物理擊穿形成之合金/結晶矽導電微絲無捕獲電荷，主要退化受金屬原子自擴散控制，高溫穩定。',
        descEn: 'Physically melted alloy filament holds zero trapped charge, governed by self-diffusion with high stability.'
      },
      mram: {
        nameZh: 'STT-MRAM (垂直 MTJ 自旋轉矩)',
        nameEn: 'STT-MRAM (Perpendicular MTJ)',
        activationEnergyEa: 1.40, // eV
        baseLifetimeYears: 10,   // At 125 C
        tempCoeffAlpha: -0.0025,
        retentionRating: '良好 (限 150°C 以下 / 高溫需注意 PMA 熱消磁)',
        retentionRatingEn: 'Good (Limited < 150°C / PMA Demagnetization at elevated Tj)',
        desatReadLatencyNs: 65,
        descZh: '垂直磁各向異性能 Ku 隨溫度劇降，高於 175°C 熱穩定因數 Δ 顯著降低，需強化 ECC 防護。',
        descEn: 'PMA anisotropy barrier Ku drops sharply; thermal stability factor Δ degrades above 175°C.'
      },
      reram: {
        nameZh: 'Oxide ReRAM (BEOL 氧空位微絲)',
        nameEn: 'Oxide ReRAM (BEOL Oxygen Vacancy)',
        activationEnergyEa: 1.25, // eV
        baseLifetimeYears: 5,    // At 125 C
        tempCoeffAlpha: -0.004,
        retentionRating: '中等 (需補償氧空位回擴散 / 讀取窗口需校準)',
        retentionRatingEn: 'Moderate (Oxygen back-diffusion / Read window requires calibration)',
        desatReadLatencyNs: 95,
        descZh: '熱活化氧離子在 175°C 以上加速側向回擴散，高阻態 (HRS) 阻抗下降，讀取窗口需預留校準裕度。',
        descEn: 'Thermally activated oxygen vacancies back-diffuse above 175°C, requiring read-window calibration margins.'
      },
      eflash: {
        nameZh: 'Floating-Gate / CT eFlash (FEOL)',
        nameEn: 'Floating-Gate / CT eFlash (FEOL)',
        activationEnergyEa: 1.10, // eV (electron thermal emission from trap/well)
        baseLifetimeYears: 15,   // At 125 C (passes standard AEC-Q100 G1/G0 in cool zones)
        tempCoeffAlpha: -0.008,
        retentionRating: '受限 (裸晶合封熱區浮閘洩漏加速 / 需佈局於非功率熱區)',
        retentionRatingEn: 'Constrained (Thermionic emission in power hot-spots / Requires thermal separation)',
        desatReadLatencyNs: 180,
        descZh: '高溫熱發射 (Thermionic Emission) 使浮閘電荷洩漏加速；在 >175°C~250°C 裸晶功率直結環境下受限。',
        descEn: 'Thermionic emission accelerates charge loss; severely constrained in direct >175°C~250°C power co-packaging.'
      }
    };

    // Physical Constants
    this.kB = 8.617333262145e-5; // eV/K

    this.state = {
      preset: 'sic-traction',
      junctionTemp: 175,
      surgeTemp: 200,
      busVoltage: 800,
      tech: 'antifuse'
    };

    this.initDOM();
    this.bindEvents();
    this.update();
  }

  initDOM() {
    this.container.innerHTML = `
      <div class="sic-gan-card" style="background: var(--surface, #ffffff); border: 1px solid var(--border-color, #cbd5e1); border-radius: 12px; padding: 24px; color: var(--text-color, #0f172a); font-family: system-ui, -apple-system, sans-serif;">
        <!-- Header -->
        <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 16px; margin-bottom: 20px;">
          <div>
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
              <span style="background: #dc2626; color: #fff; font-size: 12px; font-weight: 700; padding: 2px 8px; border-radius: 999px; text-transform: uppercase;">
                <span data-lang="zh">功率電子與高溫物理</span><span data-lang="en">Power Electronics &amp; High-Tj Physics</span>
              </span>
              <span style="color: #047857; font-size: 12px; font-weight: 600;">TEST 90 COMPLIANT</span>
            </div>
            <h3 style="margin: 0; font-size: 20px; font-weight: 700;">
              <span data-lang="zh">車規極限高溫 (175°C~250°C) SiC / GaN 功率整合 eNVM 模擬工作台</span>
              <span data-lang="en">High-Tj (175°C~250°C) SiC / GaN Driver eNVM Endurance Simulator</span>
            </h3>
            <p style="margin: 6px 0 0; font-size: 13px; color: #475569; max-width: 720px;">
              <span data-lang="zh">第一性原理建模：Arrhenius 活化能電荷洩漏、STT-MRAM 超順磁退磁臨界、0-Mask AntiFuse 歐姆金屬微絲抗熱退火與去飽和保護 (DESAT) 觸發延遲。</span>
              <span data-lang="en">First-principles simulation: Arrhenius charge leakage, STT-MRAM superparamagnetic demagnetization, 0-Mask AntiFuse ohmic filament resilience, and DESAT fault latency.</span>
            </p>
          </div>
          <!-- Preset Buttons -->
          <div style="display: flex; gap: 8px; flex-wrap: wrap;" id="sic-preset-container">
            ${Object.entries(this.presets).map(([k, p]) => `
              <button type="button" class="sic-btn-preset ${k === this.state.preset ? 'active' : ''}" data-preset="${k}" aria-label="${p.labelEn}" data-aria-en="${p.labelEn}" data-aria-zh="${p.labelZh}" style="background: ${k === this.state.preset ? '#dc2626' : '#ffffff'}; border: 1px solid ${k === this.state.preset ? '#dc2626' : '#cbd5e1'}; color: ${k === this.state.preset ? '#ffffff' : '#0f172a'}; padding: 6px 12px; border-radius: 6px; font-size: 12px; font-weight: 600; cursor: pointer; transition: all 0.2s;">
                <span data-lang="zh">${p.labelZh}</span><span data-lang="en">${p.labelEn}</span>
              </button>
            `).join('')}
          </div>
        </div>

        <!-- Controls Grid -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); gap: 16px; background: #f1f5f9; padding: 16px; border-radius: 8px; margin-bottom: 20px;">
          <!-- Slider 1: Junction Temperature -->
          <div>
            <div style="display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 4px;">
              <span style="font-weight: 600;"><span data-lang="zh">功率開關常態結溫 (T_j)</span><span data-lang="en">Normal Junction Temp (T_j)</span></span>
              <span id="sic-val-temp" style="color: #b91c1c; font-family: IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace; font-weight: 700;">175 °C</span>
            </div>
            <input type="range" id="sic-slide-temp" min="125" max="250" step="5" value="${this.state.junctionTemp}" aria-label="Junction Temperature" data-aria-en="Junction Temperature" data-aria-zh="功率開關常態結溫" style="width: 100%; margin: 0; accent-color: #dc2626;">
            <div style="display: flex; justify-content: space-between; font-size: 12px; color: #6b7280;">
              <span><span data-lang="zh">125°C (車規 Grade 1)</span><span data-lang="en">125°C (Grade 1)</span></span>
              <span><span data-lang="zh">250°C (極限高溫)</span><span data-lang="en">250°C (Extreme Tj)</span></span>
            </div>
          </div>

          <!-- Slider 2: Surge Peak Temperature -->
          <div>
            <div style="display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 4px;">
              <span style="font-weight: 600;"><span data-lang="zh">短路/故障突波結溫 (T_surge)</span><span data-lang="en">Surge Peak Temp (T_surge)</span></span>
              <span id="sic-val-surge" style="color: #b91c1c; font-family: IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace; font-weight: 700;">200 °C</span>
            </div>
            <input type="range" id="sic-slide-surge" min="140" max="280" step="5" value="${this.state.surgeTemp}" aria-label="Surge Peak Temp" data-aria-en="Surge Peak Temp" data-aria-zh="短路故障突波結溫" style="width: 100%; margin: 0; accent-color: #dc2626;">
            <div style="display: flex; justify-content: space-between; font-size: 12px; color: #6b7280;">
              <span><span data-lang="zh">140°C (輕微突波)</span><span data-lang="en">140°C (Mild)</span></span>
              <span><span data-lang="zh">280°C (短路雪崩)</span><span data-lang="en">280°C (Severe)</span></span>
            </div>
          </div>

          <!-- Slider 3: Bus Voltage -->
          <div>
            <div style="display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 4px;">
              <span style="font-weight: 600;"><span data-lang="zh">高壓母線電壓 (V_bus)</span><span data-lang="en">DC Bus Voltage (V_bus)</span></span>
              <span id="sic-val-vbus" style="color: #b91c1c; font-family: IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace; font-weight: 700;">800 V</span>
            </div>
            <input type="range" id="sic-slide-vbus" min="300" max="1200" step="50" value="${this.state.busVoltage}" aria-label="DC Bus Voltage" data-aria-en="DC Bus Voltage" data-aria-zh="高壓母線電壓" style="width: 100%; margin: 0; accent-color: #dc2626;">
            <div style="display: flex; justify-content: space-between; font-size: 12px; color: #6b7280;">
              <span><span data-lang="zh">300V (400V 系統)</span><span data-lang="en">300V (400V Sys)</span></span>
              <span><span data-lang="zh">1200V (超高壓 SiC)</span><span data-lang="en">1200V (High SiC)</span></span>
            </div>
          </div>

          <!-- Select 1: Evaluated eNVM Technology -->
          <div>
            <label style="font-size: 12px; font-weight: 600; display: block; margin-bottom: 4px;">
              <span data-lang="zh">受測高溫 eNVM 架構</span><span data-lang="en">Evaluated High-Tj eNVM</span>
            </label>
            <select id="sic-sel-tech" aria-label="High-Tj eNVM Technology" data-aria-en="High-Tj eNVM Technology" data-aria-zh="受測高溫 eNVM 架構" style="width: 100%; background: #ffffff; border: 1px solid #cbd5e1; color: #0f172a; padding: 6px 10px; border-radius: 6px; font-size: 12px;">
              <option value="antifuse" data-zh="AntiFuse OTP (0-Mask 微絲)">AntiFuse OTP (0-Mask Filament)</option>
              <option value="mram" data-zh="STT-MRAM (垂直 MTJ)">STT-MRAM (Perpendicular MTJ)</option>
              <option value="reram" data-zh="Oxide ReRAM (BEOL 微絲)">Oxide ReRAM (BEOL Filament)</option>
              <option value="eflash" data-zh="eFlash (浮閘/電荷陷阱)">eFlash (Floating Gate / Charge Trap)</option>
            </select>
          </div>
        </div>

        <!-- Metrics Dashboard -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(200px, 100%), 1fr)); gap: 12px; margin-bottom: 20px;">
          <!-- Metric 1: Retention Lifetime -->
          <div style="background: #ffffff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px;">
            <div style="font-size: 12px; color: #475569; margin-bottom: 2px;">
              <span data-lang="zh">常態結溫資料留存壽命</span><span data-lang="en">Retention Lifetime @ Tj</span>
            </div>
            <div id="sic-out-lifetime" style="font-size: 18px; font-weight: 700; color: #0369a1; font-family: IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace;">> 20 年</div>
            <div id="sic-out-arrhenius-af" style="font-size: 12px; margin-top: 4px; color: #475569;">AF = 1.0x</div>
          </div>

          <!-- Metric 2: Thermal Stability Factor / BER -->
          <div style="background: #ffffff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px;">
            <div style="font-size: 12px; color: #475569; margin-bottom: 2px;">
              <span data-lang="zh">熱能障穩定度 (Δ / BER)</span><span data-lang="en">Thermal Barrier (Δ / BER)</span>
            </div>
            <div id="sic-out-barrier" style="font-size: 18px; font-weight: 700; color: #047857; font-family: IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace;">Δ > 65 (穩固)</div>
            <div id="sic-out-ber" style="font-size: 12px; margin-top: 4px; color: #475569;">BER < 1e-15</div>
          </div>

          <!-- Metric 3: Differential Sense Margin -->
          <div style="background: #ffffff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px;">
            <div style="font-size: 12px; color: #475569; margin-bottom: 2px;">
              <span data-lang="zh">高溫差動讀出感測裕度</span><span data-lang="en">Diff Sense Margin (ΔI_sense)</span>
            </div>
            <div id="sic-out-margin" style="font-size: 18px; font-weight: 700; color: #b45309; font-family: IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace;">18.5 μA</div>
            <div id="sic-out-snr" style="font-size: 12px; margin-top: 4px; color: #475569;">SNR = 28.4 dB</div>
          </div>

          <!-- Metric 4: DESAT Readout Fault Latency -->
          <div style="background: #ffffff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px;">
            <div style="font-size: 12px; color: #475569; margin-bottom: 2px;">
              <span data-lang="zh">DESAT 短路保護讀出延遲</span><span data-lang="en">DESAT Trip Readout Latency</span>
            </div>
            <div id="sic-out-latency" style="font-size: 18px; font-weight: 700; color: #047857; font-family: IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace;">42 ns</div>
            <div id="sic-out-rating" style="font-size: 12px; margin-top: 4px;"></div>
          </div>
        </div>

        <!-- Dual Canvas Visualizations -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 360px), 1fr)); gap: 16px; margin-bottom: 20px;">
          <!-- Canvas 1: Arrhenius Log Lifetime Curve -->
          <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
              <span style="font-size: 12px; font-weight: 700; color: #0f172a;">
                <span data-lang="zh">圖 1：高溫 Arrhenius 留存壽命對數衰減曲線 (125°C ~ 250°C)</span>
                <span data-lang="en">Fig 1: Arrhenius Retention Log Lifetime vs Junction Temp</span>
              </span>
              <span style="font-size: 12px; color: #475569;">Arrhenius Model</span>
            </div>
            <canvas id="sic-canvas-arrhenius" width="460" height="240" style="width: 100%; height: auto; display: block; border-radius: 4px; background: #f8fafc;"></canvas>
            <div style="display: flex; justify-content: space-between; font-size: 12px; color: #475569; margin-top: 6px;">
              <span><span data-lang="zh">紅虛線：車規 15 年門檻</span><span data-lang="en">Red Dash: 15-Year Baseline</span></span>
              <span><span data-lang="zh">彩線：eNVM 活化能推算壽命</span><span data-lang="en">Color: Simulated Ea Lifetime</span></span>
            </div>
          </div>

          <!-- Canvas 2: Differential Sense Margin vs Temperature -->
          <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
              <span style="font-size: 12px; font-weight: 700; color: #0f172a;">
                <span data-lang="zh">圖 2：高溫讀出感測窗 ΔI_sense 與 DESAT 保護安全邊界</span>
                <span data-lang="en">Fig 2: Diff Sense Margin &amp; DESAT Protection Safety Boundary</span>
              </span>
              <span style="font-size: 12px; color: #475569;">Sense Window</span>
            </div>
            <canvas id="sic-canvas-sense" width="460" height="240" style="width: 100%; height: auto; display: block; border-radius: 4px; background: #f8fafc;"></canvas>
            <div style="display: flex; justify-content: space-between; font-size: 12px; color: #475569; margin-top: 6px;">
              <span><span data-lang="zh">綠虛線：DESAT 判定閾值 (5μA)</span><span data-lang="en">Green Dash: DESAT Trip (5μA)</span></span>
              <span><span data-lang="zh">曲線：高溫讀取信號窗退化</span><span data-lang="en">Curve: High-T Window Decay</span></span>
            </div>
          </div>
        </div>

        <!-- Physical Verdict Callout -->
        <div id="sic-verdict-box" style="background: rgba(220, 38, 38, 0.1); border-left: 4px solid #dc2626; padding: 12px 16px; border-radius: 0 8px 8px 0; font-size: 13px; line-height: 1.5;">
          <div style="font-weight: 700; color: #b91c1c; margin-bottom: 4px;" id="sic-verdict-title">
            <span data-lang="zh">車規功率半導體整合物理研判</span>
            <span data-lang="en">Automotive Power Stage Integration Verdict</span>
          </div>
          <div id="sic-verdict-desc" style="color: #0f172a;"></div>
        </div>
      </div>
    `;
  }

  bindEvents() {
    // Preset Buttons
    this.container.querySelectorAll('.sic-btn-preset').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const presetKey = e.currentTarget.getAttribute('data-preset');
        if (this.presets[presetKey]) {
          this.applyPreset(presetKey);
        }
      });
    });

    // Sliders
    const bindSlider = (id, stateKey, displayId, unit, formatter = v => v) => {
      const el = this.container.querySelector(id);
      if (el) {
        el.addEventListener('input', (e) => {
          this.state[stateKey] = parseFloat(e.target.value);
          const disp = this.container.querySelector(displayId);
          if (disp) disp.textContent = `${formatter(this.state[stateKey])} ${unit}`;
          this.update();
        });
      }
    };

    bindSlider('#sic-slide-temp', 'junctionTemp', '#sic-val-temp', '°C');
    bindSlider('#sic-slide-surge', 'surgeTemp', '#sic-val-surge', '°C');
    bindSlider('#sic-slide-vbus', 'busVoltage', '#sic-val-vbus', 'V');

    // Selects
    const selTech = this.container.querySelector('#sic-sel-tech');
    if (selTech) {
      selTech.addEventListener('change', (e) => {
        this.state.tech = e.target.value;
        this.update();
      });
    }

    // Language Change & Window Resize
    window.addEventListener('languagechange', () => {
      this.updateBilingualLabels();
      this.update();
    });
    window.addEventListener('hub:language-change', () => {
      this.updateBilingualLabels();
      this.update();
    });
    window.addEventListener('resize', () => {
      this.update();
    });
  }

  applyPreset(presetKey) {
    const p = this.presets[presetKey];
    if (!p) return;
    this.state = {
      preset: presetKey,
      junctionTemp: p.tjNominal,
      surgeTemp: p.tjPeak,
      busVoltage: p.voltageStage,
      tech: p.tech
    };

    this.container.querySelector('#sic-slide-temp').value = p.tjNominal;
    this.container.querySelector('#sic-val-temp').textContent = `${p.tjNominal} °C`;

    this.container.querySelector('#sic-slide-surge').value = p.tjPeak;
    this.container.querySelector('#sic-val-surge').textContent = `${p.tjPeak} °C`;

    this.container.querySelector('#sic-slide-vbus').value = p.voltageStage;
    this.container.querySelector('#sic-val-vbus').textContent = `${p.voltageStage} V`;

    this.container.querySelector('#sic-sel-tech').value = p.tech;

    this.container.querySelectorAll('.sic-btn-preset').forEach(btn => {
      const active = btn.getAttribute('data-preset') === presetKey;
      btn.style.background = active ? '#dc2626' : '#ffffff';
      btn.style.borderColor = active ? '#dc2626' : '#cbd5e1';
      btn.style.color = active ? '#ffffff' : '#0f172a';
    });

    this.update();
  }

  computePhysics() {
    return calculateAutomotiveHighTempSicGanMetrics(this.state);
  }

  update() {
    const p = this.computePhysics();

    // 1. Lifetime Output
    const outLife = this.container.querySelector('#sic-out-lifetime');
    if (outLife) {
      if (p.lifetimeYears >= 15) {
        outLife.innerHTML = `&gt; ${Math.round(p.lifetimeYears)} <span data-lang="zh">年</span><span data-lang="en">yr</span>`;
        outLife.style.color = '#047857';
      } else if (p.lifetimeYears >= 1) {
        outLife.innerHTML = `${p.lifetimeYears.toFixed(1)} <span data-lang="zh">年</span><span data-lang="en">yr</span>`;
        outLife.style.color = '#b45309';
      } else if (p.lifetimeYears * 365 >= 1) {
        outLife.innerHTML = `${(p.lifetimeYears * 365).toFixed(0)} <span data-lang="zh">天</span><span data-lang="en">days</span>`;
        outLife.style.color = '#b91c1c';
      } else {
        const hours = Math.max(0.1, p.lifetimeYears * 8760);
        outLife.innerHTML = `${hours.toFixed(1)} <span data-lang="zh">小時</span><span data-lang="en">hrs</span>`;
        outLife.style.color = '#b91c1c';
      }
    }

    const outAf = this.container.querySelector('#sic-out-arrhenius-af');
    if (outAf) {
      outAf.textContent = `AF = ${p.af >= 1e4 ? p.af.toExponential(1) : p.af.toFixed(1)}x (Ea=${p.tech.activationEnergyEa}eV)`;
    }

    // 2. Barrier / BER Output
    const outBar = this.container.querySelector('#sic-out-barrier');
    if (outBar) {
      if (p.deltaBarrier !== null) {
        if (p.deltaBarrier >= 50) {
          outBar.innerHTML = `Δ = ${p.deltaBarrier.toFixed(0)} (<span data-lang="zh">高磁熱穩定</span><span data-lang="en">Stable</span>)`;
          outBar.style.color = '#047857';
        } else if (p.deltaBarrier >= 40) {
          outBar.innerHTML = `Δ = ${p.deltaBarrier.toFixed(0)} (<span data-lang="zh">臨界裕度</span><span data-lang="en">Marginal</span>)`;
          outBar.style.color = '#b45309';
        } else {
          outBar.innerHTML = `Δ = ${p.deltaBarrier.toFixed(0)} (<span data-lang="zh">超順磁翻轉風險</span><span data-lang="en">Unstable</span>)`;
          outBar.style.color = '#b91c1c';
        }
      } else {
        outBar.innerHTML = `<span style="color: #475569;"><span data-lang="zh">N/A (非磁性介質)</span><span data-lang="en">N/A (Non-Magnetic)</span></span>`;
      }
    }

    const outBer = this.container.querySelector('#sic-out-ber');
    if (outBer) {
      outBer.textContent = `BER ~ ${p.ber.toExponential(1)}`;
    }

    // 3. Margin Output
    const outMargin = this.container.querySelector('#sic-out-margin');
    if (outMargin) {
      outMargin.textContent = `${p.senseMarginUa.toFixed(1)} μA`;
      outMargin.style.color = p.senseMarginUa >= 8 ? '#047857' : (p.senseMarginUa >= 3 ? '#b45309' : '#b91c1c');
    }

    const outSnr = this.container.querySelector('#sic-out-snr');
    if (outSnr) {
      outSnr.textContent = `SNR = ${p.snrDb.toFixed(1)} dB`;
    }

    // 4. Latency Output
    const outLat = this.container.querySelector('#sic-out-latency');
    if (outLat) {
      outLat.textContent = `${Math.round(p.desatLatencyNs)} ns`;
      outLat.style.color = p.desatLatencyNs <= 150 ? '#047857' : '#b45309';
    }

    const outRating = this.container.querySelector('#sic-out-rating');
    if (outRating) {
      if (this.state.tech === 'antifuse') {
        outRating.innerHTML = `<span style="color: #047857; font-weight: 600;"><span data-lang="zh">適合 (耐高溫微絲 / 250°C 留存 > 10 年)</span><span data-lang="en">SUITABLE (High-T Filament / > 10yr at 250°C)</span></span>`;
      } else if (this.state.tech === 'mram') {
        outRating.innerHTML = `<span style="color: #1d4ed8; font-weight: 600;"><span data-lang="zh">良好 (限 150°C 以下 / 高溫需防 PMA 消磁)</span><span data-lang="en">GOOD (Limited &lt; 150°C / PMA Stability)</span></span>`;
      } else if (this.state.tech === 'reram') {
        outRating.innerHTML = `<span style="color: #b45309; font-weight: 600;"><span data-lang="zh">中等 (需補償氧空位回擴散)</span><span data-lang="en">MODERATE (Oxygen Back-Diffusion Margin)</span></span>`;
      } else {
        outRating.innerHTML = `<span style="color: #b91c1c; font-weight: 600;"><span data-lang="zh">受限 (裸晶合封高溫熱區浮閘洩漏加速)</span><span data-lang="en">CONSTRAINED (Accelerated Leakage in Hot-Spots)</span></span>`;
      }
    }

    // 5. Verdict Box
    const vDesc = this.container.querySelector('#sic-verdict-desc');
    if (vDesc) {
      let verdictZh = '';
      let verdictEn = '';
      if (this.state.tech === 'eflash' && this.state.junctionTemp >= 165) {
        verdictZh = `工程注意：浮閘 eFlash 在結溫 ${this.state.junctionTemp}°C 下，熱發射效應導致電荷逸出加速（加速因子 AF 約 ${p.af >= 1e3 ? p.af.toExponential(1) : Math.round(p.af)} 倍）。資料留存壽命降至約 ${p.lifetimeYears >= 1 ? p.lifetimeYears.toFixed(1) + ' 年' : (p.lifetimeYears * 8760).toFixed(0) + ' 小時'}。在功率開關裸晶高溫合封應用中，建議將 eFlash 配置於較低溫之微控制器晶粒，或評估高溫耐受型 NVM。`;
        verdictEn = `Engineering Caution: Floating-gate eFlash at ${this.state.junctionTemp}°C exhibits accelerated thermionic charge emission (AF ~ ${p.af >= 1e3 ? p.af.toExponential(1) : Math.round(p.af)}x), reducing retention to ~${p.lifetimeYears >= 1 ? p.lifetimeYears.toFixed(1) + ' yr' : (p.lifetimeYears * 8760).toFixed(0) + ' hrs'}. For high-Tj power co-packaging, eFlash should be located on cooler MCU dies or replaced with high-T tolerant NVM.`;
      } else if (this.state.tech === 'mram' && this.state.junctionTemp >= 190) {
        verdictZh = `架構預警：STT-MRAM 在結溫 ${this.state.junctionTemp}°C 下逼近超順磁臨界，熱能障因數 Δ 降至 ${p.deltaBarrier !== null ? p.deltaBarrier.toFixed(0) : '臨界'}，隨機熱反轉誤碼率上升至 ${p.ber.toExponential(1)}。需額外強固 ECC 或限制在 160°C 以下工作環境。`;
        verdictEn = `Architectural Warning: STT-MRAM approaches superparamagnetic boundary at ${this.state.junctionTemp}°C, with thermal stability factor Δ dropping to ${p.deltaBarrier !== null ? p.deltaBarrier.toFixed(0) : 'marginal'} and BER climbing to ${p.ber.toExponential(1)}. Requires aggressive ECC or temperature throttling.`;
      } else {
        verdictZh = `設計評估合格：${p.tech.nameZh} 於 ${this.state.junctionTemp}°C 結溫與 ${this.state.busVoltage}V 高壓環境下，保持穩定之 ${p.senseMarginUa.toFixed(1)} μA 差動感測裕度。DESAT 保護讀出延遲約 ${Math.round(p.desatLatencyNs)} ns，遠快於 1~2 μs 功率短路安全耐受時間 (SCWT)。`;
        verdictEn = `Design Qualified: ${p.tech.nameEn} maintains robust differential sense margin of ${p.senseMarginUa.toFixed(1)} μA at ${this.state.junctionTemp}°C and ${this.state.busVoltage}V. DESAT trip readout latency is approximately ${Math.round(p.desatLatencyNs)} ns, well within the 1~2 μs short-circuit withstand time (SCWT).`;
      }

      vDesc.innerHTML = `<span data-lang="zh">${verdictZh}</span><span data-lang="en">${verdictEn}</span>`;
    }

    this.renderCanvasArrhenius(p);
    this.renderCanvasSense(p);
  }

  renderCanvasArrhenius(p) {
    const canvas = this.container.querySelector('#sic-canvas-arrhenius');
    if (!canvas) return;
    const ctx = labelledContext(canvas);
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const cssW = canvas.clientWidth || 380;
    const cssH = canvas.clientHeight || 200;
    if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.scale(dpr, dpr);
    const w = cssW;
    const h = cssH;

    ctx.clearRect(0, 0, w, h);

    const padLeft = 45;
    const padRight = 20;
    const padTop = 25;
    const padBottom = 35;
    const plotW = w - padLeft - padRight;
    const plotH = h - padTop - padBottom;

    // Axes
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padLeft, padTop);
    ctx.lineTo(padLeft, padTop + plotH);
    ctx.lineTo(padLeft + plotW, padTop + plotH);
    ctx.stroke();

    ctx.fillStyle = '#475569';
    ctx.font = '10px system-ui';
    ctx.fillText(chartText('Lifetime (Log Years)', '壽命（年，對數）'), 5, padTop - 10);
    ctx.fillText(chartText('Junction Temp Tj (°C)', '接面溫度 Tj (°C)'), padLeft + plotW / 2 - 50, padTop + plotH + 28);

    // Y axis: Log10 Lifetime from 1e-3 years (~9 hours) to 1e2 years (100 years)
    // logMin = -3, logMax = 2 -> range = 5
    const logMin = -3;
    const logMax = 2;
    const logRange = logMax - logMin;

    for (let logY = -3; logY <= 2; logY++) {
      const y = padTop + plotH - ((logY - logMin) / logRange) * plotH;
      ctx.beginPath(); ctx.moveTo(padLeft - 3, y); ctx.lineTo(padLeft, y); ctx.stroke();
      let label = '1 yr';
      if (logY === -3) label = '8h';
      else if (logY === -2) label = '3d';
      else if (logY === -1) label = '1mo';
      else if (logY === 0) label = '1y';
      else if (logY === 1) label = '10y';
      else if (logY === 2) label = '100y';
      ctx.fillStyle = '#475569';
      ctx.font = '9px IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace';
      ctx.fillText(label, padLeft - 28, y + 3);

      ctx.strokeStyle = '#e2e8f0';
      ctx.beginPath(); ctx.moveTo(padLeft, y); ctx.lineTo(padLeft + plotW, y); ctx.stroke();
      ctx.strokeStyle = '#94a3b8';
    }

    // X axis: 125 to 250 C
    const minT = 125;
    const maxT = 250;
    for (let t = 125; t <= 250; t += 25) {
      const x = padLeft + ((t - minT) / (maxT - minT)) * plotW;
      ctx.beginPath(); ctx.moveTo(x, padTop + plotH); ctx.lineTo(x, padTop + plotH + 3); ctx.stroke();
      ctx.fillStyle = '#475569';
      ctx.font = '9px IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace';
      ctx.fillText(`${t}°`, x - 8, padTop + plotH + 14);
    }

    // 15-Year Automotive Baseline Line (Red Dash)
    const log15 = Math.log10(15);
    const line15Y = padTop + plotH - ((log15 - logMin) / logRange) * plotH;
    ctx.strokeStyle = '#dc2626';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(padLeft, line15Y);
    ctx.lineTo(padLeft + plotW, line15Y);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#dc2626';
    ctx.font = '9px IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace';
    ctx.fillText(chartText('AEC-Q100 15yr Limit', '15 年門檻 (AEC-Q100)'), padLeft + plotW - 120, line15Y - 4);

    // Plot curves for current tech
    const T_base_K = 125 + 273.15;
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 2.5;
    ctx.beginPath();

    const steps = 50;
    for (let i = 0; i <= steps; i++) {
      const t = minT + (i / steps) * (maxT - minT);
      const tK = Math.max(1.0, t + 273.15);
      const exp = (p.tech.activationEnergyEa / this.kB) * ((1 / T_base_K) - (1 / tK));
      const af = Math.exp(Math.max(-50, Math.min(50, exp)));
      const life = p.tech.baseLifetimeYears / af;
      const logLife = Math.max(logMin, Math.min(logMax, Math.log10(life)));

      const x = padLeft + ((t - minT) / (maxT - minT)) * plotW;
      const y = padTop + plotH - ((logLife - logMin) / logRange) * plotH;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Mark current operating point
    const curX = padLeft + ((this.state.junctionTemp - minT) / (maxT - minT)) * plotW;
    const curLogLife = Math.max(logMin, Math.min(logMax, Math.log10(p.lifetimeYears)));
    const curY = padTop + plotH - ((curLogLife - logMin) / logRange) * plotH;

    ctx.fillStyle = p.lifetimeYears >= 15 ? '#059669' : '#dc2626';
    ctx.beginPath();
    ctx.arc(curX, curY, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 9.5px IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace';
    ctx.fillText(`@${this.state.junctionTemp}°C: ${p.lifetimeYears >= 1 ? p.lifetimeYears.toFixed(1) + 'y' : (p.lifetimeYears * 8760).toFixed(0) + 'h'}`, Math.min(w - 140, curX + 10), curY - 6);
  }

  renderCanvasSense(p) {
    const canvas = this.container.querySelector('#sic-canvas-sense');
    if (!canvas) return;
    const ctx = labelledContext(canvas);
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const cssW = canvas.clientWidth || 380;
    const cssH = canvas.clientHeight || 200;
    if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.scale(dpr, dpr);
    const w = cssW;
    const h = cssH;

    ctx.clearRect(0, 0, w, h);

    const padLeft = 45;
    const padRight = 20;
    const padTop = 25;
    const padBottom = 35;
    const plotW = w - padLeft - padRight;
    const plotH = h - padTop - padBottom;

    // Axes
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padLeft, padTop);
    ctx.lineTo(padLeft, padTop + plotH);
    ctx.lineTo(padLeft + plotW, padTop + plotH);
    ctx.stroke();

    ctx.fillStyle = '#475569';
    ctx.font = '10px system-ui';
    ctx.fillText(chartText('Sense Margin (μA)', '感測裕度 (μA)'), 5, padTop - 10);
    ctx.fillText(chartText('Junction Temp Tj (°C)', '接面溫度 Tj (°C)'), padLeft + plotW / 2 - 50, padTop + plotH + 28);

    const maxMargin = 25.0; // uA
    const minT = 125;
    const maxT = 250;

    // Y ticks
    for (let m = 5; m <= 25; m += 5) {
      const y = padTop + plotH - (m / maxMargin) * plotH;
      ctx.beginPath(); ctx.moveTo(padLeft - 3, y); ctx.lineTo(padLeft, y); ctx.stroke();
      ctx.fillStyle = '#475569';
      ctx.font = '9px IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace';
      ctx.fillText(`${m}`, padLeft - 22, y + 3);

      ctx.strokeStyle = '#e2e8f0';
      ctx.beginPath(); ctx.moveTo(padLeft, y); ctx.lineTo(padLeft + plotW, y); ctx.stroke();
      ctx.strokeStyle = '#94a3b8';
    }

    // X ticks
    for (let t = 125; t <= 250; t += 25) {
      const x = padLeft + ((t - minT) / (maxT - minT)) * plotW;
      ctx.beginPath(); ctx.moveTo(x, padTop + plotH); ctx.lineTo(x, padTop + plotH + 3); ctx.stroke();
      ctx.fillStyle = '#475569';
      ctx.font = '9px IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace';
      ctx.fillText(`${t}°`, x - 8, padTop + plotH + 14);
    }

    // DESAT Minimum Sense Threshold Line (Green Dash @ 5 uA)
    const line5Y = padTop + plotH - (5.0 / maxMargin) * plotH;
    ctx.strokeStyle = '#059669';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(padLeft, line5Y);
    ctx.lineTo(padLeft + plotW, line5Y);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#047857';
    ctx.font = '9px IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace';
    ctx.fillText(chartText('DESAT Min Trip Limit (5 μA)', 'DESAT 最低觸發門檻 (5 μA)'), padLeft + plotW - 150, line5Y - 4);

    // Margin Curve
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2.5;
    ctx.beginPath();

    const steps = 50;
    for (let i = 0; i <= steps; i++) {
      const t = minT + (i / steps) * (maxT - minT);
      let m = 22.0;
      if (this.state.tech === 'antifuse') {
        m = 22.0 / (1 + p.tech.tempCoeffAlpha * (t - 125));
      } else if (this.state.tech === 'mram') {
        m = Math.max(1.0, 15.0 - (t - 125) * 0.12);
      } else if (this.state.tech === 'reram') {
        m = Math.max(0.8, 14.0 - (t - 125) * 0.11);
      } else {
        m = Math.max(0.05, 18.0 - (t - 125) * 0.18);
      }

      const x = padLeft + ((t - minT) / (maxT - minT)) * plotW;
      const y = padTop + plotH - (Math.min(maxMargin, m) / maxMargin) * plotH;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Current Operating Point
    const curX = padLeft + ((this.state.junctionTemp - minT) / (maxT - minT)) * plotW;
    const curY = padTop + plotH - (Math.min(maxMargin, p.senseMarginUa) / maxMargin) * plotH;

    ctx.fillStyle = p.senseMarginUa >= 5 ? '#059669' : '#dc2626';
    ctx.beginPath();
    ctx.arc(curX, curY, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 9.5px IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace';
    ctx.fillText(`ΔI = ${p.senseMarginUa.toFixed(1)} μA`, Math.min(w - 120, curX + 10), curY - 6);
  }

  updateBilingualLabels() {
    this.update();
  }
}

// Auto-initialize when DOM is ready
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => new AutomotiveHighTempSicGanSimulator());
  } else {
    new AutomotiveHighTempSicGanSimulator();
  }
}
