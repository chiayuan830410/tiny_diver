import { $, store } from "./dom.js";
import { clamp } from "../util.js";
const keys = /* @__PURE__ */ new Set();
const joy = { id: null, ox: 0, oy: 0, dx: 0, dy: 0 };
let touchHeld = false;
let isTouch = matchMedia("(pointer:coarse)").matches;
const CTL = { tilt: false, sling: false, assist: false };
try {
  Object.assign(CTL, JSON.parse(store("dtg-ctl") || "{}"));
} catch (e) {
}
function saveCtl() {
  store("dtg-ctl", JSON.stringify(CTL));
}
const tilt = { on: false, b0: 0, g0: 0, b: 0, g: 0, have: false, zero: true };
function onTilt(e) {
  if (e.beta === null || e.gamma === null) return;
  tilt.b = e.beta;
  tilt.g = e.gamma;
  tilt.have = true;
  if (tilt.zero) {
    tilt.b0 = e.beta;
    tilt.g0 = e.gamma;
    tilt.zero = false;
  }
}
function recenterTilt() {
  tilt.zero = true;
}
async function enableTilt() {
  const D = window.DeviceOrientationEvent;
  if (!D) return false;
  try {
    if (typeof D.requestPermission === "function" && await D.requestPermission() !== "granted") return false;
  } catch (e) {
    return false;
  }
  if (!tilt.on) {
    addEventListener("deviceorientation", onTilt);
    tilt.on = true;
  }
  recenterTilt();
  return true;
}
function tiltVector() {
  if (!tilt.have) return { dx: 0, dy: 0 };
  const db = tilt.b - tilt.b0, dg = tilt.g - tilt.g0, ang = screen.orientation?.angle ?? window.orientation ?? 0;
  let x = dg, y = db;
  if (ang === 90) {
    x = db;
    y = -dg;
  } else if (ang === 270 || ang === -90) {
    x = -db;
    y = dg;
  }
  const f = (v) => Math.abs(v) < 4 ? 0 : clamp((Math.abs(v) - 4) / 14, 0, 1) * Math.sign(v);
  return { dx: f(x), dy: f(y) };
}
const sling = { id: null, sx: 0, sy: 0, f: 0, c: 1 };
const SLING_FULL = 90;
let assistTarget = null;
function setAssist(fn) {
  assistTarget = fn;
}
function getInput() {
  let dx = joy.dx, dy = joy.dy;
  if (CTL.tilt) {
    const t = tiltVector();
    dx += t.dx;
    dy += t.dy;
  }
  if (keys.has("KeyA") || keys.has("ArrowLeft")) dx -= 1;
  if (keys.has("KeyD") || keys.has("ArrowRight")) dx += 1;
  if (keys.has("KeyW") || keys.has("ArrowUp")) dy -= 1;
  if (keys.has("KeyS") || keys.has("ArrowDown")) dy += 1;
  if (CTL.assist && Math.hypot(dx, dy) < 0.15 && assistTarget) {
    const a = assistTarget();
    if (a) {
      dx = a.dx;
      dy = a.dy;
    }
  }
  return { dx: clamp(dx, -1, 1), dy: clamp(dy, -1, 1), k: keys.has("Space") || touchHeld || sling.id !== null ? 1 : 0, f: sling.f, c: sling.c };
}
function initInput(onTouchDevice) {
  addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT") return;
    const space = e.key === " " || e.key === "Spacebar";
    keys.add(space ? "Space" : e.code);
    if (space || ["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) e.preventDefault();
  });
  addEventListener("keyup", (e) => {
    keys.delete(e.code);
    if (e.key === " " || e.key === "Spacebar") keys.delete("Space");
  });
  addEventListener("blur", () => {
    keys.clear();
    touchHeld = false;
    sling.id = null;
  });
  addEventListener("touchstart", () => {
    if (!isTouch) {
      isTouch = true;
      onTouchDevice();
    }
  }, { passive: true });
  addEventListener("contextmenu", (e) => e.preventDefault());
  const jz = $("joyzone"), jb = $("joybase"), jk = $("joyknob");
  jz.addEventListener("pointerdown", (e) => {
    if (joy.id !== null) return;
    joy.id = e.pointerId;
    jz.setPointerCapture(e.pointerId);
    const r = jz.getBoundingClientRect();
    joy.ox = e.clientX;
    joy.oy = e.clientY;
    jb.style.display = "block";
    jb.style.left = e.clientX - r.left + "px";
    jb.style.top = e.clientY - r.top + "px";
    jk.style.transform = "";
  });
  jz.addEventListener("pointermove", (e) => {
    if (e.pointerId !== joy.id) return;
    let dx = (e.clientX - joy.ox) / 40, dy = (e.clientY - joy.oy) / 40;
    const m = Math.hypot(dx, dy);
    if (m > 1) {
      dx /= m;
      dy /= m;
    }
    joy.dx = dx;
    joy.dy = dy;
    jk.style.transform = `translate(${dx * 30}px,${dy * 30}px)`;
  });
  const joyEnd = (e) => {
    if (e.pointerId !== joy.id) return;
    joy.id = null;
    joy.dx = joy.dy = 0;
    jb.style.display = "none";
  };
  jz.addEventListener("pointerup", joyEnd);
  jz.addEventListener("pointercancel", joyEnd);
  const sz = $("slingzone"), line = $("slingline");
  sz.addEventListener("pointerdown", (e) => {
    if (sling.id !== null) return;
    sling.id = e.pointerId;
    sling.sx = e.clientX;
    sling.sy = e.clientY;
    sling.f = 0;
    sling.c = 1;
    sz.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  sz.addEventListener("pointermove", (e) => {
    if (e.pointerId !== sling.id) return;
    const vx = e.clientX - sling.sx, vy = e.clientY - sling.sy, len = Math.hypot(vx, vy);
    sling.f = vx < -8 ? 1 : vx > 8 ? -1 : 0;
    sling.c = len < 10 ? 1 : clamp(len / SLING_FULL, 0.05, 1);
    line.style.display = len < 10 ? "none" : "block";
    line.style.left = sling.sx + "px";
    line.style.top = sling.sy + "px";
    line.style.width = Math.min(len, SLING_FULL) + "px";
    line.style.transform = `rotate(${Math.atan2(vy, vx)}rad)`;
  });
  const slingEnd = (e) => {
    if (e.pointerId !== sling.id) return;
    sling.id = null;
    line.style.display = "none";
  };
  sz.addEventListener("pointerup", slingEnd);
  sz.addEventListener("pointercancel", slingEnd);
  const bt = $("btnTouch");
  bt.addEventListener("pointerdown", (e) => {
    touchHeld = true;
    bt.classList.add("on");
    bt.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  const btEnd = () => {
    touchHeld = false;
    bt.classList.remove("on");
  };
  bt.addEventListener("pointerup", btEnd);
  bt.addEventListener("pointercancel", btEnd);
}
export {
  CTL,
  SLING_FULL,
  enableTilt,
  getInput,
  initInput,
  isTouch,
  recenterTilt,
  saveCtl,
  setAssist
};
//# sourceMappingURL=input.js.map
