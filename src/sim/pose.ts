// 身體斜了、彎了、翻了之後，圖上的一點跑到哪裡（規格 8.4「上水面的路線」）。畫身體（client/render.ts 的 drawBody）用的是同一個換算：
// 整張圖繞著圖的中心轉，彎的時候沿著一條弧線排。模擬和畫面共用，呼吸孔、鼻尖才會真的在畫出來的那個位置。
import type { Look } from '../species.js';
import { ART_CELL } from '../rules.js';

/** 身體的姿勢 [斜幾弧度（正的＝頭朝下）, 翻面（1 正、-1 肚子朝上）, 彎多少（正的＝拱背）] */
export type Pose = readonly [tilt: number, squash: number, bend: number];

/** 圖上的一點 (lx, ly)（從身體中心算的像素，朝右）在這個姿勢下離身體中心多遠 [往頭那邊, 往下] */
export function posePoint(L: Look, lx: number, ly: number, [tilt, squash, bend]: Pose): [number, number] {
  const u = lx - L.ox, v = (ly - L.oy) * squash, k = bend / (L.w / 2), a = tilt + k * u;   // u、v：離圖的中心多遠；a：身體在這一點的方向
  const [x, y] = Math.abs(k * u) < 1e-6 ? [u * Math.cos(tilt), u * Math.sin(tilt)] : [(Math.sin(a) - Math.sin(tilt)) / k, (Math.cos(tilt) - Math.cos(a)) / k];
  return [L.ox + x - v * Math.sin(a), L.oy + y + v * Math.cos(a)];
}
/** 圖上第 [x, y] 格的正中間（從身體中心算的像素，朝右） */
export const cellAt = (L: Look, [x, y]: readonly [number, number]): [number, number] =>
  [(x + 0.5) * ART_CELL - L.w / 2 + L.ox, (y + 0.5) * ART_CELL - L.h / 2 + L.oy];
/** 呼吸孔（鯨豚的噴氣孔、海龜海蛇的鼻孔）離身體中心多遠 [往頭那邊, 往下]。不用肺呼吸的沒有 */
export const blowholeOf = (L: Look, pose: Pose): [number, number] | null => (L.blowhole ? posePoint(L, ...cellAt(L, L.blowhole), pose) : null);
