// 教練：走走停停、不定時回頭、視線判定。
import { RARE_AHEAD_S, RARE_FINE, RARE_AHEAD, RARE_UP, RARE_NEAR, RARE_GIVEUP, SURFACE_Y, COACH_SPEED as COACH_BASE, DPV_SCORE, DPV_T, DPV_MULT, VIS_R, VIS_ANG, LOOK_GAP, LOOK_WARN, LOOK_HOLD, SHOW_P, SHOW_T, SHOW_GAP, INK_T, INK_R, SHORE_BACK_T, NIGHT_TILT, PXM, CHECK_NEAR, CHECK_T, CHECK_GIVEUP, CHASE_MAX, CHASE_RAMP, CHASE_BRAKE, TOW_NEAR, TOW_BACK, TOW_LINK, CHECK_REST, CHECK_FAR_M } from '../rules.js';
import { SPECIES } from '../species.js';
import { coachTargetY, groundY, lineBlocked, solidAt, SHORE_EXIT_X } from '../terrain.js';
import { randIn, clamp, normCdf } from '../util.js';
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

/* ---------- 教練的移動：唯一會改教練位置的地方（coach.ts 和 dive.ts 共用） ---------- */
const COACH_VY = 40;   // 教練上下移動的速度（像素/秒）
const inRock = (g: Game, x: number, y: number): boolean => solidAt(g.seed, x, y, 8, 3) || solidAt(g.seed, x, y, 6, 2);   // solidAt 只看方框的邊角，大小兩個框都要是空的
/** 往前游到 nx；前面是實心的就不動，回傳 false */
export function coachMoveX(g: Game, nx: number): boolean {
  const c = g.coach;
  if (inRock(g, nx, c.y) && !inRock(g, c.x, c.y)) return false;
  c.x = nx; return true;
}
/** 往 wantY 游一步；blocked（前面被擋住）而上方有空就往上翻過去。到不了回傳 false */
export function coachMoveY(g: Game, wantY: number, blocked: boolean, dt: number): boolean {
  const c = g.coach, step = COACH_VY * dt;
  let ny = c.y + clamp(wantY - c.y, -step, step);
  if (blocked && !inRock(g, c.x + c.dir * 4, c.y - 12)) ny = c.y - step;
  if (inRock(g, c.x, ny) && !(inRock(g, c.x, c.y) && ny < c.y)) return false;   // 已經在實心裡才准往上擠出來
  c.y = Math.max(ny, SURFACE_Y); return true;
}

export function coachSees(g: Game, d: Diver): boolean {
  const c = g.coach, f = (c.st === 2 ? -1 : 1) * c.dir, ex = c.x + f * 7, dx = (d.x - ex) * f, dy = d.y - c.y - (g.night ? dx * Math.tan(NIGHT_TILT) : 0);   // 夜潛：視線跟著手電筒往下斜
  if (!(dx > 0 && Math.hypot(dx, dy) <= VIS_R && Math.abs(dy) <= dx * Math.tan(VIS_ANG))) return false;
  if (lineBlocked(g.seed, ex, c.y, d.x, d.y)) return false;
  for (const k of g.inks) if (g.time - k.born < INK_T && segDist(k.x, k.y, ex, c.y, d.x, d.y) < INK_R) return false;
  return true;
}

/* ---------- 去看離太遠的潛水員（規格第 6 節） ---------- */
/** 教練正在追人或拖著人 */
export const chasing = (c: Coach): boolean => !!c.chk || !!c.tow?.length;
/** 離隊伍太遠、還沒被拖著的潛水員。追人途中教練自己離開了路線，所以量的是離「教練離開路線的位置」多遠；最遠的排前面 */
function farOf(g: Game): Diver[] {
  const o = g.coach.home ?? g.coach, far = (d: Diver): number => coachDist(o, d);
  return [...g.divers.values()].filter(d => !d.tow && far(d) > CHECK_FAR_M * PXM).sort((a, b) => far(b) - far(a));
}
/** 不再找人：放開拖著的整串，回到路線的方向 */
export function endCheck(g: Game): void {
  const c = g.coach;
  for (const id of c.tow ?? []) { const d = g.divers.get(id); if (d) d.tow = false; }
  if (c.home) c.dir = g.seed < 0 && g.ph >= PH.DEPLOY ? -1 : 1;
  c.chk = undefined; c.tow = undefined; c.home = undefined; c.ckt = 0; c.cbest = undefined; c.rt = 0;
}
/** 這一拍要追誰：正在追的那個；沒有就挑最遠的（第一次出發時記下離開路線的位置）。手上拖著人時，剛放棄過的先不追 */
function pickCheck(g: Game): Diver | undefined {
  const c = g.coach, cur = g.divers.get(c.chk ?? '');
  if (cur && !cur.tow) return cur;
  const far = farOf(g), fresh = far.filter(d => g.time - (d.gave ?? -99) > CHECK_REST), next = fresh[0] ?? (c.tow?.length ? undefined : far[0]);
  if (next) { c.chk = next.id; c.ckt = 0; c.cbest = undefined; c.rt = 0; c.home ??= { x: c.x, y: c.y }; } else c.chk = undefined;   // 沒有人要追：不動計時，拖回去的那段要繼續算
  return next;
}
/** 追人水推的速度是平常游速的幾倍：加速度隨時間是高斯分布（速度是它的積分，從 1 倍平滑升到 CHASE_MAX 倍）；快到時同一條曲線用剩下的距離煞車 */
export const chaseMult = (t: number, dist: number): number =>
  1 + (CHASE_MAX - 1) * Math.min(normCdf((t - CHASE_RAMP[0]) / CHASE_RAMP[1]), normCdf((dist - CHASE_BRAKE[0]) / CHASE_BRAKE[1]));
const STUCK_V = 4;   // 每秒動不到幾像素算卡住
/** 往 (x, y) 游一步（不穿過礁石，被擋住就往上翻）；回傳「已經連續幾秒沒有更靠近」 */
function chaseStep(g: Game, x: number, y: number, dist: number, dt: number): number {
  const c = g.coach, step = COACH_BASE * chaseMult(c.rt = (c.rt ?? 0) + dt, dist) * dt;
  const x0 = c.x, y0 = c.y;
  if (dist < (c.cbest ?? Infinity) - 1) { c.cbest = dist; c.ckt = 0; }   // 有在靠近：重新算時間
  c.tgt = 0; c.tt = 0; c.dir = x < c.x ? -1 : 1;
  const ok = Math.abs(x - c.x) < 1 || coachMoveX(g, c.x + clamp(x - c.x, -step, step));
  coachMoveY(g, Math.max(y, SURFACE_Y + 12), !ok, dt);
  if (Math.hypot(c.x - x0, c.y - y0) < STUCK_V * dt) c.ckt = (c.ckt ?? 0) + dt;   // 幾乎沒動才算卡住；正在翻過礁石（有在動）不算
  return c.ckt ?? 0;
}
/** 拖著的一串人：每個人跟在前一個人後面固定的距離（第一個跟著教練），像一條繩子 */
function dragChain(g: Game): void {
  const c = g.coach; let px = c.x, py = c.y + 3, len = TOW_BACK;
  c.tow = c.tow?.filter(id => g.divers.has(id));
  for (const id of c.tow ?? []) {
    const d = g.divers.get(id)!, dx = d.x - px, dy = d.y - py, n = Math.hypot(dx, dy) || 1;
    d.x = px + dx / n * len; d.y = Math.max(py + dy / n * len, SURFACE_Y + 4); d.face = dx < 0 ? 1 : -1;   // 臉朝前一個人
    px = d.x; py = d.y; len = TOW_LINK;
  }
}
/** 追人的一拍：追到 CHECK_NEAR 公尺內就接到那一串的最後面、停下來看一下，再去追下一個；都抓到了就把整串拖回離開路線的位置放開 */
function stepCheck(g: Game, d: Diver | undefined, dt: number): void {
  const c = g.coach, reset = (): void => { c.chk = undefined; c.ckt = 0; c.cbest = undefined; c.rt = 0; };
  if (d) {
    const dist = coachDist(c, d);
    if (dist <= CHECK_NEAR * PXM) { d.tow = true; (c.tow ??= []).push(d.id); c.stop = CHECK_T; reset(); }   // 抓到了
    else if (chaseStep(g, d.x, d.y, dist, dt) > CHECK_GIVEUP && (c.tow?.length || farOf(g).length > 1)) { d.gave = g.time; reset(); }   // 追不到：先放棄他
  } else {   // 沒有人要追了：拖回去
    const h = c.home!, dist = Math.hypot(h.x - c.x, h.y - c.y);
    if (dist <= TOW_NEAR || chaseStep(g, h.x, h.y, dist, dt) > CHECK_GIVEUP) endCheck(g);   // 到了（或卡住）：整串放開，回去帶隊
  }
}

export function stepCoach(g: Game, dt: number): void {
  const c: Coach = g.coach, waiting = g.gw > 0 || g.ga > 0;   // 搖鈴到集合結束，教練停著等
  // 水推：隊上每一個人自己的分數都到 500 萬的倍數（看分數最低的那個人），全隊和教練一起拿。不是加總
  let low = Infinity; for (const d of g.divers.values()) low = Math.min(low, d.score);
  const earned = g.divers.size ? Math.floor(low / DPV_SCORE) : 0;
  if (earned > g.dpvN) { g.dpvN = earned; c.dpv = DPV_T; for (const d of g.divers.values()) { d.dpv = DPV_T; if (g.divers.size > 1) g.ev.push(['v', d.id, Math.round(d.x * 10) / 10, Math.round(d.y * 10) / 10, earned, 1]); } }   // 單機時跟個人的是同一件事，提示只跳個人的
  if (c.dpv > 0) c.dpv -= dt;
  const COACH_SPEED = COACH_BASE * (c.dpv > 0 ? DPV_MULT : 1);
  c.timer -= dt;
  // 岸潛的回程（130 → 50 bar）照進度表走：落後就不再停下來，超前太多就在原地等
  const back = g.seed < 0 && g.ph === PH.DEPLOY && g.et < SHORE_BACK_T, cruising = g.ph === PH.BOTTOM || back;
  const due = back ? SHORE_EXIT_X + Math.max(0, (g.tx0 ?? c.x) - SHORE_EXIT_X) * (1 - g.et / SHORE_BACK_T) : 0, late = back && c.x > due + 20;
  if (late) { c.stop = 0; c.tgt = 0; }
  const lost = cruising ? pickCheck(g) : undefined, busy = cruising && (!!lost || !!c.tow?.length);   // 安全排在最前面：追人、拖人的時候不集合、不回頭看、不停下來介紹生物
  if (busy) { c.st = 0; c.timer = Math.max(c.timer, 1); }
  else if (c.home) endCheck(g);
  if (c.stop > 0) c.stop -= dt; else c.gap -= dt;
  // 走走停停：前方 1 公尺左右有海床生物時，停下來讓學生看
  if (cruising && !late && !busy && c.st === 0 && c.stop <= 0 && c.gap <= 0 && !waiting) {
    for (const o of g.cr) {
      if (o.shown || o.cruise || SPECIES[o.sp].school || SPECIES[o.sp].camo || o.st === 'surface' || o.y < groundY(g.seed, o.x) - 40) continue;
      const ahead = (o.x - c.x) * c.dir;
      if (ahead > 8 && ahead < 22) { o.shown = true; if (Math.random() < SHOW_P) { c.stop = randIn(SHOW_T); c.gap = SHOW_GAP; break; } }
    }
  }
  // 回頭：往前游 → 預警 → 回頭 → 往前游
  if (c.st === 0) {
    if (busy) { if (c.stop <= 0) stepCheck(g, lost, dt); dragChain(g); }
    else if (cruising && c.stop <= 0 && !waiting) {
      // 帶去看稀有生物：前方有保育類或高價的、還沒介紹過的，就游向牠的深度，靠近了停下來指給學生看
      const RANK: Record<string, number> = { S: 4, A: 3, B: 2, C: 1 };
      const rank = (o: { sp: number }) => RANK[SPECIES[o.sp].rare ?? ''] ?? 0;
      let rare = c.tgt ? g.cr.find(o => o.id === c.tgt && !o.dead) : undefined;
      let best: typeof rare, bestRank = rare ? rank(rare) : -1, bestDx = 1e9;   // 找前方最值得看的：先比級別（S > A > B > C），同級挑最近的
      for (const o of g.cr) {
        const s = SPECIES[o.sp], dx = (o.x - c.x) * c.dir, r = rank(o);
        if (late || o.shown || o.dead || o.st === 'hide' || r === 1 || !(r > 0 || s.isProtected || s.fine >= RARE_FINE)) continue;   // C 級（常客）不特地去看
        const wide = r >= 2;   // S、A、B：看得遠、不管多淺都去；C（常客）和其他：只看附近的
        if (dx < -10 || dx > (wide ? RARE_AHEAD_S : RARE_AHEAD) || (!wide && Math.abs(o.y - c.y) > RARE_UP)) continue;
        if (r > bestRank || (!rare && r === bestRank && Math.abs(dx) < bestDx)) { best = o; bestRank = r; bestDx = Math.abs(dx); }
      }
      if (best && best !== rare) { rare = best; c.tgt = best.id; c.tt = 0; }   // 出現更高一級的就改去看牠
      if (!rare) { c.tgt = 0; c.tt = 0; }
      const path = coachTargetY(g.seed, c.x + c.dir * COACH_SPEED * dt, c.dir, c.y);
      let wantY = path;
      if (rare) {
        c.tt += dt;
        const rs = SPECIES[rare.sp], dx = (rare.x - c.x) * c.dir, belly = rare.y + Math.min(rs.hh, 12) + 8;
        wantY = Math.min(path, Math.max(belly, SURFACE_Y + 12));   // 停在牠下方一點；不會比原本的路線更低（不撞礁石）
        const arrived = Math.max(Math.abs(dx) - rs.hw, 0) < RARE_NEAR && Math.abs(c.y - wantY) < 6;   // 水平靠近到 3 公尺內，而且游到牠下方那個深度了
        if (arrived || dx < -10 - rs.hw || c.tt > RARE_GIVEUP) {
          if (arrived) { c.stop = randIn(SHOW_T); c.gap = SHOW_GAP; }
          for (const o of g.cr) if (o.sp === rare.sp && Math.abs(o.x - rare.x) < 120) o.shown = true;   // 成群的看過一隻就算整群看過
          rare.shown = true; c.tgt = 0; c.tt = 0;
        }
      }
      let blocked = false;
      const fwd = c.x + c.dir * COACH_SPEED * dt, nx = back ? Math.max(fwd, SHORE_EXIT_X, due - 40) : fwd, drop = (): void => { if (rare) { rare.shown = true; c.tgt = 0; c.tt = 0; } wantY = path; };
      if (rare && (rare.x - c.x) * c.dir - SPECIES[rare.sp].hw < 6) { /* 牠在正上方或後面：原地等牠過來，不往前衝過頭 */ }
      else if (!coachMoveX(g, nx)) { drop(); blocked = true; }   // 前面是實心的：不過去，放棄這一隻、回到路線
      if (!coachMoveY(g, wantY, blocked, dt) && wantY < c.y) drop();   // 往上是實心的：放棄這一隻
    }
    if (c.timer <= 0) { c.st = 1; c.timer = randIn(LOOK_WARN); }
  } else if (c.st === 1) {
    if (c.timer <= 0) { c.st = 2; c.timer = randIn(LOOK_HOLD); }
  } else if (c.timer <= 0) { c.st = 0; c.timer = randIn(LOOK_GAP); }
}
