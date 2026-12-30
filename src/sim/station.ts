// 有海流的局，生物怎麼反應（規格 8.4「有海流的時候」）：誰會、怎麼做是物種資料的 flow（src/flow.ts），沒有這一欄的照平常。
// 生物的位置是對海床算的，不是對水：牠們平常就在用力頂著流，所以不會被帶走；真的被水帶著走的只有 carry 裡的那幾種。
import { ART_CELL, CREATURE_PXM, FISH_FLOW as F, PXM, REST_GAP } from '../rules.js';
import { SPECIES, Species } from '../species.js';
import { bottomY, coralAt, GCOL, groundY, solidSpans } from '../terrain.js';
import { Game, Creature, PH } from './types.js';
import { freeY, restY, tryMove } from './creatures.js';
import { currentAt } from './current.js';

/** 迎流的方向（1 右、-1 左）。沒有海流、不會面向水流的種類、正被飼料引著跑的是 0 */
export function upstream(g: Game, c: Creature): number {
  const act = SPECIES[c.sp].flow?.act;
  return g.current && !c.bait && (act === 'feed' || act === 'face' || act === 'against') ? -Math.sign(g.current) : 0;
}

/** 這一點是礁石、珊瑚或大地形 */
const reefAt = (g: Game, x: number, y: number): boolean => solidSpans(g.seed, x).some(([top, bottom]) => top <= y && bottom > y) || coralAt(g.seed, x, x, y, y);
/** (x, y) 底下那一塊礁石或珊瑚，迎流那一側的邊緣在哪裡。底下是沙地、或太大了找不到邊緣，回傳 undefined */
function upEdge(g: Game, x: number, y: number, up: number): number | undefined {
  let top = y;
  while (top < bottomY(g.seed) && !reefAt(g, x, top)) top += ART_CELL;
  if (top + F.step >= bottomY(g.seed)) return undefined;
  for (let far = 0; far <= F.reach; far += ART_CELL) if (!reefAt(g, x + up * far, top + F.step)) return x + up * far;
  return undefined;
}
/** 最近一個流剩 F.lee 以下、貼著底、沒有被同種的佔走的地方；reach 內都沒有就挑流最慢的。先找背流那一側 */
function leeSpot(g: Game, c: Creature, x: number): { x: number; y: number } {
  const way = Math.sign(g.current!); let best = { x, y: restY(g, c, x) }, least = Infinity;
  for (let far = 0; far <= F.reach; far += GCOL) for (const sx of far ? [x + way * far, x - way * far] : [x]) {
    const y = restY(g, c, sx), left = currentAt(g.seed, g.current, sx, y) / g.current!;
    if (left >= least || g.cr.some(q => q.sp === c.sp && Math.abs(q.x - sx) < 2 * c.hw && Math.abs(q.y - y) < 2 * c.hh)) continue;
    least = left; best = { x: sx, y };
    if (left <= F.lee) return best;
  }
  return best;
}
/** 把平常待的地方搬到 (x, y)。成群的整群一起平移 */
function moveHome(g: Game, c: Creature, x: number, y: number): void {
  const h = c.home!, dy = y - h.y;
  c.x += x - h.x; h.x = x; h.y = y;
  c.y = freeY(g, c, c.x, c.y + dy);
  if (c.band) c.band = [c.band[0] + dy, c.band[1] + dy];
  if (SPECIES[c.sp].move !== 'school') h.y = c.y;
}

/** 剛生成的時候：照這一局的海流決定待在哪裡、面朝哪邊。海流整局不變，所以只要決定一次 */
export function joinFlow(g: Game, c: Creature, s: Species): void {
  const { act, share, sink } = s.flow!, h = c.home, up = upstream(g, c), one = c.ph / 6.28;   // one：每一隻自己的 0～1
  if (share !== undefined && one >= share) return;
  if (act === 'against' && c.cruise) c.vx = c.cruise.vx = up * Math.abs(c.cruise.vx);
  if (act === 'feed' || act === 'face') c.head = up;
  if (sink) {
    const low = eelLow(g.seed, g.current!, c.x, c.hh);
    if (low < 0) { c.st = 'hide'; c.t = Infinity; } else { c.y += low; if (h) h.y = c.y; }
  }
  if (!h) return;
  if (act === 'lee' || (act === 'feed' && Math.abs(currentAt(g.seed, g.current, h.x, h.y)) >= F.shelter)) {
    const spot = leeSpot(g, c, h.x);
    moveHome(g, c, spot.x, spot.y); h.r = Math.min(h.r, REST_GAP);   // 躲著的貼著不晃出去
  } else if (act === 'feed') {
    const edge = upEdge(g, h.x, h.y, up);
    if (edge !== undefined) moveHome(g, c, edge + up * (c.hw + (s.school ? 0.5 : one) * Math.max(0, F.edge - c.hw)), h.y);   // 定點的每一隻離邊緣不一樣遠，才不會疊在一起；成群的是整群的中心
  }
}

/** 花園鰻縮進沙裡多少（像素，整格）；流快到整條縮回洞裡回傳 -1。hh：半個身高。
 *  流要看牠真的那麼高的地方：生物畫得比海大一倍多，照圖的高度看會看到離底太高、太快的流。畫面也用這個算沙面在哪裡（client/render.ts），所以 x 取整數 */
export function eelLow(seed: number, u: number, x: number, hh: number): number {
  const at = Math.round(x), v = Math.abs(currentAt(seed, u, at, groundY(seed, at) - 2 * hh * PXM / CREATURE_PXM));
  return v >= F.eel.hide ? -1 : Math.round(Math.max(0, v - F.eel.from) * F.eel.short * 2 * hh / ART_CELL) * ART_CELL;
}

/** 真的被水帶著走的：跟著水漂的（水母），和安全停留時被飼料引來的——牠們跟著教練那裡的水，才會一直在隊伍旁邊（Ken 訂的玩法，沒有文獻） */
export function carry(g: Game, c: Creature, dt: number): void {
  const v = c.bait ? (g.ph === PH.STOP ? currentAt(g.seed, g.current, g.coach.x, g.coach.y) : 0) : SPECIES[c.sp].flow?.act === 'drift' ? currentAt(g.seed, g.current, c.x, c.y) : 0;
  if (!v) return;
  const x = c.x, y = c.y;
  tryMove(g, c, x + v * dt, y, dt);
  const dx = c.x - x, dy = c.y - y;
  c.tx += dx;
  if (c.home) { c.home.x += dx; c.home.y += dy; }
  if (c.cruise) c.cruise.by += dy;   // 巡游的深度每一拍從 by 重算
}
