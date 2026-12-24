// 地形：全部由種子決定，主機和每個玩家算出來都一樣，所以不用透過網路傳。
import { SAND_Y, CELL, COACH_ALT, COACH_RISE, SURFACE_Y, PXM, STOP_DEPTH, SHORE_SLOPE, SHORE_MIN, BEACH_Y, SHORE_DEPTH_M } from './rules.js';
import { hash } from './util.js';

export type LandmarkType = 'rocks' | 'reef' | 'cave' | 'wreck' | 'plane';
export interface Landmark { type: LandmarkType; x: number; w: number; z: number; v: number }
export type FeatureKind = 'sand' | 'rock' | 'anem' | 'grass' | 'flat' | 'coral' | 'fan' | 'eels' | 'lm';
export interface Feature { k: FeatureKind; x: number; hgt: number; v: number; gy: number; g0: number }   // g0 = 底下的礁石高度（0 = 沙地）

/* ---------- 船潛和岸潛：種子是負數的那一局是岸潛 ---------- */
export const isShore = (seed: number) => seed < 0;
/** 這一局沙地最深的地方（像素）。船潛固定 30 公尺；岸潛每一局不一樣，在 SHORE_DEPTH_M 的範圍裡照種子抽一個 */
export function floorY(seed: number): number {
  if (seed >= 0) return SAND_Y;
  if (seed !== floorMemo[0]) floorMemo = [seed, Math.round((SHORE_DEPTH_M[0] + hash((seed * 2749 + 13) | 0) * (SHORE_DEPTH_M[1] - SHORE_DEPTH_M[0])) * PXM)];   // 每一拍會問很多次，同一局只算一次
  return floorMemo[1];
}
let floorMemo: [number, number] = [0, SAND_Y];
/** 沙地（沒有礁石時的海床）在這個位置的高度。船潛是平的；岸潛從岸邊斜下去、到這一局最深的地方之後一直是平底。比水面高的是陸地（沙灘） */
export function sandY(seed: number, x: number): number {
  if (seed >= 0) return SAND_Y;
  return Math.max(BEACH_Y, Math.min(1, x / SHORE_SLOPE) * floorY(seed));   // 只有一個岸邊
}
/** 岸潛：斜坡上水深這麼多（像素）的地方在哪裡。每一局的坡度不一樣，所以要照種子算 */
const shoreX = (seed: number, depth: number): number => depth / floorY(seed) * SHORE_SLOPE;
/** 岸潛：安全停留的位置（回程斜坡上水深 5 公尺的地方）、上岸的位置（水深約 1.5 公尺）、入水後開始可以操作的位置（水深約 2 公尺） */
export const shoreStopX = (seed: number): number => shoreX(seed, STOP_DEPTH + 14);
export const shoreExitX = (seed: number): number => shoreX(seed, 14);
export const shoreStartX = (seed: number): number => shoreX(seed, 2 * PXM + 4);

export const ZONE = 480;   // 每 480px 一處大地形
const LM_TYPES: LandmarkType[] = ['rocks', 'reef', 'cave', 'wreck', 'plane'];
export const LM_W: Record<LandmarkType, number> = { rocks: 126, reef: 120, cave: 130, wreck: 150, plane: 112 };
/** 教練要從多高的地方越過去；0 代表從底下鑽過 */
export const LM_H: Record<LandmarkType, number> = { rocks: 62, reef: 40, cave: 0, wreck: 58, plane: 40 };
/** 大地形最高的地方比沙地高多少（岩拱算屋頂的頂面）：岸潛水淺的那幾局，放不下的就不放 */
const LM_TOP: Record<LandmarkType, number> = { rocks: 62, reef: 40, cave: 78, wreck: 58, plane: 40 };

/** 實心的部分。每一塊是 [左, 上, 右, 下]，以地形左邊和沙地為原點（上方是負的）。沒被蓋住的地方就是洞 */
export const LM_SOLID: Record<LandmarkType, number[][]> = {
  rocks: [[6, -16, 120, 0], [2, -10, 124, 0], [22, -58, 104, -30], [28, -62, 94, -58], [18, -52, 108, -34]],                                   // 上下兩層石頭，中間夾一條橫向的洞
  reef: [[6, -22, 52, 0], [2, -10, 52, 0], [36, -40, 114, -22], [30, -34, 40, -22]],                                      // 珊瑚礁：左邊是礁體，右邊伸出一大片礁棚，底下是可以鑽進去的凹洞
  cave: [[0, -72, 130, -36], [12, -78, 116, -72]],                                                        // 岩拱：頂是實心的，底下是通道
  wreck: [[0, -36, 66, -30], [84, -36, 150, -30], [4, -6, 146, 0], [0, -30, 6, -6], [-6, -40, 4, -30]], // 沉船：甲板（中間有艙口）、船底、船頭；船尾破了
  plane: [[12, -24, 94, -13], [4, -38, 13, -24], [2, -21, 12, -15]],                 // 飛機：機身架高，底下可以鑽
};

/** 測試用的開關：把船潛下水點左邊變回一整片空沙地（規則測試需要一塊沒有地形的地方擺生物）。遊戲裡永遠是 false */
export const terrainLab = { leftBare: false };
/** 這個位置（或這一格、這一段）在測試用的空沙地裡嗎 */
const bare = (seed: number, v: number): boolean => terrainLab.leftBare && seed >= 0 && v < 0;
export function landmark(seed: number, z: number): Landmark | null {
  if (z < 0 && (seed < 0 || bare(seed, z))) return null;   // 岸潛只有一邊（岸邊在左）；船潛往左、往右都有
  const h = hash((seed * 5381 + z * 9973) | 0), h2 = hash((seed * 131 + z * 7127) | 0);
  if (z !== 0 && h < 0.1) return null;
  const pick = (Math.floor(hash((seed * 17 + 4421) | 0) * 5) + Math.abs(z) * 2 + (hash((seed * 29 + z * 613) | 0) < 0.3 ? 1 : 0)) % 5;
  const type = LM_TYPES[pick], w = LM_W[type];
  const lx = z * ZONE + 150 + Math.floor(h2 * (ZONE - 190 - w));
  if (seed < 0 && (lx - 70 < SHORE_SLOPE || floorY(seed) - LM_TOP[type] < SHORE_MIN)) return null;   // 岸潛：大地形只放在平底，而且頂端要在水面下 2 公尺以深（水淺的那幾局放不下高的）
  return { type, w, z, v: h2, x: lx };
}
export function lmAt(seed: number, x: number): Landmark | null {
  const L = landmark(seed, Math.floor(x / ZONE));
  return L && x >= L.x - 8 && x <= L.x + L.w + 8 ? L : null;
}

/* ---------- 礁石海床：每 6px 一根，高度由種子決定 ---------- */
const CLEAR_X = 70;   // 船潛：下水點左右各這麼多像素是空的沙地
export const GCOL = 6;
const gcache = new Map<number, number>();
/** 這個位置的礁石比沙地高出多少像素（0 = 沙地） */
export function gh(seed: number, x: number): number {
  const col = Math.floor(x / GCOL), key = seed * 100003 + col;
  const hit = gcache.get(key);
  if (hit !== undefined) return hit;
  const cxm = col * GCOL + 3;
  let v = 0;
  const sand = sandY(seed, cxm);
  if (seed < 0 ? sand >= SHORE_MIN + 8 : Math.abs(cxm) > CLEAR_X && !bare(seed, cxm)) {   // 船潛：下水點左右留一段沙地，兩邊都長礁石
    let fade = 1;   // 大地形周圍留一圈沙地
    const z0 = Math.floor(cxm / ZONE);
    for (const z of [z0 - 1, z0, z0 + 1]) {
      const L = landmark(seed, z);
      if (!L) continue;
      const d = cxm < L.x ? L.x - cxm : cxm > L.x + L.w ? cxm - L.x - L.w : 0;
      fade = Math.min(fade, Math.max(0, (d - 14) / 46));
    }
    const u = cxm / 84, i = Math.floor(u), f = u - i, sm = f * f * (3 - 2 * f);
    const a = hash((seed * 911 + i * 3571) | 0), b = hash((seed * 911 + (i + 1) * 3571) | 0);
    const n = Math.max(0, a + (b - a) * sm - 0.16) / 0.84;   // 大部分是礁石，中間夾著沙地水道
    const u2 = cxm / 23, i2 = Math.floor(u2), f2 = u2 - i2;
    const r2 = hash((seed * 577 + i2 * 811) | 0), r3 = hash((seed * 577 + (i2 + 1) * 811) | 0);
    if (n > 0 && fade > 0) {
      const rough = (r2 + (r3 - r2) * f2) * 9 + (hash((seed * 13 + col * 7) | 0) - 0.5) * 3;
      v = Math.round((n * 34 + 5 + rough) * Math.min(1, fade * 1.4) * (seed < 0 ? 1 : Math.min(1, (Math.abs(cxm) - CLEAR_X) / 60)));
      if (seed < 0) v = Math.min(v, Math.round(sand - SHORE_MIN));   // 岸潛的淺處：礁頂至少在水面下 2 公尺
    }
    if (v < 3) v = 0;
  }
  if (gcache.size > 6000) gcache.clear();
  gcache.set(key, v);
  return v;
}
/** 海床上的小石頭（礁石、平石）在這個位置有多高；不在石頭上就是 0 */
function rockAt(seed: number, x: number): number {
  const i = Math.floor(x / CELL);
  for (const j of [i, i - 1]) {
    const F = feature(seed, j);
    if ((F.k === 'rock' && x >= F.x - 1 && x <= F.x + 13) || (F.k === 'flat' && x >= F.x - 2 && x <= F.x + 28)) return Math.max(0, sandY(seed, x) - gh(seed, x) - (F.gy - F.hgt));
  }
  return 0;
}
/** 這個位置實心的表面在哪個高度（礁石加上上面的小石頭） */
export const groundY = (seed: number, x: number) => sandY(seed, x) - gh(seed, x) - rockAt(seed, x);

/** 這個大小的東西在這個位置會不會卡進礁石或大地形 */
export function solidAt(seed: number, x: number, y: number, hw: number, hh: number): boolean {
  for (let px = x - hw + 1; ; px += GCOL) {   // 身體底下每一根礁石都要看（寬的生物會跨好幾根）
    const q = Math.min(px, x + hw - 1);
    if (y + hh > groundY(seed, q)) return true;
    if (q >= x + hw - 1) break;
  }
  const L = lmAt(seed, x);
  if (!L) return false;
  for (const b of LM_SOLID[L.type]) {
    if (x + hw > L.x + b[0] && x - hw < L.x + b[2] && y + hh > floorY(seed) + b[1] && y - hh < floorY(seed) + b[3]) return true;
  }
  return false;
}
/** 大地形裡畫在前景、魚和人穿得過去的小石頭：住在礁石洞裡的生物可以把它當牆靠著（跟 LM_SOLID 同一種座標）。
 *  不直接改成實心：試過，岩拱底下的魚被擠到洞頂的比例會變高 */
const LM_DEN: Partial<Record<LandmarkType, number[][]>> = { cave: [[0, -10, 18, 0], [112, -10, 130, 0]] };   // 岩拱兩個洞口腳邊的石頭（對應 landmarks.ts 畫的）。高 10 像素：要蓋得住爪哇裸胸鯙的身體（圖高 10 像素）
/** 不是礁石的大地形（鐵殼）：住在礁石洞裡的不住這裡（沒有查到牠住沉船的資料，規格 8.3） */
const LM_NOT_ROCK: LandmarkType[] = ['wreck', 'plane'];
/** 這一點對住洞的生物來說是不是礁石：實心的地形（沉船和飛機不算），加上 LM_DEN 的石頭 */
export function denRock(seed: number, x: number, y: number): boolean {
  const L = lmAt(seed, x), F = floorY(seed);
  if (L && LM_NOT_ROCK.includes(L.type)) return false;   // 平石旁的那一隻找洞口時，找的範圍會伸進旁邊的沉船：船殼不能當洞
  if (solidAt(seed, x, y, 1, 0)) return true;
  return !!L && (LM_DEN[L.type] ?? []).some(b => x >= L.x + b[0] && x < L.x + b[2] && y > F + b[1] && y <= F + b[3]);
}
/** 住在礁石洞裡的頭朝哪邊（1 = 右、-1 = 左）：洞口後面是礁石、前面是空的那一邊。x, y 是身體中心，hw 是半個身長，out 是露在外面幾像素。
 *  房主放的時候和每個人畫的時候都用這一個看，所以朝向不用另外傳 */
export function denFace(seed: number, x: number, y: number, hw: number, out: number): 1 | -1 {
  const m = x - hw + out;   // 頭朝左的話，洞口在這裡
  return denRock(seed, m + 2, y) && !denRock(seed, m - 2, y) ? -1 : 1;
}
/** 頭頂往上 max 像素內有沒有岩頂；有的話回傳離它多遠，沒有回傳 max（只有大地形才有岩頂） */
export function roofGap(seed: number, x: number, top: number, max: number): number {
  if (!lmAt(seed, x)) return max;
  for (let k = 0; k < max; k += 2) if (solidAt(seed, x, top - k - 1, 1, 1)) return k;
  return max;
}
/** 腳下離實心的地面多遠（在大地形裡，地面可能是石頭或甲板，不只是海床）；超過 max 就回傳實際到海床的距離 */
export function floorGap(seed: number, x: number, bottom: number, max: number): number {
  if (lmAt(seed, x)) for (let k = 0; k < max; k += 2) if (solidAt(seed, x, bottom + k + 1, 1, 1)) return k;
  return groundY(seed, x) - bottom;
}
/** 兩點之間有沒有被地形擋住（教練視線、伸手都用這個） */
export function lineBlocked(seed: number, x0: number, y0: number, x1: number, y1: number): boolean {
  const d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(d / 3));
  for (let i = 1; i < n; i++) {
    const t = i / n;
    if (solidAt(seed, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 0.5, 0.5)) return true;
  }
  return false;
}

/* ---------- 小地形：每 40px 一格 ---------- */
const fcache = new Map<number, Feature>();
export function feature(seed: number, i: number): Feature {
  const key = seed * 100003 + i, hit = fcache.get(key);
  if (hit) return hit;
  if (fcache.size > 4000) fcache.clear();
  const F = makeFeature(seed, i);
  fcache.set(key, F);
  return F;
}
function makeFeature(seed: number, i: number): Feature {
  const h = hash((seed * 7919 + i * 104729) | 0), h2 = hash((seed * 31 + i * 7907) | 0), h3 = hash((seed * 17 + i * 6133) | 0);
  const x = i * CELL + 6 + Math.floor(h2 * 14);
  if (lmAt(seed, i * CELL + 4) || lmAt(seed, i * CELL + CELL - 4)) return { k: 'lm', x, hgt: 0, v: h3, gy: floorY(seed), g0: 0 };
  const sand = Math.min(sandY(seed, x), sandY(seed, x + 12));   // 斜坡上用比較高的那一邊，小地形才不會懸空
  const g0 = Math.min(gh(seed, x), gh(seed, x + 6), gh(seed, x + 12)), gy = sand - g0;
  let k: FeatureKind = 'sand';
  if (seed < 0 ? sand >= SHORE_MIN + 14 : i >= 1 || (i <= -2 && !bare(seed, i))) {   // 船潛：下水點那兩格是空的沙地
    if (h < 0.16) k = 'rock'; else if (h < 0.27) k = 'anem'; else if (h < 0.37) k = 'grass'; else if (h < 0.47) k = 'flat';
    else if (h < 0.62) k = 'coral'; else if (h < 0.70) k = 'fan'; else if (h < 0.78) k = 'eels';
  }
  if (g0 > 0) {   // 礁石上長的是珊瑚、海扇、海葵；海草和花園鰻只在沙地
    if (k === 'grass' || k === 'eels') k = h3 < 0.55 ? 'coral' : 'fan';
    else if (k === 'sand') k = h < 0.88 ? 'coral' : 'anem';
  }
  const hgt = k === 'rock' ? 5 + Math.floor(h3 * 8) : k === 'flat' ? 6 + Math.floor(h3 * 4) : k === 'coral' ? 8 + Math.floor(h3 * 10) : 0;
  if (hgt > 0 && k !== 'coral' && (lmAt(seed, x - 14) || lmAt(seed, x + 42))) return { k: 'sand', x, hgt: 0, v: h3, gy, g0 };   // 大地形旁邊不放石塊和平台礁（教練會卡在岩拱口）
  if (seed < 0 && hgt > 0 && gy - hgt < SHORE_MIN) return { k: 'sand', x, hgt: 0, v: h3, gy, g0 };   // 岸潛：石塊的頂端離水面不到 2 公尺就不放
  return { k, x, hgt, v: h3, gy, g0 };
}

/** 這個範圍有沒有碰到海床上的珊瑚或海扇（碰到要罰錢） */
export function coralAt(seed: number, x0: number, x1: number, y0: number, y1: number): boolean {
  for (let i = Math.floor((x0 - 16) / CELL), e = Math.floor(x1 / CELL); i <= e; i++) {
    const F = feature(seed, i);
    if (F.k !== 'coral' && F.k !== 'fan') continue;
    const w = F.k === 'coral' ? 9 : 14, h = F.k === 'coral' ? F.hgt : 16;
    if (x1 > F.x + 1 && x0 < F.x + w && y1 > F.gy - h && y0 < F.gy) return true;
  }
  return false;
}

/* ---------- 教練的路線高度 ---------- */
/** 不考慮地形時教練的高度：大多貼著海床，偶爾往上游一段 */
export function coachY(seed: number, x: number): number {
  const sand = sandY(seed, x), deep = Math.min(1, Math.max(0, (sand - 120) / 120));   // 淺的地方不往上游（水不夠深）
  const y = sand - COACH_ALT + Math.sin(x * 0.03) * 3 - Math.pow(Math.max(0, Math.sin(x * 0.008 - 1.5)), 8) * COACH_RISE * deep;
  return seed < 0 ? Math.max(SURFACE_Y, Math.min(y, sand - 6)) : y;   // 岸潛的淺處：貼著海床，最淺到水面
}
const CAVE_ROOF = [72, 78];   // 岩拱的屋頂：底面、頂面比沙地高多少（對應 LM_SOLID 的 cave）
/** 礁石加上面的石塊比沙地高多少 */
const reefTop = (seed: number, x: number): number => sandY(seed, x) - groundY(seed, x);
/** dir：教練往哪邊游（岸潛回程是 -1）；y：教練現在的深度（判斷是不是已經在岩拱的屋頂上方） */
export function coachTargetY(seed: number, x: number, dir = 1, y = 1e9): number {
  const F = floorY(seed);   // 大地形都站在這一局的平底上
  let reef = 0;   // 前後一小段礁石（含石塊）最高有多高
  for (let k = -18; k <= 54; k += 6) reef = Math.max(reef, reefTop(seed, x + k * dir));
  const a = lmAt(seed, x - 14 * dir), b = lmAt(seed, x + 60 * dir), base = coachY(seed, x);
  if ((a && a.type === 'cave') || (b && b.type === 'cave')) {
    const on = lmAt(seed, x - 8) || lmAt(seed, x + 8);
    if (on && on.type === 'cave' && y < F - CAVE_ROOF[0]) return F - CAVE_ROOF[1] - 14;   // 已經在屋頂上方：從上面越過
    if (on || lmAt(seed, x + 16 * dir)) {   // 岩拱：從底下鑽過（只看貼近的礁石）
      let near = 0;
      for (let k = -8; k <= 18; k += 2) near = Math.max(near, reefTop(seed, x + k * dir));
      return Math.max(F - 32, Math.min(Math.max(base, F - 26), F - near - 4));
    }
    return Math.min(Math.max(base, F - 26), sandY(seed, x) - reef - 6);
  }
  const h = Math.max(a ? LM_H[a.type] : 0, b ? LM_H[b.type] : 0);
  if (h > 0) return Math.min(base, F - h - 14, sandY(seed, x) - reef - 6);
  if (seed >= 0) return base - reef;   // 貼著礁石的起伏
  return Math.max(SURFACE_Y, Math.min(base - reef, sandY(seed, x) - reef - 6));   // 岸潛：斜坡的深度看教練所在的位置
}
