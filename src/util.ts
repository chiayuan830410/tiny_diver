export const rand = (a: number, b: number) => a + Math.random() * (b - a);
export const randIn = (r: [number, number]) => rand(r[0], r[1]);
export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
export const r1 = (v: number) => Math.round(v * 10) / 10;

/** 整數雜湊成 0～1，主機和玩家算出來一樣，地形靠它決定 */
export function hash(n: number): number {
  n = (n ^ 61) ^ (n >>> 16);
  n = n + (n << 3);
  n ^= n >>> 4;
  n = Math.imul(n, 0x27d4eb2d);
  n ^= n >>> 15;
  return (n >>> 0) / 4294967296;
}

/** 金額顯示：單位千元，300 → 30萬，5 → 5千 */
export function fmt(v: number): string {
  const a = Math.abs(Math.round(v)), sign = v < 0 ? '−' : '';
  if (a === 0) return '0';
  return a >= 10 ? sign + a / 10 + '萬' : sign + a + '千';
}

/** 距離加成：依 [公尺, 倍數] 的表照比例內插 */
export function bonusMult(dm: number, table: [number, number][]): number {
  if (dm <= table[0][0]) return table[0][1];
  for (let i = 1; i < table.length; i++) {
    if (dm <= table[i][0]) {
      const f = (dm - table[i - 1][0]) / (table[i][0] - table[i - 1][0]);
      return Math.round((table[i - 1][1] + (table[i][1] - table[i - 1][1]) * f) * 10) / 10;
    }
  }
  return 1;
}

/** 常態分布的累積函數 Φ(z)（Abramowitz–Stegun 7.1.26，誤差 < 1.5e-7）：高斯分布從 −∞ 積到 z */
export function normCdf(z: number): number {
  const x = Math.abs(z) / Math.SQRT2, k = 1 / (1 + 0.3275911 * x);
  const erf = 1 - ((((1.061405429 * k - 1.453152027) * k + 1.421413741) * k - 0.284496736) * k + 0.254829592) * k * Math.exp(-x * x);
  return z >= 0 ? (1 + erf) / 2 : (1 - erf) / 2;
}
