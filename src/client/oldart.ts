// 還沒照新的解析度重畫的圖（規格第 2 節「還沒照新解析度重畫的」）：海水和天空、沙地和礁石、小地形、大地形、船、岸上的風景、夜潛的光。
// 這些還是上一版的畫法，在一張「上一版解析度」的小畫布上畫（這個檔和 landmarks.ts 裡的座標都是上一版的像素），再放大 OLD_PX 倍貼到畫面上，不做平滑。
// 哪一樣重畫好了，就從這裡搬出去、改成直接畫在畫面上。
import { OLD_PX, WORLD_H, SAND_Y, CELL, VIS_R, VIS_ANG, SURF_T, BEACH_Y, NIGHT_BEAM, NIGHT_HALF, NIGHT_TILT, BOAT_X } from '../rules.js';
import { gh, GCOL, feature, sandY } from '../terrain.js';
import { hash } from '../util.js';
import { PH } from '../sim/types.js';
import { S, ViewDiver } from './state.js';
import { ctx as screen, mix } from './view.js';

/** 上一版的 1 像素 = 畫面上幾像素 */
export const K = OLD_PX;
const SAND = SAND_Y / K, COL = GCOL / K, CELLO = CELL / K, WORLD = WORLD_H / K, BEACH = BEACH_Y / K;
const ghO = (x: number): number => gh(S.seed, x * K) / K, sandO = (x: number): number => sandY(S.seed, x * K) / K;
const featO = (i: number) => { const F = feature(S.seed, i); return { k: F.k, x: F.x / K, hgt: F.hgt / K, gy: F.gy / K, v: F.v }; };
const NIGHT_FIRES: [number, number][] = [[-146, 70], [-30, 34], [-118, 34]];   // 夜潛岸上的光源：營火、兩支火把（位置、亮的半徑）
/** 還站在甲板上或沙灘上（還沒下水） */
export const standing = (d: ViewDiver): boolean => d.state === 2 && d.ry < 2 * K;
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
/** 把第 i 張小畫布放大貼到畫面上。rx、ry：鏡頭超出小畫布格線多少（畫面的像素） */
export function blitLow(i: number, rx = 0, ry = 0): void {
  const c = layers[i];
  screen.imageSmoothingEnabled = false;
  screen.drawImage(c, -rx, -ry, c.width * K, c.height * K);
}

export function drawSea(cx: number, cy: number, t: number): void {
  const W = LW, H = LH;
  const nk = S.night ? 0.62 : 1;   // 夜潛：海水的顏色暗一點（被燈照到的地方才不會像白天）
  for (let y = 0; y < H; y += 6) { const f = Math.max(0, (cy + y) / WORLD); ctx.fillStyle = `rgb(${Math.round(mix(70, 8, f) * nk)},${Math.round(mix(180, 44, f) * nk)},${Math.round(mix(228, 98, f) * nk)})`; ctx.fillRect(0, y, W, 6); }
  if (cy < 0 && S.night) { ctx.fillStyle = '#0b1233'; ctx.fillRect(0, 0, W, -cy); }   // 夜空（月亮和星星在 drawNight 畫）
  else if (cy < 0) {   // 天空和雲
    ctx.fillStyle = '#bfe6ff'; ctx.fillRect(0, 0, W, -cy); ctx.fillStyle = '#ffffff';
    for (let gx = Math.floor(cx / 90) - 1; gx <= Math.floor((cx + W) / 90) + 1; gx++) { const h = hash(gx * 37); ctx.fillRect(gx * 90 + Math.floor(h * 50) - cx, -28 - cy + Math.floor(h * 8), 22, 3); ctx.fillRect(gx * 90 + Math.floor(h * 50) + 5 - cx, -31 - cy + Math.floor(h * 8), 12, 3); }
  }
  if (cy < 3) { ctx.fillStyle = '#d8f3ff'; for (let x = 0; x < W; x += 4) ctx.fillRect(x, -cy + (Math.floor((x + cx) / 4 + t * 3) % 2), 4, 2); }   // 水面的波浪
  ctx.fillStyle = '#ffffff40';   // 浮游生物
  for (let gx = Math.floor(cx / 40) - 1; gx <= Math.floor((cx + W) / 40) + 1; gx++) for (let gy = 0; gy < 6; gy++) {
    const h = hash(gx * 131 + gy * 7919);
    ctx.fillRect(Math.round(gx * 40 + h * 40 - cx), Math.round(gy * 40 + hash(gx * 17 + gy * 311) * 40 + Math.sin(t + h * 6) * 2 - cy), 1, 1);
  }
}

/** 夜潛：整個畫面蓋一層黑，手電筒、船燈、岸上的火把把它照亮（在黑的那一層上挖洞）。畫在自己的一張小畫布上 */
export function drawNight(cx: number, cy: number, t: number): void {
  const W = LW, H = LH, shore = S.seed < 0, c = { rx: S.coach.rx / K, ry: S.coach.ry / K, st: S.coach.st, dir: S.coach.dir };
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
  beam(c.rx - cx + cf * 7, c.ry - cy, cf, VIS_R / K, VIS_ANG); glow(c.rx - cx, c.ry - cy, 18);   // 教練的手電筒就是他看得到的範圍
  for (const d0 of S.divers.values()) { const d = { rx: d0.rx / K, ry: d0.ry / K, face: d0.face }; if (standing(d0)) { glow(d.rx - cx, d.ry - cy, 12, 0.8); continue; } beam(d.rx - cx + d.face * 6, d.ry - cy, d.face, NIGHT_BEAM / K, NIGHT_HALF); glow(d.rx - cx, d.ry - cy, 15); }
  const flick = 1 + Math.sin(t * 9) * 0.06 + Math.sin(t * 23) * 0.04;
  if (shore) { for (const [fx, r] of NIGHT_FIRES) glow(fx - cx, BEACH - 6 - cy, r * flick); glow(-76 - cx, BEACH - 9 - cy, 18, 0.8); }   // 營火、火把、小屋的窗
  else {
    if (S.ph <= PH.BOTTOM) glow(BOAT_X / K - cx, -cy - 4, 54);                                              // 出發的船上的燈
    if (S.ph === PH.BOAT) glow(pickupX() + 34 - cx, -cy - 4, 54);   // 來接人的船
  }
  n.globalCompositeOperation = 'source-over';
  if (cy < 0) {   // 夜空：月亮和星星（畫在黑的那一層上面）
    ctx.fillStyle = '#fff6c8'; const mx = Math.round(W * 0.78), my = Math.max(6, -cy - 26); ctx.fillRect(mx, my, 7, 7); ctx.fillStyle = 'rgba(3,7,22,0.9)'; ctx.fillRect(mx + 3, my - 1, 5, 5);
    for (let k = 0; k < 26; k++) { const sx = Math.floor(hash(k * 53 + 9) * W), sy = Math.floor(hash(k * 97 + 5) * Math.max(1, -cy - 6)); if (Math.floor(t * 2 + k) % 7) { ctx.fillStyle = k % 3 ? '#cfd8ff' : '#ffffff'; ctx.fillRect(sx, sy, 1, 1); } }
  }
}

/** 岸潛的岸上：熱帶沙灘的背景（椰子樹、潛水小屋、潛水旗、氣瓶、海灘傘、衝浪板、樹叢）。只是風景 */
export function drawBeach(cx: number, cy: number, t: number): void {
  if (cx > 20) return;   // 沙灘不在畫面裡
  const g = BEACH - cy;
  const R = (x: number, y: number, w: number, h: number, col: string) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x - cx), g + y, w, h); };
  drawPalm(-290 - cx, g, 44, -4, t); drawPalm(-205 - cx, g, 40, 6, t); drawPalm(-132 - cx, g, 46, -5, t);
  for (const bx of [-250, -160, -14]) { R(bx, -4, 9, 4, '#1f9d57'); R(bx + 1, -6, 7, 2, '#2fbf71'); R(bx + 2, -5, 1, 1, '#ff6f91'); R(bx + 6, -4, 1, 1, '#ffd400'); R(bx + 4, -6, 1, 1, '#ff6f91'); }   // 開花的矮樹叢
  R(-102, -14, 34, 14, '#c58b4e'); R(-102, -14, 34, 1, '#a8733b'); R(-102, -7, 34, 1, '#b57c40');   // 潛水小屋
  R(-91, -10, 7, 10, '#6b4423'); R(-79, -11, 7, 5, '#7fd0ff'); R(-79, -9, 7, 1, '#c58b4e');
  for (let j = 0; j < 7; j++) R(-107 + j * 3, -16 - j * 2, 44 - j * 6, 2, j % 2 ? '#d9b45a' : '#c9a044');   // 茅草屋頂
  R(-64, -24, 1, 24, '#8a5a2b'); R(-63, -24, 9, 6, '#e23b3b'); for (let k = 0; k < 6; k++) R(-63 + Math.round(k * 1.4), -24 + k, 2, 1, '#ffffff');   // 潛水旗
  for (let k = 0; k < 3; k++) { R(-58 + k * 4, -8, 3, 8, k === 1 ? '#c9ced6' : '#ffd400'); R(-57 + k * 4, -10, 1, 2, '#555c66'); }   // 一排氣瓶
  R(-116, -17, 3, 17, '#ffa64d'); R(-115, -19, 1, 2, '#ffa64d'); R(-115, -13, 1, 9, '#ffffff');   // 插在沙上的衝浪板
  drawParasol(-178 - cx, g); drawParasol(-46 - cx, g);
  drawPalm(-24 - cx, g, 38, 9, t);   // 最靠海的一棵，往海的方向歪
  if (S.night) {   // 夜潛：沙灘上的營火和火把
    const fl = Math.floor(t * 8) % 3;
    R(-152, -2, 12, 2, '#5b3a1a'); R(-150, -3, 8, 1, '#3a2410'); R(-150 + fl, -8 - fl, 4, 5 + fl, '#ff9a2e'); R(-149, -6, 3, 3, '#ffe14d'); R(-147 + (fl & 1), -10, 2, 2, '#ff5d2e');
    for (const tx of [-30, -118]) { R(tx, -14, 1, 14, '#8a5a2b'); R(tx - 1, -17 - (fl & 1), 3, 3, '#ff9a2e'); R(tx, -16, 1, 1, '#ffe14d'); }
    R(-79, -11, 7, 5, '#ffe9a0');   // 小屋的窗亮著
  }
  R(-10, 1, 3, 1, '#ff8a5c'); R(-9, 0, 1, 3, '#ff8a5c'); R(-35, 1, 2, 1, '#ffffff'); R(-72, 2, 2, 1, '#f7c8d8'); R(-140, 1, 2, 1, '#ffffff');   // 海星和貝殼
}

export function drawSeabed(cx: number, cy: number, t: number): number {
  const W = LW, H = LH, shore = S.seed < 0, flatY = Math.round(SAND) - cy;
  if (!shore) { ctx.fillStyle = '#c9b07a'; ctx.fillRect(0, flatY, W, H - flatY); ctx.fillStyle = '#a8905e'; ctx.fillRect(0, flatY, W, 1); }
  for (let col = Math.floor(cx / COL) - 1; col <= Math.floor((cx + W) / COL) + 1; col++) {   // 礁石：一根一根畫
    const hgt = ghO(col * COL), sy = shore ? Math.round(sandO(col * COL + COL / 2)) - cy : flatY;
    if (shore) {   // 岸潛：沙地是斜的，一根一根畫；比水面高的是沙灘
      ctx.fillStyle = sy < -cy ? '#ecdcae' : '#c9b07a'; ctx.fillRect(col * COL - cx, sy, COL, H - sy);
      ctx.fillStyle = '#a8905e'; ctx.fillRect(col * COL - cx, sy, COL, 1);
    }
    if (!hgt) continue;
    const x = col * COL - cx, hh = hash((S.seed * 31 + col * 131) | 0);
    ctx.fillStyle = '#5d564c'; ctx.fillRect(x, sy - hgt, COL, hgt); ctx.fillStyle = '#7b7163'; ctx.fillRect(x, sy - hgt, COL, 2);
    ctx.fillStyle = '#4a443c'; ctx.fillRect(x + Math.floor(hh * 4), sy - hgt + 4 + Math.floor(hh * Math.max(1, hgt - 6)), 2, 2);
    if (hh < 0.3) { ctx.fillStyle = ['#ff6f91', '#ffa64d', '#c77dff', '#4ecdc4', '#2fbf71'][Math.floor(hh * 16.6)]; ctx.fillRect(x + 1, sy - hgt - 2, 2, 2); ctx.fillRect(x + 3, sy - hgt - 1, 1, 1); }
    else if (hh > 0.9) { ctx.fillStyle = '#39342e'; ctx.fillRect(x + 2, sy - hgt + 2, 1, Math.min(6, hgt - 2)); }
  }
  for (let i = Math.floor(cx / CELLO) - 1; i <= Math.floor((cx + W) / CELLO) + 1; i++) {   // 小地形長在礁石頂上
    const F = featO(i), x = F.x - cx, y = Math.round(F.gy) - cy, sy = Math.round(sandO(i * CELLO + 20)) - cy;
    ctx.fillStyle = '#b39a66'; ctx.fillRect(i * CELLO + Math.floor(F.v * 40) - cx, sy + 5 + Math.floor(F.v * 7), 2, 1);
    if (F.k === 'rock') { ctx.fillStyle = '#4b5563'; ctx.fillRect(x, y - F.hgt, 12, F.hgt + 2); ctx.fillRect(x - 2, y - 3, 16, 4); ctx.fillStyle = '#6b7280'; ctx.fillRect(x + 1, y - F.hgt, 9, 2); }
    else if (F.k === 'flat') { ctx.fillStyle = '#525b6b'; ctx.fillRect(x, y - F.hgt, 26, F.hgt + 2); ctx.fillRect(x - 3, y - 3, 32, 4); ctx.fillStyle = '#7a8496'; ctx.fillRect(x + 1, y - F.hgt, 24, 2); }
    else if (F.k === 'anem') {
      ctx.fillStyle = '#8a4a2f'; ctx.fillRect(x + 2, y - 3, 9, 4);
      for (let j = 0; j < 6; j++) { const sw = Math.round(Math.sin(t * 2 + j * 1.1 + i)); ctx.fillStyle = j % 2 ? '#ff9ecf' : '#e86bb0'; ctx.fillRect(x + 1 + j * 2 + sw, y - 8 - (j % 3), 1, 6 + (j % 3)); ctx.fillStyle = '#fff'; ctx.fillRect(x + 1 + j * 2 + sw, y - 9 - (j % 3), 1, 1); }
    }
    else if (F.k === 'grass') { for (let j = 0; j < 7; j++) { const hh = 7 + Math.floor(hash(i * 13 + j) * 8), sw = Math.round(Math.sin(t * 1.4 + j + i) * 1.5); ctx.fillStyle = j % 2 ? '#2fbf71' : '#1f9d57'; ctx.fillRect(x + j * 3, y - hh + 3, 1, hh - 3); ctx.fillRect(x + j * 3 + sw, y - hh, 1, 3); } }
    else if (F.k === 'fan') { ctx.fillStyle = '#b5179e'; ctx.fillRect(x + 6, y - 4, 2, 4); for (let j = 0; j < 5; j++) ctx.fillRect(x + 1 + j * 3, y - 16 + Math.abs(j - 2) * 3, 1, 13 - Math.abs(j - 2) * 3); ctx.fillStyle = '#f72585'; for (let j = 0; j < 4; j++) ctx.fillRect(x + 1, y - 6 - j * 3, 13, 1); }
    else if (F.k === 'eels') { ctx.fillStyle = '#b39a66'; for (let j = 0; j < 5; j++) ctx.fillRect(x - 2 + j * 6, y + 2 + (j % 2), 4, 1); }
    else if (F.k === 'coral') { const hh = F.hgt; ctx.fillStyle = F.v < 0.5 ? '#ff6f91' : '#ffa64d'; ctx.fillRect(x + 4, y - hh, 2, hh); ctx.fillRect(x + 1, y - hh + 3, 2, hh - 5); ctx.fillRect(x + 7, y - hh + 2, 2, hh - 4); ctx.fillRect(x + 1, y - 4, 8, 2); }
  }
  return flatY;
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
/** 海灘傘和毛巾 */
export function drawParasol(sx: number, gy: number): void {
  ctx.fillStyle = '#f5f5f5'; ctx.fillRect(sx, gy - 18, 1, 18);
  ctx.fillStyle = '#ff5d5d'; ctx.fillRect(sx - 8, gy - 19, 17, 2); ctx.fillRect(sx - 6, gy - 21, 13, 2); ctx.fillRect(sx - 3, gy - 22, 7, 1);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(sx - 5, gy - 21, 2, 4); ctx.fillRect(sx + 4, gy - 21, 2, 4); ctx.fillRect(sx - 1, gy - 22, 3, 5);
  ctx.fillStyle = '#4ecdc4'; ctx.fillRect(sx - 12, gy - 1, 10, 1); ctx.fillStyle = '#ffffff'; ctx.fillRect(sx - 9, gy - 1, 1, 1); ctx.fillRect(sx - 6, gy - 1, 1, 1);
}
