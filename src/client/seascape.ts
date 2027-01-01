// 海、礁石、沙地每一格是什麼顏色（規格第 2 節「海、礁石、沙地怎麼畫」）。只算顏色、不碰瀏覽器，測試和量對比的工具才能直接用。
// 每一格的顏色只看種子和它在世界的位置：從哪裡開始算都一樣，背景切成小塊各畫各的才不會有接縫。座標和長度都是「格」（1 格 = ART_CELL 像素）。
import { ART_CELL as C, CELL, OLD_PX, SHORE_MIN, SEA_ART, ROCK_ART, SAND_ART } from '../rules.js';
import { feature, floorY, gh, sandY, seaH } from '../terrain.js';

type RGB = [number, number, number];
export const rgb = (h: string): RGB => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)) as RGB;
export const blend = (a: RGB, b: RGB, t: number): RGB => [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)];   // 畫一張圖要叫幾十萬次，不用 map
const mod = (n: number, m: number): number => ((n % m) + m) % m;   // 位置和種子都可能是負的
const toCell = (px: number): number => Math.floor(px / C + 0.5);   // 這個高度的表面，最上面是第幾列格子（格子的中心在表面下才算）

/* ---------- 固定的亂數：同一格永遠一樣 ---------- */
/** 一格的雜湊，0～1 */
export function cellHash(x: number, y: number, s = 0): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 982451653) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177); n = Math.imul(n ^ (n >>> 16), 0x27d4eb2d);
  return ((n ^ (n >>> 15)) >>> 0) / 4294967296;
}
/** 平滑的起伏，0～1；size：一個起伏大約幾格 */
export function noise(x: number, y: number, size: number, s: number): number {
  const u = x / size, v = y / size, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, f = a * a * (3 - 2 * a), g = b * b * (3 - 2 * b);
  return (cellHash(i, j, s) * (1 - f) + cellHash(i + 1, j, s) * f) * (1 - g) + (cellHash(i, j + 1, s) * (1 - f) + cellHash(i + 1, j + 1, s) * f) * g;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16);
/** 網點：兩個顏色照比例混在一起時，這一格的門檻 */
export const dither = (x: number, y: number): number => BAYER[(y & 3) * 4 + (x & 3)];

/* ---------- 海水 ---------- */
const SEA_N = 10;
export const SEA_COLORS: RGB[] = Array.from({ length: SEA_N }, (_, i) => blend([70, 180, 228], [8, 44, 98], i / (SEA_N - 1)));
export const SHAFT_COLOR: RGB = [190, 235, 255];
export const FAR_COLORS: RGB[] = [rgb('#2f6ea6'), rgb('#123c70')];
let farAlpha: readonly number[] = SEA_ART.far.map(f => f.alpha);
/** 這一格是第幾階藍。deep：這一局的海有多深（像素） */
export function seaStep(x: number, y: number, deep: number): number {
  const v = Math.min(1, Math.max(0, y * C / deep)) * SEA_N, i = Math.floor(v), over = (v - i - (1 - SEA_ART.dither)) / SEA_ART.dither;
  return Math.min(SEA_N - 1, over > dither(x, y) ? i + 1 : i);
}
/** 第 k 組斜光在這一格的不透明度（0 = 沒照到） */
export function shaftAt(k: number, x: number, y: number): number {
  const B = SEA_ART.shafts[k], n = SEA_ART.shaftSteps;
  if (mod(x + Math.floor(y * SEA_ART.shaftLean) + k * 61, B.gap) >= B.w) return 0;
  return Math.max(0, Math.ceil((1 - y / SEA_ART.shaftDeep) * n) / n) * B.alpha;
}
const FAR_ROUGH = [[95, 3, 1], [17, 8, 9], [5, 9, 3]];   // 剪影的起伏：[多寬, 亂數, 多高（第一個是 SEA_ART.far 的 amp 的倍數，其餘是格）]
/** 第 k 層剪影在這一行最上面是第幾列 */
export function farTop(seed: number, k: number, x: number): number {
  const F = SEA_ART.far[k], most = F.base + F.amp + FAR_ROUGH[1][2] + FAR_ROUGH[2][2], floor = toCell(floorY(seed));
  const h = F.base + FAR_ROUGH.reduce((sum, [size, s, amp], i) => sum + (i ? amp : F.amp) * noise(i ? x : x + k * 500, 0, size, k + s), 0);
  return Math.round(floor - h * Math.min(1, (floor - SHORE_MIN / C) / most));   // 水淺的岸潛：照比例變矮，頂端才不會露出水面
}
/** 一塊海（海水、斜光、剪影），RGBA；水面以上是透明的 */
export function paintSea(seed: number, night: boolean, ox: number, oy: number, w: number, h: number): Uint8ClampedArray {
  const out = new Uint8ClampedArray(w * h * 4), dim = night ? SEA_ART.night : 1, shafts = night ? 0 : SEA_ART.shafts.length, deep = seaH(seed);
  let r = 0, g = 0, b = 0;
  const over = (c: RGB, a: number): void => { r += (c[0] - r) * a; g += (c[1] - g) * a; b += (c[2] - b) * a; };   // 一格要疊好幾層，直接改數字，不每層生一個新陣列
  for (let i = 0; i < w; i++) {
    const x = ox + i, tops = SEA_ART.far.map((_, k) => farTop(seed, k, x));
    for (let j = Math.max(0, -oy); j < h; j++) {
      const y = oy + j, q = (j * w + i) * 4, c = SEA_COLORS[seaStep(x, y, deep)];
      r = c[0]; g = c[1]; b = c[2];
      for (let k = 0; k < shafts; k++) { const a = shaftAt(k, x, y); if (a > 0) over(SHAFT_COLOR, a); }
      for (let k = 0; k < tops.length; k++) if (y >= tops[k]) over(FAR_COLORS[k], farAlpha[k]);
      out[q] = r * dim; out[q + 1] = g * dim; out[q + 2] = b * dim; out[q + 3] = 255;
    }
  }
  return out;
}
/** 水面的波浪：一條可以左右接起來的長條。top：最上面那一列在水面上幾格 */
export const WAVE = { w: 286, h: 17, top: 3 };   // 兩種波長（26、11 格）的公倍數
export function paintWaves(night: boolean): Uint8ClampedArray {
  const out = new Uint8ClampedArray(WAVE.w * WAVE.h * 4), dim = night ? SEA_ART.night : 1;
  for (let x = 0; x < WAVE.w; x++) {
    const up = Math.round(1.5 * Math.sin(x * 2 * Math.PI / 26) + 0.9 * Math.sin(x * 2 * Math.PI / 11 + 1));
    for (let j = 0; j < WAVE.h; j++) {
      const Y = j - WAVE.top, y = Y - up;   // y：從這一行的浪頂往下算
      let c = '', a = 1;
      if (y >= 0 && Y < 0) c = '#5fc4e6';
      if (y === 0 && up <= 0 || y === 1 && up <= -2) c = '#ffffff';
      else if (y === 0 || y === 1) c = '#a9ecfb';
      else if (y >= 2 && y < 5) { c = '#6fd0ee'; a = 0.75; }
      else if (y >= 5 && y < 9) { c = '#5cc3e8'; a = 0.45; }
      if (Y === 7 && noise(x, Y, 7, 3) > 0.62) { c = '#d2f6ff'; a = 0.8; }   // 水面下兩排短短的反光
      if (Y === 12 && noise(x, Y, 9, 4) > 0.68) { c = '#a5e6fa'; a = 0.6; }
      if (!c) continue;
      const q = (j * WAVE.w + x) * 4, v = rgb(c);
      out[q] = v[0] * dim; out[q + 1] = v[1] * dim; out[q + 2] = v[2] * dim; out[q + 3] = a * 255;
    }
  }
  return out;
}

/* ---------- 岩石和沙地：先算成調色盤的編號 ---------- */
const ROCK = ['#b0a094', '#83757b', '#695d6f', '#574f66', '#494661', '#3a3b57'];    // 礁石：頂上的亮邊、受光面、中間、暗面、更暗、縫
const STONE = ['#98a9bb', '#6f8199', '#5e6d87', '#525f7b', '#46526e', '#3b4760'];   // 石塊、平石
const SAND = ['#fff0c4', '#ecd39b', '#d8bb80', '#cdae75', '#c6a66e', '#c09f68', '#a38458', '#f3e0ae', '#dfc68c'];
/** 編號 → 顏色；0 是透明 */
export const GROUND_COLORS: RGB[] = [[0, 0, 0], ...[...ROCK, ...STONE, ...SAND].map(rgb)];
/** 岩石、石塊、沙地各從第幾號開始、有幾個顏色 */
export const GROUND_PART = { rock: [1, ROCK.length], stone: [1 + ROCK.length, STONE.length], sand: [1 + ROCK.length + STONE.length, SAND.length] } as const;
const PLAIN = { sea: [...SEA_COLORS], sand: SAND.map(rgb), far: farAlpha };
/** 由淺到深的幾個顏色平均分成 SEA_N 階 */
const ramp = (...stops: string[]): RGB[] => { const s = stops.map(rgb); return PLAIN.sea.map((_, i) => { const u = i / (SEA_N - 1) * (s.length - 1), k = Math.min(s.length - 2, Math.floor(u)); return blend(s[k], s[k + 1], u - k); }); };
const WHITE_SAND = ['#ffffff', '#f7efda', '#e9ddc0', '#dfd2b2', '#d6c8a6', '#cfc09c', '#b8a884', '#fbf3df', '#ece0c4'].map(rgb);   // 珊瑚磨成的白沙
/** 每個潛點的海水、沙、遠方剪影的濃淡：石朗是很清的淺藍（規格 3b「綠島石朗」），八代灣比較藍、一樣清（規格 3a「蘭嶼八代灣沈船」） */
const PALETTES = {
  plain: PLAIN,
  shilang: { sea: ramp('#58cdea', '#2f9fd8', '#1c70b4', '#0f4685'), sand: WHITE_SAND, far: [0.16, 0.12] },
  lavender: { sea: ramp('#7fe4ec', '#4cc6e0', '#2b93c6', '#1a65a0'), sand: WHITE_SAND, far: [0.14, 0] },   // 淺而清的藍綠色（遠處的珊瑚在 lavender.ts 畫）
  netcage: { sea: ramp('#5accec', '#2f9bd8', '#1b72b8', '#115093', '#0b3a74'), sand: WHITE_SAND, far: [0.17, 0.13] },
  badai: { sea: ramp('#4cb8ec', '#2787d2', '#175fac', '#0e4186', '#0a3068', '#08264f'), sand: WHITE_SAND, far: [0.16, 0.1] },
};
/** 換一局時叫一次：海和沙地換成那個潛點的顏色 */
export function setPalette(site: keyof typeof PALETTES): void {
  const p = PALETTES[site];
  p.sea.forEach((c, i) => { SEA_COLORS[i] = c; }); p.sand.forEach((c, i) => { GROUND_COLORS[GROUND_PART.sand[0] + i] = c; }); farAlpha = p.far;
}
const S0 = GROUND_PART.sand[0], [EDGE, LIGHT, BASE, MID, DEEP, RIPPLE, GRAIN, DRY, DRY_RIPPLE] = SAND.map((_, i) => S0 + i);

const UNDER = 4;   // 岩石往沙地底下多畫幾格，沙蓋上去才不會露出縫
const PAD = ROCK_ART.deep + ROCK_ART.ragged + 4;   // 算「離表面多遠」時四周要多看幾格：超過這麼遠的顏色都一樣，不用再看
/** 一團岩石每一行從第幾列到第幾列（不含）；空的那一行 top = bot */
interface Mass { top: Int32Array; bot: Int32Array }

/** 沙面每一行在第幾列 */
export const sandTop = (seed: number, x: number): number => toCell(sandY(seed, (x + 0.5) * C));
/** 礁石（一根一根的）：照 terrain.ts 的實心範圍 */
export function reefMass(seed: number, ox: number, n: number): Mass {
  const top = new Int32Array(n), bot = new Int32Array(n);
  for (let i = 0; i < n; i++) {
    const px = (ox + i + 0.5) * C, high = gh(seed, px);
    bot[i] = sandTop(seed, ox + i) + UNDER; top[i] = high > 0 ? toCell(sandY(seed, px) - high) : bot[i];
  }
  return { top, bot };
}
const STONE_BOX = { rock: [-1 * OLD_PX, 13 * OLD_PX], flat: [-2 * OLD_PX, 28 * OLD_PX] };   // 石塊、平石實心的左右邊（像素，從 feature 的 x 算；同 terrain.ts 的 rockAt）
/** 石塊和平石 */
export function stoneMass(seed: number, ox: number, n: number): Mass {
  const top = new Int32Array(n), bot = new Int32Array(n);
  for (let i = 0; i < n; i++) top[i] = bot[i] = sandTop(seed, ox + i) + UNDER;
  for (let k = Math.floor(ox * C / CELL) - 1; k <= Math.floor((ox + n) * C / CELL); k++) {
    const F = feature(seed, k);
    if (F.k !== 'rock' && F.k !== 'flat') continue;
    const [l, r] = STONE_BOX[F.k];
    for (let i = 0; i < n; i++) {
      const px = (ox + i + 0.5) * C;
      if (px < F.x + l || px > F.x + r) continue;
      top[i] = toCell(F.gy - F.hgt); bot[i] = Math.max(toCell(F.gy), toCell(sandY(seed, px) - gh(seed, px))) + UNDER;   // 底下的礁石比較低的地方也是實心的：石頭畫到碰到礁石為止
    }
  }
  return { top, bot };
}
const ROUND = [1, 2, 2, 2, 1];   // 磨圓轉角用的圓（半徑 2 格），每一行往上幾格
/** 把凸出來的直角磨圓：放不進一個小圓的角去掉 */
function rounded(m: Mass): Int32Array {
  const n = m.top.length, at = (a: Int32Array, i: number): number => a[Math.min(n - 1, Math.max(0, i))], inner = new Int32Array(n), out = new Int32Array(n);
  for (let i = 0; i < n; i++) inner[i] = Math.max(...ROUND.map((r, k) => at(m.top, i + k - 2) + r));
  for (let i = 0; i < n; i++) out[i] = Math.min(m.bot[i], ...ROUND.map((r, k) => at(inner, i + k - 2) - r));
  return out;
}
/** 哪些格子是岩石：實心範圍（轉角磨圓）加上最多 bump 格的凹凸。範圍是 [ox, ox + w) × [oy, oy + h)，m 的行要跟它對齊 */
export function rockMask(m: Mass, seed: number, ox: number, oy: number, w: number, h: number): Uint8Array {
  const out = new Uint8Array(w * h), smooth = rounded(m), B = ROCK_ART.bump, s1 = mod(seed, 97), s2 = mod(seed, 89) + 5;
  const shift = (x: number, y: number, size: number, s: number): number => Math.min(B, Math.max(-B, Math.round((noise(x, y, size, s) - 0.5) * (2 * B + 1))));
  for (let i = 0; i < w; i++) {
    let high = Infinity, low = -Infinity;   // 附近幾行最高、最低的表面：離表面夠遠的格子不用算凹凸
    for (let k = Math.max(0, i - B); k <= Math.min(w - 1, i + B); k++) { if (m.top[k] < m.bot[k]) high = Math.min(high, m.top[k]); low = Math.max(low, m.bot[k]); }
    for (let j = Math.max(0, high - B - oy); j < Math.min(h, low + B - oy); j++) {
      const y = oy + j;
      if (y >= smooth[i] && y < m.bot[i]) { out[j * w + i] = 1; continue; }
      const k = Math.min(w - 1, Math.max(0, i + shift(ox + i, y, 7, s1))), v = y + shift(ox + i, y, 6, s2);
      if (v >= m.top[k] && v < m.bot[k]) out[j * w + i] = 2;   // 多出來的凹凸
    }
  }
  for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {   // 孤單的一格看起來像雜點，拿掉
    const q = j * w + i;
    if (out[q] === 2 && +!!out[q - 1] + +!!out[q + 1] + +!!out[q - w] + +!!out[q + w] < 2) out[q] = 0;
  }
  return out;
}
/** 每一格離最近的「不是岩石」幾格（斜的也算 1）；範圍外當成岩石 */
export function depthIn(mask: Uint8Array, w: number, h: number): Uint8Array {
  const d = new Uint8Array(w * h), at = (i: number, j: number): number => i < 0 || j < 0 || i >= w || j >= h ? 254 : d[j * w + i];
  for (let q = 0; q < d.length; q++) d[q] = mask[q] ? 254 : 0;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (d[j * w + i]) d[j * w + i] = 1 + Math.min(253, at(i - 1, j), at(i - 1, j - 1), at(i, j - 1), at(i + 1, j - 1));
  for (let j = h - 1; j >= 0; j--) for (let i = w - 1; i >= 0; i--) if (d[j * w + i]) d[j * w + i] = Math.min(d[j * w + i], 1 + Math.min(253, at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), at(i - 1, j + 1)));
  return d;
}
/** 一塊一塊的石頭：離塊和塊之間的縫多遠、多朝光（左上）、是哪一塊（0～1）。每一塊的中心照格子排、再各自偏一點 */
function blockAt(x: number, y: number, s: number): [gap: number, light: number, id: number] {
  const [bw, bh] = ROCK_ART.block, gx = Math.floor(x / bw), gy = Math.floor(y / bh), flat = (bw / bh) ** 0.85;
  let best = 1e9, second = 1e9, dx = 0, dy = 0, bi = 0, bj = 0;
  for (let i = gx - 1; i <= gx + 1; i++) for (let j = gy - 1; j <= gy + 1; j++) {
    const ex = (x - (i + 0.5 + (cellHash(i, j, s) - 0.5) * 0.75 + mod(j, 2) * 0.4) * bw) / flat, ey = y - (j + 0.5 + (cellHash(i, j, s + 1) - 0.5) * 0.6) * bh, d = Math.sqrt(ex * ex + ey * ey);
    if (d < best) { second = best; best = d; dx = ex; dy = ey; bi = i; bj = j; } else if (d < second) second = d;
  }
  return [second - best, (-0.45 * dx - 0.9 * dy) / (bh * 0.5), cellHash(bi, bj, s + 2)];
}
/** 這一格岩石是第幾階（0 最亮～5 最暗）。e：離表面幾格；down：上面連著幾格岩石 */
export function rockTone(x: number, y: number, seed: number, e: number, down: number): number {
  if (down <= 2) return down - 1;
  const [gap, light, id] = blockAt(x + Math.round((noise(x, y, 13, 3) - 0.5) * 9), y + Math.round((noise(x, y, 11, 4) - 0.5) * 7), mod(seed, 50));
  const inside = e + Math.round((noise(x, y, 9, 12) - 0.5) * 2 * ROCK_ART.ragged);
  let t: number;
  if (inside > ROCK_ART.deep) t = gap < 1.1 ? 5 : light > 0.55 ? 3 : 4;   // 裡面：暗而平
  else {
    t = gap < 1.1 || (gap < 2.2 && light < -0.1) ? 4 : light > 0.62 ? 1 : light > -0.15 ? 2 : 3;
    if (id > 0.7 && t > 1 && t < 4) t++;   // 有幾塊天生比較暗，整片才不會太整齊
    if (inside > ROCK_ART.mid && t < 3) t++;
  }
  return e <= 2 && down > 3 ? Math.min(5, t + 1) : t;   // 側邊收暗
}
/** 沙灘上乾沙和濕沙在這一行的第幾列交界（0 = 水面）：上面是乾的、下面是濕的。要一格一格比高度，不能整行一起決定：沙面比水面高的那一行，底下還是濕的 */
export const dryLine = (x: number): number => Math.round((noise(x, 0, SAND_ART.dryEdge.wave, 21) * 2 - 1) * SAND_ART.dryEdge.rise);
/** 沙地的一行。dry：乾沙（比水面高的那一層）。回傳「沙面下 d 格是什麼顏色」 */
function sandColumn(x: number, dry: boolean): (y: number, d: number) => number {
  const bend = noise(x, 0, 30, 2) * 7 + x * 0.03, deep = SAND_ART.deep + noise(x, 0, 17, 6) * 9;   // 波紋在這一行偏多少、深色從哪裡開始
  return (y, d) => {
    if (d < 3) return d < 1 ? EDGE : LIGHT;
    if (d === 3 && x % 3) return LIGHT;
    if (d > 5) { const h = cellHash(x, y, 77), few = d > SAND_ART.deep ? 0.004 : 0.007; if (h > 1 - few) return GRAIN; if (h < few) return EDGE; }
    const most = 0.5 + Math.max(d - SAND_ART.mid, 0) * 0.008;   // 越深波紋越少；到 1 以上就完全沒有了
    if (dry ? d > 6 : d > 4 && most < 1) {
      const patch = noise(x, d * 3, 13, 8), wave = Math.sin(d ** 0.82 * 1.35 + bend);   // 波紋順著沙面走，一片一片的
      if (dry) return patch > 0.72 && wave < -0.8 ? DRY_RIPPLE : DRY;
      if (patch > most) { if (wave > 0.8) return LIGHT; if (wave < -0.72) return RIPPLE; }
    } else if (dry) return DRY;
    return d > deep ? DEEP : d > SAND_ART.mid || (d === SAND_ART.mid && !(x & 1)) ? MID : BASE;
  };
}
/** 一塊地面（礁石、石塊、沙地），每一格是 GROUND_COLORS 的編號，0 = 沒有東西。整塊都沒有東西就回傳 null */
export function paintGround(seed: number, ox: number, oy: number, w: number, h: number): Uint8Array | null {
  const pw = w + 2 * PAD, ph = h + 2 * PAD, px = ox - PAD, py = oy - PAD, reef = reefMass(seed, px, pw), stone = stoneMass(seed, px, pw);
  const out = new Uint8Array(w * h);
  let any = false;
  for (const [m, first, s] of [[reef, GROUND_PART.rock[0], seed], [stone, GROUND_PART.stone[0], seed + 3]] as const) {
    let high = Infinity, low = -Infinity;
    for (let i = 0; i < pw; i++) if (m.top[i] < m.bot[i]) { high = Math.min(high, m.top[i]); low = Math.max(low, m.bot[i]); }
    if (high - ROCK_ART.bump >= oy + h || low + ROCK_ART.bump <= oy) continue;   // 這一塊全在岩石上面或下面
    const mask = rockMask(m, s, px, py, pw, ph), depth = depthIn(mask, pw, ph);
    for (let i = 0; i < w; i++) {
      const sand = sandTop(seed, ox + i) - py;   // 沙面以下的等一下會被沙蓋住，不用算
      let down = 0;
      for (let j = 0; j < Math.min(PAD + h, sand); j++) {
        const q = j * pw + i + PAD;
        down = mask[q] ? down + 1 : 0;
        if (down && j >= PAD) { out[(j - PAD) * w + i] = first + rockTone(ox + i, py + j, s, depth[q], down); any = true; }
      }
    }
  }
  for (let i = 0; i < w; i++) {
    const x = ox + i, top = sandTop(seed, x), wet = sandColumn(x, false), dry = sandColumn(x, true), edge = top < 0 ? dryLine(x) : top;
    for (let j = Math.max(0, top - oy); j < h; j++) { const y = oy + j; out[j * w + i] = (y < edge ? dry : wet)(y, y - top); any = true; }
  }
  return any ? out : null;
}
