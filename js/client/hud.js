import { AIR_START, AIR_MID, BOTTOM_T, WARN_AIR, RING_M, RING_FINE, BOARD_M, STOP_T, PXM, COLORS } from "../rules.js?v=dc058dfc06";
import { fmt } from "../util.js?v=dc058dfc06";
import { PH } from "../sim/types.js?v=dc058dfc06";
import { coachDist } from "../sim/coach.js?v=dc058dfc06";
import { $, esc } from "./dom.js?v=dc058dfc06";
import { S } from "./state.js?v=dc058dfc06";
import { view } from "./view.js?v=dc058dfc06";
let last = 0;
function bannerText(now) {
  const me = S.divers.get(S.myId), calling = S.gw > 0 || S.ga > 0, fine = `\u5708\u5916\u6BCF\u79D2\u7F70 ${fmt(RING_FINE)}`;
  if (now - S.caughtAt < 1500) return [`\u88AB\u6559\u7DF4\u6293\u5230\uFF01\u7F70 ${fmt(S.caughtAmt)}`, true];
  if (now - S.hurtAt < 1500) return [S.hurtMsg, true];
  const shore = S.seed < 0;
  if (S.ph === PH.ENTRY) return shore ? ["\u5CB8\u6F5B\uFF1A\u5F9E\u6C99\u7058\u8D70\u9032\u6C34\u88E1", false] : [me && me.state === 2 ? "\u8239\u6F5B\uFF1A\u8DE8\u6B65\u5165\u6C34" : "\u8DDF\u8457\u6559\u7DF4\u4E0B\u6F5B\u5230\u6D77\u5E95", false];
  if (me && me.dpv > 0 && S.ph === PH.BOTTOM && !calling) return [`\u6C34\u63A8\u4E2D\uFF0C\u9084\u6709 ${me.dpv} \u79D2`, false];
  if (S.gw > 0) return [`\u6559\u7DF4\u6416\u9234\u4E86\uFF01${Math.ceil(S.gw)} \u79D2\u5F8C\u96C6\u5408\uFF0C\u56DE\u5230\u5708\u5708\u5167`, false];
  if (S.ga > 0) return [`\u96C6\u5408\u4E2D\uFF0C\u9084\u6709 ${Math.ceil(S.ga)} \u79D2\uFF0C${fine}`, true];
  if (S.coach.st === 2) return ["\u6559\u7DF4\u56DE\u982D\u4E86\uFF01", true];
  if (S.ph === PH.BOTTOM && S.air <= WARN_AIR) return [`\u5FEB ${AIR_MID} bar \u4E86\uFF0C\u56DE\u6559\u7DF4 ${RING_M} \u516C\u5C3A\u5167`, false];
  if (shore && S.ph === PH.DEPLOY) return ["100 bar \u4E86\uFF0C\u8DDF\u8457\u6559\u7DF4\u6E38\u5230 5 \u7C73\u5B89\u5168\u505C\u7559", false];
  if (shore && S.ph === PH.ASCEND) return [`\u6E38\u56DE\u5CB8\u908A\uFF0C${fine}`, false];
  if (shore && S.ph === PH.BOAT) return [`\u4E0A\u5CB8\u4E86\uFF0C\u8981\u5728\u6559\u7DF4 ${BOARD_M} \u516C\u5C3A\u5167`, false];
  if (S.ph === PH.DEPLOY) return [(S.dp < 1 ? "\u6559\u7DF4\u5728\u6253\u6D6E\u529B\u888B" : "\u8DDF\u8457\u4E0A\u5347\u5230 5 \u7C73") + `\uFF0C${fine}`, false];
  if (S.ph === PH.STOP) {
    const rs = Math.round(S.sl * 180 / STOP_T);
    return [`\u5B89\u5168\u505C\u7559 ${Math.floor(rs / 60)}:${String(rs % 60).padStart(2, "0")}\uFF0C\u6559\u7DF4\u5728\u7051\u98FC\u6599\uFF0C${fine}`, false];
  }
  if (S.ph === PH.ASCEND) return [`\u4E0A\u5347\u5230\u6C34\u9762\uFF0C${fine}`, false];
  if (S.ph === PH.BOAT) return [`\u8239 ${Math.ceil(S.sl)} \u79D2\u5F8C\u5230\uFF0C\u4E0A\u8239\u6642\u8981\u5728\u6559\u7DF4 ${BOARD_M} \u516C\u5C3A\u5167`, false];
  return ["", false];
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
  $("dist").textContent = visible ? `\u96E2\u6559\u7DF4 ${dm.toFixed(1)} m` : "\u770B\u4E0D\u5230\u6559\u7DF4";
  $("dist").style.color = !visible || dm > need ? "#ff6b6b" : "#fff";
  const mine = S.roster.find((q) => q.id === S.myId), left = Math.max(0, Math.round((S.air - AIR_MID) / (AIR_START - AIR_MID) * BOTTOM_T));
  $("barScore").innerHTML = `<i style="background:${COLORS[mine?.ci ?? 0]}"></i>${fmt(me?.score ?? 0)}`;
  $("barAir").firstElementChild.firstElementChild.style.width = S.air / AIR_START * 100 + "%";
  $("barAir").classList.toggle("low", S.air <= WARN_AIR);
  $("barAirN").textContent = String(Math.ceil(S.air));
  $("barDepth").textContent = (Math.max(0, me?.ry ?? 0) / PXM).toFixed(1) + " m";
  $("barTime").textContent = S.ph === PH.BOTTOM ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}` : "";
  const [msg, red] = bannerText(now), b = $("banner");
  b.textContent = msg;
  b.classList.toggle("hidden", !msg);
  b.classList.toggle("red", red);
  $("flash").style.opacity = (warn || S.ph === PH.BOAT && S.sl <= 4) && Math.floor(t * 2) % 2 ? "0.8" : "0";
}
export {
  updateHud
};
//# sourceMappingURL=hud.js.map
