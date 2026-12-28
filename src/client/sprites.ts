// 把用字串畫的圖轉成小畫布（左右各一張）。畫布是「一格一個像素」的大小，畫到畫面上時再放大（生物、潛水員是 ART_CELL 倍），不存放大後的圖：大翅鯨放大後一張要兩百萬個像素。
import { SPECIES, Undulate, Swimming } from '../species.js';
import { COLORS, WADE_ART, SEA_ART } from '../rules.js';
import { SEA_COLORS } from './seascape.js';
import { DIVER_ART as D } from './diverart.js';
import { BOAT_ART } from './boatart.js';
import { cocoonRows, cocoonPal } from './cocoon.js';
import { trunkOf, rollArt, Trunk } from './roll.js';
import { limpOf, padOf, bendArt, roundSize, roundArt, layDown, standUp, Limp } from './undulate.js';
import { Bend } from '../sim/turn.js';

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

const cocoons = new Map<string, Sprite>();
/** 這一種的這個樣子睡覺時的黏液繭（每一邊比魚的圖多 COCOON_ART.gap 格） */
export function cocoonSprite(sp: number, look: number): Sprite {
  const key = sp + ',' + look; let s = cocoons.get(key);
  if (!s) cocoons.set(key, s = sprite(cocoonRows(SPECIES[sp].looks[look].rows), cocoonPal()));
  return s;
}

/** 圖的顏色，朝右，一格一個數字（0 是透明） */
const artOf = (s: Sprite): Uint32Array => new Uint32Array(s.r.getContext('2d')!.getImageData(0, 0, s.w, s.h).data.buffer);
/** 會翻身的圖：原圖的顏色、哪裡是軀幹，和一張重複使用的畫布（一隻兩百萬像素的鯨魚，不為每個角度各留一張） */
interface Rolling { art: Uint32Array; trunk: Trunk; img: ImageData; canvas: HTMLCanvasElement }
const rolling = new Map<Sprite, Rolling>();
/** 沿身體長軸翻了 φ 度的樣子（cos：cos φ）。回傳的畫布下一次呼叫就會被改掉，要馬上畫 */
export function rolled(s: Sprite, cos: number, dir: number, flatTail: boolean): HTMLCanvasElement {
  const { w, h } = s; let R = rolling.get(s);
  if (!R) {
    const art = artOf(s), canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    rolling.set(s, R = { art, trunk: trunkOf(art, w, h, flatTail), img: new ImageData(w, h), canvas });
  }
  rollArt(R.art, w, h, R.trunk, cos, dir < 0, new Uint32Array(R.img.data.buffer));
  R.canvas.getContext('2d')!.putImageData(R.img, 0, 0);
  return R.canvas;
}

/** 會扭的圖，和重複使用的左右兩張畫布。buf：躺著算好的樣子（直立的才有，要站回來） */
interface Bending { limp: Limp; buf?: Uint32Array; img: ImageData; out: Sprite }
const bending = new Map<Sprite, Bending>();
/** 身體扭起來的樣子（cycles：扭了幾個波；k：扭多少）。比原圖大一圈，中心一樣。回傳的圖下一次呼叫就會被改掉，要馬上畫 */
export function undulated(s: Sprite, U: Undulate, cycles: number, k: number): Sprite {
  const upright = 'every' in U, long = upright ? s.h : s.w, thin = upright ? s.w : s.h; let B = bending.get(s);
  if (!B) {
    const pad = 2 * padOf(U, long, thin), w = upright ? s.w + pad : s.w, h = upright ? s.h : s.h + pad, art = artOf(s), canvas = (): HTMLCanvasElement => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    bending.set(s, B = { limp: limpOf(upright ? layDown(art, s.w, s.h) : art, long, thin, 'stride' in U && !U.straight), buf: upright ? new Uint32Array(w * h) : undefined, img: new ImageData(w, h), out: { w, h, r: canvas(), l: canvas() } });
  }
  const { w, h } = B.out, px = new Uint32Array(B.img.data.buffer);
  bendArt(B.limp, long, thin, U, cycles, k, B.buf ?? px);
  if (B.buf) standUp(B.buf, w, h, px);
  B.out.r.getContext('2d')!.putImageData(B.img, 0, 0);
  for (let i = 0; i < px.length; i += w) px.subarray(i, i + w).reverse();   // 朝左的：每一橫排左右反過來
  B.out.l.getContext('2d')!.putImageData(B.img, 0, 0);
  return B.out;
}

/** 會彎過來掉頭的圖，和重複使用的畫布。bx：彎的地方在第幾直排（朝左的時候從右邊數） */
interface Round { limp: Limp; bx: number; img: ImageData; canvas: HTMLCanvasElement }
const rounds = new Map<Sprite, Round>();
/** 掉頭時彎著的樣子。f：翻面之後朝哪邊。回傳的畫布下一次呼叫就會被改掉，要馬上畫；at：彎的地方（Bend 的 x、y）在畫布的第幾格 */
export function rounded(s: Sprite, U: Swimming, cycles: number, k: number, b: Bend, f: number): { img: HTMLCanvasElement; at: [number, number] } {
  let R = rounds.get(s);
  if (!R) {
    const { w, h, bx } = roundSize(s.w, s.h, U), canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    rounds.set(s, R = { limp: limpOf(artOf(s), s.w, s.h, !U.straight), bx, img: new ImageData(w, h), canvas });
  }
  const { width: w, height: h } = R.canvas, px = new Uint32Array(R.img.data.buffer);
  roundArt(R.limp, s.w, s.h, U, cycles, k, b, px, w, R.bx);
  if (f > 0) for (let i = 0; i < px.length; i += w) px.subarray(i, i + w).reverse();   // 原本朝左的
  R.canvas.getContext('2d')!.putImageData(R.img, 0, 0);
  return { img: R.canvas, at: [f > 0 ? w - 1 - R.bx : R.bx + 1, h / 2] };
}

/* ---------- 潛水員和教練 ---------- */
export const shade = (hex: string, f: number) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.substr(i, 2), 16) * f).toString(16).padStart(2, '0')).join('');
export type SwapPose = keyof typeof D.swap;
/** 每一個換氣瓶的姿勢各做一份 */
const perSwap = <T>(f: (k: SwapPose) => T): Record<SwapPose, T> => ({ grip: f('grip'), back: f('back'), hold: f('hold'), down: f('down') });
/** 一個人的全部姿勢：swim 游泳兩格、wave 站著揮手（在船上等）、ready 準備下水（從船上跨出去）；岸潛的（穿防滑鞋）：waveCarry 拿著蛙鞋揮手、walk 拿著蛙鞋走路四格、don 站著穿蛙鞋兩格；船潛結算的：swap 換氣瓶（沒背氣瓶）、waveFull 背著滿的氣瓶揮手 */
export interface Person { swim: [Sprite, Sprite]; wave: Sprite; ready: Sprite; waveCarry: Sprite; walk: Sprite[]; don: Sprite[]; swap: Record<SwapPose, Sprite>; waveFull: Sprite }
const person = (pal: Record<string, string>, coach: boolean): Person => {
  const swim = coach ? D.coachSwim : D.swim, of = (p: { rows: readonly string[]; coachRows: readonly string[] }): Sprite => sprite(coach ? p.coachRows : p.rows, pal);
  return { swim: [sprite(swim[0], pal), sprite(swim[1], pal)], wave: of(D.wave), ready: of(D.ready), waveCarry: of(D.waveCarry), walk: D.walk.map(of), don: D.don.map(of), swap: perSwap(k => of(D.swap[k])), waveFull: of(D.waveFull) };
};
const wet = document.createElement('canvas');
/** 站在水裡的人：第 line 列以下蓋上一層海水的顏色，水面那一格是亮的。回傳的畫布下一次呼叫就會被改掉，要馬上畫 */
export function waded(img: HTMLCanvasElement, line: number, night: boolean): HTMLCanvasElement {
  wet.width = img.width; wet.height = img.height;   // 設大小會順便清空
  const x = wet.getContext('2d')!, sea = SEA_COLORS[0].map(v => Math.round(v * (night ? SEA_ART.night : 1)));
  x.drawImage(img, 0, 0); x.globalCompositeOperation = 'source-atop';
  x.fillStyle = `rgba(${sea.join()},${WADE_ART.sea})`; x.fillRect(0, line, wet.width, wet.height - line);
  x.fillStyle = WADE_ART.line; x.fillRect(0, line, wet.width, 1);
  return wet;
}
/** 防寒衣照玩家的顏色：亮面是那個顏色，陰影是它的六成亮 */
export const DIVERS: Person[] = COLORS.map(c => person({ ...D.pal, [D.suit[0]]: c, [D.suit[1]]: shade(c, 0.6) }, false));
export const COACH: Person = person({ ...D.pal, ...D.coachPal }, true);
/** 換氣瓶時拿在手上、背在背上的氣瓶：用完的、滿的 */
export const TANK = { used: sprite(D.tank.used, D.pal), full: sprite(D.tank.full, D.pal) };
export const CROWN = sprite(D.crown.rows, D.crown.pal);
export const BUBBLES = sprite(D.bubbles.rows, D.pal);
/** 疊在游泳的圖上的東西放在哪（左上角相對身體左上角的格數）；站著時皇冠的位置跟著姿勢 */
export const AT = { crown: D.crown.at, crownWave: D.wave.crownAt, crownReady: D.ready.crownAt, crownSwap: perSwap((k): readonly number[] => D.swap[k].crownAt), bubbles: D.bubbles.at, bubblesCrown: D.bubbles.atCrown };
/** 硨磲貝闔起來的樣子（還沒照新的畫風重畫；一格的大小跟生物的圖一樣） */
export const CLAM_SHUT = sprite(['..........', '..........', '.sssssss..', 'sssssssss.', '.sssssss..', '..sssss...'], { s: '#cfc8b8' });

/** 船潛的潛水船：back 畫在人後面、front 畫在人前面。原圖船頭朝左（r），l 是船頭朝右 */
export const BOAT = { back: sprite(BOAT_ART.back, BOAT_ART.pal), front: sprite(BOAT_ART.front, BOAT_ART.pal) };
{
  const { at: [x, y], rows } = BOAT_ART.name, name = sprite(rows, BOAT_ART.pal);   // 船名另外寫上去：朝右的那張整張左右相反，字才不會反過來
  BOAT.front.r.getContext('2d')!.drawImage(name.r, x, y);
  BOAT.front.l.getContext('2d')!.drawImage(name.r, BOAT.front.w - x - name.w, y);
}
