// 海底垃圾在哪裡、是哪一樣（規格 9「海底垃圾」）。全部由種子決定，房主和每個玩家算出來都一樣，所以只要傳「哪些被撿走了」。
import { ART_CELL, CELL, CELLS_PER_DIVE, BOTTOM_T, TIME_SCALE, LITTER, DIVER_HW, DIVER_HH, DIVER_FLOOR, TOUCH_PAD } from './rules.js';
import { LITTER_ITEMS, LitterItem, LitterPlace } from './items.js';
import { feature, openCell, gh, groundY, sandY, solidAt, coralAt } from './terrain.js';
import { hash, seedRoll } from './util.js';

/** 一件垃圾。id：第幾格（一格海床分成 LITTER.slots 格，一格最多一件），傳「撿走了」用它；x、y：中心；hw、hh：半寬、半高（像素）；flip：圖左右反過來 */
export interface Litter { id: number; item: LitterItem; x: number; y: number; hw: number; hh: number; flip: boolean }

const SLOT = CELL / LITTER.slots;
/** 這一局每一格平均有幾件。每個潛點髒的程度差很多：從真實回報裡照種子抽一次（每人每分鐘撿到幾件），換成一局、再攤到一局會經過的每一格 */
export const perSlot = (seed: number): number =>
  LITTER.perMinute[Math.floor(seedRoll(seed, [6151, 389]) * LITTER.perMinute.length)] * BOTTOM_T * TIME_SCALE / 60 / (CELLS_PER_DIVE * LITTER.slots);

/** 這一格的這個位置可以放哪些地方的東西。沙地：左右都是平的、沒有石頭，潛水員下得去（岩拱、飛機底下可以，沉船裡面不行）；礁石：底下是礁石；wide 是左右一大片都是礁石（漁網才披得上去） */
export function placesAt(seed: number, x: number): LitterPlace[] {
  const { sand, wide } = LITTER.flat, on = (d: number): boolean => gh(seed, x + d) > 0;
  if ([-sand, 0, sand].every(d => !on(d) && groundY(seed, x + d) === sandY(seed, x + d)) && !solidAt(seed, x, sandY(seed, x) - DIVER_FLOOR, DIVER_HW, DIVER_HH)) return ['sand'];
  if (!on(0)) return [];
  return [-wide, -wide / 2, wide / 2, wide].every(on) ? ['reef', 'wide'] : ['reef'];
}
/** 潛水員有沒有地方可以碰到它，又不會卡進石頭、不會碰到珊瑚被罰。留 2 像素的餘地，不用剛好停在那一點 */
function reachable(seed: number, l: Litter): boolean {
  for (const from of [l.y, l.y - l.hh - DIVER_HH]) for (let k = -4; k <= 4; k++) {   // 從旁邊、從正上方
    const x = l.x + k / 4 * (DIVER_HW + l.hw), y = Math.min(from, groundY(seed, x) - DIVER_FLOOR, groundY(seed, x - DIVER_HW) - DIVER_HH, groundY(seed, x + DIVER_HW) - DIVER_HH);
    if (touches(x, y, l, TOUCH_PAD - 2) && !solidAt(seed, x, y, DIVER_HW, DIVER_HH) && !coralAt(seed, x - DIVER_HW, x + DIVER_HW, y - DIVER_HH, y + DIVER_HH)) return true;
  }
  return false;
}
/** 潛水員在 (x, y) 碰不碰得到。pad：邊緣多算幾像素，瓶蓋只有一格高，不多算的話貼著沙地也碰不到 */
export const touches = (x: number, y: number, l: Litter, pad = TOUCH_PAD): boolean => Math.abs(x - l.x) < DIVER_HW + l.hw + pad && Math.abs(y - l.y) < DIVER_HH + l.hh + pad;

function makeLitter(seed: number, id: number): Litter | null {
  const roll = (salt: number): number => hash((seed * 6563 + id * 7331 + salt * 104729) | 0);
  const cell = Math.floor(id / LITTER.slots);
  if (!openCell(seed, cell)) return null;
  const F = feature(seed, cell);
  let x = (id + roll(1)) * SLOT;
  const places = placesAt(seed, x);
  // 真正放得下這一樣的格子只有一部分：除以那個比例，整局平均下來才是 perSlot × 它佔的比例
  const odds = LITTER_ITEMS.map(it => (places.includes(it.on) ? perSlot(seed) * it.share / LITTER.room[it.on] : 0));
  let r = roll(2);
  const item = LITTER_ITEMS.find((_, i) => (r -= odds[i]) < 0);
  if (!item) return null;
  const [w, h] = item.size, hw = w * ART_CELL / 2, hh = h * ART_CELL / 2;
  const snagged = item.snags && (F.k === 'coral' || F.k === 'fan');
  if (snagged) x = F.x + LITTER.snag.x;
  let top = Infinity;   // 蓋到的地方最高的那一點：從兩邊各往內縮一點看，才不會因為勾到隔壁那一根的一格就整件浮起來
  for (const d of [-0.7, -0.35, 0, 0.35, 0.7]) top = Math.min(top, groundY(seed, x + d * hw));
  if (snagged) top = Math.min(top, F.gy - (F.k === 'coral' ? F.hgt : LITTER.snag.fan) + LITTER.snag.sink);   // 旁邊的礁石比珊瑚還高的，就搭在礁石上
  const l: Litter = { id, item, x, y: top - hh, hw, hh, flip: roll(3) < 0.5 };
  return reachable(seed, l) ? l : null;
}
const cache = new Map<number, Litter | null>(); let of = NaN;
/** 這一局第 id 格的垃圾，沒有就是 null */
export function litterAt(seed: number, id: number): Litter | null {
  if (seed !== of || cache.size > 4000) { cache.clear(); of = seed; }
  let l = cache.get(id);
  if (l === undefined) cache.set(id, l = makeLitter(seed, id));
  return l;
}
/** 中心在 x0～x1 之間的垃圾（纏在珊瑚上的會離開自己那一格，所以左右多看一格海床）。會纏人的（漁網）只有白天船潛有：岸潛（種子是負的）、夜潛不放 */
export function litterIn(seed: number, x0: number, x1: number, night = false): Litter[] {
  const nets = seed >= 0 && !night;
  const out: Litter[] = [];
  for (let id = Math.floor((x0 - CELL) / SLOT); id <= Math.floor((x1 + CELL) / SLOT); id++) { const l = litterAt(seed, id); if (l && l.x >= x0 && l.x <= x1 && (nets || !l.item.tangles)) out.push(l); }
  return out;
}
