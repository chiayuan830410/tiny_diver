/** 身上帶著自己那一條亂數的東西（生物）。rng：亂數的狀態，32 位元整數 */
export interface RngOwner { rng: number }
/** 測試用：設了 fixed，所有亂數都回這個值 */
export const rngLab: { fixed?: number } = {};
let owner: RngOwner | null = null;
/** 接下來的亂數用誰的：給一隻生物就用牠自己的那一條（可重現），給 null 用共用的 Math.random。回傳原本用的，方便換回去 */
export function useRng(o: RngOwner | null): RngOwner | null { const was = owner; owner = o; return was; }
/** 0～1 的亂數。模擬裡一律用這個，不直接用 Math.random */
export function rnd(): number {
  if (rngLab.fixed !== undefined) return rngLab.fixed;
  if (!owner) return Math.random();
  let t = (owner.rng = (owner.rng + 0x6D2B79F5) | 0);   // mulberry32
  t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const rand = (a: number, b: number) => a + rnd() * (b - a);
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

/** 用這一局的種子擲一次骰（0～1），不動共用的亂數：其他東西的生成才不會因為多了這件事而變。[乘多少, 加多少] 每件事要不同，機率才不會互相影響 */
export const seedRoll = (seed: number, [mul, add]: [number, number]): number => hash((seed * mul + add) | 0);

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
