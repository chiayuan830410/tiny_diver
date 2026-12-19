// 選單、房間、結算這幾個畫面。
import { COLORS, MAX_PLAYERS } from '../rules.js';
import { SPECIES } from '../species.js';
import { fmt } from '../util.js';
import { Result } from '../sim/types.js';
import { $, esc, store } from './dom.js';
import { S, resetState } from './state.js';
import { isTouch } from './input.js';
import { sfx, stopBoat } from './audio.js';
import { clearLabels, resize } from './view.js';
import { CREATURES } from './sprites.js';
import { RES } from './scenes.js';

type Screen = 'scrMenu' | 'scrLobby' | 'scrResult' | null;

export function updateTouchUI(): void { $('touch').classList.toggle('hidden', !(isTouch && S.on)); }
export function showScreen(id: Screen): void {
  $('panel').classList.toggle('hidden', !id); $('panel').classList.toggle('res', id === 'scrResult');
  if (id !== 'scrResult') RES.on = false;
  for (const s of ['scrMenu', 'scrLobby', 'scrResult']) $(s).classList.toggle('hidden', s !== id);
  $('hud').classList.toggle('hidden', !!id); $('btnSnd').classList.toggle('hidden', !!id);
  updateTouchUI(); resize();
  if (id) stopBoat();
}
export const menuMsg = (t: string) => { $('menuMsg').textContent = t; };
export const lobbyMsg = (t: string) => { $('lobbyMsg').textContent = t; };
export const inMenu = () => !$('scrMenu').classList.contains('hidden');

export function showLobby(code: string, isHost: boolean): void {
  S.on = false; showScreen('scrLobby');
  const url = location.origin + location.pathname + '?room=' + code;
  $('lobbyCode').textContent = code; $('lobbyLink').textContent = url;
  $('btnCopy').dataset.url = url; $('btnCopy').textContent = '複製邀請連結';
  $('lobbyList').innerHTML = S.roster.map(p => `<li><span><i style="background:${COLORS[p.ci]}"></i>${esc(p.name)}${p.id === S.myId ? '（你）' : ''}</span><span>${p.id === 'H' ? '房主' : ''}</span></li>`).join('');
  $('btnStart').classList.toggle('hidden', !isHost);
  lobbyMsg(isHost ? `${S.roster.length} 人，最多 ${MAX_PLAYERS} 人。一個人也可以開始。` : '等房主開始');
}

/** 開始潛水：清掉上一局的畫面狀態，切到遊戲畫面 */
export function startRender(): void {
  clearLabels(); resetState(); S.on = true; showScreen(null);
  (document.activeElement as HTMLElement | null)?.blur?.();
}

/* ---------- 圖鑑：跨局累積，存在這台裝置的瀏覽器裡 ---------- */
export function loadDex(): Set<string> {
  try { return new Set(JSON.parse(store('dtg-dex') || '[]') as string[]); } catch (e) { return new Set(); }
}
function renderDex(thisGame: string[]): void {
  const all = loadDex(), fresh = new Set(thisGame.filter(k => !all.has(k)));
  for (const k of thisGame) all.add(k);
  store('dtg-dex', JSON.stringify([...all]));
  const total = SPECIES.length, box = $('dex');
  $('dexTitle').textContent = `圖鑑 ${all.size}／${total}` + (fresh.size ? `（這一局新解鎖 ${fresh.size} 種）` : '');
  box.textContent = '';
  SPECIES.forEach((s, i) => {
    const sp = CREATURES[i], cvs = document.createElement('canvas'), sc = Math.min(2, 22 / sp.h, 50 / sp.w), got = all.has(s.key);
    cvs.width = sp.w; cvs.height = sp.h; cvs.style.width = Math.round(sp.w * sc) + 'px'; cvs.style.height = Math.round(sp.h * sc) + 'px';
    const x = cvs.getContext('2d')!;
    x.drawImage(sp.r, 0, 0);
    if (!got) { x.globalCompositeOperation = 'source-in'; x.fillStyle = '#000'; x.fillRect(0, 0, sp.w, sp.h); }   // 沒摸過的是黑色剪影
    const cell = document.createElement('div');
    cell.className = fresh.has(s.key) ? 'new' : got ? 'ok' : 'no';
    cell.appendChild(cvs); cell.appendChild(document.createTextNode(got ? s.name : '？？？'));
    box.appendChild(cell);
  });
}

export function showResults(res: Result[], isHost: boolean): void {
  if (S.on) sfx.horn();
  S.on = false; stopBoat(); clearLabels();
  RES.res = res; RES.t0 = performance.now(); RES.on = true;
  // 先播上船動畫，大家都上船了才跳出結算
  $('panel').classList.add('hidden'); $('hud').classList.add('hidden'); $('btnSnd').classList.add('hidden'); updateTouchUI();
  const aboard = res.filter(r => !r.out).length, wait = aboard ? 400 + (aboard - 1) * 700 + 2400 : 1200, t0 = RES.t0;
  setTimeout(() => { if (RES.on && RES.t0 === t0) { showScreen('scrResult'); RES.on = true; } }, wait);
  $('resList').innerHTML = res.map((r, i) =>
    `<li class="${r.out ? 'out' : ''}"><span>${r.out ? '✕' : i === 0 ? '👑' : i + 1 + '.'} <i style="background:${COLORS[r.ci]}"></i>${esc(r.name)}${r.id === S.myId ? '（你）' : ''}</span>` +
    `<span>${r.out ? `沒上船 0（離教練 ${r.dist} m，原本 ${fmt(r.score)}）` : fmt(r.final)}</span></li>`).join('');
  renderDex(res.find(r => r.id === S.myId)?.dex ?? []);
  $('btnAgain').classList.toggle('hidden', !isHost);
  $('resMsg').textContent = isHost ? '' : '等房主開下一局';
}
