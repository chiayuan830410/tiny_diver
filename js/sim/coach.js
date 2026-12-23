import { SAND_Y, RARE_AHEAD_S, RARE_FINE, RARE_AHEAD, RARE_UP, RARE_NEAR, RARE_GIVEUP, SURFACE_Y, COACH_SPEED as COACH_BASE, DPV_SCORE, DPV_T, DPV_MULT, VIS_R, VIS_ANG, LOOK_GAP, LOOK_WARN, LOOK_HOLD, SHOW_P, SHOW_T, SHOW_GAP, INK_T, INK_R, SHORE_BACK_T, NIGHT_TILT, PXM, CHECK_NEAR, CHECK_T, CHECK_GIVEUP, CHASE_MAX, CHASE_RAMP, CHASE_BRAKE, TOW_BACK, TOW_LINK, CHECK_REST, SHORE_HAUL_AIR, HAUL_MAX, TOW_PULL, SHORE_BACK_T as BACK_T, CHECK_FAR_M } from "../rules.js?v=1.0.236";
import { SPECIES } from "../species.js?v=1.0.236";
import { coachTargetY, groundY, lineBlocked, solidAt, SHORE_EXIT_X } from "../terrain.js?v=1.0.236";
import { randIn, clamp, normCdf, rnd } from "../util.js?v=1.0.236";
import { PH } from "./types.js?v=1.0.236";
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
  const open = (y) => y >= SURFACE_Y && (!inRock(g, c.x, y) || inRock(g, c.x, c.y) && y < c.y);
  if (!blocked) c.av = 0;
  else if (!c.av) c.av = open(c.y - step) ? -1 : 1;
  else if (!open(c.y + c.av * step)) c.av = -c.av;
  const ny = blocked ? c.y + c.av * step : c.y + clamp(wantY - c.y, -step, step);
  if (!open(ny)) return false;
  c.y = ny;
  return true;
}
const STEPS = [[1, 0], [0, -1], [0, 1], [-1, 0]];
const GRID = 4, DETOUR_BACK = 200, DETOUR_AHEAD = 240, DETOUR_V = 3, DETOUR_WAIT = 2;
function findDetour(g, dir, tx, goal) {
  const c = g.coach, W = Math.ceil((DETOUR_BACK + DETOUR_AHEAD) / GRID), H = Math.ceil((SAND_Y - SURFACE_Y) / GRID);
  const i0 = DETOUR_BACK / GRID, j0 = Math.floor((c.y - SURFACE_Y) / GRID), need = Math.min(Math.abs(tx - c.x), DETOUR_AHEAD - GRID * 2);
  const X = (i) => c.x + dir * (i - i0) * GRID, Y = (j) => c.y + (j - j0) * GRID;
  const state = new Int8Array(W * H), prev = new Int32Array(W * H).fill(-1);
  const free = (i, j) => {
    if (i < 0 || j < 0 || i >= W || j >= H) return false;
    const k = j * W + i;
    if (!state[k]) state[k] = Y(j) >= SURFACE_Y + 2 && !inRock(g, X(i), Y(j)) && !solidAt(g.seed, X(i), Y(j), 1, 1) ? 1 : 2;
    return state[k] === 1;
  };
  const start = j0 * W + i0, queue = [start];
  state[start] = 1;
  prev[start] = start;
  for (let q = 0; q < queue.length; q++) {
    const k = queue[q], i = k % W, j = (k - i) / W;
    if (goal ? goal(X(i), Y(j)) : (i - i0) * GRID >= need) {
      const path = [];
      for (let n = k; n !== start; n = prev[n]) path.unshift({ x: X(n % W), y: Y(Math.floor(n / W)) });
      return path;
    }
    for (const [di, dj] of STEPS) {
      const n = (j + dj) * W + i + di;
      if (!free(i + di, j + dj) || prev[n] >= 0) continue;
      prev[n] = k;
      queue.push(n);
    }
  }
  return void 0;
}
function coachGo(g, tx, wantY, step, dt) {
  const x0 = g.coach.x;
  coachStep(g, tx, wantY, step, dt);
  if (Math.abs(g.coach.x - x0) > 0.01) g.coach.dir = g.coach.x > x0 ? 1 : -1;
}
function coachStep(g, tx, wantY, step, dt) {
  const c = g.coach, dir = tx < c.x ? -1 : 1;
  if (c.path?.length && (c.pfor || c.pdir === dir)) {
    let left = Math.min(step, COACH_BASE * DETOUR_V * dt);
    while (left > 0 && c.path.length) {
      const p = c.path[0], d = Math.hypot(p.x - c.x, p.y - c.y);
      if (d <= left) {
        c.x = p.x;
        c.y = p.y;
        left -= d;
        c.path.shift();
      } else {
        c.x += (p.x - c.x) / d * left;
        c.y += (p.y - c.y) / d * left;
        left = 0;
      }
    }
    return;
  }
  c.path = void 0;
  c.pfor = void 0;
  if (Math.abs(tx - c.x) < 1 || coachMoveX(g, c.x + clamp(tx - c.x, -step, step))) {
    coachMoveY(g, wantY, false, dt);
    return;
  }
  if (g.time >= (c.pwait ?? 0)) {
    c.path = findDetour(g, dir, tx);
    c.pdir = dir;
    if (!c.path) c.pwait = g.time + DETOUR_WAIT;
  }
  if (!c.path) coachMoveY(g, wantY, true, dt);
}
function coachSees(g, d) {
  const c = g.coach, f = (c.st === 2 ? -1 : 1) * c.dir, ex = c.x + f * 7, dx = (d.x - ex) * f, dy = d.y - c.y - (g.night ? dx * Math.tan(NIGHT_TILT) : 0);
  if (!(dx > 0 && Math.hypot(dx, dy) <= VIS_R && Math.abs(dy) <= dx * Math.tan(VIS_ANG))) return false;
  if (lineBlocked(g.seed, ex, c.y, d.x, d.y)) return false;
  for (const k of g.inks) if (g.time - k.born < INK_T && segDist(k.x, k.y, ex, c.y, d.x, d.y) < INK_R) return false;
  return true;
}
const chasing = (c) => !!c.chk || !!c.tow?.length;
function loose(g) {
  const c = g.coach;
  return [...g.divers.values()].filter((d) => !d.tow).sort((a, b) => coachDist(c, a) - coachDist(c, b));
}
function endCheck(g) {
  const c = g.coach;
  (c.tow ?? []).forEach((id, i) => {
    const d = g.divers.get(id);
    if (!d) return;
    d.tow = false;
    d.freed = g.time;
    if (c.haul) {
      d.x = c.x + (i % 2 ? 1 : -1) * (3 + i);
      d.y = c.y + 2;
    }
  });
  if (c.round) c.dir = g.seed < 0 && g.ph >= PH.DEPLOY ? -1 : g.way;
  c.round = false;
  c.haul = false;
  c.chk = void 0;
  c.tow = void 0;
  c.ckt = 0;
  c.cbest = void 0;
  c.rt = 0;
  c.path = void 0;
  c.pfor = void 0;
}
function pickCheck(g) {
  const c = g.coach, cur = g.divers.get(c.chk ?? "");
  if (cur && !cur.tow) return cur;
  const all = loose(g);
  if (!c.round && !all.some((d) => coachDist(c, d) > CHECK_FAR_M * PXM)) return void 0;
  const next = all.find((d) => g.time - (d.gave ?? -99) > CHECK_REST) ?? (c.tow?.length ? void 0 : all[0]);
  c.round = true;
  if (next) {
    c.chk = next.id;
    c.ckt = 0;
    c.cbest = void 0;
    c.rt = 0;
  } else c.chk = void 0;
  return next;
}
const chaseMult = (t, dist) => 1 + (CHASE_MAX - 1) * Math.min(normCdf((t - CHASE_RAMP[0]) / CHASE_RAMP[1]), normCdf((dist - CHASE_BRAKE[0]) / CHASE_BRAKE[1]));
const STUCK_V = 4, STUCK_T = 0.5;
function pathToDiver(g, d) {
  const c = g.coach, near = CHECK_NEAR * PXM, end = c.path?.[c.path.length - 1];
  if (c.pfor === d.id && end && coachDist(end, d) <= near) return;
  if (c.pfor) {
    c.path = void 0;
    c.pfor = void 0;
  }
  const dir = d.x < c.x ? -1 : 1, ahead = (d.x - c.x) * dir;
  if (ahead > DETOUR_AHEAD - GRID * 2 || g.time < (c.pwait ?? 0) || !lineBlocked(g.seed, c.x, c.y, d.x, d.y) && (c.ckt ?? 0) < STUCK_T) return;
  c.path = findDetour(g, dir, d.x, (x, y) => coachDist({ x, y }, d) <= near * 0.7);
  if (c.path) {
    c.pfor = d.id;
    c.pdir = dir;
  } else c.pwait = g.time + DETOUR_WAIT;
}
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
  coachGo(g, x, Math.max(y, SURFACE_Y + 12), step, dt);
  if (Math.hypot(c.x - x0, c.y - y0) < STUCK_V * dt) c.ckt = (c.ckt ?? 0) + dt;
  return c.ckt ?? 0;
}
function dragChain(g, dt) {
  const c = g.coach, pull = TOW_PULL * dt;
  let px = c.x, py = c.y + 3, len = TOW_BACK;
  c.tow = c.tow?.filter((id) => g.divers.has(id));
  for (const id of c.tow ?? []) {
    const d = g.divers.get(id), dx = d.x - px, dy = d.y - py, n = Math.hypot(dx, dy) || 1;
    const tx = px + dx / n * len, ty = Math.max(py + dy / n * len, SURFACE_Y + 4), far = Math.hypot(tx - d.x, ty - d.y), k = Math.min(1, pull / (far || 1));
    d.x += (tx - d.x) * k;
    d.y += (ty - d.y) * k;
    d.face = dx < 0 ? 1 : -1;
    px = d.x;
    py = d.y;
    len = TOW_LINK;
  }
}
const mustering = (g) => chasing(g.coach) || !!g.coach.round || [...g.divers.values()].some((d) => coachDist(g.coach, d) > CHECK_FAR_M * PXM);
const shoreHaul = (g) => g.seed < 0 && g.ph === PH.DEPLOY && g.air <= SHORE_HAUL_AIR && g.et < BACK_T + HAUL_MAX;
function stepCheck(g, d, dt) {
  const c = g.coach, reset = () => {
    c.chk = void 0;
    c.ckt = 0;
    c.cbest = void 0;
    c.rt = 0;
  };
  if (!d && c.haul) {
    const dist2 = Math.abs(SHORE_EXIT_X - c.x);
    if (dist2 < 2) {
      endCheck(g);
      return;
    }
    coachGo(g, SHORE_EXIT_X, coachTargetY(g.seed, c.x, -1, c.y), COACH_BASE * chaseMult(c.rt = (c.rt ?? 0) + dt, dist2) * dt, dt);
    return;
  }
  if (!d) {
    endCheck(g);
    return;
  }
  const dist = coachDist(c, d);
  if (dist <= CHECK_NEAR * PXM) {
    d.tow = true;
    d.ch = 0;
    d.rt = 0;
    d.pk = 0;
    (c.tow ?? (c.tow = [])).push(d.id);
    c.stop = CHECK_T;
    reset();
    if (!loose(g).length) {
      if (shoreHaul(g)) c.haul = true;
      else endCheck(g);
    }
  } else if ((pathToDiver(g, d), chaseStep(g, d.x, d.y, dist, dt)) > CHECK_GIVEUP && (c.tow?.length || loose(g).length > 1)) {
    d.gave = g.time;
    reset();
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
  const guard = cruising || shoreHaul(g);
  const lost = guard ? pickCheck(g) : void 0, busy = guard && (!!lost || !!c.tow?.length);
  if (busy) {
    c.st = 0;
    c.timer = Math.max(c.timer, 1);
  } else if (c.round) endCheck(g);
  if (c.stop > 0) c.stop -= dt;
  else c.gap -= dt;
  if (cruising && !late && !busy && c.st === 0 && c.stop <= 0 && c.gap <= 0 && !waiting) {
    for (const o of g.cr) {
      if (o.shown || o.cruise || SPECIES[o.sp].school || SPECIES[o.sp].camo || o.st === "surface" || o.y < groundY(g.seed, o.x) - 40) continue;
      const ahead = (o.x - c.x) * c.dir;
      if (ahead > 8 && ahead < 22) {
        o.shown = true;
        if (rnd() < SHOW_P) {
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
      dragChain(g, dt);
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
  coachGo,
  coachMoveX,
  coachMoveY,
  coachSees,
  endCheck,
  mustering,
  stepCoach
};
//# sourceMappingURL=coach.js.map
