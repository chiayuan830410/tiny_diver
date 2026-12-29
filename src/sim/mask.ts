// 面鏡進水（規格 3a「面鏡進水」）：白天船潛每個人各自有機率，某一刻進水；停著不動幾秒排乾淨，排的時候不能摸。只有自己的畫面變霧（client/fog.ts）。
import { MASK_FLOOD, BOTTOM_T } from '../rules.js';
import { hash } from '../util.js';
import { Game, Diver, Mask, PH } from './types.js';
import { Arm } from './move.js';

/** 開局時第 i 個人（從 0 開始）這一局會不會進水、海底階段第幾秒；不會就回傳 undefined。用種子算，不動共用的亂數：
 *  其他東西的生成才不會因為多了這件事而變。乘的數跟蛙鞋、配重帶（fin.ts、belt.ts 的 dice）都不同，機率才不會互相影響 */
export function rollMask(seed: number, night: boolean, i: number): Mask | undefined {
  const [from, to] = MASK_FLOOD.when;
  if (seed < 0 || night || hash((seed * 9001 + i * 7177 + 307) | 0) >= MASK_FLOOD.chance) return undefined;
  return { at: from + (to - from) * hash((seed * 3571 + i * 8887 + 19) | 0) };
}
/** 這一拍算不算停著排水。clear：已經排幾秒了：開始排之後按「摸」不算動（也摸不到），開始之前就按著的是在蓄力。
 *  房主（stepMask）和加入的人（client/predict.ts）共用，兩邊才會同時不理「摸」 */
export const holdsStill = (clear: number, a: Arm, i: { dx: number; dy: number; k: number }): boolean =>
  Math.hypot(i.dx, i.dy) <= MASK_FLOOD.still && a.ch <= 0 && a.rt <= 0 && (clear > 0 || !i.k);

/** 這個人能操作的每一拍：時候到了就進水、停著就往下排。回傳這一拍是不是在排水（不能摸） */
export function stepMask(g: Game, d: Diver, dt: number): boolean {
  const m = d.mask;
  if (!m) return false;
  if (m.clear === undefined) {
    const t = BOTTOM_T - g.tl;
    if (g.ph !== PH.BOTTOM || t < m.at || t > MASK_FLOOD.when[1]) return false;
    m.clear = 0;
  }
  m.clear = holdsStill(m.clear, d, d.inp) ? m.clear + dt : 0;
  if (m.clear >= MASK_FLOOD.clear) d.mask = undefined;
  return m.clear > 0;
}
/** 不能操作的時候（僵住、被拖著、斷線）：排到一半的從頭算 */
export function stopClearing(d: Diver): void { if (d.mask?.clear) d.mask.clear = 0; }
