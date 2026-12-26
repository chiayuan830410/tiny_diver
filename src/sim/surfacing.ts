// 上水面的路線：換氣和跳。整趟的位置是時間的連續函式（位置和速度在每個接點都連續），
// 身體的姿勢（斜幾度、翻面、彎多少）也由同一條路線算。規格 8.4「上水面的路線」。
import {
  HOLE_OUT, HOLD_MIN, BREATH_ROLL, BREATH_V, BREATH_V_FAST, BETWEEN_BREATHS, PXM, PATROL, REST_DRIFT, SKIM_T, LEAPS, LEAP_AGAIN, LEAP_ROOM, LEAP_RETRY, CLEAR_DT, LEAP_RUN_MIN,
  GRAVITY, CREATURE_PXM,
  POSE_DT, POSE_EDGE, BEND_MAX, BREATH_FOLLOW, FLUKE_TILT, FLUKE_PART, FLAP_DEPTH, BREACH_ARCH,
  WATER_Y, SINK_DT, WHALE_LEAPS, TRIP_MIN_V, TRIP_MIN_T, VX_STILL,
} from '../rules.js';
import { SPECIES, Species, Bout, Look, midOf } from '../species.js';
import { groundY, solidAt } from '../terrain.js';
import { clamp, randIn, r1, rnd } from '../util.js';
import { Game, Creature, GEvent, Trip, BreathTrip, LeapTrip, Topple } from './types.js';
import { Blast, Sink, bodyOf, floatDepth, hullOf, pushOf, sinkOf, splashEvent } from './impact.js';
import { Pose, posePoint, blowholeOf } from './pose.js';
import { restY, settle, tooShallow, terrainBox } from './creatures.js';
import { cruiseY, newLeg, patrolLanding } from './patrol.js';

const G = GRAVITY * CREATURE_PXM;   // 重力（像素/秒²，生物的尺）

/** 平滑階梯：0 → 1，頭尾的斜率都是 0 */
export const S = (s: number): number => (1 - Math.cos(Math.PI * clamp(s, 0, 1))) / 2;
/** S 的斜率 */
const dS = (s: number): number => (s <= 0 || s >= 1 ? 0 : Math.PI * Math.sin(Math.PI * s) / 2);
const sin2 = (a: number): number => Math.sin(a) ** 2;

/** 整趟幾秒 */
const total = (tr: Trip): number => (tr.kind === 'breath' ? tr.tu + tr.hold + tr.td : tr.tw + tr.T + tr.ts);

/** 換氣的路線在時間 t 的 [往前走了多遠, y, 往前的速率, 上下的速度] */
function breathAt(tr: BreathTrip, t: number): [number, number, number, number] {
  const T = total(tr), fwd = tr.v0 * t + tr.drift * S(t / T), fv = tr.v0 + tr.drift * dS(t / T) / T;
  if (t < tr.tu) return [fwd, tr.y0 + (tr.top - tr.y0) * S(t / tr.tu), fv, (tr.top - tr.y0) * dS(t / tr.tu) / tr.tu];
  const L = SPECIES[tr.sp].looks[tr.look], down = tr.tu + tr.hold;
  if (t < down) {   // 呼吸孔停在水面上，身體繞著它換姿勢：中心多深由姿勢算
    const at = (u: number): number => holeRest(L, breathPose(tr, clamp(u, tr.tu, down)));
    return [fwd, at(t), fv, (at(t + STEP) - at(t - STEP)) / (2 * STEP)];
  }
  const s = (t - down) / tr.td;
  return [fwd, tr.end + (tr.y1 - tr.end) * S(s), fv, (tr.y1 - tr.end) * dS(s) / tr.td];
}
const STEP = 1e-3, DEG = Math.PI / 180;   // STEP：算上下的速度時前後各看幾秒
/** 這個姿勢下，身體中心在多深，呼吸孔才剛好高出水面 HOLE_OUT。沒有呼吸孔的（鯨鯊）：只有背露出水面 */
function holeRest(L: Look, pose: Pose): number {
  const hole = blowholeOf(L, pose);
  return hole ? WATER_Y - Math.max(HOLE_OUT.min, L.hh * HOLE_OUT.part) - hole[1] : floatDepth(L.hh);
}
/** 換氣時剛到水面，身體中心在多深 */
export const breathDepth = (s: Species, look: number): number => holeRest(s.looks[look] ?? s.looks[0], [-(s.gasp?.nose ?? 0) * DEG, 1, 0]);

/** 換氣的姿勢：抬頭上來，呼吸孔先出水；鯨和海豚接著低頭拱背、順著路線滑下去，海龜和海蛇只抬頭 */
function breathPose(tr: BreathTrip, t: number): Pose {
  const s = SPECIES[tr.sp], P = s.gasp;
  if (!P) return [0, 1, 0];
  const roll = !!P.roll, nose = -P.nose * DEG, low = nose * (roll ? BREATH_ROLL.level : 1), arch = roll ? BREATH_ROLL.arch * (tr.left && s.bout?.between ? BETWEEN_BREATHS[s.bout.between].arch : 1) : 0, down = tr.tu + tr.hold;   // low：要往下時還抬頭多少
  if (t >= tr.tu && t <= down) { const k = S((t - tr.tu) / tr.hold); return [nose + (low - nose) * k, 1, arch * k]; }
  const up = t < tr.tu, p = up ? t / tr.tu : (t - down) / tr.td, k = up ? S(p) : 1 - S(p / BREATH_ROLL.part);   // k：抬頭（和拱背）做了多少
  const follow = roll ? BREATH_FOLLOW * heading(tr, t) : 0;
  const curve = roll ? BREATH_FOLLOW * clamp((heading(tr, t + POSE_DT) - heading(tr, t - POSE_DT)) / 2, -BEND_MAX, BEND_MAX) * sin2(Math.PI * p) : 0;   // 路線在轉彎，身體就跟著彎；頭尾是 0
  const fluke = !up && tr.fluke && p < FLUKE_PART ? FLUKE_TILT * sin2(Math.PI * p / FLUKE_PART) : 0;
  return [(up ? nose : low) * k + follow * (1 - k) + fluke, 1, (up ? 0 : arch * k) + curve];
}

/** 倒下的：軀幹跟水面夾幾度的 sin（b：開始倒下幾秒）。露出的那一段中間自由落下，所以高度照 1 − (b÷fall)² 變 */
const toppleSin = (P: Topple, b: number): number => Math.sin(P.pitch) * (1 - (b / P.fall) ** 2);
/** 像樹一樣倒下的鯨豚：衝出去時露出越多、失去的浮力越多，所以露出的長度是簡諧運動；到頂後尾巴留在水裡，繞著水面那一點倒下 */
function toppleAt(P: Topple, a: number): [number, number, number, number] {
  const c0 = Math.cos(P.pitch), s0 = Math.sin(P.pitch), arm = P.reach - P.half, b = a - P.rise;   // arm：身體中心離水面那一點多遠
  if (b < 0) { const s = P.reach * Math.cos(P.w * b) - P.half, v = -P.reach * P.w * Math.sin(P.w * b); return [s * c0, WATER_Y - s * s0, v * c0, -v * s0]; }
  const sin = toppleSin(P, b), cos = Math.sqrt(1 - sin * sin), fall = 2 * s0 * b / P.fall ** 2;   // fall：sin 每秒減少多少
  return [arm * cos, WATER_Y - arm * sin, arm * sin / cos * fall, arm * fall];
}
/** 整隻離水的：拋物線。會滑翔的到最高點後平飛 hold 秒再落下 */
function flyAt(tr: LeapTrip, a: number): [number, number, number, number] {
  const up = tr.u / G, b = a < up ? a : Math.max(up, a - tr.hold);
  return [tr.V * a, WATER_Y - tr.u * b + G * b * b / 2, tr.V, -tr.u + G * b];
}
const airAt = (tr: LeapTrip, a: number): [number, number, number, number] => (tr.topple ? toppleAt(tr.topple, a) : flyAt(tr, a));

/** 跳的路線在時間 t 的 [往前走了多遠, y, 往前的速率, 上下的速度]：水裡加速（越來越快）→ 水面上照物理 → 入水減速（跟加速同一條公式倒過來） */
function leapAt(tr: LeapTrip, t: number): [number, number, number, number] {
  const { v0, V, u, tw, T, ts } = tr, dv = (V - v0) / tw;
  if (t < tw) { const s = t / tw; return [v0 * t + dv * t * t / 2, tr.y0 - (tr.y0 - WATER_Y) * s ** 3, v0 + dv * t, -u * s * s]; }
  const xa = (v0 + V) / 2 * tw;
  if (t < tw + T) { const [x, y, fv, vy] = airAt(tr, t - tw); return [xa + x, y, fv, vy]; }
  const [xb, , V1, w] = airAt(tr, T), c = t - tw - T, s = 1 - c / ts;   // V1、w：落水那一刻往前、往下的速度
  return [xa + xb + V1 * c + (v0 - V1) / ts * c * c / 2, tr.y0 - (tr.y0 - WATER_Y) * s ** 3, V1 + (v0 - V1) / ts * c, w * s * s];
}

/** 路線在時間 t 的 [x, y, 往前的速率, 上下的速度] */
export function tripAt(tr: Trip, t: number): [number, number, number, number] {
  if (t < 0) return [tr.x0 + tr.dir * tr.v0 * t, tr.y0, tr.v0, 0];   // 兩次噴氣中間：在水面下平平往前游，等下一次
  const tt = Math.min(t, total(tr)), [fwd, y, fv, vy] = tr.kind === 'breath' ? breathAt(tr, tt) : leapAt(tr, tt);
  return [tr.x0 + tr.dir * fwd, y, fv, vy];
}

/** 路線在時間 t 的方向（弧度；往上是負的、往下是正的）。路線開始前和結束後是水平 */
function heading(tr: Trip, t: number): number {
  if (t <= 0 || t >= total(tr)) return 0;
  const [, , fv, vy] = tripAt(tr, t);
  return Math.atan2(vy, Math.max(fv, TRIP_MIN_V));
}

/** 身體的姿勢 */
export function tripPose(s: Species, tr: Trip): Pose {
  if (tr.kind === 'breath') return breathPose(tr, clamp(tr.t, 0, total(tr)));
  const t = tr.t, T = total(tr), follow = heading(tr, t);   // 身體的方向＝路線的方向
  const edge = S(t / POSE_EDGE) * S((T - t) / POSE_EDGE);   // 彎的量在路線的頭尾慢慢出現、慢慢消失
  const curve = clamp((heading(tr, t + POSE_DT) - heading(tr, t - POSE_DT)) / 2, -BEND_MAX, BEND_MAX) * edge;   // 頭比尾巴早一點：路線在轉彎，身體就跟著彎
  const L = LEAPS[s.leap!], air = clamp((t - tr.tw) / tr.T, 0, 1), sink = clamp((t - tr.tw - tr.T) / tr.ts, 0, 1), P = tr.topple;
  if (P || L.roll || s.impact!.landings[tr.landing].entry === 'side') {   // 側面或背落水的：頭一直朝上，空中慢慢放平，整片拍下去（不低頭往下栽）
    const tilt = t < tr.tw ? follow : !P ? heading(tr, tr.tw - 1e-6) * (1 - S(air)) : sink > 0 ? 0 : -Math.asin(toppleSin(P, Math.max(0, t - tr.tw - P.rise)));
    const phi = L.roll ? Math.PI * (S(air) + S(sink)) : 0;   // 躍身：空中翻半圈，入水後在水裡翻回來
    return [tilt, Math.cos(phi), -BREACH_ARCH * sin2(phi / 2)];
  }
  const squash = L.turns ? Math.cos(2 * Math.PI * L.turns * air) : L.flaps ? 1 - FLAP_DEPTH * sin2(Math.PI * L.flaps * air) : 1;
  return [(L.follow ?? 1) * follow, squash, (L.bend ?? 0) * curve];
}

/** 這條路線走得通嗎：水裡的每一小段都不進礁石，終點不在太淺的地方 */
function clear(g: Game, c: Creature, tr: Trip): boolean {
  const T = total(tr), [hw, hh] = terrainBox(c);
  for (let u = tr.t + CLEAR_DT; u <= T; u += CLEAR_DT) { const [x, y] = tripAt(tr, u); if (y > WATER_Y + hh && solidAt(g.seed, x, y, hw, hh)) return false; }   // 每隔一小段時間看一點
  return !tooShallow(g, c, tr.x0, tripAt(tr, T)[0]);
}

/** 牠現在往哪邊、往前多快（成群的用群游的速度，停著的是 0） */
const motion = (c: Creature, s: Species): { dir: number; v0: number } =>
  c.cruise ? { dir: Math.sign(c.cruise.vx) || 1, v0: Math.abs(c.cruise.vx) } : { dir: c.vx < 0 ? -1 : 1, v0: s.school ? s.school.speed : 0 };

/** [lo, hi] 裡 yes 從否變成是的那一刻（對半找 20 次） */
function flip(lo: number, hi: number, yes: (t: number) => boolean): number {
  for (let i = 0; i < 20; i++) { const mid = (lo + hi) / 2; if (yes(mid)) hi = mid; else lo = mid; }
  return hi;
}
/** 換氣的路線在時間 t，呼吸孔在世界的哪裡 [x, y] */
export function holeAt(tr: BreathTrip, t: number): [number, number] {
  const [x, y] = tripAt(tr, t), [hx, hy] = blowholeOf(SPECIES[tr.sp].looks[tr.look], breathPose(tr, t))!;
  return [x + tr.dir * hx, y + hy];
}
/** 這一輪換幾口氣 */
export const blowsOf = (b: Bout): number => Math.max(1, Math.round(randIn(b.n) * (b.shown ?? 1)));
/** 從 (c.x, c.y) 往 dir 那邊上水面換一口氣、再到 y1。tu：上去幾秒；td：下來幾秒；left：這一口之後這一輪還有幾口 */
function breathTrip(c: Creature, dir: number, v0: number, y1: number, tu: number, td: number, left: number, drift = 0): BreathTrip {
  const s = SPECIES[c.sp], top = breathDepth(s, c.look);
  const tr: BreathTrip = { kind: 'breath', t: 0, sp: c.sp, look: c.look, x0: c.x, y0: c.y, dir, v0, top, end: top, y1, tu, hold: SKIM_T, td, drift, fluke: false, cut: tu, left };
  if (s.gasp) {   // 呼吸孔第幾秒破水、開始往下後幾秒沉回去 → 在水面還要多久，整口氣才剛好露出 air 秒
    const wet = (t: number): boolean => holeAt(tr, t)[1] > WATER_Y;
    tr.hold = HOLD_MIN; tr.end = holeRest(s.looks[c.look], breathPose(tr, tu + tr.hold));
    tr.cut = flip(0, tu, t => !wet(t));
    tr.hold = Math.max(HOLD_MIN, s.gasp.air - (tu - tr.cut) - flip(0, td, t => wet(tu + HOLD_MIN + t)));
  }
  return tr;
}
/** 上來、下去要幾秒 */
const climb = (dy: number, v = BREATH_V): number => Math.max(TRIP_MIN_T, dy / v);
/** 一輪中間不離開水面的，兩口中間身體中心在多深：身體的上緣剛好在水面下 */
export const betweenY = (c: { hh: number }, how: keyof typeof BETWEEN_BREATHS): number => WATER_Y + c.hh + BETWEEN_BREATHS[how].under;
/** 這一口之後可以去哪 [y1, 下來幾秒]。left：這一輪還有幾口；x：下來的時候在哪裡；y0：原本的深度，本來停著的是 null */
function afterBreath(g: Game, c: Creature, left: number, x: number, y0: number | null): [number, number][] {
  const s = SPECIES[c.sp], { between, dive } = s.bout ?? {}, top = breathDepth(s, c.look), to = (y: number): [number, number] => [y, climb(y - top)];
  if (between && left) return [[betweenY(c, between), BETWEEN_BREATHS[between].t]];
  if (between && dive) return [1, 0.5].map(k => to(Math.max(betweenY(c, between), dive * PXM * k)));   // 那裡有礁石就潛一半深
  return [to(y0 ?? restY(g, c, x))];   // 停著的回到那裡的海床；在游的回到原本的深度
}
/** 沿著礁石來回的最後一口：往 d 那邊一共前進 go，下來落在同一片礁石上 */
function homeTrip(g: Game, c: Creature, d: number, go: number, v0: number, tu: number, left: number): BreathTrip {
  const y1 = cruiseY(g, c, c.x + d * go), k = breathTrip(c, d, v0, y1, tu, climb(y1 - breathDepth(SPECIES[c.sp], c.look)), left);
  k.drift = go - v0 * total(k); return k;
}
/** 開始上水面換氣；fast：被摸到的（游得快）。走不通回傳 false */
export function beginBreath(g: Game, c: Creature, fast = false, toward?: number): boolean {
  const s = SPECIES[c.sp], m = motion(c, s), dir = toward ?? m.dir, top = breathDepth(s, c.look), between = s.bout?.between;
  const tu = Math.max(climb(c.y - top, fast ? BREATH_V_FAST : BREATH_V), between ? BETWEEN_BREATHS[between].t : 0), left = c.left ?? (s.bout ? blowsOf(s.bout) - 1 : 0);
  const rests = m.v0 === 0, drift = rests ? REST_DRIFT * ((between && left ? 1 : 2) * tu + (s.gasp?.air ?? 0)) : 0;   // 還有下一口的：下來只有一點點，漂的只算上去那一段
  const far = c.patrol ? m.v0 * (2 * tu + s.gasp!.air + left * (s.bout!.gap[0] + s.bout!.gap[1]) / 2) : 0;   // 沿著礁石來回的：照平常的速度，換完這一輪一共前進多遠
  const home = c.patrol ? patrolLanding(c, far, m.dir).map(([d, go]) => {
    if (!left) return homeTrip(g, c, d, go, m.v0, tu, left);
    const k = breathTrip(c, d, m.v0, betweenY(c, between!), tu, BETWEEN_BREATHS[between!].t, left);
    k.drift = (go / far - 1) * m.v0 * total(k); return k;   // 還有下一口的：先照整輪的比例慢一點，最後一口下來才落得回同一片礁石
  }) : [];
  const tr = home.find(k => clear(g, c, k)) ?? ([[dir, m.v0, drift], [-dir, m.v0, drift], [dir, 0, 0]] as const)   // 這一邊、另一邊、直上直下
    .flatMap(([d, v0, dr]) => afterBreath(g, c, left, c.x + d * dr, rests ? null : c.y).map(([y1, td]) => breathTrip(c, d, v0, y1, tu, td, left, dr))).find(k => clear(g, c, k));
  if (!tr) return false;
  tr.fluke = !left && rnd() < (s.fluke ?? 0);
  c.trip = tr; c.st = 'surface'; c.pose = 0;
  if (c.patrol) newLeg(c, s, PATROL.ramp);   // 下來之後已經在平常游的高度
  return true;
}
/** 一輪還沒完的：換完一口、在水面下了，等到離上一口剛好一個間隔再破水。over：這一拍還剩幾秒 */
function nextBreath(g: Game, c: Creature, was: BreathTrip, over: number): void {
  const s = SPECIES[c.sp], b = s.bout!, left = was.left - 1, gap = randIn(b.gap), since = total(was) - was.cut + over, rests = was.v0 === 0;   // since：上一口破水到現在幾秒
  const tu = BETWEEN_BREATHS[b.between!].t;
  /** 先在水面下平平地等，離上一口剛好一個間隔才破水 */
  const wait = (tr: BreathTrip): BreathTrip => { tr.t = -Math.max(0, gap - since - tr.cut); tr.x0 -= tr.dir * was.v0 * tr.t; return tr; };
  /** 往 d 那邊、順便漂 dr 遠的下一口 */
  const next = (d: number, dr: number): BreathTrip[] => afterBreath(g, c, left, c.x + d * dr, null).map(([y1, td]) => wait(breathTrip(c, d, was.v0, y1, tu, td, left, dr)));
  const back = (c.home?.x ?? c.x) - c.x, away = REST_DRIFT * climb(restY(g, c, c.x) - c.y);
  const tries = rests && !left   // 本來停著的，最後一次潛下去的路上順便漂；底下是大地形的頂就換一邊、直直下去，都不行就回到原本趴著的地方（剛從那邊上來）
    ? [...next(was.dir, away), ...next(-was.dir, away), ...next(was.dir, 0), ...next(Math.sign(back) || 1, Math.abs(back))]
    : c.patrol && !left   // 沿著礁石來回的，最後一口落在同一片礁石上；換到一半盡量不掉頭
      ? patrolLanding(c, was.v0 * (tu + s.gasp!.air + climb(cruiseY(g, c, c.x) - was.top)), was.dir).sort(([a], [b]) => (b - a) * was.dir).map(([d, go]) => wait(homeTrip(g, c, d, go, was.v0, tu, left)))
      : [...next(was.dir, 0), ...next(-was.dir, 0)];
  const tr = tries.find(k => clear(g, c, k)) ?? tries[tries.length - 1];   // 都說走不通：回頭，剛從那邊來
  tr.fluke = !left && rnd() < (s.fluke ?? 0);
  c.trip = tr; c.left = left;
}

/** 正在跳而且身體在水面上：這段摸不到（水裡的助跑和落水之後摸得到） */
export const airborne = (c: Creature): boolean => c.st === 'leap' && c.y < WATER_Y;
/** 這一次怎麼落水：照 impacts.ts 的比例抽 */
function pickLanding(s: Species): number {
  const all = s.impact!.landings;
  if (all.length === 1) return 0;
  let r = rnd();
  const i = all.findIndex(L => (r -= L.p) < 0);
  return i < 0 ? all.length - 1 : i;
}
/** 鼻尖在時間 t 的 [x, y]。只看斜幾度：翻面和彎的時候鼻尖差不多在同一個地方 */
function noseAt(s: Species, look: number, tr: LeapTrip, t: number): [number, number] {
  const L = s.looks[look], [x, y] = tripAt(tr, t), [nx, ny] = posePoint(L, L.ox + L.w / 2, 0, [tripPose(s, { ...tr, t })[0], 1, 0]);
  return [x + tr.dir * nx, y + ny];
}
/** 算一條跳的路線要知道的：誰、哪個樣子、從哪裡起跳 */
type Leaper = Pick<Creature, 'sp' | 'look' | 'x' | 'y'>;
/** 一條跳的路線：多高、多久、多遠都從這一種的出水資料用物理算（規格 8.4「上水面的路線」）。身體中心到水面為止是助跑，過了水面才照出水的物理走 */
export function leapTrip(c: Leaper, landing: number, dir: number, v0: number): LeapTrip {
  const s = SPECIES[c.sp], L = s.impact!.landings[landing], pitch = L.pitch * Math.PI / 180, depth = Math.max(c.y - WATER_Y, TRIP_MIN_V);
  const tr: LeapTrip = { kind: 'leap', t: 0, x0: c.x, y0: WATER_Y + depth, dir, v0, V: 0, u: 0, tw: 0, T: 0, ts: 0, hold: 0, landing, power: 1, out: { t: 0, x: 0 }, land: { t: 0, x: 0 } };
  /** 從現在的深度衝到水面、想要的速度 want：至少要助跑 LEAP_RUN_MIN 秒，離水面太近就衝不到。回傳衝得到的速度 */
  const run = (want: number): number => { tr.tw = Math.max(3 * depth / want, LEAP_RUN_MIN); tr.u = 3 * depth / tr.tw; tr.V = tr.u / Math.tan(pitch); return tr.u; };
  let ahead = 0;   // 落水的那一段身體，中間在身體中心前面多遠
  if ('emerge' in L) {
    const half = bodyOf(s, c.look).len * CREATURE_PXM / 2, sin = Math.sin(pitch), w = Math.sqrt(G * sin / (2 * half)), full = L.emerge * 2 * half;
    const reach = Math.hypot(half, run(w * Math.sqrt(full * full - half * half) * sin) / sin / w);   // 中心到水面時露出一半，剩下的速度還能再露出多少
    const rise = Math.acos(half / reach) / w, fall = Math.sqrt(reach * sin / G);   // 露出那一段的中間從 reach·sin÷2 的高度自由落下
    tr.topple = { half, pitch, reach, w, rise, fall }; tr.T = rise + fall; tr.power = reach / full; ahead = half - reach / 2;
  } else {
    const want = L.vz * CREATURE_PXM, u = run(want);
    tr.power = (u / want) ** 2; tr.T = 2 * u / G;
    if (L.glide) { tr.hold = Math.max(0, L.glide * CREATURE_PXM * tr.power / tr.V - tr.T); tr.T += tr.hold; }
  }
  tr.ts = 3 * depth / airAt(tr, tr.T)[3];
  const out = flip(0, tr.tw, t => noseAt(s, c.look, tr, t)[1] <= WATER_Y);
  tr.out = { t: out, x: noseAt(s, c.look, tr, out)[0] };   // 鼻尖破水的那一刻（助跑到底時一定已經在水面上或剛好碰到）
  tr.land = { t: tr.tw + tr.T, x: tripAt(tr, tr.tw + tr.T)[0] + dir * ahead };
  return tr;
}
/** 開始跳出水面：從現在的深度走整條跳的路線。落水的時間和地點這時候就定了。走不通回傳 false */
export function beginLeap(g: Game, c: Creature, landing = pickLanding(SPECIES[c.sp])): boolean {
  const m = motion(c, SPECIES[c.sp]);
  if (c.cruise && (g.seed < 0 || groundY(g.seed, c.x) <= c.y + LEAP_ROOM)) return false;   // 單獨巡游的：岸潛不跳，腳下的水要夠深
  const tr = [m.dir, -m.dir].map(dir => leapTrip(c, landing, dir, m.v0)).find(k => clear(g, c, k));
  if (!tr) return false;
  c.trip = tr; c.st = 'leap';
  return true;
}

/** 落水之後沉下去的那一段：每一刻，畫出來的身體中間在哪、斜幾度（翻身的時候圖是上下翻的，中間也跟著換位置）。水跟著畫面上的身體動 */
function sinkTrack(s: Species, look: number, tr: LeapTrip): [number, number, number][] {
  const L = s.looks[look] ?? s.looks[0], mid = midOf(L), flaps = !!LEAPS[s.leap!].flaps, n = Math.ceil(tr.ts / SINK_DT);
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = tr.tw + tr.T + Math.min(i * SINK_DT, tr.ts), [x, y] = tripAt(tr, t), [tilt, squash] = tripPose(s, { ...tr, t }), [mx, my] = posePoint(L, L.ox, L.oy + mid, [tilt, flaps ? 1 : squash, 0]);
    return [x + tr.dir * mx, y + my, tr.dir * tilt];
  });
}
/** 起跳的事件：落在哪、什麼時候落、誰、怎麼落，和從多深、往哪邊、多快起跳（落水之後怎麼沉下去由這些算出來）。起跳時就送，落水那一刻每個人都已經收到了 */
export const blastEvent = (c: Pick<Creature, 'sp' | 'look'>, tr: LeapTrip, at: number): GEvent =>
  ['w', 0, Math.round(tr.land.x), 0, c.sp, c.look, tr.landing, Math.round(tr.power * 100), Math.round(at * 1000), Math.round(tr.y0), tr.dir, Math.round(tr.v0)];
/** 從事件算出推力。房主自己也從事件算（位置和力道有四捨五入），兩邊才會一模一樣 */
export function blastFrom(e: GEvent, species: Species[]): Blast {
  const [x, sp, look, landing] = [+e[2], +e[4], +e[5], +e[6]], s = species[sp], k = pushOf(s, look, landing, +e[7] / 100), at = +e[8] / 1000;
  const tr = leapTrip({ sp, look, x: 0, y: +e[9] }, landing, +e[10], +e[11]);
  const sink: Sink = sinkOf(hullOf(s, look, landing), sinkTrack(s, look, tr).map(([bx, y, tilt]) => [bx + x - tr.land.x, y, tilt]));
  return { x, at, until: at + Math.max(k.life, tr.ts), sp, k, sink };
}

/** 鯨魚的倒數：不管在做什麼都一直走，被換氣擋住的跳才不會少掉（規格 8.4「鯨魚一局跳幾次」） */
export function countBreach(c: Creature, s: Species, dt: number): void {
  if (!s.breaches) return;
  if (c.lcd === undefined) {   // 剛遇到：下一次在一個平均間隔內的任何時候；正在一輪換氣中間的，這一輪已經過去的時間也算進去（那段時間裡該跳的還欠著）
    const b = s.bout, gone = b?.between && c.left !== undefined ? Math.max(0, blowsOf(b) - 1 - c.left) * randIn(b.gap) : 0;
    c.lcd = rnd() * (s.leapEvery![0] + s.leapEvery![1]) / 2 - gone;
  }
  c.lcd -= dt;
}
/** 時間到要去跳：成功就重新計時並走這一拍，走不通過一下再試 */
export function leapOnTimer(g: Game, c: Creature, dt: number): boolean {
  const ok = leapNow(g, c, dt), { leapEvery: every, breaches } = SPECIES[c.sp];
  if (breaches) {   // 下一次從原本該跳的那一刻算起，不是從現在算起：晚跳、提早跳都不會改變平均幾次
    if (ok) { c.lcd = c.lcd! + randIn(every!) + (c.early ?? 0); c.early = undefined; } else c.t = LEAP_RETRY;
    return ok;
  }
  c.lcd = ok && every ? randIn(every) : LEAP_RETRY;
  return ok;
}
/** 現在就跳（開始路線並走這一拍，這一拍才不會停住）。走不通回傳 false */
export function leapNow(g: Game, c: Creature, dt: number): boolean {
  const inSchool = c.st === 'school';   // 成群的在 stepSchools 裡起跳，同一拍後面還會輪到牠走路線：這裡再走就走了兩拍，落水的時間會差一拍
  if (!beginLeap(g, c)) return false;
  const tr = c.trip as LeapTrip, e = blastEvent(c, tr, g.time - dt + tr.land.t);   // 起跳就先告訴大家：落水那一刻每個人都已經收到了
  g.ev.push(e); g.blasts.push(blastFrom(e, SPECIES));
  if (!inSchool) stepTrip(g, c, dt);
  return true;
}

/** 沿著路線走一拍；經過路線上的時刻就發生對應的事（噴氣、重新計時、水花）；走完回到原本的游動 */
export function stepTrip(g: Game, c: Creature, dt: number): void {
  const s = SPECIES[c.sp], tr = c.trip!, was = tr.t, passed = (when: number): boolean => was < when && tr.t + dt >= when;
  if (tr.kind === 'breath') {
    if (passed(tr.cut) && s.blow) g.ev.push(['b', c.id, r1(c.x), 0, c.sp, tr.dir, c.look, Math.round((g.time - dt + tr.cut - was) * 1000)]);   // 誰、什麼時候噴：畫面照那一刻牠的呼吸孔在哪畫
    if (passed(tr.tu + tr.hold) && s.breath) {   // 離開水面：重新計時。虎鯨還在一輪中間的，扣掉下一次上來要的時間，兩次噴氣才剛好隔一個間隔
      c.air = tr.left && s.bout ? randIn(s.bout.gap) - tr.tu - tr.hold : randIn(s.breath);
      c.left = tr.left ? tr.left - 1 : undefined;
    }
  } else {
    for (const [at, leaving] of [[tr.out, true], [tr.land, false]] as const) if (passed(at.t)) g.ev.push(splashEvent(at.x, c.sp, c.look, tr.landing, tr.power, leaving));
  }
  tr.t += dt;
  const [x, y, fv] = tripAt(tr, tr.t);
  c.x = x; c.y = y; c.vx = tr.dir * Math.max(fv, 2 * VX_STILL);
  const over = tr.t - total(tr);
  if (over < 0) return;
  c.trip = undefined; c.x += tr.dir * tr.v0 * over;   // 這一拍剩下的時間照原本的速度往前，速度才接得上
  if (tr.kind === 'breath' && tr.left && s.bout?.between) return nextBreath(g, c, tr, over);
  if (c.cruise) {   // 單獨巡游的（海蛇也是）：從這個深度、這個方向繼續游
    const cr = c.cruise;
    if (tr.kind === 'leap') c.t = WHALE_LEAPS.rest;   // 只有大型鯨會看：跳要隔一下
    cr.vx = tr.dir * Math.abs(cr.vx); cr.by = c.y - Math.sin(g.time * cr.wf + c.ph) * cr.amp; c.vx = cr.vx; c.st = 'cruise';
  } else if (s.school) {   // 成群的：回到群裡
    c.st = 'school'; c.vx = tr.dir * s.school.speed; c.vy = 0;
    if (tr.kind === 'leap') { c.t = LEAP_AGAIN; c.panic = 0; }
  } else settle(g, c, c.x, c.y);   // 海龜：回到海床趴著
}
