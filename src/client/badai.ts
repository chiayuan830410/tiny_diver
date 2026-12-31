// 蘭嶼八代灣沈船：斷成三大段的貨輪、船尾的碎片、散在沙地上的原木（照 3 像素一格畫；實心範圍在 terrain.ts 的 LM_SOLID）
import { ART_CELL as C, CELL, OLD_PX as T, BADAI, NIGHT_BEAM, NIGHT_HALF } from '../rules.js';
import { LINE, lineX, DECK, SKIN, FORE, FORE_U, TEAR, Half, endAt, halfOf, hullTop, inHull } from '../ship.js';
import { feature, landmark, Landmark, LM_SOLID, ZONE } from '../terrain.js';
import { S } from './state.js';
import { cellHash as H, noise, rgb, blend } from './seascape.js';
import { CO, P, RGB, ROCKS, SMALL, Sprite, brain, fan, growth, reefArt, liveAnemone, pal, pick, pipe, rubble, soft, sprite, stag, table, tubes, whip } from './reefart.js';

const t = T / C;   // 地形的 1 單位是幾格
const HULL = pal('#b59a88', '#8a6f66', '#6c5656', '#54464f', '#3f3743', '#2a2733'), RUST = pal('#c98a5c', '#a3643f', '#7c4a38'), INNER = pal('#2c3c5e', '#233150', '#1a2541', '#121b33');
const GORG = [CO.red, CO.pink, CO.orange, CO.purple, CO.yellow], WOOD = pal('#b39270', '#8d6e55', '#6d5346', '#4a3a38');
/** 鋼板的顏色。d：離上緣幾格 */
function plate(x: number, y: number, d: number): RGB {
  const sx = ((x % 34) + 34) % 34, sy = ((y % 19) + 19) % 19, n = noise(x, y, 11, 81), r = noise(x, y * 0.5, 17, 88);
  let k = d < 2 ? 0 : d < 4 ? 1 : 2;
  if (!sx || !sy) k = Math.max(k, 3); else if (sx === 1 || sy === 1) k = Math.max(1, k - 1);
  if (n > 0.68) k++;
  if (d > 60) k++;
  if (r > 0.7 && k > 0 && k < 4 && H(x >> 1, y >> 1, 89) > 0.3) return RUST[Math.min(2, k - 1)];
  return HULL[Math.min(5, k)];
}
/** 船艙裡面看到的另一側船殼：暗的，有一根一根的肋骨；艙口底下比較亮 */
function inside(x: number, y: number, lit: number): RGB {
  const rib = ((x % 26) + 26) % 26, long = ((y % 31) + 31) % 31, n = noise(x, y, 14, 90);
  let k = n > 0.62 ? 2 : 1; if (rib < 3) k = rib ? 1 : 0; else if (rib === 3) k = 3; if (long < 2) k = Math.max(0, k - 1); else if (long === 2) k = 3;
  return lit > 0 ? blend(INNER[k], rgb('#3f78b4'), lit) : INNER[k];
}
const beam = (x0: number, y0: number, x1: number, y1: number, r: number): void => pipe([[x0, y0, r], [x1, y1, r * 0.8]], [HULL[0], HULL[1], HULL[3], HULL[4]]);
/* ---------- 船身：很大，切成一塊一塊的直條各畫各的，一格畫面最多先畫一條 ---------- */
const SW = 96, TOP_V = 212;   // 一條幾格寬、畫到離沙地多高
const FL = Math.round(BADAI.floor / C);
const torn = (v: number, s: number): number => 7 * noise(v * t, s, 9, 82) + 3 * noise(v * t, s, 3, 83) - 6;
/** 畫圖用的船身範圍：斷口是參差的 */
function drawn(side: number, u: number, v: number): boolean {
  if (v < 0 || u < 74 - torn(v, 1 + side) || u > endAt(side, Math.max(8, v))) return false;
  if (side < 0 && u > TEAR[0] + torn(v, 5) && u < TEAR[1] - torn(v, 6)) return false;
  return v < (side < 0 && u >= FORE_U ? FORE : DECK);
}
/** 船殼上的破洞 [u, v, 半寬, 半高]：最後一個是游得出去的那個 */
const HOLES: Record<string, [number, number, number, number][]> = { 1: [[222, 54, 26, 18], [440, 88, 20, 13], [575, 78, 24, 15], [770, 98, 15, 9], [876, 53, 26, 15]], [-1]: [[215, 60, 24, 17], [400, 78, 22, 14], [605, 58, 26, 18], [715, 100, 14, 9], [872, 53, 26, 15]] };
const holed = (side: number, u: number, v: number, i: number, j: number, grow = 0): boolean => HOLES[side].some(([a, b, w, h]) => Math.hypot((u - a) / (w + grow), (v - b) / (h + grow)) + (noise(i, j, 11, 86) - 0.5) * 0.55 < 1);
/** 船殼的顏色：水線以上深灰藍、以下是褪色的防鏽紅漆，到處是鏽 */
function shell(i: number, j: number, v: number, top: number): RGB {
  const c = plate(i, j, Math.min(40, Math.round((top - v) * t))), n = noise(i, j, 23, 91), wl = 52 + noise(i, 0, 30, 92) * 5;
  if (v < 3) return HULL[4];
  return n > 0.7 ? c : blend(c, v < wl ? rgb('#7a3038') : rgb('#33465e'), v > wl && v < wl + 1.4 ? 0.1 : 0.42);
}
type Item = [u: number, paint: (x: number) => void];
interface Shape { boxes: [number, number, number, number][]; back: Item[]; front: Item[] }
/** ㄇ字形桅杆最高的那個角，約 19 公尺深 */
const MAST = { u: 88, v: 194 };
/** 甲板、桅杆、艙裡長的和放的東西，先排好位置；畫每一條的時候只畫碰得到的 */
function shape(h: Half): Shape {
  const s = h.side, back: Item[] = [], front: Item[] = [], z = s > 0 ? 13 : 47, Y = (v: number): number => FL - v * t;
  h.solid.forEach(([a, top, b], k) => {
    const wide = b - a; if (wide < 26) return;
    const n = Math.max(1, Math.round(wide / 11)), high = top >= DECK;
    for (let i = 0; i < n; i++) {
      const u = a + 3 + (i + H(i, k + z, 74) * 0.8) * (wide - 6) / n, r = H(i, k + z, 75), p = pick(i * 7 + k * 5 + z, [...GORG, CO.teal, CO.green]);
      if (u > endAt(s, top) - 4) continue;
      if (high) back.push([u, x => { const v = Y(top) + 2; if (r < 0.18) table(x, v, 15, 9, p); else if (r < 0.36) stag(x, v, 15, p); else if (r < 0.6) soft(x, v, 8 + r * 8, p); else if (r < 0.8) fan(x, v, 19, p); else if (r < 0.92) brain(x, v + 1, 7, p); else whip(x, v, 30, CO.tan, i % 2 ? 1 : -1); }]);
      else if (r > 0.8 && top > SKIN) back.push([u, x => (r > 0.9 ? soft(x, Y(top) + 1, 6, p) : tubes(x, Y(top) + 1, 9, p, 2))]);
      if (top > 60 && H(i, k + z, 76) > 0.72) back.push([u + 3, x => soft(x, Y(top - 8) - 2, 6 + H(i, k, 77) * 4, pick(i + k + z, SMALL), Math.PI / 2)]);
    }
  });
  // 船艙裡的東西：梯子、管線、掉下來的纜線、機艙的主機
  for (const [u, v0, v1] of s > 0 ? [[168, 8, 68], [392, 8, 116], [534, 8, 70], [716, 8, 74], [846, 8, 116]] : [[160, 8, 70], [334, 8, 116], [560, 8, 70], [682, 8, 74], [800, 8, 100]]) back.push([u, x => { for (let y = Y(v1); y < Y(v0); y++) { const k = Math.round(y); P(x, y, HULL[2]); P(x + 8, y, HULL[3]); if (k % 7 === 0 && H(k, u, 93) > 0.12) for (let i = 1; i < 8; i++) P(x + i, y, HULL[1]); } }]);
  for (let k = 0; k < 16; k++) { const u = 90 + H(k, z, 94) * 780; if (hullTop(s, u) === DECK) back.push([u, x => { const len = 12 + H(k, z, 95) * 34; for (let j = 0; j < len; j++) P(x + Math.sin(j * 0.13 + k) * 3 * j / len, Y(116) + j, k % 3 ? HULL[4] : RUST[2]); }]); }
  if (s > 0) for (let k = 0; k < 6; k++) back.push([567 + k * 14, x => { for (let j = 0; j < 15; j++) for (let i = -8; i <= 8; i++) P(x + i, Y(44) - j, j > 12 ? HULL[0] : Math.abs(i) > 6 ? HULL[4] : i < -3 ? HULL[1] : HULL[2]); for (let j = 0; j < 40; j++) for (let i = -1; i < 2; i++) P(x + 6 + i, Y(44) + j, RUST[i + 1]); pipe([[x, Y(51), 2], [x, Y(60), 2], [x + 14, Y(60), 2]], HULL); }]);
  if (s > 0) back.push([762, x => { for (let k = 0; k < 4; k++) for (let i = 0; i < 26; i++) for (let j = 0; j < 3; j++) P(x - 60 + k * 34 + i, Y(80) - 1 - j - (k % 2) * 12, j ? HULL[3] : RUST[0]); }]);   // 船員艙的床架
  const mast = (u: number, base: number, high: number, lean: number, n: number): void => { back.push([u, x => {
    const a: [number, number] = [x, Y(base)], b: [number, number] = [x + lean, Y(high)], at = (k: number): [number, number] => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    pipe([[...a, 5], [...b, 3.6]], [HULL[0], HULL[1], HULL[3], HULL[4]]); const c = at(0.8); beam(c[0] - 38, c[1] + 4, c[0] + 38, c[1] - 4, 2.4); for (const q of [-1, 1]) { const e: [number, number] = [x + q * 58 * t, Y(base + 26)]; beam(...at(0.16), ...e, 2.6); soft(...e, 8, pick(n + q, SMALL), Math.PI / 2); }
    for (let k = 1; k <= 9; k++) { const [px, py] = at(k / 9.2); if (k % 2) fan(px, py, 15 + k % 4 * 4, pick(k + n, GORG), k % 4 === 1 ? -0.6 : -2.6); else soft(px, py, 8 + k % 3, pick(k + n + 4, SMALL), k % 4 ? 0 : 3.1); }
  }]); };
  /** ㄇ字形的大桅杆（照 yori 給的照片）：兩根粗柱子和一根橫樑，從斷口那一端往外斜 */
  const portal = (): void => { back.push([88, x => {
    const p = (u: number, v: number): [number, number] => [x + (u - 88) * t, Y(v)], A0 = p(126, 120), A1 = p(MAST.u, MAST.v), B1 = p(30, 160), B0 = p(94, 72), on = (a: [number, number], b: [number, number], k: number): [number, number] => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], post = [HULL[0], HULL[1], HULL[2], HULL[4]];
    const st = p(48, 100), sb = on(B1, B0, 0.68); pipe([[...sb, 5], [...st, 4]], post); soft(...st, 11, CO.orange, 2.6); fan(...st, 15, CO.red, 2.4);   // 柱子外側斷掉的一小截
    for (const o of [0, 7]) beam(...p(120 - o, 122 - o * 1.4), ...p(88 - o * 0.6, 92 - o), 1.6);   // 兩根柱腳中間的梯子
    for (let k = 0; k < 7; k++) beam(...p(118 - k * 5, 120 - k * 4.6), ...p(112 - k * 4.6, 110 - k * 4.4), 1.2);
    pipe([[...B0, 10], [...B1, 8.5]], post); pipe([[...A0, 10], [...A1, 8.5]], post); pipe([[...A1, 7.5], [...B1, 7.5]], post);
    for (const [a, b] of [[A0, A1], [B0, B1], [A1, B1]] as const) for (let k = 0; k < 5; k++) { const c = on(a, b, 0.12 + k * 0.19), w = 3 + H(k, a[0], 97) * 3; for (let i = -w; i <= w; i++) for (let j = -w; j <= w; j++) if (noise(c[0] + i, c[1] + j, 3, 98) > 0.5 && i * i + j * j < w * w) P(c[0] + i, c[1] + j, RUST[(k + 1) % 3]); }
    for (const [c, n] of [[A1, 0], [B1, 3]] as const) { for (let k = 0; k < 6; k++) { const a = -Math.PI * (0.05 + k * 0.18); soft(c[0] + Math.cos(a) * 9, c[1] + Math.sin(a) * 8, 8 + (k + n) % 3 * 2, pick(k + n, SMALL), a); } fan(c[0] - 4, c[1] - 6, 21, pick(n + 1, GORG), -2); fan(c[0] + 6, c[1] - 7, 17, pick(n + 2, GORG), -1); }   // 兩個角上長滿珊瑚
    for (let k = 0; k < 4; k++) { const c = on(A1, B1, 0.2 + k * 0.19); if (k % 2) fan(c[0], c[1] - 6, 16, pick(k, GORG), -1.6); else stag(c[0], c[1] - 5, 11, pick(k + 2, SMALL)); }
    for (let k = 0; k < 5; k++) { const a = on(A0, A1, 0.2 + k * 0.15), b = on(B0, B1, 0.25 + k * 0.14); soft(a[0] + (k % 2 ? 8 : -8), a[1], 7 + k % 3, pick(k + 1, SMALL), k % 2 ? 0 : 3.1); if (k % 2) fan(b[0] - 7, b[1], 14, pick(k + 2, GORG), 3.4); else brain(b[0] + 6, b[1], 5, pick(k, GORG)); }
  }]); };
  if (s > 0) { portal(); mast(500, DECK, 172, -6, 3); } else { mast(310, DECK, 178, 7, 5); back.push([858, x => { beam(x, Y(FORE), x - 8, Y(FORE) - 46, 3); fan(x - 6, Y(FORE) - 34, 20, CO.red, -0.8); }]); }
  for (let u = 80; u < 885; u += 4) { const top = hullTop(s, u); if (!top || h.hatch.some(([a, b]) => u > a - 6 && u < b + 6) || (s > 0 && u > 684 && u < 850) || (noise(u, 3, 26, 86) < 0.46 && !(s > 0 && u < 112))) continue; back.push([u, x => { const y = Y(top); for (let i = 0; i < 9; i++) { P(x + i, y - 14, HULL[1]); P(x + i, y - 8, HULL[2]); } if (u % 8 === 0) for (let j = 1; j < 15; j++) P(x, y - j, HULL[1]); }]); }   // 欄杆
  // 船殼外面
  for (let k = 0; k < 150; k++) { const u = 82 + H(k, z, 78) * 800, v = 8 + H(k, z, 79) * (hullTop(s, u) - 16); if (!inHull(s, u + 8, v) || !hullTop(s, u - 6) || HOLES[s].some(([a, b, w, q]) => Math.hypot((u - a) / (w + 9), (v - b) / (q + 9)) < 1)) continue; const p = pick(k + z, k % 3 ? GORG : [CO.orange, CO.yellow, CO.pink, CO.teal]); front.push([u, x => (k % 3 === 0 ? brain(x, Y(v), 4 + k % 4, p) : k % 3 === 1 ? soft(x, Y(v), 7 + k % 5, p, k % 2 ? -0.8 : -2.3) : fan(x, Y(v), 13 + k % 4 * 3, p, k % 2 ? -1 : -2.1))]); }
  if (s < 0) front.push([822, x => { const b = Y(118); for (let j = 0; j < 30; j++) if (j % 5 < 3) { P(x, b + j, HULL[1]); P(x + 1, b + j, HULL[4]); } pipe([[x, b + 28, 2.4], [x, b + 56, 2.4]], HULL); pipe([[x - 14, b + 44, 2], [x - 8, b + 55, 2.6], [x, b + 58, 2.8], [x + 8, b + 55, 2.6], [x + 14, b + 44, 2]], HULL); }]);   // 船錨
  for (let k = 0; k < 24; k++) { const u = 84 + k * 33 + H(k, z, 80) * 20; if (hullTop(s, u)) front.push([u, x => rubble(x, FL + 2, 9 + k % 3 * 5, HULL)]); }
  return { boxes: h.solid, back, front };
}

const shapes = new Map<number, Shape>();
/** 一條的三張圖，各自第一次要用時才畫：一次畫一張，畫面停得比較短 */
interface Strip { back: () => Sprite; front: () => Sprite; mask: () => Sprite }
const once = (paint: () => Sprite): (() => Sprite) => { let got: Sprite | undefined; return () => (got ??= paint()); };
function strip(k: number): Strip {
  const x0 = k * SW, h = halfOf((x0 + SW / 2) * C), s = h.side; if (!shapes.has(s)) shapes.set(s, shape(h));
  const A = shapes.get(s)!, y0 = FL - Math.round(TOP_V * t) - 24, tall = FL + 18 - y0, uAt = (i: number): number => (i + 0.5) * s / t, items = (list: Item[]): void => { for (const [u, f] of list) { const x = u * t * s; if (x > x0 - 140 && x < x0 + SW + 140) f(Math.round(x)); } };
  const back = once(() => sprite(x0, y0, SW, tall, () => {
    for (let i = x0; i < x0 + SW; i++) { const u = uAt(i), top = hullTop(s, u) || (drawn(s, u, 30) ? DECK : 0); if (!top) continue; for (let j = Math.floor(FL - top * t); j < FL + 3; j++) { const v = Math.max(0, (FL - j) / t); if (drawn(s, u, v) && !(noise(i, j, 21, 85) > 0.84 && v > 16 && v < top - 14)) P(i, j, inside(i, j, 0)); } }
    if (s > 0) for (let i = x0; i < x0 + SW; i++) { const u = uAt(i); if (u > 691 && u < 810) for (let j = Math.round(FL - 158 * t); j < FL - DECK * t; j++) { const v = (FL - j) / t, w = (u - 698) % 14, win = v > 139 && v < 151 && w > 3 && u > 698 && u < 806; if (!win) P(i, j, blend(plate(i, j, 9), INNER[1], 0.5)); else if (w < 3.8 || v > 150.3) P(i, j, HULL[3]); } else if (u > 822 && u < 842) for (let j = Math.round(FL - 158 * t); j < FL - DECK * t; j++) { const e = u - 822, v = (FL - j) / t; P(i, j, e < 2 ? HULL[1] : e > 18 ? HULL[4] : v > 157 ? HULL[0] : v > 146 && v < 151 ? RUST[1] : HULL[j % 9 ? 2 : 3]); } }   // 駕駛艙的後牆和窗戶、煙囪
    for (const [a, top, b, bot] of A.boxes) { const l = s > 0 ? a * t : -b * t, r = s > 0 ? b * t : -a * t, wood = top < 42 && bot >= 8 && b - a > 50 && !(s > 0 && a === 560), y1 = Math.round(FL - top * t), y2 = FL - bot * t + (bot ? 0 : 2);
      for (let i = Math.max(x0, Math.round(l)); i < Math.min(x0 + SW, r); i++) for (let j = y1; j < y2; j++) { const v = (FL - j) / t; if (top <= FORE && !drawn(s, uAt(i), Math.max(0, Math.min(v, hullTop(s, uAt(i)) - 0.1)))) continue; P(i, j, wood ? WOOD[j - y1 < 2 ? 0 : j > y2 - 3 ? 3 : noise(i * 0.12, j, 2.2, 96) > 0.56 ? 2 : 1] : i >= r - 1 || j >= y2 - 1 ? HULL[4] : plate(i, j, j - y1)); }
      if (wood) for (const e of [l + 4, r - 5]) for (let i = -4; i <= 4; i++) for (let j = y1; j < y2; j++) { const q = Math.hypot(i * 2.6, j - (y1 + y2) / 2) / ((y2 - y1) / 2); if (q < 1) P(e + i, j, q > 0.8 ? WOOD[3] : Math.floor(q * 6) % 2 ? WOOD[1] : WOOD[0]); } }
    items(A.back);
  }));
  const front = once(() => sprite(x0, y0, SW, tall, () => {
    for (let i = x0; i < x0 + SW; i++) { const u = uAt(i), top = s < 0 && u >= FORE_U ? FORE : DECK; for (let j = Math.floor(FL - top * t); j < FL + 3; j++) { const v = (FL - j) / t, q = Math.max(0, v); if (!drawn(s, u, q) || holed(s, u, v, i, j)) continue;
      const rim = holed(s, u, v, i, j, 1.6), port = v > 92 && v < 104 && (s > 0 ? u > 700 && u < 850 : u > 600 && u < 720) ? Math.hypot(((u % 18) - 9) * t, (v - 98) * t) : 99;
      P(i, j, rim ? HULL[0] : port < 4 ? INNER[2] : port < 5.6 ? HULL[0] : shell(i, j, v, top)); } }
    items(A.front);
  }));
  const mask = once(() => sprite(x0, y0, SW, tall, () => { const on: RGB = [0, 0, 0]; for (let i = x0; i < x0 + SW; i++) { const u = uAt(i); for (let j = Math.floor(FL - FORE * t); j < FL + 3; j++) { const v = Math.max(0, (FL - j) / t); if (drawn(s, u, v) && v < hullTop(s, u) - 1) P(i, j, on); } } }));
  return { back, front, mask };
}
const strips = new Map<number, Strip>(), K0 = Math.floor(-915 * t / SW), K1 = Math.floor(900 * t / SW);
const near = (k: number): boolean => k >= K0 && k <= K1 && k !== -1;
const stripOf = (k: number): Strip | undefined => { if (!near(k)) return; let s = strips.get(k); if (!s) strips.set(k, s = strip(k)); return s; };
/** 船很大，全部畫好要好幾秒：從下水點往兩邊一張一張先畫。每畫一張就休息 PREP_REST 倍的時間，
 *  慢的機器休息得更久。不這樣，慢的機器在房間裡會忙不過來，量到的連線延遲變成好幾倍，
 *  開局頭幾秒加入的人就游得比該有的快 */
const PREP_REST = 4, PREP_MIN_MS = 60, PARTS = ['back', 'front', 'mask'] as const, ALL = PARTS.length * (2 * Math.max(-K0, K1) + 2);
let ahead = 0, rest = 0;
function prepare(): void {
  const from = performance.now(); if (from < rest) return;
  while (ahead < ALL) {
    const n = Math.floor(ahead / PARTS.length), s = stripOf(n % 2 ? -(n + 1) / 2 : n / 2), part = PARTS[ahead++ % PARTS.length];
    if (s) { s[part](); const end = performance.now(); rest = end + Math.max(PREP_MIN_MS, (end - from) * PREP_REST); return; }
  }
}
/** 在選單和房間的時候就慢慢先畫：要到開始那一刻才知道是不是八代灣，那時才畫，下水會頓。潛別的潛點時停下來等 */
export function prepareBadai(): void {
  if (!S.on) prepare();
  if (ahead < ALL) setTimeout(prepareBadai, Math.max(PREP_MIN_MS, rest - performance.now()));
}
/* ---------- 進到船艙裡：近的這一面船殼淡掉，艙裡是暗的，只有手電筒和艙口的光 ---------- */
const show = { in: 0, at: 0 };
const isIn = (x: number, y: number): boolean => { const s = x < 0 ? -1 : 1, u = Math.abs(x) / T, v = (BADAI.floor - y) / T; return u > 78 && hullTop(s, u) > 0 && v < hullTop(s, u) - 6 && u < endAt(s, Math.max(8, v)) - 2; };
let dark: HTMLCanvasElement | null = null, holes: HTMLCanvasElement | null = null;   // 整個過程共用這兩張，不每格畫面開新的
export function drawHoldDark(ctx: CanvasRenderingContext2D, cx: number, cy: number, W: number, H1: number): void {
  const me = S.divers.get(S.myId), now = performance.now(), dt = Math.min(0.1, (now - show.at) / 1000); show.at = now;
  show.in = Math.max(0, Math.min(1, show.in + (me && isIn(me.rx, me.ry) ? 1 : -1) * dt * 3.5));
  if (show.in <= 0 || S.night) return;
  const w = Math.ceil(W / C) + 1, h = Math.ceil(H1 / C) + 1, D = (dark ??= document.createElement('canvas')); if (D.width !== w || D.height !== h) { D.width = w; D.height = h; }
  const d = D.getContext('2d')!, ox = Math.floor(cx / C), oy = Math.floor(cy / C), X = (x: number): number => x / C - ox, Yy = (y: number): number => y / C - oy;
  d.globalCompositeOperation = 'copy'; d.fillStyle = 'rgba(4,9,24,0.8)'; d.fillRect(0, 0, w, h); d.globalCompositeOperation = 'destination-out';
  const glow = (x: number, y: number, r: number, a: number): void => { const g = d.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = g; d.fillRect(x - r, y - r, 2 * r, 2 * r); };
  const torch = (x: number, y: number, f: number): void => { const len = NIGHT_BEAM * 1.25 / C, a = NIGHT_HALF * 1.1, g = d.createLinearGradient(x, y, x + f * len, y); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.55, 'rgba(0,0,0,0.85)'); g.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = g; d.beginPath(); d.moveTo(x, y - 2); d.lineTo(x + f * len, y - len * Math.tan(a)); d.lineTo(x + f * len, y + len * Math.tan(a)); d.lineTo(x, y + 2); d.fill(); glow(x, y, 26, 0.9); };
  for (const p of S.divers.values()) torch(X(p.rx) + p.face * 8, Yy(p.ry), p.face);
  const q = S.coach; torch(X(q.rx) + q.dir * 10, Yy(q.ry), (q.st === 2 ? -1 : 1) * q.dir);
  const half = halfOf(me!.rx), sd = half.side, top = Yy(BADAI.floor - DECK * T), bot = Yy(BADAI.floor);
  for (const [a, b] of half.hatch) { const l = X(Math.min(a * sd, b * sd) * T), r = X(Math.max(a * sd, b * sd) * T), g = d.createLinearGradient(0, top, 0, bot); g.addColorStop(0, 'rgba(0,0,0,0.95)'); g.addColorStop(1, 'rgba(0,0,0,0.25)'); d.fillStyle = g; d.beginPath(); d.moveTo(l, top); d.lineTo(r, top); d.lineTo(r + 34, bot); d.lineTo(l + 22, bot); d.fill(); }   // 艙口照進來的光
  for (const [u, v, r] of [[72, 60, 120], [880, 53, 75], ...(sd < 0 ? [[TEAR[0], 60, 95], [TEAR[1], 60, 95]] : [])]) glow(X(u * sd * T), Yy(BADAI.floor - v * T), r, 0.9);   // 斷口和破洞
  d.globalCompositeOperation = 'destination-in';
  const M = (holes ??= document.createElement('canvas')); M.width = w; M.height = h; const m = M.getContext('2d')!; for (let k = Math.floor(ox / SW); k <= Math.floor((ox + w) / SW); k++) { const s = Math.sign(k + 0.5) === sd ? strips.get(k) : undefined; if (s) { const q = s.mask(); m.drawImage(q.c, q.x - ox, q.y - oy); }; }
  d.drawImage(M, 0, 0); ctx.globalAlpha = show.in; ctx.imageSmoothingEnabled = false; ctx.drawImage(D, ox * C - cx, oy * C - cy, w * C, h * C); ctx.globalAlpha = 1;
}
/** 一堆原木：躺著的看得到側面，另外幾根朝著我們、看得到年輪 */
function log(x0: number, y0: number, x1: number, y1: number, r: number, n: number): void {
  pipe([[x0, y0, r], [x1, y1, r]], WOOD);
  for (let k = 0; k < 14; k++) { const u = H(k, n, 71), px = x0 + (x1 - x0) * u, py = y0 + (y1 - y0) * u + (H(k, n, 72) - 0.4) * r; for (let i = 0; i < 9; i++) P(px + i, py + (y1 - y0) / (x1 - x0) * i, WOOD[2]); }
  for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { const d = Math.hypot(i * 1.6, j) / r; if (d <= 1) P(x1 + i, y1 + j, d > 0.82 ? WOOD[3] : Math.floor(d * r / 1.7) % 2 ? WOOD[1] : WOOD[0]); }
}
function pile(L: Landmark): Sprite {
  const x = Math.round(L.x / C), y = Math.round(L.y / C), z = L.z * 41 + 11;
  return sprite(x - 50, y - 100, L.w / C + 110, 130, () => {
    LM_SOLID.logs.map(b => b.map(v => v / C)).forEach((b, k) => { const r = (b[3] - b[1]) / 2, m = y + (b[1] + b[3]) / 2; log(x + b[0] + r, m + 1, x + b[2] - r * 0.6, m + (k % 2 ? 1 : 0), r + 0.6, k + z); });
    log(x - 28, y - 3, x + 22, y + 3, 7, 5); log(x + 150 * t, y + 2, x + 150 * t + 44, y - 5, 7, 6);   // 半埋在沙裡、比較小的
    for (const [u, v, s] of [[30, 22, 0], [44, 22, 1], [106, 20, 2], [126, 20, 3], [14, 11, 4], [90, 11, 5], [144, 11, 6]]) { const q = x + u * t, w = y - v * t + 2, p = pick(s + z, [...GORG, CO.teal]); if (s % 3 === 0) soft(q, w, 10, p); else if (s % 3 === 1) stag(q, w, 15, p); else brain(q, w + 1, 7, p); }
    for (let k = 0; k < 6; k++) rubble(x + (k + H(k, z, 73)) * 27 * t, y + 3, 7, ROCKS.warm);
  });
}
/** 掉在沙地上的船尾：一塊架起來的船殼、螺旋槳、舵 */
function fragments(L: Landmark): Sprite {
  const x = Math.round(L.x / C), y = Math.round(L.y / C);
  return sprite(x - 50, y - 130, L.w / C + 100, 155, () => {
    for (let i = Math.round(x + 18 * t); i < x + 80 * t; i++) for (let j = Math.round(y - 32 * t); j < y + 2; j++) if (i - x < 80 * t - (y - j < 40 ? 24 : 6) * noise(i, j, 9, 82) - Math.max(0, 40 - (y - j)) * 0.6) P(i, j, inside(i, j, 0.12));
    LM_SOLID.frag.map(b => b.map(v => v / C)).forEach((b, k) => { if (k < 3) for (let i = Math.round(b[0]); i < b[2]; i++) for (let j = Math.round(b[1]); j < b[3] + 2; j++) { const e = Math.min(i - b[0], b[2] - i); if (e < (b[2] - b[0] > 20 ? 4 : 1) * noise(i, j, 4, 83)) continue; P(x + i, y + j, plate(x + i, y + j, j - Math.round(b[1]))); } });
    const hx = x + 117 * t, hy = y - 9 * t, BR = pal('#d9c08a', '#ad8f5e', '#7f6a50', '#54484a');   // 螺旋槳：四片
    for (let k = 0; k < 4; k++) { const a = -Math.PI / 4 + k * Math.PI / 2, n = [Math.cos(a), Math.sin(a)]; pipe([[hx + n[0] * 6, hy + n[1] * 6, 4], [hx + n[0] * 17, hy + n[1] * 17, 8.5], [hx + n[0] * 27, hy + n[1] * 27, 7], [hx + n[0] * 33, hy + n[1] * 33, 3]], BR); }
    pipe([[hx, hy, 7.5], [hx + 1, hy, 7.5]], BR); pipe([[hx - 1, hy - 1, 3], [hx, hy - 1, 3]], BR.slice(1).concat(BR[3]));
    for (let i = Math.round(x + 88 * t); i < x + 146 * t; i++) for (let j = 3; j < 24; j++) if (j > 3 + noise(i, 1, 9, 84) * 4) P(i, y + j, rgb('#e9ddc0'));   // 半埋的部分蓋上沙
    for (const [u, v, s] of [[22, 36, 0], [40, 36, 1], [58, 36, 2], [74, 36, 3], [146, 10, 4], [162, 10, 5], [176, 10, 6]]) { const q = x + u * t, w = y - v * t + 2, p = pick(s + 21, [...GORG, CO.teal]); if (s % 4 === 0) table(q, w, 14, 8, p); else if (s % 4 === 1) fan(q, w, 21, p); else if (s % 4 === 2) soft(q, w, 10, p); else tubes(q, w, 14, p, 3); }
    for (let k = 0; k < 7; k++) rubble(x + (8 + (k + H(k, 5, 73)) * 25) * t, y + 3, 7 + k % 3 * 3, HULL);
  });
}
const partArt = (L: Landmark): [Sprite, Sprite | null] | null => (L.type.startsWith('ship') ? null : L.type === 'logs' ? [pile(L), null] : L.type === 'frag' ? [fragments(L), null] : reefArt(L));
const cells = new Map<number, Sprite | null>(), marks = new Map<number, [Sprite, Sprite | null] | null>();
let of = NaN;
/** layer 0：人和魚後面；1：人前面 */
export function drawBadai(ctx: CanvasRenderingContext2D, layer: number, cx: number, cy: number, W: number, now: number): void {
  if (of !== S.seed) { of = S.seed; cells.clear(); marks.clear(); }
  const z0 = Math.floor((cx - 600) / ZONE), z1 = Math.floor((cx + W + 600) / ZONE), k0 = Math.floor(cx / C / SW), k1 = Math.floor((cx + W) / C / SW);
  const need = (z: number): boolean => { if (marks.has(z)) return false; const a = partArt(landmark(S.seed, z)!); marks.set(z, a); return !!a; };
  for (let z = z0; z <= z1; z++) need(z);
  if (cells.size > 160) cells.clear();
  ctx.imageSmoothingEnabled = false;
  const put = (s: Sprite | null | undefined): void => { if (s) ctx.drawImage(s.c, s.x * C - cx, s.y * C - cy, s.c.width * C, s.c.height * C); };
  if (layer) {
    for (let z = z0; z <= z1; z++) put(marks.get(z)?.[1]);
    const mine = Math.sign(S.divers.get(S.myId)?.rx ?? 1);
    for (let k = k0; k <= k1; k++) { ctx.globalAlpha = Math.sign(k + 0.5) === mine ? 1 - show.in : 1; if (ctx.globalAlpha > 0) put(stripOf(k)?.front()); } ctx.globalAlpha = 1;
    return;
  }
  prepare();
  for (let k = k0; k <= k1; k++) put(stripOf(k)?.back());
  const lx = (y: number): number => Math.round(lineX(y / T) * T / C) * C - cx;   // 下潛繩：從水面的浮球綁到甲板的欄杆
  if (lx(0) > -300 && lx(0) < W + 300) {
    for (let y = 0; y < LINE.y1 * T; y += C) { const k = Math.round(y / C); ctx.fillStyle = k % 90 < 3 ? '#ffd23c' : k % 4 < 3 ? '#f4f7f8' : '#a9b8c4'; ctx.fillRect(lx(y) - C, Math.round(y - cy), 2 * C, C); }
    const by = Math.round((Math.sin(now * 1.6) * 1.2) / 1) * C - cy; for (let j = -7; j <= 7; j++) { const r = Math.round(Math.sqrt(56 - j * j)); ctx.fillStyle = j < -3 ? '#ffb27a' : j < 3 ? '#f07a3c' : '#b4502c'; ctx.fillRect(lx(0) - r * C, by + j * C, r * 2 * C, C); }
    const kx = lx(LINE.y1 * T), ky = Math.round(LINE.y1 * T - cy), K = (i: number, j: number, c: string, w = 1, h = 1): void => { ctx.fillStyle = c; ctx.fillRect(kx + i * C, ky + j * C, w * C, h * C); };
    K(-3, -1, '#f4f7f8', 6, 3); K(-2, 0, '#a9b8c4', 4, 1); K(-1, -3, '#f4f7f8', 3, 7); for (let j = 2; j < 13; j++) K(3 + Math.round(Math.sin(j * 0.5 + now) * 0.8 + j * 0.2), j, j % 4 ? '#f4f7f8' : '#a9b8c4');   // 綁在欄杆上的結、垂下來的繩頭
  }
  for (let z = z0; z <= z1; z++) put(marks.get(z)?.[0]);
  const i0 = Math.floor(cx / CELL) - 1, i1 = Math.floor((cx + W) / CELL) + 1;
  for (let i = i0; i <= i1; i++) { if (!cells.has(i)) cells.set(i, growth(i)); put(cells.get(i)); }
  for (let i = i0; i <= i1; i++) { const F = feature(S.seed, i); if (F.k === 'anem') liveAnemone(ctx, (F.x + 6.5 * T) / C, F.gy / C + 2, 13, now, cx, cy); }
}
