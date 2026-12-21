import { SAND_Y, CELL, COACH_ALT, COACH_RISE, REEF_EXTRA, SHELF_ZONE, SHELF_P, SHELF_RAMP, SHELF_TOP, SHELF_Y } from "./rules.js?v=ee44ed6f0c";
import { hash } from "./util.js?v=ee44ed6f0c";
const ZONE = 480;
const LM_TYPES = ["rocks", "reef", "cave", "wreck", "plane"];
const LM_W = { rocks: 126, reef: 120, cave: 130, wreck: 150, plane: 112 };
const LM_H = { rocks: 62, reef: 40, cave: 0, wreck: 58, plane: 40 };
const LM_SOLID = {
  rocks: [[6, -16, 120, 0], [2, -10, 124, 0], [22, -58, 104, -30], [28, -62, 94, -58], [18, -52, 108, -34]],
  // 上下兩層石頭，中間夾一條橫向的洞
  reef: [[6, -22, 52, 0], [2, -10, 52, 0], [36, -40, 114, -22], [30, -34, 40, -22]],
  // 珊瑚礁：左邊是礁體，右邊伸出一大片礁棚，底下是可以鑽進去的凹洞
  cave: [[0, -72, 130, -36], [12, -78, 116, -72]],
  // 岩拱：頂是實心的，底下是通道
  wreck: [[0, -36, 66, -30], [84, -36, 150, -30], [4, -6, 146, 0], [0, -30, 6, -6], [-6, -40, 4, -30]],
  // 沉船：甲板（中間有艙口）、船底、船頭；船尾破了
  plane: [[12, -24, 94, -13], [4, -38, 13, -24], [2, -21, 12, -15]]
  // 飛機：機身架高，底下可以鑽
};
function landmark(seed, z) {
  if (z < 0) return null;
  const h = hash(seed * 5381 + z * 9973 | 0), h2 = hash(seed * 131 + z * 7127 | 0);
  if (z > 0 && h < 0.1) return null;
  const pick = (Math.floor(hash(seed * 17 + 4421 | 0) * 5) + z * 2 + (hash(seed * 29 + z * 613 | 0) < 0.3 ? 1 : 0)) % 5;
  const type = LM_TYPES[pick], w = LM_W[type];
  const lx = z * ZONE + 150 + Math.floor(h2 * (ZONE - 190 - w));
  if (shelfH(seed, lx - 70) > 0 || shelfH(seed, lx + w / 2) > 0 || shelfH(seed, lx + w + 70) > 0) return null;
  return { type, w, z, v: h2, x: lx };
}
function lmAt(seed, x) {
  const L = landmark(seed, Math.floor(x / ZONE));
  return L && x >= L.x - 8 && x <= L.x + L.w + 8 ? L : null;
}
const GCOL = 6;
function shelfH(seed, x) {
  const z = Math.floor(x / SHELF_ZONE);
  if (hash(seed * 4513 + z * 9241 | 0) > SHELF_P) return 0;
  const span = SHELF_RAMP * 2 + SHELF_TOP, x0 = z * SHELF_ZONE + hash(seed * 337 + z * 5701 | 0) * (SHELF_ZONE - span);
  if (x0 < 400) return 0;
  const d = x - x0;
  if (d <= 0 || d >= span) return 0;
  const u = d < SHELF_RAMP ? d / SHELF_RAMP : d > SHELF_RAMP + SHELF_TOP ? (span - d) / SHELF_RAMP : 1;
  return (SAND_Y - SHELF_Y) * u * u * (3 - 2 * u);
}
const isLagoon = (seed, x) => shelfH(seed, x) >= (SAND_Y - SHELF_Y) * 0.97;
const gcache = /* @__PURE__ */ new Map();
function gh(seed, x) {
  const col = Math.floor(x / GCOL), key = seed * 100003 + col;
  const hit = gcache.get(key);
  if (hit !== void 0) return hit;
  const cxm = col * GCOL + 3;
  let v = 0;
  if (cxm > 70) {
    let fade = 1;
    const z0 = Math.floor(cxm / ZONE);
    for (const z of [z0 - 1, z0, z0 + 1]) {
      const L = landmark(seed, z);
      if (!L) continue;
      const d = cxm < L.x ? L.x - cxm : cxm > L.x + L.w ? cxm - L.x - L.w : 0;
      fade = Math.min(fade, Math.max(0, (d - 14) / 46));
    }
    const u = cxm / 84, i = Math.floor(u), f = u - i, sm = f * f * (3 - 2 * f);
    const a = hash(seed * 911 + i * 3571 | 0), b = hash(seed * 911 + (i + 1) * 3571 | 0);
    const n = Math.max(0, a + (b - a) * sm - 0.16) / 0.84;
    const u2 = cxm / 23, i2 = Math.floor(u2), f2 = u2 - i2;
    const r2 = hash(seed * 577 + i2 * 811 | 0), r3 = hash(seed * 577 + (i2 + 1) * 811 | 0);
    if (n > 0 && fade > 0) {
      const rough = (r2 + (r3 - r2) * f2) * 9 + (hash(seed * 13 + col * 7 | 0) - 0.5) * 3;
      v = Math.round((n * 34 + 5 + rough + Math.sqrt(n) * REEF_EXTRA) * Math.min(1, fade * 1.4) * Math.min(1, (cxm - 70) / 60));
    }
    if (v < 3) v = 0;
    const sh = shelfH(seed, cxm);
    if (sh > 0) v = Math.max(v, Math.round(sh + (hash(seed * 13 + col * 7 | 0) - 0.5) * 3 + (r2 + (r3 - r2) * f2) * 5));
  }
  if (gcache.size > 6e3) gcache.clear();
  gcache.set(key, v);
  return v;
}
function rockAt(seed, x) {
  const i = Math.floor(x / CELL);
  for (const j of [i, i - 1]) {
    const F = feature(seed, j);
    if (F.k === "rock" && x >= F.x - 1 && x <= F.x + 13 || F.k === "flat" && x >= F.x - 2 && x <= F.x + 28) return SAND_Y - gh(seed, x) - (F.gy - F.hgt) > 0 ? SAND_Y - gh(seed, x) - (F.gy - F.hgt) : 0;
  }
  return 0;
}
const groundY = (seed, x) => SAND_Y - gh(seed, x) - rockAt(seed, x);
function solidAt(seed, x, y, hw, hh) {
  for (let px = x - hw + 1; ; px += GCOL) {
    const q = Math.min(px, x + hw - 1);
    if (y + hh > groundY(seed, q)) return true;
    if (q >= x + hw - 1) break;
  }
  const L = lmAt(seed, x);
  if (!L) return false;
  for (const b of LM_SOLID[L.type]) {
    if (x + hw > L.x + b[0] && x - hw < L.x + b[2] && y + hh > SAND_Y + b[1] && y - hh < SAND_Y + b[3]) return true;
  }
  return false;
}
function roofGap(seed, x, top, max) {
  if (!lmAt(seed, x)) return max;
  for (let k = 0; k < max; k += 2) if (solidAt(seed, x, top - k - 1, 1, 1)) return k;
  return max;
}
function floorGap(seed, x, bottom, max) {
  if (lmAt(seed, x)) {
    for (let k = 0; k < max; k += 2) if (solidAt(seed, x, bottom + k + 1, 1, 1)) return k;
  }
  return groundY(seed, x) - bottom;
}
function lineBlocked(seed, x0, y0, x1, y1) {
  const d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(d / 3));
  for (let i = 1; i < n; i++) {
    const t = i / n;
    if (solidAt(seed, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 0.5, 0.5)) return true;
  }
  return false;
}
const fcache = /* @__PURE__ */ new Map();
function feature(seed, i) {
  const key = seed * 100003 + i, hit = fcache.get(key);
  if (hit) return hit;
  if (fcache.size > 4e3) fcache.clear();
  const F = makeFeature(seed, i);
  fcache.set(key, F);
  return F;
}
function makeFeature(seed, i) {
  const h = hash(seed * 7919 + i * 104729 | 0), h2 = hash(seed * 31 + i * 7907 | 0), h3 = hash(seed * 17 + i * 6133 | 0);
  const x = i * CELL + 6 + Math.floor(h2 * 14);
  if (lmAt(seed, i * CELL + 4) || lmAt(seed, i * CELL + CELL - 4)) return { k: "lm", x, hgt: 0, v: h3, gy: SAND_Y };
  const g0 = Math.min(gh(seed, x), gh(seed, x + 6), gh(seed, x + 12)), gy = SAND_Y - g0;
  let k = "sand";
  if (i >= 1) {
    if (h < 0.16) k = "rock";
    else if (h < 0.27) k = "anem";
    else if (h < 0.37) k = "grass";
    else if (h < 0.47) k = "flat";
    else if (h < 0.62) k = "coral";
    else if (h < 0.7) k = "fan";
    else if (h < 0.78) k = "eels";
  }
  if (g0 > 0 && !isLagoon(seed, x)) {
    if (k === "grass" || k === "eels") k = h3 < 0.55 ? "coral" : "fan";
    else if (k === "sand") k = h < 0.88 ? "coral" : "anem";
  }
  const hgt = k === "rock" ? 5 + Math.floor(h3 * 8) : k === "flat" ? 6 + Math.floor(h3 * 4) : k === "coral" ? 8 + Math.floor(h3 * 10) : 0;
  return { k, x, hgt, v: h3, gy };
}
function coralAt(seed, x0, x1, y0, y1) {
  for (let i = Math.floor((x0 - 16) / CELL), e = Math.floor(x1 / CELL); i <= e; i++) {
    const F = feature(seed, i);
    if (F.k !== "coral" && F.k !== "fan") continue;
    const w = F.k === "coral" ? 9 : 14, h = F.k === "coral" ? F.hgt : 16;
    if (x1 > F.x + 1 && x0 < F.x + w && y1 > F.gy - h && y0 < F.gy) return true;
  }
  return false;
}
const coachY = (x) => SAND_Y - COACH_ALT + Math.sin(x * 0.03) * 3 - Math.pow(Math.max(0, Math.sin(x * 8e-3 - 1.5)), 8) * COACH_RISE;
function coachTargetY(seed, x) {
  const a = lmAt(seed, x - 14), b = lmAt(seed, x + 60);
  if (a && a.type === "cave" || b && b.type === "cave") return Math.max(coachY(x), SAND_Y - 26);
  const h = Math.max(a ? LM_H[a.type] : 0, b ? LM_H[b.type] : 0);
  if (h > 0) return Math.min(coachY(x), SAND_Y - h - 14);
  let top = 0;
  for (let k = -18; k <= 54; k += 6) top = Math.max(top, gh(seed, x + k));
  return coachY(x) - top;
}
export {
  GCOL,
  LM_H,
  LM_SOLID,
  LM_W,
  ZONE,
  coachTargetY,
  coachY,
  coralAt,
  feature,
  floorGap,
  gh,
  groundY,
  isLagoon,
  landmark,
  lineBlocked,
  lmAt,
  roofGap,
  shelfH,
  solidAt
};
//# sourceMappingURL=terrain.js.map
