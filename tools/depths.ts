// 把 tools/depths/*.json（每種生物常出現的深度）寫成 src/depths.ts，並更新 SPEC.md 的深度表。
// 執行：npm run depths（中文名從 dist/ 讀，所以會先 build）
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { jsonLine, num, readJson } from './format.ts';
// 網址是執行時才組出來的，TypeScript 不知道是哪個檔案，所以標明型別來自同名的 src/（跟 spawn-stats.ts 一樣的寫法）
const V = '?v=' + readJson('dist/js/version.json').version;
const { SPECIES } = await import('../dist/js/species.js' + V) as typeof import('../src/species.js');

type Entry = { key?: string; depth?: [number | null, number | null] | null; peak?: number | null; basis?: string | null };
const D = new Map<string, Entry>();
for (const f of readdirSync('tools/depths').filter(f => f.endsWith('.json')).sort())
  for (const x of readJson('tools/depths/' + f) as Entry[]) if (x.key) D.set(x.key, x);

const DEEP = 27;     // 野外比遊戲的海（30 公尺）還深的：放在最深的這一段
const NO_MAX = 999;  // 資料沒寫最深到哪裡
const out: Record<string, number[]> = {}, rows: string[] = [], none: string[] = [], deep: string[] = [];
for (const { key, name } of SPECIES) {
  const x = D.get(key), lo = x?.depth?.[0];
  if (!x?.depth || lo == null) { none.push(name); continue; }
  const hi = x.depth[1] ?? NO_MAX, gameLo = Math.min(lo, DEEP);
  if (lo > DEEP) deep.push(name);
  const peak = x.peak;   // 資料有寫通常在哪個深度、又不在範圍正中間的才填
  out[key] = peak != null ? [gameLo, hi, peak] : [gameLo, hi];
  const h2 = Math.min(hi, Math.max(gameLo + 10, 40)), mu = peak ?? (gameLo + h2) / 2, best = Math.min(30, Math.max(0, mu));
  const sd = (d: number) => Math.max(1.5, (d < mu ? mu - gameLo : h2 - mu) / 2);
  const fit = (d: number) => Math.min(1, Math.exp(-0.5 * (((d - mu) / sd(d)) ** 2 - ((best - mu) / sd(best)) ** 2)));
  const pc = (d: number) => fit(d) >= 0.005 ? Math.round(fit(d) * 100) + '%' : '0';
  // 依據照「字」截斷，不能用 slice：slice 會把罕用字（佔兩個編碼單位）切成半個
  const basis = [...(x.basis || '').replace(/\|/g, '／').replace(/\n/g, ' ')].slice(0, 60).join('');
  rows.push(`| ${name} | ${lo}～${hi === NO_MAX ? '更深' : hi} | ${num(Math.min(30, mu))} | ${[2, 5, 10, 20, 30].map(pc).join(' | ')} | ${basis} |`);
}
const total = Object.keys(out).length;
const table = `<!-- depths:start -->
有深度資料 ${total} 種；沒有資料、不設限制 ${none.length} 種。野外通常比 30 公尺深的 ${deep.length} 種放在遊戲最深的 ${DEEP}～30 公尺（不符合野外）：${deep.join('、') || '無'}。

沒有深度資料的：${none.join('、') || '無'}。

| 生物 | 資料的深度（公尺） | 遊戲裡最常出現（公尺） | 2 公尺 | 5 公尺 | 10 公尺 | 20 公尺 | 30 公尺 | 依據 |
|---|---|---|---|---|---|---|---|---|
${rows.join('\n')}
<!-- depths:end -->`;
const spec = readFileSync('SPEC.md', 'utf8'), block = /<!-- depths:start -->.*?<!-- depths:end -->/s;
if (!block.test(spec)) throw new Error('SPEC.md 裡找不到 depths 標記');
writeFileSync('src/depths.ts', `// 由 tools/depths.ts 產生，不要手改。每種生物常出現的深度（公尺）。
export const DEPTHS: Record<string, [number, number, number?]> = ${jsonLine(out)};
`);
writeFileSync('SPEC.md', spec.replace(block, () => table));   // 用函式：表格內容裡如果有 $ 才不會被當成取代符號
console.log('depths', total, 'none', none.length, 'deep', deep.length);
