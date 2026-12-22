// 畫面用的狀態：每個玩家（包含房主自己）都是收到快照後更新這裡，render.ts 只看這裡畫圖。
import { AIR_START, DPV_SCORE, DPV_T, SURF_T, FINE_TXT } from '../rules.js';
import { coachY } from '../terrain.js';
import { clamp, fmt } from '../util.js';
import { Player, PH } from '../sim/types.js';
import { Snap, CreatureSnap } from '../sim/snapshot.js';
import { sfx, startBoat, boatVolume, startDpvMusic, stopDpvMusic, dpvMusicOn } from './audio.js';

export interface ViewDiver { id: string; x: number; y: number; px: number; py: number; rx: number; ry: number; score: number; ch: number; state: number; face: number; ext: number; dpv: number }
/** 身體現在的姿勢：斜幾弧度（正的＝頭朝下）、彎多少（正的＝拱背） */
export interface BodyPose { tilt: number; bend: number; leapT?: number; leapY?: number; leapA?: number }   // leapT、leapY、leapA：這一次是什麼時候、從多深、身體斜幾弧度起跳的
export interface ViewCreature { s: CreatureSnap; px: number; py: number; an?: BodyPose }
export interface Pop { x: number; y: number; txt: string; col: string; age: number; k?: string }

export const S = {
  on: false,                 // 正在潛水（畫遊戲畫面）
  fresh: true,
  seed: 1, night: false, air: AIR_START, ph: PH.ENTRY as number, sl: 0, dp: 0, ga: 0, gw: 0,
  coach: { x: 0, y: coachY(1, 0), st: 0, px: 0, py: 0, rx: 0, ry: 0, dpv: 0, dir: 1 },
  divers: new Map<string, ViewDiver>(),
  cr: [] as ViewCreature[], crMap: new Map<number, ViewCreature>(),
  pops: [] as Pop[], inks: [] as { x: number; y: number; age: number }[], bites: [] as { x: number; y: number; age: number }[],
  splashes: [] as { x: number; y: number; age: number; k: number }[],   // k：水花大小（潛水員入水是 1）
  blows: [] as { x: number; sp: number; dir: number; age: number }[],   // 鯨豚換氣的噴氣
  snapT: 0, snapDt: 66,
  turnAt: -9e9,   // 岸潛：教練回頭的那一刻（跳 5 秒的大提示）
  caughtAt: -9e9, caughtAmt: 0, hurtAt: -9e9, hurtMsg: '',
  roster: [] as Player[],
  myId: '',
};

export function resetState(): void {
  S.divers.clear(); S.crMap = new Map(); S.cr = []; S.pops = []; S.inks = []; S.bites = []; S.splashes = []; S.blows = [];
  S.air = AIR_START; S.ph = PH.ENTRY; S.sl = 0; S.dp = 0; S.ga = 0; S.gw = 0; S.snapT = 0;
  S.caughtAt = S.hurtAt = -9e9; S.fresh = true;
}

export function applySnap(s: Snap): void {
  const now = performance.now(), c = S.coach;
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

  const seen = new Set<string>();
  for (const a of s.d) {
    seen.add(a[0]);
    let d = S.divers.get(a[0]);
    if (!d) { d = { id: a[0], x: a[1], y: a[2], px: a[1], py: a[2], rx: a[1], ry: a[2], score: 0, ch: 0, state: 0, face: 1, ext: 0, dpv: 0 }; S.divers.set(a[0], d); }
    d.px = d.x; d.py = d.y;
    if (Math.abs(a[1] - d.px) + Math.abs(a[2] - d.py) > 60) { d.px = a[1]; d.py = a[2]; }
    d.x = a[1]; d.y = a[2]; d.score = a[3]; d.ch = a[4]; d.state = a[5]; d.face = a[6]; d.ext = a[7]; d.dpv = a[8];
  }
  for (const id of [...S.divers.keys()]) if (!seen.has(id)) S.divers.delete(id);
  const riding = (S.divers.get(S.myId)?.dpv ?? 0) > 0;   // 自己在水推上：播音樂；結束就停
  if (riding && !dpvMusicOn()) startDpvMusic(); else if (!riding && dpvMusicOn()) stopDpvMusic();

  // 生物：記住上一個位置，畫面在兩次更新之間補間，動起來才順
  const old = S.crMap;
  S.crMap = new Map(); S.cr = [];
  for (const a of s.cr) {
    const p = old.get(a[0]);
    const v: ViewCreature = { s: a, px: p ? p.s[2] : a[2], py: p ? p.s[3] : a[3], an: p?.an };   // 姿勢要接著上一次的，不然每次更新都從水平重來，看起來在抖
    if (Math.abs(a[2] - v.px) + Math.abs(a[3] - v.py) > 40) { v.px = a[2]; v.py = a[3]; }
    S.crMap.set(a[0], v); S.cr.push(v);
  }
  S.snapDt = clamp(now - (S.snapT || now), 16, 250) || 66; S.snapT = now;

  // 事件：['t' 摸到 | 'c' 被抓 | 'f' 罰錢 | 'h' 受傷 | 'v' 水推 | 'k' 墨汁 | 'e' 被吃 | 's' 入水, 誰, x, y, ...]
  for (const e of s.ev) {
    const kind = e[0], who = e[1], x = +e[2], y = +e[3], mine = who === S.myId;
    if (kind === 'k') { S.inks.push({ x, y, age: 0 }); continue; }
    if (kind === 'e') { S.bites.push({ x, y, age: 0 }); continue; }
    if (kind === 's') { S.splashes.push({ x, y, age: 0, k: +(e[4] ?? 1) }); sfx.splash(); continue; }
    if (kind === 'n') { S.pops.push({ x, y, txt: '130 bar，回頭！', col: '#ffe14d', age: 0 }); S.turnAt = now; sfx.bell(); continue; }   // 岸潛：折返的提示
    if (kind === 'b') { S.blows.push({ x, sp: +e[4], dir: +e[5] || 1, age: 0 }); continue; }   // 鯨豚換氣噴出的水氣（沒有聲音）
    if (kind === 'v') { S.pops.push({ x, y, txt: `${e[5] ? '全隊' : ''}賺到 ${fmt(+e[4] * DPV_SCORE)}！水推 ${DPV_T} 秒`, col: '#7dff7d', age: 0 }); if (mine) sfx.dpv(); continue; }
    if (kind === 'f') {
      const why = FINE_TXT[+e[5]];
      S.pops.push({ x, y, txt: `${why} −${fmt(+e[4])}`, col: '#ff5b5b', age: 0 });
      if (mine) { sfx.fine(); S.hurtAt = now; S.hurtMsg = `${why}，罰 ${fmt(+e[4])}`; }
    } else if (kind === 'h') {
      S.pops.push({ x, y, txt: `${e[5]} −${fmt(+e[4])}`, col: '#ff9a3c', age: 0 });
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
  S.fresh = false;
}
