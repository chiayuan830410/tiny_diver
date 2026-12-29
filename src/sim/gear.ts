// 跨步入水時掉的裝備（規格 3a）共用的規則：掉不掉、誰掉、往下沉、撿起來、交給他。每一樣掉了會怎樣寫在自己的檔（fin.ts、belt.ts）。
import { DIVER_HW, HAND_THICK, TOUCH_PAD } from '../rules.js';
import { Item } from '../items.js';
import { groundY, lineBlocked, solidAt } from '../terrain.js';
import { clamp, seedRoll, r1 } from '../util.js';
import { Game, Diver, LostGear } from './types.js';
import { handSpan } from './move.js';
import { currentAt } from './current.js';

/** 一樣會掉的裝備。slot：記在 Game 的哪一格；item：圖鑑的哪一筆；rule：可調的數字（rules.ts）；
 *  dice：掉不掉、誰掉各用種子算一次，兩次各是 [乘多少, 加多少]，每一樣要不同，機率才不會互相影響；
 *  ev：交到、撿回來的事件叫什麼（蛙鞋一直是 'p'，舊網頁認得；'i' 後面帶編號，舊網頁不認得就不顯示，不會寫成蛙鞋） */
export interface Gear {
  slot: 'fin' | 'belt'; item: Item; ev: 'p' | 'i'; dice: [[number, number], [number, number]];
  rule: { chance: number; sink: number; free: number; give: number; hw: number; hh: number };
}

/** 這一局誰的會掉；沒有人掉回傳 undefined。用種子算（seedRoll），不動共用的亂數 */
export function rollGear({ rule, dice: [falls, whose] }: Gear, seed: number, night: boolean, ids: string[]): LostGear | undefined {
  if (seed < 0 || night || !ids.length || seedRoll(seed, falls) >= rule.chance) return undefined;
  return { owner: ids[Math.floor(seedRoll(seed, whose) * ids.length)], x: 0, y: 0 };
}
/** 這個人現在少了這一樣 */
export const without = ({ slot }: Gear, g: Game, d: Diver): boolean => g[slot]?.at !== undefined && g[slot].owner === d.id;
/** 他的身體剛碰到水面：輪到他掉的話就脫落 */
export function dropGear({ slot }: Gear, g: Game, d: Diver): void {
  const l = g[slot];
  if (l?.owner === d.id && l.at === undefined) Object.assign(l, { at: g.time, x: d.x, y: d.y });
}

/** 手伸到 ext 時摸不摸得到這樣東西（中心、半寬、半高）。跟摸生物一樣用手的那一條；身體貼著的一定摸得到，伸出去的那一段不能隔著石頭 */
export function handOnItem(seed: number, d: Diver, ext: number, o: { x: number; y: number; hw: number; hh: number }): boolean {
  const [lo, hi] = handSpan(d, ext);
  if (o.x + o.hw <= lo || o.x - o.hw >= hi || Math.abs(o.y - d.y) >= HAND_THICK + o.hh + TOUCH_PAD) return false;
  return Math.abs(o.x - d.x) < DIVER_HW + o.hw + TOUCH_PAD || !lineBlocked(seed, d.x, d.y, clamp(d.x, o.x - o.hw, o.x + o.hw), clamp(d.y, o.y - o.hh, o.y + o.hh));
}
/** 穿回去了。who：誰的功勞（圖鑑記給他） */
function putOn({ slot, item, ev }: Gear, g: Game, who: Diver): void {
  who.dex.add(item.key);
  g.ev.push([ev, who.id, r1(who.x), r1(who.y), item.fine, ...(ev === 'i' ? [item.no] : [])]);
  g[slot] = undefined;
}
/** 手伸出去時摸到掉的裝備就撿起來：自己的直接穿回去，別人的拿在手上。有摸到回傳 true */
export function pickGear(G: Gear, g: Game, d: Diver, ext: number): boolean {
  const l = g[G.slot], { free, give, hw, hh } = G.rule;
  if (l?.at === undefined || l.by !== undefined || g.time - l.at < free) return false;
  const own = d.id === l.owner;
  // 掉的人放寬到 1 個身長：沒有配重帶的人一蓄力就往上浮，照手的範圍算的話，貼著海底按下去也常常摸不到
  if (!(own && Math.hypot(l.x - d.x, l.y - d.y) <= give) && !handOnItem(g.seed, d, ext, { x: l.x, y: l.y, hw, hh })) return false;
  if (own) putOn(G, g, d); else l.by = d.id;
  return true;
}
/** 往下沉；有人拿著的跟著他走，靠近掉的人就交給他 */
export function stepGear(G: Gear, g: Game, dt: number): void {
  const l = g[G.slot], R = G.rule;
  if (l?.at === undefined) return;
  const by = l.by === undefined ? undefined : g.divers.get(l.by), owner = g.divers.get(l.owner);
  if (by) {
    l.x = by.x; l.y = by.y;
    if (owner && Math.hypot(by.x - owner.x, by.y - owner.y) <= R.give) putOn(G, g, by);
    return;
  }
  if (!g.current) { l.y = Math.min(l.y + R.sink * dt, groundY(g.seed, l.x) - R.hh); return; }
  if (l.rest) return;
  // 有海流：還在水裡往下沉的時候跟人一樣被帶著走，沉到底（沙地、礁石或大地形上面）就停住不再動（2026-12-30 Ken）；撞到礁石就貼著它往下
  const nx = l.x + currentAt(g.seed, g.current, l.x, l.y) * dt;
  if (!solidAt(g.seed, nx, l.y, R.hw, R.hh)) l.x = nx;
  const ny = Math.min(l.y + R.sink * dt, groundY(g.seed, l.x) - R.hh);
  if (ny <= l.y || solidAt(g.seed, l.x, ny, R.hw, R.hh)) l.rest = true; else l.y = ny;
}
