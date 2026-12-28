// 選單和結算畫面裡的人這一刻在哪、臉朝哪邊、什麼姿勢。跟畫圖分開，才能在 Node 直接測「臉朝移動的方向」；房主和加入的人用同一份，所以看到的一樣。
import { ASHORE_WALK as W, BOARD_SHIP as B, DIVER_SPEED, TANK_SWAP } from '../rules.js';
import { stepFrame } from '../sim/shorewalk.js';

/** 一個人上岸的路線（像素，岸在左邊）。off：腰深，站起來脫蛙鞋的地方；slot：沙灘上自己的位置 */
export interface AshoreRoute { off: number; slot: number }
/** pose：swim 游、doff 站著脫蛙鞋、walk 拿著蛙鞋走、there 站定了；frame：那個姿勢的第幾格 */
export interface Ashore { x: number; pose: 'swim' | 'doff' | 'walk' | 'there'; frame: number }
/** 第 i 個上岸的人（0 是教練，走在最前面；1 開始是潛水員，照名次）在結算開始幾秒後游到腰深 */
const waistAt = (i: number): number => W.wait + (i ? W.lead + (i - 1) * W.gap : 0);
/** 岸潛結算：第 i 個上岸的人在結算開始 ts 秒後走到哪。一開始就在往岸邊游，一個接一個到腰深的地方。站定之前都朝左（岸上） */
export function walkAshore(i: number, ts: number, r: AshoreRoute): Ashore {
  const t = ts - waistAt(i);   // 到腰深之後幾秒
  if (t < 0) return { x: r.off - t * DIVER_SPEED, pose: 'swim', frame: 0 };
  if (t < W.doffT) return { x: r.off, pose: 'doff', frame: t < W.doffT / 2 ? 1 : 0 };   // 穿的那兩格倒過來放
  const walked = (t - W.doffT) * W.speed, x = r.off - walked;
  return x > r.slot ? { x, pose: 'walk', frame: stepFrame(walked) } : { x: r.slot, pose: 'there', frame: 0 };
}
/** 第 i 個人在結算開始幾秒後站定 */
export const ashoreSecs = (i: number, r: AshoreRoute): number => waistAt(i) + W.doffT + (r.off - r.slot) / W.speed;
/** 船潛結算的一個人。part：這一段走了幾成（還沒輪到的是負的，排在後面游過來）；step：換氣瓶換到第幾步（還沒開始是 -1，換完是 steps.length） */
export interface Boarding { pose: 'swim' | 'climb' | 'walk' | 'there'; part: number; step: number }
/** n 個人都站上甲板是結算開始後第幾秒 */
const allAboard = (n: number): number => B.wait + (n - 1) * B.gap + B.swim + B.climb + B.walk;
/** 船潛結算：n 個人裡第 i 個上船的，在結算開始 ts 秒後在做什麼。全部站好了才一起換氣瓶，動作同步畫面才不亂 */
export function boardShip(i: number, n: number, ts: number): Boarding {
  let t = ts - B.wait - i * B.gap;
  for (const pose of ['swim', 'climb', 'walk'] as const) { if (t < B[pose]) return { pose, part: t / B[pose], step: -1 }; t -= B[pose]; }
  let a = ts - allAboard(n), step = a < 0 ? -1 : 0;
  while (step >= 0 && step < TANK_SWAP.steps.length && a >= TANK_SWAP.steps[step].sec) a -= TANK_SWAP.steps[step++].sec;
  return { pose: 'there', part: 1, step };
}
/** n 個人上船、換好氣瓶，演幾秒後跳出結算 */
export const boardSecs = (n: number): number => allAboard(n) + TANK_SWAP.steps.reduce((s, q) => s + q.sec, 0) + TANK_SWAP.stay;
/** 選單背景的教練左右來回游：t 秒時離中間多遠 */
export const menuSwim = (t: number): { dx: number; left: boolean } => ({ dx: Math.sin(t) * 30, left: Math.cos(t) < 0 });
