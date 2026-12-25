// 同一種有好幾個樣子：每一隻生成時抽一個（規格 8.5「同一種有好幾個樣子」）。
// 抽的規則全部寫在樣子表（tools/looks/looks.json → art.ts 每個樣子的 share、when、state），這裡不寫任何機率：
//   state 的（受驚、求偶這種暫時的狀態）生成時不抽；
//   夜潛：這一種有「只在夜潛」的樣子就用它（有好幾個就在它們之間抽）；白天不抽只在夜潛的；
//   其餘的照 share 抽；主要的樣子沒寫 share 就拿剩下的比例；其他樣子沒寫 share 的不出現（還沒查到比例的不自己編）。
import { Species } from '../species.js';
import { rnd } from '../util.js';

/** 這一種在這種潛水，每個樣子抽到的機率（照 looks 的順序；加起來是 1） */
export function lookShares(s: Species, night: boolean): number[] {
  const L = s.looks, nightOnly = L.map(l => !l.state && l.when === 'night');
  const pool = night && nightOnly.some(Boolean) ? nightOnly : L.map(l => !l.state && !l.when);
  let w = L.map((l, i) => (pool[i] ? l.share ?? 0 : 0));
  const sum = w.reduce((a, b) => a + b, 0), lead = pool.indexOf(true);   // lead：這一批裡排最前面的（白天就是主要的樣子）
  if (lead >= 0 && L[lead].share === undefined) w[lead] = Math.max(0, 1 - sum);   // 沒寫比例的主要樣子：拿剩下的
  const total = w.reduce((a, b) => a + b, 0);
  if (total <= 0) { w = L.map(() => 0); w[Math.max(0, lead)] = 1; return w; }
  return w.map(v => v / total);
}
/** 抽一個樣子（回傳 looks 的索引）。只有一個樣子可抽的不用亂數 */
export function pickLook(s: Species, night: boolean): number {
  const w = lookShares(s, night), only = w.indexOf(1);
  if (only >= 0) return only;
  let r = rnd();
  for (let i = 0; i < w.length; i++) if ((r -= w[i]) < 0) return i;
  return w.length - 1 - [...w].reverse().findIndex(v => v > 0);
}
