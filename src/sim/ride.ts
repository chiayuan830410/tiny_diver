// 放流的局教練怎麼動（規格 6「放流的時候」）：平常不踢水、水帶著走；停下來介紹生物、集合的時候，找一個流慢的地方躲進去停住。除了 leaveRoof（船潛上升前先游出屋頂，有沒有海流都用），只有 Game.current 有值的局會用到。
import { CURRENT, COACH_HH, COACH_SPEED, COACH_VY, COACH_BODY as B, DETOUR } from '../rules.js';
import { bottomY, coachTargetY, coralAt, solidSpans, terrainTop } from '../terrain.js';
import { Game, Shelter } from './types.js';
import { coachGo, coachMoveX, coachMoveY, findDetour, inRock } from './coach.js';
import { currentAt } from './current.js';

/** 比最高的地形還高的深度：到這裡上面就沒有東西擋了（船潛的海床是平的） */
const openY = (seed: number): number => bottomY(seed) - terrainTop(seed) - COACH_HH;

/** 水把教練帶著走一步：不會被帶進礁石。照著找到的路繞的時候不帶（路貼著地形，推開就撞上去了）。撞到石頭回傳 false */
export function carryCoach(g: Game, dt: number): boolean {
  const c = g.coach;
  return !g.current || !!c.path?.length || coachMoveX(g, c.x + currentAt(g.seed, g.current, c.x, c.y) * dt);
}
/** 照著 c.path 游一步（還沒有路就先往前游）；游完轉回帶隊的方向 */
function swimOut(g: Game, dt: number): void {
  const c = g.coach;
  coachGo(g, c.x + g.way * DETOUR.ahead, c.y, COACH_SPEED * dt, dt);
  if (!c.path?.length) c.dir = g.way;
}
/** 被帶進往上也不通的死巷子（礁棚底下、船艙）：水一直把他往裡面推，等不到出去的時候，找路游出來。照著路游的這一拍回傳 true */
export function leaveDeadEnd(g: Game, dt: number): boolean {
  const c = g.coach, way = Math.sign(g.current!);
  if (!c.path?.length && c.av === 1 && g.time >= (c.pwait ?? 0)) { c.path = findDetour(g, way, c.x + way * DETOUR.ahead); c.pdir = way; if (!c.path) c.pwait = g.time + DETOUR.wait; }
  if (!c.path?.length) return false;
  c.av = 0; swimOut(g, dt);
  return true;
}
/** 跟著水漂，自己只管深度：往 wantY 靠，每秒最多 vy 像素；被礁石擋住就沿著石頭翻過去 */
export function rideCurrent(g: Game, wantY: number, dt: number, vy = COACH_VY): void {
  if (!leaveDeadEnd(g, dt)) coachMoveY(g, wantY, !carryCoach(g, dt), dt * vy / COACH_VY);
}
/** 從這裡直直往上都沒有東西擋 */
function openAbove(g: Game, x: number, y: number): boolean {
  for (; y >= openY(g.seed); y -= COACH_HH) if (inRock(g, x, y)) return false;
  return true;
}
/** 船潛打完浮力袋要上升，頭上卻是屋頂（岩拱、沉船、礁棚）：先找路游出去，回傳 true；上面是空的回傳 false。up：這一拍要上升多少 */
export function leaveRoof(g: Game, up: number, dt: number): boolean {
  const c = g.coach;
  if (!c.path?.length && (!inRock(g, c.x, c.y - up) || inRock(g, c.x, c.y))) return false;
  if (!c.path?.length && g.time >= (c.pwait ?? 0)) { c.path = findDetour(g, g.way, c.x, (x, y) => openAbove(g, x, y)); c.pdir = g.way; if (!c.path) c.pwait = g.time + DETOUR.wait; }
  swimOut(g, dt);
  return true;
}

const { shelter: S } = CURRENT;
/** 教練停在這裡的話，圍在他身邊的潛水員會不會碰到珊瑚 */
const coralNear = (g: Game, x: number, y: number): boolean => coralAt(g.seed, x - S.room, x + S.room, y - S.room, y + S.room);
/** 這一直線上躲得住、旁邊沒有珊瑚的最高的地方；沒有回傳 undefined。從沒有地形的高度往下找，碰到石頭就停：要下得去，之後也才能直直上升 */
function shelterAt(g: Game, x: number): number | undefined {
  const top = solidSpans(g.seed, x)[0][0];
  if (coachTargetY(g.seed, x, Math.sign(g.current!), undefined, true) > top) return undefined;   // 路線從底下鑽過去的（岩拱），上不了屋頂
  for (let y = openY(g.seed); !inRock(g, x, y); y += DETOUR.grid / 2) if (y >= top - S.high && currentAt(g.seed, g.current, x, y) / g.current! <= S.flow && !coralNear(g, x, y)) return y;
  return undefined;
}
/** 順著流往前 far 像素內，最近一個躲得住、而且漂到的時候來得及下到那個深度的地方。deep：上下也要在多少像素內 */
export function findShelter(g: Game, far: number, deep = Infinity): Shelter | undefined {
  const c = g.coach, u = Math.abs(g.current!), way = Math.sign(g.current!);
  for (let ahead = 0; ahead <= far; ahead += DETOUR.grid) {
    const x = c.x + way * ahead, y = shelterAt(g, x);
    if (y !== undefined && Math.abs(y - c.y) <= deep && ahead >= u * (y - c.y) / COACH_VY) return { x, y, in: false, until: g.time + S.late * ahead / u + S.tuck };
  }
  return undefined;
}
/** 停著（或正要停下來）的一拍。有找到地方躲：漂過去、下到那個深度，漂過頭就踢水回來，到了就頂著剩下的流停住；沒有：繼續漂 */
export function stepShelter(g: Game, dt: number): void {
  const c = g.coach, h = c.hide, way = Math.sign(g.current!), path = coachTargetY(g.seed, c.x, way, c.y, true);
  if (!h) { rideCurrent(g, path, dt); return; }
  if (h.in) { carryCoach(g, dt); coachMoveY(g, h.y, false, dt); }   // 躲好了：就算下游緊貼著石頭，也不用翻過去
  else {
    const ahead = (h.x - c.x) * way, glide = Math.abs(g.current!) * Math.abs(h.y - c.y) / COACH_VY + B.near;   // 還要漂多遠就得開始往下
    rideCurrent(g, ahead <= glide ? h.y : path, dt);
  }
  const over = (c.x - h.x) * way;
  if (over > 0) coachMoveX(g, c.x - way * Math.min(over, COACH_SPEED * dt));
  if (!h.in && Math.abs(c.x - h.x) < B.near && Math.abs(c.y - h.y) < B.near) h.in = true;
  if (!h.in && g.time > h.until) { c.hide = undefined; c.stop = 0; }   // 躲不進去：不停了，繼續漂
}
