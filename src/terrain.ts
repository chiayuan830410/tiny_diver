// 地形：全部由種子決定，主機和每個玩家算出來都一樣，所以不用透過網路傳。
// 地形的圖還沒照新的解析度重畫（規格第 2 節「還沒照新解析度重畫的」），形狀還是照舊圖的像素定的：這個檔裡寫成「數字 * T」的都是舊圖上的像素，
// 高度也都落在舊圖的格線上（T 的整數倍），放大的舊圖才對得上。等地形重畫，這些數字跟著新圖改，T 就拿掉。
import { SAND_Y, WORLD_H, CELL, COACH_ALT, COACH_RISE, SURFACE_Y, PXM, STOP_DEPTH, SHORE_SLOPE, SHORE_MIN, BEACH_Y, SHORE_DEPTH_M, OLD_PX, SHILANG, BADAI, LAVENDER, NETCAGE } from './rules.js';
import { hash } from './util.js';
import { BOW, STERN, Half, halfOf, routeAt } from './ship.js';

/** 地形圖上的 1 像素是遊戲裡幾像素 */
const T = OLD_PX;
/** 舊圖的像素 → 遊戲的像素（陣列一起換） */
const px = (a: number[]): number[] => a.map(v => v * T);

export type LandmarkType = 'rocks' | 'reef' | 'cave' | 'wreck' | 'plane' | 'pier' | 'mailbox' | 'mushroom' | 'meadow' | 'roses' | 'plates' | 'garden' | 'cage' | 'tilt' | 'scrap' | 'bommie' | WreckPart;
/** 八代灣沈船：ship 船身由左到右切成四段（一段放得進一個 ZONE，形狀在 ship.ts）、frag 掉在沙地上的舵和螺旋槳、logs 船上載的原木 */
export type WreckPart = 'shipA' | 'shipB' | 'shipC' | 'shipD' | 'frag' | 'logs';
export interface Landmark { type: LandmarkType; x: number; y: number; w: number; z: number; v: number }   // x 左邊、y 站的沙地高度：畫圖和實心判定都從這裡算，兩邊才不會不一樣
export type FeatureKind = 'sand' | 'rock' | 'anem' | 'grass' | 'flat' | 'coral' | 'fan' | 'eels' | 'lm';
export interface Feature { k: FeatureKind; x: number; hgt: number; v: number; gy: number; g0: number }   // g0 = 底下的礁石高度（0 = 沙地）

/* ---------- 船潛和岸潛：種子是負數的那一局是岸潛 ---------- */
export const isShore = (seed: number) => seed < 0;
/** 岸潛裡是綠島石朗的那一種（規格 3b「綠島石朗」）：種子在 SHILANG.seed 以外的那一段，種子本來就會傳給每個人，不用多送東西 */
export const isShilang = (seed: number): boolean => seed < -SHILANG.seed;
/** 船潛裡是蘭嶼八代灣沈船的那一種（規格 3a「蘭嶼八代灣沈船」）：種子在 BADAI.seed 以外的那一段，跟石朗同一個做法 */
export const isBadai = (seed: number): boolean => seed > BADAI.seed && seed <= LAVENDER.seed;
/** 船潛裡是澎湖東嶼坪的那一種：種子在 LAVENDER.seed 以外的那一段 */
export const isLavender = (seed: number): boolean => seed > LAVENDER.seed && seed <= NETCAGE.seed;
/** 船潛裡是小琉球箱網的那一種：種子在 NETCAGE.seed 以外的那一段 */
export const isNetCage = (seed: number): boolean => seed > NETCAGE.seed;
/** 水淺的局（岸潛、東嶼坪、小琉球箱網）：放不下的大型生物、魚群不放 */
export const isShallow = (seed: number): boolean => seed < 0 || isLavender(seed) || isNetCage(seed);
/** 這一局的海最深到哪裡（像素）：生物、潛水員、海流都不會比它低。岸潛淺的那幾局也照 30 公尺算，海床另外看 sandY */
export const bottomY = (seed: number): number => (isBadai(seed) ? BADAI.floor : SAND_Y);
/** 這一局的海（連沙地）畫到多深（像素） */
export const seaH = (seed: number): number => bottomY(seed) + WORLD_H - SAND_Y;
const slopeOf = (seed: number): number => (isShilang(seed) ? SHILANG.slope : SHORE_SLOPE);
/** 這一局沙地最深的地方（像素）。船潛固定 30 公尺（八代灣 40）；岸潛每一局不一樣，在 SHORE_DEPTH_M 的範圍裡照種子抽一個 */
export function floorY(seed: number): number {
  if (isShilang(seed)) return SHILANG.floor;
  if (isLavender(seed)) return LAVENDER.floor;
  if (isNetCage(seed)) return NETCAGE.floor;
  if (seed >= 0) return bottomY(seed);
  if (seed !== floorMemo[0]) floorMemo = [seed, Math.round((SHORE_DEPTH_M[0] + hash((seed * 2749 + 13) | 0) * (SHORE_DEPTH_M[1] - SHORE_DEPTH_M[0])) * PXM / T) * T];   // 每一拍會問很多次，同一局只算一次
  return floorMemo[1];
}
let floorMemo: [number, number] = [0, SAND_Y];
/** 沙地（沒有礁石時的海床）在這個位置的高度。船潛是平的；岸潛從岸邊斜下去、到這一局最深的地方之後一直是平底。比水面高的是陸地（沙灘） */
export function sandY(seed: number, x: number): number {
  if (seed >= 0) return floorY(seed);
  if (x < 0 && isShilang(seed)) return Math.max(-SHILANG.landTop, x * SHILANG.landSlope);   // 石朗的岸上是很平的礁石灘
  if (x > SHILANG.drop[0] && isShilang(seed)) return SHILANG.floor + (SHILANG.deep - SHILANG.floor) * Math.min(1, (x - SHILANG.drop[0]) / (SHILANG.drop[1] - SHILANG.drop[0]));   // 過了愛心再往外：斜下去到大香菇那一片 18 公尺的平底
  return Math.max(BEACH_Y, Math.min(1, x / slopeOf(seed)) * floorY(seed));   // 只有一個岸邊
}
/** 石朗的步道：貼著礁石灘、沒有扶手的低矮步道，走到底踩著石頭進水裡。from、to：步道的左右兩端；foot：石頭最下面；up：走的那一面比地面高多少 */
export const BOARDWALK = { from: -330 * T, to: 24 * T, foot: 46 * T, up: 5 * T };
/** 下水前腳踩的高度：石朗是木棧道和盡頭的石頭，其他是沙地 */
export function walkY(seed: number, x: number): number {
  const s = sandY(seed, x), W = BOARDWALK;
  if (!isShilang(seed) || x < W.from || x > W.foot) return s;
  return x <= W.to ? Math.min(0, s) - W.up : Math.min(s, -W.up + (sandY(seed, W.foot) + W.up) * (x - W.to) / (W.foot - W.to));
}
/** 岸潛：斜坡上水深這麼多（像素）的地方在哪裡。每一局的坡度不一樣，所以要照種子算 */
export const shoreX = (seed: number, depth: number): number => depth / floorY(seed) * slopeOf(seed);
/** 岸潛：安全停留的位置（回程斜坡上水深 5 公尺的地方）、上岸的位置（水深約 1.5 公尺）、入水後開始可以操作的位置（水深約 2 公尺） */
export const shoreStopX = (seed: number): number => shoreX(seed, STOP_DEPTH + 14 * T);
export const shoreExitX = (seed: number): number => shoreX(seed, 14 * T);
export const shoreStartX = (seed: number): number => shoreX(seed, 2 * PXM + 4 * T);

export const ZONE = 480 * T;   // 每隔這麼遠一處大地形
const LM_TYPES: LandmarkType[] = ['rocks', 'reef', 'cave', 'wreck', 'plane'];
export const LM_W: Record<LandmarkType, number> = { rocks: 126 * T, reef: 120 * T, cave: 130 * T, wreck: 150 * T, plane: 112 * T, pier: 92 * T, mailbox: 150 * T, mushroom: 154 * T, meadow: 230 * T, roses: 300 * T, plates: 170 * T, garden: 200 * T, cage: 180 * T, tilt: 180 * T, scrap: 150 * T, bommie: 104 * T, shipA: 430 * T, shipB: 410 * T, shipC: 410 * T, shipD: 430 * T, frag: 190 * T, logs: 160 * T };
/** 教練要從多高的地方越過去；0 代表從底下鑽過 */
export const LM_H: Record<LandmarkType, number> = { scrap: 13 * T, bommie: 43 * T, cage: 10 * T, tilt: 12 * T, rocks: 62 * T, reef: 40 * T, cave: 0, wreck: 58 * T, plane: 40 * T, pier: 25 * T, mailbox: 26 * T, mushroom: 96 * T, meadow: 52 * T, roses: 46 * T, plates: 39 * T, garden: 45 * T, shipA: 160 * T, shipB: 124 * T, shipC: 124 * T, shipD: 162 * T, frag: 36 * T, logs: 22 * T };
/** 大地形最高的地方比沙地高多少（岩拱算屋頂的頂面）：岸潛水淺的那幾局，放不下的就不放 */
const LM_TOP: Record<LandmarkType, number> = { scrap: 13 * T, bommie: 43 * T, cage: 10 * T, tilt: 12 * T, rocks: 62 * T, reef: 40 * T, cave: 78 * T, wreck: 58 * T, plane: 40 * T, pier: 25 * T, mailbox: 26 * T, mushroom: 96 * T, meadow: 52 * T, roses: 46 * T, plates: 39 * T, garden: 45 * T, shipA: 160 * T, shipB: 124 * T, shipC: 124 * T, shipD: 162 * T, frag: 36 * T, logs: 22 * T };

/** 八代灣沈船從 left 開始的那一段：跨到隔壁一段的邊多留一點，身體跨在交界上才不會漏掉 */
function slice(h: Half, left: number): number[][] {
  const right = left + (left === -910 || left === 480 ? 430 : 410);
  return h.solid.map(([a, t, b, d]) => (h.side > 0 ? [a, -t, b, -d] : [-b, -t, -a, -d])).filter(q => q[2] > left - 20 && q[0] < right + 20).map(q => px([q[0] - left, q[1], q[2] - left, q[3]]));
}
/** 綠島大香菇的外形（照 yori 給的照片描的）：left、right 是傘蓋和柄的左右邊、dome 是右邊那顆小的微孔珊瑚。每一點 [比沙地高多少, 離大地形左邊多遠]，由上往下，單位是舊圖的像素 */
export const MUSHROOM = {
  left: [[95.3, 47.7], [93.8, 46.2], [90.7, 32.2], [86.0, 22.9], [81.4, 13.6], [76.7, 8.2], [67.4, 4.0], [62.0, 5.5], [60.0, 10.5], [58.4, 21.4], [56.6, 24.5], [50.4, 22.6], [44.2, 19.0], [38.0, 15.5], [33.3, 12.4], [27.1, 14.4], [23.2, 18.3], [19.4, 15.5], [16.3, 12.1], [11.6, 9.7], [6.2, 8.2], [0.0, 6.6]],
  right: [[95.3, 63.2], [92.2, 77.2], [87.6, 84.9], [81.4, 92.7], [75.2, 96.2], [67.4, 98.1], [58.9, 100.4], [55.8, 96.5], [48.8, 97.3], [45.7, 93.9], [41.1, 91.1], [36.7, 91.9], [35.2, 86.2], [32.5, 86.8], [31.0, 83.0], [27.1, 89.6], [21.7, 92.0], [19.7, 88.0], [16.3, 90.8], [10.8, 93.9], [0.0, 96.5]],
  domeL: [[21.7, 125.2], [20.1, 119.0], [17.1, 114.7], [13.2, 111.7], [8.5, 110.0], [5.4, 111.3], [0.0, 111.3]],
  domeR: [[21.7, 133.0], [20.1, 136.8], [17.1, 141.5], [13.2, 144.6], [8.5, 148.2], [5.4, 146.1], [0.0, 145.7]],
};
/** 外形在這個高度的邊在哪裡 */
export function edgeAt(e: number[][], h: number): number {
  for (let i = 0; i + 1 < e.length; i++) { const [a, p] = e[i], [b, q] = e[i + 1]; if (h <= a && h >= b) return p + (q - p) * (a - h) / (a - b || 1); }
  return h > e[0][0] ? e[0][1] : e[e.length - 1][1];
}
/** 把外形切成一層一層的方塊：每一層取比較窄的那一邊，方塊才不會超出畫的圖 */
const bands = (l: number[][], r: number[][], step: number): number[][] => Array.from({ length: Math.ceil(l[0][0] / step) }, (_, i) => {
  const lo = i * step, hi = Math.min(l[0][0], lo + step);
  return [Math.max(edgeAt(l, lo), edgeAt(l, hi)), -hi, Math.min(edgeAt(r, lo), edgeAt(r, hi)), -lo];
});
/** 薰衣草丘：一格 10 個舊像素，每一格的珊瑚比沙地高多少。中間空的那兩格是沙溝，潛得下去 */
const MEADOW = [12, 20, 27, 34, 40, 45, 49, 52, 50, 44, 34, 0, 0, 30, 41, 47, 50, 48, 43, 36, 28, 19, 11];
/** 玫瑰花園：跟薰衣草丘同一種寫法。中間空的五格是白沙空地，另外兩條是躲得進去的窄縫 */
const ROSES = [9, 17, 25, 31, 34, 31, 24, 0, 27, 33, 30, 18, 0, 0, 0, 0, 0, 14, 26, 36, 43, 46, 43, 35, 0, 26, 31, 27, 19, 10];
/** 珊瑚花園：柱狀和團塊珊瑚一叢一叢的，中間是沙 */
const GARDEN = [12, 22, 29, 32, 27, 16, 0, 0, 30, 40, 45, 41, 31, 0, 0, 0, 22, 33, 29, 16];
const mounds = (hs: number[]): number[][] => hs.map((h, i) => [i * 10, -h, i * 10 + 10, 0]).filter(b => b[1] < 0).map(px);
/** 實心的部分。每一塊是 [左, 上, 右, 下]，以地形左邊和沙地為原點（上方是負的）。沒被蓋住的地方就是洞 */
export const LM_SOLID: Record<LandmarkType, number[][]> = {
  rocks: [[6, -16, 120, 0], [2, -10, 124, 0], [22, -58, 104, -30], [28, -62, 94, -58], [18, -52, 108, -34]].map(px),                                   // 上下兩層石頭，中間夾一條橫向的洞
  meadow: mounds(MEADOW),
  roses: mounds(ROSES),
  garden: mounds(GARDEN),
  cage: [[2, -10, 15, 0], [165, -10, 178, 0]].map(px),   // 小琉球箱網：只有兩邊綁繩子的水泥塊是實心的，框和網從中間游過去
  tilt: [[3, -10, 16, 0], [148, -12, 172, 0]].map(px),   // 歪倒的箱網：水泥塊、掉在沙上的一堆網
  scrap: [[6, -11, 20, 0], [64, -13, 92, 0], [128, -9, 142, 0]].map(px),   // 拆散的箱網：水泥塊、一堆網
  bommie: [[8, -14, 96, 0], [16, -30, 88, -14], [28, -43, 74, -30]].map(px),   // 沙地上的獨立礁
  plates: [[44, -13, 60, 0], [12, -18, 92, -13], [92, -20, 152, 0], [116, -34, 126, -20], [82, -39, 160, -34]].map(px),   // 兩片桌形珊瑚：左邊的站在沙地上、右邊的長在礁石上，底下都游得進去
  reef: [[6, -22, 52, 0], [2, -10, 52, 0], [36, -40, 114, -22], [30, -34, 40, -22]].map(px),                                      // 珊瑚礁：左邊是礁體，右邊伸出一大片礁棚，底下是可以鑽進去的凹洞
  cave: [[0, -72, 130, -36], [12, -78, 116, -72]].map(px),                                                        // 岩拱：頂是實心的，底下是通道
  wreck: [[0, -36, 66, -30], [84, -36, 150, -30], [4, -6, 146, 0], [0, -30, 6, -6], [-6, -40, 4, -34], [-2, -34, 4, -30]].map(px), // 沉船：甲板（中間有艙口）、船底、船頭（兩塊，下面那塊窄）；船尾破了
  plane: [[12, -24, 94, -13], [4, -38, 13, -24], [2, -21, 12, -15]].map(px),
  mailbox: [[16, -3, 26, 0], [20.5, -6, 23, -3], [18, -16, 21.4, -6], [19.3, -23, 23, -16]].map(px),   // 石朗的海馬郵筒：底座、尾巴、身體、頭。旁邊的海洋之心游得過去，不算實心
  mushroom: [...bands(MUSHROOM.left, MUSHROOM.right, 4), ...bands(MUSHROOM.domeL, MUSHROOM.domeR, 4)].map(px),
  shipA: slice(BOW, -910), shipB: slice(BOW, -480), shipC: slice(STERN, 70), shipD: slice(STERN, 480),
  frag: [[14, -36, 82, -30], [14, -30, 20, 0], [138, -10, 184, 0], [113, -13, 121, -5], [107, -19, 113, -13], [121, -19, 127, -13], [107, -5, 113, 0], [121, -5, 127, 0]].map(px),
  logs: [[10, -11, 64, 0], [22, -22, 52, -11], [84, -11, 150, 0], [100, -20, 134, -11]].map(px),
  pier: [[0, -13, 26, 6], [24, -25, 50, 10], [50, -13, 74, 14], [73, -9, 92, 17]].map(px),   // 石朗的沉城：炸掉的舊碼頭石塊，站在斜坡上（下面多出來的埋在沙裡）                 // 飛機：機身架高，底下可以鑽
};

/** 測試用的開關：把船潛下水點左邊變回一整片空沙地（規則測試需要一塊沒有地形的地方擺生物）。遊戲裡永遠是 false */
export const terrainLab = { leftBare: false };
/** 這個位置（或這一格、這一段）在測試用的空沙地裡嗎 */
const bare = (seed: number, v: number): boolean => terrainLab.leftBare && seed >= 0 && v < 0;
/** 石朗和八代灣外面輪流的三種礁石 */
const REEF_TYPES: LandmarkType[] = ['reef', 'cave', 'rocks'];
function shilangLandmark(seed: number, z: number): Landmark | null {
  if (z < 0) return null;
  const v = hash((seed * 131 + z * 7127) | 0), at = (type: LandmarkType, x: number): Landmark => ({ type, w: LM_W[type], z, v, x, y: sandY(seed, x) });
  if (z === 0) return at('pier', SHILANG.pier);
  if (z === 2) return at('mailbox', SHILANG.mailbox);   // 離岸約 105 公尺：下水後中位數約 74 秒才遇到（yori：原本太早出現）
  if (z === 5) return at('mushroom', SHILANG.mushroom);   // 離岸約 256 公尺（yori：要離岸超過 200 公尺，後來再遠 50 公尺；不一定每次都游得到）
  const type = REEF_TYPES[(z + Math.floor(hash((seed * 17 + 4421) | 0) * 3)) % 3];   // 再往外：三種礁石輪流，一直都有
  if (z === 3 || z === 4) return at(type, z * ZONE + (12 + Math.floor(v * 24)) * T);   // 愛心和大香菇中間：放在斜下去之前的平底
  return at(type, z * ZONE + ((z === 1 ? 190 : 150) + Math.floor(v * (ZONE / T - (z === 1 ? 250 : 190) - LM_W[type] / T))) * T);
}
/** 八代灣：下水點在斷成兩截的船中間，往左是中段和船頭、往右是船尾段和碎片，兩段中間散著原木；船的外面三種礁石輪流，沒有盡頭 */
const WRECK_AT: Record<number, [WreckPart, number]> = { [-3]: ['logs', -1130 * T], [-2]: ['shipA', -910 * T], [-1]: ['shipB', -480 * T], 0: ['shipC', 70 * T], 1: ['shipD', 480 * T], 2: ['frag', 1010 * T], 3: ['logs', 1500 * T] };
function badaiLandmark(seed: number, z: number): Landmark {
  const v = hash((seed * 131 + z * 7127) | 0), at = WRECK_AT[z];
  const type: LandmarkType = at ? at[0] : REEF_TYPES[(Math.abs(z) + Math.floor(hash((seed * 17 + 4421) | 0) * 3)) % 3];
  return { type, w: LM_W[type], z, v, x: at ? at[1] : z * ZONE + (150 + Math.floor(v * (ZONE / T - 190 - LM_W[type] / T))) * T, y: floorY(seed) };
}
/** 東嶼坪：下水點左右兩邊第一處都是薰衣草丘，再來是玫瑰花園、桌形珊瑚、柱狀和團塊的珊瑚花園，四種輪流、沒有盡頭 */
const LAVENDER_TYPES: LandmarkType[] = ['meadow', 'roses', 'plates', 'garden'];
function lavenderLandmark(seed: number, z: number): Landmark {
  const v = hash((seed * 131 + z * 7127) | 0), n = z < 0 ? -1 - z : z, type = LAVENDER_TYPES[n % 4], w = LM_W[type];
  return { type, w, z, v, x: z * ZONE + (110 + Math.floor(v * (ZONE / T - 150 - w / T))) * T, y: floorY(seed) };
}
/** 小琉球箱網：立著的箱網、獨立礁、歪倒的、拆散的，往左、往右都是照這個順序輪流、沒有盡頭。下水點旁邊多半是立著的，其餘是歪倒的 */
const NETCAGE_TYPES: LandmarkType[] = ['cage', 'bommie', 'tilt', 'scrap'];
function netCageLandmark(seed: number, z: number): Landmark {
  const n = z < 0 ? -1 - z : z, v = hash((seed * 131 + z * 7127) | 0), side = hash((seed * 41 + Math.sign(z + 0.5) * 97) | 0);
  const type = NETCAGE_TYPES[(n + (side < 0.7 ? 0 : 2)) % 4], w = LM_W[type], off = (130 + Math.floor(v * 60)) * T;
  return { type, w, z, v, x: z < 0 ? (z + 1) * ZONE - off - w : z * ZONE + off, y: floorY(seed) };
}
export function landmark(seed: number, z: number): Landmark | null {
  if (isNetCage(seed)) return bare(seed, z) ? null : netCageLandmark(seed, z);
  if (isLavender(seed)) return bare(seed, z) ? null : lavenderLandmark(seed, z);
  if (isShilang(seed)) return shilangLandmark(seed, z);
  if (isBadai(seed)) return badaiLandmark(seed, z);
  if (z < 0 && (seed < 0 || bare(seed, z))) return null;   // 岸潛只有一邊（岸邊在左）；船潛往左、往右都有
  const h = hash((seed * 5381 + z * 9973) | 0), h2 = hash((seed * 131 + z * 7127) | 0);
  if (z !== 0 && h < 0.1) return null;
  const pick = (Math.floor(hash((seed * 17 + 4421) | 0) * 5) + Math.abs(z) * 2 + (hash((seed * 29 + z * 613) | 0) < 0.3 ? 1 : 0)) % 5;
  const type = LM_TYPES[pick], w = LM_W[type];
  const lx = z * ZONE + (150 + Math.floor(h2 * (ZONE / T - 190 - w / T))) * T;
  if (seed < 0 && (lx - 70 * T < SHORE_SLOPE || floorY(seed) - LM_TOP[type] < SHORE_MIN)) return null;   // 岸潛：大地形只放在平底，而且頂端要在水面下 2 公尺以深（水淺的那幾局放不下高的）
  return { type, w, z, v: h2, x: lx, y: floorY(seed) };
}
export function lmAt(seed: number, x: number): Landmark | null {
  const L = landmark(seed, Math.floor(x / ZONE));
  return L && x >= L.x - 8 * T && x <= L.x + L.w + 8 * T ? L : null;
}

/* ---------- 礁石海床：一根一根的，高度由種子決定 ---------- */
const CLEAR_X = 70 * T;   // 船潛：下水點左右各這麼多像素是空的沙地
export const GCOL = 6 * T;   // 一根多寬
const gcache = new Map<number, number>();
/** 這個位置的礁石比沙地高出多少像素（0 = 沙地） */
export function gh(seed: number, x: number): number {
  const col = Math.floor(x / GCOL), key = seed * 100003 + col;
  const hit = gcache.get(key);
  if (hit !== undefined) return hit;
  const cxm = col * GCOL + GCOL / 2;
  let v = 0;
  const sand = sandY(seed, cxm);
  if (seed < 0 ? sand >= SHORE_MIN + 8 * T : Math.abs(cxm) > CLEAR_X && !bare(seed, cxm)) {   // 船潛：下水點左右留一段沙地，兩邊都長礁石
    let fade = 1;   // 大地形周圍留一圈沙地
    const z0 = Math.floor(cxm / ZONE);
    for (const z of [z0 - 1, z0, z0 + 1]) {
      const L = landmark(seed, z);
      if (!L) continue;
      const d = cxm < L.x ? L.x - cxm : cxm > L.x + L.w ? cxm - L.x - L.w : 0;
      fade = Math.min(fade, Math.max(0, (d - 14 * T) / (46 * T)));
    }
    const u = cxm / (84 * T), i = Math.floor(u), f = u - i, sm = f * f * (3 - 2 * f);
    const a = hash((seed * 911 + i * 3571) | 0), b = hash((seed * 911 + (i + 1) * 3571) | 0);
    let n = Math.max(0, a + (b - a) * sm - 0.16) / 0.84;   // 大部分是礁石，中間夾著沙地水道
    if (isNetCage(seed)) n = Math.max(0, n - 0.5) * 1.6;   // 小琉球箱網是沙地：只有零星幾顆獨立礁
    const u2 = cxm / (23 * T), i2 = Math.floor(u2), f2 = u2 - i2;
    const r2 = hash((seed * 577 + i2 * 811) | 0), r3 = hash((seed * 577 + (i2 + 1) * 811) | 0);
    if (n > 0 && fade > 0) {
      const rough = (r2 + (r3 - r2) * f2) * 9 + (hash((seed * 13 + col * 7) | 0) - 0.5) * 3;
      v = Math.round((n * 34 + 5 + rough) * Math.min(1, fade * 1.4) * (seed < 0 ? 1 : Math.min(1, (Math.abs(cxm) - CLEAR_X) / (60 * T))));   // 這裡算的是舊圖的像素，最後才換
      if (seed < 0) v = Math.min(v, Math.round((sand - SHORE_MIN) / T));   // 岸潛的淺處：礁頂至少在水面下 2 公尺
    }
    if (v < 3) v = 0;
    v *= T;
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
    if ((F.k === 'rock' && x >= F.x - 1 * T && x <= F.x + 13 * T) || (F.k === 'flat' && x >= F.x - 2 * T && x <= F.x + 28 * T)) return Math.max(0, sandY(seed, x) - gh(seed, x) - (F.gy - F.hgt));
  }
  return 0;
}
/** 這個位置實心的表面在哪個高度（礁石加上上面的小石頭） */
export const groundY = (seed: number, x: number) => sandY(seed, x) - gh(seed, x) - rockAt(seed, x);

/** 地形最高比沙地高多少（像素）：礁石加石塊都比最高的大地形矮 */
export const terrainTop = (seed: number): number => (isBadai(seed) ? LM_TOP.shipD : isShilang(seed) ? LM_TOP.mushroom : isLavender(seed) ? LM_TOP.meadow : LM_TOP.cave);   // 八代灣的駕駛艙最高，其他是岩拱
/** 這一條直線上實心的部分，由上往下一段一段 [頂, 底]；碰在一起的併成一段，最下面那一段的底是沙地 */
export function solidSpans(seed: number, x: number): [number, number][] {
  const L = lmAt(seed, x), blocks: [number, number][] = [[groundY(seed, x), sandY(seed, x)]];
  if (L) for (const b of LM_SOLID[L.type]) if (x >= L.x + b[0] && x <= L.x + b[2]) blocks.push([L.y + b[1], L.y + b[3]]);
  const out: [number, number][] = [];
  for (const b of blocks.sort((p, q) => p[0] - q[0])) {
    const last = out[out.length - 1];
    if (last && b[0] <= last[1]) last[1] = Math.max(last[1], b[1]); else out.push(b);
  }
  return out;
}

/** 這一條直線上最高的實心表面 */
export const solidTop = (seed: number, x: number): number => solidSpans(seed, x)[0][0];
const EDGE = 1 * T;   // 舊圖的 1 像素：量東西有沒有卡進地形時最細看到這麼小
/** 這個大小的東西在這個位置會不會卡進礁石或大地形 */
export function solidAt(seed: number, x: number, y: number, hw: number, hh: number): boolean {
  for (let sx = x - hw + EDGE; ; sx += GCOL) {   // 身體底下每一根礁石都要看（寬的生物會跨好幾根）；兩邊各往內縮 EDGE
    const q = Math.min(sx, x + hw - EDGE);
    if (y + hh > groundY(seed, q)) return true;
    if (q >= x + hw - EDGE) break;
  }
  const L = lmAt(seed, x);
  if (!L) return false;
  for (const b of LM_SOLID[L.type]) {
    if (x + hw > L.x + b[0] && x - hw < L.x + b[2] && y + hh > L.y + b[1] && y - hh < L.y + b[3]) return true;
  }
  return false;
}
/** 大地形裡畫在前景、魚和人穿得過去的小石頭：住在礁石洞裡的生物可以把它當牆靠著（跟 LM_SOLID 同一種座標）。
 *  不直接改成實心：試過，岩拱底下的魚被擠到洞頂的比例會變高 */
const LM_DEN: Partial<Record<LandmarkType, number[][]>> = { cave: [[0, -10, 18, 0], [112, -10, 130, 0]].map(px) };   // 岩拱兩個洞口腳邊的石頭（對應 landmarks.ts 畫的）。舊圖上高 10 像素
/** 不是礁石的大地形（鐵殼）：住在礁石洞裡的不住這裡（沒有查到牠住沉船的資料，規格 8.3） */
const WRECK_PARTS: LandmarkType[] = ['shipA', 'shipB', 'shipC', 'shipD', 'frag', 'logs'], LM_NOT_ROCK: LandmarkType[] = ['wreck', 'plane', 'cage', 'tilt', 'scrap', ...WRECK_PARTS];
/** 這一點對住洞的生物來說是不是礁石：實心的地形（沉船和飛機不算），加上 LM_DEN 的石頭 */
export function denRock(seed: number, x: number, y: number): boolean {
  const L = lmAt(seed, x);
  if (L && LM_NOT_ROCK.includes(L.type)) return false;   // 平石旁的那一隻找洞口時，找的範圍會伸進旁邊的沉船：船殼不能當洞
  if (solidAt(seed, x, y, EDGE, 0)) return true;
  return !!L && (LM_DEN[L.type] ?? []).some(b => x >= L.x + b[0] && x < L.x + b[2] && y > L.y + b[1] && y <= L.y + b[3]);
}
const DEN_PROBE = 2 * T;   // 洞口前後各看多遠
/** 住在礁石洞裡的頭朝哪邊（1 = 右、-1 = 左）：洞口後面是礁石、前面是空的那一邊。x, y 是身體中心，hw 是半個身長，out 是露在外面幾像素。
 *  房主放的時候和每個人畫的時候都用這一個看，所以朝向不用另外傳 */
export function denFace(seed: number, x: number, y: number, hw: number, out: number): 1 | -1 {
  const m = x - hw + out;   // 頭朝左的話，洞口在這裡
  return denRock(seed, m + DEN_PROBE, y) && !denRock(seed, m - DEN_PROBE, y) ? -1 : 1;
}
const GAP_STEP = 2 * T;   // 量頭頂、腳下離實心多遠：每隔這麼遠看一點
/** 頭頂往上 max 像素內有沒有岩頂；有的話回傳離它多遠，沒有回傳 max（只有大地形才有岩頂） */
export function roofGap(seed: number, x: number, top: number, max: number): number {
  if (!lmAt(seed, x)) return max;
  for (let k = 0; k < max; k += GAP_STEP) if (solidAt(seed, x, top - k - EDGE, EDGE, EDGE)) return k;
  return max;
}
/** 腳下離實心的地面多遠（在大地形裡，地面可能是石頭或甲板，不只是海床）；超過 max 就回傳實際到海床的距離 */
export function floorGap(seed: number, x: number, bottom: number, max: number): number {
  if (lmAt(seed, x)) for (let k = 0; k < max; k += GAP_STEP) if (solidAt(seed, x, bottom + k + EDGE, EDGE, EDGE)) return k;
  return groundY(seed, x) - bottom;
}
/** 兩點之間有沒有被地形擋住（教練視線、伸手都用這個） */
export function lineBlocked(seed: number, x0: number, y0: number, x1: number, y1: number): boolean {
  const d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(d / (3 * T)));
  for (let i = 1; i < n; i++) {
    const t = i / n;
    if (solidAt(seed, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, EDGE / 2, EDGE / 2)) return true;
  }
  return false;
}

/* ---------- 小地形：每 CELL 一格 ---------- */
const fcache = new Map<number, Feature>();
export function feature(seed: number, i: number): Feature {
  const key = seed * 100003 + i, hit = fcache.get(key);
  if (hit) return hit;
  if (fcache.size > 4000) fcache.clear();
  const F = makeFeature(seed, i);
  fcache.set(key, F);
  return F;
}
/** 這一格長不長東西：船潛下水點那兩格、岸潛太淺的地方是空的。sand：這一格沙地的高度 */
const grows = (seed: number, i: number, sand: number): boolean => (seed < 0 ? sand >= SHORE_MIN + 14 * T : i >= 1 || (i <= -2 && !bare(seed, i)));
/** 這一格可以放海底垃圾：跟小地形一樣的範圍，另外大地形底下的沙地也可以 */
export const openCell = (seed: number, i: number): boolean => { const F = feature(seed, i); return grows(seed, i, F.gy + F.g0); };
function makeFeature(seed: number, i: number): Feature {
  const h = hash((seed * 7919 + i * 104729) | 0), h2 = hash((seed * 31 + i * 7907) | 0), h3 = hash((seed * 17 + i * 6133) | 0);
  const x = i * CELL + (6 + Math.floor(h2 * 14)) * T;
  if (lmAt(seed, i * CELL + 4 * T) || lmAt(seed, i * CELL + CELL - 4 * T)) return { k: 'lm', x, hgt: 0, v: h3, gy: isShilang(seed) ? sandY(seed, x) : floorY(seed), g0: 0 };
  const sand = Math.min(sandY(seed, x), sandY(seed, x + 12 * T));   // 斜坡上用比較高的那一邊，小地形才不會懸空
  const g0 = Math.min(gh(seed, x), gh(seed, x + 6 * T), gh(seed, x + 12 * T)), gy = sand - g0;
  let k: FeatureKind = 'sand';
  if (grows(seed, i, sand)) {
    if (h < 0.16) k = 'rock'; else if (h < 0.27) k = 'anem'; else if (h < 0.37) k = 'grass'; else if (h < 0.47) k = 'flat';
    else if (h < 0.62) k = 'coral'; else if (h < 0.70) k = 'fan'; else if (h < 0.78) k = 'eels';
    if (isLavender(seed)) k = h < 0.08 ? 'rock' : h < 0.17 ? 'anem' : h < 0.24 ? 'flat' : h < 0.62 ? 'coral' : h < 0.7 ? 'eels' : 'sand';   // 東嶼坪：珊瑚多，沒有海草和海扇
    if (isNetCage(seed)) k = h < 0.06 ? 'rock' : h < 0.16 ? 'coral' : h < 0.2 ? 'fan' : h < 0.46 ? 'eels' : 'sand';   // 小琉球箱網：空曠的沙地，花園鰻多
    if (isShilang(seed)) k = h < 0.1 ? 'rock' : h < 0.3 ? 'anem' : h < 0.36 ? 'flat' : h < 0.6 ? 'coral' : h < 0.65 ? 'fan' : h < 0.8 ? 'eels' : 'sand';   // 石朗：小丑魚（海葵）和花園鰻多
  }
  if (g0 > 0) {   // 礁石上長的是珊瑚、海扇、海葵；海草和花園鰻只在沙地
    if (k === 'grass' || k === 'eels') k = h3 < 0.55 ? 'coral' : 'fan';
    else if (k === 'sand') k = h < 0.88 ? 'coral' : 'anem';
  }
  const hgt = (k === 'rock' ? 5 + Math.floor(h3 * 8) : k === 'flat' ? 6 + Math.floor(h3 * 4) : k === 'coral' ? 8 + Math.floor(h3 * 10) : 0) * T;
  if (hgt > 0 && k !== 'coral' && (lmAt(seed, x - 14 * T) || lmAt(seed, x + 42 * T))) return { k: 'sand', x, hgt: 0, v: h3, gy, g0 };   // 大地形旁邊不放石塊和平台礁（教練會卡在岩拱口）
  if (seed < 0 && hgt > 0 && gy - hgt < SHORE_MIN) return { k: 'sand', x, hgt: 0, v: h3, gy, g0 };   // 岸潛：石塊的頂端離水面不到 2 公尺就不放
  return { k, x, hgt, v: h3, gy, g0 };
}

/** 這個範圍有沒有碰到海床上的珊瑚或海扇（碰到要罰錢） */
export function coralAt(seed: number, x0: number, x1: number, y0: number, y1: number): boolean {
  for (let i = Math.floor((x0 - 16 * T) / CELL), e = Math.floor(x1 / CELL); i <= e; i++) {
    const F = feature(seed, i);
    if (F.k !== 'coral' && F.k !== 'fan') continue;
    const w = (F.k === 'coral' ? 9 : 14) * T, h = F.k === 'coral' ? F.hgt : 16 * T;
    if (x1 > F.x + 1 * T && x0 < F.x + w && y1 > F.gy - h && y0 < F.gy) return true;
  }
  return false;
}

/* ---------- 教練的路線高度 ---------- */
/** 不考慮地形時教練的高度：大多貼著海床，偶爾往上游一段 */
export function coachY(seed: number, x: number): number {
  const sand = sandY(seed, x), deep = Math.min(1, Math.max(0, (sand - 120 * T) / (120 * T)));   // 淺的地方不往上游（水不夠深）
  const y = sand - COACH_ALT + Math.sin(x * 0.03 / T) * 3 * T - Math.pow(Math.max(0, Math.sin(x * 0.008 / T - 1.5)), 8) * COACH_RISE * deep;
  return seed < 0 ? Math.max(SURFACE_Y, Math.min(y, sand - 6 * T)) : y;   // 岸潛的淺處：貼著海床，最淺到水面
}
const CAVE_ROOF = [72 * T, 78 * T];   // 岩拱的屋頂：底面、頂面比沙地高多少（對應 LM_SOLID 的 cave）
/** 礁石加上面的石塊比沙地高多少 */
const reefTop = (seed: number, x: number): number => sandY(seed, x) - groundY(seed, x);
/** dir：教練往哪邊游（岸潛回程是 -1）；y：教練現在的深度（判斷是不是已經在岩拱的屋頂、沈船的甲板上方）；drift：這一局有沒有海流（有的話不鑽沈船的船艙） */
export function coachTargetY(seed: number, x: number, dir = 1, y = 1e9, drift = false): number {
  const F = isShilang(seed) && x > SHILANG.drop[0] ? SHILANG.deep : floorY(seed);   // 大地形都站在這一局的平底上（石朗有深淺兩片平底）
  let reef = 0;   // 前後一小段礁石（含石塊）最高有多高
  for (let k = -18; k <= 54; k += 6) reef = Math.max(reef, reefTop(seed, x + k * T * dir));
  const a = lmAt(seed, x - 14 * T * dir), b = lmAt(seed, x + 60 * T * dir), base = coachY(seed, x);
  if ((a && a.type === 'cave') || (b && b.type === 'cave')) {
    const on = lmAt(seed, x - 8 * T) || lmAt(seed, x + 8 * T);
    if (on && on.type === 'cave' && y < F - CAVE_ROOF[0]) return F - CAVE_ROOF[1] - 14 * T;   // 已經在屋頂上方：從上面越過
    if (on || lmAt(seed, x + 16 * T * dir)) {   // 岩拱：從底下鑽過（只看貼近的礁石）
      let near = 0;
      for (let k = -8; k <= 18; k += 2) near = Math.max(near, reefTop(seed, x + k * T * dir));
      return Math.max(F - 32 * T, Math.min(Math.max(base, F - 26 * T), F - near - 4 * T));
    }
    return Math.min(Math.max(base, F - 26 * T), sandY(seed, x) - reef - 6 * T);
  }
  if (isBadai(seed)) {
    const u = Math.abs(x) / T, room = sandY(seed, x) - reef - 6 * T;
    if (!drift && u < 960 && !(u > 60 && u < 900 && y < F - 118 * T)) return Math.min(F - routeAt(halfOf(x), Math.max(0, u + 4 * dir * Math.sign(x))) * T, room);   // 穿過船艙；已經在甲板上面的就從上面過
    if ([a, b].some(L => L && WRECK_PARTS.includes(L.type))) {   // 船很長：照前後這一段最高的地方越過去，不是整艘都用最高的駕駛艙
      let top = 0;
      for (let k = -18; k <= 70; k += 4) { const q = x + k * T * dir, L = lmAt(seed, q); if (L) for (const s of LM_SOLID[L.type]) if (q > L.x + s[0] - 8 * T && q < L.x + s[2] + 8 * T) top = Math.max(top, -s[1]); }
      return Math.min(base, top ? F - top - 14 * T : base, room);
    }
  }
  if (isShilang(seed)) {   // 大香菇：先下到半腰看得到整朵的深度，靠近了再從傘蓋上面越過去（回程也一樣）
    const u = (x - SHILANG.mushroom) / T, room = sandY(seed, x) - reef - 6 * T, top = F - LM_H.mushroom - 12 * T, near = u < -10 ? -10 - u : u > 108 ? u - 108 : 0;
    if (u > -120 && u < 230) return Math.max(SURFACE_Y, Math.min(room, top + Math.min(near * 0.8 * T, u < 0 ? 40 * T : 74 * T)));
  }
  const site = [a, b].find(L => L && (L.type === 'pier' || L.type === 'mailbox'));
  if (site) {
    const room = sandY(seed, x) - reef - 6 * T;
    if (site.type === 'pier') return Math.max(SURFACE_Y, Math.min(base, room, sandY(seed, site.x) - LM_H.pier - 8 * T));
    const m = site.x + 21 * T, near = Math.min(Math.abs(x - m), Math.abs(x + 34 * T * dir - m)) < 24 * T || (x < m) !== (x + 34 * T * dir < m);
    return Math.min(room, near ? F - LM_H.mailbox - 14 * T : F - 21 * T);   // 從郵筒上面過，再從愛心中間穿過去
  }
  const net = [a, b].find(L => L && (L.type === 'cage' || L.type === 'tilt'));
  if (net) return Math.min(sandY(seed, x) - reef - 6 * T, F - (net.type === 'cage' ? 30 : 24) * T);   // 箱網：從框的中間穿過去
  const h = Math.max(a ? LM_H[a.type] : 0, b ? LM_H[b.type] : 0);
  if (h > 0) return Math.min(base, F - h - 14 * T, sandY(seed, x) - reef - 6 * T);
  if (seed >= 0 && !isShallow(seed)) return base - reef;   // 貼著礁石的起伏
  return Math.max(SURFACE_Y, Math.min(base - reef, sandY(seed, x) - reef - 6 * T));   // 岸潛：斜坡的深度看教練所在的位置
}
