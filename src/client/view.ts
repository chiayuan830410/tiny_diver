// 畫布、鏡頭、跟著世界座標移動的文字標籤。
import { VIEW_W, VIEW_H, PHONE_VIEW_W, PHONE_VIEW_H, PHONE_MIN_H, PHONE_MAX, LABEL_PX, LABEL_MIN } from '../rules.js';
import { $ } from './dom.js';
import { isTouch } from './input.js';
import { S } from './state.js';

export const cv = $<HTMLCanvasElement>('cv');
export const ctx = cv.getContext('2d')!;
/** W、H：邏輯畫面大小（遊戲裡看到多大的範圍；小螢幕會縮小，等於把畫面放大）；scale：一個邏輯像素等於幾個螢幕的 CSS 像素；
 *  res：畫布實際的像素是邏輯大小的幾倍（最多 1）。螢幕放不下 2000 × 1125 那麼多點時，畫布就只開螢幕顯示得出來的大小，畫的時候整個縮小：
 *  反正瀏覽器最後也是縮成這麼大，少畫的那些點本來就看不到，沒有顯示卡的機器（和自動測試）才跑得動 */
export const view = { W: VIEW_W, H: VIEW_H, scale: 1, res: 1, camX: 0, camY: 0, lift: 0 };
/* lift：camY 裡有多少是「有動物跳，鏡頭往上移」（leapcam.ts） */
/** 每一格開始畫之前呼叫：之後照邏輯像素畫就好，縮放交給畫布 */
export function beginFrame(): void { ctx.setTransform(view.res, 0, 0, view.res, 0, 0); ctx.imageSmoothingEnabled = false; }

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
  view.W = nw; view.H = nh;
  view.scale = Math.min(vw / view.W, vh / view.H);
  view.res = Math.min(1, view.scale * (window.devicePixelRatio || 1));   // 螢幕上實際有幾個點就畫幾個，不超過邏輯大小
  const cw = Math.round(nw * view.res), ch = Math.round(nh * view.res);
  if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
  ctx.imageSmoothingEnabled = false;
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
