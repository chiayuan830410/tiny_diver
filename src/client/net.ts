// 連線（PeerJS／WebRTC）。房主的瀏覽器負責跑遊戲規則，其他人只送自己的操作、收畫面快照。
import { CURRENT, asLook, Look, MAX_PLAYERS, NAME_MAX, TICK_MS, NET_EVERY, PEER_PREFIX, COLORS, INPUT_MS, HB_MS, HB_MISS, INPUT_STALE_S, GONE_S, ASK_MS, NET_PROTO, PXM, PRED_EXTRA_MS, NET_BACKLOG, START_COUNT, HOST_GONE_MS, HOST_WAIT_MS, HOST_CHECK_MS, AWAKE_MAX_MS, SHILANG, BADAI, LAVENDER, NETCAGE } from '../rules.js';
import { clamp, r1 } from '../util.js';
import { Game, GEvent, Player, Result } from '../sim/types.js';
import { newGame, stepGame, randomWay } from '../sim/game.js';
import { results } from '../sim/dive.js';
import { letGo } from '../sim/touch.js';
import { setOff } from '../sim/follow.js';
import { canJoin, joinLate } from '../sim/late.js';
import { makeSnap, snapFor, snapDelta, newMemo } from '../sim/snapshot.js';
import { $, qs, myKey, myLook, lastRoom } from './dom.js';
import { S, applySnap, applyEvents } from './state.js';
import { view } from './view.js';
import { split, joiner } from './chunks.js';
import { getInput } from './input.js';
import { sfx } from './audio.js';
import { resumeWatch } from './hud.js';
import { RES } from './scenes.js';
import { showLobby, showCount, showResults, showJoined, showScreen, startRender, menuMsg, lobbyMsg, waitMsg, inMenu } from './ui.js';

declare const Peer: any;   // js/peerjs.min.js 用一般 <script> 載入
type Conn = any;

const BYE_MS = 300;   // 說完再見等幾毫秒才關連線，讓那句話送得出去
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
/** conns：房主這邊每個人的可靠通道；fasts：每個人的快通道（不保證送達，送快照和操作）；這兩個用連線的名字（conn.peer）找，重連一次就換一個。是哪個玩家記在 conn._id（S.roster、Game.divers 用的編號，斷線回來還是同一個）。keys：玩家 → 他裝置的編號，只有房主知道，不能傳給別人（會被拿去冒充）。conn、fast：加入的人自己的兩條 */
export const NET = { peer: null as any, isHost: false, solo: false, conns: new Map<string, Conn>(), fasts: new Map<string, Conn>(), keys: new Map<string, string>(), conn: null as Conn, fast: null as Conn, code: '' };
/** 連線診斷的計數（每秒結算一次，寫進 S.net） */
const STAT = { snaps: 0, bytes: 0, gap: 0, last: 0, sent: 0, tick: 0, skip: 0 };
/** 模擬爛網路（規格 1，測試用）：?lag=來回延遲毫秒 &jit=隨機多延遲毫秒 &loss=快通道掉包百分比 &skip=房主有百分之幾的快照當成積壓、跳過不送 */
const SIM = { lag: (+qs.get('lag')! || 0) / 2, jit: +qs.get('jit')! || 0, loss: (+qs.get('loss')! || 0) / 100, skip: (+qs.get('skip')! || 0) / 100 };
/** 把收訊息的函式包一層：延遲之後才處理；lossy（快通道）會隨機丟、不保證順序，可靠通道照順序 */
function shaped(fn: (m: any) => void, lossy: boolean): (m: any) => void {
  if (!SIM.lag && !SIM.jit && !SIM.loss) return fn;
  let last = 0;
  return (m: any): void => {
    if (lossy && Math.random() < SIM.loss) return;
    let at = performance.now() + SIM.lag + Math.random() * SIM.jit;
    if (!lossy) at = last = Math.max(at, last);
    setTimeout(() => fn(m), at - performance.now());
  };
}
/** 快通道開著就用快通道，不然退回可靠通道 */
const quick = (fast: Conn, safe: Conn): Conn => (fast?.open ? fast : safe);
const size = (m: unknown): number => JSON.stringify(m).length;
/** res：剛結束那一局的結算（下一支開始前，回來的人還看得到）；n：發到第幾個玩家編號 */
export const HOST = { g: null as Game | null, res: null as Result[] | null, n: 0, timer: 0, last: 0, cd: 0, tick: 0, evq: [] as GEvent[] };

function peerOpts(): Record<string, unknown> {
  const o: Record<string, unknown> = { debug: 1 }, ps = qs.get('ps');   // 自架配對伺服器：?ps=host:port
  if (ps) { const [h, p] = ps.split(':'); o.host = h; o.port = +(p || 443); o.path = '/'; o.secure = location.protocol === 'https:'; }
  return o;
}
const genCode = () => Array.from({ length: 4 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join('');
const cleanName = (s: unknown): string => String(s ?? '').trim().slice(0, NAME_MAX) || '潛水員';
const myName = () => cleanName($<HTMLInputElement>('inName').value);
const freeColor = () => { for (let i = 0; i < COLORS.length; i++) if (!S.roster.some(p => p.ci === i)) return i; return 0; };

export function closeNet(): void {
  clearInterval(HOST.timer); HOST.timer = 0; HOST.g = null; HOST.res = null; HOST.n = 0; S.on = false;
  clearTimeout(HOST.cd); HOST.cd = 0; S.cd = 0;
  try { NET.peer?.destroy(); } catch (e) { /* 已經關了 */ }
  NET.peer = null; NET.conn = null; NET.fast = null; NET.conns.clear(); NET.fasts.clear(); NET.keys.clear(); S.guest = false; S.hostGone = false; NET.isHost = false; NET.solo = false; NET.code = '';
}
/** 自己按「離開」。先跟房主說一聲，位子才不會一直替他留著 */
export function leaveRoom(): void {
  const { peer, conn } = NET;
  try { if (conn?.open) conn.send({ t: 'bye' }); } catch (e) { /* 已斷線 */ }
  NET.peer = null; closeNet();
  setTimeout(() => { try { peer?.destroy(); } catch (e) { /* 已經關了 */ } }, conn ? BYE_MS : 0);
}
/** 從可靠通道送給所有人；太大的切成幾段（PeerJS 一則訊息有上限） */
function broadcast(msg: unknown): void { const parts = split(msg); for (const c of NET.conns.values()) if (c.open) { try { for (const p of parts) c.send(p); } catch (e) { /* 斷線的下次心跳會清掉 */ } } }
function sendLobby(): void {
  for (const c of NET.conns.values()) if (c.open) c.send({ t: 'lobby', code: NET.code, players: S.roster, you: c._id, busy: !!HOST.g, res: RES.on });
  if (RES.on) showJoined(); else if (!S.on) showLobby(NET.code, true);
}

/* ---------- 房主 ---------- */
/** 房間裡多一個人 */
function addPlayer(name: string, key: string, look: Look, host = false): Player {
  const p: Player = { id: 'p' + ++HOST.n, name, ci: freeColor(), look, ...(host && { host }) };
  S.roster.push(p); NET.keys.set(p.id, key);
  return p;
}
function removePlayer(id: string): void { S.roster = S.roster.filter(p => p.id !== id); NET.keys.delete(id); }
const connOf = (id: string): Conn | undefined => [...NET.conns.values()].find(c => c._id === id);
/** 這個人斷線的話，位子要不要留著：倒數中、在這一局裡、在剛結束那一局的結算裡（規格 1「斷線處理」） */
const held = (id: string): boolean => !!HOST.cd || !!HOST.g?.divers.has(id) || !!HOST.res?.some(r => r.id === id);
/** 標成斷線了、回來了 */
function setAway(id: string, off: boolean): void {
  const p = S.roster.find(q => q.id === id), d = HOST.g?.divers.get(id);
  if (d) setOff(HOST.g!, d, off);
  if (!p || !!p.off === off) return;
  p.off = off; sendLobby();
}
/** 關掉一個人的兩條通道 */
function unplug(conn: Conn): void {
  const fast = NET.fasts.get(conn.peer);
  NET.conns.delete(conn.peer); NET.fasts.delete(conn.peer);   // 先拿掉再關：關的時候會再通知一次
  try { fast?.close(); conn.close(); } catch (e) { /* 已經關了 */ }
}
/** 某條連線沒了 */
function dropConn(conn: Conn): void {
  if (NET.conns.get(conn.peer) !== conn) return;   // 已經處理過，或他用新的連線回來了
  unplug(conn);
  if (held(conn._id) && !conn._bye) setAway(conn._id, true); else { removePlayer(conn._id); sendLobby(); }
}
/** 帶著這個編號的人原本就在房間裡、現在不在線上：回傳他。看起來還在線上的先問一聲，1 秒內有回應就不是他（同一台電腦開兩個分頁） */
async function whoCameBack(key: string): Promise<Player | undefined> {
  const same = () => S.roster.filter(p => p.id !== S.myId && NET.keys.get(p.id) === key), gone = () => same().find(p => p.off);
  if (!key) return undefined;   // 舊的網頁沒有送編號：認不出來，當成新的人
  if (!same().length || gone()) return gone();
  const asked = same().map(p => connOf(p.id)).filter(Boolean);
  for (const c of asked) { c._heard = false; try { c.send({ t: 'ask' }); } catch (e) { /* 已斷線 */ } }
  await new Promise(r => setTimeout(r, ASK_MS));
  return gone() ?? same().find(p => { const c = connOf(p.id); return !c || (asked.includes(c) && !c._heard); });
}
/** 有人按了加入 */
async function admit(conn: Conn, m: any): Promise<void> {
  if (conn._id || conn._asking) return;
  conn._asking = true;
  const no = (t: string): void => { conn.send({ t }); setTimeout(() => conn.close(), 500); };
  if ((m.v ?? 1) !== NET_PROTO) return no('ver');   // 沒寫的是加上版本之前的網頁，等於第 1 版
  const key = String(m.key ?? '').slice(0, 64), back = await whoCameBack(key);
  if (!conn.open) return;
  if (!back && S.roster.length >= MAX_PLAYERS) return no('full');
  const p = back ?? addPlayer(cleanName(m.name), key, asLook(m.look)), old = connOf(p.id);
  if (old) unplug(old);   // 舊的那條還沒發現斷了
  conn._id = p.id; NET.conns.set(conn.peer, conn);
  if (back) { setAway(p.id, false); setName(p.id, m.name); setLook(p.id, m.look); }
  if (!back && HOST.g && canJoin(HOST.g)) joinLate(HOST.g, p.id);   // 途中才來的新朋友：直接下水（規格 3「途中才來的人」）
  sendLobby();
  catchUp(conn);
}
/** 剛進來的人：斷線回來的接著看現在的畫面，途中才來的看自己下水。倒數中不用另外送，下一個數字就會帶他過去 */
function catchUp(conn: Conn): void {
  const d = HOST.g?.divers.get(conn._id);
  if (d) conn.send({ t: 'start', players: S.roster, ...(d.log.prof.length && { back: { t: d.log.t, max: d.log.maxY / PXM } }) });
  else if (HOST.res?.some(r => r.id === conn._id)) for (const p of split({ t: 'end', res: HOST.res, back: true })) conn.send(p);
}
/** 改名單上的名字。倒數中不改：那時的名單已經要拿去開局了；在海裡的人也不改，頭上的名字才會跟結算一樣 */
function setName(id: string, name: unknown): void {
  const p = S.roster.find(q => q.id === id);
  if (!p || HOST.cd || HOST.g?.divers.has(id)) return;
  p.name = cleanName(name);
  sendLobby();
}
/** 換造型。跟改名一樣，倒數中和在海裡的時候不換 */
function setLook(id: string, look: unknown): void {
  const p = S.roster.find(q => q.id === id);
  if (!p || HOST.cd || HOST.g?.divers.has(id)) return;
  p.look = asLook(look);
  sendLobby();
}
/** 在房間裡換自己的造型（這台裝置已經記住新的了） */
export function relook(): void {
  if (NET.isHost) setLook(S.myId, myLook());
  else if (NET.conn?.open) NET.conn.send({ t: 'look', look: myLook() });
}
/** 在房間裡改自己的名字（主選單那一格已經換成新名字了） */
export function rename(): void {
  if (NET.isHost) setName(S.myId, myName());
  else if (NET.conn?.open) NET.conn.send({ t: 'name', name: myName() });
}
/** 自己當房主，名單上先只有自己 */
function openRoom(): void { NET.isHost = true; S.roster = []; S.myId = addPlayer(myName(), myKey(), myLook(), true).id; }
export function hostRoom(tries = 0): void {
  closeNet(); openRoom();
  NET.code = genCode();
  menuMsg('建立房間中…');
  if (typeof Peer === 'undefined') { menuMsg('連線元件載入失敗'); return; }
  const peer = NET.peer = new Peer(PEER_PREFIX + NET.code, peerOpts());
  let opened = false;
  peer.on('open', () => {   // 斷線自動重連也會再觸發一次：開房只做第一次，之後人在哪個畫面就留在那裡（規格 1「跟配對伺服器斷線」）
    if (!opened) { opened = true; menuMsg(''); showLobby(NET.code, true); }
    else if (!S.on && !RES.on) showLobby(NET.code, true);   // 本來就在房間：把「連線異常」換回平常的字
  });
  peer.on('connection', (conn: Conn) => {
    const fast = conn.label === 'fast';
    if (fast) { NET.fasts.set(conn.peer, conn); conn.on('close', () => { if (NET.fasts.get(conn.peer) === conn) NET.fasts.delete(conn.peer); }); }
    conn.on('data', shaped((m: any) => {
      if (!m || typeof m !== 'object') return;
      const main = fast ? NET.conns.get(conn.peer) : conn;
      if (main) { main._quiet = 0; main._heard = true; if (!HOST.g) setAway(main._id, false); }   // 潛水中要收到操作才算回來（hostInput）
      if (m.t === 'pg') { if (main && m.vw > 0 && m.vh > 0) main._view = { w: +m.vw, h: +m.vh }; try { conn.send({ t: 'pg', c: m.c }); } catch (e) { /* 已斷線 */ } }   // 量延遲：原樣送回去；順便記下他的畫面大小
      else if (m.t === 'in') { if (main) hostInput(main, m); }
      else if (fast) return;   // 快通道只有上面兩種
      else if (m.t === 'hello') void admit(conn, m);
      else if (m.t === 'name') setName(conn._id, m.name);
      else if (m.t === 'look') setLook(conn._id, m.look);
      else if (m.t === 'bye') { conn._bye = true; dropConn(conn); }   // 自己按離開的：位子不用留
    }, fast));
    if (fast) return;
    conn.on('close', () => dropConn(conn)); conn.on('error', () => dropConn(conn));
  });
  peer.on('disconnected', () => { try { peer.reconnect(); } catch (e) { /* 重連失敗會再觸發 error */ } });
  peer.on('error', (err: any) => {
    if (err.type === 'unavailable-id' && !opened && tries < 5) return hostRoom(tries + 1);   // 只有剛開房時才換一個房間碼；已經開了的房間不能丟下
    if (!NET.code || !S.roster.length) return;
    if (inMenu()) { menuMsg(`無法建立房間（${err.type}）`); closeNet(); }
    else lobbyMsg(`配對伺服器連線異常（${err.type}）`);
  });
}
/** 收到某個人的操作。快通道不照順序：比已經收到的舊就不理 */
function hostInput(main: Conn, m: any): void {
  const d = HOST.g?.divers.get(main._id);
  if (!d || (m.q !== undefined && m.q <= (main._q ?? -1))) return;
  main._q = m.q; main._idle = 0; setAway(main._id, false);
  d.inp = { dx: clamp(+m.dx || 0, -1, 1), dy: clamp(+m.dy || 0, -1, 1), k: m.k ? 1 : 0 };
}
export function soloRoom(): void {
  closeNet(); openRoom(); NET.solo = true;
  startGame();   // 單機不倒數
}
/** 房主按「再潛一支」：大家從結算回到房間，可以改名、換造型，等房主按開始 */
export function backToRoom(): void {
  if (HOST.cd || HOST.g) return;
  HOST.res = null; RES.on = false;   // 收起結算；名單送出去時，加入的人看到房主不在結算了，也跟著回房間
  for (const p of S.roster.filter(q => q.off)) { const c = connOf(p.id); if (c) dropConn(c); else removePlayer(p.id); }   // 上一支斷線、到現在還沒回來的：空出位子
  sendLobby();
}
/** 房主按開始：大家的房間畫面一起倒數，數完才開始 */
export function hostStart(): void {
  if (HOST.cd || HOST.g) return;   // 已經在倒數或在玩了
  const count = (n: number): void => {
    if (n <= 0) { HOST.cd = 0; startGame(); return; }
    broadcast({ t: 'cd', n, players: S.roster });
    showCount(n, NET.code, true);
    HOST.cd = window.setTimeout(count, 1000, n - 1);
  };
  count(START_COUNT);
}
function startGame(): void {
  const want = new URLSearchParams(location.search).get('dive'), base = 1 + Math.floor(Math.random() * 90000);   // 網址加 ?dive=shore 或 ?dive=boat 可以指定（試玩用）；沒寫就照規格 3 的機率
  if (qs.get('drift') === '1') CURRENT.chance = 1;   // 網址加 drift=1：白天的船潛一定有海流（試玩用，規格 3）
  // ?dive=boat／shore／shilang 指定哪一種，後面加 night 是夜潛；shore 是原本的沙灘，shilang 是綠島石朗；boat 是原本的沙地和礁石，badai 是蘭嶼八代灣沈船，lavender 是澎湖東嶼坪，netcage 是小琉球箱網
  HOST.g = want && want.startsWith('shilang') ? newGame(S.roster, -SHILANG.seed - base, want.endsWith('night')) : want && want.startsWith('shore') ? newGame(S.roster, -base, want.endsWith('night')) : want && (want.startsWith('boat') || want.startsWith('badai') || want.startsWith('lavender') || want.startsWith('netcage')) ? newGame(S.roster, want.startsWith('netcage') ? NETCAGE.seed + base : want.startsWith('lavender') ? LAVENDER.seed + base : want.startsWith('badai') ? BADAI.seed + base : base, want.endsWith('night'), randomWay()) : newGame(S.roster); HOST.last = performance.now(); HOST.tick = 0; HOST.evq = [];
  for (const cn of NET.conns.values()) { cn._memo = newMemo(); cn._idle = 0; }
  for (const p of S.roster) if (p.off) setOff(HOST.g, HOST.g.divers.get(p.id)!, true);   // 倒數時斷線的人
  broadcast({ t: 'start', players: S.roster });
  startRender(); if (!NET.solo) sfx.go();
  applySnap(snapFor(HOST.g, makeSnap(HOST.g), S.myId));
  clearInterval(HOST.timer);
  HOST.timer = window.setInterval(hostTick, TICK_MS);
}
function hostTick(): void {
  const g = HOST.g;
  if (!g) return;
  const now = performance.now(), dt = Math.min((now - HOST.last) / 1000, 0.1);
  HOST.last = now;
  const me = g.divers.get(S.myId);
  if (me) me.inp = getInput();
  for (const cn of NET.conns.values()) {   // 好一陣子沒收到操作的人：先當作放開了，不要照最後按的方向一直游；再久就算斷線
    const d = g.divers.get(cn._id);
    if (!d || (cn._idle = (cn._idle ?? 0) + dt) <= INPUT_STALE_S) continue;
    letGo(d);
    if (cn._idle > GONE_S) setAway(cn._id, true);
  }
  stepGame(g, dt);
  STAT.tick = Math.max(STAT.tick, performance.now() - now);
  const base = makeSnap(g);
  HOST.evq.push(...base.ev);
  applySnap(snapFor(g, base, S.myId));                       // 房主自己每一拍都更新（每秒 30 次）
  if (++HOST.tick % NET_EVERY === 0 || g.over) {          // 其他人每秒 15 次，事件累積起來一起送
    if (HOST.evq.length) { broadcast({ t: 'e', ev: HOST.evq }); HOST.evq = []; }   // 事件不能掉：走可靠通道
    for (const [id, cn] of NET.conns) if (cn.open) {
      if (!g.over && ((quick(NET.fasts.get(id), cn).dataChannel?.bufferedAmount ?? 0) > NET_BACKLOG || Math.random() < SIM.skip)) { STAT.skip++; continue; }   // 上一批還沒送完：這次不送，不往後面排（規格 1「積壓就不送」）
      const snap = snapDelta(g, base, cn._id, cn._memo ??= newMemo(), cn._view);
      STAT.sent += size(snap);
      try { const parts = split(snap); if (parts.length > 1) for (const p of parts) cn.send(p); else quick(NET.fasts.get(id), cn).send(snap); } catch (e) { /* 斷線的下次心跳會清掉 */ }   // 大到要分段的走可靠通道
    }
  }
  if (g.over) {
    clearInterval(HOST.timer); HOST.timer = 0;
    const res = results(g, S.roster);
    HOST.g = null; HOST.res = res;
    broadcast({ t: 'end', res }); showResults(res, true, NET.code);
    if (!NET.solo) sendLobby();   // 玩到一半進來等的人，換成「大家在看結算」
  }
}

/* ---------- 加入別人的房間 ---------- */
export function joinRoom(code: string): void {
  closeNet(); NET.code = code;
  menuMsg('連線中…');
  if (typeof Peer === 'undefined') { menuMsg('連線元件載入失敗'); return; }
  const peer = NET.peer = new Peer(peerOpts());
  let ok = false, quiet = 0, looked = performance.now();   // quiet：幾毫秒沒聽到房主
  /** 房主不見了、回來了 */
  const setGone = (gone: boolean): void => { if (S.hostGone !== gone) { S.hostGone = gone; waitMsg(); } };
  const fail = (txt: string) => { if (NET.peer !== peer) return; closeNet(); showScreen('scrMenu'); menuMsg(txt); };
  const timeout = setTimeout(() => { if (!ok) fail('連不上房間，請確認房間碼，或換個網路再試'); }, 15000);
  const watch = setInterval(() => {   // 房主當掉、沒網路時不會有斷線通知，要自己看（規格 1「房主突然不見」）
    if (NET.peer !== peer) return clearInterval(watch);
    const now = performance.now();
    quiet += Math.min(now - looked, AWAKE_MAX_MS); looked = now;
    if (!ok || quiet < HOST_GONE_MS) return;
    setGone(true);
    if (quiet >= HOST_GONE_MS + HOST_WAIT_MS && (S.on || S.cd > 0)) fail('與房主的連線中斷，再按一次「加入」可以回到同一局');
  }, HOST_CHECK_MS);
  peer.once('open', () => {   // 只有第一次：斷線自動重連再來一次的話，會跟房主多開一組連線（規格 1「跟配對伺服器斷線」）
    S.guest = true;
    const conn = NET.conn = peer.connect(PEER_PREFIX + code, { reliable: true, serialization: 'json' });
    conn.on('open', () => {
      conn.send({ t: 'hello', v: NET_PROTO, key: myKey(), name: myName(), look: myLook() });
      const fast = NET.fast = peer.connect(PEER_PREFIX + code, { label: 'fast', reliable: false, serialization: 'json' });   // 快通道：快照和操作
      fast.on('data', shaped(onData, true));
    });
    const whole = joiner();
    const onData = (m: any): void => {
      if (NET.peer !== peer) return;   // 已經按了離開，最後幾則不用理
      quiet = 0; setGone(false);
      m = whole(m);   // 分段的訊息：收齊才處理
      if (!m || typeof m !== 'object') return;
      if (m.t === 'lobby') {
        ok = true; clearTimeout(timeout); lastRoom(m.code); S.roster = m.players; S.myId = m.you; NET.code = m.code;
        if (RES.on && m.res) showJoined();
        else if (!S.on) { showLobby(NET.code, false); waitMsg(m.busy ? '這一局快結束了，下一支一起潛' : m.res ? '大家在看結算，等房主開下一局' : '等房主開始'); }
      }
      else if (m.t === 'cd') { S.roster = m.players; showCount(m.n, NET.code, false); }
      else if (m.t === 'start') { S.roster = m.players; startRender(); if (m.back) resumeWatch(m.back.t, m.back.max); else sfx.go(); }   // back：斷線回來的，接回原本的潛水員
      else if (m.t === 's') {
        const now = performance.now();
        STAT.snaps++; STAT.bytes += size(m); if (STAT.last) STAT.gap = Math.max(STAT.gap, now - STAT.last); STAT.last = now;
        if (S.on) applySnap(m);
      }
      else if (m.t === 'e') { if (S.on) applyEvents(m.ev); }
      else if (m.t === 'pg') { const rtt = performance.now() - m.c; S.net.rtt = S.net.rtt ? S.net.rtt * 0.8 + rtt * 0.2 : rtt; S.lagMs = S.net.rtt + PRED_EXTRA_MS; }
      else if (m.t === 'end') { if (S.on || m.back) showResults(m.res, false, NET.code, m.back); }
      else if (m.t === 'ask') conn.send({ t: 'here' });
      else if (m.t === 'full') { clearTimeout(timeout); fail('房間滿了'); }
      else if (m.t === 'ver') { clearTimeout(timeout); fail('你和房主的遊戲版本不同，兩邊都重新整理網頁再試一次'); }
    };
    conn.on('data', shaped(onData, false));
    conn.on('close', () => fail('與房主的連線中斷'));
  });
  peer.on('disconnected', () => { try { peer.reconnect(); } catch (e) { /* 重連失敗會再觸發 error */ } });
  peer.on('error', (err: any) => {
    if (err.type === 'peer-unavailable') { clearTimeout(timeout); fail('找不到這個房間'); }
    else if (!ok) { clearTimeout(timeout); fail(`連線失敗（${err.type}）`); }
  });
}

/** 這條連線實際走哪條路：直連，還是經過中繼伺服器（TURN）；順便讀線路本身的來回時間（毫秒）。讀不到回傳 undefined */
async function routeOf(conn: Conn): Promise<{ route: string; wire: number } | undefined> {
  const stats = await conn?.peerConnection?.getStats?.();
  if (!stats) return undefined;
  let pair: any; const by = new Map<string, any>();
  stats.forEach((r: any) => { by.set(r.id, r); });
  stats.forEach((r: any) => { if (r.type === 'transport' && r.selectedCandidatePairId) pair = by.get(r.selectedCandidatePairId); });
  if (!pair) stats.forEach((r: any) => { if (r.type === 'candidate-pair' && r.nominated && r.state === 'succeeded') pair = r; });
  if (!pair) return undefined;
  const mine = by.get(pair.localCandidateId), theirs = by.get(pair.remoteCandidateId), relay = mine?.candidateType === 'relay' ? mine : theirs?.candidateType === 'relay' ? theirs : undefined;
  const server = String(relay?.url ?? relay?.address ?? '').replace(/^turns?:/, '').replace(/[:?].*$/, '');
  return { route: relay ? `中繼${server ? ' ' + server : ''}` : '直連', wire: (pair.currentRoundTripTime ?? 0) * 1000 };
}
/** 定時工作：送出自己的操作、量延遲、心跳、清掉斷線的人、結算連線診斷 */
export function initNet(): void {
  let q = 0;
  setInterval(() => {   // 把自己的操作送給房主（有編號，房主不理舊的）
    if (S.on && S.guest && NET.conn?.open) { const i = getInput(); try { quick(NET.fast, NET.conn).send({ t: 'in', q: q++, dx: r1(i.dx), dy: r1(i.dy), k: i.k }); } catch (e) { /* 已斷線 */ } }
  }, INPUT_MS);
  setInterval(() => {   // 每秒：量一次來回時間（順便回報畫面大小），結算這一秒的統計
    if (S.guest && NET.conn?.open) { try { quick(NET.fast, NET.conn).send({ t: 'pg', c: performance.now(), vw: view.W, vh: view.H }); } catch (e) { /* 已斷線 */ } }
    const n = S.net, guests = Math.max(NET.conns.size, 1);
    n.fps = n.frames; n.frames = 0;
    n.skip = STAT.skip;
    n.hz = STAT.snaps; n.gap = STAT.gap; n.fast = !!NET.fast?.open; n.n = NET.conns.size; n.tick = STAT.tick;
    n.kb = (NET.isHost ? STAT.sent / guests : STAT.bytes) / 1024;
    n.buf = NET.isHost ? Math.max(0, ...[...NET.conns.values(), ...NET.fasts.values()].map(c => c.dataChannel?.bufferedAmount ?? 0)) / 1024 : 0;
    STAT.snaps = STAT.bytes = STAT.gap = STAT.sent = STAT.tick = STAT.skip = 0;
  }, 1000);
  setInterval(() => {   // 每 2 秒看一次線路走哪條路
    const c = S.guest ? quick(NET.fast, NET.conn) : quick([...NET.fasts.values()][0], [...NET.conns.values()][0]);
    routeOf(c).then(r => { if (r) { S.net.route = r.route; S.net.wire = r.wire; } }).catch(() => { /* 讀不到就不顯示 */ });
  }, 2000);
  setInterval(() => {   // 心跳：定時報到，房主把 8 秒沒消息的人移除（例如直接關掉分頁）。數次數，不看時鐘差多少：房主自己停住的時候誰的消息都收不到，醒來不能算在別人頭上
    if (!NET.isHost && NET.conn?.open) { try { NET.conn.send({ t: 'hb' }); } catch (e) { /* 已斷線 */ } }
    if (NET.isHost) for (const c of [...NET.conns.values()]) if ((c._quiet = (c._quiet ?? 0) + 1) > HB_MISS) { if (held(c._id)) setAway(c._id, true); else dropConn(c); }   // 位子留著的不關連線：他醒來就直接接回來
  }, HB_MS);
  addEventListener('pagehide', () => { try { NET.peer?.destroy(); } catch (e) { /* 已經關了 */ } });
}
