// 每一種用來算畫面大小的身長（公分）：從 tools/info/info.json 的「體型」讀出來。規則見規格 8.5「生物畫多大」。
// 圖是照這個身長畫的（tools/art/creatures/）；test/sim.test.ts 用這裡的數字檢查圖的大小跟規則對不對得上。
import { readJson } from './format.ts';
export type Basis = 'common' | 'max';
const NUM = String.raw`(\d+(?:\.\d+)?)\s*(公分|公尺|毫米|公釐)`;
const cm = (v: string, unit: string) => +v * (unit === '公尺' ? 100 : unit === '公分' ? 1 : 0.1);
const first = (text: string, lead: string) => { const m = text.match(new RegExp(lead + NUM)); return m ? cm(m[1], m[2]) : null; };
/** key → [身長（公分）, 是哪一種數字]：有寫「常見／成體／通常」的用那個數字；沒有就用「最大」後面的數字（沒寫最大的，用第一個數字）。沒有體長資料的不列 */
export function bodySizes(): Record<string, [number, Basis]> {
  const out: Record<string, [number, Basis]> = {};
  for (const [key, v] of Object.entries(readJson('tools/info/info.json') as Record<string, { size?: string | null }>)) {
    const text = v.size ?? '';
    const common = first(text, '(?:常見|成體|通常)[^\\d，；。]{0,8}'), max = first(text, '最大[^\\d，；。]{0,10}') ?? first(text, '');
    if (common != null) out[key] = [common, 'common']; else if (max != null) out[key] = [max, 'max'];
  }
  return out;
}
