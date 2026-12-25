// 把用字串畫的圖轉成小畫布（左右各一張）。畫布是「一格一個像素」的大小，畫到畫面上時再放大（生物、潛水員是 ART_CELL 倍），不存放大後的圖：大翅鯨放大後一張要兩百萬個像素。
import { SPECIES } from '../species.js';
import { COLORS } from '../rules.js';
import { DIVER_ART as D } from './diverart.js';

/** w、h：幾格；r、l：朝右、朝左的圖 */
export interface Sprite { w: number; h: number; r: HTMLCanvasElement; l: HTMLCanvasElement }

const rgba = (hex: string): [number, number, number, number] => {
  const h = hex.length < 6 ? '#' + [...hex.slice(1)].map(c => c + c).join('') : hex;
  return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16), h.length > 7 ? parseInt(h.slice(7, 9), 16) : 255];
};
export function sprite(rows: readonly string[], pal: Readonly<Record<string, string>>): Sprite {
  const w = Math.max(...rows.map(r => r.length)), h = rows.length, colors = new Map(Object.entries(pal).map(([k, v]) => [k, rgba(v)]));
  const make = (flip: boolean): HTMLCanvasElement => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const x = c.getContext('2d')!, img = x.createImageData(w, h);   // 一次寫整張：大圖一格一格 fillRect 太慢
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const col = colors.get(row[i]); if (col) img.data.set(col, (j * w + (flip ? w - 1 - i : i)) * 4); } });
    x.putImageData(img, 0, 0);
    return c;
  };
  return { w, h, r: make(false), l: make(true) };
}

/* ---------- 生物：用到才做（200 種 392 個樣子，一局只會遇到一部分） ---------- */
const made = new Map<number, Sprite[]>();
/** 這一種的這個樣子的圖。回傳的陣列：第 0 張是平常的那一格，後面是游泳時輪流換上的（有的才有，海龜） */
export function lookSprites(sp: number, look: number): Sprite[] {
  const key = sp * 64 + look; let s = made.get(key);
  if (!s) { const L = SPECIES[sp].looks[look] ?? SPECIES[sp].looks[0]; made.set(key, s = [sprite(L.rows, L.pal), ...(L.swim ?? []).map(f => sprite(f.rows, L.pal))]); }
  return s;
}

/* ---------- 潛水員和教練 ---------- */
const shade = (hex: string, f: number) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.substr(i, 2), 16) * f).toString(16).padStart(2, '0')).join('');
/** 一個人的全部姿勢：swim 游泳兩格、wave 站著揮手（在岸上、船上等）、ready 準備下水 */
export interface Person { swim: [Sprite, Sprite]; wave: Sprite; ready: Sprite }
const person = (pal: Record<string, string>, coach: boolean): Person => {
  const swim = coach ? D.coachSwim : D.swim;
  return { swim: [sprite(swim[0], pal), sprite(swim[1], pal)], wave: sprite(coach ? D.wave.coachRows : D.wave.rows, pal), ready: sprite(coach ? D.ready.coachRows : D.ready.rows, pal) };
};
/** 防寒衣照玩家的顏色：亮面是那個顏色，陰影是它的六成亮 */
export const DIVERS: Person[] = COLORS.map(c => person({ ...D.pal, [D.suit[0]]: c, [D.suit[1]]: shade(c, 0.6) }, false));
export const COACH: Person = person({ ...D.pal, ...D.coachPal }, true);
export const CROWN = sprite(D.crown.rows, D.crown.pal);
export const BUBBLES = sprite(D.bubbles.rows, D.pal);
/** 疊在游泳的圖上的東西放在哪（左上角相對身體左上角的格數）；站著時皇冠的位置跟著姿勢 */
export const AT = { crown: D.crown.at, crownWave: D.wave.crownAt, crownReady: D.ready.crownAt, bubbles: D.bubbles.at, bubblesCrown: D.bubbles.atCrown };
/** 硨磲貝闔起來的樣子（還沒照新的畫風重畫；一格的大小跟生物的圖一樣） */
export const CLAM_SHUT = sprite(['..........', '..........', '.sssssss..', 'sssssssss.', '.sssssss..', '..sssss...'], { s: '#cfc8b8' });
