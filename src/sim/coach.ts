// 教練：走走停停、不定時回頭、視線判定。
import { COACH_SPEED, VIS_R, VIS_ANG, LOOK_GAP, LOOK_WARN, LOOK_HOLD, SHOW_P, SHOW_T, SHOW_GAP, INK_T, INK_R } from '../rules.js';
import { SPECIES } from '../species.js';
import { coachTargetY, groundY, lineBlocked } from '../terrain.js';
import { randIn, clamp } from '../util.js';
import { Game, Coach, Diver, PH } from './types.js';

/** 潛水員中心到教練身體的距離（像素） */
export function coachDist(c: { x: number; y: number }, d: { x: number; y: number }): number {
  return Math.hypot(Math.max(Math.abs(d.x - c.x) - 8, 0), Math.max(Math.abs(d.y - c.y) - 3, 0));
}
/** 點到線段的距離 */
function segDist(px: number, py: number, x0: number, y0: number, x1: number, y1: number): number {
  const dx = x1 - x0, dy = y1 - y0, t = clamp(((px - x0) * dx + (py - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
  return Math.hypot(px - x0 - dx * t, py - y0 - dy * t);
}
/** 教練看不看得到這個潛水員：要在面朝方向的扇形裡，而且中間沒有地形、沒有墨汁擋住 */
export function coachSees(g: Game, d: Diver): boolean {
  const c = g.coach, f = c.st === 2 ? -1 : 1, ex = c.x + f * 7, dx = (d.x - ex) * f, dy = d.y - c.y;
  if (!(dx > 0 && Math.hypot(dx, dy) <= VIS_R && Math.abs(dy) <= dx * Math.tan(VIS_ANG))) return false;
  if (lineBlocked(g.seed, ex, c.y, d.x, d.y)) return false;
  for (const k of g.inks) if (g.time - k.born < INK_T && segDist(k.x, k.y, ex, c.y, d.x, d.y) < INK_R) return false;
  return true;
}

export function stepCoach(g: Game, dt: number): void {
  const c: Coach = g.coach, waiting = g.gw > 0 || g.ga > 0;   // 搖鈴到集合結束，教練停著等
  c.timer -= dt;
  if (c.stop > 0) c.stop -= dt; else c.gap -= dt;
  // 走走停停：前方 1 公尺左右有海床生物時，停下來讓學生看
  if (g.ph === PH.BOTTOM && c.st === 0 && c.stop <= 0 && c.gap <= 0 && !waiting) {
    for (const o of g.cr) {
      if (o.shown || o.cruise || SPECIES[o.sp].school || SPECIES[o.sp].camo || o.st === 'surface' || o.y < groundY(g.seed, o.x) - 40) continue;
      const ahead = o.x - c.x;
      if (ahead > 8 && ahead < 22) { o.shown = true; if (Math.random() < SHOW_P) { c.stop = randIn(SHOW_T); c.gap = SHOW_GAP; break; } }
    }
  }
  // 回頭：往前游 → 預警 → 回頭 → 往前游
  if (c.st === 0) {
    if (g.ph === PH.BOTTOM && c.stop <= 0 && !waiting) {
      c.x += COACH_SPEED * dt;
      c.y += clamp(coachTargetY(g.seed, c.x) - c.y, -40 * dt, 40 * dt);
    }
    if (c.timer <= 0) { c.st = 1; c.timer = randIn(LOOK_WARN); }
  } else if (c.st === 1) {
    if (c.timer <= 0) { c.st = 2; c.timer = randIn(LOOK_HOLD); }
  } else if (c.timer <= 0) { c.st = 0; c.timer = randIn(LOOK_GAP); }
}
