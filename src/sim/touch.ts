// 潛水員：移動、蓄力、伸手、摸到之後怎麼算分。
import {
  DIVER_SPEED, DIVER_HW, DIVER_HH, SAND_Y, CHARGE_T, REACH_MIN, REACH_MAX, REACH_T, RETOUCH_T, STUN_T,
  DPV_SCORE, DPV_T, DPV_MULT, BONUS_PTS, PXM, CORAL_FINE, CORAL_CD, CONTACT_CD, HAND_THICK, TOUCH_PAD, ART_CELL, FACE_DEAD,
} from '../rules.js';
import { SPECIES, lookSolid } from '../species.js';
import { solidAt, lineBlocked, coralAt } from '../terrain.js';
import { clamp, r1, bonusMult } from '../util.js';
import { Game, Diver, Creature, PH } from './types.js';
import { coachSees, coachDist } from './coach.js';
import { onTouched, hurt, facing } from './creatures.js';
import { onBend } from './turn.js';
import { auto } from './follow.js';
import { finless, pickFin } from './fin.js';
import { beltless, pickBelt } from './belt.js';
import { pickLitter, stepNet, dropNet } from './litter.js';
import { stepMask, stopClearing } from './mask.js';
import { currentAt } from './current.js';
import { airborne } from './surfacing.js';
import { moveDiver, diverPush, diverSpeed, diverRise, armStep, reachExt, handSpan } from './move.js';
export { reachExt };


/** 手有沒有碰到這隻生物的圖：手是從 x0 到 x1、高度 y 的一條橫線，上下各 HAND_THICK 內圖上有畫東西的格子就算（一格一格看，空的地方不算）。
 *  用的是平常的那一格圖、沒有傾斜（正在掉頭、身體彎著的看彎著的身體，turn.ts）；面朝左的把圖左右反過來看（住在礁石洞裡的整張都算，牠只露出頭） */
export function handOnBody(o: Creature, x0: number, x1: number, y: number): boolean {
  const s = SPECIES[o.sp], L = s.looks[o.look], f = facing(o) < 0 ? -1 : 1;
  for (let py = y - HAND_THICK; py <= y + HAND_THICK; py += ART_CELL)
    for (let px = Math.max(x0, o.x - L.w); px <= Math.min(x1, o.x + L.w); px += ART_CELL) if (o.turn ? onBend(o.turn, s, L, o.x, o.y, px, py) : lookSolid(L, (px - o.x) * f, py - o.y)) return true;
  return false;
}
/** 這次伸手現在摸得到哪些：手碰到牠的圖（重疊也算）、沒躲起來、不在水面上的空中、5 秒內沒摸過、中間沒有隔著地形。全部都算 */
function findTargets(g: Game, d: Diver, ext: number): Creature[] {
  const [lo, hi] = handSpan(d, ext);
  const out: Creature[] = [];
  for (const o of g.cr) {
    if (o.st === 'hide' || o.st === 'dive' || o.st === 'charge' || airborne(o) || g.time - (o.tb[d.id] ?? -99) < RETOUCH_T) continue;
    if (!handOnBody(o, lo, hi, d.y)) continue;
    const px = clamp(d.x, o.x - o.hw, o.x + o.hw);   // 生物身上離潛水員最近的那一點
    if (lineBlocked(g.seed, d.x, d.y, px, clamp(d.y, o.y - o.hh, o.y + o.hh))) continue;   // 不能隔牆摸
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
  } else g.ev.push(['t', d.id, r1(o.x), r1(o.y), 0, 1]);   // 0 分也要跳出來，不然會以為沒摸到；沒有錢可罰，被看到也不算被抓
  onTouched(g, o, d);
}

/** 身體碰到珊瑚、海扇要罰錢；碰到有刺有毒的生物會受傷（不用伸手也算） */
function bump(g: Game, d: Diver, dt: number): void {
  if (d.cc > 0) d.cc -= dt;
  else if (coralAt(g.seed, d.x - DIVER_HW + TOUCH_PAD, d.x + DIVER_HW - TOUCH_PAD, d.y - DIVER_HH + TOUCH_PAD, d.y + DIVER_HH - TOUCH_PAD)) coralFine(g, d, d.x, d.y);
  for (const o of g.cr) {
    const s = SPECIES[o.sp];
    if (!s.contact || !s.venom || o.st === 'hide' || g.time - (o.cb[d.id] ?? -99) < CONTACT_CD) continue;
    if (Math.abs(o.x - d.x) < o.hw + DIVER_HW - TOUCH_PAD && Math.abs(o.y - d.y) < o.hh + DIVER_HH - TOUCH_PAD) { o.cb[d.id] = g.time; hurt(g, d, s.venom.cost, s.venom.text, 0.5); }
  }
}
function coralFine(g: Game, d: Diver, x: number, y: number): void {
  if (g.ph === PH.ENTRY) return;   // 入水階段不罰
  d.cc = CORAL_CD; d.score -= CORAL_FINE; d.log.nCoral++; d.log.coral += CORAL_FINE;
  g.ev.push(['f', d.id, r1(x), r1(y), CORAL_FINE, 3]);
}

/** 放開所有按鍵：停下來、不再蓄力。跟真的放開按鍵不一樣，不會把手伸出去（人已經不在了，不能替他摸）。規格 1「加入的人沒消息時停下來」 */
export function letGo(d: Diver): void { d.inp = { dx: 0, dy: 0, k: 0 }; d.ch = 0; d.pk = 0; }

export function stepDiver(g: Game, d: Diver, dt: number): void {
  const held = d.inp.k ? 1 : 0, pk = d.pk;
  d.pk = held;
  if (g.time >= d.log.prof.length) d.log.prof.push(r1(Math.max(0, d.y) / PXM));   // 每秒記一次深度
  if (d.lock > 0) return;   // 還在入水
  if (d.tow || auto(d)) dropNet(d);
  if (d.tow || auto(d) || d.stun > 0 || d.net) stopClearing(d);
  if (d.tow) return;        // 被教練拖著：不能操作
  d.log.t += dt; d.log.sumY += d.y * dt; if (d.y > d.log.maxY) d.log.maxY = d.y;
  const push = diverPush(g.blasts, d, g.time - dt, g.time);
  if (auto(d)) { if (push[0] || push[1]) moveDiver(g.seed, d, 0, 0, 0, dt, push); d.stun = Math.max(0, d.stun - dt); return; }   // 斷線了：follow.ts 帶著游，不能摸；水推的時間停著等他回來
  if (stepNet(g, d, dt)) { d.stun = Math.max(0, d.stun - dt); d.ch = 0; d.rt = 0; return; }   // 被漁網纏住：不能動、不能摸，水也帶不走
  push[0] += currentAt(g.seed, g.current, d.x, d.y) * dt;   // 海流帶著走，僵住的時候也是
  push[1] -= diverRise(beltless(g, d)) * dt;   // 沒有配重帶：一直往上浮，僵住的時候也是
  if (d.stun > 0) { if (push[0] || push[1]) moveDiver(g.seed, d, 0, 0, 0, dt, push); d.stun -= dt; d.ch = 0; d.rt = 0; return; }   // 僵住的也會被水帶著走
  const dx = +d.inp.dx || 0, dy = +d.inp.dy || 0, k = stepMask(g, d, dt) ? 0 : held;   // 正在排面鏡裡的水：按「摸」沒有用
  const earned = Math.floor(d.score / DPV_SCORE);   // 個人：自己每賺到 500 萬送一次水推（全隊的在 coach.ts）
  if (earned > d.dpvN) { d.dpvN = earned; d.dpv = DPV_T; g.ev.push(['v', d.id, r1(d.x), r1(d.y), earned, 0]); }
  if (d.dpv > 0) d.dpv -= dt;
  moveDiver(g.seed, d, dx, dy, diverSpeed(d.rt > 0, d.ch > 0, d.dpv > 0, finless(g, d)), dt, push);
  if (d.rt <= 0 && Math.abs(dx) > FACE_DEAD) d.face = dx > 0 ? 1 : -1;
  bump(g, d, dt);
  if (d.stun > 0) return;

  const reaching = d.rt > 0;
  if (armStep(d, k, pk, dt)) { d.hit = false; d.ck = false; }   // 蓄力、出手（跟加入的人本地先動用同一個函式）
  if (reaching) {            // 手正在伸出去
    const ext = reachExt(Math.max(d.rt, 0));
    if (ext > 0) { const seen = coachSees(g, d); for (const o of findTargets(g, d, ext)) touch(g, d, o, seen); }   // 手掃過的每一隻都算
    if (ext > 0) for (const pick of [pickFin, pickBelt, pickLitter]) if (pick(g, d, ext)) d.hit = true;   // 隱藏版的東西也是摸到才算（規格 3a、9）；不看教練，沒有錢可罰
    if (!d.hit && !d.ck && ext > 0) {   // 手什麼都沒摸到、卻伸進珊瑚裡
      const tip = d.x + d.face * (DIVER_HW + d.rl * ext);
      if (coralAt(g.seed, tip - TOUCH_PAD, tip + TOUCH_PAD, d.y - TOUCH_PAD, d.y + TOUCH_PAD)) { d.ck = true; if (d.cc <= 0) coralFine(g, d, tip, d.y); }
    }
  }
}
