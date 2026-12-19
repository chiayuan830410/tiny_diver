// 生物在哪裡出現：跟著棲地（海床每 40px 一格的小地形、每 480px 一處的大地形）生成，每格只生成一次。
// 魚群不是一個東西：school() 只是在同一個地方放下很多隻單獨的魚，之後怎麼游由每隻自己決定（見 boids.ts）。
import { SPECIES, SP } from '../species.js';
import { SAND_Y, CELL, SPAWN_R, CROWD_MAX, FEED_FISH, FEED_SHARK_P } from '../rules.js';
import { feature, lmAt, groundY } from '../terrain.js';
import { rand, clamp } from '../util.js';
import { Game, Creature } from './types.js';
import { addCreature, freeY } from './creatures.js';

/** 不動的：放在指定位置 */
const still = (g: Game, key: string, x: number, y: number, init: Partial<Creature> = {}) => addCreature(g, key, x, freeY(g, key, x, y), init);
/** 在原地小範圍晃的 */
function hover(g: Game, key: string, x: number, y: number, r: number): Creature {
  y = freeY(g, key, x, y);
  return addCreature(g, key, x, y, { home: { x, y, r } });
}
/** 朝一個方向巡游的 */
function cruise(g: Game, key: string, x: number, y: number, vx: number, amp: number, wf: number, init: Partial<Creature> = {}): Creature {
  y = freeY(g, key, x, y);
  return addCreature(g, key, x, y, { cruise: { vx, amp, wf, by: y }, vx, ...init });
}
/** 在 (x, y) 附近放下一群同種的魚。每隻都是獨立的個體 */
export function school(g: Game, key: string, x: number, y: number, n?: number, tight?: number): void {
  const P = SPECIES[SP[key]].school!;
  n = n ?? Math.round(rand(P.n[0], P.n[1]));
  const spread = tight ?? Math.sqrt(n) * P.sepR * 0.7, band: [number, number] = [Math.max(8, y - spread - 6), Math.min(SAND_Y - 8, y + spread + 6)];
  for (let k = 0; k < n; k++) {
    const fx = x + rand(-spread, spread) * 1.4, fy = freeY(g, key, fx, clamp(y + rand(-spread, spread), 10, groundY(g.seed, fx) - 4));
    const a = Math.random() * 6.28;
    addCreature(g, key, fx, fy, { vx: Math.cos(a) * P.speed, vy: Math.sin(a) * P.speed * 0.5, band, home: { x, y, r: 0 } });
  }
}
function crowded(g: Game, x: number): boolean {
  let n = 0;
  for (const c of g.cr) if (Math.abs(c.x - x) < SPAWN_R) n++;
  return n > CROWD_MAX;
}

function spawnLandmark(g: Game, type: string, X: number, r: number): void {
  const S = SAND_Y;
  if (type === 'rocks') {
    still(g, 'octopus', X + 58, S - 61); still(g, 'slug', X + 34, S - 60); still(g, 'moray', X + 44, S - 19); hover(g, 'puffer', X + 76, S - 23, 2);
    still(g, 'urchin', X + 2, S - 3); still(g, 'urchin', X + 124, S - 3); still(g, 'star', X + 64, S - 18); still(g, 'lobster', X + 92, S - 19); hover(g, 'grouper', X + 60, S - 23, 1);
    for (let k = 0; k < 6; k++) hover(g, 'rtooth', X + rand(20, 100), S - rand(72, 100), 3);
    school(g, 'glass', X + 62, S - 23, 18, 4);   // 擠在石頭中間的洞裡
    still(g, 'shrimp', X + 50, S - 19); hover(g, 'emperor', X + 112, S - 40, 4); still(g, 'crinoid', X + 60, S - 65); still(g, 'scorp', X + 90, S - 61);
  } else if (type === 'reef') {
    hover(g, 'bfly', X + 20, S - 31, 4); hover(g, 'bfly', X + 60, S - 49, 4); hover(g, 'parrot', X + 82, S - 48, 3); hover(g, 'ctrig', X + 102, S - 50, 5);
    hover(g, 'lion', X + 84, S - 10, 2); still(g, 'moray', X + 58, S - 3); still(g, 'lobster', X + 70, S - 3);   // 躲在礁棚底下的
    for (let k = 0; k < 4; k++) hover(g, 'domino', X + rand(42, 104), S - rand(45, 55), 2);
    school(g, 'sgt', X + 60, S - 70, 7); still(g, 'shorse', X + 118, S - 8); still(g, 'clam', X + 24, S - 25); still(g, 'clam', X + 92, S - 43); school(g, 'bait', X + 70, S - 66, 14);
    school(g, 'glass', X + 88, S - 11, 22, 6);   // 擠在礁棚底下
    hover(g, 'sweetlips', X + 96, S - 9, 1); hover(g, 'sweetlips', X + 104, S - 14, 1); still(g, 'nurse', X + 78, S - 3);
    hover(g, 'cleaner', X + 40, S - 48, 4); hover(g, 'bigeye', X + 66, S - 8, 1); hover(g, 'bigeye', X + 100, S - 12, 1); school(g, 'soldier', X + 76, S - 15, 6, 5);
    hover(g, 'idol', X + 16, S - 34, 4); hover(g, 'idol', X + 24, S - 37, 4); still(g, 'tubeworm', X + 50, S - 43); still(g, 'tubeworm', X + 56, S - 43); still(g, 'crinoid', X + 108, S - 43); still(g, 'leaf', X + 72, S - 43);
  } else if (type === 'cave') {
    still(g, 'wtip', X + 64, S - 4); still(g, 'moray', X + 24, S - 3); hover(g, 'lion', X + 44, S - 28, 2); hover(g, 'lion', X + 92, S - 26, 2);
    school(g, 'grunt', X + 60, S - 16, 9); still(g, 'octopus', X + 70, S - 75); hover(g, 'grouper', X + 104, S - 10, 2); still(g, 'lobster', X + 40, S - 3);
    school(g, 'glass', X + 64, S - 20, 28, 9);   // 擠在岩拱底下
    school(g, 'soldier', X + 40, S - 26, 7, 6); hover(g, 'bigeye', X + 84, S - 24, 1); still(g, 'shrimp', X + 28, S - 3); hover(g, 'angelb', X + 140, S - 30, 5);
  } else if (type === 'wreck') {
    school(g, 'grunt', X + 70, S - 66, 11); hover(g, 'lion', X + 78, S - 16, 2); hover(g, 'lion', X + 112, S - 44, 2); still(g, 'moray', X + 27, S - 9); hover(g, 'grouper', X + 120, S - 16, 2);
    hover(g, 'cuttle', X - 12, S - 8, 2); still(g, 'octopus', X + 40, S - 9); hover(g, 'bat', X + 20, S - 52, 3); hover(g, 'bat', X + 34, S - 58, 3); hover(g, 'bat', X + 74, S - 50, 3); school(g, 'bait', X + 70, S - 80, 14);
    if (r < 0.5) cruise(g, 'napo', X + 170, S - 70, -5, 3, 0.5);
    school(g, 'glass', X + 60, S - 18, 26, 7);   // 擠在船艙裡
    hover(g, 'sweetlips', X + 124, S - 20, 1); school(g, 'snapper', X + 75, S - 60, 12);
    school(g, 'soldier', X + 110, S - 18, 6, 5); hover(g, 'porc', X + 160, S - 14, 3); hover(g, 'emperor', X + 60, S - 50, 4); hover(g, 'cleaner', X + 140, S - 46, 4); still(g, 'squirt', X + 30, S - 39);
  } else {
    hover(g, 'lion', X + 62, S - 34, 2); hover(g, 'cuttle', X + 36, S - 6, 2); hover(g, 'puffer', X + 108, S - 22, 3); still(g, 'slug', X + 40, S - 26);
    school(g, 'sgt', X + 55, S - 58, 6); still(g, 'star', X + 70, S - 2); still(g, 'ray', X + 86, S - 2);
    hover(g, 'box', X + 120, S - 12, 3); still(g, 'frog', X + 50, S - 27); hover(g, 'angelb', X + 80, S - 36, 4);
  }
}

export function spawnCell(g: Game, i: number): void {
  const F = feature(g.seed, i), r = Math.random(), r2 = Math.random(), R = Math.random;
  const S0 = F.gy, top = S0 - F.hgt, cx = i * CELL;
  if (F.k === 'lm') {   // 大地形上的生物：每個地形只生成一次
    const L = lmAt(g.seed, cx + 4) || lmAt(g.seed, cx + CELL - 4);
    if (L && !g.lmDone.has(L.z)) { g.lmDone.add(L.z); spawnLandmark(g, L.type, L.x, r); }
  } else if (F.k === 'rock') {
    if (r < 0.4) still(g, 'slug', F.x + 6, top - 2); else if (r < 0.6) still(g, 'octopus', F.x + 6, top - 3);
    if (r2 < 0.25) still(g, 'urchin', F.x + 17, S0 - 3);
    else if (r2 < 0.45) { const n = 5 + Math.floor(R() * 4); for (let k = 0; k < n; k++) hover(g, 'rtooth', F.x + rand(-8, 20), S0 - rand(38, 70), 3); }
    else if (r2 < 0.55) hover(g, 'ctrig', F.x + 20, top - 6, 5);
    else if (r2 < 0.7) still(g, 'lobster', F.x + 16, S0 - 3);
    else if (r2 < 0.78) hover(g, 'snake', F.x + 18, S0 - 8, 3);
    else if (r2 < 0.86) still(g, 'scorp', F.x + 6, top - 3);
    else if (r2 < 0.93) still(g, 'squirt', F.x + 3, top - 3);
    else still(g, 'crinoid', F.x + 6, top - 3);
  } else if (F.k === 'anem') {
    hover(g, 'clown', F.x + 6, S0 - 13, 5); if (r < 0.4) hover(g, 'clown', F.x + 8, S0 - 17, 4);
    if (r2 < 0.5) { hover(g, 'domino', F.x + 1, S0 - 11, 2); hover(g, 'domino', F.x + 11, S0 - 12, 2); }
  } else if (F.k === 'grass') {
    if (r < 0.4) still(g, 'turtle', F.x + 12, S0 - 4, { pose: 1 });   // 吃海草的海龜
  } else if (F.k === 'flat') {
    if (r < 0.35) still(g, 'turtle', F.x + 13, top - 4); else if (r < 0.55) hover(g, 'puffer', F.x + 33, S0 - 9, 3);
    if (r2 < 0.3) still(g, 'moray', F.x + 29, S0 - 3); else if (r2 < 0.4) still(g, 'wtip', F.x + 42, S0 - 4);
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
    else if (r < 0.965) still(g, 'zebra', F.x + 14, S0 - 4);
  }

  // 第三批：照棲地各自擲骰子
  if (F.k === 'coral') {
    if (R() < 0.06) still(g, 'cots', F.x + 5, top - 3);
    if (R() < 0.12) hover(g, 'farmer', F.x + 12, top - 4, 2);
    if (R() < 0.08) school(g, 'cardinal', F.x + 6, top - 5, undefined, 4);
    if (R() < 0.04) hover(g, 'regal', F.x + 20, top - 9, 4);
    if (R() < 0.04) hover(g, 'threespot', F.x + 16, top - 12, 4);
  } else if (F.k === 'rock' || F.k === 'flat') {
    if (R() < 0.07) hover(g, 'titan', F.x + 26, top - 12, 4);
    if (R() < 0.05) still(g, 'mantis', F.x + 16, S0 - 2);
    if (R() < 0.04) still(g, 'bluering', F.x + 4, top - 2);
    if (R() < 0.05) still(g, 'seahare', F.x + 7, top - 2);
    if (R() < 0.05) still(g, 'flatworm', F.x + 3, top - 1);
    if (R() < 0.03) still(g, 'dancer', F.x + 6, top - 2);
    if (R() < 0.05) still(g, 'cowrie', F.x + 14, S0 - 2);
    if (R() < 0.05) still(g, 'seaapple', F.x + 9, top - 3);
    if (R() < 0.03) still(g, 'hawksbill', F.x + 6, top - 4);
  } else if (F.k === 'sand' && S0 === SAND_Y) {
    if (R() < 0.07) { still(g, 'goby', F.x + 20, S0 - 1); still(g, 'pshrimp', F.x + 25, S0 - 1); }
    if (R() < 0.04) still(g, 'cone', F.x + 30, S0 - 2);
    if (R() < 0.05) still(g, 'seapen', F.x + 34, S0 - 4);
    if (R() < 0.015) still(g, 'nurse', F.x + 14, S0 - 3);
    if (R() < 0.04) cruise(g, 'cornet', F.x, S0 - 8, -5, 1, 0.8);
  }
  // 水層裡的：跟海床格子無關，照機率出現
  const room = !crowded(g, cx);
  if (room) {
    if (R() < 0.09 && S0 < SAND_Y - 8) school(g, 'anthias', cx + 20, S0 - rand(10, 18));
    if (R() < 0.04) school(g, 'fusilier', cx + 20, SAND_Y - rand(60, 110));
    if (R() < 0.04 && S0 < SAND_Y - 8) school(g, 'snapper', cx + 20, S0 - rand(10, 16));
    if (R() < 0.04) school(g, 'banner', cx + 20, clamp(S0 - rand(20, 40), 20, S0 - 10));
    if (R() < 0.03) school(g, 'unicorn', cx + 20, clamp(S0 - rand(25, 50), 20, S0 - 10));
    if (R() < 0.04) school(g, 'needle', cx + 20, 11, undefined, 4);
    if (R() < 0.03) school(g, 'squid', cx + 20, SAND_Y - rand(40, 80));
  }
  if (R() < 0.03) cruise(g, 'trumpet', cx + 10, clamp(S0 - rand(8, 20), 20, S0 - 6), -4, 1, 0.8);
  if (R() < 0.02) cruise(g, 'gt', cx + 60, SAND_Y - rand(40, 100), -15, 2, 0.6, { pcd: rand(2, 6) });
  if (R() < 0.008) cruise(g, 'thresher', cx + 60, SAND_Y - rand(50, 100), -16, 2, 0.6, { pcd: rand(2, 6) });
  if (R() < 0.006) cruise(g, 'humpback', cx + 140, rand(34, 50), -10, 2, 0.25);
  if (R() < 0.005) cruise(g, 'sperm', cx + 140, rand(40, 60), -8, 2, 0.25);
  if (R() < 0.006) school(g, 'orca', cx + 80, rand(22, 40));
  if (room) {
    if (R() < 0.07) school(g, 'bait', cx, S0 - rand(25, 85));
    if (R() < 0.10) school(g, 'sgt', cx, clamp(S0 - rand(14, 34), 20, S0 - 8));         // 六線豆娘：守在礁石上方
    if (R() < 0.07) school(g, 'grunt', cx, clamp(S0 - rand(12, 28), 20, S0 - 8));       // 黃雞魚：白天密密地停在礁石邊
    if (R() < 0.045) school(g, 'cuda', cx + 20, SAND_Y - rand(70, 110));
    if (R() < 0.04) school(g, 'jack', cx + 20, SAND_Y - rand(70, 105));
    if (R() < 0.05) school(g, 'flying', cx + 20, 13, undefined, 5);
    if (R() < 0.05) school(g, 'tang', cx + 20, clamp(S0 - rand(10, 20), 20, S0 - 8));       // 粗皮鯛在礁石上方啃藻類
    if (R() < 0.03 && S0 === SAND_Y) school(g, 'catfish', cx + 20, S0 - 5, undefined, 6);  // 鯰球貼著沙地                                  // 飛魚貼著水面
  }
  if (R() < 0.035) school(g, 'dolphin', cx + 40, rand(16, 30));
  if (R() < 0.025) school(g, 'tuna', cx + 40, rand(30, 75));
  if (R() < 0.012) school(g, 'hammer', cx + 60, rand(35, 80));
  if (R() < 0.02) school(g, 'mobula', cx + 40, rand(20, 50));
  if (R() < 0.012) { const y = SAND_Y - rand(60, 110); cruise(g, 'mola', cx + 50, y, -6, 2, 0.4); if (R() < 0.5) cruise(g, 'remora', cx + 56, y + 8, -8, 1, 0.8); }
  if (R() < 0.015) cruise(g, 'sail', cx + 60, rand(18, 50), -26, 2, 0.6, { pcd: rand(2, 6) });
  if (R() < 0.03) { const y = rand(22, 44); cruise(g, 'whale', cx + 60, y, -9, 2, 0.4); cruise(g, 'remora', cx + 50, y + 10, -10, 1, 0.8); if (R() < 0.5) cruise(g, 'remora', cx + 70, y + 10, -10, 1, 0.8); }
  if (R() < 0.012) { const y = rand(34, 52); cruise(g, 'bluewhale', cx + 160, y, -11, 2, 0.25); }
  if (R() < 0.02) still(g, 'snake', cx + 10, freeY(g, 'snake', cx + 10, S0 - 8), { st: 'surface', up: 0 });       // 上水面換氣的海蛇
  if (R() < 0.05) still(g, 'turtle', cx + 20, freeY(g, 'turtle', cx + 20, S0 - 8), { st: 'surface', up: 0 });     // 上水面換氣的海龜
  if (R() < 0.07) cruise(g, 'jelly', cx + 20, SAND_Y - rand(35, 100), -2, 6, 0.8);
  if (R() < 0.025) { const y = SAND_Y - rand(75, 110); cruise(g, 'manta', cx + 40, y, -16, 3, 0.8); if (R() < 0.6) cruise(g, 'remora', cx + 44, y + 5, -16, 1, 0.8); }
  if (R() < 0.03) { const n = 2 + Math.floor(R() * 2); for (let k = 0; k < n; k++) cruise(g, 'bump', cx + k * 24, S0 - 13 - k * 3, -5, 0.5, 1.6); }
  if (R() < 0.03) cruise(g, 'napo', cx + 30, SAND_Y - rand(30, 60), -7, 3, 0.5);
  if (R() < 0.03) cruise(g, 'btip', cx + 40, rand(18, 45), -18, 2, 0.7, { pcd: rand(2, 6) });
  if (R() < 0.03) cruise(g, 'grey', cx + 40, SAND_Y - rand(80, 120), -22, 2, 0.7, { pcd: rand(2, 6) });
}

/** 生物跟著教練和每個潛水員的位置生成 */
export function spawnAround(g: Game): void {
  if (g.noSpawn) return;
  const around = (x: number) => {
    for (let i = Math.floor((x - SPAWN_R) / CELL), e = Math.floor((x + SPAWN_R) / CELL); i <= e; i++) {
      if (!g.spawned.has(i)) { g.spawned.add(i); spawnCell(g, i); }
    }
  };
  around(g.coach.x);
  for (const d of g.divers.values()) around(d.x);
}

/** 安全停留：教練灑飼料。飼料的味道把遠處的魚引過來；魚聚多了，礁鯊也可能跟來獵食 */
export function feedArrivals(g: Game): void {
  const c = g.coach;
  for (let i = 0; i < FEED_FISH; i++) {
    const side = i % 2 ? 1 : -1, x = c.x + side * rand(130, 200), y = clamp(c.y + rand(-30, 45), 8, SAND_Y - 10);
    if (i < 10) addCreature(g, i < 6 ? 'sgt' : 'grunt', x, freeY(g, 'sgt', x, y), { vx: -side * 12, home: { x: c.x, y: c.y + 10, r: 0 } });
    else addCreature(g, 'bfly', x, freeY(g, 'bfly', x, y), { st: 'return', tx: c.x + rand(-30, 30), ty: c.y + rand(-8, 26), rs: 55, feed: rand(0.6, 2), home: { x, y, r: 2 } });
  }
  if (Math.random() < FEED_SHARK_P) {
    const side = Math.random() < 0.5 ? 1 : -1;
    cruise(g, Math.random() < 0.5 ? 'btip' : 'grey', c.x + side * rand(230, 290), clamp(c.y + rand(10, 40), 14, SAND_Y - 20), -side * 16, 2, 0.7, { pcd: rand(3, 6) });
  }
}
