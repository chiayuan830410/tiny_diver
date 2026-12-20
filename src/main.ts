// 進入點：把按鈕接到功能上，啟動畫面迴圈。
import { $, qs, store } from './client/dom.js';
import { S } from './client/state.js';
import { initInput, CTL, saveCtl, enableTilt, recenterTilt, setAssist } from './client/input.js';
import { PXM } from './rules.js';
import { unlockAudio, setSound, soundOn, dpvMusicOn } from './client/audio.js';
import { resize } from './client/view.js';
import { drawGame } from './client/render.js';
import { drawIdle, drawResult, RES } from './client/scenes.js';
import { updateHud } from './client/hud.js';
import { showScreen, menuMsg, updateTouchUI, showResultPage } from './client/ui.js';
import { NET, HOST, hostRoom, joinRoom, soloRoom, hostStart, closeNet, initNet } from './client/net.js';
import * as terrain from './terrain.js';
import * as rules from './rules.js';
import { SPECIES, SP } from './species.js';
import { addCreature } from './sim/creatures.js';
import { school } from './sim/spawn.js';

const inName = $<HTMLInputElement>('inName'), inCode = $<HTMLInputElement>('inCode');

$('btnCopy').onclick = async () => {
  const b = $('btnCopy'), url = b.dataset.url || '';
  let ok = false;
  try { await navigator.clipboard.writeText(url); ok = true; }
  catch (e) {   // 舊瀏覽器或沒有權限：用選取文字的方式複製
    try { const ta = document.createElement('textarea'); ta.value = url; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); ok = document.execCommand('copy'); ta.remove(); } catch (e2) { ok = false; }
  }
  b.textContent = ok ? '已複製，貼給朋友就能加入' : '複製失敗，請長按下面的連結';
  setTimeout(() => { b.textContent = '複製邀請連結'; }, 2000);
};
$('resTabs').querySelectorAll('button').forEach((b, i) => { (b as HTMLElement).onclick = () => showResultPage(i); });
// 操作方式的三個開關
$('btnCtlMove').onclick = async () => {
  CTL.tilt = !CTL.tilt;
  if (CTL.tilt && !(await enableTilt())) { CTL.tilt = false; menuMsg('這台裝置不能用傾斜（沒有感測器，或沒有允許「動作與方向」）'); }
  saveCtl(); updateTouchUI();
};
$('btnCtlTouch').onclick = () => { CTL.sling = !CTL.sling; saveCtl(); updateTouchUI(); };
$('btnCtlAssist').onclick = () => { CTL.assist = !CTL.assist; saveCtl(); updateTouchUI(); };
$('btnRecenter').onclick = recenterTilt;
for (const id of ['btnHost', 'btnJoin', 'btnSolo', 'btnStart', 'btnAgain']) $(id).addEventListener('click', () => { if (CTL.tilt) enableTilt().then(ok => { if (!ok) { CTL.tilt = false; updateTouchUI(); } }); });   // 每一局開始重新校正
// 自動跟教練：沒在操作時游向教練後方約 1.5 公尺
setAssist(() => {
  const me = S.divers.get(S.myId), c = S.coach;
  if (!S.on || !me || me.state === 2) return null;
  const tx = c.x - (c.st === 2 ? -1 : 1) * (8 + 1.5 * PXM), dx = tx - me.x, dy = c.y - me.y, m = Math.hypot(dx, dy);
  return m < 5 ? { dx: 0, dy: 0 } : { dx: dx / m * Math.min(1, m / 20), dy: dy / m * Math.min(1, m / 20) };
});
$('btnSnd').onclick = $('btnSndMenu').onclick = () => setSound(!soundOn());
for (const id of ['btnHost', 'btnJoin', 'btnSolo', 'btnStart', 'btnAgain']) $(id).addEventListener('click', unlockAudio);
$('btnHost').onclick = () => hostRoom();
$('btnJoin').onclick = () => { const c = inCode.value.trim().toUpperCase(); if (c.length !== 4) return menuMsg('房間碼是 4 個字'); joinRoom(c); };
$('btnSolo').onclick = soloRoom;
$('btnStart').onclick = hostStart;
$('btnAgain').onclick = () => { if (NET.solo) soloRoom(); else hostStart(); };
$('btnLeave').onclick = $('btnLeave2').onclick = () => { closeNet(); showScreen('scrMenu'); menuMsg(''); };
inName.value = store('dtg-name') || '';
inName.onchange = () => store('dtg-name', inName.value);
if (qs.get('room')) inCode.value = qs.get('room')!.toUpperCase().slice(0, 4);

let lastT = performance.now();
function frame(now: number): void {
  requestAnimationFrame(frame);
  const dt = Math.min((now - lastT) / 1000, 0.1);
  lastT = now;
  if (S.on) { drawGame(now, dt); updateHud(now); }
  else if (RES.on) drawResult(now);
  else drawIdle(now);
}

setSound(soundOn());
initInput(updateTouchUI);
initNet();
addEventListener('resize', () => { resize(); updateTouchUI(); });
addEventListener('orientationchange', () => setTimeout(resize, 200));
resize(); showScreen('scrMenu'); requestAnimationFrame(frame);

// 給自動測試用
(window as any).__dtg = { CTL, dpvMusicOn, S, NET, HOST, RES, terrain, rules, SPECIES, SP, addCreature, school };
