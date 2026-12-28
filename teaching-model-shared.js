/**
 * 教學試算器共用設定。
 * AntiFuse 留存只在這裡定義一次；兩個數字都是教學假設，不是任何產品的量測值。
 */
export const ANTIFUSE_RETENTION = Object.freeze({ activationEnergyEv: 1.80, anchorYears: 10, anchorTempC: 175 });

/** 依共用假設，把 175°C 的 10 年換算到指定接面溫度（年）。 */
export function antifuseRetentionYears(tempC) {
  const kelvin = celsius => Math.max(1, celsius + 273.15);
  const { activationEnergyEv, anchorYears, anchorTempC } = ANTIFUSE_RETENTION;
  return anchorYears * Math.exp((activationEnergyEv / 8.617333262145e-5) * (1 / kelvin(tempC) - 1 / kelvin(anchorTempC)));
}

/** 超過 100 年的外推值沒有判讀意義，一律顯示 >100。 */
export const formatYears = (years, digits = 1) => (years >= 100 ? '>100' : years.toFixed(digits));

/** 試算結果只和模型門檻比較，不代表資格或認證。 */
export const THRESHOLD_LABELS = Object.freeze({
  above: Object.freeze({ zh: '在這組假設下達到門檻', en: 'Meets the threshold under these assumptions' }),
  near: Object.freeze({ zh: '在這組假設下接近門檻', en: 'Near the threshold under these assumptions' }),
  below: Object.freeze({ zh: '在這組假設下未達門檻', en: 'Below the threshold under these assumptions' })
});
