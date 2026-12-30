// 群游（boids）。每隻魚只看自己附近的同類，照下面幾條規則決定怎麼游。
// 程式裡沒有「魚群」「魚球」這種東西：魚球、排成一群往前游、有人靠近時分成兩團、之後又合起來、
// 被鯊魚衝進去時炸開，全部是這些個體規則跑出來的結果。
//
//   1. 分離：離同伴太近就讓開
//   2. 對齊：跟附近的同伴游同一個方向
//   3. 聚集：往附近同伴的中心靠
//   4. 想移動的程度（urge）會被同伴傳染：大家都不想動 → 只剩聚集和對齊，自然繞成一顆球；
//      大家都想動 → 一起朝同一個方向游成一群
//   5. 人或掠食者靠近就往反方向躲，並且驚慌加速；驚慌也會讓隔壁的跟著躲
//   6. 不想移動的魚會記得自己停下來的位置，繞著它游（很多隻一起繞就是魚球、梭魚風暴）
//   7. 待在自己喜歡的深度
import { SPECIES } from '../species.js';
import { floorGap, roofGap, sandY } from '../terrain.js';
import { ROOF_GAP, SCHOOL_HOME_R, SURFACE_Y, LEAP_Y, LEAP_WITH_R, SCARE_T, ESCORT_BIG, FLOCK as F, BODY_CAP } from '../rules.js';
import { clamp, randIn, rnd, useRng } from '../util.js';
import { Game, Creature, Diver, PH } from './types.js';
import { tryMove, tooShallow, depthBand, bodyRoom } from './creatures.js';
import { upstream } from './station.js';
import { leapNow, leapOnTimer } from './surfacing.js';

const FLOW_X = F.flowX;
let phase = 0;            // 魚很多時輪流算：這一拍輪到哪一批
const TRAVEL_DIR = -1;   // 想移動時朝哪邊（迎著教練前進的方向游過來）

/** 海流強弱（0～1）：隨時間和位置慢慢變 */
export const flow = (g: Game, x: number) => 0.5 + 0.5 * Math.sin(g.time * 0.07 + x * FLOW_X + g.seed);

/** 虎鯨結伴跳：帶 LEAP_WITH_R 內最快輪到的 n 隻一起。算牠們提早跳，欠的時間記在 early，之後往後排（規格 8.4「鯨魚一局跳幾次」） */
function bringAlong(fish: Creature[], lead: Creature, n: number): void {
  const near = fish.filter(q => q !== lead && q.sp === lead.sp && q.st === 'school' && (q.lcd ?? 1) > 0 && Math.hypot(q.x - lead.x, q.y - lead.y) < LEAP_WITH_R);
  for (const q of near.sort((a, b) => (a.lcd ?? 0) - (b.lcd ?? 0)).slice(0, n)) { q.early = q.lcd ?? 0; q.lcd = 0; q.vx = Math.abs(q.vx) * Math.sign(lead.vx || 1); }
}

export function stepSchools(g: Game, active: Creature[], divers: Diver[], dt: number): void {
  const fish = active.filter(c => c.st === 'school');
  if (!fish.length) return;
  const predators = active.filter(c => SPECIES[c.sp].prey && c.st !== 'hide');
  // 找附近的同伴：同種的魚先照位置分格子（格子邊長 = 這種魚看得到的距離），之後只看自己和隔壁共 9 格
  const feeding = g.ph === PH.STOP, grids = new Map<number, Map<number, Creature[]>>();
  for (const c of fish) {
    let gr = grids.get(c.sp); if (!gr) grids.set(c.sp, gr = new Map());
    const R = SPECIES[c.sp].school!.sense, k = Math.floor(c.x / R) * 64 + Math.floor((c.y + F.gridY) / R);
    const l = gr.get(k); if (l) l.push(c); else gr.set(k, [c]);
  }
  const bigs = active.filter(q => !q.dead && q.hw * 2 >= ESCORT_BIG && q.st !== 'hide');   // 大型生物：無齒鰺、海鱺會貼著游
  const eaters = new Map<number, Creature[]>();   // 每種魚：會吃牠的掠食者（一拍只整理一次）
  const eatersOf = (sp: number) => { let l = eaters.get(sp); if (!l) { const key = SPECIES[sp].key; eaters.set(sp, l = predators.filter(p => SPECIES[p.sp].prey!.keys.includes(key))); } return l; };
  const n = fish.length, ax = new Float32Array(n), ay = new Float32Array(n), du = new Float32Array(n);

  // 魚很多的時候，每一拍只重新決定其中一批魚要怎麼游，其他的沿用上一次的決定（每隻魚仍然是自己看自己附近）
  const turns = n > 1200 ? 3 : n > 500 ? 2 : 1; phase++;
  for (let i = 0; i < n; i++) {
    useRng(fish[i]);   // 牠的決定只用牠自己的亂數
    const c = fish[i], s = SPECIES[c.sp], P = s.school!;
    if (turns > 1 && (c.id + phase) % turns) { ax[i] = c.fx ?? 0; ay[i] = c.fy ?? 0; continue; }
    let cnt = 0, sumX = 0, sumY = 0, sumVx = 0, sumVy = 0, sumU = 0, fx = 0, fy = 0, near = 0, chased = c.scare ?? 0;
    // 不想移動時只看身邊很近的同伴往哪游（所以整群會繞圈）；想移動時看得遠，整群才會同方向
    const aliR = P.sepR * 2 + (P.sense - P.sepR * 2) * c.urge, sense2 = P.sense * P.sense;
    const gr = grids.get(c.sp)!, gx = Math.floor(c.x / P.sense), gy = Math.floor((c.y + F.gridY) / P.sense);
    for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) { const cell = gr.get((gx + ox) * 64 + gy + oy); if (!cell) continue; for (const q of cell) {   // 只看同種的、隔壁格子的
      if (q === c) continue;
      const dx = q.x - c.x, dy = q.y - c.y;
      if (dx > P.sense || dx < -P.sense || dy > P.sense || dy < -P.sense) continue;
      const d2 = dx * dx + dy * dy;
      if (d2 > sense2) continue;
      const d = Math.sqrt(d2);
      cnt++; sumX += q.x; sumY += q.y; sumU += q.urge;
      if (d < aliR) { near++; sumVx += q.vx; sumVy += q.vy; }
      if (d < P.sepR && d > 0.01) { const k = (P.sepR - d) / P.sepR * P.sep; fx -= dx / d * k; fy -= dy / d * k; }   // 1. 分離
      if (q.panic > 0.3 && c.panic < q.panic - 0.2) c.panic = q.panic - 0.2;                                         // 驚慌會傳染
      if ((q.scare ?? 0) > chased) chased = q.scare!;                                                                // 「被趕」傳遍整群
    } }
    if (cnt) {
      if (near) { const w = P.ali * (0.3 + 0.7 * c.urge); fx += (sumVx / near - c.vx) * w; fy += (sumVy / near - c.vy) * w; }   // 2. 對齊
      fx += (sumX / cnt - c.x) * P.coh; fy += (sumY / cnt - c.y) * P.coh;                // 3. 聚集
    }
    // 4. 想移動的程度：受同伴影響、慢慢回到這種魚平常的程度、再加一點隨機
    //    「平常的程度」會跟著海流變：流強的時候頂流往前游，流弱的時候留在原地繞
    const up = upstream(g, c), want = clamp(P.urge + ((up ? 1 : flow(g, c.x)) - 0.5) * 0.8, 0, 1);   // 有海流的局，會面向水流的魚看真的海流，不看假的
    du[i] = ((cnt ? sumU / cnt - c.urge : 0) * 1.5 + (want - c.urge) * 0.5 + (rnd() - 0.5) * 0.7) * dt * turns;
    fx += (up || TRAVEL_DIR) * P.travel * c.urge;
    // 8. 水裡有飼料（安全停留時教練灑的）：聞到的魚會游過去搶，這時候比較不怕人
    let fear = P.fear;
    if (P.escort) {   // 貼著最近的大型生物游；escort 是 true 的也跟潛水員，跟著時不怕人
      let bx = 0, by = 0, bd = F.escortR;
      if (P.escort === true) for (const d of divers) { const dd = Math.hypot(d.x - c.x, d.y - c.y); if (dd < bd) { bd = dd; bx = d.x; by = d.y + F.escortBelow; } }
      for (const q of bigs) { if (q.sp === c.sp) continue; const dd = Math.hypot(q.x - c.x, q.y - c.y); if (dd < bd) { bd = dd; bx = q.x; by = q.y + q.hh + F.escortGap; } }   // 同種的不算：牠自己的身體也夠大，不排除的話離自己最近的永遠是自己
      if (bd < F.escortR) { fx += clamp((bx - c.x) * 1.2, -F.escortPull, F.escortPull); fy += clamp((by - c.y) * 1.2, -F.escortPull, F.escortPull); if (P.escort === true) fear = F.escortFear; }
    }
    if (feeding && !s.prey && Math.abs(c.x - g.coach.x) < F.feedR) {
      const tx = g.coach.x + Math.sin(c.ph * 7 + g.time * 0.9) * F.feedDx, ty = g.coach.y + F.feedBelow + Math.cos(c.ph * 5 + g.time * 1.3) * F.feedDy;
      fx += clamp((tx - c.x) * 1.6, -F.feedPull, F.feedPull); fy += clamp((ty - c.y) * 1.6, -F.feedPull, F.feedPull);
      fear *= F.feedFear;
    }
    // 5. 躲人、躲掠食者（10. 靠近海床時往旁邊躲，不往下躲）
    const alt = P.alt ?? F.alt, hh = Math.min(c.hh, BODY_CAP.hh), gap = Math.min(floorGap(g.seed, c.x, c.y + hh, alt + F.look), floorGap(g.seed, c.x + Math.sign(c.vx) * F.ahead, c.y + hh, alt + F.look)), low = gap < alt + F.low;   // 腳下和前方一點，取比較近的
    const roof = roofGap(g.seed, c.x, c.y - hh, ROOF_GAP + F.roof), high = roof < ROOF_GAP + F.roof;
    const flee = (dx: number, dy: number, k: number) => { let kx = dx * k, ky = dy * k; if ((low && ky > 0) || (high && ky < 0)) { kx += (dx !== 0 ? Math.sign(dx) : c.ph > 3.14 ? 1 : -1) * Math.abs(ky); ky = 0; } fx += kx; fy += ky; };
    for (const d of divers) {
      const dx = c.x - d.x, dy = c.y - d.y, dd = Math.hypot(dx, dy);
      if (dd < fear && dd > 0.01) { flee(dx / dd, dy / dd, (1 - dd / fear) * F.diverPush); c.panic = Math.max(c.panic, 0.6); }
    }
    for (const p of eatersOf(c.sp)) {
      if (p === c) continue;
      const hunting = p.st === 'hunt' || p.st === 'charge', rad = P.fear * (hunting ? 1.7 : 0.7);
      const dx = c.x - p.x, dy = c.y - p.y, dd = Math.hypot(dx, dy);
      if (dd < rad && dd > 0.01) { flee(dx / dd, dy / dd, (1 - dd / rad) * F.predatorPush); c.panic = Math.max(c.panic, hunting ? 1.2 : 0.4); }
    }
    // 6. 守著一個地方：不想移動的魚會記得自己停下來的位置，繞著它游；想移動時就放掉，邊游邊更新
    //    （anchor 是不管想不想動都守著的魚，例如守礁石的六線豆娘、黃雞魚）
    if (c.home) {
      const stay = P.anchor ?? P.stay * (1 - c.urge) * (1 - c.urge);
      fx += (c.home.x - c.x) * stay; fy += (Math.min(c.home.y, c.y + gap - alt - F.homeLift) - c.y) * stay;   // 家的深度在海床裡的話，改成海床上方
      c.scare = chased;
      if (!P.anchor && c.urge > 0.45 && chased <= 0) { const k = Math.min(1, (c.urge - 0.45) * 4 * dt); c.home.x += (c.x - c.home.x) * k; c.home.y += (c.y - c.home.y) * k; }
      if (chased > 0) {   // 戀地：被人或掠食者趕的時候，家不跟著移動（上一行）；被趕到離家太遠的，多一股往回的力，越遠越強。自己想移動（頂流前進）不受限
        const over = Math.abs(c.x - c.home.x) - SCHOOL_HOME_R;
        if (over > 0) fx -= Math.sign(c.x - c.home.x) * Math.min(F.homeBack, over * 3);
      }
    }
    // 7a. 牠常出現的深度：不是界線
    const [dl, dh] = depthBand(g, s);
    const dlHere = Math.min(dl, c.y + gap - alt - F.bandPad);   // 這裡的海床比牠常出現的深度還淺：只往下到海床上方，不往海床裡擠
    if (c.y < dlHere) fy += (dlHere - c.y) * 3; else if (c.y > dh) fy -= (c.y - dh) * 3;   // 範圍內不管；游出去了才有一股往回的力，越遠越強
    if (g.seed < 0) {   // 岸潛的斜坡：這裡的水容不下牠常出現的深度，就往深的方向（離岸）游，家也跟著往外移
      const short = Math.max(dl + alt + F.bandPad, SURFACE_Y + bodyRoom(c)) - sandY(g.seed, c.x);   // 容不下牠常出現的深度，或放不下牠的身體
      if (short > 0) { fx += Math.min(F.shorePush, short * 3); if (c.home) c.home.x += F.shoreDrift * dt; }
    }
    // 7. 喜歡的深度
    if (c.band) {   // 海床比牠喜歡的深度淺的地方（岸潛的斜坡）：整個範圍往上移到海床上方
      const lift = Math.min(0, c.y + gap - alt - F.bandPad - c.band[1]), b0 = Math.max(F.bandTop, Math.min(dl, c.y + gap - alt - F.bandFloor), c.band[0] + lift), b1 = Math.max(b0 + F.bandMin, c.band[1] + lift);
      if (c.y < b0) fy += (b0 - c.y) * 2; else if (c.y > b1) fy -= (c.y - b1) * 2;
    }
    // 9. 離腳下的海床太近就往上游
    if (high && gap + roof < alt + ROOF_GAP + F.tight) fy += (gap - roof) * 9;   // 上下都很窄：游在正中間
    else { if (gap < alt) fy -= (alt - gap) * 8; if (roof < ROOF_GAP) fy += (ROOF_GAP - roof) * 8; }   // 頭上有岩頂：往下讓開
    ax[i] = c.fx = fx; ay[i] = c.fy = fy;
  }

  for (let i = 0; i < n; i++) {
    useRng(fish[i]);   // 牠的決定只用牠自己的亂數
    const c = fish[i], P = SPECIES[c.sp].school!;
    c.urge = clamp(c.urge + du[i], 0, 1);
    c.vx += ax[i] * dt; c.vy += ay[i] * dt;
    // 魚會維持差不多固定的游速；驚慌時游得快很多
    const sp = Math.hypot(c.vx, c.vy) || 0.01, want = P.speed * (c.panic > 0 ? F.panicSpeed : 1), next = sp + (want - sp) * Math.min(1, 4 * dt);
    c.vx *= next / sp; c.vy *= next / sp;
    if (c.panic > 0) c.panic -= dt;
    c.scare = c.panic > 0 ? SCARE_T : Math.max(0, (c.scare ?? 0) - dt);
    const S0 = SPECIES[c.sp];
    if (S0.leapEvery && !S0.breaches) {   // 會自己跳的：各自計時（虎鯨的在 countBreach，換氣時也要走）
      const was = c.lcd ?? rnd() * S0.leapEvery[1];   // 第一次：0～最長間隔之間隨機（剛游進來的也可能很快就跳）
      c.lcd = was - dt;
      if (was > 0 && c.lcd <= 0 && S0.leapWith) {   // 結伴跳：帶附近的同伴一起
        let n = S0.leapWith;
        for (const q of fish) { if (n <= 0) break; if (q !== c && q.sp === c.sp && (q.lcd ?? 1) > 0 && Math.hypot(q.x - c.x, q.y - c.y) < LEAP_WITH_R) { q.lcd = 0; q.vx = Math.abs(q.vx) * Math.sign(c.vx || 1); n--; } }
      }
    }
    if (c.t > 0) c.t -= dt;   // 剛跳過，要隔一下才會再跳
    else if (S0.leap && (c.lcd ?? 1) <= 0) {   // 時間到去跳
      const led = c.early !== undefined;
      if (leapOnTimer(g, c, dt)) { if (S0.breaches && !led) bringAlong(fish, c, S0.leapWith ?? 0); continue; }
    }
    else if (S0.leap && c.panic > 0.5 && c.y < LEAP_Y && leapNow(g, c, dt)) continue;   // 靠近水面時受驚就跳
    if (tooShallow(g, c, c.x, c.x + c.vx * dt)) c.vx = 0;   // 岸潛：前面太淺就停住，不往岸邊也不掉頭（被人趕在岸邊時原地上下移動）
    if (!tryMove(g, c, c.x + c.vx * dt, c.y + c.vy * dt, dt)) { c.vx = -c.vx; c.vy = -c.vy * 0.5; }   // 撞到地形繞不過去就掉頭
  }
}
