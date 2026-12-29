// 把畫好的圖整理成遊戲載入的資料。執行：npm run art（換了 tools/art/ 裡的圖，或改了 tools/looks/looks.json 之後要重跑）
//   tools/art/creatures/<key>.json  每一種生物的圖（一種一個檔，可以有好幾個樣子；欄位說明在同一個資料夾的 README.md）
//   tools/art/looks.json  潛水員的四個造型，全部姿勢都在裡面（房間的也是）
//   tools/art/diver3.json、stand2.json、walk.json、tankswap.json  教練的圖（coachRows）、皇冠、泡泡、氣瓶的顏色；裡面沒有寫 coach 的是上一版的潛水員，遊戲不用了
//   tools/art/boat.json    船潛的潛水船（人後面、人前面兩層）
//   tools/art/room.json    房間畫面（潛店）裡的氣瓶和 BCD
//   tools/art/litter.json  海底垃圾：海裡的和圖鑑的
//   research/looks-nature/looks-table.json  查證整理好的樣子表：每個樣子是哪一類、什麼時候出現、佔多少（規格 8.5）
//   → tools/looks/looks.json  遊戲實際用的那一份（這個工具產生的，不要手改）
// 產生 src/art.ts（生物）、src/client/diverart.ts（潛水員）、src/client/boatart.ts（船）、src/client/roomart.ts（房間）和 src/client/litterart.ts（海底垃圾）。五個檔都不要手改。
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';

type Rows = string[];
interface Frame { rows: Rows; body: [number, number]; bob: number }
interface SrcLook { id: string; name: string; kind: string; lengthCm: number; rows: Rows; pal: Record<string, string>; share: number | null; region: string; floored: boolean; mouth?: [number, number]; blowhole?: [number, number]; frames?: Record<'A' | 'B' | 'C', Frame> }
interface SrcSpecies { key: string; looks: SrcLook[] }
/** 樣子表一筆。type：代表圖｜雌雄｜年齡｜同時存在的體色型｜地區型｜暫時的狀態｜跟體型有關的。遊戲用到的是 share、when、state、common（自然界最常見的樣子，只有跟代表圖不同時才標）；
 *  condition（在哪種棲地、地區才有）、trigger（什麼情況下變成這個樣子）、source（依據）先記著，等對應的行為做了才用，不會寫進 art.ts */
interface LookRule { type: 'main' | 'sex' | 'age' | 'morph' | 'region' | 'state' | 'size'; share?: number; when?: 'night'; state?: boolean; common?: true; condition?: string; trigger?: string; source?: string; note?: string }

const DIR = 'tools/art/creatures', RULES = 'tools/looks/looks.json';
const species = readdirSync(DIR).filter(f => f.endsWith('.json')).sort().map(f => JSON.parse(readFileSync(`${DIR}/${f}`, 'utf8')) as SrcSpecies);

// 樣子表：每個樣子怎麼出現。來源照順序：① 查證整理好的表（research/looks-nature/looks-table.json：spawn.weights 是「白天、台灣一帶礁區」每個樣子的比例，
// 已經套完規則：別的海域的、住在別的棲地的幼魚、暫時的狀態都是 0，沒有數字的不出現、剩下的算給最常見的樣子；只有文字規則、不逐隻抽的沒有 weights，只出現最常見的樣子）；
// ② 表上沒有這一種：用圖檔自己帶的比例（有來源才有）；③ 都沒有：只出現最常見的樣子。結果寫到 tools/looks/looks.json（遊戲實際用的那一份，給人看和給測試對，不要手改）
const TABLE = 'research/looks-nature/looks-table.json';
interface Researched { type: string; rule?: string; condition?: Record<string, unknown> | null; trigger?: unknown; basis?: string }
/** mainLook：代表圖的 id；commonLook：自然界最常見的樣子的 id，沒寫就是代表圖 */
interface ResearchedSpecies { mainLook?: string; commonLook?: string; looks: Record<string, Researched>; spawn: { weights?: Record<string, number>; byRule?: string } }
const table: Record<string, ResearchedSpecies> = existsSync(TABLE) ? JSON.parse(readFileSync(TABLE, 'utf8')) : {};
const TYPE: Record<string, LookRule['type']> = { main: 'main', morphs: 'morph', morph: 'morph', age: 'age', sex: 'sex', region: 'region', night: 'state', alarm: 'state', state: 'state', sizeLinked: 'size' };
const text = (v: unknown): string | undefined => (v == null ? undefined : typeof v === 'string' ? v : Object.entries(v as object).map(([k, x]) => `${k}：${typeof x === 'string' ? x : JSON.stringify(x)}`).join('；'));
const unmatched: string[] = [];
function ruleOf(key: string, l: SrcLook, first: boolean): LookRule {
  const sp = table[key]?.looks ? table[key] : undefined, r = sp?.looks[l.id], w = sp?.spawn?.weights;
  const night = r ? r.condition?.timeOfDay === '夜' : l.kind === 'night', type = first ? 'main' : TYPE[r?.type ?? l.kind];
  if (!type) throw new Error(`${key}/${l.id}：不認得的分類 ${r?.type ?? l.kind}`);
  if (sp && !r) unmatched.push(`${key}/${l.id}`);
  const share = sp ? (w ? w[l.id] ?? 0 : undefined) : l.share ?? undefined;   // 表上有這一種：照表（只有文字規則、沒有比例的不抽）；表上沒有：用圖檔帶的
  const state = !night && TYPE[r?.type ?? l.kind] === 'state' && !(share! > 0);   // 暫時的狀態（受驚、求偶…）：生成時不抽。表上給了比例的例外（平常就是那個樣子）；晚上的樣子另外算
  return { type, ...(night ? { when: 'night' as const } : state && !first ? { state: true } : share !== undefined ? { share } : {}),
    ...(!first && sp?.commonLook === l.id ? { common: true as const } : {}),
    condition: text(r?.condition), trigger: text(r?.trigger), source: r ? [r.basis, r.rule].filter(Boolean).join('｜') : undefined, note: first ? sp?.spawn?.byRule : undefined };
}
const rules: Record<string, Record<string, LookRule>> = {};
// 代表圖是圖檔裡的第一個（不看 id 是不是叫 main）；跟樣子表的 mainLook 要一致，commonLook 也要真的有圖
for (const s of species) {
  const { mainLook: m, commonLook: c } = table[s.key] ?? {};
  if (m && m !== s.looks[0].id) throw new Error(`${s.key}：樣子表的代表圖是 ${m}，圖檔的第一個是 ${s.looks[0].id}`);
  if (c && !s.looks.some(l => l.id === c)) throw new Error(`${s.key}：樣子表的 commonLook 是 ${c}，圖檔沒有這個樣子`);
}
for (const s of species) rules[s.key] = Object.fromEntries(s.looks.map((l, i) => [l.id, ruleOf(s.key, l, i === 0)]));
for (const [key, sp] of Object.entries(table)) if (sp?.looks && rules[key]) for (const id of Object.keys(sp.looks)) if (!rules[key][id]) unmatched.push(`${key}/${id}（表上有、沒有圖）`);
writeFileSync(RULES, JSON.stringify(rules, null, 1) + '\n');

const check = (key: string, id: string, rows: Rows, pal: Record<string, string>): void => {
  if (!rows.length || rows.some(r => r.length !== rows[0].length)) throw new Error(`${key}/${id}：每一列要一樣長`);
  for (const ch of new Set(rows.join(''))) if (ch !== '.' && !pal[ch]) throw new Error(`${key}/${id}：調色盤沒有「${ch}」`);
};
const out: Record<string, unknown[]> = {};
for (const s of species) {
  if (s.looks[0]?.kind !== 'main') throw new Error(`${s.key}：第一個樣子要是代表圖（kind 是 main）`);
  out[s.key] = s.looks.map(l => {
    check(s.key, l.id, l.rows, l.pal);
    const f = l.frames;
    if (l.blowhole && (l.rows[l.blowhole[1]]?.[l.blowhole[0]] ?? '.') === '.') throw new Error(`${s.key}/${l.id}：呼吸孔 ${l.blowhole} 那一格沒有畫東西`);
    if (f) for (const k of ['B', 'C'] as const) check(s.key, l.id + k, f[k].rows, l.pal);
    const r = rules[s.key][l.id], rule = { type: r.type, share: r.share, when: r.when, state: r.state, common: r.common };
    if (rule.share !== undefined && !(rule.share >= 0 && rule.share <= 1)) throw new Error(`${RULES}：${s.key}/${l.id} 的 share 要在 0～1 之間`);
    return { id: l.id, name: l.name, ...rule, region: l.region || undefined, cm: l.lengthCm, floored: l.floored || undefined, rows: l.rows, pal: l.pal, mouth: l.mouth, blowhole: l.blowhole,
      swim: f ? (['B', 'C'] as const).map(k => ({ rows: f[k].rows, at: [f.A.body[0] - f[k].body[0], f.A.body[1] - f[k].body[1] + f[k].bob] })) : undefined };
  });
}
writeFileSync('src/art.ts', `// 由 tools/art.ts 產生（npm run art），不要手改。每一種生物的每個樣子：圖（一個字一格，都朝右；1 格 = rules.ts 的 ART_CELL 像素）和牠怎麼出現。
/** type：代表圖｜雌雄｜年齡｜同時存在的體色型｜地區型｜暫時的狀態｜跟體型有關的。share：生成時抽到的比例（有來源才填）；when：只在這種潛水出現；state：暫時的狀態，生成時不抽；common：自然界最常見的樣子（跟代表圖不同時才標，沒有人標就是第一個）。
 *  cm：這個樣子的身長；floored：照身長算不到最小格數、被拉到最小的；mouth：嘴巴那一格；blowhole：呼吸孔那一格（用肺呼吸的才有：鯨豚的噴氣孔、海龜海蛇的鼻孔）；swim：游泳時輪流換上的另外幾格（at：左上角相對主圖左上角的格數） */
export interface LookArt { id: string; name: string; type: 'main' | 'sex' | 'age' | 'morph' | 'region' | 'state' | 'size'; share?: number; when?: 'night'; state?: boolean; common?: true; region?: string; cm: number; floored?: boolean;
  rows: string[]; pal: Record<string, string>; mouth?: [number, number]; blowhole?: [number, number]; swim?: { rows: string[]; at: [number, number] }[] }
export const ART: Record<string, LookArt[]> = ${JSON.stringify(out)};
`);

// ---- 潛水員和教練
const D = JSON.parse(readFileSync('tools/art/diver3.json', 'utf8')), ST = JSON.parse(readFileSync('tools/art/stand2.json', 'utf8')), WK = JSON.parse(readFileSync('tools/art/walk.json', 'utf8')), SW = JSON.parse(readFileSync('tools/art/tankswap.json', 'utf8'));
const pose = (id: string): Rows => ST.options.find((q: { id: string }) => q.id === id).coachRows;
const { note: _look, tank, crownAt, fin, finDex, belt, looks } = JSON.parse(readFileSync('tools/art/looks.json', 'utf8'));
/** 揮手的圖換成背著滿的氣瓶：滿的那一支蓋在原本那一支上面。被頭髮、手遮住的地方不蓋 */
const withFull = (rows: Rows): Rows => rows.map((r, y) => [...r].map((c, x) => { const f = tank.full[y - tank.onBack[1]]?.[x - tank.onBack[0]] ?? '.', u = tank.used[y - tank.onBack[1]]?.[x - tank.onBack[0]]; return f !== '.' && c === u ? f : c; }).join(''));
/** 游泳兩格裡，比較遠的那隻腳的蛙鞋在哪幾列（都在最左邊 FIN_W 格）：少一隻蛙鞋的圖就是拿掉這一塊，四個造型的腳都在同一個位置 */
const FAR_FIN = [[8, 9, 10], [6, 7, 8]], FIN_W = 5;
const withoutFin = (rows: Rows, frame: number): Rows => rows.map((r, y) => (FAR_FIN[frame].includes(y) ? '.'.repeat(FIN_W) + r.slice(FIN_W) : r));
const POSES = ['swim', 'walk', 'don'] as const, ONE = ['wave', 'ready', 'waveCarry'] as const;
const first = Object.values(looks as Record<string, any>)[0];
for (const [id, L] of Object.entries(looks as Record<string, any>)) {   // 四個造型的同一張圖要一樣大：氣瓶、皇冠、泡泡疊上去的位置是共用的
  const same = (name: string, rows: Rows, base: Rows): void => {
    check(id, name, rows, L.pal);
    if (rows.length !== base.length || rows[0].length !== base[0].length) throw new Error(`${id}/${name}：四個造型的同一張圖要一樣大`);
  };
  L.pal = { b: '#e04040', B: '#a82c2c', ...SW.fullPal, ...L.pal };
  for (const k of POSES) L[k].forEach((r: Rows, i: number) => same(k + i, r, first[k][i]));
  for (const k of ONE) same(k, L[k], first[k]);
  for (const k of Object.keys(first.swap)) same(k, L.swap[k], first.swap[k]);
  check(id, 'head', L.room.head, L.pal); same('stand', L.room.stand, first.room.stand); L.room.walk.forEach((r: Rows, i: number) => same('roomWalk' + i, r, first.room.walk[i]));
  L.waveFull = withFull(L.wave);
  for (const k of ['used', 'full'] as const) check(id, 'tank ' + k, tank[k], L.pal);   // 換氣瓶時單獨畫的氣瓶也用這個造型的調色盤
  L.swimOne = L.swim.map(withoutFin);
  const [light, dark] = [L.swim[0][6][0], L.swim[0][9][0]];   // 這個造型的蛙鞋：近的那隻是亮的顏色、遠的那隻是暗的
  if (light === '.' || dark === '.') throw new Error(`${id}：游泳的圖腳的位置變了，找不到蛙鞋的顏色`);
  for (const [k, rows] of [['fin', fin], ['finDex', finDex]] as [string, Rows][]) { L[k] = rows.map(r => r.replace(/[bB]/g, c => (c === 'b' ? light : dark))); check(id, k, L[k], L.pal); }
}
for (const k of ['rows', 'dex']) check('belt', k, belt[k], belt.pal);
const diver = {
  suit: D.suitChars, looks,
  coach: { pal: { ...D.pal, ...D.coach.pal, ...ST.options[0].pal, ...ST.options[0].coachPal }, swim: D.coach.swim, wave: pose('C'), ready: pose('D'), waveCarry: WK.waveCarry.coachRows,
    walk: WK.walk.map((f: { coachRows: Rows }) => f.coachRows), don: WK.don.map((f: { coachRows: Rows }) => f.coachRows) },
  belt, tank, crown: { rows: D.crown.rows, pal: D.crown.pal, at: crownAt }, bubbles: { rows: D.bubbles, pal: D.pal, at: D.bubblesOffset },
};
writeFileSync('src/client/diverart.ts', `// 由 tools/art.ts 產生（npm run art），不要手改。潛水員（looks：四個造型）和教練（coach）的圖（一個字一格，都朝右），兩種人的姿勢一樣：
// swim 游泳兩格；wave 站著揮手（在船上等）；ready 準備下水（從船上跨出去）；
// 岸潛的（腳上是防滑鞋）：waveCarry 拿著蛙鞋揮手（在岸上等）；walk 拿著蛙鞋走路四格；don 站著穿蛙鞋兩格；
// 只有潛水員：swimOne 少一隻蛙鞋的游泳兩格、fin 掉了的蛙鞋；船潛結算的（也只有潛水員）：swap 換氣瓶的四個姿勢（都沒背氣瓶）；waveFull 背著滿的氣瓶揮手；room 房間畫面的頭、身體、走路，eyes 眼睛（眨眼用），sleeve、hand 袖子和手是哪個字；
// belt 掉了的配重帶（rows 水裡的、dex 圖鑑的大圖）；tank 用完的和滿的氣瓶（顏色照背的人的造型；onBack：背著的時候左上角在第幾格）；crown（at：站著、蹲著的時候左上角在第幾格）、bubbles 疊在圖上。
// suit 是玩家顏色的兩個字（亮面、陰影）。
export const DIVER_ART = ${JSON.stringify(diver)} as const;
`);

// ---- 潛水船
const { note: _, ...boat } = JSON.parse(readFileSync('tools/art/boat.json', 'utf8'));
for (const k of ['back', 'front']) check('boat', k, boat[k], boat.pal);
check('boat', 'name', boat.name.rows, boat.pal);
if (boat.back.length !== boat.front.length || boat.back[0].length !== boat.front[0].length) throw new Error('boat：兩層要一樣大');
writeFileSync('src/client/boatart.ts', `// 由 tools/art.ts 產生（npm run art），不要手改。船潛的潛水船（一個字一格，船頭朝左）：
// back 畫在人後面、front 畫在人前面；at：BOAT_X 和水面在圖的第幾格；deck：甲板的上緣在第幾列；lamp：船艙的燈在哪一格；
// name：船頭的船名（at：左上角在第幾格），船頭朝右時圖左右相反、字照樣正著寫。
export const BOAT_ART = ${JSON.stringify(boat)} as const;
`);
// ---- 房間（潛店）
const { note: __, ...room } = JSON.parse(readFileSync('tools/art/room.json', 'utf8'));
for (const k of ['tank', 'bcd']) check('room', k, room[k], room.pal);
writeFileSync('src/client/roomart.ts', `// 由 tools/art.ts 產生（npm run art），不要手改。房間畫面（潛店）裡的裝備（一個字一格，都朝右）；人在 diverart.ts：
// tank 立在地上的氣瓶；bcd 套在氣瓶外面的 BCD。suit 是玩家顏色的兩個字（亮面、陰影）。
export const ROOM_ART = ${JSON.stringify(room)} as const;
`);
// ---- 海底垃圾
const { note: ___, items: litter } = JSON.parse(readFileSync('tools/art/litter.json', 'utf8')) as { note: string; items: Record<string, { pal: Record<string, string>; rows: Rows; dex: Rows }> };
for (const [id, a] of Object.entries(litter)) { check(id, 'rows', a.rows, a.pal); check(id, 'dex', a.dex, a.pal); }
writeFileSync('src/client/litterart.ts', `// 由 tools/art.ts 產生（npm run art），不要手改。海底垃圾的圖（一個字一格），用 items.ts 的 key 找：
// rows 海裡看到的，照真實大小（廢棄漁網是攤平的，畫的時候照礁石的高低擺）；dex 圖鑑的大圖。
export const LITTER_ART: Record<string, { pal: Record<string, string>; rows: string[]; dex: string[] }> = ${JSON.stringify(litter)};
`);
console.log(`art：${species.length} 種、${species.reduce((n, s) => n + s.looks.length, 0)} 個樣子`);
if (unmatched.length) console.log(`樣子表和圖對不上的 ${unmatched.length} 個（圖有、表上沒有的只在沒有比例時不出現）：${unmatched.join('、')}`);
