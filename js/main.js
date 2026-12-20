import { $, qs, store } from "./client/dom.js";
import { S } from "./client/state.js";
import { initInput, CTL, saveCtl, enableTilt, recenterTilt, setAssist } from "./client/input.js";
import { PXM } from "./rules.js";
import { unlockAudio, setSound, soundOn, dpvMusicOn } from "./client/audio.js";
import { resize } from "./client/view.js";
import { drawGame } from "./client/render.js";
import { drawIdle, drawResult, RES } from "./client/scenes.js";
import { updateHud } from "./client/hud.js";
import { showScreen, menuMsg, updateTouchUI, showResultPage } from "./client/ui.js";
import { NET, HOST, hostRoom, joinRoom, soloRoom, hostStart, closeNet, initNet } from "./client/net.js";
import * as terrain from "./terrain.js";
import * as rules from "./rules.js";
import { SPECIES, SP } from "./species.js";
import { addCreature } from "./sim/creatures.js";
import { school } from "./sim/spawn.js";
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
$("btnCtlMove").onclick = async () => {
  CTL.tilt = !CTL.tilt;
  if (CTL.tilt && !await enableTilt()) {
    CTL.tilt = false;
    menuMsg("\u9019\u53F0\u88DD\u7F6E\u4E0D\u80FD\u7528\u50BE\u659C\uFF08\u6C92\u6709\u611F\u6E2C\u5668\uFF0C\u6216\u6C92\u6709\u5141\u8A31\u300C\u52D5\u4F5C\u8207\u65B9\u5411\u300D\uFF09");
  }
  saveCtl();
  updateTouchUI();
};
$("btnCtlTouch").onclick = () => {
  CTL.sling = !CTL.sling;
  saveCtl();
  updateTouchUI();
};
$("btnCtlAssist").onclick = () => {
  CTL.assist = !CTL.assist;
  saveCtl();
  updateTouchUI();
};
$("btnRecenter").onclick = recenterTilt;
for (const id of ["btnHost", "btnJoin", "btnSolo", "btnStart", "btnAgain"]) $(id).addEventListener("click", () => {
  if (CTL.tilt) enableTilt().then((ok) => {
    if (!ok) {
      CTL.tilt = false;
      updateTouchUI();
    }
  });
});
setAssist(() => {
  const me = S.divers.get(S.myId), c = S.coach;
  if (!S.on || !me || me.state === 2) return null;
  const tx = c.x - (c.st === 2 ? -1 : 1) * (8 + 1.5 * PXM), dx = tx - me.x, dy = c.y - me.y, m = Math.hypot(dx, dy);
  return m < 5 ? { dx: 0, dy: 0 } : { dx: dx / m * Math.min(1, m / 20), dy: dy / m * Math.min(1, m / 20) };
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
if (qs.get("room")) inCode.value = qs.get("room").toUpperCase().slice(0, 4);
let lastT = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min((now - lastT) / 1e3, 0.1);
  lastT = now;
  if (S.on) {
    drawGame(now, dt);
    updateHud(now);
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
window.__dtg = { CTL, dpvMusicOn, S, NET, HOST, RES, terrain, rules, SPECIES, SP, addCreature, school };
//# sourceMappingURL=main.js.map
