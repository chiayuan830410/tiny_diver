// 落水的衝擊（規格 8.4「落水的衝擊」）：一次落水只算一個衝量，水花、水面的波、水下的推力、小魚受驚都從它和落下的高度來。
// 一次落水的所有長度（離落點多遠、多深、波多高、帶開多遠）都用生物的尺，換像素只有 CREATURE_PXM 這一個數字。
// 純函式，房主和加入的人共用：事件只送「誰、怎麼落」，每個人自己算出同一個水花。
import { GRAVITY, WATER_RHO, SPLASH_C, SPLASH_ANGLE, SIDE_ADDED, RAY_AREA, CAVITY, CAVITY_DRAG, BUBBLE_RISE, CREATURE_PXM, WAVE_STEEP, WAVE_SHOAL, WAVE_SEEN, PUSH_SEEN, OFF_CENTRE, SINK_DT, STARTLE_ACC, STARTLE_MIN_T, RAY_CHORD, FLOAT_FADE, BREATH_TOP, BREATH_OUT } from '../rules.js';
import { Species } from '../species.js';
import { clamp } from '../util.js';
import { Landing } from '../impacts.js';
import { GEvent } from './types.js';

/** 一次落水的物理量（公尺、公斤、秒） */
export interface Hit {
  mass: number;      // 落下的那部分身體多重
  top: number;       // 身體（倒下的是頂端）離水面最高多少
  speed: number;     // 碰到水面時多快
  radius: number;    // 接觸面積換成等面積的圓，半徑多少
  impulse: number;   // 傳給水的衝量（N·s）
  tau: number;       // 拍下去那一下多久（秒）：身體的粗細 ÷ 速度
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
  const tau = Math.max(STARTLE_MIN_T, (L.entry === 'flat' ? RAY_CHORD * len : girth) / speed);
  return { mass, top, speed, radius, impulse: share * mass * speed, tau };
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
/** 世界的 x 這裡，水面比平常高幾像素（負的是低）：每一次落水的加起來。floor：水面到海底幾像素，越淺波越小，到水邊是 0 */
export function surfaceAt(all: Ripple[], x: number, floor: number): number {
  let sum = 0;
  for (const w of all) sum += waveHeight(w.k, Math.abs(x - w.x) / CREATURE_PXM, w.age);
  const most = WAVE_SHOAL / 2 * Math.max(0, floor);
  return Math.max(-most, Math.min(most, sum * CREATURE_PXM));
}
/** 從水花的事件算出波；出水的那一個沒有波 */
export const waveFrom = (e: GEvent, species: Species[]): Wave | null => e.length < 8 || e[8] ? null : waveOf(species[+e[4]], +e[5], +e[6], +e[7] / 100);

/* ---------- 水下的推力（規格 8.4「水下的推力」） ----------
 * 跟水面的波是同一個解：水裡的每一點被帶著走多遠，也是除以接觸半徑之後大家同一張表。表記的是「落水後一共被帶開多遠」，不是速度：
 * 走一步就是兩個時間相減，所以一拍 33 毫秒的房主和一幀 16 毫秒的加入的人加起來一樣，水回到原位時人也回到原位 */
const DRIFT = { dR: 0.25, nR: 65, z0: 0.9, grow: 1.12, nZ: 25, dT: 0.25, nT: 289 };   // 到 R = 16、深度 Z ≈ 12.8、T = 72；深度越深隔得越開（每一層離上一層多 12%）
const depthOf = (j: number): number => DRIFT.z0 * (DRIFT.grow ** j - 1), DEEPEST = depthOf(DRIFT.nZ - 1);
function makeDrift(): Float32Array {
  const { dR, nR, nZ, dT, nT } = DRIFT, ds = 0.05, n = 48, out = new Float32Array(nR * nZ * nT * 2), J = 40;
  const sines = Float64Array.from({ length: n * nT }, (_, q) => Math.sin((q % n) * ds * Math.floor(q / n) * dT));
  for (let i = 0; i < nR; i++) {
    const w = Array.from({ length: n }, (_, m) => {
      const x = (m * ds) ** 2 * i * dR; let j0 = 0, j1 = 0;
      for (let q = 0; q < J; q++) { const a = Math.PI * (q + 0.5) / J; j0 += Math.cos(x * Math.sin(a)); j1 += Math.cos(a - x * Math.sin(a)); }   // J₀、J₁ 的積分式
      return [j0 / J, j1 / J];
    });
    for (let j = 0; j < nZ; j++) {
      const z = depthOf(j), down = new Float64Array(n), side = new Float64Array(n), most = Math.min(n, Math.ceil(4 / Math.sqrt(z + 0.01) / ds));   // 深的地方短的波傳不到，不用加
      const last = Math.min(nT, Math.ceil(Math.max(2 * (i * dR + 2) * 2.4, 8 * Math.sqrt(z + 1)) / dT));   // 比這晚的，這裡的水已經平靜了
      for (let m = 1; m < most; m++) { const s = m * ds, g = 2 * s ** 4 * Math.exp(-(s ** 4) / 4 - s * s * z) * ds; down[m] = g * w[m][0]; side[m] = g * w[m][1]; }
      for (let k = 1; k < last; k++) {
        let a = 0, b = 0;
        for (let m = 1; m < most; m++) { const q = sines[k * n + m]; a += side[m] * q; b += down[m] * q; }
        const at = ((i * nZ + j) * nT + k) * 2; out[at] = a; out[at + 1] = b;
      }
    }
  }
  return out;
}
const drifts = makeDrift();
/** 一次落水怎麼推水。a：接觸半徑（公尺）；size：表上的 1 是幾公尺；reach、life：離落點幾公尺以外、落水幾秒以後，被帶開的不到 PUSH_SEEN，不用算；startle：小魚在幾公尺內會受驚 */
export interface Push { a: number; size: number; reach: number; life: number; startle: number }
export function pushOf(s: Species, form: number, landing: number, power = 1): Push {
  const { a, size } = waveOf(s, form, landing, power), { impulse, tau } = hitOf(s, form, landing, power), k = size / PUSH_SEEN, far = (DRIFT.nR - 1) * DRIFT.dR;
  return {
    a, size, reach: a * Math.min(far, 1.52 * k), life: Math.sqrt(a / GRAVITY) * Math.min((DRIFT.nT - 1) * DRIFT.dT, 8 * Math.SQRT2 / Math.E * k),   // 遠處最高 1.52 ÷ R、整圈最高 4.16 ÷ T（跟水面的波同一個近似）
    startle: Math.cbrt(impulse / (Math.PI * WATER_RHO * STARTLE_ACC * tau)),
  };
}
/** 離落點往右 x 公尺、水面下 depth 公尺的水，落水 t 秒後一共被帶開 [往右, 往下] 幾公尺 */
export function driftAt(k: Push, x: number, depth: number, t: number): [number, number] {
  const r = Math.abs(x), { dR, nR, nZ, nT, dT, z0, grow } = DRIFT;
  if (t <= 0 || t >= k.life || r >= k.reach || depth >= DEEPEST * k.a) return [0, 0];
  const u = r / k.a / dR, z = Math.max(0, depth) / k.a, i = Math.min(nR - 2, Math.floor(u)), j = Math.min(nZ - 2, Math.floor(Math.log(z / z0 + 1) / Math.log(grow)));
  const v = t * Math.sqrt(GRAVITY / k.a) / dT, m = Math.min(nT - 2, Math.floor(v)), fr = u - i, fz = (z - depthOf(j)) / (depthOf(j + 1) - depthOf(j)), ft = v - m;
  let out = 0, down = 0;
  for (let c = 0; c < 4; c++) {
    const w = (c & 1 ? fr : 1 - fr) * (c & 2 ? fz : 1 - fz), q = (((i + (c & 1)) * nZ + j + (c >> 1)) * nT + m) * 2;
    out += w * (drifts[q] * (1 - ft) + drifts[q + 2] * ft); down += w * (drifts[q + 1] * (1 - ft) + drifts[q + 3] * ft);
  }
  return [Math.sign(x) * out * k.size, down * k.size];
}
/** 那裡的水那一刻的流速 [往右, 往下]（公尺/秒） */
export function flowAt(k: Push, x: number, depth: number, t: number): [number, number] {
  if (t <= 0) return [0, 0];
  const step = DRIFT.dT * Math.sqrt(k.a / GRAVITY), t0 = Math.floor(t / step) * step, a = driftAt(k, x, depth, t0), b = driftAt(k, x, depth, t0 + step);
  return [(b[0] - a[0]) / step, (b[1] - a[1]) / step];
}

/* ---------- 身體沉下去帶動的水（規格 8.4「身體沉下去帶動的水」） ----------
 * 身體在水裡動，前面的水要讓開、後面的水要補上。這裡只看畫出來的身體在哪、這一刻往哪動多少，水被帶走的距離跟身體動的距離是固定的比例 */
/** 把身體當成細長的橢球：a 半長、b 半粗、c 焦點離中間多遠（公尺）；side、along：橫著動、順著動時流速的係數（Lamb 的解） */
export interface Hull { a: number; b: number; c: number; side: number; along: number }
/** 橢球座標 z（1／離心率 是身體表面，越大越遠）的兩個函式和它們的斜率：橫著動、順著動 */
const across = (z: number): [number, number] => [Math.log((z + 1) / (z - 1)) / 2 - z / (z * z - 1), 2 / (z * z - 1) ** 2];
const endways = (z: number): [number, number] => [Math.log((z + 1) / (z - 1)) / 2 - 1 / z, -1 / (z * z * (z * z - 1))];
const ROUND = 1.02;   // 圓球當成長一點點的橢球算（真的圓球，焦點疊在一起沒辦法除）
export function hullOf(s: Species, form: number, landing: number): Hull {
  const { len, mass, girth } = bodyOf(s, form), flat = s.impact!.landings[landing].entry === 'flat';
  const ball = Math.cbrt((8 / 3 * hitOf(s, form, landing).radius ** 3 + mass / WATER_RHO) / (2 * Math.PI));   // 魟的體盤平平往下：換成推開一樣多水的圓球（圓盤的附加質量 8/3·ρa³）
  const b = flat ? ball : girth / 2, a = flat ? ball * ROUND : len / 2, c = Math.sqrt(a * a - b * b), z = a / c, [t, dt] = across(z), [e, de] = endways(z);
  return { a, b, c, side: 1 / (t + dt * (z * z - 1) / z), along: 1 / (e + de * z) };
}
/** 人不會剛好在身體的正中間：水從身體兩側繞過去，把人也帶到旁邊。身體半粗 R、人在身體軸線旁 q，畫面看不到的那個方向離軸線多遠（公尺）：沿著水繞過圓柱的流線走，所以永遠在身體外面 */
function besides(q: number, R: number): number {
  let lo = 0, hi = R + OFF_CENTRE;
  for (let i = 0; i < 16; i++) { const z = (lo + hi) / 2; if (z * (1 - R * R / (q * q + z * z)) < OFF_CENTRE) lo = z; else hi = z; }
  return hi;
}
/** 身體往 [順著身體 u, 橫著 w] 動時，離身體中心順著 p、橫著 q 公尺的水往 [順著, 橫著] 動多少。u、w 是速度，出來就是流速；是走了多遠，出來就是帶開多遠 */
export function flowAround(H: Hull, p: number, q: number, u: number, w: number): [number, number] {
  const n = besides(q, H.b * Math.sqrt(Math.max(0, 1 - (p / H.a) ** 2))), off = q * q + n * n, r1 = Math.sqrt((p + H.c) ** 2 + off), r2 = Math.sqrt((p - H.c) ** 2 + off);
  const z = Math.max(H.a / H.c, (r1 + r2) / (2 * H.c)), zp = ((p + H.c) / r1 + (p - H.c) / r2) / (2 * H.c), zq = q * (1 / r1 + 1 / r2) / (2 * H.c);
  const [t, dt] = across(z), [e, de] = endways(z), W = H.side * w, U = H.along * u;
  return [W * q * dt * zp + U * (e + p * de * zp), W * (t + q * dt * zq) + U * p * de * zq];
}
/** 落水之後沉下去的身體。track：每 SINK_DT 秒，畫出來的身體中間在哪、斜幾弧度（[x, y, 角度]，像素；頭朝左的 x 已經反過來）；reach：離一開始的地方幾像素以外帶不動 */
export interface Sink { hull: Hull; track: [number, number, number][]; reach: number }
/** 沉下去一共帶開不到 PUSH_SEEN 的距離（像素）：遠處像一個偶極，帶開的距離 ＝（排開的水＋附加質量）× 走多遠 ÷ (2π·距離³) */
export function sinkOf(hull: Hull, track: [number, number, number][]): Sink {
  let far = 0;
  for (const [x, y] of track) far = Math.max(far, Math.hypot(x - track[0][0], y - track[0][1]) / CREATURE_PXM);
  return { hull, track, reach: (Math.cbrt(8 / 3 * Math.PI * hull.a * hull.b ** 2 * far / (2 * Math.PI * PUSH_SEEN)) + hull.a) * CREATURE_PXM };
}
/** 沉下去的身體在落水後第 t 秒：[x, y, 角度]。沉完了就停在最後的地方 */
function sunkAt({ track }: Sink, t: number): [number, number, number] {
  const u = Math.min(track.length - 1, t / SINK_DT), i = Math.min(track.length - 2, Math.floor(u)), a = track[i], b = track[i + 1], f = u - i;
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
}
/** 沉下去的身體在落水後 t0 到 t1 秒把 (x, y) 的水帶開幾像素。水面是平的蓋子，所以加上一個在水面上、上下相反的鏡像（水面鼓起來的那部分是波，另外算） */
function dragged(k: Sink, x: number, y: number, t0: number, t1: number): [number, number] {
  const a = sunkAt(k, t0), b = sunkAt(k, t1), mx = b[0] - a[0], my = b[1] - a[1], bx = a[0] + mx / 2, by = a[1] + my / 2, cos = Math.cos((a[2] + b[2]) / 2), sin = Math.sin((a[2] + b[2]) / 2);
  const at = (px: number, py: number): [number, number] => {   // 身體走了 (mx, my)，這裡的水走多少
    let u = 0, v = 0;
    for (const up of [1, -1]) {
      const s = sin * up, X = (px - bx) / CREATURE_PXM, Y = (py - by * up) / CREATURE_PXM, [p, q] = flowAround(k.hull, X * cos + Y * s, Y * cos - X * s, mx * cos + my * up * s, my * up * cos - mx * s);
      u += p * cos - q * s; v += p * s + q * cos;
    }
    return [u, v];
  };
  const [u, v] = at(x, y);
  return at(x + u / 2, y + v / 2);   // 先試走半步再算：一拍 33 毫秒的房主和一幀 16 毫秒的加入的人才會走到一樣的地方
}

/** 正在推水的一次落水。x：落點（像素）；at：遊戲時間第幾秒落水；until：第幾秒以後不用算；sp：誰（物種的索引）。從事件做出來（surfacing.ts 的 blastFrom） */
export interface Blast { x: number; at: number; until: number; sp: number; k: Push; sink: Sink }
/** 半高 hh 的身體浮在水面時，中心在多深（只有背露出水面） */
export const floatDepth = (hh: number): number => Math.max(BREATH_TOP, hh - BREATH_OUT);
/** 中心在 y 的身體浮在水面的程度：1 浮著、比浮著深 FLOAT_FADE 以上是 0。rest：牠浮著時中心在多深 */
export const afloat = (y: number, hh: number, rest = floatDepth(hh)): number => clamp(1 - (y - rest) / FLOAT_FADE, 0, 1);
/** 落水的波在 (x, y) 從 t0 到 t1 把水帶開 [往右, 往下] 幾像素：每一次落水的加起來，只看時間的頭尾。
 *  hw：身體的半寬，很長的取身體上 5 個點的平均（跟浮在水面的一樣） */
export function sway(all: Blast[], x: number, y: number, t0: number, t1: number, hw = 0): [number, number] {
  let dx = 0, dy = 0;
  const spots = hw > CREATURE_PXM ? SPOTS : MIDDLE, z = y / CREATURE_PXM;
  for (const b of all) for (const s of spots) {
    const r = (x + s * hw - b.x) / CREATURE_PXM;
    if (t1 <= b.at || Math.abs(r) >= b.k.reach) continue;
    const p = driftAt(b.k, r, z, t0 - b.at), q = driftAt(b.k, r, z, t1 - b.at);
    dx += (q[0] - p[0]) / spots.length; dy += (q[1] - p[1]) / spots.length;
  }
  return [dx * CREATURE_PXM, dy * CREATURE_PXM];
}
/** 沉下去的身體在 t0 到 t1 把 (x, y) 的水帶開幾像素。要一步一步算（每一步從現在的位置），不能只看時間的頭尾；每一步最長 SINK_DT，畫面卡住一下的人才不會算歪。
 *  t1 比 t0 早（加入的人重新估計房主的時間）就往回算 */
export function swirl(all: Blast[], x: number, y: number, t0: number, t1: number, hw = 0): [number, number] {
  let dx = 0, dy = 0;
  const spots = hw > CREATURE_PXM ? SPOTS : MIDDLE;
  for (const { at, sink } of all) {
    const end = (sink.track.length - 1) * SINK_DT, a = clamp(t0 - at, 0, end), b = clamp(t1 - at, 0, end), n = Math.ceil(Math.abs(b - a) / SINK_DT - 1e-6);
    if (n && Math.abs(x - sink.track[0][0]) - hw < sink.reach) for (const s of spots) {
      let mx = 0, my = 0;
      for (let i = 0; i < n; i++) { const d = dragged(sink, x + s * hw + mx, y + my, a + (b - a) * i / n, a + (b - a) * (i + 1) / n); mx += d[0]; my += d[1]; }
      dx += mx / spots.length; dy += my / spots.length;
    }
  }
  return [dx, dy];
}
/** 落水的水流這一步把 (x, y) 的東西帶開 [往右, 往下] 幾像素：波加上沉下去的身體。float：浮在水面的程度，浮著的上下由水面的波畫，這裡只往旁邊推 */
export function shove(all: Blast[], x: number, y: number, t0: number, t1: number, hw = 0, float = 0): [number, number] {
  const w = sway(all, x, y, t0, t1, hw), k = swirl(all, x, y, t0, t1, hw);
  return [w[0] + k[0], float < 1 ? (w[1] + k[1]) * (1 - float) : 0];
}
/** 長的身體取這幾個點（半寬的幾倍）的平均 */
export const SPOTS = [-0.8, -0.4, 0, 0.4, 0.8];
const MIDDLE = [0];
