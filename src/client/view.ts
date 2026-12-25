// 畫布、鏡頭、跟著世界座標移動的文字標籤。
import { VIEW_W, VIEW_H, PHONE_VIEW_W, PHONE_VIEW_H, PHONE_MIN_H, PHONE_MAX, LABEL_PX, LABEL_MIN } from '../rules.js';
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
  labelsEl.style.fontSize = Math.max(LABEL_MIN, Math.round(LABEL_PX * view.scale)) + 'px';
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
