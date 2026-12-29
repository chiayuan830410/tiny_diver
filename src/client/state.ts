// 畫面用的狀態：每個玩家（包含房主自己）都是收到快照後更新這裡，render.ts 只看這裡畫圖。
import { AIR_START, DIVER_SPLASH, DPV_SCORE, DPV_T, SURF_T, FINE_TXT, NET_FISH_DELAY, JUMP_SNAP, WAVES_MAX } from '../rules.js';
import { coachY } from '../terrain.js';
import { clamp, fmt } from '../util.js';
import { Player, PH, GEvent } from '../sim/types.js';
import { Splash, splashFrom, Ripple, waveFrom, Blast } from '../sim/impact.js';
import { blastFrom } from '../sim/surfacing.js';
import { Turn, followTurn } from '../sim/turn.js';
import { SPECIES } from '../species.js';
import { BUDDY_FIN, ITEMS } from '../items.js';
import { reconcile } from './predict.js';
import { Heard, hear, hostOffset } from './clock.js';
import { Leap, leapFrom, Lift } from './leapcam.js';
import { Snap, CreatureSnap, GearSnap, POSE_AT } from '../sim/snapshot.js';
import { sfx, startBoat, boatVolume, startDpvMusic, stopDpvMusic, dpvMusicOn } from './audio.js';

/** i：第幾個人（從 0 開始，岸潛排隊的順序） */
export interface ViewDiver { i: number; id: string; x: number; y: number; px: number; py: number; rx: number; ry: number; score: number; ch: number; state: number; face: number; ext: number; dpv: number; off: boolean; late: boolean; mask: 0 | 1 | 2 /* 面鏡：1 進水了、2 正在排水 */ }
/** s：這一次更新的資料；ps：上一次的（畫面在兩次之間補位置和姿勢）；px、py：收到這次更新時畫面上的位置；t：那時候畫生物用的時鐘（fishClock）；dt：從 px、py 走到 s 的位置要多久（每隻各算各的）；ht：s 是房主哪一刻的位置（加入的人才有）；
 *  turn：正在掉頭、身體彎著（從兩次更新的朝向和位置看出來的，不另外傳） */
export interface ViewCreature { s: CreatureSnap; ps?: CreatureSnap; px: number; py: number; t: number; dt: number; ht?: number; turn?: Turn }
/** 這隻生物現在在兩次更新之間的進度（0～1.25；太久沒更新就停在最後的位置） */
/** 畫生物用的時鐘。房主：現在。加入的人：房主的遊戲時間往回 NET_FISH_DELAY 毫秒，
 *  也就是畫「剛才」的生物；那個時間點前後的位置大多已經收到了，快照不等間隔到也能順順補（規格 1「生物晚一點播放」） */
export const fishClock = (now: number): number => S.hostOff === null ? now : now + S.hostOff - NET_FISH_DELAY;
/** 這隻生物現在在兩次更新之間的進度。房主：0～1.25，太久沒更新就停在最後的位置。加入的人：0～1，走到了就等下一個（不往前猜，免得猜過頭再退回來） */
export const creatureIa = (v: ViewCreature, now: number): number => { const r = (fishClock(now) - v.t) / v.dt; return S.hostOff !== null ? clamp(r, 0, 1) : r > 2 ? 1 : clamp(r, 0, 1.25); };
/** 這隻生物現在畫在哪裡 */
export const creaturePos = (v: ViewCreature, now: number): [number, number] => { const ia = creatureIa(v, now); return [v.px + (v.s[2] - v.px) * ia, v.py + (v.s[3] - v.py) * ia]; };
export interface Pop { x: number; y: number; txt: string; col: string; age: number; k?: string; up?: boolean }   // up：排高一行，下面那一行留給同時跳出來的金額

/** 掉了的裝備：誰的、誰拿著；px、py 上一次的，rx、ry 現在畫的 */
export interface ViewGear { owner: string; by?: string; x: number; y: number; px: number; py: number; rx: number; ry: number }

export const S = {
  on: false,                 // 正在潛水（畫遊戲畫面）
  fresh: true,
  seed: 1, night: false, air: AIR_START, ph: PH.ENTRY as number, sl: 0, dp: 0, ga: 0, gw: 0,
  cd: 0,                     // 房間裡的開局倒數還剩幾秒（0 = 沒有在倒數）
  coach: { x: 0, y: coachY(1, 0), st: 0, px: 0, py: 0, rx: 0, ry: 0, dpv: 0, dir: 1 },
  divers: new Map<string, ViewDiver>(),
  cr: [] as ViewCreature[], crMap: new Map<number, ViewCreature>(),
  pops: [] as Pop[], inks: [] as { x: number; y: number; age: number }[], bites: [] as { x: number; y: number; age: number }[],
  splashes: [] as { x: number; y: number; age: number; k: Splash }[],   // k：水花多高多寬（像素）、幾秒
  waves: [] as Ripple[],     // 落水的波（畫在 swell.ts）
  blasts: [] as Blast[],     // 已經起跳、正要或剛落水的：加入的人本地先動時推自己用（predict.ts）
  leaps: [] as Leap[],       // 正在跳的：鏡頭往上移用（leapcam.ts）
  lift: { y: 0, v: 0, top: 0 } as Lift,   // 鏡頭現在往上移了多少
  spouts: new Set<number>(),   // 鏡頭正為了哪幾隻的噴氣往上移（leapcam.ts）
  blows: [] as { id: number; x: number; y: number; sp: number; form: number; dir: number; at: number; age: number }[],   // 鯨豚換氣的噴氣（blow.ts）：誰噴的、底在哪、什麼時候開始噴（跟生物同一個時鐘 fishClock）、噴了幾秒（負的是還沒到；只往前走）
  boat: null as { x: number; px: number; rx: number } | null,   // 載途中才來的人的船，比原本的船往右多少；px 上一次的、rx 現在畫的
  fin: null as ViewGear | null, belt: null as ViewGear | null,   // 掉了的蛙鞋、配重帶
  fog: null as { clear: number; at: number } | null,   // 自己的面鏡進水了：排水排到幾成（0～1）、什麼時候進的
  nets: new Map<string, { done: number; help: number }>(),   // 被漁網纏住的人：掙脫到幾成（0～1）、幾個潛伴在幫
  picked: null as Set<number> | null,   // 被撿走的海底垃圾；null：還沒收到（或房主是舊網頁，沒有垃圾），不畫
  current: 0,                // 這一局的海流每秒幾像素（正的往右），0 = 沒有
  snapT: 0, snapDt: 66,
  hostOff: null as number | null,   // 房主的遊戲時間（毫秒）減掉這邊的時鐘；加入的人收到帶時間的快照才有，房主自己是 null
  heard: [] as Heard,        // 估 hostOff 用的：最近收到的快照（clock.ts）
  snapN: -1,                 // 已經收到的最新快照編號（比它舊的丟掉）
  hostGone: false,           // 加入的人：房主好幾秒沒消息了（規格 1「房主突然不見」）
  guest: false,              // 自己是加入的人（不是房主）：自己的潛水員本地先動
  lagMs: 120,                // 房主的畫面比自己的操作晚多久（毫秒；net.ts 量出來的）
  net: { rtt: 0, hz: 0, gap: 0, lost: 0, late: 0, kb: 0, fast: false, n: 0, buf: 0, tick: 0, fps: 0, frames: 0, route: '', wire: 0, skip: 0 },   // 連線診斷（hud.ts 顯示）
  turnAt: -9e9,   // 岸潛：教練回頭的那一刻（跳 5 秒的大提示）
  caughtAt: -9e9, caughtAmt: 0, hurtAt: -9e9, hurtMsg: '',
  roster: [] as Player[],
  myId: '',
};

export function resetState(): void {
  S.divers.clear(); S.crMap = new Map(); S.cr = []; S.hostOff = null; S.heard = []; S.pops = []; S.inks = []; S.bites = []; S.splashes = []; S.waves = []; S.blasts = []; S.leaps = []; S.lift = { y: 0, v: 0, top: 0 }; S.spouts.clear(); S.blows = [];
  S.air = AIR_START; S.ph = PH.ENTRY; S.sl = 0; S.dp = 0; S.ga = 0; S.gw = 0; S.cd = 0; S.snapT = 0; S.snapN = -1;
  S.caughtAt = S.hurtAt = -9e9; S.fresh = true; S.boat = null; S.fin = S.belt = null; S.fog = null; S.current = 0; S.picked = null;
}

/** 收到更新之後在不在掉頭。剛翻面的：畫面走到新的位置那一刻才開始轉；在轉的：照畫面現在走到哪看轉完了沒 */
function turnOf(p: ViewCreature, v: ViewCreature): Turn | undefined {
  const s = SPECIES[v.s[1]], L = s.looks[v.s[6]] ?? s.looks[0], flipped = (p.s[5] < 0) !== (v.s[5] < 0), [x, y, t] = flipped ? [v.s[2], v.s[3], v.t + v.dt] : [v.px, v.py, v.t];
  return followTurn(p.turn, s, L, p.s[5], v.s[5], x, y, (p.s[POSE_AT] ?? 0) / 100, t / 1000);
}
function gearOf(row: GearSnap | undefined, was: ViewGear | null): ViewGear | null {
  if (!row) return null;
  const [owner, x, y, by] = row;
  return { owner, by, x, y, px: was?.x ?? x, py: was?.y ?? y, rx: was?.rx ?? x, ry: was?.ry ?? y };
}
export function applySnap(s: Snap): void {
  const now = performance.now(), c = S.coach;
  if (s.n !== undefined) {   // 快通道不照順序：比已經收到的舊就丟掉
    if (s.n <= S.snapN) { S.net.late++; return; }
    if (S.snapN >= 0) S.net.lost += s.n - S.snapN - 1;
    S.snapN = s.n;
  }
  if (!S.fresh) {
    if (s.gw > 0 && !(S.gw > 0)) sfx.bell();
    if (s.ph === PH.DEPLOY && S.ph === PH.BOTTOM && s.sd >= 0) sfx.smb();
    if (s.ph === PH.BOAT && S.ph !== PH.BOAT && s.sd >= 0) startBoat();   // 岸潛沒有浮力袋和船
  }
  if (s.sd < 0 && S.ph === PH.BOTTOM && s.ph === PH.DEPLOY && now - S.turnAt > 8000) { S.turnAt = now; sfx.bell(); }   // 岸潛：看階段變成回程來跳提示（漏掉 'n' 事件也會跳）
  S.seed = s.sd; S.night = !!s.nt; S.air = s.a; S.ph = s.ph; S.sl = s.sl; S.dp = s.dp; S.ga = s.ga; S.gw = s.gw;
  if (S.ph === PH.BOAT && S.seed >= 0) boatVolume(0.03 + 0.22 * (1 - S.sl / SURF_T));
  c.px = S.fresh ? s.c[0] : c.x; c.py = S.fresh ? s.c[1] : c.y;
  c.x = s.c[0]; c.y = s.c[1]; c.st = s.c[2]; c.dpv = s.c[3] ?? 0; c.dir = s.c[4] ?? 1;

  S.boat = s.b === undefined ? null : { x: s.b, px: S.boat?.x ?? s.b, rx: S.boat?.rx ?? s.b };
  S.fin = gearOf(s.f, S.fin); S.belt = gearOf(s.w, S.belt);
  S.nets = new Map((s.tg ?? []).map(([id, done, help]) => [id, { done, help }]));
  S.fog = s.m === undefined ? null : { clear: s.m, at: S.fog?.at ?? now };
  S.current = s.u ?? 0;
  if (s.l) { S.picked ??= new Set(); for (const id of s.l) S.picked.add(id); }   // 只加不減：剛撿走的事件可能比這份快照新
  const seen = new Set<string>();
  for (const [i, a] of s.d.entries()) {
    seen.add(a[0]);
    let d = S.divers.get(a[0]);
    if (!d) { d = { i, id: a[0], x: a[1], y: a[2], px: a[1], py: a[2], rx: a[1], ry: a[2], score: 0, ch: 0, state: 0, face: 1, ext: 0, dpv: 0, off: false, late: false, mask: 0 }; S.divers.set(a[0], d); }
    d.i = i; d.px = d.x; d.py = d.y;
    if (Math.abs(a[1] - d.px) + Math.abs(a[2] - d.py) > JUMP_SNAP.diver) { d.px = a[1]; d.py = a[2]; }
    d.x = a[1]; d.y = a[2]; d.score = a[3]; d.ch = a[4]; d.state = a[5]; d.face = a[6]; d.ext = a[7]; d.dpv = a[8]; d.off = a[9] === 1; d.late = a[9] === 2; d.mask = a[10] ?? 0;
  }
  for (const id of [...S.divers.keys()]) if (!seen.has(id)) S.divers.delete(id);
  const riding = (S.divers.get(S.myId)?.dpv ?? 0) > 0;   // 自己在水推上：播音樂；結束就停
  if (riding && !dpvMusicOn()) startDpvMusic(); else if (!riding && dpvMusicOn()) stopDpvMusic();

  // 生物：完整的快照整批換掉；瘦身的只更新這次有送的，其他照舊。每隻記住自己上一次的位置和間隔，畫面在兩次更新之間補間
  if (s.ht !== undefined) {
    S.heard = hear(S.heard, s.ht, now);
    const off = hostOffset(S.heard), step = off - (S.hostOff ?? off);
    S.hostOff = off;
    for (const v of S.crMap.values()) v.t += step;   // 時鐘改了多少，走到一半的生物跟著改多少，從現在畫的位置接著走：時鐘往回撥的時候才不會倒退一截
  }
  const clock = fishClock(now);
  const old = S.crMap;
  if (s.k !== 0) S.crMap = new Map();
  for (const row of s.cr) {
    const p = old.get(row[0]);
    if (row.length === 3 && !p) continue;   // 只有位置的短資料，但前面那一份沒收到：等下一個完整的
    const a = (row.length === 3 ? [row[0], p!.s[1], row[1], row[2], ...p!.s.slice(4)] : row) as CreatureSnap;
    const ia = p ? creatureIa(p, now) : 0;
    const v: ViewCreature = { s: a, ps: p?.s, px: p ? p.px + (p.s[2] - p.px) * ia : a[2], py: p ? p.py + (p.s[3] - p.py) * ia : a[3], t: clock, ht: s.ht,
      // 加入的人：這個位置是房主在 ht 那一刻的，就在時鐘走到 ht 的時候到；但不比這隻上次隔的時間短（畫面外的每 5 個快照才送一次，走太快會走走停停）
      dt: s.ht !== undefined ? Math.max(16, s.ht - clock, p?.ht !== undefined ? Math.min(s.ht - p.ht, 1000) : 0) : p ? clamp(now - p.t, 33, 400) : 66 };
    if (Math.abs(a[2] - v.px) + Math.abs(a[3] - v.py) > JUMP_SNAP.creature) { v.px = a[2]; v.py = a[3]; }
    if (p) v.turn = turnOf(p, v);
    S.crMap.set(a[0], v);
  }
  for (const id of s.rm ?? []) S.crMap.delete(id);
  S.cr = [...S.crMap.values()];
  S.snapDt = clamp(now - (S.snapT || now), 16, 250) || 66; S.snapT = now;

  applyEvents(s.ev);
  if (S.guest) reconcile(now);
  S.fresh = false;
}

/** 事件（摸到、罰款、水花…）。加入的人從可靠通道另外收，房主自己的跟著快照來 */
export function applyEvents(ev: GEvent[]): void {
  const now = performance.now();
  // 事件：['t' 摸到 | 'c' 被抓 | 'f' 罰錢 | 'h' 受傷 | 'v' 水推 | 'k' 墨汁 | 'e' 被吃 | 'w' 起跳（什麼時候、在哪落水） | 'p' 蛙鞋穿回去了（誰拿到「潛伴的蛙鞋」） | 'i' 其他裝備穿回去了、撿到海底垃圾（誰拿到，後面是 items.ts 的代號；垃圾再多一個 litter.ts 的 id） | 's' 水花（生物的後面還有怎麼落，見 sim/impact.ts）, 誰, x, y, ...]
  for (const [i, e] of ev.entries()) {
    const kind = e[0], who = e[1], x = +e[2], y = +e[3], mine = who === S.myId;
    if (kind === 'k') { S.inks.push({ x, y, age: 0 }); continue; }
    if (kind === 'e') { S.bites.push({ x, y, age: 0 }); continue; }
    if (kind === 's') {
      const wave = waveFrom(e, SPECIES);
      if (wave && wave.life > 0) { S.waves.push({ x, age: 0, k: wave }); if (S.waves.length > WAVES_MAX) S.waves.shift(); }
      const k = e.length > 4 ? splashFrom(e, SPECIES) : DIVER_SPLASH;
      if (e.length > 4 && !e[8]) { const q = S.leaps.find(q => q.x === x && q.sp === +e[4] && q.left === null); if (q) q.left = k.dur / 2; }   // 落水了：水花噴到最高之後鏡頭才移回去
      S.splashes.push({ x, y, age: 0, k }); sfx.splash(); continue;
    }
    if (kind === 'w') { S.leaps.push(leapFrom(e, SPECIES)); if (S.guest) S.blasts.push(blastFrom(e, SPECIES)); continue; }   // 有生物起跳：鏡頭要不要往上移；落水的時候推自己
    if (kind === 'n') { S.pops.push({ x, y, txt: '130 bar，回頭！', col: '#ffe14d', age: 0 }); S.turnAt = now; sfx.bell(); continue; }   // 岸潛：折返的提示
    if (kind === 'b') { S.blows.push({ id: +who, x, y, sp: +e[4], form: +e[6], dir: +e[5] || 1, at: Math.max(S.hostOff === null ? 0 : +e[7], fishClock(now)), age: -Infinity }); continue; }   // 鯨豚換氣噴出的水氣（沒有聲音）。房主太慢、估的時鐘跑到前面時，從收到那一刻開始噴
    if (kind === 'p' || kind === 'i') {   // 蛙鞋、配重帶穿回去了，撿到海底垃圾
      if (e[6] !== undefined) S.picked?.add(+e[6]);
      const item = kind === 'p' ? BUDDY_FIN : ITEMS.find(q => q.no === e[5]), both = ev[i - 1]?.[0] === 'p' && ev[i - 1][1] === who;   // both：兩樣同時交出去，第二個排高一行才不會疊在一起
      if (item) { S.pops.push({ x, y, txt: `${item.name} +${fmt(+e[4])}`, col: '#ffe14d', age: 0, up: both }); if (mine) sfx.coin(true); }
      continue;
    }
    if (kind === 'v') { S.pops.push({ x, y, txt: `${e[5] ? '全隊' : ''}賺到 ${fmt(+e[4] * DPV_SCORE)}！水推 ${DPV_T} 秒`, col: '#7dff7d', age: 0 }); if (mine) sfx.dpv(); continue; }
    if (kind === 'f') {
      const why = FINE_TXT[+e[5]];
      S.pops.push({ x, y, txt: `${why} −${fmt(+e[4])}`, col: '#ff5b5b', age: 0 });
      if (mine) { sfx.fine(); S.hurtAt = now; S.hurtMsg = `${why}，罰 ${fmt(+e[4])}`; }
    } else if (kind === 'h') {
      const t = ev[i - 1], up = t?.[0] === 't' && t[1] === who;   // 摸了就被咬、被刺：金額的事件緊接在前面
      S.pops.push({ x, y: up ? Math.min(y, +t[3]) : y, txt: `${e[5]} −${fmt(+e[4])}`, col: '#ff9a3c', age: 0, up });
      if (mine) { sfx.hurt(); S.hurtAt = now; S.hurtMsg = `${e[5]}，醫藥費 ${fmt(+e[4])}`; }
    } else if (kind === 't') {
      const mult = +e[5];
      S.pops.push({ x, y, txt: '+' + fmt(+e[4]) + (mult > 1 ? `（×${mult}）` : ''), col: mult > 1 ? '#7dff7d' : '#ffe14d', age: 0 });
      if (mine) sfx.coin(mult > 1 || +e[4] >= 100);
    } else if (kind === 'c') {
      S.pops.push({ x, y, txt: '罰 ' + fmt(+e[4]), col: '#ff5b5b', age: 0 });
      if (mine) { sfx.caught(); S.caughtAt = now; S.caughtAmt = +e[4]; }
    }
  }
}
