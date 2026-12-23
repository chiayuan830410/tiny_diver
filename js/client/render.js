import { WORLD_H, SAND_Y, CELL, VIS_R, VIS_ANG, PXM, RING_M, BOARD_M, WARN_AIR, REACH_MIN, REACH_MAX, SURF_T, INK_T, INK_R, COLORS, DIVER_HW } from "../rules.js?v=1.0.135";
import { SPECIES, SP } from "../species.js?v=1.0.135";
import { gh, GCOL, feature, landmark, ZONE, solidAt, sandY, floorGap } from "../terrain.js?v=1.0.135";
import { SURFACE_Y, LEAPS, BEACH_Y, NIGHT_BEAM, NIGHT_HALF, NIGHT_TILT } from "../rules.js?v=1.0.135";
const NIGHT_FIRES = [[-146, 70], [-30, 34], [-118, 34]];
import { clamp, hash } from "../util.js?v=1.0.135";
import { PH } from "../sim/types.js?v=1.0.135";
import { LOOK } from "../sim/snapshot.js?v=1.0.135";
import { BOAT_X } from "../sim/dive.js?v=1.0.135";
import { S, creatureIa } from "./state.js?v=1.0.135";
import { predictMe } from "./predict.js?v=1.0.135";
import { ctx, view, label, place, fade, pruneLabels, mix, drawPalm, drawParasol } from "./view.js?v=1.0.135";
import { CREATURES, DIVERS, COACH, STAND, CLAM_SHUT } from "./sprites.js?v=1.0.135";
import { drawLandmark } from "./landmarks.js?v=1.0.135";
import { sfx } from "./audio.js?v=1.0.135";
const GEEL = SP.geel, CLAM = SP.clam, TURTLE = SP.turtle, JELLY = SP.jelly, CLOWN = SP.clown, BFLY = SP.bfly;
let popSeq = 0, nextBubble = 0;
function drawSea(cx, cy, t) {
  const { W, H } = view;
  const nk = S.night ? 0.62 : 1;
  for (let y = 0; y < H; y += 6) {
    const f = Math.max(0, (cy + y) / WORLD_H);
    ctx.fillStyle = `rgb(${Math.round(mix(70, 8, f) * nk)},${Math.round(mix(180, 44, f) * nk)},${Math.round(mix(228, 98, f) * nk)})`;
    ctx.fillRect(0, y, W, 6);
  }
  if (cy < 0 && S.night) {
    ctx.fillStyle = "#0b1233";
    ctx.fillRect(0, 0, W, -cy);
  } else if (cy < 0) {
    ctx.fillStyle = "#bfe6ff";
    ctx.fillRect(0, 0, W, -cy);
    ctx.fillStyle = "#ffffff";
    for (let gx = Math.floor(cx / 90) - 1; gx <= Math.floor((cx + W) / 90) + 1; gx++) {
      const h = hash(gx * 37);
      ctx.fillRect(gx * 90 + Math.floor(h * 50) - cx, -28 - cy + Math.floor(h * 8), 22, 3);
      ctx.fillRect(gx * 90 + Math.floor(h * 50) + 5 - cx, -31 - cy + Math.floor(h * 8), 12, 3);
    }
  }
  if (cy < 3) {
    ctx.fillStyle = "#d8f3ff";
    for (let x = 0; x < W; x += 4) ctx.fillRect(x, -cy + Math.floor((x + cx) / 4 + t * 3) % 2, 4, 2);
  }
  ctx.fillStyle = "#ffffff40";
  for (let gx = Math.floor(cx / 40) - 1; gx <= Math.floor((cx + W) / 40) + 1; gx++) for (let gy = 0; gy < 6; gy++) {
    const h = hash(gx * 131 + gy * 7919);
    ctx.fillRect(Math.round(gx * 40 + h * 40 - cx), Math.round(gy * 40 + hash(gx * 17 + gy * 311) * 40 + Math.sin(t + h * 6) * 2 - cy), 1, 1);
  }
}
let nightCv = null;
function drawNight(cx, cy, t) {
  const { W, H } = view, c = S.coach, shore = S.seed < 0;
  if (!nightCv || nightCv.width !== W || nightCv.height !== H) {
    nightCv = document.createElement("canvas");
    nightCv.width = W;
    nightCv.height = H;
  }
  const n = nightCv.getContext("2d");
  n.globalCompositeOperation = "source-over";
  n.clearRect(0, 0, W, H);
  n.fillStyle = "rgba(3,7,22,0.9)";
  n.fillRect(0, 0, W, H);
  n.globalCompositeOperation = "destination-out";
  const glow = (x, y, r, a = 1) => {
    const g = n.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(0,0,0,${a})`);
    g.addColorStop(0.55, `rgba(0,0,0,${a * 0.75})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    n.fillStyle = g;
    n.fillRect(x - r, y - r, r * 2, r * 2);
  };
  const beam = (x, y, f, len, half) => {
    const g = n.createLinearGradient(x, y, x + f * len, y);
    g.addColorStop(0, "rgba(0,0,0,1)");
    g.addColorStop(0.65, "rgba(0,0,0,0.85)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    const dn = len * Math.tan(NIGHT_TILT);
    n.fillStyle = g;
    n.beginPath();
    n.moveTo(x, y - 2);
    n.lineTo(x + f * len, y + dn - len * Math.tan(half));
    n.lineTo(x + f * len, y + dn + len * Math.tan(half));
    n.lineTo(x, y + 2);
    n.closePath();
    n.fill();
  };
  const cf = (c.st === 2 ? -1 : 1) * c.dir;
  beam(c.rx - cx + cf * 7, c.ry - cy, cf, VIS_R, VIS_ANG);
  glow(c.rx - cx, c.ry - cy, 18);
  for (const d of S.divers.values()) {
    if (d.state === 2 && d.ry < 2) {
      glow(d.rx - cx, d.ry - cy, 12, 0.8);
      continue;
    }
    beam(d.rx - cx + d.face * 6, d.ry - cy, d.face, NIGHT_BEAM, NIGHT_HALF);
    glow(d.rx - cx, d.ry - cy, 15);
  }
  const flick = 1 + Math.sin(t * 9) * 0.06 + Math.sin(t * 23) * 0.04;
  if (shore) {
    for (const [fx, r] of NIGHT_FIRES) glow(fx - cx, BEACH_Y - 6 - cy, r * flick);
    glow(-76 - cx, BEACH_Y - 9 - cy, 18, 0.8);
  } else {
    if (S.ph <= PH.BOTTOM) glow(BOAT_X - cx, -cy - 4, 54);
    if (S.ph === PH.BOAT) glow(Math.round(c.rx + 26 + S.sl / SURF_T * 230) + 34 - cx, -cy - 4, 54);
  }
  ctx.drawImage(nightCv, 0, 0);
  if (cy < 0) {
    ctx.fillStyle = "#fff6c8";
    const mx = Math.round(W * 0.78), my = Math.max(6, -cy - 26);
    ctx.fillRect(mx, my, 7, 7);
    ctx.fillStyle = "rgba(3,7,22,0.9)";
    ctx.fillRect(mx + 3, my - 1, 5, 5);
    for (let k = 0; k < 26; k++) {
      const sx = Math.floor(hash(k * 53 + 9) * W), sy = Math.floor(hash(k * 97 + 5) * Math.max(1, -cy - 6));
      if (Math.floor(t * 2 + k) % 7) {
        ctx.fillStyle = k % 3 ? "#cfd8ff" : "#ffffff";
        ctx.fillRect(sx, sy, 1, 1);
      }
    }
  }
}
function drawVision(cx, cy) {
  const c = S.coach, f = (c.st === 2 ? -1 : 1) * c.dir, ex = c.rx + f * 7, ey = c.ry, RAYS = 22;
  ctx.fillStyle = c.st === 2 ? "rgba(255,80,80,.24)" : "rgba(255,235,90,.2)";
  ctx.beginPath();
  ctx.moveTo(ex - cx, ey - cy);
  for (let i = 0; i <= RAYS; i++) {
    const a = -VIS_ANG + 2 * VIS_ANG * i / RAYS + (S.night ? NIGHT_TILT : 0), ux = Math.cos(a) * f, uy = Math.sin(a);
    let r = 4;
    for (; r < VIS_R; r += 4) {
      const x = ex + ux * r, y = ey + uy * r;
      if (solidAt(S.seed, x, y, 0.5, 0.5)) break;
      let inked = false;
      for (const k of S.inks) if (k.age < INK_T && Math.hypot(k.x - x, k.y - y) < INK_R) {
        inked = true;
        break;
      }
      if (inked) break;
    }
    r = Math.min(r, VIS_R);
    ctx.lineTo(ex + ux * r - cx, ey + uy * r - cy);
  }
  ctx.closePath();
  ctx.fill();
}
function drawBeach(cx, cy, t) {
  if (cx > 20) return;
  const g = BEACH_Y - cy;
  const R = (x, y, w, h, col) => {
    ctx.fillStyle = col;
    ctx.fillRect(Math.round(x - cx), g + y, w, h);
  };
  drawPalm(-290 - cx, g, 44, -4, t);
  drawPalm(-205 - cx, g, 40, 6, t);
  drawPalm(-132 - cx, g, 46, -5, t);
  for (const bx of [-250, -160, -14]) {
    R(bx, -4, 9, 4, "#1f9d57");
    R(bx + 1, -6, 7, 2, "#2fbf71");
    R(bx + 2, -5, 1, 1, "#ff6f91");
    R(bx + 6, -4, 1, 1, "#ffd400");
    R(bx + 4, -6, 1, 1, "#ff6f91");
  }
  R(-102, -14, 34, 14, "#c58b4e");
  R(-102, -14, 34, 1, "#a8733b");
  R(-102, -7, 34, 1, "#b57c40");
  R(-91, -10, 7, 10, "#6b4423");
  R(-79, -11, 7, 5, "#7fd0ff");
  R(-79, -9, 7, 1, "#c58b4e");
  for (let j = 0; j < 7; j++) R(-107 + j * 3, -16 - j * 2, 44 - j * 6, 2, j % 2 ? "#d9b45a" : "#c9a044");
  R(-64, -24, 1, 24, "#8a5a2b");
  R(-63, -24, 9, 6, "#e23b3b");
  for (let k = 0; k < 6; k++) R(-63 + Math.round(k * 1.4), -24 + k, 2, 1, "#ffffff");
  for (let k = 0; k < 3; k++) {
    R(-58 + k * 4, -8, 3, 8, k === 1 ? "#c9ced6" : "#ffd400");
    R(-57 + k * 4, -10, 1, 2, "#555c66");
  }
  R(-116, -17, 3, 17, "#ffa64d");
  R(-115, -19, 1, 2, "#ffa64d");
  R(-115, -13, 1, 9, "#ffffff");
  drawParasol(-178 - cx, g);
  drawParasol(-46 - cx, g);
  drawPalm(-24 - cx, g, 38, 9, t);
  if (S.night) {
    const fl = Math.floor(t * 8) % 3;
    R(-152, -2, 12, 2, "#5b3a1a");
    R(-150, -3, 8, 1, "#3a2410");
    R(-150 + fl, -8 - fl, 4, 5 + fl, "#ff9a2e");
    R(-149, -6, 3, 3, "#ffe14d");
    R(-147 + (fl & 1), -10, 2, 2, "#ff5d2e");
    for (const tx of [-30, -118]) {
      R(tx, -14, 1, 14, "#8a5a2b");
      R(tx - 1, -17 - (fl & 1), 3, 3, "#ff9a2e");
      R(tx, -16, 1, 1, "#ffe14d");
    }
    R(-79, -11, 7, 5, "#ffe9a0");
  }
  R(-10, 1, 3, 1, "#ff8a5c");
  R(-9, 0, 1, 3, "#ff8a5c");
  R(-35, 1, 2, 1, "#ffffff");
  R(-72, 2, 2, 1, "#f7c8d8");
  R(-140, 1, 2, 1, "#ffffff");
}
function drawSeabed(cx, cy, t) {
  const { W, H } = view, shore = S.seed < 0, flatY = SAND_Y - cy;
  if (!shore) {
    ctx.fillStyle = "#c9b07a";
    ctx.fillRect(0, flatY, W, H - flatY);
    ctx.fillStyle = "#a8905e";
    ctx.fillRect(0, flatY, W, 1);
  }
  for (let col = Math.floor(cx / GCOL) - 1; col <= Math.floor((cx + W) / GCOL) + 1; col++) {
    const hgt = gh(S.seed, col * GCOL), sy = shore ? Math.round(sandY(S.seed, col * GCOL + GCOL / 2)) - cy : flatY;
    if (shore) {
      ctx.fillStyle = sy < -cy ? "#ecdcae" : "#c9b07a";
      ctx.fillRect(col * GCOL - cx, sy, GCOL, H - sy);
      ctx.fillStyle = "#a8905e";
      ctx.fillRect(col * GCOL - cx, sy, GCOL, 1);
    }
    if (!hgt) continue;
    const x = col * GCOL - cx, hh = hash(S.seed * 31 + col * 131 | 0);
    ctx.fillStyle = "#5d564c";
    ctx.fillRect(x, sy - hgt, GCOL, hgt);
    ctx.fillStyle = "#7b7163";
    ctx.fillRect(x, sy - hgt, GCOL, 2);
    ctx.fillStyle = "#4a443c";
    ctx.fillRect(x + Math.floor(hh * 4), sy - hgt + 4 + Math.floor(hh * Math.max(1, hgt - 6)), 2, 2);
    if (hh < 0.3) {
      ctx.fillStyle = ["#ff6f91", "#ffa64d", "#c77dff", "#4ecdc4", "#2fbf71"][Math.floor(hh * 16.6)];
      ctx.fillRect(x + 1, sy - hgt - 2, 2, 2);
      ctx.fillRect(x + 3, sy - hgt - 1, 1, 1);
    } else if (hh > 0.9) {
      ctx.fillStyle = "#39342e";
      ctx.fillRect(x + 2, sy - hgt + 2, 1, Math.min(6, hgt - 2));
    }
  }
  for (let i = Math.floor(cx / CELL) - 1; i <= Math.floor((cx + W) / CELL) + 1; i++) {
    const F = feature(S.seed, i), x = F.x - cx, y = F.gy - cy, sy = Math.round(sandY(S.seed, i * CELL + 20)) - cy;
    ctx.fillStyle = "#b39a66";
    ctx.fillRect(i * CELL + Math.floor(F.v * 40) - cx, sy + 5 + Math.floor(F.v * 7), 2, 1);
    if (F.k === "rock") {
      ctx.fillStyle = "#4b5563";
      ctx.fillRect(x, y - F.hgt, 12, F.hgt + 2);
      ctx.fillRect(x - 2, y - 3, 16, 4);
      ctx.fillStyle = "#6b7280";
      ctx.fillRect(x + 1, y - F.hgt, 9, 2);
    } else if (F.k === "flat") {
      ctx.fillStyle = "#525b6b";
      ctx.fillRect(x, y - F.hgt, 26, F.hgt + 2);
      ctx.fillRect(x - 3, y - 3, 32, 4);
      ctx.fillStyle = "#7a8496";
      ctx.fillRect(x + 1, y - F.hgt, 24, 2);
    } else if (F.k === "anem") {
      ctx.fillStyle = "#8a4a2f";
      ctx.fillRect(x + 2, y - 3, 9, 4);
      for (let j = 0; j < 6; j++) {
        const sw = Math.round(Math.sin(t * 2 + j * 1.1 + i));
        ctx.fillStyle = j % 2 ? "#ff9ecf" : "#e86bb0";
        ctx.fillRect(x + 1 + j * 2 + sw, y - 8 - j % 3, 1, 6 + j % 3);
        ctx.fillStyle = "#fff";
        ctx.fillRect(x + 1 + j * 2 + sw, y - 9 - j % 3, 1, 1);
      }
    } else if (F.k === "grass") {
      for (let j = 0; j < 7; j++) {
        const hh = 7 + Math.floor(hash(i * 13 + j) * 8), sw = Math.round(Math.sin(t * 1.4 + j + i) * 1.5);
        ctx.fillStyle = j % 2 ? "#2fbf71" : "#1f9d57";
        ctx.fillRect(x + j * 3, y - hh + 3, 1, hh - 3);
        ctx.fillRect(x + j * 3 + sw, y - hh, 1, 3);
      }
    } else if (F.k === "fan") {
      ctx.fillStyle = "#b5179e";
      ctx.fillRect(x + 6, y - 4, 2, 4);
      for (let j = 0; j < 5; j++) ctx.fillRect(x + 1 + j * 3, y - 16 + Math.abs(j - 2) * 3, 1, 13 - Math.abs(j - 2) * 3);
      ctx.fillStyle = "#f72585";
      for (let j = 0; j < 4; j++) ctx.fillRect(x + 1, y - 6 - j * 3, 13, 1);
    } else if (F.k === "eels") {
      ctx.fillStyle = "#b39a66";
      for (let j = 0; j < 5; j++) ctx.fillRect(x - 2 + j * 6, y + 2 + j % 2, 4, 1);
    } else if (F.k === "coral") {
      const hh = F.hgt;
      ctx.fillStyle = F.v < 0.5 ? "#ff6f91" : "#ffa64d";
      ctx.fillRect(x + 4, y - hh, 2, hh);
      ctx.fillRect(x + 1, y - hh + 3, 2, hh - 5);
      ctx.fillRect(x + 7, y - hh + 2, 2, hh - 4);
      ctx.fillRect(x + 1, y - 4, 8, 2);
    }
  }
  return flatY;
}
const PEC_FOLD = 0.25, PEC_OPEN = 1.15, PEC_ROOT = 5, PEC_BOW = 0.12;
const PEC_SHUT_Y = SURFACE_Y + 20, PEC_FULL_Y = SURFACE_Y - 10;
const SEG = 3;
function drawBody(img, x, y, w, h, dir, angle, bend = 0, squash = 1, belly = 0) {
  const piece = (sx, sw, px, py, a, pad) => {
    for (const [flip, alpha] of [[1, 1], [-1, belly]]) {
      if (alpha <= 0.01) continue;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(px, py);
      ctx.rotate(a);
      ctx.scale(1, squash * flip);
      ctx.drawImage(img, sx, 0, sw, h, -sw / 2 - pad / 2, -h / 2, sw + pad, h);
      ctx.restore();
    }
  };
  if (Math.abs(bend) < 0.02) {
    piece(0, w, x, y, angle * dir, 0);
    return;
  }
  const at = (u) => (angle + bend * (u * dir) / (w / 2)) * dir;
  for (const side of [1, -1]) {
    let px = 0, py = 0;
    for (let u = 0; u < w / 2; u += SEG) {
      const mid = side * (u + SEG / 2), a = at(mid), sx = side > 0 ? w / 2 + u : w / 2 - u - SEG;
      px += side * Math.cos(a) * SEG / 2;
      py += side * Math.sin(a) * SEG / 2;
      piece(sx, SEG, x + px, y + py, a, 1);
      px += side * Math.cos(a) * SEG / 2;
      py += side * Math.sin(a) * SEG / 2;
    }
  }
}
function drawPec(x, y, w, h, dir, angle, side, open, len, dark, light) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle * dir);
  ctx.scale(-dir, side);
  ctx.translate(-w * 0.22, h * 0.2);
  ctx.rotate(PEC_FOLD + (PEC_OPEN - PEC_FOLD) * open);
  for (let i = 0; i < len; i++) {
    const k = i / len, th = Math.max(1, Math.round(PEC_ROOT * (1 - k ** 1.5))), bow = Math.round(-PEC_BOW * len * k * k);
    ctx.fillStyle = dark;
    ctx.fillRect(i, bow - th / 2, 1, th);
    if (th > 2) {
      ctx.fillStyle = light;
      ctx.fillRect(i, bow + th / 2 - 1, 1, 1);
    }
  }
  ctx.restore();
}
function drawBlows(cx, cy, dt) {
  S.blows = S.blows.filter((k) => (k.age += dt) < 1.5);
  for (const k of S.blows) {
    const s = SPECIES[k.sp], B = s.blow;
    if (!B) continue;
    const grow = Math.min(1, k.age / 0.2), top = Math.round(B.h * grow), x0 = Math.round(k.x + k.dir * s.hw * 0.6) - cx, y0 = SURFACE_Y - cy - Math.round(k.age * 4);
    ctx.fillStyle = `rgba(255,255,255,${(0.75 * (1 - k.age / 1.5)).toFixed(2)})`;
    for (let i = 0; i < top; i += 2) {
      const wd = Math.max(1, Math.round(B.w * (0.35 + 0.65 * i / B.h)));
      ctx.fillRect(x0 + Math.round(k.dir * (B.lean ?? 0) * i) - (wd >> 1), y0 - i - 2, wd, 2);
    }
  }
}
const LEVEL = [0, 100, 0];
function bodyPose(v, ia) {
  const now = v.s.length > 6 ? v.s.slice(6) : null, was = v.ps && v.ps.length > 6 ? v.ps.slice(6) : null;
  if (!now && !was) return null;
  const a = was ?? LEVEL, b = now ?? LEVEL, mix2 = (i) => (a[i] + (b[i] - a[i]) * ia) / 100;
  return [mix2(0), mix2(1), mix2(2)];
}
const DEN_IN = 0.2, DEN_OUT = 0.8, DEN_TAIL = 3;
const dens = /* @__PURE__ */ new Map();
function drawDen(v, x, y, cx, cy, now) {
  const [id, sp, , , look, dir] = v.s, s = CREATURES[sp], hide = look === LOOK.HIDE;
  let D = dens.get(id);
  const rest = !dir && (!v.ps || v.ps[2] === v.s[2] && v.ps[3] === v.s[3]);
  if (!D || D.sp !== sp || rest && Math.hypot(D.x - x, D.y - y) > 1) {
    D = { x, y, k: hide ? 1 : 0, at: now, sp };
    dens.set(id, D);
  }
  const dt = clamp((now - D.at) / 1e3, 0, 0.1);
  D.at = now;
  D.k = clamp(D.k + (hide ? dt / DEN_IN : -dt / DEN_OUT), 0, 1);
  const home = hide || Math.hypot(D.x - x, D.y - y) <= 1;
  const left = Math.round(D.x - s.w / 2), top = Math.round(D.y - s.h / 2), m = left + DEN_TAIL;
  for (let i = 0; i < 9; i++) {
    const wx = m - 7 + i, h0 = [3, 1, 0, 0, 0, 0, 0, 1, 2][i], y0 = top - 2 + h0, y1 = top + s.h + clamp(floorGap(S.seed, wx, top + s.h, 8), 0, 8);
    ctx.fillStyle = "#6d6862";
    ctx.fillRect(wx - cx, y0 - cy, 1, y1 - y0);
    ctx.fillStyle = "#918b83";
    ctx.fillRect(wx - cx, y0 - cy, 1, 1);
    if (i >= 4) {
      const o = i === 4 ? 1 : 0;
      ctx.fillStyle = "#0a0d14";
      ctx.fillRect(wx - cx, top + o - cy, 1, s.h - o * 2);
    }
  }
  if (!home) return false;
  const e = hide ? D.k * (2 - D.k) : D.k * D.k * (3 - 2 * D.k), back = Math.round(e * (s.w - DEN_TAIL + 1));
  if (D.k < 1) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(m - cx, top - 2 - cy, s.w + 4, s.h + 4);
    ctx.clip();
    ctx.drawImage(SPECIES[sp].left ? s.l : s.r, left - back - cx, top - cy);
    ctx.restore();
  }
  return true;
}
function drawCreatures(cx, cy, t, now) {
  for (const id of dens.keys()) if (!S.crMap.has(id)) dens.delete(id);
  const { W, H } = view, mine = S.divers.get(S.myId) ?? { rx: 1e9, ry: 1e9 };
  for (const v of S.cr) {
    const q = v.s, id = q[0], sp = q[1], look = q[4], dir = q[5], s = CREATURES[sp];
    const ia = creatureIa(v, now);
    const x = v.px + (q[2] - v.px) * ia, y = v.py + (q[3] - v.py) * ia, mg = s.w / 2 + 24;
    if (x - cx < -mg || x - cx > W + mg || y - cy < -30 || y - cy > H + 30) continue;
    if (SPECIES[sp].den && drawDen(v, x, y, cx, cy, now)) continue;
    if (look === LOOK.HIDE) {
      if (sp === GEEL) {
        ctx.fillStyle = "#f3ecd2";
        ctx.fillRect(Math.round(x) - cx, Math.round(y) + 3 - cy, 1, 1);
      } else if (sp === CLAM) ctx.drawImage(CLAM_SHUT.r, Math.round(x - 5) - cx, Math.round(y - 3) - cy);
      continue;
    }
    const camo = SPECIES[sp].camo && look === LOOK.NORMAL && Math.hypot(x - mine.rx, y - mine.ry) > 19;
    let img = s.r, ox = 0, oy = 0;
    if (dir) img = dir < 0 === !!SPECIES[sp].left ? s.r : s.l;
    else if (sp === CLOWN || sp === BFLY) img = Math.cos(t * 1.3 + id) > 0 ? s.r : s.l;
    if (look === LOOK.GRAZE || sp === JELLY) oy = Math.floor(t * 2 + id) % 2;
    if (look === LOOK.WARN) ox = Math.floor(t * 20) % 2 ? 1 : -1;
    const px = Math.round(x - s.w / 2) - cx + ox, py = Math.round(y - s.h / 2) - cy + oy;
    const pose = bodyPose(v, ia);
    if (look === LOOK.PUFF) ctx.drawImage(img, px - 3, py - 3, Math.round(s.w * 1.6), Math.round(s.h * 1.6));
    else if (pose) {
      const S1 = SPECIES[sp], flap = !!(S1.leap && LEAPS[S1.leap].flaps), X = Math.round(x) - cx, Y = Math.round(y) - cy;
      drawBody(img, X, Y, s.w, s.h, dir || 1, pose[0], pose[2], flap ? pose[1] : 1, flap ? 0 : (1 - pose[1]) / 2);
      if (S1.pec && look === LOOK.LEAP) drawPec(X, Y, s.w, s.h, dir || 1, pose[0], pose[1], clamp((PEC_SHUT_Y - y) / (PEC_SHUT_Y - PEC_FULL_Y), 0, 1), Math.round(s.w * S1.pec), S1.pal.b ?? "#334", S1.pal.w ?? "#fff");
    } else if (camo) {
      ctx.globalAlpha = 0.22;
      ctx.drawImage(img, px, py);
      ctx.globalAlpha = 1;
    } else ctx.drawImage(img, px, py);
    if (look === LOOK.SLEEP) {
      if (SPECIES[sp].sleep === "cocoon") {
        ctx.fillStyle = "#dff6ff38";
        ctx.fillRect(px - 2, py - 2, s.w + 4, s.h + 4);
        ctx.fillStyle = "#ffffff70";
        ctx.fillRect(px - 1, py - 2, s.w + 2, 1);
        ctx.fillRect(px - 2, py - 1, 1, s.h + 2);
      }
      if (Math.floor(t * 0.7 + id * 0.37) % 4 === 0) {
        ctx.fillStyle = "#ffffffb0";
        ctx.fillRect(px + s.w, py - 4, 3, 1);
        ctx.fillRect(px + s.w + 1, py - 3, 1, 1);
        ctx.fillRect(px + s.w, py - 2, 3, 1);
      }
    }
    if (look === LOOK.CLEAN && Math.floor(t * 4 + id) % 2) {
      ctx.fillStyle = "#ffffffd0";
      ctx.fillRect(px + id % s.w, py - 2, 1, 1);
      ctx.fillRect(px + id * 7 % s.w, py + s.h + 1, 1, 1);
    }
    if (look === LOOK.LEAP && SPECIES[sp].leap === "glide" && y < SURFACE_Y + 3) {
      ctx.fillStyle = "#dcecff";
      ctx.fillRect(px + 1, py - 1, 5, 1);
      ctx.fillRect(px + 2, py + 3, 4, 1);
    }
    if (look === LOOK.WARN || look === LOOK.CHARGE) {
      ctx.fillStyle = "#ff3b3b";
      ctx.fillRect(Math.round(x) - cx, py - 8, 2, 4);
      ctx.fillRect(Math.round(x) - cx, py - 3, 2, 2);
    }
    if (sp === TURTLE && look === LOOK.UP && Math.floor(t * 3) % 2) {
      ctx.fillStyle = "#9bd47a";
      ctx.fillRect(Math.round(x) - 6 - cx, Math.round(y) + 5 - cy, 3, 1);
      ctx.fillRect(Math.round(x) + 3 - cx, Math.round(y) + 5 - cy, 3, 1);
    }
  }
}
function drawFood(cx, cy, t) {
  const c = S.coach;
  for (let j = 0; j < 26; j++) {
    const h = hash(j * 7919 + 13), life = (t * (0.25 + h * 0.2) + h * 9) % 1;
    ctx.fillStyle = j % 3 ? "#e8c070" : "#c8915a";
    ctx.globalAlpha = 1 - life;
    ctx.fillRect(Math.round(c.rx + (h - 0.5) * 70 + Math.sin(t * 2 + j) * 3) - cx, Math.round(c.ry - 8 + life * 44) - cy, 1, 1);
  }
  ctx.globalAlpha = 1;
  if (Math.floor(t * 3) % 2) {
    ctx.fillStyle = "#f2c9a0";
    ctx.fillRect(Math.round(c.rx) + 8 - cx, Math.round(c.ry) - 4 - cy, 3, 1);
  }
}
function drawSmb(cx, cy, t) {
  const c = S.coach, bx = Math.round(c.rx) + 9 - cx, hy = c.ry - cy, dp = S.ph === PH.DEPLOY ? S.dp : 1;
  const up = dp <= 0.35 ? 0 : (dp - 0.35) / 0.65, e = 1 - (1 - up) * (1 - up);
  const len = dp <= 0.35 ? Math.round(3 + dp / 0.35 * 9) : 12;
  const by = Math.round(hy - len - 1 + (-6 - cy - (hy - len - 1)) * e);
  if (up > 0) {
    ctx.fillStyle = "#ffffff80";
    for (let y = by + len; y < hy - 1; y += 2) ctx.fillRect(bx + 1, y, 1, 1);
  }
  ctx.fillStyle = "#ff7a1a";
  ctx.fillRect(bx, by, 3, len);
  ctx.fillStyle = "#ffd400";
  ctx.fillRect(bx, by + 3, 3, 2);
  ctx.fillStyle = "#c85a10";
  ctx.fillRect(bx, by + len - 1, 3, 1);
  if (dp < 0.35) {
    ctx.fillStyle = "#f2c9a0";
    ctx.fillRect(bx - 2, hy, 3, 1);
    ctx.fillStyle = "#ffffffc0";
    for (let j = 0; j < 3; j++) ctx.fillRect(bx - 1 + j * 2, by + len + 1 + (Math.floor(t * 12) + j) % 3, 1, 1);
  } else if (up < 1) {
    ctx.fillStyle = "#ffffffa0";
    for (let j = 0; j < 4; j++) ctx.fillRect(bx + j % 2 * 2, by + len + 2 + j * 4 + Math.floor(t * 14) % 3, 1, 1);
  }
}
function drawRing(cx, cy, meters, col) {
  const c = S.coach, rr = PXM * meters, x0 = c.rx - 8 - cx, x1 = c.rx + 8 - cx, y0 = c.ry - 3 - cy, y1 = c.ry + 3 - cy;
  ctx.strokeStyle = col;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x0, y0 - rr);
  ctx.lineTo(x1, y0 - rr);
  ctx.arc(x1, y0, rr, -Math.PI / 2, 0);
  ctx.lineTo(x1 + rr, y1);
  ctx.arc(x1, y1, rr, 0, Math.PI / 2);
  ctx.lineTo(x0, y1 + rr);
  ctx.arc(x0, y1, rr, Math.PI / 2, Math.PI);
  ctx.lineTo(x0 - rr, y0);
  ctx.arc(x0, y0, rr, Math.PI, Math.PI * 1.5);
  ctx.stroke();
}
function drawCoach(cx, cy, t, fr) {
  const c = S.coach, s = COACH[c.st === 0 ? fr : 0], x = Math.round(c.rx - s.w / 2) - cx, y = Math.round(c.ry - s.h / 2) - cy, calling = S.ga > 0 || S.gw > 0;
  if (c.dpv > 0) {
    const f = (c.st === 2 ? -1 : 1) * c.dir, hx = Math.round(c.rx) + f * 8 - cx, hy = Math.round(c.ry) - cy, sx = f > 0 ? hx + 1 : hx - 10;
    ctx.fillStyle = "#ffd400";
    ctx.fillRect(sx + 1, hy + 2, 8, 3);
    ctx.fillStyle = "#20242c";
    ctx.fillRect(f > 0 ? sx + 9 : sx, hy + 2, 1, 3);
    ctx.fillRect(f > 0 ? sx : sx + 9, hy + 1, 1, 5);
    ctx.fillStyle = "#ffffffb0";
    for (let j = 0; j < 4; j++) ctx.fillRect(Math.round(c.rx) - cx - f * (10 + j * 4 + Math.floor(t * 14) % 4), hy + 2 + j % 3, 1, 1);
  }
  ctx.drawImage(c.st === 2 !== c.dir < 0 ? s.l : s.r, x, y);
  const mx = (px, w) => c.dir < 0 ? x + s.w - px - w : x + px;
  if (c.st === 1) {
    ctx.fillStyle = "#fff";
    for (let i = 0; i < 3; i++) ctx.fillRect(x + 5 + i * 3, y - 5, 1, 1);
  }
  if (c.st === 2) {
    ctx.fillStyle = "#ff3b3b";
    ctx.fillRect(x + 7, y - 10, 2, 5);
    ctx.fillRect(x + 7, y - 4, 2, 2);
  }
  if (calling) {
    const k = Math.floor(t * 8) % 2;
    ctx.fillStyle = "#fff";
    ctx.fillRect(x + 2 - k, y - 4, 1, 2);
    ctx.fillRect(x + 5, y - 5 - k, 1, 2);
    ctx.fillRect(x + 8 + k, y - 4, 1, 2);
    ctx.fillStyle = "#f2c9a0";
    ctx.fillRect(x + 9, y - 1 - k, 2, 1);
  }
  if (c.st === 3) {
    ctx.fillStyle = "#f2c9a0";
    ctx.fillRect(mx(13, 2), y + 4, 2, 1);
    ctx.fillRect(mx(15, 2), y + 5, 2, 1);
    ctx.fillRect(mx(17, 1), y + 6, 1, 1);
  }
  if (c.st === 0 && fr) {
    ctx.fillStyle = "#ffffff90";
    ctx.fillRect(mx(14, 1), y - 3 - Math.floor(t * 8) % 4, 1, 1);
  }
}
function drawDivers(cx, cy, t, fr) {
  for (const d of S.divers.values()) {
    const ci = S.roster.find((q) => q.id === d.id)?.ci ?? 0;
    if (d.state === 2 && d.ry < 2) {
      const st = STAND[ci];
      ctx.drawImage(st.r, Math.round(d.rx) - 3 - cx, Math.round(d.ry) + 5 - st.h - cy);
      continue;
    }
    const moving = Math.hypot(d.x - d.rx, d.y - d.ry) > 0.4, s = DIVERS[ci][moving ? fr : 0];
    const x = Math.round(d.rx - s.w / 2) - cx, y = Math.round(d.ry - s.h / 2) - cy;
    if (d.state === 1 && Math.floor(t * 12) % 2) continue;
    ctx.drawImage(d.face < 0 ? s.l : s.r, x, y);
    const f = d.face < 0 ? -1 : 1, hx = Math.round(d.rx) + f * DIVER_HW - cx, hy = Math.round(d.ry) - cy;
    if (d.ext > 0) {
      const len = Math.max(1, Math.round(d.ext));
      ctx.fillStyle = "#f2c9a0";
      ctx.fillRect(f > 0 ? hx : hx - len, hy, len, 1);
      ctx.fillStyle = "#fff";
      ctx.fillRect(f > 0 ? hx + len - 1 : hx - len, hy - 1, 1, 3);
    }
    if (d.dpv > 0) {
      const sx = f > 0 ? hx + 1 : hx - 10;
      ctx.fillStyle = "#ffd400";
      ctx.fillRect(sx + 1, hy + 2, 8, 3);
      ctx.fillStyle = "#20242c";
      ctx.fillRect(f > 0 ? sx + 9 : sx, hy + 2, 1, 3);
      ctx.fillRect(f > 0 ? sx : sx + 9, hy + 1, 1, 5);
      ctx.fillStyle = "#ffffffb0";
      for (let j = 0; j < 4; j++) ctx.fillRect(Math.round(d.rx) - cx - f * (10 + j * 4 + Math.floor(t * 14) % 4), hy + 2 + j % 3, 1, 1);
    }
    if (d.ch > 0) {
      const full = d.ch >= 1, gl = Math.round(REACH_MIN + (REACH_MAX - REACH_MIN) * d.ch);
      ctx.fillStyle = "#000";
      ctx.fillRect(x + 1, y - 5, 14, 3);
      ctx.fillStyle = full ? Math.floor(t * 10) % 2 ? "#fff" : "#7dff7d" : "#ffe14d";
      ctx.fillRect(x + 2, y - 4, Math.round(12 * d.ch), 1);
      if (d.id === S.myId) {
        ctx.fillStyle = "#ffffff90";
        for (let j = 0; j < gl; j += 2) ctx.fillRect(hx + f * j, hy, 1, 1);
        ctx.fillStyle = "#fff";
        ctx.fillRect(hx + f * gl, hy - 2, 1, 5);
      }
    }
  }
}
function drawBoatAt(bx, by, bob, wake, t) {
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(bx + 34, by - 15 + bob, 18, 8);
  ctx.fillStyle = "#7fd0ff";
  ctx.fillRect(bx + 36, by - 13 + bob, 5, 3);
  ctx.fillRect(bx + 43, by - 13 + bob, 5, 3);
  ctx.fillStyle = "#e23b3b";
  ctx.fillRect(bx + 53, by - 19 + bob, 1, 12);
  ctx.fillRect(bx + 54, by - 19 + bob, 5, 3);
  ctx.fillStyle = "#f5f5f5";
  ctx.fillRect(bx, by - 4 + bob, 64, 2);
  ctx.fillStyle = "#1f5c99";
  ctx.fillRect(bx + 2, by - 2 + bob, 60, 4);
  ctx.fillRect(bx + 4, by + 2 + bob, 56, 2);
  if (wake) {
    ctx.fillStyle = "#ffffffc0";
    for (let j = 0; j < 5; j++) ctx.fillRect(bx + 64 + j * 5, by - 1 + (Math.floor(t * 8) + j) % 2, 3, 1);
  }
}
function drawEffects(cx, cy, dt) {
  S.bites = S.bites.filter((k) => (k.age += dt) < 0.7);
  for (const k of S.bites) {
    ctx.fillStyle = k.age < 0.15 ? "#fff" : "#e6eef5";
    for (let j = 0; j < 7; j++) {
      const an = j * 0.9 + k.x, rr = 2 + k.age * 16;
      ctx.fillRect(Math.round(k.x + Math.cos(an) * rr) - cx, Math.round(k.y + Math.sin(an) * rr * 0.7 + k.age * 6) - cy, 1, 1);
    }
  }
  drawBlows(cx, cy, dt);
  S.splashes = S.splashes.filter((k) => (k.age += dt) < 0.6 * Math.sqrt(k.k));
  for (const k of S.splashes) {
    const n = Math.round(8 * k.k), r = Math.sqrt(k.k), a = k.age / r, px = k.k >= 2.5 ? 2 : 1;
    ctx.fillStyle = "#ffffffd0";
    for (let j = 0; j < n; j++) {
      const vx = (j - (n - 1) / 2) * 9 * r * 8 / n;
      ctx.fillRect(Math.round(k.x + vx * a * r) - cx, Math.round(2 + (-26 * a + 60 * a * a) * r * (0.6 + 0.4 * (j * 7 % 5) / 4) + j % 2 * 2) - cy, px, px + 1);
    }
  }
  S.inks = S.inks.filter((k) => (k.age += dt) < INK_T);
  for (const k of S.inks) {
    const a = k.age < 3.5 ? 0.92 : 0.92 * (INK_T - k.age) / 1.5, rad = 8 + Math.min(k.age, 1.5) * 14;
    ctx.fillStyle = `rgba(12,10,22,${a})`;
    for (let j = 0; j < 9; j++) {
      const an = j * 0.7 + k.x, rr = rad * (0.45 + hash(j * 97 + Math.floor(k.x)) * 0.5);
      ctx.beginPath();
      ctx.arc(k.x - cx + Math.cos(an) * rad * 0.5, k.y - cy - k.age * 2 + Math.sin(an) * rad * 0.4, rr, 0, 7);
      ctx.fill();
    }
  }
}
function drawLabels(dt) {
  const c = S.coach, used = /* @__PURE__ */ new Set(), calling = S.ga > 0 || S.gw > 0;
  for (const d of S.divers.values()) {
    const p = S.roster.find((q) => q.id === d.id);
    if (p) {
      place(label("d" + d.id, p.name, COLORS[p.ci]), d.rx, d.ry - 5);
      used.add("d" + d.id);
    }
  }
  place(label("coach", calling ? "\u6559\u7DF4\uFF1A\u96C6\u5408\uFF01" : "\u6559\u7DF4", "#ffd400"), c.rx, c.ry - (c.st === 2 || calling ? 10 : 5));
  used.add("coach");
  for (const p of S.pops) {
    p.age += dt;
    if (p.age >= 1.6) continue;
    p.k ?? (p.k = "p" + ++popSeq);
    const el = label(p.k, p.txt, p.col, "lb pop");
    place(el, p.x, p.y - 6 - p.age * 14);
    fade(el, p.age > 1.2 ? ((1.6 - p.age) / 0.4).toFixed(2) : "1");
    used.add(p.k);
  }
  S.pops = S.pops.filter((p) => p.age < 1.6);
  pruneLabels(used);
}
function drawGame(now, dt) {
  const { W, H } = view, c = S.coach, t = now / 1e3;
  const ia = clamp((now - (S.snapT || now)) / (S.snapDt || 66), 0, 1.25);
  c.rx = c.px + (c.x - c.px) * ia;
  c.ry = c.py + (c.y - c.py) * ia;
  for (const d of S.divers.values()) {
    d.rx = d.px + (d.x - d.px) * ia;
    d.ry = d.py + (d.y - d.py) * ia;
  }
  predictMe(now, dt);
  const me = S.divers.get(S.myId) ?? { rx: c.rx, ry: c.ry };
  view.camX = me.rx - W / 2 + 20;
  view.camY = H >= WORLD_H + 34 ? -34 : clamp(me.ry - H * 0.62, -34, WORLD_H - H);
  const cx = Math.round(view.camX), cy = Math.round(view.camY), fr = Math.floor(t * 4) % 2, blink = Math.floor(t * 4) % 2 === 0;
  drawSea(cx, cy, t);
  drawVision(cx, cy);
  const sy = drawSeabed(cx, cy, t);
  if (S.seed < 0) drawBeach(cx, cy, t);
  const lms = [];
  for (let z = Math.floor((cx - 200) / ZONE); z <= Math.floor((cx + W + 40) / ZONE); z++) {
    const L = landmark(S.seed, z);
    if (L && L.x - cx < W + 20 && L.x + L.w - cx > -20) lms.push(L);
  }
  for (const L of lms) drawLandmark(L, false, cx, sy, t);
  drawCreatures(cx, cy, t, now);
  if (S.ph === PH.STOP) drawFood(cx, cy, t);
  const shore = S.seed < 0;
  if (S.ph >= PH.DEPLOY && !shore) drawSmb(cx, cy, t);
  if (S.ph === PH.BOTTOM && (S.air <= WARN_AIR || S.gw > 0) && blink || S.ga > 0 || S.ph >= (shore ? PH.STOP : PH.DEPLOY) && S.ph <= PH.ASCEND) drawRing(cx, cy, RING_M, S.ga > 0 ? "#ff6b6b" : "#ffe14d");
  if (S.ph === PH.BOAT && (S.sl > 4 || blink)) drawRing(cx, cy, BOARD_M, "#ff6b6b");
  drawCoach(cx, cy, t, fr);
  drawDivers(cx, cy, t, fr);
  for (const L of lms) drawLandmark(L, true, cx, sy, t);
  if (!shore && BOAT_X + 40 - cx > -10 && BOAT_X - 40 - cx < W && S.ph <= PH.BOTTOM) drawBoatAt(BOAT_X - 34 - cx, -cy, Math.floor(t * 2) % 2, false, t);
  if (S.ph === PH.BOAT && !shore) drawBoatAt(Math.round(c.rx + 26 + S.sl / SURF_T * 230) - cx, -cy, Math.floor(t * 3) % 2, S.sl > 0.2, t);
  if (S.night) drawNight(cx, cy, t);
  drawEffects(cx, cy, dt);
  if (S.ph < PH.BOAT && S.ph >= PH.BOTTOM && now > nextBubble) {
    nextBubble = now + 2200 + Math.random() * 1800;
    sfx.bubbles();
  }
  drawLabels(dt);
}
export {
  drawGame
};
//# sourceMappingURL=render.js.map
