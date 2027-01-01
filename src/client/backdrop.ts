// 把 seascape.ts 算好的海、礁石、沙地貼到畫面上（規格第 2 節「海、礁石、沙地怎麼畫」）。
// 不會動的部分切成小塊，每一塊只算一次、存成一張小圖；看得到的拼成一整張，每一格畫面貼上去，再加上會動的波浪和小點。
import { ART_CELL as C, SEA_ART, TILE_CELLS as T, TILE_KEEP } from '../rules.js';
import { ctx as screen } from './view.js';
import { cellHash, paintSea, paintGround, paintWaves, GROUND_COLORS, SEA_COLORS, WAVE, setPalette } from './seascape.js';
import { isBadai, isLavender, isNetCage, isShilang } from '../terrain.js';
import { drawFarField } from './lavender.js';
import { Swell } from './swell.js';
import { DriftSpeck, stepDrift } from './drift.js';

type Tile = HTMLCanvasElement | null;   // null：這一塊是空的
/** 一層背景：算一塊的函式、已經算好的小塊、把看得到的小塊拼好的一整張（sheet；at：拼的是哪個範圍） */
interface Layer { paint: (seed: number, night: boolean, ox: number, oy: number) => Tile; tiles: Map<string, Tile>; sheet: HTMLCanvasElement; at: string }

function toCanvas(rgba: Uint8ClampedArray, w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas'), x = c.getContext('2d')!, d = x.createImageData(w, h);
  c.width = w; c.height = h; d.data.set(rgba); x.putImageData(d, 0, 0);
  return c;
}
const sea: Layer = {
  tiles: new Map(), sheet: document.createElement('canvas'), at: '', paint: (seed, night, ox, oy) => oy + T <= 0 ? null : toCanvas(paintSea(seed, night, ox, oy, T, T), T, T),
};
const ground: Layer = {
  tiles: new Map(), sheet: document.createElement('canvas'), at: '', paint: (seed, _night, ox, oy) => {
    const g = paintGround(seed, ox, oy, T, T);
    if (!g) return null;
    const px = new Uint8ClampedArray(T * T * 4);
    for (let i = 0; i < g.length; i++) if (g[i]) { const c = GROUND_COLORS[g[i]]; px[i * 4] = c[0]; px[i * 4 + 1] = c[1]; px[i * 4 + 2] = c[2]; px[i * 4 + 3] = 255; }
    return toCanvas(px, T, T);
  },
};
let dive = '', waves: HTMLCanvasElement;   // 這些小塊是哪一局的
/** 換了一局：種子或日夜不同，存著的都不能用了 */
function useDive(seed: number, night: boolean): void {
  const k = seed + (night ? 'n' : 'd');
  if (k === dive) return;
  dive = k; setPalette(isShilang(seed) ? 'shilang' : isNetCage(seed) ? 'netcage' : isLavender(seed) ? 'lavender' : isBadai(seed) ? 'badai' : 'plain'); for (const L of [sea, ground]) { L.tiles.clear(); L.at = ''; }
  waves = toCanvas(paintWaves(night), WAVE.w, WAVE.h);
}
function tile(L: Layer, seed: number, night: boolean, tx: number, ty: number): Tile {
  const k = tx + ',' + ty;
  let c = L.tiles.get(k);
  if (c === undefined) c = L.paint(seed, night, tx * T, ty * T); else L.tiles.delete(k);
  L.tiles.set(k, c);   // 重新放到最後面：最前面的就是最久沒用到的
  if (L.tiles.size > TILE_KEEP) L.tiles.delete(L.tiles.keys().next().value!);
  return c;
}
const layer = document.createElement('canvas'), ctx = layer.getContext('2d')!;   // 一格一個像素的畫布：先在上面拼好再一次放大，塊和塊之間才不會因為縮放露出縫

/** 把一層貼到 layer 上。鏡頭還在同一批小塊的範圍裡就直接用上次拼好的那一張，不用每一格畫面都重拼一百多塊 */
function drawLayer(L: Layer, seed: number, night: boolean, cx: number, cy: number): void {
  const x0 = Math.floor(cx / T), y0 = Math.floor(cy / T), nx = Math.ceil(layer.width / T) + 1, ny = Math.ceil(layer.height / T) + 1, at = [x0, y0, nx, ny].join();
  if (L.at !== at) {
    L.at = at; L.sheet.width = nx * T; L.sheet.height = ny * T;   // 設大小會順便清空
    const s = L.sheet.getContext('2d')!;
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const c = tile(L, seed, night, x0 + i, y0 + j); if (c) s.drawImage(c, i * T, j * T); }
  }
  ctx.drawImage(L.sheet, x0 * T - cx, y0 * T - cy);
}
/** 水面的波浪。有落水的波（swell）時，每一行跟著上下移：高的地方補上海水，低的地方挖掉海水、露出後面的天空 */
function drawSurface(cx: number, cy: number, night: boolean, t: number, swell: Swell | null): void {
  const w = layer.width, from = ((cx + Math.floor(t * SEA_ART.waveSpeed)) % WAVE.w + WAVE.w) % WAVE.w;   // 畫面最左邊是長條的第幾行
  ctx.fillStyle = `rgb(${SEA_COLORS[0].map(v => Math.round(v * (night ? SEA_ART.night : 1))).join()})`;
  for (let x = 0; x < w;) {
    const up = swell ? swell.up[x] : 0, sx = (from + x) % WAVE.w;
    let n = 1;
    while (x + n < w && sx + n < WAVE.w && (!swell || swell.up[x + n] === up)) n++;   // 一樣高的連在一起貼
    if (up > 0) ctx.fillRect(x, -up - cy, n, up); else if (up < 0) ctx.clearRect(x, -cy, n, -up);
    ctx.drawImage(waves, sx, 0, n, WAVE.h, x, -WAVE.top - up - cy, n, WAVE.h);
    x += n;
  }
}
/** 浮游生物的小點：每一格格子裡最多一點，上下飄 */
function drawSpecks(cx: number, cy: number, t: number, low: number): void {
  const { gap, small, big, sway } = SEA_ART.specks;
  for (const [size, p, a] of [[1, small, 0.33], [2, big, 0.2]]) {
    ctx.fillStyle = `rgba(255,255,255,${a})`;
    for (let i = Math.floor(cx / gap); i <= (cx + layer.width) / gap; i++) for (let j = Math.max(0, Math.floor(cy / gap) - 1); j <= (cy + layer.height) / gap + 1; j++) {
      const h = cellHash(i, j, 5 + size);
      if (h >= p) continue;
      const y = j * gap + Math.floor(cellHash(i, j, 27 + size) * 20) + Math.round(Math.sin(t + h / p * 6) * sway);
      if (y > 8 + low) ctx.fillRect(i * gap + Math.floor(cellHash(i, j, 16 + size) * 20) - cx, y - cy, size, size);   // 水面那幾格是波浪
    }
  }
}
let adrift: DriftSpeck[] = [];
/** 有海流的時候，小點跟著那個位置的水流走，流越快拖得越長（規格 2）。每一點原本多亮跟 drawSpecks 一樣 */
function drawDrift(seed: number, u: number, cx: number, cy: number, t: number, dt: number, low: number): void {
  adrift = stepDrift(adrift, seed, u, cx, cy, layer.width, layer.height, dt);
  ctx.fillStyle = '#fff';
  for (const p of adrift) {
    const len = Math.max(p.size, Math.round(Math.abs(p.v) * SEA_ART.drift.streak / C)), y = Math.round(p.y + Math.sin(t + p.age0) * SEA_ART.specks.sway);
    if (y <= 8 + low) continue;   // 水面那幾格是波浪
    ctx.globalAlpha = SEA_ART.drift.alpha[p.size > 1 ? 1 : 0] * Math.min(1, p.age / SEA_ART.drift.fade, (p.life - p.age) / SEA_ART.drift.fade);
    ctx.fillRect(Math.round(p.x) - (u > 0 ? len : 0) - cx, y - cy, len, p.size);
  }
  ctx.globalAlpha = 1;
}
/** 畫海、礁石、沙地。(camX, camY)：鏡頭（像素）；W、H：畫面大小（像素）；swell：落水的波；u：這一局的海流 */
export function drawBackdrop(seed: number, night: boolean, camX: number, camY: number, W: number, H: number, t: number, dt: number, swell: Swell | null, u: number): void {
  useDive(seed, night);
  const cx = Math.floor(camX / C), cy = Math.floor(camY / C), w = Math.ceil(W / C) + 1, h = Math.ceil(H / C) + 1;
  if (layer.width !== w || layer.height !== h) { layer.width = w; layer.height = h; }
  ctx.clearRect(0, 0, w, h);
  drawLayer(sea, seed, night, cx, cy);
  if (cy < WAVE.h + (swell?.low ?? 0)) drawSurface(cx, cy, night, t, swell);
  if (u) drawDrift(seed, u, cx, cy, t, dt, swell?.low ?? 0); else { adrift = []; drawSpecks(cx, cy, t, swell?.low ?? 0); }
  if (isLavender(seed)) drawFarField(ctx, cx, cy, w);   // 在礁石和石塊後面、海的前面
  drawLayer(ground, seed, night, cx, cy);
  screen.imageSmoothingEnabled = false;
  screen.drawImage(layer, cx * C - camX, cy * C - camY, w * C, h * C);
  ahead(seed, night, Math.floor(cx / T) - 1, Math.floor((cx + w) / T) + 2, Math.floor(cy / T) - 1, Math.floor((cy + h) / T) + 2);
}
/** 先算好快要進畫面的：看得到的範圍往外一圈，每一格畫面最多算一塊，才不會在鏡頭移動時突然頓一下 */
function ahead(seed: number, night: boolean, x0: number, x1: number, y0: number, y1: number): void {
  for (const L of [ground, sea]) for (let i = x0; i <= x1; i++) for (let j = y0; j <= y1; j++) if (!L.tiles.has(i + ',' + j)) { tile(L, seed, night, i, j); return; }
}
