// 選單和結算畫面裡的人這一刻在哪、臉朝哪邊。跟畫圖分開，才能在 Node 直接測「臉朝移動的方向」；房主和加入的人用同一份，所以看到的一樣。
import { ASHORE_WALK as W } from '../rules.js';

/** 岸潛結算：第 i 個上岸的人在結算開始 ts 秒後，從水裡（from）往自己的位置（slot）走到哪。there：站定了 */
export function walkAshore(i: number, ts: number, from: number, slot: number): { x: number; there: boolean; left: boolean } {
  const w = Math.min(1, Math.max(0, ts - W.wait - i * W.gap) / W.walk), there = w >= 1;
  return { x: from + (slot - from) * w, there, left: !there };   // 還沒走到都朝左：岸在左邊
}
/** 選單背景的教練左右來回游：t 秒時離中間多遠 */
export const menuSwim = (t: number): { dx: number; left: boolean } => ({ dx: Math.sin(t) * 30, left: Math.cos(t) < 0 });
