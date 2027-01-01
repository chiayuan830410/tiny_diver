// 小琉球箱網：廢棄的圓形箱網（立著的、歪倒的、拆散的）、沙地上的獨立礁（照 3 像素一格畫；珊瑚和礁石在 reefart.ts，實心範圍在 terrain.ts）
import { ART_CELL as C, CELL, OLD_PX as T } from '../rules.js';
import { feature, landmark, Landmark, LM_SOLID, ZONE } from '../terrain.js';
import { S } from './state.js';
import { cellHash as H, noise, rgb, blend } from './seascape.js';
import { RGB, Sprite, P, pal, ROCKS, CO, CK, pick, stag, brain, soft, fan, table, tubes, rubble, pipe, rock, anyCoral, sprite, SMALL, growth, liveAnemone } from './reefart.js';

const PIPE = pal('#93a3a6', '#64767d', '#435460', '#2b3947'), FAR_PIPE = PIPE.map(c => blend(c, rgb('#1b5f9c'), 0.45));
const BLOCK = pal('#c9c8bc', '#a09f9a', '#82828a', '#5e606e'), NET = rgb('#b9cbb0'), FAR_NET = rgb('#6f9fb4'), ROPE = pal('#d8cda6', '#a3966f');
const t = T / C;
type Pt = [number, number];
/** 一圈浮框從側面看：a 是角度（0 右、π/2 靠我們這邊），tilt 是歪多少 */
interface Ring { x: number; y: number; rx: number; ry: number; tilt: number }
const on = (r: Ring, a: number, k = 1): Pt => { const u = Math.cos(a) * r.rx * k, v = Math.sin(a) * r.ry * k; return [r.x + u * Math.cos(r.tilt) - v * Math.sin(r.tilt), r.y + u * Math.sin(r.tilt) + v * Math.cos(r.tilt)]; };
/** 浮框的一段：內外兩條管子，中間一格一格的夾具，管子上長了東西 */
function ring(r: Ring, a0: number, a1: number, p: RGB[], near: boolean, s: number): void {
  const n = Math.max(6, Math.ceil(Math.abs(a1 - a0) * 14)), arc = (k: number): [number, number, number][] => Array.from({ length: n + 1 }, (_, i) => { const [x, y] = on(r, a0 + (a1 - a0) * i / n, k); return [x, y, near ? 3.4 : 2.6]; });
  pipe(arc(0.91), p);
  for (let i = 1; i < n; i += 3) { const a = a0 + (a1 - a0) * i / n, [x0, y0] = on(r, a, 0.9), [x1, y1] = on(r, a, 1.02); pipe([[x0, y0, 2.2], [x1, y1 - 1, 2.2]], p); }
  pipe(arc(1), p);
  for (let i = 0; i <= n * 2; i++) {   // 附著的藻、海綿、軟珊瑚
    const [x, y] = on(r, a0 + (a1 - a0) * i / (n * 2)), h = H(i, s, 41), far = (q: RGB[]): RGB[] => near ? q : q.map(c => blend(c, rgb('#1b5f9c'), 0.4));
    if (h < 0.1) soft(x, y - 1, (near ? 6 : 4) + h * 30, far(pick(i + s, SMALL)), h < 0.04 ? Math.PI / 2 : -Math.PI / 2); else if (h < 0.15) brain(x, y - 1, near ? 5 : 3, far(pick(i + s, CK))); else if (h < 0.18 && near) tubes(x, y, 9, pick(i + s, SMALL), 2);
    else if (h < 0.34) { const q = far(CO.green), n = 4 + Math.round(H(i, s, 53) * 7); for (let j = -3; j <= 3; j += 2) for (let v = 0; v < n - Math.abs(j); v++) P(x + j + Math.sin(v * 0.6 + j), y + 2 + v, q[v < 2 ? 1 : 2]); }   // 垂下來的藻
    else if (h < 0.85) for (let j = -3; j <= 3; j++) P(x + j, y - 2 - Math.round(H(i, j, 42)), far(CO.tan)[j & 1 ? 1 : 2]);
  }
}
/** 破網：在上下兩圈之間掛著。left：這個角度還剩多少（0 沒有了、1 整片），下緣破破的 */
function net(top: Ring, low: Ring, a0: number, a1: number, c: RGB, alpha: number, left: (u: number) => number, s: number): void {
  const n = Math.ceil(Math.abs(a1 - a0) * top.rx), gap = 7;
  for (let i = 0; i <= n; i++) {
    const u = i / n, a = a0 + (a1 - a0) * u, [x0, y0] = on(top, a), [x1, y1] = on(low, a), len = (y1 - y0) * Math.min(1, left(u) + (noise(i, s, 11, 43) - 0.5) * 0.28);
    for (let j = 0; j < len; j++) {
      if (((i + j) % gap && (i - j + 7000) % gap) || noise(i, j, 17, 44 + s) > 0.77) continue;   // 不在網線上，或破洞
      const k = j / (y1 - y0), x = x0 + (x1 - x0) * k + Math.sin(k * 3.1) * Math.sin(i * 0.05 + s) * 3;
      P(x, y0 + j, c, alpha);
    }
  }
}
function rope(a: Pt, b: Pt, sag: number): void { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.3); for (let i = 0; i <= n; i++) { const u = i / n, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u + Math.sin(u * Math.PI) * sag; P(x, y, ROPE[i % 5 < 3 ? 0 : 1]); P(x, y + 1, ROPE[1]); } }
/** 綁箱網的水泥塊 */
function block(x: number, y: number, w: number, h: number, s: number): void {
  for (let i = 0; i < w; i++) for (let j = -3; j < h; j++) { const n = noise(x + i, y - j, 6, 45 + s); if (Math.min(i, w - 1 - i) + (h - 1 - j) < 2) continue; P(x + i, y - j, i > w - 4 || j < 1 ? BLOCK[3] : j > h - 3 || i < 2 ? BLOCK[0] : BLOCK[n > 0.62 ? 2 : 1]); }
  pipe([[x + w / 2 - 4, y - h + 1, 1.6], [x + w / 2 - 3, y - h - 5, 1.6], [x + w / 2 + 3, y - h - 5, 1.6], [x + w / 2 + 4, y - h + 1, 1.6]], PIPE);
  soft(x + w * 0.25, y - h + 2, 7, pick(s, SMALL)); brain(x + w * 0.8, y - h + 2, 4, pick(s + 3, CK));
}
/** 掉在沙上的一堆網 */
function heap(x: number, y: number, hw: number, hh: number, s: number): void {
  for (let i = -Math.round(hw) - 5; i <= hw + 5; i++) { const q = hh * Math.sqrt(Math.max(0, 1 - (i / (hw + 6)) ** 4)) * (0.96 + noise(i, s, 7, 46) * 0.2); for (let j = -2; j < q; j++) { const m = (i + j * 2 + Math.round(noise(i, j, 9, 47) * 9) + 900) % 6; P(x + i, y - j, m === 0 ? NET : j > q - 2 ? rgb('#9db39c') : m < 3 ? rgb('#5f7f7c') : rgb('#456468')); } }
}
const HALF = Math.PI;
/** 立著的箱網：上下兩圈浮框、一根一根的直柱、剩下的破網。前半圈畫在人前面，像游進框裡 */
function cage(L: Landmark, front: boolean): Sprite {
  const x = Math.round(L.x / C), y = Math.round(L.y / C), w = L.w / C, cx = x + w / 2, s = L.z * 13 + (S.seed & 255), up: Ring = { x: cx, y: y - 64 * t, rx: 68 * t, ry: 9 * t, tilt: 0.03 }, low: Ring = { x: cx, y: y + 6 * t, rx: 68 * t, ry: 6 * t, tilt: 0 };   // 地上那一圈整圈躺在沙上：後半圈貼著沙地的邊，前半圈在靠我們這邊的沙面上
  const post = (a: number, p: RGB[], r: number, cut = 1): void => { const [x0, y0] = on(up, a), [x1, y1] = on(low, a); pipe([[x1, y1, r], [x1 + (x0 - x1) * cut, y1 + (y0 - y1) * cut, r]], p); if (cut < 1) soft(x1 + (x0 - x1) * cut, y1 + (y0 - y1) * cut, 7, pick(s, SMALL)); };
  const box = [x - 30, y - 64 * t - 50, w + 60, 64 * t + 90] as const;
  return !front ? sprite(...box, () => {
    net(up, low, HALF * 1.04, HALF * 1.96, FAR_NET, 0.55, u => u < 0.3 ? 0.95 : u < 0.55 ? 0.35 : u < 0.8 ? 0.75 : 0.15, s);
    for (const k of [1.16, 1.34, 1.5, 1.66, 1.84]) post(HALF * k, FAR_PIPE, 2, k === 1.5 ? 0.55 : 1);
    ring(low, HALF, HALF * 2, FAR_PIPE, false, s + 1); ring(up, HALF, HALF * 2, FAR_PIPE, false, s);
    LM_SOLID.cage.forEach((b, i) => { block(x + Math.round(b[0] / C), y, Math.round((b[2] - b[0]) / C), Math.round(-b[1] / C), s + i); rope([x + (b[0] + b[2]) / 2 / C, y - 15 * t + 4], on(up, i ? 0.15 : HALF - 0.15), 9); });
    rubble(cx, y + 9, 40, ROCKS.warm); stag(cx - 22, y + 10, 15, CO.blue); brain(cx + 14, y + 12, 9, CO.green); fan(cx + 40, y + 8, 14, CO.red);
  }) : sprite(...box, () => {
    for (const k of [0, 0.2, 0.42, 0.63, 0.82, 1]) post(HALF * k, PIPE, 2.6, k === 0.42 ? 0.4 : 1);
    net(up, low, 0.02, HALF * 0.98, NET, 0.5, u => u < 0.16 ? 0.9 : u < 0.28 ? 0.45 : u > 0.86 ? 0.7 : u > 0.5 && u < 0.62 ? 0.3 : 0.07, s + 2);
    ring(up, 0, HALF, PIPE, true, s + 3);
    ring(low, 0, HALF, PIPE, true, s + 4);
    rope(on(up, HALF * 0.56), [on(up, HALF * 0.56)[0] + 7, y - 66], 0); rope(on(up, HALF * 0.3), [on(up, HALF * 0.3)[0] - 4, y - 84], 0);
  });
}
/** 歪倒的箱網：一邊陷進沙裡、一邊還撐著，網掉在沙上堆成一堆 */
function tilted(L: Landmark, front: boolean): Sprite {
  const x = Math.round(L.x / C), y = Math.round(L.y / C), w = L.w / C, cx = x + w / 2, s = L.z * 17 + (S.seed & 255), up: Ring = { x: cx - 4, y: y - 33 * t, rx: 74 * t, ry: 12 * t, tilt: -0.4 }, low: Ring = { x: cx, y: y + 6 * t, rx: 70 * t, ry: 6 * t, tilt: 0 };
  const box = [x - 40, y - 80 * t, w + 80, 80 * t + 26] as const, pile = LM_SOLID.tilt[1];
  const post = (a: number, p: RGB[], r: number): void => pipe([[...on(low, a), r], [...on(up, a), r]], p);
  return !front ? sprite(...box, () => {
    net(up, low, HALF * 1.45, HALF * 1.98, FAR_NET, 0.55, u => u > 0.45 ? 0.9 : 0.5, s);
    for (const k of [1.55, 1.72, 1.9]) post(HALF * k, FAR_PIPE, 2);
    ring(low, HALF, HALF * 2, FAR_PIPE, false, s); ring(up, HALF * 1.02, HALF * 2, FAR_PIPE, false, s + 1);
    const b = LM_SOLID.tilt[0]; block(x + Math.round(b[0] / C), y, Math.round((b[2] - b[0]) / C), Math.round(-b[1] / C), s);
    const hx = x + (pile[0] + pile[2]) / 2 / C, hw = (pile[2] - pile[0]) / 2 / C, hh = -pile[1] / C; heap(hx, y, hw, hh, s);
    soft(hx - 9, y - hh + 2, 8, CO.orange); soft(hx + 12, y - hh + 5, 7, CO.purple); fan(cx - 20, y + 2, 15, CO.purple); brain(cx + 10, y + 2, 9, CO.orange); rubble(cx - 30, y + 1, 30, ROCKS.warm);
  }) : sprite(...box, () => {
    for (const k of [0, 0.16, 0.34]) post(HALF * k, PIPE, 2.6);
    net(up, low, 0.02, HALF * 0.5, NET, 0.5, u => u < 0.2 ? 0.85 : u < 0.55 ? 0.3 : 0.12, s + 2);
    ring(up, 0, HALF * 0.97, PIPE, true, s + 3); ring(low, 0, HALF * 0.3, PIPE, true, s + 4);
    for (let q = 0; q < 3; q++) rubble(on(up, HALF * 0.97)[0] - 6 + q * 9, y + 2, 12, ROCKS.warm);
  });
}
/** 沙地上的獨立礁：一層一層的大礁石，平台上長滿珊瑚，兩側伸出大海扇 */
function bommie(L: Landmark): Sprite {
  const x = Math.round(L.x / C), y = Math.round(L.y / C), w = Math.round(L.w / C), s = L.z * 37 + (S.seed & 1023), boxes = LM_SOLID.bommie.map(b => [x + b[0] / C, y + b[1] / C, x + b[2] / C, y + b[3] / C]);
  const top = (q: number): number => Math.min(y, ...boxes.filter(b => q >= b[0] && q <= b[2]).map(b => b[1]));
  return sprite(x - 40, y - 150, w + 80, 175, () => {
    rock((a, b) => boxes.some(q => a >= q[0] - 1 && a < q[2] + 1 && b >= q[1] - 1 && b < (q[3] === y ? y + 4 : q[3] + 1)), ROCKS.warm);
    for (let k = 0; k < 14; k++) {
      const q = x + 8 + (k + H(k, s, 48) * 0.7) * (w - 16) / 14, v = top(q);
      anyCoral(q, v + 3, 0.4 + H(k, s, 49) * 0.45, k + s);
    }
    for (const [u, v, a, c] of [[16, 24, -2.6, CO.red], [88, 22, -0.5, CO.orange], [28, 38, -2.3, CO.purple], [74, 38, -0.8, CO.red]] as const) fan(x + u * t, y - v * t, 17, c, a);   // 獨立礁兩側的大海扇
    for (let k = 0; k < 16; k++) { const q = x + 14 + H(k, s, 51) * (w - 28), v = y - 5 - H(k, s, 52) * (y - top(q) - 12); if (v < top(q) + 8) continue; if (k % 4 === 0) fan(q, v, 9, pick(k, [CO.red, CO.orange, CO.purple]), k % 8 ? -0.6 : -2.5); else if (k % 4 === 1) brain(q, v, 6, pick(k + s, CK)); else soft(q, v, 7, pick(k + s, SMALL), k % 2 ? -0.7 : -2.4); }
    table(x + 4, y + 2, 20, 10, CO.teal); stag(x + w - 4, y + 2, 18, CO.yellow);
  });
}

/** 拆散的箱網：斷成幾段的管子、一堆網、水泥塊，散在沙上 */
function scrap(L: Landmark): Sprite {
  const x = Math.round(L.x / C), y = Math.round(L.y / C), s = L.z * 19 + (S.seed & 255), at = (u: number, v: number): Pt => [x + u * t, y - v * t];
  return sprite(x - 40, y - 34 * t, L.w / C + 80, 34 * t + 34, () => {
    const bar = (a: Pt, b: Pt, p: RGB[], r: number): void => { pipe([[...a, r], [...b, r]], p); for (let k = 0; k < 7; k++) { const u = (k + H(k, s, 54)) / 7, q = a[0] + (b[0] - a[0]) * u, v = a[1] + (b[1] - a[1]) * u; if (k % 3 === 0) soft(q, v, 6, pick(k + s, SMALL)); else if (k % 3 === 1) brain(q, v, 4, pick(k + s, CK)); } };
    bar(at(28, -1), at(84, 21), FAR_PIPE, 2.6); ring({ x: x + 84 * t, y: y + 4 * t, rx: 52 * t, ry: 5 * t, tilt: 0.02 }, HALF * 1.05, HALF * 1.8, FAR_PIPE, false, s);
    LM_SOLID.scrap.forEach((b, i) => { if (i !== 1) block(x + Math.round(b[0] / C), y, Math.round((b[2] - b[0]) / C), Math.round(-b[1] / C), s + i); else heap(x + (b[0] + b[2]) / 2 / C, y, (b[2] - b[0]) / 2 / C, -b[1] / C, s); });
    rope(at(13, 13), at(60, -3), 6); bar(at(96, -5), at(146, 3), PIPE, 3.2); bar(at(20, -6), at(62, -4), PIPE, 3.2); bar(at(104, -2), at(122, 24), PIPE, 3);
    fan(x + 48 * t, y + 4, 14, CO.purple); brain(x + 110 * t, y + 8, 8, CO.orange); tubes(x + 124 * t, y + 9, 13, CO.teal, 3);
  });
}
const cells = new Map<number, Sprite | null>(), marks = [new Map<number, Sprite | null>(), new Map<number, Sprite | null>()];   // marks：大地形的後層、前層
let of = NaN;
function mark(z: number, layer: number): Sprite | null {
  const L = landmark(S.seed, z); if (!L) return null;
  return L.type === 'cage' ? cage(L, layer > 0) : L.type === 'tilt' ? tilted(L, layer > 0) : layer ? null : L.type === 'scrap' ? scrap(L) : bommie(L);
}
/** 還沒畫的大地形，一格畫面最多畫一張：一次畫完，慢的手機會停住（規格 3a「小琉球箱網」） */
function drawNext(z0: number, z1: number): void { for (let z = z0; z <= z1; z++) for (const k of [0, 1]) if (!marks[k].has(z)) { marks[k].set(z, mark(z, k)); return; } }
/** layer 0：人和魚後面；1：人前面 */
export function drawNetCage(ctx: CanvasRenderingContext2D, layer: number, cx: number, cy: number, W: number, now: number): void {
  if (of !== S.seed) { of = S.seed; cells.clear(); for (const m of marks) m.clear(); }
  ctx.imageSmoothingEnabled = false;
  const put = (s: Sprite | null | undefined): void => { if (s) ctx.drawImage(s.c, s.x * C - cx, s.y * C - cy, s.c.width * C, s.c.height * C); };
  const z0 = Math.floor((cx - ZONE / 2) / ZONE), z1 = Math.floor((cx + W + ZONE / 2) / ZONE), i0 = Math.floor(cx / CELL) - 1, i1 = Math.floor((cx + W) / CELL) + 1;
  for (let z = z0; z <= z1; z++) put(marks[layer].get(z));
  if (layer) return;
  drawNext(z0, z1);
  if (cells.size > 160) cells.clear();
  for (let i = i0; i <= i1; i++) { if (!cells.has(i)) cells.set(i, growth(i)); put(cells.get(i)); }
  for (const i of [i1 + 1, i0 - 1, i1 + 2, i0 - 2]) if (!cells.has(i)) { cells.set(i, growth(i)); break; }   // 快要進畫面的先畫好，一格畫面最多一張
  for (let i = i0; i <= i1; i++) { const F = feature(S.seed, i); if (F.k === 'anem') liveAnemone(ctx, (F.x + 6.5 * T) / C, F.gy / C + 2, 13, now, cx, cy); }
}
