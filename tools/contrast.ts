// 量小生物在岩石前面看不看得清楚（規格第 2 節「海、礁石、沙地怎麼畫」），寫進 sim-data/terrain-contrast.md。改了岩石的顏色或花紋後執行：npm run contrast
// 做法：用幾個種子畫出真的礁石和石塊，把每一種小生物的每個樣子隨機擺在石頭前面很多次，量兩件事：
//   顏色差：生物每一格跟岩石平均顏色差多少（ΔE，差 10 以下就很接近了）
//   輪廓：身體邊緣跟緊鄰的岩石顏色差超過 EDGE_DE 的比例（花紋很多的石頭會讓這個變低，光看平均顏色看不出來）
// 這是用顏色算的，不等於人眼實際的感覺；用途是跟上一版的岩石比、找出要特別看一眼的。
import { readdirSync, writeFileSync } from 'node:fs';
import { readJson } from './format.ts';
import { type Lab, lab, dE, mean, tone } from './color.ts';
const V = '?v=' + readJson('dist/js/version.json').version;
const { paintGround, reefMass, GROUND_COLORS, GROUND_PART } = await import('../dist/js/client/seascape.js' + V) as typeof import('../src/client/seascape.js');
const { ART_CELL, SAND_Y, OLD_PX, ROCK_ART } = await import('../dist/js/rules.js' + V) as typeof import('../src/rules.js');
const { GCOL, gh } = await import('../dist/js/terrain.js' + V) as typeof import('../src/terrain.js');
const { hash } = await import('../dist/js/util.js' + V) as typeof import('../src/util.js');

const SMALL = 130;       // 圖寬幾像素以下算小生物
const EDGE_DE = 15;      // 邊緣兩邊的顏色差超過這麼多，輪廓才算看得出來
const TRIES = 60;        // 每個樣子擺幾次
const SEEDS = [78740, 4242, 7, 1234, 909], FROM = 200, WIDE = 2400, HIGH = 170;   // 量哪幾局、從第幾格開始、多寬、沙面往上多高（格）

const hexRgb = (h: string): number[] => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

/** 一種岩石：好幾塊畫面，每一格的顏色（null = 不是岩石） */
interface Rock { name: string; pics: (Lab | null)[][] }
const sandCell = Math.floor(SAND_Y / ART_CELL + 0.5), top = sandCell - HIGH;
const grounds = SEEDS.map(s => paintGround(s, FROM, top, WIDE, HIGH)!), labs = GROUND_COLORS.map(lab);
const part = (name: string, [first, n]: readonly [number, number]): Rock => ({ name, pics: grounds.map(g => Array.from(g, v => v >= first && v < first + n ? labs[v] : null)) });
/** 上一版的礁石：一根一根的單色，頂上亮一條，零星的深色點和縫。對照用 */
function oldRock(): Rock {
  const [body, edge, dot, crack] = ['#5d564c', '#7b7163', '#4a443c', '#39342e'].map(h => lab(hexRgb(h)));
  return { name: '上一版', pics: SEEDS.map(seed => {
    const m = reefMass(seed, FROM, WIDE), pic: (Lab | null)[] = new Array(WIDE * HIGH).fill(null);
    for (let i = 0; i < WIDE; i++) {
      const px = (FROM + i + 0.5) * ART_CELL, col = Math.floor(px / GCOL), high = gh(seed, px) / OLD_PX, hh = hash((seed * 31 + col * 131) | 0), x = (px - col * GCOL) / OLD_PX;
      for (let j = Math.max(0, m.top[i] - top); j < HIGH && high > 0; j++) {
        const y = ((top + j + 0.5) * ART_CELL - SAND_Y) / OLD_PX + high, dx = Math.floor(hh * 4), dy = 4 + Math.floor(hh * Math.max(1, high - 6));
        pic[j * WIDE + i] = hh > 0.9 && x >= 2 && x < 3 && y >= 2 && y < 2 + Math.min(6, high - 2) ? crack : x >= dx && x < dx + 2 && y >= dy && y < dy + 2 ? dot : y < 2 ? edge : body;
      }
    }
    return pic;
  }) };
}
interface Drawing { rows: string[]; pal: Record<string, string>; cellPx?: number; id: string; name: string }
/** 一個樣子在這種岩石前面：顏色差、輪廓看得出來的比例 */
function measure(L: Drawing, rock: Rock, avg: Lab): { diff: number; edge: number } {
  const w = Math.max(...L.rows.map(r => r.length)), h = L.rows.length, cell = (x: number, y: number): Lab | null => { const c = L.pal[L.rows[y]?.[x]]; return c ? lab(hexRgb(c)) : null; };
  const body: Lab[] = [], rim: { x: number; y: number; c: Lab }[] = [];   // rim：身體外面緊鄰的那一格在哪、裡面那一格的顏色
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = cell(x, y); if (!c) continue;
    body.push(c);
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!cell(x + a, y + b)) rim.push({ x: x + a, y: y + b, c });
  }
  let hit = 0, all = 0, seq = 1;
  const next = (n: number): number => Math.floor(hash(seq++ * 7919) * n);
  for (let k = 0, tries = 0; k < TRIES && tries < TRIES * 200; tries++) {
    const pic = rock.pics[next(rock.pics.length)], x0 = next(WIDE - w - 2) + 1, y0 = next(HIGH - h - 2) + 1;
    if (!pic[(y0 + (h >> 1)) * WIDE + x0 + (w >> 1)]) continue;   // 身體中心要在石頭前面
    k++;
    for (const r of rim) { const g = pic[(y0 + r.y) * WIDE + x0 + r.x]; if (g) { all++; if (dE(g, r.c) >= EDGE_DE) hit++; } }
  }
  return { diff: mean(body.map(c => dE(c, avg))), edge: hit / all };
}

const rocks = [oldRock(), part('礁石', GROUND_PART.rock), part('石塊、平石', GROUND_PART.stone)], tones = rocks.map(r => tone(r.pics.flat().filter(v => v !== null)));
interface Row { name: string; wide: number; at: { diff: number; edge: number }[] }
const rows: Row[] = [];
for (const f of readdirSync('tools/art/creatures').filter(f => f.endsWith('.json'))) {
  const d = readJson('tools/art/creatures/' + f) as { name: string; looks?: Drawing[] };
  for (const L of d.looks ?? []) {
    const wide = Math.max(...L.rows.map(r => r.length)) * (L.cellPx ?? ART_CELL);
    if (wide <= SMALL) rows.push({ name: d.name + (d.looks!.length > 1 ? '・' + L.name : ''), wide, at: rocks.map((r, i) => measure(L, r, tones[i].avg)) });
  }
}
rows.sort((a, b) => a.at[1].edge - b.at[1].edge);
const pct = (v: number): string => (v * 100).toFixed(0) + '%', LOW = 0.6;   // 輪廓看得出來的不到這麼多，列出來要人看一眼
const line = (r: Row): string => `| ${r.name} | ${r.wide} | ${r.at.map(a => `${a.diff.toFixed(0)}／${pct(a.edge)}`).join(' | ')} |`;
const head = `| 生物 | 圖寬（像素） | ${rocks.map(r => r.name).join(' | ')} |\n|---|---|${rocks.map(() => '---|').join('')}`;
const worse = rows.filter(r => r.at[1].diff < r.at[0].diff && r.at[1].edge < r.at[0].edge);
const page = `# 小生物在岩石前面看不看得清楚

\`npm run contrast\` 產生，不要手改。量法寫在 \`tools/contrast.ts\` 最上面。每一格是「顏色差（ΔE）／輪廓看得出來的比例」。只量圖寬 ${SMALL} 像素以下的 ${rows.length} 個樣子。

| | ${rocks.map(r => r.name).join(' | ')} |
|---|${rocks.map(() => '---|').join('')}
| 岩石自己的花紋起伏（ΔE；上限 ${ROCK_ART.maxNoise}） | ${tones.map(t => t.noise.toFixed(1)).join(' | ')} |
| 小生物的顏色差，平均 | ${rocks.map((_, i) => mean(rows.map(r => r.at[i].diff)).toFixed(1)).join(' | ')} |
| 輪廓看得出來的比例，平均 | ${rocks.map((_, i) => pct(mean(rows.map(r => r.at[i].edge)))).join(' | ')} |
| 顏色差不到花紋起伏 3 倍的有幾個 | ${rocks.map((_, i) => rows.filter(r => r.at[i].diff < 3 * tones[i].noise).length).join(' | ')} |
| 輪廓看得出來的不到 ${pct(LOW)} 的有幾個 | ${rocks.map((_, i) => rows.filter(r => r.at[i].edge < LOW).length).join(' | ')} |

## 在礁石前輪廓看得出來的不到 ${pct(LOW)} 的

${head}
${rows.filter(r => r.at[1].edge < LOW).map(line).join('\n')}

## 比上一版不清楚的：顏色差和輪廓兩樣都變小（${worse.length} 個）

${head}
${worse.map(line).join('\n')}

## 全部（輪廓最不清楚的在前面）

${head}
${rows.map(line).join('\n')}
`;
writeFileSync('sim-data/terrain-contrast.md', page);
console.log(page.split('\n## 全部')[0]);
