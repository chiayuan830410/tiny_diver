// 面鏡進水的畫面（規格 2「面鏡進水的畫面」）：把畫好的一格縮得很小再放大貼回來，再蓋一層白霧。
// 不用 ctx.filter = 'blur()'：iPhone 的 Safari 畫布不支援，手機上每一格算也太慢；縮小放大只是多貼幾次圖，一次比一次小。
import { FOG } from '../rules.js';
import { cv, ctx, view } from './view.js';

const small = FOG.cells.map(() => document.createElement('canvas').getContext('2d')!);

export function drawFog(): void {
  const { W, H } = view;
  let from: HTMLCanvasElement = cv;
  for (const [i, c] of small.entries()) {   // 一半一半縮：一次縮太多，中間的點會被跳過，小魚和人會整個不見、一動就閃
    const w = Math.ceil(W / FOG.cells[i]), h = Math.ceil(H / FOG.cells[i]);
    if (c.canvas.width !== w || c.canvas.height !== h) { c.canvas.width = w; c.canvas.height = h; }
    c.drawImage(from, 0, 0, w, h);
    from = c.canvas;
  }
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(from, 0, 0, W, H);
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = FOG.veil; ctx.fillRect(0, 0, W, H);
}
