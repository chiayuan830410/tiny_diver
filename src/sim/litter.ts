// 撿海底垃圾（規格 9「海底垃圾」）：跟摸生物一樣伸手摸到才撿起來，進他的圖鑑，從海裡消失。在哪裡、是哪一樣在 src/litter.ts。
import { LITTER } from '../rules.js';
import { litterIn } from '../litter.js';
import { r1 } from '../util.js';
import { Game, Diver } from './types.js';
import { handOnItem } from './gear.js';
import { handSpan } from './move.js';

/** 手伸到 ext 時摸到的都撿起來，有撿到回傳 true。跳出來的字寫在垃圾的位置，同時撿到兩件才不會疊在一起 */
export function pickLitter(g: Game, d: Diver, ext: number): boolean {
  const [lo, hi] = handSpan(d, ext);
  let any = false;
  for (const l of litterIn(g.seed, lo - LITTER.widest, hi + LITTER.widest)) {
    if (l.item.scenery || g.picked.has(l.id) || !handOnItem(g.seed, d, ext, l)) continue;
    g.picked.add(l.id); d.dex.add(l.item.key); any = true;
    g.ev.push(['i', d.id, r1(l.x), r1(l.y), l.item.fine, l.item.no, l.id]);
  }
  return any;
}
