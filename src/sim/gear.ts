// 跨步入水時掉的裝備（規格 3a）共用的規則：掉不掉、誰掉、往下沉、撿起來、交給他。每一樣掉了會怎樣寫在自己的檔（fin.ts、belt.ts）。
import { DIVER_HW, DIVER_HH } from '../rules.js';
import { Item } from '../items.js';
import { groundY } from '../terrain.js';
import { hash, r1 } from '../util.js';
import { Game, Diver, LostGear } from './types.js';
import { auto } from './follow.js';

/** 一樣會掉的裝備。slot：記在 Game 的哪一格；item：圖鑑的哪一筆；rule：可調的數字（rules.ts）；
 *  dice：掉不掉、誰掉各用種子算一次，兩次各是 [乘多少, 加多少]，每一樣要不同，機率才不會互相影響；
 *  ev：交到、撿回來的事件叫什麼（蛙鞋一直是 'p'，舊網頁認得；'i' 後面帶編號，舊網頁不認得就不顯示，不會寫成蛙鞋） */
export interface Gear {
  slot: 'fin' | 'belt'; item: Item; ev: 'p' | 'i'; dice: [[number, number], [number, number]];
  rule: { chance: number; sink: number; free: number; give: number; hw: number; hh: number };
}

/** 這一局誰的會掉；沒有人掉回傳 undefined。用種子算，不動共用的亂數：其他東西的生成才不會因為多了這件事而變 */
export function rollGear({ rule, dice: [falls, whose] }: Gear, seed: number, night: boolean, ids: string[]): LostGear | undefined {
  const roll = ([mul, add]: [number, number]): number => hash((seed * mul + add) | 0);
  if (seed < 0 || night || !ids.length || roll(falls) >= rule.chance) return undefined;
  return { owner: ids[Math.floor(roll(whose) * ids.length)], x: 0, y: 0 };
}
/** 這個人現在少了這一樣 */
export const without = ({ slot }: Gear, g: Game, d: Diver): boolean => g[slot]?.at !== undefined && g[slot].owner === d.id;
/** 他的身體剛碰到水面：輪到他掉的話就脫落 */
export function dropGear({ slot }: Gear, g: Game, d: Diver): void {
  const l = g[slot];
  if (l?.owner === d.id && l.at === undefined) Object.assign(l, { at: g.time, x: d.x, y: d.y });
}

/** 有人在操作、碰得到東西的人才撿得起來 */
const canPick = (d: Diver): boolean => d.lock <= 0 && !d.tow && !auto(d);
/** 穿回去了。who：誰的功勞（圖鑑記給他） */
function putOn({ slot, item, ev }: Gear, g: Game, who: Diver): void {
  who.dex.add(item.key);
  g.ev.push([ev, who.id, r1(who.x), r1(who.y), item.fine, ...(ev === 'i' ? [item.no] : [])]);
  g[slot] = undefined;
}
export function stepGear(G: Gear, g: Game, dt: number): void {
  const l = g[G.slot], R = G.rule;
  if (l?.at === undefined) return;
  const by = l.by === undefined ? undefined : g.divers.get(l.by), owner = g.divers.get(l.owner);
  if (by) {
    l.x = by.x; l.y = by.y;
    if (owner && Math.hypot(by.x - owner.x, by.y - owner.y) <= R.give) putOn(G, g, by);
    return;
  }
  l.y = Math.min(l.y + R.sink * dt, groundY(g.seed, l.x) - R.hh);
  if (g.time - l.at < R.free) return;   // 剛掉的時候還在自己身邊：不等一下的話一落水就穿回去了
  for (const d of g.divers.values()) {
    if (!canPick(d) || Math.abs(d.x - l.x) >= DIVER_HW + R.hw || Math.abs(d.y - l.y) >= DIVER_HH + R.hh) continue;
    if (d === owner) putOn(G, g, d); else l.by = d.id;
    return;
  }
}
