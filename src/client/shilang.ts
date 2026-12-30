// 綠島石朗：海床上長的東西、沉城、海馬郵筒、海洋之心、外面的礁石（照 3 像素一格畫；實心範圍在 terrain.ts）
import { ART_CELL as C, CELL, OLD_PX as T } from '../rules.js';
import { feature, gh, GCOL, landmark, Landmark, LM_SOLID, sandY, ZONE, BOARDWALK, walkY } from '../terrain.js';
import { S } from './state.js';
import { SEA_COLORS, GROUND_COLORS, GROUND_PART, cellHash as H, noise, depthIn, rockTone, rgb, blend } from './seascape.js';
type RGB = [number, number, number];
let X0 = 0, Y0 = 0, BW = 1, BH = 1, Y1 = 1;
interface Buf { d: Uint8ClampedArray }
const mk = (): Buf => ({ d: new Uint8ClampedArray(BW * BH * 4) });
let B: Buf, haze: [RGB, number] | null = null;   // haze：遠一點的東西往海水的顏色靠
function P(x: number, y: number, c: RGB, a = 1): void {
  x = Math.round(x) - X0; y = Math.round(y) - Y0;
  if (x < 0 || y < 0 || x >= BW || y >= BH) return;
  if (haze) c = blend(c, haze[0], haze[1]);
  const q = (y * BW + x) * 4, d = B.d, o = d[q + 3] / 255;
  if (a >= 1 || o === 0) { d[q] = c[0]; d[q + 1] = c[1]; d[q + 2] = c[2]; d[q + 3] = Math.max(d[q + 3], a * 255); return; }
  for (let k = 0; k < 3; k++) d[q + k] += (c[k] - d[q + k]) * a;
  d[q + 3] = Math.max(d[q + 3], a * 255);
}
const pal = (...h: string[]): RGB[] => h.map(rgb);
/* ---------- 顏色 ---------- */
const ROCKS = { warm: pal('#b0a094', '#83757b', '#695d6f', '#574f66', '#494661', '#3a3b57'), wall: pal('#8f93b4', '#5f6690', '#4a5180', '#3b426f', '#2f365f', '#232a4f'), cave: pal('#6f93b8', '#41608a', '#2f4a73', '#233a60', '#1a2c4d', '#101d38'), lava: pal('#8c8a86', '#5c5a5e', '#48464d', '#39373f', '#2c2b34', '#1e1e27') };
/* ---------- 任何形狀的岩石，用遊戲現在「岩塊層疊」的上色 ---------- */
function rock(inside: (x: number, y: number) => boolean, p: RGB[], y0 = Y0, y1 = Y1, tint?: (x: number, y: number, c: RGB, down: number) => RGB): Uint8Array {
  const m = new Uint8Array(BW * BH);
  for (let y = y0; y < y1; y++) for (let x = 0; x < BW; x++) { const wx = x + X0; if (inside(wx + Math.round((noise(wx, y, 7, 31) - 0.5) * 6), y + Math.round((noise(wx, y, 6, 32) - 0.5) * 6))) m[(y - Y0) * BW + x] = 1; }
  const d = depthIn(m, BW, BH);
  for (let x = 0; x < BW; x++) { let down = 0; for (let y = y0; y < y1; y++) { const q = (y - Y0) * BW + x; down = m[q] ? down + 1 : 0; if (down) { let c = p[rockTone(x + X0, y, 7, d[q], y === y0 || down > y - y0 ? 20 : down)]; if (tint) c = tint(x + X0, y, c, down); P(x + X0, y, c); } } }
  return m;
}
/* ---------- 珊瑚和海綿：每一種 [亮, 中, 暗, 縫] ---------- */
const CO = {
  pink: pal('#ffc2cf', '#f58aa5', '#c65a80', '#8c3a62'), orange: pal('#ffd59a', '#f59b52', '#c9672f', '#8a4026'), purple: pal('#d9b8f5', '#a97bd6', '#7750a8', '#4f3579'), yellow: pal('#fff0a6', '#ecc64f', '#b98c30', '#7d5a24'),
  green: pal('#d3eea0', '#93c25e', '#5d8f45', '#3a6237'), teal: pal('#bff0e2', '#66c4b4', '#3b8f8c', '#28636b'), red: pal('#ff9d8c', '#dc4a4a', '#a12c40', '#691d35'), tan: pal('#f0dcb4', '#c8a878', '#967750', '#644e3a'), blue: pal('#c4dcff', '#7ea4ea', '#4f72bb', '#334c86'), white: pal('#ffffff', '#e2e4ea', '#b0b6c8', '#7c849c'),
};
const CK = Object.values(CO);
const pick = (n: number, ks: RGB[][] = CK): RGB[] => ks[Math.floor(H(n, 3, 91) * ks.length) % ks.length];
/** 桌形軸孔珊瑚 */
function table(x: number, y: number, w: number, h: number, p: RGB[]): void {
  for (let j = 0; j < h; j++) { const s = 2 + Math.round(j / h * 3 + (1 - j / h) * 3 * +(j < 4)); for (let i = -s; i <= s; i++) P(x + i, y - j, i < -s / 2 ? p[2] : p[3]); }
  for (let i = -w; i <= w; i++) { const e = Math.abs(i / w), th = Math.round(5 * (1 - e ** 3)) + 1, up = Math.round(noise(x + i, 0, 9, 5) * 2 + 2 * e); for (let j = 0; j < th; j++) P(x + i, y - h - up + j, j === 0 ? p[0] : j < 2 ? (H(x + i, j, 4) > 0.4 ? p[1] : p[0]) : j < th - 1 ? p[2] : p[3]); if (H(i, x, 6) > 0.35) P(x + i, y - h - up - 1, p[0]); if (H(i, x, 7) > 0.75) P(x + i, y - h - up - 2, p[1]); }
}
function stick(x: number, y: number, a: number, len: number, th: number, p: RGB[], n: number, depth: number, spread: number): void {
  let px = x, py = y;
  for (let i = 0; i < len; i++) { px += Math.cos(a); py += Math.sin(a); for (let k = 0; k < th; k++) P(px + k - th / 2, py, k === 0 ? p[i > len * 0.6 && !depth ? 0 : 1] : k === th - 1 && th > 1 ? p[3] : p[2]); }
  if (!depth) { P(px, py - 1, p[0]); return; }
  const kids = 2 + +(H(n, depth, 12) > 0.55);
  for (let k = 0; k < kids; k++) stick(px, py, a + (k - (kids - 1) / 2) * spread + (H(n + k, depth, 13) - 0.5) * 0.4, len * (0.65 + H(n, k, 14) * 0.3), Math.max(2, th - 1), p, n * 3 + k + 1, depth - 1, spread);
}
/** 鹿角珊瑚 */
const stag = (x: number, y: number, r: number, p: RGB[], th = 4): void => { for (let k = -2; k <= 2; k++) stick(x + k * r * 0.18, y, -Math.PI / 2 + k * 0.3, r * 0.36, th, p, x + k * 7, 2, 0.62); };
/** 腦紋珊瑚 */
function brain(x: number, y: number, r: number, p: RGB[]): void {
  for (let i = -r; i <= r; i++) { const h = Math.round(Math.sqrt(r * r - i * i) * 0.82); for (let j = 0; j <= h; j++) { const l = (-i * 0.55 + j * 1.05) / r, w = Math.sin((i + noise(x + i, y - j, 8, 41) * 14) * 0.95 + Math.sin(j * 0.45 + noise(x + i, j, 6, 42) * 6) * 1.6); let t = l > 0.85 ? 0 : l > 0.32 ? 1 : l > -0.05 ? 2 : 3; if (w > 0.55 && t < 3) t++; P(x + i, y - j, p[t]); } }
}
/** 管狀海綿 */
function tubes(x: number, y: number, h: number, p: RGB[], n = 4): void {
  for (let k = 0; k < n; k++) { const hh = h * (0.55 + H(x, k, 15) * 0.5), bx = x + (k - n / 2) * 7, w = 3; for (let j = 0; j < hh; j++) { const lx = bx + Math.sin(j * 0.12 + k) * 1.2 + (k - n / 2) * j * 0.05; for (let i = -w; i <= w; i++) P(lx + i, y - j, i < -1 ? p[0] : i < 1 ? p[1] : i < 3 ? p[2] : p[3]); if (j > hh - 2) for (let i = -w + 1; i < w; i++) P(lx + i, y - j, p[3]); } }
}
/** 海扇：(ax, ay) 朝哪邊長 */
function fan(x: number, y: number, r: number, p: RGB[], a = -Math.PI / 2): void {
  const go = (px: number, py: number, b: number, len: number, d: number): void => { for (let i = 0; i < len; i++) { px += Math.cos(b); py += Math.sin(b); P(px, py, d > 3 ? p[2] : H(i, d, 3) > 0.5 ? p[1] : p[0]); if (d > 3) P(px + 1, py, p[3]); } if (d) for (const s of [-1, 1]) go(px, py, b + s * (0.32 + H(Math.round(px), Math.round(py), 5) * 0.16), len * 0.82, d - 1); };
  go(x, y, a, r * 0.3, 5);
  for (let i = -r * 1.1; i < r * 1.1; i++) for (let j = -r * 1.1; j < r * 1.1; j++) { const cx = x + Math.cos(a) * r * 0.75, cy = y + Math.sin(a) * r * 0.75, d = Math.hypot(i, j), rr = r * (0.72 + noise(Math.round(cx + i), Math.round(cy + j), 9, 8) * 0.22); if (d < rr * 0.86 && ((Math.round(cx + i) + Math.round(cy + j) * 2) % 5 === 0 || (Math.round(cx + i) * 2 - Math.round(cy + j)) % 7 === 0)) P(cx + i, cy + j, p[2]); }
}
/** 軟珊瑚：一叢一叢的 */
function soft(x: number, y: number, r: number, p: RGB[], a = -Math.PI / 2): void {
  const ends: [number, number][] = [];
  for (let k = -2; k <= 2; k++) { const b = a + k * 0.42, len = r * (0.75 + H(x, k + 9, 6) * 0.35); let px = x, py = y; for (let i = 0; i < len; i++) { px += Math.cos(b); py += Math.sin(b); P(px, py, CO.white[1]); P(px + 1, py, CO.white[2]); if (i > len * 0.4 && i % 5 === 0) ends.push([px + (H(i, k, 7) - 0.5) * r * 0.5, py + (H(i, k, 8) - 0.5) * r * 0.5]); } ends.push([px, py]); }
  for (const [ex, ey] of ends) { const q = 2 + Math.round(r * 0.09); for (let i = -q; i <= q; i++) for (let j = -q; j <= q; j++) if (i * i + j * j <= q * q + 1) P(ex + i, ey + j, i + j < -q * 0.5 ? p[0] : (i + j) % 2 && i + j > 0 ? p[2] : i + j > q ? p[3] : p[1]); }
}
/** 腳邊的小東西：把珊瑚的底接到地上 */
function rubble(x: number, y: number, w: number, p: RGB[]): void { for (let i = -w; i <= w; i++) { const h = Math.round(noise(x + i, 0, 8, 61) * 6 * (1 - (i / w) ** 2) + 1); for (let j = -2; j < h; j++) P(x + i, y - j, p[j === h - 1 ? 1 : j > h - 4 ? 2 : 3]); } }
function anyCoral(x: number, y: number, s: number, n: number, ks: RGB[][] = CK): void {
  const p = pick(n, ks), t = H(n, 5, 92);
  if (t < 0.24) table(x, y, Math.round(20 * s + 6), Math.round(11 * s + 3), p); else if (t < 0.5) stag(x, y, 27 * s, p); else if (t < 0.7) brain(x, y + 1, Math.round(13 * s + 2), p); else if (t < 0.83) tubes(x, y, 24 * s, p); else soft(x, y, 17 * s, p);
}
/** 一條圓管沿著 [x, y, 半徑] 走 */
function pipe(pts: [number, number, number][], p: RGB[]): void {
  const s: [number, number, number][] = []; for (let i = 0; i + 1 < pts.length; i++) { const [a, b, r] = pts[i], [c, d, q] = pts[i + 1], n = Math.ceil(Math.hypot(c - a, d - b) * 1.5) + 1; for (let k = 0; k <= n; k++) s.push([a + (c - a) * k / n, b + (d - b) * k / n, r + (q - r) * k / n]); }
  const xs = s.map(v => v[0]), ys = s.map(v => v[1]), R = Math.max(...s.map(v => v[2]));
  for (let y = Math.floor(Math.min(...ys) - R); y <= Math.max(...ys) + R; y++) for (let x = Math.floor(Math.min(...xs) - R); x <= Math.max(...xs) + R; x++) { let m = 9, l = 0; for (const [a, b, r] of s) { const d = Math.hypot(x - a, y - b) / r; if (d < m) { m = d; l = -((x - a) * 0.6 + (y - b) * 0.8) / r; } } if (m <= 1) P(x, y, m > 0.86 && l < 0.1 ? p[3] : p[l > 0.42 ? 0 : l > -0.3 ? 1 : 2]); }
}

type Sprite = { c: HTMLCanvasElement; x: number; y: number };
/** 開一張小畫布，照世界的格子座標畫；x、y：左上角在第幾格 */
function sprite(x: number, y: number, w: number, h: number, paint: () => void): Sprite {
  X0 = Math.floor(x); Y0 = Math.floor(y); BW = Math.ceil(w); BH = Math.ceil(h); Y1 = Y0 + BH; B = mk(); haze = null; paint();
  const c = document.createElement('canvas'); c.width = BW; c.height = BH; c.getContext('2d')!.putImageData(new ImageData(B.d as any, BW, BH), 0, 0);
  return { c, x: X0, y: Y0 };
}
const SMALL = [CO.pink, CO.orange, CO.purple, CO.teal, CO.yellow];
/** 一格海床上長的：珊瑚、海扇、花園鰻的洞、礁石上的小東西 */
function growth(i: number): Sprite | null {
  const F = feature(S.seed, i), x = Math.round(F.x / C), y = Math.round(F.gy / C), h = Math.round(F.hgt / C), n = Math.floor(F.v * 9973), w = CELL / C;
  if (F.k === 'lm') return null;
  return sprite(i * w - 44, y - 110, w + 100, 190, () => {
    for (let col = Math.floor(i * CELL / GCOL); col < (i + 1) * CELL / GCOL; col++) {   // 礁石頂上的小東西（碰到不罰）
      const px = (col + 0.5) * GCOL, up = gh(S.seed, px), r = H(col, S.seed, 71); if (!up || r > 0.34) continue;
      const gx = px / C, gy = (sandY(S.seed, px) - up) / C; if (r < 0.17) soft(gx, gy + 2, 5 + r * 14, pick(col, SMALL)); else if (r < 0.28) brain(gx, gy + 2, 5, pick(col, [CO.green, CO.tan, CO.orange])); else tubes(gx, gy + 2, 8, pick(col, SMALL), 2);
    }
    if (F.k === 'coral') { const c = x + 10, p = pick(n); rubble(c, y + 1, 13, ROCKS.warm); if (h > 26) (n % 3 ? stag(c, y + 1, h, p) : table(c, y + 1, 20, h - 5, p)); else if (n % 4 === 0) table(c, y + 1, 17, h - 4, p); else if (n % 4 === 1) stag(c, y + 1, h + 2, p); else if (n % 4 === 2) soft(c, y + 1, h * 0.75, p); else brain(c, y + 2, Math.min(17, h), pick(n, [CO.green, CO.orange, CO.yellow, CO.teal])); }
    if (F.k === 'fan') fan(x + 14, y + 1, 19, pick(n, [CO.red, CO.purple, CO.pink, CO.orange]));
    if (F.k === 'rock' || F.k === 'flat') { const m = F.k === 'rock' ? 1 : 3; for (let k = 0; k < m; k++) soft(x + 8 + k * 20, y - h + 2, 6 + k % 2 * 2, pick(n + k, SMALL)); }
    if (F.k === 'eels') for (let k = 0; k < 5; k++) for (let q = 0; q < 6; q++) P(x + k * 12.5 - 3 + q, y + 2 + (k % 2), GROUND_COLORS[GROUND_PART.sand[0] + 6]);
  });
}
/** 左右晃的海葵 */
function liveAnemone(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, t: number, cx: number, cy: number): void {
  const R = (a: number, b: number, w: number, h: number, c: string): void => { ctx.fillStyle = c; ctx.fillRect(Math.round(a) * C - cx, Math.round(b) * C - cy, w * C, h * C); };
  R(x - r * 0.7, y - 4, Math.round(r * 1.4), 6, '#8a5a5a'); R(x - r * 0.6, y - 5, Math.round(r * 1.2), 1, '#b98072');
  for (let i = -r; i <= r; i += 2) { const h = Math.round(r * (0.75 + H(i, Math.round(x), 61) * 0.4) * Math.sqrt(1 - (i / (r + 2)) ** 2) + 3); for (let j = 0; j < h; j += 2) R(x + i * (0.7 + 0.45 * j / h) + Math.sin(t * 1.8 + i * 0.4 + j * 0.16) * j * 0.13, y - 4 - j, 2, 2, j >= h - 2 ? '#e6c4ff' : j < h * 0.4 ? '#a9825c' : '#d3b285'); }
}
const BLOCK = pal('#d2cfc4', '#a5a29e', '#8a878c', '#6f6c78', '#565363');
/** 炸掉的舊碼頭石塊 */
function block(x: number, y: number, w: number, h: number, s: number): void {
  for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) { const n = noise(x + i, y + j, 6, 74 + s), chip = Math.min(i, w - 1 - i) + Math.min(j, 6) < 2 + 3 * noise(x + i, y + j, 5, 75); if (chip) continue; P(x + i, y + j, i > w - 3 || j === h - 1 ? BLOCK[4] : j < 2 || i < 2 ? BLOCK[0] : BLOCK[n > 0.68 ? 3 : n < 0.36 ? 1 : 2]); }
}
const heartPts = (hx: number, hy: number): [number, number, number][] => Array.from({ length: 41 }, (_, i) => { const t = i / 40 * Math.PI * 2; return [hx + 2.55 * 16 * Math.sin(t) ** 3, hy - 2.55 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)), 4.6]; });
function halfHeart(hx: number, hy: number, right: boolean): void {
  const pts = heartPts(hx, hy).slice(right ? 0 : 20, right ? 21 : 41); pipe(pts, pal('#d8cfc6', '#aaa09c', '#7f7780', '#5a5566'));
  for (let i = 0; i < 12; i++) { const [x, y] = pts[(i * 5 + 2) % 20], out = Math.atan2(y - hy, x - hx); if (i % 3) soft(x, y, 5 + i % 3, pick(i + (right ? 3 : 8), [CO.pink, CO.purple, CO.orange]), out); else brain(x, y, 4, pick(i, CK)); }
}
function seahorse(mx: number, my: number, k: number): void {
  const W = pal('#ffffff', '#e8ecf2', '#b4bfd0', '#77859e'), q = (a: number[][]): [number, number, number][] => a.map(([x, y, r]) => [mx + x * k, my - y * k, r * k]);
  for (let i = -13; i <= 13; i++) for (let j = -1; j < 9; j++) P(mx + i, my - j, j === 8 ? BLOCK[0] : i > 10 ? BLOCK[4] : BLOCK[2]);
  pipe(q([[1, 8, 3], [8, 7, 3], [10, 13, 3], [5, 16, 3.4], [-1, 14, 3.8], [-5, 20, 5.5], [-3, 29, 9], [-1, 37, 9], [2, 46, 6.5], [0, 53, 6.5]]), W);
  pipe(q([[-1, 54, 7.5], [-7, 53, 4.6], [-13, 52, 3.4]]), W); pipe(q([[2, 60, 3], [4, 65, 2.2]]), W); for (const y of [41, 34, 27]) pipe(q([[8, y, 2.8], [11, y + 1, 1.8]]), W);
  const e = rgb('#1d2740'); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) P(mx - 3 * k + i, my - 55 * k + j, e); P(mx - 3 * k - 1, my - 55 * k - 1, W[0]);
  for (let i = -5; i <= 4; i++) { P(mx - 2 * k + i, my - 34 * k, rgb('#2a3550')); P(mx - 2 * k + i, my - 34 * k + 1, rgb('#2a3550')); P(mx - 2 * k + i, my - 34 * k + 2, W[2]); }
}
const ANEM_X = 52 * T, HEART_X = 106 * T;   // 郵筒旁的海葵、海洋之心的中間，離大地形左邊多遠
/** 一個大地形的兩層：0 在人後面、1 在人前面 */
function landmarkArt(L: Landmark): [Sprite, Sprite | null] {
  const x = Math.round(L.x / C), y = Math.round(L.y / C), w = Math.round(L.w / C), t = T / C, z = L.z * 37 + (S.seed & 1023);
  const boxes = LM_SOLID[L.type].map(b => [x + b[0] / C, y + b[1] / C, x + b[2] / C, y + b[3] / C]);
  if (L.type === 'mailbox') {
    const hx = x + HEART_X / C, hy = y - 42;
    return [sprite(x - 40, y - 110, w + 90, 150, () => { seahorse(x + 21 * t, y + 2, 0.8); rubble(hx, y + 2, 30, ROCKS.warm); halfHeart(hx, hy, false); brain(x + 66 * t, y + 3, 8, CO.orange); stag(x + 40 * t, y + 3, 17, CO.blue); }), sprite(hx - 60, y - 110, 120, 130, () => halfHeart(hx, hy, true))];
  }
  if (L.type === 'pier') return [sprite(x - 40, y - 100, w + 80, 190, () => {
    const g = (a: number): number => Math.round(sandY(S.seed, a * C) / C);
    boxes.forEach(([a, b, c], k) => { const bot = Math.max(g(a), g(c)) + 3; if (k === 1) { block(a + 4, b, c - a - 6, 25, 2); block(a, b + 25, c - a, bot - b - 25, 3); } else block(a, b, c - a, bot - b, k); });
    for (let q = X0; q < X0 + BW; q++) for (let j = 1; j < 14; j++) { const at = ((g(q) + j - Y0) * BW + q - X0) * 4; if (at < B.d.length) B.d[at + 3] = 0; }   // 沙面以下的不蓋住沙
    for (const [k, u, s] of [[0, 0.3, 11], [0, 0.75, 8], [1, 0.25, 12], [1, 0.7, 16], [2, 0.5, 13], [3, 0.4, 10], [3, 0.8, 8]]) { const [a, b, c] = boxes[k], q = a + (c - a) * u; if (s > 12) stag(q, b + 2, s, pick(z + k, CK)); else soft(q, b + 2, s, pick(z + k + s, SMALL)); }
    for (let k = 0; k < 9; k++) { const [a, b, c] = boxes[k % 4], q = a + 6 + H(k, z, 72) * (c - a - 12); brain(q, b + 10 + H(k, z, 73) * 12, 4, pick(k + z, SMALL)); }
  }), null];
  // 外面的礁石：照實心範圍長出不規則的邊
  const inBox = (px: number, py: number): boolean => boxes.some(([a, b, c, d]) => px >= a - 1 && px < c + 1 && py >= b - 1 && py < d + (d === y ? 4 : 1));
  const top = (px: number): number => Math.min(...boxes.filter(b => px >= b[0] && px <= b[2]).map(b => b[1]), y);
  const back = sprite(x - 50, y - 230, w + 100, 270, () => {
    const mid = L.type === 'rocks' ? [22, -32, 104, -14] : L.type === 'reef' ? [50, -24, 104, 2] : [6, -40, 124, 2];   // 洞裡面的後壁，比較暗
    rock((px, py) => px > x + mid[0] * t && px < x + mid[2] * t && py > y + mid[1] * t && py < y + mid[3] * t, ROCKS.warm.map(c => blend(c, rgb('#0c2c54'), 0.74)));
    rock(inBox, ROCKS.warm);
    for (let k = 0; k < Math.round(w / 15); k++) { const q = x + 6 + (k + H(k, z, 74) * 0.7) * 15; if (q < x + w - 6 && top(q) < y - 12) anyCoral(q, top(q) + 3, 0.42 + H(k, z, 75) * 0.5, k + z); }
    for (let k = 0; k < 16; k++) { const q = x + H(k, z, 76) * w, v = y - 8 - H(k, z, 77) * 150; if (!inBox(q - 8, v - 8) || !inBox(q + 8, v + 8)) continue; haze = [rgb('#2a4a78'), 0.15]; if (k % 3) soft(q, v, 7, pick(k + z, SMALL), k % 2 ? 0.8 : 2.2); else brain(q, v, 5, pick(k + z, CK)); haze = null; }
    const roof = L.type === 'cave' ? [-36, 20, 112] : L.type === 'reef' ? [-22, 58, 108] : [-30, 30, 96]; for (let k = 0; k < 9; k++) { const q = x + (roof[1] + (roof[2] - roof[1]) * (k + H(k, z, 78)) / 9) * t; soft(q, y + roof[0] * t - 2, 5 + H(k, z, 79) * 6, pick(k + z + 3, SMALL), Math.PI / 2); }
  });
  const feet = L.type === 'cave' ? [[0, 18, 10], [112, 130, 10]] : [];
  return [back, feet.length ? sprite(x - 20, y - 40, w + 40, 60, () => { for (const [a, b, h] of feet) rock((px, py) => px > x + a * t && px < x + b * t && py > y - h * t + Math.abs(px - x - (a + b) / 2 * t) * 0.35 && py < y + 4, ROCKS.warm.map(c => blend(c, rgb('#1a2c50'), 0.25))); }) : null];
}
const BEAM = pal('#c9ad8c', '#a3866a', '#7c6350', '#54453c'), SLAB = pal('#c9c2b0', '#a9a08d', '#8f8778', '#726b62', '#5a544f');
const STONE = [pal('#c3c5c6', '#9a9da1', '#74777f', '#50535d'), pal('#f3ead0', '#d8c9a0', '#ab9670', '#77664f'), pal('#dcb36a', '#b58a45', '#86643a', '#5a4632')], ALGAE = pal('#d2c25a', '#b3a443', '#8f8a3c', '#6d7038');
/** 一顆石頭：k 0 灰色鵝卵石、1 白色的礁岩（有洞）、2 長了藻的黃褐色 */
function stone(x: number, y: number, w: number, h: number, k: number): void {
  const p = STONE[k];
  for (let i = -w; i <= w; i++) {
    const top = Math.round(h * Math.sqrt(1 - (i / (w + 0.5)) ** 2) + (noise(x + i, y, 4, 51) - 0.5) * (k === 1 ? 5 : 2));
    for (let j = -2; j < top; j++) { const l = j / h - i / w * 0.35 + (noise(x + i, y - j, 3, 52) - 0.5) * 0.6; P(x + i, y - j, k === 1 && H(x + i >> 1, y - j >> 1, 53) > 0.86 ? p[3] : j >= top - 1 && i < w * 0.6 ? p[0] : p[l > 0.62 ? 0 : l > 0.25 ? 1 : l > -0.05 ? 2 : 3]); }
  }
}
/** ground 地面的高度，step 腳踩的高度；都是像素 */
interface Deck { from: number; to: number; foot: number; ground: (x: number) => number; step: (x: number) => number }
/** 石朗的步道（照 yori 給的照片）：碎石板面、舊木頭的邊、沒有扶手，架在長了黃綠色藻的礁石灘上，走到底是幾塊大石頭 */
function boardwalk(D: Deck): Sprite {
  const a = Math.round(D.from / C), b = Math.round(D.to / C), f = Math.round(D.foot / C), g = (x: number): number => Math.round(D.ground(x * C) / C), r = (x: number): number => Math.round(D.step(x * C) / C), top = r(a) - 30;
  return sprite(a - 10, top, f - a + 90, g(f + 70) - top + 20, () => {
    for (let x = a; x < f + 60; x++) {   // 礁石灘：岸上是鵝卵石，靠水的地方長滿藻
      const n = noise(x, 0, 14, 61), shoreward = Math.min(1, Math.max(0, (b - 190 - x) / 60)), fade = x > f ? 1 - (x - f) / 60 : 1, th = Math.round((5 + n * 9) * fade);
      for (let j = 0; j < th; j++) { if (j > th - 4 && H(x, j, 62) > 0.6) continue; const q = noise(x, j * 2, 5, 63); P(x, g(x) + j, H(x >> 1, j >> 1, 64) < shoreward ? STONE[H(x >> 2, j >> 1, 65) > 0.6 ? 1 : 0][j < 1 ? 0 : q > 0.5 ? 1 : 2] : ALGAE[j < 1 ? 0 : q > 0.6 ? 0 : q > 0.4 ? 1 : j > th * 0.6 ? 3 : 2]); }
    }
    for (let x = a; x < b; x += 37) { const h = H(x, 1, 66); if (h > 0.35) stone(x + Math.round(h * 20), g(x) + 1, 8 + Math.round(h * 8), 12 + Math.round(h * 7), Math.floor(h * 97) % 3); }   // 步道後面的石頭
    for (let k = 3; k >= 0; k--) { const w = (f - b) / 4, x = Math.round(b + w * (k + 0.5)); stone(x, g(x) + 3, Math.round(w * 0.75), g(x) + 3 - r(x), k % 2 ? 0 : 2); }   // 走進水裡踩的大石頭
    for (let x = a; x < b; x++) {
      const y = r(x), i = x - a;
      for (let q = y + 7; q <= g(x); q++) P(x, q, i % 46 < 5 ? BEAM[i % 46 < 1 ? 2 : 3] : rgb('#3b3a38'), 1);   // 底下的陰影和支撐
      for (let j = -4; j < 3; j++) { const e = H(x, j, 67); P(x, y + j, j === -4 ? SLAB[0] : (i + j + 8) % 14 === 0 || j === -1 ? SLAB[3] : SLAB[e > 0.88 ? 0 : e > 0.3 ? 1 : 2]); }   // 碎石板，一塊一塊的
      for (let j = 3; j < 7; j++) P(x, y + j, i % 92 === 0 ? BEAM[3] : i % 46 === 23 && j === 5 ? rgb('#3a302b') : BEAM[j === 3 ? 0 : j === 6 ? 2 : noise(x * 0.3, j * 3, 3, 68) > 0.55 ? 0 : 1]);   // 木頭的邊和螺絲
    }
    for (let j = -4; j < 7; j++) P(b, r(b - 1) + j, j < 3 ? SLAB[3] : BEAM[2]);
    for (let x = a + 12; x < f + 30; x += 19) { const h = H(x, 2, 69), k = Math.floor(h * 89) % 3; if (h > 0.4) stone(x + Math.round(h * 14), g(x) + 4, 3 + Math.round(h * 7), 4 + Math.round(h * 5), k); else for (let n = 0; n < 5; n++) stone(x + n * 4, g(x) + 3 + n % 2, 2, 2, n % 3 === 1 ? 1 : 0); }   // 步道前面的石頭和鵝卵石
  });
}
const diveDeck = (): Sprite => boardwalk({ ...BOARDWALK, ground: x => sandY(S.seed, x), step: x => walkY(S.seed, x) });
/** 結算畫面的步道：上岸的人在石頭下面脫蛙鞋，踩著石頭回到步道上。sea 水面、off 脫蛙鞋的地方（像素）；水面以下蓋一層海水的顏色 */
let home: { key: string; s: Sprite } | null = null;
export const homeStep = (x: number, sea: number, off: number, ground: (x: number) => number): number => {
  const foot = off - 4 * T, to = foot + BOARDWALK.to - BOARDWALK.foot, y = sea - BOARDWALK.up;
  return x <= to ? Math.min(sea, ground(x)) - BOARDWALK.up : x >= foot ? ground(x) : y + (ground(foot) - y) * (x - to) / (foot - to);
};
export function drawHomeDeck(ctx: CanvasRenderingContext2D, sea: number, off: number, ground: (x: number) => number): void {
  const key = [sea, off].join(), foot = off - 4 * T, to = foot + BOARDWALK.to - BOARDWALK.foot;
  if (home?.key !== key) {
    const s = boardwalk({ from: -10 * T, to, foot, ground, step: x => homeStep(x, sea, off, ground) }), x = s.c.getContext('2d')!, line = Math.round(sea / C) - s.y;
    x.globalCompositeOperation = 'source-atop'; x.fillStyle = `rgba(${SEA_COLORS[0].map(Math.round).join()},0.45)`; x.fillRect(Math.round((to - 14 * T) / C) - s.x, line, s.c.width, s.c.height - line);
    home = { key, s };
  }
  ctx.imageSmoothingEnabled = false; ctx.drawImage(home.s.c, home.s.x * C, home.s.y * C, home.s.c.width * C, home.s.c.height * C);
}
let walk: Sprite | null = null;
const cells = new Map<number, Sprite | null>(), marks = new Map<number, [Sprite, Sprite | null]>();
let of = NaN;
/** layer 0：人和魚後面；1：人前面；2：木棧道（在人後面、岸上的風景前面） */
export function drawShilang(ctx: CanvasRenderingContext2D, layer: number, cx: number, cy: number, W: number, t: number): void {
  if (of !== S.seed) { of = S.seed; cells.clear(); marks.clear(); walk = diveDeck(); for (let z = 0; z < 5; z++) { const L = landmark(S.seed, z); if (L) marks.set(z, landmarkArt(L)); } }   // 走進水裡之前先畫好，游的時候才不會頓一下
  if (cells.size > 160) cells.clear();
  ctx.imageSmoothingEnabled = false;
  const put = (s: Sprite | null | undefined): void => { if (s) ctx.drawImage(s.c, s.x * C - cx, s.y * C - cy, s.c.width * C, s.c.height * C); };
  if (layer === 2) { if (cx < BOARDWALK.foot + 240) put(walk); return; }
  const z0 = Math.floor((cx - 300) / ZONE), z1 = Math.floor((cx + W + 300) / ZONE), i0 = Math.floor(cx / CELL) - 1, i1 = Math.floor((cx + W) / CELL) + 1;
  for (let z = z0; z <= z1; z++) { const L = landmark(S.seed, z); if (!L || marks.has(z)) continue; marks.set(z, landmarkArt(L)); }
  if (layer) { for (let z = z0; z <= z1; z++) put(marks.get(z)?.[1]); return; }
  for (let z = z0; z <= z1; z++) put(marks.get(z)?.[0]);
  for (let i = i0; i <= i1; i++) { if (!cells.has(i)) cells.set(i, growth(i)); put(cells.get(i)); }
  for (let i = i0; i <= i1; i++) { const F = feature(S.seed, i); if (F.k === 'anem') liveAnemone(ctx, (F.x + 6.5 * T) / C, F.gy / C + 2, 13, t, cx, cy); }
  const M = landmark(S.seed, 2); if (M && M.x < cx + W + 900) liveAnemone(ctx, (M.x + ANEM_X) / C, M.y / C + 2, 14, t, cx, cy);
}
