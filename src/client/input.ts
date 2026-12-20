// 輸入：鍵盤（WASD／方向鍵＋空白鍵）和手機（左邊拖曳搖桿、右邊「摸」鍵）。
import { $, store } from './dom.js';
import { clamp } from '../util.js';

const keys = new Set<string>();
const joy = { id: null as number | null, ox: 0, oy: 0, dx: 0, dy: 0 };
let touchHeld = false;
export let isTouch = matchMedia('(pointer:coarse)').matches;

/* ---------- 操作方式的設定 ---------- */
export const CTL = { tilt: false, sling: false, assist: false };
try { Object.assign(CTL, JSON.parse(store('dtg-ctl') || '{}')); } catch (e) { /* 設定壞了就用預設 */ }
export function saveCtl(): void { store('dtg-ctl', JSON.stringify(CTL)); }

/* ---------- 傾斜手機 ---------- */
const tilt = { on: false, b0: 0, g0: 0, b: 0, g: 0, have: false, zero: true };
function onTilt(e: DeviceOrientationEvent): void {
  if (e.beta === null || e.gamma === null) return;
  tilt.b = e.beta; tilt.g = e.gamma; tilt.have = true;
  if (tilt.zero) { tilt.b0 = e.beta; tilt.g0 = e.gamma; tilt.zero = false; }
}
/** 把現在的拿法當成「不動」 */
export function recenterTilt(): void { tilt.zero = true; }
/** 開始聽手機的方向感測器；iPhone 要使用者點一下才能要權限。回傳有沒有成功 */
export async function enableTilt(): Promise<boolean> {
  const D = (window as any).DeviceOrientationEvent;
  if (!D) return false;
  try { if (typeof D.requestPermission === 'function' && (await D.requestPermission()) !== 'granted') return false; } catch (e) { return false; }
  if (!tilt.on) { addEventListener('deviceorientation', onTilt); tilt.on = true; }
  recenterTilt();
  return true;
}
function tiltVector(): { dx: number; dy: number } {
  if (!tilt.have) return { dx: 0, dy: 0 };
  const db = tilt.b - tilt.b0, dg = tilt.g - tilt.g0, ang = (screen.orientation?.angle ?? (window as any).orientation ?? 0) as number;
  // 橫放時，左右傾是 beta、前後傾是 gamma；直放時相反
  let x = dg, y = db;
  if (ang === 90) { x = db; y = -dg; } else if (ang === 270 || ang === -90) { x = -db; y = dg; }
  const f = (v: number) => (Math.abs(v) < 4 ? 0 : clamp((Math.abs(v) - 4) / 14, 0, 1) * Math.sign(v));   // 4 度內不動，18 度全速
  return { dx: f(x), dy: f(y) };
}

/* ---------- 彈弓 ---------- */
const sling = { id: null as number | null, sx: 0, sy: 0, f: 0, c: 1 };
export const SLING_FULL = 90;   // 拉多長（螢幕像素）是最遠

/** assist：沒在操作時要游向哪裡（自動跟教練），由外面提供 */
let assistTarget: (() => { dx: number; dy: number } | null) | null = null;
export function setAssist(fn: () => { dx: number; dy: number } | null): void { assistTarget = fn; }

export function getInput(): { dx: number; dy: number; k: number; f: number; c: number } {
  let dx = joy.dx, dy = joy.dy;
  if (CTL.tilt) { const t = tiltVector(); dx += t.dx; dy += t.dy; }
  if (keys.has('KeyA') || keys.has('ArrowLeft')) dx -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) dx += 1;
  if (keys.has('KeyW') || keys.has('ArrowUp')) dy -= 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) dy += 1;
  if (CTL.assist && Math.hypot(dx, dy) < 0.15 && assistTarget) { const a = assistTarget(); if (a) { dx = a.dx; dy = a.dy; } }   // 沒在操作：自動跟教練
  return { dx: clamp(dx, -1, 1), dy: clamp(dy, -1, 1), k: keys.has('Space') || touchHeld || sling.id !== null ? 1 : 0, f: sling.f, c: sling.c };
}

/** onTouchDevice：第一次偵測到觸控時通知畫面顯示搖桿 */
export function initInput(onTouchDevice: () => void): void {
  addEventListener('keydown', e => {
    if ((e.target as HTMLElement).tagName === 'INPUT') return;
    const space = e.key === ' ' || e.key === 'Spacebar';
    keys.add(space ? 'Space' : e.code);
    if (space || ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  });
  addEventListener('keyup', e => { keys.delete(e.code); if (e.key === ' ' || e.key === 'Spacebar') keys.delete('Space'); });
  addEventListener('blur', () => { keys.clear(); touchHeld = false; sling.id = null; });
  addEventListener('touchstart', () => { if (!isTouch) { isTouch = true; onTouchDevice(); } }, { passive: true });
  addEventListener('contextmenu', e => e.preventDefault());

  const jz = $('joyzone'), jb = $('joybase'), jk = $('joyknob');
  jz.addEventListener('pointerdown', e => {
    if (joy.id !== null) return;
    joy.id = e.pointerId; jz.setPointerCapture(e.pointerId);
    const r = jz.getBoundingClientRect();
    joy.ox = e.clientX; joy.oy = e.clientY;
    jb.style.display = 'block'; jb.style.left = e.clientX - r.left + 'px'; jb.style.top = e.clientY - r.top + 'px'; jk.style.transform = '';
  });
  jz.addEventListener('pointermove', e => {
    if (e.pointerId !== joy.id) return;
    let dx = (e.clientX - joy.ox) / 40, dy = (e.clientY - joy.oy) / 40;
    const m = Math.hypot(dx, dy);
    if (m > 1) { dx /= m; dy /= m; }
    joy.dx = dx; joy.dy = dy; jk.style.transform = `translate(${dx * 30}px,${dy * 30}px)`;
  });
  const joyEnd = (e: PointerEvent) => { if (e.pointerId !== joy.id) return; joy.id = null; joy.dx = joy.dy = 0; jb.style.display = 'none'; };
  jz.addEventListener('pointerup', joyEnd); jz.addEventListener('pointercancel', joyEnd);

  // 彈弓：按住往後拉，放開出手
  const sz = $('slingzone'), line = $('slingline');
  sz.addEventListener('pointerdown', e => {
    if (sling.id !== null) return;
    sling.id = e.pointerId; sling.sx = e.clientX; sling.sy = e.clientY; sling.f = 0; sling.c = 1; sz.setPointerCapture(e.pointerId); e.preventDefault();
  });
  sz.addEventListener('pointermove', e => {
    if (e.pointerId !== sling.id) return;
    const vx = e.clientX - sling.sx, vy = e.clientY - sling.sy, len = Math.hypot(vx, vy);
    sling.f = vx < -8 ? 1 : vx > 8 ? -1 : 0;                       // 往左拉＝往右伸手
    sling.c = len < 10 ? 1 : clamp(len / SLING_FULL, 0.05, 1);     // 沒拉＝跟按鈕一樣；拉了就照長度
    line.style.display = len < 10 ? 'none' : 'block';
    line.style.left = sling.sx + 'px'; line.style.top = sling.sy + 'px'; line.style.width = Math.min(len, SLING_FULL) + 'px'; line.style.transform = `rotate(${Math.atan2(vy, vx)}rad)`;
  });
  const slingEnd = (e: PointerEvent) => { if (e.pointerId !== sling.id) return; sling.id = null; line.style.display = 'none'; };   // f 和 c 留著，主機在放開的那一拍會用到
  sz.addEventListener('pointerup', slingEnd); sz.addEventListener('pointercancel', slingEnd);

  const bt = $('btnTouch');
  bt.addEventListener('pointerdown', e => { touchHeld = true; bt.classList.add('on'); bt.setPointerCapture(e.pointerId); e.preventDefault(); });
  const btEnd = () => { touchHeld = false; bt.classList.remove('on'); };
  bt.addEventListener('pointerup', btEnd); bt.addEventListener('pointercancel', btEnd);
}
