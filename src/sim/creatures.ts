// 生物的行為：每隻同一時間只在一個狀態（見 types.ts 的 CState），所有移動都經過 tryMove，所以不會穿牆（住在礁石洞裡的進出自己的洞例外，見 denMove）。
import { auto } from './follow.js';
import { SPECIES, SP, Species, NIGHT_OF, denOut } from '../species.js';
import {
  BADAI, SURFACE_Y, SHORE_MIN, PXM, FREE_R, ACTIVE_R, CALM_SPEED, FLEE_T, STUN_T, CELL, HOME_R, SLEEP_REACH, LEAP_RETRY,
  BODY_CAP, TOP_GAP, BODY_ROOM_PAD, FREE_STEP, FREE_TRIES, REST_SCAN, REST_GAP, SLEEP_SCAN, SLEEP_LIFT, SURFACE_FREE, SEA_FLOOR_GAP, DODGE_V, HIDE_REACH, HIDE_CELLS, HIDE_AT,
  FLEE_ROOF, FLEE_ROOF_VY, BUSY_R, SETTLE_TOP, SETTLE_FLOOR, SCARE_R, SCARE_V, SCARE_VY, REACT_V, PUFF_T, NEAR_FLOOR, EAT_R, HUNT_T, HUNT_EVERY, SEEK_MIN, SEEK_TURN, SEEK_DY,
  GUARD_CONE, GUARD_CD, FEED_DART, SHORE_TURN, CURIOUS, CLEAN_R, CLEAN_GAP, CLEAN_V, CLEAN_NEAR, CLEAN_T, CLEAN_CD, RIDE_R, RIDE_V, RIDE_NEAR, RIDE_AT, RIDE_GAP, ARRIVE_R, HIDE_V, HIDE_FLOOR,
  BITE_PAD, CRUISE_DEFAULT, VX_STILL, TURN_AT, BACK_IN, INK_KEEP, STARTLE_MAX, CARRY_MIN, CREATURE_PXM,
} from '../rules.js';
import { pickLook } from './looks.js';
import { deckOver } from '../ship.js';
import { bottomY, isBadai, isShallow, solidAt, groundY, roofGap, sandY, feature, denFace, lineBlocked } from '../terrain.js';
import { rand, randIn, clamp, r1, rnd, useRng } from '../util.js';
import { Game, Creature, Diver, CState, PH, Box } from './types.js';
import { stepSchools } from './boids.js';
import { shove, sway, swirl } from './impact.js';
import { lean, startPatrol, stepPatrol } from './patrol.js';
import { followTurn, roundingOf } from './turn.js';
import { carry, joinFlow, upstream } from './station.js';
import { beginBreath, blowsOf, countBreach, leapOnTimer, stepTrip } from './surfacing.js';

/** 八代灣沈船：大型的（鯊魚、魟、鯨豚）不進船艙。回傳牠在這裡最低可以到哪裡；趴在底下的（灰三齒鯊）和成群的不管 */
function hullFloor(g: Game, c: Creature, x: number): number {
  const s = SPECIES[c.sp];
  if (!isBadai(g.seed) || c.hw < BADAI.big || s.bottom || s.school || s.move === 'still') return Infinity;
  const deck = deckOver(x, c.hw);
  return deck === undefined ? Infinity : deck - BADAI.clear - c.hh;
}
/* ---------- 建立 ---------- */
export function addCreature(g: Game, key: string, x: number, y: number, init: Partial<Creature> = {}): Creature {
  const sp = SP[key], s = SPECIES[sp];
  const st: CState = s.move === 'school' ? 'school' : s.move === 'cruise' ? 'cruise' : 'idle';
  const look = init.look ?? pickLook(s, g.night), L = s.looks[look];   // 生成的函式已經先抽好樣子的就照它（位置是照那個樣子的大小找的）
  const midway = s.bout?.between === 'head' ? undefined : s.bout;   // 在水面附近出現的（大型鯨、虎鯨）遇到時正在一輪的中間；在海床、礁石上的（海龜、海蛇）還沒上去；海龜已經趴了多久是隨機的
  const c: Creature = {
    id: g.cid++, rng: (rnd() * 4294967296) | 0, sp, look, hw: L.hw, hh: L.hh, vw: L.w / 2 + Math.abs(L.ox), vh: L.h / 2 + Math.abs(L.oy), x, y, vx: 0, vy: 0, st, t: 0, ph: rnd() * 6.28,
    urge: s.school ? s.school.urge : 0, panic: 0, pose: 0, puff: 0, up: 0, ux: 0, uy: 0,
    target: 0, who: '', tx: 0, ty: 0, rs: 0, bit: false, pcd: -1, ccd: 0, air: midway ? rnd() * midway.gap[1] : s.breath && s.move === 'still' ? rnd() * (s.breath[0] + s.breath[1]) / 2 : s.breath ? rand(0.3, 1) * s.breath[1] : 0, left: midway && Math.floor(rnd() * blowsOf(midway)), feed: 0, tb: {}, cb: {}, shown: false, dead: false,
  };
  if (s.move !== 'cruise' && s.move !== 'school') c.home = { x, y, r: 0 };
  Object.assign(c, init);
  if (s.patrol) startPatrol(g, c, s);
  if (roundingOf(s)?.backs) c.way = s.den ? homeWay(g, c) : 1;
  if (st === 'cruise' && !c.cruise) c.cruise = { ...CRUISE_DEFAULT, by: y };
  if (g.current && s.flow && !c.bait) joinFlow(g, c, s);
  const deck = hullFloor(g, c, c.x);
  if (c.y > deck) { c.y = deck; if (c.cruise) c.cruise.by = Math.min(c.cruise.by, deck); if (c.home) c.home.y = deck; }
  g.cr.push(c);
  c.org = c.home ? { x: c.home.x, y: c.home.y } : { x: c.x, y: c.y };
  return c;
}
/** 這種生物可以待的深度範圍（像素）：常出現的深度上下各放寬 1 公尺；身體不超出水面（要換氣、會跳的除外） */
/** 牠在每個深度出現的機率是一條常態分布，兩邊的標準差分開算：範圍的兩端各是 2 個標準差（每邊最少 1.5 公尺）。
 *  中心 = 資料寫的最常出現深度，沒寫就是範圍的正中間（這時兩邊一樣，都是範圍寬度的 1/4）。
 *  遊戲的海只有 30 公尺，範圍最深那一端超過 40 公尺的當 40 公尺算。回傳 [中心, 往淺的標準差, 往深的標準差]（公尺）；不看深度的回傳 null */
function depthNorm(s: Species): [number, number, number] | null {
  if (!s.depth || s.breath) return null;   // 要上水面換氣的（海龜、鯨豚、海蛇）不看深度
  const lo = s.depth[0], hi = Math.min(s.depth[1], Math.max(lo + 10, 40)), mu = s.depth[2] ?? (lo + hi) / 2;
  return [mu, Math.max(1.5, (mu - lo) / 2), Math.max(1.5, (hi - mu) / 2)];
}
/** 牠常出現的深度範圍（中心上下各 2 個標準差），像素 */
export function depthBand(g: Game, s: Species): [number, number] {
  const top = topY(s), N = depthNorm(s);
  if (!N) return [top, bottomY(g.seed)];
  return [Math.max(top, (N[0] - 2 * N[1]) * PXM), Math.min(bottomY(g.seed), (N[0] + 2 * N[2]) * PXM)];
}
/** 牠在這個深度出現的機率（0～1）：最常出現的深度是 1（中心比 30 公尺深的，以 30 公尺當 1） */
export function depthFit(s: Species, y: number): number {
  const N = depthNorm(s);
  if (!N) return 1;
  const z = (m: number) => (m - N[0]) / (m < N[0] ? N[1] : N[2]);   // 幾個標準差：淺的那邊和深的那邊各用各的
  const a = z(y / PXM), b = z(clamp(N[0], 0, 30));
  return Math.min(1, Math.exp(-0.5 * (a * a - b * b)));
}
/** 往這個深度游有多容易：常出現的範圍內是 1，範圍外越遠越難（沒有擋住的界線） */
export const moveFit = (s: Species, y: number): number => Math.min(1, depthFit(s, y) / 0.135);
/** 這一局牠是什麼狀態：照常活動｜在睡覺（看得到）｜不出現。白天：夜行性的不出現。夜潛：白天活動的照牠的睡法 */
export function presence(g: Game, s: Species): 'active' | 'asleep' | 'absent' {
  if (!g.night) return s.act === 'night' ? 'absent' : 'active';
  if (s.act !== 'day') return 'active';
  return s.spawn?.at === 'surface' ? 'absent' : NIGHT_OF[s.sleep ?? 'unknown'];   // 白天在水面的：沒查到晚上在哪，不出現
}
export const activeNow = (g: Game, s: Species): boolean => presence(g, s) !== 'absent';
export const sleepsNow = (g: Game, s: Species): boolean => presence(g, s) === 'asleep';
/** 身體需要的水深（像素）：身高的兩倍多、身長的 1.5 倍 */
export const bodyRoom = (s: Box): number => Math.max(s.hh * 2 + BODY_ROOM_PAD, s.hw * 3);
/** 這裡的水放不放得下牠的身體（只有岸潛的斜坡會放不下） */
export const fitsWater = (g: Game, s: Box, x: number): boolean => !isShallow(g.seed) || groundY(g.seed, x) - SURFACE_Y >= bodyRoom(s);
/** 身體不超出水面的最淺位置 */
export const topY = (s: Box): number => SURFACE_Y + Math.min(s.hh, BODY_CAP.hh) + TOP_GAP;
/** 生成位置如果在石頭裡，往上移到水裡 */
export function freeY(g: Game, s: Box, x: number, y: number): number {
  const hw = Math.min(s.hw, BODY_CAP.wide), hh = Math.min(s.hh, BODY_CAP.hh);   // 用整個身體去量，寬的生物才不會半身卡在旁邊比較高的礁石裡
  for (let k = 0; k < FREE_TRIES && solidAt(g.seed, x, y, hw, hh); k++) y -= FREE_STEP;
  return y;
}
/** 趴在海床上的位置：身體底下最高的那一點再往上一點（寬的生物不會陷進高低不平的礁石） */
export function restY(g: Game, s: Box, x: number): number {
  let top = groundY(g.seed, x);
  for (let dx = -s.hw; dx <= s.hw; dx += REST_SCAN) top = Math.min(top, groundY(g.seed, x + dx));
  return freeY(g, s, x, top - s.hh - REST_GAP);
}

/** 睡覺的位置：附近最低的海床（礁石的腳下），不睡在礁石頂上或大地形上面。找不到就回傳 null */
export function sleepSpot(g: Game, s: Box, x: number): { x: number; y: number } | null {
  let best: { x: number; y: number } | null = null, low = -1;
  for (let dx = 0; dx <= SLEEP_REACH; dx += SLEEP_SCAN) for (const sx of dx ? [x - dx, x + dx] : [x]) {
    const gy = groundY(g.seed, sx), y = restY(g, s, sx);
    if (gy - y > s.hh + SLEEP_LIFT || gy <= low) continue;   // 被礁石或大地形墊高了：不是腳下；沒有比較低：留近的那個
    low = gy; best = { x: sx, y };
  }
  return best;
}

/* ---------- 移動：唯一會改生物位置的地方 ---------- */
/** 往 (nx, ny) 移動；撞到礁石或地形就試著從上面或下面繞。完全動不了才回傳 false */
/** 岸潛：往岸邊走、而且前面的水太淺（不到 2 公尺，或放不下牠的身體） */
export const tooShallow = (g: Game, s: Box, x: number, nx: number): boolean => g.seed < 0 && nx < x && sandY(g.seed, nx) < Math.max(SHORE_MIN, SURFACE_Y + bodyRoom(s));
/** 換氣、濾食、跳出水面時的水平移動：太淺就掉頭往外海 */
function driftX(g: Game, c: Creature, dx: number): void {
  if (!tooShallow(g, c, c.x, c.x + dx)) { c.x += dx; return; }
  c.vx = Math.abs(c.vx); c.ux = Math.abs(c.ux ?? 0); if (c.cruise) c.cruise.vx = Math.abs(c.cruise.vx);
}
export function tryMove(g: Game, c: Creature, nx: number, ny: number, dt: number): boolean {
  const s = SPECIES[c.sp], [hw, hh] = terrainBox(c);
  if (tooShallow(g, c, c.x, nx)) return false;
  const free = c.st === 'surface' || c.st === 'leap', [lo, hi] = free ? [SURFACE_FREE, bottomY(g.seed) - SEA_FLOOR_GAP] : [topY(c), bottomY(g.seed) - SEA_FLOOR_GAP];   // 換氣、跳出水面時才可以到水面
  ny = clamp(ny, Math.min(lo, c.y), Math.max(hi, c.y));
  if (!free) { const f0 = moveFit(s, c.y), f1 = moveFit(s, ny); if (f1 < f0) ny = c.y + (ny - c.y) * f1; }   // 離常出現的深度越遠，再往外游越慢（沒有擋住的界線）
  if (ny > hullFloor(g, c, nx)) { c.y = Math.max(lo, c.y - DODGE_V * dt); return true; }
  if (!solidAt(g.seed, nx, ny, hw, hh)) { c.x = nx; c.y = ny; return true; }
  const up = c.y - DODGE_V * dt;
  if (up >= lo && !solidAt(g.seed, c.x, up, hw, hh)) { c.y = up; return true; }
  const dn = c.y + DODGE_V * dt;
  if (dn <= hi && !solidAt(g.seed, c.x, dn, hw, hh) && !solidAt(g.seed, nx, dn, hw, hh)) { c.y = dn; return true; }
  return false;
}

/** 量會不會卡進地形時用的身體大小 [半寬, 半高]：最多 BODY_CAP，大型生物只用中間那一塊 */
export const terrainBox = (b: Box): [number, number] => [Math.min(b.hw, BODY_CAP.hw), Math.min(b.hh, BODY_CAP.hh)];
/** 牠現在面朝哪邊（1 右、-1 左、0 沒在游：圖照預設朝右畫）。傳給玩家的畫面和「手有沒有碰到圖」都用這一個 */
export function facing(c: Creature): number {
  if (c.trip) return c.trip.dir;
  if (c.way) return c.way;
  if (c.head && (c.st === 'idle' || (c.st === 'school' && c.panic <= 0))) return c.head;   // 被水帶著往後退的時候，頭還是朝著流
  if (c.st === 'sleep' || c.st === 'idle' || c.st === 'hide' || c.st === 'warn' || c.st === 'dive' || (c.st === 'clean' && c.t > 0)) return 0;
  return Math.abs(c.vx) < VX_STILL ? 0 : Math.sign(c.vx);
}
/** 住在礁石洞裡的在家時頭朝哪邊：洞口外面 */
const homeWay = (g: Game, c: Creature): 1 | -1 => denFace(g.seed, c.home!.x, c.home!.y, c.hw, denOut(c.hw, g.night));
/** 這一拍之後頭朝哪邊（只有 undulate.turn 寫了 within 的）：身體還彎著就先轉完；停著、差不多直直往上或往下游的時候不換邊，明顯往另一邊游才掉頭。
 *  會倒著游回去的（backs）：離家近的一路倒著回去，頭朝洞口外面；離得遠的先掉頭往回游，快到了再掉頭、尾巴先進洞 */
function wayOf(g: Game, c: Creature, s: Species): number | undefined {
  const R = roundingOf(s);
  if (!R?.within) return undefined;
  if (c.trip) return c.trip.dir;
  const rest = s.den ? homeWay(g, c) : c.way, len = s.looks[c.look].w, away = c.home ? Math.hypot(c.home.x - c.x, c.home.y - c.y) / len : 0;
  if (R.backs && c.st !== 'hunt' && !c.turn && away <= (c.way === rest ? BACK_IN.far : BACK_IN.near)) return rest;
  return c.turn ? c.way : headsTo(c);
}
/** 照現在的速度，頭該朝哪邊：停著、差不多直直往上或往下游的不換邊 */
const headsTo = (c: Creature): number => (c.way && Math.abs(c.vx) < Math.max(VX_STILL, TURN_AT * Math.hypot(c.vx, c.vy)) ? c.way : c.vx < 0 ? -1 : 1);
/** 躲起來：不會游的原地縮回去；會游的先游到最近的遮蔽物（海葵魚回海葵，其他的進珊瑚、礁石、礁台），到了才消失。附近沒有就直直往下 */
function goHide(g: Game, c: Creature, s: Species, t: number): void {
  c.t = t;
  if (s.move === 'still') { c.st = 'hide'; return; }
  const onAnem = s.spawn?.at === 'anem' || (!!c.home && feature(g.seed, Math.floor(c.home.x / CELL)).k === 'anem');   // 住在海葵上的回海葵
  const want = onAnem ? ['anem'] : ['coral', 'rock', 'flat'], i0 = Math.floor(c.x / CELL);
  let bx = c.x, by = groundY(g.seed, c.x), bd = HIDE_REACH, found = false;
  for (let i = i0 - HIDE_CELLS; i <= i0 + HIDE_CELLS; i++) {
    const F = feature(g.seed, i); if (!want.includes(F.k)) continue;
    const px = F.x + (F.k === 'flat' ? HIDE_AT.flat : HIDE_AT.other), py = F.k === 'anem' ? F.gy - HIDE_AT.anem : F.gy - F.hgt + HIDE_AT.top, d = Math.hypot(px - c.x, py - c.y);
    if (d < bd) { bd = d; bx = px; by = py; found = true; }
  }
  if (!found) bx = c.x;
  c.tx = bx; c.ty = by; c.st = 'dive';
}

/* ---------- 受驚與平靜 ---------- */
export function startFlee(g: Game, c: Creature, dir: number, speed: number, vy = 0): void {
  if (SPECIES[c.sp].school && !c.asleep) {   // 群游的魚不換狀態，只是驚慌：boids 會讓牠加速躲開
    c.panic = Math.max(c.panic, 1.6); c.vx = dir * speed; c.vy = vy; c.st = 'school';
    return;
  }
  if (vy < 0 && roofGap(g.seed, c.x, c.y - terrainBox(c)[1], FLEE_ROOF) < FLEE_ROOF) vy = FLEE_ROOF_VY;   // 頭上有岩頂就不往上逃
  c.st = 'flee'; c.vx = dir * speed; c.vy = vy; c.t = randIn(FLEE_T);
}
/** 平靜下來：群游的回去群游、巡游的恢復巡游；有固定位置的，原位沒人就游回去，有人就在現在的地方找新位置 */
export function calm(g: Game, c: Creature): void {
  const s = SPECIES[c.sp];
  if (c.asleep && c.home) { c.tx = c.home.x; c.ty = c.home.y; c.st = 'return'; c.rs = CALM_SPEED; return; }   // 被吵醒的：游回去繼續睡
  if (s.school) { c.st = 'school'; return; }
  if (c.cruise) { c.st = 'cruise'; c.cruise.by = c.y; c.vx = c.cruise.vx; c.vy = 0; return; }
  const h = c.home ?? { x: c.x, y: c.y, r: 0 };
  let busy = false;
  if (!s.guard && !s.den) for (const d of g.divers.values()) if (Math.hypot(d.x - h.x, d.y - h.y) < BUSY_R) { busy = true; break; }   // 護地盤的、有洞的一定回自己的位置
  if (!busy) { c.tx = h.x; c.ty = h.y; }
  else {   // 原位有人：在附近找新位置，但不會離原本待的地方超過 HOME_R（被人一路趕也不會越趕越遠）
    const nx = c.org ? clamp(c.x, c.org.x - HOME_R, c.org.x + HOME_R) : c.x;
    c.tx = nx; c.ty = s.bottom || s.move === 'still' ? restY(g, c, nx) : clamp(c.y, SETTLE_TOP, groundY(g.seed, nx) - SETTLE_FLOOR);
  }
  c.st = 'return'; c.rs = CALM_SPEED;
}
export function settle(g: Game, c: Creature, x: number, y: number): void {
  if (SPECIES[c.sp].move === 'still' && !SPECIES[c.sp].den) y = freeY(g, c, x, y);   // 趴著的生物：整個身體都要在石頭外面（住在礁石洞裡的本來就藏在石頭裡，推出去會跑到礁石頂上）
  c.x = x; c.y = y; c.home = { x, y, r: c.home ? c.home.r : 0 }; c.st = c.asleep ? 'sleep' : 'idle'; c.vx = 0; c.vy = 0;
}

/* ---------- 被摸的反應 ---------- */
export function hurt(g: Game, d: Diver, cost: number, text: string, stun: number): void {
  if (d.tow || auto(d)) return;   // 被教練拖著、斷線了：不會被咬、被螫
  d.score -= cost; d.stun = Math.max(d.stun, stun); d.ch = 0; d.log.nHurt++; d.log.hurt += cost;
  g.ev.push(['h', d.id, r1(d.x), r1(d.y), cost, text]);
}
/** 附近的同類也嚇到 */
function scare(g: Game, c: Creature, fromX: number): void {
  for (const q of g.cr) {
    if (q === c || q.sp !== c.sp || q.dead || Math.hypot(q.x - c.x, q.y - c.y) > SCARE_R) continue;
    if (SPECIES[q.sp].school) q.panic = Math.max(q.panic, 1.4);
    else if (q.st === 'idle' || q.st === 'cruise') startFlee(g, q, q.x >= fromX ? 1 : -1, SCARE_V, rand(-SCARE_VY, SCARE_VY));
  }
}
/** 被摸到的反應（用牠自己的亂數） */
export function onTouched(g: Game, c: Creature, d: Diver): void {
  const was = useRng(c);
  try { react(g, c, d); } finally { useRng(was); }
}
function react(g: Game, c: Creature, d: Diver): void {
  const s = SPECIES[c.sp], dir = c.x >= d.x ? 1 : -1;
  if (s.ride) c.ccd = 5;                                                  // 䲟魚被摸會鬆開，過幾秒才再找宿主
  if (s.venom) hurt(g, d, s.venom.cost, s.venom.text, 0.7);
  if (s.bite && rnd() < s.bite.p) hurt(g, d, s.bite.cost, s.bite.text, 0.7);
  if (c.st === 'leap') return;                                            // 已經在衝出水面：照樣跳完，不改反應
  switch (s.react) {
    case 'stay': break;
    case 'hide': goHide(g, c, s, s.hideT ?? 3); break;
    case 'dive': goHide(g, c, s, s.hideT ?? 5); break;
    case 'puff': c.puff = PUFF_T; startFlee(g, c, dir, s.fleeSpeed ?? REACT_V.puff); break;
    case 'ink': g.inks.push({ x: c.x, y: c.y, born: g.time }); g.ev.push(['k', 0, r1(c.x), r1(c.y)]); startFlee(g, c, dir, s.fleeSpeed ?? REACT_V.ink, REACT_V.inkUp); break;
    case 'surface': beginBreath(g, c, true, dir); break;
    case 'attack':
      if (s.attack && rnd() < s.attack.p) { c.st = 'warn'; c.t = s.attack.tele; c.who = d.id; c.tx = d.x; c.ty = d.y; c.bit = false; }   // 鎖定潛水員被摸當下的位置
      else startFlee(g, c, dir, REACT_V.flee);
      break;
    case 'flee': startFlee(g, c, dir, s.fleeSpeed ?? REACT_V.flee, c.y > groundY(g.seed, c.x) - NEAR_FLOOR ? 0 : REACT_V.fleeUp); scare(g, c, d.x); break;
  }
}

/* ---------- 捕食 ---------- */
// 找獵物時只看「會被吃的那幾種」：每一拍把場上的生物照種類分一次，不用每隻掠食者都把全場掃一遍
let idxGame: Game | null = null, idxTime = -1; const idx = new Map<string, Creature[]>();
function preyOf(g: Game, keys: string[]): Creature[] {
  if (idxGame !== g || idxTime !== g.time) {
    idx.clear(); idxGame = g; idxTime = g.time;
    for (const q of g.cr) { const k = SPECIES[q.sp].key, l = idx.get(k); if (l) l.push(q); else idx.set(k, [q]); }
  }
  if (keys.length === 1) return idx.get(keys[0]) ?? [];
  const out: Creature[] = []; for (const k of keys) { const l = idx.get(k); if (l) for (const q of l) out.push(q); }
  return out;
}
/** 住在礁石洞裡的（den）出門獵食、回洞：身體後段本來就在礁石裡，照 tryMove 走會被自己的洞擋住（出不去，或回不來、被往上擠到礁石頂），所以這兩段直接走 */
function denMove(g: Game, c: Creature, s: Species, nx: number, ny: number, dt: number): boolean {
  if (!s.den) return tryMove(g, c, nx, ny, dt);
  c.x = nx; c.y = ny;
  return true;
}
/** 住在礁石洞裡的咬不咬得到這隻：從露在洞外的頭到獵物中間不能隔著礁石（牠的身體中心在礁石裡，只量距離會選到礁石另一邊的） */
function denSees(g: Game, c: Creature, q: Creature): boolean {
  const head = c.x + denFace(g.seed, c.x, c.y, c.hw, denOut(c.hw, g.night)) * c.hw;
  return !lineBlocked(g.seed, head, c.y, q.x, q.y);
}
function tryHunt(g: Game, c: Creature, s: Species): void {
  if (s.prey!.night && !g.night) return;   // 只在夜潛獵食的
  const P = s.prey!;
  if (c.pcd < 0) c.pcd = rand(2, P.cd[1]);
  if ((c.pcd -= HUNT_EVERY) > 0) return;
  let best = c.hw + P.reach, prey: Creature | null = null;   // 距離從身體中心量：半個身長加上鼻子前面的 reach
  for (const q of preyOf(g, P.keys)) {
    if (q.dead || q.st === 'hide' || q.st === 'dive' || q.st === 'leap') continue;
    const dd = Math.hypot(q.x - c.x, q.y - c.y);
    if (dd < best && (!s.den || denSees(g, c, q))) { best = dd; prey = q; }
  }
  if (!prey) { c.pcd = 1; return; }
  c.st = 'hunt'; c.target = prey.id; c.t = HUNT_T;
}
function stepHunt(g: Game, c: Creature, s: Species, dt: number): void {
  const P = s.prey!, q = g.cr.find(k => k.id === c.target);
  c.t -= dt;
  let done = !q || q.dead || q.st === 'leap' || c.t <= 0;   // 飛魚跳出水面就追不到了
  if (q && !done) {
    const dx = q.x - c.x, dy = q.y - c.y, m = Math.hypot(dx, dy) || 1;
    c.vx = dx / m * P.speed; c.vy = dy / m * P.speed;
    if (roundingOf(s)?.backs && (c.turn || headsTo(c) !== c.way)) { c.t += dt; return; }   // 鯙：獵物在另一邊的，先原地彎著身體轉過去再衝
    if (m < EAT_R) { q.dead = true; done = true; g.ev.push(['e', 0, r1(q.x), r1(q.y)]); scare(g, q, c.x); }   // 吃到了，旁邊的同類嚇到
    else if (!denMove(g, c, s, c.x + c.vx * dt, c.y + c.vy * dt, dt)) done = true;
  }
  if (done) {
    if (c.patrol) c.cruise!.vx = (c.vx < 0 ? -1 : 1) * Math.abs(c.cruise!.vx);   // 沿著礁石來回的：照追的方向繼續游，不會身體才彎過去又馬上掉頭
    c.pcd = randIn(P.cd); calm(g, c);
  }
}
/** 掠食者會被魚多的地方吸引：巡游時往魚群的方向偏 */
function seekPrey(g: Game, c: Creature, s: Species): void {
  if (s.prey!.night && !g.night) return;   // 只在夜潛獵食的
  const P = s.prey!;
  if (!P.seek || !c.cruise) return;
  let n = 0, sx = 0, sy = 0;
  for (const q of preyOf(g, P.keys)) {
    if (q.dead) continue;
    if (Math.hypot(q.x - c.x, q.y - c.y) < P.seek) { n++; sx += q.x; sy += q.y; }
  }
  if (n < SEEK_MIN) return;
  const cx = sx / n, cy = sy / n, sp = Math.abs(c.cruise.vx);
  if (Math.abs(cx - c.x) > SEEK_TURN && !upstream(g, c)) c.cruise.vx = Math.sign(cx - c.x) * sp;   // 在魚群周圍來回繞
  c.cruise.by += clamp(cy - c.cruise.by, -SEEK_DY, SEEK_DY);
}

/* ---------- 落水的水流和驚逃（規格 8.4「落水的衝擊」） ---------- */
/** 待著的時候趴在底上或住在洞裡：水推不動 */
const restsHere = (s: Species): boolean => s.move === 'still' || !!s.bottom || !!s.floor || !!s.den;
const ADRIFT = new Set<CState>(['school', 'cruise', 'flee', 'return', 'hunt', 'warn', 'charge', 'clean']);   // 在水裡游著、停著的；懸停的（idle）在 stepOne 裡算
/** 在游的生物這一拍被水帶開 */
function drift(g: Game, c: Creature, s: Species, dt: number): void {
  if (!ADRIFT.has(c.st) || s.den) return;
  const [dx, dy] = shove(g.blasts, c.x, c.y, g.time - dt, g.time, c.hw, s.floats ? 1 : 0), y0 = c.y;
  if (!dx && !dy) return;
  tryMove(g, c, c.x + dx, c.y + dy, dt);
  if (c.st === 'cruise') c.cruise!.by += c.y - y0;   // 巡游的深度每一拍從 by 重算
}
/** 懸停的這一拍正被沉下去的大型動物帶著走（水流超過 CARRY_MIN） */
const carried = (g: Game, c: Creature, s: Species, dt: number): boolean =>
  g.blasts.length > 0 && !restsHere(s) && Math.hypot(...swirl(g.blasts, c.x, c.y, g.time - dt, g.time, c.hw)) > CARRY_MIN * CREATURE_PXM * dt;
/** 落水那一刻：附近的小魚用牠原本的逃法逃一次 */
function startle(g: Game, active: Creature[], dt: number): void {
  for (const b of g.blasts) if (b.at > g.time - dt && b.at <= g.time) for (const c of active) {
    const s = SPECIES[c.sp], L = s.looks[c.look], dx = c.x - b.x, m = Math.hypot(dx, c.y) || 1;
    if (m > b.k.startle * CREATURE_PXM || Math.max(L.w, L.h) > STARTLE_MAX || c.sp === b.sp || restsHere(s) || (c.st !== 'idle' && c.st !== 'cruise' && c.st !== 'school')) continue;
    const was = useRng(c);
    if (s.react === 'hide' || s.react === 'dive') goHide(g, c, s, s.hideT ?? (s.react === 'hide' ? 3 : 5));
    else if (s.react === 'flee') {
      const v = s.fleeSpeed ?? REACT_V.flee;
      startFlee(g, c, dx < 0 ? -1 : 1, v * Math.abs(dx) / m, c.y > groundY(g.seed, c.x) - NEAR_FLOOR ? 0 : v * c.y / m);   // 往離開落點的方向；快到海床的不往下
    }
    useRng(was);
  }
}

/* ---------- 各狀態怎麼動 ---------- */
function diverNear(divers: Diver[], x: number, y: number, r: number): boolean {
  for (const d of divers) if (Math.hypot(d.x - x, d.y - y) < r) return true;
  return false;
}
function stepOne(g: Game, c: Creature, s: Species, dt: number, divers: Diver[], tick: boolean): void {
  if (c.puff > 0) c.puff -= dt;
  if (c.tilt && c.st !== 'cruise') lean(c, 0, dt);   // 去追獵物：先放平
  switch (c.st) {
    case 'sleep': break;   // 睡覺：不動，人靠近也不躲
    case 'idle': {
      if (s.shy && diverNear(divers, c.x, c.y, s.shy.r)) { goHide(g, c, s, s.shy.into === 'dive' ? s.hideT ?? 5 : 2); break; }
      if (c.ccd > 0) c.ccd -= dt;
      else if (s.guard && s.attack) {   // 護地盤：人進到範圍內就先預警再衝過去
        const G = s.guard, hx = c.home ? c.home.x : c.x, hy = c.home ? c.home.y : c.y;
        const d = divers.find(q => { const dx = q.x - hx, dy = q.y - hy; return Math.hypot(dx, dy) < G.r && (!G.cone || (dy < GUARD_CONE.top && Math.abs(dx) < -dy * GUARD_CONE.slope + GUARD_CONE.base)); });
        if (d) { c.who = d.id; c.tx = d.x; c.ty = d.y; c.bit = false; c.ccd = GUARD_CD; c.t = s.attack.tele; c.st = 'warn'; break; }
      }
      if (c.home && carried(g, c, s, dt)) { c.tx = c.home.x; c.ty = c.home.y; c.st = 'return'; c.rs = CALM_SPEED; break; }   // 被沉下去的身體帶走：水不會把牠送回來，自己游回原位
      if (c.home && c.home.r > 0) {
        if (c.feed > 0 && g.ph === PH.STOP && (c.feed -= dt) <= 0) {   // 吃飼料：一下一下衝向新的碎屑
          c.feed = randIn(FEED_DART.t); c.tx = g.coach.x + rand(-FEED_DART.dx, FEED_DART.dx); c.ty = clamp(g.coach.y + rand(-FEED_DART.up, FEED_DART.down), FEED_DART.edge, bottomY(g.seed) - FEED_DART.edge); c.st = 'return'; c.rs = FEED_DART.v;
          break;
        }
        const [px, py] = restsHere(s) ? [0, 0] : sway(g.blasts, c.home.x, c.home.y, 0, g.time, c.hw);   // 位置每一拍從 home 重算：加上到現在一共被水帶開多少（水平靜就是 0）
        const nx = c.home.x + px + Math.sin(g.time * 1.3 + c.ph) * c.home.r, ny = Math.max(topY(c), c.home.y + py + Math.sin(g.time * 2.1 + c.ph * 2) * c.home.r * 0.5);   // 晃動時身體也不超出水面
        if (!solidAt(g.seed, nx, ny, ...terrainBox(c))) { c.x = nx; c.y = ny; }
      }
      if (tick && s.prey) tryHunt(g, c, s);
      break;
    }
    case 'cruise': {
      if (c.patrol) { stepPatrol(g, c, s, dt); if (tick && s.prey) tryHunt(g, c, s); break; }   // 沿著礁石來回的
      const cr = c.cruise!, wob = Math.sin(g.time * cr.wf + c.ph) * cr.amp, y0 = c.y;
      c.vx = cr.vx;
      if (tryMove(g, c, c.x + cr.vx * dt, cr.by + wob, dt)) { if (Math.abs(c.y - (cr.by + wob)) > 0.01) cr.by += c.y - y0; }
      else cr.vx = -cr.vx;   // 繞不過去就掉頭
      if (g.seed < 0) {   // 岸潛的斜坡：前面的水容不下牠常出現的深度、或放不下牠的身體，就掉頭往深處游
        const dl = depthBand(g, s)[0], need = Math.max(dl + terrainBox(c)[1] + SHORE_TURN.pad, SURFACE_Y + bodyRoom(c));
        const here = sandY(g.seed, c.x), ahead = sandY(g.seed, c.x + Math.sign(cr.vx) * SHORE_TURN.ahead);
        if (ahead < here && ahead < need) cr.vx = -cr.vx;
        if (c.y < dl) cr.by += SHORE_TURN.sink * dt;   // 已經比常出現的深度淺：慢慢游回去
      }
      if (s.breaches) {   // 大型鯨：時間到了、不在一輪換氣的中間、離上一次跳夠久才跳
        if (c.t > 0) c.t -= dt; else if (c.lcd! <= 0 && c.left === undefined && leapOnTimer(g, c, dt)) break;
      } else if (s.leapEvery && (c.lcd = (c.lcd ?? rnd() * s.leapEvery[1]) - dt) <= 0 && leapOnTimer(g, c, dt)) break;   // 會自己跳的：時間到就去跳
      if (tick && s.prey) { seekPrey(g, c, s); tryHunt(g, c, s); }
      if (tick && s.curious) {   // 好奇：附近有人就游過去繞
        const d = divers.find(q => Math.abs(q.x - c.x) < CURIOUS.dx && Math.abs(q.y - c.y) < CURIOUS.dy);
        if (d) { if (Math.abs(d.x - c.x) > CURIOUS.near) cr.vx = Math.sign(d.x - c.x) * Math.abs(cr.vx); cr.by += clamp(d.y - CURIOUS.below - cr.by, -CURIOUS.dy1, CURIOUS.dy1); }
      }
      if (tick && (s.client || s.ride)) {
        if (c.ccd > 0) c.ccd -= HUNT_EVERY;
        else if (s.client) {   // 經過清潔站：游過去讓清潔魚清一下
          const k = g.cr.find(q => SPECIES[q.sp].cleaner && (s.client === true || SPECIES[q.sp].cleaner === 'fish') && !q.dead && q.st !== 'hide' && Math.hypot(q.x - c.x, q.y - c.y) < CLEAN_R);
          if (k) { c.st = 'clean'; c.t = -1; c.tx = k.x + (c.x < k.x ? -1 : 1) * (c.hw + CLEAN_GAP); c.ty = k.y - Math.min(c.hh, BODY_CAP.belly); }
        } else {               // 䲟魚：附近有宿主就貼上去
          const h = g.cr.find(q => s.ride!.includes(SPECIES[q.sp].key) && !q.dead && Math.hypot(q.x - c.x, q.y - c.y) < RIDE_R);
          if (h) { c.st = 'ride'; c.target = h.id; }
        }
      }
      break;
    }
    case 'flee':
      if (!tryMove(g, c, c.x + c.vx * dt, c.y + c.vy * dt, dt)) c.vx = -c.vx;
      if ((c.t -= dt) <= 0) calm(g, c);
      break;
    case 'return': {
      const dx = c.tx - c.x, dy = c.ty - c.y, m = Math.hypot(dx, dy);
      if (m < ARRIVE_R) { if (!carried(g, c, s, dt)) settle(g, c, c.tx, c.ty); break; }   // 水還在把牠帶走：先不算到了
      c.vx = dx / m * c.rs; c.vy = dy / m * c.rs;
      if (!denMove(g, c, s, c.x + c.vx * dt, c.y + c.vy * dt, dt)) settle(g, c, c.x, c.y);   // 被擋住回不去，就在這裡停下
      break;
    }
    case 'hide':
      if (s.shy && s.shy.into === 'hide' && diverNear(divers, c.x, c.y, s.shy.r)) c.t = Math.max(c.t, 2);   // 人還在就不出來
      if ((c.t -= dt) <= 0) {
        if (s.move === 'still') c.st = c.asleep ? 'sleep' : 'idle';
        else if (c.home) { c.tx = c.home.x; c.ty = c.home.y; c.st = 'return'; c.rs = CALM_SPEED; }   // 從遮蔽物出來，游回原位
        else calm(g, c);
      }
      break;
    case 'dive': {   // 游向遮蔽物（goHide 訂的目標）；到了、或碰到礁石和海床，就躲在那裡
      const dx = c.tx - c.x, dy = c.ty - c.y, m = Math.hypot(dx, dy) || 1, step = HIDE_V * dt;
      const nx = c.x + dx / m * Math.min(step, m), ny = c.y + dy / m * Math.min(step, m);
      if (Math.abs(dx) > VX_STILL) c.vx = Math.sign(dx) * 2 * VX_STILL;   // 只為了讓圖朝游的方向
      if (m <= step * 1.01 || ny >= groundY(g.seed, nx) - HIDE_FLOOR || solidAt(g.seed, nx, ny, ...terrainBox(c))) c.st = 'hide';
      else { c.x = nx; c.y = ny; }
      break;
    }
    case 'hunt': stepHunt(g, c, s, dt); break;
    case 'warn':   // 停住發抖；時間到就朝鎖定的位置衝
      if ((c.t -= dt) <= 0) {
        const A = s.attack!, dx = c.tx - c.x, dy = c.ty - c.y, m = Math.hypot(dx, dy) || 1;
        c.vx = dx / m * A.speed; c.vy = dy / m * A.speed; c.st = 'charge'; c.t = A.dur;
      }
      break;
    case 'charge': {
      const A = s.attack!, d = g.divers.get(c.who), nx = c.x + c.vx * dt, ny = clamp(c.y + c.vy * dt, topY(c), bottomY(g.seed) - BITE_PAD);
      c.t -= dt;
      if (solidAt(g.seed, nx, ny, ...terrainBox(c))) c.t = 0; else { c.x = nx; c.y = ny; }   // 撞到地形就停
      if (d && !c.bit && Math.abs(d.x - c.x) < c.hw + BITE_PAD && Math.abs(d.y - c.y) < c.hh + BITE_PAD) { c.bit = true; d.rt = 0; hurt(g, d, A.cost, A.text, STUN_T); }
      if (c.t <= 0 || c.bit) startFlee(g, c, c.vx >= 0 ? 1 : -1, REACT_V.flee);
      break;
    }
    case 'surface': case 'leap': stepTrip(g, c, dt); break;   // 上水面換氣、跳出水面：沿著路線走（surfacing.ts）
    case 'clean': {   // t < 0：正在游向清潔站；t > 0：停著讓牠清
      if (c.t < 0) {
        const dx = c.tx - c.x, dy = c.ty - c.y, m = Math.hypot(dx, dy);
        c.vx = dx / (m || 1) * CLEAN_V; c.vy = dy / (m || 1) * CLEAN_V;
        if (m < CLEAN_NEAR || !tryMove(g, c, c.x + c.vx * dt, c.y + c.vy * dt, dt)) c.t = randIn(CLEAN_T);
      } else if ((c.t -= dt) <= 0) { c.ccd = CLEAN_CD; calm(g, c); }
      break;
    }
    case 'ride': {    // 貼在宿主肚子下
      const h = g.cr.find(q => q.id === c.target);
      if (!h || h.dead || h.st === 'hide') { c.ccd = 2; calm(g, c); break; }
      const tx = h.x + Math.sin(c.ph) * h.hw * RIDE_AT, ty = Math.max(Math.min(h.y + Math.min(h.hh, BODY_CAP.ride) + RIDE_GAP, bottomY(g.seed) - 2 * SEA_FLOOR_GAP), topY(c) - RIDE_GAP), m = Math.hypot(tx - c.x, ty - c.y);
      c.vx = h.vx || (h.cruise ? h.cruise.vx : 0);
      if (m > RIDE_NEAR) { c.vx = (tx - c.x) / m * RIDE_V; if (!tryMove(g, c, c.x + c.vx * dt, c.y + (ty - c.y) / m * RIDE_V * dt, dt)) { c.ccd = 3; calm(g, c); } }   // 還沒貼上：快速游過去
      else if (!solidAt(g.seed, tx, ty, ...terrainBox(c))) { c.x = tx; c.y = ty; }   // 宿主貼著礁石時不跟進石頭裡
      break;
    }
    case 'school': break;   // 由 boids.ts 處理
  }
}

/* ---------- 每一拍 ---------- */
export function stepCreatures(g: Game, dt: number): void {
  const divers = [...g.divers.values()], coach = g.coach;
  g.huntAcc += dt;
  const tick = g.huntAcc >= HUNT_EVERY;   // 捕食每 0.25 秒看一次
  if (tick) g.huntAcc = 0;
  const active: Creature[] = [];
  for (const c of g.cr) {
    let near = false, keep = Math.abs(c.x - coach.x) - c.vw < FREE_R;   // 距離都從圖的邊緣量（規格 8.3「大型生物」）
    for (const d of divers) { const ax = Math.abs(c.x - d.x) - c.vw; if (ax < ACTIVE_R) near = true; if (ax < FREE_R) keep = true; }
    if (!keep) {                                                             // 離所有人都太遠：釋放
      c.dead = true;
      if (c.cell !== undefined) {   // 牠那一格也離所有人都很遠：標回「還沒生成」，有人再靠近會重新長一批
        const cx = c.cell * CELL; let far = Math.abs(cx - coach.x) > FREE_R;
        for (const d of divers) if (Math.abs(cx - d.x) <= FREE_R) far = false;
        if (far) { g.spawned.delete(c.cell); if (c.lmz !== undefined) g.lmDone.delete(c.lmz); }
      }
      continue;
    }
    if (near || c.st === 'warn' || c.st === 'charge' || c.st === 'leap') active.push(c);   // 沒人在附近的不計算；正在跳的要跳完（落水的時間起跳時就定了，不能停在半空）
  }
  if (g.blasts.length) startle(g, active, dt);
  stepSchools(g, active, divers, dt);
  for (const c of active) {
    const s = SPECIES[c.sp], faced = facing(c);
    useRng(c);   // 牠的決定只用牠自己的亂數
    countBreach(c, s, dt);
    if (s.breath && (c.air -= dt) <= 0 && (c.st === 'idle' || c.st === 'cruise' || c.st === 'school')) {   // 憋不住了：上水面換氣
      c.air = beginBreath(g, c) ? s.breath[1] : LEAP_RETRY;   // 路線走不通就過一下再試
    }
    if (c.st === 'school') { if (tick && s.prey && c.panic <= 0) tryHunt(g, c, s); }
    else stepOne(g, c, s, dt, divers, tick);
    if (g.blasts.length) drift(g, c, s, dt);
    if (g.current) carry(g, c, dt);
    c.way = wayOf(g, c, s);
    c.turn = followTurn(c.turn, s, s.looks[c.look], faced, facing(c), c.x, c.y, 0, g.time);
  }
  useRng(null);
  g.inks = g.inks.filter(k => g.time - k.born < INK_KEEP);
  g.cr = g.cr.filter(c => !c.dead);
}
