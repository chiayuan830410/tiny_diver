// 把畫好的圖整理成遊戲載入的資料。執行：npm run art（換了 tools/art/ 裡的圖，或改了 tools/looks/looks.json 之後要重跑）
//   tools/art/creatures/<key>.json  每一種生物的圖（一種一個檔，可以有好幾個樣子；欄位說明在同一個資料夾的 README.md）
//   tools/art/diver3.json、stand2.json  潛水員和教練：游泳兩格、站姿兩個、皇冠、泡泡
//   tools/looks/looks.json  每個樣子是哪一類、什麼時候出現、佔多少（規格 8.5「同一種有好幾個樣子」）
// 產生 src/art.ts（生物）和 src/client/diverart.ts（潛水員）。兩個檔都不要手改。
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';

type Rows = string[];
interface Frame { rows: Rows; body: [number, number]; bob: number }
interface SrcLook { id: string; name: string; kind: string; lengthCm: number; cellPx?: number; rows: Rows; pal: Record<string, string>; share: number | null; region: string; floored: boolean; mouth?: [number, number]; frames?: Record<'A' | 'B' | 'C', Frame> }
interface SrcSpecies { key: string; looks: SrcLook[] }
/** 一個樣子怎麼出現：type 哪一類；share 生成時抽到的比例；when 只在這種潛水出現；state 是暫時的狀態，生成時不抽 */
/** 樣子表一筆。type：主要的樣子｜雌雄｜年齡｜同時存在的體色型｜地區型｜暫時的狀態｜跟體型有關的。遊戲用到的是 share、when、state；
 *  condition（在哪種棲地、地區才有）、trigger（什麼情況下變成這個樣子）、source（依據）先記著，等對應的行為做了才用，不會寫進 art.ts */
interface LookRule { type: 'main' | 'sex' | 'age' | 'morph' | 'region' | 'state' | 'size'; share?: number; when?: 'night'; state?: boolean; condition?: string; trigger?: string; source?: string }

const DIR = 'tools/art/creatures', RULES = 'tools/looks/looks.json';
const species = readdirSync(DIR).filter(f => f.endsWith('.json')).sort().map(f => JSON.parse(readFileSync(`${DIR}/${f}`, 'utf8')) as SrcSpecies);

// 第一次：照圖檔裡已經有的資料起一份樣子表（只填查得到來源的比例；晚上的樣子、受驚的樣子照圖檔的分類）。之後這份表由查證的結果補，不再從圖檔覆蓋
const TYPE: Record<string, LookRule['type']> = { main: 'main', morphs: 'morph', age: 'age', sex: 'sex', night: 'state', alarm: 'state' };
const seed = (l: SrcLook): LookRule => ({ type: TYPE[l.kind], ...(l.kind === 'night' ? { when: 'night' as const } : l.kind === 'alarm' ? { state: true } : l.share !== null ? { share: l.share } : {}) });
const rules: Record<string, Record<string, LookRule>> = existsSync(RULES) ? JSON.parse(readFileSync(RULES, 'utf8')) : {};
for (const s of species) { const r = rules[s.key] ??= {}; for (const l of s.looks) r[l.id] ??= seed(l); }
for (const s of species) for (const id of Object.keys(rules[s.key])) if (!s.looks.some(l => l.id === id)) throw new Error(`${RULES}：${s.key} 沒有 ${id} 這個樣子的圖`);
writeFileSync(RULES, JSON.stringify(Object.fromEntries(species.map(s => [s.key, rules[s.key]])), null, 1) + '\n');

const check = (key: string, id: string, rows: Rows, pal: Record<string, string>): void => {
  if (!rows.length || rows.some(r => r.length !== rows[0].length)) throw new Error(`${key}/${id}：每一列要一樣長`);
  for (const ch of new Set(rows.join(''))) if (ch !== '.' && !pal[ch]) throw new Error(`${key}/${id}：調色盤沒有「${ch}」`);
};
const out: Record<string, unknown[]> = {};
for (const s of species) {
  if (s.looks[0]?.kind !== 'main') throw new Error(`${s.key}：第一個樣子要是主要的樣子`);
  out[s.key] = s.looks.map(l => {
    check(s.key, l.id, l.rows, l.pal);
    const f = l.frames;
    if (f) for (const k of ['B', 'C'] as const) check(s.key, l.id + k, f[k].rows, l.pal);
    const r = rules[s.key][l.id], rule = { type: r.type, share: r.share, when: r.when, state: r.state };
    if (rule.share !== undefined && !(rule.share >= 0 && rule.share <= 1)) throw new Error(`${RULES}：${s.key}/${l.id} 的 share 要在 0～1 之間`);
    return { id: l.id, name: l.name, ...rule, cellPx: l.cellPx, region: l.region || undefined, cm: l.lengthCm, floored: l.floored || undefined, rows: l.rows, pal: l.pal, mouth: l.mouth,
      swim: f ? (['B', 'C'] as const).map(k => ({ rows: f[k].rows, at: [f.A.body[0] - f[k].body[0], f.A.body[1] - f[k].body[1] + f[k].bob] })) : undefined };
  });
}
writeFileSync('src/art.ts', `// 由 tools/art.ts 產生（npm run art），不要手改。每一種生物的每個樣子：圖（一個字一格，都朝右；1 格是幾像素看 cellPx，沒寫就是 rules.ts 的 ART_CELL）和牠怎麼出現。
/** type：主要的樣子｜雌雄｜年齡｜同時存在的體色型｜地區型｜暫時的狀態｜跟體型有關的。share：生成時抽到的比例（有來源才填）；when：只在這種潛水出現；state：暫時的狀態，生成時不抽。
 *  cm：這個樣子的身長；floored：照身長算不到最小格數、被拉到最小的；mouth：嘴巴那一格；swim：游泳時輪流換上的另外幾格（at：左上角相對主圖左上角的格數） */
export interface LookArt { id: string; name: string; type: 'main' | 'sex' | 'age' | 'morph' | 'region' | 'state' | 'size'; share?: number; when?: 'night'; state?: boolean; cellPx?: number; region?: string; cm: number; floored?: boolean;
  rows: string[]; pal: Record<string, string>; mouth?: [number, number]; swim?: { rows: string[]; at: [number, number] }[] }
export const ART: Record<string, LookArt[]> = ${JSON.stringify(out)};
`);

// ---- 潛水員和教練
const D = JSON.parse(readFileSync('tools/art/diver3.json', 'utf8')), ST = JSON.parse(readFileSync('tools/art/stand2.json', 'utf8'));
const pose = (id: string) => { const o = ST.options.find((q: { id: string }) => q.id === id); return { rows: o.rows, coachRows: o.coachRows, crownAt: o.crownOffset }; };
const diver = {
  pal: { ...D.pal, ...ST.options[0].pal }, coachPal: { ...D.coach.pal, ...ST.options[0].coachPal }, suit: D.suitChars,
  swim: D.swim, coachSwim: D.coach.swim, wave: pose('C'), ready: pose('D'),
  crown: { rows: D.crown.rows, pal: D.crown.pal, at: D.crown.offsetSwim }, bubbles: { rows: D.bubbles, at: D.bubblesOffset, atCrown: D.bubblesOffsetWithCrown },
};
writeFileSync('src/client/diverart.ts', `// 由 tools/art.ts 產生（npm run art），不要手改。潛水員和教練的圖（一個字一格，都朝右）：
// swim 游泳兩格；wave 站著揮手（在岸上、船上等）；ready 準備下水；crown、bubbles 疊在游泳的圖上（at：左上角相對身體左上角的格數）。
// suit 是防寒衣的兩個字（亮面、陰影），照玩家的顏色換；教練用 coachPal 蓋過 pal。
export const DIVER_ART = ${JSON.stringify(diver)} as const;
`);
console.log(`art：${species.length} 種、${species.reduce((n, s) => n + s.looks.length, 0)} 個樣子`);
