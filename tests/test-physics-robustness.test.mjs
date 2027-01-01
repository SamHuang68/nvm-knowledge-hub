import { calculateMacroOverhead } from '../ip-architect-macro-overhead-calculator.js';
import { calculateAteTestCost } from '../ip-architect-ate-test-cost-calculator.js';
import { calculateArrheniusRetention } from '../ip-architect-arrhenius-auto-extrapolator.js';
import { calculateGaaTunneling } from '../gaa-nanosheet-tunneling-leakage-simulator.js';
import { calculateBspdnThermalImpact } from '../bspdn-backside-power-thermal-simulator.js';
import { calculateSubthresholdSer } from '../iot-subthreshold-ser-simulator.js';
import { calculateEvBmsLogging } from '../ev-bms-cmti-isolation-journal-simulator.js';

import test from 'node:test';
import assert from 'node:assert/strict';

// Import all 49 physical calculation functions
import { calculateAdvancedFinfetGaa } from '../advanced-finfet-gaa-simulator.js';
import { calculatePackagingPdkMetrics } from '../advanced-packaging-pdks-simulator.js';
import { calculateAutomotiveAsilMetrics } from '../automotive-asild-ecc-simulator.js';
import { calculateAutomotiveHbm4Metrics } from '../automotive-hbm4-scrubbing-simulator.js';
import { logAxis } from '../chart-labels.js';
import { calculateAutomotiveLoadDumpClamp } from '../automotive-load-dump-clamp-simulator.js';
import { calculateBcdTrimming } from '../bcd-trimming-simulator.js';
import { calculateBspdnMetrics } from '../bspdn-envm-ir-drop-simulator.js';
import { calculateChipletHeteroMetrics } from '../chiplet-3d-hetero-nvm-simulator.js';
import { calculateChipletUcieNvm } from '../chiplet-ucie-nvm-simulator.js';
import { calculateCimAnalogMac } from '../cim-analog-mac-simulator.js';
import { calculateCimMacMetrics } from '../cim-neuromorphic-mac-simulator.js';
import { calculateCimNnDegradation } from '../cim-nn-accuracy-degradation-simulator.js';
import { calculateCpoTrimMetrics } from '../cpo-optical-trim-simulator.js';
import { calculateCpoSiphMetrics } from '../cpo-siph-nvm-simulator.js';
import { calculateCryoNvmMetrics } from '../cryo-cmos-quantum-nvm-simulator.js';
import { calculateCryoQubitReadout } from '../cryo-qubit-readout-simulator.js';
import { calculateCryoRadhardMetrics } from '../cryo-radhard-nvm-simulator.js';
import { calculateCryogenicPhysics } from '../cryogenic-nvm-physics-simulator.js';
import { calculateCxlPoolingMetrics } from '../cxl-memory-pooling-simulator.js';
import { calculateDeepSpaceMetrics } from '../deep-space-sel-retention-simulator.js';
import { calculateDifferentialSensing } from '../differential-sensing-simulator.js';
import { calculateDpaCpaLeakage } from '../dpa-cpa-leakage-simulator.js';
import { calculateHbm4ProbeMetrics } from '../hbm4-base-die-repair-probe-simulator.js';
import { calculateHybridBondingMetrics } from '../hybrid-bonding-tsv-kgd-simulator.js';
import { calculateMcuVectorPatch } from '../mcu-vector-patch-simulator.js';
import { calculateNanosheetBspdnNvm } from '../nanosheet-bspdn-nvm-simulator.js';
import { calculateNormallyOffEnergy } from '../normally-off-energy-harvesting-simulator.js';
import { calculatePqcStorageMetrics } from '../pqc-hardware-rot-ledger-simulator.js';
import { calculatePqcKeyStorage } from '../pqc-key-storage-simulator.js';
import { calculatePqcDpaMetrics } from '../pqc-rot-dpa-simulator.js';
import { calculatePufReconstruction } from '../puf-reconstruction-simulator.js';
import { calculateRadMetrics } from '../rad-hard-nvm-simulator.js';
import { calculateSpaceRadiationHardening } from '../space-radiation-hardening-simulator.js';
import { calculateGdpw300mm, calculateSramYieldRecovery } from '../sram-yield-bira-simulator.js';
import { calculateSubthresholdMetrics } from '../subthreshold-lowvoltage-nvm-simulator.js';
import { calculateTddbWeibull } from '../tddb-weibull-simulator.js';
import { calculateVertical3dMetrics } from '../vertical-3d-nvm-simulator.js';
import { calculateCuCuBondingMetrics } from '../cu-cu-hybrid-bonding-stress-simulator.js';
import { calculateAutomotiveHighTempSicGanMetrics } from '../automotive-high-temp-sic-gan-simulator.js';
import { calculateTunnelingBreakdownMetrics } from '../tunneling-breakdown-simulator.js';
import { formatCurrentDensity, tunnelingBarrierGeometry } from '../tunneling-breakdown-simulator.js';
import { calculateHardwareTrojanPemMetrics } from '../supply-chain-hardware-trojan-pem-simulator.js';
import { calculatePufNistRandomness } from '../puf-nist-randomness-evaluator.js';
import { calculateAttackPotential } from '../attack-resistance-evaluator.js';
import { calculateWaferCostTco } from '../wafer-cost-tco-calculator.js';
import { calculateBlackboxJournal } from '../automotive-blackbox-journal-calculator.js';
import { calculateCimMetrics } from '../cim-efficiency-calculator.js';
import { calculateDemuraLutStorage } from '../demura-lut-calculator.js';
import { calculateIotEnergyBudget } from '../iot-energy-tradeoff-calculator.js';
import { calculatePqcRotBudget } from '../pqc-rot-budget-calculator.js';
import { calculateUcieInterconnect } from '../ai-chiplet-ucie-interconnect-simulator.js';
import { calculateCryoSuperconductingNvm } from '../cryo-superconducting-qubit-nvm-simulator.js';
import { calculatePqcLfiResistance } from '../pqc-lfi-laser-fault-injection-simulator.js';
import { calculateCpoPhotonicTuning } from '../cpo-photonic-thermal-tuning-nvm-simulator.js';
import { antifuseRetentionYears } from '../teaching-model-shared.js';
import { calculateMissionProfileAging } from '../automotive-mission-profile.js';

// 本次契約案例獨立命名，可只執行受影響模型，不重跑整套回歸。
test('模型契約：未知與繼承技術鍵完整備援至 AntiFuse', () => {
  for (const junctionTemp of [125, 175]) {
    const expected = calculateAutomotiveHighTempSicGanMetrics({ tech: 'antifuse', junctionTemp });
    for (const tech of [undefined, null, '', 'unknown', '__proto__', 'constructor', 'toString', 'hasOwnProperty']) {
      assert.deepEqual(calculateAutomotiveHighTempSicGanMetrics({ tech, junctionTemp }), expected,
        `${String(tech)} 在 ${junctionTemp}°C 必須使用同一組有效技術參數與公式`);
    }
  }
});

test('模型契約：四種合法技術保留 125°C 基準', () => {
  const expected = [
    ['antifuse', antifuseRetentionYears(125), 22, null, 1e-18],
    ['mram', 10, 15, 60, 4.37825538134826e-27],
    ['reram', 5, 14, null, 1e-12],
    ['eflash', 15, 18, null, 1e-10],
  ];
  for (const [tech, lifetimeYears, senseMarginUa, deltaBarrier, ber] of expected) {
    const result = calculateAutomotiveHighTempSicGanMetrics({ tech, junctionTemp: 125 });
    assert.equal(result.af, 1);
    assert.equal(result.lifetimeYears, lifetimeYears);
    assert.equal(result.senseMarginUa, senseMarginUa);
    assert.equal(result.deltaBarrier, deltaBarrier);
    assert.ok(Math.abs(result.ber - ber) <= ber * 1e-12, `${tech} 位元錯誤率基準`);
    assert.deepEqual(Object.keys(result).sort(), ['af', 'ber', 'deltaBarrier', 'desatLatencyNs', 'lifetimeYears', 'senseMarginUa', 'snrDb', 'tech'].sort());
  }
});

test('模型契約：AntiFuse 留存共用同一組假設，任務判定跟著倍數走', () => {
  assert.ok(Math.abs(antifuseRetentionYears(175) - 10) < 1e-9, '175°C 的教學假設是 10 年');
  assert.equal(calculateAutomotiveHighTempSicGanMetrics({ tech: 'antifuse', junctionTemp: 175 }).lifetimeYears.toFixed(6), '10.000000');
  assert.equal(calculateBlackboxJournal({ nvmTechKey: 'antifuse_dense', junctionTempC: 175 }).deratedRetentionYears, 10);

  // 電池管理情境：只有 AntiFuse 達到門檻，頁面不得寫三種都通過
  const { results } = calculateMissionProfileAging({ presetId: 'ev_bms_grade2' });
  assert.deepEqual(Object.values(results).map(r => r.retentionMargin >= 1), [true, false, false]);

  // 加熱器不是記憶體，不得給留存年數
  assert.equal(calculateCpoSiphMetrics({ techId: 'active_thermal_heater' }).isMemory, false);
});

test('模型契約：合法技術在 125 至 175°C 保留溫度方向性', () => {
  for (const tech of ['antifuse', 'mram', 'reram', 'eflash']) {
    const lower = calculateAutomotiveHighTempSicGanMetrics({ tech, junctionTemp: 125 });
    const higher = calculateAutomotiveHighTempSicGanMetrics({ tech, junctionTemp: 175 });
    assert.ok(higher.lifetimeYears < lower.lifetimeYears, `${tech} 模型壽命隨溫度下降`);
    assert.ok(higher.senseMarginUa < lower.senseMarginUa, `${tech} 模型感測裕度隨溫度下降`);
    assert.ok(higher.desatLatencyNs > lower.desatLatencyNs, `${tech} 模型讀取延遲隨溫度增加`);
    if (tech === 'antifuse') assert.equal(higher.ber, lower.ber);
    else assert.ok(higher.ber > lower.ber, `${tech} 模型位元錯誤率隨溫度增加`);
  }
});

test('模型契約：穿隧數值與公開回傳欄位保留原版基準', () => {
  // 固定值來自 fb2119f64f0fc13ef64ca5623ec46bdaa6dbcfc6 的正常情境；不在測試中重抄公式。
  const cases = [
    [{ tox: 2.2, vox: 3.5 }, 15.909090909090907, 1.7661838751272148],
    // 直接穿隧區改為與 FN 連續的梯形能障式後，此列由舊式的 −18 下限改為新值；FN 列維持原版基準。
    [{ tox: 3.5, vox: 1.2 }, 3.428571428571428, -8.98555216835221],
    [{ tox: 2, vox: 4.2 }, 21, 3.6617869066941604],
    [{ tox: 1.8, vox: 7.5 }, 41.666666666666664, 6],
    [{ tox: 10, vox: 1 }, 1, -18],
    [{ tox: 0.1, vox: 15 }, 1500, 6],
  ];
  for (const [input, eox, logJ] of cases) {
    const result = calculateTunnelingBreakdownMetrics(input);
    assert.ok(Math.abs(result.eox - eox) < 1e-10);
    assert.ok(Math.abs(result.logJ - logJ) < 1e-12);
    assert.equal(result.tox, input.tox);
    assert.equal(result.vox, input.vox);
    assert.deepEqual(Object.keys(result).sort(), ['tox', 'vox', 'eox', 'logJ', 'mechanism', 'state'].sort());
  }
});

test('模型契約：穿隧電場分區的公開代碼保留相容性', () => {
  for (const [vox, state] of [[3.999, 'safe'], [4, 'stress'], [9.999, 'stress'], [10, 'injection'], [12.999, 'injection'], [13, 'breakdown']]) {
    assert.equal(calculateTunnelingBreakdownMetrics({ tox: 10, vox }).state, state, `${vox} MV/cm 的分區`);
  }
});

test('模型契約：穿隧機制與低偏壓電流下限保留相容性', () => {
  for (const [vox, mechanism] of [[0, 'retention'], [0.05, 'retention'], [0.050001, 'direct'], [3.149999, 'direct'], [3.15, 'fn']]) {
    const result = calculateTunnelingBreakdownMetrics({ tox: 2.2, vox });
    assert.equal(result.mechanism, mechanism, `${vox} V 的機制`);
    if (vox <= 0.05) assert.equal(result.logJ, -18);
  }
});

test('模型契約：穿隧 J–V 在 Φ_B 兩側連續', () => {
  // 直接穿隧與 FN 是同一能障穿隧電流的兩個極限；Φ_B ± 0.01 V 不得出現數量級跳階。
  for (const tox of [1, 2, 2.2, 3.5, 5, 6]) {
    const below = calculateTunnelingBreakdownMetrics({ tox, vox: 3.15 - 0.01 });
    const above = calculateTunnelingBreakdownMetrics({ tox, vox: 3.15 + 0.01 });
    assert.equal(below.mechanism, 'direct');
    assert.equal(above.mechanism, 'fn');
    assert.ok(Math.abs(below.logJ - above.logJ) < 0.3, `${tox} nm 在 Φ_B 兩側差 ${Math.abs(below.logJ - above.logJ)} 個數量級`);
  }
});

test('模型契約：穿隧 log J 在繪圖範圍內隨 Vox 單調不減', () => {
  // 涵蓋畫布的 151 點與 1 mV 細格，厚度涵蓋滑桿 1.0–6.0 nm。
  for (let tenth = 10; tenth <= 60; tenth += 5) {
    const tox = tenth / 10;
    for (const steps of [150, 10000]) {
      let previous = -Infinity;
      for (let i = 0; i <= steps; i++) {
        const vox = (i / steps) * 10;
        const { logJ } = calculateTunnelingBreakdownMetrics({ tox, vox });
        assert.ok(logJ >= previous, `${tox} nm 在 ${vox} V 下降：${previous} → ${logJ}`);
        previous = logJ;
      }
    }
  }
});

test('模型契約：能帶圖的能障形狀與穿隧距離和電流模型一致', () => {
  // 能帶圖與剖面只讀同一個模型：形狀對應機制分界，穿隧距離在 Φ_B 相接、之後隨 Vox 縮短。
  for (let tenth = 10; tenth <= 60; tenth += 5) {
    const tox = tenth / 10;
    let previous = Infinity;
    for (let i = 1; i <= 1000; i++) {
      const vox = i / 100;
      const geometry = tunnelingBarrierGeometry({ tox, vox });
      const metrics = calculateTunnelingBreakdownMetrics({ tox, vox });
      assert.equal(geometry.eox, metrics.eox);
      assert.equal(geometry.shape === 'triangle', metrics.mechanism === 'fn', `${tox} nm / ${vox} V 形狀與機制不一致`);
      assert.ok(Math.abs(geometry.gateEdgeEv - (3.15 - vox)) < 1e-12);
      if (geometry.shape === 'trapezoid') assert.equal(geometry.tunnelNm, tox);
      else assert.ok(Math.abs(geometry.tunnelNm - 3.15 * tox / vox) < 1e-9, `${tox} nm / ${vox} V 轉折點`);
      assert.ok(geometry.tunnelNm <= previous + 1e-12, `${tox} nm 在 ${vox} V 穿隧距離變長`);
      previous = geometry.tunnelNm;
    }
    const below = tunnelingBarrierGeometry({ tox, vox: 3.15 - 1e-6 });
    const above = tunnelingBarrierGeometry({ tox, vox: 3.15 });
    assert.ok(Math.abs(below.tunnelNm - above.tunnelNm) < 1e-5, `${tox} nm 在 Φ_B 穿隧距離不連續`);
  }
});

test('模型契約：Vox ≥ Φ_B 的 FN 數值與修正前相同', () => {
  // 固定值取自 29066de 的 FN 分支輸出；只驗 FN 側未被連續化改動。
  for (const [tox, vox, logJ] of [[5, 3.15, -9.447706192290177], [5, 3.2, -9.164747530541536], [5, 4, -5.57800186465627], [2, 3.2, 1.8099094064100028], [1, 3.16, 5.751020820382987]]) {
    const result = calculateTunnelingBreakdownMetrics({ tox, vox });
    assert.equal(result.mechanism, 'fn');
    assert.ok(Math.abs(result.logJ - logJ) < 1e-12, `${tox} nm / ${vox} V`);
  }
});

test('模型契約：穿隧電流密度以科學記號顯示', () => {
  for (const [logJ, text] of [[1.8, '6.3×10¹'], [-8.7, '2.0×10⁻⁹'], [0, '1.0×10⁰'], [1.99999, '1.0×10²'], [2.9999999999999996, '1.0×10³'], [-0.5, '3.2×10⁻¹'], [-13.5, '3.2×10⁻¹⁴'], [12.3, '2.0×10¹²'], [-18, '1.0×10⁻¹⁸']]) {
    assert.equal(formatCurrentDensity(logJ), text, `log J = ${logJ}`);
  }
});

const allCalculators = [
  { name: 'calculateAdvancedFinfetGaa', fn: calculateAdvancedFinfetGaa },
  { name: 'calculatePackagingPdkMetrics', fn: calculatePackagingPdkMetrics },
  { name: 'calculateAutomotiveAsilMetrics', fn: calculateAutomotiveAsilMetrics },
  { name: 'calculateAutomotiveHbm4Metrics', fn: calculateAutomotiveHbm4Metrics },
  { name: 'calculateAutomotiveLoadDumpClamp', fn: calculateAutomotiveLoadDumpClamp },
  { name: 'calculateBcdTrimming', fn: calculateBcdTrimming },
  { name: 'calculateBspdnMetrics', fn: calculateBspdnMetrics },
  { name: 'calculateChipletHeteroMetrics', fn: calculateChipletHeteroMetrics },
  { name: 'calculateChipletUcieNvm', fn: calculateChipletUcieNvm },
  { name: 'calculateCimAnalogMac', fn: calculateCimAnalogMac },
  { name: 'calculateCimMacMetrics', fn: calculateCimMacMetrics },
  { name: 'calculateCimNnDegradation', fn: calculateCimNnDegradation },
  { name: 'calculateCpoTrimMetrics', fn: calculateCpoTrimMetrics },
  { name: 'calculateCpoSiphMetrics', fn: calculateCpoSiphMetrics },
  { name: 'calculateCryoNvmMetrics', fn: calculateCryoNvmMetrics },
  { name: 'calculateCryoQubitReadout', fn: calculateCryoQubitReadout },
  { name: 'calculateCryoRadhardMetrics', fn: calculateCryoRadhardMetrics },
  { name: 'calculateCryogenicPhysics', fn: calculateCryogenicPhysics },
  { name: 'calculateCxlPoolingMetrics', fn: calculateCxlPoolingMetrics },
  { name: 'calculateDeepSpaceMetrics', fn: calculateDeepSpaceMetrics },
  { name: 'calculateDifferentialSensing', fn: calculateDifferentialSensing },
  { name: 'calculateDpaCpaLeakage', fn: calculateDpaCpaLeakage },
  { name: 'calculateHbm4ProbeMetrics', fn: calculateHbm4ProbeMetrics },
  { name: 'calculateHybridBondingMetrics', fn: calculateHybridBondingMetrics },
  { name: 'calculateMcuVectorPatch', fn: calculateMcuVectorPatch },
  { name: 'calculateNanosheetBspdnNvm', fn: calculateNanosheetBspdnNvm },
  { name: 'calculateNormallyOffEnergy', fn: calculateNormallyOffEnergy },
  { name: 'calculatePqcStorageMetrics', fn: calculatePqcStorageMetrics },
  { name: 'calculatePqcKeyStorage', fn: calculatePqcKeyStorage },
  { name: 'calculatePqcDpaMetrics', fn: calculatePqcDpaMetrics },
  { name: 'calculatePufReconstruction', fn: calculatePufReconstruction },
  { name: 'calculateRadMetrics', fn: calculateRadMetrics },
  { name: 'calculateSpaceRadiationHardening', fn: calculateSpaceRadiationHardening },
  { name: 'calculateGdpw300mm', fn: () => calculateGdpw300mm(10.0, 10.0) },
  { name: 'calculateSramYieldRecovery', fn: calculateSramYieldRecovery },
  { name: 'calculateSubthresholdMetrics', fn: calculateSubthresholdMetrics },
  { name: 'calculateTddbWeibull', fn: calculateTddbWeibull },
  { name: 'calculateVertical3dMetrics', fn: calculateVertical3dMetrics },
  { name: 'calculateCuCuBondingMetrics', fn: calculateCuCuBondingMetrics },
  { name: 'calculateAutomotiveHighTempSicGanMetrics', fn: calculateAutomotiveHighTempSicGanMetrics },
  { name: 'calculateTunnelingBreakdownMetrics', fn: calculateTunnelingBreakdownMetrics },
  { name: 'calculateHardwareTrojanPemMetrics', fn: calculateHardwareTrojanPemMetrics },
  { name: 'calculatePufNistRandomness', fn: calculatePufNistRandomness },
  { name: 'calculateAttackPotential', fn: calculateAttackPotential },
  { name: 'calculateWaferCostTco', fn: calculateWaferCostTco },
  { name: 'calculateBlackboxJournal', fn: calculateBlackboxJournal },
  { name: 'calculateCimMetrics', fn: calculateCimMetrics },
  { name: 'calculateDemuraLutStorage', fn: calculateDemuraLutStorage },
  { name: 'calculateIotEnergyBudget', fn: calculateIotEnergyBudget },
  { name: 'calculatePqcRotBudget', fn: calculatePqcRotBudget },
  { name: 'calculateUcieInterconnect', fn: calculateUcieInterconnect },
  { name: 'calculateCryoSuperconductingNvm', fn: calculateCryoSuperconductingNvm },
  { name: 'calculatePqcLfiResistance', fn: calculatePqcLfiResistance },
  { name: 'calculateCpoPhotonicTuning', fn: calculateCpoPhotonicTuning }
];

function checkNoNaN(obj, prefix = '') {
  if (obj === null || obj === undefined) return;
  if (typeof obj === 'number') {
    assert.ok(!Number.isNaN(obj), `NaN detected at ${prefix}`);
    assert.ok(Number.isFinite(obj), `Infinite number detected at ${prefix}`);
    return;
  }
  if (typeof obj === 'object') {
    for (const [key, val] of Object.entries(obj)) {
      checkNoNaN(val, `${prefix}.${key}`);
    }
  }
}

test('Physical Calculators: Empty Object Default Invocation', () => {
  for (const { name, fn } of allCalculators) {
    let res;
    try {
      res = fn({});
    } catch (err) {
      assert.fail(`${name}({}) threw an exception: ${err.message}`);
    }
    assert.ok(res !== undefined, `${name}({}) must return a result object`);
    checkNoNaN(res, name);
  }
});

test('Physical Calculators: Undefined Argument Invocation', () => {
  for (const { name, fn } of allCalculators) {
    let res;
    try {
      res = fn();
    } catch (err) {
      assert.fail(`${name}() threw an exception: ${err.message}`);
    }
    assert.ok(res !== undefined, `${name}() must return a result object`);
    checkNoNaN(res, name);
  }
});

test('Physical Calculators: Extreme Values & Boundary Fuzzing', () => {
  const extremeValues = [
    -1000, -273.15, -100, -1, 0, 0.000001, 1, 100, 300, 500, 1000, 1e6, 1e12,
    Number.MIN_VALUE, Number.MAX_VALUE, Number.EPSILON
  ];

  for (const { name, fn } of allCalculators) {
    for (const val of extremeValues) {
      try {
        const res = fn({
          tempC: val,
          junctionTempC: val,
          vdd: val,
          voltage: val,
          tempK: val,
          missionYears: val,
          capacityKb: Math.abs(val) || 1,
          frequencyGhz: val,
        });
        assert.ok(res !== undefined, `${name} returned undefined for value ${val}`);
      } catch (err) {
        assert.fail(`${name} crashed on extreme value ${val}: ${err.message}`);
      }
    }
  }
});

test('Physical Calculators: 10,000 Random Float Noise Invocations (No Crashes)', () => {
  const noiseGenerators = [
    () => (Math.random() - 0.5) * 1000,
    () => Math.random() * 1e8,
    () => -Math.random() * 500,
    () => Math.random() < 0.1 ? 0 : Math.random(),
    () => NaN,
    () => Infinity,
    () => -Infinity,
  ];

  for (let iter = 0; iter < 10000; iter++) {
    const calcIndex = iter % allCalculators.length;
    const { name, fn } = allCalculators[calcIndex];
    const gen = noiseGenerators[iter % noiseGenerators.length];

    const payload = {
      tempC: gen(),
      junctionTempC: gen(),
      vdd: gen(),
      voltage: gen(),
      tempK: gen(),
      capacityKb: Math.abs(gen()) || 256,
      missionYears: gen(),
      frequencyGhz: gen(),
    };

    try {
      const res = fn(payload);
      assert.ok(res !== undefined, `${name} returned undefined during fuzz iteration ${iter}`);
    } catch (err) {
      assert.fail(`${name} crashed during fuzz iteration ${iter}: ${err.message}`);
    }
  }
});

test('Physical Calculators: Structural Mutation & String Coercion Fuzzing (1,000 runs)', () => {
  const mutationSamples = [
    { tempC: '125', voltage: '0.85', vdd: '1.2' },
    { tempC: true, voltage: false, missionYears: '10' },
    { tempC: '', vdd: '', capacityKb: '512' },
    { tempC: '  ', voltage: '  ', dutyCycleKey: 'invalid_duty' },
    { tempC: -0, voltage: 0, missionYears: 0 },
    { tempC: 85, voltage: 1.0, presetId: 'unknown_preset_key_test' },
    { tempC: 25, voltage: 0.5, topologyId: 'nonexistent_topology' },
    { tempC: 150, voltage: 1.5, modelId: 'nonexistent_model' },
  ];

  for (const { name, fn } of allCalculators) {
    for (const sample of mutationSamples) {
      try {
        const res = fn(sample);
        assert.ok(res !== undefined, `${name} must return result on structural mutation`);
      } catch (err) {
        assert.fail(`${name} crashed on mutation sample: ${err.message}`);
      }
    }
  }
});

test('Physical Calculators: Suite 6 - Gb-Scale Capacity & Terabit Memory Boundary Stress', () => {
  const gbCapacities = [
    1024 * 1024,        // 1 Gb
    4 * 1024 * 1024,    // 4 Gb
    16 * 1024 * 1024,   // 16 Gb
    64 * 1024 * 1024,   // 64 Gb
    128 * 1024 * 1024,  // 128 Gb (HBM4/CXL scale)
    1024 * 1024 * 1024, // 1 Tb (Extrapolation boundary)
  ];

  for (const { name, fn } of allCalculators) {
    for (const cap of gbCapacities) {
      try {
        const res = fn({
          capacityKb: cap,
          macroBitCapacity: cap,
          arraySizeKb: cap,
          dieSizeMm2: 120.0,
          channelCount: 128,
        });
        assert.ok(res !== undefined, `${name} must handle ${cap} Kb without crashing`);
        checkNoNaN(res, `${name}_GbCap_${cap}`);
      } catch (err) {
        assert.fail(`${name} crashed on capacity ${cap} Kb: ${err.message}`);
      }
    }
  }
});

test('Physical Calculators: Suite 7 - Sub-Kelvin & Extreme Plasma Temperature Boundaries', () => {
  const extremeTemperatures = [
    { tempK: 0.001, tempC: -273.149 }, // 1 mK Sub-Kelvin
    { tempK: 0.1, tempC: -273.05 },    // 100 mK Dilution Mixing Chamber
    { tempK: 4.2, tempC: -268.95 },    // 4.2 K Liquid Helium
    { tempK: 77.0, tempC: -196.15 },   // 77 K Liquid Nitrogen
    { tempK: 733.15, tempC: 460.0 },   // Venus surface
    { tempK: 1273.15, tempC: 1000.0 }, // SiC processing plasma
    { tempK: 5273.15, tempC: 5000.0 }, // Ultra-extreme thermal redline
  ];

  for (const { name, fn } of allCalculators) {
    for (const { tempK, tempC } of extremeTemperatures) {
      try {
        const res = fn({
          tempK,
          tempC,
          ambientTempC: tempC,
          operatingTempK: tempK,
          targetTempC: tempC,
        });
        assert.ok(res !== undefined, `${name} must return valid object at ${tempK} K / ${tempC} °C`);
        checkNoNaN(res, `${name}_Temp_${tempK}K`);
      } catch (err) {
        assert.fail(`${name} crashed at temperature ${tempK} K / ${tempC} °C: ${err.message}`);
      }
    }
  }
});

test('物理計算器：Suite 8－3D 階梯極端層數與既有節點預設邊界', () => {
  const extreme3DConfigs = [
    { tierCount: 32, metalThicknessNm: 40.0, nodeKey: 'tsmc_n2_nanosheet' },
    { tierCount: 64, metalThicknessNm: 25.0, nodeKey: 'tsmc_a16_spr' },
    { tierCount: 128, metalThicknessNm: 15.0, nodeKey: 'intel_18a_powervia' },
    { tierCount: 256, metalThicknessNm: 10.0, nodeKey: 'foundry_14a_advanced' },
    { tierCount: 512, metalThicknessNm: 5.0, nodeKey: 'tsmc_a16_spr' },
    { tierCount: 1024, metalThicknessNm: 2.0, nodeKey: 'foundry_14a_advanced' },
  ];

  for (const { name, fn } of allCalculators) {
    for (const cfg of extreme3DConfigs) {
      try {
        const res = fn({
          tierCount: cfg.tierCount,
          metalThicknessNm: cfg.metalThicknessNm,
          arrayLengthUm: 200.0,
          customArrayMb: 8.0,
          customActivityRatePct: 25.0,
          nodeKey: cfg.nodeKey,
        });
        assert.ok(res !== undefined, `${name} 必須安全處理 ${cfg.tierCount} 層配置`);
        checkNoNaN(res, `${name}_3DTiers_${cfg.tierCount}L`);
      } catch (err) {
        assert.fail(`${name} 處理 ${cfg.tierCount} 層配置時失敗：${err.message}`);
      }
    }
  }
});

test('物理計算器：Suite 9－CiM 漂移、PQC 雜訊與 PUF 熵邊界', () => {
  const extremeSecurityCiMConfigs = [
    { noiseSigma: 0.0, driftTimeHours: 1, eccCapabilityT: 0, agingYears: 0 },
    { noiseSigma: 0.1, driftTimeHours: 10, eccCapabilityT: 4, agingYears: 1 },
    { noiseSigma: 2.5, driftTimeHours: 100, eccCapabilityT: 12, agingYears: 10 },
    { noiseSigma: 10.0, driftTimeHours: 1000, eccCapabilityT: 18, agingYears: 20 },
    { noiseSigma: 50.0, driftTimeHours: 10000, eccCapabilityT: 24, agingYears: 30 },
    { noiseSigma: 100.0, driftTimeHours: 87600, eccCapabilityT: 30, agingYears: 50 },
  ];

  for (const { name, fn } of allCalculators) {
    for (const cfg of extremeSecurityCiMConfigs) {
      try {
        const res = fn({
          customNoise: cfg.noiseSigma,
          eccCapabilityT: cfg.eccCapabilityT,
          agingYears: cfg.agingYears,
          wireResistanceOhm: 5.0,
          ...(name === 'calculateCimAnalogMac' ? { nominalAdcBits: 8 } :
            ['calculateCimMacMetrics', 'calculateCimNnDegradation'].includes(name) ? { adcResolutionBits: 8 } : {}),
          driftTimeHours: cfg.driftTimeHours,
        });
        assert.ok(res !== undefined, `${name} 必須安全處理 Suite 9 邊界條件`);
        checkNoNaN(res, `${name}_Suite9_Noise_${cfg.noiseSigma}`);
      } catch (err) {
        assert.fail(`${name} 處理 Suite 9 邊界條件時失敗：${err.message}`);
      }
    }
  }
});

test('物理計算器：Suite 10－Cu-Cu 混合鍵合、高溫 SiC/GaN、量子穿隧與硬體木馬極限物理應力', () => {
  const extreme3DAndPowerConfigs = [
    { annealTemp: 150, opTemp: -40, cmpDishing: 0.1, padHeight: 0.5, junctionTemp: 125, tox: 0.8, vox: 1.0 },
    { annealTemp: 300, opTemp: 85, cmpDishing: 3.0, padHeight: 1.5, junctionTemp: 175, tox: 1.5, vox: 3.3 },
    { annealTemp: 380, opTemp: 150, cmpDishing: 6.0, padHeight: 3.0, junctionTemp: 225, tox: 2.2, vox: 5.0 },
    { annealTemp: 450, opTemp: 250, cmpDishing: 12.0, padHeight: 5.0, junctionTemp: 280, tox: 3.5, vox: 8.5 },
    { annealTemp: 600, opTemp: 350, cmpDishing: 20.0, padHeight: 10.0, junctionTemp: 350, tox: 5.0, vox: 15.0 },
  ];

  for (const { name, fn } of allCalculators) {
    for (const cfg of extreme3DAndPowerConfigs) {
      try {
        const res = fn({
          annealTemp: cfg.annealTemp,
          opTemp: cfg.opTemp,
          cmpDishing: cfg.cmpDishing,
          padHeight: cfg.padHeight,
          junctionTemp: cfg.junctionTemp,
          tox: cfg.tox,
          vox: cfg.vox,
          substrateThickUm: 5.0,
          opticalShieldDb: 30,
          trojanPayloadPpm: 200,
        });
        assert.ok(res !== undefined, `${name} 必須安全處理 Suite 10 極限應力條件`);
        checkNoNaN(res, `${name}_Suite10_Tanneal_${cfg.annealTemp}`);
      } catch (err) {
        assert.fail(`${name} 處理 Suite 10 極限應力條件時失敗：${err.message}`);
      }
    }
  }
});

test('物理計算器：Suite 11－PUF NIST 統計、AVA_VAN 攻擊潛力與晶圓 TCO 經濟學極值邊界', () => {
  const extremeSecurityAndTcoConfigs = [
    { presetId: 'antifuse_neopuf_quantum', annualWaferVolume: 500, dieAreaMm2: 2.0, customMaskAdders: 0 },
    { presetId: 'sram_startup_uncompensated', annualWaferVolume: 5000, dieAreaMm2: 10.0, customMaskAdders: 2 },
    { presetId: 'otp_differential_mismatch', annualWaferVolume: 30000, dieAreaMm2: 25.0, customMaskAdders: 4 },
    { presetId: 'degraded_biased_source', annualWaferVolume: 100000, dieAreaMm2: 100.0, customMaskAdders: 8 },
    { presetId: 'antifuse_neopuf_quantum', annualWaferVolume: 500000, dieAreaMm2: 200.0, customMaskAdders: 12 },
  ];

  for (const { name, fn } of allCalculators) {
    for (const cfg of extremeSecurityAndTcoConfigs) {
      try {
        const res = fn({
          presetId: cfg.presetId,
          annualWaferVolume: cfg.annualWaferVolume,
          dieAreaMm2: cfg.dieAreaMm2,
          customMaskAdders: cfg.customMaskAdders,
          elapsedTime: 'ext',
          expertise: 'multiple',
          knowledge: 'critical',
          access: 'unlimited',
          equipment: 'multibespoke',
          activeMesh: true,
          zeroization: true,
        });
        assert.ok(res !== undefined, `${name} 必須安全處理 Suite 11 邊界條件`);
        checkNoNaN(res, `${name}_Suite11_TCOVol_${cfg.annualWaferVolume}`);
      } catch (err) {
        assert.fail(`${name} 處理 Suite 11 邊界條件時失敗：${err.message}`);
      }
    }
  }
});

test('物理計算器：Suite 12－車規黑盒子日誌、CIM 陣列效率與 De-Mura 顯示儲存邊界', () => {
  const suite12Configs = [
    { faultPresetKey: 'powertrain_inverter', nvmTechKey: 'logic_mtp_ee', bufferSizeKb: 128 },
    { faultPresetKey: 'adas_radar_fail', nvmTechKey: 'embedded_flash', bufferSizeKb: 256 },
    { faultPresetKey: 'bms_thermal_runaway', nvmTechKey: 'antifuse_otp', bufferSizeKb: 512 },
    { arraySize: 128, deviceKey: 'reram', adcBits: 4, freqMHz: 50 },
    { arraySize: 512, deviceKey: 'mram', adcBits: 8, freqMHz: 200 },
    { width: 1920, height: 1080, planes: 3, binSize: 4, bitsPerChannel: 8 },
    { width: 3840, height: 2160, planes: 4, binSize: 2, bitsPerChannel: 10 },
  ];

  for (const { name, fn } of allCalculators) {
    for (const cfg of suite12Configs) {
      try {
        const res = fn(cfg);
        assert.ok(res !== undefined, `${name} 必須安全處理 Suite 12 邊界條件`);
        checkNoNaN(res, `${name}_Suite12`);
      } catch (err) {
        assert.fail(`${name} 處理 Suite 12 邊界條件時失敗：${err.message}`);
      }
    }
  }
});

test('物理計算器：Suite 13－超低功耗 IoT 節點能耗折衝與 PQC 信任根預算極限', () => {
  const suite13Configs = [
    { profileId: 'tiered_antifuse', batteryId: 'cr2032', wakeIntervalSec: 1.0, activeDurationMs: 2.0 },
    { profileId: 'logic_mtp_heavy', batteryId: 'aa_lithium', wakeIntervalSec: 60.0, activeDurationMs: 10.0 },
    { dsaId: 'ml_dsa_65', kemId: 'ml_kem_768', certDepth: 2, keySlots: 4, rollbackBits: 128 },
    { dsaId: 'slh_dsa_128s', kemId: null, pubKeyMode: 'hash', certDepth: 1, keySlots: 2, pufHelperBytes: 512 },
    { dsaId: 'ml_dsa_87', kemId: 'ml_kem_1024', includeClassical: true, includeStatefulHash: true, keySlots: 8 },
  ];

  for (const { name, fn } of allCalculators) {
    for (const cfg of suite13Configs) {
      try {
        const res = fn(cfg);
        assert.ok(res !== undefined, `${name} 必須安全處理 Suite 13 邊界條件`);
        checkNoNaN(res, `${name}_Suite13`);
      } catch (err) {
        assert.fail(`${name} 處理 Suite 13 邊界條件時失敗：${err.message}`);
      }
    }
  }
});

test('物理計算器：Suite 14－先進封裝異質整合、深低溫量子與極限輻射硬化極限壓力測試', () => {
  const suite14Configs = [
    // 先進封裝與背面供電 (BSPDN, Hetero Chiplet, Nanosheet)
    { interconnectPitchUm: 0.5, powerDensityWcm2: 150.0, layerCount: 4, dieThicknessUm: 20 },
    { interconnectPitchUm: 35.0, powerDensityWcm2: 5.0, layerCount: 16, dieThicknessUm: 150 },
    { bspdnResistanceMohm: 0.05, irDropTargetMv: 5.0, nanosheetWidthNm: 12.0, nanosheetCount: 3 },
    // 深低溫量子與深太空 (Cryo Qubit Readout, Deep Space SEL)
    { temperatureKelvin: 0.015, qubitCount: 128, readoutFrequencyGhz: 6.5, magneticFieldTesla: 0.0 },
    { temperatureKelvin: 4.2, qubitCount: 1024, readoutFrequencyGhz: 8.0, magneticFieldTesla: 2.5 },
    { missionYears: 25.0, heavyIonFluxCm2: 1e8, tidDoseKrad: 2500.0, temperatureKelvin: 40.0 },
    // 後量子密碼硬體信任根 (PQC Key Storage, RoT DPA Defense)
    { algoKey: 'ml_kem_1024', mediaKey: 'antifuse_append_log', customUpdateCycles: 1e6, customArrayCapacityKb: 256 },
    { algoKey: 'slh_dsa_256f', mediaKey: 'embedded_flash_high_wear', customUpdateCycles: 50000, customArrayCapacityKb: 512 },
    { presetId: 'fips140_3_lvl4', topologyId: 'antifuse_rot_puf', customNoise: 5.0, customDiff: true, customBlinding: true },
    // 輻射硬化、超低壓次臨界與 3D 垂直 NVM (Rad-hard, Subthreshold, Vertical 3D)
    { tidDoseKrad: 5000.0, heavyIonLet: 120.0, presetKey: 'deep_space_jupiter', techKey: 'antifuse_ohmic' },
    { customVdd: 0.28, customTempC: -40.0, customCapacityKb: 128, topologyId: 'antifuse_lowvoltage' },
    { customVdd: 1.15, customTempC: 125.0, customCapacityKb: 1024, topologyId: 'sonos_lowvoltage' },
    { tierCount: 192, metalThicknessNm: 15.0, arrayLengthUm: 250.0, conductorId: 'ruthenium_ru_ald' },
    { tierCount: 16, metalThicknessNm: 40.0, arrayLengthUm: 50.0, conductorId: 'molybdenum_mo_pvd' }
  ];

  for (const { name, fn } of allCalculators) {
    for (const cfg of suite14Configs) {
      try {
        const res = fn(cfg);
        assert.ok(res !== undefined, `${name} 必須安全處理 Suite 14 邊界條件`);
        checkNoNaN(res, `${name}_Suite14`);
      } catch (err) {
        assert.fail(`${name} 處理 Suite 14 邊界條件時失敗：${err.message}`);
      }
    }
  }
});

// Suite 15: CPO 矽光子熱漂移、CXL 延遲階層化、CiM 精度衰退與常關閉採集極限壓力測試
test('Suite 15: CPO 矽光子熱漂移、CXL 延遲階層化、CiM 精度衰退與常關閉採集極限壓力測試', () => {
  const suite15Configs = [
    // 1. CPO 矽光子熱漂移與微環失諧極限 (CPO SiPh Wavelength Detuning & Laser Power)
    { presetKey: 'switch_51t_cpo', techKey: 'antifuse_nonvolatile_trim', tempC: -40.0, wavelengthShiftPm: -500.0 },
    { presetKey: 'switch_102t_cpo', techKey: 'thermal_heater_dac', tempC: 150.0, wavelengthShiftPm: 600.0 },
    { presetKey: 'switch_51t_cpo', techKey: '__proto__', tempC: 85.0, wavelengthShiftPm: 0.0 },

    // 2. CXL 記憶體池化階層延遲與頻寬極限 (CXL Memory Pooling Tiered Latency & Bandwidth)
    { presetKey: 'ai_cluster_training', poolSizeTb: 128.0, hotHitRatioPct: 99.9, switchLatencyNs: 35.0 },
    { presetKey: 'in_memory_db_hana', poolSizeTb: 2.0, hotHitRatioPct: 0.1, switchLatencyNs: 120.0 },
    { presetKey: '__proto__', poolSizeTb: 16.0, hotHitRatioPct: 80.0, switchLatencyNs: 65.0 },

    // 3. CiM 類神經推論精度衰退與 ADC 量化雜訊 (CiM NN Accuracy Degradation & Quantization)
    { workloadKey: 'resnet50_imagenet', deviceKey: 'reram_oxram_mlc', adcResolutionBits: 4, retentionHours: 1.0, temperatureC: -40.0 },
    { workloadKey: 'bert_base_nlp', deviceKey: 'pcm_gst_phase_change', adcResolutionBits: 8, retentionHours: 100000.0, temperatureC: 150.0 },
    { workloadKey: 'llama3_edge_7b', deviceKey: '__proto__', adcResolutionBits: 6, retentionHours: 87600.0, temperatureC: 85.0 },

    // 4. 常關閉物聯網能量採集微平衡 (Normally-Off Energy Harvesting Balance)
    { sourceKey: 'indoor_solar_100lux', memoryKey: 'antifuse_normally_off', customCapacitorUf: 220.0, customDutyCyclePct: 0.001 },
    { sourceKey: 'rf_wireless_1m', memoryKey: 'eflash_charge_pump', customCapacitorUf: 10.0, customDutyCyclePct: 50.0 },
    { sourceKey: '__proto__', memoryKey: '__proto__', customCapacitorUf: 47.0, customDutyCyclePct: 1.0 },

    // 5. 深低溫量子 CMOS 與高能重離子防禦 (Cryo-CMOS & Radhard First Principles)
    { presetKey: 'cryo_dilution_fridge_4k', techKey: 'antifuse_ohmic_filament', customTempK: 0.05, readBiasMv: 1200.0 },
    { presetKey: 'cryo_space_deep_orbit', techKey: 'ferroelectric_fet', customTempK: 350.0, readBiasMv: 50.0 },
    { presetId: 'quantum_cryo_4k', topologyId: 'antifuse_radhard', customTempK: 4.2, customTidKrad: 5000.0, customLet: 100.0 },
    { presetId: '__proto__', topologyId: '__proto__', customTempK: 77.0, customTidKrad: 100.0, customLet: 30.0 },

    // 6. 側信道洩漏與抗 DPA/CPA 防禦評估 (DPA/CPA Side-Channel Leakage & MTD)
    { presetKey: 'fpga_unprotected_aes', defenseKey: 'none_single_ended', noiseStd: 0.1, sampleRateGsps: 0.2 },
    { presetKey: 'asic_masked_dual_rail', defenseKey: 'shuffling_jitter', noiseStd: 10.0, sampleRateGsps: 20.0 },
    { presetKey: '__proto__', defenseKey: '__proto__', noiseStd: 1.0, sampleRateGsps: 2.5 },

    // 7. 晶圓製造成本與生命週期 TCO 經濟學 (Wafer Cost & TCO Foundry Economics)
    { processId: '28nm_hpc', envmId: 'antifuse_logic', dieAreaMm2: 1.0, annualWaferVolume: 500 },
    { processId: '16nm_finfet', envmId: 'mram_spin_torque', dieAreaMm2: 200.0, annualWaferVolume: 500000 },
    { processId: '__proto__', envmId: '__proto__', dieAreaMm2: 25.0, annualWaferVolume: 30000 }
  ];

  for (const { name, fn } of allCalculators) {
    for (const cfg of suite15Configs) {
      try {
        const res = fn(cfg);
        assert.ok(res !== undefined, `${name} 必須安全處理 Suite 15 邊界條件`);
        checkNoNaN(res, `${name}_Suite15`);
      } catch (err) {
        assert.fail(`${name} 處理 Suite 15 邊界條件時失敗：${err.message}`);
      }
    }
  }
});





// Suite 16: 先進 GAA 微縮、車用負載突波、極端溫度外插與 Chiplet 異質互連壓力測試
test('Suite 16: 先進 GAA 微縮、車用負載突波、極端溫度外插與 Chiplet 異質互連壓力測試', () => {
  const suite16Configs = [
    // 1. 先進 FinFET / GAA 奈米片電場突波與極端薄膜
    { nodeId: 'tsmc_n3_gaa', appliedVolt: 8.5, tempC: 175.0 },
    { nodeId: 'planar_28hpc', appliedVolt: 0.4, tempC: -40.0 },
    { nodeId: '__proto__', appliedVolt: 12.0, tempC: 250.0 },

    // 2. 先進封裝 PDK D2D 互連與高散熱壓力
    { presetId: 'tsmc_soic_x_3d', traceLengthMm: 50.0, diePowerWatts: 2000.0, dataRateGbps: 64.0 },
    { presetId: 'intel_foveros_direct', traceLengthMm: 0.1, diePowerWatts: 10.0, dataRateGbps: 0.5 },
    { presetId: '__proto__', traceLengthMm: 120.0, diePowerWatts: 5000.0, dataRateGbps: 128.0 },

    // 3. 車規 ISO 16750-2 負載突波鉗位極限
    { pulseKey: 'iso16750_pulse5a_unsuppressed', topologyKey: 'active_fet_surge_stopper', temperatureC: 175, clampLimitV: 65.0 },
    { pulseKey: 'iso7637_pulse5b_clamped', topologyKey: 'hybrid_multistage', temperatureC: -40, clampLimitV: 14.0 },
    { pulseKey: '__proto__', topologyKey: '__proto__', temperatureC: 220, clampLimitV: 80.0 },

    // 4. 800V SiC/GaN 牽引高溫活化能極限外插
    { junctionTemp: 250.0, tech: 'antifuse' },
    { junctionTemp: -40.0, tech: 'mram' },
    { junctionTemp: 300.0, tech: '__proto__' },

    // 5. UCIe 32 GT/s Chiplet 異質互連與熱應力
    { topologyKey: 'chiplet_ucie_advanced', roleKey: 'ai_weight_table', computePowerWatts: 250.0, ambientTempC: 105.0, busWidthLanes: 64 },
    { topologyKey: 'base_die_3d_stack', roleKey: 'secure_boot_rot', computePowerWatts: 5.0, ambientTempC: -40.0, busWidthLanes: 4 },
    { topologyKey: '__proto__', roleKey: '__proto__', computePowerWatts: 500.0, ambientTempC: 150.0, busWidthLanes: 128 },

    // 6. 金星登陸器 460°C 極限保持與重離子 SEL 注入
    { presetId: 'venus_lander_460c', techId: 'sic_widebandgap_envm', targetTempC: 500.0, peakLetMev: 120.0, missionYears: 20.0 },
    { presetId: 'jupiter_icy_moons', techId: 'antifuse_soi_radhard', targetTempC: -150.0, peakLetMev: 15.0, missionYears: 0.1 },
    { presetId: '__proto__', techId: '__proto__', targetTempC: 600.0, peakLetMev: 200.0, missionYears: 100.0 }
  ];

  for (const { name, fn } of allCalculators) {
    for (const cfg of suite16Configs) {
      try {
        const res = fn(cfg);
        assert.ok(res !== undefined, `${name} 必須安全處理 Suite 16 邊界條件`);
        checkNoNaN(res, `${name}_Suite16`);
      } catch (err) {
        assert.fail(`${name} 處理 Suite 16 邊界條件時失敗：${err.message}`);
      }
    }
  }
});
// 混合輸入防護不能代替模型契約；本案以具名有效輸入確認實際路徑。
test('CPO 契約：有效預設、溫度響應與非法鍵回退', () => {
  const heater = calculateCpoSiphMetrics({presetId: 'ai_accelerator_oio', techId: 'active_thermal_heater', ambientTempC: 85, laserPowerMw: 60, channelCount: 32});
  assert.equal(heater.preset.id, 'ai_accelerator_oio');
  assert.equal(heater.tech.id, 'active_thermal_heater');
  assert.equal(heater.actualTechPowerTotalW, heater.baselineHeaterPowerTotalW);
  assert.equal(heater.savedTuningPowerW, 0);
  assert.equal(heater.powerSavingsPercent, 0);
  const base = {presetId: 'hyperscale_cpo_51t', techId: 'antifuse_zero_static', laserPowerMw: 100, channelCount: 64};
  const cool = calculateCpoSiphMetrics({...base, ambientTempC: 85});
  const hot = calculateCpoSiphMetrics({...base, ambientTempC: 105});
  assert.ok(Math.abs(hot.junctionTempC - cool.junctionTempC - 20) < 1e-9);
  assert.equal(hot.deltaT, cool.deltaT);
  assert.equal(hot.wavelengthDriftNm, cool.wavelengthDriftNm);
  assert.ok(hot.accelerationFactor > cool.accelerationFactor);
  assert.ok(hot.estimatedRetentionYears < cool.estimatedRetentionYears);
  for (const key of ['__proto__', 'constructor', '不存在的預設']) {
    assert.deepEqual(calculateCpoSiphMetrics({...base, presetId: key, techId: key, ambientTempC: 85}), cool);
  }
});

// Null-Safety Suite: 驗證所有 50 款物理計算器在接受 null 參數時能安全優雅降級，絕不崩潰且不輸出 NaN/Infinity
test('Physical Calculators: Null Argument Robustness (All 50 Calculators)', () => {
  for (const { name, fn } of allCalculators) {
    let res;
    try {
      res = fn(null);
    } catch (err) {
      assert.fail(`${name}(null) threw an exception: ${err.message}`);
    }
    assert.ok(res !== undefined, `${name}(null) must return a valid result`);
    checkNoNaN(res, `${name}_null`);
  }
});

// Suite 17: 類腦神經形態 CiM、650V/800V DESAT、深低溫量子與 CXL 記憶體池化壓力測試
test('Suite 17: 類腦神經形態 CiM、650V/800V DESAT、深低溫量子與 CXL 記憶體池化壓力測試', () => {
  const suite17Configs = [
    // 1. 類腦神經形態 (Neuromorphic) CiM 與類比 MAC 突波
    { arrayRows: 1024, arrayCols: 1024, cellBits: 4, inputBits: 8, vReadMv: 200, driftCoeff: 0.15, tempC: 125.0 },
    { arrayRows: 64, arrayCols: 64, cellBits: 1, inputBits: 1, vReadMv: 50, driftCoeff: 0.001, tempC: -40.0 },
    { arrayRows: 2048, arrayCols: 2048, cellBits: 8, inputBits: 16, vReadMv: 500, driftCoeff: 0.5, tempC: 175.0 },
    { arrayRows: '__proto__', arrayCols: '__proto__', cellBits: '__proto__', inputBits: '__proto__' },

    // 2. 650V/800V DESAT 去飽和保護與 SiC/GaN 牽引負載突波
    { vBusNominalV: 800, vClampV: 1200, iPeakA: 600, desatBlankingNs: 250, rSenseOhm: 0.05, tempC: 175.0 },
    { vBusNominalV: 400, vClampV: 650, iPeakA: 200, desatBlankingNs: 100, rSenseOhm: 0.01, tempC: -40.0 },
    { vBusNominalV: 1200, vClampV: 1800, iPeakA: 1500, desatBlankingNs: 500, rSenseOhm: 0.1, tempC: 220.0 },
    { vBusNominalV: '__proto__', vClampV: '__proto__', iPeakA: '__proto__' },

    // 3. 深低溫稀釋冷凍機 (10mK-4K) 量子位元讀出與微波共振腔熱噪聲
    { readoutTempK: 0.015, freqGhz: 7.5, photonNumber: 10, ampNoiseTempK: 2.5, integrationTimeNs: 800 },
    { readoutTempK: 4.2, freqGhz: 4.0, photonNumber: 1, ampNoiseTempK: 8.0, integrationTimeNs: 2000 },
    { readoutTempK: 77.0, freqGhz: 10.0, photonNumber: 50, ampNoiseTempK: 30.0, integrationTimeNs: 200 },
    { readoutTempK: '__proto__', freqGhz: '__proto__', photonNumber: '__proto__' },

    // 4. CXL 3.1 記憶體池化 (Multi-Host Pooling) 延遲飽和與熱點命中轉移
    { poolNodes: 16, hostCount: 8, memTech: 'ddr5_optane_cxl', poolCapacityTb: 64, hitRatioPct: 98.5, fabricOverheadNs: 28 },
    { poolNodes: 2, hostCount: 1, memTech: 'nvm_storage_class', poolCapacityTb: 4, hitRatioPct: 5.0, fabricOverheadNs: 120 },
    { poolNodes: 64, hostCount: 32, memTech: 'hbm_hybrid_cxl', poolCapacityTb: 256, hitRatioPct: 85.0, fabricOverheadNs: 45 },
    { poolNodes: '__proto__', hostCount: '__proto__', memTech: '__proto__' },

    // 5. 原型鏈防禦與非預期資料型別混淆 (Fuzzing / Defensive Regression)
    { presetId: 'constructor', techId: 'prototype', faultPresetKey: 'valueOf', deviceKey: 'toString' },
    { presetId: null, techId: null, faultPresetKey: null, deviceKey: null, junctionTemp: null }
  ];

  for (const { name, fn } of allCalculators) {
    for (const cfg of suite17Configs) {
      try {
        const res = fn(cfg);
        assert.ok(res !== undefined, `${name} 必須安全處理 Suite 17 邊界條件`);
        checkNoNaN(res, `${name}_Suite17`);
      } catch (err) {
        assert.fail(`${name} 處理 Suite 17 邊界條件時失敗：${err.message}`);
      }
    }
  }
});

test('Suite 18: 全譜系 IP 決策、2nm GAA 量子穿隧、BSPDN 熱阻、次閾值 SER 與 800V EV BMS 整合壓力測試', () => {
  // 1. Macro Overhead & Dilution stress
  const macroRes = calculateMacroOverhead({ tech: 'antifuse', node: '2nm', capacityKb: 64 });
  assert.equal(macroRes.tech, 'antifuse');
  assert(macroRes.macroAreaMm2 > 0);
  assert(macroRes.dilutionPercent > 0 && macroRes.dilutionPercent < 100);

  // 2. ATE Test Cost stress
  const ateRes = calculateAteTestCost({ tech: 'antifuse', bitsToProgram: 4096, gangSites: 8 });
  assert(ateRes.testTimeSecPerDie > 0);
  assert(ateRes.costSavingsUsd >= 0);

  // 3. Arrhenius AEC-Q100 thermal stress
  const arrRes = calculateArrheniusRetention({ tech: 'antifuse', junctionTempC: 175 });
  assert(arrRes.projectedRetentionYrs >= 15);
  assert.equal(arrRes.smtReflowImmunity, true);

  // 4. 2nm GAA Nanosheet tunneling stress
  const gaaRes = calculateGaaTunneling({ numSheets: 4, sheetWidthNm: 40, sheetThicknessNm: 5, eotNm: 0.7 });
  assert.equal(gaaRes.totalWeffNm, 360);
  assert(gaaRes.quantumConfinementShiftEv > 0);
  assert(gaaRes.subthresholdSwingMvDec >= 60);

  // 5. BSPDN Thermal bottleneck stress
  const bspdnRes = calculateBspdnThermalImpact({ diePowerDensityWcm2: 180, substrateThicknessUm: 12, ntsvPitchNm: 150 });
  assert(bspdnRes.deltaTHotspotC > 0);
  assert(bspdnRes.retentionAccelerationFactor > 1.0);

  // 6. IoT Subthreshold SER stress
  const serRes = calculateSubthresholdSer({ tech: 'antifuse', vddVolts: 0.45, tempC: 85 });
  assert(serRes.ireadNa > 0);
  assert(serRes.serFitPerMbit < 1.0);
  assert.equal(serRes.alphaImmunity, true);

  // 7. 800V EV BMS CMTI & Crash journal stress
  const bmsRes = calculateEvBmsLogging({ tech: 'antifuse', packVoltageVolts: 800, sicDvDtKvUs: 180, snapshotBytes: 128 });
  assert(bmsRes.dispCurrentMa > 0);
  assert(bmsRes.cmtiMarginRatio > 1.0);
  assert(bmsRes.emergencyFreezeLatencyMs <= 2.0);
  assert.equal(bmsRes.asilDQualified, true);
});

test('Suite 19: AI Chiplet UCIe 2.0 互連能耗、深低溫量子 FJJ NVM、PQC LFI 抗雷射注入與 CPO 矽光微調整合壓力測試', () => {
  // 1. AI Chiplet UCIe 1.1/2.0 Interconnect
  const ucieRes = calculateUcieInterconnect({ packageType: 'advanced_cowos', traceLengthMm: 2.0, dataRateGbps: 16.0, laneCount: 64 });
  assert.equal(ucieRes.packageKey, 'advanced_cowos');
  assert(ucieRes.totalBandwidthGBps > 0);
  assert(ucieRes.interconnectEnergyPjPerBit > 0);
  assert(ucieRes.nmcEnergySavingsRatio > 10.0);
  assert.ok(ucieRes.summaryZh.length > 10);
  assert.ok(ucieRes.summaryEn.length > 10);

  // 2. Cryogenic Superconducting Qubit FJJ NVM
  const cryoRes = calculateCryoSuperconductingNvm({ materialType: 'nb_alox_fjj', temperatureKelvin: 0.020, microwaveReadFreqGhz: 6.5 });
  assert.equal(cryoRes.materialKey, 'nb_alox_fjj');
  assert(cryoRes.criticalCurrentMicroAmp > 0);
  assert(cryoRes.switchingEnergyAttoJoule > 0);
  assert(cryoRes.qndFidelityPercent >= 99.0);
  assert.ok(cryoRes.summaryZh.length > 10);
  assert.ok(cryoRes.summaryEn.length > 10);

  // 3. PQC LFI Laser Fault Injection Resistance
  const lfiRes = calculatePqcLfiResistance({ shieldType: 'hardened_antifuse_shield', laserPulseEnergyNj: 0.50, pulseDurationPs: 400 });
  assert.equal(lfiRes.shieldKey, 'hardened_antifuse_shield');
  assert(lfiRes.effectiveIncidentEnergyNj > 0);
  assert(lfiRes.lfiUpsetProbabilityPercent < 1.0);
  assert(lfiRes.securityMarginDb > 0);
  assert(lfiRes.activeZeroizationNs <= 100.0);
  assert.ok(lfiRes.summaryZh.length > 10);
  assert.ok(lfiRes.summaryEn.length > 10);

  // 4. CPO Silicon Photonics Thermal Drift & NVM LUT Trimming
  const cpoRes = calculateCpoPhotonicTuning({ photonicPlatform: 'dwdm_o_band', deltaTempC: 35.0, nvmDacResolutionBits: 10 });
  assert.equal(cpoRes.cpoKey, 'dwdm_o_band');
  assert(cpoRes.rawWavelengthDriftNm > 0);
  assert(cpoRes.tuningPowerPerChannelMw > 0);
  assert(cpoRes.residualWavelengthErrorPm < 1.0);
  assert(cpoRes.opticalCrossTalkDb < -25);
  assert.ok(cpoRes.summaryZh.length > 10);
  assert.ok(cpoRes.summaryEn.length > 10);
});

test('v2.20.0 更正：手算期望值', () => {
  // ASIL-D：雙位元累積 = 0.5·FIT²·1e-9·T·字組數；eSRAM＋Chipkill 殘餘 = 原始 FIT 30190.13 × 0.0001 = 3.02
  const sram = { missionId: 'powertrain_inverter_asild', nvmId: 'embedded_sram_sub20nm', eccId: 'chipkill_reed_solomon', arrayCapacityMb: 16 };
  const at60 = calculateAutomotiveAsilMetrics({ ...sram, scrubbingPeriodSec: 60 });
  const at600 = calculateAutomotiveAsilMetrics({ ...sram, scrubbingPeriodSec: 600 });
  const words = 16 * 1024 * 1024 / 64;
  const fitPerWord = at60.rawTotalFit / words;
  assert.ok(Math.abs(at60.accumulationDoubleFit / (0.5 * fitPerWord ** 2 * 1e-9 * (60 / 3600) * words) - 1) < 1e-9);
  assert.equal(at60.residualFit.toFixed(2), '3.02');
  assert.equal(at600.residualFit.toFixed(2), '3.02');
  assert.match(at60.verdictZh, /^達到門檻/u);
  const parity = calculateAutomotiveAsilMetrics({ ...sram, eccId: 'parity_only' });
  assert.doesNotMatch(parity.verdictZh, /可縮短巡檢週期/u, 'LFM 已達標時不建議縮短巡檢週期');

  // PQC：憑證 = 公鑰 1952 + 簽章 3309 + 欄位 128 = 5389 bytes
  const pqc = { dsaId: 'ml_dsa_65', kemId: null, pubKeyMode: 'raw', certDepth: 1, keySlots: 1, rollbackBits: 0, pufHelperBytes: 0 };
  assert.equal(calculatePqcRotBudget(pqc).breakdown.certChainBytes, 5389);
  assert.equal(calculatePqcRotBudget({ ...pqc, keySlots: 2, certDepth: 1, kemId: 'ml_kem_768', rollbackBits: 128, pufHelperBytes: 512 }).breakdown.totalBytes, 2 * (1952 + 1184) + 2 * 5389 + 32 + 512); // 17594
  const hash = { ...pqc, pubKeyMode: 'hash', certDepth: 0 };
  assert.equal(calculatePqcRotBudget(hash).breakdown.totalBytes, 48);
  assert.equal(calculatePqcRotBudget({ ...hash, includeStatefulHash: true }).breakdown.totalBytes, 96, 'LMS 勾選在雜湊模式也要計入');

  // 抗輻射：同一 LET 65，σ = 2.5e-12·(1−e^−(10/15)^1.8)，與 eFlash 相除約 3.8e-5；不再輸出軌道 FIT
  const rad = calculateRadMetrics({ techKey: 'antifuse_ohmic', heavyIonLet: 65, tidDoseKrad: 150 });
  assert.ok(!('orbitFitPerMbit' in rad));
  assert.equal(rad.crossSectionVsEflash.toExponential(1), '3.8e-5');
  assert.equal(calculateRadMetrics({ techKey: 'commercial_eflash', heavyIonLet: 65 }).crossSectionVsEflash, 1);
  assert.equal(calculateRadMetrics({ techKey: 'antifuse_ohmic', heavyIonLet: 5 }).crossSectionVsEflash, null, 'eFlash 也不翻轉時沒有倍數');
});

test('失效率圖的對數縱軸不截頂，HBM4 曲線與指標同源', () => {
  for (const values of [[0.0187, 10], [2.33, 10, 20], [0.000233, 483000], [10, 10], [4500, 147000], [0.056, 766], [10, 2.91e7]]) {
    const axis = logAxis(values);
    for (const v of values) assert.ok(axis.norm(v) >= -1e-9 && axis.norm(v) <= 1 + 1e-9, `${v} 超出縱軸`);
    assert.ok(axis.ticks.length >= 2 && axis.ticks.length <= 5);
    assert.ok(axis.ticks.at(-1).value >= Math.max(...values), '頂端刻度要涵蓋最大值');
  }
  assert.deepEqual(logAxis([0.02, 3e6]).ticks.map(t => t.label), ['0.01', '10', '10k', '10M']);
  for (const values of [[], [0], [-1, NaN], [1, Infinity]]) {
    const axis = logAxis(values);
    assert.ok(axis.ticks.every(t => Number.isFinite(t.value)));
    assert.ok([0, -1, 1].every(v => Number.isFinite(axis.norm(v))));
  }
  // 曲線以 inputs 重算；在目前條件上必須等於畫面上的指標。
  const metrics = calculateAutomotiveHbm4Metrics({ missionId: 'highway_adas_pilot', repairArchId: 'dynamic_sppr_only', junctionTempC: 105, scrubbingPeriodSec: 2, stackDensityGb: 48 });
  const again = calculateAutomotiveHbm4Metrics({ ...metrics.inputs });
  assert.equal(again.totalRawFailures, metrics.totalRawFailures);
  assert.equal(again.totalResidualFit, metrics.totalResidualFit);
});

// 以假畫布收集繪圖座標：兩端條件下曲線與目前位置都要落在圖框內，也不能貼著上下框線壓平。
// 不開瀏覽器，記下試算圖畫了哪些曲線、直線、方塊與文字
const W = 640, H = 320;
const record = draw => {
  const paths = [];
  Object.assign(paths, { texts: [], lines: [], rects: [] });
  let path = [], starts = 0;
  const ctx = new Proxy({}, {
    get: (_, key) => ({
      beginPath: () => { path = []; starts = 0; },
      moveTo: (x, y) => { path.push([x, y]); starts++; },
      lineTo: (x, y) => path.push([x, y]),
      arc: (x, y) => paths.push([[x, y]]),
      fillText: (text, x, y) => paths.texts.push([String(text), y, x]),
      fillRect: (...box) => paths.rects.push(box),
      stroke: () => { if (path.length === 2) paths.lines.push(path); if (path.length > 6 && starts === 1) paths.push(path); }, // 一筆畫多段的是格線
      createLinearGradient: () => ({ addColorStop() {} }),
      measureText: text => ({ width: String(text).length * 6 })
    })[key] || (key === 'getTransform' ? undefined : () => {}), // 沒有 getTransform 時標籤排版工具直接略過
    set: () => true
  });
  const canvas = {
    width: W, height: H, clientWidth: W, clientHeight: H, style: {}, parentElement: { style: {} },
    getBoundingClientRect: () => ({ width: W, height: H }), getContext: () => ctx
  };
  draw(canvas);
  return paths;
};

test('九張曾超出範圍的試算圖：曲線留在圖框內且不被刻度截平', async () => {
  const [packaging, nanosheet, cryo, sic, bspdn, deepSpace, chiplet] = await Promise.all([
    'advanced-packaging-pdks',
    'nanosheet-bspdn-nvm',
    'cryo-cmos-quantum-nvm',
    'automotive-high-temp-sic-gan',
    'bspdn-envm-ir-drop',
    'deep-space-sel-retention',
    'chiplet-3d-hetero-nvm'
  ].map(name => import(`../${name}-simulator.js`)));
  const inside = (name, paths, top, bottom) => {
    assert.ok(paths.some(p => p.length > 6), `${name} 沒有畫出曲線`);
    for (const p of paths) {
      for (const [x, y] of p) assert.ok(x >= -0.01 && x <= W + 0.01 && y >= top - 0.01 && y <= bottom + 0.01, `${name} 超出圖框：${x}, ${y}`);
      for (const edge of [top, bottom]) assert.ok(p.filter(([, y]) => Math.abs(y - edge) < 0.01).length < 3, `${name} 被刻度截平`);
    }
  };

  // 刻度文字的位置必須等於同一數值換算出的座標（文字基線比刻度線低幾個像素）。
  const ticks = (name, paths, expected, toY, baseline) => {
    for (const [text, value] of expected) {
      const found = paths.texts.filter(([t]) => t === text).map(([, y]) => y - baseline);
      assert.ok(found.some(y => Math.abs(y - toY(value)) < 0.01), `${name} 的刻度「${text}」位置不符：${found} / ${toY(value)}`);
    }
  };
  const hour = 1 / 8766, second = hour / 3600;

  const savedWindow = globalThis.window, savedDocument = globalThis.document;
  globalThis.window = { devicePixelRatio: 1, HubLanguage: { get: () => 'zh' } };
  globalThis.document = { documentElement: { lang: 'zh' } };
  try {
    for (const presetId of Object.keys(packaging.PACKAGING_PRESETS)) {
      const m = packaging.calculatePackagingPdkMetrics({ presetId, diePowerWatts: 800 });
      inside(`先進封裝散熱 ${presetId}`, record(c => packaging.drawPackagingCanvas(c, m, 'thermal_resistance_gradient', true)), 50, H - 48);
    }
    for (const techKey of ['embedded_stt_mram_beol', 'embedded_reram_oxram', 'nanosheet_sram_macro', 'antifuse_nanosheet_logic']) {
      for (const nodeKey of Object.keys(nanosheet.ADVANCED_NODE_PRESETS)) for (const pct of [1, 15, 50, 100]) {
        const m = nanosheet.calculateNanosheetBspdnNvm({ nodeKey, techKey, customArrayMb: 16, customActivityRatePct: pct });
        for (const mode of ['thermal_ir_profile', 'interconnect_rc_delay']) inside(`奈米片 ${mode} ${nodeKey} ${techKey} ${pct}%`, record(c => nanosheet.drawNanosheetBspdnCanvas(c, m, mode)), 24, H - 30);
      }
    }
    for (const techKey of Object.keys(cryo.CRYO_NVM_TECHS)) for (const presetKey of Object.keys(cryo.CRYO_SYSTEM_PRESETS)) for (const readBiasMv of [50, 1000]) {
      const m = cryo.calculateCryoNvmMetrics({ presetKey, techKey, customTempK: cryo.CRYO_SYSTEM_PRESETS[presetKey].targetTempK, readBiasMv });
      // 裕度 0% 與 100% 是模型本身的上下限，只檢查位置：功耗不同時橫軸位置也必須不同。
      const paths = record(c => cryo.drawCryoCanvas(c, m, 'cryo_power_decoherence'));
      for (const p of paths) for (const [x, y] of p) assert.ok(x >= 45 - 0.01 && x <= W - 20 + 0.01 && y >= 25 - 0.01 && y <= H - 30 + 0.01, `低溫讀出 ${presetKey} ${techKey}`);
      for (const p of paths.filter(q => q.length > 6)) assert.ok(p.at(-1)[0] > p.at(-2)[0], `低溫讀出 ${presetKey} ${techKey} 停在右緣`);
    }
    const sicPrototype = sic.AutomotiveHighTempSicGanSimulator.prototype;
    for (const tech of Object.keys(sic.AUTOMOTIVE_HIGH_TEMP_TECH_PROFILES)) for (const junctionTemp of [125, 250]) {
      const state = { junctionTemp, surgeTemp: 200, busVoltage: 800, tech };
      const m = sic.calculateAutomotiveHighTempSicGanMetrics(state);
      const paths = record(c => sicPrototype.renderCanvasArrhenius.call({ state, kB: 8.617333262145e-5, container: { querySelector: () => c } }, m));
      inside(`車用 SiC ${tech} ${junctionTemp}°C`, paths, 25, H - 35);
      const marker = paths.find(p => p.length === 1)[0][1], toY = years => 25 + (H - 60) * (4 - Math.log10(years)) / 8;
      assert.ok(Math.abs(marker - toY(m.lifetimeYears)) < 0.01);
      ticks('車用 SiC', paths, [['1y', 1], ['10y', 10], ['100y', 100], ['1ky', 1e3], ['10ky', 1e4]], toY, 3);
      for (const [text, years] of [['0.9h', 0.9 * hour], ['9h', 9 * hour], ['4d', 96 * hour]]) {
        const y = paths.texts.find(([t]) => t === text)[1] - 3;
        assert.ok(Math.abs(y - toY(years)) < 2, `車用 SiC 的刻度「${text}」`); // 文字是四捨五入後的時間
      }
    }
    for (const presetKey of Object.keys(bspdn.BSPDN_PRESETS)) for (const peakWriteCurrent of [5, 12, 25]) for (const pulseRiseTime of [0.1, 0.5, 2]) {
      const m = bspdn.calculateBspdnMetrics({ presetKey, peakWriteCurrent, pulseRiseTime, ambientTemp: 25 });
      inside(`背面供電瞬降 ${presetKey} ${peakWriteCurrent} mA ${pulseRiseTime} ns`, record(c => bspdn.drawBspdnCanvas(c, m, 'transient_waveform')), 30, 140);
    }
    for (const techId of Object.keys(deepSpace.DEEP_SPACE_TECH_PROFILES)) for (const targetTempC of [-150, 125, 475]) {
      const m = deepSpace.calculateDeepSpaceMetrics({ techId, targetTempC, peakLetMev: 40, missionYears: 25 });
      const paths = record(c => deepSpace.drawDeepSpaceCanvas(c, m, 'arrhenius_high_temp_retention'));
      const [over, drawn] = paths.filter(p => p.length > 6);
      // 超過 1 萬年的一段另畫虛線停在頂端；其餘曲線不得貼框。
      assert.ok(over.every(([, y]) => Math.abs(y - 24) < 0.01));
      const toY = years => 24 + (H - 52) * (4 - Math.log10(years)) / 15;
      ticks('深太空', paths, [['1 萬年', 1e4], ['10 年', 10]], toY, 3);
      for (const [text, years] of [['3.7 天', 3.7 * 24 * hour], ['5 分鐘', 300 * second], ['0.3 秒', 0.3 * second], ['0.3 毫秒', 3e-4 * second]]) {
        const y = paths.texts.find(([t]) => t === text)[1] - 3;
        assert.ok(Math.abs(y - toY(years)) < 2, `深太空的刻度「${text}」`);
      }
      inside(`深太空 ${techId} ${targetTempC}°C`, [drawn, ...paths.filter(p => p.length === 1)], 24, H - 28);
      assert.ok(paths.filter(p => p.length === 1).every(([[x]]) => x >= 52 - 0.01 && x <= W - 24 + 0.01), `深太空 ${targetTempC}°C 的位置在圖框外`);
    }
    for (const presetId of Object.keys(chiplet.CHIPLET_PACKAGING_PRESETS)) for (const topologyId of Object.keys(chiplet.CHIPLET_NVM_TOPOLOGIES)) {
      const m = chiplet.calculateChipletHeteroMetrics({ presetId, topologyId, customComputePowerW: 300, customDeltaTempC: 30 });
      const paths = record(c => chiplet.drawChipletHeteroCanvas(c, m, 'thermal_stress_profile', 'zh'));
      inside(`3D 小晶片 ${presetId} ${topologyId}`, paths, 35, H - 45);
      const toY = share => 35 + (H - 80) * (1 - share), marker = paths.find(p => p.length === 1)[0][1];
      assert.ok(Math.abs(marker - toY(m.totalJunctionTempC / 250)) < 0.01);
      ticks('3D 小晶片溫度', paths, [['250 °C', 1], ['100 °C', 0.4], ['0 °C', 0]], toY, 4);
      // 右軸：300 W 時的應力 = 目前應力 × (40 + 300 × 0.35) / 目前溫差
      const stress = m.interfaceShearStressMpa * 145 / m.deltaTempC;
      assert.ok(paths.some(p => p.length > 6 && Math.abs(p.at(-1)[1] - toY(stress / 100)) < 0.01));
      ticks('3D 小晶片應力', paths, [['100', 1], ['40', 0.4], ['0', 0]], toY, 4);
    }
  } finally {
    globalThis.window = savedWindow;
    globalThis.document = savedDocument;
  }

  // 穿隧圖的刻度必須與模型的計算上下限一致。
  assert.equal(calculateTunnelingBreakdownMetrics({ tox: 1, vox: 10 }).logJ, 6);
  assert.equal(calculateTunnelingBreakdownMetrics({ tox: 6, vox: 0.1 }).logJ, -18);
  const { readFileSync } = await import('node:fs');
  const tunneling = readFileSync(new URL('../tunneling-breakdown-simulator.js', import.meta.url), 'utf8');
  assert.match(tunneling, /const logJMin = -18\.0;\s+const logJMax = 6\.0;/);
});

test('低溫讀出功耗圖的標題在手機寬度只佔一行，也不蓋住曲線', async () => {
  const cryo = await import('../cryo-cmos-quantum-nvm-simulator.js');
  const savedWindow = globalThis.window, savedDocument = globalThis.document;
  globalThis.document = { documentElement: { lang: 'zh' } };
  try {
    for (const [lang, title] of [['en', 'READOUT POWER VS QUBIT COHERENCE MARGIN'], ['zh', '讀出功耗對量子相干裕度']]) for (const width of [245, 320, 640]) {
      globalThis.window = { devicePixelRatio: 1, HubLanguage: { get: () => lang } };
      // 等寬字每字約 0.6 em、中文 1 em；寬度跟著字級變，才驗得到縮字。
      const state = { font: '10px monospace' }, drawn = [];
      const measure = text => [...text].reduce((sum, ch) => sum + (ch > '\u2fff' ? 1 : 0.6), 0) * parseFloat(state.font.match(/([\d.]+)px/)[1]);
      const ctx = new Proxy(state, {
        get: (target, key) => key === 'font' ? target.font : ({
          measureText: text => ({ width: measure(String(text)) }),
          fillText: (text, x, y) => drawn.push({ text: String(text), x, y, width: measure(String(text)), px: parseFloat(target.font.match(/([\d.]+)px/)[1]) }),
          createLinearGradient: () => ({ addColorStop() {} })
        })[key] || (key === 'getTransform' ? undefined : () => {}),
        set: (target, key, value) => { if (key === 'font') target.font = value; return true; }
      });
      cryo.drawCryoCanvas({
        width, height: H, clientWidth: width, clientHeight: H, style: {}, parentElement: { style: {} },
        getBoundingClientRect: () => ({ width, height: H }), getContext: () => ctx
      }, cryo.calculateCryoNvmMetrics({}), 'cryo_power_decoherence');
      const found = drawn.filter(item => item.text === title);
      assert.equal(found.length, 1, `${lang} ${width}px 的標題應完整畫一次`);
      // 共用排版工具在左右各留 4 px，超過就會折行。
      assert.ok(found[0].x >= 4 && found[0].x + found[0].width <= width - 4, `${lang} ${width}px 的標題放不下一行：${found[0].x} + ${found[0].width}`);
      assert.ok(found[0].y + found[0].px * 0.2 <= 25, `${lang} ${width}px 的標題蓋到圖框`);
      assert.ok(found[0].px >= 8, `${lang} ${width}px 的標題字級過小：${found[0].px}`);
    }
  } finally {
    globalThis.window = savedWindow;
    globalThis.document = savedDocument;
  }
});

test('光引擎、次臨界擺幅與讀出功耗圖：標示對得上數值，也不伸進曲線', async () => {
  const [laser, cryo] = await Promise.all(['cpo-siph-nvm', 'cryo-cmos-quantum-nvm'].map(name => import(`../${name}-simulator.js`)));
  const near = (actual, expected, label) => assert.ok(Math.abs(actual - expected) < 0.01, `${label}：${actual} / ${expected}`);
  // 字寬跟著字級變、記下對齊方式，才驗得到文字左右緣。
  const draw = (run, width) => {
    const state = { font: '10px monospace', textAlign: 'left' }, out = { texts: [], curves: [], dots: [] };
    let path = [];
    const measure = text => [...String(text)].reduce((sum, ch) => sum + (ch > '\u2fff' ? 1 : 0.6), 0) * parseFloat(state.font.match(/([\d.]+)px/)[1]);
    const ctx = new Proxy(state, {
      get: (target, key) => key in target ? target[key] : ({
        measureText: text => ({ width: measure(text) }),
        fillText: (text, x, y) => {
          const w = measure(text), left = target.textAlign === 'right' ? x - w : target.textAlign === 'center' ? x - w / 2 : x;
          out.texts.push({ text: String(text), y, left, right: left + w, mid: left + w / 2 });
        },
        beginPath: () => { path = []; }, moveTo: (x, y) => path.push([x, y]), lineTo: (x, y) => path.push([x, y]),
        arc: (x, y) => out.dots.push([x, y]), stroke: () => { if (path.length > 20) out.curves.push(path); },
        createLinearGradient: () => ({ addColorStop() {} })
      })[key] || (['getTransform', 'fixedText'].includes(key) ? undefined : () => {}),
      set: (target, key, value) => { target[key] = value; return true; }
    });
    run({ width, height: H, clientWidth: width, clientHeight: H, style: {}, parentElement: { style: {} }, getBoundingClientRect: () => ({ width, height: H }), getContext: () => ctx });
    out.find = text => { const hit = out.texts.find(item => item.text === text); assert.ok(hit, `${width}px 缺少「${text}」`); return hit; };
    return out;
  };
  const savedWindow = globalThis.window, savedDocument = globalThis.document;
  globalThis.document = { documentElement: { lang: 'zh' } };
  try {
    for (const lang of ['zh', 'en']) for (const width of [205, 290, 640]) {
      globalThis.window = { devicePixelRatio: 1, HubLanguage: { get: () => lang } };
      const pick = (zh, en) => lang === 'zh' ? zh : en, where = `${lang} ${width}px`;

      // 虛線是零溫升的位置（1310 nm），標籤要跟著環境溫度滑桿走，圖例整個留在曲線上方
      for (const ambientTempC of [25, 45, 85]) {
        const m = laser.calculateCpoSiphMetrics({ ambientTempC });
        const chart = draw(c => laser.drawCpoSiphCanvas(c, m, 'mrr_resonance_shift'), width);
        const cold = chart.find(pick(`環境溫度 (${ambientTempC}°C)`, `Ambient (${ambientTempC}°C)`));
        const hot = chart.find(pick(`高溫 (+${m.deltaT.toFixed(0)}°C, Δλ=${m.wavelengthDriftNm.toFixed(2)}nm)`, `Hot (+${m.deltaT.toFixed(0)}°C, Δλ=${m.wavelengthDriftNm.toFixed(2)}nm)`));
        const top = Math.min(...chart.curves.flat().map(([, y]) => y));
        for (const label of [cold, hot]) assert.ok(label.y < top && label.right <= width, `${where} 光引擎圖例壓到曲線或超出圖框`);
        const dip = chart.curves[0].reduce((low, point) => point[1] > low[1] ? point : low);
        assert.ok(Math.abs(dip[0] - (48 + (width - 72) / 2)) <= 1, `${where} 虛線應停在 1310 nm`);
      }

      // 次臨界擺幅：每個刻度都在自己的數值上；曲線框頂由 80 的刻度回推
      for (const customTempK of [4.2, 77, 300]) {
        const m = cryo.calculateCryoNvmMetrics({ customTempK });
        const chart = draw(c => cryo.drawCryoCanvas(c, m, 'temperature_sweep_ss'), width);
        const zero = H - 30, top = chart.find('80').y - 3;
        for (const ss of [80, 40, 8, 0]) near(chart.find(`${ss}`).y - 3, zero - (ss / 80) * (zero - top), `${where} 擺幅刻度 ${ss}`);
        for (const k of [4, 77, 300]) near(chart.find(`${k}K`).mid, 45 + (k / 300) * (width - 65), `${where} 溫度刻度 ${k}K`);
        near(chart.dots[0][1], zero - (m.effectiveSsMvPerDec / 80) * (zero - top), `${where} ${customTempK}K 的目前位置`);
        for (const text of ['80', '40', '8', '0', 'mV/dec']) assert.ok(chart.find(text).left >= 4 && chart.find(text).right <= 45, `${where} 刻度「${text}」伸進圖框`);
        const title = chart.texts.filter(item => item.y < top);
        assert.equal(title.map(item => item.text).join('').replace(/\s/g, ''), pick('次臨界擺幅 (SS) 對溫度（4K–300K）', 'SUBTHRESHOLD SWING (SS) VS TEMP (4K - 300K)').replace(/\s/g, ''), `${where} 標題不完整或蓋到圖框`);
        assert.ok(title.every(item => item.right <= width - 4), `${where} 標題超出圖框`);
      }

      // 讀出功耗：左側刻度不伸進曲線；手機上數值與說明都在圖框外
      for (const readBiasMv of [50, 400, 1000]) {
        const m = cryo.calculateCryoNvmMetrics({ techKey: 'floating_gate_charge_trap', readBiasMv });
        const chart = draw(c => cryo.drawCryoCanvas(c, m, 'cryo_power_decoherence'), width);
        const zero = H - 30, top = chart.find('100%').y - 3;
        for (const pct of [100, 50, 0]) near(chart.find(`${pct}%`).y - 3, zero - (pct / 100) * (zero - top), `${where} 裕度刻度 ${pct}%`);
        for (const text of ['100%', '50%', '0%', pick('裕度', 'Margin')]) assert.ok(chart.find(text).left >= 4 && chart.find(text).right <= 45, `${where} 刻度「${text}」伸進曲線`);
        const value = chart.texts.find(item => item.text.startsWith('P=')), bold = chart.find(pick('粗線：偏壓 50–1000 mV', 'Bold: 50–1000 mV bias'));
        for (const item of [value, bold]) assert.ok(item.left >= 4 && item.right <= width - 4, `${where}「${item.text}」超出圖框`);
        if (width < 300) assert.ok(value.y < top && bold.y > zero, `${where} 的數值或說明壓在圖框內`);
      }
    }
  } finally {
    globalThis.window = savedWindow;
    globalThis.document = savedDocument;
  }
});

test('六張影響較小的試算圖：滑桿與選單能到的數值都畫在刻度內', async () => {
  const [laser, space, harvest, radhard, qubit, ucie] = await Promise.all([
    'cpo-siph-nvm', 'space-radiation-hardening', 'normally-off-energy-harvesting',
    'cryo-radhard-nvm', 'cryo-qubit-readout', 'chiplet-ucie-nvm'
  ].map(name => import(`../${name}-simulator.js`)));
  const near = (actual, expected, label) => assert.ok(Math.abs(actual - expected) < 0.01, `${label}：${actual} / ${expected}`);
  const dot = paths => paths.find(p => p.length === 1)[0];
  // 目前位置必須落在自己的曲線上
  const onCurve = (paths, [x, y], label) => assert.ok(paths.filter(p => p.length > 6).some(curve => {
    const k = curve.findIndex(([cx], i) => i > 0 && cx >= x - 0.01);
    if (k < 1) return false;
    const [[x0, y0], [x1, y1]] = [curve[k - 1], curve[k]];
    return Math.abs(y0 + (y1 - y0) * (x - x0) / (x1 - x0) - y) < 0.5;
  }), `${label} 不在曲線上`);

  const savedWindow = globalThis.window, savedDocument = globalThis.document;
  globalThis.window = { devicePixelRatio: 1, HubLanguage: { get: () => 'zh' } };
  globalThis.document = { documentElement: { lang: 'zh' } };
  try {
    for (const presetKey of Object.keys(laser.CPO_SYSTEM_PRESETS)) for (const ambientTempC of [25, 85]) for (const channelCount of [8, 128]) for (const laserPowerMw of [20, 200]) {
      const m = laser.calculateCpoSiphMetrics({ presetKey, ambientTempC, channelCount, laserPowerMw });
      const paths = record(c => laser.drawCpoSiphCanvas(c, m, 'laser_thermal_arrhenius'));
      const toY = tj => 24 + (H - 52) * (1 - (tj - 20) / 120);
      onCurve(paths, dot(paths), `光引擎 ${presetKey}`);
      near(dot(paths)[1], toY(m.junctionTempC), `光引擎 ${presetKey} ${m.junctionTempC}°C`);
      near(paths.texts.find(([t]) => t.startsWith('100mW'))[2], 48 + (W - 72) * 80 / 180, '光引擎 100 mW 刻度');
      for (const tj of [20, 80, 140]) near(paths.texts.find(([t]) => t === `${tj}°C`)[1] - 4, toY(tj), `光引擎刻度 ${tj}`);
    }
    for (const customLetMev of [5, 45, 85]) {
      const paths = record(c => space.drawSpaceRadiationCanvas(c, space.calculateSpaceRadiationHardening({ customLetMev }), 'weibull_cross_section'));
      const curve = paths.find(p => p.length > 6), x0 = curve[0][0], x1 = curve.at(-1)[0];
      near(dot(paths)[0], x0 + (x1 - x0) * customLetMev / 90, `LET ${customLetMev}`);
      assert.ok(paths.texts.some(([t]) => t.startsWith(`LET: ${customLetMev} `)), `LET 標籤應為 ${customLetMev}`);
      for (const label of ['45 MeV·cm²/mg', '90 MeV']) assert.ok(paths.texts.some(([t]) => t === label), `LET 刻度 ${label}`);
    }
    for (const sourceKey of Object.keys(harvest.HARVESTING_SOURCE_PRESETS)) {
      const m = harvest.calculateNormallyOffEnergy({ sourceKey });
      const paths = record(c => harvest.drawNormallyOffCanvas(c, m, 'power_balance'));
      const max = Number(paths.texts.find(([t, y]) => /^\d+$/.test(t) && y === 28)[0]);
      near(paths.lines.find(([a, b]) => a[0] === 55 && a[1] === b[1])[0][1], 24 + (H - 54) * (1 - m.pSourceUw / max), `採集功率 ${sourceKey}`);
      assert.ok(m.pSourceUw < max);
      assert.ok(paths.texts.some(([t, y]) => t === `${max / 2}` && y === 24 + (H - 54) / 2 + 4), `採集功率中間刻度 ${sourceKey}`);
      onCurve(paths, dot(paths), `平均功率 ${sourceKey}`);
    }
    for (const [memoryKey, volt, max, boots] of [['antifuse_normally_off', 0.75, 1.5, true], ['__proto__', 0.75, 1.5, true], ['sram_dvs_sleep', 0.9, 1.5, true], ['fram_ferroelectric', 1.2, 1.5, false], ['eflash_charge_pump', 1.6, 2, false]]) {
      const m = harvest.calculateNormallyOffEnergy({ memoryKey });
      const paths = record(c => harvest.drawNormallyOffCanvas(c, m, 'voltage_trace'));
      const toY = v => 24 + (H - 54) * (1 - v / max);
      near(paths.lines.find(([a, b]) => a[0] === 55 && a[1] === b[1])[0][1], toY(volt), `截止電壓 ${memoryKey}`);
      assert.ok(paths.texts.some(([t]) => t === `V_cut = ${volt}V`), `截止電壓標籤 ${memoryKey}`);
      const wave = paths.find(p => p.length > 6).map(([, y]) => y);
      near(Math.min(...wave), toY(1.2), `${memoryKey} 的波形最高只到 1.2 V`);
      // 模型判定突波過大時，波形掉到 0 V；否則只放電到截止電壓。
      assert.equal(m.isInrushSafe, boots, `${memoryKey} 的突波判定`);
      near(Math.max(...wave), toY(boots ? volt : 0), `${memoryKey} 的波形最低點`);
      assert.ok(paths.texts.some(([t, y]) => t === `${max.toFixed(1)}V` && y === 28));
      assert.ok(paths.texts.some(([t, y]) => parseFloat(t) === max / 2 && /V$/.test(t) && y === 24 + (H - 54) / 2 + 4), `電容電壓中間刻度 ${memoryKey}`);
    }
    for (const topologyId of Object.keys(radhard.CRYO_NVM_TOPOLOGIES)) for (const customTempK of [4, 300, 450]) for (const customTidKrad of [0, 1000]) {
      const m = radhard.calculateCryoRadhardMetrics({ topologyId, customTempK, customTidKrad });
      const paths = record(c => radhard.drawCryoRadhardCanvas(c, m, 'temp_voltage_window', 'zh'));
      const max = Number(paths.texts.find(([t]) => / V$/.test(t))[0].split(' ')[0]), toY = v => 35 + (H - 80) * (1 - v / max);
      assert.ok(m.topology.baseVdd <= max && m.effectiveMargin < max && m.effectiveVth < max, `${topologyId} 超出縱軸`);
      onCurve(paths, [dot(paths)[0], toY(m.effectiveVth)], `閾值電壓 ${topologyId} ${customTempK}K ${customTidKrad}krad`);
      // 整條曲線逐點對照模型，不只看目前溫度。
      const curves = paths.filter(p => p.length === 61);
      assert.equal(curves.length, 2, `${topologyId} 應有閾值電壓與感測裕度兩條曲線`);
      for (let j = 0; j <= 60; j++) {
        const at = radhard.calculateCryoRadhardMetrics({ topologyId, customTempK: 4 + 446 * j / 60, customTidKrad });
        for (const [curve, value, label] of [[curves[0], at.effectiveVth, '閾值電壓'], [curves[1], at.effectiveMargin, '感測裕度']]) {
          assert.ok(Math.abs(curve[j][1] - toY(value)) < 0.5, `${label} ${topologyId} ${at.tempK}K ${customTidKrad}krad：${curve[j][1]} / ${toY(value)}`);
        }
      }
      near(dot(paths)[1], toY(m.effectiveMargin), `感測裕度 ${topologyId} ${customTempK}K`);
      onCurve(paths, dot(paths), `感測裕度 ${topologyId} ${customTempK}K ${customTidKrad}krad`);
      assert.ok(paths.lines.some(([a, b]) => a[1] === b[1] && Math.abs(a[1] - toY(m.topology.baseVdd)) < 0.01), `${topologyId} 的 VDD 線`);
    }
    for (const [lang, note] of [['zh', '週期為示意'], ['en', 'cycles illustrative']]) {
      globalThis.window.HubLanguage.get = () => lang;
      const paths = record(c => qubit.drawCryoQubitCanvas(c, qubit.calculateCryoQubitReadout({}), 'pulse_waveform'));
      assert.ok(paths.texts.map(([t]) => t).join(' ').includes(note), `射頻波形圖例應註明「${note}」`);
    }
    globalThis.window.HubLanguage.get = () => 'zh';
    const senseGap = [];
    for (const techKey of Object.keys(qubit.CRYO_MEMORY_TOPOLOGIES)) {
      const m = qubit.calculateCryoQubitReadout({ techKey, customBFieldTesla: 0, customRfPowerDbm: -40 });
      const [sense, base] = record(c => qubit.drawCryoQubitCanvas(c, m, 'pulse_waveform')).lines.filter(([a, b]) => a[0] === 55 && a[1] === b[1]).slice(-2);
      senseGap.push((base[0][1] - sense[0][1]) / m.deltaVSenseMv);
    }
    for (const gap of senseGap) near(gap, 126 * 0.45 / 300, '感測準位與數值成比例');
    // 射頻雜訊最大的組合（約 28 mV）仍在圖內，振幅與數值成比例。
    const wave = customRfPowerDbm => {
      const m = qubit.calculateCryoQubitReadout({ ...loudest, customRfPowerDbm });
      const ys = record(c => qubit.drawCryoQubitCanvas(c, m, 'pulse_waveform')).find(p => p.length > 100).map(([, y]) => y);
      return [(Math.max(...ys) - Math.min(...ys)) / m.vRfMv, Math.min(...ys), m.vRfMv];
    };
    const rf = keys => qubit.calculateCryoQubitReadout({ ...keys, customRfPowerDbm: 0 }).vRfMv;
    const loudest = Object.keys(qubit.QUBIT_CONTROL_PRESETS).flatMap(presetKey => Object.keys(qubit.CRYO_MEMORY_TOPOLOGIES).map(techKey => ({ presetKey, techKey }))).sort((a, b) => rf(b) - rf(a))[0];
    const [full, top, peak] = wave(0), [part] = wave(-10);
    assert.ok(peak > 15 && peak <= 30 && top >= 24, `射頻最大 ${peak} mV`);
    assert.ok(Math.abs(full / part - 1) < 0.02, `射頻振幅與數值成比例：${full} / ${part}`);
    for (const topologyKey of Object.keys(ucie.CHIPLET_TOPOLOGY_PRESETS)) for (const roleKey of Object.keys(ucie.NVM_STORAGE_ROLES)) {
      const m = ucie.calculateChipletUcieNvm({ topologyKey, roleKey });
      const paths = record(c => ucie.drawChipletUcieCanvas(c, m, 'latency_breakdown', true));
      const bars = paths.rects.filter(r => r[3] === 28), left = bars[0][0], right = bars[2][0] + bars[2][2];
      const line = paths.lines.find(([a, b]) => a[0] === b[0])[0][0];
      const ratio = (line - left) / (right - left);
      assert.ok(Math.abs(ratio - m.acceptableLatencyBudgetNs / m.totalReadLatencyNs) < 0.01, `UCIe 門檻線 ${topologyKey} ${roleKey}：${ratio}`);
      assert.ok(Math.max(line, right) <= W, 'UCIe 長條與門檻線都在圖內');
    }
  } finally {
    globalThis.window = savedWindow;
    globalThis.document = savedDocument;
  }
});
