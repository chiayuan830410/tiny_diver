import { SPECIES, SP, NIGHT_OF } from "../species.js?v=1.0.90";
import { SAND_Y, SURFACE_Y, SHORE_MIN, PXM, FREE_R, ACTIVE_R, CALM_SPEED, FLEE_T, STUN_T, CELL, HOME_R, SLEEP_REACH, SKIM_T, LEAPS, FLUKE_T, BREATH_T, ROLL_R, ROLL_MIN, LEAP_AGAIN, LEAP_CLIMB, LEAP_RUSH, LEAP_RUSH_R, SPLASH_BODY, SPLASH_MAX, SPLASH_OUT, LEAP_Y, LEAP_ROOM } from "../rules.js?v=1.0.90";
import { solidAt, groundY, roofGap, sandY, feature } from "../terrain.js?v=1.0.90";
import { rand, randIn, clamp, r1 } from "../util.js?v=1.0.90";
import { PH } from "./types.js?v=1.0.90";
import { stepSchools } from "./boids.js?v=1.0.90";
function addCreature(g, key, x, y, init = {}) {
  const sp = SP[key], s = SPECIES[sp];
  const st = s.move === "school" ? "school" : s.move === "cruise" ? "cruise" : "idle";
  const c = {
    id: g.cid++,
    sp,
    x,
    y,
    vx: 0,
    vy: 0,
    st,
    t: 0,
    ph: Math.random() * 6.28,
    urge: s.school ? s.school.urge : 0,
    panic: 0,
    pose: 0,
    puff: 0,
    up: 0,
    ux: 0,
    uy: 0,
    target: 0,
    who: "",
    tx: 0,
    ty: 0,
    rs: 0,
    bit: false,
    pcd: -1,
    ccd: 0,
    air: s.breath ? rand(0.3, 1) * s.breath[1] : 0,
    feed: 0,
    tb: {},
    cb: {},
    shown: false,
    dead: false
  };
  if (s.move !== "cruise" && s.move !== "school") c.home = { x, y, r: 0 };
  Object.assign(c, init);
  if (st === "cruise" && !c.cruise) c.cruise = { vx: -10, amp: 2, wf: 0.7, by: y };
  g.cr.push(c);
  c.org = c.home ? { x: c.home.x, y: c.home.y } : { x: c.x, y: c.y };
  return c;
}
function depthNorm(s) {
  if (!s.depth || s.breath) return null;
  const lo = s.depth[0], hi = Math.min(s.depth[1], Math.max(lo + 10, 40));
  return [(lo + hi) / 2, Math.max(1.5, (hi - lo) / 4)];
}
function depthBand(s) {
  const top = SURFACE_Y + Math.min(s.hh, 8) + 2, N = depthNorm(s);
  if (!N) return [top, SAND_Y];
  return [Math.max(top, (N[0] - 2 * N[1]) * PXM), Math.min(SAND_Y, (N[0] + 2 * N[1]) * PXM)];
}
function depthFit(s, y) {
  const N = depthNorm(s);
  if (!N) return 1;
  const z = (y / PXM - N[0]) / N[1], z0 = (clamp(N[0], 0, 30) - N[0]) / N[1];
  return Math.min(1, Math.exp(-0.5 * (z * z - z0 * z0)));
}
const moveFit = (s, y) => Math.min(1, depthFit(s, y) / 0.135);
function presence(g, s) {
  if (!g.night) return s.act === "night" ? "absent" : "active";
  if (s.act !== "day") return "active";
  return s.spawn?.at === "surface" ? "absent" : NIGHT_OF[s.sleep ?? "unknown"];
}
const activeNow = (g, s) => presence(g, s) !== "absent";
const sleepsNow = (g, s) => presence(g, s) === "asleep";
const bodyRoom = (s) => Math.max(s.hh * 2 + 8, s.hw * 3);
const fitsWater = (g, s, x) => g.seed >= 0 || groundY(g.seed, x) - SURFACE_Y >= bodyRoom(s);
const topY = (s) => SURFACE_Y + Math.min(s.hh, 8) + 2;
function freeY(g, key, x, y) {
  const s = SPECIES[SP[key]], hw = Math.min(s.hw, 13), hh = Math.min(s.hh, 8);
  for (let k = 0; k < 60 && solidAt(g.seed, x, y, hw, hh); k++) y -= 2;
  return y;
}
function restY(g, key, x) {
  const s = SPECIES[SP[key]];
  let top = groundY(g.seed, x);
  for (let dx = -s.hw; dx <= s.hw; dx += 3) top = Math.min(top, groundY(g.seed, x + dx));
  return freeY(g, key, x, top - s.hh - 1);
}
function sleepSpot(g, key, x) {
  const s = SPECIES[SP[key]];
  let best = null, low = -1;
  for (let dx = 0; dx <= SLEEP_REACH; dx += 4) for (const sx of dx ? [x - dx, x + dx] : [x]) {
    const gy = groundY(g.seed, sx), y = restY(g, key, sx);
    if (gy - y > s.hh + 4 || gy <= low) continue;
    low = gy;
    best = { x: sx, y };
  }
  return best;
}
const rollSlow = (d) => clamp(d / ROLL_R, ROLL_MIN, 1);
const leapRush = (y) => 1 + (LEAP_RUSH - 1) * clamp((LEAP_Y + LEAP_RUSH_R - y) / LEAP_RUSH_R, 0, 1);
const splashSize = (s) => Math.min(Math.sqrt(s.hw * s.hh) / SPLASH_BODY * LEAPS[s.leap].splash, SPLASH_MAX);
function startLeap(g, c) {
  const s = SPECIES[c.sp], L = LEAPS[s.leap];
  c.st = "leap";
  c.t = L.T;
  c.ty = c.y;
  c.vx = (c.vx < 0 ? -1 : 1) * L.vx;
  g.ev.push(["s", 0, r1(c.x), 0, r1(splashSize(s) * SPLASH_OUT)]);
}
const tooShallow = (g, s, x, nx) => g.seed < 0 && nx < x && sandY(g.seed, nx) < Math.max(SHORE_MIN, SURFACE_Y + bodyRoom(s));
function driftX(g, c, s, dx) {
  if (!tooShallow(g, s, c.x, c.x + dx)) {
    c.x += dx;
    return;
  }
  c.vx = Math.abs(c.vx);
  c.ux = Math.abs(c.ux ?? 0);
  if (c.cruise) c.cruise.vx = Math.abs(c.cruise.vx);
}
function tryMove(g, c, nx, ny, dt) {
  const s = SPECIES[c.sp], hw = Math.min(s.hw, 5), hh = Math.min(s.hh, 8);
  if (tooShallow(g, s, c.x, nx)) return false;
  const free = c.st === "surface" || c.st === "leap", [lo, hi] = free ? [6, SAND_Y - 1] : [topY(s), SAND_Y - 1];
  ny = clamp(ny, Math.min(lo, c.y), Math.max(hi, c.y));
  if (!free) {
    const f0 = moveFit(s, c.y), f1 = moveFit(s, ny);
    if (f1 < f0) ny = c.y + (ny - c.y) * f1;
  }
  if (!solidAt(g.seed, nx, ny, hw, hh)) {
    c.x = nx;
    c.y = ny;
    return true;
  }
  const up = c.y - 36 * dt;
  if (up >= lo && !solidAt(g.seed, c.x, up, hw, hh)) {
    c.y = up;
    return true;
  }
  const dn = c.y + 36 * dt;
  if (dn <= hi && !solidAt(g.seed, c.x, dn, hw, hh) && !solidAt(g.seed, nx, dn, hw, hh)) {
    c.y = dn;
    return true;
  }
  return false;
}
function goHide(g, c, s, t) {
  c.t = t;
  if (s.move === "still") {
    c.st = "hide";
    return;
  }
  const onAnem = s.spawn?.at === "anem" || !!c.home && feature(g.seed, Math.floor(c.home.x / CELL)).k === "anem";
  const want = onAnem ? ["anem"] : ["coral", "rock", "flat"], i0 = Math.floor(c.x / CELL);
  let bx = c.x, by = groundY(g.seed, c.x), bd = 90, found = false;
  for (let i = i0 - 3; i <= i0 + 3; i++) {
    const F = feature(g.seed, i);
    if (!want.includes(F.k)) continue;
    const px = F.x + (F.k === "flat" ? 13 : 6), py = F.k === "anem" ? F.gy - 8 : F.gy - F.hgt + 1, d = Math.hypot(px - c.x, py - c.y);
    if (d < bd) {
      bd = d;
      bx = px;
      by = py;
      found = true;
    }
  }
  if (!found) bx = c.x;
  c.tx = bx;
  c.ty = by;
  c.st = "dive";
}
function startFlee(g, c, dir, speed, vy = 0) {
  if (SPECIES[c.sp].school && !c.asleep) {
    c.panic = Math.max(c.panic, 1.6);
    c.vx = dir * speed;
    c.vy = vy;
    c.st = "school";
    return;
  }
  if (vy < 0 && roofGap(g.seed, c.x, c.y - Math.min(SPECIES[c.sp].hh, 8), 16) < 16) vy = 2;
  c.st = "flee";
  c.vx = dir * speed;
  c.vy = vy;
  c.t = randIn(FLEE_T);
}
function calm(g, c) {
  const s = SPECIES[c.sp];
  if (c.asleep && c.home) {
    c.tx = c.home.x;
    c.ty = c.home.y;
    c.st = "return";
    c.rs = CALM_SPEED;
    return;
  }
  if (s.school) {
    c.st = "school";
    return;
  }
  if (c.cruise) {
    c.st = "cruise";
    c.cruise.by = c.y;
    c.vx = c.cruise.vx;
    c.vy = 0;
    return;
  }
  const h = c.home ?? { x: c.x, y: c.y, r: 0 };
  let busy = false;
  if (!s.guard) {
    for (const d of g.divers.values()) if (Math.hypot(d.x - h.x, d.y - h.y) < 55) {
      busy = true;
      break;
    }
  }
  if (!busy) {
    c.tx = h.x;
    c.ty = h.y;
  } else {
    const nx = c.org ? clamp(c.x, c.org.x - HOME_R, c.org.x + HOME_R) : c.x;
    c.tx = nx;
    c.ty = s.bottom || s.move === "still" ? restY(g, s.key, nx) : clamp(c.y, 20, groundY(g.seed, nx) - 8);
  }
  c.st = "return";
  c.rs = CALM_SPEED;
}
function settle(g, c, x, y) {
  if (SPECIES[c.sp].move === "still") y = freeY(g, SPECIES[c.sp].key, x, y);
  c.x = x;
  c.y = y;
  c.home = { x, y, r: c.home ? c.home.r : 0 };
  c.st = c.asleep ? "sleep" : "idle";
  c.vx = 0;
  c.vy = 0;
}
function hurt(g, d, cost, text, stun) {
  d.score -= cost;
  d.stun = Math.max(d.stun, stun);
  d.ch = 0;
  d.log.nHurt++;
  d.log.hurt += cost;
  g.ev.push(["h", d.id, r1(d.x), r1(d.y), cost, text]);
}
function scare(g, c, fromX) {
  for (const q of g.cr) {
    if (q === c || q.sp !== c.sp || q.dead || Math.hypot(q.x - c.x, q.y - c.y) > 40) continue;
    if (SPECIES[q.sp].school) q.panic = Math.max(q.panic, 1.4);
    else if (q.st === "idle" || q.st === "cruise") startFlee(g, q, q.x >= fromX ? 1 : -1, 40, rand(-8, 8));
  }
}
function onTouched(g, c, d) {
  const s = SPECIES[c.sp], dir = c.x >= d.x ? 1 : -1;
  if (s.ride) c.ccd = 5;
  if (s.venom) hurt(g, d, s.venom.cost, s.venom.text, 0.7);
  if (s.bite && Math.random() < s.bite.p) hurt(g, d, s.bite.cost, s.bite.text, 0.7);
  switch (s.react) {
    case "stay":
      break;
    case "hide":
      goHide(g, c, s, s.hideT ?? 3);
      break;
    case "dive":
      goHide(g, c, s, s.hideT ?? 5);
      break;
    case "puff":
      c.puff = 6;
      startFlee(g, c, dir, s.fleeSpeed ?? 10);
      break;
    case "ink":
      g.inks.push({ x: c.x, y: c.y, born: g.time });
      g.ev.push(["k", 0, r1(c.x), r1(c.y)]);
      startFlee(g, c, dir, s.fleeSpeed ?? 60, -6);
      break;
    case "surface":
      c.st = "surface";
      c.up = 0;
      c.ux = dir * 18;
      c.uy = 30;
      c.pose = 0;
      break;
    case "attack":
      if (s.attack && Math.random() < s.attack.p) {
        c.st = "warn";
        c.t = s.attack.tele;
        c.who = d.id;
        c.tx = d.x;
        c.ty = d.y;
        c.bit = false;
      } else startFlee(g, c, dir, 45);
      break;
    case "flee":
      startFlee(g, c, dir, s.fleeSpeed ?? 45, c.y > groundY(g.seed, c.x) - 10 ? 0 : -4);
      scare(g, c, d.x);
      break;
  }
}
let idxGame = null, idxTime = -1;
const idx = /* @__PURE__ */ new Map();
function preyOf(g, keys) {
  if (idxGame !== g || idxTime !== g.time) {
    idx.clear();
    idxGame = g;
    idxTime = g.time;
    for (const q of g.cr) {
      const k = SPECIES[q.sp].key, l = idx.get(k);
      if (l) l.push(q);
      else idx.set(k, [q]);
    }
  }
  if (keys.length === 1) return idx.get(keys[0]) ?? [];
  const out = [];
  for (const k of keys) {
    const l = idx.get(k);
    if (l) for (const q of l) out.push(q);
  }
  return out;
}
function tryHunt(g, c, s) {
  const P = s.prey;
  if (c.pcd < 0) c.pcd = rand(2, P.cd[1]);
  if ((c.pcd -= 0.25) > 0) return;
  let best = P.range, prey = null;
  for (const q of preyOf(g, P.keys)) {
    if (q.dead || q.st === "hide" || q.st === "dive" || q.st === "leap") continue;
    const dd = Math.hypot(q.x - c.x, q.y - c.y);
    if (dd < best) {
      best = dd;
      prey = q;
    }
  }
  if (!prey) {
    c.pcd = 1;
    return;
  }
  c.st = "hunt";
  c.target = prey.id;
  c.t = 1.4;
}
function stepHunt(g, c, s, dt) {
  const P = s.prey, q = g.cr.find((k) => k.id === c.target);
  c.t -= dt;
  let done = !q || q.dead || q.st === "leap" || c.t <= 0;
  if (q && !done) {
    const dx = q.x - c.x, dy = q.y - c.y, m = Math.hypot(dx, dy) || 1;
    c.vx = dx / m * P.speed;
    c.vy = dy / m * P.speed;
    if (m < 5) {
      q.dead = true;
      done = true;
      g.ev.push(["e", 0, r1(q.x), r1(q.y)]);
      scare(g, q, c.x);
    } else if (!tryMove(g, c, c.x + c.vx * dt, c.y + c.vy * dt, dt)) done = true;
  }
  if (done) {
    c.pcd = randIn(P.cd);
    calm(g, c);
  }
}
function seekPrey(g, c, s) {
  const P = s.prey;
  if (!P.seek || !c.cruise) return;
  let n = 0, sx = 0, sy = 0;
  for (const q of preyOf(g, P.keys)) {
    if (q.dead) continue;
    if (Math.hypot(q.x - c.x, q.y - c.y) < P.seek) {
      n++;
      sx += q.x;
      sy += q.y;
    }
  }
  if (n < 6) return;
  const cx = sx / n, cy = sy / n, sp = Math.abs(c.cruise.vx);
  if (Math.abs(cx - c.x) > 34) c.cruise.vx = Math.sign(cx - c.x) * sp;
  c.cruise.by += clamp(cy - c.cruise.by, -2.5, 2.5);
}
function diverNear(divers, x, y, r) {
  for (const d of divers) if (Math.hypot(d.x - x, d.y - y) < r) return true;
  return false;
}
function stepOne(g, c, s, dt, divers, tick) {
  if (c.puff > 0) c.puff -= dt;
  switch (c.st) {
    case "sleep":
      break;
    // 睡覺：不動，人靠近也不躲
    case "idle": {
      if (s.shy && diverNear(divers, c.x, c.y, s.shy.r)) {
        goHide(g, c, s, s.shy.into === "dive" ? s.hideT ?? 5 : 2);
        break;
      }
      if (c.ccd > 0) c.ccd -= dt;
      else if (s.guard && s.attack) {
        const G = s.guard, hx = c.home ? c.home.x : c.x, hy = c.home ? c.home.y : c.y;
        const d = divers.find((q) => {
          const dx = q.x - hx, dy = q.y - hy;
          return Math.hypot(dx, dy) < G.r && (!G.cone || dy < 6 && Math.abs(dx) < -dy * 0.9 + 14);
        });
        if (d) {
          c.who = d.id;
          c.tx = d.x;
          c.ty = d.y;
          c.bit = false;
          c.ccd = 6;
          c.t = s.attack.tele;
          c.st = "warn";
          break;
        }
      }
      if (c.home && c.home.r > 0) {
        if (c.feed > 0 && g.ph === PH.STOP && (c.feed -= dt) <= 0) {
          c.feed = rand(0.7, 1.8);
          c.tx = g.coach.x + rand(-34, 34);
          c.ty = clamp(g.coach.y + rand(-10, 32), 10, SAND_Y - 10);
          c.st = "return";
          c.rs = 55;
          break;
        }
        const nx = c.home.x + Math.sin(g.time * 1.3 + c.ph) * c.home.r, ny = Math.max(topY(s), c.home.y + Math.sin(g.time * 2.1 + c.ph * 2) * c.home.r * 0.5);
        if (!solidAt(g.seed, nx, ny, Math.min(s.hw, 5), Math.min(s.hh, 8))) {
          c.x = nx;
          c.y = ny;
        }
      }
      if (tick && s.prey) tryHunt(g, c, s);
      break;
    }
    case "cruise": {
      const cr = c.cruise, wob = Math.sin(g.time * cr.wf + c.ph) * cr.amp, y0 = c.y;
      c.vx = cr.vx;
      if (tryMove(g, c, c.x + cr.vx * dt, cr.by + wob, dt)) {
        if (Math.abs(c.y - (cr.by + wob)) > 0.01) cr.by += c.y - y0;
      } else cr.vx = -cr.vx;
      if (g.seed < 0) {
        const dl = depthBand(s)[0], need = Math.max(dl + Math.min(s.hh, 8) + 6, SURFACE_Y + bodyRoom(s));
        const here = sandY(g.seed, c.x), ahead = sandY(g.seed, c.x + Math.sign(cr.vx) * 24);
        if (ahead < here && ahead < need) cr.vx = -cr.vx;
        if (c.y < dl) cr.by += 14 * dt;
      }
      if (s.leapEvery && g.seed >= 0 && (c.lcd = (c.lcd ?? Math.random() * s.leapEvery[1]) - dt) <= 0 && groundY(g.seed, c.x) > cr.by + LEAP_ROOM) {
        c.lcd = randIn(s.leapEvery);
        c.toLeap = true;
        c.st = "surface";
        c.up = 0;
        c.ux = cr.vx;
        break;
      }
      if (tick && s.prey) {
        seekPrey(g, c, s);
        tryHunt(g, c, s);
      }
      if (tick && s.curious) {
        const d = divers.find((q) => Math.abs(q.x - c.x) < 95 && Math.abs(q.y - c.y) < 70);
        if (d) {
          if (Math.abs(d.x - c.x) > 22) cr.vx = Math.sign(d.x - c.x) * Math.abs(cr.vx);
          cr.by += clamp(d.y - 8 - cr.by, -2.5, 2.5);
        }
      }
      if (tick && (s.client || s.ride)) {
        if (c.ccd > 0) c.ccd -= 0.25;
        else if (s.client) {
          const k = g.cr.find((q) => SPECIES[q.sp].cleaner && !q.dead && q.st !== "hide" && Math.hypot(q.x - c.x, q.y - c.y) < 56);
          if (k) {
            c.st = "clean";
            c.t = -1;
            c.tx = k.x + (c.x < k.x ? -1 : 1) * (s.hw + 3);
            c.ty = k.y - Math.min(s.hh, 5);
          }
        } else {
          const h = g.cr.find((q) => s.ride.includes(SPECIES[q.sp].key) && !q.dead && Math.hypot(q.x - c.x, q.y - c.y) < 170);
          if (h) {
            c.st = "ride";
            c.target = h.id;
          }
        }
      }
      break;
    }
    case "flee":
      if (!tryMove(g, c, c.x + c.vx * dt, c.y + c.vy * dt, dt)) c.vx = -c.vx;
      if ((c.t -= dt) <= 0) calm(g, c);
      break;
    case "return": {
      const dx = c.tx - c.x, dy = c.ty - c.y, m = Math.hypot(dx, dy);
      if (m < 2.5) {
        settle(g, c, c.tx, c.ty);
        break;
      }
      c.vx = dx / m * c.rs;
      c.vy = dy / m * c.rs;
      if (!tryMove(g, c, c.x + c.vx * dt, c.y + c.vy * dt, dt)) settle(g, c, c.x, c.y);
      break;
    }
    case "hide":
      if (s.shy && s.shy.into === "hide" && diverNear(divers, c.x, c.y, s.shy.r)) c.t = Math.max(c.t, 2);
      if ((c.t -= dt) <= 0) {
        if (s.move === "still") c.st = c.asleep ? "sleep" : "idle";
        else if (c.home) {
          c.tx = c.home.x;
          c.ty = c.home.y;
          c.st = "return";
          c.rs = CALM_SPEED;
        } else calm(g, c);
      }
      break;
    case "dive": {
      const dx = c.tx - c.x, dy = c.ty - c.y, m = Math.hypot(dx, dy) || 1, step = 60 * dt;
      const nx = c.x + dx / m * Math.min(step, m), ny = c.y + dy / m * Math.min(step, m);
      if (Math.abs(dx) > 1) c.vx = Math.sign(dx);
      if (m <= step + 0.5 || ny >= groundY(g.seed, nx) - 4 || solidAt(g.seed, nx, ny, Math.min(s.hw, 5), Math.min(s.hh, 8))) c.st = "hide";
      else {
        c.x = nx;
        c.y = ny;
      }
      break;
    }
    case "hunt":
      stepHunt(g, c, s, dt);
      break;
    case "warn":
      if ((c.t -= dt) <= 0) {
        const A = s.attack, dx = c.tx - c.x, dy = c.ty - c.y, m = Math.hypot(dx, dy) || 1;
        c.vx = dx / m * A.speed;
        c.vy = dy / m * A.speed;
        c.st = "charge";
        c.t = A.dur;
      }
      break;
    case "charge": {
      const A = s.attack, d = g.divers.get(c.who), nx = c.x + c.vx * dt, ny = clamp(c.y + c.vy * dt, topY(s), SAND_Y - 3);
      c.t -= dt;
      if (solidAt(g.seed, nx, ny, Math.min(s.hw, 5), Math.min(s.hh, 8))) c.t = 0;
      else {
        c.x = nx;
        c.y = ny;
      }
      if (d && !c.bit && Math.abs(d.x - c.x) < s.hw + 3 && Math.abs(d.y - c.y) < s.hh + 3) {
        c.bit = true;
        d.rt = 0;
        hurt(g, d, A.cost, A.text, STUN_T);
      }
      if (c.t <= 0 || c.bit) startFlee(g, c, c.vx >= 0 ? 1 : -1, 45);
      break;
    }
    case "surface": {
      const ux = c.ux || 4;
      if (c.up === 0) {
        const topY2 = Math.max(7, Math.min(s.hh, 12) - 2);
        const roll = s.fluke !== void 0 && !c.toLeap ? rollSlow(c.y - topY2) : 1;
        const fwd = c.toLeap ? ux * leapRush(c.y) : ux, rise = c.toLeap ? Math.abs(fwd) * LEAP_CLIMB : (c.uy || 12) * roll;
        const hw = Math.min(s.hw, 5), hh = Math.min(s.hh, 8), nx = c.x + fwd * dt, ny = c.y - rise * dt;
        if (c.toLeap && (tooShallow(g, s, c.x, nx) || c.cruise && groundY(g.seed, nx) <= c.cruise.by + LEAP_ROOM)) c.y = ny;
        else if (!solidAt(g.seed, nx, ny, hw, hh)) {
          c.x = nx;
          c.y = ny;
        } else if (!solidAt(g.seed, nx, c.y, hw, hh)) c.x = nx;
        else if (!solidAt(g.seed, c.x, ny, hw, hh)) c.y = ny;
        else c.ux = -ux;
        if (c.toLeap && c.y < LEAP_Y) {
          c.toLeap = false;
          c.vx = Math.sign(ux);
          startLeap(g, c);
          break;
        }
        if (c.y <= topY2) {
          c.y = topY2;
          c.up = 1;
          c.t = s.skim ? SKIM_T : s.fluke !== void 0 ? 0 : BREATH_T;
          if (s.blow) g.ev.push(["b", 0, r1(c.x), 0, c.sp, Math.sign(ux)]);
        }
      } else if (c.up === 1) {
        if ((s.skim || s.fluke !== void 0) && c.cruise) driftX(g, c, s, c.cruise.vx * (s.skim ? 0.6 : 1) * dt);
        if ((c.t -= dt) <= 0) {
          if (s.breath) c.air = randIn(s.breath);
          if (s.school) {
            c.st = "school";
            c.vy = 12;
            c.vx = Math.sign(ux) * s.school.speed;
          } else {
            c.up = 2;
            c.t = Math.random() < (s.fluke ?? 0) ? FLUKE_T : 0;
          }
        }
      } else if (c.cruise) {
        if (c.t > 0) c.t -= dt;
        c.y += 14 * (s.fluke !== void 0 ? rollSlow(c.y - Math.max(7, Math.min(s.hh, 12) - 2)) : 1) * dt;
        driftX(g, c, s, c.cruise.vx * (s.fluke !== void 0 ? 1 : 0.6) * dt);
        const floor = groundY(g.seed, c.x) - Math.min(s.hh, 8) - 6;
        if (c.y >= Math.min(c.cruise.by, floor)) {
          c.y = c.cruise.by = Math.min(c.cruise.by, floor);
          c.st = "cruise";
          c.vx = c.cruise.vx;
        }
      } else {
        const hw = Math.min(s.hw, 5), hh = Math.min(s.hh, 8), nx = c.x + Math.sign(ux) * 5 * dt;
        c.y += 14 * dt;
        if (!solidAt(g.seed, nx, c.y, hw, hh)) c.x = nx;
        const floor = restY(g, s.key, c.x);
        if (c.y >= floor || solidAt(g.seed, c.x, c.y, hw, hh)) settle(g, c, c.x, Math.min(c.y, floor));
      }
      break;
    }
    case "leap": {
      const L = LEAPS[s.leap], u = 1 - (c.t -= dt) / L.T;
      driftX(g, c, s, c.vx * dt);
      if (u < 1) {
        c.y = c.ty + (9 - c.ty) * u - Math.sin(Math.PI * u) * (c.ty * 0.5 + L.h);
        break;
      }
      g.ev.push(["s", 0, r1(c.x), 0, r1(splashSize(s))]);
      c.y = Math.max(9, topY(s));
      if (c.cruise) {
        c.st = "surface";
        c.up = 2;
        c.t = 0;
        c.ux = Math.sign(c.vx);
      } else {
        c.st = "school";
        c.t = LEAP_AGAIN;
        c.panic = 0.3;
        c.vx = Math.sign(c.vx) * 16;
        c.vy = 2;
      }
      break;
    }
    case "clean": {
      if (c.t < 0) {
        const dx = c.tx - c.x, dy = c.ty - c.y, m = Math.hypot(dx, dy);
        c.vx = dx / (m || 1) * 20;
        c.vy = dy / (m || 1) * 20;
        if (m < 3 || !tryMove(g, c, c.x + c.vx * dt, c.y + c.vy * dt, dt)) c.t = rand(6, 10);
      } else if ((c.t -= dt) <= 0) {
        c.ccd = 40;
        calm(g, c);
      }
      break;
    }
    case "ride": {
      const h = g.cr.find((q) => q.id === c.target);
      if (!h || h.dead || h.st === "hide") {
        c.ccd = 2;
        calm(g, c);
        break;
      }
      const hs = SPECIES[h.sp];
      const tx = h.x + Math.sin(c.ph) * hs.hw * 0.4, ty = Math.max(Math.min(h.y + Math.min(hs.hh, 9) + 1, SAND_Y - 2), SURFACE_Y + Math.min(s.hh, 8) + 1), m = Math.hypot(tx - c.x, ty - c.y);
      c.vx = h.vx || (h.cruise ? h.cruise.vx : 0);
      if (m > 4) {
        c.vx = (tx - c.x) / m * 70;
        if (!tryMove(g, c, c.x + c.vx * dt, c.y + (ty - c.y) / m * 70 * dt, dt)) {
          c.ccd = 3;
          calm(g, c);
        }
      } else if (!solidAt(g.seed, tx, ty, Math.min(s.hw, 5), Math.min(s.hh, 8))) {
        c.x = tx;
        c.y = ty;
      }
      break;
    }
    case "school":
      break;
  }
}
function stepCreatures(g, dt) {
  const divers = [...g.divers.values()], coach = g.coach;
  g.huntAcc += dt;
  const tick = g.huntAcc >= 0.25;
  if (tick) g.huntAcc = 0;
  const active = [];
  for (const c of g.cr) {
    let near = false, keep = Math.abs(c.x - coach.x) < FREE_R;
    for (const d of divers) {
      const ax = Math.abs(c.x - d.x);
      if (ax < ACTIVE_R) near = true;
      if (ax < FREE_R) keep = true;
    }
    if (!keep) {
      c.dead = true;
      if (c.cell !== void 0) {
        const cx = c.cell * CELL;
        let far = Math.abs(cx - coach.x) > FREE_R;
        for (const d of divers) if (Math.abs(cx - d.x) <= FREE_R) far = false;
        if (far) {
          g.spawned.delete(c.cell);
          if (c.lmz !== void 0) g.lmDone.delete(c.lmz);
        }
      }
      continue;
    }
    if (near || c.st === "warn" || c.st === "charge") active.push(c);
  }
  stepSchools(g, active, divers, dt);
  for (const c of active) {
    const s = SPECIES[c.sp];
    if (s.breath && (c.air -= dt) <= 0 && (c.st === "idle" || c.st === "cruise" || c.st === "school")) {
      c.air = s.breath[1];
      c.st = "surface";
      c.up = 0;
      c.uy = 14;
      c.pose = 0;
      c.ux = c.cruise ? c.cruise.vx * 0.6 : c.vx < 0 ? -6 : 6;
    }
    if (c.st === "school") {
      if (tick && s.prey && c.panic <= 0) tryHunt(g, c, s);
    } else stepOne(g, c, s, dt, divers, tick);
  }
  g.inks = g.inks.filter((k) => g.time - k.born < 6);
  g.cr = g.cr.filter((c) => !c.dead);
}
export {
  activeNow,
  addCreature,
  bodyRoom,
  calm,
  depthBand,
  depthFit,
  fitsWater,
  freeY,
  hurt,
  leapRush,
  moveFit,
  onTouched,
  presence,
  restY,
  sleepSpot,
  sleepsNow,
  startFlee,
  startLeap,
  stepCreatures,
  tooShallow,
  topY,
  tryMove
};
//# sourceMappingURL=creatures.js.map
