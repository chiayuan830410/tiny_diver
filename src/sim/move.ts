// 潛水員怎麼游。房主的規則（sim/touch.ts）和加入的人「自己先動」（client/predict.ts）用同一份，兩邊才會算出一樣的位置。
import { DIVER_SPEED, DIVER_HW, DIVER_HH, DPV_MULT, SAND_Y } from '../rules.js';
import { solidAt } from '../terrain.js';
import { clamp } from '../util.js';

/** 游速（像素/秒）：伸手時 ×0.2、蓄力時 ×0.6、有水推再乘上去 */
export const diverSpeed = (reaching: boolean, charging: boolean, dpv: boolean): number =>
  DIVER_SPEED * (reaching ? 0.2 : charging ? 0.6 : 1) * (dpv ? DPV_MULT : 1);
export const diverBlocked = (seed: number, x: number, y: number): boolean => solidAt(seed, x, y, DIVER_HW, DIVER_HH);
/** 照操作游一步：撞到實心地形就過不去，要找洞鑽 */
export function moveDiver(seed: number, p: { x: number; y: number }, dx: number, dy: number, sp: number, dt: number): void {
  const m = Math.hypot(dx, dy);
  if (m > 1) { dx /= m; dy /= m; }
  const nx = p.x + dx * sp * dt;
  if (!diverBlocked(seed, nx, p.y)) p.x = nx;
  const ny = clamp(p.y + dy * sp * dt, 6, SAND_Y - 4);
  if (!diverBlocked(seed, p.x, ny)) p.y = ny;
  if (diverBlocked(seed, p.x, p.y)) p.y = Math.max(6, p.y - 40 * dt);   // 萬一卡在裡面，往上擠出來
}
