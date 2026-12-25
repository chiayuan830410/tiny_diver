// 睡覺時的黏液繭長什麼樣子（規格 8.3「睡覺」）：照魚的圖往外長一圈，算成一張字串圖。只算形狀，不碰畫布，所以測試可以直接跑。
import { COCOON_ART as A } from '../rules.js';
import { hash } from '../util.js';

/** 圖裡的字：f 裡面很淡的一層、e 膜的邊、s 黏在膜上的小顆粒、. 沒有東西 */
const alpha = (a: number): string => A.tint + Math.round(a * 255).toString(16).padStart(2, '0');
export const cocoonPal = (): Record<string, string> => ({ f: alpha(A.film), e: alpha(A.edge), s: '#ffffff' + alpha(A.speck).slice(-2) });

/** 魚的圖（朝右）→ 繭的圖。每一邊比魚的圖多 COCOON_ART.gap 格，疊上去時左上角要往左上移這麼多 */
export function cocoonRows(rows: readonly string[]): string[] {
  const g = A.gap, W = rows[0].length + 2 * g, H = rows.length + 2 * g;
  const body = (x: number, y: number): boolean => (rows[y - g]?.[x - g] ?? '.') !== '.';
  const near = (x: number, y: number): boolean => {   // 離身體 gap 格以內（圓的）；身體下面只到 under 格
    for (let dy = -A.under; dy <= g; dy++) for (let dx = -g; dx <= g; dx++) if (dx * dx + dy * dy <= g * g + 1 && body(x + dx, y + dy)) return true;
    return false;
  };
  const bag = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => near(x, y)));
  for (const row of bag) for (let x = row.indexOf(true), end = row.lastIndexOf(true); x >= 0 && x <= end; x++) row[x] = true;   // 鰭和尾巴的凹口補平：膜是撐開的，不會凹進去
  for (let x = 0; x < W; x++) { const ys = bag.flatMap((row, y) => (row[x] ? [y] : [])); for (let y = ys[0]; y <= ys[ys.length - 1]; y++) bag[y][x] = true; }
  const on = (x: number, y: number): boolean => !!bag[y]?.[x];
  const mid = (x: number): number => { const ys = rows.flatMap((r, y) => (r[x] !== '.' ? [y] : [])); return g + (ys[0] + ys[ys.length - 1]) / 2; };   // 嘴、尾巴在圖的最前面和最後面那一欄的正中間
  const cols = rows[0].length, mouth = mid(cols - 1), tail = mid(0);
  return bag.map((row, y) => row.map((inside, x) => {
    if (!inside) return '.';
    const edge = !on(x - 1, y) || !on(x + 1, y) || !on(x, y - 1) || !on(x, y + 1), r = hash(x * 131 + y * 7919 + W * 31);
    const open = (x >= g + cols && Math.abs(y - mouth) < 1) || (x < g && Math.abs(y - tail) < 1);   // 嘴前面、尾巴後面的開口
    if (edge) return open || r < A.torn ? 'f' : 'e';
    return r < A.specks && !body(x, y) ? 's' : 'f';   // 真的小顆粒連魚前面的膜上也有，但一格就蓋掉一隻眼睛，所以只畫在魚的外面
  }).join(''));
}
