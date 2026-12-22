import { DIVER_SPEED, DIVER_HW, DIVER_HH, DPV_MULT, SAND_Y } from "../rules.js?v=1.0.120";
import { solidAt } from "../terrain.js?v=1.0.120";
import { clamp } from "../util.js?v=1.0.120";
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
export {
  diverBlocked,
  diverSpeed,
  moveDiver
};
//# sourceMappingURL=move.js.map
