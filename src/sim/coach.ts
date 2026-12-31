// 教練：走走停停、不定時回頭、視線判定。
import { ENTRY_T, BADAI, SHILANG, RARE_AHEAD_S, RARE_FINE, RARE_AHEAD, RARE_UP, RARE_NEAR, RARE_GIVEUP, SURFACE_Y, COACH_SPEED as COACH_BASE, DPV_SCORE, DPV_T, DPV_MULT, VIS_R, VIS_ANG, LOOK_GAP, LOOK_WARN, LOOK_HOLD, SHOW_P, SHOW_T, SHOW_GAP, INK_T, INK_R, SHORE_BACK_T, NIGHT_TILT, PXM, CHECK_NEAR, CHECK_T, CHECK_GIVEUP, CHASE_MAX, CHASE_RAMP, CHASE_BRAKE, TOW_BACK, TOW_LINK, CHECK_REST, SHORE_HAUL_AIR, TOW_PULL, CHECK_FAR_M, COACH_HW, COACH_HH, COACH_VY, COACH_BODY as B, DETOUR, SHOW, BODY_CAP, CURRENT } from '../rules.js';
import { SPECIES } from '../species.js';
import { inHold } from '../ship.js';
import { bottomY, isBadai, isShilang, coachTargetY, groundY, lineBlocked, solidAt, shoreExitX } from '../terrain.js';
import { randIn, clamp, normCdf, rnd } from '../util.js';
import { Game, Coach, Diver, PH } from './types.js';
import { shove, afloat } from './impact.js';
import { coachWalkIn } from './shorewalk.js';
import { auto } from './follow.js';
import { carryCoach, findShelter, leaveDeadEnd, stepShelter } from './ride.js';
import { currentAt } from './current.js';

/** 潛水員中心到教練身體的距離（像素） */
export function coachDist(c: { x: number; y: number }, d: { x: number; y: number }): number {
  return Math.hypot(Math.max(Math.abs(d.x - c.x) - COACH_HW, 0), Math.max(Math.abs(d.y - c.y) - COACH_HH, 0));
}
/** 點到線段的距離 */
function segDist(px: number, py: number, x0: number, y0: number, x1: number, y1: number): number {
  const dx = x1 - x0, dy = y1 - y0, t = clamp(((px - x0) * dx + (py - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
  return Math.hypot(px - x0 - dx * t, py - y0 - dy * t);
}
/** 教練看不看得到這個潛水員：要在面朝方向的扇形裡，而且中間沒有地形、沒有墨汁擋住 */

/* ---------- 教練的移動：唯一會改教練位置的地方（coach.ts、dive.ts、ride.ts 共用） ---------- */
export const inRock = (g: Game, x: number, y: number): boolean => solidAt(g.seed, x, y, COACH_HW, COACH_HH) || solidAt(g.seed, x, y, B.inner[0], B.inner[1]);   // solidAt 只看方框的邊角，大小兩個框都要是空的
/** 往前游到 nx；前面是實心的就不動，回傳 false */
export function coachMoveX(g: Game, nx: number): boolean {
  const c = g.coach;
  if (inRock(g, nx, c.y) && !inRock(g, c.x, c.y)) return false;
  c.x = nx; return true;
}
/** 往 wantY 游一步。blocked（前面被實心地形擋住）時改成沿著牆繞：先往上翻，上面也是實心（屋頂、水面）就往下鑽；選了方向就繞到前面空出來為止。動不了回傳 false */
export function coachMoveY(g: Game, wantY: number, blocked: boolean, dt: number): boolean {
  const c = g.coach, step = COACH_VY * dt;
  const open = (y: number): boolean => y >= SURFACE_Y && (!inRock(g, c.x, y) || (inRock(g, c.x, c.y) && y < c.y));   // 已經在實心裡才准往上擠出來
  if (!blocked) c.av = 0;
  else if (!c.av) c.av = open(c.y - step) ? -1 : 1;
  else if (!open(c.y + c.av * step)) c.av = -c.av;   // 這個方向到底了：換另一邊
  const ny = blocked ? c.y + c.av! * step : c.y + clamp(wantY - c.y, -step, step);
  if (!open(ny)) return false;
  c.y = ny; return true;
}

/** 落水的水流把教練帶開（他也在水裡）：不進礁石、不出水面；推完他照原本的路線和深度游回去。入水階段不推 */
export function pushCoach(g: Game, dt: number): void {
  const c = g.coach;
  if (!g.blasts.length || g.ph === PH.ENTRY) return;
  const [dx, dy] = shove(g.blasts, c.x, c.y, g.time - dt, g.time, COACH_HW, afloat(c.y, COACH_HH));
  if (dx) coachMoveX(g, c.x + dx);
  if (dy && c.y + dy >= SURFACE_Y && !inRock(g, c.x, c.y + dy)) c.y += dy;
}

const STEPS = [[1, 0], [0, -1], [0, 1], [-1, 0]];   // 找路時試的方向：往前、往上、往下、往後
const { grid: GRID, back: DETOUR_BACK, ahead: DETOUR_AHEAD, v: DETOUR_V, wait: DETOUR_WAIT } = DETOUR;   // 找路的數字在 rules.ts
/** 在教練周圍的格子裡找一條最短的路（廣度優先）。沒給 goal：繞過障礙，通到目標那一側、往前 need 像素以外的空格；有給 goal：通到第一個符合的空格。找不到回傳 undefined */
export function findDetour(g: Game, dir: number, tx: number, goal?: (x: number, y: number) => boolean): { x: number; y: number }[] | undefined {
  const c = g.coach, W = Math.ceil((DETOUR_BACK + DETOUR_AHEAD) / GRID), H = Math.ceil((bottomY(g.seed) - SURFACE_Y) / GRID);
  const i0 = DETOUR_BACK / GRID, j0 = Math.floor((c.y - SURFACE_Y) / GRID), need = Math.min(Math.abs(tx - c.x), DETOUR_AHEAD - GRID * 2);
  const X = (i: number): number => c.x + dir * (i - i0) * GRID, Y = (j: number): number => c.y + (j - j0) * GRID;
  const state = new Int8Array(W * H), prev = new Int32Array(W * H).fill(-1);   // state：0 還沒看、1 空的、2 實心
  const free = (i: number, j: number): boolean => {
    if (i < 0 || j < 0 || i >= W || j >= H) return false;
    const k = j * W + i;
    if (!state[k]) state[k] = Y(j) >= SURFACE_Y + DETOUR.top && !inRock(g, X(i), Y(j)) && !solidAt(g.seed, X(i), Y(j), DETOUR.probe, DETOUR.probe) ? 1 : 2;
    return state[k] === 1;
  };
  const start = j0 * W + i0, queue = [start]; state[start] = 1; prev[start] = start;
  for (let q = 0; q < queue.length; q++) {
    const k = queue[q], i = k % W, j = (k - i) / W;
    if (goal ? goal(X(i), Y(j)) : (i - i0) * GRID >= need) {   // 到了：往回接成路線
      const path: { x: number; y: number }[] = [];
      for (let n = k; n !== start; n = prev[n]) path.unshift({ x: X(n % W), y: Y(Math.floor(n / W)) });
      return path;
    }
    for (const [di, dj] of STEPS) {   // 只走上下左右：斜走算一步的話，等長的路會一路往上爬
      const n = (j + dj) * W + i + di;
      if (!free(i + di, j + dj) || prev[n] >= 0) continue;
      prev[n] = k; queue.push(n);
    }
  }
  return undefined;
}
/** 往 tx 那一側游一步（水平最多 step 像素），深度往 wantY 靠。被地形擋住就找路繞過去（規格 6「閃躲地形」） */
export function coachGo(g: Game, tx: number, wantY: number, step: number, dt: number): void {
  const x0 = g.coach.x;
  coachStep(g, tx, wantY, step, dt);
  if (Math.abs(g.coach.x - x0) > B.turn) g.coach.dir = g.coach.x > x0 ? 1 : -1;   // 臉朝實際游的方向（照著路往回退時不會倒著游）
}
function coachStep(g: Game, tx: number, wantY: number, step: number, dt: number): void {
  const c = g.coach, dir = tx < c.x ? -1 : 1;
  if (c.path?.length && (c.pfor || c.pdir === dir)) {   // 照著路走
    let left = Math.min(step, COACH_BASE * DETOUR_V * dt);
    while (left > 0 && c.path.length) {
      const p = c.path[0], d = Math.hypot(p.x - c.x, p.y - c.y);
      if (d <= left) { c.x = p.x; c.y = p.y; left -= d; c.path.shift(); } else { c.x += (p.x - c.x) / d * left; c.y += (p.y - c.y) / d * left; left = 0; }
    }
    return;
  }
  c.path = undefined; c.pfor = undefined;
  if (Math.abs(tx - c.x) < B.near || coachMoveX(g, c.x + clamp(tx - c.x, -step, step))) { coachMoveY(g, wantY, false, dt); return; }
  if (g.time >= (c.pwait ?? 0)) { c.path = findDetour(g, dir, tx); c.pdir = dir; if (!c.path) c.pwait = g.time + DETOUR_WAIT; }
  if (!c.path) coachMoveY(g, wantY, true, dt);
}

export function coachSees(g: Game, d: Diver): boolean {
  const c = g.coach, f = (c.st === 2 ? -1 : 1) * c.dir, ex = c.x + f * B.eye, dx = (d.x - ex) * f, dy = d.y - c.y - (g.night ? dx * Math.tan(NIGHT_TILT) : 0);   // 夜潛：視線跟著手電筒往下斜
  if (!(dx > 0 && Math.hypot(dx, dy) <= VIS_R && Math.abs(dy) <= dx * Math.tan(VIS_ANG))) return false;
  if (lineBlocked(g.seed, ex, c.y, d.x, d.y)) return false;
  for (const k of g.inks) if (g.time - k.born < INK_T && segDist(k.x, k.y, ex, c.y, d.x, d.y) < INK_R) return false;
  return true;
}

/* ---------- 去看離太遠的潛水員（規格第 6 節） ---------- */
/** 教練正在追人或拖著人 */
export const chasing = (c: Coach): boolean => !!c.chk || !!c.tow?.length;
/** 還沒被抓的潛水員，離教練最近的排前面。斷線的人自己會跟上來，不用去抓 */
function loose(g: Game): Diver[] {
  const c = g.coach;
  return [...g.divers.values()].filter(d => !d.tow && !auto(d)).sort((a, b) => coachDist(c, a) - coachDist(c, b));
}
/** 不再抓人：放開拖著的整串，回到路線的方向 */
export function endCheck(g: Game): void {
  const c = g.coach;
  (c.tow ?? []).forEach((id, i) => {
    const d = g.divers.get(id); if (!d) return;
    d.tow = false; d.freed = g.time;
    if (c.haul) { d.x = c.x + (i % 2 ? 1 : -1) * (B.drop[0] + i * B.drop[1]); d.y = c.y + B.drop[2]; }   // 拖到岸邊：每個人都放在教練身邊（上岸要在 1 公尺內）
  });
  if (c.round) c.dir = g.seed < 0 && g.ph >= PH.DEPLOY ? -1 : g.way;
  c.round = false; c.haul = false; c.chk = undefined; c.tow = undefined; c.ckt = 0; c.cbest = undefined; c.rt = 0; c.path = undefined; c.pfor = undefined;
}
/** 這一拍要追誰。只要有一個人離教練太遠就開始把全隊抓到一起：正在追的那個；沒有就挑離教練最近的。手上拖著人時，剛放棄過的不追 */
function pickCheck(g: Game): Diver | undefined {
  const c = g.coach, cur = g.divers.get(c.chk ?? '');
  if (cur && !cur.tow && !auto(cur)) return cur;
  const all = loose(g);
  if (!c.round && !all.some(d => coachDist(c, d) > CHECK_FAR_M * PXM)) return undefined;
  const next = all.find(d => g.time - (d.gave ?? -99) > CHECK_REST) ?? (c.tow?.length ? undefined : all[0]);
  c.round = true;
  if (next) { c.chk = next.id; c.ckt = 0; c.cbest = undefined; c.rt = 0; } else c.chk = undefined;
  return next;
}
/** 追人水推的速度是平常游速的幾倍：加速度隨時間是高斯分布（速度是它的積分，從 1 倍平滑升到 CHASE_MAX 倍）；快到時同一條曲線用剩下的距離煞車 */
export const chaseMult = (t: number, dist: number): number =>
  1 + (CHASE_MAX - 1) * Math.min(normCdf((t - CHASE_RAMP[0]) / CHASE_RAMP[1]), normCdf((dist - CHASE_BRAKE[0]) / CHASE_BRAKE[1]));
const STUCK_V = B.stuck, STUCK_T = 0.5;   // 每秒動不到這麼多算卡住；卡住幾秒以上才找路
/** 要抓的人躲在地形後面（洞裡）：找一條通到他身邊的路。人移動到離路的終點太遠就重找 */
function pathToDiver(g: Game, d: Diver): void {
  const c = g.coach, near = CHECK_NEAR * PXM, end = c.path?.[c.path.length - 1];
  if (c.pfor === d.id && end && coachDist(end, d) <= near) return;   // 手上的路還能用
  if (c.pfor) { c.path = undefined; c.pfor = undefined; }
  const dir = d.x < c.x ? -1 : 1, ahead = (d.x - c.x) * dir;
  if (ahead > DETOUR_AHEAD - GRID * 2 || g.time < (c.pwait ?? 0) || (!lineBlocked(g.seed, c.x, c.y, d.x, d.y) && (c.ckt ?? 0) < STUCK_T)) return;   // 隔著地形，或身體卡住下不去（中心線通、身體比較寬）
  c.path = findDetour(g, dir, d.x, (x, y) => coachDist({ x, y }, d) <= near * 0.7);
  if (c.path) { c.pfor = d.id; c.pdir = dir; } else c.pwait = g.time + DETOUR_WAIT;
}
/** 往 (x, y) 游一步（不穿過礁石，被擋住就往上翻）；回傳「已經連續幾秒沒有更靠近」 */
function chaseStep(g: Game, x: number, y: number, dist: number, dt: number): number {
  const c = g.coach, step = COACH_BASE * chaseMult(c.rt = (c.rt ?? 0) + dt, dist) * dt;
  const x0 = c.x, y0 = c.y;
  carryCoach(g, dt);   // 海流照樣帶著他：速度是對水算的，要抓的人也在同一片水裡漂，才追得上往下游漂走的人
  if (dist < (c.cbest ?? Infinity) - B.closer) { c.cbest = dist; c.ckt = 0; }   // 有在靠近：重新算時間
  c.tgt = 0; c.tt = 0; c.dir = x < c.x ? -1 : 1;
  coachGo(g, x, Math.max(y, SURFACE_Y + B.minY), step, dt);
  if (Math.hypot(c.x - x0, c.y - y0) < STUCK_V * dt) c.ckt = (c.ckt ?? 0) + dt;   // 幾乎沒動才算卡住；正在翻過礁石（有在動）不算
  return c.ckt ?? 0;
}
/** 拖著的一串人：每個人跟在前一個人後面固定的距離（第一個跟著教練），像一條繩子 */
function dragChain(g: Game, dt: number): void {
  const c = g.coach, pull = TOW_PULL * dt; let px = c.x, py = c.y + B.towY, len = TOW_BACK;
  c.tow = c.tow?.filter(id => g.divers.has(id));
  for (const id of c.tow ?? []) {
    const d = g.divers.get(id)!, dx = d.x - px, dy = d.y - py, n = Math.hypot(dx, dy) || 1;
    const tx = px + dx / n * len, ty = Math.max(py + dy / n * len, SURFACE_Y + B.towTop), far = Math.hypot(tx - d.x, ty - d.y), k = Math.min(1, pull / (far || 1)), go = (tx - d.x) * k;   // 剛被抓到的滑過去，不瞬間跳
    d.x += go; d.y += (ty - d.y) * k;
    if (Math.abs(go) > B.turn) d.face = go > 0 ? 1 : -1;   // 臉朝實際移動的方向：教練掉頭時整串先被往回推，臉朝前一個人的話會倒退
    px = d.x; py = d.y; len = TOW_LINK;
  }
}
/** 有人離教練太遠，或教練正在抓人、拖人 */
export const mustering = (g: Game): boolean => chasing(g.coach) || !!g.coach.round || [...g.divers.values()].some(d => !auto(d) && coachDist(g.coach, d) > CHECK_FAR_M * PXM);
/** 岸潛回程、氣瓶快見底：這時候抓到的人不放，整團拖回岸上 */
const shoreHaul = (g: Game): boolean => g.seed < 0 && g.ph === PH.DEPLOY && g.air <= SHORE_HAUL_AIR;
/** 抓人的一拍：追到 CHECK_NEAR 公尺內就接到那一串的最後面、停下來看一下，再去追下一個；抓到最後一個人（或剩下的都追不到）就把整串放下 */
function stepCheck(g: Game, d: Diver | undefined, dt: number): void {
  const c = g.coach, reset = (): void => { c.chk = undefined; c.ckt = 0; c.cbest = undefined; c.rt = 0; };
  if (!d && shoreHaul(g)) {   // 沒有人要追了（全抓到，或剩下的斷線、追不到），岸潛快沒氣：整串拖到岸邊才放
    c.haul = true;
    const dist = Math.abs(shoreExitX(g.seed) - c.x);
    if (dist < B.ashore) { endCheck(g); return; }
    coachGo(g, shoreExitX(g.seed), coachTargetY(g.seed, c.x, -1, c.y), COACH_BASE * chaseMult(c.rt = (c.rt ?? 0) + dt, dist) * dt, dt);
    return;
  }
  if (!d) { endCheck(g); return; }   // 剩下的都追不到：原地放下
  const dist = coachDist(c, d);
  if (dist <= CHECK_NEAR * PXM) {   // 抓到了
    d.tow = true; d.ch = 0; d.rt = 0; d.pk = 0; (c.tow ??= []).push(d.id); c.stop = CHECK_T; reset();
    if (!loose(g).length && !shoreHaul(g)) endCheck(g);   // 最後一個：全部放下（岸潛快沒氣就不放，看完他就拖回岸上）
  } else if ((pathToDiver(g, d), chaseStep(g, d.x, d.y, dist, dt)) > CHECK_GIVEUP && (c.tow?.length || loose(g).length > 1)) { d.gave = g.time; reset(); }   // 追不到：先放棄他
}

/** 要停下來介紹生物：平常隨時停得住；放流的局要附近有地方躲流，沒有就不停 */
const canStop = (g: Game): boolean => !g.current || !!(g.coach.hide = findShelter(g, CURRENT.shelter.near, CURRENT.shelter.near));
/** 放流的局什麼時候從躲的地方出來：介紹完了，或是搖鈴了——集合不躲、不頂流，邊漂邊集合（2026-12-30 Ken） */
function leaveShelter(g: Game, waiting: boolean): void {
  if (waiting || g.coach.stop <= 0) g.coach.hide = undefined;
}

/** 教練自己還在入水：岸潛走進水裡、游到大家前面，船潛跨步（位置由 dive.ts 算） */
const entering = (g: Game): boolean => g.ph === PH.ENTRY && g.pt < (g.seed < 0 ? coachWalkIn(g.seed).T : ENTRY_T);
/** 石朗的去程要不要趕路：再停 spare 秒就來不及在回頭前游到大香菇，而現在趕還來得及。已經來不及的那幾局不趕，照平常慢慢逛 */
export const hurry = (g: Game, spare = 0): boolean => {
  if (g.ph !== PH.BOTTOM || !isShilang(g.seed) || g.coach.x < SHILANG.rush) return false;
  const left = SHILANG.mushroom - g.coach.x, t = g.tl - SHILANG.by;
  return left > COACH_BASE * SHILANG.brisk * (t - spare) && left < COACH_BASE * SHILANG.dash * t;
};
export function stepCoach(g: Game, dt: number): void {
  if (entering(g)) return;   // 這一段不回頭看、不計時
  const c: Coach = g.coach, waiting = g.gw > 0 || g.ga > 0;   // 搖鈴到集合結束，教練停著等
  // 水推：隊上每一個人自己的分數都到 500 萬的倍數（看分數最低的那個人），全隊和教練一起拿。不是加總
  let low = Infinity; for (const d of g.divers.values()) low = Math.min(low, d.score);
  const earned = g.divers.size ? Math.floor(low / DPV_SCORE) : 0;
  if (earned > g.dpvN) { g.dpvN = earned; c.dpv = DPV_T; for (const d of g.divers.values()) { d.dpv = DPV_T; if (g.divers.size > 1) g.ev.push(['v', d.id, Math.round(d.x * 10) / 10, Math.round(d.y * 10) / 10, earned, 1]); } }   // 單機時跟個人的是同一件事，提示只跳個人的
  if (c.dpv > 0) c.dpv -= dt;
  const wreck = isBadai(g.seed) && !g.current;   // 這一局會鑽沈船的船艙
  const COACH_SPEED = g.current ? 0 : COACH_BASE * (wreck && inHold(c.x, c.y) ? BADAI.slow : 1) * (c.dpv > 0 ? DPV_MULT : 1);   // 放流：平常不自己往前踢，水帶著走
  c.timer -= dt;
  // 岸潛的回程（130 → 50 bar）照進度表走：落後就不再停下來，超前太多就在原地等
  const back = g.seed < 0 && g.ph === PH.DEPLOY && g.et < SHORE_BACK_T, cruising = g.ph === PH.BOTTOM || back;
  const due = back ? shoreExitX(g.seed) + Math.max(0, (g.tx0 ?? c.x) - shoreExitX(g.seed)) * (1 - g.et / SHORE_BACK_T) : 0, late = back ? c.x > due + SHOW.late : hurry(g);
  if (late) { c.stop = 0; c.tgt = 0; }
  const guard = cruising || shoreHaul(g);   // 岸潛回程快沒氣時，過了 50 bar 也繼續抓人、拖人
  const lost = guard ? pickCheck(g) : undefined, busy = guard && (!!lost || !!c.tow?.length);   // 安全排在最前面：追人、拖人的時候不集合、不回頭看、不停下來介紹生物
  if (busy) { c.st = 0; c.timer = Math.max(c.timer, 1); c.hide = undefined; }
  else if (c.round) endCheck(g);
  if (g.current && cruising && !busy) leaveShelter(g, waiting);
  if (c.stop > 0) { if (!c.hide || c.hide.in) c.stop -= dt; } else c.gap -= dt;   // 躲進去了才開始算停幾秒
  // 走走停停：前方 1 公尺左右有海床生物時，停下來讓學生看
  if (cruising && !late && !busy && c.st === 0 && c.stop <= 0 && c.gap <= 0 && !waiting) {
    for (const o of g.cr) {
      if (o.shown || (o.cruise && !o.patrol) || SPECIES[o.sp].school || SPECIES[o.sp].camo || o.st === 'surface' || o.y < groundY(g.seed, o.x) - SHOW.up) continue;
      const ahead = (o.x - c.x) * c.dir;
      if (ahead > SHOW.ahead[0] && ahead < SHOW.ahead[1] + Math.abs(g.current ?? 0) * CURRENT.shelter.notice) { o.shown = true; if (rnd() < SHOW_P && canStop(g)) { c.stop = randIn(SHOW_T); c.gap = SHOW_GAP; break; } }
    }
  }
  // 回頭：往前游 → 預警 → 回頭 → 往前游
  const adrift = !!g.current && cruising;
  if (adrift && c.st !== 0) stepShelter(g, dt);   // 回頭看的時候水照樣帶著走；躲著的照樣躲著
  if (c.st === 0) {
    if (busy) { if (c.stop <= 0) stepCheck(g, lost, dt); else carryCoach(g, dt); dragChain(g, dt); }
    else if (cruising && c.stop <= 0 && !waiting && !(adrift && leaveDeadEnd(g, dt))) {
      // 帶去看稀有生物：前方有保育類或高價的、還沒介紹過的，就游向牠的深度，靠近了停下來指給學生看
      const RANK: Record<string, number> = { S: 4, A: 3, B: 2, C: 1 };
      const rank = (o: { sp: number }) => RANK[SPECIES[o.sp].rare ?? ''] ?? 0;
      let rare = c.tgt ? g.cr.find(o => o.id === c.tgt && !o.dead) : undefined;
      let best: typeof rare, bestRank = rare ? rank(rare) : -1, bestDx = 1e9;   // 找前方最值得看的：先比級別（S > A > B > C），同級挑最近的
      for (const o of g.cr) {
        const s = SPECIES[o.sp], dx = (o.x - c.x) * c.dir, r = rank(o);
        if (late || (wreck && Math.abs(c.x) < BADAI.focus) || o.shown || o.dead || o.st === 'hide' || r === 1 || !(r > 0 || s.isProtected || s.fine >= RARE_FINE)) continue;   // C 級（常客）不特地去看
        const wide = r >= 2;   // S、A、B：看得遠、不管多淺都去；C（常客）和其他：只看附近的
        if (dx < -SHOW.behind || dx > (wide ? RARE_AHEAD_S : RARE_AHEAD) || (!wide && Math.abs(o.y - c.y) > RARE_UP)) continue;
        if (r > bestRank || (!rare && r === bestRank && Math.abs(dx) < bestDx)) { best = o; bestRank = r; bestDx = Math.abs(dx); }
      }
      if (best && best !== rare) { rare = best; c.tgt = best.id; c.tt = 0; }   // 出現更高一級的就改去看牠
      if (!rare) { c.tgt = 0; c.tt = 0; }
      const path = coachTargetY(g.seed, c.x + c.dir * COACH_SPEED * dt, c.dir, c.y, !!g.current);
      let wantY = path;
      if (rare) {
        c.tt += dt;
        const rs = rare, dx = (rare.x - c.x) * c.dir, belly = rare.y + Math.min(rs.hh, BODY_CAP.coach) + SHOW.below;
        wantY = Math.min(path, Math.max(belly, SURFACE_Y + B.minY));   // 停在牠下方一點；不會比原本的路線更低（不撞礁石）
        const arrived = Math.max(Math.abs(dx) - rs.hw, 0) < RARE_NEAR && Math.abs(c.y - wantY) < SHOW.level;   // 水平靠近到 3 公尺內，而且游到牠下方那個深度了
        if (arrived || dx < -SHOW.behind - rs.hw || c.tt > RARE_GIVEUP) {
          if (arrived && canStop(g)) { c.stop = randIn(SHOW_T); c.gap = SHOW_GAP; }
          for (const o of g.cr) if (o.sp === rare.sp && Math.abs(o.x - rare.x) < SHOW.group) o.shown = true;   // 成群的看過一隻就算整群看過
          rare.shown = true; c.tgt = 0; c.tt = 0;
        }
      }
      let blocked = false;
      const fwd = c.x + (c.dir * COACH_SPEED + currentAt(g.seed, g.current, c.x, c.y)) * dt, nx = back ? Math.max(fwd, shoreExitX(g.seed), due - SHOW.wait) : fwd, drop = (): void => { if (rare) { rare.shown = true; c.tgt = 0; c.tt = 0; } wantY = path; };
      if (!g.current && rare && (rare.x - c.x) * c.dir - rare.hw < SHOW.over) { /* 牠在正上方或後面：原地等牠過來，不往前衝過頭 */ }
      else if (!coachMoveX(g, nx)) { drop(); blocked = true; }   // 前面是實心的：不過去，放棄這一隻、回到路線
      if (!coachMoveY(g, wantY, blocked, dt) && wantY < c.y) drop();   // 往上是實心的：放棄這一隻
    } else if (adrift && (c.stop > 0 || waiting)) stepShelter(g, dt);
    if (c.timer <= 0) { c.st = 1; c.timer = randIn(LOOK_WARN); }
  } else if (c.st === 1) {
    if (c.timer <= 0) { c.st = 2; c.timer = randIn(LOOK_HOLD); }
  } else if (c.timer <= 0) { c.st = 0; c.timer = randIn(LOOK_GAP); }
}
