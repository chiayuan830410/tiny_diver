// 岸潛走進水裡（規格 3b）：拿著蛙鞋往前走 → 站在胸口深的地方穿蛙鞋 → 游到可以操作的深度。
// 這一刻在做什麼只看他在哪裡（x），所以不用另外傳：房主算位置，每個人的畫面自己從位置換成姿勢，看到的都一樣。
import { SHORE_LINE, SHORE_WALK as W, DIVER_SPEED, SURFACE_Y, SHILANG } from '../rules.js';
import { shoreX, shoreStartX, walkY, isShilang } from '../terrain.js';
import { clamp } from '../util.js';

/** 排隊的第一個人站在哪裡。石朗：在木棧道上排隊，先走一段才下水 */
const lineX = (seed: number): number => SHORE_LINE.x0 - (isShilang(seed) ? SHILANG.queue : 0);

/** 一個人的路線（像素）。教練也用同一套。x0：在沙灘上排隊的位置；don：站著開始穿蛙鞋的地方；swim：穿好、開始游；end：可以操作的地方。T：從動身到可以操作幾秒 */
export interface WalkIn { x0: number; don: number; swim: number; end: number; T: number }
/** 第 i 個人（0 是最前面那個）的路線。後面的人站在前一個人後面一點穿，不疊在一起；但最淺不淺過腰深 */
export function walkIn(seed: number, i: number): WalkIn {
  return route(lineX(seed) - i * SHORE_LINE.gap, clamp(shoreX(seed, W.chest) - i * SHORE_LINE.spread, shoreX(seed, W.waist), shoreX(seed, W.chest)), shoreStartX(seed) - i * SHORE_LINE.spread);
}
/** 教練的路線：排在第一個潛水員前面，第一個動身（潛水員還要等 ENTRY_WAIT 秒）；在胸口深穿好蛙鞋，游到大家前面一點等 */
export const coachWalkIn = (seed: number): WalkIn => route(lineX(seed) + SHORE_LINE.gap, shoreX(seed, W.chest), shoreStartX(seed) + SHORE_LINE.lead);
function route(x0: number, don: number, end: number): WalkIn {
  const swim = don + W.drift;
  return { x0, don, swim, end, T: (don - x0) / W.speed + W.donT + (end - swim) / DIVER_SPEED };
}
/** 動身 t 秒後走到（游到）哪裡 */
export function walkInX(w: WalkIn, t: number): number {
  const walked = (w.don - w.x0) / W.speed;
  if (t <= walked) return w.x0 + Math.max(0, t) * W.speed;
  if (t <= walked + W.donT) return w.don + (t - walked) / W.donT * W.drift;
  return Math.min(w.end, w.swim + (t - walked - W.donT) * DIVER_SPEED);
}
/** 教練身體中心的高度：走的時候腳踩在沙上；水夠深之後浮在水面下一點，不跟著沙地下去 */
export const coachWalkInY = (seed: number, x: number): number => Math.min(walkY(seed, x) - SHORE_LINE.up, SURFACE_Y + SHORE_LINE.coachY);
/** pose：wait 還在排隊、walk 拿著蛙鞋走、don 穿蛙鞋、swim 游；frame：那個姿勢的第幾格 */
export interface WalkPose { pose: 'wait' | 'walk' | 'don' | 'swim'; frame: number }
/** 走路的第幾格（一共四格）：看走了多遠，走得快腳就動得快，停下來腳就停 */
export const stepFrame = (walked: number): number => Math.floor(walked / W.stride * 4) % 4;
export function walkInPose(w: WalkIn, x: number): WalkPose {
  if (x < w.x0 + 1) return { pose: 'wait', frame: 0 };   // 位置傳過來是整數像素
  if (x < w.don) return { pose: 'walk', frame: stepFrame(x - w.x0) };
  if (x < w.swim) return { pose: 'don', frame: x < w.don + W.drift / 2 ? 0 : 1 };
  return { pose: 'swim', frame: 0 };
}
