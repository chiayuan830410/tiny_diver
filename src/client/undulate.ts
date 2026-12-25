// 細長的身體游的時候怎麼扭（規格 8.4「扭動身體」）：一道波從頭往尾巴跑，把側面的圖一直排一直排整格地上下移。
// 只算數字和顏色、不碰畫布，所以測試可以直接跑。圖一律頭朝右，一格一個 32 位元的顏色，0 是透明。
import { UNDULATE } from '../rules.js';
import type { Undulate } from '../species.js';

/** 一隻現在扭到哪：上一格畫面的位置和時間、一共扭了幾個波、扭的樣子有多少（0 原本的圖～1 完全照波） */
export interface Wriggle { x: number; y: number; at: number; cycles: number; k: number }

/** 走到 (x, y) 了：照走了多遠把波往後推，不照時間，所以停著就不扭、畫面更新得快或慢都一樣。len：身長（跟 x、y 同單位）；now：毫秒 */
export function swimOn(w: Wriggle, U: Undulate, len: number, x: number, y: number, now: number): void {
  const dt = (now - w.at) / 1000, went = Math.hypot(x - w.x, y - w.y) / len;
  w.x = x; w.y = y; w.at = now;
  if (dt <= 0) return;
  w.cycles += Math.min(went / U.stride, UNDULATE.maxHz * dt);
  w.k = Math.max(0, Math.min(1, w.k + (went / dt > UNDULATE.still ? dt : -dt) / UNDULATE.ease));
}

/** 身體上 u 這一點（0 吻端～1 尾端）離中線幾個身長；cycles：扭了幾個波。波往尾巴跑 */
export function waveAt(U: Undulate, u: number, cycles: number): number {
  const q = u * (U.amp.length - 1), i = Math.min(Math.floor(q), U.amp.length - 2), amp = U.amp[i] + (U.amp[i + 1] - U.amp[i]) * (q - i);
  return amp * Math.sin(2 * Math.PI * (cycles - u / U.wave));
}

/** 準備好要扭的圖：art 顏色；top、bottom 每一直排從第幾格畫到第幾格（不含）；mid 身體中線在第幾格高 */
export interface Limp { art: Uint32Array; top: Int32Array; bottom: Int32Array; mid: Float64Array }
/** 頭從第幾直排開始：頭那一塊不彎 */
const headFrom = (w: number): number => w - Math.max(1, Math.round(w * UNDULATE.head));

export function limpOf(source: Uint32Array, w: number, h: number): Limp {
  const art = source.slice(), top = new Int32Array(w), bottom = new Int32Array(w), head = headFrom(w);
  for (let x = 0; x < w; x++) {
    let a = 0, b = h;
    while (a < h && !art[a * w + x]) a++;
    while (b > a && !art[(b - 1) * w + x]) b--;
    top[x] = a; bottom[x] = b;
  }
  const thick = Array.from(top, (a, x) => bottom[x] - a);
  for (let x = 1; x < head; x++) if (thick[x] > thick[x - 1] && thick[x] > thick[x + 1]) art[top[x]++ * w + x] = 0;   // 原圖身體斜著走的地方上下兩排疊了一格：拉直後會變成一根刺，先拿掉（bendArt 會在新的斜坡補上）
  const mid = Float64Array.from(top, (a, x) => (a + bottom[x]) / 2);
  return { art, top, bottom, mid: mid.fill(mid.subarray(head).reduce((sum, v) => sum + v, 0) / (w - head), head) };
}

/** 圖的上面、下面各要多留幾格，扭起來才不會被切掉 */
export const padOf = (U: Undulate, w: number, h: number): number => Math.ceil(Math.max(...U.amp) * UNDULATE.view * w + h / 2);

/** 扭起來的樣子寫進 out（w × (h + 2·pad)）。圖上原本畫死的彎先拉直，再換成波的彎；k：拉多少（0 原圖～1 完全照波） */
export function bendArt({ art, top, bottom, mid }: Limp, w: number, h: number, U: Undulate, cycles: number, k: number, out: Uint32Array): void {
  const pad = (out.length / w - h) / 2, head = headFrom(w);
  out.fill(0);
  for (let x = 0, wasTop = 0, wasBottom = 0; x < w; x++) {
    const u = 1 - (Math.min(x, head) + 0.5) / w, down = pad + Math.round(k * (mid[w - 1] - mid[x] + waveAt(U, u, cycles) * UNDULATE.view * w)), a = top[x] + down, b = bottom[x] + down;
    for (let y = a; y < b; y++) out[y * w + x] = art[(y - down) * w + x];
    if (x) {   // 跟前一排上下錯開、只剩角碰角或斷開的：往那一排伸過去接起來
      for (let y = wasBottom - 1; y < a; y++) out[y * w + x] = out[a * w + x];
      for (let y = b; y <= wasTop; y++) out[y * w + x] = out[(b - 1) * w + x];
    }
    wasTop = a; wasBottom = b;
  }
}
