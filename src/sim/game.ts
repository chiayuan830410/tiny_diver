// 一局遊戲：建立、每一拍照順序跑各個部分。
import { BOTTOM_T, AIR_START, ENTRY_T, GATHER_GAP, SHORE_ENTRY_T, SHORE_GO_T, SURFACE_Y } from '../rules.js';
import { sandY, SHORE_START_X } from '../terrain.js';
import { rand, randIn } from '../util.js';
import { Game, Diver, Player, PH } from './types.js';
import { stepDive, stepEntry, BOAT_X, DECK_Y, ENTRY_GAP } from './dive.js';
import { stepCoach } from './coach.js';
import { spawnAround } from './spawn.js';
import { stepCreatures } from './creatures.js';
import { stepDiver } from './touch.js';

export function newDiver(id: string, i: number, seed = 1): Diver {
  const shore = seed < 0, sx = -34 - i * 9;   // 岸潛：排在沙灘上
  return {
    id, x: shore ? sx : BOAT_X - 26 + i * 9, y: shore ? sandY(seed, sx) - 5 : DECK_Y, face: 1, score: 0, ch: 0, rt: 0, rl: 0, hit: false, pk: 0, stun: 0, cc: 0, ck: false,
    lock: (shore ? SHORE_ENTRY_T : ENTRY_T) + 0.8 + i * ENTRY_GAP, far: 0, uns: 0, dpv: 0, dpvN: 0, dex: new Set(),
    log: { maxY: 0, sumY: 0, t: 0, prof: [], seen: new Set(), touched: {}, nTouch: 0, earn: 0, nCaught: 0, caught: 0, nHurt: 0, hurt: 0, follow: 0, nCoral: 0, coral: 0 },
    inp: { dx: 0, dy: 0, k: 0 },
  };
}

/** seed 是正數 = 船潛、負數 = 岸潛；沒指定就各一半機率 */
export function newGame(players: Player[], seed0?: number, night0?: boolean): Game {
  // 沒指定就隨機：船潛／岸潛各一半，白天／夜潛各一半。指定了種子但沒指定日夜的當白天（測試用）
  const seed = seed0 ?? (1 + Math.floor(Math.random() * 90000)) * (Math.random() < 0.5 ? -1 : 1), night = night0 ?? (seed0 === undefined && Math.random() < 0.5);
  const shore = seed < 0;
  const g: Game = {
    seed, night, time: 0, ph: PH.ENTRY, tl: seed < 0 ? SHORE_GO_T : BOTTOM_T, air: AIR_START, pt: 0, et: 0, t2: 1, dp: 0,
    gt: randIn(GATHER_GAP), gw: 0, ga: 0, over: false,
    coach: { x: shore ? SHORE_START_X + 20 : 0, y: shore ? SURFACE_Y + 2 : 12, st: 0, dir: 1, timer: rand(3, 5), stop: 0, gap: 2, tgt: 0, tt: 0, dpv: 0 },
    divers: new Map(), cr: [], spawned: new Set([-1, 0]), lmDone: new Set(), cid: 1, ev: [], inks: [], huntAcc: 0, dpvN: 0, noSpawn: false,
  };
  players.forEach((p, i) => g.divers.set(p.id, newDiver(p.id, i, seed)));
  return g;
}

export function stepGame(g: Game, dt: number): void {
  if (g.over) return;
  g.time += dt;
  stepDive(g, dt);          // 潛水流程、集合、跟隨罰則
  stepCoach(g, dt);         // 教練移動和回頭
  spawnAround(g);           // 生成生物
  stepCreatures(g, dt);     // 生物行為
  let i = 0;
  for (const d of g.divers.values()) { stepEntry(g, d, i++, dt); stepDiver(g, d, dt); }
}
