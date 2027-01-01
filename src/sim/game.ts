// 一局遊戲：建立、每一拍照順序跑各個部分。
import { BOAT_DAY_P, BOTTOM_T, AIR_START, ENTRY_T, GATHER_GAP, SHORE_GO_T, DECK_Y, ENTRY_GAP, ENTRY_WAIT, SHORE_LINE, SHILANG, BADAI, LAVENDER, NETCAGE } from '../rules.js';
import { walkY } from '../terrain.js';
import { rand, randIn, rnd } from '../util.js';
import { Game, Diver, Player, PH } from './types.js';
import { stepDive, stepEntry, deckX, COACH_PLACE } from './dive.js';
import { walkIn, coachWalkIn, coachWalkInY } from './shorewalk.js';
import { stepCoach, pushCoach } from './coach.js';
import { spawnAround } from './spawn.js';
import { stepCreatures } from './creatures.js';
import { stepDiver } from './touch.js';
import { stepLateBoat } from './late.js';
import { stepFollow } from './follow.js';
import { rollFin, stepFin } from './fin.js';
import { rollBelt, stepBelt } from './belt.js';
import { rollMask } from './mask.js';
import { rollCurrent } from './current.js';

export function newDiver(id: string, i: number, seed = 1): Diver {
  const walk = seed < 0 ? walkIn(seed, i) : undefined;   // 岸潛：排在沙灘上
  return {
    id, x: walk ? walk.x0 : deckX(i), y: walk ? walkY(seed, walk.x0) - SHORE_LINE.up : DECK_Y, face: 1, score: 0, ch: 0, rt: 0, rl: 0, hit: false, pk: 0, stun: 0, cc: 0, ck: false,
    lock: (walk ? walk.T : ENTRY_T) + ENTRY_WAIT + i * ENTRY_GAP, far: 0, dpv: 0, dpvN: 0, dex: new Set(),
    log: { maxY: 0, sumY: 0, t: 0, prof: [], seen: new Set(), touched: {}, nTouch: 0, earn: 0, nCaught: 0, caught: 0, nHurt: 0, hurt: 0, follow: 0, nCoral: 0, coral: 0 },
    inp: { dx: 0, dy: 0, k: 0 },
  };
}

/** 隨機決定這一局是哪一種潛水：白天船潛 BOAT_DAY_P，其餘三種平分剩下的 */
function rollDive(): { shore: boolean; night: boolean } {
  const r = rnd();
  if (r < BOAT_DAY_P) return { shore: false, night: false };
  const rest = [{ shore: false, night: true }, { shore: true, night: false }, { shore: true, night: true }];
  return rest[Math.min(2, Math.floor((r - BOAT_DAY_P) / (1 - BOAT_DAY_P) * 3))];
}

/** 船潛：教練往左還是往右帶，各一半 */
export const randomWay = (): number => (rnd() < 0.5 ? -1 : 1);

/** 沒指定時的種子。岸潛有 SHILANG.chance 的機會是綠島石朗（規格 3b），船潛有 BADAI.chance 的機會是蘭嶼八代灣沈船、LAVENDER.chance 的機會是澎湖東嶼坪、NETCAGE.chance 的機會是小琉球箱網（規格 3a） */
function rollSeed(shore: boolean): number {
  const n = 1 + Math.floor(rnd() * 90000);
  let r = rnd();
  if (shore) return -(r < SHILANG.chance ? SHILANG.seed + n : n);
  return ([BADAI, LAVENDER, NETCAGE].find(s => (r -= s.chance) < 0)?.seed ?? 0) + n;
}
/** seed 是正數 = 船潛、負數 = 岸潛（-SHILANG.seed 以外的是綠島石朗、BADAI.seed 以外的是八代灣沈船、LAVENDER.seed 以外的是東嶼坪、NETCAGE.seed 以外的是小琉球箱網）；沒指定種子就照 rollDive 隨機。指定了種子但沒指定日夜的當白天、沒指定方向的往右（測試用）。
    way0：教練往哪邊帶（1 = 右、-1 = 左），只有船潛有用；岸潛一定往外海（右） */
export function newGame(players: Player[], seed0?: number, night0?: boolean, way0?: number): Game {
  const roll = rollDive();
  const seed = seed0 ?? rollSeed(roll.shore), night = night0 ?? (seed0 === undefined && roll.night);
  const shore = seed < 0, way = shore ? 1 : way0 ?? (seed0 === undefined ? randomWay() : 1);
  const coachX = shore ? coachWalkIn(seed).x0 : deckX(COACH_PLACE);   // 教練排在最前面：岸潛在沙灘上，船潛在甲板上
  const g: Game = {
    seed, night, way, time: 0, ph: PH.ENTRY, tl: seed < 0 ? SHORE_GO_T : BOTTOM_T, air: AIR_START, pt: 0, et: 0, t2: 1, dp: 0,
    gt: randIn(GATHER_GAP), gw: 0, ga: 0, over: false,
    coach: { x: coachX, y: shore ? coachWalkInY(seed, coachX) : DECK_Y, st: 0, dir: 1, timer: rand(3, 5), stop: 0, gap: 2, tgt: 0, tt: 0, dpv: 0 },
    divers: new Map(), cr: [], spawned: new Set([-1, 0]), lmDone: new Set(), cid: 1, ev: [], inks: [], blasts: [], huntAcc: 0, dpvN: 0, noSpawn: false, picked: new Set(),
  };
  const ids = players.map(p => p.id);
  g.fin = rollFin(seed, night, ids); g.belt = rollBelt(seed, night, ids); g.current = rollCurrent(seed, night, way);
  players.forEach((p, i) => g.divers.set(p.id, { ...newDiver(p.id, i, seed), mask: rollMask(seed, night, i) }));
  return g;
}

export function stepGame(g: Game, dt: number): void {
  if (g.over) return;
  g.time += dt;
  if (g.blasts.length) g.blasts = g.blasts.filter(b => g.time - dt < b.until);   // 水已經平靜的拿掉
  stepDive(g, dt);          // 潛水流程、集合、跟隨罰則
  stepCoach(g, dt);         // 教練移動和回頭
  pushCoach(g, dt);         // 教練被落水的水流帶著走
  stepLateBoat(g, dt);      // 載途中才來的人的船
  stepFollow(g, dt);        // 斷線的人跟著教練、途中才來的游去會合
  spawnAround(g);           // 生成生物
  stepCreatures(g, dt);     // 生物行為
  let i = 0;
  for (const d of g.divers.values()) { stepEntry(g, d, i++, dt); stepDiver(g, d, dt); }
  stepFin(g, dt);           // 掉的蛙鞋：往下沉、交給他（撿起來在 touch.ts）
  stepBelt(g, dt);          // 掉的配重帶，同上
}
