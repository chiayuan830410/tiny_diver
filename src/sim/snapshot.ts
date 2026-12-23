// 主機把遊戲狀態壓成精簡的陣列送給每個玩家。格式改這裡，client/state.ts 的 applySnap 要跟著改。
import { VIEW_X, VIEW_Y, VIEW_W, WORLD_H, NET_KEY, NET_FAR, NET_MARGIN } from '../rules.js';
import { tripPose } from './surfacing.js';
import { SPECIES } from '../species.js';
import { r1 } from '../util.js';
import { chasing } from './coach.js';
import { Game, Creature, Diver, GEvent, PH } from './types.js';
import { reachExt } from './touch.js';

/** 生物在畫面上的樣子 */
export const LOOK = { NORMAL: 0, HIDE: 1, UP: 2, WARN: 3, CHARGE: 4, GRAZE: 5, PUFF: 6, LEAP: 7, CLEAN: 8, SLEEP: 9 } as const;

export type DiverSnap = [id: string, x: number, y: number, score: number, charge: number, state: number /* 0 正常、1 僵住、2 入水中、3 被教練拖著 */, face: number, reach: number, dpv: number];
/** 後面三個只有身體有姿勢時才有：斜幾度、翻面、彎多少（都 ×100；見 sim/surfacing.ts 的 tripPose） */
export type CreatureSnap = [id: number, sp: number, x: number, y: number, look: number, dir: number, tilt?: number, squash?: number, bend?: number];
/** 瘦身快照裡「只有位置變了」的生物：只送 id 和位置，其他照上一次的 */
export type MoveSnap = [id: number, x: number, y: number];
export interface Snap {
  t: 's'; sd: number; nt: number; a: number; ph: number; gw: number; ga: number; dp: number; sl: number;
  c: [number, number, number, number, number];   // 教練：x、y、狀態、有沒有水推、往哪邊游
  d: DiverSnap[]; ev: GEvent[]; cr: (CreatureSnap | MoveSnap)[];
  n?: number;      // 編號（送給加入的人的才有）：比已經收到的舊就丟掉
  k?: number;      // 1 = 完整的（關鍵快照）；0 = 只有這次要更新的生物，其他的照舊
  rm?: number[];   // 這次離開範圍或消失的生物 id
  ht?: number;     // 房主的遊戲時間（毫秒，送給加入的人的才有）：加入的人照這個時間排生物的位置，不靠快照什麼時候到
}
/** 房主替每個加入的人記的：上次送了什麼（[整列, 上次有沒有變, 位置以外的部分]）、送到第幾個 */
export interface SnapMemo { rows: Map<number, [text: string, moved: boolean, rest: string]>; n: number }
export const newMemo = (): SnapMemo => ({ rows: new Map(), n: 0 });
/** 玩家的畫面大小（邏輯像素）。不知道就當最大的 */
export interface ViewSize { w: number; h: number }

function look(c: Creature): number {
  if (c.st === 'hide') return LOOK.HIDE;   // 'dive'（正在往下鑽）要看得到，鑽到底變成 'hide' 才消失
  if (c.st === 'sleep') return LOOK.SLEEP;
  if (c.st === 'warn') return LOOK.WARN;
  if (c.st === 'charge') return LOOK.CHARGE;
  if (c.st === 'surface') return LOOK.UP;
  if (c.st === 'leap') return LOOK.LEAP;
  if (c.st === 'clean' && c.t > 0) return LOOK.CLEAN;
  if (c.puff > 0) return LOOK.PUFF;
  return c.pose ? LOOK.GRAZE : LOOK.NORMAL;
}
function dir(c: Creature): number {
  if (c.trip) return c.trip.dir;
  if (c.st === 'sleep' || c.st === 'idle' || c.st === 'hide' || c.st === 'warn' || c.st === 'dive' || (c.st === 'clean' && c.t > 0)) return 0;
  return Math.abs(c.vx) < 0.5 ? 0 : Math.sign(c.vx);
}

/** 所有人共用的部分（會把累積的事件清掉） */
export function makeSnap(g: Game): Snap {
  const c = g.coach;
  const s: Snap = {
    t: 's', sd: g.seed, nt: g.night ? 1 : 0, a: r1(g.air), ph: g.ph, gw: r1(g.gw), ga: r1(g.ga), dp: Math.round(g.dp * 100) / 100,
    sl: g.ph === PH.STOP ? Math.ceil(g.pt) : g.ph === PH.BOAT ? r1(g.pt) : 0,
    c: [r1(c.x), r1(c.y), c.st === 0 && c.stop > 0 && g.ph === PH.BOTTOM ? 3 : c.st, c.dpv > 0 || chasing(c) ? 1 : 0, c.dir],
    d: [...g.divers.values()].map(d => [
      d.id, r1(d.x), r1(d.y), d.score, Math.round(d.ch * 100) / 100,
      d.lock > 0 ? 2 : d.tow ? 3 : d.stun > 0 ? 1 : 0, d.face, d.rt > 0 ? r1(reachExt(d.rt) * d.rl) : 0, d.dpv > 0 && !d.tow ? Math.ceil(d.dpv) : 0,   // 被教練拖著：水推收起來
    ] as DiverSnap),
    ev: g.ev, cr: [],
  };
  g.ev = [];
  return s;
}
function rowOf(o: Creature): CreatureSnap {
  const row: CreatureSnap = [o.id, o.sp, Math.round(o.x * 2) / 2, Math.round(o.y * 2) / 2, look(o), dir(o)];
  if (o.trip) { const [tilt, squash, bend] = tripPose(SPECIES[o.sp], o.trip); if (tilt || squash !== 1 || bend) row.push(Math.round(tilt * 100), Math.round(squash * 100), Math.round(bend * 100)); }
  return row;
}
/** 這個玩家周圍（傳送範圍內）的生物；順便記進他「看過的物種」 */
function around(g: Game, d: Diver): Creature[] {
  const out = g.cr.filter(o => Math.abs(o.x - d.x) < VIEW_X + SPECIES[o.sp].hw && Math.abs(o.y - d.y) < VIEW_Y);
  for (const o of out) d.log.seen.add(SPECIES[o.sp].key);
  return out;
}
/** 生物在不在這個玩家的畫面裡（外加 NET_MARGIN）。鏡頭的算法跟 client/render.ts 的 drawGame 一樣 */
export function onScreen(d: { x: number; y: number }, o: Creature, v: ViewSize): boolean {
  const camX = d.x - v.w / 2 + 20, camY = v.h >= WORLD_H + 34 ? -34 : Math.min(Math.max(d.y - v.h * 0.62, -34), WORLD_H - v.h), m = NET_MARGIN + SPECIES[o.sp].hw;
  return o.x > camX - m && o.x < camX + v.w + m && o.y > camY - m && o.y < camY + v.h + m;
}
/** 每個玩家只收自己周圍的生物（完整的；房主自己的畫面用這個） */
export function snapFor(g: Game, base: Snap, id: string): Snap {
  const d = g.divers.get(id);
  return { ...base, cr: d ? around(g, d).map(rowOf) : [] };
}
/** 送給加入的人的瘦身版（規格 1「快照瘦身」）：每 NET_KEY 個送一次完整的；其他的只送有變的（只有位置變就只送位置），畫面外的每 NET_FAR 個才送。事件不放在這裡（走可靠通道） */
export function snapDelta(g: Game, base: Snap, id: string, memo: SnapMemo, view: ViewSize = { w: VIEW_W, h: WORLD_H + 34 }): Snap {
  const d = g.divers.get(id), n = memo.n++, key = n % NET_KEY === 0, farTurn = n % NET_FAR === 0, cr: (CreatureSnap | MoveSnap)[] = [], here = new Set<number>();
  if (key) memo.rows.clear();
  for (const o of d ? around(g, d) : []) {
    const row = rowOf(o), text = row.join(), rest = row[1] + ',' + row.slice(4).join(), last = memo.rows.get(o.id);
    here.add(o.id);
    if (last && !farTurn && !onScreen(d!, o, view)) continue;          // 畫面外：還沒輪到
    if (last && text === last[0] && !last[1]) continue;               // 沒變（而且上次也沒變）：不送
    memo.rows.set(o.id, [text, !!last && text !== last[0], rest]);
    cr.push(last && rest === last[2] ? [row[0], row[2], row[3]] : row);   // 只有位置變：送短的
  }
  const rm: number[] = [];
  for (const k of memo.rows.keys()) if (!here.has(k)) { memo.rows.delete(k); rm.push(k); }
  return { ...base, ev: [], cr, n, k: key ? 1 : 0, rm, ht: Math.round(g.time * 1000) };
}
