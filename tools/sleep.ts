// 把 tools/sleep/sleep.json（每種生物怎麼睡）寫成 src/sleep.ts。執行：npm run sleep
// sleep.json：{ key: { mode, time, where, level, source, note, cocoon? } }；mode 的列舉值見 src/species.ts 的 SleepMode。沒列的生物是 unknown。
// cocoon（包不包黏液繭）：{ who, text, level, source, note }；who：'all' 每個樣子都包、'none' 查到不包、'unknown' 查了沒有可靠紀錄，或列出會包的樣子（圖檔的 id）。沒寫 cocoon 的是沒查到。
import { writeFileSync } from 'node:fs';
import { jsonLine, readJson, keepGroups } from './format.ts';

const MODES = ['rest', 'crevice', 'bury', 'swim', 'attached', 'unknown'];
const D = readJson('tools/sleep/sleep.json') as Record<string, { mode: string; cocoon?: { who: string | string[] } }>;
for (const [k, v] of Object.entries(D)) if (!MODES.includes(v.mode)) throw new Error(`${k} 的 mode 不在列舉值裡：${v.mode}`);
for (const [k, { cocoon }] of Object.entries(D)) if (cocoon && !Array.isArray(cocoon.who) && !['all', 'none', 'unknown'].includes(cocoon.who)) throw new Error(`${k} 的 cocoon.who 不在列舉值裡：${cocoon.who}`);
const KEEP = keepGroups();   // 只寫遊戲裡有的物種；沒留下的資料還在 sleep.json
const out = Object.fromEntries(Object.keys(D).sort().filter(k => KEEP.has(k) && D[k].mode !== 'unknown').map(k => [k, D[k].mode]));
const cocoons = Object.fromEntries(Object.keys(D).sort().flatMap(k => { const who = D[k].cocoon?.who; return KEEP.has(k) && (who === 'all' || Array.isArray(who)) ? [[k, who]] : []; }));
writeFileSync('src/sleep.ts', `// 由 tools/sleep.ts 產生，不要手改。每種生物怎麼睡；沒列的是 'unknown'。
import type { SleepMode } from './species.js';
export const SLEEP: Record<string, SleepMode> = ${jsonLine(out)};
/** 睡覺時哪些樣子包黏液繭：'all' 每個樣子，或樣子的 id；沒列的不畫（查到不包，或沒查到） */
export const COCOON: Record<string, 'all' | string[]> = ${jsonLine(cocoons)};
`);
console.log('sleep', Object.keys(out).length);
