// 生物在哪裡出現：跟著棲地（海床一格一格的小地形、每隔一段的大地形）生成，每格只生成一次。
// 這個檔裡的「生成表」（哪一種放在地形的哪裡、離地多高、游多快）是對著地形的舊圖一個一個擺的，單位是舊圖的像素（下面的 U）：
// spawnCell、spawnLandmark、feedArrivals 裡的數字，和 species.ts 的 spawn 欄位，都是這個單位，由 still／hover／cruise／school／denned 換成遊戲的像素。地形重畫時跟著新圖重擺。
// 魚群不是一個東西：school() 只是在同一個地方放下很多隻單獨的魚，之後怎麼游由每隻自己決定（見 boids.ts）。
import { SPECIES, SP, denOut, Species, Look } from '../species.js';
import { SHILANG, RARITY, CELLS_PER_DIVE, FLOOR_SHIFT, ROOF_GAP, CELL, SHORE_MIN, SURFACE_Y, SPAWN_R, ZONE_SCHOOLS_MEAN, ZONE_SCHOOLS_SD, ZONE_SCHOOLS_BASE, SCREEN_CELLS, SCREEN_SCHOOLS_MEAN, SCREEN_SCHOOLS_SD, FEED_FISH, FEED_SHARK_P, DEN_WALL, DEN_SEARCH, COTS_DAY_SHARE, OLD_PX, BODY_CAP, SEA_FLOOR_GAP } from '../rules.js';
import { bottomY, isShallow, isShilang, solidTop, FeatureKind, feature, lmAt, groundY, ZONE, roofGap, floorGap, solidAt, sandY, coralAt, floorY, denRock, denFace } from '../terrain.js';
import { hash, rnd } from '../util.js';
import { rand, clamp } from '../util.js';
import { Game, Creature } from './types.js';
import { addCreature, freeY, restY, depthFit, topY, activeNow, sleepsNow, fitsWater, sleepSpot, terrainBox } from './creatures.js';
import { pickLook } from './looks.js';
import { beginBreath, betweenY } from './surfacing.js';
import { cruiseY, reefRange } from './patrol.js';

/** 生成表的 1 = 遊戲裡幾像素 */
const U = OLD_PX;
/** 這一隻要放的是哪一種、抽到哪個樣子（位置照這個樣子的大小找） */
interface Pick { s: Species; L: Look; look: number }
const pick = (g: Game, key: string): Pick => { const s = SPECIES[SP[key]], look = pickLook(s, g.night); return { s, L: s.looks[look], look }; };

let curCell: number | undefined, curLm: number | undefined;   // 現在正在生成的是哪一格、哪一個大地形（記在生物身上）
let inWater = false;   // 正在生成跟著水漂的（spawnWater）
let inSchool = false, feeding = false;   // 魚群：整群的中心已經擲過深度的骰子，每一隻不再各擲一次
/** 生成一隻生物（x、y：遊戲的像素）；位置不在牠常出現的深度（或會露出水面）就不放（回傳的那隻不會進到海裡） */
function place(g: Game, P: Pick, x: number, y: number, init: Partial<Creature> = {}): Creature {
  const { s, L } = P;
  const asleep = sleepsNow(g, s) && !feeding, spot = !asleep ? null : s.burrow ? { x, y } : sleepSpot(g, L, x);   // 住在沙洞裡的睡在自己的洞裡
  if (asleep) {   // 夜潛：白天活動的魚睡在附近礁石的腳下，貼著底不動
    if (spot) { x = spot.x; y = spot.y; }
    init = { ...init, st: 'sleep', asleep: true, home: { x, y, r: 0 }, cruise: undefined, band: undefined, vx: 0, vy: 0 };
  }
  const fit = (inSchool && !asleep) || rnd() < depthFit(s, y);   // 深度不是絕對：範圍外照常態分布的機率出現
  const ok = !s.parked && (!g.current || s.flow?.act !== 'drift' || inWater) && activeNow(g, s) && (!asleep || spot) && fitsWater(g, L, x) && fit && y >= topY(L) && y <= bottomY(g.seed);
  const n = g.cr.length, c = addCreature(g, s.key, x, y, { ...init, look: P.look, ...(feeding && { bait: true }) });
  if (asleep) c.cruise = undefined;
  if (ok) { c.cell = curCell; c.lmz = curLm; } else { g.cr.length = n; c.dead = true; }   // 不放：回傳的那隻不在海裡
  return c;
}
/** 貼著地面的位置：從 (x, y) 往下放到碰到實心的表面為止；左右 FLOOR_SHIFT 內挑身體底下最平、不壓到珊瑚的地方 */
function onFloor(g: Game, s: Look, x: number, y: number): { x: number; y: number } {
  let best = { x, y }, low = Infinity;
  for (let d = 0; d <= FLOOR_SHIFT; d += 2 * U) for (const q of d ? [x + d, x - d] : [x]) {
    let v = freeY(g, s, q, y);
    while (v < bottomY(g.seed) && !solidAt(g.seed, q, v + U / 2, s.hw, s.hh)) v += U / 2;
    let gap = coralAt(g.seed, q - s.hw, q + s.hw, v - s.hh, v + s.hh) ? 1.5 : 0;   // 珊瑚後面看不清楚：旁邊有一樣平的就換旁邊
    for (const k of [-s.hw + U, 0, s.hw - U]) { let h = 0; while (h < 12 && !solidAt(g.seed, q + k, v + s.hh + (h + 0.5) * U, U / 2, U / 2)) h++; gap += h; }   // 身體底下空的有多少（一格 U）
    if (g.cr.slice(-8).some(o => SPECIES[o.sp].floor && Math.abs(o.x - q) < o.hw + s.hw && Math.abs(o.y - v) < 6 * U)) gap += 4;   // 不跟剛放的同伴疊在一起
    if (gap < low) { low = gap; best = { x: q, y: v }; }
  }
  return best;
}
/** 不動的：放在指定位置（floor 的貼到地面） */
const still = (g: Game, key: string, x: number, y: number, init: Partial<Creature> = {}) => {
  const P = pick(g, key); x *= U; y *= U;
  if (P.s.floor) ({ x, y } = onFloor(g, P.L, x, y));
  return place(g, P, x, freeY(g, P.L, x, y), init);
};
/** 住在礁石洞裡的（species 的 den）：在預定位置附近找一面礁石的側面當洞口（朝右、朝左都可以），回傳身體中心；找不到回傳 null。
 *  洞口的條件：後面的礁石夠厚、整個身體的高度都是實心；前面夜潛會露出來的那一段是空的；露出來的那一段底下有東西托著。
 *  朝哪邊不用另外記：畫的時候用 terrain.ts 的 denFace 從地形看出來 */
export function denSpot(g: Game, s: { hw: number; hh: number }, cx: number, cy: number): { x: number; y: number } | null {
  const hh = s.hh, out = denOut(s.hw, true), rock = (x: number, y: number) => denRock(g.seed, x, y);
  const show = denOut(s.hw, g.night);
  /** 露出來的那一段有沒有東西擋著：每 2 格看一次。solidAt 一次看一整塊時每一根礁石才取一點，會漏掉沒對齊的小石塊邊緣（白天和夜潛的寬度不同，取到的點也不同，會一個說空、一個說擋住） */
  const blocked = (x0: number, y: number, f: number): boolean => { for (let k = U; k < out; k += 2 * U) if (solidAt(g.seed, x0 + f * k, y, U, hh)) return true; return false; };
  let best: { x: number; y: number } | null = null, bd = Infinity;
  for (let dx = -DEN_SEARCH[0]; dx <= DEN_SEARCH[0]; dx += U) for (let dy = -DEN_SEARCH[1]; dy <= DEN_SEARCH[1]; dy += U) {   // 照地形舊圖的格線一格一格找
    const d = Math.hypot(dx, dy); if (d >= bd) continue;
    const x0 = Math.round((cx + dx) / U) * U, y = Math.round((cy + dy) / U) * U;   // x0：洞口（礁石的邊）
    if (y - hh < SURFACE_Y + 4 * U) continue;
    for (const f of [1, -1]) {   // f：頭朝哪邊（1 = 右）
      if ([U, DEN_WALL / 2, DEN_WALL].some(k => !rock(x0 - f * k, y - hh + U) || !rock(x0 - f * k, y + hh - U))) continue;
      if (floorGap(g.seed, x0 + f * 3 * U, y + hh, 4 * U) > U) continue;
      if (blocked(x0, y, f)) continue;
      const x = x0 + f * (show - s.hw);
      if (denFace(g.seed, x, y, s.hw, show) !== f) continue;   // 畫面是用 denFace 從地形看頭朝哪邊的：礁石比牠藏起來的那一段還窄的時候會看反，這種地方不放
      best = { x, y }; bd = d; break;
    }
  }
  return best;
}
/** 放一隻住在礁石洞裡的；附近沒有合適的礁石側面就不放 */
function denned(g: Game, key: string, x: number, y: number): Creature | null {
  const P = pick(g, key), p = denSpot(g, P.L, x * U, y * U);
  return p ? place(g, P, p.x, p.y) : null;
}
/** 放一隻會鑽沙的（species 的 burrow）：左右 FLOOR_SHIFT 內最近的、身體底下整段都是沙的地方；沒有就不放。
 *  「純沙地」的格子只看格子裡的一點，旁邊常常還是礁石，所以要看牠自己的腳下 */
function onSand(g: Game, key: string, x: number): Creature | null {
  const P = pick(g, key), { hw, hh } = P.L; x *= U;
  const bare = (q: number): boolean => !lmAt(g.seed, q) && [-hw, 0, hw].every(k => groundY(g.seed, q + k) >= sandY(g.seed, q + k));
  for (let d = 0; d <= FLOOR_SHIFT; d += U) for (const q of d ? [x + d, x - d] : [x]) if (bare(q)) return place(g, P, q, Math.min(sandY(g.seed, q - hw), sandY(g.seed, q + hw)) - hh);   // 貼著沙面
  return null;
}
/** 在原地小範圍晃的 */
function hover(g: Game, key: string, x: number, y: number, r: number): Creature {
  const P = pick(g, key), [hw, hh] = terrainBox(P.L); x *= U; r *= U;
  y = freeY(g, P.L, x, y * U);
  for (let k = 0; k < 8 && roofGap(g.seed, x, y - hh - r, ROOF_GAP) < ROOF_GAP && !solidAt(g.seed, x, y + 2 * U, hw, hh); k++) y += 2 * U;   // 離岩頂遠一點
  return place(g, P, x, y, { home: { x, y, r } });
}
/** 朝一個方向巡游的（vx 速度、amp 上下擺多少）。呼叫時寫的都是往左游（迎面游向往右帶的教練）；教練往左帶的那一局左右相反，才一樣是迎面游過來 */
function cruise(g: Game, key: string, x: number, y: number, vx: number, amp: number, wf: number, init: Partial<Creature> = {}): Creature {
  const P = pick(g, key), between = P.s.bout?.between; x *= U; vx *= U; amp *= U;
  if (g.way < 0 && curCell !== undefined) {   // 灑飼料引來的（curCell 是空的）本來就兩邊都有，不用反過來
    vx = -vx;
    const mid = (curCell + 0.5) * CELL;
    if (curLm === undefined && Math.abs(x - mid) > CELL / 2) x = 2 * mid - x;   // 放在這一格外面的（多半是大型的）：改放到另一邊，才不會在畫面裡突然出現
  }
  y = freeY(g, P.L, x, between ? Math.max(y * U, betweenY(P.L, between)) : y * U);   // 遇到的時候正在連續噴氣的：在水面下，等下一次
  return place(g, P, x, y, { cruise: { vx, amp, wf, by: y }, vx, ...init });
}
/** 沿著礁石來回的（species 的 patrol）：放在 x 那一片礁石上；那裡的礁石太小就不放 */
function patrol(g: Game, key: string, x: number): Creature | null {
  const P = pick(g, key), range = reefRange(g, P.L, x *= U);
  if (!range) return null;
  x = clamp(x, ...range);
  return place(g, P, x, cruiseY(g, P.L, x));
}
/** 在 (x, y) 附近放下一群同種的魚。每隻都是獨立的個體。tight：指定整群散多開 */
const school = (g: Game, key: string, x: number, y: number, n?: number, tight?: number): void => schoolAt(g, key, x * U, y * U, n, tight === undefined ? undefined : tight * U);
/** 同上，位置和 tight 是遊戲的像素 */
export function schoolAt(g: Game, key: string, x: number, y: number, n?: number, tight?: number): void {
  const S1 = SPECIES[SP[key]], P = S1.school!;
  // 一群幾隻：一般是範圍內平均抽；有 nLog 的（梭魚、傑克魚）是對數常態分布，最常出現的是中位數附近，很大的群機率很低
  n = n ?? (P.nLog ? Math.round(clamp(P.nLog[0] * Math.exp(P.nLog[1] * Math.sqrt(-2 * Math.log(Math.max(1e-9, rnd()))) * Math.cos(6.2832 * rnd())), P.n[0], P.n[1])) : Math.round(rand(P.n[0], P.n[1])));
  const dlo = topY(S1), dhi = bottomY(g.seed), shallow = (fx: number): boolean => groundY(g.seed, fx) - SURFACE_Y < 30 * U;   // 水深不到 3 公尺
  if (isShallow(g.seed) && (y > groundY(g.seed, x) - 6 * U || shallow(x))) return;   // 岸潛：中心在海床裡，或水太淺：不放魚群
  if (!activeNow(g, S1)) return;   // 這個時段不出來
  if (sleepsNow(g, S1)) {   // 夜潛：成群的魚不成群，散開睡在底下，最多 16 隻
    const m = Math.min(n ?? Math.round(rand(P.n[0], P.n[1])), 16);
    for (let k = 0; k < m; k++) place(g, pick(g, key), x + rand(-60, 60) * U, y);
    return;
  }
  if (S1.parked || y < dlo || y > dhi || rnd() >= depthFit(S1, y)) return;   // 暫時不出現的，或整群的中心不在牠常出現的深度：不放
  const spread = tight ?? Math.sqrt(n) * P.sepR * 0.7, band: [number, number] = [Math.max(8 * U, dlo, y - spread - 6 * U), Math.min(bottomY(g.seed) - 8 * U, dhi, y + spread + 6 * U)];
  inSchool = true;
  for (let k = 0; k < n; k++) {
    const fx = x + rand(-spread, spread) * 1.4, Pk = pick(g, key), [hw, hh] = terrainBox(Pk.L);
    if (isShallow(g.seed) && shallow(fx)) continue;   // 岸潛：這一隻的位置水太淺
    let fy = freeY(g, Pk.L, fx, clamp(y + rand(-spread, spread), Math.max(10 * U, dlo), Math.min(dhi, groundY(g.seed, fx) - 4 * U)));
    for (let k = 0; k < 5 && roofGap(g.seed, fx, fy - 2 * U, ROOF_GAP) < ROOF_GAP && !solidAt(g.seed, fx, fy + 2 * U, hw, hh); k++) fy += 2 * U;   // 離岩頂遠一點（底下有空間才往下）
    const a = rnd() * 6.28;
    place(g, Pk, fx, fy, { vx: Math.cos(a) * P.speed, vy: Math.sin(a) * P.speed * 0.5, band, home: { x, y, r: 0 } });
  }
  inSchool = false; feeding = false;
}
/** 稀有生物這一格要不要出現：把「一局平均出現幾次」換算成每一格的機率 */
const meet = (key: string) => rnd() < RARITY[SPECIES[SP[key]].rare!] / CELLS_PER_DIVE;
const crowded = (_g: Game, _x: number) => false;   // 不限制一個畫面有幾隻（Ken 2026-12-21）

/** 會成群的魚各自喜歡待在哪裡（S0 這一格地面的高度、SY 沙地的高度、g0 底下的礁石多高；回傳深度，null = 這一格不適合。都是生成表的單位） */
const SCHOOL_AT: Record<string, (S0: number, SY: number, g0: number) => number | null> = {
  bait: (S0, SY, g0) => S0 - rand(25, 85), cuda: (_s, SY) => SY - rand(70, 110), jack: (_s, SY) => SY - rand(70, 105), fusilier: (_s, SY) => SY - rand(60, 110), squid: (_s, SY) => SY - rand(40, 80),
  flying: () => 13, needle: () => 11,
  golden: (S0, SY, g0) => clamp(S0 - 8, 20, S0 - 4),
  bullethead: (S0, SY, g0) => (g0 > 8 ? S0 - rand(8, 14) : null), fiveline: (S0, SY, g0) => (g0 > 8 ? S0 - rand(12, 22) : null),
  sgt: (S0, SY, g0) => clamp(S0 - rand(14, 34), 20, S0 - 8),
  banner: (S0, SY, g0) => clamp(S0 - rand(22, 40), 20, S0 - 12), unicorn: (S0, SY, g0) => clamp(S0 - rand(25, 50), 20, S0 - 10),
  anthias: (S0, SY, g0) => (g0 > 8 ? S0 - rand(12, 20) : null), snapper: (S0, SY, g0) => (g0 > 8 ? S0 - rand(12, 18) : null), catfish: (S0, SY, g0) => (g0 === 0 ? S0 - 5 : null),
};
// 物種資料裡寫了 spawn 的：成群的進名單，其他的在 spawnCell 裡照機率出現
const DATA_SPAWN = SPECIES.filter(s => s.spawn && !s.parked);
for (const s of DATA_SPAWN) if (s.school) {
  const W = s.spawn!, dy = W.dy ?? [8, 16];
  SCHOOL_AT[s.key] = (S0, SY, g0) => { const y = W.at === 'surface' ? rand(dy[0], dy[1]) : W.at === 'water' ? SY - rand(dy[0], dy[1]) : W.at === 'sand' ? (g0 === 0 ? S0 - rand(dy[0], dy[1]) : null) : (g0 > 8 ? S0 - rand(dy[0], dy[1]) : null); return y !== null && ((W.minY && y < W.minY) || (W.maxY && y > W.maxY)) ? null : y; };
}
const SCHOOL_KEYS = Object.keys(SCHOOL_AT), TIGHT: Record<string, number> = { flying: 5, needle: 4, catfish: 6 };
/** 這一段海域會出現哪幾種魚群：由種子決定 */
export function zoneSchools(seed: number, x: number): string[] {
  const z = Math.floor(x / ZONE), pool = SCHOOL_KEYS.slice(), out: string[] = [];
  const u1 = Math.max(1e-9, hash((seed * 3319 + z * 127) | 0)), u2 = hash((seed * 9173 + z * 419) | 0);
  const normal = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);   // 標準常態分布的亂數（由種子決定）
  const k15 = pool.length / ZONE_SCHOOLS_BASE;   // 名單變長，每段出現的種類數跟著放大（Ken 選 B），每一種被抽中的機率才不會被稀釋
  const count = clamp(Math.round((ZONE_SCHOOLS_MEAN + ZONE_SCHOOLS_SD * normal) * k15), 1, pool.length);
  for (let k = 0; k < count; k++) out.push(pool.splice(Math.floor(hash((seed * 7477 + z * 911 + k * 53) | 0) * pool.length), 1)[0]);
  return out;
}

/** 一個畫面寬（SCREEN_CELLS 格）的海底有幾群魚：常態分布，由種子決定 */
export function screenSchools(seed: number, seg: number): number {
  const u1 = Math.max(1e-9, hash((seed * 4513 + seg * 211) | 0)), u2 = hash((seed * 8191 + seg * 577) | 0);
  return Math.max(0, Math.round(SCREEN_SCHOOLS_MEAN + SCREEN_SCHOOLS_SD * Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)));
}

function spawnLandmark(g: Game, type: string, X: number, r: number): void {
  const S = (isShilang(g.seed) ? sandY(g.seed, X * U) : floorY(g.seed)) / U;   // 大地形站在這一局的平底上（岸潛每一局深度不一樣，石朗有深淺兩片）
  if (type === 'mushroom') {   // 綠島大香菇：傘蓋上面的魚群、傘蓋底下躲的、柄邊的縫（查到的：柄底的洞住石斑、笛鯛，偶爾有白鰭鯊；種類都是岸潛本來就有的）
    school(g, 'sgt', X + 40, S - 108, 9); school(g, 'bait', X + 84, S - 112, 14); hover(g, 'cleaner', X + 60, S - 101, 4); hover(g, 'angelb', X + 104, S - 72, 4);
    school(g, 'glass', X + 12, S - 50, 18, 6); hover(g, 'bfly', X + 6, S - 40, 4); hover(g, 'bfly', X - 2, S - 36, 4); hover(g, 'lion', X + 10, S - 52, 2); hover(g, 'idol', X + 106, S - 30, 4); hover(g, 'idol', X + 112, S - 27, 4);
    hover(g, 'grouper', X + 98, S - 8, 1); hover(g, 'sweetlips', X - 6, S - 10, 2); hover(g, 'parrot', X + 128, S - 32, 3); still(g, 'lobster', X - 2, S - 3); if (meet('wtip')) still(g, 'wtip', X + 166, S - 4);
    return;
  }
  if (type === 'mailbox') {   // 石朗：郵筒旁的海葵住小丑魚、愛心上面一群魚、沙地的花園鰻
    hover(g, 'clown', X + 52, S - 9, 4); hover(g, 'clown', X + 58, S - 13, 4); hover(g, 'clown', X + 48, S - 14, 3);
    school(g, 'sgt', X + 106, S - 52, 8); hover(g, 'bfly', X + 84, S - 30, 4); hover(g, 'bfly', X + 89, S - 27, 4); hover(g, 'idol', X + 34, S - 24, 4);
    for (let k = 0; k < 5; k++) still(g, 'geel', X + 128 + k * 6, S - 4);
    if (rnd() < SHILANG.bat) for (let k = 0; k < 3; k++) hover(g, 'bat', X + 120 + k * 12, S - 46 - k % 2 * 7, 3);
    return;
  }
  if (type === 'pier') {   // 石朗：沉城的石塊縫
    const at = (x: number, up: number): number => sandY(g.seed, (X + x) * U) / U - up;
    hover(g, 'sgt', X + 30, at(30, 32), 5); hover(g, 'sgt', X + 38, at(38, 34), 5); hover(g, 'sgt', X + 46, at(46, 31), 5); hover(g, 'bfly', X + 62, at(62, 20), 4); hover(g, 'bfly', X + 68, at(68, 18), 4);
    hover(g, 'parrot', X + 14, at(14, 20), 3); hover(g, 'lion', X + 84, at(84, 15), 2); still(g, 'lobster', X + 97, at(97, 3)); still(g, 'urchin', X - 5, at(-5, 3));
    return;
  }
  // 小琉球箱網的四種大地形：種類都是原本就有的
  if (type === 'cage' || type === 'tilt') {   // 箱網：框裡躲著成群的小魚，網邊是燕魚和獅子魚，外面的沙地是花園鰻、章魚、魟魚
    const up = type === 'cage';
    school(g, 'glass', X + 70, S - 26, 24, 9); school(g, 'snapper', X + 112, S - (up ? 44 : 30), 14); school(g, 'bait', X + 90, S - 92, 18);
    for (let k = 0; k < 4; k++) hover(g, 'bat', X + 60 + k * 15, S - (up ? 74 : 62) - k % 2 * 7, 4);
    hover(g, 'lion', X + 26, S - 14, 2); hover(g, 'lion', X + 150, S - 22, 2); hover(g, 'sweetlips', X + 134, S - 9, 2); hover(g, 'sweetlips', X + 142, S - 13, 2); hover(g, 'grouper', X + 46, S - 7, 1); hover(g, 'puffer', X + 90, S - 14, 3);
    hover(g, 'bfly', X + 96, S - 50, 4); hover(g, 'bfly', X + 103, S - 47, 4); hover(g, 'cleaner', X + 84, S - 56, 4); hover(g, 'cuttle', X + 190, S - 12, 2); still(g, 'frog', X + 120, S - 3);
    still(g, 'octopus', X + 18, S - 3); still(g, 'scorp', X + 60, S - 3); still(g, 'ray', X - 22, S - 2); still(g, 'slug', X + 76, S - 2); still(g, 'turtle', X + 100, S - 4);
    for (const x of [-52, -46, -40, 196, 202, 208]) still(g, 'geel', X + x, S - 4);
    return;
  }
  const over = (x: number, up: number): number => solidTop(g.seed, (X + x) * U) / U - up;
  if (type === 'scrap') {   // 拆散的箱網：管子和網堆裡躲的
    school(g, 'glass', X + 78, S - 20, 14, 6); hover(g, 'lion', X + 58, S - 12, 2); hover(g, 'lion', X + 100, S - 16, 2); hover(g, 'puffer', X + 40, S - 10, 3); hover(g, 'cuttle', X + 116, S - 12, 2);
    hover(g, 'bfly', X + 70, S - 22, 4); hover(g, 'bfly', X + 77, S - 25, 4); still(g, 'octopus', X + 26, S - 3); still(g, 'frog', X + 54, S - 3); still(g, 'lobster', X + 98, S - 3); still(g, 'shrimp', X + 122, S - 3); still(g, 'ray', X + 168, S - 2);
    for (const x of [-34, -28, -22, 186, 192]) still(g, 'geel', X + x, S - 4);
    return;
  }
  if (type === 'bommie') {   // 沙地上的獨立礁：魚都聚在這裡
    school(g, 'anthias', X + 50, over(50, 12), 18); school(g, 'snapper', X + 84, S - 46, 12); hover(g, 'grouper', X + 104, S - 7, 1); hover(g, 'sweetlips', X - 2, S - 8, 2); hover(g, 'lion', X + 20, over(20, 6), 2); hover(g, 'angelb', X + 40, over(40, 9), 4);
    hover(g, 'cleaner', X + 62, over(62, 6), 4); for (const x of [30, 37, 78]) hover(g, 'bfly', X + x, over(x, 8), 3); hover(g, 'idol', X + 70, over(70, 14), 4); hover(g, 'idol', X + 77, over(77, 12), 4);
    denned(g, 'moray', X + 98, S - 4); still(g, 'crinoid', X + 54, over(54, 2)); still(g, 'scorp', X + 66, over(66, 2)); still(g, 'urchin', X + 112, S - 3); still(g, 'turtle', X + 48, over(48, 6));
    return;
  }
  // 東嶼坪的四種大地形：魚貼著珊瑚頂上一點點。種類都是原本就有的
  if (type === 'meadow') {   // 薰衣草丘：枝間是雀鯛、上面是蝶魚和鸚哥魚，沙溝裡躲著石鱸和海膽
    for (const [x, n] of [[34, 14], [84, 18], [160, 16]]) school(g, 'greenchromis', X + x, over(x, 8), n, 5);
    for (const x of [22, 56, 78, 148, 172, 200]) { hover(g, 'domino', X + x, over(x, 4), 2); hover(g, 'domino', X + x + 7, over(x + 7, 6), 2); }
    for (const x of [46, 92, 182]) { hover(g, 'bfly', X + x, over(x, 5), 3); hover(g, 'bfly', X + x + 7, over(x + 7, 8), 3); }
    hover(g, 'raccoon', X + 140, over(140, 6), 3); hover(g, 'raccoon', X + 146, over(146, 8), 3); hover(g, 'threadfin', X + 66, over(66, 7), 3); hover(g, 'threadfin', X + 73, over(73, 9), 3);
    hover(g, 'parrot', X + 26, over(26, 7), 3); hover(g, 'parrot', X + 208, over(208, 7), 3); school(g, 'sgt', X + 120, S - 66, 9);
    hover(g, 'sweetlips', X + 119, S - 7, 1); still(g, 'urchin', X + 113, S - 3); still(g, 'urchin', X + 128, S - 3); still(g, 'clam', X - 8, S - 3); still(g, 'clam', X + 240, S - 3);
    return;
  }
  if (type === 'roses') {   // 玫瑰花園：魚最多的一段。縫裡是海星和裸胸鯙，白沙空地上是海參和魟魚（reefins 潛點介紹）
    for (const [x, n] of [[40, 14], [96, 12], [212, 18]]) school(g, 'greenchromis', X + x, over(x, 8), n, 5);
    school(g, 'fiveline', X + 145, S - 24, 14); school(g, 'sgt', X + 180, S - 56, 9);
    for (const x of [24, 58, 104, 190, 228, 268]) hover(g, 'bfly', X + x, over(x, 6), 3);
    for (const x of [84, 90, 200, 206]) hover(g, 'raccoon', X + x, over(x, 8), 3);
    for (const x of [30, 110, 220, 262]) hover(g, 'parrot', X + x, over(x, 7), 3);
    hover(g, 'cleaner', X + 48, over(48, 5), 3); hover(g, 'cleaner', X + 215, over(215, 5), 3); hover(g, 'idol', X + 150, S - 34, 4); hover(g, 'idol', X + 157, S - 37, 4);
    for (const x of [75, 245]) { still(g, 'star', X + x, S - 2); still(g, 'moray', X + x, S - 3); }
    still(g, 'star', X + 128, S - 2); still(g, 'cuke', X + 131, S - 2); still(g, 'cuke', X + 158, S - 2); still(g, 'cuke', X - 14, S - 2); still(g, 'ray', X + 146, S - 2); still(g, 'clam', X + 166, S - 3);
    return;
  }
  if (type === 'plates') {   // 桌形珊瑚：底下躲著的、上面的蝶魚
    school(g, 'glass', X + 30, S - 7, 14, 5); hover(g, 'grouper', X + 74, S - 6, 1); hover(g, 'sweetlips', X + 100, S - 27, 1); hover(g, 'lion', X + 140, S - 27, 2); school(g, 'soldier', X + 104, S - 28, 5, 4);
    school(g, 'fiveline', X + 50, S - 30, 12); hover(g, 'bfly', X + 24, S - 24, 4); hover(g, 'bfly', X + 31, S - 27, 4); hover(g, 'cleaner', X + 120, S - 45, 4); hover(g, 'parrot', X + 150, S - 46, 3); hover(g, 'idol', X + 98, S - 46, 4); hover(g, 'idol', X + 105, S - 49, 4);
    still(g, 'clam', X + 160, S - 3); still(g, 'lobster', X + 66, S - 3); still(g, 'urchin', X + 4, S - 3);
    return;
  }
  if (type === 'garden') {   // 柱狀和團塊珊瑚：柱子之間躲的多，上面是成群的小魚
    school(g, 'sgt', X + 70, S - 44, 10); school(g, 'greenchromis', X + 104, over(104, 8), 14, 5); school(g, 'fiveline', X + 146, S - 30, 10);
    for (const x of [30, 88, 118, 176]) { hover(g, 'bfly', X + x, over(x, 6), 3); hover(g, 'domino', X + x + 6, over(x + 6, 4), 2); }
    hover(g, 'parrot', X + 40, over(40, 7), 3); hover(g, 'parrot', X + 170, over(170, 7), 3); hover(g, 'cleaner', X + 100, over(100, 5), 3); hover(g, 'grouper', X + 136, S - 5, 1); hover(g, 'sweetlips', X + 144, S - 7, 1);
    still(g, 'star', X + 65, S - 2); still(g, 'urchin', X + 74, S - 3); still(g, 'clam', X + 154, S - 3); still(g, 'cuke', X - 10, S - 2);
    return;
  }
  // 八代灣沈船：種類都是現在的沉船上就有的，船比較長，數量跟著多
  if (type.startsWith('ship')) {   // u：離下水點多遠、v：離沙地多高（ship.ts 的座標）
    const m = type === 'shipA' || type === 'shipB' ? -1 : 1, H = (k: string, u: number, v: number, r = 3): void => { hover(g, k, m * u, S - v, r); }, Q = (k: string, u: number, v: number, n: number, tight?: number): void => school(g, k, m * u, S - v, n, tight), F = (k: string, u: number, v: number): void => { still(g, k, m * u, S - v); };
    if (type === 'shipC') {
      Q('glass', 220, 96, 24, 9); Q('soldier', 130, 88, 6, 6); H('sweetlips', 230, 34, 2); H('sweetlips', 240, 40, 2); H('grouper', 285, 20); H('lion', 140, 60, 2); H('bigeye', 350, 58, 2); H('porc', 440, 30); F('lobster', 210, 11); F('octopus', 160, 32); H('lion', 370, 90, 2);
      Q('snapper', 130, 146, 14); H('bat', 330, 146, 4); H('bat', 345, 152, 4); H('bat', 358, 144, 4); H('cleaner', 280, 132, 4); H('emperor', 430, 136, 4); H('idol', 100, 134, 4); H('idol', 108, 131, 4); F('crinoid', 300, 127); F('scorp', 380, 127); H('cuttle', 58, 10, 2);
    } else if (type === 'shipD') {
      Q('glass', 560, 98, 26, 9); Q('soldier', 780, 94, 7, 7); H('grouper', 670, 24); H('lion', 540, 84, 2); H('bigeye', 710, 90, 2); H('sweetlips', 760, 26, 2); H('porc', 820, 30); F('lobster', 660, 11); F('octopus', 600, 47); H('lion', 740, 136, 2); H('bigeye', 760, 142, 2);
      Q('snapper', 540, 146, 12); Q('bait', 620, 182, 14); H('bat', 590, 156, 4); H('bat', 604, 162, 4); H('cleaner', 660, 134, 4); H('emperor', 850, 138, 4); H('angelb', 750, 170, 4); F('slug', 500, 127); F('crinoid', 720, 165);
    } else if (type === 'shipB') {
      Q('glass', 210, 98, 24, 9); Q('soldier', 296, 96, 6, 6); H('sweetlips', 120, 34, 2); H('grouper', 300, 22); H('lion', 130, 62, 2); H('bigeye', 340, 92, 2); H('porc', 446, 30); F('lobster', 290, 11); F('octopus', 390, 44);
      Q('snapper', 320, 146, 14); H('bat', 210, 144, 4); H('bat', 222, 150, 4); H('cleaner', 130, 134, 4); H('bfly', 360, 133, 4); H('bfly', 368, 130, 4); F('scorp', 280, 127); F('crinoid', 100, 127); H('emperor', 420, 138, 4); if (meet('napo')) cruise(g, 'napo', m * 250, S - 156, -5, 3, 0.5);
    } else {
      Q('glass', 610, 98, 22, 8); Q('soldier', 720, 100, 6, 6); H('grouper', 740, 22); H('lion', 540, 64, 2); H('bigeye', 820, 92, 2); H('sweetlips', 690, 30, 2); F('lobster', 820, 11); F('octopus', 600, 22); H('lion', 840, 122, 2);
      Q('snapper', 820, 184, 12); H('bfly', 550, 133, 4); H('bfly', 558, 130, 4); H('cleaner', 700, 134, 4); F('scorp', 780, 163); F('crinoid', 850, 163); H('emperor', 890, 172, 4); H('cuttle', 495, 10, 2);
    }
    return;
  }
  if (type === 'frag') {
    school(g, 'glass', X + 50, S - 14, 14, 6); hover(g, 'sweetlips', X + 62, S - 13, 1); hover(g, 'lion', X + 34, S - 22, 2); hover(g, 'cuttle', X + 98, S - 9, 2); hover(g, 'bfly', X + 132, S - 22, 4); hover(g, 'bfly', X + 139, S - 19, 4); still(g, 'octopus', X + 160, S - 13); still(g, 'ray', X + 198, S - 2);
    return;
  }
  if (type === 'logs') {
    hover(g, 'puffer', X + 74, S - 8, 2); still(g, 'octopus', X + 36, S - 25); still(g, 'lobster', X + 80, S - 3); hover(g, 'angelb', X + 116, S - 28, 4); hover(g, 'ctrig', X + 60, S - 28, 4); still(g, 'shrimp', X + 156, S - 3); school(g, 'sgt', X + 92, S - 36, 6); still(g, 'slug', X + 112, S - 23);
    return;
  }
  if (type === 'rocks') {
    still(g, 'octopus', X + 58, S - 61); still(g, 'slug', X + 34, S - 60); hover(g, 'puffer', X + 76, S - 23, 2);
    denned(g, 'moray', X + 124, S - 3);   // 右邊的石腳（下層石頭的側面，高 10 像素）：整堆石頭只有兩邊的石腳夠高、前面又有沙地托著；左邊的石腳是夜潛時章魚睡覺的地方
    still(g, 'urchin', X + 2, S - 3); still(g, 'urchin', X + 150, S - 3);   // 右邊那一顆離石腳遠一點：石腳前面 20 像素是裸胸鯙夜潛探出來的地方 still(g, 'star', X + 64, S - 18); still(g, 'lobster', X + 92, S - 19); hover(g, 'grouper', X + 60, S - 23, 1);
    for (let k = 0; k < 6; k++) hover(g, 'rtooth', X + rand(20, 100), S - rand(72, 100), 3);
    school(g, 'glass', X + 62, S - 23, 10, 3);   // 擠在石頭中間的洞裡（洞只有 1.5 公尺高，放少一點）
    still(g, 'shrimp', X + 50, S - 19); hover(g, 'emperor', X + 112, S - 40, 4); still(g, 'crinoid', X + 60, S - 65); still(g, 'scorp', X + 90, S - 61);
  } else if (type === 'reef') {
    hover(g, 'bfly', X + 20, S - 31, 4); hover(g, 'bfly', X + 60, S - 49, 4); hover(g, 'parrot', X + 82, S - 48, 3); hover(g, 'ctrig', X + 102, S - 50, 5);
    hover(g, 'lion', X + 84, S - 10, 2); denned(g, 'moray', X + 67, S - 3); still(g, 'lobster', X + 88, S - 3);   // 躲在礁棚底下的
    for (let k = 0; k < 4; k++) hover(g, 'domino', X + rand(42, 104), S - rand(45, 55), 2);
    school(g, 'sgt', X + 60, S - 70, 7); still(g, 'shorse', X + 118, S - 8); still(g, 'clam', X + 24, S - 25); still(g, 'clam', X + 92, S - 43); school(g, 'bait', X + 70, S - 66, 14);
    school(g, 'glass', X + 88, S - 11, 22, 6);   // 擠在礁棚底下
    hover(g, 'sweetlips', X + 96, S - 9, 1); hover(g, 'sweetlips', X + 104, S - 14, 1); if (meet('nurse')) still(g, 'nurse', X + 78, S - 3);
    hover(g, 'cleaner', X + 40, S - 48, 4); hover(g, 'bigeye', X + 66, S - 8, 1); hover(g, 'bigeye', X + 100, S - 12, 1); school(g, 'soldier', X + 76, S - 15, 6, 5);
    hover(g, 'idol', X + 16, S - 34, 4); hover(g, 'idol', X + 24, S - 37, 4); still(g, 'tubeworm', X + 50, S - 43); still(g, 'tubeworm', X + 56, S - 43); still(g, 'crinoid', X + 108, S - 43); still(g, 'leaf', X + 72, S - 43);
  } else if (type === 'cave') {
    if (meet('wtip')) still(g, 'wtip', X + 64, S - 4); denned(g, 'moray', X + 24, S - 3); hover(g, 'lion', X + 44, S - 28, 2); hover(g, 'lion', X + 92, S - 26, 2);
    still(g, 'octopus', X + 70, S - 75); hover(g, 'grouper', X + 104, S - 10, 2); still(g, 'lobster', X + 40, S - 3);
    school(g, 'glass', X + 64, S - 20, 28, 9);   // 擠在岩拱底下
    school(g, 'soldier', X + 40, S - 26, 7, 6); hover(g, 'bigeye', X + 84, S - 24, 1); still(g, 'shrimp', X + 28, S - 3); hover(g, 'angelb', X + 140, S - 30, 5);
  } else if (type === 'wreck') {
    hover(g, 'lion', X + 78, S - 16, 2); hover(g, 'lion', X + 112, S - 44, 2); hover(g, 'grouper', X + 120, S - 16, 2);
    hover(g, 'cuttle', X - 12, S - 8, 2); still(g, 'octopus', X + 40, S - 9); hover(g, 'bat', X + 20, S - 52, 3); hover(g, 'bat', X + 34, S - 58, 3); hover(g, 'bat', X + 74, S - 50, 3); school(g, 'bait', X + 70, S - 80, 14);
    if (meet('napo')) cruise(g, 'napo', X + 170, S - 70, -5, 3, 0.5);
    school(g, 'glass', X + 60, S - 18, 26, 7);   // 擠在船艙裡
    hover(g, 'sweetlips', X + 124, S - 20, 1); school(g, 'snapper', X + 75, S - 60, 12);
    school(g, 'soldier', X + 110, S - 18, 6, 5); hover(g, 'porc', X + 160, S - 14, 3); hover(g, 'emperor', X + 60, S - 50, 4); hover(g, 'cleaner', X + 140, S - 46, 4); 
  } else {
    hover(g, 'lion', X + 62, S - 34, 2); hover(g, 'cuttle', X + 36, S - 6, 2); hover(g, 'puffer', X + 108, S - 22, 3); still(g, 'slug', X + 40, S - 26);
    school(g, 'sgt', X + 55, S - 58, 6); still(g, 'star', X + 70, S - 2); still(g, 'ray', X + 86, S - 2);
    hover(g, 'box', X + 120, S - 12, 3); still(g, 'frog', X + 50, S - 27); hover(g, 'angelb', X + 80, S - 36, 4);
  }
}

/** 物種資料裡寫了 spawn 的，這一格要不要出現、放在哪裡。F、S0、top、SY：這一格的小地形、地面、小地形的頂端、沙地（生成表的單位） */
function spawnData(g: Game, s: Species, F: { k: FeatureKind; x: number; g0: number }, S0: number, top: number, SY: number): void {
  const W = s.spawn!, R = rnd; if (s.school || R() >= W.p) return;
  const here = W.at === 'coral' ? F.k === 'coral' : W.at === 'rock' ? F.k === 'rock' || F.k === 'flat' : W.at === 'reef' ? F.k === 'coral' || F.k === 'rock' : W.at === 'sand' ? F.k === 'sand' && F.g0 === 0 : W.at === 'anem' ? F.k === 'anem' : true;
  if (!here) return;
  const dy = W.dy ?? [3, 10], base = W.at === 'surface' ? 0 : W.at === 'water' ? SY : W.at === 'sand' || W.at === 'anem' ? S0 : top;
  const y0 = W.at === 'surface' ? rand(dy[0], dy[1]) : base - rand(dy[0], dy[1]);
  if ((W.minY && y0 < W.minY) || (W.maxY && y0 > W.maxY)) return;
  const n = W.n ? W.n[0] + Math.floor(R() * (W.n[1] - W.n[0] + 1)) : 1;
  for (let k = 0; k < n; k++) {
    const x = F.x + 6 + k * (s.hw * 2 / U + 2) + rand(-2, 2), y = y0 - (k % 2) * (s.hh * 2 / U + 1);
    if (s.den) denned(g, s.key, x, y); else if (s.burrow) onSand(g, s.key, x); else if (s.move === 'still') still(g, s.key, x, y); else if (s.move === 'cruise') cruise(g, s.key, x + 40, y, -8, 2, 0.6); else hover(g, s.key, x, y, W.r ?? 3);
  }
}
/** 海月水母（cx：這一格的左邊） */
const spawnJelly = (g: Game, cx: number, SY: number): void => { if (rnd() < 0.07) cruise(g, 'jelly', cx + 20, SY - rand(35, 100), -2, 6, 0.8); };

export function spawnCell(g: Game, i: number): void {
  curCell = i; curLm = undefined;
  const F0 = feature(g.seed, i), r = rnd(), r2 = rnd(), R = rnd;
  // 下面整張表用生成表的單位：F.x 這一格小地形的左邊、S0 地面、top 小地形的頂端、cx 這一格的左邊、SY 沙地
  const F = { k: F0.k, x: F0.x / U, g0: F0.g0 / U }, S0 = F0.gy / U, top = S0 - F0.hgt / U, cx = i * CELL / U;
  const SY = sandY(g.seed, (i + 0.5) * CELL) / U;   // 這一格的沙地高度（岸潛的斜坡上每一格不一樣）
  const rest = (key: string, x: number): number => restY(g, SPECIES[SP[key]], x * U) / U;
  if (SY * U < SHORE_MIN) return;   // 岸潛：陸地和很淺的地方不放生物
  if (F.k === 'lm') {   // 大地形上的生物：每個地形只生成一次
    const L = lmAt(g.seed, i * CELL + 4 * U) || lmAt(g.seed, (i + 1) * CELL - 4 * U);
    if (L && !g.lmDone.has(L.z)) { g.lmDone.add(L.z); curLm = L.z; spawnLandmark(g, L.type, L.x / U, r); curLm = undefined; }
  } else if (F.k === 'rock') {
    if (r < 0.4) still(g, 'slug', F.x + 6, top - 2); else if (r < 0.6) still(g, 'octopus', F.x + 6, top - 3);
    if (r2 < 0.25) still(g, 'urchin', F.x + 17, S0 - 3);
    else if (r2 < 0.45) { const n = 5 + Math.floor(R() * 4); for (let k = 0; k < n; k++) hover(g, 'rtooth', F.x + rand(-8, 20), S0 - rand(38, 70), 3); }
    else if (r2 < 0.55) hover(g, 'ctrig', F.x + 20, top - 6, 5);
    else if (r2 < 0.7) still(g, 'lobster', F.x + 16, S0 - 3);
    else if (r2 < 0.78) patrol(g, 'snake', F.x + 18);
    else if (r2 < 0.86) still(g, 'scorp', F.x + 6, top - 3);
    else if (r2 >= 0.93) still(g, 'crinoid', F.x + 6, top - 3);
  } else if (F.k === 'anem') {
    hover(g, 'clown', F.x + 6, S0 - 13, 5); if (r < 0.4) hover(g, 'clown', F.x + 8, S0 - 17, 4);
    if (r2 < 0.5) { hover(g, 'domino', F.x + 1, S0 - 11, 2); hover(g, 'domino', F.x + 11, S0 - 12, 2); }
  } else if (F.k === 'grass') {
    if (r < 0.4) still(g, 'turtle', F.x + 12, S0 - 4, { pose: 1 });   // 吃海草的海龜
  } else if (F.k === 'flat') {
    if (r < 0.35) still(g, 'turtle', F.x + 13, top - 4); else if (r < 0.55) hover(g, 'puffer', F.x + 33, S0 - 9, 3);
    if (r2 < 0.3) denned(g, 'moray', F.x + 29, S0 - 3); else if (r2 < 0.4 && meet('wtip')) still(g, 'wtip', F.x + 42, S0 - 4);
    else if (r2 < 0.5) hover(g, 'porc', F.x + 34, S0 - 10, 3); else if (r2 < 0.58) still(g, 'shrimp', F.x + 28, S0 - 2);
  } else if (F.k === 'coral') {
    if (r < 0.15) hover(g, 'puffer', F.x + 17, top - 3, 3);
    else if (r < 0.3) hover(g, 'lion', F.x + 18, top + 1, 2);
    else if (r < 0.48) { hover(g, 'bfly', F.x + 16, top - 5, 4); hover(g, 'bfly', F.x + 22, top - 1, 4); }
    else if (r < 0.63) hover(g, 'parrot', F.x + 15, top - 2, 3);
    else if (r < 0.75) hover(g, 'ctrig', F.x + 18, top - 6, 5);
    if (r2 < 0.35) { const n = 2 + Math.floor(R() * 3); for (let k = 0; k < n; k++) hover(g, 'domino', F.x + rand(-2, 12), top - rand(6, 14), 2); }
    else if (r2 < 0.45) still(g, 'clam', F.x + 20, S0 - 3);
    else if (r2 < 0.53) still(g, 'crab', F.x + 20, S0 - 3);
    else if (r2 < 0.61) hover(g, 'cleaner', F.x + 14, top - 8, 4);
    else if (r2 < 0.69) { still(g, 'tubeworm', F.x + 12, S0 - 3); still(g, 'tubeworm', F.x + 17, S0 - 3); }
    else if (r2 < 0.75) hover(g, 'angelb', F.x + 20, top - 8, 5);
    else if (r2 < 0.80) { hover(g, 'idol', F.x + 14, top - 9, 4); hover(g, 'idol', F.x + 22, top - 6, 4); }
    else if (r2 < 0.84) hover(g, 'box', F.x + 18, top - 4, 3);
    else if (r2 < 0.87) still(g, 'leaf', F.x + 12, S0 - 4);
    else if (r2 < 0.90) still(g, 'frog', F.x + 14, S0 - 4);
    else if (r2 < 0.94) still(g, 'crinoid', F.x + 5, top - 3);
  } else if (F.k === 'fan') {
    if (r < 0.7) still(g, 'shorse', F.x + 4 + Math.floor(r2 * 6), S0 - 8 - Math.floor(r2 * 6));
  } else if (F.k === 'eels') {
    const n = 3 + Math.floor(r * 2); for (let k = 0; k < n; k++) still(g, 'geel', F.x + k * 6, S0 - 4);
  } else {
    if (r < 0.22) still(g, 'star', F.x + 8, S0 - 2); else if (r < 0.4) still(g, 'cuke', F.x + 8, S0 - 2); else if (r < 0.5) still(g, 'ray', F.x + 8, S0 - 2);
    else if (r < 0.62) { const n = 2 + Math.floor(R() * 2); for (let k = 0; k < n; k++) cruise(g, 'goat', F.x + k * 11, S0 - 3, -4, 0.4, 1.6); }   // 擬羊魚貼著沙地找吃的
    else if (r < 0.7) hover(g, 'cuttle', F.x + 10, S0 - 8, 2);
    else if (r < 0.82) still(g, 'crab', F.x + 8, S0 - 3);
    else if (r < 0.88) still(g, 'flounder', F.x + 10, S0 - 2);
    else if (r < 0.94) still(g, 'hermit', F.x + 8, S0 - 2);
  }

  // 第三批：照棲地各自擲骰子（這一帶已經夠多就不再加）
  const full = crowded(g, cx);
  if (full) { /* 夠多了 */ }
  else if (F.k === 'coral') {
    if (R() < 0.06 * (g.night ? 1 : COTS_DAY_SHARE)) still(g, 'cots', F.x + 5, top - 3);   // 白天多半躲在珊瑚底下，看得到的少
    if (R() < 0.12) hover(g, 'farmer', F.x + 12, top - 4, 2);
    if (R() < 0.08) school(g, 'cardinal', F.x + 6, top - 5, undefined, 4);
    if (R() < 0.04) hover(g, 'regal', F.x + 20, top - 9, 4);
    // 第五批：珊瑚旁的
    if (R() < 0.05) { hover(g, 'raccoon', F.x + 8, top - 6, 2); hover(g, 'raccoon', F.x + 13, top - 8, 2); }
    if (R() < 0.05) { hover(g, 'threadfin', F.x + 6, top - 10, 9); hover(g, 'threadfin', F.x + 12, top - 12, 9); }
    if (R() < 0.04) { hover(g, 'longnose', F.x + 10, top - 5, 3); hover(g, 'longnose', F.x + 15, top - 7, 3); }
    if (R() < 0.03) hover(g, 'koran', F.x + 18, top - 10, 4);
    if (R() < 0.05) { const n = 3 + Math.floor(R() * 3); for (let k = 0; k < n; k++) hover(g, 'coralbeauty', F.x + 4 + k * 5, top - 3 - (k % 2) * 2, 2); }
    if (R() < 0.03) for (let k = 0; k < 3; k++) hover(g, 'bicolor', F.x + 6 + k * 12, top - 8 - k * 3, 5);
    if (R() < 0.05) { const n = 1 + Math.floor(R() * 3); for (let k = 0; k < n; k++) hover(g, 'moonwrasse', F.x + 8 + k * 7, top - 6 - k * 2, 8); }
  } else if (F.k === 'rock' || F.k === 'flat') {
    if (R() < 0.07) hover(g, 'titan', F.x + 26, top - 12, 4);
    if (R() < 0.05) still(g, 'mantis', F.x + 16, S0 - 2);
    if (R() < 0.04) still(g, 'bluering', F.x + 4, top - 2);
    if (R() < 0.03) still(g, 'dancer', F.x + 6, top - 2);
    if (R() < 0.05) still(g, 'cowrie', F.x + 14, S0 - 2);
    if (R() < 0.05) still(g, 'seaapple', F.x + 9, top - 3);
    // 第五批：礁石旁的
    if (R() < 0.025) hover(g, 'coraltrout', F.x + 22, top - 8, 4);
    if (R() < 0.025) hover(g, 'mousegr', F.x + 14, top - 6, 3);
    if (R() < 0.025) hover(g, 'yface', F.x + 18, top - 10, 4);
  } else if (F.k === 'sand' && F.g0 === 0) {
    if (R() < 0.07) { still(g, 'goby', F.x + 20, S0 - 1); still(g, 'pshrimp', F.x + 25, S0 - 1); }
    if (R() < 0.04) still(g, 'cone', F.x + 30, S0 - 2);
    if (R() < 0.04) cruise(g, 'cornet', F.x, S0 - 8, -5, 1, 0.8);
  }
  // 物種資料裡寫了 spawn 的（第六批開始）：地點對、深度對、擲骰子過了就出現
  for (const s of DATA_SPAWN) spawnData(g, s, F, S0, top, SY);
  // 水層裡的：跟海床格子無關，照機率出現
  if (isShallow(g.seed) && rnd() > SY * U / bottomY(g.seed)) return;   // 岸潛的斜坡、東嶼坪、小琉球箱網：水有多深就照比例出現，淺處的水層才不會擠滿
    if (R() < 0.03) cruise(g, 'trumpet', cx + 10, clamp(S0 - rand(8, 20), 20, S0 - 6), -4, 1, 0.8);
  if (rnd() < 0.025) cruise(g, 'bcuda', cx + 60, rand(24, 56), -8, 2, 0.6, { pcd: rand(2, 6) });   // 巴拉金梭魚：單獨在上層水巡游
  // 第五批：水層裡的
  if (R() < 0.03) cruise(g, 'bluefin', cx + 60, clamp(S0 - rand(20, 60), 24, S0 - 8), -12, 2, 0.6, { pcd: rand(2, 6) });
  if (R() < 0.025) cruise(g, 'bohar', cx + 50, clamp(S0 - rand(15, 40), 24, S0 - 8), -7, 2, 0.5, { pcd: rand(2, 6) });
  if (meet('silvertip')) cruise(g, 'silvertip', cx + 60, SY - rand(25, 55), -14, 2, 0.6, { pcd: rand(2, 6) });
  if (meet('lemon')) cruise(g, 'lemon', cx + 60, SY - rand(10, 20), -7, 1, 0.5, { pcd: rand(2, 6) });
  if (meet('tiger')) cruise(g, 'tiger', cx + 80, SY - rand(30, 80), -11, 2, 0.4, { pcd: rand(2, 6) });
  if (meet('eagle')) { const n = R() < 0.3 ? 3 + Math.floor(R() * 4) : 1, y0 = SY - rand(40, 90); for (let k = 0; k < n; k++) cruise(g, 'eagle', cx + 60 + k * 20, y0 + (k % 2) * 9, -12, 3, 0.5); }   // 七成單獨、三成一小群
  if (meet('gt')) cruise(g, 'gt', cx + 60, SY - rand(40, 100), -15, 2, 0.6, { pcd: rand(2, 6) });
  if (meet('thresher')) cruise(g, 'thresher', cx + 60, SY - rand(50, 100), -16, 2, 0.6, { pcd: rand(2, 6) });
  if (meet('humpback')) cruise(g, 'humpback', cx + 140, rand(34, 50), -10, 2, 0.25);
  if (meet('sperm')) cruise(g, 'sperm', cx + 140, rand(40, 60), -8, 2, 0.25);
  if (meet('orca')) school(g, 'orca', cx + 80, rand(22, 40));
  if (!full) {   // 這個畫面寬的海底有幾群魚（常態分布），其中落在這一格的就放
    const seg = Math.floor(i / SCREEN_CELLS), keys = zoneSchools(g.seed, cx);
    for (let k = 0, n = screenSchools(g.seed, seg); k < n; k++) {
      if (seg * SCREEN_CELLS + Math.floor(hash((g.seed * 5231 + seg * 733 + k * 97) | 0) * SCREEN_CELLS) !== i) continue;
      const j = Math.floor(hash((g.seed * 2749 + seg * 389 + k * 61) | 0) * keys.length);
      for (let t = 0; t < keys.length; t++) {   // 抽到的魚種不適合這一格（棲地或深度不對）就換下一種
        const key = keys[(j + t) % keys.length], y = SCHOOL_AT[key](S0, SY, F.g0);
        if (y === null || !activeNow(g, SPECIES[SP[key]])) continue;
        if (depthFit(SPECIES[SP[key]], y * U) < 0.05) continue;
        school(g, key, cx + 20, y, undefined, TIGHT[key]); break;
      }
    }
  }
  // 稀有的生物照稀有度出現，不受「這一帶夠多了」限制
  for (const key of ['wtip', 'nurse', 'zebra', 'hawksbill']) if (meet(key) && (key !== 'hawksbill' || F.g0 > 0)) still(g, key, cx + 20, rest(key, cx + 20));
  if (meet('dolphin')) school(g, 'dolphin', cx + 40, rand(16, 30));
  if (meet('tuna')) school(g, 'tuna', cx + 40, rand(30, 75));
  if (meet('hammer')) school(g, 'hammer', cx + 60, rand(35, 80));
  if (meet('mobula')) school(g, 'mobula', cx + 40, rand(20, 50));
  if (meet('mola')) { const y = SY - rand(14, 28); /* 野外通常 30 公尺以深：放在遊戲最深的 27～29 公尺 */ cruise(g, 'mola', cx + 50, y, -6, 2, 0.4); if (R() < 0.5) cruise(g, 'remora', cx + 56, y + 8, -8, 1, 0.8); }
  if (meet('sail')) cruise(g, 'sail', cx + 60, rand(18, 50), -26, 2, 0.6, { pcd: rand(2, 6) });
  if (meet('whale')) { const y = rand(22, 44); cruise(g, 'whale', cx + 60, y, -9, 2, 0.4); cruise(g, 'remora', cx + 50, y + 10, -10, 1, 0.8); if (R() < 0.5) cruise(g, 'remora', cx + 70, y + 10, -10, 1, 0.8); }
  if (meet('bluewhale')) { const y = rand(34, 52); cruise(g, 'bluewhale', cx + 160, y, -11, 2, 0.25); }
  if (!full && R() < 0.02) { const c = patrol(g, 'snake', cx + 10); if (c) beginBreath(g, c); }       // 上水面換氣的海蛇
  if (!full && R() < 0.05) still(g, 'turtle', cx + 20, rest('turtle', cx + 20));     // 趴在海床上的海龜；什麼時候上去看牠自己的倒數
  if (!full) spawnJelly(g, cx, SY);
  if (meet('manta')) { const y = SY - rand(75, 110); cruise(g, 'manta', cx + 40, y, -16, 3, 0.8); if (R() < 0.6) cruise(g, 'remora', cx + 44, y + 5, -16, 1, 0.8); }
  if (meet('bump')) { const n = 5 + Math.floor(R() * 5); for (let k = 0; k < n; k++) cruise(g, 'bump', cx + k * 20, S0 - 13 - (k % 3) * 7, -5, 0.5, 1.6); }   // 隆頭鸚哥成群出現
  if (meet('napo')) cruise(g, 'napo', cx + 30, SY - rand(30, 60), -7, 3, 0.5);
  if (meet('btip')) cruise(g, 'btip', cx + 40, rand(18, 45), -18, 2, 0.7, { pcd: rand(2, 6) });
  if (meet('grey')) cruise(g, 'grey', cx + 40, SY - rand(80, 120), -22, 2, 0.7, { pcd: rand(2, 6) });
}

/** 生物跟著教練和每個潛水員的位置生成 */
export function spawnAround(g: Game): void {
  if (g.noSpawn) return;
  const around = (x: number) => {
    for (let i = Math.floor((x - SPAWN_R) / CELL), e = Math.floor((x + SPAWN_R) / CELL); i <= e; i++) {
      if (!g.spawned.has(i)) { g.spawned.add(i); spawnCell(g, i); }
    }
  };
  const xs = [g.coach.x, ...[...g.divers.values()].map(d => d.x)];
  xs.forEach(around);
  if (g.current) for (const x of xs) spawnWater(g, x);
}
/** 有海流的局，跟著水漂的（水母）住在水裡，不住在海床上：格子跟著流走，機率跟一格海床一樣。
 *  照海床生成的話，隊伍和水母一起漂，前面每多經過一格就多一批、又永遠碰不到，會全部積在前面；照水算，一起漂的時候身邊一直是同一批，躲著停下來的時候才有新的從上游漂過來 */
function spawnWater(g: Game, x: number): void {
  const gone = g.current! * g.time, seen = g.water ??= new Set([-1, 0]);
  for (let j = Math.floor((x - gone - SPAWN_R) / CELL), e = Math.floor((x - gone + SPAWN_R) / CELL); j <= e; j++) {
    if (seen.has(j)) continue;
    seen.add(j);
    const i = j + Math.round(gone / CELL), F = feature(g.seed, i), S0 = F.gy / U, SY = bottomY(g.seed) / U, n = g.cr.length;
    curCell = i; curLm = undefined; inWater = true;
    for (const s of DATA_SPAWN) if (s.flow?.act === 'drift') spawnData(g, s, { k: F.k, x: F.x / U, g0: F.g0 / U }, S0, S0 - F.hgt / U, SY);
    spawnJelly(g, i * CELL / U, SY);
    inWater = false;
    for (const c of g.cr.slice(n)) c.cell = undefined;   // 牠不屬於這一格海床：離開的時候不能把那一格標回還沒生成
  }
}

/** 安全停留：教練灑飼料。飼料的味道把遠處的魚引過來；魚聚多了，礁鯊也可能跟來獵食 */
export function feedArrivals(g: Game): void {
  const c = g.coach, cx = c.x / U, cy = c.y / U; curCell = undefined; curLm = undefined;   // 這裡也是生成表的單位
  inSchool = true; feeding = true;   // 被飼料引來的魚是從別的地方游過來的，不擲深度的骰子
  const N = g.night;   // 夜潛：來的是夜行性的天竺鯛、金鱗魚
  const put = (key: string, x: number, y: number, init: Partial<Creature>): void => { const P = pick(g, key); place(g, P, x * U, freeY(g, P.L, x * U, y * U), init); };
  for (let i = 0; i < FEED_FISH; i++) {
    const side = i % 2 ? 1 : -1, x = cx + side * rand(130, 200), y = clamp(cy + rand(-30, 45), 8, Math.min(bottomY(g.seed) / U - 10, groundY(g.seed, x * U) / U - 6));
    if (i < 10) put(N ? (i < 6 ? 'cardinal' : 'soldier') : 'sgt', x, y, { vx: -side * 12 * U, home: { x: c.x, y: c.y + 10 * U, r: 0 } });
    else put(N ? 'bigeye' : 'bfly', x, y, { st: 'return', tx: c.x + rand(-30, 30) * U, ty: c.y + rand(-8, 26) * U, rs: 55 * U, feed: rand(0.6, 2), home: { x: x * U, y: y * U, r: 2 * U } });
  }
  if (rnd() < FEED_SHARK_P) {
    const side = rnd() < 0.5 ? 1 : -1;
    cruise(g, rnd() < 0.5 ? 'btip' : 'grey', cx + side * rand(230, 290), clamp(cy + rand(10, 40), 14, Math.min(bottomY(g.seed) / U - 20, groundY(g.seed, c.x) / U - 10)), -side * 16, 2, 0.7, { pcd: rand(3, 6) });
  }
  inSchool = false; feeding = false;
}
