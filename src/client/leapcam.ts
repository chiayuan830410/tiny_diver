// 有動物跳、鯨豚噴氣，比平常看得到的天空高時，鏡頭往上移一點（規格 2「有動物跳的時候鏡頭往上移」「鯨豚噴氣的時候鏡頭往上移」）。
// 只移自己的畫面：遊戲規則、摸到誰、教練的視線都用世界座標，不知道這件事。
import { CAM, CREATURE_PXM, LEAP_CAM, WATER_Y } from '../rules.js';
import { Species } from '../species.js';
import { clamp } from '../util.js';
import { GEvent } from '../sim/types.js';
import { LOOK } from '../sim/snapshot.js';
import { breathDepth, leapTrip, tripAt, tripPose } from '../sim/surfacing.js';
import { blowholeOf } from '../sim/pose.js';
import type { ViewCreature } from './state.js';

/** 一次跳。x：落點；sp：誰；top：整張圖最高到水面上多少；far：出水到落水往前多遠（像素）；
 *  age：起跳後幾秒；left：落水後還要看幾秒（還沒落水是 null）；on：會經過自己的畫面。一旦是就一直算到結束，鏡頭才不會來來回回 */
export interface Leap { x: number; sp: number; top: number; far: number; age: number; left: number | null; on: boolean }
/** 鏡頭往上移了多少（像素）、多快（像素/秒）；top：這一輪要看到水面上多高 */
export interface Lift { y: number; v: number; top: number }
interface Box { x: number; y: number; w: number; h: number }

/** 起跳的事件（sim/surfacing.ts 的 blastEvent）→ 圖最高到哪、跳多遠：沿著全力跳的那條路線看一遍，這一次沒跳到全力就扣掉少跳的 */
export function leapFrom(e: GEvent, species: Species[]): Leap {
  const sp = +e[4], look = +e[5], power = +e[7] / 100, s = species[sp], L = s.looks[look] ?? s.looks[0];
  const tr = leapTrip({ sp, look, x: 0, y: DEEP }, +e[6], 1, 0);
  let peak = 0, top = 0;
  for (let i = 0; i <= SAMPLES; i++) {
    const t = tr.tw + tr.T * i / SAMPLES, up = WATER_Y - tripAt(tr, t)[1], a = tripPose(s, { ...tr, t })[0];
    peak = Math.max(peak, up); top = Math.max(top, up - L.oy + (L.w * Math.abs(Math.sin(a)) + L.h * Math.cos(a)) / 2);
  }
  return { x: +e[2], sp, top: top - (1 - power) * peak, far: (tripAt(tr, tr.tw + tr.T)[0] - tripAt(tr, tr.tw)[0]) * power, age: 0, left: null, on: false };
}
const DEEP = 1000, SAMPLES = 40;   // 從多深起跳（像素；夠深就是全力跳）；路線上看幾個點

/** 過了 dt 秒，拿掉水花已經噴到最高的；一直沒等到落水的（牠離大家太遠被收掉了）也拿掉 */
export const stillLeaping = (leaps: Leap[], dt: number): Leap[] => leaps.filter(q => q.left === null ? (q.age += dt) < LEAP_CAM.lost : (q.left -= dt) > 0);

/** 這一次跳會不會經過畫面的左右範圍。事件只說落在哪，往哪邊跳看那一隻自己；還沒收到牠（離得很遠）就先不算 */
function crosses(q: Leap, cr: ViewCreature[], cam: Box): boolean {
  let who: ViewCreature | null = null;
  for (const v of cr) if (v.s[1] === q.sp && v.s[4] === LOOK.LEAP && (!who || Math.abs(v.s[2] - q.x) < Math.abs(who.s[2] - q.x))) who = v;
  if (!who) return false;
  const from = q.x - (who.s[5] < 0 ? -1 : 1) * q.far;
  return Math.max(from, q.x) > cam.x && Math.min(from, q.x) < cam.x + cam.w;
}

/** 要看到水面上 top 高，鏡頭該往上移多少（像素）。cam：平常的鏡頭；meY：自己的深度。
 *  最多移 more，也不超過平常就看得到的天空：水面越靠近畫面上緣移得越少，水面在畫面外就不移；自己最低到畫面的 keep，放不下就少移 */
export const liftFor = (top: number, cam: Box, meY: number): number =>
  Math.max(0, Math.min(top + cam.y, LEAP_CAM.more, -cam.y, roomFor(cam, meY)));
const roomFor = (cam: Box, meY: number): number => Math.max(0, cam.h * LEAP_CAM.keep - (meY - cam.y));

/** 這個樣子噴一次氣，最高到水面上多少（像素） */
export function blowTop(s: Species, look: number): number {
  const L = s.looks[look] ?? s.looks[0], pose = [-s.gasp!.nose * Math.PI / 180, 1, 0] as const;
  return WATER_Y - breathDepth(s, look) - blowholeOf(L, pose)![1] + s.blow!.h * CREATURE_PXM * L.cm / s.looks[0].cm;
}
/** 正在水面換氣、噴氣孔在畫面左右範圍裡的鯨豚，最高的要看到水面上多高（沒有就是 0）。seen：上一格算進來的那幾隻，這裡更新。
 *  一輪噴好幾次的，從開始上來到最後潛下去都是同一個狀態（LOOK.UP），所以兩次中間鏡頭不會掉下來；在畫面邊上進進出出的，離開 LEAP_CAM.leave 才算走了 */
export function blowSight(seen: Set<number>, cr: ViewCreature[], species: Species[], cam: Box): number {
  let top = 0;
  const now = new Set<number>();
  if (LEAP_CAM.blows) for (const { s: [id, sp, x, , look, dir, form] } of cr) {
    const s = species[sp];
    if (look !== LOOK.UP || !s.blow) continue;
    const high = blowTop(s, form) + LEAP_CAM.pad, hole = x + (dir < 0 ? -1 : 1) * blowholeOf(s.looks[form] ?? s.looks[0], [0, 1, 0])![0], out = seen.has(id) ? LEAP_CAM.leave : 0;
    if (high <= CAM.sky || hole < cam.x - out || hole > cam.x + cam.w + out) continue;
    now.add(id); top = Math.max(top, high);
  }
  seen.clear(); for (const id of now) seen.add(id);
  return top;
}

/** 每一格畫面：看現在有哪些跳，慢慢移過去或移回來。blow：噴氣要看到多高（blowSight）。回傳這一格往上移幾像素 */
export function stepLift(m: Lift, leaps: Leap[], cr: ViewCreature[], cam: Box, meY: number, dt: number, blow = 0): number {
  let any = blow > 0;
  if (any) m.top = Math.max(m.top, blow);
  for (const q of leaps) {
    if (q.top + LEAP_CAM.pad <= CAM.sky) continue;   // 平常的天空就看得完（飛魚、鶴鱵）
    if (q.on ||= crosses(q, cr, cam)) { m.top = Math.max(m.top, q.top + LEAP_CAM.pad); any = true; }
  }
  if (!any) m.top = 0;
  const want = any ? liftFor(m.top, cam, meY) : 0, w = want > m.y ? LEAP_CAM.up : LEAP_CAM.down;
  // 臨界阻尼的彈簧：位置和速度都連續、不會衝過頭；用解出來的公式算，一秒幾格畫面都走一樣的路
  const d = m.y - want, c = m.v + w * d, k = Math.exp(-w * dt);
  m.y = want + (d + c * dt) * k; m.v = (m.v - w * c * dt) * k;
  return clamp(m.y, 0, roomFor(cam, meY));
}
