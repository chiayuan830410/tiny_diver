import { COLORS, MAX_PLAYERS } from "../rules.js";
import { SPECIES } from "../species.js";
import { fmt } from "../util.js";
import { $, esc, store } from "./dom.js";
import { S, resetState } from "./state.js";
import { isTouch } from "./input.js";
import { sfx, stopBoat } from "./audio.js";
import { clearLabels, resize } from "./view.js";
import { CREATURES } from "./sprites.js";
import { RES } from "./scenes.js";
function updateTouchUI() {
  $("touch").classList.toggle("hidden", !(isTouch && S.on));
}
function showScreen(id) {
  $("panel").classList.toggle("hidden", !id);
  $("panel").classList.toggle("res", id === "scrResult");
  if (id !== "scrResult") RES.on = false;
  for (const s of ["scrMenu", "scrLobby", "scrResult"]) $(s).classList.toggle("hidden", s !== id);
  $("hud").classList.toggle("hidden", !!id);
  $("btnSnd").classList.toggle("hidden", !!id);
  updateTouchUI();
  resize();
  if (id) stopBoat();
}
const menuMsg = (t) => {
  $("menuMsg").textContent = t;
};
const lobbyMsg = (t) => {
  $("lobbyMsg").textContent = t;
};
const inMenu = () => !$("scrMenu").classList.contains("hidden");
function showLobby(code, isHost) {
  S.on = false;
  showScreen("scrLobby");
  const url = location.origin + location.pathname + "?room=" + code;
  $("lobbyCode").textContent = code;
  $("lobbyLink").textContent = url;
  $("btnCopy").dataset.url = url;
  $("btnCopy").textContent = "\u8907\u88FD\u9080\u8ACB\u9023\u7D50";
  $("lobbyList").innerHTML = S.roster.map((p) => `<li><span><i style="background:${COLORS[p.ci]}"></i>${esc(p.name)}${p.id === S.myId ? "\uFF08\u4F60\uFF09" : ""}</span><span>${p.id === "H" ? "\u623F\u4E3B" : ""}</span></li>`).join("");
  $("btnStart").classList.toggle("hidden", !isHost);
  lobbyMsg(isHost ? `${S.roster.length} \u4EBA\uFF0C\u6700\u591A ${MAX_PLAYERS} \u4EBA\u3002\u4E00\u500B\u4EBA\u4E5F\u53EF\u4EE5\u958B\u59CB\u3002` : "\u7B49\u623F\u4E3B\u958B\u59CB");
}
function startRender() {
  clearLabels();
  resetState();
  S.on = true;
  showScreen(null);
  document.activeElement?.blur?.();
}
function loadDex() {
  try {
    return new Set(JSON.parse(store("dtg-dex") || "[]"));
  } catch (e) {
    return /* @__PURE__ */ new Set();
  }
}
function renderDex(thisGame) {
  const all = loadDex(), fresh = new Set(thisGame.filter((k) => !all.has(k)));
  for (const k of thisGame) all.add(k);
  store("dtg-dex", JSON.stringify([...all]));
  const total = SPECIES.length, box = $("dex");
  $("dexTitle").textContent = `\u5716\u9451 ${all.size}\uFF0F${total}` + (fresh.size ? `\uFF08\u9019\u4E00\u5C40\u65B0\u89E3\u9396 ${fresh.size} \u7A2E\uFF09` : "");
  box.textContent = "";
  SPECIES.forEach((s, i) => {
    const sp = CREATURES[i], cvs = document.createElement("canvas"), sc = Math.min(2, 22 / sp.h, 50 / sp.w), got = all.has(s.key);
    cvs.width = sp.w;
    cvs.height = sp.h;
    cvs.style.width = Math.round(sp.w * sc) + "px";
    cvs.style.height = Math.round(sp.h * sc) + "px";
    const x = cvs.getContext("2d");
    x.drawImage(sp.r, 0, 0);
    if (!got) {
      x.globalCompositeOperation = "source-in";
      x.fillStyle = "#000";
      x.fillRect(0, 0, sp.w, sp.h);
    }
    const cell = document.createElement("div");
    cell.className = fresh.has(s.key) ? "new" : got ? "ok" : "no";
    cell.appendChild(cvs);
    cell.appendChild(document.createTextNode(got ? s.name : "\uFF1F\uFF1F\uFF1F"));
    box.appendChild(cell);
  });
}
function showResults(res, isHost) {
  if (S.on) sfx.horn();
  S.on = false;
  stopBoat();
  clearLabels();
  RES.res = res;
  RES.t0 = performance.now();
  RES.on = true;
  $("panel").classList.add("hidden");
  $("hud").classList.add("hidden");
  $("btnSnd").classList.add("hidden");
  updateTouchUI();
  const aboard = res.filter((r) => !r.out).length, wait = aboard ? 400 + (aboard - 1) * 700 + 2400 : 1200, t0 = RES.t0;
  setTimeout(() => {
    if (RES.on && RES.t0 === t0) {
      showScreen("scrResult");
      RES.on = true;
    }
  }, wait);
  $("resList").innerHTML = res.map((r, i) => `<li class="${r.out ? "out" : ""}"><span>${r.out ? "\u2715" : i === 0 ? "\u{1F451}" : i + 1 + "."} <i style="background:${COLORS[r.ci]}"></i>${esc(r.name)}${r.id === S.myId ? "\uFF08\u4F60\uFF09" : ""}</span><span>${r.out ? `\u6C92\u4E0A\u8239 0\uFF08\u96E2\u6559\u7DF4 ${r.dist} m\uFF0C\u539F\u672C ${fmt(r.score)}\uFF09` : fmt(r.final)}</span></li>`).join("");
  renderDex(res.find((r) => r.id === S.myId)?.dex ?? []);
  $("btnAgain").classList.toggle("hidden", !isHost);
  $("resMsg").textContent = isHost ? "" : "\u7B49\u623F\u4E3B\u958B\u4E0B\u4E00\u5C40";
}
export {
  inMenu,
  loadDex,
  lobbyMsg,
  menuMsg,
  showLobby,
  showResults,
  showScreen,
  startRender,
  updateTouchUI
};
//# sourceMappingURL=ui.js.map
