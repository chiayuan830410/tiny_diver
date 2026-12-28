// 細長的身體游的時候怎麼扭（規格 8.4「扭動身體」）：一道波從頭往尾巴跑，把側面的圖一直排一直排整格地上下移。
// 只算數字和顏色、不碰畫布，所以測試可以直接跑。圖一律頭朝右，一格一個 32 位元的顏色，0 是透明。
import { UNDULATE } from '../rules.js';
import type { Undulate, Swimming } from '../species.js';
import { Bend, bodyAt } from '../sim/turn.js';

/** 擺幅畫出來是幾倍：游的時候是左右擺，從斜上方看只看得到一部分；插在沙裡搖的 amp 本來就是畫面上看到的 */
const scaleOf = (U: Undulate): number => 'every' in U ? 1 : UNDULATE.view;

/** 一隻現在扭到哪：上一格畫面的位置和時間、一共扭了幾個波、扭的樣子有多少（0 原本的圖～1 完全照波）；f：朝哪邊；slid：這一次掉頭，身體自己往前滑了多遠 */
export interface Wriggle { x: number; y: number; at: number; cycles: number; k: number; f?: number; slid?: number }

/** 走到 (x, y) 了：照走了多遠把波往後推，不照時間，所以停著就不扭、畫面更新得快或慢都一樣。len：身長（跟 x、y 同單位）；now：毫秒；slid：掉頭時身體自己多滑了多遠；back：倒著游，波反過來從尾巴往頭跑 */
export function swimOn(w: Wriggle, U: Swimming, len: number, x: number, y: number, now: number, slid = 0, back = false): void {
  const dt = (now - w.at) / 1000, went = (Math.hypot(x - w.x, y - w.y) + Math.max(0, slid - (w.slid ?? 0))) / len;
  w.x = x; w.y = y; w.at = now; w.slid = slid;
  if (dt <= 0) return;
  w.cycles += (back ? -1 : 1) * Math.min(went / U.stride, UNDULATE.maxHz * dt);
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

/** 圖要躺著、頭朝右。straighten：會把原圖的彎拉直（在游的）；插在沙裡搖的保留原本的姿勢 */
export function limpOf(source: Uint32Array, w: number, h: number, straighten: boolean): Limp {
  const art = source.slice(), top = new Int32Array(w), bottom = new Int32Array(w), head = headFrom(w);
  for (let x = 0; x < w; x++) {
    let a = 0, b = h;
    while (a < h && !art[a * w + x]) a++;
    while (b > a && !art[(b - 1) * w + x]) b--;
    top[x] = a; bottom[x] = b;
  }
  const thick = Array.from(top, (a, x) => bottom[x] - a);
  if (straighten) for (let x = 1; x < head; x++) if (thick[x] > thick[x - 1] && thick[x] > thick[x + 1]) art[top[x]++ * w + x] = 0;   // 原圖身體斜著走的地方上下兩排疊了一格：拉直後會變成一根刺，先拿掉（bendArt 會在新的斜坡補上）
  const mid = Float64Array.from(top, (a, x) => straighten ? (a + bottom[x]) / 2 : 0);
  return { art, top, bottom, mid: mid.fill(mid.subarray(head).reduce((sum, v) => sum + v, 0) / (w - head), head) };
}

/** 圖的上面、下面各要多留幾格，扭起來才不會被切掉 */
export const padOf = (U: Undulate, w: number, h: number): number => Math.ceil(Math.max(...U.amp) * scaleOf(U) * w + h / 2);

/** 把圖的第 i 直排（第 a～b 格，整排往下移 down 格）畫到 out 的第 x 直排；was：旁邊已經畫好的那一排從第幾格到第幾格。
 *  跟那一排上下錯開、只剩角碰角或斷開的：往那一排伸過去接起來（corner：1＝角碰角不補，只有斷開才補）。回傳這一排從第幾格到第幾格 */
function column(art: Uint32Array, w: number, i: number, a: number, b: number, down: number, out: Uint32Array, W: number, x: number, was: readonly [number, number] | null, corner: number): [number, number] {
  const top = a + down, bottom = b + down;
  for (let y = a; y < b; y++) out[(y + down) * W + x] = art[y * w + i];
  if (was) {
    for (let y = was[1] - 1 + corner; y < top; y++) out[y * W + x] = out[top * W + x];
    for (let y = bottom; y <= was[0] - corner; y++) out[y * W + x] = out[(bottom - 1) * W + x];
  }
  return [top, bottom];
}
/** 圖的第 i 直排在身體的哪裡（0 吻端～1 尾端）：頭那一塊全部算同一點 */
const alongOf = (i: number, w: number): number => 1 - (Math.min(i, headFrom(w)) + 0.5) / w;

/** 扭起來的樣子寫進 out（w × (h + 2·pad)）。圖上原本畫死的彎先拉直，再換成波的彎；k：拉多少（0 原圖～1 完全照波） */
export function bendArt({ art, top, bottom, mid }: Limp, w: number, h: number, U: Undulate, cycles: number, k: number, out: Uint32Array): void {
  const pad = (out.length / w - h) / 2, corner = 'every' in U ? 1 : 0;   // corner：原圖就是角碰角斜著接的（插在沙裡的），只有斷開才補
  out.fill(0);
  let was: [number, number] | null = null;
  for (let x = 0; x < w; x++) was = column(art, w, x, top[x], bottom[x], pad + Math.round(k * (mid[w - 1] - mid[x] + waveAt(U, alongOf(x, w), cycles) * scaleOf(U) * w)), out, w, x, was, corner);
}

/** 掉頭的圖要多大（格），彎的地方在第幾直排：放得下還沒彎的整條身體、彎過去往回游的整條身體，和兩邊的斜度 */
export function roundSize(w: number, h: number, U: Swimming): { w: number; h: number; bx: number } {
  const bx = Math.ceil(w * (1 + U.turn!.go)) + padOf(U, w, h);
  return { w: bx + Math.ceil((U.turn!.r + (U.turn!.stiff ?? 0)) * w) + 2 * padOf(U, w, h), h: h + 2 * (w + padOf(U, w, h)), bx };
}
const FINE = 0.25;   // 彎的地方每隔幾格放一次，才不會有洞
/** 掉頭時的樣子寫進 out（照翻面之前的方向畫，頭原本朝右）：身體一排一排沿著 U 字的路放。兩邊直的那兩段放法跟 bendArt 一樣，所以頭尾接得上；
 *  彎的那一段每一排轉到跟路垂直。cycles：照翻面之後算的波（還沒彎的那一邊左右相反）。背永遠朝上 */
export function roundArt({ art, top, bottom, mid }: Limp, w: number, h: number, U: Swimming, cycles: number, k: number, b: Bend, out: Uint32Array, W: number, bx: number): void {
  const H = out.length / W, base = (H - h) / 2, s = Math.round(b.s), axis = mid[w - 1] || h / 2, view = scaleOf(U);   // axis：身體中線在圖的第幾格高
  out.fill(0);
  const waveOf = (i: number): number => waveAt(U, alongOf(i, w), cycles) * w;
  /** 第 i 排在哪（i 可以不是整數） */
  const spot = (i: number): [number, number, number] => bodyAt(b, w - 1 - i);
  /** 直的一段：第 from 排到第 to 排（不含） */
  const leg = (from: number, to: number, side: number): void => {
    let was: [number, number] | null = null;
    for (let i = Math.max(0, from); i < Math.min(w, to); i++) {
      const [fx, y] = spot(i), x = Math.round(fx), down = base + Math.round(y + k * (mid[w - 1] - mid[i] + side * waveOf(i) * view));
      if (bx + x >= 0 && down + top[i] >= 0 && down + bottom[i] <= H) was = column(art, w, i, top[i], bottom[i], down, out, W, bx + x, was, 0);
    }
  };
  const neck = s - b.stiff, start = neck <= 0 ? w : w - s, end = neck > 0 && neck < b.arc ? w : start + b.arc - 1;   // 第 start 排剛進彎、第 end 排剛出彎；頭是硬的，鰓蓋（neck）進彎、出彎時整段一起
  leg(end, w, 1);   // 遠的那一邊先畫
  for (let i = Math.min(w, end) - 1; i >= Math.max(0, start); i--) for (let e = -0.5; e <= 0.5; e += FINE) {
    const [x, y, a] = spot(i + e), wave = k * waveOf(i), tx = Math.cos(a), ty = -Math.sin(a) * view, len = Math.hypot(tx, ty) || 1, up = tx < 0 ? -1 : 1;
    for (let v = top[i] + FINE; v < bottom[i]; v += 2 * FINE) {
      const j = v + k * (mid[w - 1] - mid[i]) - axis, px = bx + Math.round(x - Math.sin(a) * wave - up * j * ty / len), py = Math.floor(base + axis + y - tx * wave * view + up * j * tx / len);
      if (px >= 0 && px < W && py >= 0 && py < H && art[Math.floor(v) * w + i]) out[py * W + px] = art[Math.floor(v) * w + i];
    }
  }
  leg(0, start, -1);
}

/** 直立的圖（w × h，頭朝上）躺下來變成頭朝右（h × w） */
export function layDown(up: Uint32Array, w: number, h: number): Uint32Array {
  return up.map((_, n) => up[(h - 1 - n % h) * w + Math.floor(n / h)]);
}
/** 躺下的圖（h × w）站回來（w × h），寫進 out */
export function standUp(lying: Uint32Array, w: number, h: number, out: Uint32Array): void {
  for (let n = 0; n < lying.length; n++) out[(h - 1 - n % h) * w + Math.floor(n / h)] = lying[n];
}
