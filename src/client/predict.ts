// 自己先動（規格 1）：加入的人按了方向，自己的潛水員馬上在本地動，不等房主回傳；房主的位置回來再慢慢修正。
import { PRED_PULL, PRED_SNAP, FACE_DEAD } from '../rules.js';
import { moveDiver, diverPush, diverSpeed, diverRise, armStep, reachExt, Arm } from '../sim/move.js';
import { holdsStill } from '../sim/mask.js';
import { currentAt } from '../sim/current.js';
import { getInput } from './input.js';
import { S } from './state.js';

const HIST_MS = 1500;
/** x、y：本地算的位置；t：算到房主遊戲時間的第幾秒；hist：最近一段時間每一幀算出來的位置（拿來跟房主晚到的位置比） */
const P = { x: 0, y: 0, t: 0, live: false, hist: [] as { t: number; x: number; y: number }[] };
/** 本地算的手：蓄力、伸手（pk：上一幀有沒有按著）；clear：面鏡進水後已經停著幾秒 */
const A: Arm & { pk: number; clear: number } = { ch: 0, rt: 0, rl: 0, pk: 0, clear: 0 };

/** 本地現在畫的自己，是房主遊戲時間第幾秒的自己：現在按的操作送到房主那邊的那一刻（跟 reconcile 用同一個延遲）。被水推的時間照這個算，兩邊才在同一刻被推 */
export const hostTime = (now: number): number => (now + (S.hostOff ?? 0) + S.lagMs) / 1000;
/** 每一幀：照現在的操作把自己往前算一步，畫面用這個位置。入水、僵住、被拖著、房主以為自己斷線、游去會合的時候不算（照房主的） */
export function predictMe(now: number, dt: number): void {
  const d = S.divers.get(S.myId);
  if (!S.guest || !d || d.state !== 0 || d.off || d.late) { P.live = false; return; }
  const t = hostTime(now);
  if (!P.live) { P.t = t; P.x = d.x; P.y = d.y; P.hist.length = 0; P.live = true; A.ch = d.ch; A.rt = 0; A.rl = 0; A.pk = 0; }
  const i = getInput();
  A.clear = S.fog && holdsStill(A.clear, A, i) ? A.clear + dt : 0;   // 正在排水：房主不理「摸」，這裡也不要先冒出蓄力條
  armStep(A, A.clear > 0 ? 0 : i.k, A.pk, dt); A.pk = i.k;   // 蓄力條和伸手的動作：按了馬上有（有沒有摸到還是房主算）
  const reaching = A.rt > 0;
  d.ch = A.ch; d.ext = reaching ? reachExt(A.rt) * A.rl : 0;
  const finless = S.fin?.owner === S.myId, push = diverPush(S.blasts, P, P.t, t);
  push[0] += currentAt(S.seed, S.current, P.x, P.y) * dt;
  push[1] -= diverRise(S.belt?.owner === S.myId, finless, d.dpv > 0) * dt;
  moveDiver(S.seed, P, i.dx, i.dy, diverSpeed(reaching, A.ch > 0, d.dpv > 0, finless), dt, push);
  P.t = t; S.blasts = S.blasts.filter(b => t < b.until);
  P.hist.push({ t: now, x: P.x, y: P.y });
  while (P.hist.length && now - P.hist[0].t > HIST_MS) P.hist.shift();
  d.rx = P.x; d.ry = P.y;
  if (!reaching && Math.abs(i.dx) > FACE_DEAD) d.face = i.dx > 0 ? 1 : -1;
}
/** 收到房主的位置：它是 S.lagMs 之前的事，所以跟那時候本地算的位置比，差多少修正一部分；差太多直接跳過去 */
export function reconcile(now: number): void {
  const d = S.divers.get(S.myId);
  if (!P.live || !d) return;
  const at = now - S.lagMs, past = P.hist.find(h => h.t >= at) ?? P;
  const ex = d.x - past.x, ey = d.y - past.y;
  if (Math.hypot(ex, ey) > PRED_SNAP) { P.x = d.x; P.y = d.y; P.hist.length = 0; return; }
  const mx = ex * PRED_PULL, my = ey * PRED_PULL;
  P.x += mx; P.y += my;
  for (const h of P.hist) { h.x += mx; h.y += my; }
}
