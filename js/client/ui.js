import { COLORS, MAX_PLAYERS, NAME_MAX } from "../rules.js?v=1.0.236";
import { SPECIES } from "../species.js?v=1.0.236";
import { fmt } from "../util.js?v=1.0.236";
import { $, esc, store } from "./dom.js?v=1.0.236";
import { S, resetState } from "./state.js?v=1.0.236";
import { isTouch } from "./input.js?v=1.0.236";
import { sfx, stopBoat, stopDpvMusic } from "./audio.js?v=1.0.236";
import { clearLabels, resize } from "./view.js?v=1.0.236";
import { CREATURES } from "./sprites.js?v=1.0.236";
import { RES } from "./scenes.js?v=1.0.236";
function updateTouchUI() {
  $("touch").classList.toggle("hidden", !(isTouch && S.on));
}
function showScreen(id) {
  $("panel").classList.toggle("hidden", !id);
  $("panel").classList.toggle("res", id === "scrResult");
  if (id !== "scrResult") RES.on = false;
  if (id === "scrMenu") $("lobbyList").innerHTML = "";
  for (const s of ["scrMenu", "scrLobby", "scrResult"]) $(s).classList.toggle("hidden", s !== id);
  $("hud").classList.toggle("hidden", !!id);
  $("btnSnd").classList.toggle("hidden", !!id);
  updateTouchUI();
  resize();
  if (id) {
    stopBoat();
    stopDpvMusic();
  }
}
const menuMsg = (t) => {
  $("menuMsg").textContent = t;
};
const lobbyMsg = (t) => {
  $("lobbyMsg").textContent = t;
};
const inMenu = () => !$("scrMenu").classList.contains("hidden");
const DIGITS = {
  1: ["..###..", ".####..", "#####..", "..###..", "..###..", "..###..", "..###..", "#######", "#######"],
  2: [".#####.", "#######", "##...##", "....###", "..####.", ".####..", "###....", "#######", "#######"],
  3: [".#####.", "#######", "##...##", "....###", "..####.", "....###", "##...##", "#######", ".#####."]
};
let countShown = 0;
function drawCount(n) {
  const rows = DIGITS[n], cv = $("countN");
  if (!rows) return;
  const on = (x, y) => rows[y]?.[x] === "#", w = rows[0].length, h = rows.length;
  cv.width = w + 2;
  cv.height = h + 3;
  const c = cv.getContext("2d"), dot = (x, y, col) => {
    c.fillStyle = col;
    c.fillRect(x + 1, y + 1, 1, 1);
  };
  for (let y = -1; y <= h + 1; y++) for (let x = -1; x <= w; x++) {
    if (on(x, y)) dot(x, y, !on(x, y - 1) ? "#fff3a0" : !on(x, y + 1) ? "#f0a000" : "#ffd400");
    else if ([-1, 0, 1].some((i) => [-2, -1, 0, 1].some((j) => on(x + i, y + j)))) dot(x, y, "#1a1206");
  }
  const k = Math.max(6, Math.floor(Math.min(innerWidth, innerHeight) * 0.22 / cv.height));
  cv.style.width = cv.width * k + "px";
  cv.style.height = cv.height * k + "px";
  cv.style.animation = "none";
  void cv.offsetWidth;
  cv.style.animation = "";
}
function showCount(n, code, isHost) {
  S.cd = n;
  showLobby(code, isHost);
  sfx.count();
}
function renderRoster() {
  const box = $("lobbyList"), at = S.roster.findIndex((p) => p.id === S.myId), editing = S.cd > 0 ? null : box.querySelector("li.edit");
  const rows = S.roster.map((p, i) => {
    const dot = `<i style="background:${COLORS[p.ci]}"></i>`, host = p.id === "H" ? "\u623F\u4E3B" : "";
    return i === at ? `<li class="me">${dot}<b>${esc(p.name)}</b><em>\uFF08\u4F60\uFF09</em><span>${host}</span>${S.cd > 0 ? "" : '<button class="alt">\u6539\u540D</button>'}</li>` : `<li><span>${dot}${esc(p.name)}</span><span>${host}</span></li>`;
  });
  if (!editing || at < 0) {
    box.innerHTML = rows.join("");
    return;
  }
  for (const li of [...box.children]) if (li !== editing) li.remove();
  editing.insertAdjacentHTML("beforebegin", rows.slice(0, at).join(""));
  editing.insertAdjacentHTML("afterend", rows.slice(at + 1).join(""));
}
function editName() {
  const li = $("lobbyList").querySelector("li.me"), me = S.roster.find((p) => p.id === S.myId);
  if (!li || !me) return;
  li.className = "me edit";
  li.innerHTML = `<i style="background:${COLORS[me.ci]}"></i><form><input maxlength="${NAME_MAX}" value="${esc(me.name)}" aria-label="\u4F60\u7684\u540D\u5B57" autocomplete="off" enterkeyhint="done"><button>\u78BA\u5B9A</button></form>`;
  const box = li.querySelector("input");
  box.focus();
  box.select();
}
function endEditName() {
  $("lobbyList").querySelector("li.edit")?.classList.remove("edit");
  renderRoster();
}
function showLobby(code, isHost) {
  S.on = false;
  showScreen("scrLobby");
  $("net").textContent = "";
  const url = location.origin + location.pathname + "?room=" + code;
  $("lobbyCode").textContent = code;
  $("lobbyLink").textContent = url;
  $("btnCopy").dataset.url = url;
  $("btnCopy").textContent = "\u8907\u88FD\u9080\u8ACB\u9023\u7D50";
  renderRoster();
  $("rosterHead").textContent = `\u6F5B\u6C34\u54E1 ${S.roster.length}\uFF0F${MAX_PLAYERS}`;
  $("lobbyEmpty").innerHTML = "<li>\u7B49\u4EBA\u52A0\u5165</li>".repeat(Math.max(0, MAX_PLAYERS - S.roster.length));
  const counting = S.cd > 0;
  for (const id of ["btnCopy", "lobbyLink", "btnLeave", "lobbyMsg"]) $(id).classList.toggle("hidden", counting);
  $("count").classList.toggle("hidden", !counting);
  if (S.cd !== countShown) {
    countShown = S.cd;
    if (counting) drawCount(S.cd);
  }
  $("btnStart").classList.toggle("hidden", !isHost || counting);
  lobbyMsg(isHost ? `${S.roster.length} \u4EBA\uFF0C\u6700\u591A ${MAX_PLAYERS} \u4EBA\u3002\u4E00\u500B\u4EBA\u4E5F\u53EF\u4EE5\u958B\u59CB\u3002` : "\u7B49\u623F\u4E3B\u958B\u59CB");
}
function startRender() {
  clearLabels();
  resetState();
  S.on = true;
  showScreen(null);
  document.activeElement?.blur?.();
}
function loadDex() {
  try {
    return new Set(JSON.parse(store("dtg-dex") || "[]"));
  } catch (e) {
    return /* @__PURE__ */ new Set();
  }
}
function renderDex(thisGame) {
  const all = loadDex(), fresh = new Set(thisGame.filter((k) => !all.has(k)));
  for (const k of thisGame) all.add(k);
  store("dtg-dex", JSON.stringify([...all]));
  const live = SPECIES.filter((s) => !s.parked), total = live.length, box = $("dex"), have = live.filter((s) => all.has(s.key)).length;
  {
    const L0 = RES.res[0]?.log, tt = document.getElementById("resTitle");
    if (tt && L0) tt.textContent = (L0.seed < 0 ? "\u4E0A\u5CB8\u7D50\u7B97" : "\u4E0A\u8239\u7D50\u7B97") + (L0.night ? "\uFF08\u591C\u6F5B\uFF09" : "");
  }
  $("dexTitle").textContent = `\u5716\u9451 ${have}\uFF0F${total}` + (fresh.size ? `\uFF08\u9019\u4E00\u5C40\u65B0\u89E3\u9396 ${fresh.size} \u7A2E\uFF09` : "");
  box.textContent = "";
  let no = 0;
  SPECIES.forEach((s, i) => {
    if (s.parked) return;
    no++;
    const sp = CREATURES[i], cvs = document.createElement("canvas"), sc = Math.min(2, 22 / sp.h, 50 / sp.w), got = all.has(s.key);
    cvs.width = sp.w;
    cvs.height = sp.h;
    cvs.style.width = Math.round(sp.w * sc) + "px";
    cvs.style.height = Math.round(sp.h * sc) + "px";
    const x = cvs.getContext("2d");
    x.drawImage(sp.r, 0, 0);
    if (!got) {
      x.globalCompositeOperation = "source-in";
      x.fillStyle = "#000";
      x.fillRect(0, 0, sp.w, sp.h);
    }
    const cell = document.createElement("div");
    cell.className = fresh.has(s.key) ? "new" : got ? "ok" : "no";
    const num = document.createElement("b");
    num.textContent = "No." + String(no).padStart(3, "0");
    cell.appendChild(num);
    cell.appendChild(cvs);
    cell.appendChild(document.createTextNode(got ? s.name : "\uFF1F\uFF1F\uFF1F"));
    box.appendChild(cell);
  });
}
function showRules(n) {
  document.querySelectorAll(".rules").forEach((e, i) => e.classList.toggle("on", i === n));
  $("ruleTabs").querySelectorAll("button").forEach((b, i) => b.setAttribute("aria-selected", String(i === n)));
}
function showResultPage(n) {
  for (const [id, page] of [["resList", 0], ["pgDex", 0], ["diveLog", 1]]) $(id).classList.toggle("off", page !== n);
  $("resTabs").querySelectorAll("button").forEach((b, i) => b.classList.toggle("on", i === n));
}
function profileSvg(prof, maxDepth) {
  const W = 300, H = 112, L = 26, R = 6, T = 8, B = 16, n = Math.max(prof.length - 1, 1), top = Math.max(Math.ceil(maxDepth / 5) * 5, 10);
  const X = (i) => L + (W - L - R) * i / n, Y = (m) => T + (H - T - B) * Math.min(m, top) / top;
  const pts = prof.map((m, i) => `${X(i).toFixed(1)},${Y(m).toFixed(1)}`).join(" ");
  let g = "";
  for (let m = 0; m <= top; m += 5) g += `<line x1="${L}" x2="${W - R}" y1="${Y(m)}" y2="${Y(m)}" stroke="#17385e" stroke-width="0.5"/><text x="${L - 3}" y="${Y(m) + 3}" text-anchor="end" font-size="7" fill="#9fc2e6">${m}</text>`;
  for (let s = 0; s <= n; s += 60) g += `<line x1="${X(s)}" x2="${X(s)}" y1="${H - B}" y2="${H - B + 3}" stroke="#9fc2e6" stroke-width="0.5"/><text x="${X(s)}" y="${H - 5}" text-anchor="middle" font-size="7" fill="#9fc2e6">${s / 60}\u5206</text>`;
  const iMax = prof.indexOf(Math.max(...prof));
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="\u6F5B\u6C34\u5074\u9762\u5716">${g}<line x1="${L}" x2="${W - R}" y1="${Y(5)}" y2="${Y(5)}" stroke="#ffd400" stroke-width="0.6" stroke-dasharray="3 2"/><text x="${W - R - 1}" y="${Y(5) - 2}" text-anchor="end" font-size="6.5" fill="#ffd400">5 \u7C73\u5B89\u5168\u505C\u7559</text><polygon points="${L},${Y(0)} ${pts} ${X(n).toFixed(1)},${Y(0)}" fill="#1f6fd655"/><polyline points="${pts}" fill="none" stroke="#7fd0ff" stroke-width="1.2" stroke-linejoin="round"/><circle cx="${X(iMax)}" cy="${Y(prof[iMax])}" r="2" fill="#ff8a8a"/><text x="${Math.min(X(iMax) + 4, W - 40)}" y="${Y(prof[iMax]) - 3}" font-size="7" fill="#ff8a8a">\u6700\u6DF1 ${maxDepth.toFixed(1)} m</text><text x="3" y="${T + 2}" font-size="6.5" fill="#9fc2e6">m</text></svg>`;
}
const nameOf = (key) => SPECIES.find((s) => s.key === key)?.name ?? key;
function renderLog(me, res) {
  const box = $("diveLog");
  $("resMoney").textContent = "";
  if (!me) {
    box.textContent = "\u9019\u4E00\u5C40\u6C92\u6709\u4F60\u7684\u65E5\u8A8C";
    return;
  }
  const L = me.log, now = /* @__PURE__ */ new Date(), p2 = (n) => String(n).padStart(2, "0");
  const row = (a, b, cls = "") => `<div class="row"><span>${a}</span><span class="${cls}">${b}</span></div>`;
  const buddies = ["\u6559\u7DF4", ...res.filter((r) => r.id !== me.id).map((r) => esc(r.name))].join("\u3001");
  const touched = Object.entries(L.touched).sort((a, b) => b[1] - a[1]);
  const money = "<h3>\u6536\u652F</h3>" + row(`\u5077\u6478\u6210\u529F ${L.nTouch} \u6B21`, "+" + fmt(L.earn), "pos") + row(`\u88AB\u6559\u7DF4\u6293\u5230 ${L.nCaught} \u6B21`, L.caught ? "\u2212" + fmt(L.caught) : "0", L.caught ? "neg" : "") + row(`\u88AB\u54AC\u3001\u88AB\u523A ${L.nHurt} \u6B21`, L.hurt ? "\u2212" + fmt(L.hurt) : "0", L.hurt ? "neg" : "") + row("\u6C92\u8DDF\u4E0A\u6559\u7DF4", L.follow ? "\u2212" + fmt(L.follow) : "0", L.follow ? "neg" : "") + row(`\u78B0\u5230\u73CA\u745A ${L.nCoral} \u6B21`, L.coral ? "\u2212" + fmt(L.coral) : "0", L.coral ? "neg" : "") + row("\u9019\u4E00\u6F5B\u7684\u91D1\u984D", fmt(me.score) + (me.out ? `\uFF08\u6C92\u4E0A${L.seed < 0 ? "\u5CB8" : "\u8239"}\uFF0C\u6B78\u96F6\uFF09` : ""));
  box.innerHTML = "<h3>\u6F5B\u6C34\u5074\u9762\u5716</h3>" + (L.profile.length > 1 ? profileSvg(L.profile, L.maxDepth) : "") + "<h3>\u9019\u4E00\u6F5B</h3>" + row("\u65E5\u671F", `${now.getFullYear()}/${p2(now.getMonth() + 1)}/${p2(now.getDate())} ${p2(now.getHours())}:${p2(now.getMinutes())}`) + row("\u6F5B\u9EDE", `\u7B2C ${Math.abs(L.seed)} \u865F\u6F5B\u9EDE\uFF08${L.seed < 0 ? "\u5CB8\u6F5B" : "\u8239\u6F5B"}${L.night ? "\u30FB\u591C\u6F5B" : ""}\uFF09`) + row("\u6F5B\u6C34\u6642\u9593", `${Math.floor(L.time / 60)}:${p2(L.time % 60)}`) + row("\u6700\u5927\u6DF1\u5EA6\uFF0F\u5E73\u5747\u6DF1\u5EA6", `${L.maxDepth.toFixed(1)} m\uFF0F${L.avgDepth.toFixed(1)} m`) + row("\u6C34\u6EAB\uFF08\u6C34\u9762\uFF0F\u6D77\u5E95\uFF09", `${L.tempTop.toFixed(1)}\xB0C\uFF0F${L.tempBottom.toFixed(1)}\xB0C`) + row("\u6C23\u74F6", `${L.airIn} \u2192 ${L.airOut} bar\uFF08\u7528\u4E86 ${L.airIn - L.airOut} bar\uFF09`) + row("\u6F5B\u4F34", buddies) + row("\u7D50\u679C", me.out ? `\u6C92\u4E0A${L.seed < 0 ? "\u5CB8" : "\u8239"}\uFF08\u96E2\u6559\u7DF4 ${me.dist} m\uFF09` : L.seed < 0 ? "\u6709\u4E0A\u5CB8" : "\u6709\u4E0A\u8239", me.out ? "neg" : "pos") + `<h3>\u6478\u5230\u7684\u751F\u7269\uFF08${touched.length} \u7A2E\uFF09</h3><div class="chips">${touched.map(([k, n]) => `<i>${nameOf(k)} \xD7${n}</i>`).join("") || '<i class="dim">\u6C92\u6709</i>'}</div><h3>\u770B\u5230\u6C92\u6478\u7684\uFF08${L.seen.length} \u7A2E\uFF09</h3><div class="chips">${L.seen.map((k) => `<i class="dim">${nameOf(k)}</i>`).join("") || '<i class="dim">\u6C92\u6709</i>'}</div><div class="money">${money}</div>`;
  $("resMoney").innerHTML = money;
}
function showResults(res, isHost) {
  if (S.on) sfx.horn();
  S.on = false;
  stopBoat();
  stopDpvMusic();
  clearLabels();
  RES.res = res;
  RES.t0 = performance.now();
  RES.on = true;
  $("panel").classList.add("hidden");
  $("hud").classList.add("hidden");
  $("btnSnd").classList.add("hidden");
  updateTouchUI();
  const aboard = res.filter((r) => !r.out).length, wait = aboard ? 400 + (aboard - 1) * 700 + 2400 : 1200, t0 = RES.t0;
  setTimeout(() => {
    if (RES.on && RES.t0 === t0) {
      showScreen("scrResult");
      RES.on = true;
    }
  }, wait);
  $("resList").innerHTML = res.map((r, i) => `<li class="${r.out ? "out" : ""}"><span>${r.out ? "\u2715" : i === 0 ? "\u{1F451}" : i + 1 + "."} <i style="background:${COLORS[r.ci]}"></i>${esc(r.name)}${r.id === S.myId ? "\uFF08\u4F60\uFF09" : ""}</span><span>${r.out ? `\u6C92\u4E0A${r.log.seed < 0 ? "\u5CB8" : "\u8239"} 0\uFF08\u96E2\u6559\u7DF4 ${r.dist} m\uFF0C\u539F\u672C ${fmt(r.score)}\uFF09` : fmt(r.final)}</span></li>`).join("");
  const mine = res.find((r) => r.id === S.myId);
  renderDex(mine?.dex ?? []);
  renderLog(mine, res);
  showResultPage(0);
  $("btnAgain").classList.toggle("hidden", !isHost);
  $("resMsg").textContent = isHost ? "" : "\u7B49\u623F\u4E3B\u958B\u4E0B\u4E00\u5C40";
}
export {
  editName,
  endEditName,
  inMenu,
  loadDex,
  lobbyMsg,
  menuMsg,
  showCount,
  showLobby,
  showResultPage,
  showResults,
  showRules,
  showScreen,
  startRender,
  updateTouchUI
};
//# sourceMappingURL=ui.js.map
