// 還沒照新的解析度重畫的圖（規格第 2 節「還沒照新解析度重畫的」）：天空、小地形、大地形、船、岸上的風景、夜潛的光。
// 這些還是上一版的畫法，在一張「上一版解析度」的小畫布上畫（這個檔和 landmarks.ts 裡的座標都是上一版的像素），再放大 OLD_PX 倍貼到畫面上，不做平滑。
// 哪一樣重畫好了，就從這裡搬出去、改成直接畫在畫面上。
import { OLD_PX, SAND_Y, CELL, VIS_R, VIS_ANG, SURF_T, NIGHT_BEAM, NIGHT_HALF, NIGHT_TILT, BOAT_X, COACH_HW, COACH_HH, DIVER_HW, CAM, LEAP_CAM } from '../rules.js';
import { gh, GCOL, feature, sandY } from '../terrain.js';
import { walkIn, coachWalkIn, walkInPose, WalkPose } from '../sim/shorewalk.js';
import { hash } from '../util.js';
import { PH } from '../sim/types.js';
import { S, ViewDiver } from './state.js';
import { bodyLift } from './swell.js';
import { ctx as screen } from './view.js';

/** 上一版的 1 像素 = 畫面上幾像素 */
export const K = OLD_PX;
const COL = GCOL / K, CELLO = CELL / K;
const ghO = (x: number): number => gh(S.seed, x * K) / K, sandO = (x: number): number => sandY(S.seed, x * K) / K;
const featO = (i: number) => { const F = feature(S.seed, i); return { k: F.k, x: F.x / K, hgt: F.hgt / K, gy: F.gy / K, v: F.v }; };
/** 岸上寬 w 的東西（左邊在 x）底部放在哪個高度：蓋到的沙面裡最低的那一點（沙灘往右斜下去，所以是右邊），不到一格的往下算，才不會懸空 */
const standO = (x: number, w: number): number => Math.ceil(sandO(x + w));
const HUT = { x: -102, w: 34 };   // 潛水小屋的左邊、寬度
const NIGHT_FIRES: [number, number][] = [[-146, 70], [-30, 34], [-118, 34]];   // 夜潛岸上的光源：營火、兩支火把（位置、亮的半徑）
/** 星星：幾顆、散在水面上多高以內（上一版的像素）。跟著天空一起移，鏡頭上下移動時不會被拉長 */
const STARS = { n: 54, high: (CAM.sky + LEAP_CAM.more) / OLD_PX - 6 };
/** 船潛的沙地在哪個高度（上一版的像素） */
export const FLOOR = Math.round(SAND_Y / K);
/** 海床上的東西（大地形、礁石上的珊瑚）最高長到沙地上面多高（上一版的像素）：最高的是岩拱加上面的珊瑚 */
export const TALLEST = 90;
/** 岸潛還沒可以操作的人這一刻的姿勢；不是的話回傳 null。畫面在兩次更新之間會往前猜一點，姿勢不跟著猜，才不會先換成下一個姿勢又退回來 */
export const wading = (d: ViewDiver): WalkPose | null => (S.seed < 0 && d.state === 2 ? walkInPose(walkIn(S.seed, d.i), Math.min(d.rx, d.x)) : null);
/** 岸潛入水階段，教練還沒開始游的姿勢（在沙灘上、走進水裡、穿蛙鞋）；其他時候回傳 null */
export function coachWading(): WalkPose | null {
  const w = S.seed < 0 && S.ph === PH.ENTRY ? walkInPose(coachWalkIn(S.seed), Math.min(S.coach.rx, S.coach.x)) : null;
  return w?.pose === 'swim' ? null : w;
}
/** 教練還站著：岸潛還沒開始游，或船潛還在甲板上、跨出去還沒碰到水（跟潛水員同一個高度） */
export const coachStanding = (): boolean => S.seed < 0 ? !!coachWading() : S.ph === PH.ENTRY && S.coach.ry < 2 * K;
/** 還站著：在甲板上，或岸潛還沒開始游（在沙灘上、走進水裡、穿蛙鞋） */
export const standing = (d: ViewDiver): boolean => S.seed < 0 ? (wading(d)?.pose ?? 'swim') !== 'swim' : d.state === 2 && d.ry < 2 * K;
/** 來接人的船現在在哪（船的左邊） */
export const pickupX = (): number => Math.round(S.coach.rx / K + 26 + S.sl / SURF_T * 230);

/* ---------- 小畫布 ---------- */
const layers: HTMLCanvasElement[] = [];
/** 現在畫的那一張小畫布（這個檔和 landmarks.ts 的畫圖函式都畫在這裡）、它的寬高 */
export let ctx: CanvasRenderingContext2D;
export let LW = 0, LH = 0;
/** 開始畫第 i 張小畫布：大小是畫面的 1/K（多留兩格，鏡頭不在格線上時邊緣才不會露出來），先清空 */
export function openLow(i: number, W: number, H: number): void {
  const c = layers[i] ??= document.createElement('canvas'), w = Math.ceil(W / K) + 2, h = Math.ceil(H / K) + 2;
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  ctx = c.getContext('2d')!; LW = w; LH = h;
  ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, w, h);
}
/** 把第 i 張小畫布放大貼到畫面上。rx、ry：鏡頭超出小畫布格線多少（畫面的像素）；from：從第幾列開始貼（上面確定是空的就跳過，整張貼很花時間） */
export function blitLow(i: number, rx = 0, ry = 0, from = 0): void {
  const c = layers[i], h = c.height - from;
  if (h <= 0) return;
  screen.imageSmoothingEnabled = false;
  screen.drawImage(c, 0, from, c.width, h, -rx, from * K - ry, c.width * K, h * K);
}

/** 天空和雲：直接畫在畫面上（在海的後面，浪頭才蓋得住它）。(camX, camY)：鏡頭（畫面的像素）；low：落水的波谷比平常的水面低多少，那裡也看得到天空 */
export function drawSky(camX: number, camY: number, W: number, low = 0): void {
  if (camY >= low) return;
  screen.fillStyle = S.night ? '#0b1233' : '#bfe6ff'; screen.fillRect(0, 0, W, Math.ceil(low - camY));   // 月亮和星星在 drawNight 畫
  if (S.night) return;
  screen.fillStyle = '#ffffff';
  const R = (x: number, y: number, w: number, h: number): void => { const l = Math.round(x * K - camX), u = Math.round(y * K - camY); screen.fillRect(l, u, Math.round((x + w) * K - camX) - l, Math.round((y + h) * K - camY) - u); };
  for (let gx = Math.floor(camX / K / 90) - 1; gx <= Math.floor((camX + W) / K / 90) + 1; gx++) { const h = hash(gx * 37), x = gx * 90 + Math.floor(h * 50), y = Math.floor(h * 8); R(x, y - 28, 22, 3); R(x + 5, y - 31, 12, 3); }
}

/** 夜潛：整個畫面蓋一層黑，手電筒、船燈、岸上的火把把它照亮（在黑的那一層上挖洞）。畫在自己的一張小畫布上 */
export function drawNight(cx: number, cy: number, t: number): void {
  const W = LW, H = LH, shore = S.seed < 0, c = { rx: S.coach.rx / K, ry: (S.coach.ry - bodyLift(S.coach.rx, S.coach.ry, COACH_HW, COACH_HH)) / K, st: S.coach.st, dir: S.coach.dir };
  const n = ctx;
  n.globalCompositeOperation = 'source-over'; n.fillStyle = 'rgba(3,7,22,0.9)'; n.fillRect(0, 0, W, H);
  n.globalCompositeOperation = 'destination-out';
  const glow = (x: number, y: number, r: number, a = 1) => { const g = n.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(0.55, `rgba(0,0,0,${a * 0.75})`); g.addColorStop(1, 'rgba(0,0,0,0)'); n.fillStyle = g; n.fillRect(x - r, y - r, r * 2, r * 2); };
  const beam = (x: number, y: number, f: number, len: number, half: number) => {   // 手電筒的光：從身體往面朝的方向一個扇形，越遠越暗
    const g = n.createLinearGradient(x, y, x + f * len, y); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.65, 'rgba(0,0,0,0.85)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    const dn = len * Math.tan(NIGHT_TILT);   // 往下斜 5 度
    n.fillStyle = g; n.beginPath(); n.moveTo(x, y - 2); n.lineTo(x + f * len, y + dn - len * Math.tan(half)); n.lineTo(x + f * len, y + dn + len * Math.tan(half)); n.lineTo(x, y + 2); n.closePath(); n.fill();
  };
  const cf = (c.st === 2 ? -1 : 1) * c.dir;
  if (!coachStanding()) beam(c.rx - cx + cf * 7, c.ry - cy, cf, VIS_R / K, VIS_ANG);
  glow(c.rx - cx, c.ry - cy, 18);   // 教練的手電筒就是他看得到的範圍
  for (const d0 of S.divers.values()) { const d = { rx: d0.rx / K, ry: (d0.ry - bodyLift(d0.rx, d0.ry, DIVER_HW, 0)) / K, face: d0.face }; if (standing(d0)) { glow(d.rx - cx, d.ry - cy, 12, 0.8); continue; } beam(d.rx - cx + d.face * 6, d.ry - cy, d.face, NIGHT_BEAM / K, NIGHT_HALF); glow(d.rx - cx, d.ry - cy, 15); }
  const flick = 1 + Math.sin(t * 9) * 0.06 + Math.sin(t * 23) * 0.04;
  if (shore) {
    for (const [x, r] of NIGHT_FIRES) glow(x - cx, standO(x, 1) - 6 - cy, r * flick);
    glow(HUT.x + 26 - cx, standO(HUT.x, HUT.w) - 9 - cy, 18, 0.8);
  }   // 營火、火把、小屋的窗
  else {
    if (S.ph <= PH.BOTTOM) glow(BOAT_X / K - cx, -cy - 4, 54);                                              // 出發的船上的燈
    if (S.ph === PH.BOAT) glow(pickupX() + 34 - cx, -cy - 4, 54);   // 來接人的船
  }
  n.globalCompositeOperation = 'source-over';
  if (cy < 0) {   // 夜空：月亮和星星（畫在黑的那一層上面）
    ctx.fillStyle = '#fff6c8'; const mx = Math.round(W * 0.78), my = Math.max(6, -cy - 26); ctx.fillRect(mx, my, 7, 7); ctx.fillStyle = 'rgba(3,7,22,0.9)'; ctx.fillRect(mx + 3, my - 1, 5, 5);
    for (let k = 0; k < STARS.n; k++) { const sx = Math.floor(hash(k * 53 + 9) * W), sy = -cy - 6 - Math.ceil(hash(k * 97 + 5) * STARS.high); if (Math.floor(t * 2 + k) % 7) { ctx.fillStyle = k % 3 ? '#cfd8ff' : '#ffffff'; ctx.fillRect(sx, sy, 1, 1); } }
  }
}

/** 岸潛的岸上：熱帶沙灘的背景（椰子樹、潛水小屋、潛水旗、氣瓶、海灘傘、衝浪板、樹叢）。只是風景 */
export function drawBeach(cx: number, cy: number, t: number): void {
  if (cx > 20) return;   // 沙灘不在畫面裡
  /** 寬 w、左邊在 left 的一樣東西：回傳畫方塊的函式，x 從 left 算、y 從它站的沙面算 */
  const on = (left: number, w: number) => { const g = standO(left, w) - cy; return (x: number, y: number, rw: number, h: number, col: string): void => { ctx.fillStyle = col; ctx.fillRect(Math.round(left + x - cx), g + y, rw, h); }; };
  const palm = (x: number, h: number, lean: number): void => drawPalm(x - cx, standO(x, 3) - cy, h, lean, t);
  const parasol = (x: number): void => drawParasol(x - cx, standO(x, 1) - cy, standO(x - 12, 10) - cy);
  palm(-290, 44, -4); palm(-205, 40, 6); palm(-132, 46, -5);
  for (const bx of [-250, -160, -14]) { const R = on(bx, 9); R(0, -4, 9, 4, '#1f9d57'); R(1, -6, 7, 2, '#2fbf71'); R(2, -5, 1, 1, '#ff6f91'); R(6, -4, 1, 1, '#ffd400'); R(4, -6, 1, 1, '#ff6f91'); }   // 開花的矮樹叢
  const hut = on(HUT.x, HUT.w);   // 潛水小屋
  hut(0, -14, 34, 14, '#c58b4e'); hut(0, -14, 34, 1, '#a8733b'); hut(0, -7, 34, 1, '#b57c40');
  hut(11, -10, 7, 10, '#6b4423'); hut(23, -11, 7, 5, '#7fd0ff'); hut(23, -9, 7, 1, '#c58b4e');
  for (let j = 0; j < 7; j++) hut(-5 + j * 3, -16 - j * 2, 44 - j * 6, 2, j % 2 ? '#d9b45a' : '#c9a044');   // 茅草屋頂
  const flag = on(-64, 1);   // 潛水旗
  flag(0, -24, 1, 24, '#8a5a2b'); flag(1, -24, 9, 6, '#e23b3b'); for (let k = 0; k < 6; k++) flag(1 + Math.round(k * 1.4), -24 + k, 2, 1, '#ffffff');
  for (let k = 0; k < 3; k++) { const R = on(-58 + k * 4, 3); R(0, -8, 3, 8, k === 1 ? '#c9ced6' : '#ffd400'); R(1, -10, 1, 2, '#555c66'); }   // 一排氣瓶
  const board = on(-116, 3);   // 插在沙上的衝浪板
  board(0, -17, 3, 17, '#ffa64d'); board(1, -19, 1, 2, '#ffa64d'); board(1, -13, 1, 9, '#ffffff');
  parasol(-178); parasol(-46);
  palm(-24, 38, 9);   // 最靠海的一棵，往海的方向歪
  if (S.night) {   // 夜潛：沙灘上的營火和火把
    const fl = Math.floor(t * 8) % 3, fire = on(-152, 12);
    fire(0, -2, 12, 2, '#5b3a1a'); fire(2, -3, 8, 1, '#3a2410'); fire(2 + fl, -8 - fl, 4, 5 + fl, '#ff9a2e'); fire(3, -6, 3, 3, '#ffe14d'); fire(5 + (fl & 1), -10, 2, 2, '#ff5d2e');
    for (const x of [-30, -118]) { const R = on(x, 1); R(0, -14, 1, 14, '#8a5a2b'); R(-1, -17 - (fl & 1), 3, 3, '#ff9a2e'); R(0, -16, 1, 1, '#ffe14d'); }
    hut(23, -11, 7, 5, '#ffe9a0');   // 小屋的窗亮著
  }
  const star = on(-10, 3); star(0, 1, 3, 1, '#ff8a5c'); star(1, 0, 1, 3, '#ff8a5c');   // 海星
  for (const [x, y, col] of [[-35, 1, '#ffffff'], [-72, 2, '#f7c8d8'], [-140, 1, '#ffffff']] as const) on(x, 2)(0, y, 2, 1, col);   // 貝殼
}

/** 長在海床上的（還沒重畫）：礁石上的小點綴、海葵、海草、珊瑚、海扇、花園鰻的沙洞。礁石和沙地本身在 backdrop.ts */
export function drawGrowth(cx: number, cy: number, t: number): void {
  const W = LW;
  for (let col = Math.floor(cx / COL) - 1; col <= Math.floor((cx + W) / COL) + 1; col++) {
    const hgt = ghO(col * COL), hh = hash((S.seed * 31 + col * 131) | 0);
    if (!hgt || hh >= 0.3) continue;
    const x = col * COL - cx, y = Math.round(sandO(col * COL + COL / 2)) - cy - hgt;
    ctx.fillStyle = ['#ff6f91', '#ffa64d', '#c77dff', '#4ecdc4', '#2fbf71'][Math.floor(hh * 16.6)]; ctx.fillRect(x + 1, y - 2, 2, 2); ctx.fillRect(x + 3, y - 1, 1, 1);
  }
  for (let i = Math.floor(cx / CELLO) - 1; i <= Math.floor((cx + W) / CELLO) + 1; i++) {   // 小地形長在礁石頂上
    const F = featO(i), x = F.x - cx, y = Math.round(F.gy) - cy;
    if (F.k === 'anem') {
      ctx.fillStyle = '#8a4a2f'; ctx.fillRect(x + 2, y - 3, 9, 4);
      for (let j = 0; j < 6; j++) { const sw = Math.round(Math.sin(t * 2 + j * 1.1 + i)); ctx.fillStyle = j % 2 ? '#ff9ecf' : '#e86bb0'; ctx.fillRect(x + 1 + j * 2 + sw, y - 8 - (j % 3), 1, 6 + (j % 3)); ctx.fillStyle = '#fff'; ctx.fillRect(x + 1 + j * 2 + sw, y - 9 - (j % 3), 1, 1); }
    }
    else if (F.k === 'grass') { for (let j = 0; j < 7; j++) { const hh = 7 + Math.floor(hash(i * 13 + j) * 8), sw = Math.round(Math.sin(t * 1.4 + j + i) * 1.5); ctx.fillStyle = j % 2 ? '#2fbf71' : '#1f9d57'; ctx.fillRect(x + j * 3, y - hh + 3, 1, hh - 3); ctx.fillRect(x + j * 3 + sw, y - hh, 1, 3); } }
    else if (F.k === 'fan') { ctx.fillStyle = '#b5179e'; ctx.fillRect(x + 6, y - 4, 2, 4); for (let j = 0; j < 5; j++) ctx.fillRect(x + 1 + j * 3, y - 16 + Math.abs(j - 2) * 3, 1, 13 - Math.abs(j - 2) * 3); ctx.fillStyle = '#f72585'; for (let j = 0; j < 4; j++) ctx.fillRect(x + 1, y - 6 - j * 3, 13, 1); }
    else if (F.k === 'eels') { ctx.fillStyle = '#b39a66'; for (let j = 0; j < 5; j++) ctx.fillRect(x - 2 + j * 6, y + 2 + (j % 2), 4, 1); }
    else if (F.k === 'coral') { const hh = F.hgt; ctx.fillStyle = F.v < 0.5 ? '#ff6f91' : '#ffa64d'; ctx.fillRect(x + 4, y - hh, 2, hh); ctx.fillRect(x + 1, y - hh + 3, 2, hh - 5); ctx.fillRect(x + 7, y - hh + 2, 2, hh - 4); ctx.fillRect(x + 1, y - 4, 8, 2); }
  }
}

export function drawBoatAt(bx: number, by: number, bob: number, wake: boolean, t: number): void {
  ctx.fillStyle = '#ffffff'; ctx.fillRect(bx + 34, by - 15 + bob, 18, 8); ctx.fillStyle = '#7fd0ff'; ctx.fillRect(bx + 36, by - 13 + bob, 5, 3); ctx.fillRect(bx + 43, by - 13 + bob, 5, 3);
  ctx.fillStyle = '#e23b3b'; ctx.fillRect(bx + 53, by - 19 + bob, 1, 12); ctx.fillRect(bx + 54, by - 19 + bob, 5, 3);
  ctx.fillStyle = '#f5f5f5'; ctx.fillRect(bx, by - 4 + bob, 64, 2); ctx.fillStyle = '#1f5c99'; ctx.fillRect(bx + 2, by - 2 + bob, 60, 4); ctx.fillRect(bx + 4, by + 2 + bob, 56, 2);
  if (wake) { ctx.fillStyle = '#ffffffc0'; for (let j = 0; j < 5; j++) ctx.fillRect(bx + 64 + j * 5, by - 1 + ((Math.floor(t * 8) + j) % 2), 3, 1); }
}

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
/** 海灘傘和毛巾。gy：傘插的地方；towelY：毛巾鋪的地方（沙灘是斜的，兩個不一樣高） */
export function drawParasol(sx: number, gy: number, towelY = gy): void {
  ctx.fillStyle = '#f5f5f5'; ctx.fillRect(sx, gy - 18, 1, 18);
  ctx.fillStyle = '#ff5d5d'; ctx.fillRect(sx - 8, gy - 19, 17, 2); ctx.fillRect(sx - 6, gy - 21, 13, 2); ctx.fillRect(sx - 3, gy - 22, 7, 1);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(sx - 5, gy - 21, 2, 4); ctx.fillRect(sx + 4, gy - 21, 2, 4); ctx.fillRect(sx - 1, gy - 22, 3, 5);
  ctx.fillStyle = '#4ecdc4'; ctx.fillRect(sx - 12, towelY - 1, 10, 1); ctx.fillStyle = '#ffffff'; ctx.fillRect(sx - 9, towelY - 1, 1, 1); ctx.fillRect(sx - 6, towelY - 1, 1, 1);
}
