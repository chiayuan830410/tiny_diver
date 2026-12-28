// 房間畫面（潛店）的純計算：版面怎麼排、組氣瓶做到哪一步。不碰網頁元素，規則測試直接用（規格第 2 節「房間畫面」）。
import { ROOM_GEAR as G, ROOM_LOOK, MAX_PLAYERS } from '../rules.js';

/** 人的圖的寬、高，氣瓶在人的左邊往右幾格，一個位子（人加裝備）佔的寬：都是格 */
export const MAN = { w: 18, h: 30, tank: 19, seat: 30 };
/** 窗戶、黑板、防寒衣掛在牆上的同一段高度：上緣在第一排腳底往上幾格、多高（格） */
export const WALL = { up: 91, h: 48 };
const MIN_FEET = WALL.up + 2;      // 一排的時候，腳底最少在第幾格：牆上的東西才不會被切掉
export interface Inset { t: number; r: number; b: number; l: number }
/** 一個位子：x 人的左邊、y 腳底、mid 中間（格）；right：從右邊走進來 */
export interface Seat { x: number; y: number; mid: number; right: boolean }
/** cell：一格是幾個 CSS 像素；W、H：畫布幾格；port：直放兩排各三個；flat：很矮（手機橫放）；rows：每一排腳底在第幾格；pit：一個位子的寬 */
export interface RoomLayout { cell: number; W: number; H: number; port: boolean; flat: boolean; rows: number[]; pit: number; seats: Seat[] }
/** 按鈕那一區從底下往上佔多少、名牌佔多少（CSS 像素；跟 index.html 的樣式一起改） */
const FOOT = { port: 164, flat: 46, row: 124 }, PLATE = 52;

/** w、h：房間畫面多大（CSS 像素）；dpr：螢幕一個 CSS 像素是幾個點（一格一定是整數個點，才不會有的寬有的窄） */
export function roomLayout(w: number, h: number, dpr: number, ins: Inset = { t: 0, r: 0, b: 0, l: 0 }): RoomLayout {
  const port = w < 700 && h > w, flat = !port && h < 534, wide = w - ins.l - ins.r;
  const want = port ? w / 146 : Math.min(h / (flat ? 133 : 178), wide / 272), cell = Math.max(1, Math.floor(want * dpr)) / dpr;
  const W = Math.ceil(w / cell), H = Math.ceil(h / cell), seats: Seat[] = [], x0 = ins.l / cell, per = port ? 3 : MAX_PLAYERS;
  const last = Math.floor((h - ins.b - (port ? FOOT.port : flat ? FOOT.flat : FOOT.row) - (port ? 28 : PLATE)) / cell);   // 最下面一排的腳底最低到哪裡，名牌才不會被按鈕蓋住
  const first = port ? Math.max(Math.min(Math.round(H * 0.455), last - 60), Math.ceil((100 + ins.t) / cell) + MAN.h + 3) : Math.max(MIN_FEET, Math.min(Math.round(H * 0.715), Math.round(H / 2) + 40, last));
  const rows = port ? [first, first + Math.min(80, Math.max(56, last - first))] : [first];
  const pit = Math.min(54, (wide / cell - 6) / per), left = x0 + (wide / cell - pit * per) / 2;
  for (let i = 0; i < MAX_PLAYERS; i++) {
    const c = i % per, mid = left + (c + 0.5) * pit;
    seats.push({ x: Math.round(mid - MAN.seat / 2), y: rows[Math.floor(i / per)], mid, right: c >= Math.ceil((per + 1) / 2) });
  }
  return { cell, W, H, port, flat, rows, pit, seats };
}

export type GearStep = 'walk' | 'bcd' | 'strap' | 'lift' | 'screw' | 'air' | 'gauge' | 'ok' | 'done';
const STEPS = ['bcd', 'strap', 'lift', 'screw', 'air', 'gauge', 'ok'] as const;
/** 走進來了 since 秒的人現在在做什麼：part 這一步做到幾成；x 走路時人在哪裡（格）；b 站定之後幾秒 */
export function gearAt(s: Seat, W: number, since: number): { step: GearStep; part: number; x: number; b: number } {
  const from = s.right ? W + 8 : -MAN.w - 8, need = Math.abs(s.x - from) / G.walk, b = since - need;
  if (b < 0) { const part = Math.max(0, since) / need; return { step: 'walk', part, x: from + (s.x - from) * part, b }; }
  let t0 = 0;
  for (const step of STEPS) { if (b < G[step]) return { step, part: (b - t0) / (G[step] - t0), x: s.x, b }; t0 = G[step]; }
  return { step: 'done', part: 0, x: s.x, b };
}
/** 組好的人是不是正在看殘壓：大家照同一個時鐘，一起看、一起放下（各看各的會很亂） */
export const lookNow = (t: number): boolean => t % ROOM_LOOK.every < ROOM_LOOK.sec;
