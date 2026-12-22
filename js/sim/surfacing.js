import {
  SURFACE_Y,
  BREATH_T,
  BREATH_V,
  BREATH_V_FAST,
  REST_DRIFT,
  SKIM_T,
  LEAPS,
  LEAP_AGAIN,
  LEAP_ROOM,
  LEAP_RETRY,
  CLEAR_DT,
  LEAP_RUN_MIN,
  POSE_DT,
  POSE_EDGE,
  BEND_MAX,
  BREATH_FOLLOW,
  FLUKE_TILT,
  FLUKE_PART,
  FLAP_DEPTH,
  BREACH_ARCH,
  SPLASH_BODY,
  SPLASH_MAX,
  SPLASH_OUT
} from "../rules.js?v=1.0.111";
import { SPECIES } from "../species.js?v=1.0.111";
import { groundY, solidAt } from "../terrain.js?v=1.0.111";
import { clamp, randIn, r1 } from "../util.js?v=1.0.111";
import { restY, settle, tooShallow } from "./creatures.js?v=1.0.111";
const Y_WATER = SURFACE_Y + 2;
const S = (s) => (1 - Math.cos(Math.PI * clamp(s, 0, 1))) / 2;
const dS = (s) => s <= 0 || s >= 1 ? 0 : Math.PI * Math.sin(Math.PI * s) / 2;
const sin2 = (a) => Math.sin(a) ** 2;
const total = (tr) => tr.kind === "breath" ? tr.tu + tr.hold + tr.td : 2 * tr.tw + tr.T;
function breathAt(tr, t) {
  const T = total(tr), fwd = tr.v0 * t + tr.drift * S(t / T), fv = tr.v0 + tr.drift * dS(t / T) / T;
  if (t < tr.tu) return [fwd, tr.y0 + (tr.top - tr.y0) * S(t / tr.tu), fv, (tr.top - tr.y0) * dS(t / tr.tu) / tr.tu];
  if (t < tr.tu + tr.hold) return [fwd, tr.top, fv, 0];
  const s = (t - tr.tu - tr.hold) / tr.td;
  return [fwd, tr.top + (tr.y1 - tr.top) * S(s), fv, (tr.y1 - tr.top) * dS(s) / tr.td];
}
function leapAt(tr, t) {
  const { v0, V, u, depth, grav, tw, T } = tr, dv = (V - v0) / tw;
  if (t < tw) {
    const s2 = t / tw;
    return [v0 * t + dv * t * t / 2, tr.y0 - depth * s2 ** 3, v0 + dv * t, -u * s2 * s2];
  }
  const xa = (v0 + V) / 2 * tw, a = t - tw;
  if (a < T) return [xa + V * a, Y_WATER - u * a + grav * a * a / 2, V, -u + grav * a];
  const c = a - T, s = 1 - c / tw;
  return [xa + V * T + V * c - dv * c * c / 2, tr.y0 - depth * s ** 3, V - dv * c, u * s * s];
}
function tripAt(tr, t) {
  const tt = clamp(t, 0, total(tr)), [fwd, y, fv, vy] = tr.kind === "breath" ? breathAt(tr, tt) : leapAt(tr, tt);
  return [tr.x0 + tr.dir * fwd, y, fv, vy];
}
function heading(tr, t) {
  if (t <= 0 || t >= total(tr)) return 0;
  const [, , fv, vy] = tripAt(tr, t);
  return Math.atan2(vy, Math.max(fv, 1));
}
function tripPose(s, tr) {
  const t = tr.t, T = total(tr), follow = heading(tr, t);
  const edge = S(t / POSE_EDGE) * S((T - t) / POSE_EDGE);
  const curve = clamp((heading(tr, t + POSE_DT) - heading(tr, t - POSE_DT)) / 2, -BEND_MAX, BEND_MAX) * edge;
  if (tr.kind === "breath") {
    if (s.fluke === void 0) return [0, 1, 0];
    const p = (t - tr.tu - tr.hold) / (tr.td * FLUKE_PART);
    return [BREATH_FOLLOW * follow + (tr.fluke && p > 0 && p < 1 ? FLUKE_TILT * sin2(Math.PI * p) : 0), 1, BREATH_FOLLOW * curve];
  }
  const L = LEAPS[s.leap], air = clamp((t - tr.tw) / tr.T, 0, 1);
  if (L.back !== void 0) {
    const sink = clamp((t - tr.tw - tr.T) / tr.tw, 0, 1), phi = Math.PI * (S(air) + S(sink)), exit = heading(tr, tr.tw - 1e-6);
    const tilt = t < tr.tw ? follow : t < tr.tw + tr.T ? exit + (L.back - exit) * S(air) : L.back * (1 - S(sink));
    return [tilt, Math.cos(phi), -BREACH_ARCH * sin2(phi / 2)];
  }
  const squash = L.turns ? Math.cos(2 * Math.PI * L.turns * air) : L.flaps ? 1 - FLAP_DEPTH * sin2(Math.PI * L.flaps * air) : 1;
  return [(L.follow ?? 1) * follow, squash, (L.bend ?? 0) * curve];
}
function clear(g, s, tr) {
  const T = total(tr), hw = Math.min(s.hw, 5), hh = Math.min(s.hh, 8);
  for (let u = CLEAR_DT; u <= T; u += CLEAR_DT) {
    const [x, y] = tripAt(tr, u);
    if (y > Y_WATER + hh && solidAt(g.seed, x, y, hw, hh)) return false;
  }
  return !tooShallow(g, s, tr.x0, tripAt(tr, T)[0]);
}
const motion = (c, s) => c.cruise ? { dir: Math.sign(c.cruise.vx) || 1, v0: Math.abs(c.cruise.vx) } : { dir: c.vx < 0 ? -1 : 1, v0: s.school ? s.school.speed : 0 };
function beginBreath(g, c, fast = false, toward) {
  const s = SPECIES[c.sp], m = motion(c, s), dir = toward ?? m.dir, top = Math.max(7, Math.min(s.hh, 12) - 2);
  const tu = Math.max(0.6, (c.y - top) / (fast ? BREATH_V_FAST : BREATH_V)), hold = s.skim ? SKIM_T : s.fluke !== void 0 ? 0 : BREATH_T;
  const fluke = Math.random() < (s.fluke ?? 0), rests = m.v0 === 0;
  const make = (d, v0, drift2) => {
    const y1 = rests ? restY(g, s.key, c.x + d * drift2) : c.y;
    return { kind: "breath", t: 0, x0: c.x, y0: c.y, dir: d, v0, top, y1, tu, hold, td: Math.max(0.6, (y1 - top) / BREATH_V), drift: drift2, fluke };
  };
  const drift = rests ? REST_DRIFT * (2 * tu + hold) : 0;
  const tr = [make(dir, m.v0, drift), make(-dir, m.v0, drift), make(dir, 0, 0)].find((k) => clear(g, s, k));
  if (!tr) return false;
  c.trip = tr;
  c.st = "surface";
  c.pose = 0;
  return true;
}
const airborne = (c) => c.st === "leap" && c.y < Y_WATER;
function beginLeap(g, c) {
  const s = SPECIES[c.sp], L = LEAPS[s.leap], m = motion(c, s), depth = Math.max(c.y - Y_WATER, 1);
  const tw = Math.max(3 * depth * L.T / (4 * L.h), LEAP_RUN_MIN), u = 3 * depth / tw;
  if (c.cruise && (g.seed < 0 || groundY(g.seed, c.x) <= c.y + LEAP_ROOM)) return false;
  const make = (dir) => ({ kind: "leap", t: 0, x0: c.x, y0: c.y, dir, v0: m.v0, V: L.vx, u, grav: 2 * u / L.T, depth, tw, T: L.T });
  const tr = [make(m.dir), make(-m.dir)].find((k) => clear(g, s, k));
  if (!tr) return false;
  c.trip = tr;
  c.st = "leap";
  return true;
}
function leapOnTimer(g, c, dt) {
  const ok = leapNow(g, c, dt), every = SPECIES[c.sp].leapEvery;
  c.lcd = ok && every ? randIn(every) : LEAP_RETRY;
  return ok;
}
function leapNow(g, c, dt) {
  if (!beginLeap(g, c)) return false;
  stepTrip(g, c, dt);
  return true;
}
const splashSize = (s) => Math.min(Math.sqrt(s.hw * s.hh) / SPLASH_BODY * LEAPS[s.leap].splash, SPLASH_MAX);
function stepTrip(g, c, dt) {
  const s = SPECIES[c.sp], tr = c.trip, was = tr.t, passed = (when) => was < when && tr.t + dt >= when;
  if (tr.kind === "breath") {
    if (passed(tr.tu) && s.blow) g.ev.push(["b", 0, r1(c.x), 0, c.sp, tr.dir]);
    if (passed(tr.tu + tr.hold) && s.breath) c.air = randIn(s.breath);
  } else {
    if (passed(tr.tw)) g.ev.push(["s", 0, r1(c.x), 0, r1(splashSize(s) * SPLASH_OUT)]);
    if (passed(tr.tw + tr.T)) g.ev.push(["s", 0, r1(c.x), 0, r1(splashSize(s))]);
  }
  tr.t += dt;
  const [x, y, fv] = tripAt(tr, tr.t);
  c.x = x;
  c.y = y;
  c.vx = tr.dir * Math.max(fv, 0.6);
  const over = tr.t - total(tr);
  if (over < 0) return;
  c.trip = void 0;
  c.x += tr.dir * tr.v0 * over;
  if (c.cruise) {
    const cr = c.cruise;
    cr.vx = tr.dir * Math.abs(cr.vx);
    cr.by = c.y - Math.sin(g.time * cr.wf + c.ph) * cr.amp;
    c.vx = cr.vx;
    c.st = "cruise";
  } else if (s.school) {
    c.st = "school";
    c.vx = tr.dir * s.school.speed;
    c.vy = 0;
    if (tr.kind === "leap") {
      c.t = LEAP_AGAIN;
      c.panic = 0;
    }
  } else settle(g, c, c.x, c.y);
}
export {
  airborne,
  beginBreath,
  beginLeap,
  leapNow,
  leapOnTimer,
  stepTrip,
  tripAt,
  tripPose
};
//# sourceMappingURL=surfacing.js.map
