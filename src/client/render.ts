// 遊戲畫面：只看 state.ts 的 S 來畫，不改遊戲狀態。由後往前一層一層畫。
import { WORLD_H, SAND_Y, CELL, VIS_R, VIS_ANG, PXM, RING_M, BOARD_M, WARN_AIR, REACH_MIN, REACH_MAX, SURF_T, INK_T, INK_R, COLORS, DIVER_HW } from '../rules.js';
import { SPECIES, SP, LeapKind, denOut } from '../species.js';
import { gh, GCOL, feature, landmark, ZONE, solidAt, Landmark, sandY, floorGap, denFace } from '../terrain.js';
import { SURFACE_Y, LEAPS, BEACH_Y, NIGHT_BEAM, NIGHT_HALF, NIGHT_TILT, MOUTH_PERIOD } from '../rules.js';
const NIGHT_FIRES: [number, number][] = [[-146, 70], [-30, 34], [-118, 34]];   // 夜潛岸上的光源：營火、兩支火把（位置、亮的半徑）
import { clamp, hash } from '../util.js';
import { PH } from '../sim/types.js';
import { LOOK } from '../sim/snapshot.js';
import { BOAT_X } from '../sim/dive.js';
import { S, ViewCreature, creatureIa } from './state.js';
import { predictMe } from './predict.js';
import { ctx, view, label, place, fade, pruneLabels, mix, drawPalm, drawParasol } from './view.js';
import { CREATURES, DIVERS, COACH, STAND, CLAM_SHUT } from './sprites.js';
import { drawLandmark } from './landmarks.js';
import { sfx } from './audio.js';

/** 綠蠵龜往上游時的划水：畫在兩片鰭肢正下方。at 是鰭肢離身體中心多遠（圖寬的比例，正的是頭那一側），color 是圖上鰭肢的顏色 */
const PADDLE = { at: [-0.41, 0.07], color: '#5c4c34' };
const GEEL = SP.geel, CLAM = SP.clam, TURTLE = SP.turtle, JELLY = SP.jelly, CLOWN = SP.clown, BFLY = SP.bfly;
let popSeq = 0, nextBubble = 0;

function drawSea(cx: number, cy: number, t: number): void {
  const { W, H } = view;
  const nk = S.night ? 0.62 : 1;   // 夜潛：海水的顏色暗一點（被燈照到的地方才不會像白天）
  for (let y = 0; y < H; y += 6) { const f = Math.max(0, (cy + y) / WORLD_H); ctx.fillStyle = `rgb(${Math.round(mix(70, 8, f) * nk)},${Math.round(mix(180, 44, f) * nk)},${Math.round(mix(228, 98, f) * nk)})`; ctx.fillRect(0, y, W, 6); }
  if (cy < 0 && S.night) { ctx.fillStyle = '#0b1233'; ctx.fillRect(0, 0, W, -cy); }   // 夜空（月亮和星星在 drawNight 畫）
  else if (cy < 0) {   // 天空和雲
    ctx.fillStyle = '#bfe6ff'; ctx.fillRect(0, 0, W, -cy); ctx.fillStyle = '#ffffff';
    for (let gx = Math.floor(cx / 90) - 1; gx <= Math.floor((cx + W) / 90) + 1; gx++) { const h = hash(gx * 37); ctx.fillRect(gx * 90 + Math.floor(h * 50) - cx, -28 - cy + Math.floor(h * 8), 22, 3); ctx.fillRect(gx * 90 + Math.floor(h * 50) + 5 - cx, -31 - cy + Math.floor(h * 8), 12, 3); }
  }
  if (cy < 3) { ctx.fillStyle = '#d8f3ff'; for (let x = 0; x < W; x += 4) ctx.fillRect(x, -cy + (Math.floor((x + cx) / 4 + t * 3) % 2), 4, 2); }   // 水面的波浪
  ctx.fillStyle = '#ffffff40';   // 浮游生物
  for (let gx = Math.floor(cx / 40) - 1; gx <= Math.floor((cx + W) / 40) + 1; gx++) for (let gy = 0; gy < 6; gy++) {
    const h = hash(gx * 131 + gy * 7919);
    ctx.fillRect(Math.round(gx * 40 + h * 40 - cx), Math.round(gy * 40 + hash(gx * 17 + gy * 311) * 40 + Math.sin(t + h * 6) * 2 - cy), 1, 1);
  }
}

/** 夜潛：整個畫面蓋一層黑，手電筒、船燈、岸上的火把把它照亮（在黑的那一層上挖洞） */
let nightCv: HTMLCanvasElement | null = null;
function drawNight(cx: number, cy: number, t: number): void {
  const { W, H } = view, c = S.coach, shore = S.seed < 0;
  if (!nightCv || nightCv.width !== W || nightCv.height !== H) { nightCv = document.createElement('canvas'); nightCv.width = W; nightCv.height = H; }
  const n = nightCv.getContext('2d')!;
  n.globalCompositeOperation = 'source-over'; n.clearRect(0, 0, W, H); n.fillStyle = 'rgba(3,7,22,0.9)'; n.fillRect(0, 0, W, H);
  n.globalCompositeOperation = 'destination-out';
  const glow = (x: number, y: number, r: number, a = 1) => { const g = n.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(0.55, `rgba(0,0,0,${a * 0.75})`); g.addColorStop(1, 'rgba(0,0,0,0)'); n.fillStyle = g; n.fillRect(x - r, y - r, r * 2, r * 2); };
  const beam = (x: number, y: number, f: number, len: number, half: number) => {   // 手電筒的光：從身體往面朝的方向一個扇形，越遠越暗
    const g = n.createLinearGradient(x, y, x + f * len, y); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.65, 'rgba(0,0,0,0.85)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    const dn = len * Math.tan(NIGHT_TILT);   // 往下斜 5 度
    n.fillStyle = g; n.beginPath(); n.moveTo(x, y - 2); n.lineTo(x + f * len, y + dn - len * Math.tan(half)); n.lineTo(x + f * len, y + dn + len * Math.tan(half)); n.lineTo(x, y + 2); n.closePath(); n.fill();
  };
  const cf = (c.st === 2 ? -1 : 1) * c.dir;
  beam(c.rx - cx + cf * 7, c.ry - cy, cf, VIS_R, VIS_ANG); glow(c.rx - cx, c.ry - cy, 18);   // 教練的手電筒就是他看得到的範圍
  for (const d of S.divers.values()) { if (d.state === 2 && d.ry < 2) { glow(d.rx - cx, d.ry - cy, 12, 0.8); continue; } beam(d.rx - cx + d.face * 6, d.ry - cy, d.face, NIGHT_BEAM, NIGHT_HALF); glow(d.rx - cx, d.ry - cy, 15); }
  const flick = 1 + Math.sin(t * 9) * 0.06 + Math.sin(t * 23) * 0.04;
  if (shore) { for (const [fx, r] of NIGHT_FIRES) glow(fx - cx, BEACH_Y - 6 - cy, r * flick); glow(-76 - cx, BEACH_Y - 9 - cy, 18, 0.8); }   // 營火、火把、小屋的窗
  else {
    if (S.ph <= PH.BOTTOM) glow(BOAT_X - cx, -cy - 4, 54);                                              // 出發的船上的燈
    if (S.ph === PH.BOAT) glow(Math.round(c.rx + 26 + S.sl / SURF_T * 230) + 34 - cx, -cy - 4, 54);   // 來接人的船
  }
  ctx.drawImage(nightCv, 0, 0);
  if (cy < 0) {   // 夜空：月亮和星星（畫在黑的那一層上面）
    ctx.fillStyle = '#fff6c8'; const mx = Math.round(W * 0.78), my = Math.max(6, -cy - 26); ctx.fillRect(mx, my, 7, 7); ctx.fillStyle = 'rgba(3,7,22,0.9)'; ctx.fillRect(mx + 3, my - 1, 5, 5);
    for (let k = 0; k < 26; k++) { const sx = Math.floor(hash(k * 53 + 9) * W), sy = Math.floor(hash(k * 97 + 5) * Math.max(1, -cy - 6)); if (Math.floor(t * 2 + k) % 7) { ctx.fillStyle = k % 3 ? '#cfd8ff' : '#ffffff'; ctx.fillRect(sx, sy, 1, 1); } }
  }
}

/** 教練的視線：一條一條射線射出去，碰到地形或墨汁就停，所以看得出哪裡被擋住 */
function drawVision(cx: number, cy: number): void {
  const c = S.coach, f = (c.st === 2 ? -1 : 1) * c.dir, ex = c.rx + f * 7, ey = c.ry, RAYS = 22;
  ctx.fillStyle = c.st === 2 ? 'rgba(255,80,80,.24)' : 'rgba(255,235,90,.2)';
  ctx.beginPath(); ctx.moveTo(ex - cx, ey - cy);
  for (let i = 0; i <= RAYS; i++) {
    const a = -VIS_ANG + 2 * VIS_ANG * i / RAYS + (S.night ? NIGHT_TILT : 0), ux = Math.cos(a) * f, uy = Math.sin(a);
    let r = 4;
    for (; r < VIS_R; r += 4) {
      const x = ex + ux * r, y = ey + uy * r;
      if (solidAt(S.seed, x, y, 0.5, 0.5)) break;
      let inked = false;
      for (const k of S.inks) if (k.age < INK_T && Math.hypot(k.x - x, k.y - y) < INK_R) { inked = true; break; }
      if (inked) break;
    }
    r = Math.min(r, VIS_R);
    ctx.lineTo(ex + ux * r - cx, ey + uy * r - cy);
  }
  ctx.closePath(); ctx.fill();
}

/** 岸潛的岸上：熱帶沙灘的背景（椰子樹、潛水小屋、潛水旗、氣瓶、海灘傘、衝浪板、樹叢）。只是風景 */
function drawBeach(cx: number, cy: number, t: number): void {
  if (cx > 20) return;   // 沙灘不在畫面裡
  const g = BEACH_Y - cy;
  const R = (x: number, y: number, w: number, h: number, col: string) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x - cx), g + y, w, h); };
  drawPalm(-290 - cx, g, 44, -4, t); drawPalm(-205 - cx, g, 40, 6, t); drawPalm(-132 - cx, g, 46, -5, t);
  for (const bx of [-250, -160, -14]) { R(bx, -4, 9, 4, '#1f9d57'); R(bx + 1, -6, 7, 2, '#2fbf71'); R(bx + 2, -5, 1, 1, '#ff6f91'); R(bx + 6, -4, 1, 1, '#ffd400'); R(bx + 4, -6, 1, 1, '#ff6f91'); }   // 開花的矮樹叢
  R(-102, -14, 34, 14, '#c58b4e'); R(-102, -14, 34, 1, '#a8733b'); R(-102, -7, 34, 1, '#b57c40');   // 潛水小屋
  R(-91, -10, 7, 10, '#6b4423'); R(-79, -11, 7, 5, '#7fd0ff'); R(-79, -9, 7, 1, '#c58b4e');
  for (let j = 0; j < 7; j++) R(-107 + j * 3, -16 - j * 2, 44 - j * 6, 2, j % 2 ? '#d9b45a' : '#c9a044');   // 茅草屋頂
  R(-64, -24, 1, 24, '#8a5a2b'); R(-63, -24, 9, 6, '#e23b3b'); for (let k = 0; k < 6; k++) R(-63 + Math.round(k * 1.4), -24 + k, 2, 1, '#ffffff');   // 潛水旗
  for (let k = 0; k < 3; k++) { R(-58 + k * 4, -8, 3, 8, k === 1 ? '#c9ced6' : '#ffd400'); R(-57 + k * 4, -10, 1, 2, '#555c66'); }   // 一排氣瓶
  R(-116, -17, 3, 17, '#ffa64d'); R(-115, -19, 1, 2, '#ffa64d'); R(-115, -13, 1, 9, '#ffffff');   // 插在沙上的衝浪板
  drawParasol(-178 - cx, g); drawParasol(-46 - cx, g);
  drawPalm(-24 - cx, g, 38, 9, t);   // 最靠海的一棵，往海的方向歪
  if (S.night) {   // 夜潛：沙灘上的營火和火把
    const fl = Math.floor(t * 8) % 3;
    R(-152, -2, 12, 2, '#5b3a1a'); R(-150, -3, 8, 1, '#3a2410'); R(-150 + fl, -8 - fl, 4, 5 + fl, '#ff9a2e'); R(-149, -6, 3, 3, '#ffe14d'); R(-147 + (fl & 1), -10, 2, 2, '#ff5d2e');
    for (const tx of [-30, -118]) { R(tx, -14, 1, 14, '#8a5a2b'); R(tx - 1, -17 - (fl & 1), 3, 3, '#ff9a2e'); R(tx, -16, 1, 1, '#ffe14d'); }
    R(-79, -11, 7, 5, '#ffe9a0');   // 小屋的窗亮著
  }
  R(-10, 1, 3, 1, '#ff8a5c'); R(-9, 0, 1, 3, '#ff8a5c'); R(-35, 1, 2, 1, '#ffffff'); R(-72, 2, 2, 1, '#f7c8d8'); R(-140, 1, 2, 1, '#ffffff');   // 海星和貝殼
}

function drawSeabed(cx: number, cy: number, t: number): number {
  const { W, H } = view, shore = S.seed < 0, flatY = SAND_Y - cy;
  if (!shore) { ctx.fillStyle = '#c9b07a'; ctx.fillRect(0, flatY, W, H - flatY); ctx.fillStyle = '#a8905e'; ctx.fillRect(0, flatY, W, 1); }
  for (let col = Math.floor(cx / GCOL) - 1; col <= Math.floor((cx + W) / GCOL) + 1; col++) {   // 礁石：一根一根畫
    const hgt = gh(S.seed, col * GCOL), sy = shore ? Math.round(sandY(S.seed, col * GCOL + GCOL / 2)) - cy : flatY;
    if (shore) {   // 岸潛：沙地是斜的，一根一根畫；比水面高的是沙灘
      ctx.fillStyle = sy < -cy ? '#ecdcae' : '#c9b07a'; ctx.fillRect(col * GCOL - cx, sy, GCOL, H - sy);
      ctx.fillStyle = '#a8905e'; ctx.fillRect(col * GCOL - cx, sy, GCOL, 1);
    }
    if (!hgt) continue;
    const x = col * GCOL - cx, hh = hash((S.seed * 31 + col * 131) | 0);
    ctx.fillStyle = '#5d564c'; ctx.fillRect(x, sy - hgt, GCOL, hgt); ctx.fillStyle = '#7b7163'; ctx.fillRect(x, sy - hgt, GCOL, 2);
    ctx.fillStyle = '#4a443c'; ctx.fillRect(x + Math.floor(hh * 4), sy - hgt + 4 + Math.floor(hh * Math.max(1, hgt - 6)), 2, 2);
    if (hh < 0.3) { ctx.fillStyle = ['#ff6f91', '#ffa64d', '#c77dff', '#4ecdc4', '#2fbf71'][Math.floor(hh * 16.6)]; ctx.fillRect(x + 1, sy - hgt - 2, 2, 2); ctx.fillRect(x + 3, sy - hgt - 1, 1, 1); }
    else if (hh > 0.9) { ctx.fillStyle = '#39342e'; ctx.fillRect(x + 2, sy - hgt + 2, 1, Math.min(6, hgt - 2)); }
  }
  for (let i = Math.floor(cx / CELL) - 1; i <= Math.floor((cx + W) / CELL) + 1; i++) {   // 小地形長在礁石頂上
    const F = feature(S.seed, i), x = F.x - cx, y = F.gy - cy, sy = Math.round(sandY(S.seed, i * CELL + 20)) - cy;
    ctx.fillStyle = '#b39a66'; ctx.fillRect(i * CELL + Math.floor(F.v * 40) - cx, sy + 5 + Math.floor(F.v * 7), 2, 1);
    if (F.k === 'rock') { ctx.fillStyle = '#4b5563'; ctx.fillRect(x, y - F.hgt, 12, F.hgt + 2); ctx.fillRect(x - 2, y - 3, 16, 4); ctx.fillStyle = '#6b7280'; ctx.fillRect(x + 1, y - F.hgt, 9, 2); }
    else if (F.k === 'flat') { ctx.fillStyle = '#525b6b'; ctx.fillRect(x, y - F.hgt, 26, F.hgt + 2); ctx.fillRect(x - 3, y - 3, 32, 4); ctx.fillStyle = '#7a8496'; ctx.fillRect(x + 1, y - F.hgt, 24, 2); }
    else if (F.k === 'anem') {
      ctx.fillStyle = '#8a4a2f'; ctx.fillRect(x + 2, y - 3, 9, 4);
      for (let j = 0; j < 6; j++) { const sw = Math.round(Math.sin(t * 2 + j * 1.1 + i)); ctx.fillStyle = j % 2 ? '#ff9ecf' : '#e86bb0'; ctx.fillRect(x + 1 + j * 2 + sw, y - 8 - (j % 3), 1, 6 + (j % 3)); ctx.fillStyle = '#fff'; ctx.fillRect(x + 1 + j * 2 + sw, y - 9 - (j % 3), 1, 1); }
    }
    else if (F.k === 'grass') { for (let j = 0; j < 7; j++) { const hh = 7 + Math.floor(hash(i * 13 + j) * 8), sw = Math.round(Math.sin(t * 1.4 + j + i) * 1.5); ctx.fillStyle = j % 2 ? '#2fbf71' : '#1f9d57'; ctx.fillRect(x + j * 3, y - hh + 3, 1, hh - 3); ctx.fillRect(x + j * 3 + sw, y - hh, 1, 3); } }
    else if (F.k === 'fan') { ctx.fillStyle = '#b5179e'; ctx.fillRect(x + 6, y - 4, 2, 4); for (let j = 0; j < 5; j++) ctx.fillRect(x + 1 + j * 3, y - 16 + Math.abs(j - 2) * 3, 1, 13 - Math.abs(j - 2) * 3); ctx.fillStyle = '#f72585'; for (let j = 0; j < 4; j++) ctx.fillRect(x + 1, y - 6 - j * 3, 13, 1); }
    else if (F.k === 'eels') { ctx.fillStyle = '#b39a66'; for (let j = 0; j < 5; j++) ctx.fillRect(x - 2 + j * 6, y + 2 + (j % 2), 4, 1); }
    else if (F.k === 'coral') { const hh = F.hgt; ctx.fillStyle = F.v < 0.5 ? '#ff6f91' : '#ffa64d'; ctx.fillRect(x + 4, y - hh, 2, hh); ctx.fillRect(x + 1, y - hh + 3, 2, hh - 5); ctx.fillRect(x + 7, y - hh + 2, 2, hh - 4); ctx.fillRect(x + 1, y - 4, 8, 2); }
  }
  return flatY;
}

const PEC_FOLD = 0.25, PEC_OPEN = 1.15, PEC_ROOT = 5, PEC_BOW = 0.12;   // 長胸鰭：收著、張開時跟身體夾幾弧度；根部幾像素寬；往後彎多少（佔長度的比例）
const PEC_SHUT_Y = SURFACE_Y + 20, PEC_FULL_Y = SURFACE_Y - 10;   // 身體中心在這個高度以下胸鰭收著、以上全開
const SEG = 3;   // 彎的身體一段切幾像素寬
/** 把身體畫成斜的、彎的：切成一小段一小段，沿著一條弧線排。
 *  angle：整隻斜幾弧度（正的＝頭朝下）；bend：頭比尾巴多斜幾弧度的一半（正的＝拱背）；squash：上下壓扁（負的＝翻面） */
function drawBody(img: CanvasImageSource, x: number, y: number, w: number, h: number, dir: number, angle: number, bend = 0, squash = 1, belly = 0): void {
  /** 畫身體的一段（sx 起、寬 sw），中心在 (px, py)、斜 a 弧度；belly：疊上肚子朝上那一面的不透明度（沿身體長軸翻轉，厚度不變） */
  const piece = (sx: number, sw: number, px: number, py: number, a: number, pad: number): void => {
    for (const [flip, alpha] of [[1, 1], [-1, belly]]) {
      if (alpha <= 0.01) continue;
      ctx.save(); ctx.globalAlpha = alpha; ctx.translate(px, py); ctx.rotate(a); ctx.scale(1, squash * flip);
      ctx.drawImage(img, sx, 0, sw, h, -sw / 2 - pad / 2, -h / 2, sw + pad, h); ctx.restore();
    }
  };
  if (Math.abs(bend) < 0.02) { piece(0, w, x, y, angle * dir, 0); return; }   // 沒有彎：整張轉就好
  const at = (u: number): number => (angle + bend * (u * dir) / (w / 2)) * dir;   // 身體上這一點的切線方向（u：離中心幾像素）
  for (const side of [1, -1]) {   // 從中心往兩頭排
    let px = 0, py = 0;
    for (let u = 0; u < w / 2; u += SEG) {
      const mid = side * (u + SEG / 2), a = at(mid), sx = side > 0 ? w / 2 + u : w / 2 - u - SEG;
      px += side * Math.cos(a) * SEG / 2; py += side * Math.sin(a) * SEG / 2;
      piece(sx, SEG, x + px, y + py, a, 1);
      px += side * Math.cos(a) * SEG / 2; py += side * Math.sin(a) * SEG / 2;
    }
  }
}
/** 大翅鯨的長胸鰭：根部寬、往尖端變細、微微往後彎，上面深色、下緣白色。open（0～1）：貼著身體收著 → 張開；side（1～−1）：翻身時換到另一邊 */
function drawPec(x: number, y: number, w: number, h: number, dir: number, angle: number, side: number, open: number, len: number, dark: string, light: string): void {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle * dir); ctx.scale(-dir, side);   // 之後 +x 是往尾巴的方向、+y 是往肚子那一邊
  ctx.translate(-w * 0.22, h * 0.2); ctx.rotate(PEC_FOLD + (PEC_OPEN - PEC_FOLD) * open);
  for (let i = 0; i < len; i++) {
    const k = i / len, th = Math.max(1, Math.round(PEC_ROOT * (1 - k ** 1.5))), bow = Math.round(-PEC_BOW * len * k * k);   // 越往尖端越細、越往後彎
    ctx.fillStyle = dark; ctx.fillRect(i, bow - th / 2, 1, th);
    if (th > 2) { ctx.fillStyle = light; ctx.fillRect(i, bow + th / 2 - 1, 1, 1); }
  }
  ctx.restore();
}
/** 鯨豚的噴氣：從頭那一端噴出來，0.2 秒長到最高，之後往上飄並淡掉 */
function drawBlows(cx: number, cy: number, dt: number): void {
  S.blows = S.blows.filter(k => (k.age += dt) < 1.5);
  for (const k of S.blows) {
    const s = SPECIES[k.sp], B = s.blow; if (!B) continue;
    const grow = Math.min(1, k.age / 0.2), top = Math.round(B.h * grow), x0 = Math.round(k.x + k.dir * s.hw * 0.6) - cx, y0 = SURFACE_Y - cy - Math.round(k.age * 4);
    ctx.fillStyle = `rgba(255,255,255,${(0.75 * (1 - k.age / 1.5)).toFixed(2)})`;
    for (let i = 0; i < top; i += 2) { const wd = Math.max(1, Math.round(B.w * (0.35 + 0.65 * i / B.h))); ctx.fillRect(x0 + Math.round(k.dir * (B.lean ?? 0) * i) - (wd >> 1), y0 - i - 2, wd, 2); }
  }
}

const LEVEL = [0, 100, 0];   // 沒有姿勢：水平、正面、不彎
/** 這隻現在的姿勢 [斜幾弧度, 翻面, 彎多少]：在上一次和這一次更新之間直線補；兩次都沒有就回傳 null（照平常畫） */
function bodyPose(v: ViewCreature, ia: number): [number, number, number] | null {
  const now = v.s.length > 6 ? v.s.slice(6) as number[] : null, was = v.ps && v.ps.length > 6 ? v.ps.slice(6) as number[] : null;
  if (!now && !was) return null;
  const a = was ?? LEVEL, b = now ?? LEVEL, mix = (i: number): number => (a[i] + (b[i] - a[i]) * ia) / 100;
  return [mix(0), mix(1), mix(2)];
}

/* ---------- 住在礁石洞裡的生物（species 的 den）：身體後段藏在礁石裡，躲的時候整條往後抽進去，時間到再慢慢探出來 ---------- */
const DEN_IN = 0.2, DEN_OUT = 0.8;   // 抽進去幾秒、探出來幾秒
interface DenView { x: number; y: number; k: number; at: number; sp: number }   // 在家時身體的中心；k：縮進去多少（0 平常的樣子～1 全在礁石裡）
const dens = new Map<number, DenView>();
/** 畫在家的身體：只畫洞口（礁石的邊）外面的那一段。身體離開洞了（去捕食）回傳 false，照平常的畫 */
function drawDen(v: ViewCreature, x: number, y: number, cx: number, cy: number, now: number): boolean {
  const [id, sp, , , look, dir] = v.s, s = CREATURES[sp], hide = look === LOOK.HIDE;
  let D = dens.get(id);
  const rest = !dir && (!v.ps || (v.ps[2] === v.s[2] && v.ps[3] === v.s[3]));   // 停著不動：在家
  if (!D || D.sp !== sp || (rest && Math.hypot(D.x - x, D.y - y) > 1)) { D = { x, y, k: hide ? 1 : 0, at: now, sp }; dens.set(id, D); }
  const dt = clamp((now - D.at) / 1000, 0, 0.1); D.at = now;
  D.k = clamp(D.k + (hide ? dt / DEN_IN : -dt / DEN_OUT), 0, 1);
  if (!hide && Math.hypot(D.x - x, D.y - y) > 1) return false;
  const out = denOut(SPECIES[sp], S.night);   // 平常露在外面幾像素
  const left = Math.round(D.x - s.w / 2), top = Math.round(D.y - s.h / 2);
  const f = denFace(S.seed, D.x, D.y, s.w / 2, out);   // 頭朝哪邊
  const e = hide ? D.k * (2 - D.k) : D.k * D.k * (3 - 2 * D.k), back = Math.round(e * (out + 1)) * f;   // 縮：一開始最快；探出來：慢慢起步、慢慢停
  if (D.k < 1) {
    ctx.save(); ctx.beginPath(); ctx.rect((f > 0 ? left + s.w - out : left - 4) - cx, top - 2 - cy, out + 4, s.h + 4); ctx.clip();   // 只畫洞口外面的那一段
    ctx.drawImage((f < 0) === !!SPECIES[sp].left ? s.r : s.l, left - back - cx, top - cy);
    const mo = SPECIES[sp].mouth;   // 張嘴呼吸：每隻錯開一點，才不會整片一起開合
    if (mo && !hide && (now / 1000 + id * 0.37) % MOUTH_PERIOD < MOUTH_PERIOD / 2) { ctx.fillStyle = '#0a0d14'; ctx.fillRect(left - back + (f > 0 ? mo[0] : s.w - 1 - mo[0]) - cx, top + mo[1] - cy, 1, 1); }
    ctx.restore();
  }
  return true;
}

function drawCreatures(cx: number, cy: number, t: number, now: number): void {
  for (const id of dens.keys()) if (!S.crMap.has(id)) dens.delete(id);
  const { W, H } = view, mine = S.divers.get(S.myId) ?? { rx: 1e9, ry: 1e9 };
  for (const v of S.cr) {
    const q = v.s, id = q[0], sp = q[1], look = q[4], dir = q[5], s = CREATURES[sp];
    const ia = creatureIa(v, now);
    const x = v.px + (q[2] - v.px) * ia, y = v.py + (q[3] - v.py) * ia, mg = s.w / 2 + 24;
    if (x - cx < -mg || x - cx > W + mg || y - cy < -30 || y - cy > H + 30) continue;   // 畫面外不畫
    if (SPECIES[sp].den && drawDen(v, x, y, cx, cy, now)) continue;
    if (look === LOOK.HIDE) {
      if (sp === GEEL) { ctx.fillStyle = '#f3ecd2'; ctx.fillRect(Math.round(x) - cx, Math.round(y) + 3 - cy, 1, 1); }   // 花園鰻縮進沙裡，只露一點頭
      else if (sp === CLAM) ctx.drawImage(CLAM_SHUT.r, Math.round(x - 5) - cx, Math.round(y - 3) - cy);              // 硨磲貝闔起來
      continue;
    }
    const camo = SPECIES[sp].camo && look === LOOK.NORMAL && Math.hypot(x - mine.rx, y - mine.ry) > 19;   // 偽裝：靠近才看得清楚
    let img = s.r, ox = 0, oy = 0;
    if (dir) img = (dir < 0) === !!SPECIES[sp].left ? s.r : s.l;   // 朝游動的方向
    else if (sp === CLOWN || sp === BFLY) img = Math.cos(t * 1.3 + id) > 0 ? s.r : s.l;
    if (look === LOOK.GRAZE || sp === JELLY) oy = Math.floor(t * 2 + id) % 2;   // 吃海草點頭、水母一縮一放
    if (look === LOOK.WARN) ox = Math.floor(t * 20) % 2 ? 1 : -1;               // 要反擊前發抖
    const px = Math.round(x - s.w / 2) - cx + ox, py = Math.round(y - s.h / 2) - cy + oy;
    const pose = bodyPose(v, ia);   // 模擬算好的姿勢（換氣、跳出水面時才有）
    if (look === LOOK.PUFF) ctx.drawImage(img, px - 3, py - 3, Math.round(s.w * 1.6), Math.round(s.h * 1.6));   // 河豚鼓起來
    else if (pose) {   // pose[1]：魟是拍胸鰭的壓扁量；其他的是沿身體長軸翻了多少（cos φ）
      const S1 = SPECIES[sp], flap = !!(S1.leap && LEAPS[S1.leap].flaps), X = Math.round(x) - cx, Y = Math.round(y) - cy;
      drawBody(img, X, Y, s.w, s.h, dir || 1, pose[0], pose[2], flap ? pose[1] : 1, flap ? 0 : (1 - pose[1]) / 2);
      if (S1.pec && look === LOOK.LEAP) drawPec(X, Y, s.w, s.h, dir || 1, pose[0], pose[1], clamp((PEC_SHUT_Y - y) / (PEC_SHUT_Y - PEC_FULL_Y), 0, 1), Math.round(s.w * S1.pec), S1.pal.b ?? '#334', S1.pal.w ?? '#fff');
    }
    else if (camo) { ctx.globalAlpha = 0.22; ctx.drawImage(img, px, py); ctx.globalAlpha = 1; }
    else ctx.drawImage(img, px, py);
    if (look === LOOK.SLEEP) {   // 睡覺：鸚哥魚包在黏液繭裡；每隻偶爾冒一個小小的 z
      if (SPECIES[sp].sleep === 'cocoon') { ctx.fillStyle = '#dff6ff38'; ctx.fillRect(px - 2, py - 2, s.w + 4, s.h + 4); ctx.fillStyle = '#ffffff70'; ctx.fillRect(px - 1, py - 2, s.w + 2, 1); ctx.fillRect(px - 2, py - 1, 1, s.h + 2); }
      if (Math.floor(t * 0.7 + id * 0.37) % 4 === 0) { ctx.fillStyle = '#ffffffb0'; ctx.fillRect(px + s.w, py - 4, 3, 1); ctx.fillRect(px + s.w + 1, py - 3, 1, 1); ctx.fillRect(px + s.w, py - 2, 3, 1); }
    }
    if (look === LOOK.CLEAN && Math.floor(t * 4 + id) % 2) { ctx.fillStyle = '#ffffffd0'; ctx.fillRect(px + (id % s.w), py - 2, 1, 1); ctx.fillRect(px + ((id * 7) % s.w), py + s.h + 1, 1, 1); }   // 正在被清潔：身邊閃小亮點
    if (look === LOOK.LEAP && SPECIES[sp].leap === 'glide' && y < SURFACE_Y + 3) { ctx.fillStyle = '#dcecff'; ctx.fillRect(px + 1, py - 1, 5, 1); ctx.fillRect(px + 2, py + 3, 4, 1); }   // 飛魚滑翔：張開胸鰭
    if (look === LOOK.WARN || look === LOOK.CHARGE) { ctx.fillStyle = '#ff3b3b'; ctx.fillRect(Math.round(x) - cx, py - 8, 2, 4); ctx.fillRect(Math.round(x) - cx, py - 3, 2, 2); }   // 紅色驚嘆號
    if (sp === TURTLE && look === LOOK.UP && Math.floor(t * 3) % 2) {   // 划水：位置照圖的寬高算，圖重畫或換大小都還對得上
      const f = dir < 0 ? -1 : 1, X = Math.round(x) - cx, Y = Math.round(y + s.h / 2) - cy;
      ctx.fillStyle = PADDLE.color;
      for (const at of PADDLE.at) ctx.fillRect(X + Math.round(f * at * s.w) - 1, Y, 3, 1);
    }
  }
}

/** 安全停留：教練灑飼料，碎屑慢慢往下飄 */
function drawFood(cx: number, cy: number, t: number): void {
  const c = S.coach;
  for (let j = 0; j < 26; j++) {
    const h = hash(j * 7919 + 13), life = (t * (0.25 + h * 0.2) + h * 9) % 1;
    ctx.fillStyle = j % 3 ? '#e8c070' : '#c8915a'; ctx.globalAlpha = 1 - life;
    ctx.fillRect(Math.round(c.rx + (h - 0.5) * 70 + Math.sin(t * 2 + j) * 3) - cx, Math.round(c.ry - 8 + life * 44) - cy, 1, 1);
  }
  ctx.globalAlpha = 1;
  if (Math.floor(t * 3) % 2) { ctx.fillStyle = '#f2c9a0'; ctx.fillRect(Math.round(c.rx) + 8 - cx, Math.round(c.ry) - 4 - cy, 3, 1); }
}

/** 浮力袋：教練先拿出來充氣（袋子在手上變大、冒泡），放手後飛上水面，線留在教練手上 */
function drawSmb(cx: number, cy: number, t: number): void {
  const c = S.coach, bx = Math.round(c.rx) + 9 - cx, hy = c.ry - cy, dp = S.ph === PH.DEPLOY ? S.dp : 1;
  const up = dp <= 0.35 ? 0 : (dp - 0.35) / 0.65, e = 1 - (1 - up) * (1 - up);   // 放手後先快後慢
  const len = dp <= 0.35 ? Math.round(3 + dp / 0.35 * 9) : 12;                     // 充氣時袋子變長
  const by = Math.round(hy - len - 1 + (-6 - cy - (hy - len - 1)) * e);
  if (up > 0) { ctx.fillStyle = '#ffffff80'; for (let y = by + len; y < hy - 1; y += 2) ctx.fillRect(bx + 1, y, 1, 1); }
  ctx.fillStyle = '#ff7a1a'; ctx.fillRect(bx, by, 3, len); ctx.fillStyle = '#ffd400'; ctx.fillRect(bx, by + 3, 3, 2); ctx.fillStyle = '#c85a10'; ctx.fillRect(bx, by + len - 1, 3, 1);
  if (dp < 0.35) { ctx.fillStyle = '#f2c9a0'; ctx.fillRect(bx - 2, hy, 3, 1); ctx.fillStyle = '#ffffffc0'; for (let j = 0; j < 3; j++) ctx.fillRect(bx - 1 + j * 2, by + len + 1 + ((Math.floor(t * 12) + j) % 3), 1, 1); }
  else if (up < 1) { ctx.fillStyle = '#ffffffa0'; for (let j = 0; j < 4; j++) ctx.fillRect(bx + (j % 2) * 2, by + len + 2 + j * 4 + (Math.floor(t * 14) % 3), 1, 1); }
}

/** 要待在教練旁邊的範圍 */
function drawRing(cx: number, cy: number, meters: number, col: string): void {
  const c = S.coach, rr = PXM * meters, x0 = c.rx - 8 - cx, x1 = c.rx + 8 - cx, y0 = c.ry - 3 - cy, y1 = c.ry + 3 - cy;
  ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.beginPath();
  ctx.moveTo(x0, y0 - rr); ctx.lineTo(x1, y0 - rr); ctx.arc(x1, y0, rr, -Math.PI / 2, 0); ctx.lineTo(x1 + rr, y1); ctx.arc(x1, y1, rr, 0, Math.PI / 2);
  ctx.lineTo(x0, y1 + rr); ctx.arc(x0, y1, rr, Math.PI / 2, Math.PI); ctx.lineTo(x0 - rr, y0); ctx.arc(x0, y0, rr, Math.PI, Math.PI * 1.5); ctx.stroke();
}

function drawCoach(cx: number, cy: number, t: number, fr: number): void {
  const c = S.coach, s = COACH[c.st === 0 ? fr : 0], x = Math.round(c.rx - s.w / 2) - cx, y = Math.round(c.ry - s.h / 2) - cy, calling = S.ga > 0 || S.gw > 0;
  if (c.dpv > 0) {   // 教練的水推和後面的水流
    const f = (c.st === 2 ? -1 : 1) * c.dir, hx = Math.round(c.rx) + f * 8 - cx, hy = Math.round(c.ry) - cy, sx = f > 0 ? hx + 1 : hx - 10;
    ctx.fillStyle = '#ffd400'; ctx.fillRect(sx + 1, hy + 2, 8, 3); ctx.fillStyle = '#20242c'; ctx.fillRect(f > 0 ? sx + 9 : sx, hy + 2, 1, 3); ctx.fillRect(f > 0 ? sx : sx + 9, hy + 1, 1, 5);
    ctx.fillStyle = '#ffffffb0'; for (let j = 0; j < 4; j++) ctx.fillRect(Math.round(c.rx) - cx - f * (10 + j * 4 + Math.floor(t * 14) % 4), hy + 2 + (j % 3), 1, 1);
  }
  ctx.drawImage((c.st === 2) !== (c.dir < 0) ? s.l : s.r, x, y);
  const mx = (px: number, w: number) => (c.dir < 0 ? x + s.w - px - w : x + px);   // 回程時身體左右相反
  if (c.st === 1) { ctx.fillStyle = '#fff'; for (let i = 0; i < 3; i++) ctx.fillRect(x + 5 + i * 3, y - 5, 1, 1); }                    // 回頭前的「…」
  if (c.st === 2) { ctx.fillStyle = '#ff3b3b'; ctx.fillRect(x + 7, y - 10, 2, 5); ctx.fillRect(x + 7, y - 4, 2, 2); }                 // 回頭的「！」
  if (calling) { const k = Math.floor(t * 8) % 2; ctx.fillStyle = '#fff'; ctx.fillRect(x + 2 - k, y - 4, 1, 2); ctx.fillRect(x + 5, y - 5 - k, 1, 2); ctx.fillRect(x + 8 + k, y - 4, 1, 2); ctx.fillStyle = '#f2c9a0'; ctx.fillRect(x + 9, y - 1 - k, 2, 1); }   // 敲氣瓶
  if (c.st === 3) { ctx.fillStyle = '#f2c9a0'; ctx.fillRect(mx(13, 2), y + 4, 2, 1); ctx.fillRect(mx(15, 2), y + 5, 2, 1); ctx.fillRect(mx(17, 1), y + 6, 1, 1); }   // 指給學生看
  if (c.st === 0 && fr) { ctx.fillStyle = '#ffffff90'; ctx.fillRect(mx(14, 1), y - 3 - Math.floor(t * 8) % 4, 1, 1); }
}

function drawDivers(cx: number, cy: number, t: number, fr: number): void {
  for (const d of S.divers.values()) {
    const ci = S.roster.find(q => q.id === d.id)?.ci ?? 0;
    if (d.state === 2 && d.ry < 2) { const st = STAND[ci]; ctx.drawImage(st.r, Math.round(d.rx) - 3 - cx, Math.round(d.ry) + 5 - st.h - cy); continue; }   // 還站在甲板上，或正跨出去
    const moving = Math.hypot(d.x - d.rx, d.y - d.ry) > 0.4, s = DIVERS[ci][moving ? fr : 0];
    const x = Math.round(d.rx - s.w / 2) - cx, y = Math.round(d.ry - s.h / 2) - cy;
    if (d.state === 1 && Math.floor(t * 12) % 2) continue;   // 僵住時閃爍
    ctx.drawImage(d.face < 0 ? s.l : s.r, x, y);
    const f = d.face < 0 ? -1 : 1, hx = Math.round(d.rx) + f * DIVER_HW - cx, hy = Math.round(d.ry) - cy;
    if (d.ext > 0) { const len = Math.max(1, Math.round(d.ext)); ctx.fillStyle = '#f2c9a0'; ctx.fillRect(f > 0 ? hx : hx - len, hy, len, 1); ctx.fillStyle = '#fff'; ctx.fillRect(f > 0 ? hx + len - 1 : hx - len, hy - 1, 1, 3); }   // 伸出去的手
    if (d.dpv > 0) {   // 水推和後面的水流
      const sx = f > 0 ? hx + 1 : hx - 10;
      ctx.fillStyle = '#ffd400'; ctx.fillRect(sx + 1, hy + 2, 8, 3); ctx.fillStyle = '#20242c'; ctx.fillRect(f > 0 ? sx + 9 : sx, hy + 2, 1, 3); ctx.fillRect(f > 0 ? sx : sx + 9, hy + 1, 1, 5);
      ctx.fillStyle = '#ffffffb0'; for (let j = 0; j < 4; j++) ctx.fillRect(Math.round(d.rx) - cx - f * (10 + j * 4 + Math.floor(t * 14) % 4), hy + 2 + (j % 3), 1, 1);
    }
    if (d.ch > 0) {    // 蓄力條；自己的還會畫出手會伸到哪裡
      const full = d.ch >= 1, gl = Math.round(REACH_MIN + (REACH_MAX - REACH_MIN) * d.ch);
      ctx.fillStyle = '#000'; ctx.fillRect(x + 1, y - 5, 14, 3); ctx.fillStyle = full ? (Math.floor(t * 10) % 2 ? '#fff' : '#7dff7d') : '#ffe14d'; ctx.fillRect(x + 2, y - 4, Math.round(12 * d.ch), 1);
      if (d.id === S.myId) { ctx.fillStyle = '#ffffff90'; for (let j = 0; j < gl; j += 2) ctx.fillRect(hx + f * j, hy, 1, 1); ctx.fillStyle = '#fff'; ctx.fillRect(hx + f * gl, hy - 2, 1, 5); }
    }
  }
}

function drawBoatAt(bx: number, by: number, bob: number, wake: boolean, t: number): void {
  ctx.fillStyle = '#ffffff'; ctx.fillRect(bx + 34, by - 15 + bob, 18, 8); ctx.fillStyle = '#7fd0ff'; ctx.fillRect(bx + 36, by - 13 + bob, 5, 3); ctx.fillRect(bx + 43, by - 13 + bob, 5, 3);
  ctx.fillStyle = '#e23b3b'; ctx.fillRect(bx + 53, by - 19 + bob, 1, 12); ctx.fillRect(bx + 54, by - 19 + bob, 5, 3);
  ctx.fillStyle = '#f5f5f5'; ctx.fillRect(bx, by - 4 + bob, 64, 2); ctx.fillStyle = '#1f5c99'; ctx.fillRect(bx + 2, by - 2 + bob, 60, 4); ctx.fillRect(bx + 4, by + 2 + bob, 56, 2);
  if (wake) { ctx.fillStyle = '#ffffffc0'; for (let j = 0; j < 5; j++) ctx.fillRect(bx + 64 + j * 5, by - 1 + ((Math.floor(t * 8) + j) % 2), 3, 1); }
}

function drawEffects(cx: number, cy: number, dt: number): void {
  S.bites = S.bites.filter(k => (k.age += dt) < 0.7);   // 捕食：被吃掉的地方噴出幾片鱗片
  for (const k of S.bites) { ctx.fillStyle = k.age < 0.15 ? '#fff' : '#e6eef5'; for (let j = 0; j < 7; j++) { const an = j * 0.9 + k.x, rr = 2 + k.age * 16; ctx.fillRect(Math.round(k.x + Math.cos(an) * rr) - cx, Math.round(k.y + Math.sin(an) * rr * 0.7 + k.age * 6) - cy, 1, 1); } }
  drawBlows(cx, cy, dt);
  S.splashes = S.splashes.filter(k => (k.age += dt) < 0.6 * Math.sqrt(k.k));   // 入水的水花：越大水珠越多、噴得越高越遠、停留越久
  for (const k of S.splashes) {
    const n = Math.round(8 * k.k), r = Math.sqrt(k.k), a = k.age / r, px = k.k >= 2.5 ? 2 : 1;
    ctx.fillStyle = '#ffffffd0';
    for (let j = 0; j < n; j++) { const vx = (j - (n - 1) / 2) * 9 * r * 8 / n; ctx.fillRect(Math.round(k.x + vx * a * r) - cx, Math.round(2 + (-26 * a + 60 * a * a) * r * (0.6 + 0.4 * ((j * 7) % 5) / 4) + (j % 2) * 2) - cy, px, px + 1); }
  }
  S.inks = S.inks.filter(k => (k.age += dt) < INK_T);   // 墨汁：擋住視線幾秒
  for (const k of S.inks) {
    const a = k.age < 3.5 ? 0.92 : 0.92 * (INK_T - k.age) / 1.5, rad = 8 + Math.min(k.age, 1.5) * 14;
    ctx.fillStyle = `rgba(12,10,22,${a})`;
    for (let j = 0; j < 9; j++) { const an = j * 0.7 + k.x, rr = rad * (0.45 + hash(j * 97 + Math.floor(k.x)) * 0.5); ctx.beginPath(); ctx.arc(k.x - cx + Math.cos(an) * rad * 0.5, k.y - cy - k.age * 2 + Math.sin(an) * rad * 0.4, rr, 0, 7); ctx.fill(); }
  }
}

function drawLabels(dt: number): void {
  const c = S.coach, used = new Set<string>(), calling = S.ga > 0 || S.gw > 0;
  for (const d of S.divers.values()) { const p = S.roster.find(q => q.id === d.id); if (p) { place(label('d' + d.id, p.name, COLORS[p.ci]), d.rx, d.ry - 5); used.add('d' + d.id); } }
  place(label('coach', calling ? '教練：集合！' : '教練', '#ffd400'), c.rx, c.ry - (c.st === 2 || calling ? 10 : 5)); used.add('coach');
  for (const p of S.pops) {
    p.age += dt;
    if (p.age >= 1.6) continue;
    p.k ??= 'p' + ++popSeq;
    const el = label(p.k, p.txt, p.col, 'lb pop');
    place(el, p.x, p.y - 6 - p.age * 14); fade(el, p.age > 1.2 ? ((1.6 - p.age) / 0.4).toFixed(2) : '1'); used.add(p.k);
  }
  S.pops = S.pops.filter(p => p.age < 1.6);
  pruneLabels(used);
}

export function drawGame(now: number, dt: number): void {
  const { W, H } = view, c = S.coach, t = now / 1000;
  const ia = clamp((now - (S.snapT || now)) / (S.snapDt || 66), 0, 1.25);   // 目前在兩次更新之間的進度
  c.rx = c.px + (c.x - c.px) * ia; c.ry = c.py + (c.y - c.py) * ia;
  for (const d of S.divers.values()) { d.rx = d.px + (d.x - d.px) * ia; d.ry = d.py + (d.y - d.py) * ia; }
  predictMe(now, dt);   // 加入的人：自己的潛水員照本地算的位置畫
  const me = S.divers.get(S.myId) ?? { rx: c.rx, ry: c.ry };
  view.camX = me.rx - W / 2 + 20; view.camY = H >= WORLD_H + 34 ? -34 : clamp(me.ry - H * 0.62, -34, WORLD_H - H);   // 直放的手機看得到整段水深：鏡頭固定，多的高度是沙地
  const cx = Math.round(view.camX), cy = Math.round(view.camY), fr = Math.floor(t * 4) % 2, blink = Math.floor(t * 4) % 2 === 0;

  drawSea(cx, cy, t);
  drawVision(cx, cy);
  const sy = drawSeabed(cx, cy, t);
  if (S.seed < 0) drawBeach(cx, cy, t);
  const lms: Landmark[] = [];
  for (let z = Math.floor((cx - 200) / ZONE); z <= Math.floor((cx + W + 40) / ZONE); z++) { const L = landmark(S.seed, z); if (L && L.x - cx < W + 20 && L.x + L.w - cx > -20) lms.push(L); }
  for (const L of lms) drawLandmark(L, false, cx, sy, t);
  drawCreatures(cx, cy, t, now);
  if (S.ph === PH.STOP) drawFood(cx, cy, t);
  const shore = S.seed < 0;
  if (S.ph >= PH.DEPLOY && !shore) drawSmb(cx, cy, t);   // 岸潛不打浮力袋
  if ((S.ph === PH.BOTTOM && (S.air <= WARN_AIR || S.gw > 0) && blink) || S.ga > 0 || (S.ph >= (shore ? PH.STOP : PH.DEPLOY) && S.ph <= PH.ASCEND)) drawRing(cx, cy, RING_M, S.ga > 0 ? '#ff6b6b' : '#ffe14d');
  if (S.ph === PH.BOAT && (S.sl > 4 || blink)) drawRing(cx, cy, BOARD_M, '#ff6b6b');
  drawCoach(cx, cy, t, fr);
  drawDivers(cx, cy, t, fr);
  for (const L of lms) drawLandmark(L, true, cx, sy, t);
  if (!shore && BOAT_X + 40 - cx > -10 && BOAT_X - 40 - cx < W && S.ph <= PH.BOTTOM) drawBoatAt(BOAT_X - 34 - cx, -cy, Math.floor(t * 2) % 2, false, t);        // 出發的船
  if (S.ph === PH.BOAT && !shore) drawBoatAt(Math.round(c.rx + 26 + S.sl / SURF_T * 230) - cx, -cy, Math.floor(t * 3) % 2, S.sl > 0.2, t);                      // 來接人的船
  if (S.night) drawNight(cx, cy, t);
  drawEffects(cx, cy, dt);
  if (S.ph < PH.BOAT && S.ph >= PH.BOTTOM && now > nextBubble) { nextBubble = now + 2200 + Math.random() * 1800; sfx.bubbles(); }   // 呼吸的泡泡聲
  drawLabels(dt);
}
