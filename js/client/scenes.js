import { COLORS } from "../rules.js?v=1.0.116";
import { ctx, view, label, place, pruneLabels, clearLabels, mix, drawPalm, drawParasol } from "./view.js?v=1.0.116";
import { COACH, DIVERS, STAND, STAND_COACH, CROWN } from "./sprites.js?v=1.0.116";
const RES = { on: false, res: [], t0: 0 };
function drawIdle(now) {
  const { W, H } = view, t = now / 1e3;
  for (let y = 0; y < H; y += 6) {
    const f = y / H * 0.7;
    ctx.fillStyle = `rgb(${mix(58, 6, f)},${mix(168, 36, f)},${mix(222, 88, f)})`;
    ctx.fillRect(0, y, W, 6);
  }
  ctx.drawImage(COACH[Math.floor(t * 4) % 2].r, Math.round(W / 2 - 8 + Math.sin(t) * 30), Math.round(H / 2));
  clearLabels();
}
function drawResult(now) {
  drawResultScene(now);
  const L0 = RES.res[0]?.log;
  if (!L0?.night) return;
  const { W, H } = view, t = now / 1e3, y0 = Math.round(H * 0.62), shore = L0.seed < 0;
  ctx.fillStyle = "rgba(3,7,22,0.5)";
  ctx.fillRect(0, 0, W, H);
  const lx = shore ? Math.round(W * 0.22) : Math.round(W * 0.07) + Math.min(150, Math.round(W * 0.5)) - 25, ly = shore ? y0 - 12 : y0 - 22, r = (shore ? 90 : 70) * (1 + Math.sin(t * 9) * 0.04);
  const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, r);
  g.addColorStop(0, "rgba(255,214,130,0.5)");
  g.addColorStop(0.5, "rgba(255,190,100,0.22)");
  g.addColorStop(1, "rgba(255,180,90,0)");
  ctx.globalCompositeOperation = "lighter";
  ctx.fillStyle = g;
  ctx.fillRect(lx - r, ly - r, r * 2, r * 2);
  ctx.globalCompositeOperation = "source-over";
  if (shore) {
    const fl = Math.floor(t * 8) % 3;
    ctx.fillStyle = "#5b3a1a";
    ctx.fillRect(lx - 6, ly + 8, 12, 2);
    ctx.fillStyle = "#ff9a2e";
    ctx.fillRect(lx - 2 + fl, ly + 2 - fl, 4, 6 + fl);
    ctx.fillStyle = "#ffe14d";
    ctx.fillRect(lx - 1, ly + 5, 3, 3);
  } else {
    ctx.fillStyle = "#ffe9a0";
    ctx.fillRect(lx - 1, ly, 3, 3);
  }
}
function drawResultScene(now) {
  const { W, H } = view, t = now / 1e3, ts = (now - RES.t0) / 1e3, y0 = Math.round(H * 0.62), bob = Math.floor(t * 2) % 2, night = !!RES.res[0]?.log.night;
  view.camX = 0;
  view.camY = 0;
  if (night) {
    ctx.fillStyle = "#0b1233";
    ctx.fillRect(0, 0, W, y0);
    ctx.fillStyle = "#fff6c8";
    ctx.fillRect(W - 34, 12, 10, 10);
    ctx.fillStyle = "#0b1233";
    ctx.fillRect(W - 30, 10, 8, 8);
    for (let k = 0; k < 30; k++) {
      const sx = (k * 97 + 13) % W, sy = (k * 53 + 7) % Math.max(1, y0 - 8);
      if (Math.floor(t * 2 + k) % 7) {
        ctx.fillStyle = k % 3 ? "#cfd8ff" : "#ffffff";
        ctx.fillRect(sx, sy, 1, 1);
      }
    }
  } else {
    ctx.fillStyle = "#bfe6ff";
    ctx.fillRect(0, 0, W, y0);
    ctx.fillStyle = "#fff2a8";
    ctx.fillRect(W - 34, 12, 12, 12);
    ctx.fillStyle = "#fff";
    for (let j = 0; j < 3; j++) {
      const x = (j * 110 + Math.floor(t * 3)) % (W + 40) - 30;
      ctx.fillRect(x, 16 + j * 9, 24, 3);
      ctx.fillRect(x + 6, 13 + j * 9, 12, 3);
    }
  }
  for (let y = y0; y < H; y += 6) {
    const f = (y - y0) / (H - y0) * 0.5;
    ctx.fillStyle = `rgb(${mix(70, 8, f)},${mix(180, 44, f)},${mix(228, 98, f)})`;
    ctx.fillRect(0, y, W, 6);
  }
  ctx.fillStyle = "#d8f3ff";
  for (let x = 0; x < W; x += 4) ctx.fillRect(x, y0 + Math.floor(x / 4 + t * 3) % 2, 4, 2);
  if ((RES.res[0]?.log.seed ?? 1) < 0) {
    drawShoreResult(W, H, t, ts, y0);
    return;
  }
  const L = Math.min(150, Math.round(W * 0.5)), bx = Math.round(W * 0.07), dk = y0 - 8 + bob;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(bx + L - 40, dk - 16, 30, 16);
  ctx.fillStyle = "#7fd0ff";
  ctx.fillRect(bx + L - 36, dk - 12, 8, 5);
  ctx.fillRect(bx + L - 24, dk - 12, 8, 5);
  ctx.fillStyle = "#e23b3b";
  ctx.fillRect(bx + L - 12, dk - 28, 1, 12);
  ctx.fillRect(bx + L - 11, dk - 28, 7, 4);
  ctx.fillStyle = "#f5f5f5";
  ctx.fillRect(bx, dk, L, 4);
  ctx.fillStyle = "#1f5c99";
  ctx.fillRect(bx + 2, dk + 4, L - 4, 6);
  ctx.fillRect(bx + 5, dk + 10, L - 12, 3);
  ctx.fillStyle = "#c9ced6";
  ctx.fillRect(bx - 3, dk - 2, 1, 16);
  ctx.fillRect(bx, dk - 2, 1, 16);
  for (let j = 0; j < 4; j++) ctx.fillRect(bx - 3, dk + 1 + j * 4, 4, 1);
  const used = /* @__PURE__ */ new Set(), aboard = RES.res.filter((r) => !r.out), left = RES.res.filter((r) => r.out);
  const cxp = bx + 12 + aboard.length * 13 + 4;
  ctx.drawImage(STAND_COACH.r, cxp, dk - STAND_COACH.h);
  place(label("rc", "\u6559\u7DF4", "#ffd400"), cxp + 3, dk - STAND_COACH.h - 2);
  used.add("rc");
  aboard.forEach((r, i) => {
    const a = ts - 0.4 - i * 0.7, slot = bx + 12 + i * 13, st = STAND[r.ci], sw = DIVERS[r.ci][Math.floor(t * 4) % 2];
    let x, y, standing = true;
    if (a < 1) {
      standing = false;
      x = bx - 34 + Math.max(0, a) * 22;
      y = y0 + 3;
    } else if (a < 1.6) {
      x = bx - 4;
      y = dk + 6 - (a - 1) / 0.6 * (6 + st.h) + st.h;
    } else {
      const w = Math.min(1, (a - 1.6) / 0.6);
      x = bx - 4 + (slot - (bx - 4)) * w;
      y = dk;
      if (w >= 1 && i === 0) y -= Math.abs(Math.sin(t * 5)) * 3;
    }
    x = Math.round(x);
    y = Math.round(y);
    if (standing) {
      ctx.drawImage(st.r, x, y - st.h);
      if (i === 0) ctx.drawImage(CROWN.r, x, y - st.h - 4);
      place(label("r" + r.id, r.name, COLORS[r.ci]), x + 3, y - st.h - (i === 0 ? 6 : 2));
    } else {
      ctx.drawImage(sw.r, x - 8, y - 3 + bob);
      place(label("r" + r.id, r.name, COLORS[r.ci]), x, y - 6);
    }
    used.add("r" + r.id);
  });
  left.forEach((r, j) => {
    const x = bx + L + 18 + j * 20, y = y0 + 4 + (Math.floor(t * 2) + j) % 2;
    ctx.drawImage(DIVERS[r.ci][0].l, x - 8, y - 3);
    place(label("r" + r.id, r.name + "\uFF08\u6C92\u4E0A\u8239\uFF09", "#ff8a8a"), x, y - 6);
    used.add("r" + r.id);
  });
  pruneLabels(used);
}
function drawShoreResult(W, H, t, ts, y0) {
  const edge = Math.round(W * 0.55), used = /* @__PURE__ */ new Set(), ashore = RES.res.filter((r) => !r.out), left = RES.res.filter((r) => r.out);
  const landY = (x) => y0 - Math.min(14, Math.max(0, (edge - x) * 0.25)) + (x > edge ? Math.min(30, (x - edge) * 0.3) : 0);
  for (let x = 0; x < W; x += 2) {
    const y = Math.round(landY(x));
    ctx.fillStyle = y <= y0 ? "#ecdcae" : "#c9b07a";
    ctx.fillRect(x, y, 2, H - y);
  }
  ctx.fillStyle = "#d8f3ff";
  for (let x = edge; x < W; x += 4) ctx.fillRect(x, y0 + Math.floor(x / 4 + t * 3) % 2, 4, 2);
  drawPalm(Math.round(W * 0.03), Math.round(landY(W * 0.03)), 44, 6, t);
  drawPalm(Math.round(W * 0.4), Math.round(landY(W * 0.4)), 36, -5, t);
  drawParasol(Math.round(W * 0.3), Math.round(landY(W * 0.3)));
  const cxp = Math.round(W * 0.07);
  ctx.drawImage(STAND_COACH.r, cxp, Math.round(landY(cxp)) - STAND_COACH.h);
  place(label("rc", "\u6559\u7DF4", "#ffd400"), cxp + 3, Math.round(landY(cxp)) - STAND_COACH.h - 2);
  used.add("rc");
  ashore.forEach((r, i) => {
    const a = ts - 0.4 - i * 0.7, slot = cxp + 16 + i * 13, st = STAND[r.ci], w = Math.min(1, Math.max(0, a) / 1.6);
    const x = Math.round(edge + 20 + (slot - edge - 20) * w);
    let y = Math.round(landY(x));
    if (w >= 1 && i === 0) y -= Math.round(Math.abs(Math.sin(t * 5)) * 3);
    ctx.drawImage(st.r, x, y - st.h);
    if (i === 0 && w >= 1) ctx.drawImage(CROWN.r, x, y - st.h - 4);
    place(label("r" + r.id, r.name, COLORS[r.ci]), x + 3, y - st.h - (i === 0 ? 6 : 2));
    used.add("r" + r.id);
  });
  left.forEach((r, j) => {
    const x = edge + 60 + j * 20, y = y0 + 4 + (Math.floor(t * 2) + j) % 2;
    ctx.drawImage(DIVERS[r.ci][0].l, x - 8, y - 3);
    place(label("r" + r.id, r.name + "\uFF08\u6C92\u4E0A\u5CB8\uFF09", "#ff8a8a"), x, y - 6);
    used.add("r" + r.id);
  });
  pruneLabels(used);
}
export {
  RES,
  drawIdle,
  drawResult
};
//# sourceMappingURL=scenes.js.map
