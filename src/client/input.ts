// 輸入：鍵盤（WASD／方向鍵＋空白鍵）和手機（左邊拖曳搖桿、右邊「摸」鍵）。
import { $ } from './dom.js';
import { clamp } from '../util.js';
import { ZOOMED_SCALE } from '../rules.js';

const keys = new Set<string>();
const joy = { id: null as number | null, ox: 0, oy: 0, dx: 0, dy: 0 };
let touchHeld = false;
export let isTouch = matchMedia('(pointer:coarse)').matches;

export function getInput(): { dx: number; dy: number; k: number } {
  let dx = joy.dx, dy = joy.dy;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) dx -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) dx += 1;
  if (keys.has('KeyW') || keys.has('ArrowUp')) dy -= 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) dy += 1;
  return { dx: clamp(dx, -1, 1), dy: clamp(dy, -1, 1), k: keys.has('Space') || touchHeld ? 1 : 0 };
}

/**
 * 不讓瀏覽器把連點當成放大。iPhone 的 Safari 不理會網頁的禁止縮放設定，touch-action 對絕對定位的元件也擋不住連點
 * （WebKit bug 218015），只能把觸控事件收下。已經被放大時放手，讓兩指捏合縮得回來。
 */
function blockPageZoom(): void {
  const vv = window.visualViewport, zoomed = () => !!vv && vv.scale > ZOOMED_SCALE;
  vv?.addEventListener('resize', () => document.documentElement.classList.toggle('zoomed', zoomed()));
  const keep = (e: TouchEvent) => {
    if (zoomed() || !e.cancelable) return;
    e.preventDefault();
    // 收下觸控後瀏覽器就不會送出 click，喇叭和教學的「跳過」要自己補按
    if (e.type === 'touchend') (e.target as Element).closest<HTMLElement>('#btnSnd,#lessonSkip')?.click();
  };
  for (const type of ['touchstart', 'touchend'] as const) $('stage').addEventListener(type, keep, { passive: false });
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
  addEventListener('touchstart', () => { if (!isTouch) { isTouch = true; onTouchDevice(); } }, { passive: true });
  addEventListener('contextmenu', e => e.preventDefault());

  blockPageZoom();

  const jz = $('joyzone'), jb = $('joybase'), jk = $('joyknob');
  const joyReset = () => { joy.id = null; joy.dx = joy.dy = 0; jb.style.display = 'none'; };
  jz.addEventListener('pointerdown', e => {
    // 第二根手指不搶搖桿。但 isPrimary 代表螢幕上沒有別的手指，記著的那根其實早就離開了，換新的接手
    if (joy.id !== null && !e.isPrimary) return;
    joyReset();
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
  const joyEnd = (e: PointerEvent) => { if (e.pointerId === joy.id) joyReset(); };
  jz.addEventListener('pointerup', joyEnd); jz.addEventListener('pointercancel', joyEnd);

  const bt = $('btnTouch');
  bt.addEventListener('pointerdown', e => { touchHeld = true; bt.classList.add('on'); bt.setPointerCapture(e.pointerId); e.preventDefault(); });
  const btEnd = () => { touchHeld = false; bt.classList.remove('on'); };
  bt.addEventListener('pointerup', btEnd); bt.addEventListener('pointercancel', btEnd);

  // iOS 27 的 WebKit 有時候手指離開了卻不送 pointerup／pointercancel（flutter/flutter#188781），只看它們搖桿會一直推著。
  // 觸控事件的 touches 還是準的：上面已經沒有手指，就當作放開
  const releaseGone = (e: TouchEvent) => {
    const held = (el: HTMLElement) => [...e.touches].some(t => el.contains(t.target as Node));
    if (!held(jz)) joyReset();
    if (!held(bt)) btEnd();
  };
  addEventListener('touchend', releaseGone); addEventListener('touchcancel', releaseGone);
  // 切到別的 App 時，放開的事件可能整個收不到
  const releaseAll = () => { keys.clear(); joyReset(); btEnd(); };
  addEventListener('blur', releaseAll);
  document.addEventListener('visibilitychange', () => { if (document.hidden) releaseAll(); });
}
