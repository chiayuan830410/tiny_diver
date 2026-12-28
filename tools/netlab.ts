// 量加入的人在爛網路下看到什麼（規格 1「模擬爛網路」）：node tools/netlab.ts "lag=150&jit=40&loss=5"
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { chromium, type ViewportSize } from 'playwright-core'; import { PeerServer } from 'peer';
/** 每一幀記下來的：時間、自己畫出來的位置 x y、房主算的位置 x y、畫面內生物的 [id, x, y] */
type Frame = [number, number, number, number, number, [number, number, number][]];
declare global { interface Window { __log: Frame[] } }
const ROOT = new URL('../dist/', import.meta.url).pathname, extra = process.argv[2] || '', PORT = 9301, PP = 9300;
const types: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.map': 'application/json' };
const web = http.createServer((q, r) => { let p = decodeURIComponent(q.url!.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, b) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' }); r.end(b); } }); }).listen(PORT, '127.0.0.1');
const ps = PeerServer({ port: PP, host: '127.0.0.1', path: '/' });
const URL0 = `http://127.0.0.1:${PORT}/?ps=127.0.0.1:${PP}&dive=boat${extra ? '&' + extra : ''}`;
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-features=WebRtcHideLocalIpsWithMdns'] });
const open = async (vp: ViewportSize) => (await (await browser.newContext({ viewport: vp })).newPage());
const host = await open({ width: 960, height: 540 }), guest = await open({ width: 960, height: 540 });
await host.goto(URL0); await host.fill('#inName', 'H'); await host.click('#btnHost'); await host.waitForSelector('#scrLobby:not(.hidden)');
const code = (await host.textContent('#lobbyCode'))!.trim();
await guest.goto(URL0 + '&room=' + code); await guest.fill('#inName', 'G'); await guest.click('#btnJoin'); await guest.waitForSelector('#scrLobby:not(.hidden)', { timeout: 20000 });
await host.waitForFunction(() => document.querySelectorAll('#lobbyList li').length === 2); await host.click('#btnStart');
await guest.waitForFunction(() => __dtg.S.on && __dtg.S.divers.size === 2, null, { timeout: 15000 });
await host.waitForFunction(() => __dtg.HOST.g.ph === 1, null, { timeout: 60000 });
const gid = await guest.evaluate(() => __dtg.S.myId);
// 房主的潛水員跟著教練；客人照腳本游
await host.evaluate(() => setInterval(() => { const g = __dtg.HOST.g; if (!g) return; const d = g.divers.get(__dtg.S.myId)!; d.x = g.coach.x - __dtg.rules.o(20); d.y = g.coach.y + __dtg.rules.o(4); g.air = 180; g.tl = 100; }, 100));
// 每一幀記：自己畫出來的位置、畫面上生物的位置
await guest.evaluate(() => { const L: Frame[] = window.__log = []; const f = () => { const S = __dtg.S, d = S.divers.get(S.myId), now = performance.now(); if (d) L.push([now, d.rx, d.ry, d.x, d.y, S.cr.filter(v => Math.abs(v.s[2] - d.rx) < 130 && Math.abs(v.s[3] - d.ry) < 60).slice(0, 60).map(v => { const [x, y] = __dtg.creaturePos(v, now); return [v.s[0], x, y]; })]); requestAnimationFrame(f); }; requestAnimationFrame(f); });
await guest.waitForTimeout(1500);
const t0 = await guest.evaluate(() => performance.now());
await guest.keyboard.down('KeyD'); await guest.waitForTimeout(3000); await guest.keyboard.up('KeyD'); await guest.waitForTimeout(1500);
await guest.keyboard.down('KeyA'); await guest.waitForTimeout(2000); await guest.keyboard.up('KeyA'); await guest.waitForTimeout(2500);
const L = await guest.evaluate(() => window.__log), net = await guest.textContent('#net'), hnet = await host.textContent('#net');
const hp = await host.evaluate(id => { const d = __dtg.HOST.g.divers.get(id)!; return [d.x, d.y]; }, gid);
// 自己：每一幀的速度（px/s）
const v: [number, number, number][] = []; for (let i = 1; i < L.length; i++) { const dt = (L[i][0] - L[i - 1][0]) / 1000; if (dt > 0) v.push([L[i][0] - t0, (L[i][1] - L[i - 1][1]) / dt, dt * 1000]); }
const seg = (a: number, b: number) => v.filter(r => r[0] >= a && r[0] < b), stat = (a: typeof v) => { const s = a.map(r => r[1]).sort((x, y) => x - y); return s.length ? `中位 ${s[s.length >> 1].toFixed(0)}、最小 ${s[0].toFixed(0)}、最大 ${s[s.length - 1].toFixed(0)}` : '-'; };
const first = v.find(r => r[0] > 0 && Math.abs(r[1]) > 5);
console.log('條件', extra || '正常'); console.log('客人診斷', net); console.log('房主診斷', hnet);
console.log('按下右到自己開始動', first ? first[0].toFixed(0) + ' ms' : '沒動');
console.log('往右游（0.5～3 秒）自己的速度 px/s', stat(seg(500, 3000)), '（全速 46）');
console.log('放開後 0.3～1.5 秒自己還在動的速度', stat(seg(3300, 4500)));
const back = v.filter(r => r[0] > 3000 && r[0] < 4500 && r[1] < -3).length, fwd = v.filter(r => r[0] > 6500 + 300 && r[1] > 3).length;
console.log('放開後被往回拉的幀數', back, '；往左停下後被往右拉的幀數', fwd);
const end = L[L.length - 1]; console.log('最後畫面位置和房主差', Math.hypot(end[1] - hp[0], end[2] - hp[1]).toFixed(1), 'px');
const fdt = v.map(r => r[2]).sort((a, b) => a - b); console.log('每幀間隔 ms 中位', fdt[fdt.length >> 1].toFixed(1), '95%', fdt[Math.floor(fdt.length * .95)].toFixed(1), '最大', fdt[fdt.length - 1].toFixed(1));
// 生物：每一幀的位移，相鄰兩幀位移差超過 2px 算一次「跳」
let jumps = 0, n = 0, big = 0; const prev = new Map(), pv = new Map(), prev2 = new Map<number, [number, number]>();
for (const r of L) { for (const [id, x, y] of r[5]) { const p = prev.get(id); if (p) { const d = Math.hypot(x - p[0], y - p[1]), q = pv.get(id); if (q !== undefined) { n++; if (Math.abs(d - q) > 2) jumps++; if (d > 6) big++; } pv.set(id, d); } prev.set(id, [x, y]); } }
console.log(`生物：${n} 個取樣，相鄰兩幀位移差 > 2px 的 ${jumps}（${(jumps / n * 100).toFixed(2)}%），單幀移動 > 6px 的 ${big}（${(big / n * 100).toFixed(2)}%）`);
// 生物：正在游的中途停住（前後半秒都在游，這一幀卻沒動）。快照晚到、畫面沒有東西可以補的時候會這樣
let stall = 0, moving = 0; const hist = new Map<number, number[]>();
for (const r of L) for (const [id, x, y] of r[5]) { const p = prev2.get(id); if (p) { const h = hist.get(id) ?? []; h.push(Math.hypot(x - p[0], y - p[1])); hist.set(id, h); } prev2.set(id, [x, y]); }
for (const h of hist.values()) for (let i = 15; i < h.length - 15; i++) { let path = 0; for (let k = i - 15; k <= i + 15; k++) path += h[k]; if (path > 3) { moving++; if (h[i] < 0.005) stall++; } }   // 前後半秒內有游超過 3 像素的才算「游動中」
console.log(`生物：游動中的 ${moving} 幀裡，停住沒動的 ${stall} 幀（${(stall / Math.max(1, moving) * 100).toFixed(1)}%）`);
await browser.close(); web.close(); (ps as { close?: () => void }).close?.(); process.exit(0);
