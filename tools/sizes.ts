// 每一種用來算畫面大小的身長（公分）：從 tools/info/info.json 的「體型」讀出來（怎麼讀在 size-text.ts）。規則見規格 8.5「生物畫多大」。
// 圖是照這個身長畫的（tools/art/creatures/）；test/sim.test.ts 用這裡的數字檢查圖的大小跟規則對不對得上。
import { readJson } from './format.ts';
import { readSize, type Basis } from './size-text.ts';
/** key → [身長（公分）, 是哪一種數字]：有寫常見值的用常見值，沒有就用最大值（算大小時會打折）。沒有體長資料的不列 */
export function bodySizes(): Record<string, [number, Basis]> {
  const out: Record<string, [number, Basis]> = {};
  for (const [key, v] of Object.entries(readJson('tools/info/info.json') as Record<string, { size?: string | null }>)) {
    const { common, max } = readSize(v.size ?? '');
    if (common != null) out[key] = [common, 'common']; else if (max != null) out[key] = [max, 'max'];
  }
  return out;
}
