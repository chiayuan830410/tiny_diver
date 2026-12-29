// 把 tools/flow/flow.json（每種生物遇到海流會怎樣，200 種都有一筆）寫成 src/flow.ts（SPEC 8.5 表的「有海流的時候」欄由 tools/table.ts 產生）。執行：npm run flow
//   act    feed 到迎流那一側吃浮游生物｜face 待在原地、面向水流｜against 頂著流游｜lee 躲到流慢的地方｜drift 跟著水漂｜none 不變
//   share  這一種裡有幾成的個體會這樣做（沒寫就是全部）
//   sink   插在沙裡的：流越強露出來的越短，太快就整條縮回去
//   level  資料是哪裡來的：species 就是這一種｜genus、family、order 借同屬、同科、同目的（of 寫借哪一種）｜guild 借同一類食性的｜group 牠那一整群量過｜null 沒有
import { writeFileSync } from 'node:fs';
import { jsonLine, readJson, keepGroups } from './format.ts';

const KEEP = keepGroups(), D = readJson('tools/flow/flow.json') as { key: string; act: string; share?: number; sink?: boolean }[];
const missing = [...KEEP.keys()].filter(k => !D.some(x => x.key === k));
if (missing.length) throw new Error('flow.json 少了：' + missing.join('、'));
const out = Object.fromEntries(D.filter(x => x.act !== 'none' && KEEP.has(x.key)).map(x => [x.key, { act: x.act, ...(x.share !== undefined && { share: x.share }), ...(x.sink && { sink: true }) }]));
writeFileSync('src/flow.ts', `// 由 tools/flow.ts 產生，不要手改。有海流的時候會改變行為的物種（來源、借哪一種的資料在 tools/flow/flow.json）；沒列的照平常。
export interface Flow { act: 'feed' | 'face' | 'against' | 'lee' | 'drift'; share?: number; sink?: boolean }
export const FLOWS: Record<string, Flow> = ${jsonLine(out)};
`);
console.log('flow', Object.keys(out).length, 'unchanged', D.length - Object.keys(out).length);
