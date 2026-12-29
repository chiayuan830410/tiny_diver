// 有海流的局，水裡的小點跟著流走（規格 2「海、礁石、沙地怎麼畫」）：玩家靠它看出哪裡有流、哪裡躲得到。只影響畫面。
import { ART_CELL as C, SEA_ART } from '../rules.js';
import { currentAt } from '../sim/current.js';

/** x、y：世界的第幾格；v：現在那裡的水每秒幾像素；age、life：出現幾秒了、幾秒後換地方；age0：上下飄的起點，每一點不同 */
export interface DriftSpeck { x: number; y: number; size: number; v: number; age: number; life: number; age0: number }

const { gap, small, big } = SEA_ART.specks, { life: LIFE, pad: PAD } = SEA_ART.drift;
const newLife = (): number => LIFE[0] + Math.random() * (LIFE[1] - LIFE[0]);

/** 往前走 dt 秒。(cx, cy)、w、h：看得到的範圍（格）。平均多密跟沒有海流時一樣 */
export function stepDrift(list: DriftSpeck[], seed: number, u: number, cx: number, cy: number, w: number, h: number, dt: number): DriftSpeck[] {
  const x0 = cx - PAD, y0 = cy - PAD, W = w + 2 * PAD, H = h + 2 * PAD, n = Math.round(W * H / gap ** 2 * (small + big)), out = list.slice(0, n);
  while (out.length < n) { const life = newLife(); out.push({ x: x0 + Math.random() * W, y: y0 + Math.random() * H, size: Math.random() * (small + big) < small ? 1 : 2, v: 0, age: Math.random() * life, life, age0: Math.random() * 6 }); }
  for (const p of out) {
    p.age += dt;
    if (p.age >= p.life) Object.assign(p, { x: x0 + Math.random() * W, y: y0 + Math.random() * H, age: 0, life: newLife() });   // 換地方：不然會全部積在流慢的地方
    p.v = currentAt(seed, u, p.x * C, p.y * C);
    p.x += p.v * dt / C;
    // 跑出畫面、或鏡頭移走了：從另一邊進來，畫面邊緣才不會空一塊
    p.x = x0 + (((p.x - x0) % W) + W) % W; p.y = y0 + (((p.y - y0) % H) + H) % H;
  }
  return out;
}
