import { $, qs, store } from "./client/dom.js?v=1.0.236";
import { S } from "./client/state.js?v=1.0.236";
import { initInput } from "./client/input.js?v=1.0.236";
import { unlockAudio, setSound, soundOn, dpvMusicOn } from "./client/audio.js?v=1.0.236";
import { resize } from "./client/view.js?v=1.0.236";
import { drawGame } from "./client/render.js?v=1.0.236";
import { drawIdle, drawResult, RES } from "./client/scenes.js?v=1.0.236";
import { updateHud, updateNetHud } from "./client/hud.js?v=1.0.236";
import { showScreen, menuMsg, updateTouchUI, showResultPage, showRules, editName, endEditName } from "./client/ui.js?v=1.0.236";
import { NET, HOST, hostRoom, joinRoom, soloRoom, hostStart, closeNet, initNet, rename } from "./client/net.js?v=1.0.236";
import * as terrain from "./terrain.js?v=1.0.236";
import * as rules from "./rules.js?v=1.0.236";
import { SPECIES, SP } from "./species.js?v=1.0.236";
import { addCreature } from "./sim/creatures.js?v=1.0.236";
import { school } from "./sim/spawn.js?v=1.0.236";
const inName = $("inName"), inCode = $("inCode");
$("btnCopy").onclick = async () => {
  const b = $("btnCopy"), url = b.dataset.url || "";
  let ok = false;
  try {
    await navigator.clipboard.writeText(url);
    ok = true;
  } catch (e) {
    try {
      const ta = document.createElement("textarea");
      ta.value = url;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      ok = document.execCommand("copy");
      ta.remove();
    } catch (e2) {
      ok = false;
    }
  }
  b.textContent = ok ? "\u5DF2\u8907\u88FD\uFF0C\u8CBC\u7D66\u670B\u53CB\u5C31\u80FD\u52A0\u5165" : "\u8907\u88FD\u5931\u6557\uFF0C\u8ACB\u9577\u6309\u4E0B\u9762\u7684\u9023\u7D50";
  setTimeout(() => {
    b.textContent = "\u8907\u88FD\u9080\u8ACB\u9023\u7D50";
  }, 2e3);
};
$("resTabs").querySelectorAll("button").forEach((b, i) => {
  b.onclick = () => showResultPage(i);
});
$("ruleTabs").querySelectorAll("button").forEach((b, i) => {
  b.onclick = () => showRules(i);
});
const standalone = matchMedia("(display-mode: fullscreen), (display-mode: standalone)").matches || navigator.standalone === true;
const root = document.documentElement, canFs = !!(root.requestFullscreen || root.webkitRequestFullscreen);
if (/iPhone|iPod/.test(navigator.userAgent) && !standalone) $("a2hs").classList.remove("hidden");
for (const id of ["btnHost", "btnJoin", "btnSolo"]) $(id).addEventListener("click", () => {
  if (!matchMedia("(pointer:coarse)").matches || standalone || !canFs || document.fullscreenElement) return;
  try {
    const p = (root.requestFullscreen || root.webkitRequestFullscreen).call(root, { navigationUI: "hide" });
    if (p && p.catch) p.catch(() => {
    });
  } catch (e) {
  }
});
$("btnSnd").onclick = $("btnSndMenu").onclick = () => setSound(!soundOn());
for (const id of ["btnHost", "btnJoin", "btnSolo", "btnStart", "btnAgain"]) $(id).addEventListener("click", unlockAudio);
$("btnHost").onclick = () => hostRoom();
$("btnJoin").onclick = () => {
  const c = inCode.value.trim().toUpperCase();
  if (c.length !== 4) return menuMsg("\u623F\u9593\u78BC\u662F 4 \u500B\u5B57");
  joinRoom(c);
};
$("btnSolo").onclick = soloRoom;
$("btnStart").onclick = hostStart;
$("btnAgain").onclick = () => {
  if (NET.solo) soloRoom();
  else hostStart();
};
$("btnLeave").onclick = $("btnLeave2").onclick = () => {
  closeNet();
  showScreen("scrMenu");
  menuMsg("");
};
inName.value = store("dtg-name") || "";
inName.onchange = () => store("dtg-name", inName.value);
const roster = $("lobbyList");
roster.onclick = (e) => {
  if (e.target.matches(".me:not(.edit) button")) editName();
};
roster.onkeydown = (e) => {
  if (e.key === "Escape" && !e.isComposing) endEditName();
};
roster.onsubmit = (e) => {
  e.preventDefault();
  const name = roster.querySelector("input").value.trim();
  endEditName();
  if (name) {
    inName.value = name;
    store("dtg-name", name);
    rename();
  }
};
if (qs.get("room")) inCode.value = qs.get("room").toUpperCase().slice(0, 4);
let lastT = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min((now - lastT) / 1e3, 0.1);
  lastT = now;
  S.net.frames++;
  if (S.on) {
    drawGame(now, dt);
    updateHud(now);
    updateNetHud(NET.solo, NET.isHost);
  } else if (RES.on) drawResult(now);
  else drawIdle(now);
}
setSound(soundOn());
initInput(updateTouchUI);
initNet();
addEventListener("resize", () => {
  resize();
  updateTouchUI();
});
addEventListener("orientationchange", () => setTimeout(resize, 200));
resize();
showScreen("scrMenu");
requestAnimationFrame(frame);
window.__dtg = { dpvMusicOn, S, NET, HOST, RES, terrain, rules, SPECIES, SP, addCreature, school };
//# sourceMappingURL=main.js.map
