// 房間畫面：潛店裡六個位子，加入的人走進來組氣瓶（規格第 2 節「房間畫面」）。畫布一個像素是圖的一格，由樣式放大。
import { COLORS, LOOKS, Look, MAX_PLAYERS } from '../rules.js';
import { $ } from './dom.js';
import { S } from './state.js';
import { sprite, shade, lookPal, Sprite } from './sprites.js';
import { DIVER_ART } from './diverart.js';
import { ROOM_ART as A } from './roomart.js';
import { roomLayout, gearAt, lookNow, RoomLayout, Seat, MAN, WALL } from './roompath.js';

const INK = '#14141c', STEEL = A.pal.t, LEAD = 1e6;   // LEAD：早就組好了（秒）
/** sleeve、hand、skin：袖子、手、臉的顏色；eyes：眼睛在頭的第幾格（眨眼用） */
interface Diver { head: Sprite; stand: Sprite; walk: Sprite[]; bcd: Sprite; sleeve: string; hand: string; skin: string; eyes: readonly (readonly number[])[] }
const TANK = sprite(A.tank, A.pal);
const dressed = (look: Look, c: string): Diver => {
  const a = DIVER_ART.looks[look].room, pal = lookPal(look, c), of = (rows: readonly string[]): Sprite => sprite(rows, pal);
  return { head: of(a.head), stand: of(a.stand), walk: a.walk.map(of), bcd: sprite(A.bcd, { ...A.pal, [A.suit[0]]: c, [A.suit[1]]: shade(c, 0.7) }), sleeve: pal[a.sleeve], hand: pal[a.hand], skin: pal.s, eyes: a.eyes };
};
const DIVERS = Object.fromEntries(LOOKS.map(k => [k, COLORS.map(c => dressed(k, c))])) as Record<Look, Diver[]>;

const size = { w: 0, h: 0 };   // 上次排版時房間多大（CSS 像素）
let L: RoomLayout | null = null, g: CanvasRenderingContext2D;
/** 誰在什麼時候走進來的（秒）；code：哪一間房間 */
const came = new Map<string, number>();
let inRoom = '';

/** 房間的人變了：第一次看到的人現在走進來。我剛進來的時候，本來就在的人早就組好了 */
export function syncRoom(code: string): void {
  const now = performance.now() / 1000, fresh = code !== inRoom;
  if (fresh) { came.clear(); inRoom = code; }
  for (const id of came.keys()) if (!S.roster.some(p => p.id === id)) came.delete(id);
  for (const p of S.roster) if (!came.has(p.id)) came.set(p.id, fresh && p.id !== S.myId ? now - LEAD : now);
  placeRoom();
}
/** 離開房間：下次進來重新走一次 */
export function forgetRoom(): void { inRoom = ''; came.clear(); }

/** 照房間現在的大小排畫布和黑板 */
function arrange(box: HTMLElement, w: number): RoomLayout {
  const pad = getComputedStyle($('roomSafe')), ins = { t: parseFloat(pad.paddingTop), r: parseFloat(pad.paddingRight), b: parseFloat(pad.paddingBottom), l: parseFloat(pad.paddingLeft) };
  box.dataset.lay = w < 700 && innerHeight > w ? 'port' : 'row';   // 先定版面，最小高度才會對
  size.w = w; size.h = box.clientHeight;
  const R = roomLayout(w, size.h, window.devicePixelRatio || 1, ins), { cell, W, H } = R, cv = $<HTMLCanvasElement>('roomCv'), sign = $('roomSign'), tall = WALL.h * cell;
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  cv.style.width = W * cell + 'px'; cv.style.height = H * cell + 'px';
  box.classList.toggle('flat', R.flat); box.classList.toggle('small', !R.port && tall < 165); box.classList.toggle('tiny', !R.port && tall < 135);
  sign.style.top = R.port ? '' : (R.rows[0] - WALL.up) * cell + 'px'; sign.style.height = R.port ? '' : tall + 'px';
  $('lobbyLink').style.top = sign.offsetTop + sign.offsetHeight + 4 + 'px';
  box.style.setProperty('--pit', Math.floor((R.pit - 1) * cell) + 'px');
  return R;
}
/** 照視窗大小重排：畫布、黑板、六個名牌。座位跟著顏色走，中間有人離開時別人不會換位子 */
export function placeRoom(): void {
  const box = $('scrLobby'), w = box.clientWidth; if (!w) return;
  const typing = !!$('lobbyList').querySelector('input:focus') && w === size.w;   // 手機打名字時鍵盤會把視窗擠矮：照原本的大小，不然整間店會跳一下
  box.style.minHeight = typing ? size.h + 'px' : '';
  if (!L || !typing) L = arrange(box, w);
  const { cell, seats } = L;
  const free = seats.map((_, i) => i).filter(i => !S.roster.some(p => p.ci === i)), put = (li: HTMLElement, i: number): void => {
    const s = seats[i], half = li.classList.contains('edit') ? li.offsetWidth / 2 + 4 : 0;   // 改名的輸入框比位子寬：靠邊的往裡面推
    li.style.left = Math.max(half, Math.min(w - half, s.mid * cell)) + 'px'; li.style.top = (s.y + 3) * cell + 'px';
  };
  for (const li of $('lobbyList').children as HTMLCollectionOf<HTMLElement>) put(li, +li.dataset.ci!);
  [...$('lobbyEmpty').children].forEach((li, k) => { if (k < free.length) put(li as HTMLElement, free[k]); });
}

/* ---------- 畫圖的小工具（單位都是格） ---------- */
const box = (x: number, y: number, w: number, h: number, c: string): void => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
function line(x0: number, y0: number, x1: number, y1: number, c: string, w = 1, h = w): void {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let k = 0; k <= n; k++) box(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, w, h, c);
}
const put = (s: Sprite, x: number, y: number): void => g.drawImage(s.r, Math.round(x), Math.round(y));
/** 手臂：從肩膀到手，手肘往下垂一點 */
function arm(P: Diver, sx: number, sy: number, hx: number, hy: number, bend: number): void {
  const ex = (sx + hx) / 2 - 1, ey = (sy + hy) / 2 + bend;
  line(sx, sy, ex, ey, P.sleeve, 3); line(ex, ey, hx, hy, P.sleeve, 3, 2); box(hx + 1, hy, 3, 3, P.hand);
}
type Pt = readonly [number, number];
/** 近的手、遠的手：手的位置從人的左邊、腳底算起 */
const near = (P: Diver, x: number, y: number, h: Pt, bend = 3): void => arm(P, x + 5, y - 16, x + h[0], y + h[1], bend);
const far = (P: Diver, x: number, y: number, h: Pt): void => arm(P, x + 11, y - 17, x + h[0], y + h[1], 2);
function body(P: Diver, img: Sprite, x: number, y: number, breath: boolean, blink: boolean): void {
  put(img, x, y - MAN.h); put(P.head, x, y - MAN.h + (breath ? 1 : 0));
  if (blink) for (const [ex, ey] of P.eyes) box(x + ex, y - MAN.h + ey + (breath ? 1 : 0), 1, 1, P.skin);
}
const second = (x: number, y: number): void => { box(x, y, 4, 4, INK); box(x + 1, y + 1, 2, 2, STEEL); };           // 二級頭
const octo = (x: number, y: number): void => { box(x, y, 4, 4, A.pal.y); box(x + 1, y + 1, 2, 2, '#a87800'); };      // 備用二級頭（黃色）
const gauge = (x: number, y: number, on: boolean): void => { box(x, y, 5, 5, INK); box(x + 1, y + 1, 3, 3, on ? '#7dff7d' : A.pal.f); box(x + 2, y + 2, 1, 1, INK); };
/** 裝在氣瓶上的調節器。x、y：氣瓶的左邊和底；held：殘壓表拿在手上，不畫垂下來的那一條 */
function reg(x: number, y: number, held: boolean, on: boolean): void {
  box(x + 1, y - 22, 5, 4, INK); box(x + 2, y - 21, 2, 1, STEEL);
  line(x, y - 20, x - 3, y - 17, INK); line(x - 3, y - 17, x - 4, y - 10, INK); octo(x - 6, y - 9);
  line(x + 6, y - 20, x + 9, y - 17, INK); line(x + 9, y - 17, x + 10, y - 12, INK); second(x + 8, y - 12);
  if (!held) { line(x + 5, y - 19, x + 7, y - 14, INK); line(x + 7, y - 14, x + 7, y - 6, INK); gauge(x + 5, y - 6, on); }
}
/** 還沒裝上去的調節器：一整串 */
function loose(x: number, y: number): void {
  box(x, y, 5, 4, INK); box(x + 1, y + 1, 2, 1, STEEL); line(x, y + 3, x - 2, y + 8, INK); octo(x - 4, y + 8); line(x + 4, y + 3, x + 6, y + 9, INK); second(x + 4, y + 9);
}
const ease = (v: number): number => { const k = Math.max(0, Math.min(1, v)); return k * k * (3 - 2 * k); };

/* ---------- 潛店 ---------- */
function wetsuit(x: number, y: number, c: string, d: string): void {
  box(x + 2, y - 3, 5, 1, STEEL); box(x + 4, y - 5, 1, 2, STEEL); box(x + 1, y - 2, 7, 10, c); box(x - 1, y - 1, 2, 8, d); box(x + 8, y - 1, 2, 8, d);
  box(x + 1, y + 8, 3, 9, c); box(x + 5, y + 8, 3, 9, d); box(x + 4, y - 2, 1, 8, '#22303c');
}
function fins(x: number, y: number, c: string): void { for (const d of [0, 6]) { box(x + d, y, 3, 3, '#22303c'); box(x + d - 1, y + 3, 5, 8, c); } }
function mask(x: number, y: number, c: string): void {
  box(x, y, 9, 5, c); for (const d of [1, 5]) box(x + d, y + 1, 3, 3, '#9adcf8'); for (const d of [-1, 9]) box(x + d, y + 1, 1, 2, '#22303c');
}
const WOOD = '#7a4e2c', NAVY = ['#30485c', '#22303c'], TEAL = ['#3f7f9c', '#2d5f78'], RUST = ['#c96a4a', '#994a30'];
function shop(R: RoomLayout, t: number): void {
  const { W, H, rows, port } = R, floor = rows[0] - 9, top = rows[0] - WALL.up, low = top + WALL.h;
  box(0, 0, W, floor, '#e9d9b4'); for (let x = 0; x < W; x += 16) box(x, 0, 1, floor, '#dcc99e');   // 牆
  box(0, floor - 24, W, 24, '#cfe0dc'); for (let x = 8; x < W; x += 16) box(x, floor - 24, 1, 24, '#bfd4cf');   // 人後面的牆板：素的，人才看得清楚
  box(0, floor - 25, W, 1, '#8fb0ac'); box(0, floor - 3, W, 3, '#8fb0ac');
  box(0, floor, W, H - floor, '#a8754a');
  for (let y = floor, i = 0; y < H; y += 8, i++) { box(0, y, W, 1, '#94643c'); for (let x = i % 2 * 28; x < W; x += 56) box(x, y, 1, 8, '#94643c'); }   // 木地板
  if (port) {   // 直放的牆比較窄、上面是黑板：只掛面鏡和蛙鞋
    box(6, low - 2, 40, 2, WOOD); ['#d94f4f', TEAL[0], '#e0a020'].forEach((c, i) => mask(9 + i * 13, low - 7, c));
    box(W - 50, low - 19, 44, 2, WOOD); [TEAL[0], '#e0a020', '#d94f4f'].forEach((c, i) => fins(W - 46 + i * 14, low - 15, c));
  } else {      // 窗戶、黑板（網頁元素）、防寒衣：上緣和下緣都對齊
    box(6, top, 62, WALL.h, WOOD); box(8, top + 2, 58, 44, '#9adcf8'); box(8, top + 22, 58, 24, '#3fa7d6'); box(8, top + 39, 58, 7, '#ecdcae');
    box(10 + Math.floor(t * 2) % 48, top + 28, 6, 1, '#d8f3ff'); box(36, top + 2, 2, 44, WOOD);
    box(W - 70, top, 64, 2, WOOD); [NAVY, TEAL, NAVY, RUST, NAVY].forEach(([c, d], i) => wetsuit(W - 66 + i * 12, top + 8, c, d));
    box(W - 70, low - 2, 64, 2, WOOD); ['#d94f4f', TEAL[0], '#e0a020', NAVY[0]].forEach((c, i) => mask(W - 66 + i * 15, low - 7, c));
  }
  for (const y of rows) { box(4, y - 3, W - 8, 8, '#3d6f86'); box(4, y + 4, W - 8, 1, '#2c5264'); box(4, y - 3, W - 8, 1, '#5b90a8'); }   // 橡膠墊
}

/** 走進來的人：雙手抱著 BCD，手上掛著調節器 */
function walkIn(P: Diver, s: Seat, x: number, t: number): void {
  const y = s.y, f = Math.floor(t * 7) % 2;
  g.save();
  if (s.right) { g.translate(2 * Math.round(x) + MAN.w, 0); g.scale(-1, 1); }   // 圖都朝右：從右邊來的整個人左右相反
  far(P, x, y, [13, -15]); body(P, P.walk[f], x, y, false, false);
  put(P.bcd, x + 11, y - 21 - f); loose(x + 14, y - 25 - f); arm(P, x + 5, y - 16, x + 13, y - 13 - f, 2);
  g.restore();
}
/** 站在位子上的人和他的裝備 */
function assemble(P: Diver, s: Seat, step: Exclude<ReturnType<typeof gearAt>['step'], 'walk'>, part: number, b: number, t: number, i: number): void {
  const { x, y } = s, TX = MAN.tank, tx = x + TX, blink = (t + i * 1.3) % 4.1 < 0.12, man = (): void => body(P, P.stand, x, y, Math.sin(t * 1.8 + i) > 0.3, blink);
  if (step !== 'bcd') put(P.bcd, tx - 2, y - 16);
  switch (step) {
    case 'bcd': {   // 先抬高，再從上面套下去
      const up = part < 0.45 ? 8 + ease(part / 0.45) * 8 : 16 - ease((part - 0.45) / 0.55) * 16, dx = -6 + ease(part / 0.45) * 6;
      far(P, x, y, [TX + 3 + dx, -11 - up]); man(); loose(x + 2, y - 13); put(P.bcd, tx - 2 + dx, y - 16 - up); near(P, x, y, [TX - 4 + dx, -9 - up]); return;
    }
    case 'strap': { const j = Math.sin(b * 14) > 0 ? 1 : 0; loose(x - 7, y - 13); far(P, x, y, [TX + 2, -14]); man(); near(P, x, y, [TX - 2 - j, -9]); return; }
    case 'lift': {
      const k = ease(part), rx = -6 + (TX + 7) * k, ry = -13 - 9 * k - Math.sin(k * Math.PI) * 5;
      far(P, x, y, [rx + 1, ry + 3]); man(); loose(x + rx, y + ry); near(P, x, y, [rx - 3, ry + 1], 2); return;
    }
    case 'screw': { const j = Math.round(Math.sin(b * 13) * 1.4); reg(tx, y, false, false); far(P, x, y, [TX + 3 - j, -23]); man(); near(P, x, y, [TX - 2 + j, -20]); return; }
    case 'air': {   // 開氣瓶：閥頭噴一點氣
      reg(tx, y, false, false);
      for (let n = 0; n < 5; n++) { const r = (part * 2 + n / 5) % 1, d = r < 0.6 ? 2 : 1; box(tx + 3 + Math.cos(n * 2.4) * r * 9, y - 23 - r * 8, d, d, '#ffffff'); }
      man(); near(P, x, y, [TX - 1, -20 + (Math.sin(b * 10) > 0 ? 1 : 0)]); return;
    }
    case 'ok': {
      const j = Math.sin(b * 9) > 0 ? 1 : 0;
      reg(tx, y, false, true); man(); near(P, x, y, [15, -22 - j], 1);
      box(x + 17, y - 25 - j, 1, 3, P.hand); box(x + 19, y - 26 - j, 1, 4, P.hand); return;
    }
    default:
      if (step === 'gauge' || lookNow(t)) {   // 把殘壓表拿到眼前
        reg(tx, y, true, true); line(tx + 5, y - 19, tx + 2, y - 15, INK); line(tx + 2, y - 15, x + 19, y - 16, INK); man(); near(P, x, y, [11, -16]); gauge(x + 15, y - 20, true);
      } else { reg(tx, y, false, true); man(); near(P, x, y, [TX - 3, -17]); }   // 手扶著氣瓶等
  }
}

export function drawRoom(nowMs: number): void {
  if (!L) return;
  const t = nowMs / 1000, R = L; g = $<HTMLCanvasElement>('roomCv').getContext('2d')!;
  shop(R, t);
  const coming: (() => void)[] = [];
  for (let i = 0; i < MAX_PLAYERS; i++) {
    const s = R.seats[i], p = S.roster.find(q => q.ci === i), at = p && came.get(p.id);
    box(s.x + MAN.tank - 2, s.y, 13, 2, 'rgba(0,0,0,.18)'); put(TANK, s.x + MAN.tank, s.y - TANK.h);
    if (!p || at === undefined) continue;
    const { step, part, x, b } = gearAt(s, R.W, t - at), P = DIVERS[p.look ?? LOOKS[0]][i];
    if (step === 'walk') { coming.push(() => walkIn(P, s, x, t)); continue; }
    g.globalAlpha = p.off ? 0.45 : 1; assemble(P, s, step, part, b, t, i); g.globalAlpha = 1;   // 斷線的人變淡
  }
  for (const f of coming) f();   // 走進來的人走在大家前面
}
