import { $ } from "./dom.js?v=ee44ed6f0c";
import { clamp } from "../util.js?v=ee44ed6f0c";
const keys = /* @__PURE__ */ new Set();
const joy = { id: null, ox: 0, oy: 0, dx: 0, dy: 0 };
let touchHeld = false;
let isTouch = matchMedia("(pointer:coarse)").matches;
function getInput() {
  let dx = joy.dx, dy = joy.dy;
  if (keys.has("KeyA") || keys.has("ArrowLeft")) dx -= 1;
  if (keys.has("KeyD") || keys.has("ArrowRight")) dx += 1;
  if (keys.has("KeyW") || keys.has("ArrowUp")) dy -= 1;
  if (keys.has("KeyS") || keys.has("ArrowDown")) dy += 1;
  return { dx: clamp(dx, -1, 1), dy: clamp(dy, -1, 1), k: keys.has("Space") || touchHeld ? 1 : 0 };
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
  getInput,
  initInput,
  isTouch
};
//# sourceMappingURL=input.js.map
