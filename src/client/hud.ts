// 畫面上的資訊：分數、殘壓、離教練多遠、上方的提示橫幅。
import { AIR_START, AIR_MID, BOTTOM_T, WARN_AIR, RING_M, RING_FINE, BOARD_M, STOP_T, PXM, COLORS } from '../rules.js';
import { fmt, hash } from '../util.js';
import { LITTER, ASCENT_MAX, TIME_SCALE, SHORE_TURN_AIR, SHORE_GO_T, SHORE_BACK_T, AIR_END } from '../rules.js';
import { PH } from '../sim/types.js';
import { isBadai, isLavender, isNetCage, isShilang } from '../terrain.js';
import { coachDist } from '../sim/coach.js';
import { $, esc } from './dom.js';
import { S, ViewDiver, ViewGear } from './state.js';
import { HOST_GONE_TXT } from './ui.js';
import { view } from './view.js';
import { digits, drawCase } from './watch.js';

let last = 0;
const DC = { ph: -99, t0: 0, max: 0, y: 0, at: 0, rate: 0 };   // 潛水儀表板自己記的：入水時間、最大深度、上一次的深度（算升降速度）

/** 斷線回來的人：儀表板接著原本的潛水時間（秒）和最大深度（公尺），不從 0 算起 */
export function resumeWatch(t: number, max: number): void { DC.ph = PH.ENTRY; DC.t0 = t ? performance.now() - t * 1000 : 0; DC.max = max; DC.rate = 0; }

/** 岸潛回程：自己還在教練的外海那一側、超過 3 公尺 */
function pastCoach(): boolean { const me = S.divers.get(S.myId); return !!me && S.seed < 0 && S.ph === PH.DEPLOY && me.rx - S.coach.rx > RING_M * PXM; }

function bannerText(now: number): [string, boolean] {
  const me = S.divers.get(S.myId), calling = S.gw > 0 || S.ga > 0, fine = `圈外每秒罰 ${fmt(RING_FINE)}`;
  if (S.hostGone) return [HOST_GONE_TXT, true];
  if (now - S.caughtAt < 1500) return [`被教練抓到！罰 ${fmt(S.caughtAmt)}`, true];
  if (now - S.hurtAt < 1500) return [S.hurtMsg, true];
  if (me && me.state === 3) return ['教練用水推帶你回隊伍（這段不能操作）', false];
  const net = me && S.nets.get(me.id);
  if (net) return [`被漁網纏住了！還要 ${Math.ceil((1 - net.done) * LITTER.net.free / (1 + net.help))} 秒，` + (net.help ? `${net.help} 個潛伴在幫忙` : '潛伴靠過來會更快'), true];
  const shore = S.seed < 0;
  const nt = S.night ? '夜潛・' : '', from = isShilang(S.seed) ? '木棧道' : '沙灘';
  if (me?.late) return [me.state === 2 ? (shore ? `從${from}走進水裡，去跟教練會合` : '跨步入水，去跟教練會合') : '游去跟教練會合（這段不能操作）', false];
  if (S.ph === PH.ENTRY && gearLines().length) return [turns(gearLines(), now), false];
  if (S.ph === PH.ENTRY) return shore ? [`${nt}岸潛${isShilang(S.seed) ? '・綠島石朗' : ''}：從${from}走進水裡`, false] : [me && me.state === 2 ? `${nt}船潛${isNetCage(S.seed) ? '・小琉球箱網' : isLavender(S.seed) ? '・澎湖東嶼坪' : isBadai(S.seed) ? '・蘭嶼八代灣沈船' : ''}：跨步入水` : '跟著教練下潛到海底', false];
  const say = situation(me, calling, fine, now);
  if (!S.fog) return say ?? [turns(gearLines(), now), false];
  const foggy = S.fog.clear > 0 ? '面鏡排水中，先不要動，也不能摸' : '面鏡進水了，停著不動幾秒把水排掉', txt = turns([foggy, ...(say ? [say[0]] : gearLines())], now - S.fog.at);   // 從進水那一刻開始輪：先看到這一句
  return [txt, !!say && txt === say[0] && say[1]];
}
/** 輪流顯示的幾句，每一句 3 秒 */
const turns = (lines: string[], t: number): string => lines[Math.floor(t / 3000) % lines.length] ?? '';
/** 現在教練、潛水流程要說的話（第二個是要不要紅色）；沒有就是 null */
function situation(me: ViewDiver | undefined, calling: boolean, fine: string, now: number): [string, boolean] | null {
  const shore = S.seed < 0;
  if (me && me.dpv > 0 && S.ph === PH.BOTTOM && !calling) return [`水推中，還有 ${me.dpv} 秒`, false];
  if (S.gw > 0) return [`教練搖鈴了！${Math.ceil(S.gw)} 秒後集合，回到圈圈內`, false];
  if (S.ga > 0) return [`集合中，還有 ${Math.ceil(S.ga)} 秒，${fine}`, true];
  if (S.coach.st === 2) return ['教練回頭了！', true];
  if (S.ph === PH.BOTTOM && S.air <= WARN_AIR) return [`快 ${AIR_MID} bar 了，回教練 ${RING_M} 公尺內`, false];
  if (shore && now - S.turnAt < 5000) return ['130 bar，回頭！跟著教練游回岸邊', true];
  if (shore && S.ph === PH.DEPLOY && pastCoach()) return ['130 bar 回程了！你游過頭了，回頭跟著教練', true];
  if (shore && S.ph === PH.DEPLOY) return ['回程：跟著教練慢慢游回岸邊', false];
  if (shore && S.ph === PH.ASCEND) return [`游回岸邊，${fine}`, false];
  if (shore && S.ph === PH.BOAT) return [`到岸邊了，${Math.ceil(S.sl)} 秒後上岸，要在教練 ${BOARD_M} 公尺內`, false];
  if (S.ph === PH.DEPLOY) return [(S.dp < 1 ? '教練在打浮力袋' : '跟著上升到 5 米') + `，${fine}`, false];
  if (S.ph === PH.STOP) { const rs = Math.round(S.sl * 180 / STOP_T); return [`安全停留 ${Math.floor(rs / 60)}:${String(rs % 60).padStart(2, '0')}，教練在灑飼料，${fine}`, false]; }
  if (S.ph === PH.ASCEND) return [`上升到水面，${fine}`, false];
  if (S.ph === PH.BOAT) return [`船 ${Math.ceil(S.sl)} 秒後到，上船時要在教練 ${BOARD_M} 公尺內`, false];
  return null;
}

/** 裝備掉了的提示：掉的人、撿到的人、其他人各看到一句（規格 3a）。還在船上的不寫。蛙鞋和配重帶都掉了就兩句輪流；
 *  同一個人兩樣都掉、配重帶還沒人撿、也沒有水推：少一隻蛙鞋踢不贏浮力，叫他往下游是做不到的事，所以換成請他等潛伴 */
function gearLines(): string[] {
  return [...netLines(), ...lostLines()];
}
/** 潛伴被漁網纏住：在旁邊的人看到自己正在幫，其他人看到去幫他（規格 9「廢棄漁網」） */
function netLines(): string[] {
  const me = S.divers.get(S.myId);
  if (!me || me.state !== 0) return [];
  return [...S.nets.keys()].map(id => S.divers.get(id)).filter(d => !!d).map(d => { const name = S.roster.find(p => p.id === d.id)?.name ?? '潛伴'; return Math.hypot(d.x - me.x, d.y - me.y) <= LITTER.net.near ? `正在幫${name}解開漁網` : `${name}被漁網纏住了，游到他旁邊幫他解開`; });
}
function lostLines(): string[] {
  const me = S.divers.get(S.myId);
  if (me && me.state !== 2 && me.dpv <= 0 && S.belt?.owner === S.myId && !S.belt.by && S.fin?.owner === S.myId)
    return ['蛙鞋和配重帶都掉了，游不下去，等潛伴把配重帶撿來', gearLine(S.fin.by ? S.fin : null, '蛙鞋', '')].filter(Boolean);
  return [gearLine(S.belt, '配重帶', '你的配重帶掉了，會一直往上浮，用力往下游，摸到它就能繫回來'), gearLine(S.fin, '蛙鞋', '你的一隻蛙鞋掉了，游得很慢，往下游，摸到它就能穿回來')].filter(Boolean);
}
function gearLine(f: ViewGear | null, what: string, mine: string): string {
  const me = S.divers.get(S.myId), name = (id: string): string => S.roster.find(p => p.id === id)?.name ?? '潛伴';
  if (!f || !me || me.state === 2) return '';
  if (f.owner === S.myId) return f.by ? `${name(f.by)}撿到你的${what}了，游過去會合` : mine;
  if (f.by === S.myId) return `拿著${name(f.owner)}的${what}，游到他旁邊就會交給他`;
  return f.by ? '' : `${name(f.owner)}的${what}掉了，下去摸起來還給他`;
}

export function updateHud(now: number): void {
  if (now - last < 120) return;
  last = now;
  const c = S.coach, t = now / 1000, warn = S.ph === PH.BOTTOM && S.air <= WARN_AIR;
  const list = [...S.divers.values()].sort((a, b) => b.score - a.score);
  $('scores').innerHTML = list.map(d => {
    const p = S.roster.find(q => q.id === d.id) ?? { name: '?', ci: 0 };
    return `<div class="${d.id === S.myId ? 'me' : ''}"><i style="background:${COLORS[p.ci]}"></i><span class="nm">${esc(p.name)} </span>${fmt(d.score)}</div>`;
  }).join('');
  $('hud').classList.toggle('solo', list.length < 2);   // 手機上只有自己時不顯示排名：自己的分數資訊列已經有了
  ($('airbar').firstElementChild as HTMLElement).style.width = S.air / AIR_START * 100 + '%';
  $('airbar').classList.toggle('low', S.air <= WARN_AIR);
  $('airtxt').textContent = `殘壓 ${Math.ceil(S.air)} bar`;
  const me = S.divers.get(S.myId), dm = me ? coachDist({ x: c.rx, y: c.ry }, { x: me.rx, y: me.ry }) / PXM : 0;
  const sx = c.rx - view.camX, sy = c.ry - view.camY - view.lift, visible = sx >= 0 && sx <= view.W && sy >= 0 && sy <= view.H;
  const need = S.ph === PH.BOAT ? BOARD_M : warn || S.ph >= (S.seed < 0 ? PH.STOP : PH.DEPLOY) || S.ga > 0 || S.gw > 0 ? RING_M : 1e9;
  $('dist').textContent = `離教練 ${dm.toFixed(dm < 100 ? 1 : 0)} m`;   // 教練不在畫面裡也顯示（字是紅的）
  $('dist').style.color = !visible || dm > need ? '#ff6b6b' : '#fff';
  $('barDist').textContent = $('dist').textContent; $('barDist').style.color = $('dist').style.color;   // 手機的資訊列也顯示，文字和變紅的時機跟電腦版一樣
  // 手機的資訊列：分數、殘壓、深度、剩餘時間、離教練幾公尺
  const mine = S.roster.find(q => q.id === S.myId), shoreT = S.seed < 0;
  const left = Math.max(0, Math.round(!shoreT ? (S.air - AIR_MID) / (AIR_START - AIR_MID) * BOTTOM_T : S.ph === PH.BOTTOM ? (S.air - SHORE_TURN_AIR) / (AIR_START - SHORE_TURN_AIR) * SHORE_GO_T : (S.air - AIR_END) / (SHORE_TURN_AIR - AIR_END) * SHORE_BACK_T));
  $('barScore').innerHTML = `<i style="background:${COLORS[mine?.ci ?? 0]}"></i>${fmt(me?.score ?? 0)}`;
  ($('barAir').firstElementChild!.firstElementChild as HTMLElement).style.width = S.air / AIR_START * 100 + '%';
  $('barAir').classList.toggle('low', S.air <= WARN_AIR);
  $('barAirN').textContent = String(Math.ceil(S.air));
  $('barDepth').textContent = (Math.max(0, me?.ry ?? 0) / PXM).toFixed(1) + ' m';
  $('barTime').textContent = S.ph === PH.BOTTOM ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : '';
  // 潛水儀表板（左下角）
  if (S.ph === PH.ENTRY && DC.ph !== PH.ENTRY) { DC.t0 = 0; DC.max = 0; DC.rate = 0; }
  DC.ph = S.ph;
  const dep = Math.max(0, me?.ry ?? 0) / PXM, inWater = !!me && me.state !== 2;
  if (inWater && !DC.t0) DC.t0 = now;
  if (inWater) DC.max = Math.max(DC.max, dep);
  if (DC.at) DC.rate += ((DC.y - dep) / Math.max(0.05, (now - DC.at) / 1000) - DC.rate) * 0.4;   // 正的是上升（公尺／秒），稍微平滑
  DC.y = dep; DC.at = now;
  const el = DC.t0 ? Math.floor((now - DC.t0) / 1000) : 0, mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const tTop = 27 + hash((S.seed * 101 + 7) | 0) * 2, tDrop = 2 + hash((S.seed * 211 + 3) | 0) * 2, shoreDive = S.seed < 0;
  digits($('dcDepth'), dep.toFixed(1), 38); digits($('dcTime'), mmss(el), 11); digits($('dcMax'), DC.max.toFixed(1), 11);
  digits($('dcTemp'), (tTop - tDrop * Math.min(1, dep / 30)).toFixed(1), 11);
  digits($('dcAir'), String(Math.ceil(S.air)), 11); ($('dcAirBar') as HTMLElement).style.width = S.air / AIR_START * 100 + '%';
  $('dc').classList.toggle('low', S.air <= WARN_AIR);
  $('dcLeft').textContent = S.ph === PH.BOTTOM ? `${shoreDive ? '回頭' : '到100bar'} ${mmss(left)}` : shoreDive && S.ph === PH.DEPLOY ? `到岸 ${mmss(left)}` : '';
  const mpm = DC.rate * 60 / TIME_SCALE, fast = mpm > ASCENT_MAX, rt = $('dcRate');   // 公尺／分鐘（遊戲 1 秒 = 真實 12 秒，跟安全停留的換算一樣）
  rt.textContent = !inWater ? '' : fast ? `▲ ${Math.round(mpm)} m/分 太快` : mpm > 1 ? `▲ ${Math.round(mpm)} m/分` : mpm < -1 ? `▼ ${Math.round(-mpm)} m/分` : '— 持平';
  $('dc').classList.toggle('fast', inWater && fast);
  const rs = Math.round(S.sl * 180 / STOP_T);
  $('dcStat').textContent = (shoreDive ? '岸潛' : '船潛') + (S.night ? '・夜' : '') + '｜' + (S.ph === PH.ENTRY ? '入水' : S.ph === PH.BOTTOM ? (shoreDive ? '下潛' : '海底') : S.ph === PH.DEPLOY ? (shoreDive ? '回程' : '準備上升') : S.ph === PH.STOP ? `安全停留 5m ${mmss(rs)}` : S.ph === PH.ASCEND ? '上升' : shoreDive ? '岸邊集合' : '水面');
  const [msg, red] = bannerText(now), b = $('banner');
  b.textContent = msg; b.classList.toggle('hidden', !msg); b.classList.toggle('red', red);
  $('flash').style.opacity = (warn || (now - S.turnAt < 1500) || pastCoach() || (S.ph === PH.BOAT && S.sl <= 4)) && Math.floor(t * 2) % 2 ? '0.8' : '0';
}

/** 右下角的版本浮水印（除錯用）：網頁載入的版本，和這個程式檔自己的版本；不一樣就兩個都顯示、變紅 */
export function showVersion(): void {
  const el = document.getElementById('ver'); if (!el) return;
  const page = (document.querySelector('script[src*="main.js"]') as HTMLScriptElement | null)?.src.match(/[?&]v=([\w.]+)/)?.[1] ?? '?';
  const mod = new URL(import.meta.url).searchParams.get('v') ?? '?';
  el.textContent = page === mod ? 'v' + page : `v${page}（程式檔 v${mod}）`;
  el.classList.toggle('bad', page !== mod);
}
showVersion();
drawCase($('dcCase') as HTMLCanvasElement);

/** 連線診斷（規格 1）：連線時左下角一行小字；單機不顯示 */
export function updateNetHud(solo: boolean, host: boolean): void {
  const el = $('net'), n = S.net;
  if (solo) { el.textContent = ''; return; }
  const route = n.route ? `｜${n.route}（線路 ${n.wire.toFixed(0)} ms）` : '';
  el.textContent = host
    ? `房主｜畫面 ${n.fps} fps｜${n.n} 人｜每人 ${n.kb.toFixed(1)} KB/s｜積壓 ${n.buf.toFixed(0)} KB｜略過 ${n.skip}/s｜算一拍最久 ${n.tick.toFixed(1)} ms${route}`
    : `畫面 ${n.fps} fps｜延遲 ${n.rtt.toFixed(0)} ms｜快照 ${n.hz}/s｜最長間隔 ${n.gap.toFixed(0)} ms｜掉 ${n.lost} 晚到 ${n.late}｜${n.kb.toFixed(1)} KB/s｜${n.fast ? '快通道' : '可靠通道'}${route}`;
}
