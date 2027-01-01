// 進入點：把按鈕接到功能上，啟動畫面迴圈。
import { $, qs, store, lastRoom, myLook } from './client/dom.js';
import { S, creaturePos } from './client/state.js';
import { initInput } from './client/input.js';
import { unlockAudio, setSound, soundOn, dpvMusicOn } from './client/audio.js';
import { resize, view } from './client/view.js';
import { holeNow } from './client/body.js';
import { updateLesson } from './client/lesson.js';
import { wading, coachWading, coachStanding } from './client/oldart.js';
import { drawGame, perf } from './client/render.js';
import { prepareBadai } from './client/badai.js';
import { drawIdle, drawResult, RES } from './client/scenes.js';
import { drawRoom, placeRoom } from './client/room.js';
import { updateHud, updateNetHud } from './client/hud.js';
import { updateGuide } from './client/guide.js';
import { showScreen, menuMsg, updateTouchUI, showResultPage, initDexCard, initDexMore, showRules, editName, endEditName, inviteUrl, showInvite, showLook, openLooks } from './client/ui.js';
import { NET, HOST, hostRoom, joinRoom, soloRoom, hostStart, backToRoom, leaveRoom, initNet, rename, relook } from './client/net.js';
import * as terrain from './terrain.js';
import * as litter from './litter.js';
import * as rules from './rules.js';
import { Look } from './rules.js';
import { SPECIES, SP } from './species.js';
import { addCreature } from './sim/creatures.js';
import { schoolAt } from './sim/spawn.js';

const inName = $<HTMLInputElement>('inName'), inCode = $<HTMLInputElement>('inCode');

async function copyInvite(id: string, done: string, failed: string): Promise<boolean> {
  const b = $(id), url = inviteUrl(NET.code), label = b.dataset.label ??= b.textContent!;
  let ok = false;
  try { await navigator.clipboard.writeText(url); ok = true; }
  catch (e) {   // 舊瀏覽器或沒有權限：用選取文字的方式複製
    try { const ta = document.createElement('textarea'); ta.value = url; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); ok = document.execCommand('copy'); ta.remove(); } catch (e2) { ok = false; }
  }
  b.textContent = ok ? done : failed;
  setTimeout(() => { b.textContent = label; }, 2000);
  return ok;
}
$('btnCopy').onclick = async () => { const ok = await copyInvite('btnCopy', '已複製，貼給朋友就能加入', '複製失敗，請長按下面的連結'); $('lobbyLink').classList.toggle('hidden', ok); };   // 連結平常不顯示，複製不了才拿出來
$('btnCopy2').onclick = () => copyInvite('btnCopy2', '已複製', '複製失敗');
initDexCard();
initDexMore();
$('resTabs').querySelectorAll('button').forEach((b, i) => { (b as HTMLElement).onclick = () => showResultPage(i); });
$('ruleTabs').querySelectorAll('button').forEach((b, i) => { b.onclick = () => showRules(i); });
// 全螢幕：Android 等觸控裝置在按開始的那一下自動進；iPhone 不讓網頁自己進，只能提示「加入主畫面」
const standalone = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || (navigator as any).standalone === true;
const root = document.documentElement as any, canFs = !!(root.requestFullscreen || root.webkitRequestFullscreen);
if (/iPhone|iPod/.test(navigator.userAgent) && !standalone) $('a2hs').classList.remove('hidden');
function enterFullscreen(): void {
  if (!matchMedia('(pointer:coarse)').matches || standalone || !canFs || document.fullscreenElement) return;
  try { const p = (root.requestFullscreen || root.webkitRequestFullscreen).call(root, { navigationUI: 'hide' }); if (p && p.catch) p.catch(() => { /* 不給進就算了 */ }); } catch (e) { /* 同上 */ }
}
for (const id of ['btnHost', 'btnJoin', 'btnSolo']) $(id).addEventListener('click', enterFullscreen);
$('btnSnd').onclick = $('btnSndMenu').onclick = () => setSound(!soundOn());
for (const id of ['btnHost', 'btnJoin', 'btnSolo', 'btnStart', 'btnAgain']) $(id).addEventListener('click', unlockAudio);
$('btnHost').onclick = () => hostRoom();
$('btnJoin').onclick = () => {
  if ($('scrMenu').classList.contains('invited') && !inName.value.trim()) return menuMsg('先取個名字');
  const c = inCode.value.trim().toUpperCase(); if (c.length !== 4) return menuMsg('房間碼是 4 個字');
  joinRoom(c);
};
$('btnMenu').onclick = () => { showScreen('scrMenu'); menuMsg(''); };
$('btnSolo').onclick = soloRoom;
$('btnStart').onclick = hostStart;
$('btnAgain').onclick = () => { if (NET.solo) soloRoom(); else backToRoom(); };
$('btnLeave').onclick = $('btnLeave2').onclick = () => { leaveRoom(); showScreen('scrMenu'); menuMsg(''); };
const pickLook = (look: Look): void => { myLook(look); showLook(); };
const lookAt = (e: Event): Look | undefined => (e.target as HTMLElement).closest<HTMLElement>('[data-look]')?.dataset.look as Look | undefined;
$('looks').onclick = e => { const k = lookAt(e); if (k) pickLook(k); };
$('lookPick').onclick = e => {   // 選了一個就關；點小框外面也關，不換
  const k = lookAt(e);
  if (k) { pickLook(k); relook(); }
  if (k || e.target === $('lookPick')) openLooks(false);
};
addEventListener('keydown', e => { if (e.key === 'Escape') openLooks(false); });
showLook();
inName.value = store('dtg-name') || '';
inName.onchange = () => store('dtg-name', inName.value);
// 房間裡改名：名單會重畫，所以事件掛在外層
const roster = $('lobbyList');
roster.onclick = e => {
  const act = (e.target as HTMLElement).dataset.do;
  if (act === 'name') editName();
  else if (act === 'look') openLooks(true);
};
roster.onkeydown = e => { if (e.key === 'Escape' && !e.isComposing) endEditName(); };   // 選字時的 Esc 是關掉選字，不是取消改名
roster.onsubmit = e => {
  e.preventDefault();
  const name = roster.querySelector('input')!.value.trim();
  endEditName();
  if (name) { inName.value = name; store('dtg-name', name); rename(); }
};
inCode.value = (qs.get('room') ?? lastRoom()).toUpperCase().slice(0, 4);

let lastT = performance.now();
function frame(now: number): void {
  requestAnimationFrame(frame);
  const dt = Math.min((now - lastT) / 1000, 0.1);
  lastT = now;
  S.net.frames++;
  if (S.on) { drawGame(now, dt); updateHud(now); updateGuide(); updateNetHud(NET.solo, NET.isHost); }
  else if (RES.on) drawResult(now);
  else if (!$('scrLobby').classList.contains('hidden')) drawRoom(now);
  else drawIdle(now);
  if (S.on) updateLesson(dt);
}

setSound(soundOn());
initInput(updateTouchUI);
initNet();
addEventListener('resize', () => { resize(); updateTouchUI(); placeRoom(); });
addEventListener('orientationchange', () => setTimeout(() => { resize(); placeRoom(); }, 200));
resize(); showScreen('scrMenu'); requestAnimationFrame(frame);
setTimeout(prepareBadai, 1500);   // 等選單先出來

// 從邀請連結進來（規格第 1 節）
const invited = qs.get('room') ? inCode.value.trim() : '';
if (invited.length === 4) {
  if (inName.value.trim()) {
    // 沒有按到按鈕，瀏覽器不給全螢幕和聲音：等第一次點畫面或按鍵盤
    addEventListener('pointerup', () => { unlockAudio(); enterFullscreen(); }, { once: true });
    addEventListener('keydown', unlockAudio, { once: true });
    joinRoom(invited);
  } else showInvite(invited);
}

// 給自動測試用
(window as any).__dtg = { dpvMusicOn, creaturePos, S, NET, HOST, RES, terrain, litter, rules, SPECIES, SP, addCreature, schoolAt, perf, view, holeNow, wading, coachWading, coachStanding };
