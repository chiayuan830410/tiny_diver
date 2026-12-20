// 連線測試：開一個本機的配對伺服器和兩個瀏覽器，房主開房、另一人加入，玩到結算。執行：npm run e2e
import { chromium } from 'playwright-core';
import { PeerServer } from 'peer';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.map': 'application/json' };
const peerServer = PeerServer({ port: 9100, host: '127.0.0.1', path: '/' });
const web = http.createServer((q, r) => {
  let p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  if (p.endsWith('/')) p += 'index.html';
  fs.readFile(p, (e, b) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'text/plain' }); r.end(b); } });
}).listen(9101, '127.0.0.1');
const URL0 = 'http://127.0.0.1:9101/?ps=127.0.0.1:9100';

let pass = 0, fail = 0;
const check = (name, ok, extra = '') => { if (ok) pass++; else fail++; console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : '  ' + extra)); };
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-features=WebRtcHideLocalIpsWithMdns'] });
const errors = [];
async function open(name, viewport) {
  const ctx = await browser.newContext({ viewport, permissions: ['clipboard-read', 'clipboard-write'] });
  const pg = await ctx.newPage();
  pg.on('pageerror', e => errors.push(name + ': ' + e));
  pg.on('response', r => { if (r.status() >= 400 && !r.url().includes('favicon')) errors.push(name + ': ' + r.status() + ' ' + r.url()); });
  return pg;
}
try {
  const host = await open('host', { width: 960, height: 540 }), guest = await open('guest', { width: 740, height: 360 });
  await host.goto(URL0); await host.fill('#inName', '房主'); await host.click('#btnHost');
  await host.waitForSelector('#scrLobby:not(.hidden)', { timeout: 10000 });
  const code = (await host.textContent('#lobbyCode')).trim();
  check('開房間，拿到 4 個字的房間碼', /^[A-Z0-9]{4}$/.test(code), code);
  await host.click('#btnCopy');
  const link = await host.evaluate(() => navigator.clipboard.readText());
  check('一鍵複製邀請連結', link.includes('room=' + code), link);

  await guest.goto(URL0 + '&room=' + code);
  check('邀請連結會自動填好房間碼', (await guest.inputValue('#inCode')) === code);
  await guest.fill('#inName', 'yy'); await guest.click('#btnJoin');
  await guest.waitForSelector('#scrLobby:not(.hidden)', { timeout: 15000 });
  await host.waitForFunction(() => document.querySelectorAll('#lobbyList li').length === 2, null, { timeout: 5000 });
  check('兩個人都在房間名單上', (await guest.$$('#lobbyList li')).length === 2);

  const bad = await open('bad', { width: 800, height: 450 });
  await bad.goto(URL0); await bad.fill('#inCode', 'ZZZ9'); await bad.click('#btnJoin');
  await bad.waitForFunction(() => document.querySelector('#menuMsg').textContent.includes('找不到'), null, { timeout: 15000 }).catch(() => {});
  check('不存在的房間會顯示找不到', (await bad.textContent('#menuMsg')).includes('找不到'));
  await bad.close();

  await host.click('#btnStart');
  await guest.waitForFunction(() => window.__dtg.S.on && window.__dtg.S.divers.size === 2, null, { timeout: 5000 });
  check('手機大小的螢幕畫面放大並鋪滿（740×360 → 278×135）', await guest.evaluate(() => { const c = document.querySelector('#cv'); return c.width === 278 && c.height === 135; }));
  check('一開始在船上（入水階段）', await host.evaluate(() => __dtg.HOST.g.ph === -1 && [...__dtg.HOST.g.divers.values()].every(d => d.y < 0)));
  await host.waitForFunction(() => [...__dtg.HOST.g.divers.values()].every(d => d.lock <= 0), null, { timeout: 8000 });
  await host.screenshot({ path: '/tmp/e2e_entry.png' });

  const gid = await guest.evaluate(() => __dtg.S.myId);
  const x0 = await host.evaluate(id => __dtg.HOST.g.divers.get(id).x, gid);
  await guest.keyboard.down('KeyD'); await guest.keyboard.down('KeyS'); await guest.waitForTimeout(1500); await guest.keyboard.up('KeyD'); await guest.keyboard.up('KeyS');
  const p1 = await host.evaluate(id => { const d = __dtg.HOST.g.divers.get(id); return [d.x, d.y]; }, gid);
  check('客人按鍵，房主那邊的潛水員跟著動', p1[0] > x0 + 40 && p1[1] > 40, JSON.stringify([x0, p1]));
  const seen = await guest.evaluate(id => { const d = __dtg.S.divers.get(id); return [d.x, d.y]; }, gid);
  check('客人收到自己的新位置', Math.abs(seen[0] - p1[0]) < 12);

  // 客人摸一隻放在面前的海星（教練看不到的位置），兩邊分數一致
  await host.evaluate(id => { const g = __dtg.HOST.g, d = g.divers.get(id); g.ph = 0; g.noSpawn = true; g.cr.length = 0; g.coach.stop = 1e9; g.coach.timer = 1e9; g.coach.st = 0; g.gt = 1e9; g.coach.x = 0; g.coach.y = 180;
    d.x = -40; d.y = 180; d.face = 1; __dtg.addCreature(g, 'star', d.x + 22, d.y); }, gid);
  await guest.keyboard.down('Space'); await guest.waitForTimeout(1200); await guest.keyboard.up('Space'); await guest.waitForTimeout(800);
  const sc = await host.evaluate(id => __dtg.HOST.g.divers.get(id).score, gid);
  check('客人蓄力摸到海星，有距離加成', sc >= 5 && sc <= 25, 'score=' + sc);
  check('客人畫面上的分數一樣', await guest.evaluate(id => __dtg.S.divers.get(id).score, gid) === sc);
  check('客人只收到附近的生物', await guest.evaluate(() => __dtg.S.cr.length) === 1);

  // 水推音樂：拿到水推時開始，結束就停
  check('平常沒有水推音樂', await guest.evaluate(() => __dtg.dpvMusicOn()) === false);
  await host.evaluate(id => { __dtg.HOST.g.divers.get(id).dpv = 1.5; }, gid);
  await guest.waitForTimeout(500);
  check('拿到水推，自己聽得到音樂；別人不會', await guest.evaluate(() => __dtg.dpvMusicOn()) === true && await host.evaluate(() => __dtg.dpvMusicOn()) === false);
  await guest.waitForTimeout(1800);
  check('水推結束音樂就停', await guest.evaluate(() => __dtg.dpvMusicOn()) === false);
  // 魚群：每一隻都是獨立的生物，傳到客人那邊也是一隻一隻
  await host.evaluate(id => { const g = __dtg.HOST.g, d = g.divers.get(id); __dtg.school(g, 'jack', d.x + 30, 120, 30); }, gid);
  await guest.waitForTimeout(600);
  check('魚群一隻一隻傳到客人那邊', await guest.evaluate(() => __dtg.S.cr.filter(v => v.s[1] === __dtg.SP.jack).length) === 30);
  await guest.screenshot({ path: '/tmp/e2e_guest.png' });

  // 直接跳到水面等船：客人在教練旁邊，房主離很遠
  await host.evaluate(id => { const g = __dtg.HOST.g; g.ph = 4; g.pt = 1.5; g.coach.y = 7; for (const d of g.divers.values()) { d.y = 7; d.x = d.id === id ? g.coach.x - 12 : g.coach.x - 150; } }, gid);
  await guest.waitForSelector('#scrResult:not(.hidden)', { timeout: 12000 });
  const rows = await guest.$$eval('#resList li', els => els.map(e => e.textContent));
  check('結算：客人第一名，房主沒上船', rows.length === 2 && rows[0].includes('yy') && rows[1].includes('沒上船'), JSON.stringify(rows));
  check('結算第一頁是名次和圖鑑在一起', await guest.isVisible('#resList') && await guest.isVisible('#dex') && !(await guest.isVisible('#diveLog')) && (await guest.$$('#resTabs button')).length === 2);
  await guest.click('#resTabs button[data-pg="1"]');
  const logTxt = await guest.textContent('#diveLog');
  check('潛水日誌：深度、水溫、氣瓶、潛伴、摸到的生物', /最大深度/.test(logTxt) && /°C/.test(logTxt) && /200 → \d+ bar/.test(logTxt) && logTxt.includes('教練、房主') && logTxt.includes('海星 ×1') && logTxt.includes('傑克魚'), logTxt.slice(0, 200));
  check('潛水日誌有側面圖', await guest.evaluate(() => { const p = document.querySelector('#diveLog svg polyline'); return !!p && p.getAttribute('points').split(' ').length > 5; }));
  await guest.screenshot({ path: '/tmp/e2e_log.png' });
  await guest.click('#resTabs button[data-pg="0"]');
  check('結算標題是上船結算', (await guest.textContent('#scrResult h1')) === '上船結算');
  const dex1 = await guest.textContent('#dexTitle');
  check('圖鑑解鎖了海星', /圖鑑 1／103/.test(dex1), dex1);
  check('圖鑑存在瀏覽器裡（跨局累積）', await guest.evaluate(() => JSON.parse(localStorage.getItem('dtg-dex')).includes('star')));
  await guest.screenshot({ path: '/tmp/e2e_result.png' });

  // 再潛一支；客人直接關掉分頁，房主名單會把他移除
  await host.click('#btnAgain');
  await guest.waitForFunction(() => window.__dtg.S.on, null, { timeout: 5000 });
  check('再潛一支：兩邊都重新開始', await host.evaluate(() => __dtg.HOST.g.divers.size) === 2);
  await guest.close();
  await host.waitForFunction(() => __dtg.HOST.g && __dtg.HOST.g.divers.size === 1, null, { timeout: 15000 }).catch(() => {});
  check('客人關掉分頁後被移出這一局', await host.evaluate(() => __dtg.HOST.g.divers.size) === 1);
  // ---- 手機的三種操作方式（單機、觸控螢幕） ----
  const mctx = await browser.newContext({ viewport: { width: 780, height: 360 }, hasTouch: true, isMobile: true });
  const m = await mctx.newPage(); m.on('pageerror', e => errors.push('mobile: ' + e));
  await m.goto(URL0); await m.tap('#btnCtlMove'); await m.tap('#btnCtlTouch'); await m.tap('#btnCtlAssist');
  check('三個開關切換後文字會變', (await m.textContent('#btnCtlMove')) === '游：傾斜手機' && (await m.textContent('#btnCtlTouch')) === '摸：彈弓' && (await m.textContent('#btnCtlAssist')) === '自動跟教練：開');
  await m.reload();
  check('操作方式的設定會記住', await m.evaluate(() => __dtg.CTL.tilt && __dtg.CTL.sling && __dtg.CTL.assist) && (await m.textContent('#btnCtlTouch')) === '摸：彈弓');
  await m.tap('#btnSolo'); await m.waitForFunction(() => __dtg.HOST.g && [...__dtg.HOST.g.divers.values()][0].lock <= 0, null, { timeout: 8000 });
  check('傾斜＋彈弓：不顯示搖桿和「摸」鍵，有校正鍵', !(await m.isVisible('#btnTouch')) && !(await m.isVisible('#joyzone')) && await m.isVisible('#btnRecenter') && await m.isVisible('#slingzone'));
  const lay = await m.evaluate(() => { const r = document.getElementById('stage').getBoundingClientRect(), v = id => { const e = document.getElementById(id); return !!e && getComputedStyle(e).display !== 'none'; }; return { w: r.width, h: r.height, cw: document.getElementById('cv').width, ch: document.getElementById('cv').height, bar: v('bar'), scores: v('scores'), air: v('air') }; });
  check('手機全螢幕：遊戲畫面鋪滿螢幕（780×360）', lay.w >= 778 && lay.h >= 358 && lay.ch === 135 && lay.cw > 240 && lay.cw <= 320, JSON.stringify(lay));
  check('手機資訊列：只有一條，排名和右上的殘壓區收起來', lay.bar && !lay.scores && !lay.air, JSON.stringify(lay));
  const prep = () => m.evaluate(() => { const g = __dtg.HOST.g, d = g.divers.get('H'); g.ph = 0; g.noSpawn = true; g.cr.length = 0; g.coach.stop = 1e9; g.coach.timer = 1e9; g.coach.st = 0; g.gt = 1e9; g.coach.x = 0; g.coach.y = 150; d.x = -130; d.y = 100; d.face = -1; d.score = 0; });
  await prep(); await m.waitForTimeout(3500);
  const bar = await m.evaluate(() => ['barScore', 'barAirN', 'barDepth', 'barTime'].map(id => document.getElementById(id).textContent));
  check('手機資訊列：有分數、殘壓、深度、剩餘時間', bar[0] !== '' && +bar[1] > 0 && / m$/.test(bar[2]) && /^\d:\d\d$/.test(bar[3]), JSON.stringify(bar));
  await m.screenshot({ path: '/tmp/e2e_phone_hud.png' });
  const near = await m.evaluate(() => { const g = __dtg.HOST.g, d = g.divers.get('H'); return Math.hypot(d.x - g.coach.x, d.y - g.coach.y); });
  check('自動跟教練：沒操作時自己游到教練旁邊', near < 40, 'dist=' + near.toFixed(0));
  await m.evaluate(() => { __dtg.CTL.assist = false; });
  const tiltTo = (b, g) => m.evaluate(([b, g]) => window.dispatchEvent(new DeviceOrientationEvent('deviceorientation', { alpha: 0, beta: b, gamma: g })), [b, g]);
  await m.tap('#btnRecenter'); await tiltTo(10, 5); await m.waitForTimeout(300);
  const tp0 = await m.evaluate(() => { const d = __dtg.HOST.g.divers.get('H'); return [d.x, d.y]; });
  await m.waitForTimeout(500); const tp1 = await m.evaluate(() => { const d = __dtg.HOST.g.divers.get('H'); return [d.x, d.y]; });
  check('傾斜：拿著不動時潛水員不動', Math.hypot(tp1[0] - tp0[0], tp1[1] - tp0[1]) < 2, JSON.stringify([tp0, tp1]));
  await tiltTo(10 + 22, 5 + 22); await m.waitForTimeout(800);
  const tp2 = await m.evaluate(() => { const d = __dtg.HOST.g.divers.get('H'); return [d.x, d.y]; });
  check('傾斜：手機一傾，潛水員就游', Math.hypot(tp2[0] - tp1[0], tp2[1] - tp1[1]) > 20, JSON.stringify([tp1, tp2]));
  await tiltTo(10, 5);
  await m.evaluate(() => { const g = __dtg.HOST.g, d = g.divers.get('H'); d.x = -130; d.y = 100; d.face = -1; g.coach.x = 0; __dtg.addCreature(g, 'star', d.x + 28, d.y); });
  const cdp = await mctx.newCDPSession(m), touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  await touch('touchStart', 600, 200); await touch('touchMove', 560, 200); await touch('touchMove', 505, 200);
  await m.waitForTimeout(1150);
  check('彈弓：往左拉，潛水員轉向右邊並蓄力', await m.evaluate(() => { const d = __dtg.HOST.g.divers.get('H'); return d.face === 1 && d.ch > 0.9; }));
  check('彈弓：拉的時候有拉線', await m.isVisible('#slingline'));
  await touch('touchEnd', 505, 200); await m.waitForTimeout(600);
  check('彈弓：放開就伸手，摸到右邊的海星', await m.evaluate(() => __dtg.HOST.g.divers.get('H').score) >= 5);
  await m.screenshot({ path: '/tmp/e2e_mobile.png' }); await mctx.close();
  check('沒有網頁錯誤、沒有載入失敗的檔案', errors.length === 0, errors.join(' | '));
} catch (e) { fail++; console.log('FAIL 測試中斷：' + e.message); }
console.log(`\n${pass} pass, ${fail} fail`);
await browser.close(); web.close(); peerServer.close?.();
process.exit(fail ? 1 : 0);
