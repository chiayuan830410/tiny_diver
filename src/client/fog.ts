// 面鏡進水的畫面（規格 2「面鏡進水的畫面」）：從面鏡裡看出去，水面下是糊的、染成海水的藍；排水時水位往下退，鼻子吐出泡泡。
// 不用 ctx.filter = 'blur()'：iPhone 的 Safari 畫布不支援，手機上每一格算也太慢；縮小放大只是多貼幾次圖，一次比一次小。
import { FOG } from '../rules.js';
import { cv, ctx, view } from './view.js';

const small = FOG.cells.map(() => document.createElement('canvas').getContext('2d')!);
const WAVE_STEP = 12;   // 水面的線每隔幾個邏輯像素一個點
interface Bubble { x: number; y: number; r: number; v: number; ph: number }
let bubbles: Bubble[] = [], due = 0, level = 0, last = 0;   // due：還欠幾顆泡泡；level：畫面上的水位已經退了幾成

/** 一顆泡泡：邊緣亮、中間透，左上一點反光。先畫好一張，之後只貼圖：每一格現算漸層在手機上太慢 */
const ball = ((): HTMLCanvasElement => {
  const c = document.createElement('canvas'), g = c.getContext('2d')!; c.width = c.height = 64;
  const glow = (x: number, y: number, r: number, stops: [number, string][]): void => {
    const f = g.createRadialGradient(x, y, 0, x, y, r); for (const [at, col] of stops) f.addColorStop(at, col);
    g.fillStyle = f; g.fillRect(0, 0, 64, 64);
  };
  glow(32, 32, 31, [[0, 'rgba(170,225,250,0.05)'], [0.7, 'rgba(170,225,250,0.14)'], [0.9, 'rgba(205,242,255,0.6)'], [1, 'rgba(205,242,255,0)']]);
  glow(22, 20, 9, [[0, 'rgba(255,255,255,0.85)'], [1, 'rgba(255,255,255,0)']]);
  return c;
})();

function shrink(): HTMLCanvasElement {
  let from: HTMLCanvasElement = cv;
  for (const [i, c] of small.entries()) {   // 一半一半縮：一次縮太多，中間的點會被跳過，小魚和人會整個不見、一動就閃
    const w = Math.ceil(view.W / FOG.cells[i]), h = Math.ceil(view.H / FOG.cells[i]);
    if (c.canvas.width !== w || c.canvas.height !== h) { c.canvas.width = w; c.canvas.height = h; }
    c.drawImage(from, 0, 0, w, h);
    from = c.canvas;
  }
  return from;
}

/** 面鏡裡的水：水面以下糊掉、染藍，水面一條亮線 */
function drawWater(t: number): void {
  const { W, H } = view, img = shrink(), top = H * (level * 1.08 - 0.06);   // 頭尾多留一點：剛進水時看不到水面，排完時整條退出畫面
  const wave = (): void => { for (let x = 0; x <= W + WAVE_STEP; x += WAVE_STEP) ctx.lineTo(x, top + Math.sin(x / 90 + t * 3) * 6 + Math.sin(x / 37 - t * 4.1) * 3); };
  ctx.save();
  ctx.beginPath(); wave(); ctx.lineTo(W + WAVE_STEP, H); ctx.lineTo(0, H); ctx.closePath(); ctx.clip();
  const n = FOG.strips, sh = H / n, cell = img.height / n, amp = W * FOG.sway;
  for (let i = 0; i < n; i++) ctx.drawImage(img, 0, i * cell, img.width, cell, (Math.sin(t * 1.7 + i * 0.42) - 1) * amp, i * sh, W + amp * 2, sh + 1);   // 一條一條左右錯開：水在鏡片裡晃
  const tint = ctx.createLinearGradient(0, 0, 0, H); tint.addColorStop(0, FOG.tint[0]); tint.addColorStop(1, FOG.tint[1]);
  ctx.fillStyle = tint; ctx.fillRect(0, 0, W, H);
  ctx.restore();
  ctx.strokeStyle = FOG.surface; ctx.lineWidth = 3; ctx.beginPath(); wave(); ctx.stroke();
}

function blow(dt: number): void {
  const { W, H } = view;
  for (due += dt * FOG.bubbles; due >= 1; due--) {   // 小的多、大的少；從下面中間往兩邊散
    const big = Math.random() ** 2.5;
    bubbles.push({ x: W / 2 + (Math.random() + Math.random() - 1) * W * 0.42, y: H + 30, r: Math.min(W, H) * (0.008 + big * 0.06), v: H * (0.55 + Math.random() * 0.4 + big * 0.3), ph: Math.random() * 7 });
  }
}

function drawBubbles(t: number, dt: number): void {
  const { W, H } = view;
  bubbles = bubbles.filter(b => (b.y -= b.v * dt) > -b.r * 2);
  for (const b of bubbles) {
    const x = b.x + Math.sin(t * 5 + b.ph) * b.r * 0.5 + (b.x - W / 2) * (1 - b.y / H) * 0.25, sq = 1 + Math.sin(t * 9 + b.ph) * 0.1;   // 邊往上邊晃、邊散開，形狀一扁一圓
    ctx.drawImage(ball, x - b.r * sq, b.y - b.r / sq, b.r * 2 * sq, b.r * 2 / sq);
  }
}

/** 面鏡的框：一圈黑，下面中間是鼻子。直放的螢幕太窄，照著畫會拉成長條、不像面鏡：當成面鏡比螢幕寬，兩邊在畫面外，只露出上下緣和鼻子 */
function drawFrame(): void {
  const { W, H } = view, tall = H > W, X = tall ? -W * 0.55 : 0, Y = tall ? -W * 0.02 : 0, w = W - X * 2, m = tall ? W * 1.26 : H;
  const r = m * (tall ? 0.5 : 0.2), M = W / 2;
  for (const [edge, nose, dark] of [[0.035, 1, 0.35], [0.023, 0.93, 0.45], [0.01, 0.85, 0.9]]) {   // 三層疊起來：越靠外越黑，邊緣才不會像剪紙
    const k = m * edge, l = X + k, R = X + w - k, T = Y + k, D = H - k, nw = m * 0.2 * nose, nh = m * (tall ? 0.16 : 0.13) * nose;
    ctx.fillStyle = `rgba(6,14,24,${dark})`; ctx.beginPath(); ctx.rect(0, 0, W, H);
    ctx.moveTo(l + r, T); ctx.lineTo(R - r, T); ctx.quadraticCurveTo(R, T, R, T + r); ctx.lineTo(R, D - r); ctx.quadraticCurveTo(R, D, R - r, D);
    ctx.lineTo(M + nw, D); ctx.bezierCurveTo(M + nw * 0.5, D, M + nw * 0.55, D - nh, M, D - nh); ctx.bezierCurveTo(M - nw * 0.55, D - nh, M - nw * 0.5, D, M - nw, D);
    ctx.lineTo(l + r, D); ctx.quadraticCurveTo(l, D, l, D - r); ctx.lineTo(l, T + r); ctx.quadraticCurveTo(l, T, l + r, T); ctx.closePath(); ctx.fill('evenodd');
  }
}

/** clear：排水排到幾成（0～1）；null＝面鏡沒有水，只把剩下的泡泡飄完 */
export function drawFog(clear: number | null, now: number): void {
  if (now - last > 1000) bubbles = [];   // 隔了一陣子沒畫（上一局留下的）
  const dt = Math.min(0.1, (now - last) / 1000), t = now / 1000; last = now;
  if (clear === null && !bubbles.length) { level = 0; return; }
  ctx.imageSmoothingEnabled = true;
  if (clear !== null) {
    level = clear > level ? Math.min(clear, level + dt / 2) : Math.max(clear, level - dt * 3);   // 房主一秒只傳幾次，直接照著畫水位會一格一格跳；一動水就很快灌回來
    drawWater(t); if (clear > 0) blow(dt);
  } else level = 0;
  drawBubbles(t, dt);
  if (clear !== null) drawFrame();
  ctx.imageSmoothingEnabled = false;
}
