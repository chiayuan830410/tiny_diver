import { PRED_PULL, PRED_SNAP } from "../rules.js?v=1.0.138";
import { moveDiver, diverSpeed, armStep, reachExt } from "../sim/move.js?v=1.0.138";
import { getInput } from "./input.js?v=1.0.138";
import { S } from "./state.js?v=1.0.138";
const HIST_MS = 1500;
const P = { x: 0, y: 0, live: false, hist: [] };
const A = { ch: 0, rt: 0, rl: 0, pk: 0 };
function predictMe(now, dt) {
  const d = S.divers.get(S.myId);
  if (!S.guest || !d || d.state !== 0) {
    P.live = false;
    return;
  }
  if (!P.live) {
    P.x = d.x;
    P.y = d.y;
    P.hist.length = 0;
    P.live = true;
    A.ch = d.ch;
    A.rt = 0;
    A.rl = 0;
    A.pk = 0;
  }
  const i = getInput();
  armStep(A, i.k, A.pk, dt);
  A.pk = i.k;
  const reaching = A.rt > 0;
  d.ch = A.ch;
  d.ext = reaching ? reachExt(A.rt) * A.rl : 0;
  moveDiver(S.seed, P, i.dx, i.dy, diverSpeed(reaching, A.ch > 0, d.dpv > 0), dt);
  P.hist.push({ t: now, x: P.x, y: P.y });
  while (P.hist.length && now - P.hist[0].t > HIST_MS) P.hist.shift();
  d.rx = P.x;
  d.ry = P.y;
  if (!reaching && Math.abs(i.dx) > 0.15) d.face = i.dx > 0 ? 1 : -1;
}
function reconcile(now) {
  const d = S.divers.get(S.myId);
  if (!P.live || !d) return;
  const at = now - S.lagMs, past = P.hist.find((h) => h.t >= at) ?? P;
  const ex = d.x - past.x, ey = d.y - past.y;
  if (Math.hypot(ex, ey) > PRED_SNAP) {
    P.x = d.x;
    P.y = d.y;
    P.hist.length = 0;
    return;
  }
  const mx = ex * PRED_PULL, my = ey * PRED_PULL;
  P.x += mx;
  P.y += my;
  for (const h of P.hist) {
    h.x += mx;
    h.y += my;
  }
}
export {
  predictMe,
  reconcile
};
//# sourceMappingURL=predict.js.map
