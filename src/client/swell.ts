// 落水的波在畫面上（規格 8.4「水面的波」）：水面每一行多高、浮在水面的東西跟著上下多少。只是畫面，不影響規則。
// 波高用生物的尺（跟水花一樣），離落點多遠用海的尺（跟深度表一樣）。
import { ART_CELL as C, PXM, CREATURE_PXM, FLOAT_FADE, BREATH_TOP, BREATH_OUT } from '../rules.js';
import { surfaceAt } from '../sim/impact.js';
import { sandY } from '../terrain.js';
import { clamp } from '../util.js';
import { S } from './state.js';

/** 每一格畫面往前走 dt 秒，平靜了的拿掉 */
export function stepSwell(dt: number): void { S.waves = S.waves.filter(w => (w.age += dt) < w.k.life); }

/** 世界的 x 這裡，水面比平常高幾像素（負的是低） */
const liftAt = (x: number): number => surfaceAt(S.waves, x, S.seed < 0 ? sandY(S.seed, x) / PXM : Infinity) * CREATURE_PXM;   // 船潛的水都很深，不用算水深
const SPOTS = [-0.8, -0.4, 0, 0.4, 0.8];
/** 半寬 hw 的東西浮在水面 x 這裡，往上移幾像素：身體底下的水面取平均，所以長的比較穩 */
export const floatLift = (x: number, hw: number): number => S.waves.length ? Math.round(SPOTS.reduce((sum, k) => sum + liftAt(x + k * hw), 0) / SPOTS.length) : 0;
/** 在水裡的（中心 (x, y)、半寬 hw、半高 hh）往上移幾像素：浮在水面的跟著水面，比那深 FLOAT_FADE 以上的不動 */
export function bodyLift(x: number, y: number, hw: number, hh: number): number {
  const near = clamp(1 - (y - Math.max(BREATH_TOP, hh - BREATH_OUT)) / FLOAT_FADE, 0, 1);   // 浮在水面時身體中心在哪：跟換氣的算法一樣（surfacing.ts）
  return near ? Math.round(floatLift(x, hw) * near) : 0;
}

/** 畫面上每一行（一格寬）的水面高幾格；low：最低的那一行比平常低幾格 */
export interface Swell { up: Int16Array; low: number }
/** 從世界的第 cx 格起 n 行。沒有波就回傳 null，照平常的畫 */
export function swellRow(cx: number, n: number): Swell | null {
  if (!S.waves.length) return null;
  const up = new Int16Array(n);
  let low = 0, any = false;
  for (let i = 0; i < n; i++) { const h = up[i] = Math.round(liftAt((cx + i + 0.5) * C) / C); any ||= h !== 0; low = Math.max(low, -h); }
  return any ? { up, low } : null;
}
