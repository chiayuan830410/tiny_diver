// 不在潛水時的背景：選單（教練游來游去）和結算（大家爬上船）。
// 背景（天空、海、船、沙灘）還沒照新的解析度重畫：這個檔裡的座標是上一版的像素，背景畫在 oldart.ts 的小畫布上再放大；人是新畫的圖，先記下位置，背景貼上去之後才畫。
import { COLORS, ART_CELL as C, SHILANG, ASHORE_WALK, SHORE_WALK, TANK_SWAP } from '../rules.js';
import { Result } from '../sim/types.js';
import { ctx as screen, view, label, place as placePx, pruneLabels, clearLabels, mix, beginFrame } from './view.js';
import { COACH, diverOf, CROWN, AT, BOAT, Person, Diver, Sprite, waded } from './sprites.js';
import { BOAT_ART } from './boatart.js';
import { K, ctx, openLow, blitLow, drawPalm, drawParasol } from './oldart.js';
import { dryLine } from './seascape.js';
import { isShilang } from '../terrain.js';
import { drawHomeDeck, homeStep } from './shilang.js';
import { menuSwim, walkAshore, ashoreSecs, boardShip, boardSecs, AshoreRoute } from './scenepath.js';

/** 上一版站著的人有多高（像素）：爬梯子、名字的位置還是照這個高度排的 */
const STAND_H = 10;
/** 這一格要畫的人：img 哪一張圖；(x, y) 上一版的像素；feet = 站著的（x 是左邊、y 是腳底），不然是游泳的（圖的中心）；crown 戴皇冠（crownAt：在圖的第幾格，沒給就是揮手的位置）；sea：站在水裡的，水面在哪個高度；tank：換氣瓶時的氣瓶，左上角在圖的第幾格 */
interface Who { img: HTMLCanvasElement; s: Sprite; x: number; y: number; feet: boolean; crown?: boolean; crownAt?: readonly number[]; sea?: number; tank?: { s: Sprite; at: readonly number[] } }
const people: Who[] = [];
/** 圖都是朝右的：往左走要傳 left，不然會倒退。皇冠只有站定（朝右）的時候戴 */
const stand = (s: Sprite, x: number, y: number, crown = false, left = false, sea?: number): void => { people.push({ img: left ? s.l : s.r, s, x, y, feet: true, crown, sea }); };
const swim = (s: Sprite, x: number, y: number, left = false): void => { people.push({ img: left ? s.l : s.r, s, x, y, feet: false }); };
/** 船潛結算站在甲板上的人：換氣瓶換到第幾步（-1 還沒開始，先背著用完的好好站著）；換完的第一名揮手 */
function standSwap(P: Diver, step: number, x: number, y: number, first: boolean): void {
  const { steps } = TANK_SWAP;
  if (step >= steps.length && first) { stand(P.waveFull, x, y, true); return; }
  const q = steps[Math.min(Math.max(0, step), steps.length - 1)], s = P.swap[q.pose];
  people.push({ img: s.r, s, x, y, feet: true, crown: first, crownAt: q.pose === 'down' ? AT.crownDown : AT.crown, tank: q.tank ? { s: P.tank[q.tank], at: q.at } : undefined });
}
function drawPeople(): void {
  screen.imageSmoothingEnabled = false;
  for (const p of people) {
    const w = p.s.w * C, h = p.s.h * C, left = Math.round(p.feet ? p.x * K : p.x * K - w / 2), top = Math.round(p.feet ? p.y * K - h : p.y * K - h / 2);
    const line = p.sea === undefined ? p.s.h : Math.max(0, Math.round((p.sea * K - top) / C));   // 從圖的第幾列開始在水裡
    if (p.tank) screen.drawImage(p.tank.s.r, left + p.tank.at[0] * C, top + p.tank.at[1] * C, p.tank.s.w * C, p.tank.s.h * C);   // 先畫氣瓶，手才蓋得住
    screen.drawImage(line < p.s.h ? waded(p.img, line, !!RES.res[0]?.log.night) : p.img, left, top, w, h);
    const [cx, cy] = p.crownAt ?? AT.crown;
    if (p.crown) screen.drawImage(CROWN.r, left + cx * C, top + cy * C, CROWN.w * C, CROWN.h * C);
  }
  people.length = 0;
}
/** 名字：位置是上一版的像素 */
const place = (el: HTMLElement, x: number, y: number): void => placePx(el, x * K, y * K);
/** 小畫布看到的範圍（上一版的像素） */
const lowSize = (): { W: number; H: number } => ({ W: Math.round(view.W / K), H: Math.round(view.H / K) });

/** 結算的船：船頭朝右、船尾（梯子）在左邊，大家從那裡上船。x：船尾的邊在哪裡；deck：甲板多高（都是上一版的像素） */
const STERN = 66;   // 船尾的邊在 BOAT_X 右邊幾格
const boatAt = (W: number, y0: number, t: number): { x: number; deck: number } => ({ x: Math.round(W * 0.07), deck: y0 - (BOAT_ART.at[1] - BOAT_ART.deck) * C / K + Math.floor(t * 2) % 2 * C / K });
const BOAT_LEFT = (BOAT.back.w - BOAT_ART.at[0] - STERN) * C / K;   // 圖的左邊（梯子）比船尾的邊多出多少
const BOAT_LEN = (BOAT_ART.at[0] + STERN) * C / K;                  // 船尾到船頭
function drawResultBoat(front: boolean, now: number): void {
  const { W, H } = lowSize(), b = boatAt(W, Math.round(H * 0.62), now / 1000), s = front ? BOAT.front : BOAT.back;
  screen.drawImage(s.l, Math.round((b.x - BOAT_LEFT) * K), Math.round(b.deck * K) - BOAT_ART.deck * C, s.w * C, s.h * C);
}

export const RES = { on: false, res: [] as Result[], t0: 0 };
const atShilang = (): boolean => isShilang(RES.res[0]?.log.seed ?? 1);

export function drawIdle(now: number): void {
  const { W, H } = lowSize(), t = now / 1000;
  beginFrame(); openLow(0, view.W, view.H);
  for (let y = 0; y < H; y += 6) { const f = y / H * 0.7; ctx.fillStyle = `rgb(${mix(58, 6, f)},${mix(168, 36, f)},${mix(222, 88, f)})`; ctx.fillRect(0, y, W, 6); }
  const coach = menuSwim(t);
  swim(COACH.swim[Math.floor(t * 4) % 2], W / 2 + coach.dx, H / 2 + 3, coach.left);
  blitLow(0); drawPeople();
  clearLabels();
}

/** 有上船的潛水員一個一個游到船尾、爬梯子上船、站在甲板上，到齊了一起換氣瓶；第一名戴皇冠；沒上船的留在海裡漂 */
/** 結算的背景。夜潛的結算也是晚上：畫完之後整個壓暗，再加一盞暖色的燈（船艙的燈或沙灘的營火） */
export function drawResult(now: number): void {
  beginFrame(); openLow(0, view.W, view.H);
  drawResultScene(now);
  const L0 = RES.res[0]?.log, byBoat = (L0?.seed ?? 1) > 0;
  blitLow(0); if (byBoat) drawResultBoat(false, now);
  if (atShilang()) { const { W, H } = lowSize(), y0 = Math.round(H * 0.62); drawHomeDeck(screen, y0 * K, ashoreRoute(W, 0).off, x => landAt(W, y0, x / K) * K); }   // 石朗：走回木棧道
  drawPeople(); if (byBoat) drawResultBoat(true, now);
  if (!L0?.night) return;
  openLow(1, view.W, view.H);
  const W = view.W / K + 2, H = view.H / K + 2, t = now / 1000, y0 = Math.round(lowSize().H * 0.62), shore = L0.seed < 0, boat = boatAt(lowSize().W, y0, t);
  ctx.fillStyle = 'rgba(3,7,22,0.5)'; ctx.fillRect(0, 0, W, H);
  const lx = shore ? Math.round(lowSize().W * 0.22) : Math.round(boat.x - BOAT_LEFT + (BOAT.back.w - BOAT_ART.lamp[0]) * C / K), ly = atShilang() ? y0 - 26 : shore ? y0 - 12 : Math.round(boat.deck - (BOAT_ART.deck - BOAT_ART.lamp[1]) * C / K), r = (shore ? 90 : 70) * (1 + Math.sin(t * 9) * 0.04);
  const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, r); g.addColorStop(0, 'rgba(255,214,130,0.5)'); g.addColorStop(0.5, 'rgba(255,190,100,0.22)'); g.addColorStop(1, 'rgba(255,180,90,0)');
  ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(lx - r, ly - r, r * 2, r * 2); ctx.globalCompositeOperation = 'source-over';
  if (atShilang()) { const fl = Math.floor(t * 8) % 2; ctx.fillStyle = '#8a5a2b'; ctx.fillRect(lx, ly + 3, 1, 14); ctx.fillStyle = '#ff9a2e'; ctx.fillRect(lx - 1, ly - fl, 3, 3 + fl); ctx.fillStyle = '#ffe14d'; ctx.fillRect(lx, ly + 1, 1, 1); }   // 木棧道旁的火把
  else if (shore) { const fl = Math.floor(t * 8) % 3; ctx.fillStyle = '#5b3a1a'; ctx.fillRect(lx - 6, ly + 8, 12, 2); ctx.fillStyle = '#ff9a2e'; ctx.fillRect(lx - 2 + fl, ly + 2 - fl, 4, 6 + fl); ctx.fillStyle = '#ffe14d'; ctx.fillRect(lx - 1, ly + 5, 3, 3); }   // 營火
  else { ctx.fillStyle = '#ffe9a0'; ctx.fillRect(lx - 1, ly, 3, 3); }   // 船艙上的燈
  blitLow(1);
}
function drawResultScene(now: number): void {
  const { W, H } = lowSize(), t = now / 1000, ts = (now - RES.t0) / 1000, y0 = Math.round(H * 0.62), bob = Math.floor(t * 2) % 2, night = !!RES.res[0]?.log.night;
  view.camX = 0; view.camY = 0;
  if (night) {   // 夜空：月亮和星星
    ctx.fillStyle = '#0b1233'; ctx.fillRect(0, 0, W, y0);
    ctx.fillStyle = '#fff6c8'; ctx.fillRect(W - 34, 12, 10, 10); ctx.fillStyle = '#0b1233'; ctx.fillRect(W - 30, 10, 8, 8);
    for (let k = 0; k < 30; k++) { const sx = (k * 97 + 13) % W, sy = (k * 53 + 7) % Math.max(1, y0 - 8); if (Math.floor(t * 2 + k) % 7) { ctx.fillStyle = k % 3 ? '#cfd8ff' : '#ffffff'; ctx.fillRect(sx, sy, 1, 1); } }
  } else {
  ctx.fillStyle = '#bfe6ff'; ctx.fillRect(0, 0, W, y0);
  ctx.fillStyle = '#fff2a8'; ctx.fillRect(W - 34, 12, 12, 12); ctx.fillStyle = '#fff';
  for (let j = 0; j < 3; j++) { const x = (j * 110 + Math.floor(t * 3)) % (W + 40) - 30; ctx.fillRect(x, 16 + j * 9, 24, 3); ctx.fillRect(x + 6, 13 + j * 9, 12, 3); }
  }
  for (let y = y0; y < H; y += 6) { const f = (y - y0) / (H - y0) * 0.5; ctx.fillStyle = `rgb(${mix(70, 8, f)},${mix(180, 44, f)},${mix(228, 98, f)})`; ctx.fillRect(0, y, W, 6); }
  ctx.fillStyle = '#d8f3ff'; for (let x = 0; x < W; x += 4) ctx.fillRect(x, y0 + (Math.floor(x / 4 + t * 3) % 2), 4, 2);
  if ((RES.res[0]?.log.seed ?? 1) < 0) { drawShoreResult(W, H, t, ts, y0); return; }   // 岸潛：大家走上沙灘
  const { x: bx, deck: dk } = boatAt(W, y0, t);
  const used = new Set<string>(), aboard = RES.res.filter(r => !r.out), left = RES.res.filter(r => r.out);
  const gap = Math.min(13, 54 / Math.max(1, aboard.length)), cxp = bx + 1 + aboard.length * gap;   // 甲板站得下 7 個人（跟出發時一樣密）；人少就站開一點
  const nameUp = (i: number) => STAND_H + (i % 2 ? 7 : 12);   // 站得密，相鄰的名字一高一低才不會疊在一起
  stand(COACH.wave, cxp, dk); place(label('rc', '教練', '#ffd400'), cxp + 5, dk - nameUp(aboard.length)); used.add('rc');
  aboard.forEach((r, i) => {
    const { pose, part, step } = boardShip(i, aboard.length, ts), ladder = bx - 4, slot = bx + 1 + i * gap, P = diverOf(r), el = label('r' + r.id, r.name, COLORS[r.ci]);
    used.add('r' + r.id);
    if (pose === 'swim') { const x = Math.round(bx - 34 + part * 22), y = y0 + 3; swim(P.swim[Math.floor(t * 4) % 2], x, y + bob); place(el, x, y - 6); return; }   // 游向船尾
    const x = Math.round(pose === 'climb' ? ladder : ladder + (slot - ladder) * part);
    let y = pose === 'climb' ? dk + 6 + STAND_H - part * (6 + STAND_H) : dk;
    if (i === 0 && step >= TANK_SWAP.steps.length) y -= Math.abs(Math.sin(t * 5)) * 3;   // 換好了，第一名開心地跳
    standSwap(P, step, x, y, i === 0); place(el, x + 5, y - (i ? nameUp(i) : STAND_H + 11));
  });
  left.forEach((r, j) => {
    const beside = bx + BOAT_LEN + 12 + left.length * 20 < W;   // 船頭前面放得下就漂在那裡；直放的手機放不下，漂在船下面
    const x = (beside ? bx + BOAT_LEN + 18 : bx + 14) + j * 20, y = y0 + (beside ? 4 : 16) + ((Math.floor(t * 2) + j) % 2);
    swim(diverOf(r).swim[0], x, y, true); place(label('r' + r.id, r.name + '（沒上船）', '#ff8a8a'), x, y - 6); used.add('r' + r.id);
  });
  pruneLabels(used);
}

/** 岸潛結算的沙灘（W：小畫布的寬，都是上一版的像素）：水邊、教練站哪裡（最裡面）；斜坡入水那一側每往右 1 格深 SLOPE 格 */
const beachOf = (W: number): { edge: number; coach: number } => ({ edge: Math.round(W * 0.55), coach: Math.round(W * 0.07) });
const SLOPE = 0.3;
/** 沙灘往左變高、往右沒入水裡。石朗是很平的礁石灘 */
const landAt = (W: number, y0: number, x: number): number => { const { edge } = beachOf(W); return y0 - Math.min(14, Math.max(0, (edge - x) * (atShilang() ? SHILANG.landSlope : 0.25))) + (x > edge ? Math.min(30, (x - edge) * SLOPE) : 0); };
/** 第 i 個人（0 是教練）上岸的路線（像素，身體中間的位置）：游到腰深的地方，再走到自己的位置 */
function ashoreRoute(W: number, i: number): AshoreRoute {
  const { edge, coach } = beachOf(W);
  return { off: edge * K + SHORE_WALK.waist / SLOPE, slot: (coach + (i ? 3 + i * 13 : 0)) * K + COACH.waveCarry.w * C / 2 };
}
/** 上船、上岸的動畫演幾秒，之後才跳出結算 */
export function sceneSecs(res: Result[]): number {
  const n = res.filter(r => !r.out).length, shore = (res[0]?.log.seed ?? 1) < 0;
  if (!shore) return n ? boardSecs(n) : 1.2;
  return Math.max(...Array.from({ length: n + 1 }, (_, i) => ashoreSecs(i, ashoreRoute(lowSize().W, i)))) + ASHORE_WALK.stay;
}
/** 岸潛的結算：教練帶頭，有上岸的跟著一個一個游到腰深、站起來脫蛙鞋、拿著走上沙灘站好；第一名戴皇冠；沒上岸的留在海裡漂 */
function drawShoreResult(W: number, H: number, t: number, ts: number, y0: number): void {
  const { edge } = beachOf(W), used = new Set<string>(), ashore = RES.res.filter(r => !r.out), left = RES.res.filter(r => r.out);
  const landY = (x: number) => landAt(W, y0, x), off = ashoreRoute(W, 0).off, footY = (x: number) => atShilang() ? homeStep(x * K, y0 * K, off, q => landY(q / K) * K) / K : landY(x);
  for (let x = 0; x < W; x += 2) { const y = Math.round(landY(x)), dry = y0 + Math.round(dryLine(Math.round(x * K / C)) * C / K); ctx.fillStyle = '#c9b07a'; ctx.fillRect(x, y, 2, H - y); ctx.fillStyle = '#ecdcae'; ctx.fillRect(x, y, 2, Math.max(0, dry - y)); }   // 比水面高的那一層是乾的
  ctx.fillStyle = '#d8f3ff'; for (let x = edge; x < W; x += 4) ctx.fillRect(x, y0 + (Math.floor(x / 4 + t * 3) % 2), 4, 2);
  drawPalm(Math.round(W * 0.03), Math.round(landY(W * 0.03)), 44, 6, t); if (!atShilang()) drawPalm(Math.round(W * 0.4), Math.round(landY(W * 0.4)), 36, -5, t); if (!atShilang()) drawParasol(Math.round(W * 0.3), Math.round(landY(W * 0.3)));   // 熱帶沙灘
  [{ id: 'c', name: '教練', color: '#ffd400', P: COACH }, ...ashore.map(r => ({ id: r.id, name: r.name, color: COLORS[r.ci], P: diverOf(r) }))].forEach(({ id, name, color, P }, i) => {
    const p = walkAshore(i, ts, ashoreRoute(W, i)), x = p.x / K, there = p.pose === 'there', first = i === 1; let y = footY(x), top = STAND_H;
    used.add('r' + id);
    if (p.pose === 'swim') { y = y0 + 3; top = 0; swim(P.swim[Math.floor(t * 4) % 2], x, y, true); }
    else {
      if (there && first) y -= Math.round(Math.abs(Math.sin(t * 5)) * 3);   // 第一名開心地跳
      const s = p.pose === 'doff' ? P.don[p.frame] : p.pose === 'walk' ? P.walk[p.frame] : P.waveCarry;
      stand(s, x - s.w * C / K / 2, y, there && first, !there, y0);
    }
    place(label('r' + id, name, color), x, y - top - (first ? 11 : 7));
  });
  left.forEach((r, j) => {
    const x = edge + 60 + j * 20, y = y0 + 4 + ((Math.floor(t * 2) + j) % 2);
    swim(diverOf(r).swim[0], x, y, true); place(label('r' + r.id, r.name + '（沒上岸）', '#ff8a8a'), x, y - 6); used.add('r' + r.id);
  });
  pruneLabels(used);
}
