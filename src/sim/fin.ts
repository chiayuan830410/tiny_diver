// 跨步入水時掉了一隻蛙鞋（規格 3a「跨步入水時有人的蛙鞋掉了」）：掉不掉、誰掉、往下沉、撿起來、交給他。
import { LOST_FIN as F, DIVER_HW, DIVER_HH } from '../rules.js';
import { BUDDY_FIN } from '../items.js';
import { groundY } from '../terrain.js';
import { hash, r1 } from '../util.js';
import { Game, Diver, LostFin } from './types.js';
import { auto } from './follow.js';

/** 這一局誰的蛙鞋會掉；沒有人掉回傳 undefined。用種子算，不動共用的亂數：其他東西的生成才不會因為多了這件事而變 */
export function rollFin(seed: number, night: boolean, ids: string[]): LostFin | undefined {
  if (seed < 0 || night || !ids.length || hash((seed * 6007 + 101) | 0) >= F.chance) return undefined;
  return { owner: ids[Math.floor(hash((seed * 4099 + 57) | 0) * ids.length)], x: 0, y: 0 };
}
/** 這個人現在少一隻蛙鞋 */
export const finless = (g: Game, d: Diver): boolean => g.fin?.at !== undefined && g.fin.owner === d.id;
/** 他的身體剛碰到水面：輪到他掉的話就脫落 */
export function dropFin(g: Game, d: Diver): void {
  if (g.fin?.owner === d.id && g.fin.at === undefined) Object.assign(g.fin, { at: g.time, x: d.x, y: d.y });
}

/** 有人在操作、碰得到東西的人才撿得起來 */
const canPick = (d: Diver): boolean => d.lock <= 0 && !d.tow && !auto(d);
/** 穿回去了。who：誰的功勞（拿到 000 號） */
function putOn(g: Game, who: Diver): void {
  who.dex.add(BUDDY_FIN.key);
  g.ev.push(['p', who.id, r1(who.x), r1(who.y), BUDDY_FIN.fine]);
  g.fin = undefined;
}
export function stepFin(g: Game, dt: number): void {
  const f = g.fin;
  if (f?.at === undefined) return;
  const by = f.by === undefined ? undefined : g.divers.get(f.by), owner = g.divers.get(f.owner);
  if (by) {
    f.x = by.x; f.y = by.y;
    if (owner && Math.hypot(by.x - owner.x, by.y - owner.y) <= F.give) putOn(g, by);
    return;
  }
  f.y = Math.min(f.y + F.sink * dt, groundY(g.seed, f.x) - F.hh);
  if (g.time - f.at < F.free) return;   // 剛掉的時候還在自己身邊：不等一下的話一落水就穿回去了
  for (const d of g.divers.values()) {
    if (!canPick(d) || Math.abs(d.x - f.x) >= DIVER_HW + F.hw || Math.abs(d.y - f.y) >= DIVER_HH + F.hh) continue;
    if (d === owner) putOn(g, d); else f.by = d.id;
    return;
  }
}
