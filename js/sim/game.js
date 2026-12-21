import { BOTTOM_T, AIR_START, ENTRY_T, GATHER_GAP } from "../rules.js?v=3f9875065a";
import { rand, randIn } from "../util.js?v=3f9875065a";
import { PH } from "./types.js?v=3f9875065a";
import { stepDive, stepEntry, BOAT_X, DECK_Y, ENTRY_GAP } from "./dive.js?v=3f9875065a";
import { stepCoach } from "./coach.js?v=3f9875065a";
import { spawnAround } from "./spawn.js?v=3f9875065a";
import { stepCreatures } from "./creatures.js?v=3f9875065a";
import { stepDiver } from "./touch.js?v=3f9875065a";
function newDiver(id, i) {
  return {
    id,
    x: BOAT_X - 26 + i * 9,
    y: DECK_Y,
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
    lock: ENTRY_T + 0.8 + i * ENTRY_GAP,
    far: 0,
    uns: 0,
    dpv: 0,
    dpvN: 0,
    dex: /* @__PURE__ */ new Set(),
    log: { maxY: 0, sumY: 0, t: 0, prof: [], seen: /* @__PURE__ */ new Set(), touched: {}, nTouch: 0, earn: 0, nCaught: 0, caught: 0, nHurt: 0, hurt: 0, follow: 0, nCoral: 0, coral: 0 },
    inp: { dx: 0, dy: 0, k: 0 }
  };
}
function newGame(players, seed = 1 + Math.floor(Math.random() * 9e4)) {
  const g = {
    seed,
    time: 0,
    ph: PH.ENTRY,
    tl: BOTTOM_T,
    air: AIR_START,
    pt: 0,
    et: 0,
    t2: 1,
    dp: 0,
    gt: randIn(GATHER_GAP),
    gw: 0,
    ga: 0,
    over: false,
    coach: { x: 0, y: 12, st: 0, timer: rand(3, 5), stop: 0, gap: 2, tgt: 0, tt: 0, dpv: 0 },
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
  players.forEach((p, i) => g.divers.set(p.id, newDiver(p.id, i)));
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
  stepGame
};
//# sourceMappingURL=game.js.map
