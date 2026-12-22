import { SPECIES } from "../species.js?v=1.0.89";
import { floorGap, roofGap, sandY } from "../terrain.js?v=1.0.89";
import { ROOF_GAP, SCHOOL_HOME_R, SURFACE_Y, LEAP_Y, LEAP_CLIMB, LEAP_WITH_R, SCARE_T } from "../rules.js?v=1.0.89";
import { clamp, randIn } from "../util.js?v=1.0.89";
import { PH } from "./types.js?v=1.0.89";
import { tryMove, tooShallow, depthBand, bodyRoom, startLeap, leapRush } from "./creatures.js?v=1.0.89";
let phase = 0;
const TRAVEL_DIR = -1;
const flow = (g, x) => 0.5 + 0.5 * Math.sin(g.time * 0.07 + x * 2e-3 + g.seed);
function stepSchools(g, active, divers, dt) {
  const fish = active.filter((c) => c.st === "school");
  if (!fish.length) return;
  const predators = active.filter((c) => SPECIES[c.sp].prey && c.st !== "hide");
  const feeding = g.ph === PH.STOP, grids = /* @__PURE__ */ new Map();
  for (const c of fish) {
    let gr = grids.get(c.sp);
    if (!gr) grids.set(c.sp, gr = /* @__PURE__ */ new Map());
    const R = SPECIES[c.sp].school.sense, k = Math.floor(c.x / R) * 64 + Math.floor((c.y + 64) / R);
    const l = gr.get(k);
    if (l) l.push(c);
    else gr.set(k, [c]);
  }
  const bigs = active.filter((q) => !q.dead && SPECIES[q.sp].hw >= 9 && q.st !== "hide");
  const eaters = /* @__PURE__ */ new Map();
  const eatersOf = (sp) => {
    let l = eaters.get(sp);
    if (!l) {
      const key = SPECIES[sp].key;
      eaters.set(sp, l = predators.filter((p) => SPECIES[p.sp].prey.keys.includes(key)));
    }
    return l;
  };
  const n = fish.length, ax = new Float32Array(n), ay = new Float32Array(n), du = new Float32Array(n);
  const turns = n > 1200 ? 3 : n > 500 ? 2 : 1;
  phase++;
  for (let i = 0; i < n; i++) {
    const c = fish[i], s = SPECIES[c.sp], P = s.school;
    if (turns > 1 && (c.id + phase) % turns) {
      ax[i] = c.fx ?? 0;
      ay[i] = c.fy ?? 0;
      continue;
    }
    let cnt = 0, sumX = 0, sumY = 0, sumVx = 0, sumVy = 0, sumU = 0, fx = 0, fy = 0, near = 0, chased = c.scare ?? 0;
    const aliR = P.sepR * 2 + (P.sense - P.sepR * 2) * c.urge, sense2 = P.sense * P.sense;
    const gr = grids.get(c.sp), gx = Math.floor(c.x / P.sense), gy = Math.floor((c.y + 64) / P.sense);
    for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) {
      const cell = gr.get((gx + ox) * 64 + gy + oy);
      if (!cell) continue;
      for (const q of cell) {
        if (q === c) continue;
        const dx = q.x - c.x, dy = q.y - c.y;
        if (dx > P.sense || dx < -P.sense || dy > P.sense || dy < -P.sense) continue;
        const d2 = dx * dx + dy * dy;
        if (d2 > sense2) continue;
        const d = Math.sqrt(d2);
        cnt++;
        sumX += q.x;
        sumY += q.y;
        sumU += q.urge;
        if (d < aliR) {
          near++;
          sumVx += q.vx;
          sumVy += q.vy;
        }
        if (d < P.sepR && d > 0.01) {
          const k = (P.sepR - d) / P.sepR * P.sep;
          fx -= dx / d * k;
          fy -= dy / d * k;
        }
        if (q.panic > 0.3 && c.panic < q.panic - 0.2) c.panic = q.panic - 0.2;
        if ((q.scare ?? 0) > chased) chased = q.scare;
      }
    }
    if (cnt) {
      if (near) {
        const w = P.ali * (0.3 + 0.7 * c.urge);
        fx += (sumVx / near - c.vx) * w;
        fy += (sumVy / near - c.vy) * w;
      }
      fx += (sumX / cnt - c.x) * P.coh;
      fy += (sumY / cnt - c.y) * P.coh;
    }
    const want = clamp(P.urge + (flow(g, c.x) - 0.5) * 0.8, 0, 1);
    du[i] = ((cnt ? sumU / cnt - c.urge : 0) * 1.5 + (want - c.urge) * 0.5 + (Math.random() - 0.5) * 0.7) * dt * turns;
    fx += TRAVEL_DIR * P.travel * c.urge;
    let fear = P.fear;
    if (P.escort) {
      let bx = 0, by = 0, bd = 150;
      for (const d of divers) {
        const dd = Math.hypot(d.x - c.x, d.y - c.y);
        if (dd < bd) {
          bd = dd;
          bx = d.x;
          by = d.y + 9;
        }
      }
      for (const q of bigs) {
        const dd = Math.hypot(q.x - c.x, q.y - c.y);
        if (dd < bd) {
          bd = dd;
          bx = q.x;
          by = q.y + SPECIES[q.sp].hh + 4;
        }
      }
      if (bd < 150) {
        fx += clamp((bx - c.x) * 1.2, -50, 50);
        fy += clamp((by - c.y) * 1.2, -50, 50);
        fear = 5;
      }
    }
    if (feeding && !s.prey && Math.abs(c.x - g.coach.x) < 220) {
      const tx = g.coach.x + Math.sin(c.ph * 7 + g.time * 0.9) * 30, ty = g.coach.y + 10 + Math.cos(c.ph * 5 + g.time * 1.3) * 18;
      fx += clamp((tx - c.x) * 1.6, -60, 60);
      fy += clamp((ty - c.y) * 1.6, -60, 60);
      fear *= 0.45;
    }
    const alt = P.alt ?? 8, hh = Math.min(s.hh, 8), gap = Math.min(floorGap(g.seed, c.x, c.y + hh, alt + 10), floorGap(g.seed, c.x + Math.sign(c.vx) * 12, c.y + hh, alt + 10)), low = gap < alt + 8;
    const roof = roofGap(g.seed, c.x, c.y - hh, ROOF_GAP + 8), high = roof < ROOF_GAP + 8;
    const flee = (dx, dy, k) => {
      let kx = dx * k, ky = dy * k;
      if (low && ky > 0 || high && ky < 0) {
        kx += (dx !== 0 ? Math.sign(dx) : c.ph > 3.14 ? 1 : -1) * Math.abs(ky);
        ky = 0;
      }
      fx += kx;
      fy += ky;
    };
    for (const d of divers) {
      const dx = c.x - d.x, dy = c.y - d.y, dd = Math.hypot(dx, dy);
      if (dd < fear && dd > 0.01) {
        flee(dx / dd, dy / dd, (1 - dd / fear) * 240);
        c.panic = Math.max(c.panic, 0.6);
      }
    }
    for (const p of eatersOf(c.sp)) {
      if (p === c) continue;
      const hunting = p.st === "hunt" || p.st === "charge", rad = P.fear * (hunting ? 1.7 : 0.7);
      const dx = c.x - p.x, dy = c.y - p.y, dd = Math.hypot(dx, dy);
      if (dd < rad && dd > 0.01) {
        flee(dx / dd, dy / dd, (1 - dd / rad) * 300);
        c.panic = Math.max(c.panic, hunting ? 1.2 : 0.4);
      }
    }
    if (c.home) {
      const stay = P.anchor ?? P.stay * (1 - c.urge) * (1 - c.urge);
      fx += (c.home.x - c.x) * stay;
      fy += (Math.min(c.home.y, c.y + gap - alt - 4) - c.y) * stay;
      c.scare = chased;
      if (!P.anchor && c.urge > 0.45 && chased <= 0) {
        const k = Math.min(1, (c.urge - 0.45) * 4 * dt);
        c.home.x += (c.x - c.home.x) * k;
        c.home.y += (c.y - c.home.y) * k;
      }
      if (chased > 0) {
        const over = Math.abs(c.x - c.home.x) - SCHOOL_HOME_R;
        if (over > 0) fx -= Math.sign(c.x - c.home.x) * Math.min(260, over * 3);
      }
    }
    const [dl, dh] = depthBand(s);
    const dlHere = Math.min(dl, c.y + gap - alt - 6);
    if (c.y < dlHere) fy += (dlHere - c.y) * 3;
    else if (c.y > dh) fy -= (c.y - dh) * 3;
    if (g.seed < 0) {
      const short = Math.max(dl + alt + 6, SURFACE_Y + bodyRoom(s)) - sandY(g.seed, c.x);
      if (short > 0) {
        fx += Math.min(90, short * 3);
        if (c.home) c.home.x += 24 * dt;
      }
    }
    if (c.band) {
      const lift = Math.min(0, c.y + gap - alt - 6 - c.band[1]), b0 = Math.max(14, Math.min(dl, c.y + gap - alt - 10), c.band[0] + lift), b1 = Math.max(b0 + 4, c.band[1] + lift);
      if (c.y < b0) fy += (b0 - c.y) * 2;
      else if (c.y > b1) fy -= (c.y - b1) * 2;
    }
    if (high && gap + roof < alt + ROOF_GAP + 2) fy += (gap - roof) * 9;
    else {
      if (gap < alt) fy -= (alt - gap) * 8;
      if (roof < ROOF_GAP) fy += (ROOF_GAP - roof) * 8;
    }
    ax[i] = c.fx = fx;
    ay[i] = c.fy = fy;
  }
  for (let i = 0; i < n; i++) {
    const c = fish[i], P = SPECIES[c.sp].school;
    c.urge = clamp(c.urge + du[i], 0, 1);
    c.vx += ax[i] * dt;
    c.vy += ay[i] * dt;
    const sp = Math.hypot(c.vx, c.vy) || 0.01, want = P.speed * (c.panic > 0 ? 2.6 : 1), next = sp + (want - sp) * Math.min(1, 4 * dt);
    c.vx *= next / sp;
    c.vy *= next / sp;
    if (c.panic > 0) c.panic -= dt;
    c.scare = c.panic > 0 ? SCARE_T : Math.max(0, (c.scare ?? 0) - dt);
    const S0 = SPECIES[c.sp];
    if (S0.leapEvery) {
      const was = c.lcd ?? Math.random() * S0.leapEvery[1];
      c.lcd = was - dt;
      if (was > 0 && c.lcd <= 0 && S0.leapWith) {
        let n2 = S0.leapWith;
        for (const q of fish) {
          if (n2 <= 0) break;
          if (q !== c && q.sp === c.sp && (q.lcd ?? 1) > 0 && Math.hypot(q.x - c.x, q.y - c.y) < LEAP_WITH_R) {
            q.lcd = 0;
            q.vx = Math.abs(q.vx) * Math.sign(c.vx || 1);
            n2--;
          }
        }
      }
      if (c.lcd <= 0 && c.y >= LEAP_Y) {
        const f = P.speed * leapRush(c.y);
        c.vx = (c.vx < 0 ? -1 : 1) * f;
        c.vy = -f * LEAP_CLIMB;
      }
    }
    if (c.t > 0) c.t -= dt;
    else if (S0.leap && c.y < LEAP_Y && (S0.leapEvery ? (c.lcd ?? 1) <= 0 : c.panic > 0.5)) {
      if (S0.leapEvery) c.lcd = randIn(S0.leapEvery);
      startLeap(g, c);
      continue;
    }
    if (tooShallow(g, S0, c.x, c.x + c.vx * dt)) c.vx = 0;
    if (!tryMove(g, c, c.x + c.vx * dt, c.y + c.vy * dt, dt)) {
      c.vx = -c.vx;
      c.vy = -c.vy * 0.5;
    }
  }
}
export {
  flow,
  stepSchools
};
//# sourceMappingURL=boids.js.map
