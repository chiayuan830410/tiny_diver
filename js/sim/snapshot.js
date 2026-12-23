import { VIEW_X, VIEW_Y, VIEW_W, WORLD_H, NET_KEY, NET_FAR, NET_MARGIN } from "../rules.js?v=1.0.139";
import { tripPose } from "./surfacing.js?v=1.0.139";
import { SPECIES } from "../species.js?v=1.0.139";
import { r1 } from "../util.js?v=1.0.139";
import { chasing } from "./coach.js?v=1.0.139";
import { PH } from "./types.js?v=1.0.139";
import { reachExt } from "./touch.js?v=1.0.139";
const LOOK = { NORMAL: 0, HIDE: 1, UP: 2, WARN: 3, CHARGE: 4, GRAZE: 5, PUFF: 6, LEAP: 7, CLEAN: 8, SLEEP: 9 };
const newMemo = () => ({ rows: /* @__PURE__ */ new Map(), n: 0 });
function look(c) {
  if (c.st === "hide") return LOOK.HIDE;
  if (c.st === "sleep") return LOOK.SLEEP;
  if (c.st === "warn") return LOOK.WARN;
  if (c.st === "charge") return LOOK.CHARGE;
  if (c.st === "surface") return LOOK.UP;
  if (c.st === "leap") return LOOK.LEAP;
  if (c.st === "clean" && c.t > 0) return LOOK.CLEAN;
  if (c.puff > 0) return LOOK.PUFF;
  return c.pose ? LOOK.GRAZE : LOOK.NORMAL;
}
function dir(c) {
  if (c.trip) return c.trip.dir;
  if (c.st === "sleep" || c.st === "idle" || c.st === "hide" || c.st === "warn" || c.st === "dive" || c.st === "clean" && c.t > 0) return 0;
  return Math.abs(c.vx) < 0.5 ? 0 : Math.sign(c.vx);
}
function makeSnap(g) {
  const c = g.coach;
  const s = {
    t: "s",
    sd: g.seed,
    nt: g.night ? 1 : 0,
    a: r1(g.air),
    ph: g.ph,
    gw: r1(g.gw),
    ga: r1(g.ga),
    dp: Math.round(g.dp * 100) / 100,
    sl: g.ph === PH.STOP ? Math.ceil(g.pt) : g.ph === PH.BOAT ? r1(g.pt) : 0,
    c: [r1(c.x), r1(c.y), c.st === 0 && c.stop > 0 && g.ph === PH.BOTTOM ? 3 : c.st, c.dpv > 0 || chasing(c) ? 1 : 0, c.dir],
    d: [...g.divers.values()].map((d) => [
      d.id,
      r1(d.x),
      r1(d.y),
      d.score,
      Math.round(d.ch * 100) / 100,
      d.lock > 0 ? 2 : d.tow ? 3 : d.stun > 0 ? 1 : 0,
      d.face,
      d.rt > 0 ? r1(reachExt(d.rt) * d.rl) : 0,
      d.dpv > 0 && !d.tow ? Math.ceil(d.dpv) : 0
      // 被教練拖著：水推收起來
    ]),
    ev: g.ev,
    cr: []
  };
  g.ev = [];
  return s;
}
function rowOf(o) {
  const row = [o.id, o.sp, Math.round(o.x * 2) / 2, Math.round(o.y * 2) / 2, look(o), dir(o)];
  if (o.trip) {
    const [tilt, squash, bend] = tripPose(SPECIES[o.sp], o.trip);
    if (tilt || squash !== 1 || bend) row.push(Math.round(tilt * 100), Math.round(squash * 100), Math.round(bend * 100));
  }
  return row;
}
function around(g, d) {
  const out = g.cr.filter((o) => Math.abs(o.x - d.x) < VIEW_X + SPECIES[o.sp].hw && Math.abs(o.y - d.y) < VIEW_Y);
  for (const o of out) d.log.seen.add(SPECIES[o.sp].key);
  return out;
}
function onScreen(d, o, v) {
  const camX = d.x - v.w / 2 + 20, camY = v.h >= WORLD_H + 34 ? -34 : Math.min(Math.max(d.y - v.h * 0.62, -34), WORLD_H - v.h), m = NET_MARGIN + SPECIES[o.sp].hw;
  return o.x > camX - m && o.x < camX + v.w + m && o.y > camY - m && o.y < camY + v.h + m;
}
function snapFor(g, base, id) {
  const d = g.divers.get(id);
  return { ...base, cr: d ? around(g, d).map(rowOf) : [] };
}
function snapDelta(g, base, id, memo, view = { w: VIEW_W, h: WORLD_H + 34 }) {
  const d = g.divers.get(id), n = memo.n++, key = n % NET_KEY === 0, farTurn = n % NET_FAR === 0, cr = [], here = /* @__PURE__ */ new Set();
  if (key) memo.rows.clear();
  for (const o of d ? around(g, d) : []) {
    const row = rowOf(o), text = row.join(), rest = row[1] + "," + row.slice(4).join(), last = memo.rows.get(o.id);
    here.add(o.id);
    if (last && !farTurn && !onScreen(d, o, view)) continue;
    if (last && text === last[0] && !last[1]) continue;
    memo.rows.set(o.id, [text, !!last && text !== last[0], rest]);
    cr.push(last && rest === last[2] ? [row[0], row[2], row[3]] : row);
  }
  const rm = [];
  for (const k of memo.rows.keys()) if (!here.has(k)) {
    memo.rows.delete(k);
    rm.push(k);
  }
  return { ...base, ev: [], cr, n, k: key ? 1 : 0, rm };
}
export {
  LOOK,
  makeSnap,
  newMemo,
  onScreen,
  snapDelta,
  snapFor
};
//# sourceMappingURL=snapshot.js.map
