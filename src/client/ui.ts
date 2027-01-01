// 選單、房間、結算這幾個畫面。
import { COLORS, LOOKS, Look, MAX_PLAYERS, NAME_MAX } from '../rules.js';
import { SPECIES } from '../species.js';
import { BUDDY_FIN, WEIGHT_BELT, ITEMS, LITTER_ITEMS, dexNum } from '../items.js';
import { isBadai, isLavender, isNetCage, isShilang } from '../terrain.js';
import { fmt } from '../util.js';
import { Result, LogOut } from '../sim/types.js';
import { $, esc, store, myLook } from './dom.js';
import { S, resetState } from './state.js';
import { isTouch } from './input.js';
import { sfx, stopBoat, stopDpvMusic } from './audio.js';
import { clearLabels, resize } from './view.js';
import { lookSprites, diverOf, BELT, Sprite } from './sprites.js';
import { litterDex } from './litterdraw.js';
import { DIVER_ART } from './diverart.js';
import { REPRESENTATIVE } from '../sim/looks.js';
import { RES, sceneSecs } from './scenes.js';
import { startLesson } from './lesson.js';
import { syncRoom, placeRoom, forgetRoom } from './room.js';

type Screen = 'scrMenu' | 'scrLobby' | 'scrResult' | null;

export function updateTouchUI(): void { $('touch').classList.toggle('hidden', !(isTouch && S.on)); }
export function showScreen(id: Screen): void {
  $('panel').classList.toggle('hidden', !id); $('panel').classList.toggle('res', id === 'scrResult'); $('panel').classList.toggle('room', id === 'scrLobby');
  if (id !== 'scrResult') RES.on = false;
  hideDexCard(); if (id !== 'scrLobby') openLooks(false);
  if (id === 'scrMenu') { $('lobbyList').innerHTML = ''; $('scrMenu').classList.remove('invited'); forgetRoom(); }   // 改名改到一半就離開：不要留到下一個房間；加入失敗也回到一般的主選單，才能開房間或改房間碼
  for (const s of ['scrMenu', 'scrLobby', 'scrResult']) $(s).classList.toggle('hidden', s !== id);
  $('hud').classList.toggle('hidden', !!id); $('btnSnd').classList.toggle('hidden', !!id);
  updateTouchUI(); resize();
  if (id) { stopBoat(); stopDpvMusic(); }
}
export const menuMsg = (t: string) => { $('menuMsg').textContent = t; };
export const lobbyMsg = (t: string) => { $('lobbyMsg').textContent = t; };
export const HOST_GONE_TXT = '房主沒有回應，等他回來…';
let waiting = '';
/** 加入的人在房間、結算等房主的那一行字。房主沒回應的時候先寫原因，回來了（不帶字再叫一次）換回原本的 */
export function waitMsg(text = waiting): void { waiting = text; $('lobbyMsg').textContent = $('resMsg').textContent = S.hostGone ? HOST_GONE_TXT : text; }
export const inMenu = () => !$('scrMenu').classList.contains('hidden');

/** 把四個造型排進主選單和房間的小框，標出現在選的。房間裡用自己的顏色 */
export function showLook(): void {
  const mine = myLook(), ci = S.roster.find(p => p.id === S.myId)?.ci ?? 0;
  for (const box of [$('looks'), $('lookList')]) {
    if (!box.children.length) box.innerHTML = LOOKS.map(k => `<button type="button" role="radio" data-look="${k}"><canvas></canvas>${DIVER_ART.looks[k].name}</button>`).join('');
    for (const b of box.querySelectorAll('button')) {
      const look = b.dataset.look as Look, s = diverOf({ ci: box.id === 'looks' ? 0 : ci, look }).wave, cv = b.querySelector('canvas')!;
      b.setAttribute('aria-checked', String(look === mine));
      cv.width = s.w; cv.height = s.h; cv.getContext('2d')!.drawImage(s.r, 0, 0);
    }
  }
}
/** 房間裡「換造型」的小框 */
export function openLooks(open: boolean): void { if (open) showLook(); $('lookPick').classList.toggle('hidden', !open); }

/* ---------- 開局倒數的像素數字 ---------- */
const DIGITS: Record<number, string[]> = {
  1: ['..###..', '.####..', '#####..', '..###..', '..###..', '..###..', '..###..', '#######', '#######'],
  2: ['.#####.', '#######', '##...##', '....###', '..####.', '.####..', '###....', '#######', '#######'],
  3: ['.#####.', '#######', '##...##', '....###', '..####.', '....###', '##...##', '#######', '.#####.'],
};
let countShown = 0;
/** 畫一個數字：黑框、黃色、上緣亮、下緣暗；放大整數倍，每一格才一樣大 */
function drawCount(n: number): void {
  const rows = DIGITS[n], cv = $<HTMLCanvasElement>('countN'); if (!rows) return;
  const on = (x: number, y: number): boolean => rows[y]?.[x] === '#', w = rows[0].length, h = rows.length;
  cv.width = w + 2; cv.height = h + 3;
  const c = cv.getContext('2d')!, dot = (x: number, y: number, col: string): void => { c.fillStyle = col; c.fillRect(x + 1, y + 1, 1, 1); };
  for (let y = -1; y <= h + 1; y++) for (let x = -1; x <= w; x++) {
    if (on(x, y)) dot(x, y, !on(x, y - 1) ? '#fff3a0' : !on(x, y + 1) ? '#f0a000' : '#ffd400');
    else if ([-1, 0, 1].some(i => [-2, -1, 0, 1].some(j => on(x + i, y + j)))) dot(x, y, '#1a1206');   // 外框；底下多一格當厚度
  }
  const k = Math.max(6, Math.floor(Math.min(innerWidth, innerHeight) * 0.22 / cv.height));
  cv.style.width = cv.width * k + 'px'; cv.style.height = cv.height * k + 'px';
  cv.style.animation = 'none'; void cv.offsetWidth; cv.style.animation = '';   // 換數字就重播一次彈出的動畫
}

/** 房間裡的倒數：大家（包括還在看結算的）都切到房間，開始按鈕的位置換成數字 */
export function showCount(n: number, code: string, isHost: boolean): void {
  S.cd = n; showLobby(code, isHost); sfx.count();
}

/** 沒取過名字的人從邀請連結進來：先取名，房主才認得出是誰 */
export function showInvite(code: string): void { $('inviteCode').textContent = code; $('scrMenu').classList.add('invited'); }

/** 給朋友的連結，打開就加入房間 */
export const inviteUrl = (code: string): string => location.origin + location.pathname + '?room=' + code;
/** 房間名單。正在改名的那一格不重畫：重畫會打斷輸入法，打到一半的字就不見了 */
function renderRoster(): void {
  const box = $('lobbyList'), at = S.roster.findIndex(p => p.id === S.myId), editing = S.cd > 0 ? null : box.querySelector('li.edit');
  const rows = S.roster.map((p, i) => {
    const dot = `<i style="background:${COLORS[p.ci]}"></i>`, host = p.off ? '斷線中' : p.host ? '房主' : '';
    return i === at ? `<li class="me" data-ci="${p.ci}">${dot}<b>${esc(p.name)}</b>${S.cd > 0 ? '<em>（你）</em>' : ''}<span>${host}</span>${S.cd > 0 ? '' : '<div><button class="alt" data-do="name">改名</button><button class="alt" data-do="look">換造型</button></div>'}</li>`
      : `<li data-ci="${p.ci}"><span>${dot}${esc(p.name)}</span><span>${host}</span></li>`;
  });
  if (!editing || at < 0) { box.innerHTML = rows.join(''); return; }
  for (const li of [...box.children]) if (li !== editing) li.remove();
  editing.insertAdjacentHTML('beforebegin', rows.slice(0, at).join(''));
  editing.insertAdjacentHTML('afterend', rows.slice(at + 1).join(''));
}
/** 自己那一格換成輸入框 */
export function editName(): void {
  const li = $('lobbyList').querySelector('li.me'), me = S.roster.find(p => p.id === S.myId);
  if (!li || !me) return;
  li.className = 'me edit';
  li.innerHTML = `<i style="background:${COLORS[me.ci]}"></i><form><input maxlength="${NAME_MAX}" value="${esc(me.name)}" aria-label="你的名字" autocomplete="off" enterkeyhint="done"><button>確定</button></form>`;
  placeRoom();
  const box = li.querySelector('input')!; box.focus(); box.select();
}
/** 改完或取消：變回原本的樣子 */
export function endEditName(): void { $('lobbyList').querySelector('li.edit')?.classList.remove('edit'); renderRoster(); placeRoom(); }

export function showLobby(code: string, isHost: boolean): void {
  S.on = false; showScreen('scrLobby');
  $('net').textContent = '';   // 上一局留下的連線診斷
  $('lobbyCode').textContent = code; $('lobbyLink').textContent = inviteUrl(code);
  $('btnCopy').textContent = '複製邀請連結'; $('lobbyLink').classList.add('hidden');
  renderRoster();
  // 空位也有名牌；放在另一個清單，名單本身還是只有真的在房間裡的人
  $('lobbyEmpty').innerHTML = '<li>等人加入</li>'.repeat(Math.max(0, MAX_PLAYERS - S.roster.length));
  const counting = S.cd > 0;   // 倒數中：按鈕和連結收起來，換成數字（這時有人加入，名單照樣更新）
  for (const id of ['btnCopy', 'btnLeave', 'lobbyMsg']) $(id).classList.toggle('hidden', counting);
  if (counting) openLooks(false);   // 倒數中不能換造型
  $('count').classList.toggle('hidden', !counting);
  if (S.cd !== countShown) { countShown = S.cd; if (counting) drawCount(S.cd); }
  $('btnStart').classList.toggle('hidden', !isHost || counting);
  if (isHost) lobbyMsg(`${S.roster.length} 人，最多 ${MAX_PLAYERS} 人。一個人也可以開始。`); else waitMsg('等房主開始');
  syncRoom(code);
}

/** 開始潛水：清掉上一局的畫面狀態，切到遊戲畫面 */
export function startRender(): void {
  clearLabels(); resetState(); S.on = true; showScreen(null); startLesson();
  (document.activeElement as HTMLElement | null)?.blur?.();
}

/* ---------- 圖鑑：跨局累積，存在這台裝置的瀏覽器裡 ---------- */
export function loadDex(): Set<string> {
  try { return new Set(JSON.parse(store('dtg-dex') || '[]') as string[]); } catch (e) { return new Set(); }
}
function renderDex(thisGame: string[]): void {
  const all = loadDex(), fresh = new Set(thisGame.filter(k => !all.has(k))), counted = [...DEX.keys()].filter(k => !isSecret(k));   // 隱藏版不列入計算
  for (const k of thisGame) all.add(k);
  store('dtg-dex', JSON.stringify([...all]));
  const box = $('dex'), have = counted.filter(k => all.has(k)).length, news = counted.filter(k => fresh.has(k)).length;
  { const L0 = RES.res[0]?.log, tt = document.getElementById('resTitle'); if (tt && L0) tt.innerHTML = (L0.seed < 0 ? '上岸結算' : '上船結算') + (L0.night ? '<small>（夜潛）</small>' : ''); }
  $('dexTitle').textContent = `圖鑑 ${have}／${counted.length}` + (news ? `（這一局新解鎖 ${news} 種）` : '');
  closeDexMore(); box.textContent = '';
  for (const key of DEX.keys()) {
    const got = all.has(key);
    if (!got && isSecret(key)) continue;   // 連有幾種都不讓人知道
    const cell = dexCell(key, got);
    cell.className = (fresh.has(key) ? 'new' : got ? 'ok' : 'no') + (isSecret(key) ? ' secret' : '');
    if (got) { cell.dataset.key = key; cell.tabIndex = 0; cell.setAttribute('role', 'button'); cell.setAttribute('aria-expanded', 'false'); }
    box.appendChild(cell);
  }
}
/** 圖鑑的一筆。no：編號，隱藏版沒有；pic：用到才畫；rows：有寫的就用這個，不用下載詳細資料 */
interface DexEntry { no?: number; name: string; fine: number; isProtected?: boolean; pic: () => Sprite; rows?: [string, string][] }
/** 不是生物的東西在圖鑑裡的圖 */
const ITEM_PIC: Record<string, () => Sprite> = { [WEIGHT_BELT.key]: () => BELT.dex, [BUDDY_FIN.key]: () => diverOf().finDex };
for (const it of LITTER_ITEMS) ITEM_PIC[it.key] = () => litterDex(it.key);
/** 整本圖鑑：生物照物種清單的順序從 001 開始，暫時不出現的不佔編號；不是生物的東西是隱藏版，排在最後面 */
const DEX = new Map<string, DexEntry>();
SPECIES.forEach((s, i) => { if (!s.parked) DEX.set(s.key, { no: DEX.size + 1, name: s.name, fine: s.fine, isProtected: s.isProtected, pic: () => lookSprites(i, REPRESENTATIVE)[0] }); });   // 一張圖代表一種的地方都走這裡
for (const it of ITEMS) DEX.set(it.key, { ...it, no: undefined, pic: ITEM_PIC[it.key] });
const isSecret = (key: string) => DEX.get(key)!.no === undefined;
/** 圖鑑的一格：編號、圖、名字。圖最大放到 maxW × maxH */
function dexCell(key: string, got: boolean, maxSc = 2, maxW = 50, maxH = 22): HTMLElement {
  const { no, name, pic } = DEX.get(key)!, cell = document.createElement('div'), num = document.createElement('b');
  num.textContent = no === undefined ? '隱藏版' : 'No.' + dexNum(no);
  const sp = pic();
  const cvs = document.createElement('canvas'), sc = Math.min(maxSc, maxH / sp.h, maxW / sp.w);
  cvs.width = sp.w; cvs.height = sp.h; cvs.style.width = Math.round(sp.w * sc) + 'px'; cvs.style.height = Math.round(sp.h * sc) + 'px';
  const x = cvs.getContext('2d')!;
  x.drawImage(sp.r, 0, 0);
  if (!got) { x.globalCompositeOperation = 'source-in'; x.fillStyle = '#000'; x.fillRect(0, 0, sp.w, sp.h); }   // 沒摸過的是黑色剪影
  cell.append(num, cvs, got ? name : '？？？');
  return cell;
}

/* ---------- 圖鑑的一格點開：下面展開那一種的詳細資料 ---------- */
type DexInfo = Record<string, { sci: string; rows: [string, string][] }>;
let dexInfo: Promise<DexInfo> | null = null, moreFor: HTMLElement | null = null;
/** 第一次點開才下載：大部分的人玩一局不會點，不要拖慢進遊戲 */
function loadDexInfo(): Promise<DexInfo> {
  return dexInfo ??= fetch(new URL('../dex.json' + new URL(import.meta.url).search, import.meta.url)).then(r => { if (!r.ok) throw new Error('dex.json ' + r.status); return r.json() as Promise<DexInfo>; }).catch(e => { dexInfo = null; throw e; });
}
function closeDexMore(): void {
  document.getElementById('dexMore')?.remove();
  moreFor?.classList.remove('open'); moreFor?.setAttribute('aria-expanded', 'false'); moreFor = null;
}
async function openDexMore(cell: HTMLElement): Promise<void> {
  closeDexMore();
  const key = cell.dataset.key!, s = DEX.get(key)!, box = document.createElement('section');
  const el = (tag: string, text: string) => { const e = document.createElement(tag); e.textContent = text; return e; };
  box.id = 'dexMore'; box.classList.toggle('fresh', cell.classList.contains('new'));
  const pic = dexCell(key, true, 6, 180, 110), head = el('h4', s.name), list = document.createElement('dl'), close = el('button', '收起');
  const fill = (rows: [string, string][]) => list.replaceChildren(...rows.flatMap(([k, v]) => [el('dt', k), el('dd', v)]));
  pic.className = 'pic'; pic.lastChild!.remove();
  fill([['', '讀取中…']]);
  box.append(pic, head, list, close);
  cell.after(box); cell.classList.add('open'); cell.setAttribute('aria-expanded', 'true'); moreFor = cell;
  const money: [string, string] = ['摸到', (s.fine ? '+' + fmt(s.fine) : '沒有分') + (s.isProtected ? '（保育類）' : '')];
  try {
    if (s.rows) fill(s.rows);   // 隱藏版都沒有分，不寫金額
    else {
      const d = (await loadDexInfo())[key];
      if (d?.sci) head.append(el('small', d.sci));
      fill([...(d?.rows ?? []), money]);
    }
  } catch { fill([money, ['', '詳細資料讀不到，請檢查網路後再點一次']]); }
  if (moreFor === cell) box.scrollIntoView({ block: 'nearest' });
}
export function initDexMore(): void {
  const toggle = (e: Event) => {
    const t = e.target as HTMLElement, cell = t.closest<HTMLElement>('#dex > [data-key]');
    if (cell) { if (cell === moreFor) closeDexMore(); else void openDexMore(cell); }
    else if (t.closest('#dexMore button')) { const c = moreFor; closeDexMore(); c?.focus(); }
  };
  $('dex').addEventListener('click', toggle);
  $('dex').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && (e.target as HTMLElement).dataset.key) { e.preventDefault(); toggle(e); } });
}

/* ---------- 日誌裡的生物名字：滑鼠停上去（手機是點一下），旁邊浮出那一種的圖鑑 ---------- */
let popFor: HTMLElement | null = null;
export function hideDexCard(): void { popFor?.classList.remove('on'); popFor = null; $('dexCard').classList.add('hidden'); }
function showDexCard(chip: HTMLElement): void {
  const key = chip.dataset.key!;
  if (!DEX.has(key)) return;
  hideDexCard();
  const card = $('dexCard'), r = chip.getBoundingClientRect(), gap = 6;
  card.replaceChildren(dexCell(key, true, 6, 180, 110));
  card.classList.remove('hidden'); chip.classList.add('on'); popFor = chip;
  const w = card.offsetWidth, h = card.offsetHeight;
  card.style.left = Math.max(gap, Math.min(r.left + r.width / 2 - w / 2, innerWidth - w - gap)) + 'px';
  card.style.top = (r.top - h - gap >= gap ? r.top - h - gap : Math.min(r.bottom + gap, innerHeight - h - gap)) + 'px';   // 上面放不下才放下面：手指點的時候下面會被手擋住
}
export function initDexCard(): void {
  const chipOf = (e: Event) => (e.target as HTMLElement).closest<HTMLElement>('#diveLog [data-key]'), res = $('scrResult');
  let mouse = false;   // 觸控點一下，瀏覽器也會補送滑鼠事件，所以看 pointerType 才知道是不是真的滑鼠
  res.addEventListener('pointerdown', e => { mouse = e.pointerType === 'mouse'; });
  // 用 move 不用 over：捲動會收起小卡，滑鼠還停在同一個名字上時，動一下就要能再打開
  res.addEventListener('pointermove', e => { const c = chipOf(e); if (e.pointerType === 'mouse' && c && c !== popFor) showDexCard(c); });
  res.addEventListener('pointerout', e => { if (e.pointerType === 'mouse') hideDexCard(); });
  // 掛在結算卡片上，不掛在 document：iPhone 點到不是按鈕的地方，click 不會傳到 document，就關不掉
  res.addEventListener('click', e => { const c = chipOf(e), again = !mouse && c === popFor; hideDexCard(); if (c && !again) showDexCard(c); });
  document.addEventListener('scroll', hideDexCard, true);   // 名字捲走了，卡片不能留在原地
  addEventListener('resize', hideDexCard);
}

/** 規則的分類（只有電腦版有分類按鈕；手機五類全部攤開） */
export function showRules(n: number): void {
  document.querySelectorAll('.rules').forEach((e, i) => e.classList.toggle('on', i === n));
  $('ruleTabs').querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-selected', String(i === n)));
}
/** 結算的兩頁：0 名次＋圖鑑、1 潛水日誌。收起來用 off 不用 hidden：電腦版的名次在左欄，換頁時要留著 */
export function showResultPage(n: number): void {
  hideDexCard();
  $('scrResult').dataset.pg = String(n);   // 哪一頁顯示哪些東西看版面是一欄還是兩欄，寫在 index.html 的樣式裡
  $('resBody').scrollTop = 0;
  $('resTabs').querySelectorAll('button').forEach((b, i) => b.classList.toggle('on', i === n));
}
/** 潛水側面圖：橫軸時間、縱軸深度（越下面越深），像潛水電腦表的深度圖 */
function profileSvg(prof: number[], maxDepth: number): string {
  const W = 300, H = 112, L = 26, R = 6, T = 8, B = 16, n = Math.max(prof.length - 1, 1), top = Math.max(Math.ceil(maxDepth / 5) * 5, 10);
  const X = (i: number) => L + (W - L - R) * i / n, Y = (m: number) => T + (H - T - B) * Math.min(m, top) / top;
  const pts = prof.map((m, i) => `${X(i).toFixed(1)},${Y(m).toFixed(1)}`).join(' ');
  let g = '';
  for (let m = 0; m <= top; m += 5) g += `<line x1="${L}" x2="${W - R}" y1="${Y(m)}" y2="${Y(m)}" stroke="#17385e" stroke-width="0.5"/><text x="${L - 3}" y="${Y(m) + 3}" text-anchor="end" font-size="7" fill="#9fc2e6">${m}</text>`;
  for (let s = 0; s <= n; s += 60) g += `<line x1="${X(s)}" x2="${X(s)}" y1="${H - B}" y2="${H - B + 3}" stroke="#9fc2e6" stroke-width="0.5"/><text x="${X(s)}" y="${H - 5}" text-anchor="middle" font-size="7" fill="#9fc2e6">${s / 60}分</text>`;
  const iMax = prof.indexOf(Math.max(...prof));
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="潛水側面圖">${g}` +
    `<line x1="${L}" x2="${W - R}" y1="${Y(5)}" y2="${Y(5)}" stroke="#ffd400" stroke-width="0.6" stroke-dasharray="3 2"/><text x="${W - R - 1}" y="${Y(5) - 2}" text-anchor="end" font-size="6.5" fill="#ffd400">5 米安全停留</text>` +
    `<polygon points="${L},${Y(0)} ${pts} ${X(n).toFixed(1)},${Y(0)}" fill="#1f6fd655"/><polyline points="${pts}" fill="none" stroke="#7fd0ff" stroke-width="1.2" stroke-linejoin="round"/>` +
    `<circle cx="${X(iMax)}" cy="${Y(prof[iMax])}" r="2" fill="#ff8a8a"/><text x="${Math.min(X(iMax) + 4, W - 40)}" y="${Y(prof[iMax]) - 3}" font-size="7" fill="#ff8a8a">最深 ${maxDepth.toFixed(1)} m</text>` +
    `<text x="3" y="${T + 2}" font-size="6.5" fill="#9fc2e6">m</text></svg>`;
}
const nameOf = (key: string) => SPECIES.find(s => s.key === key)?.name ?? key;
function renderLog(me: Result | undefined, res: Result[]): void {
  const box = $('diveLog');
  $('resMoney').textContent = '';
  if (!me) { box.textContent = '這一局沒有你的日誌'; return; }
  const L: LogOut = me.log, now = new Date(), p2 = (n: number) => String(n).padStart(2, '0');
  const row = (a: string, b: string, cls = '') => `<div class="row"><span>${a}</span><span class="${cls}">${b}</span></div>`;
  const buddies = ['教練', ...res.filter(r => r.id !== me.id).map(r => esc(r.name))].join('、');
  const touched = Object.entries(L.touched).sort((a, b) => b[1] - a[1]);
  const money =
    '<h3>收支</h3>' +
    row(`偷摸成功 ${L.nTouch} 次`, '+' + fmt(L.earn), 'pos') +
    row(`被教練抓到 ${L.nCaught} 次`, L.caught ? '−' + fmt(L.caught) : '0', L.caught ? 'neg' : '') +
    row(`被咬、被刺 ${L.nHurt} 次`, L.hurt ? '−' + fmt(L.hurt) : '0', L.hurt ? 'neg' : '') +
    row('沒跟上教練', L.follow ? '−' + fmt(L.follow) : '0', L.follow ? 'neg' : '') +
    row(`碰到珊瑚 ${L.nCoral} 次`, L.coral ? '−' + fmt(L.coral) : '0', L.coral ? 'neg' : '') +
    row('這一潛的金額', fmt(me.score) + (me.out ? `（沒上${L.seed < 0 ? '岸' : '船'}，歸零）` : ''));
  box.innerHTML =
    '<h3>潛水側面圖</h3>' + (L.profile.length > 1 ? profileSvg(L.profile, L.maxDepth) : '') +
    '<h3>這一潛</h3>' +
    row('日期', `${now.getFullYear()}/${p2(now.getMonth() + 1)}/${p2(now.getDate())} ${p2(now.getHours())}:${p2(now.getMinutes())}`) +
    row('潛點', `${isShilang(L.seed) ? '綠島石朗' : isNetCage(L.seed) ? '小琉球箱網' : isLavender(L.seed) ? '澎湖東嶼坪' : isBadai(L.seed) ? '蘭嶼八代灣沈船' : `第 ${Math.abs(L.seed)} 號潛點`}（${L.seed < 0 ? '岸潛' : '船潛'}${L.night ? '・夜潛' : ''}）`) +
    row('潛水時間', `${Math.floor(L.time / 60)}:${p2(L.time % 60)}`) +
    row('最大深度／平均深度', `${L.maxDepth.toFixed(1)} m／${L.avgDepth.toFixed(1)} m`) +
    row('水溫（水面／海底）', `${L.tempTop.toFixed(1)}°C／${L.tempBottom.toFixed(1)}°C`) +
    row('氣瓶', `${L.airIn} → ${L.airOut} bar（用了 ${L.airIn - L.airOut} bar）`) +
    row('潛伴', buddies) +
    row('結果', me.out ? `沒上${L.seed < 0 ? '岸' : '船'}（離教練 ${me.dist} m）` : L.seed < 0 ? '有上岸' : '有上船', me.out ? 'neg' : 'pos') +
    `<h3>摸到的生物（${touched.length} 種）</h3><div class="chips">${touched.map(([k, n]) => `<i data-key="${k}">${nameOf(k)} ×${n}</i>`).join('') || '<i class="dim">沒有</i>'}</div>` +
    `<h3>看到沒摸的（${L.seen.length} 種）</h3><div class="chips">${L.seen.map(k => `<i class="dim">${nameOf(k)}</i>`).join('') || '<i class="dim">沒有</i>'}</div>`;
  $('resMoney').innerHTML = money;
}

/** 看結算時有人進出房間：人留在結算，只更新「誰加入了」 */
export function showJoined(): void {
  const names = S.roster.filter(p => !RES.res.some(r => r.id === p.id)).map(p => p.name);   // 不在這一局成績裡的，就是下一支才一起的人
  $('resJoin').textContent = names.length ? `${names.join('、')} 加入了，下一支一起潛` : '';
}
/** late：結算到一半才回來的人，不重播上船（上岸）的動畫，直接看結算 */
export function showResults(res: Result[], isHost: boolean, code: string, late = false): void {
  if (S.on) sfx.horn();
  S.on = false; stopBoat(); stopDpvMusic(); clearLabels();
  RES.res = res; RES.t0 = performance.now() - (late ? sceneSecs(res) * 1000 : 0); RES.on = true;
  // 先播上船（上岸）動畫，大家都站好了才跳出結算
  $('panel').classList.add('hidden'); $('hud').classList.add('hidden'); $('btnSnd').classList.add('hidden'); updateTouchUI();
  const t0 = RES.t0;
  setTimeout(() => { if (RES.on && RES.t0 === t0) { showScreen('scrResult'); RES.on = true; } }, late ? 0 : sceneSecs(res) * 1000);
  $('resList').innerHTML = res.map((r, i) =>
    `<li class="${r.out ? 'out' : ''}"><span>${r.out ? '✕' : i === 0 ? '👑' : i + 1 + '.'} <i style="background:${COLORS[r.ci]}"></i>${esc(r.name)}${r.off ? '（斷線）' : ''}${r.id === S.myId ? '（你）' : ''}</span>` +
    `<span>${r.out ? `沒上${r.log.seed < 0 ? '岸' : '船'} 0（離教練 ${r.dist} m，原本 ${fmt(r.score)}）` : fmt(r.final)}</span></li>`).join('');
  const mine = res.find(r => r.id === S.myId);
  renderDex(mine?.dex ?? []); renderLog(mine, res); showResultPage(0);
  $('btnAgain').classList.toggle('hidden', !isHost);
  if (isHost) $('resMsg').textContent = ''; else waitMsg('等房主開下一局');
  $('resRoom').classList.toggle('hidden', !code); $('resCode').textContent = code;   // 單機沒有房間
  showJoined();
}
