// 細長的身體掉頭時彎到哪裡（species 的 undulate.turn；規格 8.4「掉頭時身體彎過來」）：頭先轉，身體每一段走到同一個彎才轉，像一個 U 字從頭跑到尾巴。
// 只看「翻面的那一刻在哪」和「現在在哪」，不看時鐘：房主、加入的人、摸的判定用同一份，算出來的一樣。
import { ART_CELL, UNDULATE } from '../rules.js';
import type { Species, Look, Rounding } from '../species.js';

/** 正在掉頭：翻面的那一刻身體中心在 (x, y)、翻面前斜幾弧度（正的＝頭朝下）；f：翻面後朝哪邊 */
export interface Turn { x: number; y: number; f: number; tilt: number }
const roundingOf = (s: Species): Rounding | undefined => (s.undulate && 'stride' in s.undulate ? s.undulate.turn : undefined);
/** 掉頭做了幾成（0～1）：離開翻面的那一點多遠 */
const shareOf = (T: Turn, R: Rounding, L: Look, x: number, y: number): number => Math.min(1, Math.hypot(x - T.x, y - T.y) / (R.go * L.w));

/** 這一次更新之後在不在掉頭。was：上一次的；f0 → f：朝向從哪邊變成哪邊（0 當成朝右，跟畫的時候一樣）；tilt：變之前斜幾弧度 */
export function followTurn(was: Turn | undefined, s: Species, L: Look, f0: number, f: number, x: number, y: number, tilt = 0): Turn | undefined {
  const R = roundingOf(s);
  if (!R) return undefined;
  if ((f0 < 0) !== (f < 0)) return { x, y, f: f < 0 ? -1 : 1, tilt };
  return was && shareOf(was, R, L, x, y) < 1 ? was : undefined;
}

/** 彎的那個地方，和身體走到哪了。「往前」「斜」都照翻面之前的方向看：
 *  x：翻面時吻端的邊在世界的哪裡；y：彎過去的那一邊，圖的中心線在彎的地方多高；s：吻端從翻面到現在沿著路走了幾格；
 *  arc：彎的那一段路長幾格；lanes：U 字的兩邊上下差幾格（還沒彎的在下面）；was、now：還沒彎的、彎過去的那一邊，每往前一格往下幾格；
 *  wasX、nowX：那兩邊沿著身體走一格，水平方向走幾格（斜的時候不到一格，身體才不會變長）；slid：身體自己往前滑了多遠（像素，不算身體中心帶著走的），扭多快用 */
export interface Bend { x: number; y: number; s: number; arc: number; lanes: number; was: number; now: number; wasX: number; nowX: number; slid: number }
export function bendNow(T: Turn, s: Species, L: Look, x: number, y: number, tilt: number): Bend {
  const R = roundingOf(s)!, w = L.w / ART_CELL, k = shareOf(T, R, L, x, y), ease = k * k * (3 - 2 * k), gone = (x - T.x) * T.f;
  const arc = Math.max(1, Math.round(Math.PI * R.r * w)), lanes = Math.round(2 * arc / Math.PI * UNDULATE.view);
  const wasX = Math.cos(T.tilt), nowX = Math.cos(tilt), bx = Math.round(T.x - T.f * L.ox - L.w / 2) + (T.f < 0 ? L.w : 0) + T.f * Math.round(L.w / 2 * (1 - wasX)), ahead = (x + T.f * L.ox - bx) * -T.f;   // ahead：現在圖的中心在彎的地方前面多遠（多半是負的）
  const was = Math.tan(T.tilt), now = -Math.tan(tilt), at = k * (arc - 1 + (L.w / 2 - ahead / nowX) / ART_CELL);
  return { x: bx, y: y + L.oy + (1 - ease) * (-was * ahead - lanes * ART_CELL) - ease * now * ahead, s: at, arc, lanes, was, now, wasX, nowX, slid: at * ART_CELL - gone };
}
/** 路上離彎的起點 p 格的地方 [往前幾格, 往下幾格, 轉了幾弧度]：0 以前是還沒彎的那一邊，arc 以後是彎過去的那一邊 */
export function pathAt(b: Bend, p: number): [number, number, number] {
  const a = Math.PI * Math.max(0, Math.min(1, p / b.arc)), x = p <= 0 ? p * b.wasX : p >= b.arc ? (b.arc - p) * b.nowX : b.arc / Math.PI * Math.sin(a), part = a / Math.PI;
  return [x, b.lanes * (1 + Math.cos(a)) / 2 + (b.was * (1 - part) + b.now * part) * x, a];
}
/** (px, py) 有沒有碰到正在掉頭的身體：離身體中線一個半高以內 */
export function onBend(T: Turn, s: Species, L: Look, x: number, y: number, px: number, py: number): boolean {
  const b = bendNow(T, s, L, x, y, 0), w = L.w / ART_CELL;
  for (let i = 0; i < w; i++) { const [fx, fy] = pathAt(b, Math.round(b.s) - i); if (Math.hypot(b.x - T.f * (fx - 0.5) * ART_CELL - px, b.y + fy * ART_CELL - py) <= L.hh) return true; }
  return false;
}
