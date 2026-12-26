// 沿著礁石來回找吃的（species 的 patrol）：頭朝前往前游一段、低頭探一個洞、再往前；游到這一片礁石的邊，探完洞掉頭游回來。
// 用的還是巡游（cruise）那個狀態：獵食、換氣、被水帶開、朝哪邊、傳給玩家，都跟其他巡游的共用一套。規格 8.4「沿著礁石來回」。
import type { Species } from '../species.js';
import { PATROL, CREATURE_PXM, HOME_R, REST_GAP, VX_STILL } from '../rules.js';
import { groundY, sandY, lmAt, GCOL } from '../terrain.js';
import { clamp, randIn, rnd } from '../util.js';
import { Game, Creature, Box } from './types.js';
import { fitsWater, tryMove } from './creatures.js';
import { S } from './surfacing.js';

/** 這裡底下是礁石（或礁石上的石塊），不是沙地、也不是大地形 */
const reefAt = (g: Game, b: Box, x: number): boolean => !lmAt(g.seed, x) && groundY(g.seed, x) < sandY(g.seed, x) && fitsWater(g, b, x);
/** x 附近的這一片礁石 [左, 右]：左右各最多 HOME_R，中間的沙縫不超過一個身長就算同一片。太窄、不夠牠來回的回傳 null */
export function reefRange(g: Game, b: Box, x: number): [number, number] | null {
  const reach = (d: number): number => {
    let last = 0;
    for (let e = 0; e <= HOME_R && e - last <= 2 * b.hw; e += GCOL / 2) if (reefAt(g, b, x + d * e)) last = e; else if (lmAt(g.seed, x + d * e)) break;
    return last;
  };
  const x0 = x - reach(-1), x1 = x + reach(1);
  return x1 - x0 < PATROL.minWide * 2 * b.hw ? null : [x0, x1];
}

/** 貼著礁石時，身體中心在多深：身體底下（前後多看 PATROL.look）最高的那一點，再把旁邊的平均起來，礁石一階一階的才會變成斜坡 */
export function reefY(g: Game, b: Box, x: number): number {
  const n = Math.round(PATROL.look / PATROL.step), m = Math.ceil(b.hw / PATROL.step) + n;
  const tops = Array.from({ length: 2 * (n + m) + 1 }, (_, i) => groundY(g.seed, x + (i - n - m) * PATROL.step));
  let sum = 0;
  for (let i = 0; i <= 2 * n; i++) sum += Math.min(...tops.slice(i, i + 2 * m + 1));
  return sum / (2 * n + 1) - b.hh - REST_GAP;
}
/** 平常游的深度：貼著礁石再高 PATROL.over */
export const cruiseY = (g: Game, b: Box, x: number): number => reefY(g, b, x) - PATROL.over;

/** 剛出現：記住這一片礁石的範圍，往左或往右隨機。底下沒有礁石的（只有測試會這樣放）：左右各 HOME_R */
export function startPatrol(g: Game, c: Creature, s: Species): void {
  const [x0, x1] = reefRange(g, c, c.x) ?? [c.x - HOME_R, c.x + HOME_R], vx = (rnd() < 0.5 ? -1 : 1) * s.patrol!.v * CREATURE_PXM;
  c.cruise = { vx, amp: 0, wf: 0, by: c.y }; c.vx = vx; c.patrol = { x0, x1, leg: 0, gone: 0, rest: 0 };
  newLeg(c, s, PATROL.ramp);
}

/** 往 d 那邊，到這一片礁石的邊還有多遠（已經超出去就是負的） */
export const roomTo = (c: Creature, d: number): number => (d > 0 ? c.patrol!.x1 - c.x : c.x - c.patrol!.x0);
/** 下一段要游多遠（像素）。gone：已經離開洞口多遠了（剛從水面下來的不用再從洞口爬升） */
export function newLeg(c: Creature, s: Species, gone = 0): void {
  c.patrol!.leg = randIn(s.patrol!.leg) * CREATURE_PXM + gone; c.patrol!.gone = gone; c.patrol!.rest = 0;
}

/** 走一拍 */
export function stepPatrol(g: Game, c: Creature, s: Species, dt: number): void {
  const w = c.patrol!, v = s.patrol!.v * CREATURE_PXM, x = c.x, y = c.y;
  let dir = c.cruise!.vx < 0 ? -1 : 1, high = 0;   // high：離礁石多高（0 貼著～1 平常的高度）
  if (roomTo(c, -dir) < 0) { newLeg(c, s, PATROL.ramp); high = 1; }   // 追獵物、換氣之後離開了這一片，正在游回來：先不探洞
  else if (roomTo(c, dir) < 0) { dir = -dir; newLeg(c, s, PATROL.ramp); high = 1; }
  else if (w.rest > 0) {
    if ((w.rest -= dt) <= 0) { if (roomTo(c, dir) < PATROL.ramp) dir = -dir; newLeg(c, s); }   // 探完了：前面沒剩多少礁石就掉頭
  } else {
    const left = Math.min(w.leg - w.gone, roomTo(c, dir));   // 離下一個洞多遠
    if (left <= 0) w.rest = randIn(s.patrol!.probe); else high = S(Math.min(left, w.gone) / PATROL.ramp);
  }
  const go = w.rest > 0 ? 0 : v * Math.cos(c.tilt ?? 0), ny = y + clamp(reefY(g, c, x + dir * go * dt) - high * PATROL.over - y, -v * dt, v * dt);
  if (!tryMove(g, c, x + dir * go * dt, ny, dt)) { dir = -dir; newLeg(c, s); }
  w.gone += go * dt;
  c.cruise!.vx = dir * v; c.vx = dir * Math.max(go, 2 * VX_STILL); c.vy = (c.y - y) / dt;   // 停著探洞也要記得面朝哪邊
  const flat = s.breath && c.air < PATROL.level;   // 快要上水面換氣了：先放平，路線才接得上
  lean(c, flat ? 0 : w.rest > 0 ? PATROL.nose : Math.atan2(c.vy, Math.max(go, 2 * VX_STILL)), dt);
}
/** 身體慢慢斜到 want（弧度；正的＝頭朝下） */
export function lean(c: Creature, want: number, dt: number): void {
  const t = c.tilt ?? 0; c.tilt = t + clamp(clamp(want, -PATROL.steep, PATROL.steep) - t, -PATROL.turn * dt, PATROL.turn * dt);
}

/** 換氣要往哪邊、一共前進多遠，落下來才會還在這一片礁石上 [方向, 多遠]。far：照平常的速度這一趟會游多遠；至少要前進 PATROL.least 成，才不會倒退 */
export function patrolLanding(c: Creature, far: number): [number, number][] {
  const dir = c.cruise!.vx < 0 ? -1 : 1, least = PATROL.least * far;
  return [dir, -dir].sort((a, b) => Number(roomTo(c, b) >= least) - Number(roomTo(c, a) >= least)).map(d => [d, clamp(roomTo(c, d), least, far)]);
}
