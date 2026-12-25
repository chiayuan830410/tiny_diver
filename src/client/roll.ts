// 身體沿長軸翻身的畫法（規格 8.4「翻身和長胸鰭的畫法」）：把一張側面的圖當成圓筒，算出翻了幾度時每一格看到圖上的哪一格。
// 只算顏色、不碰畫布，所以測試可以直接跑。圖一律頭朝右，一格一個 32 位元的顏色，0 是透明。
import { ROLL_FIN, ROLL_TAIL } from '../rules.js';

/** 每一直排的軀幹從哪裡到哪裡：離圖中線幾格（上面是負的）；沒有東西的那一排兩個都是 0 */
export interface Trunk { top: Float64Array; bottom: Float64Array }

/** 把比 width 窄的凸起削平（先取一段裡最矮的，再取回最高的），剩下的就是軀幹的輪廓 */
function shave(v: Float64Array, width: number): Float64Array {
  const n = v.length, low = Float64Array.from({ length: n - width + 1 }, (_, i) => Math.min(...v.subarray(i, i + width)));
  return v.map((_, x) => Math.max(...low.subarray(Math.max(0, x - width + 1), x + 1)));
}

/** 分出軀幹和鰭。flatTail：尾鰭是水平的（鯨），跟軀幹一起當圓筒翻 */
export function trunkOf(art: Uint32Array, w: number, h: number, flatTail: boolean): Trunk {
  const up = new Float64Array(w), down = new Float64Array(w);   // 每一排往上、往下伸到離中線幾格
  for (let x = 0; x < w; x++) {
    let a = 0, b = h;
    while (a < h && !art[a * w + x]) a++;
    if (a === h) continue;
    while (!art[(b - 1) * w + x]) b--;
    up[x] = h / 2 - a; down[x] = b - h / 2;
  }
  const width = Math.max(1, Math.round(w * ROLL_FIN)), su = shave(up, width), sd = shave(down, width);
  let tail = 0;   // 尾鰭佔幾排：從尾端到最細的尾柄
  if (flatTail) { const thick = (x: number): number => up[x] + down[x]; tail = Math.round(w * ROLL_TAIL[0]); for (let x = tail; x < w * ROLL_TAIL[1]; x++) if (thick(x) < thick(tail)) tail = x; }
  return { top: up.map((v, x) => -(x < tail ? v : su[x])), bottom: down.map((v, x) => (x < tail ? v : sd[x])) };
}

/** 翻了 φ 度的樣子寫進 out（cos：cos φ，1 是原圖、-1 是上下顛倒）。翻的時候背朝著看的人；mirror：頭朝左 */
export function rollArt(art: Uint32Array, w: number, h: number, { top, bottom }: Trunk, cos: number, mirror: boolean, out: Uint32Array): void {
  const c = Math.max(-1, Math.min(1, cos)), s = Math.sqrt(1 - c * c);
  for (let x = 0; x < w; x++) {
    const mid = (top[x] + bottom[x]) / 2, r = (bottom[x] - top[x]) / 2, to = mirror ? w - 1 - x : x;
    for (let j = 0; j < h; j++) {
      const y = j + 0.5 - h / 2, v = (y - mid * c) / r;   // v：在圓筒的哪個高度（-1 最上面～1 最下面）
      let from = NaN;
      if (Math.abs(v) < 1) from = mid + r * (v * c - Math.sqrt(1 - v * v) * s);
      else if (c) { const fin = y / c; if (fin < top[x] || fin >= bottom[x]) from = fin; }   // 軀幹外面：只看得到伸出去的鰭
      const k = Math.floor(from + h / 2);
      out[j * w + to] = k >= 0 && k < h ? art[k * w + x] : 0;
    }
  }
}
