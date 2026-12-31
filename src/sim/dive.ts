// 潛水流程：船上入水 → 海底 → 打浮力袋上升 → 5 米安全停留 → 上升出水 → 水面等船。以及跟隨教練的罰則、結算。
import {
  BOTTOM_T, AIR_START, AIR_MID, AIR_END, DEPLOY_T, STOP_DEPTH, STOP_T, SURF_T, ASCENT_SPEED, SURFACE_Y, ENTRY_T,
  GATHER_GAP, GATHER_WARN, GATHER_T, RING_M, RING_FINE, MID_FINE, MUSTER_MAX, FREE_GRACE, BOARD_M, PXM,
  SHORE_TURN_AIR, SHORE_GO_T, SHORE_BACK_T, COACH_SPEED,
  COLORS, LOOKS, COACH_HW, LAVENDER, COACH_START_Y, BOAT_X, DECK_Y, DECK_LINE, ENTRY_LAND, ENTRY_GAP, ENTRY_WAIT, COACH_DESCENT, SHORE_LINE, GATHER_AIR, WATER_Y,
} from '../rules.js';
import { walkY, coachY, coachTargetY, sandY, solidTop, isLavender, solidAt, shoreStopX, shoreExitX } from '../terrain.js';
import { randIn, r1, hash, clamp } from '../util.js';
import { Game, Diver, PH, Player, Result } from './types.js';
import { coachDist, coachGo, chasing, mustering, hurry } from './coach.js';
import { auto } from './follow.js';
import { carryCoach, rideCurrent, leaveRoof } from './ride.js';
import { dropFin } from './fin.js';
import { dropBelt } from './belt.js';
import { feedArrivals } from './spawn.js';
import { walkIn, walkInX, coachWalkIn, coachWalkInY } from './shorewalk.js';

/** 船潛：第 i 個人站在甲板上的位置（岸潛在沙灘上排隊的位置在 shorewalk.ts） */
export const deckX = (i: number): number => BOAT_X + DECK_LINE.x0 + i * DECK_LINE.gap;

function fine(g: Game, d: Diver, amount: number, why: number): void {
  d.score -= amount; d.log.follow += amount;
  g.ev.push(['f', d.id, r1(d.x), r1(d.y), amount, why]);
}

/** 剛被教練放開（幾秒內不罰圈外：一串人的尾巴離教練比圈圈遠） */
const justFreed = (g: Game, d: Diver): boolean => g.time - (d.freed ?? -99) < FREE_GRACE;
/** 岸潛回程的氣瓶：130 bar 回頭，照計畫 SHORE_BACK_T 秒後剩 50；超過時間還沒上岸就照同樣的速度繼續掉 */
const shoreAir = (et: number): number => Math.max(0, SHORE_TURN_AIR - (SHORE_TURN_AIR - AIR_END) * et / SHORE_BACK_T);
/** 船潛：從甲板上第 i 個位置往前跨一步、落進水裡，落到 landY 這麼深；身體碰到水面的那一下濺起水花。t：跨出去幾秒了（負的是還在等）；boat：不是原本那艘的話，船往右多少 */
function stride(g: Game, who: string, p: { x: number; y: number }, i: number, t: number, landY: number, boat = 0): void {
  const x0 = deckX(i) + boat, u = Math.min(1, Math.max(0, t) / ENTRY_T), land = BOAT_X + ENTRY_LAND.x0 + i * ENTRY_LAND.gap + boat, was = p.y;
  p.x = x0 + (land - x0) * u;
  p.y = DECK_Y + (landY - DECK_Y) * u * u - Math.sin(u * Math.PI) * ENTRY_LAND.hop;
  if (was < WATER_Y && p.y >= WATER_Y) g.ev.push(['s', who, r1(p.x), WATER_Y]);
}
/** 教練站在甲板上的第幾個位置：排在所有潛水員前面、最靠船邊，落水的地方也最遠，讓出後面的人要跳的位置 */
export const COACH_PLACE = COLORS.length;
/** 船潛：教練先跨步入水（一開局就跨），落水後才轉向這一局帶隊的方向 */
function stepCoachStride(g: Game): void {
  const c = g.coach;
  stride(g, 'coach', c, COACH_PLACE, g.pt, COACH_START_Y);
  c.dir = g.pt < ENTRY_T ? 1 : g.way;
}
/** 入水。船潛：站在甲板上輪到自己才跨步，落水後才能操作；岸潛：從沙灘走進水裡、穿好蛙鞋、游到水深約 2 公尺才能操作 */
export function stepEntry(g: Game, d: Diver, i: number, dt: number): void {
  if (d.lock <= 0) return;
  d.lock -= dt;
  if (g.seed < 0) {
    const w = walkIn(g.seed, i), was = d.x;
    d.x = walkInX(w, w.T - d.lock); d.y = walkY(g.seed, d.x) - SHORE_LINE.up; d.face = 1;   // 一路貼著沙地：走的時候腳踩在沙上，游的時候離沙地半公尺
    if (was < w.swim && d.x >= w.swim) g.ev.push(['s', d.id, r1(d.x), WATER_Y]);   // 穿好蛙鞋、趴下去開始游的那一下
    return;
  }
  const was = d.y;
  stride(g, d.id, d, i, ENTRY_T - d.lock, SURFACE_Y + ENTRY_LAND.y, d.boat ? g.boat?.x : 0);
  if (was < WATER_Y && d.y >= WATER_Y) { dropFin(g, d); dropBelt(g, d); }
}

/** 岸潛：教練帶頭走進水裡，跟潛水員同一套走法；開始游之後浮在水面下一點，游到大家前面等 */
function stepCoachWalkIn(g: Game): void {
  const c = g.coach, w = coachWalkIn(g.seed), was = c.x;
  c.x = walkInX(w, g.pt); c.y = coachWalkInY(g.seed, c.x);
  if (was < w.swim && c.x >= w.swim) g.ev.push(['s', 'coach', r1(c.x), WATER_Y]);
}

/** 安全停留停在多深：5 公尺。東嶼坪的珊瑚頂比 5 公尺還淺的地方，停在珊瑚上面一點 */
function stopY(g: Game): number {
  if (!isLavender(g.seed)) return STOP_DEPTH;
  let top = Infinity; for (const k of [-1, -0.5, 0, 0.5, 1]) top = Math.min(top, solidTop(g.seed, g.coach.x + k * COACH_HW));
  return Math.max(SURFACE_Y, Math.min(STOP_DEPTH, top - LAVENDER.head));
}
export function stepDive(g: Game, dt: number): void {
  const c = g.coach;
  if (g.ph === PH.ENTRY) {   // 教練先入水、下到海底；到了海底才開始算海底時間
    g.pt += dt;
    if (g.seed < 0) { stepCoachWalkIn(g); if ([...g.divers.values()].every(d => d.lock <= 0 || d.late)) g.ph = PH.BOTTOM; }   // 岸潛：等大家都可以操作了，途中才來的不等（教練比第一個潛水員早到）
    else if (g.pt - dt < ENTRY_T) stepCoachStride(g);
    else if (g.current) {   // 放流：一邊下潛一邊被帶著漂，會漂到有礁石的地方，停在礁石上面
      rideCurrent(g, coachTargetY(g.seed, c.x, g.way, c.y, true), dt, COACH_DESCENT);
      if (c.y >= coachTargetY(g.seed, c.x, g.way, c.y, true) - PXM / 10) g.ph = PH.BOTTOM;
    } else { c.y = Math.min(coachY(g.seed, c.x), c.y + COACH_DESCENT * dt); if (c.y >= coachY(g.seed, c.x)) g.ph = PH.BOTTOM; }
  } else if (g.ph === PH.BOTTOM) {
    // 不定時集合：搖鈴 → 10 秒後開始 → 集合 3 秒
    if (chasing(g.coach)) { if (g.gw > 0 || g.ga > 0) { g.gw = 0; g.ga = 0; g.gt = randIn(GATHER_GAP); } }   // 教練在追人：不集合，正在搖的取消、重新計時
    else if (g.gw > 0) { g.gw -= dt; if (g.gw <= 0) { g.gw = 0; g.ga = GATHER_T; } }
    else if (g.ga > 0) { g.ga -= dt; if (g.ga <= 0) { g.ga = 0; g.gt = randIn(GATHER_GAP); } }
    else if (g.air > AIR_MID + GATHER_AIR && !hurry(g, GATHER_WARN + GATHER_T)) { g.gt -= dt; if (g.gt <= 0) g.gw = GATHER_WARN; }
    g.tl -= dt;
    g.air = Math.max(0, AIR_MID + (AIR_START - AIR_MID) * g.tl / BOTTOM_T);   // 等教練把人抓齊的時候（tl 小於 0）照樣繼續掉
    if (g.seed < 0) g.air = SHORE_TURN_AIR + (AIR_START - SHORE_TURN_AIR) * Math.max(g.tl, 0) / SHORE_GO_T;
    if (g.tl <= 0 && g.seed < 0) {   // 岸潛 130 bar：教練回頭，沿原路慢慢游回岸邊（不罰、不做安全停留、不打浮力袋）
      g.tl = 0; g.gw = 0; g.ga = 0; g.ph = PH.DEPLOY; g.et = 0; g.dp = 1; g.turned = true;
      c.dir = -1; c.tgt = 0; g.tx0 = c.x; g.ev.push(['n', 0, r1(c.x), r1(c.y)]);
    } else if (g.tl <= 0 && g.tl > -MUSTER_MAX && mustering(g)) {   // 100 bar 但有人離太遠：等教練把全隊抓到一起再打浮力袋（最多等 MUSTER_MAX 秒）
    } else if (g.tl <= 0) {   // 100 bar：不在圈內的罰一次，然後教練打浮力袋
      g.airD = g.air; g.tl = 0; g.ph = PH.DEPLOY; g.et = 0; g.dp = 0;
      g.t2 = DEPLOY_T + Math.max(0, c.y - STOP_DEPTH) / ASCENT_SPEED + STOP_T + (STOP_DEPTH - SURFACE_Y) / ASCENT_SPEED;
      for (const d of g.divers.values()) if (coachDist(c, d) / PXM > RING_M && !justFreed(g, d) && !auto(d)) fine(g, d, MID_FINE, 0);
    }
  } else {
    g.et += dt;
    if (g.current) carryCoach(g, dt);   // 放流：打浮力袋、上升、安全停留、等船，整隊一直往前漂；船開到教練浮上來的地方接人
    const used = (AIR_MID - AIR_END) * Math.min(g.et, g.t2) / g.t2;   // 船潛：打浮力袋到出水面用掉 50 bar，從打浮力袋那一刻的氣瓶接著扣
    g.air = Math.max(0, (g.airD ?? AIR_MID) - used);
    if (g.seed < 0) {   // 岸潛的回岸：游到 5 公尺處 → 安全停留 → 游到岸邊 → 走上岸
      const swim = (toX: number) => {
        const step = COACH_SPEED * dt, nx = Math.abs(toX - c.x) <= step ? toX : c.x + Math.sign(toX - c.x) * step;
        coachGo(g, c.x + Math.sign(nx - c.x) * 1e6, coachTargetY(g.seed, c.x, -1, c.y), Math.abs(nx - c.x), dt);
        return c.x === toX;
      };
      if (g.ph === PH.DEPLOY) {   // 回程：130 → 50 bar。教練在 coach.ts 照進度表游；50 bar 還沒到岸邊就直接游過去
        g.air = shoreAir(g.et);
        if (g.et >= SHORE_BACK_T && !chasing(c) && swim(shoreExitX(g.seed))) { g.ph = PH.BOAT; g.pt = SURF_T; }   // 到岸邊：等 10 秒讓大家靠過來
      } else { g.air = shoreAir(g.et); if ((g.pt -= dt) <= 0) { g.pt = 0; g.over = true; } }   // 10 秒到：在教練旁邊的一起上岸（結算畫面）
    } else if (g.ph === PH.DEPLOY) {
      if (g.dp < 1) g.dp = Math.min(1, g.dp + dt / DEPLOY_T);   // 先打浮力袋，袋子到水面後才上升
      else if (!leaveRoof(g, ASCENT_SPEED * dt, dt)) { const stop = stopY(g); if (c.y > stop) c.y = Math.max(stop, c.y - ASCENT_SPEED * dt); if (c.y <= stop) { g.ph = PH.STOP; g.pt = STOP_T; feedArrivals(g); } }
    } else if (g.ph === PH.STOP) { c.y += clamp(stopY(g) - c.y, -ASCENT_SPEED * dt, ASCENT_SPEED * dt); if ((g.pt -= dt) <= 0) g.ph = PH.ASCEND; }
    else if (g.ph === PH.ASCEND) { c.y -= ASCENT_SPEED * dt; if (c.y <= SURFACE_Y) { c.y = SURFACE_Y; g.ph = PH.BOAT; g.pt = SURF_T; } }
    else if ((g.pt -= dt) <= 0) { g.pt = 0; g.over = true; }   // 船到了
  }

  if (g.ph === PH.ENTRY) return;   // 入水下潛時不罰
  // 要待在教練圈圈內的時段：集合、打浮力袋、上升、安全停留
  const ringOn = g.ga > 0 || (g.seed >= 0 && g.ph >= PH.DEPLOY && g.ph <= PH.ASCEND);   // 岸潛：游向安全停留點的那一段不用待在圈內
  for (const d of g.divers.values()) {
    const m = coachDist(c, d) / PXM;
    if (ringOn && m > RING_M && !justFreed(g, d) && !auto(d)) { d.far += dt; if (d.far >= 1) { d.far -= 1; fine(g, d, RING_FINE, 1); } } else d.far = 0;
  }
}

export function results(g: Game, roster: Player[]): Result[] {
  const res: Result[] = [];
  for (const d of g.divers.values()) {
    const p = roster.find(q => q.id === d.id) ?? { name: '?', ci: 0, look: LOOKS[0] };
    const dist = coachDist(g.coach, d) / PXM, off = !!d.off, out = !auto(d) && dist > BOARD_M;   // 船到的時候不在教練旁邊：沒上船，0 分。斷線的人一定算有上船（規格 10）
    const L = d.log, top = 27 + hash((g.seed * 101 + 7) | 0) * 2, m = (y: number) => r1(Math.max(0, y) / PXM);
    res.push({ id: d.id, name: p.name, ci: p.ci, look: p.look ?? LOOKS[0], score: d.score, final: out ? 0 : d.score, out, off, dist: r1(dist), dex: [...d.dex], log: {
      seed: g.seed, night: g.night, time: Math.round(g.time - (d.came?.t ?? 0)), maxDepth: m(L.maxY), avgDepth: m(L.t > 0 ? L.sumY / L.t : 0),
      tempTop: r1(top), tempBottom: r1(top - 2 - hash((g.seed * 211 + 3) | 0) * 2), airIn: d.came?.air ?? AIR_START, airOut: Math.round(g.air),
      touched: L.touched, seen: [...L.seen].filter(k => !L.touched[k]), profile: L.prof.slice(Math.floor(d.came?.t ?? 0)),
      nTouch: L.nTouch, earn: L.earn, nCaught: L.nCaught, caught: L.caught, nHurt: L.nHurt, hurt: L.hurt, follow: L.follow, nCoral: L.nCoral, coral: L.coral,
    } });
  }
  res.sort((a, b) => (Number(a.out) - Number(b.out)) || (b.final - a.final));
  return res;
}
