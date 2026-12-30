// 潛水員怎麼游。房主的規則（sim/touch.ts）和加入的人「自己先動」（client/predict.ts）用同一份，兩邊才會算出一樣的位置。
import { DIVER_SPEED, DIVER_HW, DIVER_HH, DPV_MULT, CHARGE_T, REACH_T, REACH_MIN, REACH_MAX, DIVER_TOP, DIVER_FLOOR, DIVER_UNSTICK, LOST_FIN, LOST_BELT, TOUCH_PAD } from '../rules.js';
import { bottomY, solidAt } from '../terrain.js';
import { clamp } from '../util.js';
import { Blast, shove, afloat } from './impact.js';

/** 游速（像素/秒）：伸手時 ×0.2、蓄力時 ×0.6、有水推再乘上去；蛙鞋掉了一隻（finless）再乘 LOST_FIN.slow，但水推是馬達在拉，少一隻蛙鞋一樣快 */
export const diverSpeed = (reaching: boolean, charging: boolean, dpv: boolean, finless: boolean): number =>
  DIVER_SPEED * (reaching ? 0.2 : charging ? 0.6 : 1) * (dpv ? DPV_MULT : finless ? LOST_FIN.slow : 1);
/** 沒有配重帶的人每秒往上浮多少（像素）。只看有沒有配重帶：同時少一隻蛙鞋的人踢不贏它，會浮到水面等潛伴（規格 3a，Ken 訂的），不要為了讓他下得去而打折 */
export const diverRise = (beltless: boolean): number => beltless ? LOST_BELT.rise : 0;
export const diverBlocked = (seed: number, x: number, y: number): boolean => solidAt(seed, x, y, DIVER_HW, DIVER_HH);
/** 這一步被落水的水流帶開多少（像素）。t0、t1：這一步從遊戲時間第幾秒到第幾秒。浮在水面的只往旁邊，上下由水面的波畫 */
export const diverPush = (blasts: Blast[], p: { x: number; y: number }, t0: number, t1: number): [number, number] =>
  blasts.length ? shove(blasts, p.x, p.y, t0, t1, 0, afloat(p.y, 0)) : [0, 0];
/** 照操作游一步，加上被水帶開的 push：撞到實心地形就過不去，要找洞鑽 */
export function moveDiver(seed: number, p: { x: number; y: number }, dx: number, dy: number, sp: number, dt: number, push: [number, number] = [0, 0]): void {
  const m = Math.hypot(dx, dy);
  if (m > 1) { dx /= m; dy /= m; }
  const nx = p.x + dx * sp * dt + push[0];
  if (!diverBlocked(seed, nx, p.y)) p.x = nx;
  const ny = clamp(p.y + dy * sp * dt + push[1], DIVER_TOP, bottomY(seed) - DIVER_FLOOR);
  if (!diverBlocked(seed, p.x, ny)) p.y = ny;
  if (diverBlocked(seed, p.x, p.y)) p.y = Math.max(DIVER_TOP, p.y - DIVER_UNSTICK * dt);   // 萬一卡在裡面，往上擠出來
}

/** 手的狀態。ch：蓄力 0～1；rt：伸手動作還剩幾秒；rl：這次最遠伸多長（像素） */
export interface Arm { ch: number; rt: number; rl: number }
/** 伸手動作進行到哪：0 收著、1 伸到最長（先伸出去、停一下、再收回來） */
export function reachExt(rt: number): number {
  const t = REACH_T - rt;
  return t < 0.18 ? t / 0.18 : t < 0.28 ? 1 : Math.max(0, 1 - (t - 0.28) / 0.12);
}
/** 手伸到 ext 時，從身體後緣到指尖，左右各到哪裡（邊緣多算 TOUCH_PAD）。整個身體也算：貼著的東西一伸手就摸得到 */
export function handSpan(d: { x: number; face: number; rl: number }, ext: number): [number, number] {
  const back = d.x - d.face * DIVER_HW, tip = d.x + d.face * (DIVER_HW + d.rl * ext);
  return [Math.min(back, tip) - TOUCH_PAD, Math.max(back, tip) + TOUCH_PAD];
}
/** 蓄力和出手的一拍。k：現在有沒有按著；pk：上一拍有沒有按著。按住蓄力，蓄越久手伸越遠；放開就出手。這一拍剛出手回傳 true */
export function armStep(a: Arm, k: number, pk: number, dt: number): boolean {
  if (a.rt > 0) { a.rt -= dt; return false; }   // 手正在伸出去
  if (k) { a.ch = Math.min(1, a.ch + dt / CHARGE_T); return false; }
  const fire = !!pk && a.ch > 0;
  if (fire) { a.rt = REACH_T; a.rl = REACH_MIN + (REACH_MAX - REACH_MIN) * a.ch; }
  a.ch = 0;
  return fire;
}
