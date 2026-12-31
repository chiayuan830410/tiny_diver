// 澎湖東嶼坪：整片紫色的鹿角珊瑚、桌形珊瑚（照 3 像素一格畫；共用的珊瑚和礁石在 reefart.ts，實心範圍在 terrain.ts）
import { ART_CELL as C, CELL, LAVENDER, OLD_PX as T, SEA_ART } from '../rules.js';
import { feature, gh, landmark, Landmark, LandmarkType, lmAt, LM_SOLID, seaH, ZONE } from '../terrain.js';
import { S } from './state.js';
import { SEA_COLORS, cellHash as H, noise, rgb, blend } from './seascape.js';
import { RGB, Sprite, P, pal, ROCKS, CO, pick, stag, brain, soft, rubble, table, sprite, SMALL, liveAnemone, setHaze, X0, Y0, BW, BH } from './reefart.js';

const LV = [pal('#ecd6ff', '#bd96ea', '#8a63c0', '#583d8a'), pal('#f6d3f3', '#d293d6', '#9c60ab', '#643c79'), pal('#d9d8ff', '#9d9be8', '#6a68bd', '#434287')];
const SHADE = rgb('#4b3a78'), DEEP = rgb('#2d2658');
// 玫瑰珊瑚：葉片一層包一層，中間暗、花瓣邊緣最亮 [邊, 亮, 中, 暗, 縫]
const RS = [pal('#fff0ea', '#f7b3ae', '#dd7f88', '#a94f68', '#6b2f4c'), pal('#fff6dc', '#f3d3a0', '#d6a671', '#9d6f52', '#63433f'), pal('#ffe9f2', '#eda0c0', '#c86d9a', '#8d4377', '#582a55'), pal('#fbf3cf', '#d9d08f', '#aaa463', '#74734a', '#47493a')];
const ROSE_MIX = [0, 2, 1, 0, 2, 3];   // 粉紅的多、黃綠的少
const RSHADE = rgb('#6a3a4c'), RDEEP = rgb('#3a2238');
const FL = Math.round(LAVENDER.floor / C), t = T / C, SW = 80, REACH = 70;   // 沙溝在第幾列、一張圖多寬、旁邊多遠以內的珊瑚會伸進這張圖（格）

/** 這一行的珊瑚叢比沙地高幾格（0 = 沙溝）：礁石、薰衣草丘、桌形珊瑚腳下的礁石 */
function high(x: number): number {
  const px = (x + 0.5) * C, L = lmAt(S.seed, px);
  let h = gh(S.seed, px);
  if (L) for (const b of LM_SOLID[L.type]) if (b[3] === 0 && b[2] - b[0] > 9 * T && (L.type !== 'plates' || b[0] > 60 * T) && px >= L.x + b[0] && px <= L.x + b[2]) h = Math.max(h, -b[1]);
  return h / C;
}
/** 這一行有多像玫瑰花園（或柱狀、團塊珊瑚的花園）：1 是裡面、0 是外面，邊上慢慢換 */
function rosy(x: number, type: LandmarkType = 'roses'): number {
  const px = (x + 0.5) * C, z = Math.floor(px / ZONE);
  for (const k of [z, z - 1, z + 1]) { const L = landmark(S.seed, k); if (L?.type === type) { const u = Math.min(px - L.x, L.x + L.w - px) / T; if (u > -55) return Math.min(1, (u + 55) / 30); } }
  return 0;
}
/** 一朵玫瑰珊瑚：斜斜往下看的一層層葉片。(x, y) 是底，r 是半徑 */
function rose(x: number, y: number, r: number, p: RGB[], n: number): void {
  const k = 0.68, cy = y - r * k * 0.9, turn = H(n, 1, 81) * 6.28, way = H(n, 2, 81) > 0.5 ? 1 : -1, rings = 2.1 + r * 0.055;
  const i0 = Math.max(-Math.ceil(r * 1.15), X0 - x - 1), i1 = Math.min(r * 1.15, X0 + BW - x);   // 只算這張圖裡面的，畫一張才不會讓畫面頓一下
  for (let j = Math.max(-Math.ceil(r * k * 1.15), Math.floor(Y0 - cy) - 1); j <= Math.min(r * k * 1.4, Y0 + BH - cy); j++) for (let i = i0; i <= i1; i++) {
    const v = j / k, a = Math.atan2(v, i) * way + turn, d = Math.hypot(i, v) / r, wave = 0.07 * Math.sin(a * 5 + n) + 0.05 * Math.sin(a * 9 + n * 2);
    if (d > 1 + wave) { const u = j > 0 && Math.hypot(i, v * 0.8) / r < 0.92 + wave; if (u) P(x + i, cy + j, p[4]); continue; }   // 最外面那一層的底下：暗的
    const s = (d - wave * d) * rings + a / 6.283 + 9, f = s - Math.floor(s);   // 螺旋：每一圈從裡面的縫往外翻到亮的邊
    const c = f > 0.8 || d > 0.93 + wave ? 0 : f > 0.55 ? 1 : f > 0.28 ? 2 : f > 0.12 ? 3 : 4, low = j > r * k * 0.35 && c > 0 && c < 4 ? 1 : 0;
    P(x + i, cy + j, p[d < 0.16 && c < 3 ? 2 : c + low]);
  }
}
/** 柱狀珊瑚：一根一根圓頭的柱子擠在一起，h 是最高那根 */
function pillars(x: number, y: number, h: number, p: RGB[], n: number): void {
  const w = Math.max(2, Math.round(h * 0.09)), m = 6;
  for (let k = 0; k < m * 2 - 1; k++) {   // 後面一排先畫，前面一排矮一點、錯開半根
    const front = k >= m, q = front ? k - m + 0.5 : k, u = q / (m - 1) * 2 - 1, cx = x + u * h * 0.5, hh = h * (front ? 0.5 : 0.8) * (1 - u * u * 0.35) + H(n, k, 86) * h * 0.2;
    const j0 = -Math.round((1 - u * u) * h * (front ? 0.2 : 0.05) + H(n, k, 90) * 3);   // 底下是圓的，每根長短不一
    for (let j = j0; j < hh; j++) { const lean = u * j * 0.12, r = hh - j < w ? Math.sqrt(Math.max(0, w * w - (w - (hh - j)) ** 2)) : w + (Math.round(j + k * 3) % 6 === 0 ? 0.6 : 0); for (let i = -Math.round(r); i <= r; i++) P(cx + lean + i, y - j, j - j0 < 2 || i > w * 0.7 ? p[3] : hh - j < 2 || i < -w * 0.5 ? p[0] : i < w * 0.2 ? p[1] : p[2]); }
  }
}
const COLS = [pal('#fbe7b0', '#dcb365', '#a97c43', '#6a4c37'), pal('#dff0b4', '#a5bd6a', '#728a4c', '#465a3d'), pal('#ffd9c4', '#e59f83', '#b06b5d', '#6f4048')], DOMES = [CO.tan, CO.green, CO.orange, CO.teal, CO.yellow];
/** 柱狀或團塊珊瑚一叢；s 是旁邊鹿角珊瑚的大小 */
function lump(x: number, y: number, s: number, n: number): void {
  if (H(n, 1, 87) < 0.5) pillars(x, y, s * (1 + H(n, 2, 87) * 0.4), COLS[n % 3], n); else brain(x, y, Math.round(s * (0.45 + H(n, 2, 87) * 0.25)), DOMES[n % 5]);
}
/** 每一排珊瑚在第幾列、多大：越下面離我們越近，越大 */
const ROWS: { y: number; s: number; u: number }[] = [];
for (let y = FL - 112; y < seaH(LAVENDER.seed + 1) / C + 40;) { const u = Math.min(1, Math.max(0, (y - FL + 112) / 340)), s = 15 + 25 * u; ROWS.push({ y, s, u }); y += 9 + 16 * u; }

/** 從 x0 這一行起 SW 格寬的珊瑚叢。多畫兩邊伸進來的，圖和圖之間才接得起來 */
function thicket(x0: number): Sprite {
  const from = x0 - REACH, tops = Array.from({ length: SW + 2 * REACH }, (_, i) => high(from + i)), at = (x: number): number => tops[Math.max(0, Math.min(tops.length - 1, Math.round(x) - from))];
  const ros = Array.from(tops, (_, i) => rosy(from + i)), rs = (x: number): number => ros[Math.max(0, Math.min(ros.length - 1, Math.round(x) - from))];
  const gar = Array.from(tops, (_, i) => rosy(from + i, 'garden')), ga = (x: number): number => gar[Math.max(0, Math.min(gar.length - 1, Math.round(x) - from))], mixed = (x: number, v: number): number => 0.72 * ga(x) + (noise(x, v, 46, 88) > 0.7 ? 0.4 : 0.03);   // 外面也這裡一叢那裡一叢，四種長法混在一起
  const edge = (x: number): number => { const h = at(x); return h > 0 ? FL - h : FL + 16 + 22 * noise(Math.round(x), 0, 24, 46); };   // 沙溝：留一條沙，珊瑚從下面一點的地方開始
  const bare = (x: number, y: number): boolean => y > FL + 40 && noise(x, y * 1.7, 62, 47) + (noise(x, y, 9, 57) - 0.5) * 0.12 > 0.68 - 0.13 * rs(x) + Math.max(0, 70 + FL - y) * 0.008;   // 珊瑚叢中間露出來的沙
  const top = Math.min(...tops.map(h => FL - h)) - 30;
  return sprite(x0, top, SW, seaH(S.seed) / C - top, () => {
    for (const { y, s, u } of ROWS) {
      if (y < top) continue;
      for (let x = x0; x < x0 + SW; x++) for (let big = Math.max(rs(x), ga(x)), on = at(x) > 0, q = on ? 2 : 5 + Math.round(5 * big), e = Math.max(edge(x - q), edge(x + q)) + (on ? 2 : 4 + 6 * big) + 5 * noise(x, Math.round(y), 5, 56), up = blend(SHADE, RSHADE, rs(x)), low = blend(DEEP, RDEEP, rs(x)), j = -Math.round(5 * noise(x, Math.round(y), 9, 48) + 3); j < 14 + 14 * u; j++) { const v = Math.round(y) + j; if (v > e && !bare(x, v)) P(x, v, blend(up, low, Math.min(1, Math.max(0, j / 16)))); }
      const gap = s * 0.66;
      for (let i = Math.floor(from / gap); i <= (from + tops.length) / gap; i++) {
        const x = (i + H(i, Math.round(y), 49)) * gap, h = s * (0.85 + H(i, Math.round(y), 43) * 0.4), v = y + 3 + H(i, Math.round(y), 50) * 5;
        if (x + h * 1.4 < x0 || x - h * 1.4 > x0 + SW) continue;   // 伸不進這張圖的不用算
        if (x < from + 8 || x > from + tops.length - 8 || v - h * 0.8 < Math.max(edge(x - h * 0.16), edge(x + h * 0.16)) || bare(Math.round(x), Math.round(v + 4))) continue;
        const m = Math.floor(H(i, Math.round(y), 82) * 997);
        if (H(i, Math.round(y), 83) < rs(x)) { rose(Math.round(x), v + 1, h * (0.62 + H(m, 1, 84) * 0.22), RS[ROSE_MIX[Math.floor(noise(Math.round(x), Math.round(y), 40, 85) * 5.99 + H(m, 2, 84) * 1.5) % 6]], m); continue; }
        if (H(i, Math.round(y), 89) < mixed(Math.round(x), Math.round(y))) { if (H(m, 3, 89) < 0.25) rose(Math.round(x), v + 1, h * 0.6, RS[ROSE_MIX[m % 6]], m); else lump(Math.round(x), v + 1, h, m); continue; }
        stag(Math.round(x), v, h, noise(Math.round(x), Math.round(y), 70, 44) > 0.74 ? CO.green : LV[Math.floor(H(i, Math.round(y), 45) * 3)], 2 + Math.round(u * 1.6));
      }
    }
    for (let x = x0 - 24; x < x0 + SW + 24; x++) {   // 小丘直直的邊：由下往上掛一排珊瑚，不要露出一面平的牆
      const step = at(x) - at(x - 1), big = Math.max(rs(x), ga(x)); if (Math.abs(step) < 12 || big < 0.5) continue;
      for (let h = Math.min(at(x), at(x - 1)) + 4, k = 0; h < Math.max(at(x), at(x - 1)) - 4; h += 11, k++) { const n = Math.floor(H(x, k, 93) * 997), c = x + Math.sign(step) * 5; if (rs(x) > ga(x) || n % 3 === 0) rose(c, FL - h + 4, 9 + n % 4, RS[ROSE_MIX[n % 6]], n); else if (n % 3 === 1) brain(c, FL - h + 2, 8, DOMES[n % 5]); else stag(c, FL - h + 3, 16, LV[n % 2], 2); }
    }
    for (let i = Math.floor(from / 7); i <= (from + tops.length) / 7; i++) {   // 最上面那一排：枝尖對齊實心的頂
      const x = Math.round((i + H(i, 1, 51)) * 7), h = 15 + H(i, 2, 51) * 7, lo = Math.min(at(x - 4), at(x), at(x + 4));
      if (x < x0 - 32 || x > x0 + SW + 32) continue;
      if (H(i, 4, 51) < rs(x)) { if (i % 2) continue; const q = 9 + H(i, 5, 51) * 4, v = lo <= 6 ? Math.max(edge(x - 6), edge(x + 6)) + 13 : FL - Math.min(at(x - 3), at(x + 3)) + q * 1.18; if (!bare(x, Math.round(v))) rose(x, v, q, RS[ROSE_MIX[Math.floor(H(i, 3, 51) * 6)]], i & 511); continue; }
      if (lo > 6 && H(i, 6, 51) < mixed(x, FL - lo)) { lump(x, FL - Math.min(at(x - 3), at(x + 3)) + 12, i % 2 ? 17 : 14, i & 511); continue; }
      if (lo <= 6) { const v = Math.max(edge(x - 4), edge(x + 4)) + h * 0.95; if (!bare(x, Math.round(v))) stag(x, v, h, LV[Math.floor(H(i, 3, 51) * 3)], 2); continue; }   // 沙溝邊的那一排
      stag(x, FL - lo + h * 0.82, h, noise(x, FL - 200, 70, 44) > 0.74 ? CO.green : LV[Math.floor(H(i, 3, 51) * 3)], 2);
    }
  });
}
/** 遠處的珊瑚叢：退到海水的顏色裡，游不到 */
function farField(x0: number): Sprite {
  return sprite(x0, FL - 100, SW, 104, () => {
    const ridge = (x: number): number => FL - 14 - 52 * noise(x, 0, 96, 73) - 9 * noise(x, 0, 23, 74), sea = SEA_COLORS[2];
    for (let r = 0; r < 7; r++) {
      setHaze([sea, 0.72 - r * 0.03]);
      const y = (x: number): number => Math.min(FL + 2, ridge(x) + 8 + r * 11);
      for (let x = x0; x < x0 + SW; x++) for (let v = Math.round(y(x)) - 2, c = rosy(x) > 0.5 ? RSHADE : SHADE; v < FL + 4; v++) P(x, v, c);
      for (let i = Math.floor((x0 - 24) / 8); i <= (x0 + SW + 24) / 8; i++) { const x = Math.round((i + H(i, r, 75)) * 8); if (H(i, r, 78) < rosy(x)) { if (i % 2) rose(x, y(x) + 5, 9, RS[(i & 511) % 3], i & 511); } else stag(x, y(x) + 3, 13 + H(i, r, 76) * 5, LV[Math.floor(H(i, r, 77) * 3)], 2); }
    }
    setHaze(null);
  });
}
/** 桌形珊瑚的一片：平平的、上面一粒一粒的短枝，邊緣薄、底下暗 */
function plate(x0: number, y0: number, x1: number, y1: number, p: RGB[]): void {
  for (let x = Math.round(x0); x < x1; x++) {
    const e = Math.min(x - x0, x1 - x) / 14, a = y0 + (noise(x, 0, 9, 52) - 0.5) * 2 + Math.max(0, 1 - e) * 3, b = y1 - Math.max(0, 1 - e) * 4;
    for (let y = Math.round(a); y < b; y++) P(x, y, y - a < 1 ? p[0] : y - a < 4 ? p[H(x, y, 53) > 0.45 ? 1 : 0] : b - y < 3 ? p[3] : p[2]);
    const n = Math.floor(H(x, 1, 54) * 4); for (let j = 1; j <= n; j++) P(x, a - j, p[j === n ? 0 : 1]);
  }
}
function plates(L: Landmark): Sprite {
  const x = Math.round(L.x / C), y = Math.round(L.y / C), [trunk, low, , trunk2, up] = LM_SOLID.plates.map(b => [x + b[0] / C, y + b[1] / C, x + b[2] / C, y + b[3] / C]);
  return sprite(x - 20, y - 110, L.w / C + 40, 130, () => {
    for (const b of [trunk, trunk2]) for (let j = Math.round(b[1]); j < b[3] + 3; j++) { const w = (b[2] - b[0]) / 2 - 3 + 3 * Math.abs((j - b[1]) / (b[3] - b[1]) - 0.4) * 2; for (let i = -w; i <= w; i++) P((b[0] + b[2]) / 2 + i, j, (i + noise(j, b[0], 6, 55) * 6 < -w * 0.3 ? CO.tan : CO.tan.slice(1))[j - b[1] < 8 ? 2 : 1]); }
    plate(low[0], low[1], low[2], low[3], CO.green); plate(up[0], up[1], up[2], up[3], CO.teal);
    rubble(Math.round((trunk[0] + trunk[2]) / 2), y + 2, 26, ROCKS.warm); brain(x + 24 * t, y + 3, 7, CO.tan); stag(x + 160 * t, y + 3, 15, LV[1]);
  });
}
/** 一格海床上另外長的：碰到要罰的珊瑚（比旁邊高一截）、石頭上的小東西、花園鰻的洞 */
function tuft(i: number): Sprite | null {
  const F = feature(S.seed, i), x = Math.round(F.x / C), y = Math.round(F.gy / C), h = Math.round(F.hgt / C), n = Math.floor(F.v * 9973);
  if (F.k !== 'coral' && F.k !== 'rock' && F.k !== 'flat' && F.k !== 'eels') return null;
  return sprite(x - 40, y - 80, 130, 100, () => {
    if (F.k === 'coral') { const c = x + 10; rubble(c, y + 2, 12, ROCKS.warm); if (rosy(c) > 0.5) rose(c, y + 3, Math.max(9, h * 0.8), RS[n % 4], n & 511); else if (n % 5 === 0) table(c, y + 2, 19, h - 4, CO.green); else if (n % 5 === 1) table(c, y + 2, 17, h - 4, CO.teal); else if (n % 5 === 2) stag(c, y + 2, h * 1.2, CO.green); else stag(c, y + 2, h * 1.2, LV[n % 3]); }
    else if (F.k === 'eels') for (let k = 0; k < 5; k++) for (let q = 0; q < 6; q++) P(x + k * 12.5 - 3 + q, y + 2 + k % 2, rgb('#b8a884'));
    else for (let k = 0; k < (F.k === 'rock' ? 1 : 3); k++) soft(x + 8 + k * 20, y - h + 2, 6 + k % 2 * 2, pick(n + k, SMALL));
  });
}

const TILE_MS = 8;   // 一格畫面最多花幾毫秒畫新的圖（至少畫一張）
const near = new Map<number, Sprite>(), far = new Map<number, Sprite>(), cells = new Map<number, Sprite | null>(), marks = new Map<number, [Sprite, Sprite | null] | null>();
let of = NaN;
const reset = (): void => { if (of === S.seed) return; of = S.seed; for (const m of [near, far, cells, marks]) m.clear(); };
function get<V>(m: Map<number, V>, k: number, make: (k: number) => V): V { let v = m.get(k); if (v === undefined) { if (m.size > 60) m.delete(m.keys().next().value!); m.set(k, v = make(k)); } return v; }
const markArt = (z: number): [Sprite, Sprite | null] | null => { const L = landmark(S.seed, z); return L?.type === 'plates' ? [plates(L), null] : null; };   // 其他三種就是比較高的珊瑚叢，跟著 thicket 畫
/** 要用到的這幾張（k0 到 k1）裡還沒畫的，從畫面中間往外畫，一格畫面最多花 TILE_MS：剛下水時整個畫面都還沒畫，一次畫完手機會停住快一秒 */
function fill(m: Map<number, Sprite>, k0: number, k1: number, make: (k: number) => Sprite): void {
  const mid = (k0 + k1) / 2, todo = Array.from({ length: k1 - k0 + 1 }, (_, i) => k0 + i).filter(k => !m.has(k)).sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid)), from = performance.now();
  for (const k of todo) { get(m, k, make); if (performance.now() - from > TILE_MS) return; }
}
/** 畫在礁石和沙地後面的遠景。ctx 是一格一個像素的畫布，cx、cy、w 的單位是格 */
export function drawFarField(ctx: CanvasRenderingContext2D, cx: number, cy: number, w: number): void {
  reset();
  if (S.night) ctx.filter = `brightness(${SEA_ART.night})`;
  const k0 = Math.floor(cx / SW), k1 = Math.floor((cx + w) / SW); fill(far, k0, k1, q => farField(q * SW));
  for (let k = k0; k <= k1; k++) { const s = far.get(k); if (s) ctx.drawImage(s.c, s.x - cx, s.y - cy); }
  ctx.filter = 'none';
}
/** layer 0：人和魚後面；1：人前面 */
export function drawLavender(ctx: CanvasRenderingContext2D, layer: number, cx: number, cy: number, W: number, now: number): void {
  reset(); ctx.imageSmoothingEnabled = false;
  const put = (s: Sprite | null | undefined): void => { if (s) ctx.drawImage(s.c, s.x * C - cx, s.y * C - cy, s.c.width * C, s.c.height * C); };
  const z0 = Math.floor((cx - 300) / ZONE), z1 = Math.floor((cx + W + 300) / ZONE), k0 = Math.floor(cx / C / SW), k1 = Math.floor((cx + W) / C / SW), i0 = Math.floor(cx / CELL) - 1, i1 = Math.floor((cx + W) / CELL) + 1;
  for (let z = z0; z <= z1; z++) { const a = get(marks, z, markArt); if (layer) put(a?.[1]); }
  if (layer) return;
  for (let z = z0; z <= z1; z++) put(marks.get(z)?.[0]);
  fill(near, k0, k1, q => thicket(q * SW)); for (let k = k0; k <= k1; k++) put(near.get(k));
  if (near.has(k0) && near.has(k1)) for (const k of [k1 + 1, k0 - 1, k1 + 2, k0 - 2]) if (!near.has(k)) { get(near, k, q => thicket(q * SW)); get(far, k, q => farField(q * SW)); break; }   // 快要進畫面的先畫好，每一格畫面最多一張，游的時候才不會頓一下
  for (let i = i0; i <= i1; i++) put(get(cells, i, tuft));
  for (let i = i0; i <= i1; i++) { const F = feature(S.seed, i); if (F.k === 'anem') liveAnemone(ctx, (F.x + 6.5 * T) / C, F.gy / C + 2, 13, now, cx, cy); }
}
