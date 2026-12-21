// 畫布、鏡頭、跟著世界座標移動的文字標籤。
import { VIEW_W, VIEW_H, PHONE_VIEW_W, PHONE_VIEW_H, PHONE_MIN_H, PHONE_MAX } from '../rules.js';
import { $ } from './dom.js';
import { isTouch } from './input.js';
import { S } from './state.js';

export const cv = $<HTMLCanvasElement>('cv');
export const ctx = cv.getContext('2d')!;
/** W、H：邏輯畫面大小（小螢幕會縮小，等於把畫面放大）；scale：一個邏輯像素等於幾個螢幕像素 */
export const view = { W: VIEW_W, H: VIEW_H, scale: 1, camX: 0, camY: 0 };

const labelsEl = $('labels');
type LabelEl = HTMLDivElement & { _t?: string; _c?: string; _o?: string };
const labels = new Map<string, LabelEl>();

export function resize(): void {
  const vw = innerWidth, vh = innerHeight, small = Math.min(vw, vh) < PHONE_MAX;
  let nw = VIEW_W, nh = VIEW_H;
  if (small) {   // 手機：高度固定，寬度照螢幕比例延伸，把螢幕鋪滿；最寬跟電腦一樣
    nh = PHONE_VIEW_H; nw = Math.max(PHONE_VIEW_W, Math.round(nh * vw / vh));
    if (vh > vw) { nw = PHONE_VIEW_H; nh = Math.min(VIEW_W, Math.max(PHONE_VIEW_W, Math.round(nw * vh / vw))); }   // 直放：把橫放的畫面轉 90 度，看深度
    else if (nw > VIEW_W) { nw = VIEW_W; nh = Math.max(PHONE_MIN_H, Math.round(VIEW_W * vh / vw)); }
  }
  document.body.classList.toggle('phone', small);
  if (nw !== view.W || nh !== view.H || cv.width !== nw || cv.height !== nh) { view.W = nw; view.H = nh; cv.width = nw; cv.height = nh; }
  ctx.imageSmoothingEnabled = false;
  view.scale = Math.min(vw / view.W, vh / view.H);
  $('stage').style.width = Math.round(view.W * view.scale) + 'px';
  $('stage').style.height = Math.round(view.H * view.scale) + 'px';
  labelsEl.style.fontSize = Math.max(10, Math.round(5 * view.scale)) + 'px';
  document.body.classList.toggle('portrait', small && vh > vw);   // 直放：很長的螢幕鋪不滿時，畫面貼在上方
}

// 名字和加減分的浮字用網頁文字元素（比每格重畫一張高解析度畫布省很多）
export function label(key: string, text: string, color: string, cls = 'lb'): LabelEl {
  let el = labels.get(key);
  if (!el) { el = document.createElement('div'); el.className = cls; labelsEl.appendChild(el); labels.set(key, el); }
  if (el._t !== text) { el.textContent = text; el._t = text; }
  if (el._c !== color) { el.style.color = color; el._c = color; }
  return el;
}
export function place(el: HTMLElement, wx: number, wy: number): void {
  el.style.transform = `translate3d(${((wx - view.camX) * view.scale).toFixed(1)}px,${((wy - view.camY) * view.scale).toFixed(1)}px,0) translate(-50%,-100%)`;
}
export function fade(el: LabelEl, opacity: string): void { if (el._o !== opacity) { el.style.opacity = opacity; el._o = opacity; } }
/** 這一格沒用到的標籤拿掉 */
export function pruneLabels(used: Set<string>): void { for (const [k, el] of labels) if (!used.has(k)) { el.remove(); labels.delete(k); } }
export function clearLabels(): void { labelsEl.textContent = ''; labels.clear(); }
export const mix = (a: number, b: number, t: number) => Math.round(a + (b - a) * t);

/** 椰子樹：(sx, gy) 是樹根在畫面上的位置，h 高度，lean 樹頂往哪邊歪幾格。葉子隨風擺 */
export function drawPalm(sx: number, gy: number, h: number, lean: number, t: number): void {
  for (let j = 0; j < h; j += 2) { ctx.fillStyle = j % 4 ? '#8a5a2b' : '#a06a35'; ctx.fillRect(Math.round(sx + lean * (j / h) ** 2), gy - j - 2, 3, 2); }
  const tx = Math.round(sx + lean) + 1, ty = gy - h, sway = Math.round(Math.sin(t * 1.2 + sx * 0.1));
  for (const [side, droop] of [[-1, 0.12], [-1, 0.5], [-1, 1.1], [1, 0.12], [1, 0.5], [1, 1.1]]) for (let k = 1; k <= 11; k++) {
    ctx.fillStyle = k % 2 ? '#2fbf71' : '#1f9d57';
    ctx.fillRect(tx + side * k + (k > 5 ? sway : 0), ty - 3 + Math.round(droop * k * k / 9 - k * (0.55 - droop * 0.3)), 2, 2);
  }
  ctx.fillStyle = '#1f9d57'; ctx.fillRect(tx - 1, ty - 4, 4, 3);
  ctx.fillStyle = '#5b3a1a'; ctx.fillRect(tx - 1, ty, 2, 2); ctx.fillRect(tx + 2, ty + 1, 2, 2);
}
/** 海灘傘和毛巾 */
export function drawParasol(sx: number, gy: number): void {
  ctx.fillStyle = '#f5f5f5'; ctx.fillRect(sx, gy - 18, 1, 18);
  ctx.fillStyle = '#ff5d5d'; ctx.fillRect(sx - 8, gy - 19, 17, 2); ctx.fillRect(sx - 6, gy - 21, 13, 2); ctx.fillRect(sx - 3, gy - 22, 7, 1);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(sx - 5, gy - 21, 2, 4); ctx.fillRect(sx + 4, gy - 21, 2, 4); ctx.fillRect(sx - 1, gy - 22, 3, 5);
  ctx.fillStyle = '#4ecdc4'; ctx.fillRect(sx - 12, gy - 1, 10, 1); ctx.fillStyle = '#ffffff'; ctx.fillRect(sx - 9, gy - 1, 1, 1); ctx.fillRect(sx - 6, gy - 1, 1, 1);
}
