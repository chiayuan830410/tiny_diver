import {
  BOTTOM_T,
  AIR_START,
  AIR_MID,
  AIR_END,
  DEPLOY_T,
  STOP_DEPTH,
  STOP_T,
  SURF_T,
  ASCENT_SPEED,
  SURFACE_Y,
  ENTRY_T,
  GATHER_GAP,
  GATHER_WARN,
  GATHER_T,
  RING_M,
  RING_FINE,
  MID_FINE,
  FAR_M,
  FAR_FINE,
  BOARD_M,
  PXM,
  SHORE_ENTRY_T,
  SHORE_OUT_T,
  COACH_SPEED
} from "../rules.js?v=880cbff6b3";
import { coachY, coachTargetY, sandY, solidAt, SHORE_START_X, SHORE_STOP_X, SHORE_EXIT_X } from "../terrain.js?v=880cbff6b3";
import { randIn, r1, hash } from "../util.js?v=880cbff6b3";
import { PH } from "./types.js?v=880cbff6b3";
import { coachDist } from "./coach.js?v=880cbff6b3";
import { feedArrivals } from "./spawn.js?v=880cbff6b3";
const BOAT_X = -30, DECK_Y = -9;
const COACH_DESCENT = 34;
const ENTRY_GAP = 0.45;
function fine(g, d, amount, why) {
  d.score -= amount;
  d.log.follow += amount;
  g.ev.push(["f", d.id, r1(d.x), r1(d.y), amount, why]);
}
function stepEntry(g, d, i, dt) {
  if (d.lock <= 0) return;
  d.lock -= dt;
  if (g.seed < 0) {
    const sx = -34 - i * 9, t2 = SHORE_ENTRY_T - d.lock;
    if (t2 <= 0) {
      d.x = sx;
      d.y = sandY(g.seed, sx) - 5;
      return;
    }
    const u2 = Math.min(1, t2 / SHORE_ENTRY_T), ex = SHORE_START_X - i * 8;
    d.x = sx + (ex - sx) * u2;
    d.y = sandY(g.seed, d.x) - 5;
    d.face = 1;
    if (d.lock <= 0) g.ev.push(["s", d.id, r1(d.x), r1(d.y)]);
    return;
  }
  const deckX = BOAT_X - 26 + i * 9, t = ENTRY_T - d.lock;
  if (t <= 0) {
    d.x = deckX;
    d.y = DECK_Y;
    return;
  }
  const u = Math.min(1, t / ENTRY_T), land = BOAT_X + 34 + i * 4;
  d.x = deckX + (land - deckX) * u;
  d.y = DECK_Y + (SURFACE_Y + 9 - DECK_Y) * u * u - Math.sin(u * Math.PI) * 7;
  if (d.lock <= 0) g.ev.push(["s", d.id, r1(d.x), r1(d.y)]);
}
function stepDive(g, dt) {
  const c = g.coach;
  if (g.ph === PH.ENTRY) {
    g.pt += dt;
    if (g.seed < 0) {
      if (g.pt > SHORE_ENTRY_T + 0.8 + (g.divers.size - 1) * ENTRY_GAP) g.ph = PH.BOTTOM;
    } else if (g.pt > ENTRY_T) {
      c.y = Math.min(coachY(g.seed, 0), c.y + COACH_DESCENT * dt);
      if (c.y >= coachY(g.seed, 0)) g.ph = PH.BOTTOM;
    }
  } else if (g.ph === PH.BOTTOM) {
    if (g.gw > 0) {
      g.gw -= dt;
      if (g.gw <= 0) {
        g.gw = 0;
        g.ga = GATHER_T;
      }
    } else if (g.ga > 0) {
      g.ga -= dt;
      if (g.ga <= 0) {
        g.ga = 0;
        g.gt = randIn(GATHER_GAP);
      }
    } else if (g.air > AIR_MID + 14) {
      g.gt -= dt;
      if (g.gt <= 0) g.gw = GATHER_WARN;
    }
    g.tl -= dt;
    g.air = AIR_MID + (AIR_START - AIR_MID) * Math.max(g.tl, 0) / BOTTOM_T;
    if (g.seed < 0 && !g.turned && g.air <= (AIR_START + AIR_MID) / 2) {
      g.turned = true;
      c.dir = -1;
      c.tgt = 0;
      g.ev.push(["n", 0, r1(c.x), r1(c.y)]);
    }
    if (g.tl <= 0 && g.seed < 0) {
      g.tl = 0;
      g.ph = PH.DEPLOY;
      g.et = 0;
      g.dp = 1;
      c.dir = -1;
      g.t2 = Math.abs(c.x - SHORE_STOP_X) / COACH_SPEED + STOP_T + (SHORE_STOP_X - SHORE_EXIT_X) / COACH_SPEED;
    } else if (g.tl <= 0) {
      g.tl = 0;
      g.ph = PH.DEPLOY;
      g.et = 0;
      g.dp = 0;
      g.t2 = DEPLOY_T + (c.y - STOP_DEPTH) / ASCENT_SPEED + STOP_T + (STOP_DEPTH - SURFACE_Y) / ASCENT_SPEED;
      for (const d of g.divers.values()) if (coachDist(c, d) / PXM > RING_M) fine(g, d, MID_FINE, 0);
    }
  } else {
    g.et += dt;
    g.air = Math.max(AIR_END, AIR_MID - (AIR_MID - AIR_END) * g.et / g.t2);
    if (g.seed < 0) {
      const swim = (toX) => {
        const step = COACH_SPEED * dt;
        c.x = Math.abs(toX - c.x) <= step ? toX : c.x + Math.sign(toX - c.x) * step;
        const want = coachTargetY(g.seed, c.x, -1), ny = c.y + Math.max(-40 * dt, Math.min(40 * dt, want - c.y));
        if (!solidAt(g.seed, c.x, ny, 8, 3) || ny < c.y) c.y = ny;
        return c.x === toX;
      };
      if (g.ph === PH.DEPLOY) {
        if (swim(SHORE_STOP_X)) {
          g.ph = PH.STOP;
          g.pt = STOP_T;
          feedArrivals(g);
        }
      } else if (g.ph === PH.STOP) {
        c.y += Math.max(-16 * dt, Math.min(16 * dt, STOP_DEPTH - c.y));
        if ((g.pt -= dt) <= 0) g.ph = PH.ASCEND;
      } else if (g.ph === PH.ASCEND) {
        if (swim(SHORE_EXIT_X)) {
          g.ph = PH.BOAT;
          g.pt = SHORE_OUT_T;
        }
      } else if ((g.pt -= dt) <= 0) {
        g.pt = 0;
        g.over = true;
      }
    } else if (g.ph === PH.DEPLOY) {
      if (g.dp < 1) g.dp = Math.min(1, g.dp + dt / DEPLOY_T);
      else {
        c.y -= ASCENT_SPEED * dt;
        if (c.y <= STOP_DEPTH) {
          c.y = STOP_DEPTH;
          g.ph = PH.STOP;
          g.pt = STOP_T;
          feedArrivals(g);
        }
      }
    } else if (g.ph === PH.STOP) {
      if ((g.pt -= dt) <= 0) g.ph = PH.ASCEND;
    } else if (g.ph === PH.ASCEND) {
      c.y -= ASCENT_SPEED * dt;
      if (c.y <= SURFACE_Y) {
        c.y = SURFACE_Y;
        g.ph = PH.BOAT;
        g.pt = SURF_T;
      }
    } else if ((g.pt -= dt) <= 0) {
      g.pt = 0;
      g.over = true;
    }
  }
  if (g.ph === PH.ENTRY) return;
  const ringOn = g.ga > 0 || g.ph >= (g.seed < 0 ? PH.STOP : PH.DEPLOY) && g.ph <= PH.ASCEND;
  for (const d of g.divers.values()) {
    const m = coachDist(c, d) / PXM;
    if (ringOn && m > RING_M) {
      d.far += dt;
      if (d.far >= 1) {
        d.far -= 1;
        fine(g, d, RING_FINE, 1);
      }
    } else d.far = 0;
    if (m > FAR_M) {
      d.uns += dt;
      if (d.uns >= 1) {
        d.uns -= 1;
        fine(g, d, FAR_FINE, 2);
      }
    } else d.uns = 0;
  }
}
function results(g, roster) {
  const res = [];
  for (const d of g.divers.values()) {
    const p = roster.find((q) => q.id === d.id) ?? { name: "?", ci: 0 };
    const dist = coachDist(g.coach, d) / PXM, out = dist > BOARD_M;
    const L = d.log, top = 27 + hash(g.seed * 101 + 7 | 0) * 2, m = (y) => r1(Math.max(0, y) / PXM);
    res.push({ id: d.id, name: p.name, ci: p.ci, score: d.score, final: out ? 0 : d.score, out, dist: r1(dist), dex: [...d.dex], log: {
      seed: g.seed,
      time: Math.round(g.time),
      maxDepth: m(L.maxY),
      avgDepth: m(L.t > 0 ? L.sumY / L.t : 0),
      tempTop: r1(top),
      tempBottom: r1(top - 2 - hash(g.seed * 211 + 3 | 0) * 2),
      airIn: AIR_START,
      airOut: Math.round(g.air),
      touched: L.touched,
      seen: [...L.seen].filter((k) => !L.touched[k]),
      profile: L.prof,
      nTouch: L.nTouch,
      earn: L.earn,
      nCaught: L.nCaught,
      caught: L.caught,
      nHurt: L.nHurt,
      hurt: L.hurt,
      follow: L.follow,
      nCoral: L.nCoral,
      coral: L.coral
    } });
  }
  res.sort((a, b) => Number(a.out) - Number(b.out) || b.final - a.final);
  return res;
}
export {
  BOAT_X,
  COACH_DESCENT,
  DECK_Y,
  ENTRY_GAP,
  results,
  stepDive,
  stepEntry
};
//# sourceMappingURL=dive.js.map
