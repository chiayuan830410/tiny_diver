// 撿海底垃圾（規格 9「海底垃圾」）：身體碰到就撿起來，進他的圖鑑，從海裡消失。在哪裡、是哪一樣在 src/litter.ts。
import { DIVER_HW, TOUCH_PAD, LITTER } from '../rules.js';
import { litterIn, touches } from '../litter.js';
import { r1 } from '../util.js';
import { Game } from './types.js';
import { canPick } from './gear.js';

/** 垃圾不會動，只看每個人身邊那幾格。跳出來的字寫在垃圾的位置，同時撿到兩件才不會疊在一起 */
export function stepLitter(g: Game): void {
  const far = DIVER_HW + TOUCH_PAD + LITTER.widest;
  for (const d of g.divers.values()) {
    if (!canPick(d)) continue;
    for (const l of litterIn(g.seed, d.x - far, d.x + far)) {
      if (l.item.scenery || g.picked.has(l.id) || !touches(d.x, d.y, l)) continue;
      g.picked.add(l.id); d.dex.add(l.item.key);
      g.ev.push(['i', d.id, r1(l.x), r1(l.y), l.item.fine, l.item.no, l.id]);
    }
  }
}
