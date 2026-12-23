// 把 tools/info/info.json 的「體型」整理成 src/sizes.ts：每一種用來算畫面大小的身長（公分）和它是哪一種數字。
// 執行：npm run sizes（改了 info.json 的體型之後要重跑）。規則見規格 8.3「生物畫多大」
import { readFileSync, writeFileSync } from 'node:fs';

type Basis = 'common' | 'max' | 'colony';
const INFO = JSON.parse(readFileSync('tools/info/info.json', 'utf8')) as Record<string, { size?: string | null }>;
// 群體生物（珊瑚、軟珊瑚、海鰓、群體海鞘、僧帽水母）：資料給的是整叢最大能長到多大，不是一般看到的大小，
// 所以先不套公式、維持原本的圖；等群體大小的分布訂好再處理（規格 8.3）
const COLONIAL = new Set(['n45_acropora', 'n45_pocillopora', 'n45_galaxea', 'n45_lobophyllia', 'n45_diploastrea', 'n45_turbinaria', 'n45_plerogyra', 'n45_tubastraea',
  'n45_heliopora', 'n45_tubipora', 'n41_sarcophyton', 'n41_sinularia', 'seapen', 'n41_virgularia', 'i3_didemnum', 'i3_physalia']);
const NUM = String.raw`(\d+(?:\.\d+)?)\s*(公分|公尺|毫米|公釐)`;
const cm = (v: string, unit: string) => +v * (unit === '公尺' ? 100 : unit === '公分' ? 1 : 0.1);
const first = (text: string, lead: string) => { const m = text.match(new RegExp(lead + NUM)); return m ? cm(m[1], m[2]) : null; };

const out: Record<string, [number, Basis]> = {}, count = { common: 0, max: 0, colony: 0, none: 0 };
for (const [key, v] of Object.entries(INFO)) {
  const text = v.size ?? '';
  // 有寫「常見／成體／通常」的用那個數字；沒有就用「最大」後面的數字（沒寫最大的，用第一個數字）
  const common = first(text, '(?:常見|成體|通常)[^\\d，；。]{0,8}'), max = first(text, '最大[^\\d，；。]{0,10}') ?? first(text, '');
  const size: [number, Basis] | null = COLONIAL.has(key) ? (max ?? common) != null ? [(max ?? common)!, 'colony'] : null : common != null ? [common, 'common'] : max != null ? [max, 'max'] : null;
  if (!size) { count.none++; continue; }
  out[key] = size; count[size[1]]++;
}
writeFileSync('src/sizes.ts', `// 由 tools/sizes.ts 產生，不要手改。每種生物的身長（公分）和它是哪一種數字：
// 'common' 常見體長、'max' 最大體長（算畫面大小時會打折）、'colony' 群體的大小（先不套公式）。沒列的是還沒有體長資料。
export const SIZES: Record<string, [number, 'common' | 'max' | 'colony']> = ${JSON.stringify(out)};
`);
console.log(`常見 ${count.common} 種、最大 ${count.max} 種、群體 ${count.colony} 種、沒有資料 ${count.none} 種`);
