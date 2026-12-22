// 主機把遊戲狀態壓成精簡的陣列送給每個玩家。格式改這裡，client/state.ts 的 applySnap 要跟著改。
import { VIEW_X, VIEW_Y } from '../rules.js';
import { tripPose } from './surfacing.js';
import { SPECIES } from '../species.js';
import { r1 } from '../util.js';
import { chasing } from './coach.js';
import { Game, Creature, GEvent, PH } from './types.js';
import { reachExt } from './touch.js';

/** 生物在畫面上的樣子 */
export const LOOK = { NORMAL: 0, HIDE: 1, UP: 2, WARN: 3, CHARGE: 4, GRAZE: 5, PUFF: 6, LEAP: 7, CLEAN: 8, SLEEP: 9 } as const;

export type DiverSnap = [id: string, x: number, y: number, score: number, charge: number, state: number, face: number, reach: number, dpv: number];
/** 後面三個只有身體有姿勢時才有：斜幾度、翻面、彎多少（都 ×100；見 sim/surfacing.ts 的 tripPose） */
export type CreatureSnap = [id: number, sp: number, x: number, y: number, look: number, dir: number, tilt?: number, squash?: number, bend?: number];
export interface Snap {
  t: 's'; sd: number; nt: number; a: number; ph: number; gw: number; ga: number; dp: number; sl: number;
  c: [number, number, number, number, number];   // 教練：x、y、狀態、有沒有水推、往哪邊游
  d: DiverSnap[]; ev: GEvent[]; cr: CreatureSnap[];
}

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
      d.lock > 0 ? 2 : d.stun > 0 ? 1 : 0, d.face, d.rt > 0 ? r1(reachExt(d.rt) * d.rl) : 0, d.dpv > 0 ? Math.ceil(d.dpv) : 0,
    ] as DiverSnap),
    ev: g.ev, cr: [],
  };
  g.ev = [];
  return s;
}
/** 每個玩家只收自己周圍的生物 */
export function snapFor(g: Game, base: Snap, id: string): Snap {
  const d = g.divers.get(id), cr: CreatureSnap[] = [];
  if (d) {
    for (const o of g.cr) {
      if (Math.abs(o.x - d.x) < VIEW_X + SPECIES[o.sp].hw && Math.abs(o.y - d.y) < VIEW_Y) {
        d.log.seen.add(SPECIES[o.sp].key);
        const row: CreatureSnap = [o.id, o.sp, Math.round(o.x * 2) / 2, Math.round(o.y * 2) / 2, look(o), dir(o)];
        if (o.trip) { const [tilt, squash, bend] = tripPose(SPECIES[o.sp], o.trip); if (tilt || squash !== 1 || bend) row.push(Math.round(tilt * 100), Math.round(squash * 100), Math.round(bend * 100)); }
        cr.push(row);
      }
    }
  }
  return { ...base, cr };
}
