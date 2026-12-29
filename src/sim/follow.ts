// 沒有人在操作的潛水員自己跟著教練游：斷線的（規格 6「斷線的人」）、途中才來正要去會合的（規格 3「途中才來的人」）。
import { DIVER_SPEED, DPV_MULT, TOW_BACK, TOW_LINK, FOLLOW, COACH_BODY, RING_M, PXM } from '../rules.js';
import { Game, Diver } from './types.js';
import { coachDist } from './coach.js';
import { moveDiver } from './move.js';
import { letGo } from './touch.js';
import { currentAt } from './current.js';
import { rollMask, bottomTime } from './mask.js';

/** 這個潛水員現在自己跟著教練，不是玩家在操作：不能摸、不罰錢、不會被咬、教練不用去找他 */
export const auto = (d: Diver): boolean => !!d.off || !!d.late;

/** 這個人斷線了（true）、回來了（false） */
export function setOff(g: Game, d: Diver, off: boolean): void {
  if (!!d.off === off) return;
  d.off = off;
  if (off) { letGo(d); d.rt = 0; }
  else d.freed = g.time;   // 剛接回來，可能在隊伍尾巴、圈圈外面：跟剛被教練放開的人一樣，先不罰
}

/** 往 (x, y) 游一步，最多 step 像素。左右被地形擋住就從上面翻過去，上下被擋住就先游到對方的正上方（正下方）；
 *  還是動不了（在洞裡、船艙裡、隔著洞頂）就直接穿過去：沒有人能幫他找路，不能讓他留在那裡 */
function swimTo(g: Game, d: Diver, x: number, y: number, step: number): void {
  const dx = x - d.x, dy = y - d.y, k = Math.min(1, step / (Math.hypot(dx, dy) || 1)), x0 = d.x, y0 = d.y, side = Math.abs(dx) > FOLLOW.near;
  const go = (vx: number, vy: number): boolean => { d.x = x0; d.y = y0; moveDiver(g.seed, d, vx, vy, step, 1); return Math.hypot(d.x - x0, d.y - y0) > step / 2; };   // 有沒有真的動
  if (Math.abs(dx) > COACH_BODY.turn) d.face = dx > 0 ? 1 : -1;
  go(dx * k / step, dy * k / step);
  const walled = side && Math.abs(d.x - x0) < Math.abs(dx * k) / 2, capped = Math.abs(dy) > FOLLOW.near && Math.abs(d.y - y0) < Math.abs(dy * k) / 2;
  if ((!walled && !capped) || (walled ? go(0, -1) : side && go(Math.sign(dx), 0))) return;
  d.x = x0 + dx * k; d.y = y0 + dy * k;
}

/** 往 at 游，離他 len 就停 */
function pull(g: Game, d: Diver, at: { x: number; y: number }, len: number, dt: number): void {
  const dx = at.x - d.x, dy = at.y - d.y, n = Math.hypot(dx, dy);
  if (n <= len) return;   // 夠近的時候不動，有海流也不會被沖走
  const swim = DIVER_SPEED * (n - len > FOLLOW.far ? DPV_MULT : 1), step = (swim + currentAt(g.seed, g.current, d.x, d.y) * dx / n) * dt;   // 平常只比教練快一點，落後很多時不加速會整局追不上。海流順著的時候幫他，逆著的時候扣掉
  if (step > 0) swimTo(g, d, d.x + dx * (n - len) / n, d.y + dy * (n - len) / n, step);   // 逆不過去的時候停在原地等
}

/** 每一拍：第一個跟在教練後面，後面的跟著前一個，像一條鬆鬆的繩子；夠近就不動，所以教練停下來、轉身都不會擠到他 */
export function stepFollow(g: Game, dt: number): void {
  const boss = { x: g.coach.x, y: g.coach.y + COACH_BODY.towY };
  let at = boss, len = TOW_BACK;
  for (const [i, d] of [...g.divers.values()].entries()) {
    if (!auto(d) || d.lock > 0 || d.tow) continue;   // 還在入水的照樣入水；被教練抓著的跟著那一串
    if (d.late && !d.off) {   // 直接去找教練，不排在斷線的人後面；到了就交給玩家
      pull(g, d, boss, TOW_BACK, dt);
      if (coachDist(g.coach, d) <= RING_M * PXM) { d.late = false; d.freed = g.time; d.mask = rollMask(g.seed, g.night, i, bottomTime(g)); }   // 面鏡會不會進水到這時候才算：要知道他什麼時候開始自己操作
      continue;
    }
    pull(g, d, at, len, dt);
    at = d; len = TOW_LINK;
  }
}
