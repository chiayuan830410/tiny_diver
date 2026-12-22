// 連線（PeerJS／WebRTC）。房主的瀏覽器負責跑遊戲規則，其他人只送自己的操作、收畫面快照。
import { MAX_PLAYERS, TICK_MS, NET_EVERY, PEER_PREFIX, COLORS } from '../rules.js';
import { clamp, r1 } from '../util.js';
import { Game, GEvent } from '../sim/types.js';
import { newGame, stepGame } from '../sim/game.js';
import { results } from '../sim/dive.js';
import { makeSnap, snapFor } from '../sim/snapshot.js';
import { $, qs } from './dom.js';
import { S, applySnap } from './state.js';
import { getInput } from './input.js';
import { showLobby, showResults, showScreen, startRender, menuMsg, lobbyMsg, inMenu } from './ui.js';

declare const Peer: any;   // js/peerjs.min.js 用一般 <script> 載入
type Conn = any;

const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const NET = { peer: null as any, isHost: false, solo: false, conns: new Map<string, Conn>(), conn: null as Conn, code: '' };
export const HOST = { g: null as Game | null, timer: 0, last: 0, tick: 0, evq: [] as GEvent[] };

function peerOpts(): Record<string, unknown> {
  const o: Record<string, unknown> = { debug: 1 }, ps = qs.get('ps');   // 自架配對伺服器：?ps=host:port
  if (ps) { const [h, p] = ps.split(':'); o.host = h; o.port = +(p || 443); o.path = '/'; o.secure = location.protocol === 'https:'; }
  return o;
}
const genCode = () => Array.from({ length: 4 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join('');
const myName = () => ($<HTMLInputElement>('inName').value.trim() || '潛水員').slice(0, 8);
const freeColor = () => { for (let i = 0; i < COLORS.length; i++) if (!S.roster.some(p => p.ci === i)) return i; return 0; };

export function closeNet(): void {
  clearInterval(HOST.timer); HOST.timer = 0; HOST.g = null; S.on = false;
  try { NET.peer?.destroy(); } catch (e) { /* 已經關了 */ }
  NET.peer = null; NET.conn = null; NET.conns.clear(); NET.isHost = false; NET.solo = false; NET.code = '';
}
function broadcast(msg: unknown): void { for (const c of NET.conns.values()) if (c.open) { try { c.send(msg); } catch (e) { /* 斷線的下次心跳會清掉 */ } } }
function sendLobby(): void {
  for (const [id, c] of NET.conns) if (c.open) c.send({ t: 'lobby', code: NET.code, players: S.roster, you: id, busy: !!HOST.g });
  if (!S.on) showLobby(NET.code, true);
}

/* ---------- 房主 ---------- */
export function hostRoom(tries = 0): void {
  closeNet(); NET.isHost = true; S.myId = 'H';
  S.roster = [{ id: 'H', name: myName(), ci: 0 }];
  NET.code = genCode();
  menuMsg('建立房間中…');
  if (typeof Peer === 'undefined') { menuMsg('連線元件載入失敗'); return; }
  const peer = NET.peer = new Peer(PEER_PREFIX + NET.code, peerOpts());
  peer.on('open', () => { menuMsg(''); showLobby(NET.code, true); });
  peer.on('connection', (conn: Conn) => {
    conn.on('data', (m: any) => {
      if (!m || typeof m !== 'object') return;
      conn._seen = performance.now();
      if (m.t === 'hello') {
        if (NET.conns.has(conn.peer)) return;
        if (S.roster.length >= MAX_PLAYERS) { conn.send({ t: 'full' }); setTimeout(() => conn.close(), 500); return; }
        NET.conns.set(conn.peer, conn);
        S.roster.push({ id: conn.peer, name: String(m.name || '潛水員').slice(0, 8), ci: freeColor() });
        sendLobby();
      } else if (m.t === 'in' && HOST.g) {
        const d = HOST.g.divers.get(conn.peer);
        if (d) d.inp = { dx: clamp(+m.dx || 0, -1, 1), dy: clamp(+m.dy || 0, -1, 1), k: m.k ? 1 : 0 };
      }
    });
    const drop = () => {
      if (!NET.conns.has(conn.peer)) return;
      NET.conns.delete(conn.peer); S.roster = S.roster.filter(p => p.id !== conn.peer);
      HOST.g?.divers.delete(conn.peer);
      sendLobby();
    };
    conn._drop = drop; conn.on('close', drop); conn.on('error', drop);
  });
  peer.on('disconnected', () => { try { peer.reconnect(); } catch (e) { /* 重連失敗會再觸發 error */ } });
  peer.on('error', (err: any) => {
    if (err.type === 'unavailable-id' && tries < 5) return hostRoom(tries + 1);
    if (!NET.code || !S.roster.length) return;
    if (inMenu()) { menuMsg(`無法建立房間（${err.type}）`); closeNet(); }
    else lobbyMsg(`配對伺服器連線異常（${err.type}）`);
  });
}
export function soloRoom(): void {
  closeNet(); NET.isHost = true; NET.solo = true; S.myId = 'H';
  S.roster = [{ id: 'H', name: myName(), ci: 0 }];
  hostStart();
}
export function hostStart(): void {
  const want = new URLSearchParams(location.search).get('dive'), base = 1 + Math.floor(Math.random() * 90000);   // 網址加 ?dive=shore 或 ?dive=boat 可以指定（試玩用）；沒寫就照規格 3 的機率
  // ?dive=boat／shore／boatnight／shorenight 指定哪一種；只寫 boat 或 shore 的是白天
  HOST.g = want && want.startsWith('shore') ? newGame(S.roster, -base, want.endsWith('night')) : want && want.startsWith('boat') ? newGame(S.roster, base, want.endsWith('night')) : newGame(S.roster); HOST.last = performance.now(); HOST.tick = 0; HOST.evq = [];
  broadcast({ t: 'start', players: S.roster });
  startRender();
  applySnap(snapFor(HOST.g, makeSnap(HOST.g), 'H'));
  clearInterval(HOST.timer);
  HOST.timer = window.setInterval(hostTick, TICK_MS);
}
function hostTick(): void {
  const g = HOST.g;
  if (!g) return;
  const now = performance.now(), dt = Math.min((now - HOST.last) / 1000, 0.1);
  HOST.last = now;
  const me = g.divers.get('H');
  if (me) me.inp = getInput();
  stepGame(g, dt);
  const base = makeSnap(g);
  HOST.evq.push(...base.ev);
  applySnap(snapFor(g, base, 'H'));                       // 房主自己每一拍都更新（每秒 30 次）
  if (++HOST.tick % NET_EVERY === 0 || g.over) {          // 其他人每秒 15 次，事件累積起來一起送
    base.ev = HOST.evq; HOST.evq = [];
    for (const [id, cn] of NET.conns) if (cn.open) { try { cn.send(snapFor(g, base, id)); } catch (e) { /* 斷線的下次心跳會清掉 */ } }
  }
  if (g.over) {
    clearInterval(HOST.timer); HOST.timer = 0;
    const res = results(g, S.roster);
    HOST.g = null;
    broadcast({ t: 'end', res }); showResults(res, true);
  }
}

/* ---------- 加入別人的房間 ---------- */
export function joinRoom(code: string): void {
  closeNet(); NET.code = code;
  menuMsg('連線中…');
  if (typeof Peer === 'undefined') { menuMsg('連線元件載入失敗'); return; }
  const peer = NET.peer = new Peer(peerOpts());
  let ok = false;
  const fail = (txt: string) => { if (NET.peer !== peer) return; closeNet(); showScreen('scrMenu'); menuMsg(txt); };
  const timeout = setTimeout(() => { if (!ok) fail('連不上房間，請確認房間碼，或換個網路再試'); }, 15000);
  peer.on('open', (id: string) => {
    S.myId = id;
    const conn = NET.conn = peer.connect(PEER_PREFIX + code, { reliable: true, serialization: 'json' });
    conn.on('open', () => conn.send({ t: 'hello', name: myName() }));
    conn.on('data', (m: any) => {
      if (!m || typeof m !== 'object') return;
      if (m.t === 'lobby') {
        ok = true; clearTimeout(timeout); S.roster = m.players; S.myId = m.you; NET.code = m.code;
        if (!S.on) { showLobby(NET.code, false); lobbyMsg(m.busy ? '遊戲進行中，下一局加入' : '等房主開始'); }
      }
      else if (m.t === 'start') { S.roster = m.players; startRender(); }
      else if (m.t === 's') { if (S.on) applySnap(m); }
      else if (m.t === 'end') { if (S.on) showResults(m.res, false); }
      else if (m.t === 'full') { clearTimeout(timeout); fail('房間滿了'); }
    });
    conn.on('close', () => fail('與房主的連線中斷'));
  });
  peer.on('disconnected', () => { try { peer.reconnect(); } catch (e) { /* 重連失敗會再觸發 error */ } });
  peer.on('error', (err: any) => {
    if (err.type === 'peer-unavailable') { clearTimeout(timeout); fail('找不到這個房間'); }
    else if (!ok) { clearTimeout(timeout); fail(`連線失敗（${err.type}）`); }
  });
}

/** 定時工作：送出自己的操作、心跳、清掉斷線的人 */
export function initNet(): void {
  setInterval(() => {   // 每 50ms 把自己的操作送給房主
    if (S.on && !NET.isHost && NET.conn?.open) { const i = getInput(); NET.conn.send({ t: 'in', dx: r1(i.dx), dy: r1(i.dy), k: i.k }); }
  }, 50);
  setInterval(() => {   // 心跳：每 2 秒報到，房主把 8 秒沒消息的人移除（例如直接關掉分頁）
    if (!NET.isHost && NET.conn?.open) { try { NET.conn.send({ t: 'hb' }); } catch (e) { /* 已斷線 */ } }
    if (NET.isHost) { const now = performance.now(); for (const c of [...NET.conns.values()]) if (now - (c._seen || now) > 8000) { try { c.close(); } catch (e) { /* 已斷線 */ } c._drop?.(); } }
  }, 2000);
  addEventListener('pagehide', () => { try { NET.peer?.destroy(); } catch (e) { /* 已經關了 */ } });
}
