import { BOAT_DAY_P, BOTTOM_T, AIR_START, ENTRY_T, GATHER_GAP, SHORE_ENTRY_T, SHORE_GO_T, SURFACE_Y } from "../rules.js?v=1.0.138";
import { sandY, SHORE_START_X } from "../terrain.js?v=1.0.138";
import { rand, randIn, rnd } from "../util.js?v=1.0.138";
import { PH } from "./types.js?v=1.0.138";
import { stepDive, stepEntry, BOAT_X, DECK_Y, ENTRY_GAP } from "./dive.js?v=1.0.138";
import { stepCoach } from "./coach.js?v=1.0.138";
import { spawnAround } from "./spawn.js?v=1.0.138";
import { stepCreatures } from "./creatures.js?v=1.0.138";
import { stepDiver } from "./touch.js?v=1.0.138";
function newDiver(id, i, seed = 1) {
  const shore = seed < 0, sx = -34 - i * 9;
  return {
    id,
    x: shore ? sx : BOAT_X - 26 + i * 9,
    y: shore ? sandY(seed, sx) - 5 : DECK_Y,
    face: 1,
    score: 0,
    ch: 0,
    rt: 0,
    rl: 0,
    hit: false,
    pk: 0,
    stun: 0,
    cc: 0,
    ck: false,
    lock: (shore ? SHORE_ENTRY_T : ENTRY_T) + 0.8 + i * ENTRY_GAP,
    far: 0,
    dpv: 0,
    dpvN: 0,
    dex: /* @__PURE__ */ new Set(),
    log: { maxY: 0, sumY: 0, t: 0, prof: [], seen: /* @__PURE__ */ new Set(), touched: {}, nTouch: 0, earn: 0, nCaught: 0, caught: 0, nHurt: 0, hurt: 0, follow: 0, nCoral: 0, coral: 0 },
    inp: { dx: 0, dy: 0, k: 0 }
  };
}
function rollDive() {
  const r = rnd();
  if (r < BOAT_DAY_P) return { shore: false, night: false };
  const rest = [{ shore: false, night: true }, { shore: true, night: false }, { shore: true, night: true }];
  return rest[Math.min(2, Math.floor((r - BOAT_DAY_P) / (1 - BOAT_DAY_P) * 3))];
}
const randomWay = () => rnd() < 0.5 ? -1 : 1;
function newGame(players, seed0, night0, way0) {
  const roll = rollDive();
  const seed = seed0 ?? (1 + Math.floor(rnd() * 9e4)) * (roll.shore ? -1 : 1), night = night0 ?? (seed0 === void 0 && roll.night);
  const shore = seed < 0, way = shore ? 1 : way0 ?? (seed0 === void 0 ? randomWay() : 1);
  const g = {
    seed,
    night,
    way,
    time: 0,
    ph: PH.ENTRY,
    tl: seed < 0 ? SHORE_GO_T : BOTTOM_T,
    air: AIR_START,
    pt: 0,
    et: 0,
    t2: 1,
    dp: 0,
    gt: randIn(GATHER_GAP),
    gw: 0,
    ga: 0,
    over: false,
    coach: { x: shore ? SHORE_START_X + 20 : 0, y: shore ? SURFACE_Y + 2 : 12, st: 0, dir: way, timer: rand(3, 5), stop: 0, gap: 2, tgt: 0, tt: 0, dpv: 0 },
    divers: /* @__PURE__ */ new Map(),
    cr: [],
    spawned: /* @__PURE__ */ new Set([-1, 0]),
    lmDone: /* @__PURE__ */ new Set(),
    cid: 1,
    ev: [],
    inks: [],
    huntAcc: 0,
    dpvN: 0,
    noSpawn: false
  };
  players.forEach((p, i) => g.divers.set(p.id, newDiver(p.id, i, seed)));
  return g;
}
function stepGame(g, dt) {
  if (g.over) return;
  g.time += dt;
  stepDive(g, dt);
  stepCoach(g, dt);
  spawnAround(g);
  stepCreatures(g, dt);
  let i = 0;
  for (const d of g.divers.values()) {
    stepEntry(g, d, i++, dt);
    stepDiver(g, d, dt);
  }
}
export {
  newDiver,
  newGame,
  randomWay,
  stepGame
};
//# sourceMappingURL=game.js.map
