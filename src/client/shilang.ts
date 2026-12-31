// 綠島石朗：沉城、海馬郵筒、海洋之心、大香菇、木棧道（照 3 像素一格畫；珊瑚和礁石在 reefart.ts，實心範圍在 terrain.ts）
import { ART_CELL as C, CELL, OLD_PX as T } from '../rules.js';
import { feature, landmark, Landmark, LM_SOLID, MUSHROOM, edgeAt, sandY, ZONE, BOARDWALK, walkY } from '../terrain.js';
import { S } from './state.js';
import { SEA_COLORS, cellHash as H, noise, rgb } from './seascape.js';
import { Sprite, X0, Y0, BW, B, P, pal, ROCKS, CO, CK, pick, stag, brain, soft, rubble, pipe, sprite, SMALL, growth, liveAnemone, reefArt } from './reefart.js';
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
const PORITES = pal('#f1ebb4', '#dbd18d', '#b9b071', '#8f8c62', '#676b5c', '#464f58', '#2e3b50', '#1f2c44');
/** 綠島大香菇（照 yori 給的照片）：上面亮的傘蓋、前緣像裙襬一樣垂下來，底下是暗的粗柄，兩側一層一層伸出來的薄片；右邊一顆小的 */
function mushroom(x: number, y: number): void {
  const k = T / C, M = MUSHROOM, top = M.left[0][0];
  const tone = (px: number, py: number, t: number): void => P(px, py, PORITES[Math.max(0, Math.min(7, Math.round(t)))]);
  const lump = (px: number, py: number): number => (noise(px, py, 22, 81) - 0.5) * 1.3 + (H(px >> 1, py >> 1, 82) > 0.82 ? 0.8 : 0) - (H(px >> 1, py >> 1, 89) > 0.9 ? 0.9 : 0);   // 微孔珊瑚表面一顆一顆的小瘤
  // 傘蓋前緣：中間往上收、兩邊垂下來，邊緣是一瓣一瓣的
  const hem = (u: number): number => { const c = (u - 52) / 50; return 71 - 13 * Math.abs(c) ** 1.6 - 5 * Math.abs(Math.sin(u * 0.21 + 0.6)) - 3 * noise(Math.round(u * k), 0, 5, 83); };
  for (let j = -6; j <= top * k; j++) {
    const h = Math.max(0, j / k), a = edgeAt(M.left, h) + (noise(j, 0, 5, 84) - 0.5) * 2.6, b = edgeAt(M.right, h) + (noise(j, 9, 5, 85) - 0.5) * 2.6;
    for (let i = Math.round(a * k); i <= b * k; i++) {
      const u = i / k, px = x + i, py = y - j, H0 = hem(u), side = Math.min(u - a, b - u);
      if (j < 0 && noise(px, 0, 7, 86) * 7 < -j) continue;
      if (h > H0) {   // 傘蓋：越上面越亮，靠右、靠裙襬暗一點
        const up = (h - H0) / (top - H0 + 1), rim = h - H0 < 1.2, fold = (h - H0 + 3.5 * Math.abs(Math.sin(u * 0.13 + 1)) + noise(px, 0, 13, 90) * 3) / 8.5, q = fold - Math.floor(fold);   // 一片疊一片：每一片的下緣亮、片和片之間一條暗縫
        tone(px, py, rim ? 0.4 : 2.9 - up * 2.1 + Math.max(0, (u - 62) / 40) * 1.1 + (fold > 1 && up < 0.86 ? q < 0.13 ? -1 : q > 0.88 ? 1.5 : 0 : 0) + lump(px, py));
      } else {   // 柄：傘蓋底下最暗；一層一層的薄片，上緣受光
        const under = Math.max(0, 1 - (H0 - h) / 16), wave = h + 3 * Math.sin(u * 0.16 + Math.floor(h / 9) * 1.7) + noise(px, 0, 11, 87) * 5, f = ((wave % 9) + 9) % 9, lit = f > 7.6 && noise(px, Math.floor(wave / 9) * 40, 12, 88) > 0.52;
        const t = 5.2 + under * 1.6 + (8 - f) * 0.12 - Math.max(0, 1 - side / 9) * 1.7 + (h < 14 ? -(14 - h) * 0.06 : 0) + lump(px, py) * 0.55;
        tone(px, py, lit ? (side < 14 ? 2.4 : 3.6) + under : t);
      }
    }
  }
  for (const [u, h, w] of [[96, 50, 7], [95, 43, 8], [90, 37, 10], [84, 31, 11], [92, 24, 9], [88, 16, 9], [17, 41, -6], [13, 34, -7], [15, 25, -6], [10, 14, -6]]) {   // 兩側一片一片伸出來、尖尖的薄片
    const n = Math.round(Math.abs(w) * k), d = Math.sign(w), x0 = x + u * k - d * n * 0.6, y0 = y - h * k;
    for (let i = 0; i < n; i++) { const th = Math.max(1, Math.round((1 - i / n) * 6)), v = y0 - i * 0.12 + noise(i, u, 5, 94) * 2; for (let j = 0; j < th; j++) tone(x0 + d * i, v + j, j === 0 ? 1.4 : j === 1 ? 3 : 5.4); }
  }
  const dt = M.domeL[0][0];
  for (let j = -5; j <= dt * k; j++) {
    const h = Math.max(0, j / k), a = edgeAt(M.domeL, h) + (noise(j, 0, 5, 91) - 0.5) * 2, b = edgeAt(M.domeR, h) + (noise(j, 5, 5, 92) - 0.5) * 2;
    for (let i = Math.round(a * k); i <= b * k; i++) { const u = i / k, px = x + i, py = y - j, e = 7 + 3 * Math.abs(Math.sin(u * 0.3)) + (u < 118 ? (118 - u) * 0.5 : 0); if (j < 0 && noise(px, 0, 7, 86) * 6 < -j) continue; tone(px, py, h > e ? (h - e < 1 ? 0.6 : 2.6 - (h - e) / dt * 2 + lump(px, py)) : 5.2 + (e - h) * 0.12 + lump(px, py) * 0.5); }
  }
  for (const [u, h, s, n] of [[24, 84, 6, 0], [47, 94, 7, 1], [70, 91, 6, 2], [90, 76, 6, 3], [14, 74, 5, 4], [97, 62, 5, 5]]) if (n % 2) brain(x + u * k, y - h * k + 3, s, pick(n, [CO.teal, CO.purple, CO.green])); else soft(x + u * k, y - h * k + 3, s, pick(n + 2, SMALL));   // 上面和邊上零星長的
  for (const [u, h, a] of [[21, 45, 3.3], [13, 33, 3], [92, 42, 0], [91, 22, 0.2], [26, 12, 2.6]]) soft(x + u * k, y - h * k, 6, pick(u, SMALL), a);
  rubble(x + 50 * k, y + 4, 110, ROCKS.warm); rubble(x + 130 * k, y + 4, 44, ROCKS.warm);
  for (let q = 0; q < 13; q++) { const u = -8 + q * 13.5 + H(q, 1, 93) * 6; if (q % 3 === 0) stag(x + u * k, y + 6, 11 + H(q, 2, 93) * 6, pick(q + 4, CK)); else if (q % 3 === 1) brain(x + u * k, y + 6, 6 + Math.round(H(q, 3, 93) * 4), pick(q, CK)); else soft(x + u * k, y + 6, 9, pick(q, SMALL)); }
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
  if (L.type === 'mushroom') return [sprite(x - 40, y - 250, w + 80, 280, () => mushroom(x, y)), null];
  if (L.type === 'pier') return [sprite(x - 40, y - 100, w + 80, 190, () => {
    const g = (a: number): number => Math.round(sandY(S.seed, a * C) / C);
    boxes.forEach(([a, b, c], k) => { const bot = Math.max(g(a), g(c)) + 3; if (k === 1) { block(a + 4, b, c - a - 6, 25, 2); block(a, b + 25, c - a, bot - b - 25, 3); } else block(a, b, c - a, bot - b, k); });
    for (let q = X0; q < X0 + BW; q++) for (let j = 1; j < 14; j++) { const at = ((g(q) + j - Y0) * BW + q - X0) * 4; if (at < B.d.length) B.d[at + 3] = 0; }   // 沙面以下的不蓋住沙
    for (const [k, u, s] of [[0, 0.3, 11], [0, 0.75, 8], [1, 0.25, 12], [1, 0.7, 16], [2, 0.5, 13], [3, 0.4, 10], [3, 0.8, 8]]) { const [a, b, c] = boxes[k], q = a + (c - a) * u; if (s > 12) stag(q, b + 2, s, pick(z + k, CK)); else soft(q, b + 2, s, pick(z + k + s, SMALL)); }
    for (let k = 0; k < 9; k++) { const [a, b, c] = boxes[k % 4], q = a + 6 + H(k, z, 72) * (c - a - 12); brain(q, b + 10 + H(k, z, 73) * 12, 4, pick(k + z, SMALL)); }
  }), null];
  return reefArt(L);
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
  if (of !== S.seed) { of = S.seed; cells.clear(); marks.clear(); walk = diveDeck(); for (let z = 0; z < 6; z++) { const L = landmark(S.seed, z); if (L) marks.set(z, landmarkArt(L)); } }   // 走進水裡之前先畫好，游的時候才不會頓一下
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
