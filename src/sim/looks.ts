// 同一種有好幾個樣子：每一隻生成時抽一個（規格 8.5「同一種有好幾個樣子」）。
// 抽的規則全部寫在樣子表（tools/looks/looks.json → art.ts 每個樣子的 share、when、state），這裡不寫任何機率：
//   state 的（受驚、求偶這種暫時的狀態）生成時不抽；
//   夜潛：這一種有「只在夜潛」的樣子就用它（有好幾個就在它們之間抽）；白天不抽只在夜潛的；
//   其餘的照 share 抽；沒寫 share 的不出現（還沒查到比例的不自己編）；剩下的比例算給最常見的樣子，整種都沒有比例就只出現它。
import { Species } from '../species.js';
import { rnd } from '../util.js';

/** 代表圖是 looks 的第幾個：一張圖代表這一種的地方（圖鑑、小卡）用它。挑漂亮、好認的，不一定最常見；跟生成時抽哪一個無關 */
export const REPRESENTATIVE = 0;
/** 自然界最常見的樣子是 looks 的第幾個（樣子表的 commonLook；沒標就是代表圖） */
export function commonLook(s: Species): number {
  const i = s.looks.findIndex(l => l.common);
  return i < 0 ? REPRESENTATIVE : i;
}

/** 這一種在這種潛水，每個樣子抽到的機率（照 looks 的順序；加起來是 1） */
export function lookShares(s: Species, night: boolean): number[] {
  const L = s.looks, nightOnly = L.map(l => !l.state && l.when === 'night');
  const pool = night && nightOnly.some(Boolean) ? nightOnly : L.map(l => !l.state && !l.when);
  const w = L.map((l, i) => (pool[i] ? l.share ?? 0 : 0)), sum = w.reduce((a, b) => a + b, 0), common = commonLook(s);
  w[pool[common] ? common : Math.max(0, pool.indexOf(true))] += Math.max(0, 1 - sum);   // 最常見的樣子這時候不出現（例如只在夜潛）：給這一批裡排最前面的
  const total = Math.max(1, sum);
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
