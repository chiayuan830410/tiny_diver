// 潛水員：移動、蓄力、伸手、摸到之後怎麼算分。
import {
  DIVER_SPEED, DIVER_HW, DIVER_HH, SAND_Y, CHARGE_T, REACH_MIN, REACH_MAX, REACH_T, RETOUCH_T, STUN_T,
  DPV_SCORE, DPV_T, DPV_MULT, BONUS_PTS, PXM, CORAL_FINE, CORAL_CD, CONTACT_CD,
} from '../rules.js';
import { SPECIES } from '../species.js';
import { solidAt, lineBlocked, coralAt } from '../terrain.js';
import { clamp, r1, bonusMult } from '../util.js';
import { Game, Diver, Creature, PH } from './types.js';
import { coachSees, coachDist } from './coach.js';
import { onTouched, hurt } from './creatures.js';
import { airborne } from './surfacing.js';

/** 手伸出去多少（0～1）：伸出 → 停一下 → 收回 */
export function reachExt(rt: number): number {
  const t = REACH_T - rt;
  return t < 0.18 ? t / 0.18 : t < 0.28 ? 1 : Math.max(0, 1 - (t - 0.28) / 0.12);
}
const blocked = (g: Game, x: number, y: number) => solidAt(g.seed, x, y, DIVER_HW, DIVER_HH);

/** 這次伸手現在摸得到哪些：手的範圍內（重疊也算）、沒躲起來、不在水面上的空中、5 秒內沒摸過、中間沒有隔著地形。全部都算 */
function findTargets(g: Game, d: Diver, ext: number): Creature[] {
  const xa = d.x - d.face * DIVER_HW, xb = d.x + d.face * (DIVER_HW + d.rl * ext), lo = Math.min(xa, xb), hi = Math.max(xa, xb);
  const out: Creature[] = [];
  for (const o of g.cr) {
    const s = SPECIES[o.sp];
    if (o.st === 'hide' || o.st === 'dive' || o.st === 'charge' || airborne(o) || g.time - (o.tb[d.id] ?? -99) < RETOUCH_T) continue;
    if (o.x + s.hw + 1 < lo || o.x - s.hw - 1 > hi || Math.abs(o.y - d.y) > s.hh + 3) continue;
    const px = clamp(d.x, o.x - s.hw, o.x + s.hw);   // 生物身上離潛水員最近的那一點
    if (lineBlocked(g.seed, d.x, d.y, px, o.y)) continue;   // 不能隔牆摸
    out.push(o);
  }
  return out;
}

function touch(g: Game, d: Diver, o: Creature, seen: boolean): void {
  const s = SPECIES[o.sp], c = g.coach;
  d.hit = true; o.tb[d.id] = g.time; d.dex.add(s.key); d.log.touched[s.key] = (d.log.touched[s.key] || 0) + 1;
  if (s.fine > 0) {
    if (seen) {   // 摸到的那一下在教練視線內：被抓，罰這隻生物的金額
      d.score -= s.fine; d.stun = STUN_T; d.rt = 0; d.ch = 0; d.log.nCaught++; d.log.caught += s.fine;
      g.ev.push(['c', d.id, r1(o.x), r1(o.y), s.fine]);
    } else {                 // 偷摸成功：離教練越近加成越高
      const mult = bonusMult(coachDist(c, d) / PXM, BONUS_PTS), got = Math.round(s.fine * mult);
      d.score += got; d.log.nTouch++; d.log.earn += got;
      g.ev.push(['t', d.id, r1(o.x), r1(o.y), got, mult]);
    }
  }
  onTouched(g, o, d);
}

/** 身體碰到珊瑚、海扇要罰錢；碰到有刺有毒的生物會受傷（不用伸手也算） */
function bump(g: Game, d: Diver, dt: number): void {
  if (d.cc > 0) d.cc -= dt;
  else if (coralAt(g.seed, d.x - DIVER_HW + 1, d.x + DIVER_HW - 1, d.y - DIVER_HH + 1, d.y + DIVER_HH - 1)) coralFine(g, d, d.x, d.y);
  for (const o of g.cr) {
    const s = SPECIES[o.sp];
    if (!s.contact || !s.venom || o.st === 'hide' || g.time - (o.cb[d.id] ?? -99) < CONTACT_CD) continue;
    if (Math.abs(o.x - d.x) < s.hw + DIVER_HW - 1 && Math.abs(o.y - d.y) < s.hh + DIVER_HH - 1) { o.cb[d.id] = g.time; hurt(g, d, s.venom.cost, s.venom.text, 0.5); }
  }
}
function coralFine(g: Game, d: Diver, x: number, y: number): void {
  if (g.ph === PH.ENTRY) return;   // 入水階段不罰
  d.cc = CORAL_CD; d.score -= CORAL_FINE; d.log.nCoral++; d.log.coral += CORAL_FINE;
  g.ev.push(['f', d.id, r1(x), r1(y), CORAL_FINE, 3]);
}

export function stepDiver(g: Game, d: Diver, dt: number): void {
  const k = d.inp.k ? 1 : 0, pk = d.pk;
  d.pk = k;
  if (g.time >= d.log.prof.length) d.log.prof.push(r1(Math.max(0, d.y) / PXM));   // 每秒記一次深度
  if (d.lock > 0) return;   // 還在入水
  if (d.tow) return;        // 被教練拖著：不能操作
  d.log.t += dt; d.log.sumY += d.y * dt; if (d.y > d.log.maxY) d.log.maxY = d.y;
  if (d.stun > 0) { d.stun -= dt; d.ch = 0; d.rt = 0; return; }
  let dx = +d.inp.dx || 0, dy = +d.inp.dy || 0;
  const m = Math.hypot(dx, dy);
  if (m > 1) { dx /= m; dy /= m; }
  const earned = Math.floor(d.score / DPV_SCORE);   // 個人：自己每賺到 500 萬送一次水推（全隊的在 coach.ts）
  if (earned > d.dpvN) { d.dpvN = earned; d.dpv = DPV_T; g.ev.push(['v', d.id, r1(d.x), r1(d.y), earned, 0]); }
  if (d.dpv > 0) d.dpv -= dt;
  const sp = (d.rt > 0 ? DIVER_SPEED * 0.2 : d.ch > 0 ? DIVER_SPEED * 0.6 : DIVER_SPEED) * (d.dpv > 0 ? DPV_MULT : 1);
  const nx = d.x + dx * sp * dt;
  if (!blocked(g, nx, d.y)) d.x = nx;                              // 撞到實心地形就過不去，要找洞鑽
  const ny = clamp(d.y + dy * sp * dt, 6, SAND_Y - 4);
  if (!blocked(g, d.x, ny)) d.y = ny;
  if (blocked(g, d.x, d.y)) d.y = Math.max(6, d.y - 40 * dt);      // 萬一卡在裡面，往上擠出來
  if (d.rt <= 0 && Math.abs(dx) > 0.15) d.face = dx > 0 ? 1 : -1;
  bump(g, d, dt);
  if (d.stun > 0) return;

  if (d.rt > 0) {            // 手正在伸出去
    d.rt -= dt;
    const ext = reachExt(Math.max(d.rt, 0));
    if (ext > 0) { const seen = coachSees(g, d); for (const o of findTargets(g, d, ext)) touch(g, d, o, seen); }   // 手掃過的每一隻都算
    if (!d.hit && !d.ck && ext > 0) {   // 手沒摸到生物、卻伸進珊瑚裡
      const tip = d.x + d.face * (DIVER_HW + d.rl * ext);
      if (coralAt(g.seed, tip - 1, tip + 1, d.y - 1, d.y + 1)) { d.ck = true; if (d.cc <= 0) coralFine(g, d, tip, d.y); }
    }
  } else if (k) {
    d.ch = Math.min(1, d.ch + dt / CHARGE_T);                      // 按住蓄力，蓄越久手伸越遠
  } else {
    if (pk && d.ch > 0) { d.rt = REACH_T; d.hit = false; d.ck = false; d.rl = REACH_MIN + (REACH_MAX - REACH_MIN) * d.ch; }   // 放開就出手
    d.ch = 0;
  }
}
