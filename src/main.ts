// 進入點：把按鈕接到功能上，啟動畫面迴圈。
import { $, qs, store } from './client/dom.js';
import { S, creaturePos } from './client/state.js';
import { initInput } from './client/input.js';
import { unlockAudio, setSound, soundOn, dpvMusicOn } from './client/audio.js';
import { resize } from './client/view.js';
import { drawGame } from './client/render.js';
import { drawIdle, drawResult, RES } from './client/scenes.js';
import { updateHud, updateNetHud } from './client/hud.js';
import { showScreen, menuMsg, updateTouchUI, showResultPage, showRules, editName, endEditName, inviteUrl } from './client/ui.js';
import { NET, HOST, hostRoom, joinRoom, soloRoom, hostStart, closeNet, initNet, rename } from './client/net.js';
import * as terrain from './terrain.js';
import * as rules from './rules.js';
import { SPECIES, SP } from './species.js';
import { addCreature } from './sim/creatures.js';
import { school } from './sim/spawn.js';

const inName = $<HTMLInputElement>('inName'), inCode = $<HTMLInputElement>('inCode');

async function copyInvite(id: string, done: string, failed: string): Promise<void> {
  const b = $(id), url = inviteUrl(NET.code), label = b.dataset.label ??= b.textContent!;
  let ok = false;
  try { await navigator.clipboard.writeText(url); ok = true; }
  catch (e) {   // 舊瀏覽器或沒有權限：用選取文字的方式複製
    try { const ta = document.createElement('textarea'); ta.value = url; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); ok = document.execCommand('copy'); ta.remove(); } catch (e2) { ok = false; }
  }
  b.textContent = ok ? done : failed;
  setTimeout(() => { b.textContent = label; }, 2000);
}
$('btnCopy').onclick = () => copyInvite('btnCopy', '已複製，貼給朋友就能加入', '複製失敗，請長按下面的連結');
$('btnCopy2').onclick = () => copyInvite('btnCopy2', '已複製', '複製失敗');
$('resTabs').querySelectorAll('button').forEach((b, i) => { (b as HTMLElement).onclick = () => showResultPage(i); });
$('ruleTabs').querySelectorAll('button').forEach((b, i) => { b.onclick = () => showRules(i); });
// 全螢幕：Android 等觸控裝置在按開始的那一下自動進；iPhone 不讓網頁自己進，只能提示「加入主畫面」
const standalone = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || (navigator as any).standalone === true;
const root = document.documentElement as any, canFs = !!(root.requestFullscreen || root.webkitRequestFullscreen);
if (/iPhone|iPod/.test(navigator.userAgent) && !standalone) $('a2hs').classList.remove('hidden');
for (const id of ['btnHost', 'btnJoin', 'btnSolo']) $(id).addEventListener('click', () => {
  if (!matchMedia('(pointer:coarse)').matches || standalone || !canFs || document.fullscreenElement) return;
  try { const p = (root.requestFullscreen || root.webkitRequestFullscreen).call(root, { navigationUI: 'hide' }); if (p && p.catch) p.catch(() => { /* 不給進就算了 */ }); } catch (e) { /* 同上 */ }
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
// 房間裡改名：名單會重畫，所以事件掛在外層
const roster = $('lobbyList');
roster.onclick = e => { if ((e.target as HTMLElement).matches('.me:not(.edit) button')) editName(); };
roster.onkeydown = e => { if (e.key === 'Escape' && !e.isComposing) endEditName(); };   // 選字時的 Esc 是關掉選字，不是取消改名
roster.onsubmit = e => {
  e.preventDefault();
  const name = roster.querySelector('input')!.value.trim();
  endEditName();
  if (name) { inName.value = name; store('dtg-name', name); rename(); }
};
if (qs.get('room')) inCode.value = qs.get('room')!.toUpperCase().slice(0, 4);

let lastT = performance.now();
function frame(now: number): void {
  requestAnimationFrame(frame);
  const dt = Math.min((now - lastT) / 1000, 0.1);
  lastT = now;
  S.net.frames++;
  if (S.on) { drawGame(now, dt); updateHud(now); updateNetHud(NET.solo, NET.isHost); }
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
(window as any).__dtg = { dpvMusicOn, creaturePos, S, NET, HOST, RES, terrain, rules, SPECIES, SP, addCreature, school };
