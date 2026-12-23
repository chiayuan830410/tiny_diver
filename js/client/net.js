import { MAX_PLAYERS, NAME_MAX, TICK_MS, NET_EVERY, PEER_PREFIX, COLORS, INPUT_MS, PRED_EXTRA_MS, NET_BACKLOG, START_COUNT } from "../rules.js?v=1.0.236";
import { clamp, r1 } from "../util.js?v=1.0.236";
import { newGame, stepGame, randomWay } from "../sim/game.js?v=1.0.236";
import { results } from "../sim/dive.js?v=1.0.236";
import { makeSnap, snapFor, snapDelta, newMemo } from "../sim/snapshot.js?v=1.0.236";
import { $, qs } from "./dom.js?v=1.0.236";
import { S, applySnap, applyEvents } from "./state.js?v=1.0.236";
import { view } from "./view.js?v=1.0.236";
import { split, joiner } from "./chunks.js?v=1.0.236";
import { getInput } from "./input.js?v=1.0.236";
import { sfx } from "./audio.js?v=1.0.236";
import { showLobby, showCount, showResults, showScreen, startRender, menuMsg, lobbyMsg, inMenu } from "./ui.js?v=1.0.236";
const CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const NET = { peer: null, isHost: false, solo: false, conns: /* @__PURE__ */ new Map(), fasts: /* @__PURE__ */ new Map(), conn: null, fast: null, code: "" };
const STAT = { snaps: 0, bytes: 0, gap: 0, last: 0, sent: 0, tick: 0, skip: 0 };
const SIM = { lag: (+qs.get("lag") || 0) / 2, jit: +qs.get("jit") || 0, loss: (+qs.get("loss") || 0) / 100 };
function shaped(fn, lossy) {
  if (!SIM.lag && !SIM.jit && !SIM.loss) return fn;
  let last = 0;
  return (m) => {
    if (lossy && Math.random() < SIM.loss) return;
    let at = performance.now() + SIM.lag + Math.random() * SIM.jit;
    if (!lossy) at = last = Math.max(at, last);
    setTimeout(() => fn(m), at - performance.now());
  };
}
const quick = (fast, safe) => fast?.open ? fast : safe;
const size = (m) => JSON.stringify(m).length;
const HOST = { g: null, timer: 0, last: 0, cd: 0, tick: 0, evq: [] };
function peerOpts() {
  const o = { debug: 1 }, ps = qs.get("ps");
  if (ps) {
    const [h, p] = ps.split(":");
    o.host = h;
    o.port = +(p || 443);
    o.path = "/";
    o.secure = location.protocol === "https:";
  }
  return o;
}
const genCode = () => Array.from({ length: 4 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join("");
const cleanName = (s) => String(s ?? "").trim().slice(0, NAME_MAX) || "\u6F5B\u6C34\u54E1";
const myName = () => cleanName($("inName").value);
const freeColor = () => {
  for (let i = 0; i < COLORS.length; i++) if (!S.roster.some((p) => p.ci === i)) return i;
  return 0;
};
function closeNet() {
  clearInterval(HOST.timer);
  HOST.timer = 0;
  HOST.g = null;
  S.on = false;
  clearTimeout(HOST.cd);
  HOST.cd = 0;
  S.cd = 0;
  try {
    NET.peer?.destroy();
  } catch (e) {
  }
  NET.peer = null;
  NET.conn = null;
  NET.fast = null;
  NET.conns.clear();
  NET.fasts.clear();
  S.guest = false;
  NET.isHost = false;
  NET.solo = false;
  NET.code = "";
}
function broadcast(msg) {
  const parts = split(msg);
  for (const c of NET.conns.values()) if (c.open) {
    try {
      for (const p of parts) c.send(p);
    } catch (e) {
    }
  }
}
function sendLobby() {
  for (const [id, c] of NET.conns) if (c.open) c.send({ t: "lobby", code: NET.code, players: S.roster, you: id, busy: !!HOST.g });
  if (!S.on) showLobby(NET.code, true);
}
function setName(id, name) {
  const p = S.roster.find((q) => q.id === id);
  if (!p || HOST.cd || HOST.g?.divers.has(id)) return;
  p.name = cleanName(name);
  sendLobby();
}
function rename() {
  if (NET.isHost) setName(S.myId, myName());
  else if (NET.conn?.open) NET.conn.send({ t: "name", name: myName() });
}
function hostRoom(tries = 0) {
  closeNet();
  NET.isHost = true;
  S.myId = "H";
  S.roster = [{ id: "H", name: myName(), ci: 0 }];
  NET.code = genCode();
  menuMsg("\u5EFA\u7ACB\u623F\u9593\u4E2D\u2026");
  if (typeof Peer === "undefined") {
    menuMsg("\u9023\u7DDA\u5143\u4EF6\u8F09\u5165\u5931\u6557");
    return;
  }
  const peer = NET.peer = new Peer(PEER_PREFIX + NET.code, peerOpts());
  peer.on("open", () => {
    menuMsg("");
    showLobby(NET.code, true);
  });
  peer.on("connection", (conn) => {
    const fast = conn.label === "fast";
    if (fast) {
      NET.fasts.set(conn.peer, conn);
      conn.on("close", () => {
        if (NET.fasts.get(conn.peer) === conn) NET.fasts.delete(conn.peer);
      });
    }
    conn.on("data", shaped((m) => {
      if (!m || typeof m !== "object") return;
      const main = fast ? NET.conns.get(conn.peer) : conn;
      if (main) main._seen = performance.now();
      if (m.t === "pg") {
        if (main && m.vw > 0 && m.vh > 0) main._view = { w: +m.vw, h: +m.vh };
        try {
          conn.send({ t: "pg", c: m.c });
        } catch (e) {
        }
      } else if (fast) {
        if (m.t === "in") hostInput(conn.peer, m);
      } else if (m.t === "hello") {
        if (NET.conns.has(conn.peer)) return;
        if (S.roster.length >= MAX_PLAYERS) {
          conn.send({ t: "full" });
          setTimeout(() => conn.close(), 500);
          return;
        }
        NET.conns.set(conn.peer, conn);
        S.roster.push({ id: conn.peer, name: cleanName(m.name), ci: freeColor() });
        sendLobby();
      } else if (m.t === "name") setName(conn.peer, m.name);
      else if (m.t === "in") hostInput(conn.peer, m);
    }, fast));
    if (fast) return;
    const drop = () => {
      if (!NET.conns.has(conn.peer)) return;
      NET.conns.delete(conn.peer);
      try {
        NET.fasts.get(conn.peer)?.close();
      } catch (e) {
      }
      NET.fasts.delete(conn.peer);
      S.roster = S.roster.filter((p) => p.id !== conn.peer);
      HOST.g?.divers.delete(conn.peer);
      sendLobby();
    };
    conn._drop = drop;
    conn.on("close", drop);
    conn.on("error", drop);
  });
  peer.on("disconnected", () => {
    try {
      peer.reconnect();
    } catch (e) {
    }
  });
  peer.on("error", (err) => {
    if (err.type === "unavailable-id" && tries < 5) return hostRoom(tries + 1);
    if (!NET.code || !S.roster.length) return;
    if (inMenu()) {
      menuMsg(`\u7121\u6CD5\u5EFA\u7ACB\u623F\u9593\uFF08${err.type}\uFF09`);
      closeNet();
    } else lobbyMsg(`\u914D\u5C0D\u4F3A\u670D\u5668\u9023\u7DDA\u7570\u5E38\uFF08${err.type}\uFF09`);
  });
}
function hostInput(id, m) {
  const d = HOST.g?.divers.get(id), main = NET.conns.get(id);
  if (!d || !main || m.q !== void 0 && m.q <= (main._q ?? -1)) return;
  main._q = m.q;
  d.inp = { dx: clamp(+m.dx || 0, -1, 1), dy: clamp(+m.dy || 0, -1, 1), k: m.k ? 1 : 0 };
}
function soloRoom() {
  closeNet();
  NET.isHost = true;
  NET.solo = true;
  S.myId = "H";
  S.roster = [{ id: "H", name: myName(), ci: 0 }];
  startGame();
}
function hostStart() {
  if (HOST.cd || HOST.g) return;
  const count = (n) => {
    if (n <= 0) {
      HOST.cd = 0;
      startGame();
      return;
    }
    broadcast({ t: "cd", n, players: S.roster });
    showCount(n, NET.code, true);
    HOST.cd = window.setTimeout(count, 1e3, n - 1);
  };
  count(START_COUNT);
}
function startGame() {
  const want = new URLSearchParams(location.search).get("dive"), base = 1 + Math.floor(Math.random() * 9e4);
  HOST.g = want && want.startsWith("shore") ? newGame(S.roster, -base, want.endsWith("night")) : want && want.startsWith("boat") ? newGame(S.roster, base, want.endsWith("night"), randomWay()) : newGame(S.roster);
  HOST.last = performance.now();
  HOST.tick = 0;
  HOST.evq = [];
  for (const cn of NET.conns.values()) cn._memo = newMemo();
  broadcast({ t: "start", players: S.roster });
  startRender();
  if (!NET.solo) sfx.go();
  applySnap(snapFor(HOST.g, makeSnap(HOST.g), "H"));
  clearInterval(HOST.timer);
  HOST.timer = window.setInterval(hostTick, TICK_MS);
}
function hostTick() {
  const g = HOST.g;
  if (!g) return;
  const now = performance.now(), dt = Math.min((now - HOST.last) / 1e3, 0.1);
  HOST.last = now;
  const me = g.divers.get("H");
  if (me) me.inp = getInput();
  stepGame(g, dt);
  STAT.tick = Math.max(STAT.tick, performance.now() - now);
  const base = makeSnap(g);
  HOST.evq.push(...base.ev);
  applySnap(snapFor(g, base, "H"));
  if (++HOST.tick % NET_EVERY === 0 || g.over) {
    if (HOST.evq.length) {
      broadcast({ t: "e", ev: HOST.evq });
      HOST.evq = [];
    }
    for (const [id, cn] of NET.conns) if (cn.open) {
      if (!g.over && (quick(NET.fasts.get(id), cn).dataChannel?.bufferedAmount ?? 0) > NET_BACKLOG) {
        STAT.skip++;
        continue;
      }
      const snap = snapDelta(g, base, id, cn._memo ?? (cn._memo = newMemo()), cn._view);
      STAT.sent += size(snap);
      try {
        const parts = split(snap);
        if (parts.length > 1) for (const p of parts) cn.send(p);
        else quick(NET.fasts.get(id), cn).send(snap);
      } catch (e) {
      }
    }
  }
  if (g.over) {
    clearInterval(HOST.timer);
    HOST.timer = 0;
    const res = results(g, S.roster);
    HOST.g = null;
    broadcast({ t: "end", res });
    showResults(res, true);
  }
}
function joinRoom(code) {
  closeNet();
  NET.code = code;
  menuMsg("\u9023\u7DDA\u4E2D\u2026");
  if (typeof Peer === "undefined") {
    menuMsg("\u9023\u7DDA\u5143\u4EF6\u8F09\u5165\u5931\u6557");
    return;
  }
  const peer = NET.peer = new Peer(peerOpts());
  let ok = false;
  const fail = (txt) => {
    if (NET.peer !== peer) return;
    closeNet();
    showScreen("scrMenu");
    menuMsg(txt);
  };
  const timeout = setTimeout(() => {
    if (!ok) fail("\u9023\u4E0D\u4E0A\u623F\u9593\uFF0C\u8ACB\u78BA\u8A8D\u623F\u9593\u78BC\uFF0C\u6216\u63DB\u500B\u7DB2\u8DEF\u518D\u8A66");
  }, 15e3);
  peer.on("open", (id) => {
    S.myId = id;
    S.guest = true;
    const conn = NET.conn = peer.connect(PEER_PREFIX + code, { reliable: true, serialization: "json" });
    conn.on("open", () => {
      conn.send({ t: "hello", name: myName() });
      const fast = NET.fast = peer.connect(PEER_PREFIX + code, { label: "fast", reliable: false, serialization: "json" });
      fast.on("data", shaped(onData, true));
    });
    const whole = joiner();
    const onData = (m) => {
      m = whole(m);
      if (!m || typeof m !== "object") return;
      if (m.t === "lobby") {
        ok = true;
        clearTimeout(timeout);
        S.roster = m.players;
        S.myId = m.you;
        NET.code = m.code;
        if (!S.on) {
          showLobby(NET.code, false);
          lobbyMsg(m.busy ? "\u904A\u6232\u9032\u884C\u4E2D\uFF0C\u4E0B\u4E00\u5C40\u52A0\u5165" : "\u7B49\u623F\u4E3B\u958B\u59CB");
        }
      } else if (m.t === "cd") {
        S.roster = m.players;
        showCount(m.n, NET.code, false);
      } else if (m.t === "start") {
        S.roster = m.players;
        startRender();
        sfx.go();
      } else if (m.t === "s") {
        const now = performance.now();
        STAT.snaps++;
        STAT.bytes += size(m);
        if (STAT.last) STAT.gap = Math.max(STAT.gap, now - STAT.last);
        STAT.last = now;
        if (S.on) applySnap(m);
      } else if (m.t === "e") {
        if (S.on) applyEvents(m.ev);
      } else if (m.t === "pg") {
        const rtt = performance.now() - m.c;
        S.net.rtt = S.net.rtt ? S.net.rtt * 0.8 + rtt * 0.2 : rtt;
        S.lagMs = S.net.rtt + PRED_EXTRA_MS;
      } else if (m.t === "end") {
        if (S.on) showResults(m.res, false);
      } else if (m.t === "full") {
        clearTimeout(timeout);
        fail("\u623F\u9593\u6EFF\u4E86");
      }
    };
    conn.on("data", shaped(onData, false));
    conn.on("close", () => fail("\u8207\u623F\u4E3B\u7684\u9023\u7DDA\u4E2D\u65B7"));
  });
  peer.on("disconnected", () => {
    try {
      peer.reconnect();
    } catch (e) {
    }
  });
  peer.on("error", (err) => {
    if (err.type === "peer-unavailable") {
      clearTimeout(timeout);
      fail("\u627E\u4E0D\u5230\u9019\u500B\u623F\u9593");
    } else if (!ok) {
      clearTimeout(timeout);
      fail(`\u9023\u7DDA\u5931\u6557\uFF08${err.type}\uFF09`);
    }
  });
}
async function routeOf(conn) {
  const stats = await conn?.peerConnection?.getStats?.();
  if (!stats) return void 0;
  let pair;
  const by = /* @__PURE__ */ new Map();
  stats.forEach((r) => {
    by.set(r.id, r);
  });
  stats.forEach((r) => {
    if (r.type === "transport" && r.selectedCandidatePairId) pair = by.get(r.selectedCandidatePairId);
  });
  if (!pair) stats.forEach((r) => {
    if (r.type === "candidate-pair" && r.nominated && r.state === "succeeded") pair = r;
  });
  if (!pair) return void 0;
  const mine = by.get(pair.localCandidateId), theirs = by.get(pair.remoteCandidateId), relay = mine?.candidateType === "relay" ? mine : theirs?.candidateType === "relay" ? theirs : void 0;
  const server = String(relay?.url ?? relay?.address ?? "").replace(/^turns?:/, "").replace(/[:?].*$/, "");
  return { route: relay ? `\u4E2D\u7E7C${server ? " " + server : ""}` : "\u76F4\u9023", wire: (pair.currentRoundTripTime ?? 0) * 1e3 };
}
function initNet() {
  let q = 0;
  setInterval(() => {
    if (S.on && S.guest && NET.conn?.open) {
      const i = getInput();
      try {
        quick(NET.fast, NET.conn).send({ t: "in", q: q++, dx: r1(i.dx), dy: r1(i.dy), k: i.k });
      } catch (e) {
      }
    }
  }, INPUT_MS);
  setInterval(() => {
    if (S.guest && NET.conn?.open) {
      try {
        quick(NET.fast, NET.conn).send({ t: "pg", c: performance.now(), vw: view.W, vh: view.H });
      } catch (e) {
      }
    }
    const n = S.net, guests = Math.max(NET.conns.size, 1);
    n.fps = n.frames;
    n.frames = 0;
    n.skip = STAT.skip;
    n.hz = STAT.snaps;
    n.gap = STAT.gap;
    n.fast = !!NET.fast?.open;
    n.n = NET.conns.size;
    n.tick = STAT.tick;
    n.kb = (NET.isHost ? STAT.sent / guests : STAT.bytes) / 1024;
    n.buf = NET.isHost ? Math.max(0, ...[...NET.conns.values(), ...NET.fasts.values()].map((c) => c.dataChannel?.bufferedAmount ?? 0)) / 1024 : 0;
    STAT.snaps = STAT.bytes = STAT.gap = STAT.sent = STAT.tick = STAT.skip = 0;
  }, 1e3);
  setInterval(() => {
    const c = S.guest ? quick(NET.fast, NET.conn) : quick([...NET.fasts.values()][0], [...NET.conns.values()][0]);
    routeOf(c).then((r) => {
      if (r) {
        S.net.route = r.route;
        S.net.wire = r.wire;
      }
    }).catch(() => {
    });
  }, 2e3);
  setInterval(() => {
    if (!NET.isHost && NET.conn?.open) {
      try {
        NET.conn.send({ t: "hb" });
      } catch (e) {
      }
    }
    if (NET.isHost) {
      const now = performance.now();
      for (const c of [...NET.conns.values()]) if (now - (c._seen || now) > 8e3) {
        try {
          c.close();
        } catch (e) {
        }
        c._drop?.();
      }
    }
  }, 2e3);
  addEventListener("pagehide", () => {
    try {
      NET.peer?.destroy();
    } catch (e) {
    }
  });
}
export {
  HOST,
  NET,
  closeNet,
  hostRoom,
  hostStart,
  initNet,
  joinRoom,
  rename,
  soloRoom
};
//# sourceMappingURL=net.js.map
