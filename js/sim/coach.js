import { RARE_AHEAD_S, RARE_FINE, RARE_AHEAD, RARE_UP, RARE_NEAR, RARE_GIVEUP, SURFACE_Y, COACH_SPEED as COACH_BASE, DPV_SCORE, DPV_T, DPV_MULT, VIS_R, VIS_ANG, LOOK_GAP, LOOK_WARN, LOOK_HOLD, SHOW_P, SHOW_T, SHOW_GAP, INK_T, INK_R, SHORE_BACK_T, NIGHT_TILT, PXM, CHECK_NEAR, CHECK_T, CHECK_GIVEUP, CHASE_MAX, CHASE_RAMP, CHASE_BRAKE, TOW_NEAR, TOW_BACK, TOW_LINK, CHECK_REST, CHECK_FAR_M } from "../rules.js?v=1.0.111";
import { SPECIES } from "../species.js?v=1.0.111";
import { coachTargetY, groundY, lineBlocked, solidAt, SHORE_EXIT_X } from "../terrain.js?v=1.0.111";
import { randIn, clamp, normCdf } from "../util.js?v=1.0.111";
import { PH } from "./types.js?v=1.0.111";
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
const chasing = (c) => !!c.chk || !!c.tow?.length;
function farOf(g) {
  const o = g.coach.home ?? g.coach, far = (d) => coachDist(o, d);
  return [...g.divers.values()].filter((d) => !d.tow && far(d) > CHECK_FAR_M * PXM).sort((a, b) => far(b) - far(a));
}
function endCheck(g) {
  const c = g.coach;
  for (const id of c.tow ?? []) {
    const d = g.divers.get(id);
    if (d) d.tow = false;
  }
  if (c.home) c.dir = g.seed < 0 && g.ph >= PH.DEPLOY ? -1 : 1;
  c.chk = void 0;
  c.tow = void 0;
  c.home = void 0;
  c.ckt = 0;
  c.cbest = void 0;
  c.rt = 0;
}
function pickCheck(g) {
  const c = g.coach, cur = g.divers.get(c.chk ?? "");
  if (cur && !cur.tow) return cur;
  const far = farOf(g), fresh = far.filter((d) => g.time - (d.gave ?? -99) > CHECK_REST), next = fresh[0] ?? (c.tow?.length ? void 0 : far[0]);
  if (next) {
    c.chk = next.id;
    c.ckt = 0;
    c.cbest = void 0;
    c.rt = 0;
    c.home ?? (c.home = { x: c.x, y: c.y });
  } else c.chk = void 0;
  return next;
}
const chaseMult = (t, dist) => 1 + (CHASE_MAX - 1) * Math.min(normCdf((t - CHASE_RAMP[0]) / CHASE_RAMP[1]), normCdf((dist - CHASE_BRAKE[0]) / CHASE_BRAKE[1]));
const STUCK_V = 4;
function chaseStep(g, x, y, dist, dt) {
  const c = g.coach, step = COACH_BASE * chaseMult(c.rt = (c.rt ?? 0) + dt, dist) * dt;
  const x0 = c.x, y0 = c.y;
  if (dist < (c.cbest ?? Infinity) - 1) {
    c.cbest = dist;
    c.ckt = 0;
  }
  c.tgt = 0;
  c.tt = 0;
  c.dir = x < c.x ? -1 : 1;
  const ok = Math.abs(x - c.x) < 1 || coachMoveX(g, c.x + clamp(x - c.x, -step, step));
  coachMoveY(g, Math.max(y, SURFACE_Y + 12), !ok, dt);
  if (Math.hypot(c.x - x0, c.y - y0) < STUCK_V * dt) c.ckt = (c.ckt ?? 0) + dt;
  return c.ckt ?? 0;
}
function dragChain(g) {
  const c = g.coach;
  let px = c.x, py = c.y + 3, len = TOW_BACK;
  c.tow = c.tow?.filter((id) => g.divers.has(id));
  for (const id of c.tow ?? []) {
    const d = g.divers.get(id), dx = d.x - px, dy = d.y - py, n = Math.hypot(dx, dy) || 1;
    d.x = px + dx / n * len;
    d.y = Math.max(py + dy / n * len, SURFACE_Y + 4);
    d.face = dx < 0 ? 1 : -1;
    px = d.x;
    py = d.y;
    len = TOW_LINK;
  }
}
function stepCheck(g, d, dt) {
  const c = g.coach, reset = () => {
    c.chk = void 0;
    c.ckt = 0;
    c.cbest = void 0;
    c.rt = 0;
  };
  if (d) {
    const dist = coachDist(c, d);
    if (dist <= CHECK_NEAR * PXM) {
      d.tow = true;
      (c.tow ?? (c.tow = [])).push(d.id);
      c.stop = CHECK_T;
      reset();
    } else if (chaseStep(g, d.x, d.y, dist, dt) > CHECK_GIVEUP && (c.tow?.length || farOf(g).length > 1)) {
      d.gave = g.time;
      reset();
    }
  } else {
    const h = c.home, dist = Math.hypot(h.x - c.x, h.y - c.y);
    if (dist <= TOW_NEAR || chaseStep(g, h.x, h.y, dist, dt) > CHECK_GIVEUP) endCheck(g);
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
  const COACH_SPEED = COACH_BASE * (c.dpv > 0 ? DPV_MULT : 1);
  c.timer -= dt;
  const back = g.seed < 0 && g.ph === PH.DEPLOY && g.et < SHORE_BACK_T, cruising = g.ph === PH.BOTTOM || back;
  const due = back ? SHORE_EXIT_X + Math.max(0, (g.tx0 ?? c.x) - SHORE_EXIT_X) * (1 - g.et / SHORE_BACK_T) : 0, late = back && c.x > due + 20;
  if (late) {
    c.stop = 0;
    c.tgt = 0;
  }
  const lost = cruising ? pickCheck(g) : void 0, busy = cruising && (!!lost || !!c.tow?.length);
  if (busy) {
    c.st = 0;
    c.timer = Math.max(c.timer, 1);
  } else if (c.home) endCheck(g);
  if (c.stop > 0) c.stop -= dt;
  else c.gap -= dt;
  if (cruising && !late && !busy && c.st === 0 && c.stop <= 0 && c.gap <= 0 && !waiting) {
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
    if (busy) {
      if (c.stop <= 0) stepCheck(g, lost, dt);
      dragChain(g);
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
  chaseMult,
  chasing,
  coachDist,
  coachMoveX,
  coachMoveY,
  coachSees,
  endCheck,
  stepCoach
};
//# sourceMappingURL=coach.js.map
