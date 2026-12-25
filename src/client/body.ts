// 一隻生物這一格畫面畫在哪、什麼姿勢。畫身體、算噴氣從哪裡出來都用這一份，兩個才對得起來。
import { SPECIES, Look } from '../species.js';
import { LOOK, POSE_AT } from '../sim/snapshot.js';
import { Pose, blowholeOf } from '../sim/pose.js';
import { breathDepth } from '../sim/surfacing.js';
import { ViewCreature, creatureIa } from './state.js';
import { floatLift, bodyLift } from './swell.js';

/** x、y：身體中心（世界座標，跟著水面的波浮沉過了）；pose：模擬算好的姿勢，沒有就是 null（照平常畫） */
export interface Body { x: number; y: number; L: Look; pose: Pose | null }

const LEVEL = [0, 100, 0];   // 沒有姿勢：水平、正面、不彎
/** 這隻現在的姿勢：在上一次和這一次更新之間直線補；兩次都沒有就回傳 null */
function bodyPose(v: ViewCreature, ia: number): Pose | null {
  const now = v.s.length > POSE_AT ? v.s.slice(POSE_AT) as number[] : null, was = v.ps && v.ps.length > POSE_AT ? v.ps.slice(POSE_AT) as number[] : null;
  if (!now && !was) return null;
  const a = was ?? LEVEL, b = now ?? LEVEL, mix = (i: number): number => (a[i] + (b[i] - a[i]) * ia) / 100;
  return [mix(0), mix(1), mix(2)];
}
export function bodyAt(v: ViewCreature, now: number): Body {
  const q = v.s, s = SPECIES[q[1]], L = s.looks[q[6]] ?? s.looks[0], ia = creatureIa(v, now), x = v.px + (q[2] - v.px) * ia, y = v.py + (q[3] - v.py) * ia;
  const lift = s.floats ? floatLift(x, L.hw) : q[4] === LOOK.UP ? bodyLift(x, y, L.hw, L.hh, breathDepth(s, q[6])) : 0;
  return { x, y: y - lift, L, pose: bodyPose(v, ia) };
}
/** 牠的呼吸孔現在畫在世界的哪裡 [x, y]；沒有呼吸孔的回傳 null */
export function holeNow(v: ViewCreature, now: number): [number, number] | null {
  const { x, y, L, pose } = bodyAt(v, now), hole = blowholeOf(L, pose ?? [0, 1, 0]);
  return hole && [x + (v.s[5] < 0 ? -1 : 1) * hole[0], y + hole[1]];
}
