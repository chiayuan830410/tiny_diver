// 教練：走走停停、不定時回頭、視線判定。
import { RARE_AHEAD_S, RARE_FINE, RARE_AHEAD, RARE_UP, RARE_NEAR, RARE_GIVEUP, SURFACE_Y, COACH_SPEED as COACH_BASE, DPV_SCORE, DPV_T, DPV_MULT, VIS_R, VIS_ANG, LOOK_GAP, LOOK_WARN, LOOK_HOLD, SHOW_P, SHOW_T, SHOW_GAP, INK_T, INK_R, SHORE_BACK_T, NIGHT_TILT, PXM, CHECK_NEAR, CHECK_T, CHECK_GIVEUP, CHASE_BOOST, TOW_NEAR, TOW_BACK, CHECK_FAR_M } from '../rules.js';
import { SPECIES } from '../species.js';
import { coachTargetY, groundY, lineBlocked, solidAt, SHORE_EXIT_X } from '../terrain.js';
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
const farOf = (g: Game): Diver[] => [...g.divers.values()].filter(d => coachDist(g.coach, d) > CHECK_FAR_M * PXM);
/** 不再找人：放開正在拖的人，回到路線的方向 */
export function endCheck(g: Game): void {
  const c = g.coach, towed = c.tow ? g.divers.get(c.tow) : undefined;
  if (towed) towed.tow = false;
  if (c.chk || c.tow) c.dir = g.seed < 0 && g.ph >= PH.DEPLOY ? -1 : 1;
  c.chk = undefined; c.tow = undefined; c.home = undefined; c.ckt = 0; c.cbest = undefined;
}
/** 這一拍教練在處理誰：正在拖的、正在追的；都沒有就挑最久沒被看過的（一樣久挑最遠的），並記下離開路線的位置 */
function pickCheck(g: Game): Diver | undefined {
  const c = g.coach, cur = g.divers.get(c.tow ?? c.chk ?? '');
  if (cur) return cur;
  const far = farOf(g).sort((a, b) => (a.seen ?? 0) - (b.seen ?? 0) || coachDist(c, b) - coachDist(c, a));
  if (far[0]) { c.chk = far[0].id; c.ckt = 0; c.cbest = undefined; c.home ??= { x: c.x, y: c.y }; }
  return far[0];
}
/** 往 (x, y) 游一步（不穿過礁石，被擋住就往上翻）；回傳「已經連續幾秒沒有更靠近」 */
function chaseStep(g: Game, x: number, y: number, dist: number, speed: number, dt: number): number {
  const c = g.coach;
  if (dist < (c.cbest ?? Infinity) - 1) { c.cbest = dist; c.ckt = 0; } else c.ckt = (c.ckt ?? 0) + dt;   // 有在靠近就不算時間
  c.tgt = 0; c.tt = 0; c.dir = x < c.x ? -1 : 1;
  const ok = Math.abs(x - c.x) < 1 || coachMoveX(g, c.x + clamp(x - c.x, -speed * dt, speed * dt));
  coachMoveY(g, Math.max(y, SURFACE_Y + 12), !ok, dt);
  return c.ckt;
}
/** 追人：游到他身邊 CHECK_NEAR 公尺內就抓住他、停下來看一下；之後把他拖回離開路線的位置再放開 */
function stepCheck(g: Game, d: Diver, speed: number, dt: number): void {
  const c = g.coach, fresh = (): void => { c.ckt = 0; c.cbest = undefined; };
  if (c.tow) {   // 拖回去
    const h = c.home!, dist = Math.hypot(h.x - c.x, h.y - c.y);
    if (dist <= TOW_NEAR || chaseStep(g, h.x, h.y, dist, speed, dt) > CHECK_GIVEUP) {   // 到了（或卡住）：放開；沒有別人太遠就回去帶隊
      d.tow = false; c.tow = undefined; c.chk = undefined; fresh();
      if (!farOf(g).length) endCheck(g);
      return;
    }
    d.x = c.x - c.dir * TOW_BACK; d.y = c.y + 3; d.face = c.dir;
    return;
  }
  const dist = coachDist(c, d);
  if (dist <= CHECK_NEAR * PXM) { d.seen = g.time; d.tow = true; c.tow = d.id; c.stop = CHECK_T; fresh(); return; }   // 追到了
  if (chaseStep(g, d.x, d.y, dist, speed, dt) > CHECK_GIVEUP && farOf(g).some(o => o !== d)) { d.seen = g.time; c.chk = undefined; fresh(); }   // 追不到：先換人
}

export function stepCoach(g: Game, dt: number): void {
  const c: Coach = g.coach, waiting = g.gw > 0 || g.ga > 0;   // 搖鈴到集合結束，教練停著等
  // 水推：隊上每一個人自己的分數都到 500 萬的倍數（看分數最低的那個人），全隊和教練一起拿。不是加總
  let low = Infinity; for (const d of g.divers.values()) low = Math.min(low, d.score);
  const earned = g.divers.size ? Math.floor(low / DPV_SCORE) : 0;
  if (earned > g.dpvN) { g.dpvN = earned; c.dpv = DPV_T; for (const d of g.divers.values()) { d.dpv = DPV_T; if (g.divers.size > 1) g.ev.push(['v', d.id, Math.round(d.x * 10) / 10, Math.round(d.y * 10) / 10, earned, 1]); } }   // 單機時跟個人的是同一件事，提示只跳個人的
  if (c.dpv > 0) c.dpv -= dt;
  const COACH_SPEED = COACH_BASE * (c.chk || c.tow ? DPV_MULT * CHASE_BOOST : c.dpv > 0 ? DPV_MULT : 1);   // 追人、拖人回去：開快一倍的水推
  c.timer -= dt;
  // 岸潛的回程（130 → 50 bar）照進度表走：落後就不再停下來，超前太多就在原地等
  const back = g.seed < 0 && g.ph === PH.DEPLOY && g.et < SHORE_BACK_T, cruising = g.ph === PH.BOTTOM || back;
  const due = back ? SHORE_EXIT_X + Math.max(0, (g.tx0 ?? c.x) - SHORE_EXIT_X) * (1 - g.et / SHORE_BACK_T) : 0, late = back && c.x > due + 20;
  if (late) { c.stop = 0; c.tgt = 0; }
  const lost = cruising ? pickCheck(g) : undefined;   // 安全排在最前面：追人的時候不集合、不回頭看、不停下來介紹生物
  if (lost) { c.st = 0; c.timer = Math.max(c.timer, 1); }
  if (!lost && (c.chk || c.tow)) endCheck(g);
  if (c.stop > 0) c.stop -= dt; else c.gap -= dt;
  // 走走停停：前方 1 公尺左右有海床生物時，停下來讓學生看
  if (cruising && !late && !lost && c.st === 0 && c.stop <= 0 && c.gap <= 0 && !waiting) {
    for (const o of g.cr) {
      if (o.shown || o.cruise || SPECIES[o.sp].school || SPECIES[o.sp].camo || o.st === 'surface' || o.y < groundY(g.seed, o.x) - 40) continue;
      const ahead = (o.x - c.x) * c.dir;
      if (ahead > 8 && ahead < 22) { o.shown = true; if (Math.random() < SHOW_P) { c.stop = randIn(SHOW_T); c.gap = SHOW_GAP; break; } }
    }
  }
  // 回頭：往前游 → 預警 → 回頭 → 往前游
  if (c.st === 0) {
    if (lost) { if (c.stop <= 0) stepCheck(g, lost, COACH_SPEED, dt); }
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
