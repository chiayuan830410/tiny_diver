import { AIR_START, AIR_MID, BOTTOM_T, WARN_AIR, RING_M, RING_FINE, BOARD_M, STOP_T, PXM, COLORS } from "../rules.js?v=1.0.135";
import { fmt, hash } from "../util.js?v=1.0.135";
import { ASCENT_MAX, TIME_SCALE, SHORE_TURN_AIR, SHORE_GO_T, SHORE_BACK_T, AIR_END } from "../rules.js?v=1.0.135";
import { PH } from "../sim/types.js?v=1.0.135";
import { coachDist } from "../sim/coach.js?v=1.0.135";
import { $, esc } from "./dom.js?v=1.0.135";
import { S } from "./state.js?v=1.0.135";
import { view } from "./view.js?v=1.0.135";
let last = 0;
const DC = { ph: -99, t0: 0, max: 0, y: 0, at: 0, rate: 0 };
function pastCoach() {
  const me = S.divers.get(S.myId);
  return !!me && S.seed < 0 && S.ph === PH.DEPLOY && me.rx - S.coach.rx > RING_M * PXM;
}
function bannerText(now) {
  const me = S.divers.get(S.myId), calling = S.gw > 0 || S.ga > 0, fine = `\u5708\u5916\u6BCF\u79D2\u7F70 ${fmt(RING_FINE)}`;
  if (now - S.caughtAt < 1500) return [`\u88AB\u6559\u7DF4\u6293\u5230\uFF01\u7F70 ${fmt(S.caughtAmt)}`, true];
  if (now - S.hurtAt < 1500) return [S.hurtMsg, true];
  if (me && me.state === 3) return ["\u6559\u7DF4\u7528\u6C34\u63A8\u5E36\u4F60\u56DE\u968A\u4F0D\uFF08\u9019\u6BB5\u4E0D\u80FD\u64CD\u4F5C\uFF09", false];
  const shore = S.seed < 0;
  const nt = S.night ? "\u591C\u6F5B\u30FB" : "";
  if (S.ph === PH.ENTRY) return shore ? [`${nt}\u5CB8\u6F5B\uFF1A\u5F9E\u6C99\u7058\u8D70\u9032\u6C34\u88E1`, false] : [me && me.state === 2 ? `${nt}\u8239\u6F5B\uFF1A\u8DE8\u6B65\u5165\u6C34` : "\u8DDF\u8457\u6559\u7DF4\u4E0B\u6F5B\u5230\u6D77\u5E95", false];
  if (me && me.dpv > 0 && S.ph === PH.BOTTOM && !calling) return [`\u6C34\u63A8\u4E2D\uFF0C\u9084\u6709 ${me.dpv} \u79D2`, false];
  if (S.gw > 0) return [`\u6559\u7DF4\u6416\u9234\u4E86\uFF01${Math.ceil(S.gw)} \u79D2\u5F8C\u96C6\u5408\uFF0C\u56DE\u5230\u5708\u5708\u5167`, false];
  if (S.ga > 0) return [`\u96C6\u5408\u4E2D\uFF0C\u9084\u6709 ${Math.ceil(S.ga)} \u79D2\uFF0C${fine}`, true];
  if (S.coach.st === 2) return ["\u6559\u7DF4\u56DE\u982D\u4E86\uFF01", true];
  if (S.ph === PH.BOTTOM && S.air <= WARN_AIR) return [`\u5FEB ${AIR_MID} bar \u4E86\uFF0C\u56DE\u6559\u7DF4 ${RING_M} \u516C\u5C3A\u5167`, false];
  if (shore && now - S.turnAt < 5e3) return ["130 bar\uFF0C\u56DE\u982D\uFF01\u8DDF\u8457\u6559\u7DF4\u6E38\u56DE\u5CB8\u908A", true];
  if (shore && S.ph === PH.DEPLOY && pastCoach()) return ["130 bar \u56DE\u7A0B\u4E86\uFF01\u4F60\u6E38\u904E\u982D\u4E86\uFF0C\u56DE\u982D\u8DDF\u8457\u6559\u7DF4", true];
  if (shore && S.ph === PH.DEPLOY) return ["\u56DE\u7A0B\uFF1A\u8DDF\u8457\u6559\u7DF4\u6162\u6162\u6E38\u56DE\u5CB8\u908A", false];
  if (shore && S.ph === PH.ASCEND) return [`\u6E38\u56DE\u5CB8\u908A\uFF0C${fine}`, false];
  if (shore && S.ph === PH.BOAT) return [`\u5230\u5CB8\u908A\u4E86\uFF0C${Math.ceil(S.sl)} \u79D2\u5F8C\u4E0A\u5CB8\uFF0C\u8981\u5728\u6559\u7DF4 ${BOARD_M} \u516C\u5C3A\u5167`, false];
  if (S.ph === PH.DEPLOY) return [(S.dp < 1 ? "\u6559\u7DF4\u5728\u6253\u6D6E\u529B\u888B" : "\u8DDF\u8457\u4E0A\u5347\u5230 5 \u7C73") + `\uFF0C${fine}`, false];
  if (S.ph === PH.STOP) {
    const rs = Math.round(S.sl * 180 / STOP_T);
    return [`\u5B89\u5168\u505C\u7559 ${Math.floor(rs / 60)}:${String(rs % 60).padStart(2, "0")}\uFF0C\u6559\u7DF4\u5728\u7051\u98FC\u6599\uFF0C${fine}`, false];
  }
  if (S.ph === PH.ASCEND) return [`\u4E0A\u5347\u5230\u6C34\u9762\uFF0C${fine}`, false];
  if (S.ph === PH.BOAT) return [`\u8239 ${Math.ceil(S.sl)} \u79D2\u5F8C\u5230\uFF0C\u4E0A\u8239\u6642\u8981\u5728\u6559\u7DF4 ${BOARD_M} \u516C\u5C3A\u5167`, false];
  return ["", false];
}
const DIGITS = {
  1: ["..###..", ".####..", "#####..", "..###..", "..###..", "..###..", "..###..", "#######", "#######"],
  2: [".#####.", "#######", "##...##", "....###", "..####.", ".####..", "###....", "#######", "#######"],
  3: [".#####.", "#######", "##...##", "....###", "..####.", "....###", "##...##", "#######", ".#####."]
};
let countShown = 0;
function drawCount(n) {
  const rows = DIGITS[n], cv = $("countN");
  if (!rows) return;
  const on = (x, y) => rows[y]?.[x] === "#", w = rows[0].length, h = rows.length;
  cv.width = w + 2;
  cv.height = h + 3;
  const c = cv.getContext("2d"), dot = (x, y, col) => {
    c.fillStyle = col;
    c.fillRect(x + 1, y + 1, 1, 1);
  };
  for (let y = -1; y <= h + 1; y++) for (let x = -1; x <= w; x++) {
    if (on(x, y)) dot(x, y, !on(x, y - 1) ? "#fff3a0" : !on(x, y + 1) ? "#f0a000" : "#ffd400");
    else if ([-1, 0, 1].some((i) => [-2, -1, 0, 1].some((j) => on(x + i, y + j)))) dot(x, y, "#1a1206");
  }
  const k = Math.max(5, Math.floor(Math.min(innerWidth, innerHeight) * 0.36 / cv.height));
  cv.style.width = cv.width * k + "px";
  cv.style.height = cv.height * k + "px";
  cv.style.animation = "none";
  void cv.offsetWidth;
  cv.style.animation = "";
}
function updateHud(now) {
  if (now - last < 120) return;
  last = now;
  const c = S.coach, t = now / 1e3, warn = S.ph === PH.BOTTOM && S.air <= WARN_AIR;
  const list = [...S.divers.values()].sort((a, b2) => b2.score - a.score);
  $("scores").innerHTML = list.map((d) => {
    const p = S.roster.find((q) => q.id === d.id) ?? { name: "?", ci: 0 };
    return `<div class="${d.id === S.myId ? "me" : ""}"><i style="background:${COLORS[p.ci]}"></i>${esc(p.name)} ${fmt(d.score)}</div>`;
  }).join("");
  $("airbar").firstElementChild.style.width = S.air / AIR_START * 100 + "%";
  $("airbar").classList.toggle("low", S.air <= WARN_AIR);
  $("airtxt").textContent = `\u6B98\u58D3 ${Math.ceil(S.air)} bar`;
  const me = S.divers.get(S.myId), dm = me ? coachDist({ x: c.rx, y: c.ry }, { x: me.rx, y: me.ry }) / PXM : 0;
  const sx = c.rx - view.camX, sy = c.ry - view.camY, visible = sx >= 0 && sx <= view.W && sy >= 0 && sy <= view.H;
  const need = S.ph === PH.BOAT ? BOARD_M : warn || S.ph >= (S.seed < 0 ? PH.STOP : PH.DEPLOY) || S.ga > 0 || S.gw > 0 ? RING_M : 1e9;
  $("dist").textContent = `\u96E2\u6559\u7DF4 ${dm.toFixed(dm < 100 ? 1 : 0)} m`;
  $("dist").style.color = !visible || dm > need ? "#ff6b6b" : "#fff";
  $("barDist").textContent = $("dist").textContent;
  $("barDist").style.color = $("dist").style.color;
  const mine = S.roster.find((q) => q.id === S.myId), shoreT = S.seed < 0;
  const left = Math.max(0, Math.round(!shoreT ? (S.air - AIR_MID) / (AIR_START - AIR_MID) * BOTTOM_T : S.ph === PH.BOTTOM ? (S.air - SHORE_TURN_AIR) / (AIR_START - SHORE_TURN_AIR) * SHORE_GO_T : (S.air - AIR_END) / (SHORE_TURN_AIR - AIR_END) * SHORE_BACK_T));
  $("barScore").innerHTML = `<i style="background:${COLORS[mine?.ci ?? 0]}"></i>${fmt(me?.score ?? 0)}`;
  $("barAir").firstElementChild.firstElementChild.style.width = S.air / AIR_START * 100 + "%";
  $("barAir").classList.toggle("low", S.air <= WARN_AIR);
  $("barAirN").textContent = String(Math.ceil(S.air));
  $("barDepth").textContent = (Math.max(0, me?.ry ?? 0) / PXM).toFixed(1) + " m";
  $("barTime").textContent = S.ph === PH.BOTTOM ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}` : "";
  if (S.ph === PH.ENTRY && DC.ph !== PH.ENTRY) {
    DC.t0 = 0;
    DC.max = 0;
    DC.rate = 0;
  }
  DC.ph = S.ph;
  const dep = Math.max(0, me?.ry ?? 0) / PXM, inWater = !!me && me.state !== 2;
  if (inWater && !DC.t0) DC.t0 = now;
  if (inWater) DC.max = Math.max(DC.max, dep);
  if (DC.at) DC.rate += ((DC.y - dep) / Math.max(0.05, (now - DC.at) / 1e3) - DC.rate) * 0.4;
  DC.y = dep;
  DC.at = now;
  const el = DC.t0 ? Math.floor((now - DC.t0) / 1e3) : 0, mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  const tTop = 27 + hash(S.seed * 101 + 7 | 0) * 2, tDrop = 2 + hash(S.seed * 211 + 3 | 0) * 2, shoreDive = S.seed < 0;
  $("dcDepth").textContent = dep.toFixed(1);
  $("dcTime").textContent = mmss(el);
  $("dcMax").textContent = DC.max.toFixed(1);
  $("dcTemp").textContent = (tTop - tDrop * Math.min(1, dep / 30)).toFixed(1);
  $("dcAir").textContent = String(Math.ceil(S.air));
  $("dcAirBar").style.width = S.air / AIR_START * 100 + "%";
  $("dc").classList.toggle("low", S.air <= WARN_AIR);
  $("dcLeft").textContent = S.ph === PH.BOTTOM ? `${shoreDive ? "\u56DE\u982D" : "\u5230100bar"} ${mmss(left)}` : shoreDive && S.ph === PH.DEPLOY ? `\u5230\u5CB8 ${mmss(left)}` : "";
  const mpm = DC.rate * 60 / TIME_SCALE, fast = mpm > ASCENT_MAX, rt = $("dcRate");
  rt.textContent = !inWater ? "" : fast ? `\u25B2 ${Math.round(mpm)} m/\u5206 \u592A\u5FEB` : mpm > 1 ? `\u25B2 ${Math.round(mpm)} m/\u5206` : mpm < -1 ? `\u25BC ${Math.round(-mpm)} m/\u5206` : "\u2014 \u6301\u5E73";
  rt.classList.toggle("warn", fast);
  const rs = Math.round(S.sl * 180 / STOP_T);
  $("dcStat").textContent = (shoreDive ? "\u5CB8\u6F5B" : "\u8239\u6F5B") + (S.night ? "\u30FB\u591C" : "") + "\uFF5C" + (S.ph === PH.ENTRY ? "\u5165\u6C34" : S.ph === PH.BOTTOM ? shoreDive ? "\u4E0B\u6F5B" : "\u6D77\u5E95" : S.ph === PH.DEPLOY ? shoreDive ? "\u56DE\u7A0B" : "\u6E96\u5099\u4E0A\u5347" : S.ph === PH.STOP ? `\u5B89\u5168\u505C\u7559 5m ${mmss(rs)}` : S.ph === PH.ASCEND ? "\u4E0A\u5347" : shoreDive ? "\u5CB8\u908A\u96C6\u5408" : "\u6C34\u9762");
  $("count").classList.toggle("hidden", S.cd <= 0);
  if (S.cd !== countShown) {
    countShown = S.cd;
    if (S.cd > 0) drawCount(S.cd);
  }
  const [msg, red] = bannerText(now), b = $("banner");
  b.textContent = msg;
  b.classList.toggle("hidden", !msg);
  b.classList.toggle("red", red);
  $("flash").style.opacity = (warn || now - S.turnAt < 1500 || pastCoach() || S.ph === PH.BOAT && S.sl <= 4) && Math.floor(t * 2) % 2 ? "0.8" : "0";
}
function showVersion() {
  const el = document.getElementById("ver");
  if (!el) return;
  const page = document.querySelector('script[src*="main.js"]')?.src.match(/[?&]v=([\w.]+)/)?.[1] ?? "?";
  const mod = new URL(import.meta.url).searchParams.get("v") ?? "?";
  el.textContent = page === mod ? "v" + page : `v${page}\uFF08\u7A0B\u5F0F\u6A94 v${mod}\uFF09`;
  el.classList.toggle("bad", page !== mod);
}
showVersion();
function updateNetHud(solo, host) {
  const el = $("net"), n = S.net;
  if (solo) {
    el.textContent = "";
    return;
  }
  const route = n.route ? `\uFF5C${n.route}\uFF08\u7DDA\u8DEF ${n.wire.toFixed(0)} ms\uFF09` : "";
  el.textContent = host ? `\u623F\u4E3B\uFF5C\u756B\u9762 ${n.fps} fps\uFF5C${n.n} \u4EBA\uFF5C\u6BCF\u4EBA ${n.kb.toFixed(1)} KB/s\uFF5C\u7A4D\u58D3 ${n.buf.toFixed(0)} KB\uFF5C\u7565\u904E ${n.skip}/s\uFF5C\u7B97\u4E00\u62CD\u6700\u4E45 ${n.tick.toFixed(1)} ms${route}` : `\u756B\u9762 ${n.fps} fps\uFF5C\u5EF6\u9072 ${n.rtt.toFixed(0)} ms\uFF5C\u5FEB\u7167 ${n.hz}/s\uFF5C\u6700\u9577\u9593\u9694 ${n.gap.toFixed(0)} ms\uFF5C\u6389 ${n.lost} \u665A\u5230 ${n.late}\uFF5C${n.kb.toFixed(1)} KB/s\uFF5C${n.fast ? "\u5FEB\u901A\u9053" : "\u53EF\u9760\u901A\u9053"}${route}`;
}
export {
  showVersion,
  updateHud,
  updateNetHud
};
//# sourceMappingURL=hud.js.map
