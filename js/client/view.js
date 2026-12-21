import { VIEW_W, VIEW_H, PHONE_VIEW_W, PHONE_VIEW_H, PHONE_MIN_H, PHONE_MAX } from "../rules.js?v=4216ef94cf";
import { $ } from "./dom.js?v=4216ef94cf";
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
export {
  clearLabels,
  ctx,
  cv,
  fade,
  label,
  mix,
  place,
  pruneLabels,
  resize,
  view
};
//# sourceMappingURL=view.js.map
