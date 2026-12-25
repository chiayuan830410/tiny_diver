// 把 tools/diel/diel.json（每種生物白天活動還是夜行）寫成 src/diel.ts（SPEC 8.5 表的「日夜」欄由 tools/table.ts 產生）。執行：npm run diel
// 遊戲裡的分法：
//   day   白天活動 → 只在白天的潛水出現
//   night 夜行性、白天看不到（或不確定看不看得到）→ 只在夜潛出現
//   both  日夜都看得到 → 都出現。夜行性但白天看得到在休息的（躲在洞口的金鱗魚、白天成群的笛鯛…）也算這一類
import { writeFileSync } from 'node:fs';
import { jsonLine, readJson, keepGroups } from './format.ts';

const KEEP = keepGroups();   // 只寫遊戲裡有的物種；沒留下的資料還在 diel.json
const D = (readJson('tools/diel/diel.json') as { key: string; act: string; day_visible?: boolean | null }[]).filter(x => KEEP.has(x.key));
const out: Record<string, 'day' | 'night'> = {};
for (const x of D) {
  if (x.act === 'day') out[x.key] = 'day';
  else if (x.act === 'night' && x.day_visible !== true) out[x.key] = 'night';
}
writeFileSync('src/diel.ts', `// 由 tools/diel.ts 產生，不要手改。每種生物的日夜活動：'day' 只在白天的潛水出現、'night' 只在夜潛出現；沒列的日夜都出現。
export const DIEL: Record<string, 'day' | 'night' | 'both'> = ${jsonLine(out)};
`);
const groups = Object.values(out), day = groups.filter(g => g === 'day').length;
console.log('diel day', day, 'night', groups.length - day, 'both', D.length - groups.length);
