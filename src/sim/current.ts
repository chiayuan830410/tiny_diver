// 海流（規格 3a「放流」）：這一局有沒有、多快、往哪邊，和某個位置的水流多快。房主的規則和加入的人「自己先動」用同一份，兩邊才會被帶到一樣的位置。
import { BADAI, CURRENT } from '../rules.js';
import { bottomY, solidSpans, terrainTop } from '../terrain.js';
import { clamp, seedRoll } from '../util.js';

const { cell: CELL, bed: BED, lee: LEE } = CURRENT;
const COMES: [number, number] = [6151, 307], SPEED: [number, number] = [3571, 19];

/** 這一局的海流每秒幾像素（正的往右），跟教練帶隊的方向 way 一樣；沒有海流回傳 undefined。取整數：要原封不動放進快照，兩邊才用同一個數字 */
export function rollCurrent(seed: number, night: boolean, way: number): number | undefined {
  if (seed < 0 || night || seedRoll(seed, COMES) >= CURRENT.chance) return undefined;
  const [slow, fast] = CURRENT.knots;
  return way * Math.round((slow + (fast - slow) * seedRoll(seed, SPEED)) * CURRENT.knot);
}

/** 離底 z 像素的水流剩幾成（對數曲線） */
export const bedFactor = (z: number): number => clamp(Math.log(Math.max(z, BED.rough) / BED.rough) / Math.log(BED.full / BED.rough), 0, 1);
/** 擋著的東西後面 far 倍高度的地方，流慢了幾成：最慢的那一段之後照指數曲線恢復 */
export const leeCut = (far: number): number => LEE.cut * Math.exp(-Math.log(LEE.cut / 0.01) * Math.max(0, far - LEE.near) / (LEE.end - LEE.near));

// 地形整局不變，算過的格子記著：往上游找一趟要看一百多行，每一拍、每一顆小點都重算太慢。
const ROWS = Math.ceil(BADAI.floor / CELL), KEEP = 40000;
let memoSeed = NaN;
const columns = new Map<number, [number, number][]>(), cells = new Map<number, number>();
function spansAt(seed: number, col: number): [number, number][] {
  let s = columns.get(col);
  if (!s) columns.set(col, s = solidSpans(seed, (col + 0.5) * CELL));
  return s;
}
/** 這一格正中間的水流是這一局流速的幾倍；在實心的地形裡回傳 -1。dir：往哪邊流 */
function cellFactor(seed: number, dir: number, col: number, row: number): number {
  const key = (col * ROWS + row) * 2 + (dir > 0 ? 1 : 0), hit = cells.get(key);
  if (hit !== undefined) return hit;
  const y = (row + 0.5) * CELL, own = spansAt(seed, col), under = own.find(s => s[1] > y);   // 腳下第一塊實心的
  let f = -1;
  if (under && under[0] > y) {
    const floor = own[own.length - 1][0];
    const high = terrainTop(seed), look = Math.ceil(LEE.end * high / CELL);   // 擋得到這裡的最遠在幾格外
    let cut = 0;
    if (y > bottomY(seed) - high) for (let k = 1; k <= look; k++) for (const [top, bottom] of spansAt(seed, col - dir * k)) {
      if (top > y || bottom <= y) continue;
      const h = Math.min(bottom, floor) - top;   // 擋著的這一塊比這裡的海底高多少；懸空的算它自己多厚
      cut = Math.max(cut, leeCut((k - 0.5) * CELL / h));
    }
    f = bedFactor(under[0] - y) * (1 - cut);
  }
  cells.set(key, f);
  return f;
}

/** (x, y) 的水往旁邊流多快（像素/秒，正的往右）。u：這一局的海流（rollCurrent）。四周四格照距離平均，走過去才是慢慢變、不會一格一格跳；是石頭的格子不算 */
export function currentAt(seed: number, u: number | undefined, x: number, y: number): number {
  if (!u) return 0;
  if (seed !== memoSeed || cells.size > KEEP) { memoSeed = seed; columns.clear(); cells.clear(); }
  const gx = x / CELL - 0.5, rows = Math.ceil(bottomY(seed) / CELL), gy = clamp(y / CELL - 0.5, 0, rows - 1), c = Math.floor(gx), r = Math.min(Math.floor(gy), rows - 2), fx = gx - c, fy = gy - r;
  let sum = 0, weight = 0;
  for (const [i, j, w] of [[c, r, (1 - fx) * (1 - fy)], [c + 1, r, fx * (1 - fy)], [c, r + 1, (1 - fx) * fy], [c + 1, r + 1, fx * fy]]) {
    const f = w > 0 ? cellFactor(seed, Math.sign(u), i, j) : -1;
    if (f >= 0) { sum += f * w; weight += w; }
  }
  return weight ? u * sum / weight : 0;
}
