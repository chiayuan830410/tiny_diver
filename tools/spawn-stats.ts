// 量出每一種生物在一局裡出現（生成）的機率和平均隻數，寫進 sim-data/spawn-rates.md（最新的一份），並留一份 sim-data/v版本號-spawn-rates.md。改了生成規則後執行：npm run stats
// 做法：模擬很多局，每局照一局平均會經過的格數（rules.ts 的 CELLS_PER_DIVE）生成海床，統計每種生物有沒有出現。
// 只算「有沒有生成在教練經過的範圍內」，不代表一定會游進畫面（靠近水面的大型生物，貼著海床游的人不一定看得到）。
import { readFileSync, writeFileSync } from 'node:fs';
// 網址是執行時才組出來的，TypeScript 不知道是哪個檔案，所以標明型別來自同名的 src/（跟 test/sim.test.ts 一樣的寫法）
const V = '?v=' + JSON.parse(readFileSync('dist/js/version.json', 'utf8')).version;
const { newGame } = await import('../dist/js/sim/game.js' + V) as typeof import('../src/sim/game.js');
const { spawnCell } = await import('../dist/js/sim/spawn.js' + V) as typeof import('../src/sim/spawn.js');
const { SPECIES } = await import('../dist/js/species.js' + V) as typeof import('../src/species.js');
const { CELLS_PER_DIVE, RARITY, CELL, o } = await import('../dist/js/rules.js' + V) as typeof import('../src/rules.js');

const N = +process.argv[2] || 4000, met = new Array(SPECIES.length).fill(0), total = new Array(SPECIES.length).fill(0);
for (let k = 0; k < N; k++) {
  const g = newGame([{ id: 'P0', name: 'a', ci: 0 }], 1 + k * 13), d = g.divers.get('P0')!, per = new Array(SPECIES.length).fill(0);
  let last = 0;
  for (let i = 1; i <= CELLS_PER_DIVE; i++) {
    d.x = g.coach.x = i * CELL - o(200);   // 人跟著往前，太遠的生物釋放掉，跟實際遊戲一樣
    g.cr = g.cr.filter(c => Math.abs(c.x - d.x) - c.vw < o(400));
    spawnCell(g, i);
    for (const c of g.cr) if (c.id > last) per[c.sp]++;
    last = g.cid - 1;
  }
  per.forEach((n, sp) => { if (n) met[sp]++; total[sp] += n; });
}
const pct = (v: number) => (v >= 0.995 ? '100%' : v >= 0.1 ? (v * 100).toFixed(0) + '%' : v >= 0.01 ? (v * 100).toFixed(1) + '%' : (v * 100).toFixed(2) + '%');
const tier = { S: 'S 傳說', A: 'A 稀有', B: 'B 常見的驚喜', C: 'C 常客' };
const rows = SPECIES.map((s, i) => `| ${i} | ${s.name} | ${s.rare ? tier[s.rare] + '（設定平均 ' + RARITY[s.rare] + ' 次）' : s.school ? '成群' : '常見'} | ${pct(met[i] / N)} | ${(total[i] / N).toFixed(total[i] / N < 0.1 ? 3 : 1)} |`);
const table = `<!-- spawn-stats:start -->\nv${JSON.parse(readFileSync('dist/js/version.json', 'utf8')).version}，模擬 ${N} 局量出來的（\`npm run stats\` 重新產生）。「一局出現的機率」是這種生物有生成在教練經過的範圍內的機率，不代表一定會游進畫面。\n\n| # | 生物 | 類別 | 一局出現的機率 | 平均每局幾隻 |\n|---|---|---|---|---|\n${rows.join('\n')}\n<!-- spawn-stats:end -->`;
const FILE = 'sim-data/spawn-rates.md', version = JSON.parse(readFileSync('dist/js/version.json', 'utf8')).version;
const page = readFileSync(FILE, 'utf8');
if (!page.includes('<!-- spawn-stats:start -->')) throw new Error(FILE + ' 裡找不到 spawn-stats 標記');
const out = page.replace(/<!-- spawn-stats:start -->[\s\S]*<!-- spawn-stats:end -->/, table);
writeFileSync(FILE, out);                                                   // 最新的一份
writeFileSync(`sim-data/v${version}-spawn-rates.md`, out.replace('（最新）', `（v${version}）`));   // 這個版本的留底
console.log(['bluewhale', 'sperm', 'humpback', 'orca', 'whale', 'manta', 'napo', 'gt', 'turtle'].map(k => { const i = SPECIES.findIndex(s => s.key === k); return SPECIES[i].name + ' ' + pct(met[i] / N); }).join('、'));
