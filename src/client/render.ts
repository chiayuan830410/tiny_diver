// 遊戲畫面：只看 state.ts 的 S 來畫，不改遊戲狀態。由後往前一層一層畫。
// 生物、潛水員、教練是新畫的圖（一格 ART_CELL 像素），直接畫在畫面上；海、礁石、沙地在 backdrop.ts；還沒重畫的大片背景在 oldart.ts 的小畫布上畫好再放大貼上來；
// 還沒重畫的小東西（水推、蓄力條、驚嘆號、泡泡、墨汁、飼料、浮力袋）用 old() 照上一版的像素放大畫。
import { WALK_CAM, VIS_R, VIS_ANG, PXM, RING_M, BOARD_M, WARN_AIR, REACH_MIN, REACH_MAX, INK_T, INK_R, COLORS, DIVER_HW, SURFACE_Y, LEAPS, NIGHT_TILT, MOUTH_PERIOD,
  ART_CELL as C, COACH_HW, COACH_HH, COACH_BODY, CAMO_R, STAND_FEET, LOST_FIN, LOST_BELT, DIVER_LEN, LABEL_PX, BOAT_X, BOAT_MID, BOAT_HW, DECK_Y, SPLASH_ART as SA, MASK_LOOK as ML, COCOON_ART, UNDULATE, o } from '../rules.js';
import { SPECIES, SP, denOut, Look, swimFrame } from '../species.js';
import { landmark, ZONE, solidAt, Landmark, denFace, floorY, isBadai, isLavender, isNetCage, isShilang } from '../terrain.js';
import { clamp, hash } from '../util.js';
import { PH } from '../sim/types.js';
import { LOOK, POSE_AT, camera } from '../sim/snapshot.js';
import { Splash } from '../sim/impact.js';
import { posePoint } from '../sim/pose.js';
import { eelLow } from '../sim/station.js';
import { WalkPose } from '../sim/shorewalk.js';
import { drawFog } from './fog.js';
import { S, fishClock, ViewGear, ViewCreature, ViewDiver, creaturePos } from './state.js';
import { bodyAt } from './body.js';
import { drawBlows } from './blow.js';
import { predictMe } from './predict.js';
import { blowSight, stepLift, stillLeaping } from './leapcam.js';
import { ctx, view, label, place, fade, pruneLabels, beginFrame } from './view.js';
import { swimOn, Wriggle } from './undulate.js';
import { bendNow } from '../sim/turn.js';
import { lookSprites, cocoonSprite, rolled, undulated, rounded, waded, Sprite, Person, diverOf, BELT, COACH, BUBBLES, AT, CLAM_SHUT, BOAT } from './sprites.js';
import { K, openLow, blitLow, TALLEST, drawSky, drawGrowth, drawBeach, drawNight, standing, wading, coachWading, coachStanding, pickupX } from './oldart.js';
import { BOAT_ART } from './boatart.js';
import { drawShilang } from './shilang.js';
import { drawNetCage } from './netcage.js';
import { drawLavender } from './lavender.js';
import { drawBadai, drawHoldDark } from './badai.js';
import { drawBackdrop } from './backdrop.js';
import { Swell, stepSwell, swellRow, floatLift, bodyLift } from './swell.js';
import { drawLandmark } from './landmarks.js';
import { drawLitter } from './litterdraw.js';
import { sfx } from './audio.js';
import { $ } from './dom.js';

const GEEL = SP.geel, CLAM = SP.clam, JELLY = SP.jelly, CLOWN = SP.clown, BFLY = SP.bfly;
const RAY_STEP = o(4), MARK_GAP = o(8), CULL_PAD = o(10);   // 視線每隔多遠看一次有沒有被擋；驚嘆號離頭頂多高；畫面外多遠以內的還是畫（頭上的記號）
const ARM_Y = 4 * C;   // 伸出去的手畫在身體中心下面幾像素（新的圖手在身體前下方）
let surface: Swell | null = null;   // 這一格畫面的水面被落水的波抬高、壓低多少（規格 8.4「水面的波」）
/** 潛水員、教練畫的時候往上移幾像素：站在甲板上的跟著船，在水裡的看多靠近水面，站在沙灘上的不動 */
const diverLift = (d: ViewDiver): number => !standing(d) ? bodyLift(d.rx, d.ry, DIVER_HW, 0) : S.seed < 0 ? 0 : floatLift(BOAT_MID + (d.late && S.boat ? S.boat.rx : 0), BOAT_HW);
const coachLift = (): number => !coachStanding() ? bodyLift(S.coach.rx, S.coach.ry, COACH_HW, COACH_HH) : S.seed < 0 ? 0 : floatLift(BOAT_MID, BOAT_HW);
/** 船潛的船：出發的停在 BOAT_X，來接人的、載途中才來的人的從右邊開過來。front：畫在人前面的那一層（船身），不然是人後面的（船艙、棚頂） */
function drawBoats(front: boolean, cx: number, cy: number, t: number): void {
  if (S.seed < 0) return;
  if (S.ph <= PH.BOTTOM) drawBoat(front, BOAT_MID, false, cx, cy, t);
  if (S.ph === PH.BOAT) drawBoat(front, pickupX() + BOAT_HW, true, cx, cy, t);
  if (S.boat) drawBoat(front, BOAT_MID + S.boat.rx, false, cx, cy, t);
}
/** mid：船身的中間在哪裡；coming：來接人的那一艘 */
function drawBoat(front: boolean, mid: number, coming: boolean, cx: number, cy: number, t: number): void {
  const [ax, water] = BOAT_ART.at, x = mid - BOAT_MID + BOAT_X - cx;
  const y = (coming ? (BOAT_ART.deck - water + Math.floor(t * 3) % 2) * C : DECK_Y + STAND_FEET) - floatLift(mid, BOAT_HW) - cy;   // 甲板的上緣：出發的對齊站著的人的腳；來接人的沒有人站，開的時候上下晃一格
  put((front ? BOAT.front : BOAT.back).r, Math.round(x) - ax * C, Math.round(y) - BOAT_ART.deck * C);
  if (!front || !coming || S.sl <= 0.2) return;
  for (let j = 0; j < 14; j++) {   // 船尾的水花：越後面越短越薄
    ctx.fillStyle = j % 3 ? '#ffffff' : '#d8f3ff';
    ctx.fillRect(Math.round(x) + (74 + j * 7) * C, -((Math.floor(t * 8) + j) % 3) * C - cy, Math.round(7 - j * 0.35) * C, (j < 5 ? 2 : 1) * C);
  }
}
let popSeq = 0, nextBubble = 0;

/** 還沒重畫的小圖：回傳一個畫方塊的函式，座標是上一版的像素、以畫面上的 (ax, ay) 為原點，放大 K 倍，邊緣對齊畫面的像素 */
const old = (ax: number, ay: number) => (x: number, y: number, w: number, h: number, col?: string): void => {
  if (col) ctx.fillStyle = col;
  const x0 = Math.round(ax + x * K), y0 = Math.round(ay + y * K);
  ctx.fillRect(x0, y0, Math.max(1, Math.round(ax + (x + w) * K) - x0), Math.max(1, Math.round(ay + (y + h) * K) - y0));
};
/** 畫一張圖，左上角在畫面的 (x, y) */
const put = (img: HTMLCanvasElement, x: number, y: number): void => ctx.drawImage(img, x, y, img.width * C, img.height * C);

/** 教練的視線：一條一條射線射出去，碰到地形或墨汁就停，所以看得出哪裡被擋住 */
function drawVision(cx: number, cy: number): void {
  const c = S.coach, f = (c.st === 2 ? -1 : 1) * c.dir, ex = c.rx + f * COACH_BODY.eye, ey = c.ry - coachLift(), RAYS = 22;
  ctx.fillStyle = c.st === 2 ? 'rgba(255,80,80,.24)' : 'rgba(255,235,90,.2)';
  ctx.beginPath(); ctx.moveTo(ex - cx, ey - cy);
  for (let i = 0; i <= RAYS; i++) {
    const a = -VIS_ANG + 2 * VIS_ANG * i / RAYS + (S.night ? NIGHT_TILT : 0), ux = Math.cos(a) * f, uy = Math.sin(a);
    let r = RAY_STEP;
    for (; r < VIS_R; r += RAY_STEP) {
      const x = ex + ux * r, y = ey + uy * r;
      if (solidAt(S.seed, x, y, RAY_STEP / 8, RAY_STEP / 8)) break;
      let inked = false;
      for (const k of S.inks) if (k.age < INK_T && Math.hypot(k.x - x, k.y - y) < INK_R) { inked = true; break; }
      if (inked) break;
    }
    r = Math.min(r, VIS_R);
    ctx.lineTo(ex + ux * r - cx, ey + uy * r - cy);
  }
  ctx.closePath(); ctx.fill();
}

/** 把身體畫成斜的、彎的：切成一小段一小段，沿著一條弧線排。(x, y)：圖的中心在畫面上的位置。
 *  angle：整隻斜幾弧度（正的＝頭朝下）；bend：頭比尾巴多斜幾弧度的一半（正的＝拱背）；squash：上下壓扁（魟拍胸鰭） */
function drawBody(s: Sprite, img: HTMLCanvasElement, x: number, y: number, dir: number, angle: number, bend = 0, squash = 1): void {
  const w = s.w, h = s.h, SEG = Math.max(3, Math.round(w / 60));   // 一段切幾格寬（很長的切粗一點，段數才不會太多）
  /** 畫身體的一段（從第 sx 格起、寬 sw 格），中心在 (px, py)、斜 a 弧度 */
  const piece = (sx: number, sw: number, px: number, py: number, a: number, pad: number): void => {
    ctx.save(); ctx.translate(px, py); ctx.rotate(a); ctx.scale(C, C * squash);
    ctx.drawImage(img, sx, 0, sw, h, -sw / 2 - pad / 2, -h / 2, sw + pad, h); ctx.restore();
  };
  if (Math.abs(bend) < 0.005) { piece(0, w, x, y, angle * dir, 0); return; }   // 沒有彎：整張轉就好
  const at = (u: number): number => (angle + bend * (u * dir) / (w / 2)) * dir;   // 身體上這一點的切線方向（u：離中心幾格）
  for (const side of [1, -1]) {   // 從中心往兩頭排
    let px = 0, py = 0;
    for (let u = 0; u < w / 2; u += SEG) {
      const mid = side * (u + SEG / 2), a = at(mid), sx = side > 0 ? w / 2 + u : w / 2 - u - SEG, half = SEG / 2 * C;
      px += side * Math.cos(a) * half; py += side * Math.sin(a) * half;
      piece(sx, SEG, x + px, y + py, a, 1);
      px += side * Math.cos(a) * half; py += side * Math.sin(a) * half;
    }
  }
}
/** 這個樣子的圖畫在哪：平常那一格的左上角（畫面座標）。x、y：身體中心（世界座標）；f：面朝哪邊 */
const spriteAt = (L: Look, x: number, y: number, f: number, cx: number, cy: number): [number, number] => [Math.round(x + f * L.ox - L.w / 2) - cx, Math.round(y + L.oy - L.h / 2) - cy];

/* ---------- 躲起來看得到過程的：住在礁石洞裡的（species 的 den）整條往後抽進礁石，鑽沙的（burrow）整隻往下沉進沙裡；時間到再慢慢出來 ---------- */
const DEN_IN = 0.2, DEN_OUT = 0.8;   // 縮進去幾秒、出來幾秒
interface DenView { x: number; y: number; k: number; at: number; sp: number }   // 在家時身體的中心；k：縮進去多少（0 平常的樣子～1 全在礁石或沙裡）
const dens = new Map<number, DenView>();
/** 縮進去、探出來走到哪了：更新 k，回傳現在離原位多遠（0 原位～1 全部進去）。縮：一開始最快；探出來：慢慢起步、慢慢停 */
function hideStep(D: DenView, hide: boolean, now: number): number {
  const dt = clamp((now - D.at) / 1000, 0, 0.1); D.at = now;
  D.k = clamp(D.k + (hide ? dt / DEN_IN : -dt / DEN_OUT), 0, 1);
  return hide ? D.k * (2 - D.k) : D.k * D.k * (3 - 2 * D.k);
}
/** 畫在家的身體：只畫洞口（礁石的邊）外面的那一段。身體離開洞了（去捕食）回傳 false，照平常的畫 */
function drawDen(v: ViewCreature, L: Look, img: Sprite, x: number, y: number, cx: number, cy: number, now: number): boolean {
  const [id, sp, , , look] = v.s, hide = look === LOOK.HIDE;
  let D = dens.get(id);
  const rest = (!v.ps || (v.ps[2] === v.s[2] && v.ps[3] === v.s[3]));   // 停著不動：在家
  if (!D || D.sp !== sp || (rest && Math.hypot(D.x - x, D.y - y) > C)) { D = { x, y, k: hide ? 1 : 0, at: now, sp }; dens.set(id, D); }
  const e = hideStep(D, hide, now);
  if (!hide && Math.hypot(D.x - x, D.y - y) > C) return false;
  const out = denOut(L.hw, S.night);   // 平常露在外面幾像素
  const f = denFace(S.seed, D.x, D.y, L.hw, out), [left, top] = spriteAt(L, D.x, D.y, f, cx, cy), head = Math.round(D.x + f * L.hw) - cx, up = (img.h * C - L.h) / 2;   // up：剛游回來、還沒扭完的圖上面多了幾像素； 頭朝哪邊、頭那一端在哪
  const back = Math.round(e * (out + C)) * f;
  if (D.k < 1) {
    ctx.save(); ctx.beginPath(); ctx.rect(f > 0 ? head - out : head - C, top - up - C, out + C, img.h * C + 2 * C); ctx.clip();   // 只畫洞口外面的那一段
    put(f < 0 ? img.l : img.r, left - back, top - up);
    const mo = L.mouth;   // 張嘴呼吸：每隻錯開一點，才不會整片一起開合
    if (mo && !hide && (now / 1000 + id * 0.37) % MOUTH_PERIOD < MOUTH_PERIOD / 2) { ctx.fillStyle = '#0a0d14'; ctx.fillRect(left - back + (f > 0 ? mo[0] : img.w - 1 - mo[0]) * C, top + mo[1] * C, C, C); }
    ctx.restore();
  }
  return true;
}

/** 往下鑽進沙裡的（species 的 burrow）：躲的時候整隻往下沉，圖的下緣是沙面，沙面以下不畫；時間到再慢慢冒出來。沒在鑽的回傳 false，照平常的畫 */
function drawBurrow(v: ViewCreature, L: Look, img: Sprite, x: number, y: number, cx: number, cy: number, now: number): boolean {
  const [id, sp, , , look, dir] = v.s, hide = look === LOOK.HIDE;
  let D = dens.get(id);
  if (!D || D.sp !== sp) { D = { x, y, k: hide ? 1 : 0, at: now, sp }; dens.set(id, D); }
  const e = hideStep(D, hide, now);
  if (!hide && D.k === 0) return false;
  if (D.k < 1) {
    const [x0, top] = spriteAt(L, x, y, dir < 0 ? -1 : 1, cx, cy), left = x0 - (img.w * C - L.w) / 2;   // 左右搖的圖比原圖寬，中心一樣
    ctx.save(); ctx.beginPath(); ctx.rect(left, top, img.w * C, L.h); ctx.clip();
    put(dir < 0 ? img.l : img.r, left, top + Math.round(e * L.h / C) * C);
    ctx.restore();
  }
  return true;
}

/* ---------- 細長的身體游的時候扭動、插在沙裡的左右搖（species 的 undulate） ---------- */
const wriggles = new Map<number, Wriggle>();
/** 現在是不是彎著身體在掉頭。資料比畫面早到一點：畫面還沒走到翻面的那一刻就還沒開始 */
const turning = (v: ViewCreature, now: number): boolean => !!v.turn && fishClock(now) / 1000 >= v.turn.at;
/** 畫的時候朝哪邊（1 右、-1 左）：掉頭還沒開始的照原本的方向 */
const headed = (v: ViewCreature, now: number): 1 | -1 => ((v.turn && !turning(v, now) ? -v.turn.f : v.s[5]) < 0 ? -1 : 1);
/** 這一格畫面的身體：在游的、在搖的是扭起來的圖（四周多了幾格，中心不變），停著的是原圖；正在掉頭的另外畫（drawTurn），這裡只算扭到哪 */
function wriggled(v: ViewCreature, L: Look, s: Sprite, now: number): Sprite {
  const S1 = SPECIES[v.s[1]], U = S1.undulate;
  if (!U) return s;
  if ('every' in U) return undulated(s, U, now / 1000 / U.every + v.s[2] / UNDULATE.colony, 1);
  const id = v.s[0], [x, y] = creaturePos(v, now); let w = wriggles.get(id);
  if (!w) wriggles.set(id, w = { x, y, at: now, cycles: hash(id), k: 0 });   // 每隻從不同的地方開始扭，才不會整排同步
  const f = headed(v, now);
  if (U.turn && w.f && w.f !== f) w.cycles += 0.5;   // 掉頭之後左右相反：差半個波，同一段身體才會停在原本的那一邊
  w.f = f;
  swimOn(w, U, L.w, x, y, now, turning(v, now) ? bendNow(v.turn!, S1, L, x, y, 0, fishClock(now) / 1000).slid : undefined, !!U.turn?.backs && (x - w.x) * f < 0);
  return w.k && !turning(v, now) ? undulated(s, U, w.cycles, w.k) : s;
}
/** 正在掉頭的（species 的 undulate.turn）：身體沿著 U 字彎過來（規格 8.4「掉頭時身體彎過來」）。(x, y)：身體中心（世界座標）；tilt：現在斜幾弧度。沒在掉頭的回傳 false，照平常的畫 */
function drawTurn(v: ViewCreature, L: Look, s: Sprite, x: number, y: number, tilt: number, cx: number, cy: number, now: number): boolean {
  const S1 = SPECIES[v.s[1]], U = S1.undulate, w = wriggles.get(v.s[0]);
  if (!v.turn || !turning(v, now) || !w || !U || !('stride' in U)) return false;
  const b = bendNow(v.turn, S1, L, x, y, tilt, fishClock(now) / 1000), { img, at } = rounded(s, U, w.cycles, w.k, b, v.turn.f);
  put(img, b.x - at[0] * C - cx, Math.round(b.y - at[1] * C) - cy);
  return true;
}

function drawCreatures(cx: number, cy: number, t: number, now: number): void {
  for (const seen of [dens, wriggles]) for (const id of seen.keys()) if (!S.crMap.has(id)) seen.delete(id);
  const { W, H } = view, mine = S.divers.get(S.myId) ?? { rx: 1e9, ry: 1e9 };
  for (const v of S.cr) {
    const q = v.s, id = q[0], sp = q[1], look = q[4], dir = q[5], S1 = SPECIES[sp], { x, y, L, pose } = bodyAt(v, now), frames = lookSprites(sp, q[6]);
    const vw = L.w / 2 + Math.abs(L.ox) + CULL_PAD, vh = q.length > POSE_AT ? vw : L.h / 2 + Math.abs(L.oy) + CULL_PAD;   // 有姿勢的（換氣、跳）身體會斜，直的方向也可能有一整個身長
    if (x + vw < cx || x - vw > cx + W || y + vh < cy || y - vh > cy + H) continue;   // 整張圖都在畫面外才不畫（很長的鯨魚身體中心在畫面外，頭已經進來了）
    const body = wriggled(v, L, frames[0], now);
    if (drawTurn(v, L, frames[0], x, y, pose ? pose[0] : 0, cx, cy, now)) continue;
    if (S1.den && drawDen(v, L, body, x, y, cx, cy, now)) continue;
    if (S1.burrow && drawBurrow(v, L, body, x, y, cx, cy, now)) continue;
    const low = S1.flow?.sink && S.current ? Math.max(0, eelLow(S.seed, S.current, x, L.hh)) : 0;   // 有海流的局：花園鰻縮進沙裡幾像素
    if (look === LOOK.HIDE) {
      if (sp === GEEL) { ctx.fillStyle = '#f3ecd2'; ctx.fillRect(Math.round(x) - cx, Math.round(y + L.hh) - low - C - cy, C, C); }   // 花園鰻縮進沙裡，只露一點頭
      else if (sp === CLAM) put(CLAM_SHUT.r, Math.round(x - CLAM_SHUT.w * C / 2) - cx, Math.round(y + L.hh - CLAM_SHUT.h * C) - cy);   // 硨磲貝闔起來
      continue;
    }
    const camo = S1.camo && look === LOOK.NORMAL && Math.hypot(x - mine.rx, y - mine.ry) > CAMO_R;   // 偽裝：靠近才看得清楚
    let f: number = headed(v, now), ox = 0, oy = 0;   // 朝游動的方向；沒在游的朝右
    if (!dir && (sp === CLOWN || sp === BFLY)) f = Math.cos(t * 1.3 + id) > 0 ? 1 : -1;
    if (look === LOOK.GRAZE || sp === JELLY) oy = (Math.floor(t * 2 + id) % 2) * C;   // 吃海草點頭、水母一縮一放
    if (look === LOOK.WARN) ox = Math.floor(t * 20) % 2 ? C : -C;               // 要反擊前發抖
    const swim = swimFrame(L, dir !== 0 || look === LOOK.UP, t, id);   // 有游泳圖的（海龜）：在游才輪，停著用滑翔那一格
    const s = swim ? frames[swim] : body, img = f < 0 ? s.l : s.r, at = swim ? L.swim![swim - 1].at : [(frames[0].w - s.w) / 2, (frames[0].h - s.h) / 2];
    const [left, top] = spriteAt(L, x, y, f, cx, cy), px = left + ox + (f > 0 ? at[0] * C : L.w - (at[0] + s.w) * C), py = top + oy + at[1] * C, w = s.w * C, h = s.h * C;
    if (low) { ctx.save(); ctx.beginPath(); ctx.rect(px, top, w, L.h - low); ctx.clip(); put(img, px, py); ctx.restore(); }
    else if (look === LOOK.PUFF) ctx.drawImage(img, Math.round(px - w * 0.3), Math.round(py - h * 0.3), Math.round(w * 1.6), Math.round(h * 1.6));   // 河豚鼓起來
    else if (pose) {   // pose[1]：魟是拍胸鰭的壓扁量；其他的是沿身體長軸翻了多少（cos φ）
      const flap = !!(S1.leap && LEAPS[S1.leap].flaps);
      const mx = f * (px + w / 2 - left - L.w / 2), my = py + h / 2 - top - L.h / 2, [dx, dy] = posePoint(L, L.ox + mx, L.oy + my, pose);   // 游泳的另外幾格大小不一樣：都繞著平常那一格的中心轉，頭才不會跟著划水跳來跳去
      drawBody(s, flap || pose[1] === 1 ? img : rolled(s, pose[1], f, S1.fluke !== undefined), left + L.w / 2 + f * (dx - L.ox), top + L.h / 2 + dy - L.oy, f, pose[0], pose[2], flap ? pose[1] : 1);
    }
    else if (camo) { ctx.globalAlpha = 0.22; put(img, px, py); ctx.globalAlpha = 1; }
    else put(img, px, py);
    if (look === LOOK.SLEEP) {   // 睡覺：會包黏液繭的樣子包在繭裡；每隻偶爾冒一個小小的 z
      if (L.cocoon) { const b = cocoonSprite(sp, q[6]), g = COCOON_ART.gap * C; put(f < 0 ? b.l : b.r, px - g, py - g); }
      if (Math.floor(t * 0.7 + id * 0.37) % 4 === 0) { const Z = old(px + w, py); Z(0, -4, 3, 1, '#ffffffb0'); Z(1, -3, 1, 1); Z(0, -2, 3, 1); }
    }
    if (look === LOOK.CLEAN && Math.floor(t * 4 + id) % 2) { ctx.fillStyle = '#ffffffd0'; ctx.fillRect(px + (id % s.w) * C, py - 2 * C, C, C); ctx.fillRect(px + ((id * 7) % s.w) * C, py + h + C, C, C); }   // 正在被清潔：身邊閃小亮點
    if (look === LOOK.LEAP && S1.leap === 'glide' && y < SURFACE_Y + 3 * K) { ctx.fillStyle = '#dcecff'; ctx.fillRect(px + C, py - C, 5 * C, C); ctx.fillRect(px + 2 * C, py + h - C, 4 * C, C); }   // 飛魚滑翔：張開胸鰭
    if (look === LOOK.WARN || look === LOOK.CHARGE) { const M = old(Math.round(x) - cx, py - MARK_GAP); M(0, 0, 2, 4, '#ff3b3b'); M(0, 5, 2, 2); }   // 紅色驚嘆號
  }
}

/** 安全停留：教練灑飼料，碎屑慢慢往下飄 */
function drawFood(cx: number, cy: number, t: number): void {
  const c = S.coach, R = old(Math.round(c.rx) - cx, Math.round(c.ry) - cy);
  for (let j = 0; j < 26; j++) {
    const h = hash(j * 7919 + 13), life = (t * (0.25 + h * 0.2) + h * 9) % 1;
    ctx.globalAlpha = 1 - life;
    R(Math.round((h - 0.5) * 70 + Math.sin(t * 2 + j) * 3), Math.round(-8 + life * 44), 1, 1, j % 3 ? '#e8c070' : '#c8915a');
  }
  ctx.globalAlpha = 1;
  if (Math.floor(t * 3) % 2) R(8, -4, 3, 1, '#f2c9a0');
}

/** 浮力袋：教練先拿出來充氣（袋子在手上變大、冒泡），放手後飛上水面，線留在教練手上。座標是上一版的像素，原點在教練身上 */
function drawSmb(cx: number, cy: number, t: number): void {
  const c = S.coach, own = coachLift(), R = old(Math.round(c.rx) - cx, Math.round(c.ry) - own - cy), bx = 9, hy = 0, top = (own - floatLift(c.rx + 9 * K, K) - c.ry) / K, dp = S.ph === PH.DEPLOY ? S.dp : 1;   // top：水面在教練上面多高
  const up = dp <= 0.35 ? 0 : (dp - 0.35) / 0.65, e = 1 - (1 - up) * (1 - up);   // 放手後先快後慢
  const len = dp <= 0.35 ? Math.round(3 + dp / 0.35 * 9) : 12;                     // 充氣時袋子變長
  const by = Math.round(hy - len - 1 + (top - 6 - (hy - len - 1)) * e);
  if (up > 0) { ctx.fillStyle = '#ffffff80'; for (let y = by + len; y < hy - 1; y += 2) R(bx + 1, y, 1, 1); }
  R(bx, by, 3, len, '#ff7a1a'); R(bx, by + 3, 3, 2, '#ffd400'); R(bx, by + len - 1, 3, 1, '#c85a10');
  if (dp < 0.35) { R(bx - 2, hy, 3, 1, '#f2c9a0'); ctx.fillStyle = '#ffffffc0'; for (let j = 0; j < 3; j++) R(bx - 1 + j * 2, by + len + 1 + ((Math.floor(t * 12) + j) % 3), 1, 1); }
  else if (up < 1) { ctx.fillStyle = '#ffffffa0'; for (let j = 0; j < 4; j++) R(bx + (j % 2) * 2, by + len + 2 + j * 4 + (Math.floor(t * 14) % 3), 1, 1); }
}

/** 要待在教練旁邊的範圍 */
function drawRing(cx: number, cy: number, meters: number, col: string): void {
  const c = S.coach, rr = PXM * meters, x0 = c.rx - COACH_HW - cx, x1 = c.rx + COACH_HW - cx, y0 = c.ry - COACH_HH - cy, y1 = c.ry + COACH_HH - cy;
  ctx.strokeStyle = col; ctx.lineWidth = C; ctx.beginPath();
  ctx.moveTo(x0, y0 - rr); ctx.lineTo(x1, y0 - rr); ctx.arc(x1, y0, rr, -Math.PI / 2, 0); ctx.lineTo(x1 + rr, y1); ctx.arc(x1, y1, rr, 0, Math.PI / 2);
  ctx.lineTo(x0, y1 + rr); ctx.arc(x0, y1, rr, Math.PI / 2, Math.PI); ctx.lineTo(x0 - rr, y0); ctx.arc(x0, y0, rr, Math.PI, Math.PI * 1.5); ctx.stroke();
}

/** 正在排面鏡裡的水：從鼻子吐的氣由面鏡跑出來，一串接一串往上冒。(x, y)：身體中心（畫面座標） */
function drawMaskBubbles(x: number, y: number, f: number, t: number): void {
  const left = Math.round(x) + (f > 0 ? ML.at[0] : -ML.at[0] - BUBBLES.w) * C, bottom = Math.round(y) + ML.at[1] * C;
  for (let j = 0; j < ML.trains; j++) put(f > 0 ? BUBBLES.r : BUBBLES.l, left, bottom - (BUBBLES.h - 1 + Math.floor((t / ML.every + j / ML.trains) % 1 * ML.rise)) * C);
}
/** 游泳的人（swim：游泳的兩格）：圖的中心在 (x, y)（畫面座標），f 面朝哪邊；breathes：嘴邊冒不冒平常吐氣的泡泡。回傳圖的左上角 */
function drawSwimmer(swim: [Sprite, Sprite], fr: number, x: number, y: number, f: number, t: number, phase: number, breathes = true): [number, number] {
  const s = swim[fr], left = Math.round(x - s.w * C / 2), top = Math.round(y - s.h * C / 2);
  put(f < 0 ? s.l : s.r, left, top);
  const b = (t * 0.4 + phase) % 1;   // 吐氣的泡泡：每 2.5 秒一次，冒出來往上飄一小段
  if (breathes && b < 0.3) put(BUBBLES.r, left + (f > 0 ? AT.bubbles[0] : s.w - AT.bubbles[0] - BUBBLES.w) * C, top + (AT.bubbles[1] - Math.floor(b * 10)) * C);
  return [left, top];
}
/** 水推和後面的水流（還沒重畫）：握在前面。(x, y)：身體中心 */
function drawDpv(x: number, y: number, f: number, t: number): void {
  const R = old(x + f * DIVER_HW, y), sx = f > 0 ? 1 : -10;
  R(sx + 1, 2, 8, 3, '#ffd400'); R(f > 0 ? sx + 9 : sx, 2, 1, 3, '#20242c'); R(f > 0 ? sx : sx + 9, 1, 1, 5);
  const B = old(x, y); ctx.fillStyle = '#ffffffb0';
  for (let j = 0; j < 4; j++) B(-f * (10 + j * 4 + Math.floor(t * 14) % 4), 2 + (j % 3), 1, 1);
}

function drawCoach(cx: number, cy: number, t: number, fr: number): void {
  const c = S.coach, X = Math.round(c.rx) - cx, Y = Math.round(c.ry) - coachLift() - cy, calling = S.ga > 0 || S.gw > 0, f = (c.st === 2) !== (c.dir < 0) ? -1 : 1;
  if (coachStanding()) { drawStanding(COACH, coachWading(), c, X, Y, f, cy); return; }
  if (c.dpv > 0) drawDpv(X, Y, (c.st === 2 ? -1 : 1) * c.dir, t);
  const [, top] = drawSwimmer(COACH.swim, c.st === 0 ? fr : 0, X, Y, f, t, 0.5);
  const R = old(X, top);   // 頭上的記號（還沒重畫）：原點在教練正上方
  if (c.st === 1) { ctx.fillStyle = '#fff'; for (let i = 0; i < 3; i++) R(-3 + i * 3, -5, 1, 1); }                     // 回頭前的「…」
  if (c.st === 2) { R(-1, -10, 2, 5, '#ff3b3b'); R(-1, -4, 2, 2); }                                                    // 回頭的「！」
  if (calling) { const k = Math.floor(t * 8) % 2; ctx.fillStyle = '#fff'; R(-6 - k, -4, 1, 2); R(-3, -5 - k, 1, 2); R(k, -4, 1, 2); }   // 敲氣瓶：搖鈴的線
  if (c.st === 3) { const H = old(X + c.dir * DIVER_HW, Y); ctx.fillStyle = '#f2c9a0'; for (let i = 0; i < 3; i++) H(c.dir > 0 ? i * 2 : -i * 2 - 2, 1 + i, 2, 1); }   // 指給學生看
}

/** 站著的人：(x, y) 身體中心（畫面座標），腳在下面 STAND_FEET；line：從圖的第幾列開始在水裡（沒給就是全身在水面上） */
function drawStander(s: Sprite, x: number, y: number, f: number, line = s.h): void {
  const img = f < 0 ? s.l : s.r;
  put(line < s.h ? waded(img, line, S.night) : img, x - Math.round(s.w * C / 2), y + Math.round(STAND_FEET) - s.h * C);
}
/** 岸潛走進水裡的人：等的時候拿著蛙鞋揮手，走路、穿蛙鞋；水面以下的身體看起來在水裡 */
function drawWader(P: Person, w: WalkPose, x: number, y: number, f: number, cy: number): void {
  const s = w.pose === 'walk' ? P.walk[w.frame] : w.pose === 'don' ? P.don[w.frame] : P.waveCarry;
  drawStander(s, x, y, f, Math.max(0, Math.round((-cy - (y + STAND_FEET)) / C) + s.h));   // 水面在畫面的 -cy
}

/** 還站著的人（潛水員、教練）。w：岸潛走進水裡的姿勢；沒有就是在甲板上：等的時候揮手，跨出去是準備下水的姿勢 */
function drawStanding(P: Person, w: WalkPose | null, at: { x: number; y: number; px: number; py: number }, x: number, y: number, f: number, cy: number): void {
  if (w) drawWader(P, w, x, y, f, cy);
  else drawStander(Math.hypot(at.x - at.px, at.y - at.py) > 0.01 ? P.ready : P.wave, x, y, f);
}

/** 掉了的那隻蛙鞋的圖：跟掉的人腳上那隻一樣的顏色 */
const lostFin = (): Sprite => diverOf(S.roster.find(p => p.id === S.fin?.owner)).fin;
const FIN_HAND = [9 * C, 9 * C], BELT_HAND = [-6 * C, 9 * C];   // 拿在手上的蛙鞋、配重帶：中心離身體中心多遠（往前、往下）
/** 同一個人兩樣都掉，會停在同一個地方：配重帶往旁邊畫一點，不被蛙鞋蓋住；兩樣沒有靠在一起就是 0 */
const beltAside = (): number => (S.belt && S.fin && !S.fin.by && Math.hypot(S.fin.rx - S.belt.rx, S.fin.ry - S.belt.ry) < DIVER_LEN ? -14 * C : 0);
/** 掉了、還沒有人撿的裝備：往下沉的時候左右翻、慢慢晃，停在沙地上就不動 */
function drawGear(f: ViewGear | null, F: Sprite, cx: number, cy: number, t: number): void {
  if (!f || f.by) return;
  const sinking = f.y > f.py;
  ctx.save(); ctx.translate(Math.round(f.rx + (sinking ? Math.sin(t * 2.5) * 3 * C : 0)) - cx, Math.round(f.ry) - cy);
  if (sinking) ctx.rotate(Math.cos(t * 2.5) * 0.5);
  put(F.r, -F.w * C / 2, -F.h * C / 2); ctx.restore();
}

function drawDivers(cx: number, cy: number, t: number, fr: number): void {
  for (const d of S.divers.values()) {
    const who = S.roster.find(q => q.id === d.id), ci = who?.ci ?? 0, P = diverOf(who), X = Math.round(d.rx) - cx, Y = Math.round(d.ry) - diverLift(d) - cy;
    if (standing(d)) { drawStanding(P, wading(d), d.late && S.boat ? { ...d, px: d.px + S.boat.x - S.boat.px } : d, X, Y, d.face, cy); continue; }   // 船載著他開過來的時候是站著，跨出去才換姿勢
    const moving = Math.hypot(d.x - d.rx, d.y - d.ry) > 0.4 * K, f = d.face < 0 ? -1 : 1;
    if (d.state === 1 && Math.floor(t * 12) % 2) continue;   // 僵住時閃爍
    const [, top] = drawSwimmer((d.mask ? P.foggy : P)[S.fin?.owner === d.id ? 'one' : 'swim'], moving ? fr : 0, X, Y, f, t, hash(ci * 31 + 7), d.mask !== 2);
    if (d.mask === 2) drawMaskBubbles(X, Y, f, t);
    const hold = (F: Sprite, [ahead, down]: number[]): void => put(f < 0 ? F.l : F.r, X + f * ahead - F.w * C / 2, Y + down - F.h * C / 2);
    if (S.belt?.by === d.id) hold(BELT.rows, BELT_HAND);
    if (S.fin?.by === d.id) hold(lostFin(), FIN_HAND);
    const hx = X + f * Math.round(DIVER_HW), hy = Y + ARM_Y;
    if (d.ext > 0) { const len = Math.max(C, Math.round(d.ext)); ctx.fillStyle = P.hand; ctx.fillRect(f > 0 ? hx : hx - len, hy, len, C); ctx.fillStyle = '#fff'; ctx.fillRect(f > 0 ? hx + len - C : hx - len, hy - C, C, 3 * C); }   // 伸出去的手
    if (d.dpv > 0 || d.late) drawDpv(X, Y, f, t);
    const net = S.nets.get(d.id);
    if (net) { const R = old(X, top); R(-7, -5, 14, 3, '#000'); R(-6, -4, 12 * net.done, 1, net.help ? '#7dff7d' : '#ffe14d'); }   // 被漁網纏住：掙脫的進度（有人幫的時候是綠的）
    if (d.ch > 0) {    // 蓄力條（還沒重畫）；自己的還會畫出手會伸到哪裡
      const full = d.ch >= 1, gl = REACH_MIN + (REACH_MAX - REACH_MIN) * d.ch, R = old(X, top);
      R(-7, -5, 14, 3, '#000'); R(-6, -4, 12 * d.ch, 1, full ? (Math.floor(t * 10) % 2 ? '#fff' : '#7dff7d') : '#ffe14d');
      if (d.id === S.myId) { ctx.fillStyle = '#ffffff90'; for (let j = 0; j < gl; j += 2 * K) ctx.fillRect(Math.round(hx + f * j), hy, C, C); ctx.fillStyle = '#fff'; ctx.fillRect(Math.round(hx + f * gl), hy - 2 * C, C, 5 * C); }
    }
  }
}

/** 水花留在畫面上幾秒：水柱落完、泡沫消掉、氣泡都浮上來 */
const splashLife = (k: Splash): number => Math.max(k.dur * SA.foamEnd, k.plume ? k.plume / k.rise : 0);
type Rnd = (j: number, salt: number) => number;
type Rect = (dx: number, up: number, w: number, h: number) => void;
type Puff = (dx: number, up: number, r: number) => void;
/** 畫一個水花：從碰到水面的那一段炸開，一股一股水柱往上、往兩邊噴，外面散著水珠，再照重力落回來；底下是翻騰的泡沫，水面下有被帶下去的氣泡。
 *  對齊生物的格子（一格 ART_CELL）。大小、秒數、氣泡多深都由 sim/impact.ts 算好；高低不齊的地方用位置的雜湊決定，所以每個人看到的一樣。比天空高的直接超出畫面上緣（規格 8.4） */
function drawSplash(k: Splash, age: number, x: number, y: number, cx: number, cy: number): void {
  const { W, H } = view, seed = Math.round(x) * 131, base = Math.round(y / C) * C - cy + SA.sink * C, u = age / k.dur, out = (k.reach - k.half) / k.dur;   // out：最外圈往外的速度
  const rnd: Rnd = (j, salt) => hash(seed + j * 7919 + salt * 104729), snap = (v: number): number => Math.round(v / C) * C;
  /** 從水花中心算的一塊：左邊 dx、上緣在水面上 up（負的在水面下） */
  const rect: Rect = (dx, up, w, h) => {
    const left = snap(x + dx) - cx, top = base - snap(up) - (surface ? surface.up[clamp(Math.floor((left + w / 2) / C), 0, surface.up.length - 1)] * C : 0);   // 泡沫、水柱跟著那一行的水面上下
    if (left + w > 0 && left < W && top + h > 0 && top < H) ctx.fillRect(left, top, w, h);
  };
  /** 一團泡沫：扁扁的，每一排長短和左右都不一樣，才不會像一顆一顆的球 */
  const puff: Puff = (dx, up, r) => {
    for (let h = r * 0.7, i = Math.round(Math.abs(dx)); h > -r * 0.7; h -= C, i++) {
      const w = Math.max(C, snap(2.6 * Math.sqrt(Math.max(0, r * r - (h / 0.7) ** 2)) * (0.6 + 0.8 * rnd(i, 51))));
      rect(dx - w / 2 + (rnd(i, 52) - 0.5) * r, up + h, w, C);
    }
  };
  const [thin, mid, white] = SA.colors, foam = clamp(k.high * SA.foam, C, SA.foamMax);
  if (k.plume) drawPlume(k, age, rnd, rect, puff);
  if (u < 1) drawJets(k, age, out, foam, rnd, rect);
  const swell = Math.min(1, u / SA.foamIn) * clamp((SA.foamEnd - u) / (SA.foamEnd - SA.foamOut), 0, 1);   // 泡沫團：很快冒出來，水柱落下時慢慢消
  if (swell <= 0) return;
  const spread = k.half + out * Math.min(age, k.dur) * 0.2, n = Math.max(2, Math.round(2 * spread / (foam * 0.45)));
  for (const [col, up, size] of [[thin, -0.4, 1], [mid, -0.1, 0.95], [white, 0.25, 0.8]] as const) {   // 每一團：下面深、上面亮
    ctx.fillStyle = col;
    for (let j = 0; j < n; j++) {
      const q = j / 6, roll = rnd(Math.floor(q), 18) * (1 - q % 1) + rnd(Math.ceil(q), 18) * (q % 1), f = 2 * (j + rnd(j, 11)) / n - 1;   // roll：連續的起伏（0～1），有的地方堆高、有的地方翻到水面下
      const r = foam * swell * (0.3 + 0.5 * rnd(j, 12) + 0.6 * Math.abs(roll - 0.4)) * (1 - 0.5 * f * f), pile = rnd(j, 13) ** 2 * k.high * SA.heap * 1.4 * roll, dip = foam * 1.8 * (1 - roll) * rnd(j, 14);
      if (r * size >= C / 2) puff(f * spread, (pile - dip) * swell + up * r, r * size);
    }
  }
  const chops = Math.floor((k.reach - k.half) / (SA.chop * C));
  for (let j = -chops; j <= chops; j++) {   // 旁邊的水面：被打亂的小浪，越遠越小
    const q = Math.abs(j) / (chops + 1), tall = C * Math.round(Math.min(foam, 4 * C) * swell * (1 - q) * rnd(j, 15) / C), dx = Math.sign(j || 1) * (spread + q * (k.reach - spread)) + SA.chop * C * rnd(j, 16);
    if (tall <= 0) continue;
    const w = C * (2 + Math.floor(rnd(j, 17) * 4));
    ctx.fillStyle = mid; rect(dx, tall, w, tall + C); ctx.fillStyle = white; rect(dx + C, tall + C, w - C, C);
  }
}
/** 水柱和水珠 */
function drawJets(k: Splash, age: number, out: number, foam: number, rnd: Rnd, rect: Rect): void {
  const v0 = 4 * k.high / k.dur, g = 2 * v0 / k.dur, feed = SA.feed * k.dur;   // v0、g：剛好 dur 秒噴到 high 再落回來
  /** 噴出來的水在 (dx, h)；size：多大一塊；foot：這一股的底在水面下多少（每一股不一樣，底下才不會是一條直線） */
  const blob = (dx: number, h: number, size: number, foot = 0): void => { const s = Math.max(C, Math.round(size / C) * C), up = Math.round(h / C) * C + s; rect(dx - s / 2, up, s, Math.min(s, up + Math.round(foot / C) * C)); };
  const n = Math.max(SA.jets, Math.round(2 * k.half / Math.min(k.high * SA.gap, SA.wideMax)));
  for (let layer = 0; layer < SA.colors.length; layer++) {   // 後面的顏色深，前面的白
    ctx.fillStyle = SA.colors[layer];
    for (let j = 0; j < n; j++) {
      const top = layer === 1 && j === n >> 1, r = rnd(j, layer), own = 2 * (j + 0.5 + (r - 0.5) * 0.9) / n - 1, mate = 2 * (Math.floor(j / 4) + rnd(j >> 2, 20 + layer)) * 4 / n - 1;   // mate：這一束靠攏的地方
      const f = clamp(n > SA.jets ? own + (mate - own) * SA.bunch : own, -1, 1), v = v0 * Math.sqrt(top ? 1 : SA.low + (0.95 - SA.low) * rnd(j, 5 + layer));   // f：在炸開範圍的哪裡（-1 左邊～1 右邊）；中間那一股剛好到算出來的高度
      const wide = Math.min(k.high * SA.wide, SA.wideMax) * (0.6 + 0.8 * r), foot = foam * rnd(j, 8 + layer), steps = Math.ceil(v * v / g / Math.max(C, wide * 0.5));
      for (let i = 0; i <= steps; i++) {   // 沿著水柱：先噴出來的在頂端，越晚噴的越慢，最後停下來
        const late = i / steps, t = age - late * feed, h = v * (1 - late) * t - g * t * t / 2;
        if (t >= 0 && h >= 0) blob(f * (k.half + out * t), h, wide * (0.15 + 0.85 * late), foot);
      }
    }
  }
  const drops = Math.min(SA.dropsMax, Math.max(SA.jets, Math.round((k.half + k.reach) * k.high / SA.drops)));
  for (let j = 0; j < drops; j++) {
    const f = 2 * rnd(j, 31) - 1, t = age - 0.25 * k.dur * rnd(j, 32), h = v0 * Math.sqrt(0.2 + 0.7 * rnd(j, 33)) * t - g * t * t / 2;
    if (t > 0 && h > 0) blob(f * (k.half + out * t), h, C * (1 + (j % 5 === 0 && k.high > SA.bigDrop ? 1 : 0)));
  }
}
/** 水面下的氣泡：一下子被帶下去，再各自慢慢浮上來；靠近水面的地方先是一團白霧 */
function drawPlume(k: Splash, age: number, rnd: Rnd, rect: Rect, puff: Puff): void {
  const sunk = Math.min(1, age / (SA.dive * k.dur)), going = 1 - (1 - sunk) ** 2, wide = k.half + k.plume * 0.15, lift = k.rise * age;
  const at = (j: number, salt: number): [number, number] => { const d = rnd(j, salt) ** 1.6, f = 2 * rnd(j, salt + 1) - 1; return [f * wide * (1 - 0.55 * d), d * k.plume]; };   // 越深越少、越窄
  const mist = SA.cloud * clamp(1.6 - age / k.dur, 0, 1), r0 = Math.min(k.plume * 0.16, SA.foamMax), clouds = Math.round(2.5 * wide / Math.max(r0, C));
  ctx.fillStyle = SA.colors[1];
  if (mist > 0) for (let j = 0; j < clouds; j++) {
    const [dx, deep] = at(j, 41); ctx.globalAlpha = Math.min(1, mist) * (1 - 0.8 * deep / k.plume);
    puff(dx, -deep * 0.75 * going, Math.max(C, r0 * (0.4 + 0.8 * rnd(j, 43)) * (1 - 0.5 * deep / k.plume)));
  }
  const n = Math.min(SA.bubblesMax, Math.max(4, Math.round(2 * wide * k.plume / SA.bubbles)));
  for (let j = 0; j < n; j++) {
    const [dx, deep] = at(j, 44), y = deep * going - lift * (0.6 + 0.8 * rnd(j, 46));
    if (y <= 0) continue;
    ctx.globalAlpha = 0.85 - 0.45 * deep / k.plume; ctx.fillStyle = SA.colors[j % 3 ? 1 : 2];
    const s = C * (j % 9 === 0 && k.plume > SA.bigDrop ? 2 : 1); rect(dx + C * Math.round(Math.sin(age * 4 + j)), -y, s, s);
  }
  ctx.globalAlpha = 1;
}

function drawEffects(cx: number, cy: number, dt: number, now: number): void {
  S.bites = S.bites.filter(k => (k.age += dt) < 0.7);   // 捕食：被吃掉的地方噴出幾片鱗片
  for (const k of S.bites) { const R = old(Math.round(k.x) - cx, Math.round(k.y) - cy); ctx.fillStyle = k.age < 0.15 ? '#fff' : '#e6eef5'; for (let j = 0; j < 7; j++) { const an = j * 0.9 + k.x, rr = 2 + k.age * 16; R(Math.round(Math.cos(an) * rr), Math.round(Math.sin(an) * rr * 0.7 + k.age * 6), 1, 1); } }
  drawBlows(cx, cy, now);
  S.splashes = S.splashes.filter(k => (k.age += dt) < splashLife(k.k));
  for (const k of S.splashes) drawSplash(k.k, k.age, k.x, k.y, cx, cy);
  S.inks = S.inks.filter(k => (k.age += dt) < INK_T);   // 墨汁：擋住視線幾秒
  for (const k of S.inks) {
    const a = k.age < 3.5 ? 0.92 : 0.92 * (INK_T - k.age) / 1.5, rad = (8 + Math.min(k.age, 1.5) * 14) * K;
    ctx.fillStyle = `rgba(12,10,22,${a})`;
    for (let j = 0; j < 9; j++) { const an = j * 0.7 + k.x, rr = rad * (0.45 + hash(j * 97 + Math.floor(k.x)) * 0.5); ctx.beginPath(); ctx.arc(k.x - cx + Math.cos(an) * rad * 0.5, k.y - cy - k.age * 2 * K + Math.sin(an) * rad * 0.4, rr, 0, 7); ctx.fill(); }
  }
}

/** 面鏡進水：從面鏡裡看出去、水面下是糊的；正在排水時自己頭上一條進度，畫在最上面才看得到 */
function drawFlooded(cx: number, cy: number, now: number): void {
  const d = S.divers.get(S.myId);
  $('labels').classList.toggle('fog', !!S.fog);   // 名字是網頁文字，疊在畫布上面，不藏起來的話隔著霧還是看得到教練在哪
  drawFog(S.fog?.clear ?? null, now);
  if (!S.fog || !d || S.fog.clear <= 0) return;
  const R = old(Math.round(d.rx) - cx, Math.round(d.ry) - diverLift(d) - cy - 5 * K);
  R(-10, -5, 20, 4, '#000'); R(-9, -4, 18 * S.fog.clear, 2, '#6fd3ff');
}

function drawLabels(dt: number): void {
  const c = S.coach, used = new Set<string>(), calling = S.ga > 0 || S.gw > 0, UP = o(5);   // 名字在身體中心上面多高
  for (const d of S.divers.values()) { const p = S.roster.find(q => q.id === d.id); if (p) { place(label('d' + d.id, d.off ? p.name + '（斷線中）' : p.name, COLORS[p.ci]), d.rx, d.ry - diverLift(d) - (standing(d) ? 3 : 1) * UP); used.add('d' + d.id); } }
  place(label('coach', calling ? '教練：集合！' : '教練', '#ffd400'), c.rx, c.ry - coachLift() - (coachStanding() ? 3 : c.st === 2 || calling ? 2 : 1) * UP); used.add('coach');
  const tag = (key: string, f: ViewGear | null, what: string, up: number): void => {
    if (f && !f.by) { place(label(key, `${S.roster.find(p => p.id === f.owner)?.name ?? ''}的${what}`, '#ffffff'), f.rx, f.ry - up - C); used.add(key); }
  };
  tag('fin', S.fin, '蛙鞋', LOST_FIN.hh); tag('belt', S.belt, '配重帶', LOST_BELT.hh + (beltAside() ? 1.3 * LABEL_PX : 0));   // 兩樣停在一起：兩行名字錯開
  for (const p of S.pops) {
    p.age += dt;
    if (p.age >= 1.6) continue;
    p.k ??= 'p' + ++popSeq;
    const el = label(p.k, p.txt, p.col, p.up ? 'lb pop up' : 'lb pop');
    place(el, p.x, p.y - o(6) - p.age * o(14)); fade(el, p.age > 1.2 ? ((1.6 - p.age) / 0.4).toFixed(2) : '1'); used.add(p.k);
  }
  S.pops = S.pops.filter(p => p.age < 1.6);
  pruneLabels(used);
}

/** 上一次畫一格花了幾毫秒（測試和診斷用） */
export const perf = { ms: 0 };
export function drawGame(now: number, dt: number): void {
  const t0 = performance.now();
  const { W, H } = view, c = S.coach, t = now / 1000;
  const ia = clamp((now - (S.snapT || now)) / (S.snapDt || 66), 0, 1.25);   // 目前在兩次更新之間的進度
  c.rx = c.px + (c.x - c.px) * ia; c.ry = c.py + (c.y - c.py) * ia;
  for (const d of S.divers.values()) { d.rx = d.px + (d.x - d.px) * ia; d.ry = d.py + (d.y - d.py) * ia; }
  if (S.boat) S.boat.rx = S.boat.px + (S.boat.x - S.boat.px) * ia;
  for (const f of [S.fin, S.belt]) if (f) { f.rx = f.px + (f.x - f.px) * ia; f.ry = f.py + (f.y - f.py) * ia; }
  predictMe(now, dt);   // 加入的人：自己的潛水員照本地算的位置畫
  const me: { rx: number; ry: number } = S.divers.get(S.myId) ?? c;
  [view.camX, view.camY] = camera({ x: me.rx, y: me.ry }, W, H, S.seed);
  const shilang = isShilang(S.seed), badai = isBadai(S.seed), lav = isLavender(S.seed), cage = isNetCage(S.seed);
  if (shilang) view.camY -= clamp((WALK_CAM.from - me.ry) / WALK_CAM.over, 0, 1) * Math.min(WALK_CAM.up, H * WALK_CAM.part);   // 走在木棧道上：鏡頭抬高，人才不會被上面的資訊列蓋住
  S.leaps = stillLeaping(S.leaps, dt);
  const cam = { x: view.camX, y: view.camY, w: W, h: H };
  view.lift = stepLift(S.lift, S.leaps, S.cr, cam, me.ry, dt, blowSight(S.spouts, S.cr, SPECIES, cam));
  view.camY -= view.lift;
  const cx = Math.round(view.camX), cy = Math.round(view.camY), fr = Math.floor(t * 4) % 2, blink = Math.floor(t * 4) % 2 === 0, shore = S.seed < 0;
  const ocx = Math.floor(cx / K), ocy = Math.floor(cy / K), rx = cx - ocx * K, ry = cy - ocy * K;   // 小畫布的鏡頭（上一版的像素，落在格線上）和差的那一點
  beginFrame();

  stepSwell(dt);
  surface = swellRow(Math.floor(cx / C), Math.ceil(W / C) + 1);
  drawSky(cx, cy, W, (surface?.low ?? 0) * C);
  drawBackdrop(S.seed, S.night, cx, cy, W, H, t, dt, surface, S.current);   // 海、礁石、沙地
  openLow(0, W, H);   // 還沒重畫的背景：海床上長的東西、岸上、大地形的後層
  if (shilang) drawShilang(ctx, 0, cx, cy, W, t); else if (lav) drawLavender(ctx, 0, cx, cy, W, t); else if (cage) drawNetCage(ctx, 0, cx, cy, W, t); else if (badai) drawBadai(ctx, 0, cx, cy, W, t); else drawGrowth(ocx, ocy, t);
  if (shore) drawBeach(ocx, ocy, t);
  const lms: Landmark[] = [], LW0 = Math.ceil(W / K) + 2;
  for (let z = Math.floor((cx - o(200)) / ZONE); z <= Math.floor((cx + W + o(40)) / ZONE); z++) { const L = landmark(S.seed, z); if (L) { const x = L.x / K, y = L.y / K, w = L.w / K; if (x - ocx < LW0 + 20 && x + w - ocx > -20) lms.push({ ...L, x, y, w }); } }
  if (!shilang && !badai && !lav && !cage) for (const L of lms) drawLandmark(L, false, ocx, ocy, t);
  blitLow(0, rx, ry, shore ? 0 : Math.max(0, Math.round(floorY(S.seed) / K) - ocy - TALLEST));   // 船潛的東西都在海床上，上面是空的（岸潛還有岸上的風景）
  if (shilang) drawShilang(ctx, 2, cx, cy, W, t);   // 木棧道：在沙灘的東西前面、人的後面
  drawLitter(cx, cy);

  if (!coachStanding() && !S.fog) drawVision(cx, cy);   // 走進水裡、跨步入水的時候還沒開始看人；面鏡進水的人看不出他往哪邊看
  drawCreatures(cx, cy, t, now);
  if (S.ph === PH.STOP) drawFood(cx, cy, t);
  if (S.ph >= PH.DEPLOY && !shore) drawSmb(cx, cy, t);   // 岸潛不打浮力袋
  if ((S.ph === PH.BOTTOM && (S.air <= WARN_AIR || S.gw > 0) && blink) || S.ga > 0 || (S.ph >= (shore ? PH.STOP : PH.DEPLOY) && S.ph <= PH.ASCEND)) drawRing(cx, cy, RING_M, S.ga > 0 ? '#ff6b6b' : '#ffe14d');
  if (S.ph === PH.BOAT && (S.sl > 4 || blink)) drawRing(cx, cy, BOARD_M, '#ff6b6b');
  drawBoats(false, cx, cy, t);
  drawGear(S.belt, BELT.rows, cx - beltAside(), cy, t); drawGear(S.fin, lostFin(), cx, cy, t);
  drawCoach(cx, cy, t, fr);
  drawDivers(cx, cy, t, fr);

  if (badai) drawHoldDark(ctx, cx, cy, W, H);
  openLow(1, W, H);   // 前面的：大地形的前層（人游到後面就像鑽進去）
  if (shilang) drawShilang(ctx, 1, cx, cy, W, t); else if (lav) drawLavender(ctx, 1, cx, cy, W, t); else if (cage) drawNetCage(ctx, 1, cx, cy, W, t); else if (badai) drawBadai(ctx, 1, cx, cy, W, t); else for (const L of lms) drawLandmark(L, true, ocx, ocy, t);
  blitLow(1, rx, ry);
  drawBoats(true, cx, cy, t);
  if (S.night) { openLow(2, W, H); drawNight(ocx, ocy, t); blitLow(2, rx, ry); }
  drawEffects(cx, cy, dt, now);
  if (S.ph < PH.BOAT && S.ph >= PH.BOTTOM && now > nextBubble) { nextBubble = now + 2200 + Math.random() * 1800; sfx.bubbles(); }   // 呼吸的泡泡聲
  drawFlooded(cx, cy, now);
  drawLabels(dt);
  perf.ms = performance.now() - t0;
}
