// 把 tools/sleep/sleep.json（每種生物怎麼睡）寫成 src/sleep.ts。執行：npm run sleep
// sleep.json：{ key: { mode, time, where, level, source, note } }；mode 的列舉值見 src/species.ts 的 SleepMode。沒列的生物是 unknown。
import { writeFileSync } from 'node:fs';
import { jsonLine, readJson, keepGroups } from './format.ts';

const MODES = ['rest', 'crevice', 'cocoon', 'bury', 'swim', 'attached', 'unknown'];
const D = readJson('tools/sleep/sleep.json') as Record<string, { mode: string }>;
for (const [k, v] of Object.entries(D)) if (!MODES.includes(v.mode)) throw new Error(`${k} 的 mode 不在列舉值裡：${v.mode}`);
const KEEP = keepGroups();   // 只寫遊戲裡有的物種；沒留下的資料還在 sleep.json
const out = Object.fromEntries(Object.keys(D).sort().filter(k => KEEP.has(k) && D[k].mode !== 'unknown').map(k => [k, D[k].mode]));
writeFileSync('src/sleep.ts', `// 由 tools/sleep.ts 產生，不要手改。每種生物怎麼睡；沒列的是 'unknown'。
import type { SleepMode } from './species.js';
export const SLEEP: Record<string, SleepMode> = ${jsonLine(out)};
`);
console.log('sleep', Object.keys(out).length);
