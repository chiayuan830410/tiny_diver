// 途中才來的人（規格 3「途中才來的人」）：船載他到教練上方跨步入水，岸潛從沙灘走進去；入水完由 follow.ts 帶去跟教練會合。
import { BOAT_X, ENTRY_LAND, ENTRY_T, ENTRY_WAIT, LATE } from '../rules.js';
import { Game, PH } from './types.js';
import { newDiver } from './game.js';
import { walkIn } from './shorewalk.js';
import { clamp } from '../util.js';

/** 現在下水還來得及 */
export const canJoin = (g: Game): boolean => !g.over && g.ph < (g.seed < 0 ? PH.BOAT : PH.ASCEND);

/** 船在這裡的話，落水的地方在教練正上方 */
const overCoach = (g: Game): number => g.coach.x - (BOAT_X + ENTRY_LAND.x0);

/** 加一個從 0 分開始的人 */
export function joinLate(g: Game, id: string): void {
  const i = g.divers.size, d = newDiver(id, i, g.seed), c = g.coach;
  d.late = true; d.came = { t: g.time, air: Math.round(g.air) };
  if (g.seed < 0) d.lock = walkIn(g.seed, i).T + ENTRY_WAIT;
  else {
    const to = overCoach(g), near = g.ph <= PH.BOTTOM && Math.abs(c.x) < LATE.near;
    if (!near && (!g.boat || g.boat.idle > LATE.stay)) g.boat = { x: g.boat?.x ?? to + LATE.from, x0: g.boat?.x ?? to + LATE.from, to, t: 0, idle: 0 };
    d.boat = !near; if (d.boat) d.x += g.boat!.x;
    d.lock = (d.boat ? Math.max(0, LATE.come - g.boat!.t) : 0) + ENTRY_WAIT + ENTRY_T;
  }
  g.divers.set(id, d);
}

/** 每一拍：船開過來（越靠近越慢）、等人都跳了、開走 */
export function stepLateBoat(g: Game, dt: number): void {
  const b = g.boat;
  if (!b) return;
  b.t += dt;
  const aboard = [...g.divers.values()].some(d => d.boat && d.lock > 0);
  b.idle = aboard ? 0 : b.idle + dt;
  if (aboard && g.current) b.to += clamp(overCoach(g) - b.to, -Math.abs(g.current) * dt, Math.abs(g.current) * dt);   // 放流：教練一直往前漂，船跟著他開，人才會跳在他正上方
  const u = Math.max(0, 1 - b.t / LATE.come), v = Math.max(0, b.idle - LATE.stay) / LATE.go;
  b.x = b.to + (b.x0 - b.to) * u * u - LATE.from * 3 * v * v;   // 船頭朝左，往左開走；開出畫面才消失
  if (v >= 1) g.boat = undefined;
}
