import { VIEW_W, VIEW_H, PHONE_VIEW_W, PHONE_VIEW_H, PHONE_MIN_H, PHONE_MAX } from "../rules.js?v=880cbff6b3";
import { $ } from "./dom.js?v=880cbff6b3";
const cv = $("cv");
const ctx = cv.getContext("2d");
const view = { W: VIEW_W, H: VIEW_H, scale: 1, camX: 0, camY: 0 };
const labelsEl = $("labels");
const labels = /* @__PURE__ */ new Map();
function resize() {
  const vw = innerWidth, vh = innerHeight, small = Math.min(vw, vh) < PHONE_MAX;
  let nw = VIEW_W, nh = VIEW_H;
  if (small) {
    nh = PHONE_VIEW_H;
    nw = Math.max(PHONE_VIEW_W, Math.round(nh * vw / vh));
    if (vh > vw) {
      nw = PHONE_VIEW_H;
      nh = Math.min(VIEW_W, Math.max(PHONE_VIEW_W, Math.round(nw * vh / vw)));
    } else if (nw > VIEW_W) {
      nw = VIEW_W;
      nh = Math.max(PHONE_MIN_H, Math.round(VIEW_W * vh / vw));
    }
  }
  document.body.classList.toggle("phone", small);
  if (nw !== view.W || nh !== view.H || cv.width !== nw || cv.height !== nh) {
    view.W = nw;
    view.H = nh;
    cv.width = nw;
    cv.height = nh;
  }
  ctx.imageSmoothingEnabled = false;
  view.scale = Math.min(vw / view.W, vh / view.H);
  $("stage").style.width = Math.round(view.W * view.scale) + "px";
  $("stage").style.height = Math.round(view.H * view.scale) + "px";
  labelsEl.style.fontSize = Math.max(10, Math.round(5 * view.scale)) + "px";
  document.body.classList.toggle("portrait", small && vh > vw);
}
function label(key, text, color, cls = "lb") {
  let el = labels.get(key);
  if (!el) {
    el = document.createElement("div");
    el.className = cls;
    labelsEl.appendChild(el);
    labels.set(key, el);
  }
  if (el._t !== text) {
    el.textContent = text;
    el._t = text;
  }
  if (el._c !== color) {
    el.style.color = color;
    el._c = color;
  }
  return el;
}
function place(el, wx, wy) {
  el.style.transform = `translate3d(${((wx - view.camX) * view.scale).toFixed(1)}px,${((wy - view.camY) * view.scale).toFixed(1)}px,0) translate(-50%,-100%)`;
}
function fade(el, opacity) {
  if (el._o !== opacity) {
    el.style.opacity = opacity;
    el._o = opacity;
  }
}
function pruneLabels(used) {
  for (const [k, el] of labels) if (!used.has(k)) {
    el.remove();
    labels.delete(k);
  }
}
function clearLabels() {
  labelsEl.textContent = "";
  labels.clear();
}
const mix = (a, b, t) => Math.round(a + (b - a) * t);
function drawPalm(sx, gy, h, lean, t) {
  for (let j = 0; j < h; j += 2) {
    ctx.fillStyle = j % 4 ? "#8a5a2b" : "#a06a35";
    ctx.fillRect(Math.round(sx + lean * (j / h) ** 2), gy - j - 2, 3, 2);
  }
  const tx = Math.round(sx + lean) + 1, ty = gy - h, sway = Math.round(Math.sin(t * 1.2 + sx * 0.1));
  for (const [side, droop] of [[-1, 0.12], [-1, 0.5], [-1, 1.1], [1, 0.12], [1, 0.5], [1, 1.1]]) for (let k = 1; k <= 11; k++) {
    ctx.fillStyle = k % 2 ? "#2fbf71" : "#1f9d57";
    ctx.fillRect(tx + side * k + (k > 5 ? sway : 0), ty - 3 + Math.round(droop * k * k / 9 - k * (0.55 - droop * 0.3)), 2, 2);
  }
  ctx.fillStyle = "#1f9d57";
  ctx.fillRect(tx - 1, ty - 4, 4, 3);
  ctx.fillStyle = "#5b3a1a";
  ctx.fillRect(tx - 1, ty, 2, 2);
  ctx.fillRect(tx + 2, ty + 1, 2, 2);
}
function drawParasol(sx, gy) {
  ctx.fillStyle = "#f5f5f5";
  ctx.fillRect(sx, gy - 18, 1, 18);
  ctx.fillStyle = "#ff5d5d";
  ctx.fillRect(sx - 8, gy - 19, 17, 2);
  ctx.fillRect(sx - 6, gy - 21, 13, 2);
  ctx.fillRect(sx - 3, gy - 22, 7, 1);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(sx - 5, gy - 21, 2, 4);
  ctx.fillRect(sx + 4, gy - 21, 2, 4);
  ctx.fillRect(sx - 1, gy - 22, 3, 5);
  ctx.fillStyle = "#4ecdc4";
  ctx.fillRect(sx - 12, gy - 1, 10, 1);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(sx - 9, gy - 1, 1, 1);
  ctx.fillRect(sx - 6, gy - 1, 1, 1);
}
export {
  clearLabels,
  ctx,
  cv,
  drawPalm,
  drawParasol,
  fade,
  label,
  mix,
  place,
  pruneLabels,
  resize,
  view
};
//# sourceMappingURL=view.js.map
