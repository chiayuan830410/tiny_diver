// 把一批查證過的生物加進遊戲的資料。執行：npm run add-species -- 批次.json extras.json [要跳過的 key ...]
// 批次檔：JSON，{ "species": [[key, 中文名, 學名, 罰金萬, 野外的習性, 遊戲裡的規則, TS 欄位, rows, pal], ...] }。檔名（不含 .json）會拿來當 tools/depths/ 裡的檔名，不要跟現有的重複。
// 以前各批的批次檔（Python 字典的寫法）2026-12-24 刪掉了：加進去之後就沒有程式再讀它們，內容也過時了，要查在 git 歷史裡。
// extras：JSON 陣列，每筆 key、depth、depth_basis、act、act_conf、act_basis、day_visible、source，
//   加上拆好欄的習性（size、depth_text、depth_usual、habitat、diet、social、human、other）和睡法（sleep_mode、sleep_time、sleep_where、sleep_level、sleep_source）。
// 寫進：src/species.ts（圖和行為）、tools/info/info.json、tools/sleep/sleep.json、tools/depths/、tools/diel/diel.json。
// 之後要跑：npm run depths、npm run diel、npm run sleep、npm run table。
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { jsonLine, num, readJson } from './format.ts';

type Row = [key: string, name: string, sci: string, fine: number, habits: string, rules: string, ts: string, rows: string[], pal: Record<string, string>];
const NORM = ['size', 'depth_usual', 'habitat', 'diet', 'social', 'human', 'other'] as const;
type Extra = { key: string; depth?: (number | null)[] | null } & Partial<Record<typeof NORM[number] | 'depth_text' | 'depth_basis' | 'act' | 'act_conf' | 'act_basis' | 'source'
  | 'sleep_mode' | 'sleep_time' | 'sleep_where' | 'sleep_level' | 'sleep_source', string | null>> & { day_visible?: boolean | null };

const [batch, extras, ...skip] = process.argv.slice(2);
if (!batch || !extras) throw new Error('用法：npm run add-species -- 批次.json extras.json [要跳過的 key ...]');
const depthFile = 'tools/depths/' + basename(batch);
if (existsSync(depthFile)) throw new Error(depthFile + ' 已經有了：批次檔換個檔名，免得蓋掉別批的深度資料');   // 還沒寫任何檔案之前就檢查
const { species } = readJson(batch) as { species: Row[] };
const X = new Map((readJson(extras) as Extra[]).map(x => [x.key, x]));
const source = readFileSync('src/species.ts', 'utf8'), keys = new Set([...source.matchAll(/key: '(\w+)'/g)].map(m => m[1]));
const sleep = readJson('tools/sleep/sleep.json'), info = readJson('tools/info/info.json'), diel = readJson('tools/diel/diel.json') as object[];
const depths: object[] = [], added: string[] = [];

for (const [key, name, sci, fine, habits, rules, ts, rawRows, rawPal] of species) {
  if (skip.includes(key)) continue;
  if (keys.has(key)) throw new Error('key 重複：' + key);
  keys.add(key);
  const x = X.get(key);
  if (!x) throw new Error('extras 沒有這一種：' + key);
  const pal = rawPal, drawn = rawRows, width = Math.max(...drawn.map(r => r.length)), rows = drawn.map(r => r.padEnd(width, '.'));
  if (![...rows.join('')].every(ch => ch === '.' || ch in pal)) throw new Error('圖裡有配色表沒有的顏色：' + key);
  const fields = ts.replace(/,?\s*(minY|maxY): \d+/g, '');   // 深度一律用深度表
  added.push(`  { key: '${key}', name: '${name}', fine: ${num(fine * 10)}, hw: ${num(width / 2)}, hh: ${num(rows.length / 2)}, left: true, ${fields},
    rows: ${jsonLine(rows).replace(/"/g, "'")}, pal: { ${Object.entries(pal).map(([k, v]) => `${k}: '${v}'`).join(', ')} } },\n`);
  // 沒查到的欄位寫成 null 而不是省略，看資料時才分得出「沒查到」和「忘了填」
  const norm = Object.fromEntries(NORM.map(f => [f, x[f] ?? null]));
  info[key] = { sci, rules, source: x.source ?? null, depth: x.depth_text ?? null, ...norm };
  if (!Object.values(norm).some(Boolean)) info[key].raw = habits;   // 舊格式的批次：習性還沒拆欄
  const { sleep_time = 'unknown', act = 'both', act_conf = 'low' } = x;
  if (x.sleep_mode) sleep[key] = { mode: x.sleep_mode, time: sleep_time, where: x.sleep_where ?? null, level: x.sleep_level ?? null, source: x.sleep_source ?? null, note: null };
  if (x.depth?.length) depths.push({ key, depth: x.depth, basis: x.depth_basis ?? null });
  diel.push({ key, name, sci, act, conf: act_conf, basis: x.act_basis ?? null, source: x.source ?? null, day_visible: x.day_visible ?? null });
}
// 清單的結尾：SPECIES 開頭之後第一個單獨一行的 ];。不靠「後面接著什麼」來找：清單後面的程式會變（2026-12-24 加了大小的公式之後，原本的找法就找不到了）
const start = source.search(/^export const SPECIES\b/m), end = start < 0 ? -1 : source.indexOf('\n];\n', start) + 1;
if (end < 1) throw new Error('src/species.ts 裡找不到物種清單的結尾');
writeFileSync('src/species.ts', source.slice(0, end) + added.join('') + source.slice(end));
const dump = (o: unknown, path: string) => writeFileSync(path, JSON.stringify(o, null, 1));
dump(sleep, 'tools/sleep/sleep.json'); dump(info, 'tools/info/info.json'); dump(diel, 'tools/diel/diel.json');
dump(depths, depthFile);
console.log('added', added.length, 'total', keys.size);
