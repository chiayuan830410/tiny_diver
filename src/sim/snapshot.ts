// 主機把遊戲狀態壓成精簡的陣列送給每個玩家。格式改這裡，client/state.ts 的 applySnap 要跟著改。
import { VIEW_X, VIEW_Y, VIEW_W, NET_KEY, NET_FAR, NET_MARGIN, CAM, MASK_FLOOD, LITTER } from '../rules.js';
import { tripPose } from './surfacing.js';
import { SPECIES } from '../species.js';
import { seaH } from '../terrain.js';
import { r1, clamp } from '../util.js';
import { chasing } from './coach.js';
import { Game, Creature, Diver, GEvent, LostGear, PH } from './types.js';
import { facing } from './creatures.js';
import { reachExt } from './touch.js';
import { maskState } from './mask.js';

/** 生物在畫面上的樣子 */
export const LOOK = { NORMAL: 0, HIDE: 1, UP: 2, WARN: 3, CHARGE: 4, GRAZE: 5, PUFF: 6, LEAP: 7, CLEAN: 8, SLEEP: 9 } as const;

export type DiverSnap = [id: string, x: number, y: number, score: number, charge: number, state: number /* 0 正常、1 僵住、2 入水中、3 被教練拖著 */, face: number, reach: number, dpv: number, auto?: 0 | 1 | 2 /* 不是玩家在操作：1 斷線了、2 途中才來正要去會合 */, mask?: 1 | 2 /* 面鏡：1 進水了、2 正在排水 */];
/** look：現在的狀態（LOOK）；form：牠是這一種的哪個樣子（species.ts 的 looks 的索引，每個玩家看到的都一樣）。
 *  後面三個只有身體有姿勢時才有：斜幾度、翻面、彎多少（都 ×100；見 sim/surfacing.ts 的 tripPose） */
export type CreatureSnap = [id: number, sp: number, x: number, y: number, look: number, dir: number, form: number, tilt?: number, squash?: number, bend?: number];
/** 快照裡姿勢從第幾格開始 */
export const POSE_AT = 7;
/** 瘦身快照裡「只有位置變了」的生物：只送 id 和位置，其他照上一次的 */
export type MoveSnap = [id: number, x: number, y: number];
/** 掉了的裝備：誰的、在哪裡、誰拿著 */
export type GearSnap = [owner: string, x: number, y: number, by?: string];
export interface Snap {
  t: 's'; sd: number; nt: number; a: number; ph: number; gw: number; ga: number; dp: number; sl: number;
  c: [number, number, number, number, number];   // 教練：x、y、狀態、有沒有水推、往哪邊游
  d: DiverSnap[]; ev: GEvent[]; cr: (CreatureSnap | MoveSnap)[];
  b?: number;      // 載途中才來的人的船，比原本的船往右多少（有船的時候才有）
  f?: GearSnap;    // 掉了的蛙鞋（掉了還沒穿回去才有）
  w?: GearSnap;    // 掉了的配重帶，同上
  l?: number[];    // 被撿走的海底垃圾（只有完整的快照才有；沒有人撿過是空的）：收得到這一格才畫垃圾，舊的房主不會讓人撿
  tg?: [id: string, done: number, help: number][];   // 被漁網纏住的人：誰、掙脫到幾成（0～1）、幾個潛伴在幫；沒有人被纏就沒有
  m?: number;      // 自己的面鏡進水了，排水排到幾成（0～1）；只送給他自己
  u?: number;      // 這一局的海流每秒幾像素，正的往右（有海流的局才有）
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
/** 位置四捨五入到整數像素（畫面 2000 像素寬，1 像素已經比上一版的 0.5 像素細） */
const px = Math.round;

const gearRow = (l: LostGear): GearSnap => (l.by ? [l.owner, px(l.x), px(l.y), l.by] : [l.owner, px(l.x), px(l.y)]);

/** 被漁網纏住的人：誰、掙脫到幾成、幾個潛伴在幫。沒有人被纏就沒有這一格 */
function netRows(g: Game): Partial<Snap> {
  const n = [...g.divers.values()].filter(d => d.net).map(d => [d.id, Math.round(d.net!.done / LITTER.net.free * 100) / 100, d.net!.help] as [string, number, number]);
  return n.length ? { tg: n } : {};
}
/** 每個潛水員那一列最後面、平常不送的兩格（DiverSnap 的 auto、mask）。舊的網頁不讀後面那一格 */
function tail(d: Diver): number[] {
  const auto = d.off ? 1 : d.late ? 2 : 0, mask = maskState(d);
  return mask ? [auto, mask] : auto ? [auto] : [];
}
/** 所有人共用的部分（會把累積的事件清掉） */
export function makeSnap(g: Game): Snap {
  const c = g.coach;
  const s: Snap = {
    t: 's', sd: g.seed, nt: g.night ? 1 : 0, a: r1(g.air), ph: g.ph, gw: r1(g.gw), ga: r1(g.ga), dp: Math.round(g.dp * 100) / 100,
    sl: g.ph === PH.STOP ? Math.ceil(g.pt) : g.ph === PH.BOAT ? r1(g.pt) : 0,
    c: [px(c.x), px(c.y), c.st === 0 && c.stop > 0 && g.ph === PH.BOTTOM && c.hide?.in !== false ? 3 : c.st, c.dpv > 0 || chasing(c) ? 1 : 0, c.dir],
    d: [...g.divers.values()].map(d => [
      d.id, px(d.x), px(d.y), d.score, Math.round(d.ch * 100) / 100,
      d.lock > 0 ? 2 : d.tow ? 3 : d.net ? 4 : d.stun > 0 ? 1 : 0, d.face, d.rt > 0 ? r1(reachExt(d.rt) * d.rl) : 0, d.dpv > 0 && !d.tow && !d.off ? Math.ceil(d.dpv) : 0,   // 被教練拖著、斷線了：水推收起來
      ...tail(d),
    ] as DiverSnap),
    ev: g.ev, cr: [], ...(g.boat && { b: px(g.boat.x) }),
    ...(g.fin?.at !== undefined && { f: gearRow(g.fin) }), ...(g.belt?.at !== undefined && { w: gearRow(g.belt) }), ...(g.current && { u: g.current }), ...netRows(g),
  };
  g.ev = [];
  return s;
}
function rowOf(o: Creature): CreatureSnap {
  const row: CreatureSnap = [o.id, o.sp, px(o.x), px(o.y), look(o), facing(o), o.look];
  if (o.trip || o.tilt) { const [tilt, squash, bend] = o.trip ? tripPose(SPECIES[o.sp], o.trip) : [o.tilt!, 1, 0]; if (tilt || squash !== 1 || bend) row.push(Math.round(tilt * 100), Math.round(squash * 100), Math.round(bend * 100)); }
  return row;
}
/** 這個玩家周圍（傳送範圍內）的生物；順便記進他「看過的物種」 */
function around(g: Game, d: Diver): Creature[] {
  const out = g.cr.filter(o => Math.abs(o.x - d.x) < VIEW_X + o.vw && Math.abs(o.y - d.y) < VIEW_Y + o.vh);
  for (const o of out) d.log.seen.add(SPECIES[o.sp].key);
  return out;
}
/** 鏡頭左上角在哪（世界座標）。房主算「在不在畫面裡」和每個人畫畫面（client/render.ts）都用這一個；有動物跳的時候畫面再往上移一點，那只在自己的畫面上（client/leapcam.ts）。me：自己的潛水員；w、h：畫面大小；seed：這一局的海多深看它 */
export function camera(me: { x: number; y: number }, w: number, h: number, seed: number): [number, number] {
  const deep = seaH(seed);
  return [me.x - w / 2 + CAM.lead, h >= deep + CAM.sky ? -CAM.sky : clamp(me.y - h * CAM.at, -CAM.sky, deep - h)];   // 直放的手機看得到整段水深：鏡頭固定，多的高度是沙地
}
/** 生物的圖有沒有在這個玩家的畫面裡（外加 NET_MARGIN） */
export function onScreen(d: { x: number; y: number }, o: Creature, v: ViewSize, seed: number): boolean {
  const [camX, camY] = camera(d, v.w, v.h, seed), vh = o.trip ? Math.max(o.vw, o.vh) : o.vh;   // 換氣、跳的時候身體會斜：直的方向也可能有一整個身長
  return o.x + o.vw > camX - NET_MARGIN && o.x - o.vw < camX + v.w + NET_MARGIN && o.y + vh > camY - NET_MARGIN && o.y - vh < camY + v.h + NET_MARGIN;
}
/** 自己才需要知道的：面鏡排水排到幾成 */
const own = (d: Diver | undefined): Partial<Snap> => (d?.mask?.clear === undefined ? {} : { m: Math.round(d.mask.clear / MASK_FLOOD.clear * 100) / 100 });
/** 每個玩家只收自己周圍的生物（完整的；房主自己的畫面用這個） */
export function snapFor(g: Game, base: Snap, id: string): Snap {
  const d = g.divers.get(id);
  return { ...base, ...own(d), l: [...g.picked], cr: d ? around(g, d).map(rowOf) : [] };
}
/** 送給加入的人的瘦身版（規格 1「快照瘦身」）：每 NET_KEY 個送一次完整的；其他的只送有變的（只有位置變就只送位置），畫面外的每 NET_FAR 個才送。事件不放在這裡（走可靠通道） */
export function snapDelta(g: Game, base: Snap, id: string, memo: SnapMemo, view: ViewSize = { w: VIEW_W, h: seaH(g.seed) + CAM.sky }): Snap {
  const d = g.divers.get(id), n = memo.n++, key = n % NET_KEY === 0, farTurn = n % NET_FAR === 0, cr: (CreatureSnap | MoveSnap)[] = [], here = new Set<number>();
  if (key) memo.rows.clear();
  for (const o of d ? around(g, d) : []) {
    const row = rowOf(o), text = row.join(), rest = row[1] + ',' + row.slice(4).join(), last = memo.rows.get(o.id);
    here.add(o.id);
    if (last && !farTurn && !onScreen(d!, o, view, g.seed)) continue;          // 畫面外：還沒輪到
    if (last && text === last[0] && !last[1]) continue;               // 沒變（而且上次也沒變）：不送
    memo.rows.set(o.id, [text, !!last && text !== last[0], rest]);
    cr.push(last && rest === last[2] ? [row[0], row[2], row[3]] : row);   // 只有位置變：送短的
  }
  const rm: number[] = [];
  for (const k of memo.rows.keys()) if (!here.has(k)) { memo.rows.delete(k); rm.push(k); }
  return { ...base, ...own(d), ...(key && { l: [...g.picked] }), ev: [], cr, n, k: key ? 1 : 0, rm, ht: Math.round(g.time * 1000) };
}
