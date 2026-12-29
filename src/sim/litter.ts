// 撿海底垃圾（規格 9「海底垃圾」）：跟摸生物一樣伸手摸到才撿起來，進他的圖鑑，從海裡消失。在哪裡、是哪一樣在 src/litter.ts。
// 廢棄漁網摸到有時候會被纏住（規格 9「廢棄漁網」）：掙脫要一段時間，潛伴在旁邊會比較快。
import { LITTER } from '../rules.js';
import { Litter, litterAt, litterIn } from '../litter.js';
import { r1, rnd } from '../util.js';
import { Game, Diver } from './types.js';
import { auto } from './follow.js';
import { handOnItem } from './gear.js';
import { handSpan } from './move.js';

/** 這一件進 d 的圖鑑，跳出來的字寫在 (x, y) */
function credit(g: Game, d: Diver, l: Litter, x: number, y: number): void {
  d.dex.add(l.item.key);
  g.ev.push(['i', d.id, r1(x), r1(y), l.item.fine, l.item.no, l.id]);
}
/** 手伸到 ext 時摸到的都撿起來，有摸到回傳 true。跳出來的字寫在垃圾的位置，同時撿到兩件才不會疊在一起 */
export function pickLitter(g: Game, d: Diver, ext: number): boolean {
  const [lo, hi] = handSpan(d, ext);
  let any = false;
  for (const l of litterIn(g.seed, lo - LITTER.widest, hi + LITTER.widest, g.night)) {
    if (g.picked.has(l.id) || !handOnItem(g.seed, d, ext, l)) continue;
    if (l.item.tangles) {
      if ([...g.divers.values()].some(q => q.net?.id === l.id)) continue;   // 已經纏著別人：幫忙是靠過去，不是摸
      if (rnd() < LITTER.net.chance) { d.net = { id: l.id, done: 0, help: 0, by: new Set() }; return true; }   // 被纏住了：這一下到此為止
    }
    g.picked.add(l.id); credit(g, d, l, l.x, l.y); any = true;
  }
  return any;
}
/** 可以幫忙解網的人：自己能操作、沒被纏住 */
const canHelp = (q: Diver): boolean => q.lock <= 0 && !q.tow && !auto(q) && !q.net;
/** 被網纏住的人的每一拍：自己一個人 LITTER.net.free 秒掙脫，每多一個潛伴在旁邊多一倍速，游開就變回來。還纏著回傳 true（不能動、不能摸）。
 *  掙脫了：網消失，他和幫過忙的人（中途游開的也算）都進圖鑑 */
export function stepNet(g: Game, d: Diver, dt: number): boolean {
  const n = d.net;
  if (!n) return false;
  const { free, near } = LITTER.net, here = [...g.divers.values()].filter(q => q !== d && canHelp(q) && Math.hypot(q.x - d.x, q.y - d.y) <= near);
  for (const q of here) n.by.add(q.id);
  n.help = here.length; n.done += dt * (1 + here.length);
  if (n.done < free) return true;
  d.net = undefined; g.picked.add(n.id);
  const l = litterAt(g.seed, n.id)!;
  for (const q of [d, ...[...n.by].map(id => g.divers.get(id))]) if (q) credit(g, q, l, q.x, q.y);
  return false;
}
/** 被教練拖走、斷線：網鬆開，網留在原地，不算掙脫 */
export function dropNet(d: Diver): void { d.net = undefined; }
