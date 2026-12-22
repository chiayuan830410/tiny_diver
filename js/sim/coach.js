import { RARE_AHEAD_S, RARE_FINE, RARE_AHEAD, RARE_UP, RARE_NEAR, RARE_GIVEUP, SURFACE_Y, COACH_SPEED as COACH_BASE, DPV_SCORE, DPV_T, DPV_MULT, VIS_R, VIS_ANG, LOOK_GAP, LOOK_WARN, LOOK_HOLD, SHOW_P, SHOW_T, SHOW_GAP, INK_T, INK_R, SHORE_BACK_T, NIGHT_TILT, PXM, CHECK_NEAR, CHECK_T, CHECK_GIVEUP, CHASE_BOOST, TOW_NEAR, TOW_BACK, CHECK_FAR_M } from "../rules.js?v=1.0.107";
import { SPECIES } from "../species.js?v=1.0.107";
import { coachTargetY, groundY, lineBlocked, solidAt, SHORE_EXIT_X } from "../terrain.js?v=1.0.107";
import { randIn, clamp } from "../util.js?v=1.0.107";
import { PH } from "./types.js?v=1.0.107";
function coachDist(c, d) {
  return Math.hypot(Math.max(Math.abs(d.x - c.x) - 8, 0), Math.max(Math.abs(d.y - c.y) - 3, 0));
}
function segDist(px, py, x0, y0, x1, y1) {
  const dx = x1 - x0, dy = y1 - y0, t = clamp(((px - x0) * dx + (py - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
  return Math.hypot(px - x0 - dx * t, py - y0 - dy * t);
}
const COACH_VY = 40;
const inRock = (g, x, y) => solidAt(g.seed, x, y, 8, 3) || solidAt(g.seed, x, y, 6, 2);
function coachMoveX(g, nx) {
  const c = g.coach;
  if (inRock(g, nx, c.y) && !inRock(g, c.x, c.y)) return false;
  c.x = nx;
  return true;
}
function coachMoveY(g, wantY, blocked, dt) {
  const c = g.coach, step = COACH_VY * dt;
  let ny = c.y + clamp(wantY - c.y, -step, step);
  if (blocked && !inRock(g, c.x + c.dir * 4, c.y - 12)) ny = c.y - step;
  if (inRock(g, c.x, ny) && !(inRock(g, c.x, c.y) && ny < c.y)) return false;
  c.y = Math.max(ny, SURFACE_Y);
  return true;
}
function coachSees(g, d) {
  const c = g.coach, f = (c.st === 2 ? -1 : 1) * c.dir, ex = c.x + f * 7, dx = (d.x - ex) * f, dy = d.y - c.y - (g.night ? dx * Math.tan(NIGHT_TILT) : 0);
  if (!(dx > 0 && Math.hypot(dx, dy) <= VIS_R && Math.abs(dy) <= dx * Math.tan(VIS_ANG))) return false;
  if (lineBlocked(g.seed, ex, c.y, d.x, d.y)) return false;
  for (const k of g.inks) if (g.time - k.born < INK_T && segDist(k.x, k.y, ex, c.y, d.x, d.y) < INK_R) return false;
  return true;
}
const farOf = (g) => [...g.divers.values()].filter((d) => coachDist(g.coach, d) > CHECK_FAR_M * PXM);
function endCheck(g) {
  const c = g.coach, towed = c.tow ? g.divers.get(c.tow) : void 0;
  if (towed) towed.tow = false;
  if (c.chk || c.tow) c.dir = g.seed < 0 && g.ph >= PH.DEPLOY ? -1 : 1;
  c.chk = void 0;
  c.tow = void 0;
  c.home = void 0;
  c.ckt = 0;
  c.cbest = void 0;
}
function pickCheck(g) {
  const c = g.coach, cur = g.divers.get(c.tow ?? c.chk ?? "");
  if (cur) return cur;
  const far = farOf(g).sort((a, b) => (a.seen ?? 0) - (b.seen ?? 0) || coachDist(c, b) - coachDist(c, a));
  if (far[0]) {
    c.chk = far[0].id;
    c.ckt = 0;
    c.cbest = void 0;
    c.home ?? (c.home = { x: c.x, y: c.y });
  }
  return far[0];
}
function chaseStep(g, x, y, dist, speed, dt) {
  const c = g.coach;
  if (dist < (c.cbest ?? Infinity) - 1) {
    c.cbest = dist;
    c.ckt = 0;
  } else c.ckt = (c.ckt ?? 0) + dt;
  c.tgt = 0;
  c.tt = 0;
  c.dir = x < c.x ? -1 : 1;
  const ok = Math.abs(x - c.x) < 1 || coachMoveX(g, c.x + clamp(x - c.x, -speed * dt, speed * dt));
  coachMoveY(g, Math.max(y, SURFACE_Y + 12), !ok, dt);
  return c.ckt;
}
function stepCheck(g, d, speed, dt) {
  const c = g.coach, fresh = () => {
    c.ckt = 0;
    c.cbest = void 0;
  };
  if (c.tow) {
    const h = c.home, dist2 = Math.hypot(h.x - c.x, h.y - c.y);
    if (dist2 <= TOW_NEAR || chaseStep(g, h.x, h.y, dist2, speed, dt) > CHECK_GIVEUP) {
      d.tow = false;
      c.tow = void 0;
      c.chk = void 0;
      fresh();
      if (!farOf(g).length) endCheck(g);
      return;
    }
    d.x = c.x - c.dir * TOW_BACK;
    d.y = c.y + 3;
    d.face = c.dir;
    return;
  }
  const dist = coachDist(c, d);
  if (dist <= CHECK_NEAR * PXM) {
    d.seen = g.time;
    d.tow = true;
    c.tow = d.id;
    c.stop = CHECK_T;
    fresh();
    return;
  }
  if (chaseStep(g, d.x, d.y, dist, speed, dt) > CHECK_GIVEUP && farOf(g).some((o) => o !== d)) {
    d.seen = g.time;
    c.chk = void 0;
    fresh();
  }
}
function stepCoach(g, dt) {
  const c = g.coach, waiting = g.gw > 0 || g.ga > 0;
  let low = Infinity;
  for (const d of g.divers.values()) low = Math.min(low, d.score);
  const earned = g.divers.size ? Math.floor(low / DPV_SCORE) : 0;
  if (earned > g.dpvN) {
    g.dpvN = earned;
    c.dpv = DPV_T;
    for (const d of g.divers.values()) {
      d.dpv = DPV_T;
      if (g.divers.size > 1) g.ev.push(["v", d.id, Math.round(d.x * 10) / 10, Math.round(d.y * 10) / 10, earned, 1]);
    }
  }
  if (c.dpv > 0) c.dpv -= dt;
  const COACH_SPEED = COACH_BASE * (c.chk || c.tow ? DPV_MULT * CHASE_BOOST : c.dpv > 0 ? DPV_MULT : 1);
  c.timer -= dt;
  const back = g.seed < 0 && g.ph === PH.DEPLOY && g.et < SHORE_BACK_T, cruising = g.ph === PH.BOTTOM || back;
  const due = back ? SHORE_EXIT_X + Math.max(0, (g.tx0 ?? c.x) - SHORE_EXIT_X) * (1 - g.et / SHORE_BACK_T) : 0, late = back && c.x > due + 20;
  if (late) {
    c.stop = 0;
    c.tgt = 0;
  }
  const lost = cruising ? pickCheck(g) : void 0;
  if (lost) {
    c.st = 0;
    c.timer = Math.max(c.timer, 1);
  }
  if (!lost && (c.chk || c.tow)) endCheck(g);
  if (c.stop > 0) c.stop -= dt;
  else c.gap -= dt;
  if (cruising && !late && !lost && c.st === 0 && c.stop <= 0 && c.gap <= 0 && !waiting) {
    for (const o of g.cr) {
      if (o.shown || o.cruise || SPECIES[o.sp].school || SPECIES[o.sp].camo || o.st === "surface" || o.y < groundY(g.seed, o.x) - 40) continue;
      const ahead = (o.x - c.x) * c.dir;
      if (ahead > 8 && ahead < 22) {
        o.shown = true;
        if (Math.random() < SHOW_P) {
          c.stop = randIn(SHOW_T);
          c.gap = SHOW_GAP;
          break;
        }
      }
    }
  }
  if (c.st === 0) {
    if (lost) {
      if (c.stop <= 0) stepCheck(g, lost, COACH_SPEED, dt);
    } else if (cruising && c.stop <= 0 && !waiting) {
      const RANK = { S: 4, A: 3, B: 2, C: 1 };
      const rank = (o) => RANK[SPECIES[o.sp].rare ?? ""] ?? 0;
      let rare = c.tgt ? g.cr.find((o) => o.id === c.tgt && !o.dead) : void 0;
      let best, bestRank = rare ? rank(rare) : -1, bestDx = 1e9;
      for (const o of g.cr) {
        const s = SPECIES[o.sp], dx = (o.x - c.x) * c.dir, r = rank(o);
        if (late || o.shown || o.dead || o.st === "hide" || r === 1 || !(r > 0 || s.isProtected || s.fine >= RARE_FINE)) continue;
        const wide = r >= 2;
        if (dx < -10 || dx > (wide ? RARE_AHEAD_S : RARE_AHEAD) || !wide && Math.abs(o.y - c.y) > RARE_UP) continue;
        if (r > bestRank || !rare && r === bestRank && Math.abs(dx) < bestDx) {
          best = o;
          bestRank = r;
          bestDx = Math.abs(dx);
        }
      }
      if (best && best !== rare) {
        rare = best;
        c.tgt = best.id;
        c.tt = 0;
      }
      if (!rare) {
        c.tgt = 0;
        c.tt = 0;
      }
      const path = coachTargetY(g.seed, c.x + c.dir * COACH_SPEED * dt, c.dir, c.y);
      let wantY = path;
      if (rare) {
        c.tt += dt;
        const rs = SPECIES[rare.sp], dx = (rare.x - c.x) * c.dir, belly = rare.y + Math.min(rs.hh, 12) + 8;
        wantY = Math.min(path, Math.max(belly, SURFACE_Y + 12));
        const arrived = Math.max(Math.abs(dx) - rs.hw, 0) < RARE_NEAR && Math.abs(c.y - wantY) < 6;
        if (arrived || dx < -10 - rs.hw || c.tt > RARE_GIVEUP) {
          if (arrived) {
            c.stop = randIn(SHOW_T);
            c.gap = SHOW_GAP;
          }
          for (const o of g.cr) if (o.sp === rare.sp && Math.abs(o.x - rare.x) < 120) o.shown = true;
          rare.shown = true;
          c.tgt = 0;
          c.tt = 0;
        }
      }
      let blocked = false;
      const fwd = c.x + c.dir * COACH_SPEED * dt, nx = back ? Math.max(fwd, SHORE_EXIT_X, due - 40) : fwd, drop = () => {
        if (rare) {
          rare.shown = true;
          c.tgt = 0;
          c.tt = 0;
        }
        wantY = path;
      };
      if (rare && (rare.x - c.x) * c.dir - SPECIES[rare.sp].hw < 6) {
      } else if (!coachMoveX(g, nx)) {
        drop();
        blocked = true;
      }
      if (!coachMoveY(g, wantY, blocked, dt) && wantY < c.y) drop();
    }
    if (c.timer <= 0) {
      c.st = 1;
      c.timer = randIn(LOOK_WARN);
    }
  } else if (c.st === 1) {
    if (c.timer <= 0) {
      c.st = 2;
      c.timer = randIn(LOOK_HOLD);
    }
  } else if (c.timer <= 0) {
    c.st = 0;
    c.timer = randIn(LOOK_GAP);
  }
}
export {
  coachDist,
  coachMoveX,
  coachMoveY,
  coachSees,
  endCheck,
  stepCoach
};
//# sourceMappingURL=coach.js.map
