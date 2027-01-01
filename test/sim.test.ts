// 規則測試：直接在 Node 裡跑主機端的遊戲規則，不需要瀏覽器。執行：npm test
import nodeTest, { type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readSize } from '../tools/size-text.ts';
import { lab, tone } from '../tools/color.ts';
import type { Creature, Diver, Game } from '../src/sim/types.js';
import type { Species } from '../src/species.js';
import type { Landmark } from '../src/terrain.js';
import type { Litter } from '../src/litter.js';
// 建置出來的 dist/js/ 彼此用 '?v=版本號' 互相 import；測試也要用同一個網址載入，才是同一份模組（改 SPECIES 之類的資料時，遊戲裡看到的才是同一份）。
// 網址是執行時才組出來的，TypeScript 不知道是哪個檔案，所以標明型別來自同名的 src/
const V = '?v=' + JSON.parse(readFileSync(new URL('../dist/js/version.json', import.meta.url), 'utf8')).version;
const { newGame, stepGame, randomWay } = await import('../dist/js/sim/game.js' + V) as typeof import('../src/sim/game.js');
const { addCreature, onTouched, hurt, depthFit, restY, facing, startFlee } = await import('../dist/js/sim/creatures.js' + V) as typeof import('../src/sim/creatures.js');
const { schoolAt: school0, spawnCell, zoneSchools, screenSchools, feedArrivals } = await import('../dist/js/sim/spawn.js' + V) as typeof import('../src/sim/spawn.js');
const { coachSees, coachDist, chaseMult, coachGo } = await import('../dist/js/sim/coach.js' + V) as typeof import('../src/sim/coach.js');
const { results } = await import('../dist/js/sim/dive.js' + V) as typeof import('../src/sim/dive.js');
const { letGo, stepDiver } = await import('../dist/js/sim/touch.js' + V) as typeof import('../src/sim/touch.js');
const { setOff, stepFollow } = await import('../dist/js/sim/follow.js' + V) as typeof import('../src/sim/follow.js');
const { rollFin, finless, stepFin } = await import('../dist/js/sim/fin.js' + V) as typeof import('../src/sim/fin.js');
const { rollBelt, beltless, stepBelt } = await import('../dist/js/sim/belt.js' + V) as typeof import('../src/sim/belt.js');
const { rollMask } = await import('../dist/js/sim/mask.js' + V) as typeof import('../src/sim/mask.js');
const { rollCurrent, currentAt, bedFactor, leeCut } = await import('../dist/js/sim/current.js' + V) as typeof import('../src/sim/current.js');
const { litterIn, litterAt, touches, perSlot } = await import('../dist/js/litter.js' + V) as typeof import('../src/litter.js');
const { eelLow } = await import('../dist/js/sim/station.js' + V) as typeof import('../src/sim/station.js');
const { BUDDY_FIN, WEIGHT_BELT, ITEMS, LITTER_ITEMS, dexNum } = await import('../dist/js/items.js' + V) as typeof import('../src/items.js');
const { diverSpeed, diverRise } = await import('../dist/js/sim/move.js' + V) as typeof import('../src/sim/move.js');
const { canJoin, joinLate } = await import('../dist/js/sim/late.js' + V) as typeof import('../src/sim/late.js');
const { makeSnap, snapFor, LOOK, camera: cameraAt } = await import('../dist/js/sim/snapshot.js' + V) as typeof import('../src/sim/snapshot.js');
const { PH } = await import('../dist/js/sim/types.js' + V) as typeof import('../src/sim/types.js');
const { SPECIES, SP, denOut, breachEvery } = await import('../dist/js/species.js' + V) as typeof import('../src/species.js');
const TERRAIN = await import('../dist/js/terrain.js' + V) as typeof import('../src/terrain.js');
const { solidAt, landmark, LM_SOLID, groundY, sandY, lineBlocked, gh, feature, coralAt, terrainLab, ZONE, floorY, floorGap, lmAt, denFace, denRock } = await import('../dist/js/terrain.js' + V) as typeof import('../src/terrain.js');
const { breathDepth } = await import('../dist/js/sim/surfacing.js' + V) as typeof import('../src/sim/surfacing.js');
const R = await import('../dist/js/rules.js' + V) as typeof import('../src/rules.js');
/** 白天船潛五局有一局有海流（規格 3a「放流」）。其他測試量游泳、看教練怎麼走會被影響：先關掉，要海流的測試自己打開（withDrift、driftGame） */
const CURRENT_CHANCE = R.CURRENT.chance; R.CURRENT.chance = 0;
const { bonusMult, fmt, rngLab, useRng, rnd } = await import('../dist/js/util.js' + V) as typeof import('../src/util.js');

const DT = 1 / 30, S = R.SAND_Y;
/** 測試裡的位置、距離、速度還是照上一版的像素寫的（一個潛水員 16 像素長）：用 rules.ts 的 o() 換成現在的像素，不另外寫死新的數字 */
const o = R.o;
/** 這一種的大小（主要的樣子）：量位置的函式要的是大小，不是名字 */
const sz = (key: string) => SPECIES[SP[key]];
/** 這一隻換氣到水面時，身體中心在多深（從呼吸孔算的，規格 8.4「換氣」） */
const topOf = (c: Creature) => breathDepth(SPECIES[c.sp], c.look);
terrainLab.leftBare = true;   // 規則測試需要一塊沒有地形的地方擺生物：把下水點左邊變回空沙地（遊戲裡左邊有地形，見最後一條測試）
/** 一局已經在海底、不會自動生成生物、教練停著不動的遊戲。x 小於 60 是平的沙地，沒有地形 */
function mk(n = 1, seed = 7) {
  const g = newGame(Array.from({ length: n }, (_, i) => ({ id: 'P' + i, name: 'p' + i, ci: i })), seed);
  g.noSpawn = true; g.ph = PH.BOTTOM; g.coach.x = 0; g.coach.y = S - o(20); g.coach.stop = 1e9; g.coach.timer = 1e9; g.gt = 1e9;
  let i = 0;
  for (const d of g.divers.values()) { d.lock = 0; d.x = o(-30 - i * 14); d.y = S - o(20); d.mask = undefined; i++; }   // 面鏡不進水：不然排水時摸不到，有自己的測試
  return g;
}
const run = (g: Game, secs: number, each?: (i: number) => void) => { for (let i = 0; i < Math.round(secs * 30); i++) { each?.(i); stepGame(g, DT); } };
const me = (g: Game) => g.divers.get('P0')!;
/** 按住蓄力 hold 秒後放開，等手伸完 */
function reach(g: Game, hold = 1.05, id = 'P0') {
  const d = g.divers.get(id)!;
  d.inp = { dx: 0, dy: 0, k: 1 }; run(g, hold);
  d.inp = { dx: 0, dy: 0, k: 0 }; run(g, 0.5);
}
const withRandom = <T>(v: number, fn: () => T): T => { const o = Math.random; Math.random = () => v; rngLab.fixed = v; try { return fn(); } finally { Math.random = o; rngLab.fixed = undefined; } };
/** 把 Math.random 換成固定種子的亂數（mulberry32）：每次跑的結果都一樣。給結果會跟著亂數大幅變動的測試用 */
const withSeed = <T>(seed: number, fn: () => T): T => {
  const o = Math.random; let a = seed >>> 0;
  Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  try { return fn(); } finally { Math.random = o; }
};
/** 每一條測試都用固定的亂數種子跑（種子從測試名稱算出來）：遊戲裡魚的游動、生成都用 Math.random，
 *  不固定的話同一條測試偶爾會差一點過不了門檻（2026-12-24 一天內在 GitHub 上遇到四條）。
 *  固定之後每次跑的都是同一局，紅燈就一定是程式或測試真的變了。測試裡自己再包 withSeed 的照它的種子 */
const test = (name: string, fn: (t: TestContext) => void | Promise<void>) => nodeTest(name, async t => {
  let seed = 0; for (const ch of name) seed = (Math.imul(seed, 31) + ch.codePointAt(0)!) >>> 0;
  const o = Math.random; let a = seed;
  Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  try { await fn(t); } finally { Math.random = o; }
});
/** 教練完全不看的群游小魚：不稀有、不罰大錢、不會跳（沒有落水的水流）、不噴墨、不獵食 */
const plainFish = (s: Species) => !!s.school && !s.rare && !s.isProtected && s.fine < R.RARE_FINE && !s.leap && s.react !== 'ink' && !s.prey;
/** 每一格海床的同一群小魚只留一隻。給「整局走完」、不看魚群的測試用：八成以上的時間都在算這些魚怎麼群游，教練和結算卻用不到。
 *  每群留一隻，遇過哪些種類、那一格什麼時候重新生成都照舊；石朗的四局對過教練每一拍的位置，三局跟全部留著時一格不差，一局到回程（186 秒）才因為亂數用的次數不同而走得不一樣 */
function thinSchools(g: Game) {
  const kept = new Set<string>();
  g.cr = g.cr.filter(c => { if (c.st !== 'school' || !plainFish(SPECIES[c.sp])) return true; const k = `${c.sp} ${c.cell} ${c.lmz}`; return !kept.has(k) && !!kept.add(k); });
}
const evs = (g: Game, kind: string) => g.ev.filter(e => e[0] === kind);
/** 放一群魚。school() 現在照群中心那個深度的機率（depthFit）決定放不放，測試要的是「一定有這群」，所以放不下就重擲 */
function school(g: Game, key: string, x: number, y: number, n?: number, tight?: number) {
  const n0 = g.cr.length;
  for (let k = 0; k < 500 && g.cr.length === n0; k++) school0(g, key, x, y, n, tight);
  assert.ok(g.cr.length > n0, key + ' 在 y=' + y + ' 放不下');
}
/** 一局會經過的海床上生成了什麼：成群的只記種類（一局幾百隻，全留著太佔記憶體），其他的每一隻都留著 */
interface Spawned { seed: number; kinds: Set<number>; cr: Creature[] }
const spawnedMemo = new Map<string, Spawned[]>();
/** 前 n 局（種子 ±(1 + k × 13)）把一局會經過的每一格海床生成一次。好幾條測試要數同一批種子裡各自的那一種生物，一局的生成要十幾毫秒，所以同一種潛水只算一次、大家共用。
 *  亂數照潛水的種類和第幾局固定，不管哪條測試先用到、要幾局，拿到的都一樣。只准讀，不要改裡面的生物 */
function spawnedDives(side: 1 | -1, night: boolean, n: number): Spawned[] {
  const key = `${side} ${night}`, list = spawnedMemo.get(key) ?? [], bare = terrainLab.leftBare; spawnedMemo.set(key, list);
  terrainLab.leftBare = false;
  try {
    if (list.length < n) school(mk(), 'cuda', 0, 100, 4);   // 清掉前面的測試灑飼料留下的 feeding 旗標（見「夜潛：newGame 第三個參數」那條），結果才不會看測試的順序
    for (let k = list.length; k < n; k++) withSeed(20261231 + k * 4 + (night ? 2 : 0) + (side < 0 ? 1 : 0), () => {
      const g = newGame([{ id: 'P0', name: 'a', ci: 0 }], side * (1 + k * 13), night); for (let i = 1; i <= R.CELLS_PER_DIVE; i++) spawnCell(g, i);
      list.push({ seed: g.seed, kinds: new Set(g.cr.map(c => c.sp)), cr: g.cr.filter(c => !SPECIES[c.sp].school) });
    });
  } finally { terrainLab.leftBare = bare; }
  return list.slice(0, n);
}
interface WideSpawned extends Spawned { k: number; night: boolean }
let wideMemo: WideSpawned[] | undefined;
/** 一局生成 200 格那麼長的海床，船潛、岸潛各 39 個種子，k 是偶數的是夜潛。貼著沙地和礁石的幾種（海膽、目斗仔、黑身管鼻鯙）都在這一批裡看位置。
 *  目斗仔和黑身管鼻鯙要純沙地的格子，很少：這兩種每格都擲中，只看牠放在哪裡；每一種各擲各的骰子，不會影響別種出不出現。只准讀，不要改裡面的生物 */
function spawnedWide(): WideSpawned[] {
  if (wideMemo) return wideMemo;
  const boosted = ['i1_bobtail', 'ribbon'].map(k => SPECIES[SP[k]].spawn!), was = boosted.map(w => w.p), bare = terrainLab.leftBare, out: WideSpawned[] = [];
  terrainLab.leftBare = false; for (const w of boosted) w.p = 1;
  try {
    school(mk(), 'cuda', 0, 100, 4);   // 同 spawnedDives：清掉 feeding 旗標
    withSeed(20261231, () => { for (let k = 1; k < 40; k++) for (const sg of [1, -1]) {
      const night = k % 2 === 0, g = newGame([{ id: 'P0', name: 'a', ci: 0 }], sg * (400 + k * 17), night); for (let i = 2; i < 200; i++) spawnCell(g, i);
      out.push({ k, night, seed: g.seed, kinds: new Set(g.cr.map(c => c.sp)), cr: g.cr.filter(c => !SPECIES[c.sp].school) });
    } });
  } finally { boosted.forEach((w, i) => { w.p = was[i]; }); terrainLab.leftBare = bare; }
  return wideMemo = out;
}
/** 深度的抽樣：不成群的每一隻各算一筆；成群的同一種在同一個時間點只算一筆（用整群的中位數）。
 *  成群的只看群中心擲深度骰子（規格 8.3），幾百隻的大群本來就會散到範圍外，一隻一隻算會被一大群蓋過去 */
function depthSamples(list: Creature[], ok: (c: Creature) => boolean) {
  const out: [Species, number][] = [], groups = new Map<number, number[]>();
  for (const c of list) { if (!ok(c)) continue; const s = SPECIES[c.sp]; if (s.school && c.st === 'school') { const l = groups.get(c.sp) ?? []; l.push(c.y); groups.set(c.sp, l); } else out.push([s, c.y]); }
  for (const [sp, ys] of groups) { ys.sort((a, b) => a - b); out.push([SPECIES[sp], ys[ys.length >> 1]]); }
  return out;
}
/** 離牠最常出現的深度幾個標準差（照規格 8.3：範圍最深端超過 40 公尺當 40；兩邊分開算，各是到範圍那一端的一半，最少 1.5 公尺）；不看深度的回傳 0 */
function depthZ(s: Species, y: number) {
  if (!s.depth || s.breath) return 0;
  const lo = s.depth[0], hi = Math.min(s.depth[1], Math.max(lo + 10, 40)), m = s.depth[2] ?? (lo + hi) / 2;
  const sd = Math.max(1.5, (y / R.PXM < m ? m - lo : hi - m) / 2);
  return Math.abs(y / R.PXM - m) / sd;
}

test('物種資料：遊戲裡只有名單上的 200 種，每一種都有圖；食物鏈、宿主裡的名字都在這 200 種裡（規格 8.5）', () => {
  const keep = (JSON.parse(readFileSync(new URL('../tools/scope/keep.json', import.meta.url), 'utf8')) as { keys: string[] }[]).flatMap(g => g.keys);
  assert.equal(keep.length, 200); assert.deepEqual(SPECIES.map(s => s.key).sort(), [...keep].sort(), '遊戲裡的物種就是 keep.json 的名單');
  assert.equal(new Set(SPECIES.map(s => s.key)).size, SPECIES.length, 'key 不重複');
  for (const s of SPECIES) {
    for (const k of s.ride ?? []) assert.ok(k in SP, `${s.key} 吸附的 ${k} 不在名單裡`);
    for (const k of s.prey?.keys ?? []) assert.ok(k in SP, `${s.key} 吃的 ${k} 不在名單裡`);
    assert.ok(s.looks.length >= 1 && s.looks[0].type === 'main', s.key + ' 第一個樣子是代表圖');
    for (const L of s.looks) for (const r of L.rows) for (const ch of r) assert.ok(ch === '.' || L.pal[ch], `${s.key}/${L.id} 的圖用了沒有定義的顏色 ${ch}`);
  }
  assert.equal(SPECIES.filter(s => s.isProtected).every(s => s.fine === 300), true);
  for (const k of ['jack', 'cuda', 'bait', 'sgt', 'dolphin']) assert.ok(SPECIES[SP[k]].school, k + ' 是群游的魚');
});

test('規格 8.3、8.4 的物種名單跟資料一致：日夜各幾種、只在夜潛出現的是哪幾種照 diel.ts；不在 200 種裡的名字都標 †', async () => {
  const { DIEL } = await import('../dist/js/diel.js' + V) as typeof import('../src/diel.js');
  const spec = readFileSync(new URL('../SPEC.md', import.meta.url), 'utf8'), text = spec.slice(spec.indexOf('### 8.3 '), spec.indexOf('### 8.5 '));
  const names = (kind: string) => SPECIES.filter(s => (DIEL[s.key] ?? 'both') === kind).map(s => s.name);
  for (const [label, kind] of [['白天活動', 'day'], ['夜行、白天看不到', 'night'], ['日夜都看得到', 'both']]) assert.ok(text.includes(`| ${label} | ${names(kind).length} |`), `${label}：資料是 ${names(kind).length} 種`);
  const list = text.match(/- 只在夜潛出現的 (\d+) 種：(.+)。/)!;
  assert.equal(+list[1], names('night').length); assert.deepEqual(list[2].split('、').sort(), names('night').sort());
  const dropped = new Set([...readFileSync(new URL('../tools/species-dropped.ts', import.meta.url), 'utf8').matchAll(/^\s*\{ key: '[^']+',.*?name: '([^']+)'/gm)].map(m => m[1]));
  dropped.delete('饅頭蟹');   // 規格引用的是文獻裡的獵物，不是在講遊戲裡的這一種
  const all = [...new Set([...dropped, ...SPECIES.map(s => s.name)])].sort((a, b) => b.length - a.length);   // 長的先比，「粒唇鯔」才不會被當成「鯔」
  const unmarked = [...text.matchAll(new RegExp(`(${all.join('|')})(†?)`, 'g'))].filter(m => dropped.has(m[1]) && !m[2]).map(m => m[1]);
  assert.deepEqual([...new Set(unmarked)], []);
});

test('沒有留下的物種不再被提到：生成表、日夜、睡法、深度、暫時不出現的名單裡的名字都在 200 種裡（規格 8.5）', async () => {
  const src = (f: string) => readFileSync(new URL('../src/' + f, import.meta.url), 'utf8');
  const dropped = [...readFileSync(new URL('../tools/species-dropped.ts', import.meta.url), 'utf8').matchAll(/^\s*\{ key: '([^']+)'/gm)].map(m => m[1]);
  assert.equal(dropped.length, 800); assert.ok(dropped.every(k => !(k in SP)), '沒留下的不在遊戲裡');
  const gone = new Set(dropped);
  for (const f of ['sim/spawn.ts', 'sim/creatures.ts', 'sim/boids.ts', 'sim/coach.ts', 'sim/surfacing.ts', 'sim/touch.ts', 'client/render.ts', 'client/ui.ts', 'species.ts', 'parked.ts', 'depths.ts', 'diel.ts', 'sleep.ts'])
    for (const m of src(f).matchAll(/['"]([a-z][a-z0-9_]*)['"]|\b([a-z][a-z0-9_]*): \(/g)) { const k = m[1] ?? m[2]; assert.ok(!gone.has(k) || k in SP, `${f} 還提到沒留下的 ${k}`); }
  for (const f of ['depths.js', 'diel.js', 'sleep.js', 'parked.js']) { const mod = await import('../dist/js/' + f + V) as Record<string, object>; for (const table of Object.values(mod)) for (const k of table instanceof Set ? table : Object.keys(table)) assert.ok(k in SP, `${f} 裡的 ${k} 不在名單裡`); }
});

test('物種資料的文字不寫死圖有幾像素：大小只看圖和「體型」欄，圖重畫後文字才不會過期（規格 8.5「生物畫多大」）', () => {
  const info = JSON.parse(readFileSync(new URL('../tools/info/info.json', import.meta.url), 'utf8')) as Record<string, Record<string, string | null>>;
  const stale = Object.entries(info).flatMap(([key, fields]) => Object.entries(fields).filter(([, text]) => /像素|\d ?px/.test(text ?? '')).map(([field]) => `${key}.${field}`));
  assert.deepEqual(stale, []);
});

test('金額顯示和距離加成', () => {
  assert.equal(fmt(300), '30萬'); assert.equal(fmt(5), '5千'); assert.equal(fmt(-10), '−1萬');
  assert.deepEqual([0.5, 1, 3, 5, 7.5, 10, 12].map(m => bonusMult(m, R.BONUS_PTS)), [5, 5, 4, 3, 2, 1, 1]);
});

test('伸手：蓄滿摸得到 26px 外的，輕按摸不到；重疊也算；5 秒內不能重複摸', () => {
  let g = mk(); me(g).x = -o(200); g.coach.x = -o(80);   // 離教練很遠：沒有加成、看不到
  const far = addCreature(g, 'star', me(g).x + R.DIVER_HW + sz('star').hw + o(20), me(g).y);   // 牠靠近人的那一邊離手 20（上一版的像素）：輕按伸 4 摸不到、蓄滿伸 26 摸得到
  reach(g, 0.1); assert.equal(me(g).score, 0, '輕按摸不到遠的');
  reach(g); assert.equal(me(g).score, 5, '蓄滿摸到');
  reach(g); assert.equal(me(g).score, 5, '5 秒內再摸不算');
  run(g, 4.5); reach(g); assert.equal(me(g).score, 10, '5 秒後可以再摸');
  assert.equal(g.cr.includes(far), true, '被摸的生物不會消失');
  g = mk(); me(g).x = -o(200); g.coach.x = -o(80);
  addCreature(g, 'star', me(g).x - o(2), me(g).y);   // 跟潛水員重疊
  reach(g, 0.1); assert.equal(me(g).score, 5, '重疊也摸得到');
  g = mk(); me(g).x = -o(200); g.coach.x = -o(80); me(g).face = -1;
  addCreature(g, 'star', me(g).x + R.DIVER_HW + sz('star').hw + o(8), me(g).y);
  reach(g); assert.equal(me(g).score, 0, '頭朝左時摸不到右邊的');
});

test('伸手掃過的每一隻都算分；被看到時那一下摸到的每一隻都罰', () => {
  const g = mk(); const d = me(g); d.x = -o(200); g.coach.x = -o(80);
  addCreature(g, 'star', d.x + o(12), d.y); addCreature(g, 'cuke', d.x + o(20), d.y); addCreature(g, 'slug', d.x + o(29), d.y); addCreature(g, 'star', d.x + o(60), d.y);
  reach(g); assert.equal(d.score, 15, '手範圍內三隻各 5 千，太遠的那隻不算'); assert.equal(evs(g, 't').length, 3);
  snapFor(g, makeSnap(g), 'P0'); const out = results(g, [{ id: 'P0', name: 'a', ci: 0 }])[0].log;
  assert.deepEqual(out.touched, { star: 1, cuke: 1, slug: 1 }); assert.equal(out.nTouch, 3); assert.equal(out.earn, 15); assert.deepEqual(out.seen, [], '摸過的不列在「看到沒摸的」');
  const g2 = mk(); const d2 = me(g2); d2.x = o(40); d2.y = g2.coach.y;
  addCreature(g2, 'star', d2.x + o(8), d2.y); addCreature(g2, 'cuke', d2.x + o(9), d2.y); addCreature(g2, 'slug', d2.x + o(30), d2.y);
  reach(g2); assert.equal(d2.score, -10, '被看到：同時摸到的兩隻都罰，後面那隻還沒摸到不算');
});

test('摸到 0 分的也跳出分數「+0」：12 種都是；在教練視線內也跳，不算被抓（規格 5「摸到 0 分的」）', () => {
  const zero = SPECIES.filter(s => s.fine === 0).map(s => s.key); assert.equal(zero.length, 12); assert.ok(zero.includes('snake'));
  for (const key of zero) for (const seen of [false, true]) {
    const g = mk(), d = me(g), s = SPECIES[SP[key]], name = `${s.name}${seen ? '（教練看得到）' : ''}`; d.y = g.coach.y; d.x = seen ? o(40) : -o(40);
    assert.equal(coachSees(g, d), seen, name);
    const x = d.x + d.face * (R.DIVER_HW + s.hw + o(3)), c = addCreature(g, key, x, d.y), pin = () => { c.x = x; c.y = d.y; };   // 會自己游走的：按在手前面
    withRandom(0.99, () => { d.inp = { dx: 0, dy: 0, k: 1 }; run(g, 0.3, pin); d.inp = { dx: 0, dy: 0, k: 0 }; run(g, 0.5, pin); });
    assert.deepEqual(evs(g, 't').map(e => [e[1], e[4], e[5]]), [['P0', 0, 1]], name + '：跳一次 +0，不寫倍數'); assert.ok(d.dex.has(key), name);
    assert.equal(evs(g, 'c').length, 0, name + '：不算被抓'); assert.equal(d.log.nCaught, 0); assert.equal(d.log.nTouch, 0, name + '：不算進「偷摸成功」');
    assert.equal(d.score + d.log.hurt, 0, name + '：只扣醫藥費'); if (key === 'snake') { assert.equal(d.score, 0); assert.equal(d.stun, 0); }
  }
});

test('教練視線：在視線內摸到才罰；空摸不罰；背後不罰', () => {
  let g = mk(); me(g).x = o(40); me(g).y = g.coach.y;   // 教練面朝右，潛水員在前方
  assert.equal(coachSees(g, me(g)), true);
  reach(g); assert.equal(me(g).score, 0, '視線內空摸不罰');
  addCreature(g, 'turtle', me(g).x + o(20), me(g).y);
  reach(g);
  assert.equal(me(g).score, -300, '視線內摸到海龜罰 30 萬');
  g = mk(); me(g).x = -o(40); me(g).y = g.coach.y;
  assert.equal(coachSees(g, me(g)), false, '在教練背後看不到');
  g.coach.st = 2; assert.equal(coachSees(g, me(g)), true, '教練回頭就看得到');
  g.coach.st = 0; me(g).x = -o(12);
  addCreature(g, 'star', me(g).x + o(16), me(g).y);
  reach(g); assert.equal(me(g).score, 25, '離教練 1 公尺內偷摸成功 ×5');
});

test('教練視線會被地形和墨汁擋住', () => {
  const g = mk(1, 7);
  let L: Landmark | null = null; for (let z = 0; z < 30 && !L; z++) { const q = landmark(7, z); if (q && q.type === 'rocks') L = q; }
  assert.ok(L, '找得到大石頭');
  g.coach.x = L.x - o(30); g.coach.y = S - o(44); const d = me(g); d.x = L.x + L.w + 12; d.y = S - o(44);   // 中間隔著上層石頭
  assert.equal(Math.hypot(d.x - g.coach.x, d.y - g.coach.y) > R.VIS_R, true);
  d.x = L.x + o(60); d.y = S - o(80); g.coach.x = L.x + o(60) - 60; g.coach.y = S - o(44);   // 潛水員在石頭上方，教練在石頭側邊下方
  g.coach.x = L.x - o(12); d.x = L.x + o(50); d.y = S - o(23);   // 潛水員在洞裡，教練在洞外上方
  g.coach.y = S - o(44);
  assert.equal(coachSees(g, d), false, '隔著石頭看不到');
  const g2 = mk(); const d2 = me(g2); d2.x = o(60); d2.y = g2.coach.y;
  assert.equal(coachSees(g2, d2), true);
  g2.inks.push({ x: o(30), y: g2.coach.y, born: g2.time });
  assert.equal(coachSees(g2, d2), false, '中間有墨汁看不到');
  g2.time += R.INK_T + 0.1;
  assert.equal(coachSees(g2, d2), true, '墨汁散了又看得到');
});

test('正要跳出水面的：身體在水裡的助跑摸得到、算分、照樣跳完；在空中摸不到', async () => {
  const { beginLeap } = await import('../dist/js/sim/surfacing.js' + V) as typeof import('../src/sim/surfacing.js');
  const YW = R.WATER_Y, hh = SPECIES[SP.humpback].hh;
  // 潛水員一直貼著鯨魚、不停地伸手；from(c) 是 true 的時候才開始伸
  const chase = (from: (c: Creature) => boolean) => {
    const g = mk(), d = me(g); g.cr.length = 0; g.coach.x = o(420); g.coach.dir = 1; d.lock = 0;
    const c = addCreature(g, 'humpback', o(300), o(120), { cruise: { vx: -o(10), amp: 0, wf: 0.3, by: o(120) }, vx: -o(10) }); assert.ok(beginLeap(g, c));
    const log = { wet: 0, air: 0, reach: 0, left: false, c };
    for (let i = 0, on = false; i < 30 * 8 && c.st === 'leap'; i++) {
      on ||= from(c); const up = c.y < YW, s0 = d.score;
      d.x = c.x; d.y = Math.max(c.y, R.SURFACE_Y + 6); d.inp = { dx: 0, dy: 0, k: on && i % 12 < 3 ? 1 : 0 };
      if (up) { log.left = true; if (Math.abs(c.y - d.y) <= hh + 3) log.reach++; }
      stepGame(g, DT);
      if (d.score > s0) log[up && c.y < YW ? 'air' : 'wet']++;   // 落回水裡的那一拍算水裡
    }
    return log;
  };
  const a = chase(() => true);
  assert.ok(a.wet > 0, '助跑時摸得到，有算分'); assert.ok(a.left, '被摸不會打斷，照樣跳出水面');
  const b = chase(c => c.y < YW);
  assert.ok(b.reach > 5, '空中有手伸得到的時候 ' + b.reach); assert.equal(b.air, 0, '在空中摸不到');
});

test('不能隔牆摸', () => {
  const seed = 7; let L: Landmark | null = null; for (let z = 0; z < 30 && !L; z++) { const q = landmark(seed, z); if (q && q.type === 'cave') L = q; }
  assert.ok(L, '找得到岩拱');
  const g = mk(1, seed), d = me(g); g.coach.x = L.x - o(150);
  d.x = L.x - o(10); d.y = S - o(50);                       // 在岩拱的實心頂外面
  const sx = L.x + SPECIES[SP.star].hw + o(3);           // 生物整隻塞在實心裡面（測試用）：左緣在牆面裡 3 像素，位置跟著牠的大小算
  addCreature(g, 'star', sx, S - o(50));
  assert.equal(lineBlocked(seed, d.x, d.y, sx, S - o(50)), true);
  reach(g); assert.equal(d.score, 0);
});

test('有毒的、會咬人的', () => {
  const g = mk(); me(g).x = -o(200); g.coach.x = -o(80);
  addCreature(g, 'urchin', me(g).x + R.DIVER_HW + sz('urchin').hw + o(8), me(g).y);
  reach(g); assert.equal(me(g).score, -5, '海膽：沒有分，還要付醫藥費');
  assert.equal(evs(g, 'h')[0][5], '被海膽刺到');
  const g2 = mk(); me(g2).x = -o(200); g2.coach.x = -o(80);
  const near = (key: string) => me(g2).x + R.DIVER_HW + sz(key).hw + o(8);   // 蓄滿摸得到的位置
  addCreature(g2, 'orangespine', near('orangespine'), me(g2).y);
  withRandom(0.1, () => reach(g2)); assert.equal(me(g2).score, 20 - 10, '黑背鼻魚：加分但被尾柄的刀片割到');
  addCreature(g2, 'clown', near('clown'), me(g2).y); g2.time += 5; reach(g2); assert.equal(me(g2).score, 20, '小丑魚不咬人');
});

test('被摸的反應：躲起來、噴墨、鼓起來、上水面再回來', () => {
  const g = mk(); const d = me(g); d.x = -o(200); g.coach.x = -o(80);
  const crab = addCreature(g, 'crab', d.x + o(20), d.y);
  reach(g); assert.equal(crab.st, 'hide'); run(g, 6); assert.equal(crab.st, 'idle');
  const g2 = mk(); const d2 = me(g2); d2.x = -o(80); g2.coach.x = o(40); d2.y = S - o(6);
  const oct = addCreature(g2, 'octopus', d2.x + o(20), S - o(4));
  reach(g2); assert.equal(g2.inks.length, 1, '章魚噴墨');
  run(g2, 8);
  assert.equal(oct.st, 'idle'); assert.ok(!solidAt(7, oct.x, oct.y, o(3.5), o(2.5)) && groundY(7, oct.x) - oct.y < oct.hh + o(10), '章魚逃開後停在海床上 y=' + oct.y);
  const g3 = mk(); const d3 = me(g3); d3.x = -o(300); g3.coach.x = -o(180); d3.y = S - o(6);
  const T = SPECIES[SP.turtle], tur = addCreature(g3, 'turtle', d3.x + o(22), restY(g3, sz('turtle'), d3.x + o(22)), { look: 0 });   // 趴在沙地上（高度跟著牠的大小算，寫死會陷進沙裡、上不了水面）
  reach(g3); assert.equal(tur.st, 'surface');
  let top = 1e9; for (let i = 0; i < 200 * 30 && tur.st === 'surface'; i++) run(g3, DT, () => { top = Math.min(top, tur.y); d3.x = tur.x - o(60); });   // 人跟著（離太遠的生物不計算），等牠換完這一輪
  assert.ok(top <= topOf(tur) + o(0.5), '海龜游到水面'); assert.equal(tur.st, 'idle', '換完氣回到海床'); assert.ok(!solidAt(7, tur.x, tur.y, T.hw, T.hh) && groundY(7, tur.x) - tur.y < tur.hh + o(6), 'y=' + tur.y);
});

test('澳洲箱形水母：碰到就被螫、醫藥費 30 萬（規格 8.4 受傷的表；物種表的文字要跟這個一致）', () => {
  const s = SPECIES[SP.i3_chironex];
  assert.ok(s.contact, '身體碰到就算'); assert.equal(s.venom?.cost, 300);
});

test('玫瑰毒鮋不吃三斑圓雀鯛和尾斑鈍鰕虎（來源沒有點名這兩種）；魔鬼蓑鮋照舊會吃三斑圓雀鯛（規格 8.4 大魚吃小魚）', () => {
  const eats = (key: string, food: string) => {
    const g = mk(); const d = me(g); d.x = -o(400); d.y = S - o(60); g.coach.x = -o(900);
    const c = addCreature(g, key, o(-180), S - Math.ceil(SPECIES[SP[key]].hh)), x = c.x + c.hw + 4, y = c.y, q = addCreature(g, food, x, y);
    c.pcd = 0; run(g, 8, () => { d.x = c.x - o(220); d.y = S - o(60); if (!q.dead) { q.x = x; q.y = y; q.vx = q.vy = 0; } });   // 獵物一直停在嘴前
    return !!q.dead;
  };
  for (const food of ['domino', 'goby']) assert.equal(eats('stonefish', food), false, SPECIES[SP[food]].name + '停在玫瑰毒鮋嘴前也還在');
  assert.equal(eats('lion', 'domino'), true, '魔鬼蓑鮋會吃');
});

test('綠擬鱗魨不吃藍指海星（來源點名的海星只有棘冠海星）；刺冠海膽和棘冠海星照舊會吃（規格 8.4 大魚吃小魚）', () => {
  // 獵物一直停在牠嘴前（牠衝過來時停著不動），看 8 秒內有沒有被吃掉
  const eats = (key: string, food: string) => {
    const g = mk(); const d = me(g); d.x = -o(400); d.y = S - o(60); g.coach.x = -o(900);
    const c = addCreature(g, key, o(-180), S - Math.ceil(SPECIES[SP[key]].hh)), q = addCreature(g, food, c.x + c.hw + 4, c.y); let x = q.x, y = q.y;
    c.pcd = 0; run(g, 8, () => { d.x = c.x - o(220); d.y = S - o(60); if (q.dead) return; if (c.st !== 'hunt') { x = c.x + c.hw + 4; y = c.y; } q.x = x; q.y = y; q.vx = q.vy = 0; q.st = 'idle'; });
    return !!q.dead;
  };
  assert.equal(eats('titan', 'star'), false, '藍指海星停在嘴前也還在');
  for (const food of ['urchin', 'cots']) assert.equal(eats('titan', food), true, SPECIES[SP[food]].name + '照舊會被吃');
});

test('棘冠海星白天多半躲著：白天看得到的大約是夜潛的四分之一（規格 8.3）', () => {
  const N = 400, n = [0, 0];
  for (const night of [false, true]) for (const g of spawnedDives(1, night, N)) n[+night] += g.cr.filter(c => c.sp === SP.cots).length;
  assert.ok(n[1] > 100, `夜潛 ${N} 局有 ${n[1]} 隻`);
  const ratio = n[0] / n[1];
  assert.ok(ratio > 0.15 && ratio < 0.4, `白天 ${n[0]} 隻、夜潛 ${n[1]} 隻，比例 ${ratio.toFixed(2)}（應該約 ${R.COTS_DAY_SHARE.toFixed(2)}）`);
});

test('淺海狐鯊很少跳：一局海底的時間內最多跳一次（規格 8.4 水面上的動作）', () => {
  const every = SPECIES[SP.thresher].leapEvery!;
  assert.ok(every[0] > R.BOTTOM_T, `最短間隔 ${every[0]} 秒要比一局海底 ${R.BOTTOM_T} 秒長`);
  assert.ok(R.BOTTOM_T / every[1] < 0.3, '整局都在，看到牠跳的機會不到三成');
});

test('貼著游：無齒鰺跟潛水員也跟大型生物；海鱺只跟大型生物，不跟潛水員、照樣怕人；都不會把同種的同伴當成大型生物（規格 8.4）', () => {
  // 3 隻魚放在對象旁邊 70（上一版的像素），在魚群平常前進的那一邊：沒有跟就會越游越遠。看 8 秒後平均離對象下方多遠；host 不寫就是跟潛水員比
  const follow = (key: string, host?: string) => {
    const g = mk(), d = me(g); d.x = -o(200); d.y = o(100); g.coach.x = -o(120); g.coach.y = o(100);
    const x = host ? d.x + o(200) : d.x, h = host ? addCreature(g, host, x, o(100)) : null, y = h ? h.y + h.hh + o(4) : d.y + o(9);
    school(g, key, x - o(70), o(140), 3);
    const fish = g.cr.filter(c => c.sp === SP[key]), far = () => fish.reduce((a, c) => a + Math.hypot(c.x - x, c.y - y), 0) / fish.length;
    const before = far(); run(g, 8, () => { if (h) { h.x = x; h.y = o(100); } });
    return { before, after: far() };
  };
  const near = (r: { before: number; after: number }) => r.after < o(30) && r.after < r.before / 2;
  const say = (r: { before: number; after: number }) => `原本離 ${r.before.toFixed(0)}，8 秒後離 ${r.after.toFixed(0)} 像素`;
  const gd = follow('golden'), gm = follow('golden', 'manta'), cd = follow('cobia'), cm = follow('cobia', 'manta');
  assert.ok(near(gd), '無齒鰺跟潛水員：' + say(gd)); assert.ok(near(gm), '無齒鰺跟阿氏前口蝠鱝：' + say(gm));
  assert.ok(near(cm), '海鱺跟阿氏前口蝠鱝：' + say(cm)); assert.ok(cd.after > o(40), '海鱺不跟潛水員：' + say(cd));
  // 正貼著大型生物時潛水員靠過來：無齒鰺不怕，海鱺會讓開
  const beside = (key: string) => {
    const g = mk(), d = me(g), x = -o(200); g.coach.x = x + o(400);
    const h = addCreature(g, 'manta', x, o(100)), y = h.y + h.hh + o(4); school(g, key, x, y, 1);
    const c = g.cr.find(q => q.sp === SP[key])!; let sum = 0, n = 0;
    run(g, 8, () => { h.x = x; h.y = o(100); d.x = x; d.y = y + o(12); sum += Math.hypot(c.x - d.x, c.y - d.y); n++; });
    return sum / n;
  };
  const b = [beside('golden'), beside('cobia')]; assert.ok(b[1] > b[0] * 1.3, `離潛水員平均：無齒鰺 ${b[0].toFixed(0)}、海鱺 ${b[1].toFixed(0)} 像素`);
});

test('汙翅真鯊膽小：被摸多半逃走，只有一成會反擊；鈍吻真鯊還是六成（規格 8.5 物種表）', () => {
  const touched = (key: string, roll: number) => { const g = mk(), d = me(g); d.x = -o(200); g.coach.x = -o(80); const sh = addCreature(g, key, d.x + o(22), d.y); withRandom(roll, () => reach(g, 1.05)); return sh.st; };
  assert.equal(touched('btip', 0.2), 'flee', '擲到 0.2：逃走');
  assert.equal(touched('btip', 0.05), 'warn', '擲到 0.05：反擊');
  assert.equal(touched('grey', 0.2), 'warn', '鈍吻真鯊擲到 0.2 還是反擊');
});

test('礁鯊反擊：鎖定被摸當下的位置，閃開就咬不到', () => {
  const g = mk(); const d = me(g); d.x = -o(200); g.coach.x = -o(80);
  const sh = addCreature(g, 'grey', d.x + o(22), d.y);
  withRandom(0.1, () => reach(g, 1.05)); assert.equal(d.score, 100);
  assert.ok(['warn', 'charge'].includes(sh.st), '鯊魚準備反擊');
  d.inp = { dx: 0, dy: -1, k: 0 }; run(g, 2.5);
  assert.equal(d.score, 100, '往上閃開沒被咬');
  const g2 = mk(); const d2 = me(g2); d2.x = -o(200); g2.coach.x = -o(80);
  addCreature(g2, 'grey', d2.x + o(22), d2.y);
  withRandom(0.1, () => reach(g2, 1.05)); run(g2, 2.5);
  assert.equal(d2.score, 0, '站著不動被咬，扣 10 萬');
});

test('潛水流程：入水 → 海底 → 浮力袋 → 安全停留 → 出水 → 船', () => {
  const g = newGame([{ id: 'P0', name: 'a', ci: 0 }, { id: 'P1', name: 'b', ci: 1 }], 7); g.noSpawn = true; g.gt = 1e9;
  const [a, b] = [...g.divers.values()];
  assert.equal(g.ph, PH.ENTRY); assert.ok(a.y < 0 && a.lock > 0, '一開始站在船上');
  a.inp = { dx: 1, dy: 1, k: 0 }; run(g, 0.5); assert.ok(a.y < 0, '入水前不能操作');
  run(g, 3); assert.equal(a.lock <= 0 && b.lock <= 0, true); assert.ok(a.y > 6, '入水後自己游');
  assert.deepEqual(evs(g, 's').map(e => e[1]), ['coach', 'P0', 'P1'], '教練先下水，三個人各一次水花'); assert.ok(evs(g, 's').every(e => e[3] === 0), '水花在水面上');
  const follow = () => { for (const d of g.divers.values()) { d.x = g.coach.x - o(14); d.y = g.coach.y; d.inp = { dx: 0, dy: 0, k: 0 }; } };
  run(g, 8, follow); assert.equal(g.ph, PH.BOTTOM, '教練到海底才開始算海底時間'); assert.ok(g.air > 196);
  assert.equal(a.score, 0, '入水下潛時不罰');
  g.tl = 1; b.x = g.coach.x - o(200);
  run(g, 1.1, () => { a.x = g.coach.x - o(14); a.y = g.coach.y; });
  assert.equal(g.ph, PH.DEPLOY); assert.equal(a.score, 0); assert.ok(b.score <= -50, '100 bar 沒跟上罰 5 萬');
  const after = b.score; run(g, 2, () => { a.x = g.coach.x - o(14); a.y = g.coach.y; b.x = g.coach.x - o(60); b.y = g.coach.y; });
  assert.ok(b.score <= after - 10, '打浮力袋時不在圈內每秒 1 萬'); assert.equal(a.score, 0);
  const seq: number[] = []; run(g, 40, () => { follow(); if (seq[seq.length - 1] !== g.ph) seq.push(g.ph); });
  assert.deepEqual(seq, [PH.DEPLOY, PH.STOP, PH.ASCEND, PH.BOAT], '船潛的階段 2 → 3 → 4 → 5');
  assert.equal(g.ph, PH.BOAT); assert.ok(Math.abs(g.coach.y - R.SURFACE_Y) < 0.01);
  run(g, R.SURF_T + 0.2, () => { a.x = g.coach.x - o(14); a.y = g.coach.y; b.x = g.coach.x - o(60); b.y = g.coach.y; });
  assert.equal(g.over, true); assert.equal(Math.round(g.air), 50);
  const res = results(g, [{ id: 'P0', name: 'a', ci: 0 }, { id: 'P1', name: 'b', ci: 1 }]);
  const L = res[0].log; assert.equal(L.airIn, 200); assert.equal(L.airOut, 50); assert.ok(L.maxDepth > 21 && L.maxDepth < 30, '最大深度 ' + L.maxDepth); assert.ok(L.avgDepth > 3 && L.avgDepth <= L.maxDepth, '平均深度 ' + L.avgDepth);
  assert.ok(L.tempTop >= 27 && L.tempTop <= 29 && L.tempBottom < L.tempTop - 1.9, '水溫 ' + L.tempTop + '/' + L.tempBottom); assert.ok(L.time > 40, '時間 ' + L.time);
  assert.ok(Math.abs(L.profile.length - L.time) <= 2, '側面圖每秒一點 ' + L.profile.length); assert.equal(L.profile[0], 0, '從船上開始'); assert.ok(Math.abs(Math.max(...L.profile) - L.maxDepth) < 1.5); assert.ok(L.profile[L.profile.length - 1] < 2, '最後回到水面'); assert.equal(res[1].log.follow, -res[1].score, '沒跟上的罰款記在日誌裡');
  assert.equal(res[0].id, 'P0'); assert.equal(res[0].out, false); assert.equal(res[1].out, true); assert.equal(res[1].final, 0);
});

test('安全停留：教練灑飼料，另外有 12 隻魚從遠處游過來（規格 3a 階段 3）', () => {
  // 多跑幾次：每一次停留開始時都要有 12 隻從遠處來的魚（不算礁鯊）
  const got = [];
  for (let k = 0; k < 10; k++) {
    const g = mk(1, 7 + k); g.tl = 0.01; const d = me(g); let fed = -1;
    run(g, 60, () => { d.x = g.coach.x - o(14); d.y = g.coach.y; if (g.ph === PH.STOP && fed < 0) fed = g.cr.filter(c => ['sgt', 'bfly'].includes(SPECIES[c.sp].key)).length; });
    got.push(fed);
  }
  assert.ok(got.every(n => n === R.FEED_FISH), '每次停留游過來的魚 ' + got.join(','));
});

test('安全停留 15 秒；灑飼料時教練一樣抓人', () => {
  const g = mk(); g.tl = 0.01; const d = me(g);
  let stopT = 0; run(g, 60, () => { d.x = g.coach.x + o(30); d.y = g.coach.y; if (g.ph === PH.STOP) stopT += DT; if (g.ph === PH.STOP && stopT > 1 && stopT < 1.05) { g.cr.length = 0; addCreature(g, 'star', d.x + o(16), d.y); d.inp = { dx: 0, dy: 0, k: 1 }; } if (stopT > 2.2 && stopT < 2.3) d.inp = { dx: 0, dy: 0, k: 0 }; });
  assert.ok(Math.abs(stopT - R.STOP_T) < 0.2, '停了 ' + stopT);
  assert.ok(evs(g, 'c').length + (d.score < 0 ? 1 : 0) > 0, '在視線內摸被抓');
});

test('集合：搖鈴 10 秒後集合 3 秒，不在圈內每秒 1 萬；離教練遠不罰', () => {
  const g = mk(2); const [a, b] = [...g.divers.values()]; g.gt = 0.01;
  a.x = -o(14); b.x = -o(80);   // b 離教練約 7.6 公尺
  run(g, 0.2); assert.ok(g.gw > 9.5, '搖鈴');
  run(g, 9.5); assert.equal(b.score, 0, '還沒開始集合不罰');
  run(g, 4); assert.equal(a.score, 0); assert.equal(b.score, -30, '集合 3 秒罰 3 次');
  assert.ok(g.gt >= R.GATHER_GAP[0] - 1, '排好下一次集合');
  b.x = -o(260); run(g, 3.05); assert.equal(b.score, -30, '離教練 20 公尺外不再罰錢');
});

test('水推：個人每賺到 500 萬，自己拿一次', () => {
  const g = newGame([{ id: 'A', name: 'a', ci: 0 }, { id: 'B', name: 'b', ci: 1 }], 7); g.ph = PH.BOTTOM;
  const a = g.divers.get('A')!, b = g.divers.get('B')!; a.lock = b.lock = 0; a.x = b.x = g.coach.x - o(20); a.y = b.y = g.coach.y;
  g.dpvN = 99; a.score = 5100; stepGame(g, 1 / 30);   // 先不看全隊的
  assert.equal(a.dpvN, 1); assert.ok(a.dpv > 9, 'A 自己到 500 萬，A 拿到'); assert.ok(b.dpv <= 0 && g.coach.dpv <= 0, 'B 和教練沒有');
});

test('水推：全隊每個人自己的分數都到 500 萬的倍數（看最低的人），全隊和教練一起拿；不是加總', () => {
  const g = newGame([{ id: 'A', name: 'a', ci: 0 }, { id: 'B', name: 'b', ci: 1 }], 7); g.ph = PH.BOTTOM;
  const a = g.divers.get('A')!, b = g.divers.get('B')!; a.lock = b.lock = 0; a.x = b.x = g.coach.x - o(20); a.y = b.y = g.coach.y;
  a.score = 2400; b.score = 7600; stepGame(g, 1 / 30);
  assert.equal(g.dpvN, 0, '加起來 1 億但 A 只有 2400 萬：全隊的還沒到'); assert.ok(g.coach.dpv <= 0, '教練沒有');
  a.score = 4999; stepGame(g, 1 / 30); assert.equal(g.dpvN, 0);
  a.dpv = b.dpv = 0; a.score = 5000; stepGame(g, 1 / 30);
  assert.equal(g.dpvN, 1); assert.ok(a.dpv > 9 && b.dpv > 9 && g.coach.dpv > 9, '兩個人都到 500 萬：全隊和教練都拿到');
  a.score = 4000; stepGame(g, 1 / 30); a.score = 5100; a.dpv = b.dpv = g.coach.dpv = 0; stepGame(g, 1 / 30);
  assert.ok(g.coach.dpv <= 0 && g.dpvN === 1, '掉回去再漲回來不會重複送');
  a.score = 10000; b.score = 9999; stepGame(g, 1 / 30); assert.equal(g.dpvN, 1, 'B 還沒到 1000 萬');
  b.score = 10000; stepGame(g, 1 / 30);
  assert.equal(g.dpvN, 2, '兩個人都到 1000 萬再一次'); assert.ok(g.coach.dpv > 9);
});

test('地形：五種大地形都有；珊瑚礁的礁棚底下可以鑽', () => {
  const seen = new Set(); for (let z = 0; z < 40; z++) { const L = landmark(7, z); if (L) seen.add(L.type); }
  assert.deepEqual([...seen].sort(), ['cave', 'plane', 'reef', 'rocks', 'wreck']);
  let L!: Landmark; for (let z = 0; z < 40 && !L; z++) { const q = landmark(7, z); if (q && q.type === 'reef') L = q; }
  assert.equal(solidAt(7, L.x + o(80), S - o(8), 6, 3), false, '礁棚底下是空的');
  assert.equal(solidAt(7, L.x + o(80), S - o(30), 6, 3), true, '礁棚是實心的');
  assert.equal(solidAt(7, L.x + o(30), S - o(8), 6, 3), true, '礁體是實心的');
  // 從右邊貼著沙地游，可以鑽進礁棚底下，游到礁體就過不去
  const g = mk(1, 7), d = me(g); g.coach.x = L.x; d.x = L.x + o(130); d.y = S - o(8); d.inp = { dx: -1, dy: 0, k: 0 }; run(g, 3);
  assert.ok(d.x < L.x + o(62) && d.x > L.x + o(52), '鑽進礁棚底下，停在礁體前 x=' + (d.x - L.x));
  g.coach.x = L.x + o(60); g.coach.y = S - o(60); g.coach.st = 0; d.x = L.x + o(90);
  assert.equal(coachSees(g, d), false, '躲在礁棚底下，上面的教練看不到');
  let reef = 0, n = 0; for (let x = 100; x < 6000; x += 6) { n++; if (gh(7, x) > 0) reef++; }
  assert.ok(reef / n > 0.4, '海床大部分是礁石：' + (reef / n).toFixed(2));
});

// 魚的游動用 Math.random。球偶爾在人進去之前就繞得很鬆，1.5 秒內再散開不到一成（同一局跑 3,000 次量到 1 次，GitHub 上也遇過 1 次）。
// 那是亂數排出來的少見隊形，所以這條測試固定亂數種子，每次跑的都是同一局
test('魚群是一隻一隻的：傑克魚自己繞成球，人游進去會散開，離開後再聚回來', () => withSeed(1, () => {
  const g = mk(); const d = me(g); d.x = -o(400); g.coach.x = -o(400); g.time = 45;   // 海流弱的時候
  school(g, 'jack', 0, o(110), 36);
  assert.equal(g.cr.length, 36, '36 隻各自獨立');
  const stat = () => { const f = g.cr, mx = f.reduce((a, c) => a + c.x, 0) / f.length, my = f.reduce((a, c) => a + c.y, 0) / f.length; let L = 0, px = 0, py = 0, far = 0;
    for (const c of f) { const rx = c.x - mx, ry = c.y - my, v = Math.hypot(c.vx, c.vy) || 1; L += (rx * c.vy - ry * c.vx) / ((Math.hypot(rx, ry) || 1) * v); px += c.vx / v; py += c.vy / v; far = Math.max(far, Math.hypot(rx, ry)); }
    return { mx, my, mill: Math.abs(L / f.length), pol: Math.hypot(px, py) / f.length, far, sd: Math.sqrt(f.reduce((a, c) => a + (c.x - mx) ** 2 + (c.y - my) ** 2, 0) / f.length) }; };
  d.x = 0; d.y = S - o(6); g.coach.x = 0;   // 人在正下方遠處看（要在附近生物才會動）
  const calm = () => { g.time = 45; };      // 整個測試都維持海流弱（海流變強魚群會游走，那是另一條規則）
  run(g, 20, calm); const a = stat();
  assert.ok(a.pol < 0.9, '不是整群同方向游走，是各自繞著轉 pol=' + a.pol.toFixed(2)); assert.ok(Math.abs(a.mx) < o(40) && a.far < o(70), '留在原地成一團 ' + a.mx.toFixed(0) + ' ' + a.far.toFixed(0));
  d.x = a.mx; d.y = a.my; run(g, 1.5, calm); const b = stat();
  assert.ok(b.sd > a.sd * 1.1, `人游進去散開 ${a.sd.toFixed(1)} → ${b.sd.toFixed(1)}`);
  for (const c of g.cr) assert.ok(Math.hypot(c.x - d.x, c.y - d.y) > o(8), '沒有魚留在人身上');
  d.x = 0; d.y = S - o(6); run(g, 35, calm); const c2 = stat();
  assert.ok(c2.sd < b.sd * 0.92, `人離開後聚回來 ${b.sd.toFixed(1)} → ${c2.sd.toFixed(1)}`);
  assert.equal(g.cr.length, 36);
}));

// 魚群的游動用 Math.random：同一局跑 150 次有 2 次 20 秒內只前進 168～175 像素、差一點到門檻（GitHub 上也遇過 1 次）。
// 那是亂數的起伏，不是被拉回去，所以固定亂數種子，每次跑的都是同一局
test('梭魚：海流強時排成一群同方向前進；魚群自己想移動時不受 SCHOOL_HOME_R 限制（規格 8.4）', () => withSeed(1, () => {
  const g = mk(); const d = me(g); g.time = 0; g.seed = 0;   // flow 從 0.5 往上升
  school(g, 'cuda', 0, o(100), 24); g.time = 12;
  const mean = () => g.cr.reduce((a, c) => a + c.x, 0) / 24, x0 = mean();
  const pol = () => { let px = 0, py = 0; for (const c of g.cr) { const v = Math.hypot(c.vx, c.vy) || 1; px += c.vx / v; py += c.vy / v; } return Math.hypot(px, py) / 24; };
  // 人跟在整群正下方遠處（要在附近生物才會動），不去趕牠們
  let t = 0, p = 0, far = 0; while (t < 30) {   // 30 秒：一開始整群在原地繞，要 0～10 秒才排成同方向開始前進（每秒約 14 像素）；只看 20 秒時，起步晚的還沒游過 SCHOOL_HOME_R + 30，1500 次有 11 次不過，30 秒是 0 次（最少游 214 像素）
    const mx = mean(); d.x = mx; d.y = S - o(6); g.coach.x = mx; run(g, DT); t += DT; if (!p && mean() < x0 - o(100)) p = pol(); far = Math.max(far, x0 - mean()); }
  assert.ok(p > 0.85, '同方向 ' + p.toFixed(2));
  assert.ok(far > R.SCHOOL_HOME_R + o(30), `沒人趕：頂流前進不會被拉回，整群往前游 ${far.toFixed(0)}px（SCHOOL_HOME_R ${R.SCHOOL_HOME_R}）`);
}));

test('魚群被人或掠食者趕：活動中心不跟著移動，人離開後整群回到原本的地方附近（不超過 SCHOOL_HOME_R 多一點，規格 8.4）', () => {
  const g = mk(); const d = me(g); g.coach.x = -o(900);
  const calmFlow = () => { g.time = 45; };   // 海流弱：魚群自己不想移動，只看被趕的效果
  school(g, 'cuda', 0, o(110), 30);
  const n = g.cr.length, x0 = 0, med = () => { const xs = g.cr.map(c => c.x).sort((a, b) => a - b); return xs[xs.length >> 1]; };
  const homeX = () => g.cr.reduce((a, c) => a + c.home!.x, 0) / g.cr.length, my = () => g.cr.reduce((a, c) => a + c.y, 0) / g.cr.length;
  // 1. 人一直從右邊貼著整群往左趕 25 秒
  let far = 0, homeFar = 0;
  run(g, 25, () => { calmFlow(); const m = med(); d.x = m + o(14); d.y = my(); far = Math.max(far, Math.abs(m - x0)); homeFar = Math.max(homeFar, Math.abs(homeX() - x0)); });
  assert.ok(far > o(30), '確實有被趕開 ' + far.toFixed(0));
  assert.ok(homeFar < o(2), '被趕的時候活動中心不跟著移動 ' + homeFar.toFixed(1));
  run(g, 30, () => { calmFlow(); d.x = med(); d.y = o(20); });   // 人離開（在上方遠一點，仍在 ACTIVE_R 內）
  let back = Math.abs(med() - x0);
  assert.ok(back <= R.SCHOOL_HOME_R + o(30), `人離開後整群中位數離原本 ${back.toFixed(0)}px`);
  // 2. 被趕到離原本的地方超過 SCHOOL_HOME_R（例如被掠食者一路追）：整群放到左邊 300px、正在驚慌
  for (const c of g.cr) { c.x -= o(300); c.panic = 1.6; }
  run(g, 40, () => { calmFlow(); d.x = med(); d.y = o(20); });
  back = Math.abs(med() - x0);
  assert.ok(back <= R.SCHOOL_HOME_R + o(30), `被趕到 300px 外，之後整群中位數回到離原本 ${back.toFixed(0)}px（SCHOOL_HOME_R ${R.SCHOOL_HOME_R}）`);
  assert.equal(g.cr.length, n);
});

test('鯊魚被魚多的地方吸引，衝進去吃掉一隻，魚群炸開', () => {
  const g = mk(); const d = me(g); d.x = 0; d.y = S - o(6); g.time = 45;
  school(g, 'jack', 0, o(110), 36); run(g, 12);
  const sd = () => { const f = g.cr.filter(c => c.sp === SP.jack), mx = f.reduce((a, c) => a + c.x, 0) / f.length, my = f.reduce((a, c) => a + c.y, 0) / f.length; return Math.sqrt(f.reduce((a, c) => a + (c.x - mx) ** 2 + (c.y - my) ** 2, 0) / f.length); };
  const before = sd();
  const sh = addCreature(g, 'grey', o(150), o(100), { cruise: { vx: -o(22), amp: o(2), wf: 0.7, by: o(100) }, vx: -o(22), pcd: 0.5 });
  let maxSd = 0, hunted = false; run(g, 14, () => { maxSd = Math.max(maxSd, sd()); if (sh.st === 'hunt') hunted = true; });
  assert.ok(hunted, '鯊魚發動攻擊'); assert.ok(g.cr.filter(c => c.sp === SP.jack).length < 36, '吃掉了');
  assert.ok(maxSd > before * 1.4, `魚群炸開 ${before.toFixed(1)} → ${maxSd.toFixed(1)}`);
  assert.ok(evs(g, 'e').length >= 1);
});

test('會躲人的：花園鰻縮進沙裡、紅牙鱗魨游到最近的珊瑚躲起來', () => {
  const g = mk(); const d = me(g); d.x = -o(200);
  const eel = addCreature(g, 'geel', 0, S - o(4)), trig = addCreature(g, 'rtooth', o(30), S - o(50), { home: { x: o(30), y: S - o(50), r: o(3) } });
  d.x = -o(60); d.y = S - o(30); run(g, 1); assert.equal(eel.st, 'idle'); assert.equal(trig.st, 'idle');
  d.x = o(5); d.y = S - o(12); run(g, 0.3); assert.equal(eel.st, 'hide');
  d.x = o(30); d.y = S - o(44); run(g, 0.2); assert.equal(trig.st, 'dive');
  assert.equal(snapFor(g, makeSnap(g), 'P0').cr.find(q => q[0] === trig.id)![4], 0, '往下鑽的過程看得到');
  const tx = trig.tx, ty = trig.ty; assert.ok(tx > 60, '目標是右邊最近的珊瑚 x=' + tx);   // seed 7 第 2 格是珊瑚（x≈92）
  for (let k = 0; k < 90 && trig.st === 'dive'; k++) run(g, DT);
  assert.equal(trig.st, 'hide'); assert.ok(Math.hypot(trig.x - tx, trig.y - ty) < 16 && trig.x > 60, `游到珊瑚才躲起來 (${trig.x.toFixed(0)}, ${(S - trig.y).toFixed(0)})`);
  assert.equal(snapFor(g, makeSnap(g), 'P0').cr.find(q => q[0] === trig.id)![4], 1, '鑽進洞才看不到');
  d.x = -o(120); d.y = S - o(30); run(g, 12); assert.equal(eel.st, 'idle'); assert.equal(trig.st, 'idle', '從珊瑚出來');   // 人要在 ACTIVE_R 內牠才會動 assert.ok(Math.abs(trig.y - (S - o(50))) < 6, '回到原位');
});

test('飛魚受驚會跳出水面滑翔再落回水裡；玻璃魚留在洞裡', () => {
  const g = mk(); const d = me(g); d.x = 0; d.y = o(100); g.coach.x = 0; g.coach.y = o(100); g.time = 0; g.seed = 0;
  school(g, 'flying', 0, o(13), 8, o(5)); run(g, 2, () => { d.x = g.coach.x = g.cr.reduce((a, c) => a + c.x, 0) / 8; });
  assert.ok(g.cr.every(c => c.y >= o(6) && c.y < o(48)), '平常待在上層 ' + g.cr.map(c => c.y | 0));
  d.y = o(14); d.x = g.cr.reduce((a, c) => a + c.x, 0) / 8;
  let top = 1e9, leapt = 0; run(g, 1.5, () => { for (const c of g.cr) { top = Math.min(top, c.y); if (c.st === 'leap') leapt++; } });
  assert.ok(leapt > 0 && top < -o(5), '跳出水面 top=' + top.toFixed(1));
  d.y = o(120); run(g, 3, () => { d.x = g.coach.x = g.cr.reduce((a, c) => a + c.x, 0) / g.cr.length; }); assert.ok(g.cr.every(c => c.st === 'school' && c.y >= o(6)), '落回水裡繼續游'); assert.equal(g.cr.length, 8);
  let L!: Landmark; for (let z = 0; z < 40 && !L; z++) { const q = landmark(7, z); if (q && q.type === 'cave') L = q; }
  const g2 = mk(1, 7), d2 = me(g2); d2.x = L.x - o(60); d2.y = S - o(60); g2.coach.x = L.x - o(80);
  school(g2, 'glass', L.x + o(64), S - o(20), 28, o(9)); run(g2, 20);
  for (const c of g2.cr) assert.ok(c.x > L.x - o(6) && c.x < L.x + o(136) && c.y > S - o(37), `玻璃魚留在岩拱底下 (${(c.x - L.x) | 0}, ${(S - c.y) | 0})`);
});

test('清潔站：巡游的大魚經過會停下來給裂唇魚清，停著時摸得到；清完繼續游', () => {
  const g = mk(); const d = me(g); d.x = -o(40); d.y = S - o(30); g.coach.x = -o(60);
  addCreature(g, 'cleaner', 0, o(120), { home: { x: 0, y: o(120), r: o(3) } });
  const napo = addCreature(g, 'napo', o(60), o(125), { cruise: { vx: -o(7), amp: o(2), wf: 0.5, by: o(125) }, vx: -o(7) });
  let cleaned = 0; run(g, 12, () => { if (napo.st === 'clean' && napo.t > 0) cleaned++; });
  assert.ok(cleaned > 60, '停下來清了 ' + (cleaned / 30).toFixed(1) + ' 秒'); assert.ok(Math.abs(napo.x) < napo.hw + o(6), '停在清潔魚旁邊 x=' + napo.x.toFixed(0));
  run(g, 12); assert.equal(napo.st, 'cruise'); assert.ok(napo.ccd > 20, '短時間內不會再去');
});

test('清潔站和吸附只留有文獻的：汙翅真鯊不去清潔站、長印魚不吸牠；淺海狐鯊只找清潔魚，不找清潔蝦；猬蝦沒有客人（規格 8.4）', () => {
  assert.ok(!SPECIES[SP.btip].client, '汙翅真鯊不是客人'); assert.ok(!SPECIES[SP.remora].ride!.includes('btip'), '長印魚的宿主沒有汙翅真鯊');
  const visit = (client: string, host: string) => { const g = mk(); const d = me(g); d.x = -o(200); d.y = S - o(30); g.coach.x = -o(260);
    addCreature(g, host, 0, 120, { home: { x: 0, y: o(120), r: o(3) } });
    const c = addCreature(g, client, 60, 125, { cruise: { vx: -o(7), amp: o(2), wf: 0.5, by: o(125) }, vx: -o(7) });
    let n = 0; run(g, 12, () => { if (c.st === 'clean') n++; }); return n; };
  assert.equal(visit('btip', 'cleaner'), 0, '汙翅真鯊經過裂唇魚不停');
  assert.equal(visit('thresher', 'shrimp'), 0, '淺海狐鯊經過清潔蝦不停');
  assert.ok(visit('thresher', 'cleaner') > 60, '淺海狐鯊會停下來給裂唇魚清');
  assert.ok(visit('napo', 'shrimp') > 60, '曲紋唇魚照舊會給清潔蝦清');
  for (const s of SPECIES) if (s.client) assert.equal(visit(s.key, 'i1_bandedcoral'), 0, s.name + '經過猬蝦不停（沒有來源寫牠們找猬蝦清）');
});

test('生物畫多大：畫面上的大小就是圖的格數 × ART_CELL；大小規則是 身長 × 1.25 ÷ 3 四捨五入、最少 8 格（規格 8.5）', () => {
  assert.equal(R.sizeCells(1600), 667, '大翅鯨 1,600 公分 = 667 格'); assert.equal(R.sizeCells(1600) * R.ART_CELL, 2001);
  assert.equal(R.sizeCells(60), 25, '曲紋唇魚'); assert.equal(R.sizeCells(70), 29, '隆頭鸚哥魚'); assert.equal(R.sizeCells(6.82), R.SIZE_MIN_CELLS, '不到 8 格的畫成 8 格'); assert.equal(R.sizeCells(18), 8); assert.equal(R.sizeCells(20.4), 9, '剛好一半往上進位');
  assert.equal(R.DIVER_LEN, 100); assert.ok(Math.abs(R.PXM * R.DIVER_M - R.DIVER_LEN) < 1e-9, '海的尺：1.7 公尺 = 100 像素'); assert.equal(R.VIEW_W, 2000); assert.equal(R.VIEW_H, 1125);
  for (const s of SPECIES) for (const L of s.looks) {
    const cw = L.rows[0].length, ch = L.rows.length;
    assert.ok(L.rows.every(r => r.length === cw), `${s.key}/${L.id} 每一列一樣長`);
    assert.equal(L.w, cw * R.ART_CELL, `${s.key}/${L.id} 寬`); assert.equal(L.h, ch * R.ART_CELL, `${s.key}/${L.id} 高`);
    assert.ok(Math.max(cw, ch) >= R.SIZE_MIN_CELLS - 1, `${s.key}/${L.id} 長邊 ${Math.max(cw, ch)} 格，比最小的 8 格小太多`);
    assert.equal(s.shows ? ch : Math.max(cw, ch), Math.round(R.sizeCells(L.cm) * (s.shows ?? 1)), `${s.key}/${L.id} 的長邊跟牠自己記的身長（${L.cm} 公分）對不上`);
  }
});

test('體型文字的讀法：常見的說法都認得、範圍取中間、部位的數字不會蓋過整隻的', () => {
  const read = (text: string) => { const { common, max } = readSize(text); return common != null ? [common, 'common'] : [max, 'max']; };
  assert.deepEqual(read('最大 60 公分，平均 40 公分'), [40, 'common'], '平均');
  assert.deepEqual(read('一般 35～40 公分，最大 60 公分'), [37.5, 'common'], '一般，範圍取中間');
  assert.deepEqual(read('常見 25～38 公分'), [31.5, 'common'], '只寫範圍，不會退回去抓 38 當最大');
  assert.deepEqual(read('常見 1.5-2 公尺'), [175, 'common'], '範圍的單位兩個數字共用');
  assert.deepEqual(read('最大約 40 公分，平均不到 30 公分'), [40, 'max'], '「不到」是上限，不是平均');
  assert.deepEqual(read('最大全長 70 公分；盤寬常見 30 公分'), [70, 'max'], '整隻的寫在前面，後面的盤寬不讀');
  assert.deepEqual(read('最大 330 公分（全長，含尾巴），盤寬平均 180 公分'), [330, 'max'], '逗號隔開的也一樣');
  assert.deepEqual(read('最大全長 82 公分；外套膜最長 50 公分，常見 30 公分'), [82, 'max'], '部位後面接著的常見值也是在講部位');
  assert.deepEqual(read('背甲最大 105 公分，常見 90 公分'), [90, 'common'], '整句只有部位的，照舊讀');
  assert.deepEqual(read('最大 10 公分（殼長），常見 8 公分'), [8, 'common'], '括號裡只是註明量法，後面的常見值照讀');
  assert.deepEqual(readSize(''), { common: null, max: null }, '沒有資料');
});

test('（先只列出、不擋）圖的長邊跟物種表的體長照規則算出來的不一樣的：體長資料還在改，改完、圖重畫後這一條要改成一定要一樣（規格 8.5）', async t => {
  const { bodySizes } = await import('../tools/sizes.ts');
  const Z = bodySizes(), off: string[] = [], none: string[] = [];
  for (const s of SPECIES) {
    const z = Z[s.key]; if (!z) { none.push(s.name); continue; }
    const L = s.looks[0], want = R.sizeCells(z[0] * (z[1] === 'max' ? R.SIZE_MAX_DISCOUNT : 1)), got = Math.max(L.rows.length, L.rows[0].length);
    if (want !== got) off.push(`${s.name} 圖 ${got} 格、規則 ${want} 格`);
  }
  t.diagnostic(`圖和規則對不上 ${off.length} 種：${off.join('；') || '無'}`);
  t.diagnostic(`物種表沒有體長 ${none.length} 種（圖照畫的人查到的身長）：${none.join('、') || '無'}`);
});

test('雙髻鯊的頭和身體是同一個角度（整隻側傾）：兩隻眼睛一上一下，靠近我們的（下面）比遠的大，頭翼也是近的那端比較寬；不是從上面看的直立板子（規格 8.5）', () => {
  for (const key of ['hammer', 'greathammer']) for (const L of SPECIES[SP[key]].looks) {
    const name = `${key}/${L.id}`, count = (r: string, ch: string): number => r.split(ch).length - 1;
    // k 是眼珠的顏色：有眼珠的列，上下連著的算同一隻眼睛
    const eyes: { y: number; cells: number }[] = [];
    L.rows.forEach((r, y) => { const n = count(r, 'k'); if (!n) return; if (L.rows[y - 1]?.includes('k')) eyes.at(-1)!.cells += n; else eyes.push({ y, cells: n }); });
    assert.equal(eyes.length, 2, `${name} 側傾時兩端的眼睛都看得到`);
    assert.ok(eyes[1].cells > eyes[0].cells, `${name} 近的眼睛（${eyes[1].cells} 格）比遠的（${eyes[0].cells} 格）大`);
    const headWidth = (y: number): number => /[^.]+\.*$/.exec(L.rows[y])![0].replace(/\./g, '').length;   // 這一列最前面連著的那一段
    assert.ok(headWidth(eyes[1].y) > headWidth(eyes[0].y), `${name} 頭翼近的那端比遠的那端寬`);
  }
});

test('身體的範圍：從圖算出來，細的鰭和尾巴不算；大型生物的框比整張圖小很多，位置是身體的中心（規格 8.5、rules.ts 的 BODY_CORE）', async () => {
  const { bodyBox, lookSolid } = await import('../dist/js/species.js' + V) as typeof import('../src/species.js');
  assert.deepEqual(bodyBox(['........', '.######.', '.######.', '.######.', '........']), [1, 1, 7, 4], '實心的一塊：整塊都是身體');
  assert.deepEqual(bodyBox(['#.........', '.#########', '.#########', '.#########', '.#########', '.#########', '.....#....', '.....#....', '.....#....']), [1, 1, 10, 6], '細的鰭（一格寬）不算身體');
  for (const s of SPECIES) for (const L of s.looks) {
    assert.ok(L.hw > 0 && L.hh > 0 && L.hw * 2 <= L.w && L.hh * 2 <= L.h, `${s.key}/${L.id} 的身體在圖裡面`);
    assert.ok(Math.abs(L.ox) + L.hw <= L.w / 2 + 1e-9 && Math.abs(L.oy) + L.hh <= L.h / 2 + 1e-9, `${s.key}/${L.id} 的身體框沒有超出圖`);
    assert.ok(lookSolid(L, 0, 0) || L.rows.some(r => r.includes('.')), `${s.key}/${L.id}`);
  }
  // 翅膀、鰭、尾巴很長的：框不會小到只剩一點，也不會超出圖；圖四周空的地方摸不摸得到另外有一條測試（照圖一格一格看）
  for (const k of ['humpback', 'bluewhale', 'sperm', 'whale', 'orca', 'n42_oceanicmanta', 'manta', 'eagle', 'sail', 'thresher', 'mola']) for (const L of SPECIES[SP[k]].looks) {
    assert.ok(L.hw * 2 >= L.w * 0.1 && L.hh * 2 >= L.h * 0.25 && L.hw >= 4 * R.ART_CELL, `${k}/${L.id} 的身體框不會小到剩一點（${L.hw * 2}×${L.hh * 2}／${L.w}×${L.h}）`);
  }
  { const L = SPECIES[SP.eagle].looks[0]; assert.ok(L.hw * 2 < L.w * 0.5, `眼斑鷂鱝的圖大部分是一格寬的尾巴，身體的框只框身體（${L.hw * 2}／${L.w}）`); }
  // 規則本身：一條很長的細鰭（比身體最厚處的 BODY_CORE 成還細）不算進身體
  const fin = ['....................', '######..............', '######..............', '######..............', '######..............', '######..............', '####################'];
  assert.deepEqual(bodyBox(fin), [0, 1, 6, 7], '身體 6×6，旁邊一格高的長鰭不算');
  for (const k of ['clown', 'bfly', 'cuda', 'snake', 'geel']) { const L = SPECIES[SP[k]].looks[0]; assert.ok(L.hw * 2 >= L.w * 0.85 && L.hh * 2 >= L.h * 0.6, k + ' 這種小魚、細長的：框差不多就是整張圖'); }
});

test('䲟魚貼著宿主走，被摸會鬆開，之後再貼回去', () => {
  const g = mk(); const d = me(g); d.x = -o(200); g.coach.x = -o(80); d.y = o(100);
  const whale = addCreature(g, 'whale', 0, o(60), { cruise: { vx: -o(9), amp: 0, wf: 0.4, by: o(60) }, vx: -o(9) });
  const rem = addCreature(g, 'remora', o(40), o(80), { cruise: { vx: -o(10), amp: o(1), wf: 0.8, by: o(80) }, vx: -o(10) });
  const under = SPECIES[SP.whale].hw / 2;   // 貼的位置是宿主中心前後 0.4 個半身長內（每隻不一樣）：用宿主的大小算，不寫死像素
  run(g, 3, () => { d.x = whale.x; }); assert.equal(rem.st, 'ride'); assert.ok(Math.abs(rem.x - whale.x) < under && rem.y > whale.y, '貼在鯨鯊肚子下');
  const x0 = whale.x; run(g, 3, () => { d.x = whale.x; }); assert.ok(whale.x < x0 - o(20) && Math.abs(rem.x - whale.x) < under, '跟著走');
  d.x = rem.x - o(20); d.y = rem.y + o(3); d.face = 1; g.coach.x = d.x + o(120); g.coach.y = d.y; reach(g);
  assert.ok(d.score === 20 || d.score === 320, '摸到䲟魚（牠貼在鯨鯊肚子下，手同時碰到鯨鯊也算，那就是 20 + 300）：' + d.score); assert.notEqual(rem.st, 'ride', '鬆開了');
  run(g, 10, () => { d.x = whale.x; d.y = o(150); }); assert.equal(rem.st, 'ride', '又貼回去');
});

test('管蟲要從遠處蓄滿才摸得到；刺河豚鼓著時再摸會被刺；鰻鯰有毒；偽裝的教練不介紹', () => {
  const g = mk(); const d = me(g); d.x = -o(200); g.coach.x = -o(80); d.y = S - o(6);
  const worm = addCreature(g, 'tubeworm', d.x + o(28), S - o(5));
  run(g, 0.5); assert.equal(worm.st, 'idle', '2 公尺外不會縮'); reach(g); assert.equal(d.score, 5, '蓄滿摸到');
  d.x += o(14); run(g, 5.5); assert.equal(worm.st, 'hide', '靠近就縮進去'); reach(g, 0.2); assert.equal(d.score, 5, '縮著摸不到');
  const g2 = mk(); const d2 = me(g2); d2.x = -o(200); g2.coach.x = -o(80);
  const porc = addCreature(g2, 'porc', d2.x + o(22), d2.y); reach(g2); assert.equal(d2.score, 20); assert.ok(porc.puff > 0);
  d2.x = porc.x - o(20); d2.y = porc.y; g2.time += 5; reach(g2, 0.9); assert.equal(d2.score, 20 + 20, '鼓著時再摸：加分，不會被刺');
  const g3 = mk(); const d3 = me(g3); d3.x = -o(200); g3.coach.x = -o(80);
  addCreature(g3, 'catfish', d3.x + o(20), d3.y, { st: 'idle' }); reach(g3); assert.equal(d3.score, -30); assert.equal(evs(g3, 'h')[0][5], '被鰻鯰刺到');
  const g4 = mk(); g4.coach.stop = 0; g4.coach.gap = 0; g4.coach.x = -o(40); me(g4).x = -o(60); addCreature(g4, 'scorp', o(-24), S - o(3));
  withRandom(0.01, () => run(g4, 0.5)); assert.ok(g4.coach.stop <= 0, '教練沒有停下來介紹石狗公');
});

test('碰到就罰：珊瑚（身體和手）、有刺有毒的；海蛇經過不罰', () => {
  let ci = -1; for (let i = 2; i < 400 && ci < 0; i++) { const F = feature(7, i); if (F.k === 'coral' && F.hgt >= 10) ci = i; }
  const F = feature(7, ci), g = mk(1, 7), d = me(g); g.coach.x = F.x - o(100); g.coach.y = F.gy - o(60);
  d.x = F.x + o(5); d.y = F.gy - F.hgt - o(12); run(g, 1); assert.equal(d.score, 0, '在珊瑚上方不罰');
  d.y = F.gy - F.hgt + o(3); run(g, 0.2); assert.equal(d.score, -R.CORAL_FINE, '身體碰到珊瑚罰 1 萬');
  run(g, 1); assert.equal(d.score, -R.CORAL_FINE, '2 秒內不重複罰'); run(g, 1.2); assert.equal(d.score, -2 * R.CORAL_FINE, '還貼著就再罰');
  assert.equal(evs(g, 'f')[0][5], 3); assert.equal(R.FINE_TXT[3], '碰到珊瑚');
  d.x = F.x - o(22); d.y = F.gy - F.hgt + o(4); d.face = 1; run(g, 2.5); const s0 = d.score; reach(g); assert.equal(d.score, s0 - R.CORAL_FINE, '手伸進珊瑚也罰');
  const g2 = mk(); const d2 = me(g2); d2.x = -o(200); g2.coach.x = -o(80);
  addCreature(g2, 'lion', d2.x + o(30), d2.y, { home: { x: d2.x + o(30), y: d2.y, r: 0 } }); const sx = d2.x - o(30), sy = d2.y, krait = addCreature(g2, 'snake', sx, sy), pin = () => { krait.x = sx; krait.y = sy; };   // 海蛇會自己游走：按在原地
  run(g2, 1, pin); assert.equal(d2.score, 0, '沒碰到不罰');
  d2.x += o(26); run(g2, 0.2, pin); assert.equal(d2.score, -30, '身體碰到獅子魚'); run(g2, 2, pin); assert.equal(d2.score, -30, '3 秒內只算一次');
  d2.x -= o(56); run(g2, 4, pin); assert.equal(d2.score, -30, '身體碰到海蛇不罰');
  d2.x -= o(20); d2.face = 1; run(g2, 0.1, pin); withRandom(0.99, () => reach(g2, 0.3)); assert.equal(d2.score, -30, '用手摸海蛇：多半不咬');
  g2.time += 5; pin(); withRandom(0.01, () => reach(g2, 0.3)); assert.equal(d2.score, -130, '很少數會被咬（5%），咬到 10 萬');
});

test('褐擬鱗魨護巢：游進巢上方的圓錐會被衝；水平游開就沒事。雀鯛靠太近會啄人', () => {
  const g = mk(); const d = me(g); d.x = -o(200); g.coach.x = -o(120);
  const t = addCreature(g, 'titan', o(-40), S - o(14), { home: { x: -o(40), y: S - o(14), r: o(3) } });
  d.x = -o(90); d.y = S - o(14); run(g, 1.5); assert.equal(t.st, 'idle', '在旁邊同一個高度（圓錐外）沒事'); assert.equal(d.score, 0);
  d.x = -o(40); d.y = S - o(44); run(g, 0.2); assert.equal(t.st, 'warn', '游到巢正上方：預警');
  run(g, 2); assert.equal(d.score, -30, '不動就被咬');
  run(g, 8); assert.equal(t.st, 'idle'); assert.ok(Math.hypot(t.x + o(40), t.y - (S - o(14))) < o(8), '咬完回到巢');
  const g2 = mk(); const d2 = me(g2); d2.x = -o(200); g2.coach.x = -o(120);
  const t2 = addCreature(g2, 'titan', o(-40), S - o(14), { home: { x: -o(40), y: S - o(14), r: o(3) } });
  d2.x = -o(40); d2.y = S - o(44); run(g2, 0.2); assert.equal(t2.st, 'warn'); d2.inp = { dx: 1, dy: 0.3, k: 0 }; run(g2, 2.5); assert.equal(d2.score, 0, '水平游開躲掉了');
  const g3 = mk(); const d3 = me(g3); d3.x = -o(200); g3.coach.x = -o(120);
  addCreature(g3, 'farmer', o(-40), S - o(30), { home: { x: -o(40), y: S - o(30), r: o(2) } }); d3.x = -o(50); d3.y = S - o(30); run(g3, 1.5); assert.equal(d3.score, -2, '被雀鯛啄');
});

test('牛港鰺會游過來繞著人；鰕虎和槍蝦人靠近就躲', () => {
  const g = mk(); const d = me(g); d.x = 0; d.y = o(120); g.coach.x = -o(60);
  const gt = addCreature(g, 'gt', o(80), o(90), { cruise: { vx: -o(15), amp: o(2), wf: 0.6, by: o(90) }, vx: -o(15) });
  let near = 0; run(g, 20, () => { if (Math.hypot(gt.x - d.x, gt.y - d.y) < o(45)) near++; }); assert.ok(near > 200, '在人身邊待了 ' + (near / 30).toFixed(1) + ' 秒');
  const g2 = mk(); const d2 = me(g2); d2.x = -o(200); g2.coach.x = -o(120); d2.y = S - o(5);
  const goby = addCreature(g2, 'goby', o(-40), S - o(1)), ps = addCreature(g2, 'pshrimp', o(-35), S - o(1));
  d2.x = -o(75); run(g2, 0.5); assert.equal(goby.st, 'idle'); d2.x = -o(60); run(g2, 0.3); assert.equal(goby.st, 'hide'); assert.equal(ps.st, 'hide');
});

test('洞裡的魚不會被擠到洞頂：人從下面游過，魚往兩邊散開', () => {
  let L!: Landmark; for (let z = 0; z < 40 && !L; z++) { const q = landmark(7, z); if (q && q.type === 'cave') L = q; }
  const g = mk(1, 7), d = me(g); g.coach.x = L.x - o(90); const roofY = S - o(36);
  school(g, 'soldier', L.x + o(40), S - o(26), 7, o(6)); school(g, 'glass', L.x + o(64), S - o(20), 24, o(9));
  let top = 0, n = 0, t = 0; run(g, 20, () => { t += DT; d.x = L.x + o(65) + Math.sin(t * 0.9) * 55; d.y = S - o(7) - Math.abs(Math.sin(t * 0.5)) * 8; d.inp = { dx: 0, dy: 0, k: 0 };
    for (const c of g.cr) { n++; if (c.x > L.x && c.x < L.x + o(130) && c.y - SPECIES[c.sp].hh - roofY < 4) top++; } });
  assert.ok(top / n < 0.03, '貼著洞頂的比例 ' + (top / n * 100).toFixed(1) + '%');
  // 石頭中間的橫洞只有 14px 高：魚要游在中間，不貼天花板也不貼地板
  let K!: Landmark; for (let z = 0; z < 40 && !K; z++) { const q = landmark(7, z); if (q && q.type === 'rocks') K = q; }
  const g2 = mk(1, 7), d2 = me(g2); g2.coach.x = K.x - o(90); school(g2, 'glass', K.x + o(62), S - o(23), 10, o(3));
  let edge = 0, m = 0, t2 = 0; run(g2, 20, () => { t2 += DT; d2.x = K.x - o(10) + Math.sin(t2 * 0.7) * 20; d2.y = S - o(23); d2.inp = { dx: 0, dy: 0, k: 0 };
    for (const c of g2.cr) { if (c.x < K.x + o(24) || c.x > K.x + o(102)) continue; m++; if (c.y - o(1) - (S - o(30)) < 2 || (S - o(16)) - (c.y + o(1)) < 1.5) edge++; } });
  assert.ok(m > 1000 && edge / m < 0.12, '橫洞裡貼著上下的比例 ' + (edge / m * 100).toFixed(1) + '%（樣本 ' + m + '）');
});

test('每段海域的魚群種類數：常態分布，平均和標準差跟著名單長度放大（規則 B）', () => {
  const hist: Record<number, number> = {}, pool = new Set<string>(); let n = 0, sum = 0, sq = 0;
  for (let seed = 1; seed <= 40; seed++) for (let z = 0; z < 100; z++) { const ks = zoneSchools(seed, z * 480 + 5); assert.equal(new Set(ks).size, ks.length, '同一段不重複'); for (const k of ks) pool.add(k); hist[ks.length] = (hist[ks.length] || 0) + 1; n++; sum += ks.length; sq += ks.length ** 2; }
  const k = pool.size / R.ZONE_SCHOOLS_BASE, mean = sum / n, sd = Math.sqrt(sq / n - mean * mean), want = R.ZONE_SCHOOLS_MEAN * k;
  assert.ok(!hist[0], '至少 1 種');
  assert.ok(Math.abs(mean - want) < want * 0.1, `平均 ${mean.toFixed(2)}，應該約 ${want.toFixed(2)}（名單 ${pool.size} 種）`);
  assert.ok(Math.abs(sd - R.ZONE_SCHOOLS_SD * k) < R.ZONE_SCHOOLS_SD * k * 0.15, `標準差 ${sd.toFixed(2)}，應該約 ${(R.ZONE_SCHOOLS_SD * k).toFixed(2)}`);
  const mode = +Object.keys(hist).reduce((a, b) => (hist[+a] >= hist[+b] ? a : b));
  assert.ok(Math.abs(mode - Math.round(want)) <= 2, `最常見 ${mode} 種`);
  assert.deepEqual(zoneSchools(7, 1000), zoneSchools(7, 1100), '同一段、同一個種子結果一樣');
});

test('教練會帶去看稀有生物：游向牠、靠近停下來介紹，然後回到原本的路線；普通的魚不追', () => {
  const g = mk(); const c = g.coach; c.stop = 0; c.gap = 99; c.x = -o(90); c.y = S - o(20); const d = me(g);
  const ws = addCreature(g, 'whale', o(20), S - o(80), { cruise: { vx: 0, amp: 0, wf: 0.4, by: S - o(80) }, vx: 0 });
  addCreature(g, 'bfly', o(-40), S - o(70), { home: { x: -o(40), y: S - o(70), r: 0 } });
  let top = 1e9, stopped = 0, low = 0; const x0 = c.x;
  run(g, 20, () => { d.x = c.x - o(14); d.y = c.y; top = Math.min(top, c.y); if (c.stop > 0) stopped++; if (ws.shown && c.stop <= 0 && c.x < o(80)) low = Math.max(low, c.y); });
  assert.ok(top < S - o(60), '教練游上去看鯨鯊 最高 ' + (S - top).toFixed(0) + 'px'); assert.ok(stopped > 60, '停下來介紹'); assert.equal(ws.shown, true);
  assert.ok(low > S - o(32), '介紹完回到貼著海床的路線 ' + (S - low).toFixed(0)); assert.ok(c.x > x0 + o(150), '繼續往前');
  // 鯨類：在很淺的地方（離教練 15 公尺以上）也會帶上去看
  const g3 = mk(); const c3 = g3.coach; c3.stop = 0; c3.gap = 99; c3.x = -o(90); c3.y = S - o(20);
  const bw = addCreature(g3, 'bluewhale', o(70), o(45), { cruise: { vx: -o(11), amp: 0, wf: 0.25, by: o(45) }, vx: -o(11) });
  let top3 = 1e9, stop3 = 0; run(g3, 14, () => { me(g3).x = c3.x - o(14); me(g3).y = c3.y; top3 = Math.min(top3, c3.y); if (c3.stop > 0) stop3++; });
  assert.ok(top3 < o(45 + 11 + 30) && top3 > o(45 + 11), '游到藍鯨肚子下方 y=' + top3.toFixed(0)); assert.ok(stop3 > 60, '停下來看'); assert.equal(bw.shown, true);
  // A、B、C 級也一樣會帶上去；同時有兩種時先看級別高的
  const g4 = mk(); const c4 = g4.coach; c4.stop = 0; c4.gap = 99; c4.x = -o(90); c4.y = S - o(20);
  const shark = addCreature(g4, 'whale', o(40), o(40), { cruise: { vx: -o(9), amp: 0, wf: 0.4, by: o(40) }, vx: -o(9) });
  const orca = addCreature(g4, 'orca', o(70), o(120), { st: 'idle', home: { x: o(70), y: o(120), r: 0 } });
  run(g4, 0.2); assert.equal(c4.tgt, orca.id, '虎鯨（S）比鯨鯊（A）優先');
  orca.shown = true; c4.tgt = 0; let top4 = 1e9; run(g4, 8, () => { me(g4).x = c4.x - o(14); me(g4).y = c4.y; top4 = Math.min(top4, c4.y); });
  assert.ok(top4 < o(40 + 8 + 30), '鯨鯊（A）在很淺的地方，教練也帶上去 y=' + top4.toFixed(0)); assert.equal(shark.shown, true);
  const g5 = mk(); const c5 = g5.coach; c5.stop = 0; c5.gap = 99; c5.x = -o(90); c5.y = S - o(20);
  addCreature(g5, 'turtle', o(-20), o(40), { st: 'idle' }); run(g5, 1); assert.equal(c5.tgt, 0, '沒有分級的（海龜）離太遠不特地去');
  const g2 = mk(); const c2 = g2.coach; c2.stop = 0; c2.gap = 99; c2.x = -o(290); c2.y = S - o(20);
  addCreature(g2, 'bfly', o(-220), S - o(70), { home: { x: -o(220), y: S - o(70), r: 0 } });
  let top2 = 1e9; run(g2, 6, () => { me(g2).x = c2.x - o(14); me(g2).y = c2.y; top2 = Math.min(top2, c2.y); }); assert.ok(top2 > S - o(30), '普通的魚不特地去看');
});

test('用肺呼吸的要上水面換氣再下來：海龜回海床、鯨這一輪噴完就潛下去、海豚回到群裡', () => {
  const g = mk(); const d = me(g); d.x = -o(240); d.y = S - o(30); g.coach.x = -o(260);
  const tur = addCreature(g, 'turtle', o(-220), restY(g, sz('turtle'), o(-220)), { look: 0 }); tur.air = 3; tur.left = 0;   // 這一輪只剩一口：一輪幾口在「海龜一輪換好幾口氣」測
  let top = 1e9, breathed = 0; run(g, 48, () => { top = Math.min(top, tur.y); if (tur.st === 'surface' && tur.y <= topOf(tur) + R.HOLE_OUT.min) breathed++; });
  assert.ok(top <= topOf(tur) + o(0.5), '海龜游到水面'); assert.ok(breathed > 40 && breathed < 65, '鼻孔露出水面約 1.5～2 秒 ' + breathed); assert.equal(tur.st, 'idle'); assert.ok(groundY(7, tur.x) - tur.y < tur.hh + o(8), '回到海床');
  assert.ok(tur.air > 20, '重新計時'); assert.equal(evs(g, 'b').length, 0, '海龜不噴水氣（規格 8.4 換氣）');
  const g2 = mk(); const d2 = me(g2); d2.x = 0; d2.y = o(120); g2.coach.x = -o(60);
  const bw = addCreature(g2, 'bluewhale', o(60), o(50), { cruise: { vx: -o(11), amp: 0, wf: 0.25, by: o(50) }, vx: -o(11) }); bw.air = 2; bw.left = 0;   // 這一輪的最後一次
  let top2 = 1e9; run(g2, 20, () => { d2.x = bw.x; top2 = Math.min(top2, bw.y); }); assert.ok(top2 <= topOf(bw) + o(0.5) && top2 > 0, '藍鯨游到水面，身體中心還在水裡 y=' + top2.toFixed(0)); assert.equal(bw.st, 'cruise'); assert.ok(Math.abs(bw.y - SPECIES[bw.sp].bout!.dive! * R.PXM) < o(4), '潛到藍鯨下潛的深度'); assert.ok(evs(g2, 'b').length >= 1, '鯨會噴水氣');
  // 一人跟一隻：跳和換氣會讓海豚分散，離所有人太遠的會停止計算、再遠就釋放（原本只有一個人跟著平均位置，落單的那隻會被凍住，測試偶爾失敗）
  const g3 = mk(4), ds3 = [...g3.divers.values()]; g3.seed = 0; g3.time = 0;
  school(g3, 'dolphin', 0, o(24), 4); const tops = new Map(g3.cr.map(c => [c.id, 1e9]));
  const follow = () => g3.cr.forEach((c, i) => { ds3[i].x = c.x; ds3[i].y = o(110); });
  run(g3, 45, () => { follow(); for (const c of g3.cr) if (c.st === 'surface') tops.set(c.id, Math.min(tops.get(c.id)!, c.y)); });   // 只算換氣，不算跳。最慢 22 秒才到時間，剛好在跳的話要等跳完（最久約 11 秒）
  assert.ok(g3.cr.every(c => tops.get(c.id)! <= topOf(c) + o(0.5)), '每隻海豚都上去換過氣 ' + [...tops.values()].map(y => y.toFixed(0))); assert.equal(g3.cr.length, 4);
  run(g3, 20, () => { follow(); for (const c of g3.cr) { c.air = 99; c.lcd = 99; } });   // 不再換氣、不跳，等正在水面的、正在跳的回來（每一拍都設：換氣換到一半的會自己重新計時）
  assert.equal(g3.cr.filter(c => c.st === 'school').length, 4, '換完氣都回到群裡 ' + g3.cr.map(c => c.st));
});

test('長吻飛旋海豚不捕食（紀錄是夜裡在深處吃中層的小魚和魷魚）；雨傘旗魚照舊會吃鏽眼銀帶鯡（規格 8.4 大魚吃小魚）', () => {
  // 獵物一直停在牠嘴前（牠衝過來時停著不動），看 8 秒內有沒有被吃掉
  const eats = (key: string, food: string) => {
    const g = mk(); const d = me(g); d.x = -o(400); d.y = S - o(60); g.coach.x = -o(900);
    const c = addCreature(g, key, o(-180), S - o(100)), q = addCreature(g, food, c.x + c.hw + 4, c.y); let x = q.x, y = q.y;
    c.pcd = 0; run(g, 8, () => { d.x = c.x - o(220); d.y = S - o(60); if (q.dead) return; if (c.st !== 'hunt') { x = c.x + c.hw + 4; y = c.y; } q.x = x; q.y = y; q.vx = q.vy = 0; q.st = 'idle'; });
    return !!q.dead;
  };
  for (const food of ['bait', 'flying', 'sgt']) assert.equal(eats('dolphin', food), false, SPECIES[SP[food]].name + '停在嘴前也還在');
  assert.equal(eats('sail', 'bait'), true, '雨傘旗魚會吃');
});

test('魚不會游進石頭和地形裡（多個種子、自動生成、跑 40 秒）', () => {
  let inside = 0, total = 0; const bad: Record<string, number> = {};
  for (const seed of [3, 7, 21, 77, 123]) {
    const g = newGame([{ id: 'P0', name: 'a', ci: 0 }], seed); g.gt = 1e9; const d = me(g); d.lock = 0; g.ph = PH.BOTTOM; g.coach.y = S - o(20);
    let t = 0; run(g, 40, () => { t += DT; d.x = g.coach.x - o(20) + Math.sin(t * 0.8) * 60; d.y = S - o(60) + Math.sin(t * 1.3) * 40; d.inp = { dx: 0, dy: 0, k: 0 };
      if (Math.round(t * 30) % 6) return;
      for (const c of g.cr) { const s = SPECIES[c.sp]; if (c.st === 'hide' || c.st === 'dive' || (s.den && c.st === 'idle')) continue; total++; const rest = s.move === 'still' && c.st === 'idle'; if (solidAt(seed, c.x, c.y, (rest ? Math.min(s.hw, 13) : Math.min(s.hw, 5)) - 0.5, (rest ? Math.min(s.hh, 8) : Math.min(s.hh, 8)) - 0.5)) { inside++; bad[s.key + ':' + c.st] = (bad[s.key + ':' + c.st] || 0) + 1; } } });
  }
  assert.ok(total > 20000, '樣本數 ' + total);
  assert.equal(inside, 0, `${inside} / ${total} 次在石頭裡 ` + JSON.stringify(bad));
});

test('生成：魚群有數量上限，離太遠的會釋放', () => {
  const g = newGame([{ id: 'P0', name: 'a', ci: 0 }], 11); g.gt = 1e9; const d = me(g); d.lock = 0; g.ph = PH.BOTTOM; g.coach.y = S - o(20); g.coach.stop = 0;
  let max = 0; run(g, 60, () => { d.x = g.coach.x - o(14); d.y = g.coach.y; max = Math.max(max, g.cr.length); });
  assert.ok(max > 30 && max < 1000, '同時存在的生物數量 ' + max);
  for (const c of g.cr) assert.ok(Math.abs(c.x - g.coach.x) - c.vw < R.FREE_R + o(40), '離所有人太遠的（從圖的邊緣量）已經釋放');
  const snap = snapFor(g, makeSnap(g), 'P0');
  for (const q of snap.cr) assert.ok(Math.abs(q[2] - d.x) < R.VIEW_X + SPECIES[q[1]].looks[q[6]!].w, '只傳送附近的生物（從圖的邊緣量）');
});

test('深度和水面：沒有生物露出水面、離常出現的深度超過 3 個標準差的很少、暫時不出現的不生成、魚群不貼在地板上', () => {
  let n = 0, sky: Record<string, number> = {}, out: Record<string, number> = {}, nOut = 0, nD = 0, parked: Record<string, number> = {}, pinned = 0, schoolN = 0;
  for (const seed of [3, 11, 21, 77]) {
    const g = newGame([{ id: 'P0', name: 'a', ci: 0 }], seed); g.gt = 1e9; const d = me(g); d.lock = 0; g.ph = PH.BOTTOM; g.coach.y = S - o(20); g.coach.stop = 0;
    run(g, 90, i => {
      d.x = g.coach.x - o(14); d.y = g.coach.y - o(4);
      if (i % 30) return;
      for (const c of g.cr) {
        const s = SPECIES[c.sp], hh = Math.min(s.hh, 8), free = c.st === 'surface' || c.st === 'leap'; n++;
        if (s.parked) parked[s.name] = 1;
        if (!free && !s.breath && c.y - hh < R.SURFACE_Y - 1) sky[s.name] = (sky[s.name] || 0) + 1;
        if (s.school && c.st === 'school') { schoolN++; if (groundY(seed, c.x) - (c.y + Math.min(s.hh, 3)) < 1.5) pinned++; }
      }
      // 深度不是絕對的界線（常態分布），但離中心 3 個標準差以外應該很少
      for (const [s, y] of depthSamples(g.cr, c => c.st !== 'surface' && c.st !== 'leap')) { nD++; if (depthZ(s, y) > 3) { nOut++; out[s.name] = (out[s.name] || 0) + 1; } }
    });
  }
  assert.ok(n > 20000, '樣本數 ' + n);
  assert.deepEqual(parked, {}, '暫時不出現的生物出現了');
  assert.deepEqual(sky, {}, '露出水面');
  assert.ok(nOut / nD < 0.01, `離常出現的深度超過 3 個標準差 ${(nOut / nD * 100).toFixed(2)}% ` + JSON.stringify(out));
  assert.ok(pinned / schoolN < 0.02, `魚群貼在地板上的比例 ${(pinned / schoolN * 100).toFixed(1)}%（${pinned}／${schoolN}）`);
});

test('岸潛的地形：每一局平底的水深在 8～18 公尺之間、各局不一樣；斜坡下到那裡就變平；大地形的頂端在水面下 2 公尺以深', () => {
  const depths: number[] = []; let lms = 0;
  for (let seed = -1; seed >= -150; seed--) {
    const f = floorY(seed); depths.push(f / R.PXM);
    assert.ok(Math.abs(groundY(seed, R.SHORE_SLOPE + o(5000)) + gh(seed, R.SHORE_SLOPE + o(5000)) - f) < o(40), '斜坡之後是平底');
    assert.ok(f / R.PXM >= R.SHORE_DEPTH_M[0] - 0.1 && f / R.PXM <= R.SHORE_DEPTH_M[1] + 0.1, `種子 ${seed} 的平底 ${(f / R.PXM).toFixed(1)} 公尺`);
    for (let z = 0; z < 6; z++) { const L = landmark(seed, z); if (!L) continue; lms++;
      let top = f; for (let x = L.x; x <= L.x + L.w; x += o(4)) for (let y = f - o(1); y > 0; y -= o(2)) if (solidAt(seed, x, y, o(1), o(0.5))) top = Math.min(top, y);
      assert.ok(top >= R.SHORE_MIN - o(1), `種子 ${seed} 的大地形 ${L.type} 頂端離水面 ${(top / R.PXM).toFixed(1)} 公尺`); }
  }
  assert.ok(Math.min(...depths) < 9.5 && Math.max(...depths) > 16.5, `各局的深度有散開：${Math.min(...depths).toFixed(1)}～${Math.max(...depths).toFixed(1)}`);
  assert.ok(lms > 50, '水夠深的那幾局還是有大地形：' + lms);
  assert.equal(floorY(21), R.SAND_Y, '船潛不變，還是 30 公尺');
});

test('大地形站在沙面上：整個底座底下都是平的沙地，不懸空、不埋進斜坡或礁石；船潛、岸潛都一樣（規格 3b「岸潛的地形」、第 9 節）', () => {
  const seen = { boat: new Set<string>(), shore: new Set<string>() };
  for (let s = 1; s <= 300; s++) for (const seed of [s, -s]) for (let z = -3; z <= 5; z++) {
    const L = landmark(seed, z);
    if (!L) continue;
    seen[seed < 0 ? 'shore' : 'boat'].add(L.type);
    assert.equal(L.y, floorY(seed));
    for (let x = L.x - o(6); x <= L.x + L.w + o(6); x += o(3)) assert.equal(groundY(seed, x), L.y, `種子 ${seed} 的 ${L.type}：站在 ${L.y}，沙地在 ${groundY(seed, x)}`);
  }
  assert.deepEqual([seen.boat.size, seen.shore.size], [5, 5], '五種都要量到');
});

test('岸潛：走進水裡 → 下潛 126 秒（200→130 bar）→ 回頭 → 游回岸邊 144 秒（130→50 bar）→ 岸邊等 10 秒 → 上岸；生物不在海床裡、不露出水面、離常出現的深度遠的很少、魚群不貼地', () => {
  let n = 0, sky: Record<string, number> = {}, out: Record<string, number> = {}, nOut = 0, nD = 0, rock: Record<string, number> = {}, pinned = 0, schoolN = 0, coachRock = 0;
  for (const seed of [-3, -21, -77]) {
    const g = newGame([{ id: 'P0', name: 'a', ci: 0 }, { id: 'P1', name: 'b', ci: 1 }], seed);
    assert.ok(g.coach.x > Math.max(...[...g.divers.values()].map(d => d.x)) && g.coach.x < 0, '教練一開始站在沙灘上，排在大家前面');
    let t = 0, turn = 0, maxY = 0, tB = -1, tTurn = -1, tBoat = -1, airTurn = 0, dirTurn = 0; const ph: number[] = [];
    while (!g.over && t < 400) {
      for (const d of g.divers.values()) if (d.lock <= 0) { d.x = g.coach.x - o(14); d.y = Math.min(g.coach.y + o(2), groundY(seed, d.x) - 4); }
      stepGame(g, DT); t += DT;
      if (ph[ph.length - 1] !== g.ph) {
        ph.push(g.ph);
        if (g.ph === PH.BOTTOM) tB = t;
        if (g.ph === PH.DEPLOY) { tTurn = t; airTurn = g.air; dirTurn = g.coach.dir; }
        if (g.ph === PH.BOAT) { tBoat = t; assert.ok(Math.abs(g.air - 50) < 0.5, '到岸邊時 50 bar：' + g.air); }
      }
      turn += evs(g, 'n').length; g.ev.length = 0;
      const c = g.coach; maxY = Math.max(maxY, c.y); if (solidAt(seed, c.x, c.y, 6, 2)) coachRock++;
      if (Math.round(t * 30) % 30) continue;
      for (const q of g.cr) {
        const s = SPECIES[q.sp], hh = Math.min(s.hh, 8), free = q.st === 'surface' || q.st === 'leap'; n++;
        if (!free && !s.breath && q.y - hh < R.SURFACE_Y - 1) sky[s.name] = (sky[s.name] || 0) + 1;
        if (q.y - o(1) > groundY(seed, q.x) + 3 && q.st !== 'hide' && q.st !== 'dive' && !(s.den && q.st === 'idle')) rock[s.name] = (rock[s.name] || 0) + 1;
        if (s.school && q.st === 'school') { schoolN++; if (groundY(seed, q.x) - (q.y + Math.min(s.hh, 3)) < 1.5) pinned++; }
      }
      for (const [s, y] of depthSamples(g.cr, c => c.st !== 'surface' && c.st !== 'leap')) { nD++; if (depthZ(s, y) > 3) { nOut++; out[s.name] = (out[s.name] || 0) + 1; } }
    }
    assert.ok(g.over, '岸潛有走完 ' + seed);
    assert.deepEqual(ph, [PH.ENTRY, PH.BOTTOM, PH.DEPLOY, PH.BOAT], '階段 0 → 1 → 2（回頭、游回岸邊）→ 5（岸邊等 10 秒）；沒有安全停留');
    assert.equal(turn, 1, '130 bar 回頭提示一次');
    assert.ok(Math.abs(tTurn - tB - R.SHORE_GO_T) < 0.2, '下潛 ' + (tTurn - tB).toFixed(1) + ' 秒');
    assert.ok(Math.abs(airTurn - 130) < 0.5, '回頭時 130 bar：' + airTurn); assert.equal(dirTurn, -1, '教練掉頭往岸邊');
    assert.ok(tBoat - tTurn >= R.SHORE_BACK_T - 0.1 && tBoat - tTurn < R.SHORE_BACK_T + 20, '游回岸邊 ' + (tBoat - tTurn).toFixed(1) + ' 秒');
    assert.ok(Math.abs(t - tBoat - R.SURF_T) < 0.2, '岸邊等 ' + (t - tBoat).toFixed(1) + ' 秒'); assert.ok(g.air < 46 && g.air > 42, '等上岸的 10 秒照樣耗氣：' + g.air.toFixed(1));
    const floorM = floorY(seed) / R.PXM;   // 這一局平底的水深（8～18 公尺，每局不一樣）
    assert.ok(floorM >= R.SHORE_DEPTH_M[0] - 0.1 && floorM <= R.SHORE_DEPTH_M[1] + 0.1, '平底的水深在規格的範圍內：' + floorM.toFixed(1));
    assert.ok(maxY / R.PXM > floorM - 4 && maxY / R.PXM < floorM, '沿斜坡下去，教練最深 ' + (maxY / R.PXM).toFixed(1) + '，平底 ' + floorM.toFixed(1));   // 教練離海床約 2 公尺
    assert.ok(g.coach.y <= R.SURFACE_Y + 20, '教練最後在岸邊淺水 ' + g.coach.y);
    assert.equal(results(g, [{ id: 'P0', name: 'a', ci: 0 }, { id: 'P1', name: 'b', ci: 1 }])[0].out, false, '跟著教練的人有上岸');
  }
  assert.ok(n > 20000, '樣本數 ' + n);
  assert.equal(coachRock, 0, '教練沒有進到礁石裡');
  assert.deepEqual(sky, {}, '露出水面');
  assert.ok(nOut / nD < 0.01, `離常出現的深度超過 3 個標準差 ${(nOut / nD * 100).toFixed(2)}% ` + JSON.stringify(out));
  assert.deepEqual(rock, {}, '在海床裡');
  assert.ok(pinned / schoolN < 0.02, `魚群貼在地板上的比例 ${(pinned / schoolN * 100).toFixed(1)}%`);
});

test('一個畫面寬的魚群數：screenSchools 常態分布，平均 3、標準差 1，最少 0；教練速度 32', () => {
  let n = 0, sum = 0, sq = 0;
  for (let seed = 1; seed <= 60; seed++) for (let seg = 0; seg < 200; seg++) { const k = screenSchools(seed, seg); assert.ok(Number.isInteger(k) && k >= 0); n++; sum += k; sq += k * k; }
  const mean = sum / n, sd = Math.sqrt(sq / n - mean * mean);
  assert.ok(Math.abs(mean - R.SCREEN_SCHOOLS_MEAN) < 0.1 && R.SCREEN_SCHOOLS_MEAN === 3, '平均 ' + mean.toFixed(2));
  assert.ok(Math.abs(sd - R.SCREEN_SCHOOLS_SD) < 0.12 && R.SCREEN_SCHOOLS_SD === 1, '標準差 ' + sd.toFixed(2));
  assert.equal(screenSchools(7, 12), screenSchools(7, 12), '由種子決定');
  assert.equal(R.COACH_SPEED, o(40));
});

test('夜潛：newGame 第三個參數；夜行性的白天不出現、夜潛出現並活動；白天活動的夜潛在睡覺（鑽沙的、水面的不出現）；兩者都有的兩邊都正常（規格 8.3）', () => {
  const P = [{ id: 'P0', name: 'a', ci: 0 }];
  const night = newGame(P, 7, true), day = newGame(P, 7);
  assert.equal(night.night, true); assert.equal(makeSnap(night).nt, 1);
  assert.equal(day.night, false); assert.equal(makeSnap(day).nt, 0, '指定種子沒指定日夜：白天');
  /** 在很多格海床上生成，回傳這一種的每一隻 */
  const cellList = (isNight: boolean, key: string) => {
    const out = [];
    for (let seed = 7; seed < 12; seed++) { const g = newGame(P, seed, isNight); g.noSpawn = true; for (let i = 2; i < 300; i++) spawnCell(g, i); out.push(...g.cr.filter(c => SPECIES[c.sp].key === key)); }
    return out;
  };
  /** 放 20 次魚群，回傳每一次放下幾隻和全部的魚 */
  const schoolList = (isNight: boolean, key: string, n = 6) => { const g = newGame(P, 7, isNight); g.noSpawn = true; const per = []; for (let k = 0; k < 20; k++) { const n0 = g.cr.length; school0(g, key, 0, 120, n); per.push(g.cr.length - n0); } return { per, cr: g.cr }; };
  school(mk(), 'cuda', 0, 100, 4);   // 前面的測試灑過飼料：spawn.js 的 feeding 旗標會留著（見下面「夜潛灑過飼料之後」那條，程式的問題），先放一次完整的魚群把它清掉，這條測試只看日夜規則
  const s1 = SPECIES[SP.star], s2 = SPECIES[SP.dolphin], o1 = s1.act, o2 = s2.act, z1 = s1.sleep, z2 = s2.sleep, p2 = s2.spawn;   // 海星：沙地常見；海豚：深度不限，群一定放得下
  try {
    s1.act = s2.act = 'night';
    assert.equal(cellList(false, 'star').length, 0, '夜行性的白天不生成');
    const ns = cellList(true, 'star'); assert.ok(ns.length > 0, '夜行性的夜潛會生成'); assert.ok(ns.every(c => c.st !== 'sleep' && !c.asleep), '夜行性的夜潛是醒著的');
    assert.equal(schoolList(false, 'dolphin').cr.length, 0, '夜行性的魚群白天不生成');
    const nd = schoolList(true, 'dolphin').cr; assert.ok(nd.length > 0); assert.ok(nd.every(c => c.st === 'school'), '夜行性的魚群夜潛照常成群');
    s1.act = s2.act = 'day'; s1.sleep = s2.sleep = 'rest';   // 測規則：先當成睡在底上的（牠們真正的睡法在資料裡）
    const ds = cellList(false, 'star'); assert.ok(ds.length > 0 && ds.every(c => c.st !== 'sleep' && !c.asleep), '白天活動的白天醒著');
    const zs = cellList(true, 'star'); assert.ok(zs.length > 0, '白天活動的夜潛還是會出現（在睡覺）');
    assert.ok(zs.every(c => c.st === 'sleep' && c.asleep), '夜潛在睡覺 ' + [...new Set(zs.map(c => c.st))]);
    const dd = schoolList(false, 'dolphin').cr; assert.ok(dd.length > 0 && dd.every(c => c.st === 'school'));
    const zd = schoolList(true, 'dolphin', 40); assert.ok(zd.cr.length > 0, '成群的白天魚種夜潛也會出現');
    assert.ok(zd.per.every(k => k <= 16), '一次最多 16 隻 ' + zd.per); assert.ok(zd.cr.every(c => c.st === 'sleep' && c.asleep), '不成群、都在睡覺');
    s1.sleep = s2.sleep = 'swim';
    assert.ok(schoolList(true, 'dolphin').cr.every(c => c.st === 'school'), '一直游的夜潛照常成群'); assert.ok(cellList(true, 'star').every(c => !c.asleep), '不睡的夜潛醒著');
    s1.sleep = s2.sleep = 'bury';
    assert.equal(cellList(true, 'star').length, 0, '鑽沙睡的夜潛不出現'); assert.equal(schoolList(true, 'dolphin', 40).cr.length, 0, '鑽沙睡的魚群夜潛不出現');
    assert.ok(cellList(false, 'star').length > 0, '鑽沙睡的白天照常出現');
    s1.sleep = s2.sleep = 'rest'; s2.spawn = { ...p2!, at: 'surface' };
    assert.equal(schoolList(true, 'dolphin', 40).cr.length, 0, '水面的夜潛不出現');
    s2.spawn = p2;
    s1.act = s2.act = 'both';
    const both = [false, true].map(isNight => cellList(isNight, 'star')), bs = both.flat(), bd = [...schoolList(false, 'dolphin').cr, ...schoolList(true, 'dolphin').cr];
    assert.ok(both.every(l => l.length > 0), '日夜都活動的兩邊都有');
    assert.ok(bs.every(c => c.st !== 'sleep') && bd.length > 0 && bd.every(c => c.st === 'school'), '日夜都活動的兩邊都醒著');
  } finally { s1.act = o1; s2.act = o2; s1.sleep = z1; s2.sleep = z2; s2.spawn = p2; }
  // 睡法是逐種的資料（不看名字）：每一種都是列舉裡的值
  const MODES = ['rest', 'crevice', 'bury', 'swim', 'attached', 'unknown']; for (const s of SPECIES) assert.ok(MODES.includes(s.sleep!), s.name + ' ' + s.sleep);
  const bw = SPECIES[SP.sgt], was = [bw.act, bw.sleep] as const; bw.act = 'day'; bw.sleep = 'bury';   // 測規則，不測牠的資料
  assert.equal(schoolList(true, 'sgt', 20).cr.length, 0, '鑽沙睡的夜潛不出現'); [bw.act, bw.sleep] = was;
});

test('黏液繭：只有查到會包的樣子有；白天沒有；房主和客人看到的一樣（規格 8.3「誰包黏液繭」）', () => {
  const have = SPECIES.flatMap(s => s.looks.filter(L => L.cocoon).map(L => s.key + '/' + L.id)).sort();
  assert.deepEqual(have, ['bicolor/juvenile', 'bullethead/initial', 'bullethead/main', 'cleaner/juv', 'cleaner/main']);
  for (const L of SPECIES[SP.bullethead].looks) assert.ok(L.cm! < 30, `${L.name} ${L.cm} 公分：30 公分以上的只有一半會包，要加比例`);   // Hobson 1974
  const P = [{ id: 'P0', name: 'a', ci: 0 }, { id: 'P1', name: 'b', ci: 1 }];
  /** 開一局、每個樣子各放一隻，回傳兩個玩家各自看到的「物種/樣子」：在睡覺而且有繭的 */
  const seen = (night: boolean) => {
    const g = newGame(P, 7, night); g.noSpawn = true; g.cr.length = 0; let x = o(100);
    for (const key of ['bullethead', 'cleaner', 'bicolor', 'parrot', 'bump']) SPECIES[SP[key]].looks.forEach((_, look) => { const c = addCreature(g, key, x += o(12), S - o(20), { look }); if (night) { c.st = 'sleep'; c.asleep = true; } });
    for (const d of g.divers.values()) { d.x = x; d.y = S - o(30); }
    const base = makeSnap(g), lookOf = (q: (number | undefined)[]) => SPECIES[q[1]!].looks[q[6]!];
    return P.map(p => snapFor(g, base, p.id).cr.filter(q => q[4] === LOOK.SLEEP && lookOf(q).cocoon).map(q => SPECIES[q[1]!].key + '/' + lookOf(q).id).sort());
  };
  const [host, guest] = seen(true); assert.deepEqual(host, have); assert.deepEqual(guest, host);
  assert.deepEqual(seen(false), [[], []], '白天沒有繭');
});

test('黏液繭的形狀：把魚整隻包住、照輪廓不是方的、嘴前和尾後有開口（規格 8.3「黏液繭長什麼樣子」）', async () => {
  const { cocoonRows, cocoonPal } = await import('../dist/js/client/cocoon.js' + V) as typeof import('../src/client/cocoon.js');
  const g = R.COCOON_ART.gap, pal = cocoonPal();
  for (const s of SPECIES) for (const L of s.looks) if (L.cocoon) {
    const rows = cocoonRows(L.rows), at = (x: number, y: number) => rows[y]?.[x] ?? '.', name = s.key + '/' + L.id;
    assert.equal(rows.length, L.rows.length + 2 * g); assert.ok(rows.every(r => r.length === L.rows[0].length + 2 * g));
    L.rows.forEach((row, y) => [...row].forEach((c, x) => { if (c !== '.') for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) assert.notEqual(at(x + g + dx, y + g + dy), '.', `${name} 露出來了 ${x},${y}`); }));
    for (const x of [0, rows[0].length - 1]) assert.equal(at(x, 0), '.', name + ' 上面的角要是圓的');
    assert.ok(rows.join('').includes('e'), name + ' 有邊');
    for (const x of [0, rows[0].length - 1]) assert.ok(rows.some(r => r[x] === 'f'), name + ' 前後有開口');
    assert.ok([...rows.join('')].every(c => c === '.' || pal[c]));
  }
});

test('夜潛：睡著的魚不動、人靠近也不躲；被摸照原本的反應，之後游回原本睡的地方繼續睡（規格 8.3「睡覺」）', () => {
  const g = mk(); const d = me(g); g.night = true; g.coach.x = -o(900); d.x = -o(150); d.y = S - o(40);
  const sp = SPECIES[SP.banner]; assert.equal(sp.act, 'day'); assert.ok(sp.school); assert.equal(sp.react, 'flee'); assert.ok(['rest', 'crevice', 'unknown'].includes(sp.sleep!), '睡在底上看得到的睡法 ' + sp.sleep);   // 關刀：白天成群的，深度 15～75 公尺（mk 的沙地在範圍內）
  let fish: Creature[] = [];
  for (let k = 0; k < 500 && !fish.length; k++) { school0(g, 'banner', 0, S - o(60), 40); fish = g.cr.slice(); }
  assert.ok(fish.length > 0 && fish.length <= 16, '成群的白天魚種夜潛最多 16 隻 ' + fish.length);
  assert.ok(fish.every(c => c.st === 'sleep' && c.asleep), '都在睡覺');
  const f = fish[0], x0 = f.x, y0 = f.y;
  const look = () => snapFor(g, makeSnap(g), 'P0').cr.find(q => q[0] === f.id)![4];
  assert.equal(look(), LOOK.SLEEP);
  d.x = f.x - o(70); d.y = f.y - o(20); run(g, 4);
  assert.ok(fish.every(c => c.st === 'sleep'), '幾秒後還在睡'); assert.ok(f.x === x0 && f.y === y0, '位置不變');
  d.x = f.x + o(6); d.y = f.y - o(4); run(g, 2);
  assert.equal(f.st, 'sleep', '人游到旁邊還是在睡'); assert.ok(f.x === x0 && f.y === y0, '人在旁邊也不躲');
  assert.equal(look(), LOOK.SLEEP);
  withRandom(0.99, () => onTouched(g, f, d));
  assert.equal(f.st, 'flee', '被摸照原本的反應（逃開）');
  run(g, 0.5); assert.ok(Math.hypot(f.x - x0, f.y - y0) > 2, '真的游開了');
  let t = 0; while (f.st !== 'sleep' && t < 20) { run(g, DT); t += DT; }
  assert.equal(f.st, 'sleep', '最後回去睡'); assert.ok(f.asleep);
  assert.ok(Math.hypot(f.x - x0, f.y - y0) < 3, `回到原本睡的地方 (${(f.x - x0).toFixed(1)}, ${(f.y - y0).toFixed(1)})`);
});

test('安全停留灑飼料：白天引來六線豆娘魚、蝴蝶魚；夜潛換成夜行性的天竺鯛、金鱗魚、大眼鯛；都是 12 隻', () => {
  for (const night of [false, true]) {
    const g = mk(); g.night = night; g.coach.x = 0; g.coach.y = R.STOP_DEPTH ?? 50;
    const n0 = g.cr.length; withRandom(0.99, () => feedArrivals(g));   // 0.99：不會有鯊魚跟來
    const keys = g.cr.slice(n0).map(c => SPECIES[c.sp].key);
    assert.equal(keys.length, R.FEED_FISH); assert.equal(R.FEED_FISH, 12);
    const want = night ? ['cardinal', 'soldier', 'bigeye'] : ['sgt', 'bfly'];
    assert.deepEqual([...new Set(keys)].sort(), [...want].sort(), (night ? '夜潛' : '白天') + ' ' + keys);
    assert.ok(g.cr.slice(n0).every(c => c.st !== 'sleep'), '被引來的是醒著的');
  }
});

test('夜潛灑過飼料之後，新生成的白天魚種還是在睡覺（灑飼料的設定不會留到之後的生成）', () => {
  const P = [{ id: 'P0', name: 'a', ci: 0 }];
  const g = newGame(P, 7, true); g.noSpawn = true; g.coach.x = 0; g.coach.y = o(50);
  withRandom(0.99, () => feedArrivals(g));
  const n0 = g.cr.length;
  for (let i = 2; i < 300; i++) spawnCell(g, i);
  const day = g.cr.slice(n0).filter(c => SPECIES[c.sp].act === 'day');
  assert.ok(day.length > 0);
  const awake = day.filter(c => c.st !== 'sleep');
  assert.equal(awake.length, 0, `灑飼料之後生成的白天魚種有 ${awake.length}/${day.length} 隻是醒著的`);
});

test('躲起來：會游的先游到最近的遮蔽物（看得到、摸不到）才消失，時間到回到原位；不會游的原地縮回去', () => {
  const g = mk(); const d = me(g); d.x = o(20); d.y = S - o(30); g.coach.x = -o(120);
  const s = SPECIES[SP.domino]; assert.equal(s.react, 'hide'); assert.notEqual(s.move, 'still');
  const f = addCreature(g, 'domino', o(40), S - o(30), { home: { x: o(40), y: S - o(30), r: 0 } });
  withRandom(0.99, () => onTouched(g, f, d));
  assert.equal(f.st, 'dive', '先游向遮蔽物'); assert.ok(f.tx > 60, '目標是最近的珊瑚（seed 7 第 2 格）x=' + f.tx);
  const look = () => snapFor(g, makeSnap(g), 'P0').cr.find(q => q[0] === f.id)![4];
  run(g, 0.1); assert.equal(f.st, 'dive'); assert.equal(look(), 0, '游的途中看得到');
  assert.ok(f.x > 40, '往遮蔽物游');
  let t = 0; while (f.st === 'dive' && t < 3) { run(g, DT); t += DT; }
  assert.equal(f.st, 'hide', '到了才躲起來'); assert.ok(Math.hypot(f.x - f.tx, f.y - f.ty) < 16, `停在遮蔽物旁 (${f.x.toFixed(0)}, ${(S - f.y).toFixed(0)})`);
  assert.equal(look(), 1, '躲起來看不到');
  run(g, (s.hideT ?? 3) + 6); assert.equal(f.st, 'idle', '時間到出來'); assert.ok(Math.hypot(f.x - o(40), f.y - (S - o(30))) < 6, `回到原位 (${f.x.toFixed(0)}, ${(S - f.y).toFixed(0)})`);
  const crab = addCreature(g, 'crab', 0, S - o(3)); assert.equal(SPECIES[SP.crab].move, 'still');
  withRandom(0.99, () => onTouched(g, crab, d)); assert.equal(crab.st, 'hide', '不會游的直接縮回去'); assert.ok(crab.x === 0 && crab.y === S - o(3), '在原地');
});

test('不會被趕遠：定點的生物一直被同一個人嚇跑，停下的位置離原本的地方不超過 HOME_R', () => {
  for (const seed of [7, 3, 21]) {
    const g = mk(1, seed); const d = me(g); g.coach.x = -o(900);
    const x0 = -300, y0 = groundY(seed, o(-300)) - 40, f = addCreature(g, 'bfly', x0, y0, { home: { x: x0, y: y0, r: 0 } });
    assert.equal(SPECIES[SP.bfly].react, 'flee');
    let far = 0;
    for (let k = 0; k < 25; k++) {
      d.x = f.x + o(6); d.y = f.y;                       // 人站在牠現在待的地方（右邊），每次都往左趕
      withRandom(0.99, () => onTouched(g, f, d));
      let t = 0; while (f.st !== 'idle' && t < 12) { run(g, DT); t += DT; }
      assert.equal(f.st, 'idle', '停下來了');
      far = Math.max(far, Math.abs(f.x - f.org!.x));
    }
    assert.ok(far <= R.HOME_R + 8, `被趕 25 次，最遠停在離原本 ${far.toFixed(0)}px（HOME_R ${R.HOME_R}）`);
    assert.ok(far > 20, '確實有被趕開 ' + far.toFixed(0));
  }
});

test('釋放後再生成：一格的生物離所有人太遠被釋放，那一格標回還沒生成，人回來會重新長一批', () => {
  const g = newGame([{ id: 'P0', name: 'a', ci: 0 }], 11); g.gt = 1e9; const d = me(g); d.lock = 0; g.ph = PH.BOTTOM; g.coach.y = S - o(20); g.coach.stop = 1e9; g.coach.timer = 1e9;
  run(g, 1, () => { d.x = g.coach.x - o(14); d.y = g.coach.y; });
  const c = g.cr.find(q => q.cell !== undefined); assert.ok(c, '有從海床格子生成的生物'); const cell = c.cell!;
  assert.ok(g.spawned.has(cell));
  const away = cell * R.CELL + R.FREE_R * 3; g.coach.x = away; d.x = away;
  run(g, 0.2, () => { g.coach.x = away; d.x = away; });
  assert.ok(!g.cr.includes(c), '離太遠的被釋放'); assert.equal(g.spawned.has(cell), false, '那一格標回還沒生成');
  g.coach.x = cell * R.CELL; d.x = cell * R.CELL; run(g, 0.2, () => { g.coach.x = cell * R.CELL; d.x = cell * R.CELL; });
  assert.ok(g.spawned.has(cell), '人回來，那一格重新生成');
});

test('水面：原位剛好在最淺處（topY）的懸停生物，原地晃動時身體也不會超出水面（規格 8.3「水面」）', () => {
  const g = mk(); const d = me(g); d.x = -o(150); d.y = o(100); g.coach.x = -o(300);
  const s = SPECIES[SP.linedsurgeon], top = R.SURFACE_Y + Math.min(s.hh, R.BODY_CAP.hh) + R.TOP_GAP;   // 線紋刺尾鯛：懸停；晃動半徑 9（上一版的像素）
  const f = addCreature(g, 'linedsurgeon', o(-100), top, { home: { x: -o(100), y: top, r: o(9) } });
  let minTop = 1e9; run(g, 6, () => { minTop = Math.min(minTop, f.y - Math.min(s.hh, R.BODY_CAP.hh)); });
  assert.ok(minTop >= R.SURFACE_Y - o(1), `身體最高到 y=${minTop.toFixed(1)}（水面 ${R.SURFACE_Y}）`);
});

test('教練：有一個人離太遠就開水推把全隊抓到一起，從最近的開始，排成一串，抓到最後一個人就全部放下', () => {
  const run = (g: Game, s: number) => { for (let i = 0; i < s * 30; i++) { g.air = 200; stepGame(g, 1 / 30); g.ev.length = 0; } };
  const until = (g: Game, f: () => unknown, max = 200) => { for (let i = 0; i < max * 10 && !f(); i++) run(g, 0.1); return f(); };
  const far = R.CHECK_FAR_M * R.PXM, X0 = o(12000), lab = (n: number) => { const g = mk(n); g.coach.stop = 0; g.coach.gap = 1e9; g.coach.timer = 1e9; g.coach.x = X0; g.coach.y = o(80); return g; };
  // 一個人太遠：開水推追 → 抓到就放下（他就是最後一個），回到路線的方向
  let g = lab(1); const d = me(g); d.x = X0 - far - o(60); d.y = o(80);
  run(g, 0.1); assert.equal(g.coach.chk, d.id); assert.equal(g.coach.dir, -1, '面朝那個人');
  const x0 = g.coach.x; run(g, 0.5); assert.ok(x0 - g.coach.x < R.COACH_SPEED * 0.5 * 1.5, '起步慢：頭半秒接近平常游速 ' + (x0 - g.coach.x).toFixed(1));
  let vPrev = 0, jerk = 0; for (let i = 0; i < 90; i++) { const xa = g.coach.x; run(g, 1 / 30); const v = (xa - g.coach.x) * 30; if (i) jerk = Math.max(jerk, Math.abs(v - vPrev)); vPrev = v; }
  assert.ok(Math.abs(vPrev - R.COACH_SPEED * R.CHASE_MAX) < o(8), '3 秒多之後貼近平常游速的 10 倍 ' + vPrev.toFixed(0)); assert.ok(jerk < o(12), '加速沒有突然的變化（每拍最多變 ' + jerk.toFixed(1) + ' px/s）');
  assert.ok(Math.abs(chaseMult(R.CHASE_RAMP[0], 1e9) - (1 + (R.CHASE_MAX - 1) / 2)) < 1e-6 && Math.abs(chaseMult(99, 0) - 1) < 0.02 && Math.abs(chaseMult(99, 1e9) - R.CHASE_MAX) < 1e-6, '速度曲線：μ 時剛好一半、到了回到 1 倍、最高 10 倍');
  assert.ok(until(g, () => !g.coach.round), '追得到人'); assert.ok(coachDist(g.coach, d) <= R.CHECK_NEAR * R.PXM + o(2), '到他身邊 2 公尺內'); assert.ok(g.coach.x < X0 - far / 2, '不拖回原位');
  assert.ok(!d.tow && !g.coach.tow && !g.coach.chk, '只有他一個：抓到就放下'); const xd = d.x; d.inp = { dx: -1, dy: 0, k: 0 }; run(g, 1); assert.ok(d.x < xd, '放下後可以自己游'); d.inp = { dx: 0, dy: 0, k: 0 };
  // 三個人，只有一個太遠：全部都抓，從離教練最近的開始，排成一串；抓到最後一個就在那裡全部放下
  g = lab(3); const [a, b, e] = [...g.divers.values()]; b.x = X0 + o(60); a.x = X0 - o(900); e.x = X0 - far - o(200); a.y = b.y = e.y = o(80);
  b.dpv = 20; run(g, 0.1); assert.equal(g.coach.chk, b.id, '先抓最近的（他沒有太遠也要抓）'); assert.ok(makeSnap(g).d.find(r => r[0] === b.id)![8] > 0, '還沒被抓：水推看得到');
  assert.ok(until(g, () => b.tow), '抓到最近的'); assert.equal(makeSnap(g).d.find(r => r[0] === b.id)![8], 0, '被拖著：水推收起來'); const left = b.dpv; run(g, 2); assert.equal(b.dpv, left, '被拖著時水推時間不倒數'); assert.equal(g.coach.chk, a.id, '再抓剩下最近的');
  assert.ok(until(g, () => a.tow), '抓到第二個'); assert.deepEqual(g.coach.tow, [b.id, a.id], '照抓到的順序排成一串');
  run(g, 4); assert.equal(g.coach.chk, e.id); const gap = (p: { x: number; y: number }, q: { x: number; y: number }) => Math.hypot(p.x - q.x, p.y - q.y);
  assert.ok(Math.abs(gap(g.coach, b) - R.TOW_BACK) < o(4) && Math.abs(gap(b, a) - R.TOW_LINK) < o(1), '一個抓著一個 ' + [gap(g.coach, b), gap(b, a)].map(v => v.toFixed(1)));
  assert.ok(g.coach.x < b.x && b.x < a.x, '整串跟在教練後面');
  const ex = e.x; assert.ok(until(g, () => !g.coach.round), '抓到最後一個'); assert.ok(!a.tow && !b.tow && !e.tow && !g.coach.tow, '全部放下');
  assert.ok(makeSnap(g).d.find(r => r[0] === b.id)![8] > 0, '放開後水推再拿出來');
  assert.ok([a, b, e].every(o => Math.abs(o.x - ex) < R.o(60)), '全隊聚在最後一個人那裡 ' + [a, b, e].map(o => (o.x - ex).toFixed(0)));
  run(g, 0.2); assert.equal(g.coach.dir, 1, '回到路線的方向'); assert.equal(g.coach.chk, undefined, '都在身邊，不再抓');
  // 沒有人超過 200 公尺：不抓
  g = lab(2); const [u, w] = [...g.divers.values()]; u.x = X0 - far + o(100); w.x = X0 + o(30); u.y = w.y = o(80); run(g, 1); assert.ok(!g.coach.round && !g.coach.chk, '沒人太遠就不抓');
});

test('加入的人沒消息：當作放開所有按鍵，停在原地、蓄到一半的力取消，不會自己伸手摸到東西（規格 1「加入的人沒消息時停下來」）', () => {
  for (const gone of [false, true]) {   // 對照：真的放開按鍵會伸手、摸得到；沒消息的不會
    const g = mk(), d = me(g); addCreature(g, 'star', d.x + R.DIVER_HW + sz('star').hw + o(8), d.y);
    d.inp = { dx: 0, dy: 0, k: 1 }; run(g, 1.05); assert.equal(d.ch, 1);
    if (gone) letGo(d); else d.inp = { dx: 0, dy: 0, k: 0 };
    run(g, 0.5); assert.equal(d.log.nTouch, gone ? 0 : 1); assert.equal(d.ch, 0);
  }
  const g = mk(), d = me(g); d.inp = { dx: -1, dy: -0.5, k: 0 }; run(g, 0.5); const at = [d.x, d.y];
  letGo(d); run(g, 2); assert.deepEqual([d.x, d.y], at);
});
test('斷線的人：不能摸、不罰錢（圈外、100 bar、珊瑚）、不會被咬被螫；水推的秒數停著；回來就能操作，5 秒內不罰圈外（規格 6「斷線的人」）', () => {
  const g = mk(2), d = me(g), c = g.coach;
  d.x = c.x; d.y = c.y; d.dpv = 5; d.inp = { dx: 1, dy: 0, k: 1 }; run(g, 0.2); const left = d.dpv;
  setOff(g, d, true); d.inp = { dx: -1, dy: 0, k: 1 };   // 就算還有舊的操作進來也不理
  addCreature(g, 'star', d.x, d.y); hurt(g, d, 50, '測試', 1); run(g, 1.5); d.inp = { dx: 0, dy: 0, k: 0 }; run(g, 0.5);
  assert.deepEqual([d.score, d.log.nTouch, d.log.nHurt, d.ch, d.stun], [0, 0, 0, 0, 0]); assert.equal(d.dpv, left, '水推停著'); assert.equal(makeSnap(g).d[0][8], 0, '畫面上水推收起來'); assert.equal(makeSnap(g).d[0][9], 1);
  d.x = c.x - 40 * R.PXM; g.ga = 3; run(g, 2.5); assert.equal(d.score, 0, '集合時在圈外不罰');
  d.x = c.x - 40 * R.PXM; g.tl = 0.01; const other = g.divers.get('P1')!; other.x = c.x - 10 * R.PXM; run(g, 0.1); assert.equal(g.ph, PH.DEPLOY); assert.equal(d.score, 0, '100 bar 不罰'); assert.ok(other.score < 0, '對照：沒斷線的照罰');
  d.x = c.x - 20 * R.PXM; setOff(g, d, false); assert.equal(makeSnap(g).d[0].length, 9); run(g, 4); assert.equal(d.score, 0, '剛回來先不罰'); run(g, 3); assert.ok(d.score < 0, '之後照罰');
  const x = d.x; d.inp = { dx: -1, dy: 0, k: 0 }; run(g, 0.5); assert.ok(d.x < x - 100, '回來就能操作');
});
test('斷線的人自己跟在教練後面，一整局都不會落單、卡住；教練不用去找他；照常列入結算、算有上船（規格 6、10）', () => {
  for (const seed of [7, 21, 33, -5, -12, -40]) withSeed(Math.abs(seed), () => {
    const ids = ['P0', 'P1', 'P2'], g = newGame(ids.map((id, ci) => ({ id, name: id, ci })), seed), [d, e, me0] = ids.map(id => g.divers.get(id)!); g.noSpawn = true;
    d.score = 123; let lone = 0, longest = 0, n = 0, rounds = 0, stepMax = 0;
    for (let i = 0; !g.over && i < 400 * 30; i++) {
      me0.x = g.coach.x; if (me0.lock <= 0) me0.y = g.coach.y;   // 留在線上的那個一直在教練旁邊
      if (g.ph === PH.BOTTOM && !d.off) { setOff(g, d, true); setOff(g, e, true); }
      const was = [d.x, d.y]; stepGame(g, DT);
      if (!d.off) continue;
      n++; stepMax = Math.max(stepMax, Math.hypot(d.x - was[0], d.y - was[1])); if (g.coach.round) rounds++;
      if (coachDist(g.coach, d) > 5 * R.PXM) longest = Math.max(longest, ++lone); else lone = 0;
    }
    assert.ok(g.over); assert.ok(n > 3000); assert.equal(rounds, 0, '教練沒有去找人');
    assert.ok(longest < 6 * 30, `種子 ${seed}：離教練 5 公尺以上最久 ${(longest / 30).toFixed(1)} 秒`);
    assert.ok(stepMax < R.DIVER_SPEED * DT * R.DPV_MULT + 1, `種子 ${seed}：沒有瞬間跳過去 ${stepMax.toFixed(1)}`);
    const r = results(g, ids.map((id, ci) => ({ id, name: id, ci }))).find(q => q.id === 'P0')!;
    assert.deepEqual([r.score, r.final, r.out, r.off], [123, 123, false, true]);
  });
});
test('斷線的人離教練再遠，也不會讓教練過去找、不會讓全隊等他打浮力袋（規格 6「斷線的人」）', () => {
  const g = mk(2), d = me(g); g.coach.stop = 0; g.divers.get('P1')!.x = g.coach.x; g.divers.get('P1')!.y = g.coach.y; d.x = g.coach.x - (R.CHECK_FAR_M + 60) * R.PXM; d.y = o(60);
  setOff(g, d, true); run(g, 0.5); assert.ok(!g.coach.round && !g.coach.chk); g.tl = 0.01; run(g, 0.1); assert.equal(g.ph, PH.DEPLOY);
  const h = mk(2); h.divers.get('P0')!.x = h.coach.x - (R.CHECK_FAR_M + 60) * R.PXM; run(h, 0.5); assert.ok(h.coach.round, '對照：沒斷線的會去找');
});
test('途中才來的人：船載到教練上方跨步入水（岸潛從沙灘走進去），自己游到教練 3 公尺內才能操作，從 0 分開始；教練、海底時間、氣瓶都不受影響（規格 3「途中才來的人」）', () => {
  const START = 60;   // 開局幾秒後來
  for (const seed of [7, 21, 33, -5, -12, -40]) {
    const play = (join: boolean) => withSeed(5, () => {
      const g = newGame([{ id: 'P0', name: 'a', ci: 0 }], seed), a = me(g); g.noSpawn = true; const out = { took: 0, splash: 0, tow: 0, last: 0 };
      const keep = () => { a.x = g.coach.x; if (a.lock <= 0) a.y = g.coach.y; };
      while (g.time < START) { keep(); stepGame(g, DT); }
      if (join) { assert.ok(canJoin(g)); joinLate(g, 'P1'); }
      const d = g.divers.get('P1'), from = d && [d.x, d.y];
      while (g.time < START + 40) {
        keep(); if (d) d.inp = { dx: 0, dy: 0, k: d.late ? 1 : 0 }; stepGame(g, DT);
        if (d && !out.took) { out.splash += g.ev.filter(e => e[0] === 's' && e[1] === 'P1').length; if (!d.late) { out.took = g.time - START; assert.ok(coachDist(g.coach, d) <= R.RING_M * R.PXM, '到教練 3 公尺內才換手'); } }
        if (g.coach.round) out.tow++;
        g.ev = [];
      }
      const end = [g.coach.x, g.coach.y, g.tl, g.air].map(v => Math.round(v * 100));
      if (d) {
        assert.ok(from![1] < 0, '從水面上開始'); assert.equal(out.splash, 1, '入水濺一次水花'); assert.equal(d.score, 0); assert.equal(out.tow, 0, '教練沒有去找他');
        assert.ok(out.took > 0 && out.took < (seed > 0 ? 14 : 34), `種子 ${seed}：${out.took.toFixed(1)} 秒會合`); assert.equal(g.boat, undefined, '船開走了');
        const y = d.y; d.inp = { dx: 0, dy: -1, k: 0 }; run(g, 0.3); assert.ok(d.y < y - 20, '會合後能操作');
        const L = results(g, [])[1].log; assert.ok(Math.abs(L.time - 40) <= 1 && L.profile.length <= 42 && L.airIn < 200, JSON.stringify([L.time, L.profile.length, L.airIn]));
      }
      return end;
    });
    assert.deepEqual(play(true), play(false), '教練走到哪、海底時間、氣瓶，跟沒有人來的時候一樣');
  }
});
test('途中才來的人：會合之前不能摸、不罰錢；剛開局從原本的船跳；兩個人一起來搭同一艘；快結束時不下水（規格 3「途中才來的人」）', () => {
  const g = mk(); g.coach.x = 40 * R.PXM; joinLate(g, 'A'); const b = g.boat!; run(g, 0.5); joinLate(g, 'B'); assert.equal(g.boat, b, '同一艘');
  const [A, B] = ['A', 'B'].map(id => g.divers.get(id)!); run(g, 1.2); assert.ok(Math.abs(A.x - B.x) > 20, '站的位置不一樣'); assert.ok(Math.abs(b.x - b.to) < 1, '船停好了');
  A.inp = { dx: -1, dy: 0, k: 1 }; g.ga = 3; run(g, 3); assert.equal(A.score, 0); assert.equal(A.ch, 0); assert.equal(makeSnap(g).d[1][9], 2);
  const h = mk(); h.coach.x = 5 * R.PXM; joinLate(h, 'A'); assert.equal(h.boat, undefined, '原本的船就在旁邊');
  const e = mk(); assert.ok(canJoin(e)); e.ph = PH.STOP; assert.ok(canJoin(e)); e.ph = PH.ASCEND; assert.ok(!canJoin(e));
  const s = mk(1, -5); s.ph = PH.DEPLOY; assert.ok(canJoin(s)); s.ph = PH.BOAT; assert.ok(!canJoin(s));
});
/* ---------- 跨步入水時掉的蛙鞋（規格 3a「跨步入水時有人的蛙鞋掉了」） ---------- */
/** 開一局，指定蛙鞋、配重帶掉不掉（平常各五局才掉一次；這些測試要看的是掉了之後的規則，一次看一樣），面鏡不會進水 */
function newGearGame(fin: boolean, belt: boolean, ...a: Parameters<typeof newGame>): Game {
  const was = [R.LOST_FIN.chance, R.LOST_BELT.chance, R.MASK_FLOOD.chance]; [R.LOST_FIN.chance, R.LOST_BELT.chance, R.MASK_FLOOD.chance] = [+fin, +belt, 0];
  try { return newGame(...a); } finally { [R.LOST_FIN.chance, R.LOST_BELT.chance, R.MASK_FLOOD.chance] = was; }
}
const newFinGame = (...a: Parameters<typeof newGame>): Game => newGearGame(true, false, ...a);
/** 白天船潛 n 個人，大家都已經入水、蛙鞋剛掉；不會自動生成生物 */
function lost(n = 1, seed = 7) {
  const g = newFinGame(Array.from({ length: n }, (_, i) => ({ id: 'P' + i, name: 'p' + i, ci: i })), seed, false); g.noSpawn = true;
  for (let i = 0; i < 300 && [...g.divers.values()].some(d => d.lock > 0); i++) stepGame(g, DT);
  const owner = g.divers.get(g.fin!.owner)!, others = [...g.divers.values()].filter(d => d !== owner);
  return { g, f: g.fin!, owner, others };
}
/** 一直往 (x, y) 游，最多 secs 秒，到 until 成立為止；回傳花了幾秒。grab：到了旁邊就一直輕按「摸」（按 0.13 秒，等手收回來再按） */
function swimUntil(g: Game, d: Diver, at: () => { x: number; y: number }, until: () => boolean, secs: number, grab = false): number {
  let t = 0, n = 0;
  for (; t < secs && !until(); t += DT) { const p = at(), dx = p.x - d.x, dy = p.y - d.y, m = Math.max(1, Math.hypot(dx, dy)), near = grab && Math.abs(dx) < o(12) && Math.abs(dy) < o(8); d.inp = { dx: dx / m, dy: dy / m, k: near && n++ % 18 < 4 ? 1 : 0 }; stepGame(g, DT); }
  d.inp = { dx: 0, dy: 0, k: 0 };
  return t;
}
/** 在原地輕按一下「摸」，手伸到最長的那一拍。不能操作的人（斷線、被拖著、入水中）按了沒有用 */
function grabHere(g: Game, d: Diver): void { d.inp = { dx: 0, dy: 0, k: 0 }; d.pk = 0; d.rl = R.REACH_MIN; d.rt = R.REACH_T - 0.2; stepDiver(g, d, DT); d.rt = 0; }
test('蛙鞋掉了：會掉的那一局，白天船潛剛好一個人掉一隻；船潛夜潛、岸潛、岸潛夜潛都不會（規格 3a）', () => {
  assert.equal(R.LOST_FIN.chance, 1 / 5, '白天船潛五局掉一次（2026-12-29 Ken）；要改的時候這條和規格 3a 一起改');
  const who: Record<string, number> = {};
  for (let k = 1; k <= 60; k++) for (const [sign, night] of [[1, false], [1, true], [-1, false], [-1, true]] as const) {
    const g = newFinGame(['A', 'B', 'C'].map((id, ci) => ({ id, name: id, ci })), sign * k * 977, night); g.noSpawn = true;
    assert.equal(makeSnap(g).f, undefined, '還在船上：還穿著');
    let most = 0; const down = [...g.divers.values()];
    for (let i = 0; i < 900 && down.some(d => d.lock > 0); i++) { stepGame(g, DT); most = Math.max(most, down.filter(d => finless(g, d)).length); }
    assert.equal(most, sign > 0 && !night ? 1 : 0, `種子 ${sign * k * 977}${night ? ' 夜潛' : ''}`);
    if (g.fin) who[g.fin.owner] = (who[g.fin.owner] ?? 0) + 1;
  }
  assert.ok(['A', 'B', 'C'].every(id => who[id] >= 10), '每個人都有機會：' + JSON.stringify(who));
});
test('蛙鞋掉了：機率是 LOST_FIN.chance，白天船潛五局掉一次；掉不掉只看種子，不動共用的亂數（規格 3a）', () => {
  { let n = 0; for (let seed = 1; seed <= 20000; seed++) if (rollFin(seed, false, ['A'])) n++; assert.ok(n > 3700 && n < 4300, String(n)); }
  assert.deepEqual(rollFin(1234, false, ['A', 'B', 'C']), rollFin(1234, false, ['A', 'B', 'C']));
  const next = (chance: number) => withSeed(3, () => { const w = R.LOST_FIN.chance; R.LOST_FIN.chance = chance; try { newGame([{ id: 'A', name: 'a', ci: 0 }], 7, false); return Math.random(); } finally { R.LOST_FIN.chance = w; } });
  assert.equal(next(1), next(0));
});
test('掉了的蛙鞋：從碰到水面的地方慢慢沉到正下方的沙地，停在那裡；不在石頭裡，潛水員碰得到（規格 3a）', () => {
  for (let k = 1; k <= 80; k++) for (const way of [1, -1]) {
    const seed = k * 1013, g = newFinGame(Array.from({ length: 6 }, (_, i) => ({ id: 'P' + i, name: 'p', ci: i })), seed, false, way); g.noSpawn = true;
    const f = g.fin!, d = g.divers.get(f.owner)!; let y0 = NaN, x0 = NaN;
    for (const e of g.divers.values()) if (e !== d) setOff(g, e, true);   // 沒有人去撿
    while (f.at === undefined) stepGame(g, DT);
    y0 = f.y; x0 = f.x; assert.ok(y0 >= 0 && y0 < 40 && Math.abs(d.x - x0) < 40, '從自己身上掉下來');
    d.x = o(-200); d.y = o(20); d.lock = 0;   // 自己也走開
    run(g, 5); assert.ok(Math.abs((f.y - y0) / 5 / R.LOST_FIN.sink - 1) < 0.03, '每秒沉多少'); assert.ok(R.LOST_FIN.sink < R.COACH_DESCENT, '比教練下潛慢');
    d.x = o(-200); d.y = o(20); run(g, 20); assert.equal(g.fin, f); assert.equal(f.x, x0); assert.ok(Math.abs(f.y + R.LOST_FIN.hh - S) < 1, '停在 30 公尺的沙地上');
    assert.ok(!solidAt(seed, f.x, f.y - 1, R.LOST_FIN.hw, R.LOST_FIN.hh), '不在石頭裡');
    assert.ok(!solidAt(seed, f.x, S - R.DIVER_FLOOR, R.DIVER_HW, R.DIVER_HH) && Math.abs(S - R.DIVER_FLOOR - f.y) < R.DIVER_HH + R.LOST_FIN.hh, '潛水員貼著沙地游得到、碰得到');
  }
});
test('蛙鞋掉了的人只剩 1/5 的游速，蓄力、伸手再照比例慢；拿著水推時跟別人的水推一樣快；別人照常（規格 3a）', () => {
  const { g, owner, others: [other] } = lost(2); g.fin!.x = o(900);   // 放遠，不會剛好撿到
  const speed = (d: Diver, dpv = 0): number => { d.dpv = dpv; d.y = o(100); d.x = o(20); const x = d.x; d.inp = { dx: -1, dy: 0, k: 0 }; run(g, 1); d.inp = { dx: 0, dy: 0, k: 0 }; d.dpv = 0; return (x - d.x) / R.DIVER_SPEED; };
  other.y = o(250); assert.ok(Math.abs(speed(owner) - 0.2) < 0.01); assert.ok(Math.abs(speed(other) - 1) < 0.01);
  const ride = speed(owner, 9), theirs = speed(other, 9); assert.ok(Math.abs(ride - R.DPV_MULT) < 0.02 && Math.abs(ride - theirs) < 0.001, `水推一樣快 ${ride} ${theirs}`); assert.ok(Math.abs(speed(owner) - 0.2) < 0.01, '水推用完又變慢');
  for (const [reaching, charging] of [[true, false], [false, true]] as const) { assert.ok(Math.abs(diverSpeed(reaching, charging, false, true) / diverSpeed(reaching, charging, false, false) - 0.2) < 1e-9); assert.equal(diverSpeed(reaching, charging, true, true), diverSpeed(reaching, charging, true, false)); }
  g.fin = undefined; assert.ok(Math.abs(speed(owner) - 1) < 0.01, '穿回來就恢復');
});
test('自己下去撿回來：不會一落水就穿回去；摸到就穿上，游速恢復，圖鑑自己拿到，分數不變（規格 3a）', () => {
  for (const n of [1, 3]) {
    const { g, f, owner, others } = lost(n); for (const d of others) { d.x = o(-300); d.y = o(20); }
    const t = swimUntil(g, owner, () => ({ x: f.x, y: f.y }), () => !g.fin, 60, true);
    assert.ok(t > 20 && t < 40 && owner.y > o(260), `${t.toFixed(1)} 秒，在海底撿到`);
    assert.ok(!finless(g, owner)); assert.deepEqual([...owner.dex], [BUDDY_FIN.key]); assert.ok(others.every(d => d.dex.size === 0));
    assert.deepEqual(g.ev.filter(e => e[0] === 'p').map(e => [e[1], e[4]]), [[owner.id, 0]]); assert.equal(makeSnap(g).f, undefined);
    assert.deepEqual([owner.score, owner.log.nTouch, owner.log.nCaught], [0, 0, 0]);
    assert.ok(results(g, []).find(r => r.id === owner.id)!.dex.includes(BUDDY_FIN.key), '結算帶著');
  }
});
test('潛伴撿到：拿在手上，游到掉的人旁邊自動交給他；圖鑑只有撿的人拿到；教練在旁邊看也不罰（規格 3a）', () => {
  const { g, f, owner, others: [buddy, third] } = lost(3); g.coach.stop = 1e9; owner.x = third.x = o(-60); owner.y = third.y = o(60);
  run(g, 14); swimUntil(g, buddy, () => ({ x: f.x, y: f.y }), () => !!f.by, 30, true);
  assert.equal(f.by, buddy.id); assert.ok(finless(g, owner), '還沒還給他'); assert.equal(buddy.dex.size, 0, '只撿到還不算'); assert.deepEqual(makeSnap(g).f!.slice(0, 1).concat(makeSnap(g).f!.slice(3)), [owner.id, buddy.id]);
  third.x = buddy.x; third.y = buddy.y; run(g, 0.5); assert.ok(g.fin && f.by === buddy.id, '別人靠近不會交');
  g.ph = PH.BOTTOM; g.coach.st = 2; g.coach.timer = 1e9; g.coach.dir = 1; g.gt = 1e9;   // 教練正看著他們
  owner.x = g.coach.x - 3 * R.PXM; owner.y = g.coach.y; assert.ok(coachSees(g, owner));
  buddy.x = owner.x - 3 * R.PXM; buddy.y = owner.y; stepGame(g, DT); assert.ok(g.fin, '還差 3 公尺');
  buddy.x = owner.x - R.LOST_FIN.give + 5; buddy.y = owner.y; stepGame(g, DT); assert.equal(g.fin, undefined);
  assert.deepEqual([[...buddy.dex], [...owner.dex], [...third.dex]], [[BUDDY_FIN.key], [], []]); assert.ok(!finless(g, owner));
  for (const d of [owner, buddy]) assert.deepEqual([d.score, d.stun, d.log.nCaught, d.log.nTouch], [0, 0, 0, 0]);
});
test('斷線的人、被教練拖著的人不會撿；途中才來的人不會掉，但可以幫忙撿；撿到的人斷線了還是交得出去（規格 3a）', () => {
  const { g, f, owner, others: [buddy] } = lost(2); g.noSpawn = true; run(g, 14); owner.x = o(-300); owner.y = o(30);
  const onIt = (d: Diver): void => { d.x = f.x; d.y = f.y - 10; };
  setOff(g, buddy, true); onIt(buddy); grabHere(g, buddy); assert.equal(f.by, undefined, '斷線'); setOff(g, buddy, false);
  buddy.tow = true; onIt(buddy); grabHere(g, buddy); assert.equal(f.by, undefined, '被拖著'); buddy.tow = false; buddy.x = o(-300);
  joinLate(g, 'L'); const late = g.divers.get('L')!; for (let i = 0; i < 900 && late.lock > 0; i++) { stepGame(g, DT); assert.ok(!finless(g, late)); }
  assert.equal(g.fin, f); assert.equal(f.owner, owner.id, '途中才來的人跨步入水，不會掉'); assert.ok(late.late); onIt(late); grabHere(g, late); assert.equal(f.by, undefined, '正要會合，還不能操作');
  late.late = false; onIt(late); grabHere(g, late); assert.equal(f.by, 'L');
  setOff(g, late, true); owner.x = late.x; owner.y = late.y; stepFin(g, DT); assert.equal(g.fin, undefined); assert.ok(late.dex.has(BUDDY_FIN.key));
});
test('蛙鞋掉了：教練的路線、海底時間、氣瓶跟沒掉的時候一樣（規格 3a）', () => {
  for (const seed of [7, 21, 33]) {
    const play = (fin: boolean) => withSeed(5, () => {
      const g = newFinGame([0, 1].map(i => ({ id: 'P' + i, name: 'p', ci: i })), seed, false), out: number[][] = []; g.noSpawn = true; if (!fin) g.fin = undefined;
      for (let i = 0; i < 90 * 30; i++) { stepGame(g, DT); g.ev = []; if (i % 30 === 0) out.push([g.coach.x, g.coach.y, g.coach.st, g.tl, g.air, g.pt, g.ph].map(v => Math.round(v * 100))); }
      assert.equal(!!g.fin, fin, '沒有人去撿'); return out;
    });
    assert.deepEqual(play(true), play(false));
  }
});
test('潛伴的蛙鞋不是生物：不在物種清單裡，生成、摸、捕食都碰不到它；圖的大小跟碰撞的大小一樣（規格 10）', async () => {
  assert.equal(BUDDY_FIN.no, 0); assert.equal(BUDDY_FIN.fine, 0); assert.equal(SP[BUDDY_FIN.key], undefined); assert.ok(!SPECIES.some(s => s.name === BUDDY_FIN.name));
  const { DIVER_ART: D } = await import('../dist/js/client/diverart.js' + V) as typeof import('../src/client/diverart.js');
  for (const [id, L] of Object.entries(D.looks)) {
    assert.deepEqual([L.fin[0].length, L.fin.length].map(v => v * R.ART_CELL / 2), [R.LOST_FIN.hw, R.LOST_FIN.hh]);
    L.swimOne.forEach((rows, i) => {   // 只少了一隻蛙鞋（7～11 格），其他一格都沒變
      const gone = rows.flatMap((r, y) => [...r].flatMap((c, x) => (c === L.swim[i][y][x] ? [] : [[c, x]])));
      assert.ok(gone.length >= 7 && gone.length <= 11 && gone.every(([c, x]) => c === '.' && +x < 5), `${id} 第 ${i} 格：${gone.length}`);
    });
  }
});
/* ---------- 跨步入水時掉的配重帶（規格 3a「跨步入水時有人的配重帶掉了」） ---------- */
/** 白天船潛 n 個人，大家都已經入水、配重帶剛掉；fin：同一個人連蛙鞋也掉了 */
function lostBelt(n = 1, fin = false, seed = 7) {
  const g = newGearGame(fin, true, Array.from({ length: n }, (_, i) => ({ id: 'P' + i, name: 'p' + i, ci: i })), seed, false); g.noSpawn = true;
  if (fin) g.fin!.owner = g.belt!.owner;
  for (let i = 0; i < 300 && [...g.divers.values()].some(d => d.lock > 0); i++) stepGame(g, DT);
  const owner = g.divers.get(g.belt!.owner)!, others = [...g.divers.values()].filter(d => d !== owner);
  return { g, b: g.belt!, owner, others };
}
/** 照 (dx, dy) 游 secs 秒，每秒往下多少像素（負的是往上） */
const sinkRate = (g: Game, d: Diver, dx: number, dy: number, secs = 1): number => { const y = d.y; d.inp = { dx, dy, k: 0 }; run(g, secs); d.inp = { dx: 0, dy: 0, k: 0 }; return (d.y - y) / secs; };
test('配重帶掉了：會掉的那一局，白天船潛剛好一個開局就在的人掉；船潛夜潛、岸潛、岸潛夜潛都不會（規格 3a）', () => {
  const who: Record<string, number> = {};
  for (let k = 1; k <= 60; k++) for (const [sign, night] of [[1, false], [1, true], [-1, false], [-1, true]] as const) {
    const g = newGearGame(false, true, ['A', 'B', 'C'].map((id, ci) => ({ id, name: id, ci })), sign * k * 977, night); g.noSpawn = true;
    assert.equal(makeSnap(g).w, undefined, '還在船上：還繫著');
    let most = 0; const down = [...g.divers.values()];
    for (let i = 0; i < 900 && down.some(d => d.lock > 0); i++) { stepGame(g, DT); most = Math.max(most, down.filter(d => beltless(g, d)).length); }
    assert.equal(most, sign > 0 && !night ? 1 : 0, `種子 ${sign * k * 977}${night ? ' 夜潛' : ''}`);
    if (g.belt) who[g.belt.owner] = (who[g.belt.owner] ?? 0) + 1;
  }
  assert.ok(['A', 'B', 'C'].every(id => who[id] >= 10), '每個人都有機會：' + JSON.stringify(who));
});
test('配重帶和蛙鞋各是 1/5、互不影響：都沒掉 64%、只掉一樣各 16%、都掉 4%；都掉時誰掉也互不影響；不動共用的亂數（規格 3a）', () => {
  assert.equal(R.LOST_BELT.chance, 1 / 5, 'Ken 2026-12-29：都是 1/5；要改的時候這條和規格 3a 一起改');
  const N = 90000, ids = ['A', 'B', 'C'], n = [0, 0, 0, 0], pair: Record<string, number> = {};   // 遊戲的種子就是 1～90000，全部看過
  for (let seed = 1; seed <= N; seed++) { const f = rollFin(seed, false, ids), b = rollBelt(seed, false, ids); n[(f ? 1 : 0) + (b ? 2 : 0)]++; if (f && b) pair[f.owner + b.owner] = (pair[f.owner + b.owner] ?? 0) + 1; }
  [0.64, 0.16, 0.16, 0.04].forEach((p, i) => assert.ok(Math.abs(n[i] / N - p) < 0.006, `${['都沒掉', '只掉蛙鞋', '只掉配重帶', '都掉'][i]} ${(n[i] / N * 100).toFixed(2)}%`));
  assert.equal(Object.keys(pair).length, 9); for (const [k, v] of Object.entries(pair)) assert.ok(Math.abs(v / n[3] - 1 / 9) < 0.02, `${k} ${(v / n[3] * 100).toFixed(1)}%`);
  const next = (belt: boolean) => withSeed(3, () => { newGearGame(false, belt, [{ id: 'A', name: 'a', ci: 0 }], 7, false); return Math.random(); }); assert.equal(next(true), next(false));
});
test('掉了的配重帶：從碰到水面的地方直直往下沉，比教練下潛快，停在正下方的沙地上不動；不在石頭裡，潛水員碰得到（規格 3a）', () => {
  for (let k = 1; k <= 40; k++) for (const way of [1, -1]) {
    const seed = k * 1013, g = newGearGame(false, true, Array.from({ length: 6 }, (_, i) => ({ id: 'P' + i, name: 'p', ci: i })), seed, false, way); g.noSpawn = true;
    const b = g.belt!, d = g.divers.get(b.owner)!; for (const e of g.divers.values()) if (e !== d) setOff(g, e, true);
    while (b.at === undefined) stepGame(g, DT);
    const x0 = b.x, y0 = b.y; assert.ok(y0 >= 0 && y0 < 40 && Math.abs(d.x - x0) < 40, '從自己身上掉下來'); d.x = o(-200); d.y = o(20); d.lock = 0;
    run(g, 2); assert.ok(Math.abs((b.y - y0) / 2 / R.LOST_BELT.sink - 1) < 0.03, '每秒沉多少'); assert.ok(R.LOST_BELT.sink > R.COACH_DESCENT);
    run(g, 20); assert.equal(g.belt, b); assert.equal(b.x, x0); assert.ok(Math.abs(b.y + R.LOST_BELT.hh - S) < 1, '停在 30 公尺的沙地上');
    assert.ok(!solidAt(seed, b.x, b.y - 1, R.LOST_BELT.hw, R.LOST_BELT.hh), '不在石頭裡');
    assert.ok(!solidAt(seed, b.x, S - R.DIVER_FLOOR, R.DIVER_HW, R.DIVER_HH) && Math.abs(S - R.DIVER_FLOOR - b.y) < R.DIVER_HH + R.LOST_BELT.hh, '潛水員貼著沙地游得到、碰得到');
  }
});
test('沒有配重帶的人：不按就一直往上浮，用力往下游停得住也下得去，僵住時照樣浮；浮到水面就停住、左右照常游；別人照常（規格 3a）', () => {
  const { g, b, owner, others: [other] } = lostBelt(2), at = (d: Diver, y: number) => { d.x = o(20); d.y = y; }, near = (a: number, e: number) => assert.ok(Math.abs(a - e) < 2, `${a.toFixed(1)} 應為 ${e.toFixed(1)}`), { rise } = R.LOST_BELT; b.x = o(900); g.coach.stop = 1e9;
  assert.ok(rise < R.DIVER_SPEED * 0.8 && rise > R.DIVER_SPEED / 2, '壓得住，但要用力');
  at(owner, o(200)); near(sinkRate(g, owner, 0, 0), -rise); at(other, o(200)); near(sinkRate(g, other, 0, 0), 0);
  at(owner, o(200)); near(sinkRate(g, owner, 0, rise / R.DIVER_SPEED), 0); near(sinkRate(g, owner, 0, 1), R.DIVER_SPEED - rise);
  at(owner, o(200)); owner.stun = 1.1; near(sinkRate(g, owner, 0, 1), -rise); owner.stun = 0;
  at(owner, o(100)); owner.dpv = 9; near(sinkRate(g, owner, 0, 1, 0.5), R.DIVER_SPEED * R.DPV_MULT - rise); owner.dpv = 0;
  at(owner, o(12)); run(g, 3); assert.equal(owner.y, R.DIVER_TOP, '停在水面'); const x = owner.x; near(sinkRate(g, owner, -1, 0), 0); near(x - owner.x, R.DIVER_SPEED);
  at(owner, o(200)); g.belt = undefined; near(sinkRate(g, owner, 0, 0), 0);
});
test('沒有配重帶的人被教練拖著、斷線後自己跟著教練游的時候不會浮；同一個人連蛙鞋也掉了，浮的速度不打折，全力往下還是一直浮到水面，拿著水推才下得去（規格 3a）', () => {
  { const { g, b, owner } = lostBelt(1); b.x = o(900); owner.x = o(20); owner.y = o(200); owner.tow = true; const y = owner.y; stepDiver(g, owner, 1); assert.equal(owner.y, y, '被拖著'); owner.tow = false;
    setOff(g, owner, true); g.coach.x = owner.x; g.coach.y = owner.y; g.coach.stop = 1e9; g.ph = PH.BOTTOM; g.coach.timer = g.gt = 1e9; run(g, 8); assert.ok(coachDist(g.coach, owner) < R.PXM * 2, '斷線的人待在教練旁邊'); setOff(g, owner, false); const y1 = owner.y; run(g, 1); assert.ok(y1 - owner.y > R.LOST_BELT.rise * 0.9, '接回來又往上浮'); }
  const { g, b, owner } = lostBelt(1, true); b.x = g.fin!.x = o(900); assert.ok(finless(g, owner) && beltless(g, owner));
  const from = (y: number): void => { owner.x = o(20); owner.y = y; }, near = (a: number, e: number) => assert.ok(Math.abs(a - e) < 2, `${a.toFixed(1)} 應為 ${e.toFixed(1)}`), { rise } = R.LOST_BELT, kick = R.DIVER_SPEED * R.LOST_FIN.slow;
  assert.equal(diverRise(true), rise); assert.equal(diverRise(false), 0);
  from(o(200)); near(sinkRate(g, owner, 0, 0), -rise); from(o(200)); near(sinkRate(g, owner, 0, 1), kick - rise); assert.ok(kick < rise, '踢不贏');
  sinkRate(g, owner, 0, 1, 15); assert.equal(owner.y, R.DIVER_TOP, '一直往下踢還是浮到水面');
  from(o(100)); owner.dpv = 9; near(sinkRate(g, owner, 0, 1, 0.5), R.DIVER_SPEED * R.DPV_MULT - rise); owner.dpv = 0;
});
test('自己下去把配重帶撿回來：摸到就繫上、不再往上浮，圖鑑自己拿到，分數不變（規格 3a）', () => {
  for (const n of [1, 3]) {
    const { g, b, owner, others } = lostBelt(n); for (const d of others) { d.x = o(-300); d.y = o(20); }
    const t = swimUntil(g, owner, () => ({ x: owner.y > o(270) ? b.x : owner.x, y: S }), () => !g.belt, 60, true);
    assert.ok(t > 15 && t < 40 && owner.y > o(260), `${t.toFixed(1)} 秒，在海底撿到`);
    assert.deepEqual([...owner.dex], [WEIGHT_BELT.key]); assert.ok(others.every(d => d.dex.size === 0)); const y = owner.y; run(g, 1); assert.equal(owner.y, y, '不再往上浮');
    assert.deepEqual(g.ev.filter(e => e[0] === 'i').map(e => [e[1], e[4], e[5]]), [[owner.id, 0, -1]]); assert.equal(makeSnap(g).w, undefined);
    assert.deepEqual([owner.score, owner.log.nTouch, owner.log.nCaught], [0, 0, 0]);
    assert.ok(results(g, []).find(r => r.id === owner.id)!.dex.includes(WEIGHT_BELT.key), '結算帶著');
  }
});
test('沒有配重帶的人自己撿：到了海底或在它上面半公尺，輕按、蓄滿都摸得到，不會先浮走；離超過 1 個身長摸不到（規格 3a）', () => {
  { const { g, b, owner } = lostBelt(1); run(g, 4); owner.x = b.x; owner.y = b.y - R.LOST_BELT.give - 5; grabHere(g, owner); assert.ok(g.belt, '太遠'); }
  for (const hold of [0.1, 0.3, 0.6, 1]) for (const up of [0, 30]) {
    const { g, b, owner } = lostBelt(1); run(g, 4); owner.x = b.x; owner.y = S - R.DIVER_FLOOR - up; let t = 0;
    for (; t < hold; t += DT) { owner.inp = { dx: 0, dy: 1, k: 1 }; stepGame(g, DT); }
    assert.ok(g.belt, '還按著'); for (t = 0; t < R.REACH_T; t += DT) { owner.inp = { dx: 0, dy: 1, k: 0 }; stepGame(g, DT); }
    assert.equal(g.belt, undefined, `離海底 ${up}、按住 ${hold} 秒`); assert.ok(owner.dex.has(WEIGHT_BELT.key));
  }
});
test('潛伴撿到配重帶：拿在手上、自己不會變重，游到掉的人旁邊自動交給他；圖鑑只有撿的人拿到；教練在旁邊看也不罰（規格 3a）', () => {
  const { g, b, owner, others: [buddy, third] } = lostBelt(3); g.coach.stop = 1e9; third.x = o(-60); third.y = o(60); run(g, 2);
  swimUntil(g, buddy, () => ({ x: b.x, y: b.y }), () => !!b.by, 30, true); assert.equal(b.by, buddy.id); assert.ok(beltless(g, owner)); assert.equal(buddy.dex.size, 0, '只撿到還不算');
  stepGame(g, DT); assert.deepEqual(makeSnap(g).w, [owner.id, Math.round(buddy.x), Math.round(buddy.y), buddy.id]); const y = buddy.y; run(g, 1); assert.equal(buddy.y, y, '拿著的人照常');
  third.x = buddy.x; third.y = buddy.y; run(g, 0.5); assert.ok(g.belt && b.by === buddy.id, '別人靠近不會交');
  g.ph = PH.BOTTOM; g.coach.st = 2; g.coach.timer = 1e9; g.coach.dir = 1; g.gt = 1e9; owner.x = g.coach.x - 3 * R.PXM; owner.y = g.coach.y; assert.ok(coachSees(g, owner));
  buddy.x = owner.x - 3 * R.PXM; buddy.y = owner.y; stepGame(g, DT); assert.ok(g.belt, '還差 3 公尺'); buddy.x = owner.x - R.LOST_BELT.give + 5; buddy.y = owner.y; stepGame(g, DT); assert.equal(g.belt, undefined);
  assert.deepEqual([[...buddy.dex], [...owner.dex], [...third.dex]], [[WEIGHT_BELT.key], [], []]);
  for (const d of [owner, buddy]) assert.deepEqual([d.score, d.stun, d.log.nCaught, d.log.nTouch], [0, 0, 0, 0]);
});
test('配重帶：斷線的人、被教練拖著的人不會撿；途中才來的人不會掉，可以幫忙撿；撿到的人斷線了還是交得出去（規格 3a）', () => {
  const { g, b, owner, others: [buddy] } = lostBelt(2); run(g, 5); owner.x = o(-300); const onIt = (d: Diver): void => { d.x = b.x; d.y = b.y - 10; };
  setOff(g, buddy, true); onIt(buddy); grabHere(g, buddy); assert.equal(b.by, undefined, '斷線'); setOff(g, buddy, false);
  buddy.tow = true; onIt(buddy); grabHere(g, buddy); assert.equal(b.by, undefined, '被拖著'); buddy.tow = false; buddy.x = o(-300);
  joinLate(g, 'L'); const late = g.divers.get('L')!; for (let i = 0; i < 900 && late.lock > 0; i++) { stepGame(g, DT); assert.ok(!beltless(g, late)); }
  late.late = false; onIt(late); grabHere(g, late); assert.equal(b.by, 'L'); setOff(g, late, true); owner.x = late.x; owner.y = late.y; stepBelt(g, DT); assert.equal(g.belt, undefined); assert.ok(late.dex.has(WEIGHT_BELT.key));
});
test('蛙鞋和配重帶都掉了：一個潛伴兩樣一起撿、一起交，兩筆圖鑑都是他的（規格 3a）', () => {
  const { g, b, owner, others: [buddy] } = lostBelt(2, true); owner.x = o(-60); run(g, 15); const f = g.fin!; assert.ok(Math.abs(b.x - f.x) < 1, '停在同一個地方');
  buddy.x = f.x; buddy.y = S - R.DIVER_FLOOR; stepGame(g, DT); assert.deepEqual([b.by, f.by], [undefined, undefined], '只是碰到不算'); grabHere(g, buddy); assert.deepEqual([b.by, f.by], [buddy.id, buddy.id]);
  g.ev = []; owner.x = buddy.x; owner.y = buddy.y; stepGame(g, DT); assert.deepEqual([g.fin, g.belt], [undefined, undefined]); assert.deepEqual([...buddy.dex].sort(), [BUDDY_FIN.key, WEIGHT_BELT.key].sort());
  assert.deepEqual(g.ev.filter(e => e[0] === 'p' || e[0] === 'i').map(e => e[0]), ['p', 'i'], '事件緊接著，畫面才知道要錯開');
});
test('配重帶掉了：教練的路線、海底時間、氣瓶跟沒掉的時候一樣（規格 3a）', () => {
  for (const seed of [7, 21, 33]) {
    const play = (belt: boolean) => withSeed(5, () => {
      const g = newGearGame(false, belt, [0, 1].map(i => ({ id: 'P' + i, name: 'p', ci: i })), seed, false), out: number[][] = []; g.noSpawn = true;
      for (let i = 0; i < 40 * 30; i++) { stepGame(g, DT); g.ev = []; if (i % 30 === 0) out.push([g.coach.x, g.coach.y, g.coach.st, g.tl, g.air, g.pt, g.ph].map(v => Math.round(v * 100))); }
      assert.equal(!!g.belt, belt, '沒有人去撿'); return out;
    });
    assert.deepEqual(play(true), play(false));
  }
});
/* ---------- 面鏡進水（規格 3a「面鏡進水」） ---------- */
/** 白天船潛 n 個人（蛙鞋、配重帶都不掉），已經在海底、教練停著；P0 的面鏡 at 秒進水，其他人不會。不會自動生成生物 */
function flood(n = 1, at: number | undefined = 20) {
  const g = mk(n); g.fin = g.belt = undefined; me(g).mask = { at };
  return { g, d: me(g), wet: () => me(g).mask?.clear !== undefined, start: () => { const d = me(g), x = d.x; d.inp.dx = 0.2; while (d.mask?.clear === undefined) { d.x = x; stepGame(g, DT); assert.ok(g.tl > 0); } } };   // start：一直在原地慢慢游，到進水的那一拍（停著的話馬上就開始排）
}
const MF = R.MASK_FLOOD;
test('面鏡進水：只有白天船潛；每個玩家各自 1/5，跟別人、跟蛙鞋和配重帶都互不影響；進水的時間在海底第 15～150 秒之間平均；不動共用的亂數（規格 3a）', () => {
  assert.equal(MF.chance, 1 / 5, 'Ken 2026-12-29：都是 1/5；要改的時候這條和規格 3a 一起改');
  for (let k = 1; k <= 300; k++) for (let i = 0; i < 6; i++) for (const [sign, night] of [[1, true], [-1, false], [-1, true]] as const) assert.equal(rollMask(sign * k * 97, night, i), undefined);
  const N = 90000, M = 8, hit = Array.from({ length: M }, () => new Uint8Array(N)), when = Array.from({ length: 9 }, () => 0);   // 遊戲的種子就是 1～90000，全部看過；0～5 是六個人，6 蛙鞋、7 配重帶
  for (let s = 0; s < N; s++) {
    for (let i = 0; i < 6; i++) { const m = rollMask(s + 1, false, i); if (m) { hit[i][s] = 1; assert.ok(m.at >= MF.when[0] && m.at <= MF.when[1] && m.clear === undefined); when[Math.floor((m.at - MF.when[0]) / (MF.when[1] - MF.when[0]) * 9)]++; } }
    hit[6][s] = +!!rollFin(s + 1, false, ['A']); hit[7][s] = +!!rollBelt(s + 1, false, ['A']);
  }
  const share = (ok: (s: number) => number) => { let n = 0; for (let s = 0; s < N; s++) n += ok(s); return n / N; };
  for (let a = 0; a < M; a++) { const p = share(s => hit[a][s]); assert.ok(Math.abs(p - 0.2) < 0.006, `第 ${a} 個 ${p}`); for (let b = 0; b < a; b++) { const q = share(s => hit[a][s] & hit[b][s]); assert.ok(Math.abs(q - 0.04) < 0.004, `${a} 和 ${b} 同時：${q}`); } }
  const all = share(s => hit[0][s] & hit[6][s] & hit[7][s]); assert.ok(Math.abs(all - 0.008) < 0.002, '一個人的局三樣都遇到：' + all);
  const sum = when.reduce((x, y) => x + y); for (const w of when) assert.ok(Math.abs(w / sum - 1 / 9) < 0.01, '時間平均：' + when.join());
  const g = newGame(['A', 'B', 'C'].map((id, ci) => ({ id, name: id, ci })), 4321, false); assert.deepEqual([...g.divers.values()].map(d => d.mask), [0, 1, 2].map(i => rollMask(4321, false, i)), '每個人照自己的順序算');
  const next = (chance: number) => withSeed(3, () => { const w = MF.chance; MF.chance = chance; try { newGame([{ id: 'A', name: 'a', ci: 0 }], 7, false); return Math.random(); } finally { MF.chance = w; } }); assert.equal(next(1), next(0));
});
test('面鏡進水：真的玩一局，抽到的人在那一秒進水、剛好一次，不排就一直霧到最後；沒抽到的人不會；途中才來的人換手之後才抽，一樣會進水；排到幾成只有自己的快照有，進水了沒大家都看得到（規格 3a）', () => {
  const was = MF.chance; MF.chance = 0.5;
  try {
    let floods = 0, joined = 0;
    for (const seed of [11, 22, 33, 44, 55, 66]) {
      const ids = ['A', 'B', 'C'], g = newGame(ids.map((id, ci) => ({ id, name: id, ci })), seed, false), want = new Map([...g.divers.values()].map(d => [d.id, d.mask?.at])), got = new Map<string, number>(); g.noSpawn = true;
      for (let i = 0; i < 30 * 400 && !g.over; i++) {
        if (i === 40 * 30) joinLate(g, 'L');
        const L = g.divers.get('L'); if (L && !L.late && !want.has('L')) { want.set('L', L.mask?.at); if (L.mask) { joined++; assert.ok(L.mask.at >= R.BOTTOM_T - g.tl + MF.when[0] - DT * 2); } }
        for (const d of g.divers.values()) if (d.lock <= 0 && !d.late) { d.x = g.coach.x - o(14); d.y = Math.max(R.DIVER_TOP, g.coach.y); d.inp = { dx: 0.3 * (i % 2 ? 1 : -1), dy: 0, k: 0 }; }   // 跟著教練、一直在動
        stepGame(g, DT); const base = makeSnap(g);
        for (const d of g.divers.values()) {
          const on = d.mask?.clear !== undefined; assert.equal(snapFor(g, base, d.id).m, on ? 0 : undefined); assert.equal(base.d.find(r => r[0] === d.id)![10], on ? 1 : undefined);
          if (on && !got.has(d.id)) { got.set(d.id, R.BOTTOM_T - g.tl); assert.equal(g.ph, PH.BOTTOM); floods++; }
          if (got.has(d.id)) assert.ok(on, '沒有排就不會好');
        }
      }
      assert.ok(g.over); for (const [id, at] of want) { assert.equal(got.has(id), at !== undefined, id); if (at !== undefined) assert.ok(got.get(id)! - at < DT * 1.5 && got.get(id)! >= at - 1e-6); }
    }
    assert.ok(floods >= 3 && joined >= 1, `${floods}、${joined}`);
  } finally { MF.chance = was; }
});
test('面鏡進水：途中才來的人也是各自 1/5，跟別人、跟蛙鞋和配重帶都互不影響；換手之後至少 15 秒、最晚第 150 秒，剩的時間不夠就不會；岸潛、夜潛不會；不動共用的亂數（規格 3a）', () => {
  const N = 90000, since = 60, hit = Array.from({ length: 5 }, () => new Uint8Array(N)), when = Array.from({ length: 5 }, () => 0), from = since + MF.when[0];   // 0、1 途中才來的第 3、4 個人，2 開局就在的人，3 蛙鞋、4 配重帶
  for (let s = 0; s < N; s++) {
    for (const [k, i] of [2, 3].entries()) { const m = rollMask(s + 1, false, i, since); if (m) { hit[k][s] = 1; assert.ok(m.at >= from && m.at <= MF.when[1] && m.clear === undefined); when[Math.floor((m.at - from) / (MF.when[1] - from) * 5)]++; } }
    hit[2][s] = +!!rollMask(s + 1, false, 0); hit[3][s] = +!!rollFin(s + 1, false, ['A']); hit[4][s] = +!!rollBelt(s + 1, false, ['A']);
  }
  const share = (ok: (s: number) => number) => { let n = 0; for (let s = 0; s < N; s++) n += ok(s); return n / N; };
  for (let a = 0; a < 5; a++) { const p = share(s => hit[a][s]); assert.ok(Math.abs(p - 0.2) < 0.006, `第 ${a} 個 ${p}`); for (let b = 0; b < a; b++) { const q = share(s => hit[a][s] & hit[b][s]); assert.ok(Math.abs(q - 0.04) < 0.004, `${a} 和 ${b} 同時：${q}`); } }
  const sum = when.reduce((x, y) => x + y); for (const w of when) assert.ok(Math.abs(w / sum - 1 / 5) < 0.015, '時間平均：' + when.join());
  const last = MF.when[1] - MF.when[0]; for (let s = 1; s <= 500; s++) { assert.equal(rollMask(s, false, 1, last), undefined); assert.equal(rollMask(s, false, 1, 170), undefined); assert.equal(rollMask(-s, false, 1, since), undefined); assert.equal(rollMask(s, true, 1, since), undefined); }
  const was = MF.chance, join = (chance: number, tl: number, seed = 7, night = false) => withSeed(3, () => {   // 教練停著，剩 tl 秒的時候來；玩到換手
    MF.chance = chance; try { const g = newGame([{ id: 'P0', name: 'a', ci: 0 }], seed, night); g.noSpawn = true; me(g).lock = 0; g.ph = PH.BOTTOM; g.tl = tl; g.gt = g.coach.stop = 1e9; joinLate(g, 'L'); const d = g.divers.get('L')!;
      for (let i = 0; i < 60 * 30 && d.late; i++) { assert.equal(d.mask, undefined, '會合之前還沒抽'); stepGame(g, DT); } assert.ok(!d.late); return { g, d, t: R.BOTTOM_T - g.tl, next: Math.random() }; } finally { MF.chance = was; } });
  const a = join(1, 120), b = join(0, 120); assert.deepEqual([a.next, b.d.mask], [b.next, undefined], '不動共用的亂數'); assert.ok(a.d.mask!.at >= a.t + MF.when[0] && a.d.mask!.at <= MF.when[1]); MF.chance = 1; try { assert.deepEqual(a.d.mask, rollMask(7, false, 1, a.t), '從換手那一刻算'); } finally { MF.chance = was; }
  const { g, d } = a; for (const at = d.mask!.at; d.mask && g.tl > 0;) { stepGame(g, DT); if (d.mask?.clear === undefined && d.mask) assert.ok(R.BOTTOM_T - g.tl < at + DT * 1.5); } assert.equal(d.mask, undefined, '停著就排得掉'); assert.equal(g.ph, PH.BOTTOM, '排完還沒開始上升');
  assert.equal(join(1, 40).d.mask, undefined, '換手的時候已經過了第 135 秒'); assert.equal(join(1, 120, 7, true).d.mask, undefined);
});
test('面鏡進水：大家的快照都看得到誰進水、是不是正在排，排好就沒有；排到幾成只送給他自己；斷線的人兩格都有（規格 1、3a）', () => {
  const { g, d, start } = flood(2), sees = (id: string) => { const s = snapFor(g, makeSnap(g), id); return [s.d.find(r => r[0] === 'P0')!.slice(9), s.m === undefined]; };
  const both = (row: number[]) => { assert.deepEqual(sees('P1'), [row, true]); assert.deepEqual(sees('P0'), [row, !row[1]]); };
  assert.deepEqual([d.mask!.clear, ...sees('P1')], [undefined, [], true], '還沒進水：看不出來他等一下會'); start(); both([0, 1]);
  d.inp = { dx: 0, dy: 0, k: 0 }; run(g, 1); both([0, 2]); d.inp = { dx: 0.5, dy: 0, k: 0 }; run(g, 0.1); both([0, 1]);
  setOff(g, d, true); run(g, 0.1); both([1, 1]); setOff(g, d, false);
  d.inp = { dx: 0, dy: 0, k: 0 }; run(g, MF.clear + 0.1); both([]); assert.deepEqual(makeSnap(g).d.find(r => r[0] === 'P1')!.slice(9), [], '別人的那一列沒有');
});
test('面鏡進水：停著不動滿 3 秒才排乾淨，一動就從頭算，排好之後不會再進水；游速、氣瓶、分數都不變（規格 3a）', () => {
  const { g, d, wet, start } = flood(); run(g, 19); assert.ok(!wet()); start(); assert.ok(wet());
  const x = d.x; d.inp = { dx: -1, dy: 0, k: 0 }; run(g, 1); assert.ok(Math.abs((x - d.x) / R.DIVER_SPEED - 1) < 0.01, '游速不變'); assert.equal(d.mask!.clear, 0);
  d.inp = { dx: 0, dy: 0, k: 0 }; run(g, MF.clear - 0.2); assert.ok(wet()); const m = snapFor(g, makeSnap(g), 'P0').m!; assert.ok(m > 0.9 && m < 1, String(m));
  d.inp = { dx: 0, dy: 1, k: 0 }; stepGame(g, DT); assert.equal(d.mask!.clear, 0, '一動就從頭算');
  d.inp = { dx: MF.still * 0.7, dy: MF.still * 0.7, k: 0 }; run(g, MF.clear - 0.1); assert.ok(wet(), '從頭算，還沒好'); run(g, 0.2); assert.ok(!wet(), '搖桿晃一點不算動');
  assert.equal(snapFor(g, makeSnap(g), 'P0').m, undefined); run(g, 150); assert.equal(d.mask, undefined, '一局最多一次'); assert.deepEqual([d.log.nTouch, d.log.nCaught, [...d.dex].filter(k => k in SP).length], [0, 0, 0], '摸到的不算；教練拖著他的路上可能撿到海底垃圾');
});
test('面鏡進水：霧霧的時候摸得到，正在排水時按「摸」沒有用、也不會打斷；一直按著，排好之後才開始蓄力（規格 3a）', () => {
  const { g, d, wet, start } = flood(); start(); d.x = o(-30); d.face = 1; const c = addCreature(g, 'star', d.x + o(10), d.y, {})!; c.y = d.y;
  const still = () => { c.x = d.x + o(10); c.y = d.y; c.tb = {}; };
  d.inp = { dx: 0.2, dy: 0, k: 1 }; run(g, 0.3, still); d.inp = { dx: 0, dy: 0, k: 1 }; run(g, 0.7, still); assert.ok(d.ch > 0.9, '停下來之前就按著：在蓄力'); assert.equal(d.mask!.clear, 0, '蓄力不算排水');
  d.inp.k = 0; run(g, 0.3, still); assert.ok(d.log.nTouch >= 1, '霧霧的照樣摸得到'); assert.equal(d.mask!.clear, 0, '手還伸著也不算'); run(g, 0.5, still); const n = d.log.nTouch, t0 = d.mask!.clear!; assert.ok(t0 > 0);
  for (let i = 0; i < 4; i++) { d.inp.k = 1; run(g, 0.3, still); assert.equal(d.ch, 0); d.inp.k = 0; run(g, 0.1, still); assert.ok(d.rt <= 0); }
  assert.equal(d.log.nTouch, n, '排水時摸不到'); assert.ok(Math.abs(d.mask!.clear! - t0 - 1.6) < 0.05, '按了也不會打斷');
  d.inp.k = 1; while (wet()) { assert.equal(d.ch, 0); stepGame(g, DT); still(); } run(g, 1.1, still); assert.equal(d.ch, 1); d.inp.k = 0; run(g, 0.3, still); assert.ok(d.log.nTouch > n, '排好就摸得到');
  const b = flood(); b.start(); b.d.inp = { dx: 0, dy: 0, k: 0 }; run(b.g, 1); b.d.inp = { dx: 1, dy: 0, k: 1 }; run(b.g, 0.5); assert.ok(b.d.ch > 0.4 && b.d.mask!.clear === 0, '先動一下就又能摸');
});
test('面鏡進水：時候到了卻不能操作（斷線、被拖著、僵住）就等他能操作，過了第 150 秒就不會發生；排到一半斷線從頭算，回來還是霧的；沒有配重帶、被動漂著也排得掉（規格 3a）', () => {
  for (const [block, free] of [[(g: Game, d: Diver) => setOff(g, d, true), (g: Game, d: Diver) => setOff(g, d, false)], [(_: Game, d: Diver) => { d.tow = true; }, (_: Game, d: Diver) => { d.tow = false; }], [(_: Game, d: Diver) => { d.stun = 1e3; }, (_: Game, d: Diver) => { d.stun = 0; }]]) {
    const step = (g: Game, d: Diver, secs: number) => { for (let i = 0; i < secs * 30; i++) { g.tl -= DT; stepDiver(g, d, DT); } };   // 只算他自己：教練會把沒拖著的人放開
    const { g, d, wet } = flood(); block(g, d); step(g, d, 40); assert.ok(!wet(), '先等著'); free(g, d); step(g, d, 1); assert.ok(wet() && d.mask!.clear! > 0.9);
    block(g, d); step(g, d, 5); assert.equal(d.mask!.clear, 0, '不能操作的時候不排，從頭算'); free(g, d); step(g, d, MF.clear - 0.1); assert.ok(wet()); step(g, d, 0.2); assert.ok(!wet());
    const late = flood(1, 140); block(late.g, late.d); step(late.g, late.d, 155); free(late.g, late.d); step(late.g, late.d, 5); assert.ok(!late.wet(), '過了第 150 秒');
  }
  const { g, d, wet, start } = flood(); start(); g.belt = { owner: 'P0', at: 0, x: o(900), y: 0 }; d.inp = { dx: 0, dy: 0, k: 0 }; const y = d.y; run(g, MF.clear + 0.1); assert.ok(!wet() && y - d.y > R.LOST_BELT.rise * 2, '一邊往上浮一邊排');
});
test('面鏡進水：教練的路線、海底時間、氣瓶跟沒進水的時候一樣（規格 3a）', () => {
  for (const seed of [7, 21, 33]) {
    const play = (on: boolean) => withSeed(5, () => {
      const g = newGearGame(false, false, [0, 1].map(i => ({ id: 'P' + i, name: 'p', ci: i })), seed, false), out: number[][] = []; g.noSpawn = true; if (on) for (const d of g.divers.values()) d.mask = { at: 20 };
      for (let i = 0; i < 90 * 30; i++) { for (const d of g.divers.values()) d.inp = { dx: i % 60 < 30 ? 0.5 : -0.5, dy: 0, k: 0 }; stepGame(g, DT); g.ev = []; if (i % 30 === 0) out.push([g.coach.x, g.coach.y, g.coach.st, g.tl, g.air, g.pt, g.ph].map(v => Math.round(v * 100))); }
      return { out, foggy: [...g.divers.values()].filter(d => d.mask).length };
    });
    const a = play(true), b = play(false); assert.deepEqual([a.foggy, b.foggy], [2, 0]); assert.deepEqual(a.out, b.out);
  }
});
/* ---------- 放流：海流（規格 3a「放流」） ---------- */
/** 指定這一局一定有海流（平常的機率現在是 0） */
const withDrift = <T>(fn: () => T): T => { const was = R.CURRENT.chance; R.CURRENT.chance = 1; try { return fn(); } finally { R.CURRENT.chance = was; } };
const KNOT = R.CURRENT.knot, HALF = Math.round(KNOT / 2), FULL = Math.round(KNOT);
/** 在下水點左邊的空沙地、離底 10 公尺，水流 u，照 inp 游一秒往右多少像素 */
function drifted(u: number, dx: number, set?: (d: Diver, g: Game) => void, k = 0): number {
  const g = mk(); g.current = u; const d = me(g); d.x = o(-300); d.y = S - 10 * R.PXM; set?.(d, g); const x = d.x;
  for (let i = 0; i < 30; i++) { d.inp = { dx, dy: 0, k }; stepDiver(g, d, DT); } return d.x - x;
}
test('海流的換算：1 節是真的每秒 0.51 公尺，跟蛙鞋沉多快同一把尺；白天船潛五局有一局有海流（規格 3a「放流」）', () => {
  assert.ok(Math.abs(KNOT - 0.5144 * 12 * 100 / 1.7) < 0.1); assert.ok(Math.abs(KNOT / 0.5144 - R.LOST_FIN.sink / 0.2) < 0.1);
  assert.equal(CURRENT_CHANCE, 1 / 5, 'Ken 訂的；要改的時候這條和規格 3a 一起改');
  for (let seed = 1; seed <= 90000; seed++) assert.equal(rollCurrent(seed, false, 1), undefined);   // 測試裡先關掉了
  const g = newGame([{ id: 'A', name: 'a', ci: 0 }], 7, false); assert.equal(g.current, undefined); assert.ok(!('u' in makeSnap(g)));
});
test('海流只有白天船潛有；機率設 1/5 時就是 1/5，跟蛙鞋、配重帶互不影響；流速在 0.5～1 節平均分布；方向永遠是教練帶隊的方向（規格 3a「放流」）', () => {
  const was = R.CURRENT.chance, N = 90000, n = Array(8).fill(0), speed = Array(10).fill(0); R.CURRENT.chance = 1 / 5;
  try {
    for (let seed = 1; seed <= N; seed++) {
      const u = rollCurrent(seed, false, 1), f = rollFin(seed, false, ['A']), b = rollBelt(seed, false, ['A']);
      n[(u ? 1 : 0) + (f ? 2 : 0) + (b ? 4 : 0)]++;
      if (!u) continue;
      assert.equal(rollCurrent(seed, false, -1), -u); assert.ok(u >= HALF && u <= FULL, String(u));
      speed[Math.min(9, Math.floor((u / KNOT - 0.5) * 20))]++;
      assert.equal(rollCurrent(seed, true, 1), undefined); assert.equal(rollCurrent(-seed, false, 1), undefined); assert.equal(rollCurrent(-seed, true, 1), undefined);
    }
  } finally { R.CURRENT.chance = was; }
  n.forEach((v, i) => { const on = [1, 2, 4].filter(k => i & k).length, want = 0.2 ** on * 0.8 ** (3 - on); assert.ok(Math.abs(v / N - want) < 0.006, `組合 ${i}：${(v / N * 100).toFixed(2)}%，應為 ${(want * 100).toFixed(2)}%`); });
  const all = speed.reduce((a, b) => a + b); speed.forEach((v, i) => assert.ok(Math.abs(v / all - 0.1) < 0.012, `第 ${i} 段 ${(v / all * 100).toFixed(1)}%`));
  for (const way of [1, -1]) assert.equal(Math.sign(withDrift(() => newGame([{ id: 'A', name: 'a', ci: 0 }], 7, false, way)).current!), way);
  const next = (chance: number) => withSeed(3, () => { R.CURRENT.chance = chance; try { newGame([{ id: 'A', name: 'a', ci: 0 }], 7, false); } finally { R.CURRENT.chance = was; } return Math.random(); }); assert.equal(next(1), next(0), '不動共用的亂數');
});
test('海流貼著海底變慢、礁石正後面慢 63%、到 9.4 倍高度恢復：跟查到的數字一樣（規格 3a「放流」）', () => {
  for (const [m, want] of [[0.1, 0.32], [0.25, 0.53], [0.5, 0.68], [1, 0.84], [2, 1], [9, 1]]) assert.ok(Math.abs(bedFactor(m * R.PXM) - want) < 0.01, `${m} 公尺 ${bedFactor(m * R.PXM)}`);
  assert.equal(bedFactor(0), 0);
  for (const [far, want] of [[0, 0.63], [0.94, 0.63], [2.82, 0.25], [3.76, 0.16], [9.4, 0.01]]) assert.ok(Math.abs(leeCut(far) - want) < 0.01, `${far} 倍 ${leeCut(far)}`);
  // 空沙地：離底 2 公尺以上就是這一局的流速，左右一樣；沒有海流就是 0
  for (const y of [o(10), S / 2, S - 3 * R.PXM]) { assert.equal(currentAt(7, 200, o(-900), y), 200); assert.equal(currentAt(7, -200, o(-900), y), -200); }
  assert.equal(currentAt(7, 0, o(-900), S / 2), 0); assert.equal(currentAt(7, undefined, 0, 0), 0);
  const low = currentAt(7, 200, o(-900), S - R.DIVER_FLOOR) / 200; assert.ok(low > 0.5 && low < 0.75, String(low));
});
test('躲在大石頭下游那一側流比較慢、上游那一側照樣流；石頭頂上面照樣流；往下游漸漸恢復；換個方向流就換一邊躲（規格 3a「放流」）', () => {
  let seen = 0;
  for (let seed = 1; seed <= 60; seed++) for (let z = 1; z <= 2; z++) {
    const L = landmark(seed, z); if (L?.type !== 'rocks') continue;
    const u = 300, y = L.y - o(45), mid = L.x + L.w / 2, lee = (dir: number, far: number) => Math.abs(currentAt(seed, u * dir, mid + dir * (L.w / 2 + far), y)) / u;
    for (const dir of [1, -1]) {
      const near = lee(dir, 1.5 * R.PXM), up = lee(dir, -L.w - 1.5 * R.PXM); seen++;
      assert.ok(near > 0.3 && near < 0.5, `種子 ${seed} 往 ${dir}：正後面剩 ${near.toFixed(2)}`); assert.ok(up > near + 0.2, `上游那一側 ${up.toFixed(2)}`);
      const later = lee(dir, 6 * R.PXM); assert.ok(later > near, `${near.toFixed(2)} → ${later.toFixed(2)}`);   // 只看到 6 公尺：再遠可能碰到下一片礁石
      assert.equal(Math.abs(currentAt(seed, u * dir, mid, L.y - o(90))), u, '石頭上面');
    }
  }
  assert.ok(seen >= 10, String(seen));
});
test('水流在每個位置都是連續的：差 1 像素不會突然變很多（硬切的話從最慢到最快差 200 以上），加入的人算的位置差一點點也不會越差越多（規格 1「海流」）', () => {
  let most = 0;
  for (const seed of [3, 7, 21]) for (let x = o(100); x < o(1500); x += 7) for (let y = S - o(90); y < S; y += 9) {
    if (solidAt(seed, x, y, 2, 2) || solidAt(seed, x + 1, y, 2, 2)) continue;
    const f = currentAt(seed, 363, x, y); assert.ok(f >= 0 && f <= 363.001, `種子 ${seed} (${x}, ${y})：${f}`); most = Math.max(most, Math.abs(currentAt(seed, 363, x + 1, y) - f));
  }
  assert.ok(most < 60, `差 1 像素最多差每秒 ${most.toFixed(1)} 像素`);
});
test('潛水員在海流裡：0.5 節逆得過去、1 節拚命逆也後退；停著、僵住、蓄力、水推、少一隻蛙鞋、少配重帶都被帶著走（規格 3a「放流」）', () => {
  const near = (a: number, e: number, why: string) => assert.ok(Math.abs(a - e) < 1.5, `${why} ${a.toFixed(1)}，應為 ${e.toFixed(1)}`), V0 = R.DIVER_SPEED;
  for (const u of [HALF, FULL, -HALF, -FULL]) {
    const w = Math.sign(u); near(drifted(u, 0), u, '停著'); near(drifted(u, -w), u - w * V0, '逆著'); near(drifted(u, w), u + w * V0, '順著');
    near(drifted(u, 0, d => { d.stun = 9; }), u, '僵住'); near(drifted(u, -w, d => { d.dpv = 9; }), u - w * V0 * R.DPV_MULT, '水推');
    near(drifted(u, -w, d => { d.ch = 0.01; }, 1), u - w * V0 * 0.6, '蓄力'); near(drifted(u, -w, (d, g) => { g.fin = { owner: d.id, at: 0, x: 0, y: S }; }), u - w * V0 * R.LOST_FIN.slow, '少一隻蛙鞋');
    near(drifted(u, 0, (d, g) => { g.belt = { owner: d.id, at: 0, x: 0, y: S }; }), u, '少配重帶'); near(drifted(u, 0, d => { d.y = R.DIVER_TOP; }), u, '浮在水面');
    near(drifted(u, 0, d => { d.tow = true; }), 0, '被教練拖著'); near(drifted(u, 0, d => { d.lock = 1; }), 0, '還在入水');
    near(drifted(u, 0, d => { d.off = true; }), 0, '斷線'); near(drifted(u, 0, d => { d.late = true; }), 0, '正要會合');
  }
  [[HALF, -1, -106], [HALF, 1, 469], [FULL, -1, 76]].forEach(([u, dx, want]) => near(drifted(u, dx), want, '規格寫的數字'));
  const g = mk(); g.current = FULL; const d = me(g); d.x = o(-300); d.y = S / 2; const y = d.y; run(g, 1); assert.equal(d.y, y, '上下不受影響');
});
test('被海流帶去碰到珊瑚照罰；撞到石頭就停住，不會穿過去（規格 3a「放流」、第 5 節）', () => {
  let fined = 0;
  for (let seed = 1; seed <= 200 && fined < 5; seed++) for (let i = 4; i < 20; i++) {
    const F = feature(seed, i); if (F.k !== 'coral') continue;
    const g = mk(1, seed), d = me(g); d.x = F.x - o(20); d.y = F.gy - F.hgt / 2; if (solidAt(seed, d.x, d.y, R.DIVER_HW, R.DIVER_HH) || coralAt(seed, d.x - R.DIVER_HW, d.x + R.DIVER_HW, d.y - R.DIVER_HH, d.y + R.DIVER_HH)) continue;
    g.current = FULL; for (let k = 0; k < 60 && !d.log.nCoral; k++) stepDiver(g, d, DT);
    if (d.log.nCoral) { fined++; assert.equal(d.score, -R.CORAL_FINE); }
  }
  assert.ok(fined >= 5, String(fined));
  for (let seed = 1; seed <= 40; seed++) { const g = mk(1, seed), d = me(g); g.current = FULL; d.x = o(75); d.y = S - o(12); for (let k = 0; k < 900; k++) { const x = d.x; stepDiver(g, d, 1 / 10); if (!solidAt(seed, x, d.y, R.DIVER_HW, R.DIVER_HH)) assert.ok(!solidAt(seed, d.x, d.y, R.DIVER_HW, R.DIVER_HH), `種子 ${seed}`); } }
});
test('有海流的局，海底時間、氣瓶、安全停留、等船的秒數跟沒有的時候一樣；快照帶著海流；沒有海流的局教練不會去躲（規格 3a「放流」）', () => {
  for (const seed of [7, 21, 33]) {
    const play = (kn: number) => withSeed(5, () => {
      const g = driftGame(kn, 1, seed); if (!kn) g.current = undefined; while (g.ph === PH.ENTRY) stepGame(g, DT);
      const out: number[] = [], len = [0, 0, 0, 0, 0, 0];
      while (!g.over) { beside(g, me(g)); stepGame(g, DT); g.ev = []; len[g.ph]++; if (g.ph === PH.BOTTOM && len[1] % 30 === 0) out.push(Math.round(g.tl * 100), Math.round(g.air * 100)); if (!kn) assert.equal(g.coach.hide, undefined); }
      return { out, len: [len[PH.BOTTOM], len[PH.STOP], len[PH.BOAT]], end: Math.round(g.air * 10) };
    });
    assert.deepEqual(play(1), play(0));
  }
  const g = withDrift(() => newGame([0, 1].map(i => ({ id: 'P' + i, name: 'p', ci: i })), 7, false)); assert.equal(makeSnap(g).u, g.current); assert.ok(Number.isInteger(g.current));
});
/* ---------- 放流：教練跟著漂、停下來就躲（規格 3a「放流」、第 6 節「放流的時候」） ---------- */
/** 開一局有海流的船潛：knots 節、往 way，n 個人；沒有生物、沒有人掉東西 */
function driftGame(knots: number, way: number, seed: number, n = 1): Game {
  const g = newGearGame(false, false, Array.from({ length: n }, (_, i) => ({ id: 'P' + i, name: 'p', ci: i })), seed, false, way); g.noSpawn = true; g.current = Math.round(knots * KNOT) * way; return g;
}
/** 往左帶的局也要有地形：關掉左邊的空沙地。種子從 501 開始，別的測試在空沙地用過的種子，地形是記著的 */
const wild = (fn: () => void) => () => { terrainLab.leftBare = false; try { fn(); } finally { terrainLab.leftBare = true; } };
const coachInRock = (g: Game) => solidAt(g.seed, g.coach.x, g.coach.y, R.COACH_HW, R.COACH_HH);
/** 把潛水員放在教練旁邊（不會落單，教練不用去追） */
const beside = (g: Game, d: Diver) => { if (d.lock <= 0) { d.x = g.coach.x; d.y = g.coach.y; } };
test('放流：教練平常不自己往前踢，每一拍前進多少就是他那個位置的流速，朝帶隊的方向；回頭看的時候也照樣漂（規格 6「放流的時候」）', wild(() => {
  for (const way of [1, -1]) for (const kn of [0.5, 1]) for (const seed of [503, 507, 521]) {
    const g = driftGame(kn, way, seed), c = g.coach; let n = 0, looking = 0;
    while (g.ph !== PH.DEPLOY) {
      const x = c.x, v = currentAt(seed, g.current, c.x, c.y), free = g.ph === PH.BOTTOM && !c.path?.length && !g.gw && !g.ga;
      beside(g, me(g)); stepGame(g, DT); g.ev = [];
      if (!free || c.hide || c.path?.length || g.ph !== PH.BOTTOM || c.x === x) continue;   // 沒有動的那幾拍是被石頭擋住，正在往上翻
      n++; if (c.st === 2) looking++; assert.ok(Math.abs(c.x - x - v * DT) < 0.01, `種子 ${seed}：${((c.x - x) / DT).toFixed(1)}，流速 ${v.toFixed(1)}`); assert.equal(c.dir, way);
    }
    assert.ok(n > 60 * 30 && looking > 100, `${n} ${looking}`);
  }
}));
test('放流：集合的時候教練不躲、不頂流，從搖鈴到集合結束都照著流漂；介紹生物時躲著的，搖鈴就出來（規格 6「放流的時候」）', wild(() => {
  let bells = 0, ticks = 0, slow = 0;
  for (const way of [1, -1]) for (const kn of [0.5, 1]) for (let seed = 501; seed <= 512; seed++) {
    const g = driftGame(kn, way, seed), c = g.coach; let on = false;
    while (g.ph !== PH.DEPLOY) {
      const x = c.x, waiting = g.gw > 0 || g.ga > 0, flow = currentAt(seed, g.current, c.x, c.y);
      beside(g, me(g)); stepGame(g, DT); g.ev = [];
      if (waiting && (g.gw > 0 || g.ga > 0)) { assert.equal(c.hide, undefined, '集合的時候不躲'); ticks++; if ((c.x - x) * way < Math.abs(flow) * DT * 0.5) slow++; }   // 被礁石擋住、繞路的那幾拍會慢
      if (g.ga > 0 && !on) bells++;
      on = g.ga > 0;
    }
  }
  assert.ok(bells > 100, String(bells)); assert.ok(slow / ticks < 0.05, `集合的 ${ticks} 拍裡有 ${slow} 拍沒有跟著流走`);
}));
test('放流：介紹生物要附近有地方躲才停，躲進去了才開始算秒數、才比姿勢；沒有地方躲就繼續漂（規格 6「放流的時候」）', () => withRandom(0.3, () => {   // 0.3 < SHOW_P：一定想停
  const show = (seed: number, x: number) => {
    const g = driftGame(0.5, 1, seed), c = g.coach; g.ph = PH.BOTTOM; g.gt = c.timer = 1e9; c.x = x; c.y = groundY(seed, x) - o(20); c.gap = 0; beside(g, me(g)); me(g).lock = 0;
    addCreature(g, 'star', x + o(20), groundY(seed, x + o(20)) - 5); const x0 = c.x; let held = 0, wait = 0;
    for (let i = 0; i < 12 * 30; i++) { beside(g, me(g)); stepGame(g, DT); g.ev = []; const pose = makeSnap(g).c[2]; if (c.hide?.in && c.stop > 0) { held++; assert.equal(pose, 3); } else { if (c.stop > 0) wait++; assert.notEqual(pose, 3); } }
    return { held: held / 30, wait, gone: c.x - x0, shown: g.cr[0].shown };
  };
  const bare = show(7, o(-900)); assert.ok(bare.shown && bare.held === 0 && Math.abs(bare.gone - HALF * 12) < 60, '空沙地：不停，' + JSON.stringify(bare));
  let stops = 0; for (let seed = 1; seed <= 30; seed++) { const L = [1, 2, 3].map(z => landmark(seed, z)).find(L => L?.type === 'rocks'); if (!L) continue; const r = show(seed, L.x + L.w - o(20)); if (!r.held) continue; stops++; assert.ok(r.held > 2.4 && r.held < 4.6 && r.wait > 0, JSON.stringify(r)); }
  assert.ok(stops >= 5, String(stops));
}));
test('放流：下潛、帶隊、上升，教練從頭到尾不進礁石、不卡住；每一局都準時結束，上升不會穿過屋頂；船到的時候就在教練浮上來的地方，離下水的地方很遠（規格 3a「放流」）', wild(() => {
  for (const way of [1, -1]) for (const kn of [0.5, 0.75, 1]) for (let seed = 501; seed <= 540; seed++) {
    const g = driftGame(kn, way, seed), c = g.coach, why = `種子 ${seed}、${kn} 節、往 ${way}`; let down = 0, still = 0, worst = 0, x0 = 0;
    while (!g.over && g.time < 400) {
      const x = c.x, y = c.y, ph = g.ph; beside(g, me(g)); stepGame(g, DT); g.ev = []; g.cr = [];   // 安全停留時飼料引來的魚拿掉：這條只看教練，算牠們要多花一倍時間（對過 240 局，教練每一拍的位置都一樣）
      if (g.time > R.ENTRY_T + DT) assert.ok(!coachInRock(g), `${why}：第 ${g.time.toFixed(1)} 秒在石頭裡`);
      if (ph === PH.ENTRY && g.ph === PH.BOTTOM) { down = g.time; x0 = c.x; }
      if (ph === PH.BOTTOM && !c.hide) { still = Math.hypot(c.x - x, c.y - y) < 0.3 ? still + 1 : 0; worst = Math.max(worst, still); }
      if (ph >= PH.STOP) assert.ok(Math.abs(c.x - x - g.current! * DT) < 0.01, why + '：安全停留、出水、等船都照著流漂');
    }
    assert.ok(g.over && g.time < down + R.BOTTOM_T + 60, `${why}：${g.time.toFixed(0)} 秒結束`); assert.ok(down > 6 && down < 13, `${why}：${down.toFixed(1)} 秒到底`); assert.ok(worst < 60, `${why}：停在原地 ${(worst / 30).toFixed(1)} 秒`);
    assert.ok((c.x - x0) * way > 250 * R.PXM && c.y === R.SURFACE_Y, why); assert.equal(results(g, [])[0].out, false);
  }
}));
test('放流：頭上是礁棚、岩拱、沉船的時候打浮力袋，教練先游出來再上升，不穿過屋頂（規格 3a「放流」）', wild(() => {
  let n = 0;
  for (const way of [1, -1]) for (let seed = 501; seed <= 560; seed++) for (let z = 1; z <= 2; z++) {
    const L = landmark(seed, z * way); if (!L || !['cave', 'reef', 'wreck'].includes(L.type)) continue;
    const g = driftGame(1, way, seed), c = g.coach; g.ph = PH.BOTTOM; g.tl = 0.01; me(g).lock = 0; c.x = L.x + (L.type === 'reef' ? o(90) : L.w / 2); c.y = L.y - o(L.type === 'wreck' ? 15 : 10);
    if (coachInRock(g) || !solidAt(seed, c.x, c.y - o(20), R.COACH_HW, R.COACH_HH)) continue;
    n++; const t0 = g.time; while (g.ph < PH.STOP && g.time < t0 + 60) { beside(g, me(g)); stepGame(g, DT); g.ev = []; assert.ok(!coachInRock(g), `種子 ${seed} 的 ${L.type} 往 ${way}`); }
    assert.equal(g.ph, PH.STOP, `種子 ${seed} 的 ${L.type} 往 ${way}：${c.x - L.x} ${c.y}`);
  }
  assert.ok(n >= 30, String(n));
}));
test('船潛（沒有海流）：頭上是礁棚、岩拱、沉船的時候打浮力袋，教練也先游出來再上升，不穿過屋頂（規格 3 階段 2）', wild(() => {
  let n = 0;
  for (const way of [1, -1]) for (let seed = 501; seed <= 560; seed++) for (let z = 1; z <= 2; z++) {
    const L = landmark(seed, z * way); if (!L || !['cave', 'reef', 'wreck'].includes(L.type)) continue;
    const g = driftGame(0, way, seed), c = g.coach; g.ph = PH.BOTTOM; g.tl = 0.01; me(g).lock = 0; c.x = L.x + (L.type === 'reef' ? o(90) : L.w / 2); c.y = L.y - o(L.type === 'wreck' ? 15 : 10);
    if (coachInRock(g) || !solidAt(seed, c.x, c.y - o(20), R.COACH_HW, R.COACH_HH)) continue;
    n++; const t0 = g.time; while (g.ph < PH.STOP && g.time < t0 + 60) { beside(g, me(g)); stepGame(g, DT); g.ev = []; assert.ok(!coachInRock(g), `種子 ${seed} 的 ${L.type} 往 ${way}`); }
    assert.equal(g.ph, PH.STOP, `種子 ${seed} 的 ${L.type} 往 ${way}：${c.x - L.x} ${c.y}`);
  }
  assert.ok(n >= 30, String(n));
}));
test('放流：掉的蛙鞋、配重帶在水裡往下沉的時候被流帶著走，沉到海底就停住不再動；沒有海流的局直直沉（規格 3a「放流」）', wild(() => {
  for (const [fin, belt] of [[true, false], [false, true]]) for (const kn of [0, 0.5, 1]) for (const way of [1, -1]) for (const seed of [507, 521, 533]) {
    const g = newGearGame(fin, belt, [{ id: 'P0', name: 'p', ci: 0 }], seed, false, way); g.noSpawn = true; g.current = Math.round(kn * KNOT) * way || undefined;
    const gear = () => (fin ? g.fin : g.belt)!, rule = fin ? R.LOST_FIN : R.LOST_BELT, why = `${fin ? '蛙鞋' : '配重帶'} ${kn} 節 往 ${way} 種子 ${seed}`;
    while (gear().at === undefined && g.time < 20) { stepGame(g, DT); g.ev = []; }
    const x0 = gear().x; let landed = -1, xl = 0;
    while (g.time < gear().at! + 40) {
      const { y } = gear(); beside(g, me(g)); me(g).y = 0; stepGame(g, DT); g.ev = [];   // 人留在水面，不去撿
      assert.ok(!solidAt(seed, gear().x, gear().y, rule.hw, rule.hh - 1), why + '：不會進石頭');
      if (landed < 0 && gear().y === y) { landed = g.time; xl = gear().x; }
      if (landed >= 0) assert.deepEqual([gear().x, gear().y], [xl, y], why + '：沉到底就不動了');
    }
    assert.ok(landed > 0, why + '：沉到底了');
    if (!kn) assert.equal(xl, x0, why + '：沒有海流直直沉'); else assert.ok((xl - x0) * way > 0.3 * kn * KNOT * (landed - gear().at!) * 0.5, why + `：被帶了 ${Math.round((xl - x0) * way)} 像素`);
  }
}));
test('放流：斷線的人一路跟在教練旁邊，教練停下來也不會被沖走；被拖著的整串跟著教練漂；途中才來的人跳在教練正上方，一樣快會合（規格 3、3a「放流」、6）', wild(() => {
  for (const way of [1, -1]) for (const kn of [0.5, 1]) for (const seed of [507, 521, 533]) {
    const g = driftGame(kn, way, seed, 3), [a, b, on] = [...g.divers.values()], why = `種子 ${seed}、${kn} 節`; let lone = 0, worst = 0;
    while (!g.over) { beside(g, on); if (g.ph === PH.BOTTOM && !a.off) { setOff(g, a, true); setOff(g, b, true); } stepGame(g, DT); g.ev = []; if (a.off) { lone = Math.max(coachDist(g.coach, a), coachDist(g.coach, b)) > 5 * R.PXM ? lone + 1 : 0; worst = Math.max(worst, lone); } }
    assert.ok(worst < 6 * 30, `${why}：落單 ${(worst / 30).toFixed(1)} 秒`); assert.ok(coachDist(g.coach, a) < R.PXM * 2);
    for (const at of [20, 100, 185]) {
      const h = driftGame(kn, way, seed), p = me(h); while (h.time < at) { beside(h, p); stepGame(h, DT); h.ev = []; }
      joinLate(h, 'Z'); const z = h.divers.get('Z')!; let landed = -1;
      while (z.late && h.time < at + 30) { beside(h, p); stepGame(h, DT); h.ev = []; if (landed < 0 && z.lock <= 0) landed = Math.abs(z.x - h.coach.x); }
      assert.ok(landed >= 0 && landed < 2 * R.PXM, `${why}：落水的地方離教練 ${(landed / R.PXM).toFixed(1)} 公尺`); assert.ok(!z.late && h.time - at < 14, `${why}：${(h.time - at).toFixed(1)} 秒會合`); run(h, 6); assert.equal(h.boat, undefined, '船開走了');
    }
  }
  const g = driftGame(1, 1, 507, 2), [a, b] = [...g.divers.values()]; while (g.ph === PH.ENTRY) stepGame(g, DT); b.x = g.coach.x - (R.CHECK_FAR_M + 5) * R.PXM; b.y = a.y = o(60); a.x = g.coach.x;
  let towed = 0; for (let i = 0; i < 60 * 30 && !(towed && !g.coach.round); i++) { stepGame(g, DT); g.ev = []; if (a.tow) { towed++; if (towed > 30) assert.ok(coachDist(g.coach, a) < 3 * R.PXM, '拖著的跟著教練'); } }
  assert.ok(towed > 30 && !g.coach.round && coachDist(g.coach, b) < 3 * R.PXM, String(towed));
}));
test('放流：斷線的人被教練甩在下游、1 節的流逆不過去的時候，停在原地等，位置不會壞掉；離遠了就開水推追回來（規格 3a「放流」）', () => {
  for (const [m, back] of [[5, false], [30, true]] as const) {
    const g = mk(2), d = me(g), other = g.divers.get('P1')!; g.current = FULL; g.coach.x = o(-900); g.coach.y = S / 2; other.x = g.coach.x; other.y = g.coach.y; g.ph = PH.BOTTOM;
    setOff(g, d, true); d.x = g.coach.x + m * R.PXM; d.y = g.coach.y + R.COACH_BODY.towY; const hold = [g.coach.x, g.coach.y], x = d.x;
    for (let i = 0; i < 30; i++) { [g.coach.x, g.coach.y] = hold; stepFollow(g, DT); assert.ok(Number.isFinite(d.x) && Number.isFinite(d.y)); }
    assert.ok(back ? d.x < x - 100 : d.x === x, `${m} 公尺：${(d.x - x).toFixed(1)}`);
  }
});
test('放流：有人離太遠，教練照樣追得到、不會一直追下去：不動漂著的、往上游逃的、往下游逃的、躲在礁棚底下出不來的（規格 6）', wild(() => {
  for (const way of [1, -1]) for (const kn of [0.5, 1]) for (const seed of [507, 521, 533]) for (const flee of [0, way, -way]) {
    const g = driftGame(kn, way, seed), d = me(g); while (g.ph === PH.ENTRY) { beside(g, d); stepGame(g, DT); }
    d.x = g.coach.x - (flee || way) * (R.CHECK_FAR_M + 5) * R.PXM; d.y = o(150); d.inp = { dx: -flee, dy: 0, k: 0 }; const t0 = g.time;
    while (d.freed === undefined && g.time < t0 + 60) { stepGame(g, DT); g.ev = []; } assert.ok(d.freed !== undefined && !g.coach.round, `種子 ${seed}、${kn} 節、逃 ${flee}：${(g.time - t0).toFixed(0)} 秒還沒追到`);
  }
  let pockets = 0;
  for (let seed = 501; seed <= 580 && pockets < 6; seed++) for (const z of [-2, -3]) {
    const L = landmark(seed, z); if (L?.type !== 'reef') continue;
    const g = driftGame(1, -1, seed), d = me(g); g.ph = PH.BOTTOM; g.gt = 1e9; d.lock = 0; d.x = L.x + o(62); d.y = L.y - o(12); if (solidAt(seed, d.x, d.y, R.DIVER_HW, R.DIVER_HH)) continue;
    pockets++; g.coach.x = d.x - (R.CHECK_FAR_M + 5) * R.PXM; g.coach.y = o(150); const t0 = g.time; while (d.freed === undefined && g.time < t0 + 60) { stepGame(g, DT); g.ev = []; } assert.ok(d.freed !== undefined, `種子 ${seed}：礁棚底下的人抓不到`);
  }
  assert.ok(pockets >= 4, String(pockets));
}));
/* ---------- 放流：生物（規格 8.4「有海流的時候」） ---------- */
/** 一局停在海底、沒有自動生成的船潛。mps：真的每秒幾公尺（0 就是沒有海流）、往 way；人和教練都在 at，不擋到生物的在上面 */
function reefGame(mps: number, way: number, seed: number, at: number): Game {
  const g = mk(1, seed); g.current = mps ? Math.round(mps * R.TIME_SCALE * R.PXM) * way : undefined; g.way = way; g.time = 45;
  g.coach.x = me(g).x = at; g.coach.y = me(g).y = o(12);
  g.coach.hide = { x: at, y: o(12), in: true, until: 1e9 };
  return g;
}
const HALF_KN = 0.257, FULL_KN = 0.514;
/** 第 i 格是一叢珊瑚，左右 8 公尺都不是大地形的 [種子, 格]，找 n 個 */
function corals(n: number): [number, number][] {
  const out: [number, number][] = [];
  for (let seed = 1; out.length < n; seed++) for (let i = 8; i < 60; i++) if (feature(seed, i).k === 'coral' && [-2, -1, 0, 1, 2].every(k => feature(seed, i + k).k !== 'lm')) { out.push([seed, i]); break; }
  return out;
}
const FLOW = JSON.parse(readFileSync(new URL('../tools/flow/flow.json', import.meta.url), 'utf8')) as { key: string; act: string; share?: number; level: string | null; of?: string; basis: string; source: string[] }[];

test('有海流的時候會怎樣：200 種每一種都有一筆；會改變的都有來源，借來的都寫了借哪一種；程式用的跟資料一樣（規格 8.4「有海流的時候」、8.5）', () => {
  assert.deepEqual(FLOW.map(x => x.key).sort(), SPECIES.map(s => s.key).sort());
  for (const x of FLOW) {
    const s = SPECIES[SP[x.key]]; assert.equal(s.flow?.act ?? 'none', x.act, x.key); assert.equal(s.flow?.share, x.share, x.key); assert.ok(x.basis, x.key);
    if (x.act !== 'none') { assert.ok(x.source.length && x.level, `${x.key} 沒有來源`); assert.equal(x.level === 'species', !x.of, `${x.key} 要寫借哪一種`); }
  }
  const n = (act: string) => FLOW.filter(x => x.act === act).length;
  assert.deepEqual(['feed', 'face', 'against', 'lee', 'drift', 'none'].map(n), [10, 5, 6, 3, 4, 172], '規格寫的種數');
});

test('沒有寫 flow 的生物，有沒有海流都一模一樣：生成在哪、之後怎麼動、朝哪邊（規格 8.4「有海流的時候」）', () => {
  const trace = (mps: number) => withSeed(11, () => {
    const seed = 3, g = reefGame(mps, 1, seed, 30 * R.CELL); g.coach.y = me(g).y = o(12);
    for (let i = 20; i < 40; i++) spawnCell(g, i);
    g.cr = g.cr.filter(c => !SPECIES[c.sp].flow && !SPECIES[c.sp].prey && !SPECIES[c.sp].client && !SPECIES[c.sp].ride);   // 會去找別的生物的（獵食、清潔站）看的是那些生物在哪，不算
    for (const key of ['jack', 'btip', 'grouper', 'turtle']) addCreature(g, key, 30 * R.CELL + o(60), o(150));
    const out: unknown[] = [];
    run(g, 8, () => { me(g).x = g.coach.x = 30 * R.CELL; me(g).y = o(12); });
    for (const c of g.cr) out.push([SPECIES[c.sp].key, c.x, c.y, c.st, facing(c)]);
    return out;
  });
  const still = trace(0); assert.ok(still.length > 40, `只有 ${still.length} 隻`);
  assert.deepEqual(trace(FULL_KN), still);
});

test('吃浮游生物的（feed）：0.5 節時整群的中心在自己那叢珊瑚的迎流邊緣外面、1 公尺內，全部面向水流；流換邊牠們就換邊；流到每秒 1 公尺才躲到流慢的地方（規格 8.4「有海流的時候」）', () => {
  for (const key of ['purpleanthias', 'anthias', 'pyramid']) for (const way of [1, -1]) for (const [seed, i] of corals(4)) {
    const F = feature(seed, i), x0 = F.x + 4.5 * R.OLD_PX, y0 = F.gy - F.hgt - o(12), why = `${key}、種子 ${seed}、往 ${way}`;
    const live = (mps: number) => { const g = reefGame(mps, way, seed, x0); g.noSpawn = true; for (let k = 0; !g.cr.length && k < 999; k++) school0(g, key, x0, y0); let sum = 0, n = 0, up = 0; run(g, 10, j => { me(g).x = x0; if (j < 90) return; for (const c of g.cr) { sum += c.x; n++; if (facing(c) === -way) up++; } }); return { g, x: sum / n, up: up / n }; };
    const calm = live(0), flows = live(HALF_KN), h = flows.g.cr[0].home!;
    assert.ok(Math.abs(calm.g.cr[0].home!.x - x0) < 1, why);
    const edge = h.x + way * R.FISH_FLOW.edge;   // 邊緣最多在家的下游 1 公尺
    assert.ok(coralAt(seed, Math.min(h.x, edge), Math.max(h.x, edge), F.gy - F.hgt, F.gy) || groundY(seed, edge) < groundY(seed, h.x), `${why}：家要緊貼在邊緣外面`);
    assert.ok(!coralAt(seed, h.x, h.x, y0, S), `${why}：家在珊瑚外面`);
    assert.ok((flows.x - calm.x) * -way > 0.4 * R.PXM, `${why}：中心要往上游移，移了 ${(calm.x - flows.x) * way}`);
    assert.ok(flows.up > 0.99, `${why}：面向水流 ${flows.up}`); assert.ok(calm.up < 0.8, why);
    const strong = live(1.6), at = strong.g.cr[0].home!, left = (x: number, y: number) => Math.abs(currentAt(seed, strong.g.current, x, y) / strong.g.current!);
    if (left(x0, y0) * 1.6 > 1.05) assert.ok(left(at.x, at.y) < 0.75 && left(at.x, at.y) < left(x0, y0), `${why}：躲的地方剩 ${left(at.x, at.y)}`);
  }
});

test('定點的吃浮游生物的（圓雀鯛、紅牙鱗魨、擬刺尾鯛）也搬到迎流側，每一隻散開；被嚇到照逃的方向，平靜後再面向水流（規格 8.4「有海流的時候」）', () => {
  for (const key of ['domino', 'humbug', 'rtooth', 'bluetang', 'sergeant']) for (const [seed, i] of corals(3)) {
    const F = feature(seed, i), x0 = F.x + 4.5 * R.OLD_PX, g = reefGame(HALF_KN, 1, seed, x0);
    const all = Array.from({ length: 6 }, () => addCreature(g, key, x0, F.gy - F.hgt - o(8), { home: { x: x0, y: F.gy - F.hgt - o(8), r: 0 } }));
    assert.ok(all.every(c => c.x < x0 - 1 && c.head === -1 && facing(c) === -1 && !solidAt(seed, c.x, c.y, Math.min(c.hw, R.BODY_CAP.hw), Math.min(c.hh, R.BODY_CAP.hh))), `${key} ${seed}`);
    assert.ok(new Set(all.map(c => Math.round(c.x))).size >= 4, `${key} 疊在一起`);
    startFlee(g, all[0], 1, o(40)); assert.equal(facing(all[0]), 1); run(g, 12); assert.equal(facing(all[0]), -1, key);
  }
});

test('待在原地、面向水流的（face）：位置跟沒有海流時一樣，頭朝上游；花園鰻流越強露越短，每秒 32.5 公分以上縮回洞裡（規格 8.4「有海流的時候」）', () => {
  const x = -o(200);
  for (const key of ['firegoby', 'zebra', 'nurse', 'flounder']) for (const way of [1, -1]) {
    const put = (mps: number) => { const g = reefGame(mps, way, 7, x), c = addCreature(g, key, x, S - o(6)); me(g).x = g.coach.x = x + o(100); run(g, 3); return c; };
    const a = put(0), b = put(FULL_KN); assert.deepEqual([b.x, b.y], [a.x, a.y], key); assert.equal(facing(a), 0); assert.equal(facing(b), -way, key);
  }
  const eel = (mps: number) => { const g = reefGame(mps, 1, 7, x), c = addCreature(g, 'geel', x, S - o(4)); me(g).x = g.coach.x = x + o(150); run(g, 1); return c; };
  const y = eel(0).y, half = eel(HALF_KN), full = eel(FULL_KN);
  assert.equal(half.y - y, R.ART_CELL); assert.equal(full.y - y, 3 * R.ART_CELL); assert.equal(facing(half), -1); assert.equal(half.st, 'idle');
  assert.equal(eel(0.8).st, 'hide'); assert.equal(eelLow(7, 0.8 * R.TIME_SCALE * R.PXM, x, full.hh), -1);
});

test('頂著流游的（against）：鯊魚、蝠鱝往上游，金梭魚、梅鯛整群朝上游前進；往哪邊流都一樣（規格 8.4「有海流的時候」）', () => {
  for (const way of [1, -1]) {
    for (const key of ['grey', 'manta', 'n42_oceanicmanta']) for (const vx of [o(-20), o(20)]) {
      const x = -o(400), g = reefGame(HALF_KN, way, 7, x), c = addCreature(g, key, x, o(150), { cruise: { vx, amp: 0, wf: 1, by: o(150) }, vx, pcd: 1e9 }); run(g, 2);
      assert.equal(facing(c), -way, key); assert.ok(Math.abs((c.x - x) / 2 + way * o(20)) < o(1), `${key}：對海床的速度不加海流，走了 ${c.x - x}`);
    }
    for (const key of ['cuda', 'fusilier', 'mobula']) {
      const x = -o(400), g = reefGame(HALF_KN, way, 7, x); g.time = 0; for (let k = 0; !g.cr.length && k < 999; k++) school0(g, key, x, o(200), 20);
      const mean = () => g.cr.reduce((s, c) => s + c.x, 0) / g.cr.length, x0 = mean(); let up = 0, n = 0;
      run(g, 12, j => { if (j > 150) for (const c of g.cr) { n++; if (facing(c) === -way) up++; } });
      assert.ok(up / n > 0.95, `${key} 往 ${way}：${up / n}`); assert.ok((mean() - x0) * -way > o(20), key);
    }
  }
});

test('躲流的（lee）：照量到的比例，抽中的貼著底、待在流慢的地方，其他的不變（規格 8.4「有海流的時候」）', () => {
  for (const [key, share] of [['bluedevil', 0.324], ['farmer', 0.462], ['cleaner', 0.28]] as const) {
    let hid = 0, all = 0, sum = 0;
    for (const [seed, i] of corals(40)) {
      const F = feature(seed, i), x = F.x + o(8), y = F.gy - F.hgt - o(4), g = reefGame(HALF_KN, 1, seed, x);
      for (let k = 0; k < 25; k++) {
        g.cr = []; const c = addCreature(g, key, x, y, { home: { x, y, r: 0 } }); all++;
        if (c.x === x && c.y === y) continue;
        const left = currentAt(seed, g.current, c.x, c.y) / g.current!; hid++; sum += left;
        assert.ok(Math.abs(c.x - x) <= R.HOME_R && left < currentAt(seed, g.current, x, y) / g.current! + 1e-9 && !solidAt(seed, c.x, c.y, c.hw, c.hh), `${key} ${seed} 剩 ${left}`);
      }
    }
    const [seed, i] = corals(1)[0], g = reefGame(HALF_KN, 1, seed, feature(seed, i).x), x = feature(seed, i).x + o(8), y = feature(seed, i).gy - o(20), pack = Array.from({ length: 12 }, () => addCreature(g, key, x, y, { home: { x, y, r: 0 } })).filter(c => c.x !== x);
    assert.equal(new Set(pack.map(c => c.x)).size, pack.length, `${key} 疊在同一個地方`);
    assert.ok(Math.abs(hid / all - share) < 0.05, `${key}：${hid / all}`); assert.ok(sum / hid < 0.5, `${key} 躲的地方平均剩 ${sum / hid}`);
  }
});

test('跟著水漂的（drift）：水母的速度就是自己的動作加上那個位置的流，貼著海底比較慢；沒有海流就只有自己的動作（規格 8.4「有海流的時候」）', () => {
  const x = -o(400);
  for (const key of ['jelly', 'i3_chironex', 'i3_physalia', 'i3_mastigias']) for (const way of [1, -1]) for (const y of [o(60), S - o(8)]) {
    const go = (mps: number) => withSeed(3, () => { const g = reefGame(mps, way, 7, x), home = { x, y, r: 0 }, c = addCreature(g, key, x, y, SPECIES[SP[key]].move === 'cruise' ? { cruise: { vx: o(-2), amp: 0, wf: 1, by: y } } : { home }); run(g, 2); return [c.x, currentAt(7, g.current, x, y)]; });
    const [still] = go(0), [moved, v] = go(HALF_KN);
    assert.ok(Math.sign(v) === way && Math.abs((moved - still) / 2 - v) < Math.abs(v) * 0.03 + 0.5, `${key} 往 ${way}、深 ${y}：多漂 ${(moved - still) / 2}，流 ${v}`);
  }
});

test('有海流的局，水母照水生成：第一眼的數量跟平常一樣，一路漂下去也不會越積越多（規格 8.3「有海流的局，水母照水生成」）', () => {
  const drifter = (c: Creature) => SPECIES[c.sp].flow?.act === 'drift', count = (mps: number, secs: number) => {
    let n = 0; for (let k = 0; k < 40; k++) withSeed(k + 1, () => { const g = reefGame(mps, 1, 100 + k, o(400)); g.time = 0; g.noSpawn = false; me(g).lock = 0;
      const each = () => { me(g).x = g.coach.x; me(g).y = g.coach.y; g.cr = g.cr.filter(drifter); };
      each(); run(g, 1 / 30, each); if (secs) { g.coach.hide = undefined; for (let j = 0; j < secs * 30; j++) { g.coach.x += (g.current ?? 0) / 30; g.time += 0; each(); stepGame(g, DT); } } n += g.cr.filter(drifter).length; });
    return n / 40;
  };
  const calm = count(0, 0), start = count(FULL_KN, 0), later = count(FULL_KN, 15);
  assert.ok(calm > 1 && Math.abs(start - calm) < 0.6, `平常 ${calm}、有海流 ${start}`); assert.ok(later < start + 1, `漂了 15 秒變 ${later}（一開始 ${start}）`);
});

test('放流的局安全停留：被飼料引來的跟著教練那裡的水漂，照樣圍在教練身邊；停留結束就留在那裡（規格 3a「放流」）', () => {
  const near = (mps: number) => withSeed(5, () => {
    const seed = 7, g = reefGame(mps, 1, seed, 0); g.ph = PH.STOP; g.pt = 1e9; g.coach.hide = undefined; g.coach.y = me(g).y = R.STOP_DEPTH; feedArrivals(g); const all = g.cr.slice(); assert.ok(all.every(c => c.bait));
    const x0 = g.coach.x, out: number[] = []; run(g, 15, j => { me(g).x = g.coach.x; if (j > 300) for (const c of all) if (!SPECIES[c.sp].prey) out.push(Math.abs(c.x - g.coach.x)); });
    const far = Math.abs(g.coach.x - x0); g.ph = PH.BOAT; g.pt = 1e9; const was = all.map(c => c.home?.x); run(g, 1); assert.deepEqual(all.map(c => c.home?.x).slice(0, 10).map((x, k) => Math.abs(x! - was[k]!) < o(30)), Array(10).fill(true));
    return { mid: out.sort((a, b) => a - b)[out.length >> 1], far };
  });
  const calm = near(0), flows = near(FULL_KN);
  assert.ok(flows.far > 14 * 300, `教練漂了 ${flows.far}`); assert.ok(flows.mid < calm.mid + o(15), `平常離教練 ${calm.mid}、放流 ${flows.mid}`);
});

test('有海流的時候，水裡的小點跟著那個位置的流走，平均多密跟平常差不多，不會積在流慢的地方（規格 2）', async () => {
  const { stepDrift } = await import('../dist/js/client/drift.js' + V) as typeof import('../src/client/drift.js');
  const C = R.ART_CELL, w = 667, h = 375, seed = 7, L = [1, 2, 3, 4, 5, 6].map(z => landmark(seed, z)).find(L => L?.type === 'rocks' || L?.type === 'wreck')!, cx = Math.floor(L.x / C), cy = Math.floor(S / C) - h + 20;
  let list = stepDrift([], seed, 300, cx, cy, w, h, 0); const n = list.length; assert.ok(n > 200 && n < 400, String(n));
  for (let i = 0; i < 300; i++) list = stepDrift(list, seed, 300, cx + i, cy, w, h, 1 / 60);
  assert.equal(list.length, n); for (const p of list) assert.ok(p.x >= cx + 299 - 21 && p.x <= cx + 299 + w + 21 && p.age < p.life);
  const p = list[0]; Object.assign(p, { x: cx + 320, y: Math.floor(o(60) / C), age: 0, life: 4 }); const x = p.x; stepDrift(list, seed, 300, cx + 299, cy - 200, w, h, 0.1); assert.ok(Math.abs((p.x - x) * C - 30) < 0.01); assert.equal(p.v, 300);
});
test('不是生物的東西：配重帶、潛伴的蛙鞋、海底垃圾，不在物種清單裡，金額 0，連線用的代號不能變；配重帶的圖跟碰撞的大小一樣（規格 10）', async () => {
  assert.deepEqual(ITEMS.map(it => [it.no, it.name, it.fine]), [[-1, '配重帶', 0], [0, '潛伴的蛙鞋', 0], ...['塑膠袋', '寶特瓶', '釣魚線', '鉛錘', '假餌', '廢棄漁網', '瓶蓋', '鐵鋁罐', '繩索', '便當盒和免洗餐具'].map((name, i) => [-2 - i, name, 0])]); assert.deepEqual([dexNum(7), dexNum(200)], ['007', '200']);
  assert.equal(new Set(ITEMS.map(it => it.key)).size, ITEMS.length);
  for (const it of ITEMS) { assert.equal(SP[it.key], undefined); assert.ok(!SPECIES.some(s => s.name === it.name)); }
  const { DIVER_ART: D } = await import('../dist/js/client/diverart.js' + V) as typeof import('../src/client/diverart.js');
  assert.deepEqual([D.belt.rows[0].length, D.belt.rows.length].map(v => v * R.ART_CELL / 2), [R.LOST_BELT.hw, R.LOST_BELT.hh]);
});
/* ---------- 海底垃圾（規格 9「海底垃圾」） ---------- */
/** 種子 seed 這一局，第一件符合 ok 的垃圾（在有地形的那一邊） */
const findLitter = (ok: (l: Litter) => boolean, from = 1): { seed: number; l: Litter } => {
  for (let seed = from; seed < from + 5000; seed++) { const l = litterIn(seed, o(200), o(2400)).find(ok); if (l) return { seed, l }; }
  throw new Error('找不到');
};
/** 一局已經在海底、教練停著不動，第一個人停在 l 上面 5 公尺 */
function atLitter(seed: number, l: Litter, n = 1): Game {
  const g = mk(n, seed); g.fin = g.belt = undefined; let i = 0;
  for (const d of g.divers.values()) { d.x = l.x - i * 300; d.y = l.y - 5 * R.PXM; i++; }
  return g;
}
test('海底垃圾：同一個種子每次都一樣，跟先問哪一格、教練往哪邊帶、白天晚上無關；換種子就不一樣（規格 9）', () => {
  const rows = (seed: number, back = false): string[] => { const out: string[] = []; for (let k = 0; k < 300; k++) { const id = back ? 299 - k : k, l = litterAt(seed, id); if (l) out.push([l.id, l.item.key, l.x, l.y, l.flip].join()); } return back ? out.reverse() : out; };
  const seeds = [7, 8, 9, -7, -8, -9], first = seeds.map(s => rows(s));
  assert.deepEqual(seeds.map(s => rows(s, true)), first); assert.equal(new Set(first.map(r => r.join('|'))).size, seeds.length);
  const next = () => withSeed(3, () => { litterIn(4321, 0, 9000); return Math.random(); }); assert.equal(next(), withSeed(3, () => Math.random()), '不動共用的亂數');
});
test('海底垃圾：不在石頭裡、不露出水面、放在該放的地方；每一件都有地方可以碰得到，不會卡住也不會碰到珊瑚；下水點那一塊沒有（規格 9）', () => {
  let n = 0; const snagged = { yes: 0, all: 0 };
  for (let k = 1; k <= 400; k++) for (const sign of [1, -1]) {
    const seed = sign * k * 977;
    for (const l of litterIn(seed, 0, o(3000))) {
      n++; const at = `種子 ${seed}：${l.item.name} ${Math.round(l.x)}`, reef = gh(seed, l.x) > 0;
      assert.ok(reef === (l.item.on !== 'sand') || l.item.snags, at + '（纏在珊瑚上的可以是沙地上的珊瑚）'); assert.ok(l.y - l.hh > 0 && sandY(seed, l.x) > R.SHORE_MIN, at + ' 太淺'); assert.ok(sign < 0 || l.x >= R.CELL, at + ' 在下水點');
      assert.ok(l.y + l.hh <= sandY(seed, l.x) + 1, at + ' 埋在沙裡'); if (l.item.tangles) continue;
      assert.ok(!solidAt(seed, l.x, l.y - l.hh * 0.05, Math.max(l.hw * 0.6, 7), l.hh * 0.9), at + ' 在石頭裡');
      if (l.item.snags) { snagged.all++; if (l.y + l.hh < groundY(seed, l.x) - 1) snagged.yes++; }
      let ok = false;   // 一格一格找：潛水員停在哪裡碰得到
      for (let dx = -60; dx <= 60 && !ok; dx += 5) for (let dy = -70; dy <= 40 && !ok; dy += 2) {
        const x = l.x + dx, y = l.y + dy;
        ok = touches(x, y, l) && y <= sandY(seed, x) - R.DIVER_FLOOR && !solidAt(seed, x, y, R.DIVER_HW, R.DIVER_HH) && !coralAt(seed, x - R.DIVER_HW + R.TOUCH_PAD, x + R.DIVER_HW - R.TOUCH_PAD, y - R.DIVER_HH + R.TOUCH_PAD, y + R.DIVER_HH - R.TOUCH_PAD);
      }
      assert.ok(ok, at + ' 碰不到');
    }
  }
  assert.ok(n > 5000, String(n)); assert.ok(snagged.yes / snagged.all > 0.3, '釣魚線常常纏在珊瑚上：' + JSON.stringify(snagged));
});
test('海底垃圾：在岩拱、飛機、礁棚底下和旁邊的，都有路可以從上面游過去撿（規格 9）', () => {
  const G = 6; let n = 0;
  for (let k = 1; k <= 100; k++) for (const sign of [1, -1]) {
    const seed = sign * k * 977, free = (x: number, y: number): boolean => y <= sandY(seed, x) - R.DIVER_FLOOR && !solidAt(seed, x, y, R.DIVER_HW, R.DIVER_HH);
    for (const l of litterIn(seed, 0, o(3000))) {
      const L = landmark(seed, Math.floor(l.x / ZONE)); if (l.item.on !== 'sand' || !L || l.x < L.x - 100 || l.x > L.x + L.w + 100) continue;
      const seen = new Set<string>(), todo: [number, number][] = [], visit = (x: number, y: number): void => { const at = x + ',' + y; if (!seen.has(at) && free(x, y)) { seen.add(at); todo.push([x, y]); } }; let out = false; n++;
      for (let dx = -60; dx <= 60; dx += G) for (let dy = -60; dy <= 30; dy += 2) if (touches(l.x + dx, l.y + dy, l)) visit(l.x + dx, l.y + dy);   // 從碰得到它的地方往外找，先往上
      while (todo.length && !out) { const [x, y] = todo.pop()!; if (y < floorY(seed) - o(96)) out = true; else for (const [a, b] of [[0, G], [G, 0], [-G, 0], [0, -G]]) visit(x + a, y + b); }
      assert.ok(out, `種子 ${seed}：${L.type} 的${l.item.name} ${Math.round(l.x - L.x)}`);
    }
  }
  assert.ok(n > 300, String(n));
});
test('海底垃圾有多少：一局 44 格平均跟真實回報一樣（差一成以內），每一局差很多；十樣的比例照真實回報（規格 9）', () => {
  assert.equal(R.LITTER.perMinute.length, 33); assert.ok(Math.abs(LITTER_ITEMS.reduce((a, it) => a + it.share, 0) - 1) < 0.002);
  const real = R.LITTER.perMinute.reduce((a, b) => a + b) / 33 * 36; assert.ok(Math.abs(real - 5.67) < 0.01, `真實回報平均一個人一潛 ${real}`);
  for (const sign of [1, -1]) {
    const from = sign > 0 ? 2 * R.CELL : R.SHORE_SLOPE + R.CELL, many: number[] = [], kinds: Record<string, number> = {}; let want = 0;
    for (let k = 1; k <= 6000; k++) { const seed = sign * k * 11; want += perSlot(seed) * R.LITTER.slots * R.CELLS_PER_DIVE; const got = litterIn(seed, from, from + R.CELLS_PER_DIVE * R.CELL); many.push(got.length); for (const l of got) kinds[l.item.key] = (kinds[l.item.key] ?? 0) + 1; }
    const total = many.reduce((a, b) => a + b), mean = total / many.length; many.sort((a, b) => a - b);
    assert.ok(Math.abs(want / many.length / real - 1) < 0.06, '抽到的平均'); const nets = sign > 0 ? 0 : LITTER_ITEMS.filter(it => it.tangles).reduce((a, it) => a + it.share, 0);   // 岸潛沒有漁網（規格 9「廢棄漁網」）：少掉它那一份，其他九樣照舊
    assert.ok(Math.abs(mean / (want / many.length * (1 - nets)) - 1) < 0.1, `${sign > 0 ? '船潛' : '岸潛'}平均 ${mean.toFixed(2)} 件`);
    assert.ok(many[1500] <= 2 && many[4500] >= 5 && many[5999] > 35, `有的乾淨、有的很髒：${many[1500]} ${many[4500]} ${many[5999]}`);
    for (const it of LITTER_ITEMS) { const share = nets && it.tangles ? 0 : it.share / (1 - nets), got = (kinds[it.key] ?? 0) / total; assert.ok(Math.abs(got - share) < 0.05, `${it.name} ${got.toFixed(3)} 應為 ${share.toFixed(3)}`); }
  }
});
test('撿海底垃圾：伸手摸到才撿起來，只是游過去碰到不算；進自己的圖鑑，跳出 +0；教練正看著也不罰、不僵住；每一樣都撿得到（規格 9）', () => {
  for (const it of LITTER_ITEMS) {
    const { seed, l } = findLitter(l => l.item === it), g = atLitter(seed, l, 2), d = me(g), buddy = g.divers.get('P1')!; g.ev = [];
    g.coach.x = l.x - 5 * R.PXM; g.coach.y = l.y - 5 * R.PXM; g.coach.st = 2; g.coach.dir = -1; g.coach.timer = 1e9; grabHere(g, d); assert.equal(g.picked.size, 0, '還沒摸到');
    d.x = l.x; d.y = l.y - l.hh; stepDiver(g, d, DT); assert.equal(g.picked.size, 0, '只是碰到'); d.score = d.stun = d.cc = 0; d.cc = 1; withRandom(0.99, () => grabHere(g, d));   // 漁網：這一次沒有被纏住
    assert.ok(g.picked.has(l.id) && d.dex.has(it.key), it.name); assert.ok(!buddy.dex.has(it.key), '別人的圖鑑沒有');
    const e = g.ev.filter(e => e[6] === l.id); assert.equal(e.length, 1); assert.deepEqual([e[0][0], e[0][1], e[0][4], e[0][5]], ['i', 'P0', 0, it.no]);
    assert.deepEqual([d.score, d.stun, d.log.nCaught, d.log.nTouch, d.log.follow], [0, 0, 0, 0, 0]); assert.deepEqual(d.log.touched, {});
    assert.ok(results(g, []).find(r => r.id === 'P0')!.dex.includes(it.key), '結算帶著');
  }
  const { seed, l } = findLitter(l => l.item.key === 'litterpet'), g = atLitter(seed, l), d = me(g);   // 真的游下去撿，教練全程看著
  g.coach.y = l.y - 4 * R.PXM; g.coach.st = 2; g.coach.dir = -1; g.coach.timer = 1e9; g.coach.x = l.x - 4 * R.PXM;
  const t = swimUntil(g, d, () => l, () => g.picked.has(l.id), 10, true); assert.ok(t < 5, `${t} 秒`); assert.deepEqual([d.score, d.stun, d.log.nCaught], [0, 0, 0]);
});
test('廢棄漁網：只有白天船潛有；摸到 1/5 被纏住、4/5 直接撿；自己 20 秒掙脫，每多一個潛伴在旁邊多一倍、游開就變回來；掙脫後他和幫過的人都進圖鑑；被拖走、斷線就鬆開（規格 9「廢棄漁網」）', () => {
  assert.deepEqual([R.LITTER.net.chance, R.LITTER.net.free, R.LITTER.net.near], [1 / 5, 20, R.LOST_FIN.give], 'Ken 2026-12-30 訂的；要改的時候這條和規格 9 一起改');
  const nets = (seed: number, night = false) => litterIn(seed, 0, o(3000), night).filter(l => l.item.tangles).length; let day = 0;
  for (let seed = 1; seed <= 300; seed++) {
    day += nets(seed); assert.equal(nets(seed, true), 0, '夜潛沒有網'); assert.equal(nets(-seed), 0, '岸潛沒有網'); assert.equal(nets(-seed, true), 0, '岸潛夜潛沒有網');
    assert.equal(litterIn(seed, 0, o(3000), true).length, litterIn(seed, 0, o(3000)).length - nets(seed), '夜潛其他九樣照舊');
  }
  assert.ok(day > 20, String(day));
  const { seed, l } = findLitter(l => !!l.item.tangles), KEY = l.item.key;
  /** n 個人的局，P0 伸手摸到網，抽到 roll */
  const touchNet = (n: number, roll: number) => { const g = atLitter(seed, l, n), d = me(g); d.x = l.x; d.y = l.y - l.hh; g.ev = []; withRandom(roll, () => grabHere(g, d)); return { g, d, b: [...g.divers.values()].slice(1) }; };
  const run = (g: Game, d: Diver, secs: number) => { for (let t = 0; t < secs - 1e-9; t += DT) stepDiver(g, d, DT); };
  const got = (g: Game) => g.ev.filter(e => e[0] === 'i' && e[6] === l.id).map(e => e[1]).sort().join();
  { const { g, d } = touchNet(2, 0.2); assert.ok(!d.net && g.picked.has(l.id) && d.dex.has(KEY), '1/5 以外：直接撿起來'); assert.equal(got(g), 'P0'); }
  {   // 自己掙脫：20 秒，中間不能動、不能摸
    const { g, d, b } = touchNet(2, 0.19); assert.ok(d.net && !g.picked.has(l.id) && !d.dex.has(KEY), '被纏住了，還沒拿到');
    const x = d.x, y = d.y; d.inp = { dx: 1, dy: -1, k: 1 }; run(g, d, 19.5);
    assert.ok(d.net && d.net.help === 0); assert.deepEqual([d.x, d.y, d.rt, d.ch], [x, y, 0, 0], '不能動、不能摸');
    const snap = makeSnap(g); assert.equal(snap.d[0][5], 4); assert.equal(snap.tg!.length, 1); assert.deepEqual([snap.tg![0][0], snap.tg![0][2]], ['P0', 0]); assert.ok(Math.abs(snap.tg![0][1] - 19.5 / 20) < 0.02);
    withRandom(0.99, () => { b[0].x = l.x + 2 * l.hw; b[0].y = d.y; b[0].face = -1; grabHere(g, b[0]); }); assert.ok(!g.picked.has(l.id) && !b[0].dex.has(KEY), '纏著人的網，別人摸了沒有作用');
    b[0].x = l.x + 5000; d.inp = { dx: 0, dy: 0, k: 0 }; run(g, d, 0.6); assert.ok(!d.net && g.picked.has(l.id) && d.dex.has(KEY) && !b[0].dex.has(KEY)); assert.equal(got(g), 'P0'); assert.equal(makeSnap(g).tg, undefined);
  }
  {   // 一個潛伴幫 5 秒（兩倍速，等於 10 秒）就游開：剩下的 10 秒自己來；幫過的也拿到
    const { g, d, b } = touchNet(2, 0); b[0].x = d.x + R.LITTER.net.near - 1; b[0].y = d.y; run(g, d, 5); assert.equal(d.net!.help, 1); assert.ok(Math.abs(d.net!.done - 10) < 0.1);
    b[0].x = d.x + R.LITTER.net.near + 1; run(g, d, 9.5); assert.ok(d.net && (d.net.help as number) === 0, '游開就變回一倍'); run(g, d, 0.6);
    assert.ok(!d.net && d.dex.has(KEY) && b[0].dex.has(KEY), '幫到一半游開的也算'); assert.equal(got(g), 'P0,P1');
  }
  {   // 兩個潛伴：三倍速，約 6.7 秒；斷線的、自己也被纏住的不算幫忙
    const { g, d, b } = touchNet(4, 0); for (const q of b) { q.x = d.x + 10; q.y = d.y; } b[2].off = true; run(g, d, 6.5); assert.ok(d.net && d.net.help === 2); run(g, d, 0.3);
    assert.ok(!d.net); assert.equal(got(g), 'P0,P1,P2'); assert.ok(!b[2].dex.has(KEY));
  }
  for (const leave of [(d: Diver) => { d.off = true; }, (d: Diver) => { d.tow = true; }]) {   // 斷線、被教練拖走：網鬆開，網還在，沒有人拿到
    const { g, d } = touchNet(2, 0); run(g, d, 3); leave(d); stepDiver(g, d, DT); assert.ok(!d.net && !g.picked.has(l.id) && !d.dex.has(KEY)); assert.equal(got(g), '');
  }
});
test('摸海底垃圾跟摸生物一樣：手伸到的地方就撿得到，背後、伸不到的撿不到，不能隔著石頭；手摸到纏在珊瑚上的釣魚線，不會因為手碰到珊瑚被罰（規格 8.4、9）', () => {
  const { seed, l } = findLitter(l => l.item.key === 'litterpet' && !lmAt(1, l.x)), g = atLitter(seed, l), d = me(g), gap = R.DIVER_HW + l.hw + R.TOUCH_PAD;
  const tryAt = (x: number, face: number, rl: number): boolean => { g.picked.clear(); d.x = x; d.y = l.y - 5; d.face = face; d.rl = rl; d.rt = R.REACH_T - 0.2; stepDiver(g, d, DT); d.rt = 0; return g.picked.has(l.id); };
  if (!lineBlocked(seed, l.x - gap - R.REACH_MAX / 2, l.y - 5, l.x, l.y - l.hh)) {
    assert.ok(tryAt(l.x - gap - R.REACH_MAX / 2, 1, R.REACH_MAX), '蓄滿伸得到'); assert.ok(!tryAt(l.x - gap - R.REACH_MAX / 2, 1, R.REACH_MIN), '輕按伸不到'); assert.ok(!tryAt(l.x - gap - R.REACH_MAX / 2, -1, R.REACH_MAX), '背對著');
  }
  let snagged = 0, walls = 0;
  for (let k = 1; k <= 300; k++) for (const l of litterIn(k * 977, 0, o(3000))) {
    const seed = k * 977;
    if (l.item.tangles) continue;
    for (const f of [1, -1]) {   // 隔著石頭：身體沒貼著、手夠長，中間有實心的地方
      const x = l.x - f * (R.DIVER_HW + l.hw + R.TOUCH_PAD + 40), y = l.y, near = l.x - f * l.hw;
      if (solidAt(seed, x, y, R.DIVER_HW, R.DIVER_HH) || !lineBlocked(seed, x, y, near, y)) continue;
      const g = atLitter(seed, l), d = me(g); d.x = x; d.y = y; d.face = f; d.rl = R.REACH_MAX; d.rt = R.REACH_T - 0.2; stepDiver(g, d, DT); assert.ok(!g.picked.has(l.id), `種子 ${seed}：隔著石頭`); walls++;
    }
    if (l.item.snags && l.y + l.hh < groundY(seed, l.x) - 1) {
      for (let dy = -40; dy <= 0; dy += 2) for (const f of [1, -1]) {
        const g = atLitter(seed, l), d = me(g); d.x = l.x - f * (R.DIVER_HW + 5); d.y = l.y + dy; d.face = f;
        if (solidAt(seed, d.x, d.y, R.DIVER_HW, R.DIVER_HH) || coralAt(seed, d.x - R.DIVER_HW, d.x + R.DIVER_HW, d.y - R.DIVER_HH, d.y + R.DIVER_HH)) continue;
        d.rl = R.REACH_MIN; d.rt = R.REACH_T; for (let i = 0; i < 12; i++) stepDiver(g, d, DT);
        if (g.picked.has(l.id)) { snagged++; assert.equal(d.log.nCoral, 0, `種子 ${seed}：摸到釣魚線`); }
      }
    }
  }
  assert.ok(snagged > 20 && walls > 5, `${snagged} ${walls}`);
});
test('撿走的海底垃圾不會再回來，第二個人撿不到同一件；斷線、被拖著、正在入水、正要會合的人不會撿；晚來的、斷線回來的人第一個快照就知道哪些不見了（規格 1、9）', async () => {
  const { snapDelta, newMemo } = await import('../dist/js/sim/snapshot.js' + V) as typeof import('../src/sim/snapshot.js');
  const { seed, l } = findLitter(l => l.item.key === 'littercan'), g = atLitter(seed, l, 2), a = me(g), b = g.divers.get('P1')!;
  a.x = b.x = l.x; a.y = b.y = l.y - 10;
  for (const [set, undo] of [[() => setOff(g, a, true), () => setOff(g, a, false)], [() => { a.tow = true; }, () => { a.tow = false; }], [() => { a.lock = 1; }, () => { a.lock = 0; }], [() => { a.late = true; }, () => { a.late = false; }]]) { b.lock = 1; set(); grabHere(g, a); assert.ok(!g.picked.has(l.id)); undo(); }
  const base = makeSnap(g); assert.deepEqual(snapDelta(g, base, 'P1', newMemo()).l, [], '沒有人撿過也要送，客人才知道這個房主有垃圾');
  b.lock = 0; grabHere(g, a); grabHere(g, b); assert.ok(a.dex.has('littercan') && !b.dex.has('littercan'), '一件只有一個人撿得到'); g.ev = []; run(g, 5); assert.ok(!g.ev.some(e => e[6] === l.id));
  const memo = newMemo(), snaps = Array.from({ length: R.NET_KEY + 1 }, () => snapDelta(g, makeSnap(g), 'P1', memo)); assert.ok(snaps[0].l!.includes(l.id)); assert.ok(snaps.slice(1, R.NET_KEY).every(s => s.l === undefined), '不用每個快照都送'); assert.ok(snaps[R.NET_KEY].l!.includes(l.id));
  joinLate(g, 'L'); assert.ok(snapDelta(g, makeSnap(g), 'L', newMemo()).l!.includes(l.id)); assert.ok(snapFor(g, makeSnap(g), 'P0').l!.includes(l.id));
});
test('有海底垃圾、沒有人去撿的時候：教練的路線、海底時間、氣瓶跟沒有垃圾一樣（規格 9）', () => {
  for (const seed of [20, 33, -20]) {
    const play = (clean: boolean) => withSeed(5, () => {
      const was = R.LITTER.perMinute; litterAt(1, 0); if (clean) R.LITTER.perMinute = [0];   // 先問別的種子：算過的會記著
      try {
        const g = newGame([{ id: 'P0', name: 'p', ci: 0 }], seed, false), out: number[][] = []; g.noSpawn = true; g.fin = g.belt = undefined;
        for (let i = 0; i < 90 * 30; i++) { stepGame(g, DT); if (i % 30 === 0) out.push([g.coach.x, g.coach.y, g.coach.st, g.tl, g.air, g.pt, g.ph, me(g).x, me(g).y, me(g).score].map(v => Math.round(v * 100))); }
        return out;
      } finally { R.LITTER.perMinute = was; litterAt(1, 0); }
    });
    assert.deepEqual(play(false), play(true));
  }
});
test('海底垃圾的圖：海裡的大小跟資料一樣、最多 10 個顏色、都有圖鑑的大圖；只有漁網拿不到（規格 9、10）', async () => {
  const { LITTER_ART } = await import('../dist/js/client/litterart.js' + V) as typeof import('../src/client/litterart.js');
  assert.deepEqual(Object.keys(LITTER_ART), LITTER_ITEMS.map(it => it.key));
  for (const it of LITTER_ITEMS) { const a = LITTER_ART[it.key]; assert.deepEqual([a.rows[0].length, a.rows.length], it.size, it.name); assert.ok(Object.keys(a.pal).length <= 10); assert.ok(a.dex[0].length <= 32 && a.dex.length <= 22 && a.dex.length > a.rows.length / 2); assert.ok(it.size[0] * R.ART_CELL / 2 <= R.LITTER.widest); }
  assert.deepEqual(LITTER_ITEMS.filter(it => it.tangles).map(it => it.key), ['litternet'], '只有漁網會纏人');
});
test('被教練拖著的人臉朝實際移動的方向：教練掉頭、把整串往回推的時候也不倒退（規格第 2、6 節）', () => {
  let moved = 0, turns = 0;
  for (const [seed, night] of [[7, false], [33, false], [-21, true]] as const) {   // 船潛和岸潛：從海底帶隊到這一局結束，中間一直有人往兩邊游遠
    const g = newGame([0, 1, 2].map(i => ({ id: 'P' + i, name: 'p', ci: i })), seed, night), ds = [...g.divers.values()]; g.noSpawn = true;
    let dir = 0;
    for (let t = 0; t < 450 && !g.over; t += DT) {
      ds.forEach((d, i) => { if (!d.tow && d.lock <= 0) d.inp = { dx: g.time > 40 ? (i % 2 ? 1 : -1) : 0, dy: 0, k: 0 }; });
      const was = ds.map(d => ({ x: d.x, tow: d.tow }));
      stepGame(g, DT); g.ev.length = 0;
      ds.forEach((d, i) => { const v = d.x - was[i].x; if (d.tow && Math.abs(v) > 0.05) { moved++; assert.equal(d.face, Math.sign(v), `種子 ${seed} 第 ${t.toFixed(1)} 秒，第 ${i + 1} 個人被帶著往${v > 0 ? '右' : '左'}`); } });
      if (g.coach.tow?.length && g.coach.dir !== dir) { dir = g.coach.dir; turns++; }
    }
  }
  assert.ok(moved > 500 && turns > 5, `有量到被拖著移動 ${moved} 拍、教練掉頭 ${turns} 次`);
});

test('上水面的路線是連續函式：換氣和每一種跳法，位置、速度、姿勢在每一拍之間都沒有突然的變化；走完回到原本的深度（大型鯨噴完一輪潛下去）和游動（規格 8.4）', async () => {
  const { beginBreath, beginLeap, tripPose, tripAt } = await import('../dist/js/sim/surfacing.js' + V) as typeof import('../src/sim/surfacing.js');
  const { cruiseY } = await import('../dist/js/sim/patrol.js' + V) as typeof import('../src/sim/patrol.js');
  const cruiser = (g: Game, key: string, y0: number, vx0 = -10) => { const y = o(y0), vx = o(vx0); return addCreature(g, key, o(300), y, { cruise: { vx, amp: 0, wf: 0.3, by: y }, vx }); };   // 深度、速度是上一版的像素
  const cases: [string, (g: Game) => Creature][] = [   // [說明, 怎麼放、怎麼開始]
    // 大型鯨：只剩最後一次的，和還有兩次的（一趟接一趟，接起來的地方也要連續）
    ...[0, 2].flatMap(left => ([['humpback', 120], ['bluewhale', 60], ['sperm', 60]] as const).map(([key, y]): [string, (g: Game) => Creature] =>
      [`換氣 ${SPECIES[SP[key]].name} 還有 ${left} 次`, g => { const c = cruiser(g, key, y); c.left = left; beginBreath(g, c); return c; }])),
    ['換氣 虎鯨', g => { const c = addCreature(g, 'orca', o(300), o(40), { look: 0, vx: SPECIES[SP.orca].school!.speed, st: 'school' }); beginBreath(g, c); return c; }],
    ['換氣 長吻飛旋海豚', g => { const c = addCreature(g, 'dolphin', o(300), o(30), { look: 0, vx: SPECIES[SP.dolphin].school!.speed, st: 'school' }); beginBreath(g, c); return c; }],
    ['換氣 綠蠵龜', g => { const c = addCreature(g, 'turtle', o(-40), restY(g, sz('turtle'), o(-40)), { look: 0 }); beginBreath(g, c); return c; }],
    ['換氣 綠蠵龜 還有 2 口', g => { const c = addCreature(g, 'turtle', o(-40), restY(g, sz('turtle'), o(-40)), { look: 0, left: 2 }); beginBreath(g, c); return c; }],
    ['換氣 玳瑁 還有 2 口', g => { const c = addCreature(g, 'hawksbill', o(-40), restY(g, sz('hawksbill'), o(-40)), { look: 0, left: 2 }); beginBreath(g, c); return c; }],
    ['換氣 綠蠵龜被摸', g => { const c = addCreature(g, 'turtle', o(-40), restY(g, sz('turtle'), o(-40)), { look: 0 }); beginBreath(g, c, true, 1); return c; }],
    ['換氣 黃唇青斑海蛇', g => { const c = addCreature(g, 'snake', o(-60), cruiseY(g, sz('snake'), o(-60)), { look: 0 }); beginBreath(g, c); return c; }],
    ['換氣 鯨鯊', g => { const c = cruiser(g, 'whale', 40); beginBreath(g, c); return c; }],
    // 會跳的每一種、每一種落水方式都走一次；單獨巡游的從水面下 12.8 公尺、成群的從 3.2 公尺起跳
    ...SPECIES.filter(s => s.leap).flatMap(s => s.impact!.landings.map((L, i): [string, (g: Game) => Creature] => [`跳 ${s.name} ${L.entry}`, g => {
      const c = s.move === 'cruise' ? cruiser(g, s.key, 120, -12) : addCreature(g, s.key, o(300), o(30), { look: 0, vx: s.school!.speed, st: 'school' });
      beginLeap(g, c, i); return c;
    }])),
  ];
  for (const [name, start] of cases) {
    const g = mk(); g.seed = 0; const d = me(g); d.y = o(100);
    const c = start(g); assert.ok(c && c.trip, name + '：有開始'); const y0 = c.y, st0 = c.cruise ? 'cruise' : SPECIES[c.sp].school ? 'school' : 'idle';
    {   // 公式本身：每 0.001 秒取一點，相鄰兩點的位置、速度、姿勢都只差一點點（有斷點的話會差一大截）；頭尾接得上原本的游動
      const tr = { ...c.trip }, s = SPECIES[c.sp], T = tr.kind === 'breath' ? tr.tu + tr.hold + tr.td : tr.tw + tr.T + tr.ts, E = 0.001, gap = { 位置: 0, 速度: 0, 斜: 0, 翻: 0, 彎: 0 };
      const P = (t: number) => tripAt(tr, t), Q = (t: number) => tripPose(s, { ...tr, t });
      for (let t = 0; t + E <= T; t += E) {
        const a = P(t), b = P(t + E), p = Q(t), q = Q(t + E);
        gap.位置 = Math.max(gap.位置, Math.hypot(b[0] - a[0], b[1] - a[1])); gap.速度 = Math.max(gap.速度, Math.hypot(b[2] - a[2], b[3] - a[3]));
        gap.斜 = Math.max(gap.斜, Math.abs(q[0] - p[0])); gap.翻 = Math.max(gap.翻, Math.abs(q[1] - p[1])); gap.彎 = Math.max(gap.彎, Math.abs(q[2] - p[2]));
      }
      const g0 = JSON.stringify(gap, (k, v) => typeof v === 'number' ? +v.toFixed(4) : v);
      assert.ok(gap.位置 < o(0.3) && gap.速度 < o(0.6), name + '：位置、速度連續 ' + g0);
      assert.ok(gap.斜 < 0.02 && gap.翻 < 0.03 && gap.彎 < 0.02, name + '：姿勢連續 ' + g0);
      const a0 = P(0), a1 = P(T), p0 = Q(0), p1 = Q(T), near = (x: number, y: number, e: number) => Math.abs(x - y) < e;
      assert.ok(near(a0[1], c.y, 0.01) && near(a0[3], 0, 0.01) && near(a0[2], tr.v0, 0.01), name + '：出發時位置和速度跟原本一樣');
      assert.ok(near(a1[3], 0, 0.01) && near(a1[2], tr.v0, 0.01), name + '：結束時上下速度是 0、往前的速度跟原本一樣');
      for (const e of [p0, p1]) assert.ok(near(e[0], 0, 0.01) && near(e[1], 1, 0.01) && near(e[2], 0, 0.01), name + '：頭尾的姿勢是水平、正面、不彎 ' + e.map(v => v.toFixed(3)));
    }
    let px = c.x, py = c.y, pvx = null, pvy = null, pose: readonly number[] = [0, 1, 0], worst = { 位置: 0, 速度: 0, 斜: 0, 翻: 0, 彎: 0 }, top = 1e9, n = 0;
    while (c.trip && n++ < 30 * 90) {
      d.x = g.coach.x = c.x; const s = SPECIES[c.sp];
      stepGame(g, DT); g.ev.length = 0;
      const vx = (c.x - px) / DT, vy = (c.y - py) / DT, p = c.trip ? tripPose(s, c.trip) : [0, 1, 0];
      worst.位置 = Math.max(worst.位置, Math.hypot(c.x - px, c.y - py));
      if (pvx !== null) worst.速度 = Math.max(worst.速度, Math.hypot(vx - pvx, vy - pvy!));
      worst.斜 = Math.max(worst.斜, Math.abs(p[0] - pose[0])); worst.翻 = Math.max(worst.翻, Math.abs(p[1] - pose[1])); worst.彎 = Math.max(worst.彎, Math.abs(p[2] - pose[2]));
      px = c.x; py = c.y; pvx = vx; pvy = vy; pose = p; top = Math.min(top, c.y);
    }
    const w = JSON.stringify(worst, (k, v) => typeof v === 'number' ? +v.toFixed(2) : v);
    assert.ok(!c.trip, name + '：有走完');
    assert.ok(worst.位置 < o(8), name + '：一拍最多移動 ' + w);
    assert.ok(worst.速度 < o(16), name + '：速度一拍最多變 ' + w);           // 16 像素/秒 ÷ 1/30 秒 ＝ 加速度 480 像素/秒²；瞬間換速度會遠超過
    assert.ok(worst.斜 < 0.35 && worst.彎 < 0.12, name + '：角度一拍最多變 ' + w);
    assert.ok(worst.翻 < 0.55, name + '：翻面一拍最多變 ' + w);
    assert.equal(c.st, st0, name + '：回到原本的游動');
    const dive = name.startsWith('換氣') ? SPECIES[c.sp].bout?.dive : undefined, back = dive ? dive * R.PXM : y0;   // 連續噴的，最後一次潛到牠那一種的深度
    if (st0 !== 'idle') assert.ok(Math.abs(c.y - back) < o(3), name + '：回到該回的深度 ' + c.y.toFixed(1) + ' / ' + back);
    assert.ok(top < (name.startsWith('換氣') ? topOf(c) + o(0.5) : 0), name + '：有到水面' + (name.startsWith('換氣') ? '' : '以上') + ' ' + top.toFixed(1));
  }
});

test('落水的衝擊：衝量、水花的高和時間照公式算（規格 8.4「落水的衝擊」）', async () => {
  const { hitOf, splashOf } = await import('../dist/js/sim/impact.js' + V) as typeof import('../src/sim/impact.js');
  const near = (got: number, want: number, what: string) => assert.ok(Math.abs(got / want - 1) < 0.02, `${what}：算出 ${got}，應該約 ${want}`);
  // 手算的（公尺、秒、N·s）：[誰, 第幾種落水方式, 離水面最高, 水花高, 幾秒, 衝量]
  const cases: [string, number, number, number, number, number][] = [
    ['humpback', 0, 8.357, 4.178, 1.846, 169100],   // 頂端 0.63×16×sin56°；平均落下一半、U＝√(g×8.357)＝9.05、0.5×0.63×59300×9.05
    ['orca', 0, 3.888, 1.944, 1.259, 9972],
    ['orca', 1, 1.959, 0.196, 0.400, 1238],
    ['dolphin', 0, 1.897, 0.948, 0.879, 225.7],
    ['dolphin', 1, 1.897, 0.190, 0.393, 19.3],
    ['manta', 0, 2.023, 1.011, 0.908, 917],
    ['mahi', 0, 1.486, 0.149, 0.348, 0.89],
    ['flying', 0, 0.589, 0.0589, 0.219, 0.0130],   // 長寬比 6.6 的長橢球，附加質量約 0.04
  ];
  for (const [key, i, top, high, dur, impulse] of cases) {
    const s = SPECIES[SP[key]], h = hitOf(s, 0, i), k = splashOf(s, 0, i), name = s.name + ' ' + s.impact!.landings[i].entry;
    near(h.top, top, name + ' 最高'); near(k.high, high, name + ' 水花高'); near(k.dur, dur, name + ' 秒'); assert.ok(Math.abs(h.impulse / impulse - 1) < 0.04, `${name} 衝量 ${h.impulse}`);
    near(k.reach - k.half, 4 * k.high / Math.tan(R.SPLASH_ANGLE * Math.PI / 180), name + ' 水珠往外飛');
    assert.ok(impulse <= h.mass * h.speed, name + '：傳給水的不超過身體的動量');
    near(splashOf(s, 0, i, 0.5).high, high / 2, name + ' 只跳到一半高，水花也一半');
    near(splashOf(s, 0, i, 1, true).high, top * R.SPLASH_C.head, name + ' 出水的水花照頭先算');
  }
  assert.ok(splashOf(SPECIES[SP.orca], 4, 0).high < splashOf(SPECIES[SP.orca], 0, 0).high * 0.4, '幼虎鯨照牠自己的身長算，水花小很多');
  for (const s of SPECIES) if (s.leap) assert.ok(Math.abs(s.impact!.landings.reduce((a, L) => a + L.p, 0) - 1) < 1e-9, s.name + '：落水方式的比例加起來是 1');
  assert.deepEqual(SPECIES.filter(s => s.impact && !s.leap).map(s => s.name), [], '不會跳的沒有落水資料');
});

test('落水的波：高度、到的時間、隨距離變小、相加、岸邊照公式算（規格 8.4「水面的波」）', async () => {
  const { hitOf, waveOf, waveHeight, waveFrom, surfaceAt, splashEvent } = await import('../dist/js/sim/impact.js' + V) as typeof import('../src/sim/impact.js');
  const wave = (key: string, i = 0) => waveOf(SPECIES[SP[key]], 0, i);
  /** 離落點 r 公尺的地方，最高（或最低）離平常多少公尺、是第幾秒 */
  const peak = (w: ReturnType<typeof wave>, r: number): [number, number] => { let h = 0, at = 0; for (let t = 0; t < 60; t += 0.02) { const v = Math.abs(waveHeight(w, r, t)); if (v > h) { h = v; at = t; } } return [h, at]; };
  const near = (got: number, want: number, off: number, what: string) => assert.ok(Math.abs(got / want - 1) < off, `${what}：算出 ${got}，應該約 ${want}`);
  const whale = wave('humpback');
  // 研究裡另外算的（research/impact/breach-physics.json 的 wave）：大翅鯨 5、10、20、30 公尺外的最大波高
  for (const [r, want] of [[5, 0.418], [10, 0.262], [20, 0.148], [30, 0.101]]) near(peak(whale, r)[0], want, 0.03, `大翅鯨 ${r} 公尺外`);
  near(peak(wave('orca', 0), 10)[0], 0.0586, 0.03, '虎鯨側面 10 公尺外'); near(peak(wave('manta'), 5)[0], 0.016, 0.03, '阿氏前口蝠鱝 5 公尺外');
  // 表和公式對不對：直接把積分算一次（跟程式不同的寫法：對 k 積分、J₀ 用級數）
  const J0 = (x: number) => { let term = 1, sum = 1; for (let m = 1; m < 60; m++) { term *= -(x * x / 4) / (m * m); sum += term; } return sum; };
  const { impulse, radius } = hitOf(SPECIES[SP.humpback], 0, 0);
  for (const [r, t] of [[4, 2], [8, 3], [10, 5.5], [12, 7]]) {
    let sum = 0; const dk = 0.0005;
    for (let k = dk / 2; k < 2.6; k += dk) sum += k * k * Math.exp(-((k * radius) ** 2) / 4) * J0(k * r) * Math.sin(Math.sqrt(R.GRAVITY * k) * t) / Math.sqrt(R.GRAVITY * k) * dk;
    assert.ok(Math.abs(waveHeight(whale, r, t) + impulse / (2 * Math.PI * R.WATER_RHO) * sum) < 0.005, `${r} 公尺、${t} 秒 ${waveHeight(whale, r, t)}`);
  }
  // 遠處跟距離成反比；整串用群速度（波峰速度的一半）往外傳
  near(peak(whale, 20)[0] / peak(whale, 30)[0], 1.5, 0.06, '遠 1.5 倍、矮 1.5 倍');
  const group = Math.sqrt(R.GRAVITY * radius / Math.sqrt(3)) / 2;
  for (const r of [10, 20, 30]) near(peak(whale, r)[1], r / group, 0.12, r + ' 公尺外最高的時間');
  assert.ok(Math.abs(waveHeight(whale, 20, 2)) < 0.01, '波還沒到的地方是平的'); assert.equal(waveHeight(whale, 5, 0), 0);
  assert.ok(Math.abs(waveHeight(whale, 5, 25)) < 0.005, '過去之後平靜下來');
  // 表和遠處近似的交界不會跳：差不到一格（3 像素）
  for (let t = 5; t < 40; t += 0.1) assert.ok(Math.abs(waveHeight(whale, 16 * radius - 0.001, t) - waveHeight(whale, 16 * radius + 0.001, t)) * R.CREATURE_PXM < R.ART_CELL, '交界 ' + t);
  // 最高到碎波的上限；拿掉的時候整圈都看不出來
  let most = 0; for (let t = 0; t < 10; t += 0.05) most = Math.max(most, Math.abs(waveHeight(whale, 0, t)));
  near(most, 0.663, 0.01, '落點中間碰到上限');
  for (const w of [whale, wave('orca', 0), wave('manta'), wave('dolphin')]) for (let r = 0; r < 400; r += 0.5) assert.ok(Math.abs(waveHeight(w, r, w.life + 0.01)) <= R.WAVE_SEEN * 1.05, '拿掉的時候 ' + r);
  // 小的動物照真的大小：飛魚 1 公尺外不到 1 公釐，直接不畫
  assert.ok(peak(wave('flying'), 1)[0] < 0.001); assert.equal(wave('flying').life, 0); assert.equal(wave('needle').life, 0);
  // 兩次落水：各算各的再相加；距離跟波高用同一把尺，生物的（1 公尺＝125 像素；規格「落水的尺」）
  const M = R.CREATURE_PXM, a = { x: 0, age: 4, k: whale }, b = { x: 12 * M, age: 3, k: wave('orca', 0) }, x = 7 * M;
  assert.ok(Math.abs(surfaceAt([a, b], x, 1e4) / M - waveHeight(whale, 7, 4) - waveHeight(b.k, 5, 3)) < 1e-9);
  // 越靠岸越小，水邊和沙灘上是 0
  const c = { x: 0, age: peak(whale, 5)[1], k: whale }, at5 = (depth: number) => Math.abs(surfaceAt([c], 5 * M, depth * M)) / M;
  near(at5(30), 0.418, 0.03, '水深的地方'); near(at5(0.5), 0.195, 0.001, '水深半公尺'); near(at5(0.1), 0.039, 0.001, '水深 10 公分'); assert.equal(at5(0), 0); assert.equal(at5(-1), 0);
  assert.ok(Math.abs(Math.abs(surfaceAt([c], 5 * M, 60)) - 0.39 * 60) < 1e-6, '畫面上：水畫 60 像素深，波最多 23 像素高');
  // 每個人從事件算出同一個波；出水的、潛水員的沒有
  const ev = (leaving: boolean) => JSON.parse(JSON.stringify(splashEvent(0, SP.humpback, 0, 0, 1, leaving)));
  assert.deepEqual(waveFrom(ev(false), SPECIES), whale); assert.equal(waveFrom(ev(true), SPECIES), null); assert.equal(waveFrom(['s', 0, 0, 0], SPECIES), null);
  assert.ok(waveOf(SPECIES[SP.humpback], 0, 0, 0.5).size < whale.size, '跳得低，波也小');
});

test('跳多高：每一種照自己的出水資料用物理算，路線和水花用同一個高度（規格 8.4「上水面的路線」的表）', async () => {
  const { beginLeap, tripAt, tripPose } = await import('../dist/js/sim/surfacing.js' + V) as typeof import('../src/sim/surfacing.js');
  const { hitOf } = await import('../dist/js/sim/impact.js' + V) as typeof import('../src/sim/impact.js');
  // 手算的（公尺、秒、度）：[誰, 第幾種落水方式, 最高（整隻離水的是身體中心，倒下的是鼻尖）, 在空中幾秒, 出水的角度]。整隻離水：v²÷2g、2v÷g；倒下的：露出的長度 × sin(角度)，幾秒看從多深衝上來，另外驗
  const want: [string, number, number, number, number][] = [
    ['humpback', 0, 8.36, 0, 56], ['sperm', 0, 7.31, 0, 49], ['orca', 0, 3.89, 0, 56], ['orca', 1, 1.96, 1.26, 38], ['dolphin', 0, 1.90, 1.24, 50], ['dolphin', 1, 1.90, 1.24, 50],
    ['manta', 0, 2.02, 1.28, 60], ['n42_oceanicmanta', 0, 2.02, 1.28, 60], ['mobula', 0, 2.02, 1.28, 60], ['mola', 0, 3.02, 1.57, 80], ['thresher', 0, 1.17, 0.98, 75],
    ['sail', 0, 1.77, 1.20, 45], ['tuna', 0, 1.22, 1.00, 45], ['mahi', 0, 1.49, 1.10, 45], ['spanish', 0, 1.96, 1.26, 80], ['needle', 0, 0.59, 0.69, 20], ['flying', 0, 0.59, 1.60, 20],
  ];
  assert.deepEqual([...new Set(want.map(w => w[0]))].sort(), SPECIES.filter(s => s.leap).map(s => s.key).sort(), '會跳的每一種都有驗');
  const M = R.CREATURE_PXM;
  for (const [key, i, high, air, pitch] of want) {
    const s = SPECIES[SP[key]], g = mk(); g.seed = 0; const c = addCreature(g, key, o(300), o(120), { look: 0, vx: 60 }); assert.ok(beginLeap(g, c, i));
    const tr = c.trip!; assert.ok(tr.kind === 'leap'); const hit = hitOf(s, 0, i), half = s.looks[0].w / 2, name = s.name + ' ' + s.impact!.landings[i].entry;
    let centre = 0, nose = 0, tail = 1e9;
    for (let t = tr.tw; t <= tr.tw + tr.T; t += 0.001) {
      const y = tripAt(tr, t)[1], up = half * Math.sin(-tripPose(s, { ...tr, t })[0]);
      centre = Math.max(centre, -y / M); nose = Math.max(nose, (up - y) / M); tail = Math.min(tail, (y + up) / M);
    }
    const top = tr.topple ? nose : centre, [, , fv, vy] = tripAt(tr, tr.tw - 1e-6), down = tripAt(tr, tr.tw + tr.T - 1e-6)[3] / M;
    assert.ok(Math.abs(top - high) < 0.03, `${name} 跳 ${top.toFixed(2)} 公尺，應該 ${high}`);
    assert.ok(Math.abs(hit.top - top) < 0.03, `${name} 水花用的高度 ${hit.top.toFixed(2)} 跟路線的一樣`);
    assert.ok(Math.abs(Math.atan2(-vy, fv) * 180 / Math.PI - pitch) < 0.5, name + ' 出水的角度');
    if (tr.topple) {
      assert.ok(tail > -0.01, name + '：不整隻離水，尾巴一直在水裡 ' + tail.toFixed(2)); assert.ok(centre < high / 3, name + '：身體中心只離水一點');
      const P = tr.topple, a = 1e-4, mid = (t: number) => (P.reach / 2) * Math.sin(-tripPose(s, { ...tr, t })[0]) / M, v = (mid(tr.tw + tr.T - a) - mid(tr.tw + tr.T)) / a;   // 露出那一段的中間往下掉多快
      assert.ok(Math.abs(v / hit.speed - 1) < 0.02, `${name} 拍到水面的速度 ${v.toFixed(2)}，水花用的 ${hit.speed.toFixed(2)}`);
    } else {
      assert.ok(Math.abs(tr.T - air) < 0.02, `${name} 空中 ${tr.T.toFixed(2)} 秒，應該 ${air}`); assert.ok(Math.abs(down / hit.speed - 1) < 0.02, `${name} 入水的速度 ${down.toFixed(2)}，水花用的 ${hit.speed.toFixed(2)}`);
    }
  }
  // 滑翔：貼著水面平飛 15 公尺，最高點是平的
  const g = mk(); g.seed = 0; const c = addCreature(g, 'flying', o(300), o(20), { look: 0, vx: 60 }); assert.ok(beginLeap(g, c)); const tr = c.trip!; assert.ok(tr.kind === 'leap');
  assert.ok(Math.abs((tripAt(tr, tr.tw + tr.T)[0] - tripAt(tr, tr.tw)[0]) / M - 15) < 0.05, '飛魚從出水到落水 15 公尺'); assert.ok(tr.hold > 0.8, '中間平飛 ' + tr.hold.toFixed(2) + ' 秒');
});

test('落水的時間和地點在起跳那一刻就定了；路線只由起跳時的數字決定，加入的人照同一份算出一樣的位置；離人很遠也會跳完（規格 8.4）', async () => {
  const { beginLeap, tripAt } = await import('../dist/js/sim/surfacing.js' + V) as typeof import('../src/sim/surfacing.js');
  for (const s of SPECIES) if (s.leap) for (let i = 0; i < s.impact!.landings.length; i++) {
    const g = mk(); g.seed = 0; g.cr.length = 0; const c = addCreature(g, s.key, o(300), o(30), { look: 0, vx: 60 }); g.cr = [c]; assert.ok(beginLeap(g, c, i));
    const tr = c.trip!; assert.ok(tr.kind === 'leap'); const sent = JSON.parse(JSON.stringify(tr)) as typeof tr, d = me(g), name = s.name + ' ' + s.impact!.landings[i].entry;
    const seen: { t: number; x: number }[] = []; let t = 0;
    while (c.trip) {
      d.x = g.coach.x = c.x + R.ACTIVE_R + c.vw + 60;   // 一直在「只計算附近」的範圍外面
      stepGame(g, DT); t += DT;
      if (c.trip) assert.ok(Math.hypot(tripAt(sent, t)[0] - c.x, tripAt(sent, t)[1] - c.y) < 0.5, name + '：照起跳時的數字算出同一個位置 ');
      for (const e of g.ev) if (e[0] === 's') seen.push({ t, x: +e[2] }); g.ev.length = 0;
      assert.ok(t < 30, name + '：有跳完，沒有停在半空');
    }
    assert.equal(seen.length, 2, name + '：出水、落水各一個水花');
    for (const [k, at] of [sent.out, sent.land].entries()) { assert.ok(Math.abs(seen[k].x - at.x) < 1, name + '：水花的位置就是起跳時算好的'); assert.ok(seen[k].t >= at.t - 0.001 && seen[k].t < at.t + 2 * DT, name + '：時間也是'); }
  }
});

test('躍身的鯨魚身體是斜的：頭超出畫面上緣、尾巴還在畫面裡的時候，照樣送給玩家（規格 8.4）', async () => {
  const { beginLeap } = await import('../dist/js/sim/surfacing.js' + V) as typeof import('../src/sim/surfacing.js');
  const { onScreen } = await import('../dist/js/sim/snapshot.js' + V) as typeof import('../src/sim/snapshot.js');
  const g = mk(); g.seed = 0; const c = addCreature(g, 'sperm', o(300), o(120), { look: 0, vx: 60 }); assert.ok(beginLeap(g, c));
  const tr = c.trip!; assert.ok(tr.kind === 'leap'); c.x = 0; c.y = -200; tr.t = tr.tw + tr.topple!.rise;   // 最高點：身體中心在水面上，尾巴在水面下 500 像素
  const d = { x: 0, y: 1000 }, v = { w: R.VIEW_W, h: R.VIEW_H };   // 畫面上緣在水面下約 300 像素
  assert.ok(onScreen(d, c, v, 1), '尾巴在畫面裡'); c.trip = undefined; assert.ok(!onScreen(d, c, v, 1), '同一個位置、身體是平的就不在畫面裡');
});

/* ---------- 換氣：噴氣從呼吸孔出來（規格 8.4「換氣」） ---------- */
/** 每一種用肺呼吸的、每一個樣子、從深的和淺的地方，往左往右都換一次氣 */
async function* breathing() {
  const { beginBreath } = await import('../dist/js/sim/surfacing.js' + V) as typeof import('../src/sim/surfacing.js');
  for (const s of SPECIES) if (s.gasp) for (let look = 0; look < s.looks.length; look++) for (const deep of [60, 120]) for (const dir of [1, -1]) for (const left of s.bout?.between ? [0, 2] : [0]) {   // left：大型鯨、海龜這一輪還有幾次（中間的和最後一次不一樣）
    const g = mk(); g.seed = 0; const y = o(s.move === 'cruise' ? deep : deep / 2), vx = dir * o(10);
    const c = addCreature(g, s.key, o(-600), y, { look, vx, left, ...(s.move === 'cruise' && { cruise: { vx, amp: 0, wf: 0.3, by: y } }) });
    assert.ok(beginBreath(g, c)); const tr = c.trip!; assert.ok(tr.kind === 'breath');
    yield { g, c, s, L: s.looks[look], tr, name: `${s.name} ${s.looks[look].id} ${deep} ${dir} 還有 ${left} 次` };
  }
}
test('用肺呼吸的每一個樣子都標了呼吸孔：在有畫的格子上、在頭那一端；鯨豚的在頭頂，海龜和海蛇的在吻端（規格 8.4「換氣」）', () => {
  assert.deepEqual(SPECIES.filter(s => s.gasp).map(s => s.key).sort(), SPECIES.filter(s => s.breath && !s.skim).map(s => s.key).sort(), '會換氣的都有換氣的樣子（濾食的鯨鯊不是換氣）');
  for (const s of SPECIES) for (const L of s.looks) {
    if (!s.gasp) { assert.ok(!L.blowhole, s.name + '不用肺呼吸，不該有呼吸孔'); continue; }
    const [x, y] = L.blowhole!, W = L.rows[0].length, column = L.rows.findIndex(r => r[x] !== '.');
    assert.notEqual(L.rows[y][x], '.', `${s.name} ${L.id}`);
    if (s.gasp.roll) assert.ok(y === column && x > W * 0.8, `${s.name} ${L.id}：噴氣孔在頭頂的輪廓上`); else assert.ok(x > W * 0.9, `${s.name} ${L.id}：鼻孔在吻端`);
    assert.ok(!s.blow || s.gasp.roll, s.name + '：只有鯨豚噴氣');
  }
});
test('姿勢的換算跟畫身體的一樣：斜、彎、翻的時候，圖上一點的位置等於沿著弧線一小段一小段排出來的位置', async () => {
  const { posePoint, cellAt } = await import('../dist/js/sim/pose.js' + V) as typeof import('../src/sim/pose.js');
  for (const s of SPECIES) if (s.gasp) for (const L of s.looks) for (const pose of [[0, 1, 0], [-0.5, 1, 0], [0.35, 1, 0.1], [-0.2, 1, -0.3], [0.6, -1, 0.2], [0.3, 0.4, 0]] as const) {
    const [lx, ly] = cellAt(L, L.blowhole!), [tilt, squash, bend] = pose, u = lx - L.ox, n = 4000; let x = L.ox, y = L.oy, a = tilt;
    for (let i = 0; i < n; i++) { a = tilt + bend * (u * (i + 0.5) / n) / (L.w / 2); x += Math.cos(a) * u / n; y += Math.sin(a) * u / n; }
    a = tilt + bend * u / (L.w / 2); const v = (ly - L.oy) * squash, [px, py] = posePoint(L, lx, ly, pose);
    assert.ok(Math.hypot(px - (x - v * Math.sin(a)), py - (y + v * Math.cos(a))) < 0.1, `${s.name} ${L.id} ${pose}`);
  }
});
test('換氣：呼吸孔真的露出水面，露出的時間是一口氣；呼氣的時候一直在水面上（規格 8.4「換氣」）', async () => {
  const { holeAt, tripAt, tripPose: poseOf } = await import('../dist/js/sim/surfacing.js' + V) as typeof import('../src/sim/surfacing.js');
  const { posePoint, cellAt } = await import('../dist/js/sim/pose.js' + V) as typeof import('../src/sim/pose.js');
  for await (const { s, L, tr, name } of breathing()) {
    const T = tr.tu + tr.hold + tr.td, dry = (t: number) => holeAt(tr, t)[1] < 0;
    assert.ok(Math.abs(holeAt(tr, tr.cut)[1]) < 0.5, name + '：cut 那一刻呼吸孔剛好在水面');
    let out = 0; for (let t = 0; t < T; t += 0.01) if (dry(t)) out += 0.01;
    assert.ok(out > s.gasp!.air * 0.9 && out < Math.max(s.gasp!.air * 1.1, s.gasp!.air + R.HOLD_MIN + 0.6), `${name}：露出 ${out.toFixed(2)} 秒，一口氣 ${s.gasp!.air}`);
    for (let t = tr.cut + 0.01; t < tr.cut + (s.blow?.dur ?? 0); t += 0.05) assert.ok(dry(t), `${name}：呼氣到第 ${(t - tr.cut).toFixed(2)} 秒還在水面上`);
    if (s.gasp!.roll) continue;
    const t = tr.tu + tr.hold / 2, y = tripAt(tr, t)[1], pose = poseOf(s, { ...tr, t }); let head = 0, rest = 1e9;   // 海龜、海蛇：最高的是頭，身體後半都在水裡
    L.rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.') { const up = y + posePoint(L, ...cellAt(L, [i, j]), pose)[1]; if (i > r.length * 0.7) head = Math.min(head, up); else if (i < r.length / 2) rest = Math.min(rest, up); } });
    assert.ok(head < -R.HOLE_OUT.min / 2 && head > -R.ART_CELL * 6 && rest > head, `${name}：只有頭露出水面 頭 ${head.toFixed(0)} 後半身 ${rest.toFixed(0)}`);
  }
});
test('噴氣：呼吸孔破水的那一刻送出事件，寫明是誰、哪個樣子、什麼時候；照快照畫出來的呼吸孔跟模擬的差不到三格（規格 8.4「換氣」）', async () => {
  const { holeAt } = await import('../dist/js/sim/surfacing.js' + V) as typeof import('../src/sim/surfacing.js');
  const { blowholeOf } = await import('../dist/js/sim/pose.js' + V) as typeof import('../src/sim/pose.js');
  for await (const { g, c, s, L, tr, name } of breathing()) {
    const t0 = g.time, blows: (string | number)[][] = []; let n = 0;
    while (c.trip === tr && n++ < 1200) {   // 只看這一趟（大型鯨、海龜後面會接下一趟）
      me(g).x = c.x; g.coach.x = c.x; stepGame(g, DT); blows.push(...evs(g, 'b')); g.ev = [];
      if (c.trip !== tr) break;
      const row = snapFor(g, makeSnap(g), 'P0').cr.find(q => q[0] === c.id)!; assert.ok(row.length > 3);
      const [, , x, y, , dir, , tilt = 0, squash = 100, bend = 0] = row as number[], hole = blowholeOf(L, [tilt / 100, squash / 100, bend / 100])!, real = holeAt(tr, tr.t);
      assert.ok(Math.hypot(x + dir * hole[0] - real[0], y + hole[1] - real[1]) < 3 * R.ART_CELL, `${name}：第 ${tr.t.toFixed(2)} 秒`);
    }
    assert.equal(blows.length, s.blow ? 1 : 0, name);
    if (s.blow) { const [, id, , , sp, dir, look, at] = blows[0] as number[]; assert.deepEqual([id, sp, dir, look], [c.id, c.sp, tr.dir, c.look], name); assert.ok(Math.abs(at / 1000 - t0 - tr.cut) < 0.002, `${name}：${at / 1000 - t0} / ${tr.cut}`); }
  }
});

/* ---------- 有動物跳的時候鏡頭往上移（規格 2） ---------- */
const LC = await import('../dist/js/client/leapcam.js' + V) as typeof import('../src/client/leapcam.js');
/** 真的讓一隻跳一次，畫面每秒 60 格照遊戲的順序算鏡頭。每一格回傳：鏡頭往上移多少、那隻的圖（外框）最高到世界座標哪裡、是不是在空中 */
async function leapShow(key: string, landing: number, depth: number, o2: { h?: number; dx?: number; also?: { key: string; at: number }; depthAt?: (t: number) => number } = {}) {
  const { leapNow } = await import('../dist/js/sim/surfacing.js' + V) as typeof import('../src/sim/surfacing.js');
  const { camera } = await import('../dist/js/sim/snapshot.js' + V) as typeof import('../src/sim/snapshot.js');
  const { splashFrom } = await import('../dist/js/sim/impact.js' + V) as typeof import('../src/sim/impact.js');
  const g = mk(); g.seed = 0; const s = SPECIES[SP[key]], lift = { y: 0, v: 0, top: 0 }, h = o2.h ?? R.VIEW_H, x0 = o2.dx ?? 0, all: Creature[] = [];
  let leaps: ReturnType<typeof LC.leapFrom>[] = [];
  const go = (k: string) => { const c = addCreature(g, k, 0, 400, { look: 0, vx: 60 }); c.lcd = 1e9; const L = SPECIES[SP[k]].impact!.landings, p = L.map(q => q.p); L.forEach((q, i) => { q.p = +(i === landing); }); assert.ok(leapNow(g, c, DT)); L.forEach((q, i) => { q.p = p[i]; }); all.push(c); };
  go(key);
  const out: { t: number; lift: number; top: number; camY: number; meY: number; air: boolean; busy: boolean }[] = [];
  for (let i = 0; i < 60 * 14; i++) {
    const t = i / 60;
    if (o2.also && Math.abs(t - o2.also.at) < 1e-6) go(o2.also.key);
    if (i % 2 === 0) stepGame(g, DT);
    for (const e of g.ev) {   // 跟 client/state.ts 收事件一樣
      if (e[0] === 'w') leaps.push(LC.leapFrom(e, SPECIES));
      if (e[0] === 's' && !e[8]) { const q = leaps.find(q => q.x === +e[2] && q.left === null); if (q) q.left = splashFrom(e, SPECIES).dur / 2; }
    }
    g.ev = [];
    const meY = o2.depthAt ? o2.depthAt(t) : depth, [camX, camY] = camera({ x: x0, y: meY }, R.VIEW_W, h, 1), base = { x: camX, y: camY, w: R.VIEW_W, h };
    leaps = LC.stillLeaping(leaps, 1 / 60);
    const cr = g.cr.map(c => ({ s: [c.id, c.sp, c.x, c.y, c.st === 'leap' ? LOOK.LEAP : LOOK.NORMAL, c.trip?.dir ?? 1, c.look] })) as unknown as Parameters<typeof LC.stepLift>[2];
    const up = LC.stepLift(lift, leaps, cr, base, meY, 1 / 60), c = all[0], L = s.looks[0], tr = c.trip, a = tr ? tripPose(s, tr)[0] : 0;
    out.push({ t, lift: up, camY: camY - up, meY, top: c.y + L.oy - (L.w * Math.abs(Math.sin(a)) + L.h * Math.cos(a)) / 2, air: c.st === 'leap' && c.y < 0, busy: leaps.length > 0 });
  }
  return out;
}
const { tripPose } = await import('../dist/js/sim/surfacing.js' + V) as typeof import('../src/sim/surfacing.js');
const maxLift = (f: { lift: number }[]) => Math.max(...f.map(q => q.lift));

test('鏡頭往上移：跳 2 公尺左右的，整段都在畫面裡；大型鯨照舊超出畫面，最多只移 1.5 公尺', async () => {
  for (const [key, i] of [['dolphin', 0], ['dolphin', 1], ['manta', 0], ['mobula', 0], ['mahi', 0], ['spanish', 0], ['sail', 0], ['tuna', 0], ['thresher', 0]] as const) for (const m of [1, 4, 7]) {
    const f = await leapShow(key, i, m * R.PXM), air = f.filter(q => q.air), name = `${key} ${i}，人在 ${m} 公尺`;
    assert.ok(air.length > 30, name + '：有跳');
    for (const q of air) assert.ok(q.top >= q.camY, `${name}：第 ${q.t.toFixed(2)} 秒圖的上緣超出畫面 ${(q.camY - q.top).toFixed(0)} 像素`);
    assert.ok(maxLift(f) < R.LEAP_CAM.more, name + '：只移需要的'); assert.ok(f[f.length - 1].lift < 1, name + '：最後移回來');
  }
  const w = await leapShow('humpback', 0, R.PXM); assert.ok(maxLift(w) <= R.LEAP_CAM.more + 0.01 && maxLift(w) > R.LEAP_CAM.more * 0.95, '大翅鯨：移到上限 ' + maxLift(w));
  assert.ok(w.some(q => q.top < q.camY - 200), '大翅鯨的頭還是超出畫面');
});

test('鏡頭往上移：飛魚、鶴鱵不用移；不在畫面左右範圍裡的不移；水面不在畫面裡就不移', async () => {
  for (const key of ['flying', 'needle']) assert.equal(maxLift(await leapShow(key, 0, R.PXM)), 0, key);
  assert.equal(maxLift(await leapShow('dolphin', 0, R.PXM, { dx: 4000 })), 0, '在畫面外很遠的地方跳');
  assert.equal(maxLift(await leapShow('dolphin', 0, 15 * R.PXM)), 0, '人在 15 公尺，看不到水面');
  const at = await Promise.all([8, 9, 10, 11, 11.8].map(async m => Math.max(...(await leapShow('dolphin', 0, m * R.PXM)).map(q => -q.camY))));
  for (let i = 1; i < at.length; i++) assert.ok(at[i] <= at[i - 1] + 0.01, '越深看到的天空越少 ' + at.map(Math.round));
  assert.ok(at[at.length - 1] < 10, '接近看不到水面的深度，就幾乎不移');
});

test('鏡頭往上移：自己一直在畫面裡，最低到畫面高度的 85%（電腦、手機橫放、最矮的手機、直放）', async () => {
  for (const h of [R.VIEW_H, R.PHONE_VIEW_H, R.PHONE_MIN_H, 1500, 1826, 2080]) for (const m of [0.6, 3, 6, 9, 14, 20, 28]) {
    const f = await leapShow('humpback', 0, m * R.PXM, { h });
    for (const q of f) assert.ok(q.lift === 0 || q.meY - q.camY <= h * R.LEAP_CAM.keep + 0.01, `畫面高 ${h}、人在 ${m} 公尺：自己在畫面的 ${((q.meY - q.camY) / h).toFixed(2)}`);
  }
});

test('鏡頭往上移：不會突然跳一下；接連跳的時候停著不動，最後一隻結束才移回來', async () => {
  const smooth = (f: Awaited<ReturnType<typeof leapShow>>, name: string) => {   // 每一格的速度不超過彈簧的最快速度，速度的變化也不超過
    const { more, up } = R.LEAP_CAM, v = f.slice(1).map((q, i) => (q.lift - f[i].lift) * 60);
    assert.ok(Math.max(...v.map(Math.abs)) <= more * up / Math.E + 1, name + '：最快 ' + Math.max(...v.map(Math.abs)));
    for (let i = 1; i < v.length; i++) assert.ok(Math.abs(v[i] - v[i - 1]) <= more * up * up / 60 + 1, `${name}：第 ${f[i].t.toFixed(2)} 秒速度突然變了 ${(v[i] - v[i - 1]).toFixed(0)}`);
  };
  smooth(await leapShow('humpback', 0, R.PXM), '大翅鯨'); smooth(await leapShow('dolphin', 0, 4 * R.PXM, { depthAt: t => (4 + 2 * t) * R.PXM }), '一邊往下潛');
  const f = await leapShow('dolphin', 0, R.PXM, { also: { key: 'dolphin', at: 1 } }), last = f.map(q => q.busy).lastIndexOf(true), peak = f.findIndex(q => q.lift > maxLift(f) - 1); smooth(f, '兩隻海豚');
  assert.ok(last - peak > 40, '第二隻還在跳的時候停在上面');
  for (let i = peak; i < last; i++) assert.ok(f[i].lift > maxLift(f) - 2, `兩隻中間不能掉下來：第 ${f[i].t.toFixed(2)} 秒 ${f[i].lift.toFixed(0)}`);
});

/* ---------- 一輪換幾口氣（規格 8.4「一輪換幾口氣」） ---------- */
/** 一隻換氣換 secs 秒，人一直在旁邊。回傳每一次噴氣：這一輪還剩幾次、幾秒的時候（事件寫的）、舉不舉尾；和每一輪噴完之後潛到多深 */
function boutsOf(key: string, seed: number, dir: number, secs: number) {
  const g = mk(1, seed), s = SPECIES[SP[key]], vx = dir * o(10), y = o(60), d = me(g), jumps: number[] = [], blows: { left: number; at: number; fluke: boolean }[] = [], dives: number[] = [];
  const c = addCreature(g, key, o(800), y, { look: 0, vx, ...(s.move === 'cruise' && { cruise: { vx, amp: 0, wf: 0.3, by: y } }) });
  for (let i = 0; i < secs * 30; i++) {
    g.ph = PH.BOTTOM; d.x = g.coach.x = c.x; d.y = o(150); const st = c.st;   // 時間到了也不讓這一局結束
    if (!s.bout?.dive) c.lcd = 1e9;   // 成群的在兩口之間本來就會跳（一次浮上來只換一口），這裡只量換氣
    stepGame(g, DT);
    for (const e of evs(g, 'b')) { assert.ok(c.trip?.kind === 'breath'); blows.push({ left: c.trip.left, at: +e[7] / 1000, fluke: c.trip.fluke }); }
    g.ev = [];
    if (c.st === 'leap' && st !== 'leap') jumps.push(blows[blows.length - 1]?.left ?? 0);
    if (s.bout?.dive && st === 'surface' && c.st === 'cruise') dives.push(c.y / R.PXM);
  }
  const rounds: typeof blows[] = [[]]; for (const b of blows) { rounds[rounds.length - 1].push(b); if (!b.left) rounds.push([]); }
  return { rounds: rounds.slice(1, -1), dives, jumps };   // 第一輪可能是遇到時已經在中間的、最後一輪還沒噴完：都不算
}
test('一輪換幾口氣、隔幾秒、潛多久、潛多深、舉不舉尾，都照資料（規格 8.4「一輪換幾口氣」）', () => {
  assert.deepEqual(SPECIES.filter(s => s.bout).map(s => s.key).sort(), ['bluewhale', 'hawksbill', 'humpback', 'orca', 'snake', 'sperm', 'turtle']);
  for (const s of SPECIES) if (s.bout && s.blow) for (const [seed, dir] of [[7, 1], [7, -1], [-7, 1]] as const) {   // 船潛往右、往左，岸潛
    const { rounds, dives, jumps } = boutsOf(s.key, seed, dir, 1500), b = s.bout, k = b.shown ?? 1, name = `${s.name} ${seed} ${dir}`, lo = Math.round(b.n[0] * k), hi = Math.round(b.n[1] * k);
    assert.ok(rounds.length >= 4, name + '：量到 ' + rounds.length + ' 輪');
    for (const r of rounds) {
      assert.ok(r.length >= lo && r.length <= hi, `${name}：一輪 ${r.length} 次，應該 ${lo}～${hi}`);
      for (let i = 1; i < r.length; i++) { const gap = r[i].at - r[i - 1].at; assert.ok(gap > b.gap[0] - 0.05 && gap < b.gap[1] + 0.05, `${name}：隔 ${gap.toFixed(2)} 秒，應該 ${b.gap}`); }
      assert.ok(r.every(q => !q.fluke || !q.left), name + '：只有最後一次舉尾');
    }
    for (let i = 1; i < rounds.length; i++) assert.ok(rounds[i][0].at - rounds[i - 1][rounds[i - 1].length - 1].at >= s.breath![0], name + '：噴完潛下去至少 ' + s.breath![0] + ' 秒');
    if (!b.dive) continue;
    assert.ok(jumps.every(left => !left), name + '：一輪中間不跳');
    if (seed > 0) assert.ok(dives.some(y => Math.abs(y - b.dive!) < 0.2) && dives.every(y => y < b.dive! + 0.2), `${name}：潛到 ${b.dive} 公尺 ${dives.map(y => y.toFixed(1))}`);
  }
});
/* ---------- 鯨魚一局跳幾次（規格 8.4「鯨魚一局跳幾次」） ---------- */
/** n 局，每局遇到一次（虎鯨一群 4 隻），人一直在旁邊到一局結束。回傳每一隻跳了幾次、待了幾秒、大型鯨兩次跳隔幾秒，和所有起跳事件。被人嚇到跳的不算 */
function breachesOf(key: string, n: number) {
  const s = SPECIES[SP[key]], count: number[] = [], gaps: number[] = [], sent: Game['ev'] = []; let secs = 0, midBout = 0;
  for (let k = 0; k < n; k++) {
    const g = mk(1, 3 + k * 13), d = me(g), dir = k % 2 ? 1 : -1, vx = dir * (s.school?.speed ?? o(10)), pod: Creature[] = [];
    for (let i = 0; i < (s.school ? 4 : 1); i++) pod.push(addCreature(g, key, o(800) + i * o(14), o(60) + i * o(4), { look: 0, vx, ...(s.school ? { st: 'school' as const } : { cruise: { vx, amp: 0, wf: 0.3, by: o(60) } }) }));
    const jumps = pod.map(() => 0), last = pod.map(() => -1e9);
    for (let i = 0; i < R.WHALE_LEAPS.dive * 30; i++) {
      const live = pod.filter(c => !c.dead); if (!live.length) break;
      g.ph = PH.BOTTOM; d.x = g.coach.x = live.reduce((a, c) => a + c.x, 0) / live.length; d.y = g.coach.y = o(170);
      const was = pod.map(c => [c.st, c.panic, c.left] as const); stepGame(g, DT);
      const up = evs(g, 'w'); sent.push(...up); g.ev = [];
      assert.equal(up.length, pod.filter((c, j) => c.st === 'leap' && was[j][0] !== 'leap').length, key + '：每一次起跳都送一次給加入的人');
      pod.forEach((c, j) => {
        if (!c.dead) secs += DT;
        if (c.st !== 'leap' || was[j][0] === 'leap' || was[j][1] > 0) return;
        jumps[j]++; if (s.bout?.between && was[j][2] !== undefined) midBout++;
        gaps.push(g.time - last[j]); last[j] = g.time;
      });
    }
    count.push(...jumps);
  }
  return { count, gaps, sent, midBout, mean: count.reduce((a, b) => a + b, 0) / secs * R.WHALE_LEAPS.dive };
}
test('鯨魚一局跳幾次：真實不到 2 次的一局平均 2 次，真實比較多的照真實；換氣換到一半不跳；真實幾乎不跳的藍鯨不跳（規格 8.4）', () => {
  assert.deepEqual(SPECIES.filter(s => s.breaches).map(s => s.key).sort(), ['humpback', 'orca', 'sperm']);
  assert.ok(!SPECIES[SP.bluewhale].leap && !SPECIES[SP.bluewhale].breaches, '藍鯨不跳');
  const mean = (r: [number, number]) => (r[0] + r[1]) / 2, dive = R.WHALE_LEAPS.dive;
  assert.ok(Math.abs(mean(breachEvery(60)) - 60) < 1e-9, '真實每小時 60 次（一局 3.6 次）：照真實的'); assert.ok(Math.abs(mean(breachEvery(1)) - dive / 2) < 1e-9 && Math.abs(mean(breachEvery()) - dive / 2) < 1e-9, '真實太少、沒查到：一局 2 次');
  for (const s of SPECIES) if (s.breaches) {
    assert.ok((s.breaches.perHour ?? 0) * dive / 3600 < R.WHALE_LEAPS.min, s.name + '：查到的真實頻率不到一局 2 次');
    const m = breachesOf(s.key, s.school ? 60 : 200), alone = s.bout!.between;
    assert.ok(Math.abs(m.mean - dive / mean(s.leapEvery!)) < 0.2, `${s.name}：一局平均 ${m.mean.toFixed(2)} 次，應該 ${(dive / mean(s.leapEvery!)).toFixed(2)}`);
    assert.equal(m.midBout, 0, s.name + '：一輪換氣中間不跳');
    if (alone) assert.ok(Math.min(...m.count) >= 1 && Math.min(...m.gaps) > R.WHALE_LEAPS.rest, `${s.name}：整局都在的每一隻都跳過；兩次至少隔 ${R.WHALE_LEAPS.rest} 秒`);
  }
});
test('鯨魚什麼時候跳只看牠自己的亂數：同樣的開頭，每次起跳的時間、地點都一樣（規格 8.4；加入的人收到的就是這份）', () => {
  for (const key of ['humpback', 'sperm', 'orca']) { const [a, b] = [1, 2].map(() => withSeed(5, () => breachesOf(key, 3).sent)); assert.ok(a.length > 3, key); assert.deepEqual(a, b, key); }
});
test('遇到的時候大型鯨正在一輪的中間：第一次噴氣在一個間隔以內，剩下的次數不超過一輪（規格 8.4「換氣」）', () => {
  for (const s of SPECIES) if (s.bout && s.blow) { const g = mk(), lefts = new Set<number>(); for (let i = 0; i < 200; i++) { const c = addCreature(g, s.key, 0, o(60)); assert.ok(c.air >= 0 && c.air <= s.bout.gap[1]); assert.ok(c.left! >= 0 && c.left! < Math.round(s.bout.n[1] * (s.bout.shown ?? 1))); lefts.add(c.left!); } assert.ok(lefts.size >= 4, s.name + '：剩幾次是隨機的'); }
});

test('海龜一輪換好幾口氣：幾口、隔幾秒照資料；每一口鼻孔都露出水面、中間都放回水裡、身體不離開水面附近；換完回到海床；加入的人從快照看到的是同一套（規格 8.4「一輪換幾口氣」）', async () => {
  const { holeAt } = await import('../dist/js/sim/surfacing.js' + V) as typeof import('../src/sim/surfacing.js');
  const { blowholeOf } = await import('../dist/js/sim/pose.js' + V) as typeof import('../src/sim/pose.js');
  for (const key of ['turtle', 'hawksbill']) for (const seed of [7, -7]) {
    const g = mk(1, seed), s = SPECIES[SP[key]], b = s.bout!, d = me(g), x0 = o(seed > 0 ? -300 : 4000), c = addCreature(g, key, x0, restY(g, sz(key), x0), { look: 0 }), counts: number[] = [], name = s.name + ' ' + seed; c.air = 1;
    let round: number[] = [], shown = 0, seenUp = false, up = false, rested = 0;   // round：這一輪每一口破水的時間；shown：加入的人看到幾口
    for (let i = 0; i < 3500 * 30; i++) {
      g.ph = PH.BOTTOM; d.x = g.coach.x = c.x - o(60); d.y = o(100); stepGame(g, DT);
      const nose = c.trip?.kind === 'breath' ? holeAt(c.trip, c.trip.t)[1] : 1, out = nose < 0;
      if (out && !up) round.push(g.time);
      up = out;
      const row = snapFor(g, makeSnap(g), 'P0').cr.find(q => q[0] === c.id)!, drawn = (row[3] ?? 0) + blowholeOf(s.looks[0], [((row[7] as number | undefined) ?? 0) / 100, 1, 0])![1] < -1; g.ev = [];   // 照送出去的位置和角度畫，鼻孔在水面上嗎
      if (drawn && !seenUp) shown++;
      seenUp = drawn;
      if (round.length && c.st === 'surface' && c.trip?.kind === 'breath' && c.trip.left) assert.ok(c.y - c.hh < R.ART_CELL * 2, name + '：兩口中間身體留在水面附近');
      if (c.st === 'idle') {
        rested += DT;
        if (!round.length) continue;
        assert.equal(shown, round.length, name + '：加入的人看到一樣多口');
        for (let k = 1; k < round.length; k++) { const gap = round[k] - round[k - 1]; assert.ok(gap > b.gap[0] - 0.1 && gap < b.gap[1] + 0.1, `${name}：隔 ${gap.toFixed(2)} 秒，應該 ${b.gap}`); }
        assert.ok(Math.abs(restY(g, c, c.x) - c.y) < 1, name + '：換完回到海床'); assert.ok(c.air > s.breath![0] - 60, name + '：重新計時');
        counts.push(round.length); round = []; shown = 0;
      }
    }
    const lo = Math.round(b.n[0]), hi = Math.round(b.n[1]), mean = counts.reduce((a, n) => a + n, 0) / counts.length;
    assert.deepEqual([lo, hi], key === 'turtle' ? [3, 8] : [5, 8], name + '：綠蠵龜照休息後的 5.9±2.5、玳瑁照 6.6±1.3');
    assert.ok(counts.length >= 8, name + '：量到 ' + counts.length + ' 輪'); assert.ok(counts.every(n => n >= lo && n <= hi), `${name}：一輪 ${counts}，應該 ${lo}～${hi}`);
    assert.ok(Math.abs(mean - (b.n[0] + b.n[1]) / 2) < 1, `${name}：平均 ${mean.toFixed(1)} 口`); assert.ok(rested / counts.length > s.breath![0] * 0.9, name + '：兩輪之間在海床休息');
  }
});

test('海龜出現時都趴在海床上，大多時候也在海床上：在海床平均待半局；剛遇到的半局以內一定會上去，從頭到尾跟著一局至少看到一次；真的被摸到還是馬上上去（規格 8.4「一輪換幾口氣」）', () => {
  let n = 0; for (let k = 0; k < 20; k++) { const g = newGame([{ id: 'P0', name: 'a', ci: 0 }], 1 + k * 13); for (let i = 1; i <= 20; i++) spawnCell(g, i); for (const c of g.cr) if (['turtle', 'hawksbill'].includes(SPECIES[c.sp].key)) { n++; assert.equal(c.st, 'idle', SPECIES[c.sp].name + '出現時趴著'); assert.ok(Math.abs(restY(g, c, c.x) - c.y) < o(12), SPECIES[c.sp].name + '在海床上 ' + (restY(g, c, c.x) - c.y)); } }
  assert.ok(n > 20, '量到 ' + n + ' 隻');
  for (const key of ['turtle', 'hawksbill']) {
    const s = SPECIES[SP[key]], [lo, hi] = s.breath!, N = 40; let off = 0; const first: number[] = [], ups: number[] = [], rests: number[] = [];   // ups：每一隻一局上去幾次；rests：離開水面到下一次上去隔幾秒
    assert.ok(Math.abs((lo + hi) / 2 - R.DIVE_T / 2) < 1e-9, s.name + '：平均半局'); assert.ok(Math.abs((hi - lo) / (hi + lo) - (key === 'turtle' ? 7.2 / 21.9 : 9.3 / 27.4)) < 1e-9, s.name + '：長短差幾成照真實潛水時間的標準差÷平均');
    for (let k = 0; k < N; k++) {
      const g = mk(), d = me(g), c = addCreature(g, key, o(-300), restY(g, sz(key), o(-300)), { look: 0 }); let was = c.st, up = 0, left = -1;
      first.push(c.air); assert.ok(c.air >= 0 && c.air <= R.TURTLE_REST, s.name + '：第一次在半局以內');
      for (let i = 0; i < R.DIVE_T * 30; i++) {
        g.ph = PH.BOTTOM; d.x = g.coach.x = c.x - o(60); d.y = o(100); stepGame(g, DT); g.ev = [];
        if (c.st === 'surface') { off += DT; if (was !== 'surface') { up++; if (left >= 0) rests.push(g.time - left); } } was = c.st;
        if (c.trip?.kind === 'breath' && c.trip.t < c.trip.tu + c.trip.hold) left = g.time;   // 還沒離開水面；最後留下的就是最後一口換完的那一刻
      }
      ups.push(up);
    }
    const mean = ups.reduce((a, n) => a + n, 0) / N;   // 兩輪之間還要加上換一輪氣的時間，所以不到 2 次；玳瑁一輪比較久，次數比較少
    assert.ok(Math.min(...ups) >= 1 && mean > 1 && mean < 2, `${s.name}：一局上去 ${mean} 次`); assert.ok(rests.length > 0 && rests.every(q => q > lo - 0.1 && q < hi + 0.1), `${s.name}：離開水面到下一次上去 ${rests.map(q => q.toFixed(0))}，應該 ${lo.toFixed(0)}～${hi.toFixed(0)}`);
    assert.ok(off / N / R.DIVE_T < 0.6, `${s.name}：不在海床 ${(off / N / R.DIVE_T * 100).toFixed(0)}%`);
    assert.ok(Math.min(...first) < R.TURTLE_REST * 0.2 && Math.max(...first) > R.TURTLE_REST * 0.8, s.name + '：遇到的時候已經趴了多久是隨機的');
    const g = mk(), d = me(g), c = addCreature(g, key, d.x + o(20), restY(g, sz(key), d.x + o(20)), { look: 0, air: 1e9 }); d.y = c.y; reach(g); assert.equal(c.st, 'surface', s.name + '：被摸到馬上上去');
  }
});

/** 大型鯨噴一輪（還有 left 次）再潛下去，人一直在噴氣孔旁邊（往前差 dx），畫面每秒 60 格算鏡頭。每一格：鏡頭往上移多少、人在畫面的哪裡、這一輪結束了沒 */
async function blowShow(key: string, left: number, m: number, o2: { h?: number; dx?: number; look?: number } = {}) {
  const { camera } = await import('../dist/js/sim/snapshot.js' + V) as typeof import('../src/sim/snapshot.js');
  const { beginBreath } = await import('../dist/js/sim/surfacing.js' + V) as typeof import('../src/sim/surfacing.js');
  const g = mk(); g.seed = 0; const s = SPECIES[SP[key]], lift = { y: 0, v: 0, top: 0 }, seen = new Set<number>(), h = o2.h ?? R.VIEW_H, meY = m * R.PXM, y = o(60), vx = o(10);
  const c = addCreature(g, key, o(300), y, { look: o2.look ?? 0, vx, left, ...(s.move === 'cruise' && { cruise: { vx, amp: 0, wf: 0.3, by: y } }) }); assert.ok(beginBreath(g, c));
  const out: { t: number; lift: number; at: number; blow: boolean; up: boolean }[] = [];
  for (let i = 0, over = 0; over < 60 * 6 && i < 60 * 200; i++) {
    let blow = false;
    if (i % 2 === 0) { me(g).x = g.coach.x = c.x; stepGame(g, DT); c.lcd = 1e9; blow = evs(g, 'b').length > 0; g.ev = []; }
    const [camX, camY] = camera({ x: c.x + (o2.dx ?? 0), y: meY }, R.VIEW_W, h, 1), cam = { x: camX, y: camY, w: R.VIEW_W, h };
    const row = snapFor(g, { ...makeSnap(g) }, 'P0').cr.find(q => q[0] === c.id), cr = (row ? [{ s: row }] : []) as unknown as Parameters<typeof LC.stepLift>[2];   // 照真的送出去的資料
    const up = LC.stepLift(lift, [], cr, cam, meY, 1 / 60, LC.blowSight(seen, cr, SPECIES, cam));
    out.push({ t: i / 60, lift: up, at: (meY - (camY - up)) / h, blow, up: c.st === 'surface' }); if (c.st !== 'surface') over++;
  }
  return out;
}
test('鯨豚噴氣鏡頭往上移：一輪中間停著不動，潛下去才移回來；最多移 1.5 公尺；自己一直在畫面裡（規格 2）', async () => {
  for (const key of ['humpback', 'bluewhale', 'sperm']) {
    const f = await blowShow(key, 3, 2), first = f.findIndex(q => q.blow), last = f.map(q => q.blow).lastIndexOf(true);
    assert.equal(f.filter(q => q.blow).length, 4, key + '：噴 4 次'); assert.ok(maxLift(f) > R.LEAP_CAM.more * 0.98 && maxLift(f) <= R.LEAP_CAM.more + 0.01, key + '：移到上限 ' + maxLift(f));
    for (let i = first + 30; i <= last; i++) assert.ok(f[i].lift > maxLift(f) - 2, `${key}：第一次到最後一次噴氣中間不能動 第 ${f[i].t.toFixed(1)} 秒 ${f[i].lift.toFixed(0)}`);
    assert.ok(f[f.length - 1].lift < 1, key + '：潛下去之後移回來');
    const { more, up } = R.LEAP_CAM; for (let i = 1; i < f.length; i++) assert.ok(Math.abs(f[i].lift - f[i - 1].lift) * 60 <= more * up / Math.E + 1, key + '：不會突然跳一下');
  }
  for (const h of [R.VIEW_H, R.PHONE_VIEW_H, R.PHONE_MIN_H, 1826]) for (const m of [0.6, 5, 9, 14]) for (const q of await blowShow('bluewhale', 1, m, { h })) assert.ok(q.lift === 0 || q.at <= R.LEAP_CAM.keep + 0.001, `畫面高 ${h}、人在 ${m} 公尺：自己在畫面的 ${q.at.toFixed(2)}`);
});
test('鯨豚噴氣鏡頭往上移：矮的、畫面外的、看不到水面的不移；LEAP_CAM.blows 關掉就都不移（規格 2）', async () => {
  assert.equal(maxLift(await blowShow('dolphin', 0, 1)), 0, '長吻飛旋海豚的噴氣很矮'); assert.equal(maxLift(await blowShow('orca', 0, 1, { look: 4 })), 0, '虎鯨幼鯨');
  assert.ok(maxLift(await blowShow('orca', 0, 1)) < 0.2 * R.CREATURE_PXM, '虎鯨成年雄鯨：幾乎不移');
  assert.equal(maxLift(await blowShow('bluewhale', 0, 1, { dx: 4000 })), 0, '噴氣孔在畫面外'); assert.equal(maxLift(await blowShow('bluewhale', 0, 20)), 0, '人在 20 公尺，看不到水面');
  try { R.LEAP_CAM.blows = false; assert.equal(maxLift(await blowShow('bluewhale', 1, 1)), 0, '關掉'); } finally { R.LEAP_CAM.blows = true; }
  assert.ok(maxLift(await leapShow('dolphin', 0, R.PXM)) > 60, '跳的時候照舊會移');
});

test('鏡頭往上移：畫面往上移之後看得到的，房主也當成在畫面裡，照常每次都送', async () => {
  const { camera } = await import('../dist/js/sim/snapshot.js' + V) as typeof import('../src/sim/snapshot.js');
  assert.ok(R.LEAP_CAM.more <= R.NET_MARGIN, '多看到的天空不超過房主多算的那一圈');
  assert.equal(camera({ x: 0, y: 0 }, R.VIEW_W, R.VIEW_H, 1)[1], -R.CAM.sky, '房主用的鏡頭不變');
});

/* ---------- 落水的水流和驚逃（規格 8.4「水下的推力」「小魚驚逃」） ---------- */
const { hitOf, bodyOf, pushOf, driftAt, flowAt, sway, swirl, shove, hullOf, flowAround, waveOf, waveHeight } = await import('../dist/js/sim/impact.js' + V) as typeof import('../src/sim/impact.js');
const { leapTrip, blastEvent, blastFrom } = await import('../dist/js/sim/surfacing.js' + V) as typeof import('../src/sim/surfacing.js');
const { diverPush, moveDiver } = await import('../dist/js/sim/move.js' + V) as typeof import('../src/sim/move.js');
type Push = ReturnType<typeof pushOf>;
const pushBy = (key: string, i = 0) => pushOf(SPECIES[SP[key]], 0, i);
/** 從 8 公尺深起跳、在 x 落水的一次全力跳的事件 */
function landing(key: string, x: number, at: number, i = 0) { const c = { sp: SP[key], look: 0 }, tr = leapTrip({ ...c, x: 0, y: 8 * R.PXM }, i, 1, 60); return blastEvent(c, { ...tr, land: { ...tr.land, x } }, at); }
/** 在 x 落水、再過 wait 秒落下的一次全力跳（不用真的放一隻鯨魚）。跟遊戲裡一樣從事件做出來 */
function landAt(g: Game, key: string, x: number, wait = 0.5, i = 0) { const b = blastFrom(landing(key, x, g.time + wait, i), SPECIES); g.blasts.push(b); return b; }
/** 同上，但只留波、拿掉沉下去的身體帶動的水 */
function waveAt(g: Game, key: string, x: number, wait = 0.5) { const b = landAt(g, key, x, wait); b.sink = { ...b.sink, reach: -1e9 }; return b; }
/** 停在 (x 公尺, z 公尺深) 的水：[最大流速, 最多被帶開多遠] */
const most = (k: Push, x: number, z: number): [number, number] => { let v = 0, d = 0; for (let t = 0.001; t < k.life; t += 0.02) { v = Math.max(v, Math.hypot(...flowAt(k, x, z, t))); d = Math.max(d, Math.hypot(...driftAt(k, x, z, t))); } return [v, d]; };

test('水下的推力：流速和被帶開多遠跟研究、跟直接積分一樣；離兩倍遠弱八倍；波過去之後回到原位（規格 8.4）', () => {
  // 研究（research/impact/breach-physics.md 第三部分第 4 節）用的輸入：衝量 169,172、接觸半徑 2.57 公尺。寫死在這裡，跟遊戲裡大翅鯨現在的數字無關
  const a = 2.573, k: Push = { ...pushBy('humpback'), a, size: 169172 / (2 * Math.PI * R.WATER_RHO * Math.sqrt(R.GRAVITY) * a ** 2.5) };
  for (const [x, z, v, d] of [[0, 2, 1.206, 0.497], [0, 5, 0.243, 0.122], [0, 10, 0.044, 0.028], [5, 2, 0.326, 0.162], [5, 5, 0.109, 0.069], [10, 5, 0.05, 0.032], [20, 2, 0.108, 0.05]]) {
    const [gv, gd] = most(k, x, z);
    assert.ok(Math.abs(gv - v) < Math.max(0.03 * v, 0.0015) && Math.abs(gd - d) < Math.max(0.03 * d, 0.0015), `旁邊 ${x} 公尺、${z} 公尺深：流速 ${gv}（${v}）、帶開 ${gd}（${d}）`);
  }
  // 表和公式：直接積分一次（J₀、J₁ 用級數）。輸入從 hitOf 來，跳的高度改了也照樣對
  const J = (n: number, x: number) => { let term = n ? x / 2 : 1, sum = term; for (let m = 1; m < 60; m++) { term *= -(x * x / 4) / (m * (m + n)); sum += term; } return sum; };
  for (const [key, i] of [['humpback', 0], ['orca', 0], ['manta', 0]] as const) {
    const h = hitOf(SPECIES[SP[key]], 0, i), p = pushBy(key, i), c = h.impulse / (2 * Math.PI * R.WATER_RHO), unit = p.size;
    for (const [x, z, t] of [[0, 0.8, 0.5], [1, 1, 1], [-2, 0.6, 1.5], [3, 2, 3], [6, 0.4, 5]].map(q => [q[0] * h.radius, q[1] * h.radius, q[2] * Math.sqrt(h.radius / R.GRAVITY)])) {
      let out = 0, down = 0; const dk = 0.004 / h.radius;
      for (let q = dk / 2; q < 7 / h.radius; q += dk) { const w = Math.sqrt(R.GRAVITY * q), e = c * q * q * Math.exp(-((q * h.radius) ** 2) / 4 - q * z) * Math.sin(w * t) / w * dk; out += e * J(1, q * x); down += e * J(0, q * x); }
      const got = driftAt(p, x, z, t);
      assert.ok(Math.hypot(got[0] - out, got[1] - down) < 0.02 * unit, `${key} ${x} ${z} ${t}：${got}，應該 ${[out, down]}`);
    }
  }
  const w = pushBy('humpback'), I = hitOf(SPECIES[SP.humpback], 0, 0).impulse, v0 = (z: number) => flowAt(w, 0, z, 0.01)[1];
  assert.ok(Math.abs(v0(12) / v0(24) - 8) < 1, '深兩倍、弱八倍 ' + v0(12) / v0(24)); assert.ok(Math.abs(v0(20) / (I / (Math.PI * R.WATER_RHO * 8000)) - 1) < 0.06, '遠處約 I÷(πρz³)');
  assert.ok(flowAt(w, 0, 5, 0.01)[1] > 0 && flowAt(w, 5, 5, 0.01)[0] > 0 && flowAt(w, -5, 5, 0.01)[0] < 0, '一開始往下、往外推');
  assert.ok(flowAt(w, 0, 5, 1.5)[1] < 0.35 * v0(5), '約 √(z÷g) 秒內消失'); assert.deepEqual(driftAt(w, 0, 5, -1), [0, 0]);
  for (const x of [0, 5, 15]) assert.ok(Math.hypot(...driftAt(w, x, 5, 25)) < 0.005, '最後回到原位');
  for (const t of [1, 2, 4]) assert.ok(Math.abs(driftAt(w, 8, 0, t)[1] + waveHeight(waveOf(SPECIES[SP.humpback], 0, 0), 8, t)) < 0.02, '在水面剛好就是水面的波');
  assert.ok(pushOf(SPECIES[SP.humpback], 0, 0, 0.5).size < w.size, '跳得低，推力也小'); assert.ok(most(pushBy('dolphin'), 0, 2)[1] < 0.005, '海豚推不動人，不放大');
});

test('小魚受驚的距離：大翅鯨約 20 公尺，小的動物用同一條公式（規格 8.4）', () => {
  for (const s of SPECIES) if (s.impact) s.impact.landings.forEach((L, i) => {
    const h = hitOf(s, 0, i), k = pushOf(s, 0, i);
    assert.ok(Math.abs(k.startle ** 3 * Math.PI * R.WATER_RHO * h.tau - h.impulse / R.STARTLE_ACC) < 1e-6 * h.impulse / R.STARTLE_ACC, s.name + L.entry + '：那麼遠的地方，水的加速度剛好是門檻');
  });
  const m = (key: string, i = 0) => pushBy(key, i).startle;
  assert.ok(m('humpback') > 18 && m('humpback') < 22, '大翅鯨約 20 公尺 ' + m('humpback'));
  assert.ok(m('humpback') > m('sperm') && m('sperm') > m('orca') && m('orca') > m('orca', 1) && m('orca', 1) > m('dolphin') && m('dolphin') > m('mahi') && m('mahi') > m('flying'), '越小越近');
  const k = blastFrom(landing('humpback', 0, 0), SPECIES).k; assert.ok(Math.abs(k.startle * R.CREATURE_PXM - 2490) < 25, '畫面上約 2,490 像素（生物的尺）');
});

test('沉下去的身體帶動的水：公式跟一條偶極直接加起來一樣；剛好在畫出來的鯨魚身體外面的人被帶開的，跟身體推開的水一致（規格 8.4）', () => {
  // 獨立算一次：細長的橢球橫著（或順著）動，等於兩個焦點之間排一排偶極，強度照 (c² − s²)。水推開多少 ＝（1＋附加質量係數）× 體積 × 速度
  const direct = (H: ReturnType<typeof hullOf>, p: number, q: number, u: number, w: number): [number, number] => {
    const E = H.c / H.a, l = Math.log((1 + E) / (1 - E)), a0 = 2 * (1 - E * E) / E ** 3 * (l / 2 - E), b0 = 1 / E ** 2 - (1 - E * E) / (2 * E ** 3) * l, V = 4 / 3 * Math.PI * H.a * H.b ** 2, out: [number, number] = [0, 0], n = 4000;
    const r = H.b * Math.sqrt(Math.max(0, 1 - (p / H.a) ** 2)); let z = r + R.OFF_CENTRE; for (let i = 0; i < 400; i++) z += 0.2 * (R.OFF_CENTRE - z * (1 - r * r / (q * q + z * z)));   // 在流線上的哪裡
    for (let i = 0; i < n; i++) {
      const s = H.c * (2 * (i + 0.5) / n - 1), m = 1.5 * (1 - (s / H.c) ** 2) / n * V / (4 * Math.PI), mp = m * u * (1 + a0 / (2 - a0)), mq = m * w * (1 + b0 / (2 - b0)), d = Math.hypot(p - s, q, z), dot = 3 * (mp * (p - s) + mq * q) / d ** 5;
      out[0] += dot * (p - s) - mp / d ** 3; out[1] += dot * q - mq / d ** 3;
    }
    return out;
  };
  for (const key of ['humpback', 'orca', 'dolphin']) { const H = hullOf(SPECIES[SP[key]], 0, 0); for (const [p, q, u, w] of [[0, 1.4, 0, 1], [0.5, 3, 0, 1], [1.05, 1, 0, 1], [0.8, -2, 1, 0], [1.2, 0.5, 1, 1]]) { const x = p * H.a, y = q * H.b, a = flowAround(H, x, y, u, w), b = direct(H, x, y, u, w); assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.01, `${key} ${p} ${q}：${a}，應該 ${b}`); } }
  const H = hullOf(SPECIES[SP.humpback], 0, 0); assert.ok(Math.abs(4 / 3 * Math.PI * H.a * H.b ** 2 * R.WATER_RHO / bodyOf(SPECIES[SP.humpback], 0).mass - 1) < 0.01, '排開的水跟體重一樣重');
  // 停著不動的人：落水那一刻在畫出來的身體肚子下面 below 公尺（生物的尺），一步 dt 秒，被帶開幾像素
  const stay = (key: string, dx: number, below: number, dt = DT, wave = false) => {
    const b = blastFrom(landing(key, 0, 0), SPECIES), t = b.sink.track, p = { x: t[0][0] + dx, y: t[0][1] + b.sink.hull.b * R.CREATURE_PXM + below * R.CREATURE_PXM }, x = p.x, y = p.y; let far = 0, v = 0;
    for (let i = 0; i * dt < 6; i++) { const [mx, my] = (wave ? sway : shove)([b], p.x, p.y, i * dt, (i + 1) * dt); p.x += mx; p.y += my; far = Math.max(far, Math.hypot(p.x - x, p.y - y)); v = Math.max(v, Math.hypot(mx, my) / dt / R.CREATURE_PXM); }
    return { far, v, x: p.x - x, y: p.y - y };
  };
  const one = stay('humpback', 0, 1), three = stay('humpback', 0, 3);
  assert.ok(one.far > 80 && one.far < 102 && one.v > 1.2 && one.v < 1.6, '肚子下面 1 公尺：約 0.7 公尺、每秒 1.4 公尺 ' + JSON.stringify(one)); assert.ok(three.far > 46 && three.far < 68, '3 公尺：約 0.45 公尺 ' + three.far);
  assert.ok(stay('humpback', 0, 1, DT, true).far < one.far / 4, '在肚子正下方，波只是一小部分 ' + stay('humpback', 0, 1, DT, true).far);
  // 畫面上在鯨魚旁邊的人：離畫出來的頭前面 1、3、10 公尺（125、375、1,250 像素），水面下約 100 像素（規格「落水的尺」；用海的尺的話 3 公尺那裡只有 9 像素）
  const front = (m: number) => stay('humpback', 1000 + m * 125, -1.3).far; assert.ok(front(1) > 30 && front(3) > 18 && front(3) < 40 && front(10) > 8 && front(1) > front(3) && front(3) > front(10), `頭前面 ${[1, 3, 10].map(front)}`); assert.ok(stay('humpback', 0, 12).far < 5, '遠的沒有');
  assert.ok(one.far > stay('orca', 0, 1).far && stay('orca', 0, 1).far > stay('dolphin', 0, 1).far && stay('dolphin', 0, 1).far < 6, '越大推得越多；海豚不放大');
  for (const key of ['humpback', 'orca', 'n42_oceanicmanta']) for (const below of [0.3, 1, 2]) { const a = stay(key, 0, below), b = stay(key, 0, below, 0.016); assert.ok(Math.hypot(a.x - b.x, a.y - b.y) < 5, `${key} ${below}：一拍 33 毫秒和 16 毫秒差 ${Math.hypot(a.x - b.x, a.y - b.y)}`); }
  // 房主和加入的人：同一則事件
  assert.deepEqual(blastFrom(JSON.parse(JSON.stringify(landing('orca', 500, 3))), SPECIES), blastFrom(landing('orca', 500, 3), SPECIES));
});

test('沉下去的身體帶動的水：被帶著走的時候圈外照罰；懸停的魚被帶走之後自己游回原位；趴著的不動（規格 8.4）', () => {
  const g = mk(); g.ga = 99; const b = landAt(g, 'humpback', 0, 0.01), [bx, by] = b.sink.track[0], y = by + 164 + 125;
  me(g).x = bx; me(g).y = y; g.coach.x = bx + 6 * R.PXM; g.coach.y = y; run(g, 2.5); assert.equal(me(g).score, -2 * R.RING_FINE, '被帶著走：圈外照樣每秒罰'); assert.ok(me(g).y > y + 30);
  const fish = (key: string, r = 4) => { const g = mk(); g.coach.x = me(g).x = bx + 15 * R.PXM; me(g).y = y; const k = landAt(g, 'humpback', 0, 0.01); k.k = { ...k.k, startle: 0 }; const c = addCreature(g, key, bx, y, { look: 0, home: { x: bx, y, r } }); let far = 0; run(g, 20, () => { far = Math.max(far, Math.hypot(c.x - bx, c.y - y)); }); return [far, Math.hypot(c.x - bx, c.y - y), c.st] as const; };
  const [far, end, st] = fish('bfly'); assert.ok(far > 15, '被帶開 ' + far); assert.ok(end < 6 && st === 'idle', `游回原位 ${end} ${st}`);
  assert.equal(fish('star', 0)[0], 0, '海星不動');
});

test('落水的波推人：5 公尺深約 12 公分（用生物的尺換成像素），推完回到原位；一拍多長都一樣；房主和加入的人算出來一模一樣（規格 8.4）', () => {
  const g = mk(); me(g).x = o(-100); me(g).y = 5 * R.CREATURE_PXM; g.coach.x = o(-300);
  const b = waveAt(g, 'humpback', o(-100)), x0 = me(g).x, y0 = me(g).y, want = most(b.k, 0, 5)[1] * R.CREATURE_PXM;
  let far = 0; run(g, 12, () => { far = Math.max(far, me(g).y - y0); });
  assert.ok(Math.abs(far / want - 1) < 0.1 && far > 10 && far < 20, `被帶開 ${far} 像素，應該約 ${want}（12 公分 × 125）`);
  assert.ok(Math.hypot(me(g).x - x0, me(g).y - y0) < 2, '波過去之後回到原位'); assert.equal(me(g).score, 0);
  run(g, b.k.life); assert.equal(g.blasts.length, 0, '水平靜之後拿掉');
  // 加入的人：同一則事件經過 JSON，用自己的每一幀（16 毫秒、不整齊）算
  const h = mk(); h.time = 20; const host = landAt(h, 'humpback', o(-60)), ev = landing('humpback', o(-60), 20.5), guest = blastFrom(JSON.parse(JSON.stringify(ev)), SPECIES);
  assert.deepEqual(guest, host, '同一則事件做出同一個推力');
  assert.deepEqual(diverPush([guest], { x: 0, y: 200 }, 20.6, 20.63), diverPush([host], { x: 0, y: 200 }, 20.6, 20.63), '同一段時間、同一個地方：推的一模一樣');
  const p = { x: o(-90), y: 3 * R.PXM }, q = { ...p }; let apart = 0, ti = 20;
  for (let t = 20; t < 32; t += DT) {
    moveDiver(h.seed, p, 0.3, 0, R.DIVER_SPEED * 0.1, DT, diverPush([host], p, t, t + DT));
    while (ti < t + DT - 1e-9) { const n = Math.min(t + DT, ti + 0.016); moveDiver(h.seed, q, 0.3, 0, R.DIVER_SPEED * 0.1, n - ti, diverPush([guest], q, ti, n)); ti = n; }
    apart = Math.max(apart, Math.hypot(p.x - q.x, p.y - q.y));
  }
  assert.ok(apart < 2, '兩邊的位置最多差不到 2 像素 ' + apart);
  // 一共被帶開多少只看時間的頭尾
  const whole = sway([host], 100, 300, 20, 24), parts = [0, 1, 2, 3].map(i => sway([host], 100, 300, 20 + i, 21 + i)).reduce((s, v) => [s[0] + v[0], s[1] + v[1]]);
  assert.ok(Math.hypot(whole[0] - parts[0], whole[1] - parts[1]) < 1e-9);
  assert.equal(shove([host], 100, R.BREATH_TOP, 20, 21, 0, 1)[1], 0, '浮在水面的上下由水面的波畫，不重複推');
});

test('水流推人：不會被推進礁石、沙裡、水面外；僵住的也推；入水中和被拖著的不推；沒有落水時跟以前一樣（規格 8.4）', () => {
  const g = mk(3); g.coach.x = o(-300);
  const [a, b, c] = [...g.divers.values()]; a.x = b.x = c.x = o(-100); a.y = b.y = c.y = 7 * R.PXM; a.stun = 3; b.tow = true; c.lock = 99; c.y = o(-9);
  landAt(g, 'humpback', o(-100), 0.05); run(g, 0.7);
  assert.ok(a.y > 7 * R.PXM + 20, '僵住的被帶著走 ' + a.y); assert.equal(b.y, 7 * R.PXM);
  const whale = blastFrom(landing('humpback', 0, 0), SPECIES);
  for (let seed = 1; seed < 12; seed++) for (let x = 60; x < 400; x += 37) {   // 正常的海底，貼著礁石和沙地的人
    const p = { x: o(x), y: groundY(seed, o(x)) - R.DIVER_HH - 1 }, k = { ...whale, x: o(x - 8), k: { ...whale.k, size: 8 } };   // 十倍強的水，才推得到
    if (solidAt(seed, p.x, p.y, R.DIVER_HW, R.DIVER_HH)) continue;
    for (let t = 0; t < 4; t += DT) { moveDiver(seed, p, 0, 0, 0, DT, diverPush([k], p, t, t + DT)); assert.ok(!solidAt(seed, p.x, p.y, R.DIVER_HW, R.DIVER_HH) && p.y >= R.DIVER_TOP && p.y <= S, `種子 ${seed} x ${x}`); }
  }
  assert.deepEqual(diverPush([], { x: 0, y: 0 }, 0, 1), [0, 0]);
});

test('被落水的水流推出圈外、推去碰到珊瑚，跟自己游過去的一樣罰（規格 7、8.4）', () => {
  // 本來就在圈外：有沒有落水，罰的一樣
  const outside = (whale: boolean) => { const g = mk(); g.ga = 99; g.coach.x = o(-100); g.coach.y = me(g).y = 3 * R.PXM; me(g).x = o(-100) - 6 * R.PXM; if (whale) landAt(g, 'humpback', me(g).x, 0.01); run(g, 2.5); return me(g).score; };
  assert.equal(outside(false), -2 * R.RING_FINE); assert.equal(outside(true), outside(false), '正被水推著也照樣每秒罰');
  // 本來在圈內、停著不動，被大翅鯨肚子下面的水帶出去
  const edge = (whale: boolean, tl = 99) => {
    const g = mk(); g.tl = tl; const b = landAt(g, 'humpback', 0, 0.01), [bx, by] = b.sink.track[0]; if (!whale) g.blasts.length = 0;
    me(g).x = bx; me(g).y = g.coach.y = by + 164 + R.CREATURE_PXM; g.coach.x = bx + 3.75 * R.PXM;
    assert.ok(coachDist(g.coach, me(g)) < R.RING_M * R.PXM, '一開始在圈內'); return g;
  };
  const gather = (whale: boolean) => {
    const g = edge(whale); g.ga = 99; let out = 0, fines = 0;   // 連續在圈外每滿 1 秒罰一次，回到圈內重新算
    run(g, 8, () => { out = coachDist(g.coach, me(g)) > R.RING_M * R.PXM ? out + 1 : 0; if (out && out % 30 === 0) fines++; });
    return [me(g).score, fines];
  };
  assert.deepEqual(gather(false), [0, 0], '沒有落水：一直在圈內'); const [score, fines] = gather(true);
  assert.ok(fines >= 2, '被推出圈外好幾秒 ' + fines); assert.ok(Math.abs(score / -R.RING_FINE - fines) <= 1, `在圈外幾秒就罰幾次：${score}、${fines}`);
  // 100 bar 那一刻正好被推在圈外
  const mid = (whale: boolean) => { const g = edge(whale, 2); run(g, 2.1); assert.equal(g.ph, PH.DEPLOY); return me(g).score; };
  assert.equal(mid(false), 0); assert.equal(mid(true), -R.MID_FINE, '100 bar 那一次照罰');
  // 岸潛的淺水：停在珊瑚上方沒碰到，被推下去才碰到
  const touching = (seed: number, x: number, y: number) => coralAt(seed, x - R.DIVER_HW + R.TOUCH_PAD, x + R.DIVER_HW - R.TOUCH_PAD, y - R.DIVER_HH + R.TOUCH_PAD, y + R.DIVER_HH - R.TOUCH_PAD);
  let hit = 0;
  for (let seed = -1; seed > -40 && !hit; seed--) for (let x = o(200); x < o(900) && !hit; x += o(2)) {
    let y = groundY(seed, x) - R.DIVER_HH - 2;
    if (y < 400 || y > 600 || solidAt(seed, x, y, R.DIVER_HW, R.DIVER_HH) || !touching(seed, x, y)) continue;
    while (touching(seed, x, y)) y--;
    y -= 8;
    const still = (whale: boolean) => { const g = mk(1, seed); me(g).x = x; me(g).y = y; g.coach.x = x - o(300); if (whale) landAt(g, 'humpback', x, 0.01); run(g, 1.5); return me(g).score; };
    assert.equal(still(false), 0, '沒有落水：沒碰到'); assert.equal(still(true), -R.CORAL_FINE, '被推去碰到珊瑚照罰'); hit = 1;
  }
  assert.ok(hit, '找到一叢淺水的珊瑚來測');
});

test('落水的波推生物：在游的、懸停的會被帶開再回來；趴著的、住洞的、睡覺的、躲著的不動（規格 8.4）', () => {
  const twin = (key: string, y: number, init: Partial<Creature> = {}) => {   // 同一隻生物、同一條亂數，有沒有落水各跑一次
    const go = (whale: boolean) => {
      const g = mk(); g.coach.x = o(-300); me(g).x = o(-100) + 15 * R.PXM; me(g).y = y; g.time = 10;
      const c = addCreature(g, key, o(-100) + 40, y, { look: 0, rng: 5, ph: 1, ...init });
      if (whale) { waveAt(g, 'humpback', o(-100), 0.01); g.blasts[0].k = { ...g.blasts[0].k, startle: 0 }; }   // 只看推力，不要驚逃
      const path: [number, number][] = []; run(g, 12, () => path.push([c.x, c.y])); return path;
    };
    const a = go(false), b = go(true), gap = a.map((p, i) => Math.hypot(p[0] - b[i][0], p[1] - b[i][1]));
    return [Math.max(...gap), gap[gap.length - 1]];
  };
  const y = 5 * R.CREATURE_PXM, hover = { home: { x: o(-100) + 40, y, r: 4 } };
  for (const [key, init, at = y] of [['bfly', hover], ['lion', hover], ['bump', {}], ['i3_physalia', {}, 2 * R.CREATURE_PXM]] as [string, Partial<Creature>, number?][]) { const [far, end] = twin(key, at, init); assert.ok(far > 4 && far < 25, `${sz(key).name} 被帶開 ${far}`); assert.ok(end < 3, `${sz(key).name} 回到原位 ${end}`); }
  assert.ok(twin('sgt', y)[0] > 4, '成群的也被帶開');
  for (const [key, init] of [['star', {}], ['ray', {}], ['moray', {}], ['i1_flamboyant', hover], ['bfly', { ...hover, st: 'sleep', asleep: true }], ['bfly', { ...hover, st: 'hide', t: 99 }]] as [string, Partial<Creature>][]) assert.equal(twin(key, y, init)[0], 0, sz(key).name + ' 不動');
});

test('小魚驚逃：範圍內的用原本的逃法往外逃一次；範圍外的、大的、不會逃的、趴著的、睡著的、自己的同伴不會（規格 8.4）', () => {
  const land = (key: string, dist: number, init: Partial<Creature> = {}, by = 'humpback', depth = 6) => {
    const g = mk(), X = o(-250), b = landAt(g, by, X, 0.2), x = X + Math.sqrt(Math.max(0, (dist * b.k.startle) ** 2 - depth * depth)) * R.CREATURE_PXM, y = depth * R.CREATURE_PXM;
    g.coach.x = me(g).x = x; me(g).y = S - o(20);   // 人在魚的正下方很遠：離人太遠的生物不算（ACTIVE_R）
    const c = addCreature(g, key, x, y, { look: 0, home: { x, y, r: 3 }, ...init }); run(g, 0.3); return { c, x };
  };
  let q = land('bfly', 0.9); assert.equal(q.c.st, 'flee'); assert.ok(q.c.vx > 0 && q.c.vy >= 0, '往外、往下逃'); assert.equal(land('bfly', 1.1).c.st, 'idle', '太遠的沒感覺');
  assert.ok(land('bait', 0.9).c.panic > 0, '成群的驚慌'); assert.equal(land('bait', 1.1).c.panic, 0);
  assert.ok(['dive', 'hide'].includes(land('clown', 0.9).c.st), '小丑魚躲進去'); assert.equal(land('goat', 0.9).c.st, 'flee', '巡游的小魚');
  for (const key of ['lion', 'puffer', 'cuttle', 'manta', 'btip', 'jelly', 'star', 'ray']) { const st = land(key, 0.5).c.st; assert.ok(st === 'idle' || st === 'cruise' || st === 'return', sz(key).name + ' 不逃（被水帶走的會游回來） ' + st); }
  assert.equal(land('bfly', 0.5, { st: 'sleep', asleep: true }).c.st, 'sleep'); assert.equal(land('mobula', 0.5, {}, 'mobula', 1).c.panic, 0, '自己的同伴不逃'); assert.ok(land('bait', 0.5, {}, 'mobula', 0.8).c.panic > 0);
  assert.equal(land('bfly', 1.1, {}, 'dolphin', 2).c.st, 'idle'); assert.equal(land('bfly', 0.8, {}, 'dolphin', 2).c.st, 'flee', '海豚也一樣，只是近很多');
});

test('教練也會被水帶開，然後回到原本的深度和路線；安全停留時深度不跑掉（規格 8.4）', () => {
  const g = mk(); g.coach.x = o(-100); g.coach.y = R.STOP_DEPTH; g.ph = PH.STOP; g.pt = 15; g.t2 = 60; me(g).x = o(-100) + 60; me(g).y = R.STOP_DEPTH; landAt(g, 'humpback', o(-100) - 100, 0.5);
  let far = 0, apart = 0; run(g, 12, () => { far = Math.max(far, Math.hypot(g.coach.x - o(-100), g.coach.y - R.STOP_DEPTH)); apart = Math.max(apart, coachDist(g.coach, me(g)) / R.PXM); });
  assert.ok(far > 15 && far < 110, '被帶開 ' + far); assert.ok(Math.abs(g.coach.y - R.STOP_DEPTH) < 3 && Math.abs(g.coach.x - o(-100)) < 40, `回來 ${g.coach.x - o(-100)} ${g.coach.y - R.STOP_DEPTH}`); assert.ok(apart < R.RING_M); assert.equal(me(g).score, 0);
  run(g, 5); assert.equal(g.ph, PH.ASCEND, '流程照走');
  for (const seed of [5, 21, 88]) {   // 帶隊時一路有鯨魚落在頭上：照樣往前，不卡在礁石裡
    const d = mk(1, seed); d.coach.stop = 0; d.coach.y = S - o(40); me(d).x = o(-300); let n = 0;
    run(d, 60, i => { me(d).x = d.coach.x - o(20); me(d).y = d.coach.y; if (i % 90 === 0) landAt(d, 'humpback', d.coach.x, 0.1); if (solidAt(seed, d.coach.x, d.coach.y, R.COACH_HW, R.COACH_HH)) n++; });
    assert.ok(d.coach.x > o(700), '有往前 ' + d.coach.x); assert.equal(n, 0, '沒有卡進礁石');
  }
});

test('起跳那一刻就送出落點和時間，跟真的落水同一刻、同一個地方，提早至少 1 秒（規格 8.4）', () => {
  for (const key of ['humpback', 'orca', 'flying', 'dolphin']) {
    const g = mk(); g.seed = 0; g.cr.length = 0; const c = addCreature(g, key, o(300), o(30), { look: 0, vx: o(20) }); me(g).x = g.coach.x = c.x; me(g).y = o(200); c.lcd = 0.01; c.left = undefined;
    let sent: (string | number)[] | undefined, sentAt = 0, landed: (string | number)[] | undefined, landedAt = 0;
    if (key === 'flying') { c.panic = 1; }
    run(g, 20, () => { for (const e of g.ev) { if (e[0] === 'w' && !sent) { sent = e; sentAt = g.time; } if (e[0] === 's' && !e[8] && !landed) { landed = e; landedAt = g.time; } } g.ev.length = 0; });
    assert.ok(sent && landed, key + ' 有跳'); assert.deepEqual(sent.slice(2, 8), landed.slice(2, 8), key + ' 落點和怎麼落一樣');
    assert.ok(landedAt - +sent[8] / 1000 >= -0.001 && landedAt - +sent[8] / 1000 < DT + 0.001, `${key} 時間差 ${landedAt - +sent[8] / 1000}`); assert.ok(+sent[8] / 1000 - sentAt > 0.95, `${key} 提早 ${+sent[8] / 1000 - sentAt} 秒`);
    assert.ok(JSON.stringify(sent).length < 64, '事件很小');
  }
});

test('落水的水花：出水、入水各一個事件，加入的人從事件算出同一個水花；海豚兩種落水方式照比例出現（規格 8.4）', async () => {
  const { beginLeap, tripPose } = await import('../dist/js/sim/surfacing.js' + V) as typeof import('../src/sim/surfacing.js');
  const { splashFrom, splashOf } = await import('../dist/js/sim/impact.js' + V) as typeof import('../src/sim/impact.js');
  const s = SPECIES[SP.dolphin], n = [0, 0];
  for (let i = 0; i < 400; i++) {
    const g = mk(); g.seed = 0; g.cr.length = 0;
    const c = addCreature(g, 'dolphin', o(300), o(30), { look: 0, vx: o(20) }); assert.ok(beginLeap(g, c));
    const tr = c.trip!; assert.ok(tr.kind === 'leap'); n[tr.landing]++;
    if (n[tr.landing] > 1) continue;
    const T = tr.tw + tr.T + tr.ts, nose = tripPose(s, { ...tr, t: tr.tw + tr.T })[0];
    if (s.impact!.landings[tr.landing].entry === 'head') assert.ok(nose > 0.4, '頭先入水：頭朝下 ' + nose); else assert.ok(Math.abs(nose) < 0.05, '側面落水：身體放平 ' + nose);
    const ev: (string | number)[][] = []; me(g).x = g.coach.x = c.x;
    for (let j = 0; j < T * 30 + 2; j++) { stepGame(g, DT); ev.push(...g.ev.filter(e => e[0] === 's')); g.ev.length = 0; }
    assert.equal(ev.length, 2, '出水、入水各一個');
    const wire = JSON.parse(JSON.stringify(ev)) as (string | number)[][], land = splashFrom(wire[1], SPECIES), want = splashOf(s, 0, tr.landing);
    assert.ok(JSON.stringify(ev[1]).length < 40, '事件很小 ' + JSON.stringify(ev[1]));
    assert.ok(Math.abs(land.high - want.high * R.CREATURE_PXM) < 1 && Math.abs(land.dur - want.dur) < 0.01, '從事件算出來的跟房主一樣，用生物的尺（1 公尺 125 像素）');
    assert.ok(Math.abs(splashFrom(wire[0], SPECIES).high - splashOf(s, 0, 1).high * R.CREATURE_PXM) < 1, '不管這次怎麼落水，出水的水花都跟頭先入水一樣高');
  }
  assert.ok(Math.abs(n[0] / 400 - s.impact!.landings[0].p) < 0.08, '側面落水的比例 ' + n);
  // 離水面很近才起跳：衝不到全速，跳得低，水花也照實際的高度變小
  const g = mk(); g.seed = 0; const c = addCreature(g, 'flying', o(300), o(4), { look: 0, vx: o(20) }); g.cr = [c]; assert.ok(beginLeap(g, c)); me(g).x = g.coach.x = c.x;
  const ev: (string | number)[][] = []; let top = 0; run(g, 3, () => { top = Math.max(top, -c.y); ev.push(...g.ev.filter(e => e[0] === 's')); g.ev.length = 0; });
  assert.ok(+ev[0][7] > 0 && +ev[0][7] < 100, '力道不到全力 ' + JSON.stringify(ev)); assert.ok(Math.abs(top - splashOf(SPECIES[SP.flying], 0, 0, +ev[0][7] / 100).high / R.SPLASH_C.head * R.CREATURE_PXM) < 3, '水花用的高度就是這次實際跳的高度 ' + top);
});

test('翻身時畫面上永遠只有一隻，而且不會薄成一條線：軀幹的厚度全程不變、樣子連續變化，翻完剛好是上下顛倒的原圖（規格 8.4）', async () => {
  const { trunkOf, rollArt } = await import('../dist/js/client/roll.js' + V) as typeof import('../src/client/roll.js');
  const rollers = SPECIES.filter(s => s.leap && (s.leap === 'breach' || s.leap === 'spin'));
  assert.deepEqual(rollers.map(s => s.key).sort(), ['humpback', 'mola', 'sperm', 'thresher'], '會翻身的就是規格寫的這四種');
  for (const s of rollers) for (const L of s.looks) {
    const w = Math.max(...L.rows.map(r => r.length)), h = L.rows.length, keys = Object.keys(L.pal), art = new Uint32Array(w * h);
    L.rows.forEach((row, j) => [...row].forEach((k, i) => { art[j * w + i] = keys.indexOf(k) + 1; }));   // 每種顏色一個號碼，0 是透明
    const trunk = trunkOf(art, w, h, s.fluke !== undefined), at = (cos: number, mirror = false) => { const out = new Uint32Array(w * h); rollArt(art, w, h, trunk, cos, mirror, out); return out; };
    const flip = art.map((_, i) => art[(h - 1 - Math.floor(i / w)) * w + i % w]), back = art.map((_, i) => art[Math.floor(i / w) * w + w - 1 - i % w]);
    assert.ok(at(1).every((v, i) => v === art[i]), s.name + '：還沒翻就是原圖');
    assert.ok(at(-1).every((v, i) => v === flip[i]), s.name + '：翻完是上下顛倒的原圖');
    assert.ok(at(1, true).every((v, i) => v === back[i]), s.name + '：頭朝左是左右相反的原圖');
    const area = (a: Uint32Array) => a.reduce((n, v) => n + (v ? 1 : 0), 0), one = area(art);
    const solid = trunk.top.reduce((n, t, x) => n + trunk.bottom[x] - t, 0);   // 軀幹佔幾格
    let was = one;
    for (let deg = 2; deg <= 180; deg += 2) {
      const a = at(Math.cos(deg * Math.PI / 180)), n = area(a);
      assert.ok(n <= one * 1.03, `${s.name} 翻 ${deg} 度：畫出來 ${n} 格，不能比一隻（${one} 格）多`);   // 疊兩張的話會多出一大截
      assert.ok(n >= solid * 0.93, `${s.name} 翻 ${deg} 度：畫出來 ${n} 格，至少要有軀幹的 ${solid} 格`);   // 壓扁的話會少到接近 0
      assert.ok(Math.abs(n - was) < one * 0.06, `${s.name} 翻 ${deg} 度：大小連續變化 ${was} → ${n}`);
      was = n;
    }
  }
});

/* ---------- 沿著礁石來回（規格 8.4「沿著礁石來回」） ---------- */
test('黃唇青斑海蛇沿著礁石來回找吃的：永遠頭朝前、探洞才停、到這一片礁石的邊才掉頭，不離開礁石、不進石頭，照樣上水面換氣；加入的人看到的位置和朝向跟房主一樣（規格 8.4「沿著礁石來回」）', async () => {
  const { reefRange, cruiseY, reefY } = await import('../dist/js/sim/patrol.js' + V) as typeof import('../src/sim/patrol.js');
  const { facing, terrainBox } = await import('../dist/js/sim/creatures.js' + V) as typeof import('../src/sim/creatures.js');
  const { posePoint } = await import('../dist/js/sim/pose.js' + V) as typeof import('../src/sim/pose.js');
  const s = SPECIES[SP.snake], P = s.patrol!, len = s.looks[0].w, v = P.v * R.CREATURE_PXM;
  assert.deepEqual(SPECIES.filter(q => q.patrol).map(q => q.key), ['snake']); assert.equal(s.move, 'cruise');
  for (const seed of [7, 12, -7, -12]) {
    const g = mk(1, seed), d = me(g); let x = 0; for (let i = 12; !x; i++) if (reefRange(g, s, i * R.CELL)) x = i * R.CELL;
    const c = addCreature(g, 'snake', x, cruiseY(g, s, x)), w = c.patrol!, name = `海蛇 ${seed}`; assert.ok(w.x0 < x && w.x1 > x && w.x1 - w.x0 <= 2 * R.HOME_R && w.x1 - w.x0 >= len * 2, name + '：範圍 ' + [w.x0, x, w.x1]);
    let probes = 0, turns = 0, breaths = 0, off = 0, swum = 0, n = 0, farL = 1e9, farR = -1e9;
    for (let i = 0; i < 900 * 30; i++) {
      g.ph = PH.BOTTOM; d.x = g.coach.x = c.x - o(120); d.y = o(100); const px = c.x, py = c.y, st = c.st, f0 = facing(c), rest = w.rest, probing = rest > DT;
      stepGame(g, DT); const f = facing(c), dx = c.x - px;
      assert.ok(f !== 0 && dx * f >= -1e-6, `${name} 第 ${(i * DT).toFixed(1)} 秒：頭朝 ${f}，卻往 ${dx.toFixed(2)} 走`);
      assert.ok(c.st === 'cruise' || c.st === 'surface', name + ' ' + c.st);
      const row = snapFor(g, makeSnap(g), 'P0').cr.find(q => q[0] === c.id)!; g.ev = [];
      assert.ok(Math.abs((row[2] ?? 0) - c.x) <= 0.5 && Math.abs((row[3] ?? 0) - c.y) <= 0.5 && row[5] === f, name + '：加入的人收到一樣的位置和朝向');
      if (st !== 'surface' && c.st === 'surface') breaths++;
      if (c.y > c.hh) assert.ok(!solidAt(seed, c.x, c.y, ...terrainBox(c)), name + '：不進石頭');
      if (c.st !== 'cruise' || st !== 'cruise') continue;
      n++; swum += Math.abs(dx); farL = Math.min(farL, c.x); farR = Math.max(farR, c.x);
      assert.ok(Math.hypot(dx, c.y - py) < 2 * v * DT + 1e-6, name + '：游得慢'); assert.ok(Math.abs(c.tilt!) <= R.PATROL.steep, name + '：最多斜這麼多');
      if (probing && w.rest > 0) { assert.equal(dx, 0, name + '：探洞的時候停著'); }
      if (!rest && w.rest > 0) { probes++; const nose = posePoint(s.looks[0], len / 2, 0, [R.PATROL.nose, 1, 0])[1]; assert.ok(c.y + nose > reefY(g, c, c.x) - o(3), name + '：探洞時頭低到礁石旁邊'); }
      if (f !== f0) { turns++; assert.ok(rest > 0 || c.x <= w.x0 + 1 || c.x >= w.x1 - 1, name + '：探完洞、或在礁石的邊才掉頭'); assert.ok(Math.min(c.x - w.x0, w.x1 - c.x) < R.PATROL.ramp + 1, name + '：在礁石的邊才掉頭'); }
      if (c.x < w.x0 - 1 || c.x > w.x1 + 1) off++;
      assert.ok(Math.abs(c.y - cruiseY(g, c, c.x)) < R.PATROL.over + o(8), name + '：貼著礁石游');
    }
    assert.ok(breaths >= 4, name + '：換氣 ' + breaths); assert.ok(probes >= 8 && turns >= 4, `${name}：探 ${probes} 個洞、掉頭 ${turns} 次`); assert.ok(off / n < 0.03, name + '：離開這一片礁石的時間 ' + off / n);
    assert.ok(farR - farL > (w.x1 - w.x0) * 0.8, name + '：整片礁石都游到'); assert.ok(swum / (n * DT) > v * 0.6, `${name}：平均每秒 ${(swum / (n * DT)).toFixed(1)} 像素，大部分時間在游`);
  }
});
test('黃唇青斑海蛇一次上來換 1～3 口：隔幾秒照資料，中間身體在水面下、不掉頭，換完落在同一片礁石上；加入的人看到一樣多口（規格 8.4「一輪換幾口氣」）', async () => {
  const { reefRange, cruiseY } = await import('../dist/js/sim/patrol.js' + V) as typeof import('../src/sim/patrol.js'), { holeAt } = await import('../dist/js/sim/surfacing.js' + V) as typeof import('../src/sim/surfacing.js');
  const { blowholeOf } = await import('../dist/js/sim/pose.js' + V) as typeof import('../src/sim/pose.js');
  const { facing } = await import('../dist/js/sim/creatures.js' + V) as typeof import('../src/sim/creatures.js');
  const s = SPECIES[SP.snake], b = s.bout!, seen = [0, 0, 0, 0];
  for (const seed of [7, 12, -7, -12]) {
    const g = mk(1, seed), d = me(g); let x = 0; for (let i = 12; !x; i++) if (reefRange(g, s, i * R.CELL)) x = i * R.CELL;
    const c = addCreature(g, 'snake', x, cruiseY(g, s, x)), w = c.patrol!, name = `海蛇 ${seed}`; assert.equal(c.left, undefined, '遇到的時候在礁石上，不在一輪中間');
    let round: number[] = [], up = false, shown = 0, seenUp = false, turns = 0;
    for (let i = 0; i < 1500 * 30; i++) {
      g.ph = PH.BOTTOM; d.x = g.coach.x = c.x - o(120); d.y = o(100); const f = facing(c), was = c.st; stepGame(g, DT);
      const out = c.trip?.kind === 'breath' && holeAt(c.trip, c.trip.t)[1] < 0; if (out && !up) round.push(g.time); up = out;
      const row = snapFor(g, makeSnap(g), 'P0').cr.find(q => q[0] === c.id)!, drawn = c.st === 'surface' && (row[3] ?? 0) + blowholeOf(s.looks[0], [((row[7] as number | undefined) ?? 0) / 100, 1, 0])![1] < -1; if (drawn && !seenUp) shown++; seenUp = drawn; g.ev = [];
      if (was === 'surface' && facing(c) !== f) turns++;
      if (round.length && c.st === 'surface' && c.trip?.kind === 'breath' && c.trip.left) assert.ok(c.y < R.CREATURE_PXM * 0.5, name + '：兩口中間留在水面附近 ' + c.y);
      if (c.st === 'surface' || !round.length) continue;
      seen[round.length]++; assert.equal(shown, round.length, name + '：加入的人看到一樣多口');
      for (let k = 1; k < round.length; k++) { const gap = round[k] - round[k - 1]; assert.ok(gap > b.gap[0] - 0.1 && gap < b.gap[1] + 0.1, `${name}：隔 ${gap.toFixed(2)} 秒，應該 ${b.gap}`); }
      assert.ok(c.x > w.x0 - s.hw && c.x < w.x1 + s.hw, `${name}：落在同一片礁石上 ${[w.x0, c.x, w.x1].map(Math.round)}`); assert.ok(Math.abs(c.y - cruiseY(g, c, c.x)) < R.PATROL.over + o(8), name + '：落在平常游的高度');
      round = []; shown = 0;
    }
    assert.equal(turns, 0, name + '：換氣換到一半不掉頭');
  }
  const n = seen[1] + seen[2] + seen[3]; assert.equal(seen.length, 4, '最多 3 口'); assert.ok(n >= 40 && Math.min(seen[1], seen[2], seen[3]) / n > 0.2, '1、2、3 口差不多一樣多：' + seen);
});
test('海蛇來回的時候照樣咬附近的花園鰻，咬完游回那一片礁石；教練照樣會停下來介紹牠（規格 8.4「沿著礁石來回」）', async () => {
  const { reefRange, cruiseY } = await import('../dist/js/sim/patrol.js' + V) as typeof import('../src/sim/patrol.js');
  const s = SPECIES[SP.snake], g = mk(1, 7), d = me(g); let x = 0; for (let i = 12; !x; i++) if (reefRange(g, s, i * R.CELL)) x = i * R.CELL;
  const c = addCreature(g, 'snake', x, cruiseY(g, s, x)), eel = addCreature(g, 'geel', x + o(20), c.y); c.pcd = 0.5; c.air = 1e9; let hunted = false, face = 0;
  run(g, 60, () => { g.ph = PH.BOTTOM; d.x = g.coach.x = c.x - o(120); d.y = o(100); if (face) { assert.equal(Math.sign(c.vx), face, '咬完照原本的方向繼續游，不會馬上又掉頭'); face = 0; } if (c.st === 'hunt') { hunted = true; if (eel.dead || Math.hypot(eel.x - c.x, eel.y - c.y) < s.prey!.speed * DT * 2) face = Math.sign(c.vx); } });
  assert.ok(hunted && eel.dead, '咬到花園鰻'); assert.equal(c.st, 'cruise'); assert.ok(c.x > c.patrol!.x0 - 1 && c.x < c.patrol!.x1 + 1, '回到那一片礁石');
  const g2 = mk(1, 7), k = addCreature(g2, 'snake', x, cruiseY(g2, s, x)); g2.coach.x = x - g2.coach.dir * o(30); g2.coach.y = k.y - o(10); g2.coach.stop = 0; g2.coach.gap = 0; me(g2).x = g2.coach.x; me(g2).y = g2.coach.y;
  run(g2, 6); assert.ok(k.shown, '教練介紹過海蛇');
});
test('生成：海蛇只放在夠寬的礁石上，礁石太小的不放（規格 8.4「沿著礁石來回」）', async () => {
  const { reefRange } = await import('../dist/js/sim/patrol.js' + V) as typeof import('../src/sim/patrol.js');
  let n = 0;
  for (const seed of [3, 7, 21, -3, -7, -21]) { const g = mk(1, seed); for (let i = 8; i < 200; i++) spawnCell(g, i); for (const c of g.cr) if (SPECIES[c.sp].key === 'snake') { n++; assert.ok(c.patrol && reefRange(g, c, c.x), '在礁石上'); assert.ok(c.st === 'cruise' || c.st === 'surface'); } }
  assert.ok(n > 10, '有放 ' + n);
});

test('游的時候身體扭動：波從頭往尾巴跑、頭擺得小尾巴擺得大、游多遠扭多少、停下來就回到原本的圖（規格 8.4「扭動身體」）', async () => {
  const { swimOn, waveAt } = await import('../dist/js/client/undulate.js' + V) as typeof import('../src/client/undulate.js');
  const waves = SPECIES.flatMap(s => s.undulate && 'stride' in s.undulate ? [{ s, U: s.undulate }] : []);
  assert.deepEqual(waves.map(q => q.s.key).sort(), ['f2_undulatedmoray', 'honeycomb', 'moray', 'needle', 'snake', 'snowflake', 'whitemouth', 'yellowedge'], '會扭的就是規格寫的這些');
  for (const { s, U } of waves) {
    const len = s.looks[0].w, peak = (u: number) => Math.max(...Array.from({ length: 200 }, (_, i) => Math.abs(waveAt(U, u, i / 200))));
    assert.ok(peak(0) < peak(0.5) && peak(0.5) < peak(1), s.name + '：越往尾巴擺得越大');
    assert.ok(peak(0) < peak(1) * 0.4, s.name + '：頭擺得比尾巴小很多');
    for (let c = 0; c < 1; c += 0.13) assert.ok(Math.abs(waveAt(U, 0.4, c) / peak(0.4) - waveAt(U, 0.4 + 0.1 * U.wave, c + 0.1) / peak(0.4 + 0.1 * U.wave)) < 0.02, s.name + '：同一個波峰過一會兒跑到更後面');
    // 每秒游 0.5 個身長、游 3 秒；fps 不同的兩台電腦看到的一樣，往左游、往下游也一樣
    const swim = (fps: number, dx: number, dy: number, speed = 0.5) => { const w = { x: 0, y: 0, at: 0, cycles: 0, k: 0 }; for (let i = 1; i <= 3 * fps; i++) { const d = speed * len * i / fps; swimOn(w, U, len, d * dx, d * dy, i * 1000 / fps); } return w; };
    for (const [fps, dx, dy] of [[60, 1, 0], [25, 1, 0], [60, -1, 0], [60, 0, 1]]) {
      const w = swim(fps, dx, dy);
      assert.ok(Math.abs(w.cycles - 1.5 / U.stride) < 1e-6, `${s.name}：游 1.5 個身長扭 ${1.5 / U.stride} 個波（量到 ${w.cycles}）`); assert.equal(w.k, 1);
    }
    assert.ok(Math.abs(swim(60, 1, 0, 30).cycles - 3 * R.UNDULATE.maxHz) < 1e-6, s.name + '：衝得再快，每秒最多扭這麼多下');
    const w = swim(60, 1, 0), { x, cycles } = w;
    for (let i = 1; i <= 60; i++) swimOn(w, U, len, x, 0, 3000 + i * 1000 / 60);
    assert.equal(w.cycles, cycles, s.name + '：停著不會繼續扭'); assert.equal(w.k, 0, s.name + '：停下來回到原本的圖');
  }
});
/* ---------- 掉頭時身體彎過來（規格 8.4「掉頭時身體彎過來」） ---------- */
test('海蛇掉頭時身體彎過來：頭先轉、尾巴最後轉；身體一格一格接著不會斷；頭尾兩端跟平常游的圖完全一樣；離開翻面的那一點多遠轉完照資料（規格 8.4）', async () => {
  const { followTurn, bendNow, pathAt } = await import('../dist/js/sim/turn.js' + V) as typeof import('../src/sim/turn.js');
  const { limpOf, padOf, bendArt, roundSize, roundArt } = await import('../dist/js/client/undulate.js' + V) as typeof import('../src/client/undulate.js');
  assert.deepEqual(SPECIES.filter(q => q.undulate && 'turn' in q.undulate).map(q => q.key).sort(), ['f2_undulatedmoray', 'honeycomb', 'moray', 'needle', 'snake', 'snowflake', 'whitemouth', 'yellowedge'], '掉頭會彎的就是規格寫的這些');
  const s = SPECIES[SP.snake], L = s.looks[0], U = s.undulate!; if (!('stride' in U) || !U.turn) throw new Error('海蛇會扭、掉頭會彎');
  const w = L.rows[0].length, h = L.rows.length, art = new Uint32Array(w * h), go = U.turn.go * L.w;
  L.rows.forEach((row, j) => [...row].forEach((k, i) => { art[j * w + i] = Object.keys(L.pal).indexOf(k) + 1; }));
  const limp = limpOf(art, w, h, true), pad = padOf(U, w, h), { w: W, h: H, bx } = roundSize(w, h, U), out = new Uint32Array(W * H), flat = new Uint32Array(w * (h + 2 * pad));
  /** 圖上有顏色的格子：相對於 (x0, y0)，左右反過來看（flip） */
  const cells = (a: Uint32Array, aw: number, x0: number, y0: number, flip: boolean): string[] => [...a].flatMap((v, n) => v ? [`${flip ? x0 - n % aw : n % aw - x0},${Math.floor(n / aw) - y0},${v}`] : []).sort();
  assert.equal(followTurn(undefined, s, L, 1, 1, 0, 0), undefined, '沒有換邊就不是掉頭'); assert.equal(followTurn(undefined, SPECIES[SP.sgt], SPECIES[SP.sgt].looks[0], 1, -1, 0, 0), undefined, '其他生物照舊一瞬間翻面');
  for (const f of [-1, 1]) {
    const T = followTurn(undefined, s, L, -f, f, 1000, 500)!;
    assert.ok(followTurn(T, s, L, f, f, 1000 + f * (go - 1), 500), '還沒離開 0.65 個身長：還在轉'); assert.equal(followTurn(T, s, L, f, f, 1000 + f * (go + 0.01), 500), undefined, '離開 0.65 個身長：轉完了');
    let slid = -1, wasHead = 0;
    for (let n = 0; n <= 60; n++) {
      const b = bendNow(T, s, L, 1000 + f * go * n / 60, 500, 0), cyc = 0.3 + n / 25, S0 = Math.round(b.s), name = `朝${f < 0 ? '左' : '右'} ${n}/60`;
      assert.ok(b.slid >= slid, name + '：身體只往前滑'); slid = b.slid;
      const spots = Array.from({ length: w }, (_, q) => pathAt(b, S0 - q));   // 從吻端排到尾端
      for (let q = 1; q < w; q++) { assert.ok(Math.hypot(spots[q][0] - spots[q - 1][0], spots[q][1] - spots[q - 1][1]) <= 1 + 1e-9, name + '：相鄰兩段最多差一格'); assert.ok(spots[q][2] <= spots[q - 1][2], name + '：前面的先轉'); }
      if (n && n < 60) assert.ok(spots[0][2] > 0, name + '：一開始就是頭先轉'); assert.ok(spots[0][2] >= wasHead); wasHead = spots[0][2];
      roundArt(limp, w, h, U, cyc, 1, b, out, W, bx);
      const full = [...out.keys()].filter(i => out[i]), seen = new Set([full[0]]), todo = [full[0]];   // 全部的格子連成一塊（上下左右和斜的算接著）
      while (todo.length) { const i = todo.pop()!; for (const d of [1, -1, W, -W, W + 1, W - 1, -W + 1, -W - 1]) if (out[i + d] && !seen.has(i + d)) { seen.add(i + d); todo.push(i + d); } }
      assert.equal(seen.size, full.length, name + '：身體沒有斷'); assert.ok(full.length > art.filter(v => v).length * 0.6, name + '：身體沒有少一大塊');
      assert.ok(new Set(full.map(i => out[i])).size === Object.keys(L.pal).length, name + '：每一種顏色都還在');
      if (n % 60 === 0) {   // 頭尾兩端：跟平常游的那張圖一格不差（翻面之後的波差半個）
        bendArt(limp, w, h, U, cyc + (n ? 0 : 0.5), 1, flat);
        const head = n ? bx - (S0 - b.arc) : bx, lane = n ? 0 : b.lanes;
        assert.deepEqual(cells(out, W, head, (H - h) / 2 + lane, !!n), cells(flat, w, w - 1, pad, false), name + '：跟平常游的樣子一樣');
        assert.ok(Math.abs(b.y + (n ? 0 : b.lanes * R.ART_CELL) - (500 + L.oy)) < 1e-6, name + '：高度跟平常一樣');
        const tip = n ? b.x + f * (S0 - b.arc + 1) * R.ART_CELL : b.x, want = 1000 + f * go * n / 60 + (n ? f : -f) * (L.ox + L.w / 2); assert.ok(Math.abs(tip - want) <= 2, `${name}：吻端在 ${tip}，平常在 ${want}`);
      }
    }
  }
  for (const [was, now] of [[R.PATROL.nose, -R.PATROL.steep], [-0.3, 0.2]]) for (const n of [0, 1]) {   // 身體斜著掉頭：開始和轉完時，吻端跟平常斜著畫的在同一個地方（身體不會變長）
    const T = followTurn(undefined, s, L, 1, -1, 1000, 500, was)!, x = 1000 - go * n, b = bendNow(T, s, L, x, 500, now), t = n ? now : was, f = n ? -1 : 1, [fx, fy] = pathAt(b, Math.round(b.s));
    const tip = [b.x + (fx - (n ? 1 : 0)) * R.ART_CELL, b.y + fy * R.ART_CELL], want = [x + f * (L.ox + L.w / 2 * Math.cos(t)), 500 + L.oy + L.w / 2 * Math.sin(t)];
    assert.ok(Math.hypot(tip[0] - want[0], tip[1] - want[1]) < 2 * R.ART_CELL, `斜 ${t}：吻端在 ${tip}，平常在 ${want}`);
  }
  const mid = bendNow(followTurn(undefined, s, L, 1, -1, 0, 0)!, s, L, -go / 2, 0, 0);
  assert.ok(pathAt(mid, Math.round(mid.s))[2] === Math.PI && pathAt(mid, Math.round(mid.s) - w + 1)[2] === 0, '轉到一半：頭已經往回游，尾巴還沒轉');
});
test('海蛇掉頭：房主和加入的人從快照看出來的彎一樣；照平常的速度大約 3～4 秒轉完；手要碰到彎著的身體才算，已經游開的地方摸不到（規格 8.4「掉頭時身體彎過來」）', async () => {
  const { reefRange, cruiseY } = await import('../dist/js/sim/patrol.js' + V) as typeof import('../src/sim/patrol.js');
  const { followTurn, bendNow, pathAt } = await import('../dist/js/sim/turn.js' + V) as typeof import('../src/sim/turn.js');
  const { handOnBody } = await import('../dist/js/sim/touch.js' + V) as typeof import('../src/sim/touch.js');
  const { newMemo, snapDelta, POSE_AT } = await import('../dist/js/sim/snapshot.js' + V) as typeof import('../src/sim/snapshot.js');
  type Row = import('../src/sim/snapshot.js').CreatureSnap; type Turn = import('../src/sim/turn.js').Turn;
  const s = SPECIES[SP.snake], L = s.looks[0], g = mk(1, 7), d = me(g), memo = newMemo(); let x = 0; for (let i = 12; !x; i++) if (reefRange(g, s, i * R.CELL)) x = i * R.CELL;
  const c = addCreature(g, 'snake', x, cruiseY(g, s, x)); c.air = 1e9; c.pcd = 1e9;
  /** 照 client/state.ts 收快照：一個看完整的（房主），一個看瘦身的（加入的人） */
  const seat = () => ({ row: undefined as Row | undefined, turn: undefined as Turn | undefined });
  const take = (v: ReturnType<typeof seat>, row: Row) => { const p = v.row; v.turn = p && followTurn(v.turn, s, L, p[5], row[5], row[2], row[3], (p[POSE_AT] ?? 0) / 100); v.row = row; };
  const host = seat(), guest = seat(); let turning = 0, turns = 0, both = 0;
  for (let i = 0; i < 400 * 30; i++) {
    g.ph = PH.BOTTOM; d.x = g.coach.x = c.x - o(120); d.y = o(100); const was = c.turn; stepGame(g, DT); g.ev = [];
    if (c.turn && !was) turns++; if (c.turn) turning += DT;
    if (i % 2) continue;   // 每兩拍送一次
    const base = makeSnap(g); take(host, snapFor(g, base, 'P0').cr.find(q => q[0] === c.id) as Row);
    const slim = snapDelta(g, base, 'P0', memo).cr.find(q => q[0] === c.id);
    if (slim) take(guest, slim.length === 3 ? [slim[0], guest.row![1], slim[1], slim[2], ...guest.row!.slice(4)] as unknown as Row : slim);
    assert.deepEqual(guest, host, '兩邊看到的位置、掉頭完全一樣');
    if (c.turn && host.turn) { both++; assert.ok(Math.abs(bendNow({ ...host.turn, tilt: 0 }, s, L, host.row![2], host.row![3], 0).s - bendNow(c.turn, s, L, c.x, c.y, 0).s) < 2.5, '畫面上的彎跟房主判定用的（不看斜度）差不到 2.5 格'); }
  }
  assert.ok(turns >= 4 && both > 50, `掉頭 ${turns} 次`); assert.ok(Math.abs(turning / turns - 3.5) < 0.8, `一次 ${(turning / turns).toFixed(1)} 秒`);
  const f = -1, T = followTurn(undefined, s, L, 1, f, 1000, 500)!, go = 0.5 * 0.65 * L.w; Object.assign(c, { x: 1000 - go, y: 500, vx: -20, turn: T });
  const b = bendNow(T, s, L, c.x, c.y, 0), at = (p: number) => { const [fx, fy] = pathAt(b, p); return [b.x + fx * R.ART_CELL, b.y + fy * R.ART_CELL]; };
  for (const q of [0, 10, 20, 38]) { const [px, py] = at(Math.round(b.s) - q); assert.ok(handOnBody(c, px - 2, px + 2, py), `第 ${q} 段摸得到`); }
  const [tx, ty] = at(Math.round(b.s) - 38), [hx] = at(Math.round(b.s)); assert.ok(!handOnBody(c, Math.min(tx, hx) - 40, Math.min(tx, hx) - 15, ty), '身體已經游開的地方摸不到');
  c.turn = undefined; assert.ok(handOnBody(c, c.x - 30, c.x - 25, c.y), '轉完照平常的圖');
});
/** 掉頭會彎、還多寫了 within 的（鶴鱵、鯙）：在原地轉、斜著離開、快快離開，每一格畫面都接得上，頭尾是平常游的樣子 */
const BENDERS = ['needle', 'moray', 'honeycomb', 'whitemouth', 'yellowedge', 'f2_undulatedmoray', 'snowflake'];
test('掉頭時身體彎過來：不管往回離開多遠都在 within 秒內轉完；頭尾兩端跟平常游的圖一樣，中間每一格都接得上、身體沒有斷；鶴鱵的頭是硬的不會彎（規格 8.4）', async () => {
  const { followTurn, bendNow, bodyAt } = await import('../dist/js/sim/turn.js' + V) as typeof import('../src/sim/turn.js');
  const { limpOf, padOf, bendArt, roundSize, roundArt } = await import('../dist/js/client/undulate.js' + V) as typeof import('../src/client/undulate.js');
  for (const key of BENDERS) for (const L of SPECIES[SP[key]].looks) for (const f of [1, -1]) for (const far of [1, 0.4, 0, -0.1]) {   // far：轉完時往回離開了 go 的幾成（負的＝被推往原本的方向）
    const s = SPECIES[SP[key]], U = s.undulate!; if (!('stride' in U) || !U.turn?.within) throw new Error(key);
    const w = L.rows[0].length, h = L.rows.length, R0 = U.turn, art = new Uint32Array(w * h), T = followTurn(undefined, s, L, -f, f, 1000, 500, 0, 10)!, within = R0.within!, N = 80;
    L.rows.forEach((row, j) => [...row].forEach((k, i) => { art[j * w + i] = Object.keys(L.pal).indexOf(k) + 1; }));
    const limp = limpOf(art, w, h, !U.straight), pad = padOf(U, w, h), { w: W, h: H, bx } = roundSize(w, h, U), out = new Uint32Array(W * H), flat = new Uint32Array(w * (h + 2 * pad)), stiff = Math.round((R0.stiff ?? 0) * w), size = art.filter(v => v).length, seen = new Uint8Array(W * H);
    let last: number[][] = [];
    for (let n = 0; n <= N; n++) {
      const x = 1000 + f * far * R0.go * L.w * n / N, name = `${s.name}（${L.name}）朝${f < 0 ? '左' : '右'}、離開 ${far}、${n}/${N}`;
      const b = bendNow(T, s, L, x, 500, 0, 10 + within * n / N), spots = Array.from({ length: w }, (_, q) => bodyAt(b, q)), place = spots.map(([px, py]) => [b.x - f * px * R.ART_CELL, b.y + py * R.ART_CELL]);
      for (let q = 1; q < w; q++) { assert.ok(Math.hypot(spots[q][0] - spots[q - 1][0], spots[q][1] - spots[q - 1][1]) <= 1 + 1e-9, name + '：相鄰兩段最多差一格'); assert.ok(spots[q][2] <= spots[q - 1][2] + 1e-9, name + '：前面的先轉'); }
      for (let q = 0; q < stiff; q++) assert.equal(spots[q][2], spots[stiff][2], name + '：頭整塊一起轉');
      if (last.length) place.forEach((p, q) => assert.ok(Math.hypot(p[0] - last[q][0], p[1] - last[q][1]) < 0.1 * L.w + 2 * R.ART_CELL, `${name}：第 ${q} 段沒有突然跳走`)); last = place;
      roundArt(limp, w, h, U, 0.3 + n / 30, 1, b, out, W, bx);
      let full = 0; for (const v of out) if (v) full++;   // 從第一格往外走，看連得到幾格。走過的記在陣列裡：幾千張圖，用 Set 記會佔掉這條大半的時間
      const first = out.findIndex(v => v > 0), todo = [first]; let joined = 1; seen.fill(0); seen[first] = 1;
      while (todo.length) { const i = todo.pop()!; for (const d of [1, -1, W, -W, W + 1, W - 1, -W + 1, -W - 1]) if (out[i + d] && !seen[i + d]) { seen[i + d] = 1; joined++; todo.push(i + d); } }
      assert.ok(full > size * 0.55, `${name}：身體沒有少一大塊（${full}）`);
      const loose = joined > full / 2 ? full - joined : joined; assert.ok(loose <= 0.12 * full, `${name}：身體沒有斷（分開 ${loose} 格）`);
      if (n % N === 0) {   // 開始和轉完：跟平常游的那張圖一格不差，吻端也在平常的地方
        bendArt(limp, w, h, U, 0.3 + n / 30 + (n ? 0 : 0.5), 1, flat);
        const shape = (a: Uint32Array, aw: number, flip: boolean) => { const on = [...a.keys()].filter(i => a[i]), xs = on.map(i => flip ? -(i % aw) : i % aw), ys = on.map(i => Math.floor(i / aw)), x0 = Math.min(...xs), y0 = Math.min(...ys); return on.map((i, k) => `${xs[k] - x0},${ys[k] - y0},${a[i]}`).sort(); };
        assert.deepEqual(shape(out, W, !!n), shape(flat, w, false), name + '：跟平常游的樣子一樣');
        const want = x + (n ? f : -f) * (L.ox + L.w / 2); assert.ok(Math.abs(place[0][0] - want) <= 1.5 * R.ART_CELL && Math.abs(place[0][1] - 500 - L.oy) < 1e-6, `${name}：吻端在 ${place[0]}，平常在 ${want}`);
      }
    }
    assert.ok(followTurn(T, s, L, f, f, 1000, 500, 0, 10 + within - 0.05), '時間還沒到：還在轉'); assert.equal(followTurn(T, s, L, f, f, 1000, 500, 0, 10.001 + within), undefined, '時間到了：轉完');
    const T2 = followTurn(undefined, s, L, -f, f, 1000, 500, 0, 10)!; assert.equal(followTurn(T2, s, L, f, f, 1000 + f * R0.go * L.w * 1.001, 500, 0, 10.1), undefined, '游得快：離開 go 那麼遠就轉完');
  }
});
test('鶴鱵一群掉頭：轉完才會再換邊；跳到空中時身體不是彎的；房主和加入的人看到的朝向一樣，彎的進度差不到一拍；手要碰到彎著的身體才算（規格 8.4「掉頭時身體彎過來」）', async () => {
  const { followTurn, bendNow, bodyAt } = await import('../dist/js/sim/turn.js' + V) as typeof import('../src/sim/turn.js');
  const { handOnBody } = await import('../dist/js/sim/touch.js' + V) as typeof import('../src/sim/touch.js');
  const { newMemo, snapDelta } = await import('../dist/js/sim/snapshot.js' + V) as typeof import('../src/sim/snapshot.js');
  type Row = import('../src/sim/snapshot.js').CreatureSnap; type Turn = import('../src/sim/turn.js').Turn;
  const { facing } = await import('../dist/js/sim/creatures.js' + V) as typeof import('../src/sim/creatures.js');
  const s = SPECIES[SP.needle], within = 1.35; let turns = 0, both = 0, air = 0;
  for (const seed of [7, 20, 33, 46, 59]) {
    const g = mk(1, seed), d = me(g), memo = newMemo(); school(g, 'needle', o(1200), o(16), 6);
    const host = new Map<number, { row: Row; turn?: Turn }>(), guest = new Map<number, { row: Row; turn?: Turn }>(), was = new Map<number, { turn?: Turn; way: number }>();
    const take = (m: typeof host, row: Row, t: number) => { const p = m.get(row[0]); m.set(row[0], { row, turn: p && followTurn(p.turn, s, s.looks[row[6]], p.row[5], row[5], row[2], row[3], 0, t) }); };
    run(g, 90, i => {
      const mx = g.cr.reduce((a, c) => a + c.x, 0) / g.cr.length, my = g.cr.reduce((a, c) => a + c.y, 0) / g.cr.length, chase = g.time % 15 < 3;
      d.x = chase ? mx + (Math.floor(g.time / 15) % 2 ? o(40) : -o(40)) : mx; d.y = chase ? my : my + o(60); g.coach.x = d.x + o(200);
      for (const c of g.cr) {
        const p = was.get(c.id), f = facing(c); if (!f) continue;   // 剛出現，還沒開始游
        if (p && p.way !== f) { turns++; if (!c.trip) assert.ok(!p.turn, '上一次還沒轉完，不會又掉頭'); }
        if (c.y < 0) { air++; assert.ok(!c.turn, '在空中時身體已經轉完了'); }
        was.set(c.id, { turn: c.turn, way: f });
      }
      if (i % 2) return;
      const base = makeSnap(g), t = g.time;
      for (const q of snapFor(g, base, 'P0').cr) take(host, q as Row, t);
      for (const q of snapDelta(g, base, 'P0', memo).cr) { const p = guest.get(q[0]); if (q.length !== 3) take(guest, q, t); else if (p) take(guest, [q[0], p.row[1], q[1], q[2], ...p.row.slice(4)] as unknown as Row, t); }
      for (const c of g.cr) { const a = host.get(c.id), b = guest.get(c.id); if (!a || !b || a.row[2] !== b.row[2] || a.row[3] !== b.row[3]) continue;   /* 畫面外的不是每次都送 */ assert.equal(a.row[5], b.row[5]); if (!a.turn || !b.turn || !c.turn) continue; both++;
        const S1 = bendNow(c.turn, s, s.looks[c.look], c.x, c.y, 0, t).s; for (const v of [a, b]) assert.ok(Math.abs(bendNow(v.turn!, s, s.looks[c.look], v.row[2], v.row[3], 0, t).s - S1) < 0.12 * s.looks[c.look].w * 3, '兩邊的彎跟房主判定用的差不多'); }
    });
  }
  assert.ok(turns > 20 && both > 100 && air > 20, `掉頭 ${turns} 次、一起看到 ${both} 拍、在空中 ${air} 拍`);
  const g = mk(), c = addCreature(g, 'needle', 1000, 500, { look: 0 }), L = s.looks[0]; c.turn = followTurn(undefined, s, L, 1, -1, 1000, 500, 0, 0)!; c.turn.k = 0.5; c.way = -1; const b = bendNow(c.turn, s, L, c.x, c.y, 0);
  for (const q of [0, 8, 20, 37]) { const [fx, fy] = bodyAt(b, q), px = b.x + fx * R.ART_CELL, py = b.y + fy * R.ART_CELL; assert.ok(handOnBody(c, px - 2, px + 2, py), `第 ${q} 段摸得到`); }
  assert.ok(!handOnBody(c, c.x - L.w / 2 - 40, c.x - L.w / 2 - 20, c.y), '身體沒有到的地方摸不到'); assert.ok(within === (s.undulate as import('../src/species.js').Swimming).turn!.within);
});
test('鯙獵食完回家：近的倒著游、頭一直朝洞口外面，不會到家才翻面；離家兩個身長以上的先掉頭往回游、快到了再掉頭倒著進洞，到家時已經轉完；沒有洞的星帶蝮鯙停下來照最後的方向（規格 8.4「掉頭時身體彎過來」）', async () => {
  const { facing } = await import('../dist/js/sim/creatures.js' + V) as typeof import('../src/sim/creatures.js');
  const { swimOn } = await import('../dist/js/client/undulate.js' + V) as typeof import('../src/client/undulate.js');
  const morays = SPECIES.filter(s => (s.undulate as import('../src/species.js').Swimming | undefined)?.turn?.backs);
  assert.deepEqual(morays.map(s => s.key).sort(), ['f2_undulatedmoray', 'honeycomb', 'moray', 'snowflake', 'whitemouth', 'yellowedge']);
  for (const s of morays) for (const trip of [0.4, 1, 1.8, 2.3, 4]) {
    const g = mk(1, 7), d = me(g), len = s.looks[0].w, c = addCreature(g, s.key, -1500, S - Math.ceil(s.hh), { look: 0 }), flips: number[] = [], name = `${s.name} 離家 ${trip} 個身長`;
    d.x = g.coach.x = -2200; d.y = o(60); run(g, 0.2); const out = facing(c) || 1, home = c.home!.x; c.pcd = 1e9;
    c.x += out * trip * len; Object.assign(c, { st: 'return', rs: R.CALM_SPEED, tx: home, ty: c.home!.y }); let way = out, t = 0, slip = 0;
    while (c.st === 'return' && t < 30) { stepGame(g, DT); t += DT; if (facing(c) !== way && (facing(c) || way !== out)) { way = facing(c); flips.push(Math.abs(c.x - home) / len); } if (c.turn) slip++; }
    assert.equal(c.st, 'idle', name + '：有到家'); assert.equal(c.turn, undefined, name + '：到家時已經轉完');
    if (s.den) assert.equal(facing(c), out, name + '：頭朝洞口外面');
    if (trip <= R.BACK_IN.far) assert.deepEqual(flips, [], name + '：倒著游回去，沒有掉頭');
    else { assert.equal(flips.length, s.den ? 2 : flips.length, name + '：掉頭兩次'); assert.ok(flips[0] > R.BACK_IN.near && (!s.den || Math.abs(flips[1] - R.BACK_IN.near) < 0.15) && slip > 5, `${name}：在 ${flips} 個身長的地方掉頭`); }
  }
  const s = SPECIES[SP.snowflake], g = mk(), d = me(g), c = addCreature(g, 'snowflake', -1500, S - Math.ceil(s.hh)); g.night = true; run(g, 0.1); c.pcd = 0; let bent = 0;
  const q = addCreature(g, 'crab', c.x - c.hw - o(4), c.y); run(g, 6, () => { d.x = g.coach.x = -2200; d.y = o(60); if (c.turn) { bent++; assert.ok(!q.dead && c.x === -1500, '先在原地轉過去，還沒衝'); } });
  assert.ok(q.dead && Math.abs(bent * DT - 1.35) < 0.1 && c.st === 'idle' && facing(c) === -1, `往左邊咬：掉頭時身體彎過來（${bent} 拍），回到原位還是朝左`);
  const U = s.undulate!; if (!('stride' in U)) return; const w = { x: 0, y: 0, at: 0, cycles: 5, k: 1 }; swimOn(w, U, 60, -3, 0, 33, 0, true); assert.ok(w.cycles < 5, '倒著游：波從尾巴往頭跑');
});
test('扭起來的圖：頭的樣子不變、每一段身體的顏色和粗細都還在、身體一格一格接在一起、沒有被切掉（規格 8.4「扭動身體」）', async () => {
  const { limpOf, padOf, bendArt } = await import('../dist/js/client/undulate.js' + V) as typeof import('../src/client/undulate.js');
  for (const s of SPECIES) if (s.undulate && 'stride' in s.undulate) for (const L of s.looks) {
    const U = s.undulate, name = `${s.name}（${L.name}）`, w = L.rows[0].length, h = L.rows.length, H = h + 2 * padOf(U, w, h), keys = Object.keys(L.pal), art = new Uint32Array(w * h);
    L.rows.forEach((row, j) => [...row].forEach((k, i) => { art[j * w + i] = keys.indexOf(k) + 1; }));
    const limp = limpOf(art, w, h, !U.straight), out = new Uint32Array(w * H), head = w - Math.round(w * R.UNDULATE.head);
    /** 第 x 直排由上往下的顏色（不含上下空的），和從第幾格開始 */
    const column = (a: Uint32Array, x: number): [number[], number] => { const c = Array.from({ length: a.length / w }, (_, y) => a[y * w + x]), from = c.findIndex(v => v); return [c.slice(from, c.length - [...c].reverse().findIndex(v => v)), from]; };
    for (let c = 0; c < 1; c += 1 / 24) for (const k of [0.3, 0.7, 1]) {
      bendArt(limp, w, h, U, c, k, out);
      const tops = new Set<number>();
      for (let x = 0; x < w; x++) {
        const [was] = column(art, x), [now, from] = column(out, x);
        if (x > head) { assert.deepEqual(now, was, name + '：頭每一排都跟原圖一樣'); tops.add(from - column(art, x)[1]); }   // 頭的第一排要跟脖子接起來，可能多一格
        else assert.ok(now.length >= was.length - 1 && now.length <= was.length + 2, `${name}：第 ${x} 排原本 ${was.length} 格，扭起來 ${now.length} 格`);
        assert.ok(now.every(v => !v || was.includes(v)), name + '：沒有多出別的顏色');
        if (x) { const [near, at] = column(out, x - 1); assert.ok(at < from + now.length && from < at + near.length, `${name}：波 ${c.toFixed(2)}、扭 ${k}：第 ${x} 排跟前一排沒有接在一起`); }
      }
      assert.ok(tops.size <= 1, name + '：頭整塊一起上下，沒有變形');
    }
  }
});

test('鱷形叉尾鶴鱵：頭和前半身不動、尾巴擺得最大；圖本來就是直的，鰭不會被拉歪；一群照平常的速度游，頻率在實測的範圍裡（規格 8.4「扭動身體」）', async () => {
  const { limpOf, padOf, bendArt, waveAt } = await import('../dist/js/client/undulate.js' + V) as typeof import('../src/client/undulate.js');
  const s = SPECIES[SP.needle], L = s.looks[0], U = s.undulate!, w = L.rows[0].length, h = L.rows.length;
  if (!('stride' in U)) throw new Error('牠是游的時候扭，不是插在沙裡搖');
  const tail = Math.max(...Array.from({ length: 200 }, (_, i) => Math.abs(waveAt(U, 1, i / 200))));
  assert.ok(Math.abs(tail - 0.039) < 1e-4, '尾尖擺 3.9% 身長（實測，每秒 1 個身長）'); assert.equal(waveAt(U, 0, 0.3), 0, '嘴尖不動');
  const H = h + 2 * padOf(U, w, h), pad = (H - h) / 2, art = new Uint32Array(w * h), out = new Uint32Array(w * H);
  L.rows.forEach((row, j) => [...row].forEach((k, i) => { art[j * w + i] = Object.keys(L.pal).indexOf(k) + 1; }));
  const limp = limpOf(art, w, h, !U.straight), moves = new Set<number>();
  for (let c = 0; c < 1; c += 1 / 24) {
    bendArt(limp, w, h, U, c, 1, out);
    for (let x = 0; x < w; x++) {
      const was = Array.from({ length: h }, (_, y) => art[y * w + x]), at = (d: number) => was.every((v, y) => !v || out[(y + pad + d) * w + x] === v), d = [0, -1, 1].find(at);
      assert.ok(d !== undefined, `第 ${x} 排整排一起移，顏色都還在`);
      if (x >= w / 2) assert.equal(d, 0, '前半身不動');
      if (x < 3) moves.add(d!);
    }
  }
  assert.deepEqual([...moves].sort(), [-1, 0, 1], '尾鰭上下都擺得到');
  const g = mk(), d = me(g); school(g, 'needle', o(-120), o(16), 6); const was = new Map<number, [number, number]>(), sp: number[] = [];
  run(g, 20, () => { d.x = g.coach.x = g.cr.reduce((sum, c) => sum + c.x, 0) / g.cr.length + o(90); d.y = o(100); for (const c of g.cr) { const p = was.get(c.id); if (p) sp.push(Math.hypot(c.x - p[0], c.y - p[1]) * 30 / L.w); was.set(c.id, [c.x, c.y]); } });
  sp.sort((a, b) => a - b); const hz = sp[sp.length >> 1] / U.stride;
  assert.ok(sp.length > 1000 && hz > 2.6 && hz < 5.1, `平常每秒扭 ${hz.toFixed(1)} 下（實測 2.6～5.1）`);
});

test('花園鰻、管鼻鯙插在沙裡左右搖：尾端不動、頭搖得最大、身體不會斷；直立的圖躺下再站回來不變（規格 8.4「扭動身體」）', async () => {
  const { limpOf, padOf, bendArt, layDown, standUp } = await import('../dist/js/client/undulate.js' + V) as typeof import('../src/client/undulate.js');
  const planted = SPECIES.flatMap(s => s.undulate && 'every' in s.undulate ? s.looks.map(L => ({ s, U: s.undulate!, L })) : []);
  assert.deepEqual([...new Set(planted.map(q => q.s.key))].sort(), ['geel', 'ribbon']);
  for (const { s, U, L } of planted) {
    const name = `${s.name}（${L.name}）`, w = L.rows[0].length, h = L.rows.length, pad = padOf(U, h, w), W = w + 2 * pad, art = new Uint32Array(w * h);
    assert.equal(s.move, 'still', name + '：插在沙裡，不會游走');
    L.rows.forEach((row, j) => [...row].forEach((k, i) => { art[j * w + i] = Object.keys(L.pal).indexOf(k) + 1; }));
    const lying = layDown(art, w, h), back = new Uint32Array(w * h); standUp(lying, w, h, back);
    assert.deepEqual(back, art, name + '：躺下再站回來是原圖');
    const limp = limpOf(lying, h, w, false), left = (a: Uint32Array, y: number, wide: number) => Array.from({ length: wide }, (_, x) => a[y * wide + x]).findIndex(v => v);
    const reach = Array.from({ length: h }, () => new Set<number>());
    for (let c = 0; c < 1; c += 1 / 24) {
      const bent = new Uint32Array(W * h), out = new Uint32Array(W * h); bendArt(limp, h, w, U, c, 1, bent); standUp(bent, W, h, out);
      for (let y = 0; y < h; y++) reach[y].add(left(out, y, W) - pad - left(art, y, w));
      for (let y = 1; y < h; y++) { let touch = false; for (let x = 0; x < W; x++) if (out[y * W + x]) for (const d of [-1, 0, 1]) if (out[(y - 1) * W + x + d]) touch = true; assert.ok(touch, `${name}：第 ${y} 排跟上面斷開了`); }
    }
    const span = (y: number) => Math.max(...reach[y]) - Math.min(...reach[y]);
    assert.equal(span(h - 1), 0, name + '：插在沙裡的那一端不動');
    assert.ok(span(0) >= 2, name + '：頭左右都搖到至少一格'); assert.equal(span(0), Math.max(...reach.map((_, y) => span(y))), name + '：頭搖得最大');
  }
});
test('船潛的地圖往左也有地形：礁石、小地形、大地形都跟右邊差不多（規格 9）', () => {
  terrainLab.leftBare = false;
  try {
    for (const seed of [107, 121, 177]) {   // 沒在別的測試用過的種子（地形有快取）
      const side = (a: number, b: number) => { let reef = 0, n = 0, small = 0, big = 0;
        for (let x = a; x < b; x += o(6)) { n++; if (gh(seed, x) > 0) reef++; }
        for (let i = Math.floor(a / R.CELL); i < Math.floor(b / R.CELL); i++) if (!['sand', 'lm'].includes(feature(seed, i).k)) small++;
        for (let z = Math.floor(a / ZONE); z < Math.floor(b / ZONE); z++) if (landmark(seed, z)) big++;
        return { reef: reef / n, small, big }; };
      const L = side(-o(5000), -o(70)), Rt = side(o(70), o(5000));
      assert.ok(L.reef > 0.4 && Math.abs(L.reef - Rt.reef) < 0.2, `種子 ${seed} 礁石比例 左 ${L.reef.toFixed(2)} 右 ${Rt.reef.toFixed(2)}`);
      assert.ok(L.small > 40 && L.big >= 6, `種子 ${seed} 左邊小地形 ${L.small}、大地形 ${L.big}`);
      for (let x = -o(66); x <= o(66); x += o(6)) assert.equal(gh(seed, x), 0, '下水點左右是沙地');
    }
  } finally { terrainLab.leftBare = true; }
});

test('教練閃躲地形：五種地標，從左右兩邊、三種高度撞上去，都繞得過去（規格 6）', () => {
  terrainLab.leftBare = false;
  try {
    const seed = 7, seen = new Set();
    for (let z = 0; z < 60 && seen.size < 5; z++) {
      const L = landmark(seed, z); if (!L || seen.has(L.type)) continue; seen.add(L.type);
      for (const dir of [-1, 1]) for (const up of [8, 33, 55, 75].map(o)) {
        const g = newGame([{ id: 'P0', name: 'a', ci: 0 }], seed), c = g.coach, x0 = dir < 0 ? L.x + L.w + o(30) : L.x - o(30), goal: number = dir < 0 ? L.x - o(30) : L.x + L.w + o(30);
        c.x = x0; c.y = groundY(seed, x0) - up; c.dir = dir; c.av = 0;
        for (let i = 0; i < 30 && (solidAt(seed, c.x, c.y, R.COACH_HW, R.COACH_HH) || solidAt(seed, c.x, c.y, o(6), o(2))); i++) { c.x -= dir * o(6); c.y = groundY(seed, c.x) - up; }   // 起點剛好在別的礁石裡就往後退一點
        let t = 0; for (; t < 30 && (goal - c.x) * dir > 0; t += DT) { const xb = c.x; coachGo(g, goal + dir * o(500), groundY(seed, c.x) - up, R.COACH_SPEED * DT, DT); if (Math.abs(c.x - xb) > o(0.05)) assert.equal(c.dir, Math.sign(c.x - xb), `${L.type} 臉要朝游的方向`); assert.ok(!solidAt(seed, c.x, c.y, o(6), o(2)), `${L.type} 不能進到實心裡 dir=${dir} up=${up} t=${t.toFixed(2)} x=${(c.x - L.x).toFixed(1)} y=${(c.y - groundY(seed, c.x)).toFixed(1)} path=${c.path?.length}`); }
        assert.ok((goal - c.x) * dir <= 0, `${L.type} 從${dir < 0 ? '右' : '左'}邊、離底 ${up}px：${t.toFixed(1)} 秒後停在 x=${(c.x - L.x).toFixed(0)} y=${(groundY(seed, c.x) - c.y).toFixed(0)}`);
      }
    }
    assert.equal(seen.size, 5, '五種地標都試到');
  } finally { terrainLab.leftBare = true; }
});

test('快照瘦身：照著收的人拼起來，畫面內的跟完整的一模一樣、畫面外的最多晚幾個；每秒一次完整的；資料量少一半以上（規格 1）', async () => {
  const { snapDelta, newMemo, onScreen } = await import('../dist/js/sim/snapshot.js' + V) as typeof import('../src/sim/snapshot.js');
  const g = newGame([{ id: 'P0', name: 'a', ci: 0 }, { id: 'P1', name: 'b', ci: 1 }], 21), d = g.divers.get('P1')!, memo = newMemo(), view = { w: 320, h: 180 }, mine = new Map<number, string>(), behind = new Map<number, number>();
  let full = 0, slim = 0, keys = 0, n = 0;
  for (let i = 0; i < 30 * 120; i++) {
    for (const p of g.divers.values()) if (p.lock <= 0) { p.x = g.coach.x - o(14); p.y = g.coach.y + o(2); }
    stepGame(g, DT);
    if (i % R.NET_EVERY) continue;
    const base = makeSnap(g), all = snapFor(g, base, 'P1'), s = snapDelta(g, base, 'P1', memo, view);
    assert.equal(s.n, n); assert.equal(s.k, n % R.NET_KEY === 0 ? 1 : 0); assert.deepEqual(s.ev, [], '事件不放在快照裡');
    assert.equal(s.ht, Math.round(g.time * 1000), '帶著房主的遊戲時間（加入的人照這個排生物的位置）'); assert.equal(all.ht, undefined, '房主自己的畫面不用');
    if (s.k) { mine.clear(); keys++; assert.equal(s.cr.length, all.cr.length, '關鍵快照是完整的'); }
    for (const row of s.cr) { const was = mine.get(row[0])?.split(',')!; mine.set(row[0], (row.length === 3 ? [row[0], was[1], row[1], row[2], ...was.slice(4)] : row).join()); }
    for (const id of s.rm!) mine.delete(id);
    assert.deepEqual([...mine.keys()].sort((a, b) => a - b), all.cr.map(r => r[0]).sort((a, b) => a - b), '有哪些生物：跟完整的一樣');
    for (const row of all.cr) {
      const same = mine.get(row[0]) === row.join(), o = g.cr.find(c => c.id === row[0])!;
      if (onScreen(d, o, view, 1)) assert.ok(same, `畫面內的要是最新的（第 ${n} 個快照，${SPECIES[o.sp].name}）`);
      behind.set(row[0], same ? 0 : (behind.get(row[0]) ?? 0) + 1);
      assert.ok(behind.get(row[0])! < R.NET_FAR, '畫面外的最多晚 ' + (R.NET_FAR - 1) + ' 個快照');
    }
    full += JSON.stringify(all).length; slim += JSON.stringify(s).length; n++;
  }
  assert.ok(keys >= 5 && slim < full * 0.6, `資料量：完整 ${(full / n).toFixed(0)} → 瘦身 ${(slim / n).toFixed(0)} 字元／快照`);
  console.log(`      快照大小：完整 ${(full / n).toFixed(0)} → 瘦身 ${(slim / n).toFixed(0)} 字元（${(slim / full * 100).toFixed(0)}%）`);
});

test('房主算一拍、做好四個人的快照，要在一拍的時間（33 毫秒）裡做完，不然每秒算不到 30 拍、送不到 15 個快照（規格 1「更新頻率」）', async () => {
  const { snapDelta, newMemo } = await import('../dist/js/sim/snapshot.js' + V) as typeof import('../src/sim/snapshot.js');
  const ids = ['H', 'P1', 'P2', 'P3'], g = newGame(ids.map((id, ci) => ({ id, name: id, ci })), 21), memos = ids.map(newMemo), took: number[] = [];
  for (let i = 0; i < 30 * 30; i++) {
    for (const d of g.divers.values()) if (d.lock <= 0) { d.x = g.coach.x - o(14); d.y = g.coach.y + o(2); }
    const t = performance.now(); stepGame(g, DT);
    const base = makeSnap(g); ids.forEach((id, k) => (k ? JSON.stringify(snapDelta(g, base, id, memos[k])) : snapFor(g, base, id)));
    took.push(performance.now() - t);
  }
  assert.deepEqual([Math.round(1000 / R.TICK_MS), Math.round(1000 / R.TICK_MS / R.NET_EVERY)], [30, 15], '每秒算 30 拍、送 15 個快照');
  const mid = took.sort((a, b) => a - b)[took.length >> 1];   // 用中位數：機器忙的時候，有些拍會被別的程式插隊
  assert.ok(mid < R.TICK_MS, `一拍的中位數 ${mid.toFixed(1)} 毫秒`);
});

test('岸潛 50 bar 以下還有人離太遠：教練把整團抓成一串拖回岸邊才放；離教練遠不再罰錢（規格 6、7）', async () => {
  const { shoreExitX } = await import('../dist/js/terrain.js' + V) as typeof import('../src/terrain.js');
  terrainLab.leftBare = false;
  try {
    const run = (g: Game, s: number) => { for (let i = 0; i < s * 30; i++) { stepGame(g, 1 / 30); g.ev.length = 0; } };
    const until = (g: Game, f: () => unknown, max = 120) => { for (let i = 0; i < max * 10 && !f(); i++) run(g, 0.1); return f(); };
    const g = mk(2, -7), c = g.coach, [a, b] = [...g.divers.values()], far = R.CHECK_FAR_M * R.PXM;
    g.ph = PH.DEPLOY; g.turned = true; g.dp = 1; g.et = R.SHORE_BACK_T; c.stop = 0; c.gap = 1e9; c.dir = -1;
    c.x = o(2600); c.y = o(60); g.tx0 = c.x; a.x = c.x + o(30); a.y = o(60); b.x = c.x + far + 150; b.y = o(60);
    for (const p of [c, a, b]) while (solidAt(-7, p.x, p.y, 8, 3) && p.y > 12) p.y -= o(4);
    const sa = a.score, sb = b.score;
    run(g, 0.2); assert.ok(g.air <= R.SHORE_HAUL_AIR, '氣瓶 ' + g.air.toFixed(0)); assert.ok(c.round, '有人超過 200 公尺：開始抓人');
    assert.ok(until(g, () => c.haul), '兩個都抓到，不放'); assert.equal(c.tow!.length, 2); assert.ok(a.tow && b.tow);
    run(g, 3); assert.equal(c.dir, -1, '拖回岸邊時臉朝岸邊');
    assert.ok(until(g, () => !c.round), '拖到岸邊放開'); assert.ok(Math.abs(c.x - shoreExitX(g.seed)) < 4, '教練在上岸的位置 ' + (c.x - shoreExitX(g.seed)).toFixed(0));
    assert.ok(!a.tow && !b.tow && Math.abs(a.x - c.x) < 40 && Math.abs(b.x - c.x) < 40, '兩個人都在岸邊 ' + [a.x - c.x, b.x - c.x].map(v => v.toFixed(0)));
    assert.ok(until(g, () => g.over, 30), '接著照原本的流程上岸');
    assert.ok(g.air < 48 && g.air > 20, '多花的時間照樣耗氣，上岸時低於 50 bar：' + g.air.toFixed(0));
    assert.equal(a.score, sa, '離教練遠不罰錢（在身邊的）'); assert.equal(b.score, sb, '離教練遠不罰錢（200 公尺外的）');
  } finally { terrainLab.leftBare = true; }
});

test('岸潛 50 bar 以下被教練拖著的人，沒到岸邊不會被放開：離岸再遠、沒抓到的人中途斷線都一樣（規格 6）', async () => {
  const { shoreExitX } = await import('../dist/js/terrain.js' + V) as typeof import('../src/terrain.js');
  const seed = -11, exit = shoreExitX(seed), far = R.CHECK_FAR_M * R.PXM;
  /** 50 bar 那一刻教練離岸 out 公尺；P0 在他身邊、P1 一直往外海游。cut：抓到 P0 之後 P1 就斷線 */
  const play = (out: number, cut: boolean) => {
    const g = mk(2, seed), c = g.coach, [a, b] = [...g.divers.values()];
    g.ph = PH.DEPLOY; g.turned = true; g.dp = 1; g.et = R.SHORE_BACK_T; c.stop = 0; c.gap = 1e9; c.dir = -1;
    c.x = exit + out * R.PXM; c.y = o(60); g.tx0 = c.x; a.x = c.x + o(30); a.y = o(60); b.x = c.x + far * 1.5; b.y = o(60);
    const held = new Set<string>(); let longest = 0;
    for (let i = 0; i < 400 * 30 && !g.over; i++) {
      b.inp = { dx: g.ph === PH.DEPLOY && Math.abs(b.x - exit) > far / 2 ? 1 : 0, dy: 0, k: 0 };   // 被拖到岸邊之後就不再往外游
      stepGame(g, DT); g.ev.length = 0;
      if (cut && a.tow && !b.tow && !b.off) setOff(g, b, true);
      for (const d of [a, b]) {
        if (d.tow) { held.add(d.id); longest = g.et - R.SHORE_BACK_T; }
        else if (held.delete(d.id)) assert.ok(Math.abs(d.x - exit) < 2 * R.PXM, `離岸 ${out} 公尺開始${cut ? '、有人斷線' : ''}：${d.id} 在離岸 ${(Math.abs(d.x - exit) / R.PXM).toFixed(0)} 公尺的地方被放開（氣瓶 ${g.air.toFixed(0)}）`);
      }
    }
    assert.ok(g.over, '這一局會結束'); assert.equal(results(g, []).filter(r => r.out).length, 0, '兩個人都上岸');
    return longest;
  };
  assert.ok(play(3000, false) > 60, '真的拖了超過 60 秒（以前的上限）');
  play(1000, true);
});

test('教練抓人：躲在石頭洞裡的也抓得到（找路鑽進去，規格 6）', () => {
  terrainLab.leftBare = false;
  try {
    const seed = 7; let L; for (let z = 0; z < 80 && !L; z++) { const m = landmark(seed, z); if (m?.type === 'rocks') L = m; }
    assert.ok(L, '找得到上下兩層石頭的地標');
    const run = (g: Game, s: number) => { for (let i = 0; i < s * 30; i++) { g.air = 200; stepGame(g, 1 / 30); g.ev.length = 0; } };
    const g = mk(2, seed), c = g.coach, [a, b] = [...g.divers.values()], gy = groundY(seed, L.x + o(63));
    a.x = L.x + o(63); a.y = gy - o(23); assert.ok(!solidAt(seed, a.x, a.y, R.DIVER_HW, R.DIVER_HH), '洞裡是空的'); assert.ok(lineBlocked(seed, a.x, a.y - o(60), a.x, a.y), '洞的正上方是石頭');
    c.x = a.x + o(20); c.y = gy - o(95); c.stop = 0; c.gap = 1e9; c.timer = 1e9; b.x = c.x + R.CHECK_FAR_M * R.PXM + o(200); b.y = o(60);
    run(g, 0.1); assert.equal(c.chk, a.id, '先抓最近的（洞裡那個）');
    let t = 0; for (; t < 25 && !a.tow; t += 0.1) { run(g, 0.1); assert.ok(!solidAt(seed, c.x, c.y, o(6), o(2)), '教練不穿過石頭'); }
    assert.ok(a.tow, `鑽進洞裡抓到人（${t.toFixed(1)} 秒；教練停在離他 ${(coachDist(c, a) / R.PXM).toFixed(1)} 公尺）`);
  } finally { terrainLab.leftBare = true; }
});

test('船潛：該打浮力袋時有人離太遠，教練先把全隊抓到一起才打；沒人太遠就照常打（規格 6）', () => {
  const run = (g: Game, s: number) => { for (let i = 0; i < s * 30; i++) { stepGame(g, 1 / 30); g.ev.length = 0; } };
  const far = R.CHECK_FAR_M * R.PXM;
  let g = mk(2), c = g.coach, [a, b] = [...g.divers.values()];
  c.stop = 0; c.gap = 1e9; c.x = o(12000); c.y = o(80); a.x = c.x - o(20); a.y = o(80); b.x = c.x - far - o(300); b.y = o(80); g.tl = 0.5;
  run(g, 3); assert.equal(g.ph, PH.BOTTOM, '有人太遠：先不打浮力袋'); assert.ok(c.round, '教練在抓人'); assert.ok(g.air < R.AIR_MID - 0.5, '等的時候氣瓶照樣掉 ' + g.air.toFixed(1));
  let t = 0; for (; t < 40 && g.ph === PH.BOTTOM; t += 0.1) run(g, 0.1);
  assert.equal(g.ph, PH.DEPLOY, `抓齊了才打浮力袋（等了 ${t.toFixed(1)} 秒）`); const airAt = g.air; run(g, 2); assert.ok(g.air < airAt && g.air > airAt - 5, '打浮力袋後從當時的氣瓶接著扣，不會跳回 100：' + airAt.toFixed(1) + ' → ' + g.air.toFixed(1)); assert.ok(coachDist(c, a) < o(60) && coachDist(c, b) < o(60), '兩個人都在教練身邊');
  assert.ok(a.score === 0 && b.score === 0, '人都在身邊，不罰 100 bar 沒跟上');
  g = mk(2); g.coach.stop = 0; g.tl = 0.5; run(g, 1); assert.equal(g.ph, PH.DEPLOY, '沒人太遠：照常打浮力袋');
});

/* ---------- 加入的人估房主的時鐘（規格 1「估房主的時鐘」） ---------- */
const CK = await import('../dist/js/client/clock.js' + V) as typeof import('../src/client/clock.js');
/** 房主每拍 tick 毫秒，在 stalls 的 [什麼時候, 多久]（毫秒）卡住；一拍最多算 0.1 秒，每 2 拍送一個快照，路上花 delay(現在) 毫秒，回傳 null 是掉了。
 *  回傳每收到一個快照之後，估的時鐘比真的（剛好花 BASE 毫秒送到的快照說的）快幾毫秒 */
const BASE = 40;
function clockRun(ms: number, o2: { tick?: number; stalls?: [number, number][]; delay?: (t: number) => number | null }): [at: number, err: number][] {
  const real: [number, number][] = [[0, 0]], mail: [at: number, ht: number][] = [], stalls = [...o2.stalls ?? []];
  for (let t = 0, last = 0, game = 0, n = 1; t < ms; n++) {
    t += o2.tick ?? R.TICK_MS; if (stalls.length && t >= stalls[0][0]) t += stalls.shift()![1];
    game += Math.min(t - last, 100); last = t; real.push([t, game]);
    const d = n % R.NET_EVERY ? null : (o2.delay ?? (() => BASE))(t); if (d !== null) mail.push([t + d, Math.round(game)]);
  }
  const truth = (t: number): number => { const i = Math.max(1, real.findIndex(r => r[0] >= t)), [a, b] = [real[i - 1], real[i]]; return Math.max(a[1], b[1] - (b[0] - t)); };   // 卡住的時候遊戲停著，到下一拍才接著走
  let heard: import('../src/client/clock.js').Heard = [];
  return mail.sort((a, b) => a[0] - b[0]).filter(m => m[0] < ms).map(([at, ht]) => { heard = CK.hear(heard, ht, at); return [at, at + CK.hostOffset(heard) - truth(at - BASE)]; });
}
const worst = (a: [number, number][], from = 0): number => Math.max(...a.filter(e => e[0] >= from).map(e => Math.abs(e[1])));

test('估房主的時鐘：網路抖 0～60 毫秒、掉一成，估的一直在抖動的範圍裡，95% 的時間差不到 25 毫秒', () => {
  const a = clockRun(120000, { delay: () => Math.random() < 0.1 ? null : BASE + Math.random() * 60 });
  assert.ok(worst(a) <= 60, String(worst(a))); assert.ok(a.filter(e => Math.abs(e[1]) < 25).length > a.length * 0.95);
});
test('估房主的時鐘：房主卡住 0.2～2 秒，NET_CLOCK_WINDOW（再加一個快照）之後就重新對準；一直卡也不會越差越多', () => {
  const settle = R.NET_CLOCK_WINDOW + 2 * R.NET_EVERY * R.TICK_MS, jit = () => BASE + Math.random() * 60;
  for (const long of [200, 300, 400, 500, 1000, 2000]) {
    const a = clockRun(10000, { stalls: [[5000, long]] }), b = clockRun(10000, { stalls: [[5000, long]], delay: jit });
    if (long < R.NET_CLOCK_WINDOW - 70) assert.ok(worst(a, 5000 + long) > long - 100, '卡住之前收到的還記著，會先跑在前面'); else assert.ok(worst(a) < 5, '卡得比 NET_CLOCK_WINDOW 久：舊的都忘了，第一個快照就對準');
    assert.ok(worst(a, 5000 + long + settle) < 5, `卡 ${long}：${worst(a, 5000 + long + settle)}`); assert.ok(worst(b, 5000 + long + settle) <= 60, `卡 ${long}、有抖動：${worst(b, 5000 + long + settle)}`);
  }
  const many = clockRun(60000, { stalls: Array.from({ length: 25 }, (_, i) => [2000 * (i + 1), 400]), delay: jit });
  assert.ok(worst(many) < 400 + 60, '一共卡 25 次、少走 8 秒，最多還是只差一次的：' + worst(many)); assert.ok(worst(many, 60000 - 1000) <= 60);
  const slow = clockRun(60000, { tick: 150, delay: jit }); assert.ok(worst(slow) < 260, '房主一直每拍 150 毫秒（遊戲只有 2/3 的速度）：' + worst(slow));
});
test('估房主的時鐘：連線變慢 0.1 秒，也是 NET_CLOCK_WINDOW 之後跟上；變快馬上跟上', () => {
  const a = clockRun(20000, { delay: t => BASE + (t > 5000 && t < 12000 ? 100 : 0) }), at = (t: number) => a.find(e => e[0] >= t)![1];
  assert.ok(Math.abs(at(5000)) < 5 && Math.abs(at(5000 + BASE + 100 + R.NET_CLOCK_WINDOW + 70) + 100) < 5, '慢了 0.1 秒收到的，就當房主慢了 0.1 秒：' + at(5800)); assert.ok(Math.abs(at(12000 + BASE + 140)) < 5);
});
test('估的時鐘往回撥的時候：畫面上的生物接著往前走，不會倒退；過半秒就對準', async () => {
  // client/state.ts 一載入就會找網頁的東西：給它空的，測完拿掉
  const el: any = new Proxy(function () {}, { get: (_t, k) => (k === Symbol.toPrimitive ? () => 0 : el), apply: () => el, set: () => true, construct: () => el }), had = new Map<string, PropertyDescriptor | undefined>();
  const put = (k: string, value: unknown) => { had.set(k, Object.getOwnPropertyDescriptor(globalThis, k)); Object.defineProperty(globalThis, k, { value, configurable: true, writable: true }); };
  let now = 0; put('location', { search: '', pathname: '/', href: 'http://x/', protocol: 'http:' }); put('matchMedia', () => ({ matches: false, addEventListener() {} })); put('document', el); put('addEventListener', () => {}); put('localStorage', { getItem: () => null, setItem() {} }); put('performance', { now: () => now });
  try {
    const { S, applySnap, creaturePos, resetState } = await import('../dist/js/client/state.js' + V) as typeof import('../src/client/state.js'), g = mk(); resetState();
    const c = addCreature(g, 'dolphin', 0, 400, { look: 0 }), base = makeSnap(g), speed = 0.5;   // 每毫秒 0.5 像素
    const xs: number[] = []; let back = 0, lead = 0;
    for (let t = 0, game = 0, n = 0, next = 0; t < 6000; t += 16) {
      now = t; const real = t < 3000 ? t : Math.max(3000, t - 400);   // 第 3 秒卡住 0.4 秒，遊戲少走 0.4 秒
      if (t >= next && !(t >= 3000 && t < 3400)) { game = real; next = t + 66; applySnap({ ...base, ev: [], cr: [[c.id, c.sp, Math.round(game * speed), 400, 0, 1, 0]], n: n++, k: 0, rm: [], ht: game }); }
      const x = creaturePos(S.crMap.get(c.id)!, t)[0]; if (xs.length) back = Math.max(back, xs[xs.length - 1] - x); xs.push(x);
      if (t > 4200) lead = Math.max(lead, Math.abs(S.hostOff! + 400));
    }
    assert.ok(back < 0.01, '倒退 ' + back); assert.ok(lead < 20, '重新對準：' + lead); assert.ok(Math.abs(xs[xs.length - 1] - (5600 - R.NET_FISH_DELAY) * speed) < 20, '還是照晚 150 毫秒播：' + xs[xs.length - 1]);
    resetState();
  } finally { for (const [k, d] of had) if (d) Object.defineProperty(globalThis, k, d); else delete (globalThis as any)[k]; }
});

test('大訊息分段：超過 PeerJS 一則訊息上限的結算，切開每段都夠小，拼回來一模一樣（規格 1）', async () => {
  const { split, joiner } = await import('../dist/js/client/chunks.js' + V) as typeof import('../src/client/chunks.js');
  const roster = Array.from({ length: 6 }, (_, i) => ({ id: 'P' + i, name: '潛水員' + i, ci: i })), g = newGame(roster, 33);
  for (let t = 0; t < 900 && !g.over; t += DT) { for (const d of g.divers.values()) if (d.lock <= 0) { d.x = g.coach.x - o(14); d.y = g.coach.y + o(2); } stepGame(g, DT); thinSchools(g); if (Math.round(t * 30) % 2 === 0) { const b = makeSnap(g); for (const r of roster) snapFor(g, b, r.id); } g.ev.length = 0; }
  const res = results(g, roster), msg = { t: 'end', res: [...res, ...res] }, size   // 只剩 200 種之後 6 個人的結算大約 12 KB，剛好在上限以下；這裡把它排兩遍，才測得到切開再拼回來
    = Buffer.byteLength(JSON.stringify(msg));
  assert.ok(g.over && size > 16300, '整則 ' + size + ' bytes，超過上限 16300');
  const parts = split(msg), join = joiner(); let out;
  assert.ok(parts.length > 1 && parts.every(p => Buffer.byteLength(JSON.stringify(p)) < 16300), '每段都在上限內：' + parts.map(p => Buffer.byteLength(JSON.stringify(p))));
  for (const p of parts) { assert.equal(out, undefined, '還沒收齊不會提早處理'); out = join(p); }
  assert.deepEqual(out, msg, '拼回來跟原本一樣');
  const small = { t: 'lobby', code: 'ABCD' }; assert.deepEqual(split(small), [small]); assert.equal(joiner()(small), small, '小訊息原樣送、原樣收');
});

test('教練抓人不會懸在人的正上方不動；岸潛 50 bar 以後抓得到人、一局會結束（實測找到的位置，規格 6）', () => {
  const run = (g: Game, s: number) => { for (let i = 0; i < s * 30; i++) { stepGame(g, 1 / 30); g.ev.length = 0; } };
  // 船潛：人在屋頂邊緣底下，教練的身體比人寬，原本卡在正上方
  for (const [seed, dx, dy] of [[4242, o(2714), o(260)], [101, o(350), o(260)]]) {
    const g = mk(1, seed), c = g.coach, d = me(g); c.stop = 0; c.gap = 1e9; c.timer = 1e9; d.x = dx; d.y = dy; c.x = dx + o(2100); c.y = o(120); g.tl = 1e6;
    while (solidAt(seed, c.x, c.y, R.COACH_HW, R.COACH_HH) && c.y > o(12)) c.y -= o(4);
    run(g, 0.2); assert.ok(c.round, `seed ${seed}：開始抓人`);
    let t = 0, caught = false; for (; t < 45 && !caught; t += 0.1) { run(g, 0.1); caught = !c.round; }
    assert.ok(caught && coachDist(c, d) <= R.CHECK_NEAR * R.PXM + o(4), `seed ${seed}：${t.toFixed(1)} 秒，教練離他 ${(coachDist(c, d) / R.PXM).toFixed(1)} 公尺`);
  }
  // 岸潛 50 bar 之後：這兩個位置以前教練會卡住，整局結束不了
  for (const [seed, dx, dy, cx, cy] of [[-14745, o(3566.6), o(256.3), o(1567), o(20)], [-41680, o(3245.3), o(255.2), o(5245), o(120)]]) {
    const g = mk(1, seed), c = g.coach, d = me(g); g.ph = PH.DEPLOY; g.turned = true; g.dp = 1; g.et = R.SHORE_BACK_T + 1; g.tx0 = cx; c.stop = 0; c.gap = 1e9; c.dir = -1;
    d.x = dx; d.y = dy; c.x = cx; c.y = cy;
    let t = 0; for (; t < 200 && !g.over; t += 1) run(g, 1);
    assert.ok(g.over, `岸潛 seed ${seed}：${t} 秒內結束（階段 ${g.ph}、氣瓶 ${g.air.toFixed(0)}）`);
  }
});

test('每隻生物自己一條亂數：同一隻在同樣的狀況下，不管旁邊有誰、先算誰，走的路一模一樣；亂數狀態不同就不一樣（規格 1）', () => {
  const keys = ['turtle', 'star', 'humpback', 'octo', 'puffer'].filter(k => SP[k] !== undefined);
  const play = (order: string[], extra: number, seedOf: (k: string) => number) => {
    const g = mk(); me(g).x = -o(200); me(g).y = o(60); g.coach.x = -o(80);
    const made = new Map<string, Creature>();
    for (const k of order) { useRng({ rng: seedOf(k) }); const c = addCreature(g, k, -200 + keys.indexOf(k) * 70 - 140, k === 'humpback' ? 80 : S - o(6)); useRng(null); c.rng = seedOf(k); made.set(k, c); }   // 出生時擲的骰子（憋氣計時等）也固定，兩次才是同樣的起點
    for (let i = 0; i < extra; i++) addCreature(g, 'star', 500 + i * 30, S - o(4));   // 旁邊多幾隻不相干的
    const path = new Map<string, string[]>(keys.map(k => [k, []]));
    run(g, 40, i => { if (i % 15 === 0) for (const k of keys) path.get(k)!.push(made.get(k)!.x.toFixed(3) + ',' + made.get(k)!.y.toFixed(3) + ',' + made.get(k)!.st); });
    return path;
  };
  const seedOf = (k: string) => 1000 + keys.indexOf(k) * 7919;
  const a = play(keys, 0, seedOf), b = play([...keys].reverse(), 6, seedOf), c = play(keys, 0, k => seedOf(k) + 1);
  assert.ok(keys.length >= 4, '測到的種類 ' + keys);
  for (const k of keys) assert.deepEqual(b.get(k), a.get(k), SPECIES[SP[k]].name + '：順序相反、旁邊多 6 隻，路線還是一樣');
  assert.ok(keys.some(k => c.get(k)!.join() !== a.get(k)!.join()), '亂數狀態不同，至少有一種走的路不一樣（確認真的有用到亂數）');
  useRng({ rng: 42 }); const x = [rnd(), rnd(), rnd()]; useRng({ rng: 42 }); const y = [rnd(), rnd(), rnd()]; useRng(null);
  assert.deepEqual(x, y); assert.ok(x.every(v => v >= 0 && v < 1) && new Set(x).size === 3, '同樣的狀態出同樣的數列 ' + x);
});

test('船潛教練隨機往左或往右帶，各約一半；岸潛一定往外海；抓完人回到同一個方向（規格 6「往哪邊帶」）', () => {
  const P = [{ id: 'P0', name: 'a', ci: 0 }];
  let left = 0, boat = 0;
  for (let i = 0; i < 2000; i++) { const g = newGame(P); if (g.seed < 0) assert.equal(g.way, 1, '岸潛往外海'); else { boat++; if (g.way < 0) left++; } }
  assert.ok(left / boat > 0.43 && left / boat < 0.57, `往左 ${left}／${boat}`);
  assert.ok([1, -1].includes(randomWay())); assert.equal(newGame(P, -7, false, -1).way, 1, '岸潛不能指定往左');
  terrainLab.leftBare = false;
  try {
    for (const way of [-1, 1]) for (const seed of [131, 257, 389]) {
      const g = newGame(P, seed, false, way), d = me(g); g.noSpawn = true; g.gt = 1e9;
      const follow = () => { if (d.lock <= 0) { d.x = g.coach.x - way * 14; d.y = g.coach.y; } };
      for (let i = 0; i < 1800 && g.ph === PH.ENTRY; i++) stepGame(g, DT);
      assert.equal(g.ph, PH.BOTTOM); assert.equal(g.coach.dir, way, '開始帶隊時面朝這一局的方向'); run(g, 40, follow);
      assert.ok(g.coach.x * way > 500, `種子 ${seed} 方向 ${way}：40 秒游到 ${g.coach.x.toFixed(0)}`);
      d.x = g.coach.x - way * (R.CHECK_FAR_M * R.PXM + 80); d.y = o(80); run(g, 0.2); assert.ok(g.coach.round, '去抓太遠的人');
      for (let i = 0; i < 3000 && g.coach.round; i++) stepGame(g, DT);
      assert.ok(!g.coach.round); run(g, 0.2, follow); assert.equal(g.coach.dir, way, '抓完回到這一局的方向');
    }
  } finally { terrainLab.leftBare = true; }
});

test('巡游的生物迎面游向教練：往左帶的那一局左右相反（規格 6「往哪邊帶」）', () => {
  terrainLab.leftBare = false;
  try {
    for (const way of [-1, 1]) {
      const g = newGame([{ id: 'P0', name: 'a', ci: 0 }], 131, false, way); let n = 0;
      for (let i = 2; i < 500; i++) spawnCell(g, i * way);
      for (const c of g.cr) if (c.cruise && !c.patrol) { n++;   // 沿著礁石來回的（海蛇）往哪邊隨機
        assert.equal(Math.sign(c.cruise.vx), -way, SPECIES[c.sp].key); assert.equal(Math.sign(c.vx), -way); }
      assert.ok(n > 30, `方向 ${way} 只有 ${n} 隻巡游`);
    }
  } finally { terrainLab.leftBare = true; }
});

test('住在礁石洞裡的（爪哇裸胸鯙）：被摸原地縮回去；只在夜潛獵食，吃完就算旁邊有人也回到自己的洞（規格 8.4「躲起來」）', () => {
  const g = mk(); const d = me(g); d.x = -o(200); d.y = S - o(20); g.coach.x = -o(900);
  const c = addCreature(g, 'moray', o(-180), S - Math.ceil(SPECIES[SP.moray].hh)), x0 = c.x, y0 = c.y; run(g, 0.1);   // 肚子貼著沙地（高度跟著牠的大小算）
  onTouched(g, c, d); assert.equal(c.st, 'hide'); assert.equal(c.x, x0); run(g, SPECIES[c.sp].hideT! + 0.2); assert.equal(c.st, 'idle');
  assert.equal(SPECIES[c.sp].bite!.cost, 100, '咬人 10 萬');
  // 白天：獵物就在旁邊也不動
  c.pcd = 0; const q = addCreature(g, 'domino', x0 + o(14), S - o(8)); let out = 0;
  run(g, 6, () => { d.x = -o(200); d.y = S - o(20); c.pcd = 0; out = Math.max(out, Math.abs(c.x - x0)); });
  assert.ok(!q.dead && out === 0 && c.st === 'idle', '白天不獵食');
  // 夜潛：會出去吃，吃完回洞
  g.night = true; c.pcd = 0;
  run(g, 6, () => { d.x = -o(200); d.y = S - o(20); out = Math.max(out, Math.abs(c.x - x0)); });
  assert.ok(q.dead, '吃到了'); assert.ok(out > 4, '有離開洞 ' + out); assert.equal(c.st, 'idle'); assert.ok(Math.hypot(c.x - x0, c.y - y0) < 1.5, '回到洞口');
});

test('同一種有好幾個樣子：每一隻生成時照樣子表抽一個，表上沒有比例的只出現最常見的樣子；晚上的樣子只在夜潛；受驚的樣子生成時不抽（規格 8.5）', async () => {
  const { lookShares, pickLook, commonLook } = await import('../dist/js/sim/looks.js' + V) as typeof import('../src/sim/looks.js');
  const table = JSON.parse(readFileSync(new URL('../tools/looks/looks.json', import.meta.url), 'utf8')) as Record<string, Record<string, { type: string; share?: number; when?: string; state?: boolean; common?: true }>>;
  for (const s of SPECIES) {   // 遊戲用的就是樣子表的內容；每一種在白天和夜潛的機率都加起來是 1
    assert.deepEqual(s.looks.map(L => [L.id, L.type, L.share, L.when, L.state, L.common]), Object.entries(table[s.key]).map(([id, r]) => [id, r.type, r.share, r.when, r.state, r.common]), s.key + ' 的樣子跟樣子表一樣');
    for (const night of [false, true]) {
      const w = lookShares(s, night); assert.ok(Math.abs(w.reduce((a, b) => a + b, 0) - 1) < 1e-9, s.key);
      s.looks.forEach((L, i) => { if (L.state || (!night && L.when === 'night')) assert.equal(w[i], 0, `${s.key}/${L.id} 這時候不該出現`); });
      if (!s.looks.some(L => L.share !== undefined) && !(night && s.looks.some(L => L.when === 'night'))) assert.equal(w[commonLook(s)], 1, s.key + ' 沒有比例資料：只出現最常見的樣子');
    }
  }
  // 規則本身用假的資料測（表的內容會跟著查證的結果改，不寫死在這裡）
  const fake = (looks: object[]) => ({ looks } as unknown as Species), sh = (looks: object[], night = false) => lookShares(fake(looks), night);
  assert.deepEqual(sh([{ type: 'main' }, { type: 'morph' }]), [1, 0], '另一個樣子還沒有比例：不出現');
  assert.deepEqual(sh([{ type: 'main', share: 0.31 }, { type: 'morph', share: 0.69 }, { type: 'morph' }]), [0.31, 0.69, 0], '表上有比例的照比例；沒寫的那一個不出現');
  assert.deepEqual(sh([{ type: 'main' }, { type: 'sex', share: 0.12 }]), [0.88, 0.12], '沒標最常見的就是代表圖：剩下的算給它');
  assert.deepEqual(sh([{ type: 'main', share: 0.2 }, { type: 'sex', share: 0.2 }]), [0.8, 0.2], '加起來不到 1：剩下的算給最常見的樣子（沒標就是代表圖），不是照比例放大');
  assert.deepEqual(sh([{ type: 'main', share: 0.25 }, { type: 'sex', share: 0.5, common: true }, { type: 'age' }]), [0.25, 0.75, 0], '最常見的不是代表圖：剩下的算給最常見的，代表圖不多拿');
  assert.deepEqual(sh([{ type: 'main' }, { type: 'sex', common: true }]), [0, 1], '整種都沒有比例：只出現最常見的樣子，不出現代表圖');
  const N3 = [{ type: 'main' }, { type: 'morph', share: 0.4 }, { type: 'state', when: 'night' }, { type: 'state', state: true }];
  assert.deepEqual(sh(N3), [0.6, 0.4, 0, 0], '白天：晚上的樣子、暫時的狀態都不抽'); assert.deepEqual(sh(N3, true), [0, 0, 1, 0], '夜潛：有晚上的樣子就用它');
  assert.deepEqual(sh([{ type: 'main' }, { type: 'state', state: true }], true), [1, 0], '夜潛但沒有晚上的樣子：照白天的');
  // 抽出來的比例跟表一樣（固定亂數種子），而且每一隻的大小是牠那個樣子的
  const multi = SPECIES.filter(s => lookShares(s, false).filter(v => v > 0).length >= 3)[0]; assert.ok(multi, '至少有一種有三個以上會出現的樣子');
  const g = mk(), n = new Map<number, number>(), N = 4000;
  withSeed(42, () => { for (let k = 0; k < N; k++) { const i = pickLook(multi, false); n.set(i, (n.get(i) ?? 0) + 1); } });
  lookShares(multi, false).forEach((p, i) => assert.ok(Math.abs((n.get(i) ?? 0) / N - p) < 0.025, `${multi.name} 的 ${multi.looks[i].id} 抽到 ${((n.get(i) ?? 0) / N).toFixed(3)}，表上 ${p}`));
  const sized = SPECIES.find(s => s.looks.some(L => L.hw !== s.looks[0].hw))!, other = sized.looks.findIndex(L => L.hw !== sized.looks[0].hw), c = addCreature(g, sized.key, o(-100), o(100), { look: other });
  assert.equal(c.look, other); assert.equal(c.hw, sized.looks[other].hw); assert.equal(c.hh, sized.looks[other].hh, '每一隻的大小是牠那個樣子的');
  assert.equal(snapFor(g, makeSnap(g), 'P0').cr.find(q => q[0] === c.id)![6], other, '牠是哪個樣子跟著快照傳給玩家');
  for (const s of SPECIES) for (const L of s.looks) assert.equal(typeof (L.region ?? ''), 'string');   // 地區先帶著，還沒用到
});

test('代表圖和最常見的樣子分開：代表圖是比較漂亮的那一個，查不到比例時海裡出現最常見的（規格 8.5）', async () => {
  const { pickLook, commonLook, REPRESENTATIVE } = await import('../dist/js/sim/looks.js' + V) as typeof import('../src/sim/looks.js');
  const table = JSON.parse(readFileSync(new URL('../research/looks-nature/looks-table.json', import.meta.url), 'utf8')) as Record<string, { mainLook?: string; commonLook?: string }>;
  const name = (key: string, i: number) => SPECIES[SP[key]].looks[i].name;
  // 換回來的十種：[代表圖, 最常見的樣子]。這裡寫名字不寫代號，免得代號對了、圖卻是另一個
  const TEN: Record<string, [string, string]> = {
    mahi: ['雄魚（額頭高）', '雌魚（額頭較圓）'], bullethead: ['終期相雄魚', '初期相（雌魚）'], birdwrasse: ['雄魚（終相）', '雌魚（初期）'], coraltrout: ['橘紅色、滿身藍點', '橄欖褐型'],
    i1_harlequin: ['粉紫斑型', '褐斑藍邊型'], i1_mimicoctopus: ['褐白橫紋', '平常的淺褐色'], i1_boxer: ['粉紅、黃、褐色塊', '白底橘斑'], i2_chocchip: ['紅褐色型', '淡黃褐色型'],
    jelly: ['紫色生殖腺', '白色或透明生殖腺'], i3_mastigias: ['橄欖綠型', '金褐色型'],
  };
  for (const [key, want] of Object.entries(TEN)) assert.deepEqual([name(key, REPRESENTATIVE), name(key, commonLook(SPECIES[SP[key]]))], want, key);
  // 每一種：代表圖是第一個；樣子表寫的代號都真的有圖，遊戲用的就是表上那一個
  for (const s of SPECIES) {
    const t = table[s.key] ?? {}, first = s.looks[REPRESENTATIVE];
    assert.equal(first.type, 'main', s.key); if (t.mainLook) assert.equal(first.id, t.mainLook, s.key + ' 的代表圖');
    if (t.commonLook) assert.ok(s.looks.some(L => L.id === t.commonLook), `${s.key} 的 commonLook ${t.commonLook} 沒有圖`);
    assert.equal(s.looks[commonLook(s)].id, t.commonLook ?? first.id, s.key + ' 最常見的樣子');
    assert.ok(s.looks.filter(L => L.common).length <= 1, s.key + ' 最常見的只有一個');
  }
  // 沒有比例的真實物種（曲紋唇魚、長硨磲蛤）：真的生成很多隻，只出現最常見的樣子
  withSeed(7, () => { for (const key of ['napo', 'clam']) {
    const s = SPECIES[SP[key]], g = mk(); assert.notEqual(commonLook(s), REPRESENTATIVE);
    for (let i = 0; i < 50; i++) { assert.equal(pickLook(s, false), commonLook(s), key); assert.equal(addCreature(g, key, o(-100), o(100)).look, commonLook(s), key); }
  } });
});

test('黑星寶螺：只在夜潛出現，而且夜潛一律是外套膜伸出來包住殼的樣子；露殼的是白天的樣子（規格 8.5 日夜）', async () => {
  const { lookShares } = await import('../dist/js/sim/looks.js' + V) as typeof import('../src/sim/looks.js');
  const s = SPECIES[SP.cowrie], names = (night: boolean) => s.looks.filter((_, i) => lookShares(s, night)[i] > 0).map(L => L.name);
  assert.equal(s.act, 'night');
  assert.deepEqual(names(true), ['夜裡外套膜包住殼']);
  assert.deepEqual(names(false), ['外套膜縮著、露出斑點殼']);
  const g = mk(); g.night = true;
  withSeed(3, () => { for (let i = 0; i < 30; i++) assert.equal(s.looks[addCreature(g, 'cowrie', o(-100), o(100)).look].name, '夜裡外套膜包住殼'); });
});

test('海龜的游泳動畫：每個樣子都有三格，游的時候照 滑翔 → 划水往上 → 滑翔 → 划水往下 輪，停著是滑翔那一格；身體的大小用滑翔那一格（規格 8.5）', async () => {
  const { swimFrame, bodyBox } = await import('../dist/js/species.js' + V) as typeof import('../src/species.js');
  for (const k of ['turtle', 'hawksbill']) for (const L of SPECIES[SP[k]].looks) {
    assert.equal(L.swim?.length, 2, `${k}/${L.id} 有划水往上、往下兩格`);
    for (const f of L.swim!) { assert.ok(f.rows.length > 0 && f.rows.every(r => r.length === f.rows[0].length)); assert.ok(Math.abs(f.at[0]) <= 3 && Math.abs(f.at[1]) <= 6, `${k}/${L.id} 另外兩格跟滑翔那一格對得上（差 ${f.at} 格）`); }
    const [x0, y0, x1, y1] = bodyBox(L.rows); assert.equal(L.hw, (x1 - x0) * R.ART_CELL / 2); assert.equal(L.hh, (y1 - y0) * R.ART_CELL / 2);
    const seq = [0, 1, 2, 3, 4, 5, 6, 7].map(i => swimFrame(L, true, (i + 0.5) * R.SWIM_STEP));
    assert.deepEqual(seq, [0, 1, 0, 2, 0, 1, 0, 2], '游的時候的順序'); assert.equal(swimFrame(L, false, 1.234), 0, '停著用滑翔那一格');
  }
  assert.equal(swimFrame(SPECIES[SP.clown].looks[0], true, 0.5), 0, '沒有游泳圖的永遠是平常那一格');
});

test('摸得到的範圍照圖：手要碰到圖上有畫東西的格子才算，圖四周空的地方不算（規格 4）', async () => {
  const { handOnBody } = await import('../dist/js/sim/touch.js' + V) as typeof import('../src/sim/touch.js');
  const { lookSolid } = await import('../dist/js/species.js' + V) as typeof import('../src/species.js');
  const g = mk(), w = addCreature(g, 'humpback', o(2000), o(150), { look: 0, cruise: { vx: 0, amp: 0, wf: 0.3, by: o(150) } }), L = SPECIES[w.sp].looks[0];
  // 在整張圖的範圍裡找一塊空的和一塊有畫的（從身體中心算；大小夠放進手的粗細）
  const PAD = R.HAND_THICK + 3 * R.ART_CELL, STEP = 2 * R.ART_CELL;
  let empty: [number, number] | null = null, solid: [number, number] | null = null;
  for (let y = -L.h / 2 + L.oy + PAD; y < L.h / 2 + L.oy - PAD && !(empty && solid); y += STEP) for (let x = -L.w / 2 + L.ox + PAD; x < L.w / 2 + L.ox - PAD; x += STEP) {
    const all = [-PAD, 0, PAD].flatMap(dy => [-PAD, 0, PAD].map(dx => lookSolid(L, x + dx, y + dy)));
    if (!empty && all.every(v => !v)) empty = [x, y]; if (!solid && all.every(v => v)) solid = [x, y];
  }
  assert.ok(empty && solid, '大翅鯨的圖裡有空的地方也有畫的地方');
  const H = 2 * R.ART_CELL;   // 手的半長
  assert.equal(handOnBody(w, w.x + solid[0] - H, w.x + solid[0] + H, w.y + solid[1]), true, '手在身體上：摸得到');
  assert.equal(handOnBody(w, w.x + empty[0] - H, w.x + empty[0] + H, w.y + empty[1]), false, '手在圖的空白處：摸不到');
  w.vx = -o(10); w.cruise!.vx = -o(10); w.st = 'cruise';   // 面朝左：圖左右反過來
  assert.equal(handOnBody(w, w.x - solid[0] - H, w.x - solid[0] + H, w.y + solid[1]), true, '朝左時身體在另一邊');
  assert.equal(handOnBody(w, w.x - empty[0] - H, w.x - empty[0] + H, w.y + empty[1]), false, '朝左時空白也在另一邊');
});

test('很大的生物不會在畫面裡突然出現或不動：離人多遠、要不要傳給玩家、在不在畫面裡，都從圖的邊緣量（規格 8.3）', async () => {
  const { onScreen, camera } = await import('../dist/js/sim/snapshot.js' + V) as typeof import('../src/sim/snapshot.js');
  const view = { w: R.VIEW_W, h: R.VIEW_H }, GIANTS = SPECIES.filter(s => s.looks[0].w >= R.VIEW_W / 4).map(s => s.key);   // 圖寬超過四分之一個畫面的都試
  for (const k of ['humpback', 'bluewhale', 'sperm', 'whale', 'orca', 'n42_oceanicmanta']) assert.ok(GIANTS.includes(k), k + ' 算很大的');
  for (const k of GIANTS) {
    const g = mk(), d = me(g); d.x = 0; d.y = o(150); g.coach.x = 0;
    const [camX] = camera(d, view.w, view.h, 1), edge = camX + view.w;   // 畫面右邊
    const c = addCreature(g, k, 0, o(150), { look: 0, cruise: { vx: -o(10), amp: 0, wf: 0.3, by: o(150) }, vx: -o(10) });
    assert.ok(c.vw >= SPECIES[c.sp].looks[0].w / 2, k + ' 的圖有多寬記在牠身上');
    // 圖的左邊緣剛好在畫面右邊外面一點：還沒進畫面，但已經在傳送範圍和計算範圍裡
    c.x = edge + c.vw + o(5); assert.ok(c.x - c.vw > edge, '整張圖還在畫面右邊外面');
    { const far = { ...c, x: edge + c.vw + R.NET_MARGIN + o(1) }; assert.equal(onScreen(d, far, view, 1), false, '再遠一點就不算在畫面裡'); }
    assert.ok(snapFor(g, makeSnap(g), 'P0').cr.some(q => q[0] === c.id), k + '：還沒進畫面就已經傳給玩家');
    const x0 = c.x; run(g, 0.5); assert.ok(c.x < x0 - o(1), k + '：還沒進畫面就已經在游（不是進了畫面才開始動）');
    c.x = edge + c.vw - o(5); assert.equal(onScreen(d, c, view, 1), true, k + '：頭一進畫面就算在畫面裡（身體中心還在外面）');
    // 離開：整張圖離人超過 FREE_R 才釋放，露出一點也不會消失
    c.cruise!.vx = 0; c.x = d.x + R.FREE_R + c.vw - o(1); run(g, 0.1); assert.ok(g.cr.includes(c), k + '：圖還在範圍內不會被釋放');
    c.x = d.x + R.FREE_R + c.vw + o(20); run(g, 0.1); assert.ok(!g.cr.includes(c), k + '：整張圖都出了範圍才釋放');
  }
  const me0 = { x: 0, y: o(150) }, right = camera(me0, view.w, view.h, 1)[0] + view.w, left = -camera(me0, view.w, view.h, 1)[0];
  assert.ok(R.VIEW_X > Math.max(right, left) && R.ACTIVE_R > Math.max(right, left) && R.SPAWN_R > Math.max(right, left), '傳送、計算、生成的範圍都比畫面邊緣遠');
});

test('快照：很遠的位置（教練游了幾公里）來回一趟位置不走樣、樣子都在；一則訊息的大小跟位置遠近幾乎無關（規格 1）', async () => {
  const { snapDelta, newMemo } = await import('../dist/js/sim/snapshot.js' + V) as typeof import('../src/sim/snapshot.js');
  const sizeAt = (X: number) => {
    const g = mk(); const d = me(g); d.x = X; d.y = o(150.3); g.coach.x = X + o(20.7); g.coach.y = o(140.2);
    const made = ['bfly', 'clown', 'hawksbill', 'humpback', 'cuda'].map((k, i) => addCreature(g, k, X + o(30.33 + i * 17.7), o(100.6 + i * 9.1), { look: 0 }));
    const wire = JSON.stringify(snapFor(g, makeSnap(g), 'P0')), back = JSON.parse(wire) as ReturnType<typeof makeSnap>;
    for (const c of made) { const q = back.cr.find(r => r[0] === c.id)!; assert.ok(q, '每一隻都在'); assert.ok(Math.abs(q[2] - c.x) <= 0.5 && Math.abs(q[3]! - c.y) <= 0.5, `位置差不到 1 像素（x=${c.x}）`); assert.equal(q[1], c.sp); assert.equal(q[6], c.look); }
    assert.ok(Math.abs(back.d[0][1] - d.x) <= 0.5 && Math.abs(back.c[0] - g.coach.x) <= 0.5, '潛水員和教練的位置');
    const memo = newMemo(); snapDelta(g, makeSnap(g), 'P0', memo); made[0].x += o(3);
    const delta = snapDelta(g, makeSnap(g), 'P0', memo); assert.deepEqual(delta.cr, [[made[0].id, Math.round(made[0].x), Math.round(made[0].y)]], '只有位置變的只送 id 和位置');
    return wire.length;
  };
  const near = sizeAt(0), far = sizeAt(o(40000)), neg = sizeAt(-o(40000));   // 4 萬（上一版的像素）＝ 4 公里多，比一局游得到的遠很多
  assert.ok(far < near * 1.25 && neg < near * 1.3, `訊息大小：近 ${near}、遠 ${far}、負的 ${neg} bytes`);
});

test('住洞的鯙都會張嘴呼吸：每一種的每個樣子都指定了嘴巴那一格，而且那一格在頭那一端、圖上有畫東西（規格 8.4「躲起來」）', () => {
  const dens = SPECIES.filter(s => s.den); assert.equal(dens.length, 5);
  for (const s of dens) for (const L of s.looks) {
    assert.ok(L.mouth, `${s.name}/${L.id} 沒有指定嘴巴`);
    const [x, y] = L.mouth, w = L.rows[0].length;   // mouth 是朝右的圖上的位置（圖都朝右）
    assert.ok(L.rows[y][x] !== '.', `${s.name}/${L.id} 嘴巴那一格是空的`);
    assert.ok(x >= w - 4, `${s.name}/${L.id} 嘴巴要在頭那一端`);
  }
});

test('爪哇裸胸鯙不吃鏽眼銀帶鯡（來源只寫「魚」，棲地也不合）；其他獵物照舊會吃（規格 8.4 大魚吃小魚）', () => {
  // 獵物一直停在牠嘴前（牠衝過來時停著不動），看 8 秒內有沒有被吃掉
  const eats = (key: string, food: string) => {
    const g = mk(); const d = me(g); d.x = -o(400); d.y = S - o(60); g.coach.x = -o(900); g.night = true;   // 牠只在夜潛獵食
    const c = addCreature(g, key, o(-180), S - Math.ceil(SPECIES[SP[key]].hh)), q = addCreature(g, food, c.x + c.hw + 4, c.y); let x = q.x, y = q.y;
    c.pcd = 0; run(g, 8, () => { d.x = c.x - o(220); d.y = S - o(60); if (q.dead) return; if (c.st !== 'hunt') { x = c.x + c.hw + 4; y = c.y; } q.x = x; q.y = y; q.vx = q.vy = 0; q.st = 'idle'; });
    return !!q.dead;
  };
  assert.equal(eats('moray', 'bait'), false, '鏽眼銀帶鯡停在嘴前也還在');
  for (const food of ['domino', 'glass', 'soldier', 'sgt', 'goat', 'crab']) assert.equal(eats('moray', food), true, SPECIES[SP[food]].name + '照舊會被吃');
});

test('會咬人的裸胸鯙，醫藥費照體型排：爪哇和大斑 10 萬、黃邊鰭 9 萬、波紋 8 萬、白口 5 萬（規格 8.4 受傷）', () => {
  assert.deepEqual(['moray', 'honeycomb', 'yellowedge', 'f2_undulatedmoray', 'whitemouth'].map(k => SPECIES[SP[k]].bite!.cost), [100, 100, 90, 80, 50]);
});

test('其他裸胸鯙什麼時候獵食照各自的來源：大斑和波紋只在夜潛，白口和黃邊鰭白天也會；吃完回到自己的洞（規格 8.4 捕食）', () => {
  const hunts = (key: string, night: boolean) => {
    const g = mk(); const d = me(g); d.x = -o(400); d.y = S - o(60); g.coach.x = -o(900); g.night = night;
    const s = SPECIES[SP[key]], c = addCreature(g, key, o(-180), S - Math.ceil(s.hh)), x0 = c.x, y0 = c.y; run(g, 0.1);
    const q = addCreature(g, s.prey!.keys[0], x0 + (s.hw + s.prey!.reach * 0.6), S - o(6));
    c.pcd = 0; run(g, 8, () => { d.x = c.x - o(220); d.y = S - o(60); if (!q.dead) { q.x = x0 + (s.hw + s.prey!.reach * 0.6); q.y = S - o(6); q.vx = q.vy = 0; } });
    return { ate: !!q.dead, home: c.st === 'idle' && Math.hypot(c.x - x0, c.y - y0) < 1.5 };
  };
  for (const key of ['honeycomb', 'f2_undulatedmoray']) {
    const name = SPECIES[SP[key]].name;
    assert.ok(!hunts(key, false).ate, name + '：白天不獵食');
    const n = hunts(key, true); assert.ok(n.ate, name + '：夜潛會獵食'); assert.ok(n.home, name + '：吃完回到洞口');
  }
  for (const key of ['whitemouth', 'yellowedge']) { const r = hunts(key, false); assert.ok(r.ate, SPECIES[SP[key]].name + '：白天也獵食'); assert.ok(r.home, SPECIES[SP[key]].name + '：吃完回到洞口'); }
});

test('淺海狐鯊不吃六帶鰺（來源寫牠吃小型魚，沒有吃鰺類的紀錄）；鏽眼銀帶鯡和黃尾梅鯛照舊會吃（規格 8.4 大魚吃小魚）', () => {
  // 獵物一直停在牠嘴前（牠衝過來時停著不動），看 8 秒內有沒有被吃掉
  const eats = (key: string, food: string) => {
    const g = mk(); const d = me(g); d.x = -o(400); d.y = S - o(60); g.coach.x = -o(900);
    const c = addCreature(g, key, o(-180), S - o(100)), q = addCreature(g, food, c.x + c.hw + 4, c.y); let x = q.x, y = q.y;
    c.pcd = 0; run(g, 8, () => { d.x = c.x - o(220); d.y = S - o(60); if (q.dead) return; if (c.st !== 'hunt') { x = c.x + c.hw + 4; y = c.y; } q.x = x; q.y = y; q.vx = q.vy = 0; q.st = 'idle'; });
    return !!q.dead;
  };
  assert.equal(eats('thresher', 'jack'), false, '六帶鰺停在嘴前也還在');
  for (const food of ['bait', 'fusilier']) assert.equal(eats('thresher', food), true, SPECIES[SP[food]].name + '照舊會被吃');
});

test('條紋蛸不吃紅斑瓢蟹（沒有來源寫牠吃這種蟹）；藍章照舊會吃（規格 8.4 大魚吃小魚）', () => {
  const eats = (key: string) => {
    const g = mk(); const d = me(g); d.x = -o(400); d.y = S - o(60); g.coach.x = -o(900); g.night = true;   // 紅斑瓢蟹只在夜潛出現
    const c = addCreature(g, key, o(-180), S - Math.ceil(SPECIES[SP[key]].hh)), q = addCreature(g, 'crab', c.x + c.hw + 6, S - o(3));
    c.pcd = 0; run(g, 8, () => { d.x = c.x - o(220); d.y = S - o(60); });
    return !!q.dead;
  };
  assert.equal(eats('i1_coconutoctopus'), false, '條紋蛸旁邊的紅斑瓢蟹還在');
  assert.equal(eats('octopus'), true, SPECIES[SP.octopus].name + '會吃');
});

test('住在礁石洞裡的只出現在礁石的側面：尾巴那一端埋在礁石裡、露出來的那一段是空的、底下有東西托著；左右都有；岩石堆、礁棚、岩拱、平石旁都遇得到，沉船裡沒有（規格 8.3）', () => {
  terrainLab.leftBare = false;
  try {
    const N = 200, where: Record<string, number> = {}, kinds = new Set<string>(); let dives = 0, right = 0, left = 0;
    // 生成時每一隻還要擲深度的骰子：spawnedDives 用固定種子的亂數，遇得到的比例才每次一樣（不固定時 200 局的比例上下會差 2～3 個百分點）
    for (const night of [false, true]) for (const g of spawnedDives(1, night, N)) {
      const ms = g.cr.filter(c => c.sp === SP.moray); if (!night && ms.length) dives++;
      for (const c of g.cr.filter(c => SPECIES[c.sp].den)) {   // 每一種住洞的都要符合同樣的條件；下面的統計只算爪哇裸胸鯙
        const s = c, show = denOut(s.hw, night); kinds.add(SPECIES[c.sp].key);   // 大小看這一隻（照牠抽到的樣子）
        const f = denFace(g.seed, c.x, c.y, s.hw, show), head = c.x + f * s.hw, mouth = head - f * show;   // mouth：洞口
        for (let k = o(1); k < show; k += o(2)) assert.ok(!solidAt(g.seed, mouth + f * k, c.y, o(1), s.hh), '露出來的那一段是空的');   // 每 2 格看一次：一次看一整塊會漏掉沒對齊的小石塊
        assert.ok(denRock(g.seed, mouth - f * o(2), c.y - s.hh + o(1)) && denRock(g.seed, mouth - f * o(2), c.y + s.hh - o(1)), '洞口後面整個身體的高度都是礁石');
        assert.ok(floorGap(g.seed, mouth + f * o(3), c.y + s.hh, o(4)) <= o(1), '露出來的那一段底下有東西托著');
        if (c.sp !== SP.moray) continue;
        if (f > 0) right++; else left++;
        const L = lmAt(g.seed, c.x); where[L ? L.type : 'flat'] = (where[L ? L.type : 'flat'] || 0) + 1;
      }
    }
    assert.ok(right > 20 && left > 20, `頭朝右 ${right}、朝左 ${left}`);
    for (const k of ['honeycomb', 'whitemouth', 'yellowedge', 'f2_undulatedmoray']) assert.ok(kinds.has(k), `${SPECIES[SP[k]].name} 也住在礁石側面，${N} 局裡至少出現過`);
    for (const k of ['rocks', 'reef', 'cave', 'flat']) assert.ok(where[k] > 20, `${k} 旁有 ${where[k]} 隻`);
    assert.ok(!where.wreck && !where.plane, '沉船和飛機裡沒有 ' + JSON.stringify(where));
    // 這條機制不能讓牠生不出來：自帶石頭的時候船潛白天 97% 的局遇得到；改成住在礁石側面後約 91%；身體照曲線變大（36×10 像素、夜潛露出 20 像素）後約 86%（矮的平石旁放不下，岩石堆的石腳前面常有礁石擋著）
    assert.ok(dives / N > 0.8, `船潛白天 ${(dives / N * 100).toFixed(0)}% 的局遇得到`);
    // 平石旁的那一隻找洞口時會找到旁邊的沉船裡（這兩局身體變大之後真的發生過）：船殼不是礁石
    for (const seed of [7008, 7671]) {
      const g = newGame([{ id: 'P0', name: 'a', ci: 0 }], seed, false); for (let i = 1; i <= R.CELLS_PER_DIVE; i++) spawnCell(g, i);
      for (const c of g.cr) if (c.sp === SP.moray) { const s = c, L = lmAt(g.seed, c.x + denFace(g.seed, c.x, c.y, s.hw, denOut(s.hw, false)) * (s.hw - denOut(s.hw, false))); assert.ok(!L || (L.type !== 'wreck' && L.type !== 'plane'), `種子 ${seed}：洞口在${L?.type}裡`); }
    }
  } finally { terrainLab.leftBare = true; }
});

test('住在礁石洞裡的在真的礁石上也出得去、回得來：夜潛咬得到頭前面的獵物，吃完回到原本的洞，不會被擠到礁石頂上；隔著礁石的不咬（規格 8.4「躲起來」「大魚吃小魚」）', () => {
  terrainLab.leftBare = false;
  try {
    const s = SPECIES[SP.moray], P = s.prey!, seen: Record<string, number> = {};
    const lab = (seed: number) => { const g = newGame([{ id: 'P0', name: 'a', ci: 0 }], seed, true); g.noSpawn = true; g.ph = PH.BOTTOM; g.gt = 1e9; g.coach.stop = 1e9; g.coach.timer = 1e9; me(g).lock = 0; return g; };
    const HABITATS = ['rocks', 'reef', 'cave', 'flat'], EACH = 6;   // 四種地方各測 6 隻
    withSeed(20261224, () => { for (let k = 0; k < 400 && HABITATS.some(h => (seen[h] || 0) < EACH); k++) {
      const seed = 1 + k * 13, g0 = newGame([{ id: 'P0', name: 'a', ci: 0 }], seed, true); for (let i = 1; i <= R.CELLS_PER_DIVE; i++) spawnCell(g0, i);
      for (const m of g0.cr.filter(c => c.sp === SP.moray)) {
        const L = lmAt(seed, m.x), where = L ? L.type : 'flat'; if ((seen[where] || 0) >= EACH) continue;
        const f = denFace(seed, m.x, m.y, s.hw, denOut(s.hw, true)), head = m.x + f * s.hw;
        const reach = P.reach;   // 鼻子前面多遠內的會去咬
        assert.ok(reach >= 5, '鼻子前面至少 5 像素內的獵物咬得到 ' + reach.toFixed(1));
        const px = head + f * (reach - 2), py = m.y - o(1); if (solidAt(seed, px, py, 4, 4)) continue;   // 頭前面剛好有別的礁石：這一隻不測
        const g = lab(seed), d = me(g), c = addCreature(g, 'moray', m.x, m.y), q = addCreature(g, 'domino', px, py);
        const stay = () => { d.x = m.x + f * 70; d.y = m.y - o(40); g.coach.x = d.x; g.coach.y = d.y; if (!q.dead) { q.x = px; q.y = py; q.st = 'idle'; } };
        c.pcd = 0; let out = 0; run(g, 5, () => { stay(); if (q.dead) c.pcd = 99; out = Math.max(out, Math.hypot(c.x - m.x, c.y - m.y)); });
        const tag = `種子 ${seed} ${where}`;
        assert.ok(q.dead, tag + '：咬到頭前面的獵物'); assert.ok(out > 4, tag + '：有離開洞'); assert.equal(c.st, 'idle', tag);
        assert.ok(Math.hypot(c.x - m.x, c.y - m.y) < 1.5, `${tag}：回到原本的洞（差 ${(c.x - m.x).toFixed(1)}, ${(c.y - m.y).toFixed(1)}）`);
        // 獵物在洞口後面的礁石裡（中間隔著礁石）：距離夠近也不咬
        const g2 = lab(seed), d2 = me(g2), c2 = addCreature(g2, 'moray', m.x, m.y), bx = m.x - f * 4, q2 = addCreature(g2, 'domino', bx, m.y);
        if (lineBlocked(seed, head, m.y, bx, m.y)) {
          c2.pcd = 0; let out2 = 0; run(g2, 3, () => { d2.x = m.x + f * 70; d2.y = m.y - o(40); g2.coach.x = d2.x; g2.coach.y = d2.y; q2.x = bx; q2.y = m.y; q2.st = 'idle'; c2.pcd = Math.min(c2.pcd, 0); out2 = Math.max(out2, Math.hypot(c2.x - m.x, c2.y - m.y)); });
          assert.ok(!q2.dead && out2 === 0, tag + '：隔著礁石的不咬');
        }
        seen[where] = (seen[where] || 0) + 1;
      }
    } });
    for (const k of HABITATS) assert.equal(seen[k], EACH, `${k} 測了 ${seen[k]} 隻`);
  } finally { terrainLab.leftBare = true; }
});

test('海膽都貼著海床或礁石，不飄在水裡、不卡進石頭（規格 8.3）', () => {
  terrainLab.leftBare = false;
  try {
    let n = 0; const kinds = new Set(), URCHINS = ['urchin', 'i2_fireurchin', 'i2_slatepencil'];   // 留下的三種海膽
    for (const g of spawnedWide()) {
      for (const c of g.cr) { const s = SPECIES[c.sp]; if (!URCHINS.includes(s.key)) continue;
        n++; kinds.add(s.key); assert.ok(!solidAt(g.seed, c.x, c.y, c.hw, c.hh), s.name + ' 卡進石頭');
        assert.ok(solidAt(g.seed, c.x, c.y + o(1), c.hw, c.hh), `${s.name} 飄在水裡 種子 ${g.seed} x=${c.x.toFixed(0)}`); }
    }
    assert.ok(n > 500 && kinds.size === URCHINS.length, `${n} 隻、${kinds.size} 種`);
  } finally { terrainLab.leftBare = true; }
});

test('目斗仔：只在夜潛出現，單獨趴在純沙地上，不在中層水（規格 8.3、8.5）', () => {
  const s = SPECIES[SP.i1_bobtail];
  assert.equal(s.act, 'night'); assert.equal(s.spawn!.at, 'sand'); assert.deepEqual(s.spawn!.n, [1, 1], '單獨');
  terrainLab.leftBare = false;
  try {
    const n = { boat: 0, shore: 0 };
    for (const g of spawnedWide().filter(g => g.k <= 38)) {   // 船潛、岸潛各 19 局白天、19 局夜潛
      const list = g.cr.filter(c => c.sp === SP.i1_bobtail);
      if (!g.night) { assert.equal(list.length, 0, '白天埋在沙裡，不出現'); continue; }
      n[g.seed > 0 ? 'boat' : 'shore'] += list.length;
      for (const c of list) {
        const F = feature(g.seed, c.cell!), at = `種子 ${g.seed} x=${c.x.toFixed(0)}`;
        assert.ok(F.k === 'sand' && F.g0 === 0, `在純沙地的格子 ${at}`); assert.ok(!c.asleep && c.st === 'idle', '夜裡醒著');
        assert.ok(!solidAt(g.seed, c.x, c.y, c.hw, c.hh) && solidAt(g.seed, c.x, c.y + o(1), c.hw, c.hh), `貼著沙地，不飄在水裡 ${at}`);
        for (const k of [-c.hw, 0, c.hw]) assert.ok(groundY(g.seed, c.x + k) >= sandY(g.seed, c.x + k), `腳下是沙，不是礁石 ${at}`);
        assert.ok(sandY(g.seed, c.x) - (c.y + c.hh) < o(1.5), `在沙面上，不在石頭或大地形上 ${at}`);
      }
    }
    assert.ok(n.boat > 20 && n.shore > 20, `船潛 ${n.boat} 隻、岸潛 ${n.shore} 隻`);
  } finally { terrainLab.leftBare = true; }
});

test('目斗仔：罰 1 萬；被摸直接在原地鑽進沙裡消失，不游開、不噴墨、不讓人受傷，時間到才出來（規格 8.4「躲起來」）', () => {
  const g = mk(); const d = me(g), s = SPECIES[SP.i1_bobtail]; g.coach.x = -o(900);
  d.x = o(-100); d.y = S - R.DIVER_FLOOR;   // 游得到的最低處
  const c = addCreature(g, 'i1_bobtail', o(-90), S - s.hh - 1), x = c.x, y = c.y, look = () => snapFor(g, makeSnap(g), 'P0').cr.find(q => q[0] === c.id)![4];
  assert.equal(look(), LOOK.NORMAL); assert.ok(s.burrow, '畫面上往下沉進沙裡');
  reach(g, 0.1);
  assert.equal(d.score, 10, '1 萬（離教練 10 公尺外不加成）'); assert.equal(c.st, 'hide', '沒有先游開'); assert.equal(look(), LOOK.HIDE, '看不到了');
  assert.ok(c.x === x && c.y === y, '在原地'); assert.equal(g.inks.length, 0, '不噴墨'); assert.equal(d.log.nHurt, 0);
  run(g, R.RETOUCH_T - 1); c.tb = {}; reach(g, 0.1); assert.equal(d.score, 10, '埋在沙裡摸不到');
  d.x = o(-300); run(g, s.hideT! + 1); assert.equal(c.st, 'idle', '時間到出來'); assert.ok(c.x === x && c.y === y);
});

test('黑身管鼻鯙：只露出頭那一端四分之一的身體，露出來的貼著沙面、沙面以下什麼都沒有；夜潛睡在自己的洞裡（規格 8.4「躲起來」）', async () => {
  const { ART } = await import('../dist/js/art.js' + V) as typeof import('../src/art.js');
  const s = SPECIES[SP.ribbon]; assert.equal(s.shows, 0.25); assert.ok(s.burrow);
  s.looks.forEach((L, i) => { const full = ART.ribbon[i].rows; assert.deepEqual(L.rows, full.slice(0, Math.round(full.length * 0.25)), L.name + '：留下的是頭那一端'); assert.equal(L.h, L.rows.length * R.ART_CELL); assert.equal(L.hh * 2, L.h, L.name + '：身體的高度就是露出來的那一段'); assert.equal(L.oy, 0); });
  assert.deepEqual(s.looks.map(L => L.rows.length), [9, 9, 6], '成魚露 9 格、幼魚露 6 格');
  terrainLab.leftBare = false;
  try {
    const n = { day: 0, night: 0 };
    for (const g of spawnedWide().filter(g => g.k <= 22)) {   // 白天、夜潛各 22 局
      const { night } = g;
      for (const c of g.cr.filter(c => c.sp === SP.ribbon)) {
        const L = s.looks[c.look], at = `種子 ${g.seed} x=${c.x.toFixed(0)}`, bottom = c.y + L.oy + L.h / 2, feet = [-c.hw, c.hw].map(k => sandY(g.seed, c.x + k)); n[night ? 'night' : 'day']++;
        assert.equal(c.st, night ? 'sleep' : 'idle');
        assert.equal(bottom, Math.min(...feet), `圖的下緣就是沙面 ${at}`); assert.ok(Math.max(...feet) - bottom < 2 * R.ART_CELL, `斜坡上也不會懸空 ${at}`);
        for (const k of [-c.hw, 0, c.hw]) assert.ok(groundY(g.seed, c.x + k) >= sandY(g.seed, c.x + k), `腳下是沙，不是礁石 ${at}`);
      }
    }
    assert.ok(n.day > 40 && n.night > 40, `白天 ${n.day} 隻、夜潛 ${n.night} 隻`);
  } finally { terrainLab.leftBare = true; }
});

test('黑身管鼻鯙：只有露出來的那一段摸得到；人靠近就在原地縮進洞裡、摸不到，走開才出來；加入的人看到的位置和露出多少跟房主一樣（規格 8.4「躲起來」）', async () => {
  const { handOnBody } = await import('../dist/js/sim/touch.js' + V) as typeof import('../src/sim/touch.js');
  const g = mk(), d = me(g), s = SPECIES[SP.ribbon]; g.coach.x = -o(900);
  const L = s.looks[0], c = addCreature(g, 'ribbon', o(-150), S - L.hh, { look: 0 }), x = c.x, y = c.y;
  const hits: number[] = []; for (let v = S - 40 * R.ART_CELL; v < S; v++) if (handOnBody(c, x - 60, x + 60, v)) hits.push(v);
  assert.ok(Math.abs(hits[0] - (S - L.h - R.HAND_THICK)) <= R.ART_CELL, `手要低到露出來的 ${L.h} 像素附近才碰得到（最高 ${S - hits[0]}）`);
  const row = () => snapFor(g, makeSnap(g), 'P0').cr.find(q => q[0] === c.id)!;
  assert.deepEqual([row()[2], row()[3], row()[4], SPECIES[row()[1] as number].looks[row()[6] as number].h], [Math.round(x), Math.round(y), LOOK.NORMAL, L.h], '加入的人拿同一份位置和樣子畫');
  // 從牠會縮的距離外面，蓄滿力摸得到
  d.x = x + s.shy!.r + 12; d.y = S - R.DIVER_FLOOR; d.face = -1; run(g, 0.5); assert.equal(c.st, 'idle', '還沒靠太近'); reach(g);
  assert.equal(d.score, 30, '3 萬（離教練 10 公尺外不加成）'); assert.equal(c.st, 'hide', '被摸就縮進去'); assert.equal(row()[4], LOOK.HIDE);
  d.x = o(-300) - s.shy!.r; run(g, s.hideT! + 1); assert.equal(c.st, 'idle', '時間到出來'); assert.ok(c.x === x && c.y === y, '同一個洞');
  d.x = x + s.shy!.r - 12; run(g, 0.3); assert.equal(c.st, 'hide', '靠太近就縮進去'); assert.ok(c.x === x && c.y === y, '在原地縮');
  c.tb = {}; run(g, s.hideT! + 2); assert.equal(c.st, 'hide', '人還在就不出來'); reach(g); assert.equal(d.score, 30, '縮在洞裡摸不到');
});

test('汙翅真鯊待在淺的地方：最活躍的 4～10 公尺都常出現，20 公尺以下幾乎不去（規格 8.3 深度表）', () => {
  const fit = (m: number) => depthFit(SPECIES[SP.btip], m * R.PXM);
  for (const m of [4, 7, 10]) assert.ok(fit(m) > 0.6, `${m} 公尺應該常出現，現在 ${fit(m).toFixed(2)}`);
  for (const m of [20, 30]) assert.ok(fit(m) < 0.01, `${m} 公尺應該幾乎不去，現在 ${fit(m).toFixed(2)}`);
});

test('最常出現的深度：資料有填的以那一格為準，兩邊的標準差分開算；沒填的還是範圍正中間（規格 8.3）', () => {
  const fit = (key: string, m: number) => depthFit(SPECIES[SP[key]], m * R.PXM);
  // 範圍 3～50 公尺（超過 40 當 40）、最常出現 4 公尺 → 往淺 1.5、往深 18 公尺一個標準差。借一種來測規則（測完還原），規則的測試才不會跟著某一種的資料變
  const zm = SPECIES[SP.snowflake], zmWas = zm.depth; zm.depth = [3, 50, 4];
  try {
  assert.equal(fit('snowflake', 4), 1);
  for (const m of [1, 2, 3, 6, 10, 20, 30]) assert.ok(fit('snowflake', m) < 1, `${m} 公尺應該比 4 公尺少`);
  assert.ok(Math.abs(fit('snowflake', 1) - Math.exp(-2)) < 1e-6, '往淺 2 個標準差');
  assert.ok(Math.abs(fit('snowflake', 22) - Math.exp(-0.5)) < 1e-6, '往深 1 個標準差');
  assert.ok(fit('snowflake', 10) > fit('snowflake', 20) && fit('snowflake', 20) > fit('snowflake', 30));
  } finally { zm.depth = zmWas; }
  // 沒填的：腫紋葉海牛 3～30 公尺，中心 16.5、標準差 6.75，跟改之前一樣
  assert.equal(SPECIES[SP.slug].depth!.length, 2);
  assert.ok(Math.abs(fit('slug', 3) - Math.exp(-2)) < 1e-6 && Math.abs(fit('slug', 30) - Math.exp(-2)) < 1e-6 && fit('slug', 16.5) === 1);
});

test('腫紋葉海牛：深度 3～30 公尺，船潛的礁石上也遇得到（規格 8.3）', () => {
  terrainLab.leftBare = false;
  try {
    // 深度寫成 10～20 公尺時，船潛一局平均不到 0.01 隻；改成 3～30 公尺之後約 1.2 隻
    const N = 200; let n = 0;
    for (const g of spawnedDives(1, false, N)) n += g.cr.filter(c => c.sp === SP.slug).length;
    assert.ok(n / N > 0.7 && n / N < 2, `船潛白天一局平均 ${(n / N).toFixed(2)} 隻`);
  } finally { terrainLab.leftBare = true; }
});

test('五線笛鯛、博氏孔鯒、東方飛角魚：深度照文獻的整個範圍，不是只有「通常」或大群的那一段；船潛和岸潛都遇得到（規格 8.3）', () => {
  const fit = (key: string, m: number) => depthFit(SPECIES[SP[key]], m * R.PXM);
  assert.deepEqual(SPECIES[SP.fiveline].depth, [2, 40]);         // 沒有來源寫整個種最常在幾公尺：不填
  assert.deepEqual(SPECIES[SP.crocodile].depth, [1, 30, 2.5]);
  assert.deepEqual(SPECIES[SP.gurnard].depth, [1, 100, 10]);
  for (const m of [12, 15, 18]) assert.ok(fit('fiveline', m) > 0.6, `五線笛鯛 ${m} 公尺應該常出現，現在 ${fit('fiveline', m).toFixed(2)}`);
  assert.ok(fit('fiveline', 5) > 0.1, '五線笛鯛 5 公尺的淺礁也有');
  for (const [key, usual] of [['crocodile', 2.5], ['gurnard', 10]] as const) {
    assert.equal(fit(key, usual), 1);
    assert.ok(fit(key, 30) > 0.1 && fit(key, 30) < 0.5, `${key} 30 公尺有、但比淺的地方少，現在 ${fit(key, 30).toFixed(2)}`);
  }
  // 改之前：五線笛鯛岸潛 0%，另外兩種船潛 0%
  for (const [side, sg, keys] of [['岸潛', -1, ['fiveline']], ['船潛', 1, ['crocodile', 'gurnard']]] as const)
    for (const key of keys) assert.ok(spawnedDives(sg, false, 400).some(g => g.kinds.has(SP[key])), `${side}白天 400 局都沒有${SPECIES[SP[key]].name}`);
});

test('200 種全部會出現：沒有暫時不出現的；條斑胡椒鯛照野外的 2～25 公尺，岸潛的大地形旁常遇得到（規格 8.3「暫時不出現的生物」）', () => {
  assert.equal(SPECIES.filter(s => !s.parked).length, 200);
  const spec = readFileSync(new URL('../SPEC.md', import.meta.url), 'utf8');
  assert.ok(spec.includes('## 8. 生物（200 種，全部會出現）') && !spec.includes('（暫時不出現）'), '規格的物種清單要跟著更新（npm run table）');
  assert.deepEqual(SPECIES[SP.sweetlips].depth, [2, 25]);   // 不能為了放得下去改深度
  // 改之前：船潛、岸潛都是 0
  const GAMES = 200, dives = (sg: 1 | -1): { met: number; m: number[] } => {
    let met = 0; const m: number[] = [];
    for (const g of spawnedDives(sg, false, GAMES)) {
      const mine = g.cr.filter(c => c.sp === SP.sweetlips);
      if (mine.length) met++;
      m.push(...mine.map(c => c.y / R.PXM));
    }
    return { met, m };
  };
  const shore = dives(-1), boat = dives(1);
  assert.ok(shore.met / GAMES > 0.4, `岸潛只有 ${shore.met}／${GAMES} 局有`);
  assert.ok(shore.m.every(m => m >= 2 && m <= 25), '岸潛的都在 2～25 公尺');
  assert.ok(boat.met > 0 && boat.met / GAMES < 0.2, `船潛比牠的範圍深，只會偶爾出現，現在 ${boat.met}／${GAMES} 局`);
});

test('五線笛鯛一群幾隻照實際調查：平均約 19 隻，100 隻以上的大群少見但會有，不分深淺（規格 8.4）', () => {
  // 改之前：最少 15、平均約 68 隻、約兩成的群有 100 隻以上
  const sizes = (m: number): number[] => {
    const out: number[] = [];
    while (out.length < 3000) {
      const g = newGame([{ id: 'P0', name: 'a', ci: 0 }], 1, false); g.cr = [];
      school0(g, 'fiveline', 3000, m * R.PXM);
      if (g.cr.length) out.push(g.cr.length);
    }
    return out;
  };
  for (const m of [12, 20]) {
    const n = sizes(m), mean = n.reduce((a, b) => a + b, 0) / n.length, big = n.filter(x => x >= 100).length / n.length;
    assert.ok(mean > 16 && mean < 22, `${m} 公尺一群平均 ${mean.toFixed(1)} 隻`);
    assert.ok(big > 0.005 && big < 0.05, `${m} 公尺 100 隻以上的群佔 ${(big * 100).toFixed(1)}%`);
  }
});

test('圖鑑的詳細資料：每一種都有學名和內容，不會出現給開發的人看的查證說明（規格第 10 節）', () => {
  const dex = JSON.parse(readFileSync(new URL('../dist/js/dex.json', import.meta.url), 'utf8')) as Record<string, { sci: string; rows: [string, string][] }>;
  for (const s of SPECIES) {
    const d = dex[s.key];
    assert.ok(d?.sci && d.rows.length > 0, s.name + '沒有詳細資料');
    for (const [k, v] of d.rows) assert.ok(v && !/頁面|沒寫|沒查到|原文|遊戲|FishBase|SeaLifeBase/.test(v), `${s.name}的${k}：${v}`);
    const common = d.rows.find(r => r[0] === '常見名稱')?.[1].split('、') ?? [];
    assert.ok(common.length <= 3 && !common.includes(s.name), `${s.name}的常見名稱：${common}`);
  }
  const btip = SPECIES.find(s => s.key === 'btip')!;
  assert.deepEqual([btip.name, dex.btip.rows[0]], ['汙翅真鯊', ['常見名稱', '黑鰭礁鯊、烏翅真鯊']], '常見名稱排在第一行，正式名不變');
  assert.ok(!dex.bluewhale.rows.some(r => r[0] === '常見名稱'), '沒有常見名稱的不列這一行');
});

test('海、礁石、沙地的圖：每一樣最多 10 個顏色；從哪裡開始算都一樣，塊和塊之間沒有接縫（規格第 2 節「海、礁石、沙地怎麼畫」）', async () => {
  const { paintSea, paintGround, paintWaves, GROUND_PART, SEA_COLORS, FAR_COLORS } = await import('../dist/js/client/seascape.js' + V) as typeof import('../src/client/seascape.js');
  const { SEA_ART } = R;
  for (const [name, n] of [['海水', SEA_COLORS.length], ['剪影', FAR_COLORS.length], ['斜光（淡的階數）', SEA_ART.shafts.length * SEA_ART.shaftSteps], ...Object.entries(GROUND_PART).map(([k, v]) => [k, v[1]] as const)] as [string, number][]) assert.ok(n <= 10, `${name} 有 ${n} 個顏色`);
  const waves = paintWaves(false), seen = new Set<string>();
  for (let i = 0; i < waves.length; i += 4) if (waves[i + 3]) seen.add(waves.slice(i, i + 4).join());
  assert.ok(seen.size <= 10, `波浪有 ${seen.size} 個顏色`);
  const W = 100, H = 90, dx = 37, dy = 23;   // 同一個地方從兩個起點各算一次，重疊的地方要一模一樣
  for (const seed of [78740, 4242, -1234]) for (const ox of [-950, -30, 420, 1500]) {
    const oy = Math.floor(sandY(seed, ox * R.ART_CELL) / R.ART_CELL) - 70;
    const same = (a: ArrayLike<number> | null, b: ArrayLike<number> | null, depth: number, what: string): void => {
      for (let j = 0; j < H - dy; j++) for (let i = 0; i < (W - dx) * depth; i++) assert.equal(a?.[(j + dy) * W * depth + dx * depth + i] ?? 0, b?.[j * W * depth + i] ?? 0, `${what} 種子 ${seed} 第 ${ox + dx + Math.floor(i / depth)} 格`);
    };
    same(paintGround(seed, ox, oy, W, H), paintGround(seed, ox + dx, oy + dy, W, H), 1, '地面');
    same(paintSea(seed, false, ox, oy, W, H), paintSea(seed, false, ox + dx, oy + dy, W, H), 4, '海');
  }
});

test('岩石的圖貼著實心範圍：不比它少（轉角磨圓除外），最多多出 ROCK_ART.bump 格；沙面照 sandY（規格第 2 節「海、礁石、沙地怎麼畫」、第 9 節）', async () => {
  const { paintGround, sandTop, GROUND_PART } = await import('../dist/js/client/seascape.js' + V) as typeof import('../src/client/seascape.js');
  const W = 700, H = 150, C = R.ART_CELL, B = R.ROCK_ART.bump;
  let rock = 0;
  for (const seed of [78740, 4242, 7, -1234, -77]) for (const ox of [-1000, 150, 1900]) {
    const oy = sandTop(seed, ox + (seed < 0 ? W : 0)) - H + 5, pic = paintGround(seed, ox, oy, W, H);
    if (!pic) continue;
    const top = Array.from({ length: W }, (_, i) => Math.floor(groundY(seed, (ox + i + 0.5) * C) / C + 0.5) - oy);   // 每一行實心的表面在第幾列
    for (let i = 5; i < W - 5; i++) {
      const sand = sandTop(seed, ox + i) - oy, near = top.slice(i - B, i + B + 1);
      for (let j = 0; j < Math.min(H, sand); j++) {
        const drawn = pic[j * W + i] > 0;
        if (drawn) { rock++; assert.ok(j >= Math.min(...near) - B, `種子 ${seed} 第 ${ox + i} 格：多出超過 ${B} 格`); assert.ok(pic[j * W + i] < GROUND_PART.sand[0], '沙面上面不該有沙'); }
        else assert.ok(j < Math.max(...near) + B, `種子 ${seed} 第 ${ox + i} 格：實心的地方沒有畫`);
      }
      if (sand >= 0 && sand < H) assert.ok(pic[sand * W + i] >= GROUND_PART.sand[0], '沙面以下是沙');
    }
  }
  assert.ok(rock > 50000, `只量到 ${rock} 格岩石`);
});

test('岩石的花紋不會太花，前面的小魚才看得清楚；裡面比外面暗、比較平（規格第 2 節「海、礁石、沙地怎麼畫」）', async () => {
  const { paintGround, sandTop, GROUND_COLORS, GROUND_PART } = await import('../dist/js/client/seascape.js' + V) as typeof import('../src/client/seascape.js');
  const toneOf = (list: number[]) => tone(list.map(v => lab(GROUND_COLORS[v])));
  const W = 2000, H = 160, all: Record<'rock' | 'stone', number[]> = { rock: [], stone: [] }, inner: number[] = [], outer: number[] = [], out = R.ROCK_ART.deep + R.ROCK_ART.ragged;
  for (const seed of [78740, 4242, 7]) {
    const oy = sandTop(seed, 0) - H, pic = paintGround(seed, 200, oy, W, H)!;
    for (let i = 0; i < W; i++) {
      const top = Math.floor(groundY(seed, (200 + i + 0.5) * R.ART_CELL) / R.ART_CELL + 0.5) - oy;
      for (let j = 0; j < H; j++) {
        const v = pic[j * W + i];
        for (const k of ['rock', 'stone'] as const) if (v >= GROUND_PART[k][0] && v < GROUND_PART[k][0] + GROUND_PART[k][1]) all[k].push(v);
        if (v >= GROUND_PART.rock[0] && v < GROUND_PART.stone[0]) { if (j < top + 8) outer.push(v); else if (j > top + out + 12) inner.push(v); }
      }
    }
  }
  for (const k of ['rock', 'stone'] as const) assert.ok(toneOf(all[k]).noise <= R.ROCK_ART.maxNoise, `${k} 的花紋起伏 ${toneOf(all[k]).noise.toFixed(1)}`);
  const a = toneOf(inner), b = toneOf(outer);
  assert.ok(a.avg[0] < b.avg[0] && a.noise < b.noise, JSON.stringify([a, b]));
});

test('乾沙和濕沙照高度分：沙灘的每一行都是水面以上乾、水面以下濕，交界有起伏，不是一刀直直切下去（規格 3b「岸上的畫面」）', async () => {
  const { paintGround, sandTop, GROUND_PART } = await import('../dist/js/client/seascape.js' + V) as typeof import('../src/client/seascape.js');
  const W = 500, H = 160, { rise } = R.SAND_ART.dryEdge, first = GROUND_PART.sand[0], dry = [first + 7, first + 8], wet = [2, 3, 4, 5].map(i => first + i);   // 乾沙、濕沙各自才有的顏色；亮邊和沙粒兩邊都有，不看
  for (const seed of [-95, -703, -1234]) {   // 最深約 18 公尺、8 公尺、中間的一局
    const oy = -40, pic = paintGround(seed, -W, oy, W, H)!, edges = new Set<number>();
    let dryN = 0, wetN = 0;
    for (let i = 0; i < W; i++) {
      let last = -Infinity;   // 這一行最低的一格乾沙
      for (let j = 0; j < H; j++) {
        const y = oy + j, v = pic[j * W + i];
        if (dry.includes(v)) { dryN++; last = y; assert.ok(y < rise, `種子 ${seed} 第 ${i - W} 格：水面下 ${y} 格還是乾沙`); }
        if (wet.includes(v)) { wetN++; assert.ok(y >= -rise, `種子 ${seed} 第 ${i - W} 格：水面上 ${-y} 格是濕沙`); }
      }
      if (sandTop(seed, i - W) < -2 * rise) edges.add(last);
    }
    assert.ok(dryN > 500 && wetN > 500 && edges.size >= 4, JSON.stringify([seed, dryN, wetN, [...edges]]));
  }
});

test('斜光只有白天有；遠方礁石的剪影：岸潛水淺的那幾局頂端也離水面至少 2 公尺；水面以上是透明的（規格第 2 節「海、礁石、沙地怎麼畫」）', async () => {
  const { paintSea, farTop, SEA_COLORS } = await import('../dist/js/client/seascape.js' + V) as typeof import('../src/client/seascape.js');
  for (const seed of [-1, -77, -1234, -9001, 78740]) for (let x = 0; x < 3000; x += 7) for (const k of R.SEA_ART.far.keys()) {
    const y = farTop(seed, k, x) * R.ART_CELL;
    assert.ok(y >= R.SHORE_MIN - R.ART_CELL && y < floorY(seed), `種子 ${seed} 第 ${x} 格的剪影在 ${y}`);
  }
  const W = 200, H = 40, day = paintSea(78740, false, 0, -10, W, H), night = paintSea(78740, true, 0, -10, W, H);
  const colors = (p: Uint8ClampedArray, j: number): number => new Set(Array.from({ length: W }, (_, i) => p.slice((j * W + i) * 4, (j * W + i) * 4 + 3).join())).size;
  assert.ok(Array.from({ length: 10 * W }, (_, i) => day[i * 4 + 3]).every(a => a === 0), '水面以上是透明的');
  assert.ok(colors(day, 12) > 1 && colors(night, 12) === 1, '同一個高度：白天有斜光，晚上只有一種顏色');
  assert.ok(night[12 * W * 4 + 2] < SEA_COLORS[0][2] * 0.7, '晚上的海比較暗');
});

test('自動播放的移動臉都朝移動的方向：岸潛走進水裡朝海（客人收到的也是）、結算游到腰深脫蛙鞋再走上岸（教練也是）、一路朝岸上、選單的教練來回游（規格第 2、3b 節）', async () => {
  const { walkAshore, ashoreSecs, menuSwim } = await import('../dist/js/client/scenepath.js' + V) as typeof import('../src/client/scenepath.js');
  for (let i = 0; i < 7; i++) {   // 0 是教練。站定之前畫面都畫朝左的（scenes.ts），所以站定之前不能往右
    const r = { off: 1000, slot: 100 }, seq: string[] = [], frames = new Set<number>(); let last = walkAshore(i, 0, r);
    for (let ts = 0; ts < 12; ts += DT) {
      const p = walkAshore(i, ts, r);
      assert.ok(p.x <= last.x + 1e-9 && last.x - p.x < R.ASHORE_WALK.speed * DT + 1, `第 ${i} 個人第 ${ts.toFixed(1)} 秒從 ${last.x} 到 ${p.x}`);
      if (p.pose === 'swim') assert.ok(p.x >= r.off, '腰深以外用游的'); if (p.pose === 'doff') assert.equal(p.x, r.off, '站在腰深的地方脫蛙鞋');
      if (p.pose === 'walk') frames.add(p.frame);
      if (seq[seq.length - 1] !== p.pose) seq.push(p.pose);
      if (p.pose === 'there') assert.ok(ts > ashoreSecs(i, r) - DT); else assert.ok(ts < ashoreSecs(i, r) + DT, '算得出幾秒後站定');
      last = p;
    }
    assert.deepEqual(seq, ['swim', 'doff', 'walk', 'there']); assert.equal(last.x, r.slot, '走到自己的位置'); assert.equal(frames.size, 4, '走路四格都輪到');
  }
  for (let t = 0, n = 0; t < 13; t += DT) { const v = menuSwim(t + 0.001).dx - menuSwim(t).dx; if (Math.abs(v) > 1e-4) { n++; assert.equal(menuSwim(t).left, v < 0, `選單的教練第 ${t.toFixed(1)} 秒`); } if (t > 12.9) assert.ok(n > 300); }
  const g = newGame([{ id: 'P0', name: 'a', ci: 0 }, { id: 'P1', name: 'b', ci: 1 }], -7), at = new Map<string, number>(); let steps = 0;
  g.noSpawn = true;
  while (g.ph === PH.ENTRY) {
    stepGame(g, DT);
    for (const [id, x, , , , state, face] of makeSnap(g).d) { if (state === 2 && x > (at.get(id) ?? x)) { steps++; assert.equal(face, 1, '走進水裡臉朝海'); } at.set(id, x); }
  }
  assert.ok(steps > 200, '有量到走路 ' + steps);
});

test('岸潛結算：教練走在最前面，第一個站定；跟第一個潛水員從頭到尾不疊在一起（規格 3b 第 5 階段）', async () => {
  const { walkAshore, ashoreSecs } = await import('../dist/js/client/scenepath.js' + V) as typeof import('../src/client/scenepath.js');
  const { DIVER_ART: D } = await import('../dist/js/client/diverart.js' + V) as typeof import('../src/client/diverart.js');
  const A = D.looks.short, width = { swim: Math.max(A.swim[0][0].length, D.coach.swim[0][0].length), doff: Math.max(A.don[0][0].length, D.coach.don[0][0].length), walk: Math.max(A.walk[0][0].length, D.coach.walk[0][0].length), there: Math.max(A.waveCarry[0].length, D.coach.waveCarry[0].length) };   // 圖有幾格寬
  for (const off of [900, 1296]) {   // 窄的和寬的畫面；沙灘上的位置跟 scenes.ts 一樣：教練最裡面，第一個潛水員在他右邊 16 格（上一版的像素）
    const slots = [170, 170 + R.o(16), 170 + R.o(29)], at = (i: number, ts: number) => walkAshore(i, ts, { off, slot: slots[i] });
    for (let ts = 0; ts < 8; ts += 1 / 60) {
      const [c, a, b] = [0, 1, 2].map(i => at(i, ts));
      assert.ok(c.x < a.x && a.x <= b.x, `第 ${ts.toFixed(2)} 秒教練在最前面`);
      assert.ok(a.x - c.x >= (width[c.pose] + width[a.pose]) / 2 * R.ART_CELL, `第 ${ts.toFixed(2)} 秒教練（${c.pose}）和第一個潛水員（${a.pose}）只隔 ${(a.x - c.x).toFixed(0)} 像素`);
    }
    const secs = slots.map((slot, i) => ashoreSecs(i, { off, slot }));
    assert.ok(secs[0] < secs[1] && secs[1] < secs[2], '教練第一個站定 ' + secs.join());
    assert.equal(at(0, 0).pose, 'swim', '結算一開始教練還在水裡'); assert.deepEqual(at(0, 8), { x: slots[0], pose: 'there', frame: 0 });
  }
});

test('船潛結算：一個接一個上船，全部站好才一起換氣瓶，換完才跳出結算（規格第 10 節）', async () => {
  const { boardShip, boardSecs } = await import('../dist/js/client/scenepath.js' + V) as typeof import('../src/client/scenepath.js');
  const { DIVER_ART: D } = await import('../dist/js/client/diverart.js' + V) as typeof import('../src/client/diverart.js');
  const { steps, stay } = R.TANK_SWAP;
  for (let n = 1; n <= R.MAX_PLAYERS; n++) {
    const seq = Array.from({ length: n }, () => [] as string[]), shown = new Set<number>(); let done = 0;
    for (let ts = 0; ts <= boardSecs(n); ts += 1 / 120) {
      const all = Array.from({ length: n }, (_, i) => boardShip(i, n, ts));
      all.forEach((p, i) => { if (seq[i].at(-1) !== p.pose) seq[i].push(p.pose); assert.ok(p.part <= 1 && (p.pose === 'swim' || p.part >= 0)); });
      assert.ok(all.filter(p => p.pose === 'climb').length <= 1, `${n} 個人第 ${ts.toFixed(2)} 秒梯子上不只一個人`);
      assert.equal(new Set(all.map(p => p.step)).size, 1, '大家同時換到同一步');
      if (all[0].step >= 0) { assert.ok(all.every(p => p.pose === 'there'), '全部站好才開始換'); shown.add(all[0].step); }
      if (all[0].step === steps.length && !done) done = ts;
    }
    for (const q of seq) assert.deepEqual(q, ['swim', 'climb', 'walk', 'there']);
    assert.equal(shown.size, steps.length + 1, '每一步都演到'); assert.ok(Math.abs(boardSecs(n) - done - stay) < 0.02, '換完再站一下才跳出結算');
  }
  assert.ok(boardSecs(R.MAX_PLAYERS) < 7.1, '6 個人 ' + boardSecs(R.MAX_PLAYERS));
  assert.deepEqual([steps[0].tank, steps.at(-1)!.tank], ['used', 'full']);
  for (const q of steps.filter(q => q.pose === 'grip')) assert.deepEqual([...q.at], [...D.tank.onBack], '背著的位置跟揮手的圖一樣，換完不會跳一格');
});

test('船潛結算：換氣瓶時單獨畫的氣瓶整支都有顏色，跟揮手的圖背的那支一樣（規格第 10 節）', async () => {
  interface Px { width: number; height: number; data: Uint8ClampedArray }
  const had = Object.getOwnPropertyDescriptor(globalThis, 'document');
  const createElement = () => { const c = { width: 0, height: 0, px: null as Px | null, getContext: () => ({ createImageData: (w: number, h: number): Px => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }), putImageData: (p: Px) => { c.px = p; }, drawImage() {} }) }; return c; };
  Object.defineProperty(globalThis, 'document', { value: { createElement }, configurable: true, writable: true });
  try {
    const { diverOf } = await import('../dist/js/client/sprites.js' + V + '&tank') as typeof import('../src/client/sprites.js');
    const { DIVER_ART: D } = await import('../dist/js/client/diverart.js' + V) as typeof import('../src/client/diverart.js');
    const at = (img: unknown, x: number, y: number): string => { const p = (img as { px: Px }).px, i = (y * p.width + x) * 4; return [...p.data.slice(i, i + 4)].join(); };
    const [ox, oy] = D.tank.onBack;
    for (const look of R.LOOKS) for (let ci = 0; ci < R.COLORS.length; ci++) for (const [k, pose] of [['used', 'wave'], ['full', 'waveFull']] as const) {
      const P = diverOf({ ci, look }), worn: readonly string[] = D.looks[look][pose];
      D.tank[k].forEach((row, y) => [...row].forEach((c, x) => {
        if (c === '.') return;
        const got = at(P.tank[k].r, x, y);
        assert.ok(got.endsWith(',255'), `${look} 的氣瓶（${k}）第 ${y} 列第 ${x} 格沒有顏色`);
        if (worn[oy + y][ox + x] === c) assert.equal(got, at(P[pose].r, ox + x, oy + y), `${look} 的氣瓶（${k}）跟揮手的圖顏色不一樣`);   // 被頭髮、手遮住的格子不比
      }));
    }
  } finally { if (had) Object.defineProperty(globalThis, 'document', had); else delete (globalThis as any).document; }
});

test('岸潛結算：1～6 個人上岸，從游過來、脫蛙鞋、走上沙灘到站定，任何一刻兩個人的圖都不疊在一起；直放、橫放的手機和電腦都一樣（規格 3b 第 5 階段）', async () => {
  const { walkAshore, ashoreSecs } = await import('../dist/js/client/scenepath.js' + V) as typeof import('../src/client/scenepath.js');
  const { DIVER_ART: D } = await import('../dist/js/client/diverart.js' + V) as typeof import('../src/client/diverart.js');
  const A = D.looks.short, wide = { swim: Math.max(A.swim[0][0].length, D.coach.swim[0][0].length), doff: Math.max(A.don[0][0].length, D.coach.don[0][0].length), walk: Math.max(A.walk[0][0].length, D.coach.walk[0][0].length), there: Math.max(A.waveCarry[0].length, D.coach.waveCarry[0].length) }, K = R.OLD_PX;
  for (const view of [R.PHONE_VIEW_H, R.PHONE_VIEW_W, R.VIEW_W]) {   // 畫面越窄，走上沙灘的路越短。腰深的地方和每個人的位置跟 scenes.ts 的 ashoreRoute 一樣
    const W = Math.round(view / K), off = Math.round(W * 0.55) * K + R.SHORE_WALK.waist / 0.3;
    const routes = Array.from({ length: R.MAX_PLAYERS + 1 }, (_, i) => ({ off, slot: (Math.round(W * 0.07) + (i ? 3 + i * 13 : 0)) * K + wide.there * R.ART_CELL / 2 }));
    for (let n = 1; n <= R.MAX_PLAYERS; n++) {
      const going = routes.slice(0, n + 1), end = Math.max(...going.map((r, i) => ashoreSecs(i, r))) + R.ASHORE_WALK.stay, bad = new Map<string, number>();
      for (let ts = 0; ts <= end; ts += 1 / 120) {
        const box = going.map((r, i) => { const p = walkAshore(i, ts, r), w = wide[p.pose] * R.ART_CELL, x = Math.round(p.x - w / 2); return { x, right: x + w }; });   // 圖的左右兩邊，跟畫的時候一樣取整數
        for (let i = 0; i < n; i++) for (let j = i + 1; j <= n; j++) if (box[j].x < box[i].right && box[i].x < box[j].right) { const k = `${i || '教練'}和${j}`; bad.set(k, (bad.get(k) ?? 0) + 1 / 120); }
      }
      assert.deepEqual([...bad].map(([k, s]) => `${k} 疊了 ${s.toFixed(2)} 秒`), [], `畫面寬 ${view}、${n} 個人上岸`);
    }
  }
});

test('岸潛走進水裡：拿著蛙鞋往前走 → 水深 1.0～1.2 公尺站著穿 → 才開始游 → 水深約 2 公尺可以操作；快照傳過去的位置換出來的姿勢一樣（規格 3b「走進水裡」）', async () => {
  const { walkIn, walkInPose } = await import('../dist/js/sim/shorewalk.js' + V) as typeof import('../src/sim/shorewalk.js');
  const ORDER = ['wait', 'walk', 'don', 'swim'], depth = (seed: number, x: number) => sandY(seed, x) / R.PXM, Ts: number[] = [];
  for (const seed of [-703, -7, -95]) {   // 最深約 8、13、18 公尺
    const g = newGame([0, 1, 2, 3, 4, 5].map(i => ({ id: 'P' + i, name: 'p', ci: i })), seed); g.noSpawn = true;
    const ws = [...g.divers.values()].map((_, i) => walkIn(seed, i)), at = ws.map(() => 0), frames = ws.map(() => new Set<string>()); let end = 0;
    Ts.push(ws[0].T);
    for (const [i, w] of ws.entries()) {
      const d = depth(seed, w.don); assert.ok(d >= 1 - 1e-9 && d <= 1.2 + 1e-9, `第 ${i + 1} 個人在水深 ${d.toFixed(2)} 公尺穿蛙鞋`);
      if (i === 0) assert.ok(Math.abs(d - 1.2) < 1e-9, '第一個人走到胸口深'); else assert.ok(w.don <= ws[i - 1].don, '後面的人不走到前一個人前面');
    }
    while (g.ph === PH.ENTRY) {
      const was = [...g.divers.values()].map(d => d.x);
      stepGame(g, DT); end = g.time;
      for (const [i, row] of makeSnap(g).d.entries()) {
        const d = g.divers.get(row[0])!, w = ws[i];
        assert.ok(d.x >= was[i] && d.face === 1, '一路往前、臉朝海');
        assert.equal(d.y, sandY(seed, d.x) - R.SHORE_LINE.up, '走的時候腳踩在沙上');
        if (d.lock <= 0) { assert.ok(Math.abs(d.x - w.end) < 1, '游到可以操作的地方'); continue; }
        const p = walkInPose(w, row[1]), k = ORDER.indexOf(p.pose);   // 每個人的畫面：從傳過去的整數位置換
        assert.ok(k === at[i] || k === at[i] + 1, `第 ${i + 1} 個人從 ${ORDER[at[i]]} 變成 ${p.pose}`); at[i] = k; frames[i].add(p.pose + p.frame);
        if (p.pose === 'walk') assert.ok(depth(seed, d.x) <= 1.21, '胸口深以上就不走了');
        if (p.pose === 'swim') assert.ok(depth(seed, d.x) >= 1, '腰以下不游');
      }
    }
    for (const f of frames) assert.deepEqual([...f].sort(), ['don0', 'don1', 'swim0', 'wait0', 'walk0', 'walk1', 'walk2', 'walk3'], '四格走路輪流、兩隻蛙鞋都穿');
    assert.ok(Math.abs(end - (R.ENTRY_WAIT + 5 * R.ENTRY_GAP + ws[5].T)) < 0.1, '最後一個人可以操作時才開始算海底時間');
  }
  assert.ok(Ts[0] > Ts[1] && Ts[1] > Ts[2] && Ts[0] < 8 && Ts[2] > 4, '坡度越緩走越久：' + Ts.map(t => t.toFixed(1)));
  const g = newGame([{ id: 'P0', name: 'a', ci: 0 }], -7); g.noSpawn = true; let n = 0;
  while (g.ph === PH.ENTRY) { stepGame(g, DT); for (const e of evs(g, 's').filter(e => e[1] === 'P0')) { n++; assert.ok(Math.abs(+e[2] - walkIn(-7, 0).swim) < 15 && e[3] === 0, '水花在開始游的地方、在水面上'); } g.ev.length = 0; }
  assert.equal(n, 1, '一個人一次水花');
});

test('潛水員四個造型和教練的圖：岸潛走路約 1.7 公尺高、腳踩在最下面一列、同一個姿勢每一張一樣大；顏色照玩家換（規格第 2 節）', async () => {
  const { DIVER_ART: D } = await import('../dist/js/client/diverart.js' + V) as typeof import('../src/client/diverart.js');
  type Rows = readonly string[];
  const high = (rows: Rows) => rows.length - rows.findIndex(r => /[^.]/.test(r));
  assert.deepEqual(Object.keys(D.looks), [...R.LOOKS], '每個選得到的造型都有圖');
  for (const [who, a, most] of [...Object.entries(D.looks).map(([k, l]) => [k, l, 16] as const), ['教練', D.coach, 10] as const]) {
    const pal: Record<string, string> = a.pal;
    assert.deepEqual([a.swim.length, a.walk.length, a.don.length], [2, 4, 2]);
    const all: [string, Rows][] = [...a.walk.map(r => ['walk', r] as [string, Rows]), ...a.don.map(r => ['don', r] as [string, Rows]), ['waveCarry', a.waveCarry]];
    for (const [name, rows] of all) {
      const used = new Set([...rows.join('')].filter(c => c !== '.').map(c => { assert.ok(pal[c], `${who} ${name} 用了調色盤沒有的 ${c}`); return pal[c]; }));
      assert.ok(used.size <= most, `${who} ${name} 有 ${used.size} 種顏色`); assert.ok(D.suit.every(c => rows.join('').includes(c)), `${who} ${name} 看得出玩家的顏色`);
      assert.ok(/[^.]/.test(rows[rows.length - 1]) && rows.every(r => r.length === rows[0].length), `${who} ${name} 腳踩在圖的最下面一列`);
      if (name === 'waveCarry') continue;
      assert.deepEqual([rows.length, rows[0].length], [a.walk[0].length, a.walk[0][0].length]);
      assert.ok(Math.abs(high(rows) * R.ART_CELL / R.PXM - R.DIVER_M) < 0.06, `${who} ${name} 高 ${(high(rows) * R.ART_CELL / R.PXM).toFixed(2)} 公尺`);
    }
  }
  for (const l of Object.values(D.looks)) for (const rows of [...l.swim, l.wave, l.ready, l.waveFull, ...Object.values(l.swap)] as Rows[]) for (const c of rows.join('')) assert.ok(c === '.' || (l.pal as Record<string, string>)[c], '調色盤沒有 ' + c);
});

test('造型：不認得的當成短髮；結算帶著每個人選的造型（規格第 1 節「選造型」）', () => {
  assert.deepEqual(['pony', 'suit', undefined, null, 3].map(R.asLook), ['pony', 'short', 'short', 'short', 'short']);
  const roster = [{ id: 'a', name: 'a', ci: 0, look: 'long' as const }, { id: 'b', name: 'b', ci: 1 }], g = newGame(roster, 7);
  assert.deepEqual(results(g, roster).map(r => r.look).sort(), ['long', 'short']);
});

test('潛水船的圖：兩層一樣大、各自最多 10 種顏色；站在船上的每個人（教練也是）腳下都有甲板，頭上那一段船艙不會畫在人前面（規格第 2 節「潛水船的樣子」）', async () => {
  const { BOAT_ART: B } = await import('../dist/js/client/boatart.js' + V) as typeof import('../src/client/boatart.js');
  const { deckX, COACH_PLACE } = await import('../dist/js/sim/dive.js' + V) as typeof import('../src/sim/dive.js');
  const pal: Record<string, string> = B.pal, front: readonly string[] = B.front;
  assert.deepEqual([B.front.length, B.front[0].length], [B.back.length, B.back[0].length]);
  for (const rows of [B.back, B.front] as (readonly string[])[]) {
    assert.ok(rows.every(r => r.length === rows[0].length), '每一列一樣長');
    const used = new Set([...rows.join('')].filter(c => c !== '.').map(c => { assert.ok(pal[c], `調色盤沒有 ${c}`); return pal[c]; }));
    assert.ok(used.size <= 10, `有 ${used.size} 種顏色`);
  }
  for (let i = 0; i <= COACH_PLACE; i++) {
    const col = B.at[0] + Math.round((deckX(i) - R.BOAT_X) / R.ART_CELL);
    assert.notEqual(front[B.deck][col], '.', `第 ${i} 個位置腳下是甲板`);
    for (let j = 0; j < B.deck; j++) assert.equal(front[j][col], '.', `第 ${i} 個位置前面沒有東西擋住`);
  }
  assert.ok(Math.abs((B.deck - B.at[1]) * R.ART_CELL - (R.DECK_Y + R.STAND_FEET)) < R.ART_CELL, '圖上甲板離水面的高度跟規則的甲板一樣');
});

test('岸潛教練先走進水裡：排在最前面、第一個動身，跟潛水員一樣走到胸口深站著穿蛙鞋才游，一路在大家前面；這一段不回頭看，海底時間照樣從最後一個人可以操作開始算（規格 3b「走進水裡」）', async () => {
  const { coachWalkIn, walkInPose } = await import('../dist/js/sim/shorewalk.js' + V) as typeof import('../src/sim/shorewalk.js');
  for (const seed of [-703, -7, -95]) for (const n of [1, 6]) {
    const g = newGame(Array.from({ length: n }, (_, i) => ({ id: 'P' + i, name: 'p', ci: i })), seed), c = g.coach, w = coachWalkIn(seed), seq: string[] = []; g.noSpawn = true;
    const wet = new Map<string, number>(); let lockLast = 0;
    assert.ok(Math.abs(sandY(seed, w.don) / R.PXM - 1.2) < 1e-9, '在胸口深穿蛙鞋');
    while (g.ph === PH.ENTRY) {
      const was = c.x; stepGame(g, DT);
      const [x, y, st, , dir] = makeSnap(g).c.slice(), p = walkInPose(w, x).pose;
      if (seq[seq.length - 1] !== p) seq.push(p);
      assert.ok(c.x >= was && dir === 1, '一路往前、臉朝海'); assert.ok([...g.divers.values()].every(d => d.x < c.x), '一直在大家前面');
      if (p === 'walk' || p === 'don') { assert.ok(Math.abs(y - (sandY(seed, c.x) - R.STAND_FEET)) < 1, '腳踩在沙上'); assert.equal(st, 0, '還沒開始看人'); }
      if (p === 'swim') assert.ok(!solidAt(seed, c.x, c.y, R.COACH_HW, R.COACH_HH) || x < w.swim + 60, '游在水裡');
      for (const [id, q] of [['coach', c], ...[...g.divers.values()].map(d => [d.id, d] as const)] as const) if (q.x > 0 && !wet.has(id)) wet.set(id, g.time);
      lockLast = Math.max(...[...g.divers.values()].map(d => d.lock));
    }
    assert.deepEqual(seq, ['walk', 'don', 'swim'], '一開局就動身');
    assert.equal([...wet.keys()][0], 'coach', '教練第一個碰到水'); assert.ok(wet.get('P0')! - wet.get('coach')! > 0.5, '比第一個潛水員早 ' + (wet.get('P0')! - wet.get('coach')!).toFixed(2) + ' 秒');
    assert.ok(lockLast <= 0 && Math.abs(c.x - w.end) < 10, '開始算海底時間時，教練已經游到大家前面'); assert.ok(g.air === R.AIR_START, '還沒開始用氣');
  }
});

test('船潛教練先跨步入水：跟潛水員同一個動作，站在最靠船邊、一開局就跨，第一個潛水員還站著；跨的時候臉朝船外，落水才轉向帶隊的方向往下潛；到海底才開始算海底時間（規格 3a）', () => {
  for (const way of [1, -1]) for (const n of [1, 6]) {
    const g = newGame(Array.from({ length: n }, (_, i) => ({ id: 'P' + i, name: 'p', ci: i })), 7, false, way), c = g.coach, ds = [...g.divers.values()]; g.noSpawn = true;
    assert.ok(c.y === R.DECK_Y && ds.every(d => d.y === c.y && d.x < c.x), '一開始站在甲板上，排在大家前面');
    let splash = -1, last = c.x; const x0 = c.x;
    while (g.ph === PH.ENTRY) {
      stepGame(g, DT); const [x, , , , dir] = makeSnap(g).c;
      if (g.time < R.ENTRY_T - DT) { assert.ok(c.x > last && dir === 1, '往船外跨、臉朝右'); if (g.time < R.ENTRY_WAIT) assert.ok(ds.every(d => d.y === R.DECK_Y), '潛水員還在等'); }
      if (splash < 0 && c.y >= R.COACH_START_Y - 1) splash = g.time;
      if (g.time > R.ENTRY_T + DT) { assert.equal(dir, way, '落水後面朝帶隊的方向'); if (g.ph === PH.ENTRY) assert.equal(c.x, last, '直直往下潛'); assert.ok(x > Math.max(...ds.map(d => d.x)), '讓出後面的人落水的地方'); }
      last = c.x;
    }
    assert.ok(Math.abs(splash - R.ENTRY_T) < 2 * DT && last > x0 + R.PXM, '跨出去 1 公尺以上，' + splash.toFixed(2) + ' 秒落水'); assert.ok(ds.every(d => d.lock <= 0), '大家都下水了');
    assert.ok(g.time > 8.5 && g.time < 9.5, '整段約 9 秒：' + g.time.toFixed(1)); assert.equal(g.air, R.AIR_START);
  }
});

test('房間畫面：各種螢幕上六個位子都在畫面裡、不重疊，每一格都是整數個螢幕的點（規格第 2 節「房間畫面」）', async () => {
  const { roomLayout, MAN, WALL } = await import('../dist/js/client/roompath.js' + V) as typeof import('../src/client/roompath.js');
  for (const [w, h, dpr] of [[1440, 900, 2], [1280, 720, 1], [1000, 500, 1], [960, 540, 1], [820, 1180, 2], [390, 664, 3], [390, 844, 3], [375, 548, 2], [844, 340, 3], [568, 320, 2]]) {
    const L = roomLayout(w, h, dpr), name = `${w}×${h}`;
    assert.ok(Math.abs(L.cell * dpr - Math.round(L.cell * dpr)) < 1e-9, name + ' 一格是整數個點');
    assert.equal(new Set(L.seats.map(s => s.y)).size, L.port ? 2 : 1, name + ' 幾排');
    L.seats.forEach((s, i) => {
      assert.ok(s.x >= 0 && (s.x + MAN.seat) * L.cell <= w && s.y - MAN.h >= 0 && s.y * L.cell < h, `${name} 第 ${i} 個位子在畫面裡`);
      const n = L.seats[i + 1]; if (n && n.y === s.y) assert.ok(n.x - s.x >= MAN.seat, `${name} 第 ${i} 個位子跟下一個不重疊`);
    });
    if (!L.port) assert.ok(L.rows[0] >= WALL.up, name + ' 黑板、窗戶、防寒衣沒有被切掉');
  }
});

test('房間畫面：從近的那一邊走進來，照順序組一次氣瓶就站好，之後大家一起看殘壓（規格第 2 節「房間畫面」）', async () => {
  const { roomLayout, gearAt, lookNow } = await import('../dist/js/client/roompath.js' + V) as typeof import('../src/client/roompath.js');
  const L = roomLayout(1440, 900, 1);
  for (const s of L.seats) {
    const seen: string[] = [], from = gearAt(s, L.W, 0).x;
    assert.ok(s.right ? from >= L.W : from < 0, '從畫面外面走進來');
    assert.ok(Math.abs(from - s.x) <= L.W * 0.65, '走比較近的那一邊');
    for (let t = 0; t < 20; t += 0.05) { const { step, part } = gearAt(s, L.W, t); assert.ok(part >= 0 && part <= 1); if (seen.at(-1) !== step) seen.push(step); }
    assert.deepEqual(seen, ['walk', 'bcd', 'strap', 'lift', 'screw', 'air', 'gauge', 'ok', 'done']);
    assert.equal(gearAt(s, L.W, 1e6).step, 'done', '早就在房間裡的人已經組好了');
  }
  assert.ok(lookNow(0.5) && !lookNow(4));
});

/* ---------- 綠島石朗（規格 3b「綠島石朗」） ---------- */
const reef = (n: number): number => -R.SHILANG.seed - n;

test('綠島石朗：岸潛約三次出現一次，白天和夜潛都有，船潛的機率不變；指定的舊種子都還是原本的沙灘', () => {
  const { isShilang } = TERRAIN, n = 30000; let shore = 0, sites = 0, night = 0, boat = 0;
  withSeed(20261231, () => { for (let k = 0; k < n; k++) { const g = newGame([{ id: 'A', name: 'a', ci: 0 }]); if (g.seed > 0) { boat++; continue; } shore++; if (isShilang(g.seed)) { sites++; if (g.night) night++; } } });
  assert.ok(Math.abs(sites / shore - 1 / 3) < 0.025, `岸潛裡有 ${(sites / shore * 100).toFixed(1)}%`); assert.ok(night / sites > 0.4 && night / sites < 0.6, '夜潛也有');
  assert.ok(Math.abs(boat / n - (4 / 5 + 1 / 15)) < 0.01, '船潛 ' + boat / n);
  for (let s = 1; s <= 90000; s += 7) assert.ok(!isShilang(-s) && !isShilang(s) && isShilang(reef(s)));
});

test('綠島石朗的地形：平底 11.5 公尺；先沉城、郵筒在離岸約 105 公尺，大香菇在離岸約 256 公尺、18 公尺深的平底；中間和再往外每一處都有礁石；大地形站在沙面上、頂端在水面下 2 公尺以深', () => {
  const kinds = new Set<string>();
  for (let s = 1; s <= 200; s++) {
    const seed = reef(s); assert.ok(Math.abs(floorY(seed) / R.PXM - 11.5) < 0.1);
    assert.equal(landmark(seed, -1), null); assert.equal(landmark(seed, 0)!.type, 'pier');
    const m = landmark(seed, 2)!; assert.equal(m.type, 'mailbox'); assert.ok(Math.abs((m.x + o(21)) / R.PXM - 105) < 2, '郵筒離岸 ' + (m.x + o(21)) / R.PXM);
    const big = landmark(seed, 5)!; assert.equal(big.type, 'mushroom'); assert.ok(Math.abs(big.x / R.PXM - 256) < 2, '大香菇離岸 ' + big.x / R.PXM); assert.ok(Math.abs(big.y / R.PXM - 18) < 0.1, '大香菇的水深');
    for (let x = o(600); x < o(3000); x += o(4)) { const up = sandY(seed, x + o(4)) - sandY(seed, x); assert.ok(up >= 0 && up < o(1.2), '海床只往深處緩緩斜下去'); }
    assert.ok(!solidAt(seed, big.x + o(6), big.y - o(40), 4, 4) && solidAt(seed, big.x + o(6), big.y - o(66), 4, 4), '傘蓋底下游得進去，傘蓋是實心的');
    for (let z = 0; z < 12; z++) {
      const L = landmark(seed, z)!; assert.ok(L, `第 ${z} 處有大地形`); kinds.add(L.type); assert.ok(L.x >= z * ZONE && L.x + L.w <= (z + 1) * ZONE, '不超出自己那一段');
      if (L.type !== 'pier') for (let x = L.x - o(6); x <= L.x + L.w + o(6); x += o(3)) assert.equal(groundY(seed, x), L.y, `種子 ${seed} 的 ${L.type} 底下是平的沙地`);
      for (const [a, b, c] of LM_SOLID[L.type]) assert.ok(L.y + b >= R.SHORE_MIN - o(1), `${L.type} 的頂端`), assert.ok(solidAt(seed, L.x + (a + c) / 2, L.y + b + 2, 1, 1));
    }
  }
  assert.deepEqual([...kinds].sort(), ['cave', 'mailbox', 'mushroom', 'pier', 'reef', 'rocks']);
});

test('綠島石朗：在木棧道上排隊、腳踩在木棧道上走到底，再踩著石頭走進水裡；走路的高度沒有突然跳一下；教練在最前面', async () => {
  const { walkIn } = await import('../dist/js/sim/shorewalk.js' + V) as typeof import('../src/sim/shorewalk.js'), { walkY, BOARDWALK } = TERRAIN;
  for (const seed of [reef(3), reef(777)]) {
    for (let x = BOARDWALK.from; x < o(200); x += 5) assert.ok(Math.abs(walkY(seed, x + 5) - walkY(seed, x)) < 5, `x ${x} 的地方跳了一下`);
    for (let x = BOARDWALK.from; x < BOARDWALK.to; x += 5) assert.ok(sandY(seed, x) - walkY(seed, x) >= BOARDWALK.up - 1e-9, '木棧道在地面上面');
    const g = newGame([0, 1, 2, 3, 4, 5].map(i => ({ id: 'P' + i, name: 'p', ci: i })), seed); g.noSpawn = true;
    for (const [i, d] of [...g.divers.values()].entries()) { assert.ok(d.x > BOARDWALK.from && d.x < BOARDWALK.to && d.x < g.coach.x, '排在木棧道上'); assert.ok(sandY(seed, walkIn(seed, i).don) / R.PXM > 1 - 1e-9, '穿蛙鞋的水深跟沙灘一樣'); }
    while (g.ph === PH.ENTRY) { stepGame(g, DT); for (const d of g.divers.values()) if (d.lock > 0) assert.equal(d.y, walkY(seed, d.x) - R.SHORE_LINE.up); }
    assert.ok(g.time < 14, '六個人都下水 ' + g.time.toFixed(1) + ' 秒');
  }
});

test('綠島石朗：整局走完，教練不卡住、不進石頭，一定帶到郵筒，照樣 50 bar 回到岸邊上岸', () => {
  for (const [n, night] of [[11, false], [988, false], [1965, true], [2942, true]] as const) withSeed(n, () => {
    const seed = reef(n), g = newGame([{ id: 'P0', name: 'a', ci: 0 }], seed, night), d = me(g); let t = 0, far = 0, at = 0, back = false;
    while (!g.over && t < 400) {
      if (d.lock <= 0) { d.x = g.coach.x - o(14); d.y = Math.min(g.coach.y + o(2), groundY(seed, d.x) - 4); }
      stepGame(g, DT); thinSchools(g); t += DT; g.ev.length = 0; const c = g.coach;
      if (g.ph !== PH.ENTRY) assert.ok(!solidAt(seed, c.x, c.y, 6, 2), `種子 ${n} 第 ${t.toFixed(0)} 秒教練在石頭裡`);
      if (!at && c.x > landmark(seed, 2)!.x + o(21)) at = t; if (at && g.ph === PH.DEPLOY && c.x < landmark(seed, 2)!.x) back = true;
      far = Math.max(far, c.x);
    }
    assert.ok(g.over, '有走完'); assert.ok(at > 40 && back, `第 ${at.toFixed(0)} 秒到郵筒，回程再經過一次`); assert.ok(g.air < 46 && g.air > 42, '上岸時的氣 ' + g.air);
    assert.equal(results(g, [{ id: 'P0', name: 'a', ci: 0 }])[0].out, false);
  });
});

test('綠島石朗的大香菇：不一定每局都游得到；游得到的那幾局在回頭前到，教練從傘蓋上面越過、不進石頭，照樣回得了岸邊', () => {
  let reached = 0; const n = 6;
  for (let k = 0; k < n; k++) withSeed(500 + k, () => {
    const seed = reef(20000 + k * 977), g = newGame([{ id: 'P0', name: 'a', ci: 0 }], seed, k % 2 === 0), d = me(g), big = landmark(seed, 5)!; let t = 0, over = false;
    while (!g.over && t < 400) {
      if (d.lock <= 0) { d.x = g.coach.x - o(14); d.y = Math.min(g.coach.y + o(2), groundY(seed, d.x) - 4); }
      stepGame(g, DT); t += DT; g.ev.length = 0; const c = g.coach;
      if (g.ph === PH.BOTTOM && c.x > big.x + o(50)) over = true;
      if (c.x > big.x - o(20)) assert.ok(!solidAt(seed, c.x, c.y, 6, 2), `第 ${k} 局教練在大香菇裡`);
    }
    assert.ok(g.over && g.air > 42, `第 ${k} 局回到岸邊，剩 ${g.air.toFixed(0)} bar`); if (over) reached++;
  });
  assert.ok(reached > 0 && reached < n, `${n} 局有 ${reached} 局游到大香菇`);
});

test('綠島石朗的生物跟原本的岸潛一樣：沒有多出別的種類，沙灘那張三次有一次以上遇得到的這裡也都有', () => {
  const kinds = (seedOf: (k: number) => number, n: number, night: boolean) => {
    const seen = new Map<string, number>();
    withSeed(31, () => { for (let k = 1; k <= n; k++) { const g = newGame([{ id: 'A', name: 'a', ci: 0 }], seedOf(k * 131), night); for (let i = 0; i < 44; i++) spawnCell(g, i); for (const sp of new Set(g.cr.map(c => c.sp))) seen.set(SPECIES[sp].name, (seen.get(SPECIES[sp].name) || 0) + 1); } });
    return seen;
  };
  for (const night of [false, true]) {
    const beach = kinds(s => -s, 400, night), here = kinds(reef, 60, night);
    assert.deepEqual([...here.keys()].filter(k => !beach.has(k)), [], '多出來的種類'); assert.deepEqual([...beach].filter(([k, n]) => n > 133 && !here.has(k)).map(([k]) => k), [], '少掉的種類');
  }
});

/* ---------- 蘭嶼八代灣沈船（規格 3a「蘭嶼八代灣沈船」） ---------- */
const SHIP = await import('../dist/js/ship.js' + V) as typeof import('../src/ship.js');
const wreck = (n: number): number => R.BADAI.seed + n;

test('八代灣沈船：船潛約五次出現一次，白天和夜潛都有；岸潛和指定的舊種子都不是', () => {
  const { isBadai } = TERRAIN, n = 30000; let boat = 0, sites = 0, night = 0;
  withSeed(20261232, () => { for (let k = 0; k < n; k++) { const g = newGame([{ id: 'A', name: 'a', ci: 0 }]); if (g.seed < 0) { assert.ok(!isBadai(g.seed)); continue; } boat++; if (isBadai(g.seed)) { sites++; if (g.night) night++; } } });
  assert.ok(Math.abs(sites / boat - 1 / 5) < 0.01, `船潛裡有 ${(sites / boat * 100).toFixed(1)}%`); assert.ok(night > 0, '夜潛也有');
  for (let s = 1; s <= 90000; s += 7) assert.ok(!isBadai(s) && !isBadai(-s) && !isBadai(reef(s)) && isBadai(wreck(s)));
});

test('八代灣沈船的地形：沙地 40 公尺；船從頭到尾約 190 公尺、甲板約 27 公尺深；外面一直有礁石；別的船潛還是 30 公尺', () => {
  const o = (n: number): number => n * R.OLD_PX;
  for (const seed of [wreck(1), wreck(777), wreck(90000)]) {
    assert.ok(Math.abs(floorY(seed) / R.PXM - 40) < 0.1); assert.equal(floorY(777), S);
    const parts = [-3, -2, -1, 0, 1, 2, 3].map(z => landmark(seed, z)!);
    assert.deepEqual(parts.map(L => L.type), ['logs', 'shipA', 'shipB', 'shipC', 'shipD', 'frag', 'logs']);
    const long = (parts[4].x + parts[4].w - parts[1].x) / R.PXM; assert.ok(long > 185 && long < 200, `船長 ${long.toFixed(0)} 公尺`);
    const deck = (floorY(seed) - o(SHIP.DECK)) / R.PXM; assert.ok(deck > 26 && deck < 28, `甲板 ${deck.toFixed(1)} 公尺`);
    for (let z = -12; z <= 12; z++) { const L = landmark(seed, z)!; assert.ok(L, `第 ${z} 處有大地形`); assert.ok(L.x >= z * ZONE && L.x + L.w <= (z + 1) * ZONE + 1, `${L.type} 不超出自己那一段`); assert.equal(L.y, floorY(seed)); if (Math.abs(z) > 3) assert.ok(['rocks', 'reef', 'cave'].includes(L.type)); }
    for (const x of [o(-300), o(300)]) { assert.ok(solidAt(seed, x < 0 ? o(-200) + o(-80) : x, floorY(seed) - o(120), 4, 4), '甲板是實心的'); assert.ok(!solidAt(seed, x, floorY(seed) - o(50), 4, 4), '船艙是空的'); }
  }
});

test('八代灣沈船：教練那條路整條游得過去，兩截都一樣；潛水員游得到 40 公尺的沙地，別的船潛停在 30 公尺；鏡頭看得到底', () => {
  const seed = wreck(5), F = floorY(seed), o = (n: number): number => n * R.OLD_PX;
  for (const h of [SHIP.STERN, SHIP.BOW]) for (let u = 0; u < 960; u += 2) assert.ok(!solidAt(seed, h.side * o(u), F - o(SHIP.routeAt(h, u)), 6, 6), `${h.side > 0 ? '船尾' : '船頭'}離下水點 ${u} 的地方擋住了`);
  for (const [s, deep] of [[seed, F], [777, S]] as const) { const p = { x: 0, y: deep - o(40) }; for (let i = 0; i < 300; i++) moveDiver(s, p, 0, 1, R.DIVER_SPEED, DT); assert.ok(deep - p.y < o(8), `停在 ${(p.y / R.PXM).toFixed(1)} 公尺`); const [, y] = cameraAt(p, R.VIEW_W, R.VIEW_H, s); assert.ok(y + R.VIEW_H >= deep); }
});

test('八代灣沈船：整局走完，沒有海流的教練鑽過船艙再從另一頭出來，不卡住、不進牆；有海流的從上面漂過去', () => {
  for (const [n, way, night, drift] of [[11, 1, false, 0], [988, -1, false, 0], [1965, 1, true, 0], [2942, 1, false, 1], [3919, -1, false, 1]] as const) withSeed(n, () => {
    const chance = R.CURRENT.chance; R.CURRENT.chance = drift; const seed = wreck(n), g = newGame([{ id: 'P0', name: 'a', ci: 0 }], seed, night, way), d = me(g); R.CURRENT.chance = chance; g.noSpawn = true; let t = 0, inside = 0, far = 0;   // 只看路線，不放生物，才跑得快
    while (!g.over && t < 400) {
      if (d.lock <= 0 && !drift) { d.x = g.coach.x - way * 14 * R.OLD_PX; d.y = g.coach.y; }
      stepGame(g, DT); t += DT; g.ev.length = 0; const c = g.coach; far = Math.max(far, c.x * way);
      if (g.ph !== PH.ENTRY) assert.ok(!solidAt(seed, c.x, c.y, 6, 2), `種子 ${n} 第 ${t.toFixed(0)} 秒教練在牆裡`);
      if (g.ph === PH.BOTTOM && SHIP.inHold(c.x, c.y)) inside += DT;
    }
    assert.ok(g.over, '有走完'); assert.equal(!!g.current, !!drift);
    if (drift) assert.equal(inside, 0, '放流不進船艙'); else assert.ok(inside > 25 && far > 900 * R.OLD_PX, `種子 ${n} 在船裡 ${inside.toFixed(0)} 秒，最遠 ${(far / R.PXM).toFixed(0)} 公尺`);
  });
});

test('八代灣沈船：鯊魚和魟不進船艙，放在船艙裡的會到甲板上面，往下游也進不去；小魚照樣住在裡面', () => {
  const g = newGame([{ id: 'A', name: 'a', ci: 0 }], wreck(9), false, 1); g.noSpawn = true; g.ph = PH.BOTTOM; g.gt = g.tl = 1e9; g.coach.x = 330 * R.OLD_PX; g.coach.y = floorY(g.seed) - 50 * R.OLD_PX; g.coach.stop = g.coach.timer = 1e9;
  const at = floorY(g.seed) - 60 * R.OLD_PX, big = ['btip', 'grey', 'eagle'].map((k, i) => addCreature(g, k, (280 + i * 60) * R.OLD_PX, at)), small = addCreature(g, 'sweetlips', 230 * R.OLD_PX, at); assert.ok(big.every(c => c.hw >= R.BADAI.big));
  for (let i = 0; i < 20 * 30; i++) { stepGame(g, DT); g.ev.length = 0; for (const c of big) assert.ok(!SHIP.inHold(c.x, c.y), `${SPECIES[c.sp].name}在船艙裡`); }
  assert.ok(SHIP.inHold(small.x, small.y));
});

test('八代灣沈船的生物都是船潛本來就有的；船裡和船上都有東西', () => {
  const names = (dives: { kinds: Set<number> }[]) => new Set(dives.flatMap(g => [...g.kinds].map(sp => SPECIES[sp].name)));
  const boat = names([false, true].flatMap(night => spawnedDives(1, night, 90)));   // 原本船潛是 90 局各 88 格：這裡 180 局各 44 格，一樣多格、一樣一半是夜潛
  const here = names(withSeed(37, () => Array.from({ length: 10 }, (_, i) => { const k = i + 1, g = newGame([{ id: 'A', name: 'a', ci: 0 }], wreck(k * 131), k % 2 > 0); for (let i = -44; i < 44; i++) spawnCell(g, i); return { kinds: new Set(g.cr.map(c => c.sp)) }; }))); assert.deepEqual([...here].filter(k => !boat.has(k)), [], '多出來的種類');
  withSeed(5, () => { const g = newGame([{ id: 'A', name: 'a', ci: 0 }], wreck(9), false); for (let i = -30; i < 30; i++) spawnCell(g, i); const inn = g.cr.filter(c => SHIP.inHold(c.x, c.y)).length; assert.ok(inn > 40, `船艙裡 ${inn} 隻`); });
});

/* ---------- 澎湖東嶼坪（規格 3a「澎湖東嶼坪」） ---------- */
const lavender = (n: number): number => R.LAVENDER.seed + n;

const netcage = (n: number): number => R.NETCAGE.seed + n;

test('船潛的潛點：八代灣、東嶼坪、小琉球箱網各約五次一次，夜潛也有；種子不會混在一起', () => {
  const n = 30000, sites = [['八代灣', TERRAIN.isBadai, wreck], ['東嶼坪', TERRAIN.isLavender, lavender], ['小琉球箱網', TERRAIN.isNetCage, netcage]] as const, seen = sites.map(() => ({ all: 0, night: 0 })); let boat = 0;
  withSeed(20261233, () => { for (let k = 0; k < n; k++) { const g = newGame([{ id: 'A', name: 'a', ci: 0 }]), at = sites.findIndex(s => s[1](g.seed)); if (g.seed < 0) { assert.equal(at, -1); continue; } boat++; if (at >= 0) { seen[at].all++; if (g.night) seen[at].night++; } } });
  sites.forEach(([who], k) => { assert.ok(Math.abs(seen[k].all / boat - 1 / 5) < 0.01, `船潛裡${who}有 ${(seen[k].all / boat * 100).toFixed(1)}%`); assert.ok(seen[k].night > 0, `${who}夜潛也有`); });
  for (let s = 1; s <= 90000; s += 7) for (const [who, is, seedOf] of sites) for (const other of [(n: number) => n, (n: number) => -n, reef, wreck, lavender, netcage]) assert.equal(is(other(s)), other === seedOf, who);
});

test('澎湖東嶼坪的地形：沙地 10 公尺；左右都是薰衣草丘、玫瑰花園、桌形珊瑚、珊瑚花園輪流；珊瑚頂在水面下 4 公尺以深', wild(() => {
  const order = ['meadow', 'roses', 'plates', 'garden'];
  for (const seed of [lavender(1), lavender(777), lavender(90000)]) {
    assert.ok(Math.abs(floorY(seed) / R.PXM - 10) < 0.1);
    for (let z = -12; z < 12; z++) { const L = landmark(seed, z)!; assert.equal(L.type, order[(z < 0 ? -1 - z : z) % 4]); assert.ok(L.x >= z * ZONE && L.x + L.w <= (z + 1) * ZONE, `第 ${z} 處超出自己那一段`); assert.equal(L.y, floorY(seed)); }
    for (let x = -3000; x < 3000; x += 3) { const y = TERRAIN.solidTop(seed, x * R.OLD_PX) / R.PXM; assert.ok(y > 4, `${x} 的珊瑚頂在 ${y.toFixed(1)} 公尺`); }
    const P = landmark(seed, 2)!, o = (n: number): number => n * R.OLD_PX;
    for (const [x, up] of [[30, 6], [102, 27]]) assert.ok(!solidAt(seed, P.x + o(x), P.y - o(up), R.DIVER_HW, R.DIVER_HH), '桌形珊瑚底下游得進去'); assert.ok(solidAt(seed, P.x + o(30), P.y - o(15), 4, 4), '桌面是實心的');
  }
}));

test('澎湖東嶼坪：整局走完，教練不進珊瑚；安全停留在 5 公尺，或停在比較淺的珊瑚上面', wild(() => {
  for (const [n, way, night, drift] of [[11, 1, false, 0], [988, -1, false, 0], [1965, 1, true, 0], [2942, 1, false, 1], [3919, -1, false, 1]] as const) withSeed(n, () => {
    const chance = R.CURRENT.chance; R.CURRENT.chance = drift; const seed = lavender(n), g = newGame([{ id: 'P0', name: 'a', ci: 0 }], seed, night, way), d = me(g); R.CURRENT.chance = chance; g.noSpawn = true; let t = 0, far = 0; const stops: number[] = [];
    while (!g.over && t < 400) {
      if (d.lock <= 0 && !drift) { d.x = g.coach.x - way * 14 * R.OLD_PX; d.y = g.coach.y; }
      stepGame(g, DT); t += DT; g.ev.length = 0; const c = g.coach; far = Math.max(far, c.x * way);
      if (g.ph !== PH.ENTRY) assert.ok(!solidAt(seed, c.x, c.y, 6, 2), `種子 ${n} 第 ${t.toFixed(0)} 秒教練在珊瑚裡`);
      if (g.ph === PH.STOP) stops.push(c.y / R.PXM);
    }
    assert.ok(g.over, '有走完'); const mid = stops.sort((a, b) => a - b)[stops.length >> 1]; assert.ok(mid > 2.9 && mid < 5.1, `停在 ${mid.toFixed(1)} 公尺`); assert.ok(far > 100 * R.PXM, `最遠 ${(far / R.PXM).toFixed(0)} 公尺，看得到玫瑰花園`);
  });
}));

test('澎湖東嶼坪的生物都是船潛或岸潛本來就有的；四種大地形旁都有東西，沒有東西卡在珊瑚裡', wild(() => {
  const names = (dives: { kinds: Set<number> }[]) => new Set(dives.flatMap(g => [...g.kinds].map(sp => SPECIES[sp].name)));
  const known = names(([1, -1] as const).flatMap(side => [false, true].flatMap(night => spawnedDives(side, night, 90))));   // 水只有 10 公尺，會有岸潛淺處的種類
  const games = withSeed(41, () => Array.from({ length: 10 }, (_, i) => { const k = i + 1, g = newGame([{ id: 'A', name: 'a', ci: 0 }], lavender(k * 131), k % 2 > 0); for (let i = -90; i < 90; i++) spawnCell(g, i); return g; }));
  assert.deepEqual([...names(games.map(g => ({ kinds: new Set(g.cr.map(c => c.sp)) })))].filter(k => !known.has(k)), [], '多出來的種類');
  for (const [type, z] of [['meadow', 0], ['roses', 1], ['plates', 2], ['garden', 3]] as const) { const n = games.map(g => { const L = landmark(g.seed, z)!; assert.equal(L.type, type); return g.cr.filter(c => c.x > L.x && c.x < L.x + L.w).length; }).reduce((a, b) => a + b) / games.length; assert.ok(n > 15, `${type} 旁平均 ${n} 隻`); }
  const all = games.flatMap(g => g.cr.filter(c => !SPECIES[c.sp].den).map(c => solidAt(g.seed, c.x, c.y, 2, 2))); assert.ok(all.filter(Boolean).length / all.length < 0.005, `${all.filter(Boolean).length}／${all.length} 隻卡在珊瑚裡`);
}));

/* ---------- 小琉球箱網（規格 3a「小琉球箱網」） ---------- */
test('小琉球箱網的地形：沙地 25 公尺；左右都是立著的、獨立礁、歪倒的、拆散的輪流；框裡面游得過去', wild(() => {
  const order = ['cage', 'bommie', 'tilt', 'scrap'], first = new Set<string>(), o = (n: number): number => n * R.OLD_PX;
  for (const seed of [1, 2, 3, 4, 5, 6, 7, 777, 90000].map(netcage)) {
    assert.ok(Math.abs(floorY(seed) / R.PXM - 25) < 0.1);
    for (const side of [1, -1]) {
      const at = (n: number) => landmark(seed, side > 0 ? n : -1 - n)!, from = order.indexOf(at(0).type); first.add(at(0).type);
      for (let n = 0; n < 12; n++) {
        const L = at(n); assert.equal(L.type, order[(from + n) % 4]); assert.ok(L.x >= L.z * ZONE && L.x + L.w <= (L.z + 1) * ZONE, `第 ${L.z} 處超出自己那一段`); assert.equal(L.y, floorY(seed));
        if (L.type === 'cage') for (let x = 20; x <= 160; x += 5) for (let up = 15; up <= 60; up += 5) assert.ok(!solidAt(seed, L.x + o(x), L.y - o(up), R.DIVER_HW, R.DIVER_HH), '框裡面是空的');
      }
    }
  }
  assert.deepEqual([...first].sort(), ['cage', 'tilt'], '下水點旁邊一定是箱網');
}));

test('小琉球箱網：整局走完，教練從箱網中間穿過去，不撞水泥塊和礁石', wild(() => {
  for (const [n, way, night, drift] of [[11, 1, false, 0], [988, -1, false, 0], [1965, 1, true, 0], [2942, 1, false, 1], [3919, -1, false, 1]] as const) withSeed(n, () => {
    const chance = R.CURRENT.chance; R.CURRENT.chance = drift; const seed = netcage(n), g = newGame([{ id: 'P0', name: 'a', ci: 0 }], seed, night, way), d = me(g); R.CURRENT.chance = chance; g.noSpawn = true; let t = 0, through = 0;
    while (!g.over && t < 400) {
      if (d.lock <= 0 && !drift) { d.x = g.coach.x - way * 14 * R.OLD_PX; d.y = g.coach.y; }
      stepGame(g, DT); t += DT; g.ev.length = 0; const c = g.coach, L = landmark(seed, Math.floor(c.x / ZONE));
      if (g.ph !== PH.ENTRY) assert.ok(!solidAt(seed, c.x, c.y, 6, 2), `種子 ${n} 第 ${t.toFixed(0)} 秒教練在石頭裡`);
      if (g.ph === PH.BOTTOM && L?.type === 'cage' && Math.abs(c.x - L.x - L.w / 2) < 20 * R.OLD_PX) { through++; assert.ok(L.y - c.y < 60 * R.OLD_PX, '在上面那圈浮框底下'); }
    }
    assert.ok(g.over, '有走完'); if (!drift && landmark(seed, way > 0 ? 0 : -1)!.type === 'cage') assert.ok(through > 0, '有穿過去');
  });
}));

test('小琉球箱網的生物都是船潛或岸潛本來就有的；四種大地形旁都有東西，沒有東西卡在石頭裡', wild(() => {
  const names = (dives: { kinds: Set<number> }[]) => new Set(dives.flatMap(g => [...g.kinds].map(sp => SPECIES[sp].name)));
  const known = names(([1, -1] as const).flatMap(side => [false, true].flatMap(night => spawnedDives(side, night, 90))));
  const games = withSeed(41, () => Array.from({ length: 10 }, (_, i) => { const k = i + 1, g = newGame([{ id: 'A', name: 'a', ci: 0 }], netcage(k * 131), k % 2 > 0); for (let i = -90; i < 90; i++) spawnCell(g, i); return g; }));
  assert.deepEqual([...names(games.map(g => ({ kinds: new Set(g.cr.map(c => c.sp)) })))].filter(k => !known.has(k)), [], '多出來的種類');
  for (const type of ['cage', 'bommie', 'tilt', 'scrap']) { const n = games.flatMap(g => Array.from({ length: 8 }, (_, z) => landmark(g.seed, z - 4)!).filter(L => L.type === type).map(L => g.cr.filter(c => c.x > L.x && c.x < L.x + L.w).length)); assert.ok(n.reduce((a, b) => a + b) / n.length > 15, `${type} 旁平均 ${n.reduce((a, b) => a + b) / n.length} 隻`); }
  const all = games.flatMap(g => g.cr.filter(c => !SPECIES[c.sp].den).map(c => solidAt(g.seed, c.x, c.y, 2, 2))); assert.ok(all.filter(Boolean).length / all.length < 0.005, `${all.filter(Boolean).length}／${all.length} 隻卡在石頭裡`);
}));
