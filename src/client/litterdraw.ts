// 畫海底垃圾（規格 9「海底垃圾」）。不會動，所以每一種的圖只做一次；舊漁網每一片披著的礁石不一樣，一片做一張。
import { ART_CELL as C, LITTER } from '../rules.js';
import { Litter, litterIn } from '../litter.js';
import { groundY } from '../terrain.js';
import { LITTER_ART } from './litterart.js';
import { sprite, Sprite } from './sprites.js';
import { ctx, view } from './view.js';
import { S } from './state.js';

const made = new Map<string, Sprite>();
const pic = (key: string, which: 'rows' | 'dex'): Sprite => { const k = key + which; let s = made.get(k); if (!s) made.set(k, s = sprite(LITTER_ART[key][which], LITTER_ART[key].pal)); return s; };
/** 圖鑑的大圖 */
export const litterDex = (key: string): Sprite => pic(key, 'dex');

/** 軟的東西披在高低不平的表面上，每一行的上緣在哪：貼著高的地方，兩個高處中間繃著、每往旁邊一格最多垂 sag 格。rock：每一行的表面在第幾列（越小越高） */
export const drape = (rock: number[], sag: number): number[] => rock.map((_, i) => Math.round(Math.min(...rock.map((y, j) => y + Math.abs(i - j) * sag))));

/** 披好的漁網；top：圖的最上面一列在世界的第幾列 */
interface Hung { s: Sprite; top: number }
const nets = new Map<number, Hung>(); let of = NaN;
function hung(seed: number, l: Litter, left: number): Hung {
  if (seed !== of) { nets.clear(); of = seed; }
  let n = nets.get(l.id);
  if (!n) {
    const { rows, pal } = LITTER_ART[l.item.key], w = rows[0].length, at = drape(Array.from({ length: w }, (_, i) => Math.floor(groundY(seed, (left + i + 0.5) * C) / C) - 1), LITTER.sag);
    const top = Math.min(...at), high = Math.max(...at) - top + rows.length, cell = (i: number, y: number): string => rows[y - at[i] + top]?.[l.flip ? w - 1 - i : i] ?? '.';
    nets.set(l.id, n = { s: sprite(Array.from({ length: high }, (_, y) => at.map((_, i) => cell(i, y)).join('')), pal), top });
  }
  return n;
}

/** 看得到的垃圾。(cx, cy)：鏡頭（像素） */
export function drawLitter(cx: number, cy: number): void {
  if (!S.picked) return;
  for (const l of litterIn(S.seed, cx - LITTER.widest, cx + view.W + LITTER.widest, S.night)) {
    if (S.picked.has(l.id)) continue;
    const left = Math.round((l.x - l.hw) / C), net = l.item.on === 'wide' ? hung(S.seed, l, left) : null, s = net?.s ?? pic(l.item.key, 'rows'), top = net?.top ?? Math.round((l.y - l.hh) / C);   // 對齊世界的格子，跟背景的沙地、礁石一樣
    if ((top + s.h) * C < cy || top * C > cy + view.H) continue;
    ctx.drawImage(!net && l.flip ? s.l : s.r, left * C - cx, top * C - cy, s.w * C, s.h * C);
  }
}
