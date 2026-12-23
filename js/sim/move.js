import { DIVER_SPEED, DIVER_HW, DIVER_HH, DPV_MULT, SAND_Y, CHARGE_T, REACH_T, REACH_MIN, REACH_MAX } from "../rules.js?v=1.0.131";
import { solidAt } from "../terrain.js?v=1.0.131";
import { clamp } from "../util.js?v=1.0.131";
const diverSpeed = (reaching, charging, dpv) => DIVER_SPEED * (reaching ? 0.2 : charging ? 0.6 : 1) * (dpv ? DPV_MULT : 1);
const diverBlocked = (seed, x, y) => solidAt(seed, x, y, DIVER_HW, DIVER_HH);
function moveDiver(seed, p, dx, dy, sp, dt) {
  const m = Math.hypot(dx, dy);
  if (m > 1) {
    dx /= m;
    dy /= m;
  }
  const nx = p.x + dx * sp * dt;
  if (!diverBlocked(seed, nx, p.y)) p.x = nx;
  const ny = clamp(p.y + dy * sp * dt, 6, SAND_Y - 4);
  if (!diverBlocked(seed, p.x, ny)) p.y = ny;
  if (diverBlocked(seed, p.x, p.y)) p.y = Math.max(6, p.y - 40 * dt);
}
function reachExt(rt) {
  const t = REACH_T - rt;
  return t < 0.18 ? t / 0.18 : t < 0.28 ? 1 : Math.max(0, 1 - (t - 0.28) / 0.12);
}
function armStep(a, k, pk, dt) {
  if (a.rt > 0) {
    a.rt -= dt;
    return false;
  }
  if (k) {
    a.ch = Math.min(1, a.ch + dt / CHARGE_T);
    return false;
  }
  const fire = !!pk && a.ch > 0;
  if (fire) {
    a.rt = REACH_T;
    a.rl = REACH_MIN + (REACH_MAX - REACH_MIN) * a.ch;
  }
  a.ch = 0;
  return fire;
}
export {
  armStep,
  diverBlocked,
  diverSpeed,
  moveDiver,
  reachExt
};
//# sourceMappingURL=move.js.map
