// 落水的衝擊（規格 8.4「落水的衝擊」）：一次落水只算一個衝量，水花、水面的波（之後還有水下的推力、小魚受驚）都從它和落下的高度來。
// 純函式，房主和加入的人共用：事件只送「誰、怎麼落」，每個人自己算出同一個水花。
import { GRAVITY, WATER_RHO, SPLASH_C, SPLASH_ANGLE, SIDE_ADDED, RAY_AREA, CAVITY, CAVITY_DRAG, BUBBLE_RISE, CREATURE_PXM, PXM, WAVE_STEEP, WAVE_SHOAL, WAVE_SEEN } from '../rules.js';
import { Species } from '../species.js';
import { Landing } from '../impacts.js';
import { GEvent } from './types.js';

/** 一次落水的物理量（公尺、公斤、秒） */
export interface Hit {
  mass: number;      // 落下的那部分身體多重
  top: number;       // 身體（倒下的是頂端）離水面最高多少
  speed: number;     // 碰到水面時多快
  radius: number;    // 接觸面積換成等面積的圓，半徑多少
  impulse: number;   // 傳給水的衝量（N·s）
}
/** 水花：最高多少、一開始炸開的範圍的一半、最遠的水珠離中心多遠、從噴起到落完幾秒；plume：氣泡被帶到水面下多深、rise：每秒往上浮多少 */
export interface Splash { high: number; half: number; reach: number; dur: number; plume: number; rise: number }

/** 長橢球往長軸方向動時的附加質量（佔排開的水的比例；f：長寬比）。Lamb 的公式 */
function endOnAdded(f: number): number {
  const e = Math.sqrt(1 - 1 / (f * f)), a = 2 * (1 - e * e) / e ** 3 * (Math.log((1 + e) / (1 - e)) / 2 - e);
  return a / (2 - a);
}
/** 牠的這個樣子的身長、體重、身體最粗處：體重照身長的立方、粗細照身長放大縮小 */
export function bodyOf(s: Species, form: number): { len: number; mass: number; girth: number } {
  const B = s.impact!, k = (s.looks[form] ?? s.looks[0]).w / s.looks[0].w, len = B.len * k, mass = B.mass * k ** 3;
  return { len, mass, girth: B.girth ? B.girth * k : Math.sqrt(6 * mass / (Math.PI * WATER_RHO * len)) };   // 沒量過的：當成跟水一樣重的紡錘形，由體重和身長算
}
/** 離水面最高多少。power：這一次跳得多高（這條路線的高度是全力跳的幾成，surfacing.ts 起跳時算的） */
const topOf = (L: Landing, len: number, power: number): number => power * ('vz' in L ? L.vz ** 2 / (2 * GRAVITY) : L.emerge * len * Math.sin(L.pitch * Math.PI / 180));

export function hitOf(s: Species, form: number, landing: number, power = 1): Hit {
  const L = s.impact!.landings[landing], { len, mass: M, girth } = bodyOf(s, form), out = 'emerge' in L ? L.emerge * power : 1;   // out：身體有幾成在水面上
  const top = topOf(L, len, power), drop = out < 1 ? top / 2 : top, mass = M * out, speed = Math.sqrt(2 * GRAVITY * drop);   // 倒下的：頂端落下 top，整段平均是一半
  const area = L.entry === 'side' ? Math.PI / 4 * out * len * girth : L.entry === 'flat' ? RAY_AREA * len * len : Math.PI / 4 * girth * girth, radius = Math.sqrt(area / Math.PI);
  const disc = 4 / 3 * WATER_RHO * radius ** 3, ca = L.entry === 'head' ? endOnAdded(len / girth) : 0;
  const share = L.entry === 'side' ? SIDE_ADDED : L.entry === 'flat' ? disc / (M + disc) : ca / (1 + ca);   // 附加質量 ÷（質量＋附加質量）：身體的動量有多少一下子傳給水
  return { mass, top, speed, radius, impulse: share * mass * speed };
}

/** 這次的水花（公尺、秒）。leaving：出水的那一個（尖的那一頭先破水，水是被帶上去、不是被砸開，所以每一種都照頭先入水算） */
export function splashOf(s: Species, form: number, landing: number, power = 1, leaving = false): Splash {
  const L = s.impact!.landings[landing], { len, girth } = bodyOf(s, form), entry = leaving ? 'head' : L.entry;
  const high = SPLASH_C[entry] * topOf(L, len, power);
  const half = (entry === 'head' ? girth : 'emerge' in L ? L.emerge * power * len : len) / 2;
  const hit = hitOf(s, form, landing, power), wide = (entry === 'side' ? girth : 2 * hit.radius) * Math.sqrt(CAVITY_DRAG[entry]);
  const plume = leaving ? 0 : CAVITY * hit.speed * Math.sqrt(wide / GRAVITY);   // 出水的不會把空氣帶下去
  return { high, half, reach: half + 4 * high / Math.tan(SPLASH_ANGLE * Math.PI / 180), dur: 2 * Math.sqrt(2 * high / GRAVITY), plume, rise: BUBBLE_RISE };
}

/** 水花的事件：誰（物種的索引、哪個樣子）、怎麼落（landings 的索引）、力道（%）；出水的多一個 1 */
export const splashEvent = (x: number, sp: number, form: number, landing: number, power: number, leaving: boolean): GEvent =>
  ['s', 0, Math.round(x), 0, sp, form, landing, Math.round(power * 100), ...(leaving ? [1] : [])];
/** 從事件算出水花，換成畫面的像素（生物的尺）。dur 還是秒 */
export function splashFrom(e: GEvent, species: Species[]): Splash {
  const k = splashOf(species[+e[4]], +e[5], +e[6], +e[7] / 100, !!e[8]);
  return { high: k.high * CREATURE_PXM, half: k.half * CREATURE_PXM, reach: k.reach * CREATURE_PXM, dur: k.dur, plume: k.plume * CREATURE_PXM, rise: k.rise * CREATURE_PXM };
}

/* ---------- 水面的波（規格 8.4「水面的波」） ----------
 * 除以接觸半徑 a 之後，每一種的波都是同一個函式 E(R, T)：R = 離落點多遠 ÷ a，T = 落水後幾秒 × √(g ÷ a)。近處先算成一張表，遠處用近似的公式 */
const TABLE = { dR: 0.125, nR: 129, dT: 0.25, nT: 289 }, FAR = (TABLE.nR - 1) * TABLE.dR;   // 表到 R = 16、T = 72（R ≤ 16 的地方，T = 72 之後都已經平靜了）
const PEAK_K = Math.sqrt(3);   // 遠處最高的那一段波的波數（× a）
/** J₀：用它的積分式算，等分取平均就很準（x 到 100 都夠） */
function bessel0(x: number): number { let sum = 0; const n = 40; for (let i = 0; i < n; i++) sum += Math.cos(x * Math.sin(Math.PI * (i + 0.5) / (2 * n))); return sum / n; }
function makeTable(): Float32Array {
  const { dR, nR, dT, nT } = TABLE, ds = 0.025, n = 100, out = new Float32Array(nR * nT);   // 波數 κ = s²：換成 s 積分，κ 接近 0 的地方才不會抖得太快
  const sines = Float64Array.from({ length: n * nT }, (_, q) => Math.sin((q % n) * ds * Math.floor(q / n) * dT));
  for (let i = 0; i < nR; i++) {
    const w = Array.from({ length: n }, (_, j) => { const s = j * ds; return -2 * s ** 4 * Math.exp(-(s ** 4) / 4) * bessel0(s * s * i * dR) * ds; });
    for (let k = 0; k < nT; k++) { let sum = 0; for (let j = 1; j < n; j++) sum += w[j] * sines[k * n + j]; out[i * nT + k] = sum; }
  }
  return out;
}
const table = makeTable();
function unitWave(R: number, T: number): number {
  const { dR, nT, dT } = TABLE;
  if (R >= FAR) { const K = T * T / (4 * R * R); return K > 8 ? 0 : -Math.SQRT2 * K ** 1.5 * Math.exp(-K * K / 4) / R * Math.sin(T * T / (4 * R)); }
  const u = R / dR, v = T / dT, i = Math.floor(u), k = Math.floor(v), a = u - i, b = v - k, q = i * nT + k;
  if (k >= nT - 1) return 0;
  return (table[q] * (1 - b) + table[q + 1] * b) * (1 - a) + (table[q + nT] * (1 - b) + table[q + nT + 1] * b) * a;
}
/** 一次落水的波。a：接觸半徑（公尺）；size：E = 1 時水面高多少（公尺）；most：水面最多離平常多高（公尺，再高就碎了）；life：幾秒後整圈都看不出來 */
export interface Wave { a: number; size: number; most: number; life: number }
export function waveOf(s: Species, form: number, landing: number, power = 1): Wave {
  const { radius: a, impulse } = hitOf(s, form, landing, power), size = impulse / (2 * Math.PI * WATER_RHO * Math.sqrt(GRAVITY) * a ** 2.5);
  const top = 8 * Math.SQRT2 / Math.E;   // 遠處近似式在時間 T 整圈最高的地方是 top ÷ T（在 κ = 2）
  return { a, size, most: WAVE_STEEP / 2 * 2 * Math.PI * a / PEAK_K, life: Math.min(size, WAVE_STEEP * Math.PI * a / PEAK_K) < WAVE_SEEN ? 0 : top * size / WAVE_SEEN * Math.sqrt(a / GRAVITY) };
}
/** 離落點 r 公尺、落水後 t 秒，水面比平常高幾公尺（負的是低） */
export const waveHeight = (w: Wave, r: number, t: number): number => {
  const h = t <= 0 ? 0 : w.size * unitWave(r / w.a, t * Math.sqrt(GRAVITY / w.a));
  return Math.max(-w.most, Math.min(w.most, h));
};
/** 正在傳的一圈波：落點（像素）、幾秒前落水 */
export interface Ripple { x: number; age: number; k: Wave }
/** 世界的 x（像素）這裡，水面比平常高幾公尺：每一次落水的加起來。depth：這裡水深幾公尺，越淺波越小，到水邊是 0。離落點多遠用海的尺 */
export function surfaceAt(all: Ripple[], x: number, depth: number): number {
  let sum = 0;
  for (const w of all) sum += waveHeight(w.k, Math.abs(x - w.x) / PXM, w.age);
  const most = WAVE_SHOAL / 2 * Math.max(0, depth);
  return Math.max(-most, Math.min(most, sum));
}
/** 從水花的事件算出波；出水的那一個沒有波 */
export const waveFrom = (e: GEvent, species: Species[]): Wave | null => e.length < 8 || e[8] ? null : waveOf(species[+e[4]], +e[5], +e[6], +e[7] / 100);
