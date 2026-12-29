import { labelledContext, drawChartLegend, chartSize, chartText } from './chart-labels.js';
import { syncMetricCopy } from './模型數值複製.js';

/**
 * @fileoverview Post-Quantum Cryptography (PQC) & Hardware Root of Trust (RoT)
 * Physical Unclonable Function (PUF) Entropy Quality & Differential Power Analysis (DPA) Defense Simulator
 * 
 * First-principles modeling of physical side-channel vulnerability and PUF entropy characteristics:
 * 1. PUF Uniqueness & Inter-Chip Hamming Distance Gaussian Distribution:
 *    μ_inter = 50.0%, σ_inter = sqrt(0.25 / N_bits).
 * 2. PUF Reliability & Intra-Chip Bit Error Rate (BER) across operating temperatures:
 *    BER(T, VDD) = 1/N * Σ |R(T0, V0)_n ⊕ R(T, VDD)_n|.
 * 3. Side-Channel Leakage & Measurements to Disclosure (MTD):
 *    MTD ∝ 1 / ρ_max² ∝ (σ_noise² + σ_jitter²) / Δ_signal².
 * 4. Microscopic Physical Countermeasures:
 *    Differential complementary sensing, random current masking/blinding, clock jitter spreading,
 *    and low optical contrast of nano-filaments (not a guarantee against TEM or FIB readout).
 * 
 * @author SamHuang68
 * @license MIT
 */

/**
 * PQC Security Assurance Presets
 * @typedef {Object} PqcSecurityPreset
 * @property {string} id
 * @property {string} targetScheme 教學模型防護目標；保留欄位名稱相容性，不代表認證制度
 * @property {boolean} differentialSensing Differential Complementary Sensing Active
 * @property {boolean} currentBlinding Random Current Masking / Blinding Active
 * @property {boolean} randomJitter Dynamic Clock Jitter Active
 * @property {number} noiseSigma Circuit Noise Standard Deviation (Relative)
 * @property {{name: string, desc: string}} zh Traditional Chinese metadata
 * @property {{name: string, desc: string}} en English metadata
 */

export const PQC_SECURITY_PRESETS = Object.freeze({
  fips140_3_lvl4: {
    id: 'fips140_3_lvl4',
    targetScheme: 'Illustrative High Protection',
    differentialSensing: true,
    currentBlinding: true,
    randomJitter: true,
    noiseSigma: 4.8,
    zh: {
      name: '教學模型：高防護目標',
      desc: '差分感測＋電流偽裝＋時脈抖動；MTD > 10,000,000 次為啟發式參考，非標準要求。'
    },
    en: {
      name: 'Illustrative Model: High Protection Target',
      desc: 'Differential sensing + current blinding + clock jitter; MTD > 10M is a heuristic reference, not a standards requirement.'
    }
  },
  automotive_evita_high: {
    id: 'automotive_evita_high',
    targetScheme: 'Illustrative Medium Protection',
    differentialSensing: true,
    currentBlinding: true,
    randomJitter: false,
    noiseSigma: 2.4,
    zh: {
      name: '教學模型：中防護目標',
      desc: '差分感測＋電流雜訊遮罩；MTD > 500,000 次為啟發式參考，非車用安全認證門檻。'
    },
    en: {
      name: 'Illustrative Model: Medium Protection Target',
      desc: 'Differential sensing + current noise masking; MTD > 500k is a heuristic reference, not an automotive qualification threshold.'
    }
  },
  iot_commercial_secure: {
    id: 'iot_commercial_secure',
    targetScheme: 'Illustrative Basic Protection',
    differentialSensing: false,
    currentBlinding: true,
    randomJitter: false,
    noiseSigma: 1.1,
    zh: {
      name: '教學模型：基本防護目標',
      desc: '單端讀取＋基本電流平滑；MTD ≈ 60,000 次為啟發式參考，非認證門檻。'
    },
    en: {
      name: 'Illustrative Model: Basic Protection Target',
      desc: 'Single-ended read + basic current smoothing; MTD ≈ 60k is a heuristic reference, not a certification threshold.'
    }
  },
  legacy_unprotected: {
    id: 'legacy_unprotected',
    targetScheme: 'Illustrative Low Protection',
    differentialSensing: false,
    currentBlinding: false,
    randomJitter: false,
    noiseSigma: 0.35,
    zh: {
      name: '教學模型：低防護基準',
      desc: '直接單端讀取假設；MTD < 1,500 次為啟發式參考，不代表實測金鑰恢復。'
    },
    en: {
      name: 'Illustrative Model: Low Protection Baseline',
      desc: 'Assumed direct single-ended read; MTD < 1.5k is a heuristic reference, not measured key recovery.'
    }
  }
});

/**
 * Key Storage & PUF Topology Specifications
 * @typedef {Object} PqcStorageTopology
 * @property {string} id
 * @property {boolean} isPuf Whether topology is a true PUF
 * @property {number} pufInterHdMean Inter-chip Hamming Distance Mean (%)
 * @property {number} pufIntraBerPpm Intra-chip Native BER in PPM (1 PPM = 10^-6)
 * @property {boolean} opticalInvisibility No bit contrast in planar optical/SEM view (does not cover TEM sectioning)
 * @property {boolean} fibPvcImmune Passive Voltage Contrast (PVC) Probing Immunity
 * @property {number} baseSignalDelta Raw Side-Channel Signal Difference (Arbitrary Units)
 * @property {{name: string, type: string, pros: string, cons: string}} zh Traditional Chinese metadata
 * @property {{name: string, type: string, pros: string, cons: string}} en English metadata
 */

export const PQC_STORAGE_TOPOLOGIES = Object.freeze({
  antifuse_rot_puf: {
    id: 'antifuse_rot_puf',
    isPuf: true,
    pufInterHdMean: 50.02,
    pufIntraBerPpm: 0.15, // Native BER < 10^-6, requires virtually zero helper data
    opticalInvisibility: true, // No contrast in planar SEM; TEM can resolve a filament at high cost per bit (not scored)
    fibPvcImmune: false, // FIB voltage contrast read the OR of paired bitcells on a 40 nm part (memory-evidence P09)
    baseSignalDelta: 0.12,
    zh: {
      name: 'Logic AntiFuse 奈米微絲 PUF / RoT',
      type: '0-Mask 氧化層硬擊穿微絲 (歐姆導電態 vs 絕緣態)',
      pros: '俯視 SEM 看不出位元值；TEM 切片看得到微絲，但每一位元的成本很高。FIB 電壓對比已在一款 40 nm 產品上讀出相鄰兩位元的 OR，不能視為隱形。原生 BER < 10^-6 無需輔助數據 (Helper Data)；抗 DPA 洩漏極低。',
      cons: '為硬體物理單次燒寫 (OTP/PUF)，金鑰一旦綁定無法軟體覆寫。'
    },
    en: {
      name: 'Logic AntiFuse Nano-Filament PUF / RoT',
      type: '0-Mask Oxide Breakdown Filament (Ohmic vs Insulating)',
      pros: 'Planar SEM shows no bit value; TEM sections can resolve the filament, at a high cost per bit. FIB voltage contrast has read the OR of paired bitcells on a 40 nm product, so the cell is not invisible. Native BER < 10^-6 requires zero helper data; ultralow DPA leakage.',
      cons: 'Hardware OTP/PUF state is permanent and cannot be reprogrammed in software.'
    }
  },
  sram_puf_helper: {
    id: 'sram_puf_helper',
    isPuf: true,
    pufInterHdMean: 49.88,
    pufIntraBerPpm: 38000.0, // 3.8% native error rate!
    opticalInvisibility: true,
    fibPvcImmune: false, // Low-temp freezing allows active FIB probing
    baseSignalDelta: 0.55,
    zh: {
      name: 'SRAM 啟動狀態 PUF (需輔助數據)',
      type: '交叉耦合雙穩態反相器晶體管臨界電壓失配',
      pros: '純數位邏輯標準單元實現，無額外製程光罩。',
      cons: '原生 BER 高達 3.8%，必須在外部儲存 BCH 糾錯輔助數據 (Helper Data)，易遭遇輔助數據操控攻擊與低溫探針凍結讀取。'
    },
    en: {
      name: 'SRAM Startup PUF (Helper Data Dependent)',
      type: 'Cross-Coupled Bistable Inverter Threshold Mismatch',
      pros: 'Standard logic cell realization, zero extra masks.',
      cons: 'Native BER up to 3.8% necessitates external BCH Helper Data, vulnerable to helper manipulation and cryo-probing freeze attacks.'
    }
  },
  efuse_metal_poly: {
    id: 'efuse_metal_poly',
    isPuf: false,
    pufInterHdMean: 0.0,
    pufIntraBerPpm: 0.08,
    opticalInvisibility: false, // Huge physical crack visible under SEM
    fibPvcImmune: false,
    baseSignalDelta: 1.0, // Massive 10~15mA programming current and high read current
    zh: {
      name: '多晶矽 / 金屬 eFuse (傳統熔絲)',
      type: '電遷移大電流熔斷電阻 (物理結構撕裂)',
      pros: '邏輯製程標準庫廣泛支援、讀取電路極其簡單。',
      cons: '熔斷裂痕在 SEM 顯微鏡下一目了然；讀寫瞬態電流高達 15mA，產生巨大近場磁場與電源軌瞬變，易受 DPA 幾百次擊破。'
    },
    en: {
      name: 'Poly-Si / Metal eFuse (Legacy Fuse)',
      type: 'Electromigration Melt Link (Physical Gap Rupture)',
      pros: 'Widely supported in legacy foundries, trivial sense circuitry.',
      cons: 'Melt gaps directly visible under SEM; massive 15mA transient creates huge EM/power traces, broken by DPA in < 1,000 traces.'
    }
  },
  eflash_tunnel_trap: {
    id: 'eflash_tunnel_trap',
    isPuf: false,
    pufInterHdMean: 0.0,
    pufIntraBerPpm: 0.6,
    opticalInvisibility: true,
    fibPvcImmune: false, // Passive Voltage Contrast reveals stored electrons
    baseSignalDelta: 0.78,
    zh: {
      name: '浮閘 / 電荷捕獲 eFlash',
      type: '多晶矽浮閘儲存電子 (穿隧注入)',
      pros: '可多次覆寫更新韌體金鑰與密鑰證書。',
      cons: '浮閘電荷在 FIB-PVC（被動電壓對比）下可被直接測繪；高壓電荷泵在讀寫時產生特徵脈衝，DPA 側信道防護開銷高昂。'
    },
    en: {
      name: 'Floating-Gate / CT eFlash',
      type: 'Poly-Si Floating Gate Charge Storage (Tunneling)',
      pros: 'Reprogrammable for firmware keys and certificate updates.',
      cons: 'Trapped electrons measurable via FIB-PVC; high-voltage charge pump generates unique current spikes, making DPA defense costly.'
    }
  }
});

/**
 * Calculates PQC Hardware RoT & DPA Metrics from First Principles
 * 
 * @param {Object} params
 * @param {string} params.presetId
 * @param {string} params.topologyId
 * @param {number} [params.customNoise]
 * @param {boolean} [params.customDiff]
 * @param {boolean} [params.customBlinding]
 * @param {boolean} [params.customJitter]
 * @returns {Object} Comprehensive security metrics
 */
export function calculatePqcDpaMetrics(params = {}) {
  const safeParams = params && typeof params === 'object' ? params : {};
  const preset = (safeParams.presetId && typeof safeParams.presetId === 'string' && Object.hasOwn(PQC_SECURITY_PRESETS, safeParams.presetId))
    ? PQC_SECURITY_PRESETS[safeParams.presetId]
    : PQC_SECURITY_PRESETS.fips140_3_lvl4;
  const topology = (safeParams.topologyId && typeof safeParams.topologyId === 'string' && Object.hasOwn(PQC_STORAGE_TOPOLOGIES, safeParams.topologyId))
    ? PQC_STORAGE_TOPOLOGIES[safeParams.topologyId]
    : PQC_STORAGE_TOPOLOGIES.antifuse_rot_puf;

  const diffSensing = safeParams.customDiff !== undefined ? Boolean(safeParams.customDiff) : preset.differentialSensing;
  const blinding = safeParams.customBlinding !== undefined ? Boolean(safeParams.customBlinding) : preset.currentBlinding;
  const jitter = safeParams.customJitter !== undefined ? Boolean(safeParams.customJitter) : preset.randomJitter;
  const noiseSigma = Number.isFinite(Number(safeParams.customNoise)) ? Number(safeParams.customNoise) : (Number(preset.noiseSigma) || 3.0);

  // 1. Effective Side-Channel Signal Delta (Δ_signal)
  let effectiveDelta = topology.baseSignalDelta;
  if (diffSensing) {
    effectiveDelta *= 0.12; // Differential canceling reduces signal by ~88%
  }
  if (blinding) {
    effectiveDelta *= 0.25; // Random current masking dampens key correlation by 75%
  }

  // 2. Effective Noise & Jitter Variance (σ_total²)
  const jitterSigma = jitter ? 3.2 : 0.0;
  const totalNoiseSigma = Math.sqrt(noiseSigma ** 2 + jitterSigma ** 2);

  // 3. Peak Pearson Correlation Coefficient (ρ_max)
  // ρ = Δ_signal / sqrt(Δ_signal² + σ_total²)
  const rhoMax = effectiveDelta / Math.sqrt(effectiveDelta ** 2 + totalNoiseSigma ** 2);

  // 4. Measurements to Disclosure (MTD) First-Principles Formula:
  // MTD ≈ c * (z_alpha / ρ_max)^2, where c ≈ 4.5^2 ≈ 20.25 for 4.5-sigma significance
  const mtdRaw = 20.25 / Math.max(1e-8, rhoMax ** 2);
  const mtd = Math.min(1e8, Math.max(250, Math.round(mtdRaw)));

  // 5. PUF Entropy & Quality Metrics
  const interHd = topology.isPuf ? topology.pufInterHdMean : null;
  const intraBerPercent = (topology.pufIntraBerPpm / 10000.0); // Convert PPM to %
  const shannonEntropyPerBit = topology.isPuf ? (1.0 - (intraBerPercent / 100.0) * 0.15) : 0.0;

  // 6. Security Assurance Score (0 to 100)
  let securityScore = 0.0;
  // MTD component (up to 45 pts)
  if (mtd >= 5e6) securityScore += 45.0;
  else if (mtd >= 5e5) securityScore += 35.0;
  else if (mtd >= 5e4) securityScore += 22.0;
  else if (mtd >= 5e3) securityScore += 10.0;
  else securityScore += 2.0;

  // Physical geometry & invasive defense (up to 30 pts)
  if (topology.opticalInvisibility) securityScore += 15.0;
  if (topology.fibPvcImmune) securityScore += 15.0;

  // PUF entropy & zero helper data (up to 25 pts)
  if (topology.isPuf) {
    if (topology.pufIntraBerPpm < 1.0) securityScore += 25.0; // AntiFuse zero helper data
    else securityScore += 10.0; // SRAM PUF helper vulnerability
  } else {
    securityScore += 8.0; // Conventional storage
  }

  securityScore = Math.max(0.0, Math.min(100.0, Math.round(securityScore)));

  // 7. 教學評分分類；保留既有內部 ID 相容性，不對應認證或標準門檻。
  let verdictStatus = 'CRITICAL';
  if (securityScore >= 85) verdictStatus = 'LEVEL4_RESILIENT';
  else if (securityScore >= 65) verdictStatus = 'AUTOMOTIVE_QUALIFIED';
  else if (securityScore >= 40) verdictStatus = 'COMMERCIAL_BASIC';
  else verdictStatus = 'VULNERABLE';

  return {
    preset,
    topology,
    diffSensing,
    blinding,
    jitter,
    noiseSigma,
    effectiveDelta,
    totalNoiseSigma,
    rhoMax,
    mtd,
    interHd,
    intraBerPercent,
    shannonEntropyPerBit,
    securityScore,
    verdictStatus
  };
}

/**
 * Draws High-Resolution Security & DPA Canvas
 * 
 * @param {HTMLCanvasElement} canvas
 * @param {Object} metrics
 * @param {'cpa_correlation_traces' | 'puf_gaussian_hamming'} mode
 * @param {'zh' | 'en'} lang
 */
export function drawPqcDpaCanvas(canvas, metrics, mode, lang = 'zh') {
  if (!canvas) return;
  const ctx = labelledContext(canvas);
  if (!ctx) return;

  const dpr = window.devicePixelRatio || 1;
  const peakColor = metrics.rhoMax > 0.4 ? '#dc2626' : (metrics.rhoMax > 0.15 ? '#d97706' : '#059669');
  const legend = mode === 'cpa_correlation_traces' ? [
    { line: true, color: peakColor, text: peakColor, label: `${lang === 'zh' ? '正確金鑰峰值' : 'Correct Key Peak'}: ρmax = ${metrics.rhoMax.toFixed(3)}` },
    { label: chartText(`MTD ≈ ${metrics.mtd.toLocaleString()} traces`, `MTD ≈ ${metrics.mtd.toLocaleString()} 條軌跡`) }
  ] : metrics.topology.isPuf ? [
    { line: true, color: '#059669', text: '#047857', label: `${lang === 'zh' ? '模型分佈' : 'Modeled'}: μ = ${metrics.topology.pufInterHdMean.toFixed(2)}%, BER = ${Number(metrics.intraBerPercent.toPrecision(3))}%` },
    { line: true, dash: [3, 3], color: '#94a3b8', label: lang === 'zh' ? '理想 50.0% 高斯分佈' : 'Ideal 50.0% Gaussian' }
  ] : [];
  const legendFont = '10px IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace';
  const { width, height, band } = chartSize(canvas, ctx, legend, legendFont);

  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round((height + band) * dpr);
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

  const padLeft = 70;
  const padRight = 30;
  const padTop = 35;
  const padBottom = 45;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const legendSpot = band ? { x: 4, y: height + 2, maxWidth: width - 8 } : { x: padLeft + 8, y: padTop + 6, maxWidth: plotW - 16 };

  // Grid
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.06)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i <= 5; i++) {
    const y = padTop + (plotH / 5) * i;
    ctx.moveTo(padLeft, y);
    ctx.lineTo(padLeft + plotW, y);
  }
  for (let j = 0; j <= 6; j++) {
    const x = padLeft + (plotW / 6) * j;
    ctx.moveTo(x, padTop);
    ctx.lineTo(x, padTop + plotH);
  }
  ctx.stroke();

  if (mode === 'cpa_correlation_traces') {
    // Mode 1: CPA Pearson Correlation vs Clock Sample Time (0 to 100ns)
    // Plots 255 ghost candidate keys vs the 1 correct key candidate
    ctx.fillStyle = '#475569';
    ctx.font = '10px IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace';
    ctx.textAlign = 'center';
    for (let j = 0; j <= 5; j++) {
      const t = j * 20;
      const x = padLeft + (plotW / 5) * j;
      ctx.fillText(`${t} ns`, x, height - padBottom + 16);
    }

    ctx.textAlign = 'right';
    for (let i = 0; i <= 5; i++) {
      const rho = (1.0 - i * 0.4).toFixed(1); // 1.0 to -1.0
      const y = padTop + (plotH / 5) * i + 4;
      ctx.fillText(`${rho}`, padLeft - 8, y);
    }

    ctx.fillStyle = '#0284c7';
    ctx.font = '600 11px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(lang === 'zh' ? '相關係數 ρ(k, t)' : 'Pearson Correlation ρ(k, t)', padLeft, padTop - 12);

    ctx.textAlign = 'right';
    ctx.fillText(lang === 'zh' ? '時脈時間 (ns)' : 'Clock Time (ns)', width - padRight, height - 12);

    // Plot Ghost Keys (Noise Background)
    const numGhost = 15;
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.25)';
    ctx.lineWidth = 1;
    for (let g = 0; g < numGhost; g++) {
      ctx.beginPath();
      for (let j = 0; j <= 50; j++) {
        const x = padLeft + (plotW / 50) * j;
        const seed = (g * 13 + j * 7) % 23;
        const noise = (Math.sin(j * 0.5 + seed) * 0.12 * (1.0 / (1.0 + metrics.totalNoiseSigma * 0.5)));
        const y = padTop + plotH * (0.5 - noise * 0.5);
        if (j === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // 4.5-Sigma Noise Floor Boundary
    const noiseBound = 0.15 / (1.0 + metrics.totalNoiseSigma * 0.3);
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.5)';
    ctx.setLineDash([3, 3]);
    const boundY1 = padTop + plotH * (0.5 - noiseBound * 0.5);
    const boundY2 = padTop + plotH * (0.5 + noiseBound * 0.5);
    ctx.beginPath();
    ctx.moveTo(padLeft, boundY1);
    ctx.lineTo(padLeft + plotW, boundY1);
    ctx.moveTo(padLeft, boundY2);
    ctx.lineTo(padLeft + plotW, boundY2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Plot Correct Key Peak Curve
    ctx.strokeStyle = metrics.rhoMax > 0.4 ? '#dc2626' : (metrics.rhoMax > 0.15 ? '#d97706' : '#059669');
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let j = 0; j <= 50; j++) {
      const x = padLeft + (plotW / 50) * j;
      const peakCenter = 25; // 50ns
      const dist = (j - peakCenter) / 3.5;
      const gaussianPeak = metrics.rhoMax * Math.exp(-(dist ** 2));
      const jitterNoise = (Math.sin(j * 0.8) * 0.04);
      const val = gaussianPeak + jitterNoise;
      const y = padTop + plotH * (0.5 - val * 0.5);
      if (j === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    drawChartLegend(ctx, legend, { ...legendSpot, font: legendFont });

  } else {
    // Mode 2: PUF Inter-Chip Hamming Distance Gaussian Distribution (%)
    ctx.fillStyle = '#475569';
    ctx.font = '10px IBM Plex Mono, Consolas, Menlo, Noto Sans TC, PingFang TC, Microsoft JhengHei, monospace';
    ctx.textAlign = 'center';
    for (let j = 0; j <= 6; j++) {
      const pct = (35 + j * 5); // 35% to 65%
      const x = padLeft + (plotW / 6) * j;
      ctx.fillText(`${pct}%`, x, height - padBottom + 16);
    }

    ctx.textAlign = 'right';
    for (let i = 0; i <= 5; i++) {
      const p = (0.2 * (1 - i / 5)).toFixed(2);
      const y = padTop + (plotH / 5) * i + 4;
      ctx.fillText(`${p}`, padLeft - 8, y);
    }

    ctx.fillStyle = '#059669';
    ctx.font = '600 11px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(lang === 'zh' ? '機率密度 PDF' : 'Probability Density (PDF)', padLeft, padTop - 12);

    ctx.textAlign = 'right';
    ctx.fillText(lang === 'zh' ? '晶片間漢明距離 (%)' : 'Inter-Chip Hamming Distance (%)', width - padRight, height - 12);

    if (metrics.topology.isPuf) {
      // Plot Ideal 50% Gaussian Curve
      ctx.strokeStyle = 'rgba(100, 116, 139, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      for (let j = 0; j <= 60; j++) {
        const xPct = 35 + (30) * (j / 60);
        const x = padLeft + (plotW / 60) * j;
        const z = (xPct - 50.0) / 2.5;
        const pdf = (1.0 / (2.5 * Math.sqrt(2 * Math.PI))) * Math.exp(-0.5 * (z ** 2));
        const y = padTop + plotH * (1.0 - pdf / 0.2);
        if (j === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Plot Actual Topology Gaussian Curve
      const mean = metrics.topology.pufInterHdMean;
      const sigma = metrics.topology.id === 'antifuse_rot_puf' ? 2.45 : 3.8;
      ctx.strokeStyle = '#059669';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let j = 0; j <= 60; j++) {
        const xPct = 35 + (30) * (j / 60);
        const x = padLeft + (plotW / 60) * j;
        const z = (xPct - mean) / sigma;
        const pdf = (1.0 / (sigma * Math.sqrt(2 * Math.PI))) * Math.exp(-0.5 * (z ** 2));
        const y = padTop + plotH * (1.0 - pdf / 0.2);
        if (j === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      drawChartLegend(ctx, legend, { ...legendSpot, font: legendFont });

    } else {
      // Non-PUF notice
      ctx.fillStyle = '#dc2626';
      ctx.font = '13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        lang === 'zh' ? '此拓撲非物理不可克隆 (Non-PUF)，無隨機微觀熵分佈' : 'Topology is Non-PUF: zero physical microscopic entropy distribution',
        padLeft + plotW / 2,
        padTop + plotH / 2
      );
    }
  }
}

/**
 * Initializes the PQC & Hardware RoT DPA Simulator
 * 
 * @param {string} containerId
 */
export function initPqcDpaSimulator(containerId) {
  const root = document.getElementById(containerId);
  if (!root) return;

  let currentPresetId = 'fips140_3_lvl4';
  let currentTopologyId = 'antifuse_rot_puf';
  let currentMode = 'cpa_correlation_traces';

  const presetSelect = root.querySelector('#pqc-preset-select');
  const topologySelect = root.querySelector('#pqc-topology-select');
  const diffCheck = root.querySelector('#pqc-diff-check');
  const blindingCheck = root.querySelector('#pqc-blinding-check');
  const jitterCheck = root.querySelector('#pqc-jitter-check');
  const noiseSlider = root.querySelector('#pqc-noise-slider');
  const canvas = root.querySelector('#pqc-rot-dpa-canvas');

  const modeCpaBtn = root.querySelector('#pqc-mode-cpa-btn');
  const modePufBtn = root.querySelector('#pqc-mode-puf-btn');

  function getLang() {
    return (window.HubLanguage?.get() || document.documentElement.dataset.language || document.documentElement.lang || 'en').startsWith('zh') ? 'zh' : 'en';
  }

  function readConfig() {
    return {
      presetId: currentPresetId,
      topologyId: currentTopologyId,
      customDiff: diffCheck ? diffCheck.checked : undefined,
      customBlinding: blindingCheck ? blindingCheck.checked : undefined,
      customJitter: jitterCheck ? jitterCheck.checked : undefined,
      customNoise: noiseSlider ? Number(noiseSlider.value) : undefined
    };
  }

  function update() {
    const lang = getLang();
    const metrics = calculatePqcDpaMetrics(readConfig());

    // Update Slider Labels
    const noiseValEl = root.querySelector('#pqc-noise-val');
    if (noiseValEl) noiseValEl.textContent = `σ = ${metrics.noiseSigma.toFixed(2).replace(/0$/, '')}`;

    // Update Metric Badges
    const mtdEl = root.querySelector('#pqc-metric-mtd');
    if (mtdEl) {
      mtdEl.textContent = metrics.mtd >= 1e7 ? '> 10,000,000' : metrics.mtd.toLocaleString();
      mtdEl.style.color = metrics.mtd >= 5e5 ? '#047857' : (metrics.mtd >= 5e4 ? '#b45309' : '#b91c1c');
    }

    const rhoEl = root.querySelector('#pqc-metric-rho');
    if (rhoEl) rhoEl.textContent = metrics.rhoMax.toFixed(3);

    const berEl = root.querySelector('#pqc-metric-ber');
    if (berEl) {
      berEl.textContent = metrics.topology.isPuf ? `${metrics.intraBerPercent.toFixed(4)}%` : 'N/A';
    }

    const scoreEl = root.querySelector('#pqc-metric-score');
    if (scoreEl) {
      scoreEl.textContent = `${metrics.securityScore} / 100`;
      scoreEl.style.color = metrics.securityScore >= 80 ? '#047857' : (metrics.securityScore >= 55 ? '#b45309' : '#b91c1c');
    }

    // Update Verdict Text
    const verdictEl = root.querySelector('#pqc-verdict-banner');
    if (verdictEl) {
      const topoName = lang === 'zh' ? metrics.topology.zh.name : metrics.topology.en.name;
      const pros = lang === 'zh' ? metrics.topology.zh.pros : metrics.topology.en.pros;
      const cons = lang === 'zh' ? metrics.topology.zh.cons : metrics.topology.en.cons;

      verdictEl.innerHTML = `
        <div style="font-weight: 700; margin-bottom: 4px; color: ${metrics.securityScore >= 80 ? '#047857' : (metrics.securityScore >= 55 ? '#92400e' : '#b91c1c')}">
          ${metrics.verdictStatus === 'LEVEL4_RESILIENT' ? (lang === 'zh' ? '教學模型評分：高防護區間' : 'Illustrative Model Score: High Protection Range') :
            (metrics.verdictStatus === 'AUTOMOTIVE_QUALIFIED' ? (lang === 'zh' ? '教學模型評分：中防護區間' : 'Illustrative Model Score: Medium Protection Range') :
             (metrics.verdictStatus === 'COMMERCIAL_BASIC' ? (lang === 'zh' ? '教學模型評分：基本防護區間' : 'Illustrative Model Score: Basic Protection Range') :
              (lang === 'zh' ? '教學模型評分：低防護區間' : 'Illustrative Model Score: Low Protection Range')))}
        </div>
        <div style="font-size: 0.85rem; line-height: 1.45; color: #334155;">
          ${lang === 'zh' ? 'MTD 與評分門檻為教學啟發式，不能推導 FIPS、SESIP、PSA 或車用安全認證，也不證明實際金鑰恢復。以下拓撲特性為模型假設：' : 'MTD and score thresholds are teaching heuristics. They do not establish FIPS, SESIP, PSA, or automotive qualification, or measured key recovery. The topology properties below are model assumptions:'}
          <strong>${topoName}:</strong> ${pros} <span style="opacity: 0.85">${cons}</span>
        </div>
      `;
    }

    // Draw Canvas
    if (canvas) {
      drawPqcDpaCanvas(canvas, metrics, currentMode, lang);
    }

    // 複製狀態獨立呈現，不改動模型數值。
    syncMetricCopy([mtdEl, rhoEl, berEl, scoreEl]);
    const exportControl = root.querySelector('#pqc-export-csv-btn');
    if (exportControl) {
      exportControl.textContent = lang === 'zh' ? '📥 匯出目前防護的全部拓撲 CSV' : '📥 Export All Topologies with Current Defenses CSV';
      exportControl.setAttribute('aria-label', lang === 'zh' ? '依目前預設與自訂防護條件，匯出全部儲存拓撲的 MTD 掃描 CSV' : 'Export an MTD sweep of all storage topologies using the current preset and custom defenses');
    }
  }

  // Export CSV Action for PQC DPA Defense Simulator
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
  if (presetContainer && !presetContainer.querySelector('#pqc-export-csv-btn')) {
    const exportBtn = document.createElement('button');
    exportBtn.id = 'pqc-export-csv-btn';
    exportBtn.type = 'button';
    exportBtn.style.cssText = 'margin-top: 6px; padding: 4px 10px; font-size: 12px; font-weight: 600; border-radius: 4px; border: 1px solid #0284c7; background: #f0f9ff; color: #0284c7; cursor: pointer;';
    const initialLang = getLang();
    exportBtn.textContent = initialLang === 'zh' ? '📥 匯出目前防護的全部拓撲 CSV' : '📥 Export All Topologies with Current Defenses CSV';
    exportBtn.setAttribute('aria-label', initialLang === 'zh' ? '依目前預設與自訂防護條件，匯出全部儲存拓撲的 MTD 掃描 CSV' : 'Export an MTD sweep of all storage topologies using the current preset and custom defenses');
    exportBtn.addEventListener('click', () => {
      const config = readConfig();
      let csv = '預設,拓撲,差動感測,電流遮蔽,時脈抖動,雜訊標準差,MTD,最高相關係數,內部位元錯誤率_pct,安全分數\n';
      for (const topologyId of Object.keys(PQC_STORAGE_TOPOLOGIES)) {
        const res = calculatePqcDpaMetrics({...config, topologyId});
        csv += `${res.preset.id},${res.topology.id},${res.diffSensing ? 1 : 0},${res.blinding ? 1 : 0},${res.jitter ? 1 : 0},${res.noiseSigma.toFixed(2).replace(/0$/, '')},${res.mtd},${res.rhoMax.toFixed(4)},${res.intraBerPercent.toFixed(4)},${res.securityScore}\n`;
      }
      downloadCsv(`PQC_全部拓撲掃描_目前自訂防護_${config.presetId}.csv`, csv);
    });
    presetContainer.appendChild(exportBtn);
  }

  function syncModeBtnStyles() {
    if (modeCpaBtn) {
      const isActive = currentMode === 'cpa_correlation_traces';
      modeCpaBtn.style.background = isActive ? '#0284c7' : '#f1f5f9';
      modeCpaBtn.style.color = isActive ? '#ffffff' : '#475569';
      modeCpaBtn.style.borderColor = isActive ? '#0284c7' : '#cbd5e1';
      modeCpaBtn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    }
    if (modePufBtn) {
      const isActive = currentMode === 'puf_gaussian_hamming';
      modePufBtn.style.background = isActive ? '#0284c7' : '#f1f5f9';
      modePufBtn.style.color = isActive ? '#ffffff' : '#475569';
      modePufBtn.style.borderColor = isActive ? '#0284c7' : '#cbd5e1';
      modePufBtn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    }
  }

  // Event Listeners
  if (presetSelect) {
    presetSelect.addEventListener('change', (e) => {
      currentPresetId = e.target.value;
      const preset = PQC_SECURITY_PRESETS[currentPresetId];
      if (preset) {
        if (diffCheck) diffCheck.checked = preset.differentialSensing;
        if (blindingCheck) blindingCheck.checked = preset.currentBlinding;
        if (jitterCheck) jitterCheck.checked = preset.randomJitter;
        if (noiseSlider) noiseSlider.value = preset.noiseSigma;
      }
      update();
    });
  }

  if (topologySelect) {
    topologySelect.addEventListener('change', (e) => {
      currentTopologyId = e.target.value;
      update();
    });
  }

  if (diffCheck) diffCheck.addEventListener('change', update);
  if (blindingCheck) blindingCheck.addEventListener('change', update);
  if (jitterCheck) jitterCheck.addEventListener('change', update);
  if (noiseSlider) noiseSlider.addEventListener('input', update);

  if (modeCpaBtn) {
    modeCpaBtn.addEventListener('click', () => {
      currentMode = 'cpa_correlation_traces';
      modeCpaBtn.classList.add('active');
      if (modePufBtn) modePufBtn.classList.remove('active');
      syncModeBtnStyles();
      update();
    });
  }

  if (modePufBtn) {
    modePufBtn.addEventListener('click', () => {
      currentMode = 'puf_gaussian_hamming';
      modePufBtn.classList.add('active');
      if (modeCpaBtn) modeCpaBtn.classList.remove('active');
      syncModeBtnStyles();
      update();
    });
  }

  syncModeBtnStyles();

  // Language and resize listeners
  window.addEventListener('hub:language-change', update);
  window.addEventListener('languagechange', update);
  window.addEventListener('resize', update);
  const observer = new MutationObserver(() => update());
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  // Initial render
  update();
}
