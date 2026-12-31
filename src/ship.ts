// 八代灣沈船的形狀（規則和畫圖共用）。單位是舊圖的像素（OLD_PX；9.4 = 1 公尺）：u 離下水點多遠、v 離沙地多高。
// 照查到的資料：總長約 200 公尺、沙地 40 公尺深、甲板約 27 公尺深、翹起來的船頭約 22 公尺深、船尾的ㄇ字形桅杆約 20 公尺深；斷成兩截，船頭那一半後來又斷開。
import { BADAI, OLD_PX } from './rules.js';

export interface Half {
  side: 1 | -1;
  /** 實心的部分 [左, 頂, 右, 底] */
  solid: [number, number, number, number][];
  hatch: [number, number][];
  /** 教練帶大家穿過船艙的路線 [u, v] */
  route: [number, number][];
}
export const DECK = 124, SKIN = 8, FORE = 160, FORE_U = 740, TEAR: [number, number] = [470, 520], EXIT: [number, number] = [38, 68];
/** 船頭是圓弧的（照 yori 給的照片）：從 u 開始收，最外面在離沙地 v 的高度 */
export const ROUND = { u: 780, v: 70, out: 125, up: 90, down: 40 };
/** 船尾、船頭的外緣在離沙地 v 的地方是 u 多少 */
export const endAt = (side: number, v: number): number => (side > 0 ? (v >= 60 ? 890 : 852 + (v - 8) * 0.73) : v >= ROUND.v ? ROUND.u + ROUND.out * Math.sqrt(Math.max(0, 1 - ((v - ROUND.v) / ROUND.up) ** 2)) : 868 + 37 * Math.sqrt(1 - ((ROUND.v - v) / ROUND.v) ** 2));
/** 外緣是斜的：一階一階排出來，中間留一個游得出去的破洞 */
const slope = (side: number, top: number): Half['solid'] => { const out: Half['solid'] = []; for (let v = 8; v < top; v += 6) if (v + 6 <= EXIT[0] || v >= EXIT[1]) { const u = Math.min(endAt(side, v), endAt(side, v + 6)); out.push([Math.min(u, endAt(side, Math.min(v + 12, FORE))) - 10, v + 6, u, v]); } return out; };
export const STERN: Half = {
  side: 1, hatch: [[180, 260], [400, 470], [600, 640]],
  solid: [
    [76, SKIN, 854, 0], [72, DECK, 180, 116], [260, DECK, 400, 116], [470, DECK, 600, 116], [640, DECK, 892, 116],   // 船底、甲板
    [310, 116, 316, 56], [310, 26, 316, 0], [520, 116, 526, 108], [520, 77, 526, 0], [690, 116, 696, 60], [690, 28, 696, 0],   // 隔艙和門
    [100, 74, 160, 68], [270, 74, 310, 68], [316, 74, 380, 68], [486, 74, 520, 68], [722, 80, 840, 74],   // 夾層
    [120, 19, 200, 8], [132, 29, 186, 19], [330, 19, 420, 8],   // 貨艙裡的原木
    [560, 44, 648, 8], [526, 74, 548, 70],   // 主機、機艙的走道
    [690, 162, 810, 157], [690, 157, 695, 145], [805, 157, 810, DECK], ...slope(1, 116),   // 駕駛艙、船尾
  ],
  route: [[0, 20], [40, 30], [76, 44], [290, 41], [330, 42], [390, 46], [486, 93], [600, 93], [676, 45], [704, 45], [840, 53], [900, 53], [960, 24]],
};
export const BOW: Half = {
  side: -1, hatch: [[170, 260], [380, 440], [570, 640]],
  solid: [
    [76, SKIN, 470, 0], [520, SKIN, 852, 0], [72, DECK, 170, 116], [260, DECK, 380, 116], [440, DECK, 465, 116], [526, DECK, 570, 116], [640, DECK, 746, 116], [740, FORE, 780, 152], [780, 157, 810, 150], [740, 152, 746, 116],
    [320, 116, 326, 58], [320, 28, 326, 0], [660, 116, 666, 60], [660, 30, 666, 0], [780, 152, 786, 64], [780, 33, 786, 0],
    [92, 76, 150, 70], [272, 76, 320, 70], [442, 76, 472, 70], [520, 76, 556, 70], [690, 80, 740, 74], [786, 106, 868, 100],
    [350, 19, 440, 8], [356, 30, 430, 19], [362, 41, 420, 30], [186, 19, 270, 8], [570, 19, 640, 8],
    ...slope(-1, 152),
  ],
  route: [[0, 20], [40, 30], [76, 44], [300, 42], [334, 43], [352, 56], [430, 56], [470, 46], [650, 44], [676, 45], [764, 48], [796, 49], [870, 53], [910, 53], [970, 24]],
};
export const halfOf = (x: number): Half => (x < 0 ? BOW : STERN);
/** 船身這裡最高到哪裡；不在船身裡是 0（斷開的地方也是 0） */
export function hullTop(side: number, u: number): number {
  if (u < 72 || u > 906 || (side < 0 && u > TEAR[0] && u < TEAR[1])) return 0;
  if (side > 0 || u < FORE_U) return DECK;
  return u <= ROUND.u ? FORE : ROUND.v + ROUND.up * Math.sqrt(Math.max(0, 1 - ((u - ROUND.u) / ROUND.out) ** 2));
}
export const inHull = (side: number, u: number, v: number): boolean => v > 0 && v < hullTop(side, u) && u < endAt(side, v);
/** 路線在 u 的高度 */
export function routeAt(h: Half, u: number): number {
  const r = h.route, i = r.findIndex(p => p[0] >= u);
  if (i <= 0) return i ? r[r.length - 1][1] : r[0][1];
  const [a, b] = [r[i - 1], r[i]]; return a[1] + (b[1] - a[1]) * (u - a[0]) / (b[0] - a[0]);
}
/** 下潛繩：上端綁著水面的浮球，下端綁在斷口旁邊甲板的欄杆上（照 yori 給的照片；u 是離下水點多遠，y 是離水面多深） */
export const LINE = { x0: 36, x1: 82, y1: BADAI.floor / OLD_PX - DECK - 6.4 };
export const lineX = (y: number): number => LINE.x0 + (LINE.x1 - LINE.x0) * y / LINE.y1;
/** 這一點（像素，下水點在 x = 0）在不在船艙裡 */
export const inHold = (x: number, y: number): boolean => inHull(Math.sign(x) || 1, Math.abs(x) / OLD_PX, (BADAI.floor - y) / OLD_PX);
/** x 左右 half 像素裡，船身最高的地方在哪個高度（像素）；不在船身上面回傳 undefined */
export function deckOver(x: number, half: number): number | undefined {
  const side = Math.sign(x) || 1, u = Math.abs(x) / OLD_PX, w = half / OLD_PX, top = Math.max(hullTop(side, u), hullTop(side, u - w), hullTop(side, u + w));
  return top ? BADAI.floor - top * OLD_PX : undefined;
}
