// 鯨豚的噴氣（規格 8.4「換氣」）：呼氣的時候底一直貼著呼吸孔，前半段長到最高；呼完就留在原地往上飄、散開、淡掉。
import { ART_CELL as C, CREATURE_PXM, BLOW_ART as A } from '../rules.js';
import { SPECIES } from '../species.js';
import { hash } from '../util.js';
import { S, fishClock } from './state.js';
import { ctx, view } from './view.js';
import { holeNow } from './body.js';

/** 邊緣一團一團的起伏（0～1）：每隔 BLOW_ART.puff 像素一個亂數，中間連起來 */
function puff(h: number, seed: number): number { const i = Math.floor(h / A.puff), f = h / A.puff - i; return hash(i * 7919 + seed) * (1 - f) + hash((i + 1) * 7919 + seed) * f; }
export function drawBlows(cx: number, cy: number, now: number): void {
  // 加入的人重新估房主的時鐘時會往回撥：已經噴出來的停住等時鐘追上，不會縮回去
  S.blows = S.blows.filter(k => (k.age = Math.max(k.age, (fishClock(now) - k.at) / 1000)) < SPECIES[k.sp].blow!.dur + A.fade);
  for (const k of S.blows) {
    if (k.age < 0) continue;   // 加入的人：畫面還沒播到噴的那一刻
    const s = SPECIES[k.sp], B = s.blow!, size = CREATURE_PXM * s.looks[k.form].cm / s.looks[0].cm, high = B.h * size;
    const v = S.crMap.get(k.id), hole = k.age <= B.dur && v ? holeNow(v, now) : null;
    if (hole) [k.x, k.y] = hole;
    const gone = Math.max(0, k.age - B.dur) / A.fade, up = gone * A.fade * A.drift;   // gone：呼完氣之後淡掉幾成
    const foot = Math.round((k.y - up) / C) * C - cy, top = high * Math.min(1, k.age / (B.dur * A.grow));
    ctx.fillStyle = `rgba(255,255,255,${(A.alpha * (1 - gone)).toFixed(2)})`;
    for (let h = 0; h < top && foot - h > 0; h += C) {   // 一排一格高：越上面越寬，邊緣參差；比畫面高的不畫
      if (foot - h - C > view.H) continue;
      const wide = B.w * size * (B.foot + (1 - B.foot) * Math.sqrt(h / high)) * (1 + A.spread * gone), r = puff(h, k.id * 131), q = puff(h, k.id * 17 + 7);
      const w = Math.max(C, Math.round(wide * (1 - A.rag * r) / C) * C), mid = k.x + k.dir * (B.lean ?? 0) * h + (q - 0.5) * (wide - w);
      ctx.fillRect(Math.round((mid - w / 2) / C) * C - cx, foot - h - C, w, C);
    }
  }
}
