import { AIR_START, DPV_SCORE, DPV_T, SURF_T, FINE_TXT } from "../rules.js?v=1.0.135";
import { coachY } from "../terrain.js?v=1.0.135";
import { clamp, fmt } from "../util.js?v=1.0.135";
import { PH } from "../sim/types.js?v=1.0.135";
import { reconcile } from "./predict.js?v=1.0.135";
import { sfx, startBoat, boatVolume, startDpvMusic, stopDpvMusic, dpvMusicOn } from "./audio.js?v=1.0.135";
const creatureIa = (v, now) => {
  const r = (now - v.t) / v.dt;
  return r > 2 ? 1 : clamp(r, 0, 1.25);
};
const S = {
  on: false,
  // 正在潛水（畫遊戲畫面）
  fresh: true,
  seed: 1,
  night: false,
  air: AIR_START,
  ph: PH.ENTRY,
  sl: 0,
  dp: 0,
  ga: 0,
  gw: 0,
  cd: 0,
  // 開局倒數還剩幾秒（0 = 已經開始）
  coach: { x: 0, y: coachY(1, 0), st: 0, px: 0, py: 0, rx: 0, ry: 0, dpv: 0, dir: 1 },
  divers: /* @__PURE__ */ new Map(),
  cr: [],
  crMap: /* @__PURE__ */ new Map(),
  pops: [],
  inks: [],
  bites: [],
  splashes: [],
  // k：水花大小（潛水員入水是 1）
  blows: [],
  // 鯨豚換氣的噴氣
  snapT: 0,
  snapDt: 66,
  snapN: -1,
  // 已經收到的最新快照編號（比它舊的丟掉）
  guest: false,
  // 自己是加入的人（不是房主）：自己的潛水員本地先動
  lagMs: 120,
  // 房主的畫面比自己的操作晚多久（毫秒；net.ts 量出來的）
  net: { rtt: 0, hz: 0, gap: 0, lost: 0, late: 0, kb: 0, fast: false, n: 0, buf: 0, tick: 0, fps: 0, frames: 0, route: "", wire: 0, skip: 0 },
  // 連線診斷（hud.ts 顯示）
  turnAt: -9e9,
  // 岸潛：教練回頭的那一刻（跳 5 秒的大提示）
  caughtAt: -9e9,
  caughtAmt: 0,
  hurtAt: -9e9,
  hurtMsg: "",
  roster: [],
  myId: ""
};
function resetState() {
  S.divers.clear();
  S.crMap = /* @__PURE__ */ new Map();
  S.cr = [];
  S.pops = [];
  S.inks = [];
  S.bites = [];
  S.splashes = [];
  S.blows = [];
  S.air = AIR_START;
  S.ph = PH.ENTRY;
  S.sl = 0;
  S.dp = 0;
  S.ga = 0;
  S.gw = 0;
  S.cd = 0;
  S.snapT = 0;
  S.snapN = -1;
  S.caughtAt = S.hurtAt = -9e9;
  S.fresh = true;
}
function applySnap(s) {
  const now = performance.now(), c = S.coach;
  if (s.n !== void 0) {
    if (s.n <= S.snapN) {
      S.net.late++;
      return;
    }
    if (S.snapN >= 0) S.net.lost += s.n - S.snapN - 1;
    S.snapN = s.n;
  }
  if (!S.fresh) {
    if (s.gw > 0 && !(S.gw > 0)) sfx.bell();
    if (s.ph === PH.DEPLOY && S.ph === PH.BOTTOM && s.sd >= 0) sfx.smb();
    if (s.ph === PH.BOAT && S.ph !== PH.BOAT && s.sd >= 0) startBoat();
  }
  if (s.sd < 0 && S.ph === PH.BOTTOM && s.ph === PH.DEPLOY && now - S.turnAt > 8e3) {
    S.turnAt = now;
    sfx.bell();
  }
  const cd = s.cd ?? 0;
  if (cd !== S.cd) {
    if (cd > 0) sfx.count();
    else sfx.go();
  }
  S.cd = cd;
  S.seed = s.sd;
  S.night = !!s.nt;
  S.air = s.a;
  S.ph = s.ph;
  S.sl = s.sl;
  S.dp = s.dp;
  S.ga = s.ga;
  S.gw = s.gw;
  if (S.ph === PH.BOAT && S.seed >= 0) boatVolume(0.03 + 0.22 * (1 - S.sl / SURF_T));
  c.px = S.fresh ? s.c[0] : c.x;
  c.py = S.fresh ? s.c[1] : c.y;
  c.x = s.c[0];
  c.y = s.c[1];
  c.st = s.c[2];
  c.dpv = s.c[3] ?? 0;
  c.dir = s.c[4] ?? 1;
  const seen = /* @__PURE__ */ new Set();
  for (const a of s.d) {
    seen.add(a[0]);
    let d = S.divers.get(a[0]);
    if (!d) {
      d = { id: a[0], x: a[1], y: a[2], px: a[1], py: a[2], rx: a[1], ry: a[2], score: 0, ch: 0, state: 0, face: 1, ext: 0, dpv: 0 };
      S.divers.set(a[0], d);
    }
    d.px = d.x;
    d.py = d.y;
    if (Math.abs(a[1] - d.px) + Math.abs(a[2] - d.py) > 60) {
      d.px = a[1];
      d.py = a[2];
    }
    d.x = a[1];
    d.y = a[2];
    d.score = a[3];
    d.ch = a[4];
    d.state = a[5];
    d.face = a[6];
    d.ext = a[7];
    d.dpv = a[8];
  }
  for (const id of [...S.divers.keys()]) if (!seen.has(id)) S.divers.delete(id);
  const riding = (S.divers.get(S.myId)?.dpv ?? 0) > 0;
  if (riding && !dpvMusicOn()) startDpvMusic();
  else if (!riding && dpvMusicOn()) stopDpvMusic();
  const old = S.crMap;
  if (s.k !== 0) S.crMap = /* @__PURE__ */ new Map();
  for (const row of s.cr) {
    const p = old.get(row[0]);
    if (row.length === 3 && !p) continue;
    const a = row.length === 3 ? [row[0], p.s[1], row[1], row[2], ...p.s.slice(4)] : row;
    const ia = p ? creatureIa(p, now) : 0;
    const v = { s: a, ps: p?.s, px: p ? p.px + (p.s[2] - p.px) * ia : a[2], py: p ? p.py + (p.s[3] - p.py) * ia : a[3], t: now, dt: p ? clamp(now - p.t, 33, 400) : 66 };
    if (Math.abs(a[2] - v.px) + Math.abs(a[3] - v.py) > 40) {
      v.px = a[2];
      v.py = a[3];
    }
    S.crMap.set(a[0], v);
  }
  for (const id of s.rm ?? []) S.crMap.delete(id);
  S.cr = [...S.crMap.values()];
  S.snapDt = clamp(now - (S.snapT || now), 16, 250) || 66;
  S.snapT = now;
  applyEvents(s.ev);
  if (S.guest) reconcile(now);
  S.fresh = false;
}
function applyEvents(ev) {
  const now = performance.now();
  for (const e of ev) {
    const kind = e[0], who = e[1], x = +e[2], y = +e[3], mine = who === S.myId;
    if (kind === "k") {
      S.inks.push({ x, y, age: 0 });
      continue;
    }
    if (kind === "e") {
      S.bites.push({ x, y, age: 0 });
      continue;
    }
    if (kind === "s") {
      S.splashes.push({ x, y, age: 0, k: +(e[4] ?? 1) });
      sfx.splash();
      continue;
    }
    if (kind === "n") {
      S.pops.push({ x, y, txt: "130 bar\uFF0C\u56DE\u982D\uFF01", col: "#ffe14d", age: 0 });
      S.turnAt = now;
      sfx.bell();
      continue;
    }
    if (kind === "b") {
      S.blows.push({ x, sp: +e[4], dir: +e[5] || 1, age: 0 });
      continue;
    }
    if (kind === "v") {
      S.pops.push({ x, y, txt: `${e[5] ? "\u5168\u968A" : ""}\u8CFA\u5230 ${fmt(+e[4] * DPV_SCORE)}\uFF01\u6C34\u63A8 ${DPV_T} \u79D2`, col: "#7dff7d", age: 0 });
      if (mine) sfx.dpv();
      continue;
    }
    if (kind === "f") {
      const why = FINE_TXT[+e[5]];
      S.pops.push({ x, y, txt: `${why} \u2212${fmt(+e[4])}`, col: "#ff5b5b", age: 0 });
      if (mine) {
        sfx.fine();
        S.hurtAt = now;
        S.hurtMsg = `${why}\uFF0C\u7F70 ${fmt(+e[4])}`;
      }
    } else if (kind === "h") {
      S.pops.push({ x, y, txt: `${e[5]} \u2212${fmt(+e[4])}`, col: "#ff9a3c", age: 0 });
      if (mine) {
        sfx.hurt();
        S.hurtAt = now;
        S.hurtMsg = `${e[5]}\uFF0C\u91AB\u85E5\u8CBB ${fmt(+e[4])}`;
      }
    } else if (kind === "t") {
      const mult = +e[5];
      S.pops.push({ x, y, txt: "+" + fmt(+e[4]) + (mult > 1 ? `\uFF08\xD7${mult}\uFF09` : ""), col: mult > 1 ? "#7dff7d" : "#ffe14d", age: 0 });
      if (mine) sfx.coin(mult > 1 || +e[4] >= 100);
    } else if (kind === "c") {
      S.pops.push({ x, y, txt: "\u7F70 " + fmt(+e[4]), col: "#ff5b5b", age: 0 });
      if (mine) {
        sfx.caught();
        S.caughtAt = now;
        S.caughtAmt = +e[4];
      }
    }
  }
}
export {
  S,
  applyEvents,
  applySnap,
  creatureIa,
  resetState
};
//# sourceMappingURL=state.js.map
