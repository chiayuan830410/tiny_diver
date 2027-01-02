// 連線測試：開一個本機的配對伺服器和兩個瀏覽器，房主開房、另一人加入，玩到結算。執行：npm run e2e
import { chromium, type ViewportSize } from 'playwright-core';
import { PeerServer } from 'peer';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');   // build 出來的網站
const MIME: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.map': 'application/json' };
// 分片（--shard=2/3：分成 3 份裡的第 2 份）：GitHub 上幾台機器各跑一份，整個檢查才不用等最慢的這一支從頭跑完。不帶就全部跑
const args = process.argv.slice(2), asked = /^--shard=(\d+)\/(\d+)$/.exec(args[0] ?? '');
const [shard, shards] = asked ? [+asked[1], +asked[2]] : [1, 1];
if (args.length > (asked ? 1 : 0) || shard < 1 || shard > shards) throw new Error('只認得 --shard=第幾份/共幾份（例如 --shard=1/3）：' + args.join(' '));
const PORT = 9100 + 10 * (shard - 1);   // 每一份用自己的兩個 port（配對伺服器、網站）：本機幾份同時跑才不會撞
const peerServer = PeerServer({ port: PORT, host: '127.0.0.1', path: '/' });
/** 配對伺服器上，每個人最近一次連上來的那條線（要測「跟配對伺服器斷線」就從這裡切斷）；n：連上來幾次了 */
const onBroker = new Map<string, { n: number; cut: () => void }>();
peerServer.on('connection', c => { const id = c.getId(); onBroker.set(id, { n: (onBroker.get(id)?.n ?? 0) + 1, cut: () => c.getSocket()?.terminate() }); });
const web = http.createServer((q, r) => {
  let p = path.join(ROOT, decodeURIComponent(q.url!.split('?')[0]));
  if (p.endsWith('/')) p += 'index.html';
  fs.readFile(p, (e, b) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'text/plain' }); r.end(b); } });
}).listen(PORT + 1, '127.0.0.1');
const URL0 = `http://127.0.0.1:${PORT + 1}/?ps=127.0.0.1:${PORT}&dive=boat`;   // 固定白天船潛（沒指定時船潛／岸潛、白天／夜潛各一半）
const PH = { ENTRY: 0, BOTTOM: 1, DEPLOY: 2, STOP: 3, ASCEND: 4, BOAT: 5 };
// 畫面大小、距離都從 rules.ts 來（build 出來的那一份）；測試裡的距離還是照上一版的像素寫，用 o() 換成現在的像素
const RULES = await import('../dist/js/rules.js?v=' + JSON.parse(fs.readFileSync(path.join(ROOT, 'js/version.json'), 'utf8')).version) as typeof import('../src/rules.js'), o = RULES.o;   // 跟 src/sim/types.ts 一樣，階段從 0 開始

let pass = 0, fail = 0;
const check = (name: string, ok: boolean, extra = '') => { if (ok) pass++; else fail++; console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : '  ' + extra)); };
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-features=WebRtcHideLocalIpsWithMdns'] });
const errors: string[] = [];
// 白天船潛五局各有一局會有人掉一隻蛙鞋、掉配重帶，每個人各有 1/5 會面鏡進水（規格 3a），其他測試量游泳、看畫面會被影響：網址沒有寫 fin=1、belt=1、mask=1 的網頁設成不會發生，寫了的設成一定發生；海底垃圾也一樣，沒寫 litter=1 的沒有垃圾，寫了的是真實回報裡最髒的那一次
// 第一次下水教學（規格第 2 節）會蓋在畫面上，網址沒有寫 teach=1 的都當成教過了；空白頁、連不上的錯誤頁不能存東西，略過
const plainContext = browser.newContext.bind(browser);
browser.newContext = async opts => { const c = await plainContext(opts); await c.addInitScript(() => { if (!location.search.includes('teach=1') && location.protocol === 'http:') localStorage.setItem('dtg-taught', '1'); let dtg: any; Object.defineProperty(window, '__dtg', { get: () => dtg, set: v => { dtg = v; v.rules.LOST_FIN.chance = location.search.includes('fin=1') ? 1 : 0; v.rules.LOST_BELT.chance = location.search.includes('belt=1') ? 1 : 0; v.rules.MASK_FLOOD.chance = location.search.includes('mask=1') ? 1 : 0; v.rules.CURRENT.chance = location.search.includes('drift=1') ? 1 : 0; v.rules.LITTER.perMinute = [location.search.includes('litter=1') ? 1.42 : 0]; } }); }); return c; };
async function open(name: string, viewport: ViewportSize) {
  const ctx = await browser.newContext({ viewport, permissions: ['clipboard-read', 'clipboard-write'] });
  const pg = await ctx.newPage();
  pg.on('pageerror', e => errors.push(name + ': ' + e));
  pg.on('response', r => { if (r.status() >= 400 && !r.url().includes('favicon')) errors.push(name + ': ' + r.status() + ' ' + r.url()); });
  return pg;
}
type Page = Awaited<ReturnType<typeof open>>;
/** 停住一個網頁（像瀏覽器當掉、手機切到別的 App）；回傳的函式讓它醒來 */
const stop = async (p: Awaited<ReturnType<typeof open>>) => { const c = await p.context().newCDPSession(p); await c.send('Debugger.enable'); await c.send('Debugger.pause'); return async () => { await c.send('Debugger.disable'); await c.detach(); }; };
// ---- 電腦版、手機版的房間和結算都要量的（規格第 2、10 節） ----
/** 房間：按鈕、黑板、名牌都在畫面裡，互相沒有蓋到 */
const roomFits = (p: Page) => p.evaluate(() => {
  const at = [...document.querySelectorAll<HTMLElement>('#roster li,#roomSign,#btnStart,#count,#btnLeave')].filter(e => e.offsetParent !== null).map(e => ({ n: e.id || e.textContent!, r: e.getBoundingClientRect() })), bad: string[] = [];
  at.forEach(({ n, r }, i) => {
    if (r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight) bad.push(n + ' 超出畫面');
    for (const o of at.slice(i + 1)) if (r.left < o.r.right - 1 && o.r.left < r.right - 1 && r.top < o.r.bottom - 1 && o.r.top < r.bottom - 1) bad.push(n + ' 蓋到 ' + o.n);
  });
  return bad.join();
});
const cellOf = (k: string) => `#dex > [data-key=${k}]`;
const more = (p: Page) => p.evaluate(() => { const e = document.getElementById('dexMore'), o = document.querySelector('#dex > .open'); if (!e || !o) return ''; const r = e.getBoundingClientRect(), g = document.getElementById('dex')!.getBoundingClientRect(); return (r.top >= o.getBoundingClientRect().bottom && r.width > g.width - 8 && r.right <= innerWidth ? '' : '位置不對 ') + e.querySelector('h4')!.textContent; });
const chips = '#diveLog [data-key]', dexNoOf = (p: Page, name: string) => p.evaluate(n => ((window as any).__dtg.SPECIES as { name: string; parked?: boolean }[]).filter(s => !s.parked).findIndex(s => s.name === n) + 1, name);
const card = (p: Page) => p.evaluate(() => { const e = document.getElementById('dexCard')!, r = e.getBoundingClientRect(); return e.classList.contains('hidden') ? '' : (r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && e.querySelector('canvas')!.width > 0 ? '' : '超出畫面 ') + e.textContent; });
const wantOf = async (p: Page, i: number) => { const n = (await p.locator(chips).nth(i).textContent())!.split(' ×')[0]; return 'No.' + String(await dexNoOf(p, n)).padStart(3, '0') + n; };

// ---- 兩個人同一個房間從開房玩到結算、再潛一支（規格第 1、2、8.4、10 節）：後面的每一步都接著前面留下的房間、名字、分數，拆不開 ----
async function lobbyToResult() {
  const host = await open('host', { width: 960, height: 540 }), guest = await open('guest', { width: 740, height: 360 });
  await host.goto(URL0); await host.fill('#inName', '房主'); await host.click('#btnHost');
  await host.waitForSelector('#scrLobby:not(.hidden)', { timeout: 10000 });
  const code = (await host.textContent('#lobbyCode'))!.trim();
  check('開房間，拿到 4 個字的房間碼', /^[A-Z0-9]{4}$/.test(code), code);
  await host.click('#btnCopy');
  const link = await host.evaluate(() => navigator.clipboard.readText());
  check('一鍵複製邀請連結', link.includes('room=' + code), link);

  await guest.goto(URL0 + '&room=' + code);
  // ---- 打開邀請連結（規格第 1 節）：沒取過名字的人先取名 ----
  check('邀請連結：沒名字的人看到邀請的畫面', (await guest.textContent('#inviteCode')) === code && await guest.isVisible('#invite') && await guest.isVisible('#btnMenu'));
  check('邀請連結：不顯示開房間、房間碼、單機練習', !(await guest.isVisible('#btnHost')) && !(await guest.isVisible('#inCode')) && !(await guest.isVisible('#btnSolo')));
  await guest.setViewportSize({ width: 1280, height: 720 });
  check('邀請連結：電腦版的加入按鈕跟名字那一格一樣寬', await guest.evaluate(() => { const w = (id: string) => Math.round(document.getElementById(id)!.getBoundingClientRect().width); return w('btnJoin') === w('inName'); }));
  await guest.setViewportSize({ width: 740, height: 360 });
  await guest.click('#btnMenu');
  check('邀請連結：可以回主選單，房間碼還填著', await guest.isVisible('#btnHost') && !(await guest.isVisible('#invite')) && (await guest.inputValue('#inCode')) === code);
  await guest.reload();
  await guest.click('#btnJoin');
  check('邀請連結：名字空著不會加入', (await guest.textContent('#menuMsg')) === '先取個名字' && await guest.isVisible('#invite') && (await host.$$('#lobbyList li')).length === 1);
  await guest.fill('#inName', 'yy'); await guest.click('#btnJoin');
  await guest.waitForSelector('#scrLobby:not(.hidden)', { timeout: 15000 });
  await host.waitForFunction(() => document.querySelectorAll('#lobbyList li').length === 2, null, { timeout: 5000 });
  check('兩個人都在房間名單上', (await guest.$$('#lobbyList li')).length === 2);

  // ---- 在房間裡改名字（規格第 1 節） ----
  const names = (p: Awaited<ReturnType<typeof open>>) => p.evaluate(() => [...document.querySelectorAll('#lobbyList li')].map(li => li.querySelector('b, span')!.textContent!.trim()).join());
  const sees = (p: Awaited<ReturnType<typeof open>>, want: string) => p.waitForFunction((w: string) => [...document.querySelectorAll('#lobbyList li')].map(li => li.querySelector('b, span')!.textContent!.trim()).join() === w, want, { timeout: 5000 }).then(() => true, () => false);
  check('改名、換造型：只有自己那一格有按鈕', await guest.evaluate(() => { const b = document.querySelectorAll('#lobbyList button'); return b.length === 2 && b[0].closest('li') === document.querySelectorAll('#lobbyList li')[1]; }));
  await guest.click('#lobbyList [data-do=name]'); await guest.fill('#lobbyList input', '海膽殺手'); await guest.press('#lobbyList input', 'Enter');
  check('加入的人改名：兩邊的名單都更新', await sees(host, '房主,海膽殺手') && await sees(guest, '房主,海膽殺手'), await names(host) + ' / ' + await names(guest));
  check('改名：記住，下次打開直接帶入', await guest.evaluate(() => localStorage.getItem('dtg-name')) === '海膽殺手');
  await host.click('#lobbyList [data-do=name]'); await host.fill('#lobbyList input', '打到一半');
  await guest.click('#lobbyList [data-do=name]'); await guest.fill('#lobbyList input', 'yy'); await guest.click('#lobbyList form button');
  check('改名：打到一半時名單更新，打的字還在', await host.waitForFunction(() => document.querySelectorAll('#lobbyList li')[1].textContent!.includes('yy'), null, { timeout: 5000 }).then(() => true, () => false) && await host.evaluate(() => { const i = document.querySelector<HTMLInputElement>('#lobbyList input'); return i?.value === '打到一半' && document.activeElement === i; }));
  await host.press('#lobbyList input', 'Escape');
  check('改名：按 Esc 取消，名字不變', await sees(host, '房主,yy'), await names(host));
  await host.click('#lobbyList [data-do=name]'); await host.fill('#lobbyList input', '  '); await host.press('#lobbyList input', 'Enter');
  check('改名：清空再確定等於沒改', await sees(host, '房主,yy') && await sees(guest, '房主,yy'), await names(guest));
  await host.click('#lobbyList [data-do=name]'); await host.fill('#lobbyList input', '房主A'); await host.click('#lobbyList form button');
  check('房主改名：兩邊的名單都更新', await sees(host, '房主A,yy') && await sees(guest, '房主A,yy'), await names(guest));

  // ---- 換造型（規格第 1 節「選造型」） ----
  const looksOf = (p: Awaited<ReturnType<typeof open>>) => p.evaluate(() => __dtg.S.roster.map(q => q.look).join());
  const wears = (p: Awaited<ReturnType<typeof open>>, want: string) => p.waitForFunction((w: string) => __dtg.S.roster.map(q => q.look).join() === w, want, { timeout: 5000 }).then(() => true, () => false);
  check('造型：沒選過的是短髮', await looksOf(guest) === 'short,short', await looksOf(guest));
  await guest.click('#lobbyList [data-do=look]'); await guest.click('#lookList [data-look=pony]');
  check('換造型：兩邊都看到，選完小框就關掉', await wears(host, 'short,pony') && await wears(guest, 'short,pony') && !(await guest.isVisible('#lookPick')), await looksOf(host));
  check('換造型：記在這台裝置', await guest.evaluate(() => localStorage.getItem('dtg-look')) === 'pony');
  await host.click('#lobbyList [data-do=look]'); await host.keyboard.press('Escape');
  check('換造型：按 Esc 關掉，不換', !(await host.isVisible('#lookPick')) && await looksOf(host) === 'short,pony');
  await host.click('#lobbyList [data-do=look]'); await host.click('#lookList [data-look=long]');
  check('房主換造型：兩邊都看到', await wears(host, 'long,pony') && await wears(guest, 'long,pony'), await looksOf(guest));

  const bad = await open('bad', { width: 800, height: 450 });
  await bad.goto(URL0 + '&room=ZZZ9'); await bad.fill('#inName', '迷路'); await bad.click('#btnJoin');
  const lost = () => bad.waitForFunction(() => document.querySelector('#menuMsg')!.textContent.includes('找不到'), null, { timeout: 15000 }).then(() => true, () => false);
  check('邀請連結：房間不存在，回到主選單寫出原因', await lost() && await bad.isVisible('#btnHost') && !(await bad.isVisible('#invite')));
  await bad.reload();
  check('邀請連結：取過名字的人直接加入，房間不存在也寫出原因', await lost() && await bad.isVisible('#btnHost'));
  await bad.goto(URL0 + '&room=AB');
  check('邀請連結：房間碼不是 4 個字，當成一般打開', await bad.isVisible('#btnHost') && !(await bad.isVisible('#invite')) && (await bad.textContent('#menuMsg')) === '');
  await bad.goto(URL0); await bad.fill('#inCode', 'ZZZ9'); await bad.click('#btnJoin');
  await bad.waitForFunction(() => document.querySelector('#menuMsg')!.textContent.includes('找不到'), null, { timeout: 15000 }).catch(() => {});
  check('不存在的房間會顯示找不到', (await bad.textContent('#menuMsg'))!.includes('找不到'));
  await bad.close();

  for (const p of [host, guest]) await p.evaluate(() => {   // 記教練在畫面上什麼時候站著、什麼時候碰到水，那時候第一個潛水員在不在甲板上
    const log = (window.__poses = { coach: [] }).coach as string[], look = () => { const S = __dtg.S; if (S.on && !S.fresh) { const k = __dtg.coachStanding() ? '跨出去' : '水裡'; if (log[log.length - 1] !== k) log.push(k); if (k === '水裡' && log.length < 9) { log.push([...S.divers.values()].every(d => d.ry < 0) ? '潛水員還沒下水' : '潛水員先下水'); return; } } requestAnimationFrame(look); };
    look();
  });
  await host.click('#btnStart');
  await guest.waitForSelector('#countN', { state: 'visible', timeout: 3000 });
  check('倒數中不能改名、不能換造型', !(await host.$('#lobbyList button')) && !(await guest.$('#lobbyList button')));
  check('房間裡倒數：兩邊都看到數字，遊戲還沒開始', await host.isVisible('#countN') && await host.evaluate(() => !__dtg.HOST.g && !__dtg.S.on) && !(await host.isVisible('#btnStart')));
  await guest.waitForFunction(() => window.__dtg.S.on && window.__dtg.S.divers.size === 2, null, { timeout: 9000 });
  const phoneW = Math.round(RULES.PHONE_VIEW_H * 740 / 360);   // 手機：高度固定，寬度照螢幕比例
  check(`手機大小的螢幕畫面放大並鋪滿（740×360 → ${phoneW}×${RULES.PHONE_VIEW_H}）`, await guest.evaluate(([w, h]) => { const c = document.querySelector<HTMLCanvasElement>('#cv')!, v = __dtg.view; return v.W === w && v.H === h && c.width === Math.round(w * v.res) && c.height === Math.round(h * v.res) && v.res <= 1; }, [phoneW, RULES.PHONE_VIEW_H]));
  // 電腦、平板的視窗不是 16:9 也要鋪滿（規格第 2 節「邏輯解析度」）：左右固定，上下照比例；直放的平板看得到整個海之後才縮左右
  for (const [w, h, W, H] of [[1911, 932, 2000, 975], [1440, 900, 2000, 1250], [2560, 1080, 2000, 844], [820, 1180, 1442, 2075], [1280, 720, 2000, 1125]] as const) {
    await guest.setViewportSize({ width: w, height: h });
    await guest.waitForFunction(([W, H]) => __dtg.view.W === W && __dtg.view.H === H, [W, H], { timeout: 3000 }).catch(() => {});   // 視窗變了之後，瀏覽器晚一點才通知網頁；等不到就讓下面的檢查報出來
    const v = await guest.evaluate(() => { const r = document.getElementById('stage')!.getBoundingClientRect(); return { gapX: innerWidth - r.width, gapY: innerHeight - r.height, W: __dtg.view.W, H: __dtg.view.H }; });
    check(`遊戲畫面鋪滿視窗，不留黑邊（${w}×${h} → ${W}×${H}）`, v.gapX === 0 && v.gapY === 0 && v.W === W && v.H === H, JSON.stringify(v));
  }
  await guest.setViewportSize({ width: 740, height: 360 });
  check('一開始在船上（入水階段）、白天船潛', await host.evaluate(PH => __dtg.HOST.g.ph === PH.ENTRY && __dtg.HOST.g.seed > 0 && !__dtg.HOST.g.night && [...__dtg.HOST.g.divers.values()].every(d => d.y < 0), PH));
  await host.waitForFunction(() => [...__dtg.HOST.g.divers.values()].every(d => d.lock <= 0), null, { timeout: 12000 });
  await host.screenshot({ path: '/tmp/e2e_entry.png' });
  for (const [who, p] of [['房主', host], ['客人', guest]] as const) { const log = await p.evaluate(() => window.__poses!.coach.join()); check(`船潛教練先跨步入水，${who}的畫面：跨出去、碰到水時潛水員都還沒下水`, log === '跨出去,水裡,潛水員還沒下水', log); }

  const gid = await guest.evaluate(() => __dtg.S.myId), hid = await host.evaluate(() => __dtg.S.myId);
  const [x0, swim0] = await host.evaluate(id => [__dtg.HOST.g.divers.get(id)!.x, __dtg.HOST.g.time], gid);
  await guest.keyboard.down('KeyD'); await guest.keyboard.down('KeyS');
  const swam = await host.waitForFunction(([id, x, y]) => { const g = __dtg.HOST.g, d = g.divers.get(id)!; return d.x > x && d.y > y && g.time; }, [gid, x0 + o(40), o(40)] as const, { timeout: 15000 }).then(h => h.jsonValue(), () => Infinity) as number;
  await guest.keyboard.up('KeyD'); await guest.keyboard.up('KeyS');
  const p1 = await host.evaluate(id => { const d = __dtg.HOST.g.divers.get(id)!; return [d.x, d.y]; }, gid);
  check('客人按鍵，房主那邊的潛水員跟著動（遊戲時間 2 秒內斜著游 40 像素遠）', swam - swim0 < 2, JSON.stringify([x0, swim0, swam, p1]));   // 看遊戲時間：機器忙的時候房主一拍最多只算 0.1 秒，遊戲走得比時鐘慢
  const seen = await guest.evaluate(id => { const d = __dtg.S.divers.get(id)!; return [d.x, d.y]; }, gid);
  check('客人收到自己的新位置', Math.abs(seen[0] - p1[0]) < o(12));
  // 連線優化（規格 1）：兩條通道、連線診斷、自己先動
  // 機器忙的時候瀏覽器的計時器會少響，每秒算幾拍、送幾個快照都跟著變少，那不是連線壞了。所以不看「每秒幾個」，看同一段時間裡房主算了幾拍、送了幾個、客人收到幾個（規格 1「更新頻率」）。
  // 每秒結算連線診斷時（buf 是最後一個寫的）記一筆；beats 是同一個網頁裡另外放一個每秒 30 次的計時器響了幾次：機器再忙，房主的拍數也要跟它差不多
  for (const p of [host, guest]) await p.evaluate(() => {
    const { S, NET, HOST } = __dtg, log: NetLog[] = window.__net = []; let beats = 0, buf = 0;
    setInterval(() => { beats++; }, 1000 / 30);
    Object.defineProperty(S.net, 'buf', { get: () => buf, set: (v: number) => { buf = v; log.push({ t: performance.now(), beats, ticks: HOST.tick, sent: [...NET.conns.values()][0]?._memo.n ?? 0, skip: S.net.skip, hz: S.net.hz, got: S.snapN - S.net.lost + S.net.late }); } });
  });
  /** 從現在起 n 個完整的結算秒：每一秒裡各多了多少 */
  const seconds = async (p: typeof host, n: number) => {
    const from = await p.evaluate(() => window.__net!.length);
    await p.waitForFunction(k => window.__net!.length > k, from + n, { timeout: 30000 });
    const log = (await p.evaluate(() => window.__net))!.slice(from, from + n + 1);
    return log.slice(1).map((b, i) => { const a = log[i]; return { ms: b.t - a.t, beats: b.beats - a.beats, ticks: b.ticks - a.ticks, sent: b.sent - a.sent, skip: b.skip, hz: b.hz, got: b.got - a.got }; });
  };
  type Second = Awaited<ReturnType<typeof seconds>>[number];
  const sum = (a: Second[], k: keyof Second) => a.reduce((t, r) => t + r[k], 0);
  /** 每 2 拍至少輪到一次（送出去，或因為積壓略過）、每秒不超過 15 個 */
  const paced = (a: Second[]) => a.every(r => r.sent + r.skip >= Math.floor(r.ticks / 2)) && sum(a, 'sent') + sum(a, 'skip') <= sum(a, 'ms') / 1000 * 15.2 + 2;
  /** 客人收到房主到現在為止送的（最後一個剛好掉了的話，等到比它新的） */
  const caughtUp = async () => { const sent = await host.evaluate(() => [...__dtg.NET.conns.values()][0]._memo.n as number); return guest.waitForFunction(n => __dtg.S.snapN >= n, sent - 1, { timeout: 5000 }).then(() => true, () => false); };
  /** 假裝房主那條通道塞住了／通了 */
  const jam = (on: boolean) => host.evaluate(on => { for (const c of __dtg.NET.fasts.values()) if (on) Object.defineProperty(c.dataChannel, 'bufferedAmount', { get: () => 99999, configurable: true }); else delete c.dataChannel.bufferedAmount; }, on);
  const missing = () => guest.evaluate(() => [__dtg.S.snapN, __dtg.S.net.lost - __dtg.S.net.late]);

  const net = await guest.evaluate(() => ({ fast: !!__dtg.NET.fast?.open, max: __dtg.NET.fast?.dataChannel?.maxRetransmits, ord: __dtg.NET.fast?.dataChannel?.ordered }));
  check('快通道開著，而且是不照順序、不重傳的', net.fast && net.max === 0 && net.ord === false, JSON.stringify([net.fast, net.max, net.ord]));
  const miss0 = await missing(), run = await seconds(host, 3), arrived = await caughtUp(), miss1 = await missing();
  check('房主每秒算 30 拍（跟同一個網頁裡每秒響 30 次的計時器比）', sum(run, 'ticks') >= sum(run, 'beats') * 0.9 - 2, JSON.stringify(run));
  check('房主每 2 拍送一次快照', paced(run) && sum(run, 'sent') > 0, JSON.stringify(run));
  check('房主送的快照客人都收得到（最多掉一成）', arrived && miss1[0] > miss0[0] && miss1[1] - miss0[1] <= (miss1[0] - miss0[0]) * 0.1, JSON.stringify([arrived, miss0, miss1]));
  const heard = await seconds(guest, 3), hud = await guest.evaluate(() => new Promise<[string, number]>(done => requestAnimationFrame(() => done([document.querySelector('#net')!.textContent!, __dtg.S.net.hz]))));
  check('客人的連線診斷有數字（延遲、每秒快照數），快照數就是那一秒真的收到的', heard.every(r => r.hz === r.got && r.got > 0) && /延遲 \d+ ms｜/.test(hud[0]) && hud[0].includes(`｜快照 ${hud[1]}/s｜`) && hud[0].includes('快通道'), JSON.stringify([heard, hud]));
  check('診斷列寫出線路是直連還是中繼', await guest.waitForFunction(() => /｜直連（線路 \d+ ms）/.test(document.querySelector('#net')!.textContent!), null, { timeout: 10000 }).then(() => true, () => false), (await guest.textContent('#net'))!);
  // 積壓就不送：假裝房主那條通道塞住了，房主應該停送快照；通了再恢復
  await jam(true); const stuck = await seconds(host, 2), jamHost = (await host.textContent('#net'))!, silent = await guest.waitForFunction(() => __dtg.S.net.hz === 0, null, { timeout: 5000 }).then(() => true, () => false);
  await jam(false); const flows = await seconds(host, 2), resumed = await caughtUp();
  check('通道塞住時房主不再往後面排快照，通了就恢復', sum(stuck, 'sent') === 0 && paced(stuck) && silent && /略過 [1-9]\d*\/s/.test(jamHost) && paced(flows) && sum(flows, 'sent') > sum(flows, 'skip') && resumed, JSON.stringify([stuck, silent, jamHost, flows, resumed]));
  check('房主的連線診斷', /房主｜畫面 \d+ fps｜1 人/.test((await host.textContent('#net'))!), (await host.textContent('#net'))!);
  const drawn = () => guest.evaluate(id => { const d = __dtg.S.divers.get(id)!; return [d.rx, d.ry, d.x, d.y]; }, gid);
  // 自己先動：按下去之後畫的第一幀就要動，而且這時候房主的快照一個都不送，會動只可能是本地算的。不用「幾毫秒內」：機器忙的時候一幀就可能超過
  const press = async (key: string) => {
    await jam(true); await caughtUp();
    await guest.evaluate(([id, key]) => new Promise<void>(ready => { window.__press = new Promise(done => {
      let last: [number, number, number] | undefined, down = false; addEventListener('keydown', e => { down ||= e.code === key; });
      const look = (now: number): void => { const d = __dtg.S.divers.get(id)!, cur: [number, number, number] = [now, d.rx, d.ch]; if (last && down) return done([last, cur]); last = cur; ready(); requestAnimationFrame(look); }; requestAnimationFrame(look);
    }); }), [gid, key]);
    await guest.keyboard.down(key); const [a, b] = (await guest.evaluate(() => window.__press))!;
    await jam(false);
    return { dt: Math.min((b[0] - a[0]) / 1000, 0.1), left: a[1] - b[1], from: a[2], ch: b[2] };   // 一幀最多算 0.1 秒（main.ts）
  };
  const go = await press('KeyA');
  check('自己先動：按下去的下一幀，畫面上的自己就照游速動了（不等房主）', Math.abs(go.left / (RULES.DIVER_SPEED * go.dt) - 1) < 0.1, JSON.stringify(go));
  await guest.waitForTimeout(900); await guest.keyboard.up('KeyA'); await guest.waitForTimeout(700);
  await host.evaluate(id => { const g = __dtg.HOST.g, d = g.divers.get(id)!; g.cr = g.cr.filter(c => Math.abs(c.x - d.x) - c.vw > __dtg.rules.o(80)); }, gid);   // 這次伸手只看動作，不要真的摸到東西
  const hold = await press('Space');
  await guest.waitForTimeout(500); await guest.keyboard.up('Space');
  // 伸手的動作只有零點幾秒：每一幀都看，看到「蓄力歸零、手伸出去」就算（原本固定等 80 毫秒才看一次，機器忙的時候那一幀還沒畫到，或已經收回去）
  const arm = await guest.evaluate(id => new Promise<[number, number]>(done => { const t0 = performance.now(); const look = () => { const d = __dtg.S.divers.get(id)!; if ((d.ch === 0 && d.ext > __dtg.rules.o(2)) || performance.now() - t0 > 1500) done([d.ch, d.ext]); else requestAnimationFrame(look); }; look(); }), gid);
  check('蓄力條本地先動：按下去的下一幀就開始蓄（不等房主）', hold.from === 0 && Math.abs(hold.ch - hold.dt / RULES.CHARGE_T) < 0.005, JSON.stringify(hold)); check('放開馬上伸手（蓄力歸零、手伸出去）', arm[0] === 0 && arm[1] > o(2), JSON.stringify(arm));
  await guest.waitForFunction(n => __dtg.S.snapN >= n, await guest.evaluate(() => __dtg.S.snapN) + 20, { timeout: 20000 });   // 每個快照修正 15%：等的是 20 個快照，不是幾毫秒
  const after = await drawn(), hp = await host.evaluate(id => { const d = __dtg.HOST.g.divers.get(id)!; return [d.x, d.y]; }, gid);
  check('停下來之後，畫面上的位置和房主算的一樣', Math.hypot(after[0] - hp[0], after[1] - hp[1]) < o(3), JSON.stringify([after, hp]));

  // 落水的水流（規格 8.4「水下的推力」）：大翅鯨落在客人頭上（客人剛好在肚子下面），客人自己先算的位置跟房主的一樣，不會先不動、再被拉過去。
  // 第二輪故意讓房主卡住（主執行緒停著不動）：遊戲時間少走一截，客人估的房主時鐘要跟得上（規格 1「估房主的時鐘」）
  for (const stall of [false, true]) {
    if (stall) for (let i = 0; i < 3; i++) { await host.evaluate(() => { const t = performance.now(); while (performance.now() - t < 500); }); await host.waitForTimeout(150); }
    await host.evaluate(([id, stall]) => {
      const { HOST, rules: R, addCreature } = __dtg, g = HOST.g, d = g.divers.get(id)!, far = o(1600), y = o(190), o0 = g.divers.get(__dtg.S.myId)!;
      function o(n: number): number { return R.o(n); }
      g.noSpawn = true; g.cr.length = 0; g.blasts.length = 0; g.ph = 1; g.tl = 150; g.gt = 1e9; g.coach.stop = g.coach.timer = 1e9; g.coach.x = o0.x = far; g.coach.y = o0.y = y;
      const c = addCreature(g, 'humpback', far - o(240), o(80), { look: 0 }); c.cruise!.vx = o(10); c.lcd = 0.001; c.left = undefined;   // 沒有正在換氣，馬上就跳
      const trace: number[][] = window.__trace = []; let last = 0, set = false, stuck = !stall;
      const timer = setInterval(() => { const b = g.blasts[0]; if (b && !set) { set = true; d.x = b.x; d.y = 8 * R.PXM; } if (set && g.time !== last) { last = g.time; trace.push([g.time, d.x, d.y, b?.at ?? 0]); } if (b && !stuck && g.time > b.at + 0.3) { stuck = true; const t = performance.now(); while (performance.now() - t < 400); } if (trace.length > 400) clearInterval(timer); }, 4);
    }, [gid, stall] as const);
    await guest.evaluate(id => { const trace: number[][] = window.__trace = []; const f = (now: number): void => { const S = __dtg.S, d = S.divers.get(id); if (d) trace.push([(now + S.hostOff! + S.lagMs) / 1000, d.rx, d.ry]); if (trace.length < 3000 && S.on) requestAnimationFrame(f); }; requestAnimationFrame(f); }, gid);
    await host.waitForFunction(() => { const t = window.__trace!, e = t[t.length - 1]; return !!e && e[0] > t[0][3] + 4; }, null, { timeout: 20000 }); await guest.waitForTimeout(300);
    const hostAt = (await host.evaluate(() => window.__trace))!, guestAt = (await guest.evaluate(() => window.__trace))!, landed = hostAt[0][3], start = hostAt.filter(h => h[0] < landed).pop()!;
    const pushed = Math.max(...hostAt.filter(h => h[0] > landed).map(h => Math.hypot(h[1] - start[1], h[2] - start[2])));
    const gaps = guestAt.filter(p => p[0] > landed && p[0] < landed + 4).map(p => { const i = hostAt.findIndex(h => h[0] >= p[0]), a = hostAt[i - 1], b = hostAt[i], u = (p[0] - a[0]) / (b[0] - a[0]); return Math.hypot(p[1] - a[1] - (b[1] - a[1]) * u, p[2] - a[2] - (b[2] - a[2]) * u); }).sort((a, b) => a - b);
    const when = stall ? '（房主落水前卡住 3 次 0.5 秒、落水後卡住 0.4 秒）' : '';
    check('大翅鯨落在客人頭上：房主那邊客人被水帶開' + when, pushed > 60 && pushed < 150, String(pushed));
    check('被水帶開時，客人自己先算的位置跟房主同一刻的位置差不多' + when, gaps.length > 20 && gaps[Math.floor(gaps.length * 0.95)] < pushed / 4, JSON.stringify([gaps.length, gaps[gaps.length >> 1], gaps[Math.floor(gaps.length * 0.95)], gaps[gaps.length - 1], pushed]));
    await host.evaluate(() => { const g = __dtg.HOST.g; g.cr.length = 0; g.blasts.length = 0; }); await guest.evaluate(() => { __dtg.S.splashes.length = 0; });   // 大翅鯨的氣泡要十幾秒才散：清掉，後面的水花測試才不會看到
    console.log(`     （被帶開 ${pushed.toFixed(1)} 像素；誤差中位 ${gaps[gaps.length >> 1]?.toFixed(1)}、95% ${gaps[Math.floor(gaps.length * 0.95)]?.toFixed(1)}、最大 ${gaps[gaps.length - 1]?.toFixed(1)}）`);
  }


  // 客人摸一隻放在面前的海星（教練看不到的位置），兩邊分數一致
  // 教練這一局往哪邊帶是隨機的：固定朝右，客人才一定在他背後，不然往左的那幾局會被看到、算被抓
  await host.evaluate(([id, BOTTOM]) => { const g = __dtg.HOST.g, d = g.divers.get(id)!, R = __dtg.rules, o = R.o; g.ph = BOTTOM; g.noSpawn = true; g.cr.length = 0; g.coach.stop = 1e9; g.coach.timer = 1e9; g.coach.st = 0; g.gt = 1e9; g.coach.x = 0; g.coach.y = o(180); g.coach.dir = 1;
    d.x = o(-40); d.y = o(180); d.face = 1; __dtg.addCreature(g, 'star', d.x + R.DIVER_HW + __dtg.SPECIES[__dtg.SP.star].hw + o(8), d.y); }, [gid, PH.BOTTOM] as [string, number]);   // 海星靠近人的那一邊離手 8：蓄滿摸得到
  await guest.keyboard.down('Space'); await guest.waitForTimeout(1200); await guest.keyboard.up('Space'); await guest.waitForTimeout(800);
  const sc = await host.evaluate(id => __dtg.HOST.g.divers.get(id)!.score, gid);
  check('客人蓄力摸到海星，有距離加成', sc >= 5 && sc <= 25, 'score=' + sc);
  check('客人畫面上的分數一樣', await guest.evaluate(id => __dtg.S.divers.get(id)!.score, gid) === sc);
  check('客人只收到附近的生物', await guest.evaluate(() => __dtg.S.cr.length) === 1);

  // 摸 0 分又會螫人的：「+0」和受傷兩行字都看得清楚，不疊在一起（規格 2「名字與浮字」、5「摸到 0 分的」）
  await host.evaluate(id => { const g = __dtg.HOST.g, d = g.divers.get(id)!, R = __dtg.rules; g.cr.length = 0; __dtg.addCreature(g, 'cone', d.x + R.DIVER_HW + __dtg.SPECIES[__dtg.SP.cone].hw + R.o(8), d.y); }, gid);
  await guest.keyboard.down('Space'); await guest.waitForTimeout(1200); await guest.keyboard.up('Space');
  const lines = await guest.waitForFunction(() => {
    const at = [...document.querySelectorAll<HTMLElement>('.lb.pop')].map(e => { const r = document.createRange(); r.selectNodeContents(e); return { txt: e.textContent!, r: r.getBoundingClientRect() }; });
    const zero = at.find(q => q.txt === '+0'), hurt = at.find(q => q.txt.startsWith('被芋螺螫到'));
    return zero && hurt && { apart: hurt.r.bottom <= zero.r.top + 1, txt: `受傷 ${hurt.r.top}～${hurt.r.bottom}、+0 ${zero.r.top}～${zero.r.bottom}` };
  }, null, { timeout: 3000 }).then(h => h.jsonValue(), () => null);
  check('摸 0 分又會螫人的：跳出「+0」，受傷的字在它上面、不疊在一起', !!lines && lines.apart, lines ? lines.txt : '沒有跳出兩行字');
  await host.evaluate(([id, score]) => { const d = __dtg.HOST.g.divers.get(id)!; d.score = score; d.stun = 0; d.dex.delete('cone'); delete d.log.touched.cone; }, [gid, sc] as [string, number]);   // 恢復成只摸過海星：後面的分數、圖鑑測試照海星算

  // 跳出水面：房主那邊跳一次，客人看到一樣的高度，水花落在起跳時就算好的地方（規格 8.4）
  const plan = await host.evaluate(id => { const g = __dtg.HOST.g, d = g.divers.get(id)!, o = __dtg.rules.o; g.cr.length = 0; d.y = o(60); d.x = o(-40);
    const c = __dtg.addCreature(g, 'mahi', d.x - o(40), o(30), { st: 'school', look: 0, vx: 100, lcd: 0.01 }); return new Promise<{ out: number; land: number; id: number }>(done => { const t = setInterval(() => { if (c.trip?.kind === 'leap') { clearInterval(t); done({ out: c.trip.out.x, land: c.trip.land.x, id: c.id }); } }, 5); }); }, gid);
  const leapt = await guest.evaluate(id => new Promise<{ top: number; at: number[] }>(done => { const t0 = performance.now(), at: number[] = []; let top = 0;
    const look = () => { const v = __dtg.S.crMap.get(id); if (v) top = Math.max(top, -v.s[3]); for (const k of __dtg.S.splashes) if (!at.includes(k.x)) at.push(k.x); if (at.length >= 2 || performance.now() - t0 > 8000) done({ top, at }); else requestAnimationFrame(look); }; look(); }), plan.id);
  check('跳出水面：客人看到的鬼頭刀跳 1.5 公尺高（1 公尺 125 像素）', Math.abs(leapt.top / RULES.CREATURE_PXM - 1.49) < 0.05, JSON.stringify(leapt));
  check('跳出水面：客人看到出水、落水的水花，都在房主起跳時算好的地方', leapt.at.length === 2 && Math.abs(leapt.at[0] - plan.out) < 1 && Math.abs(leapt.at[1] - plan.land) < 1, JSON.stringify([leapt, plan]));
  await host.evaluate(() => { __dtg.HOST.g.cr.length = 0; });

  // 有動物跳的時候鏡頭往上移（規格 2）：房主在水面下 1 公尺，海豚、蝠鱝從旁邊跳過去，在空中的每一格畫面整張圖都要在畫布裡；加入的人也一樣（畫面小、晚 150 毫秒）
  for (const [key, who, pg] of [['dolphin', hid, host], ['manta', hid, host], ['dolphin', gid, guest]] as const) {
    await host.evaluate(([key, who]) => { const g = __dtg.HOST.g, d = g.divers.get(who)!, R = __dtg.rules, o = R.o; g.cr.length = 0; g.blasts.length = 0; d.y = R.PXM; d.x = o(-40);
      const c = __dtg.addCreature(g, key, d.x, o(60), { ...(key === 'dolphin' && { st: 'school' as const, vx: 100 }), look: 0 }); c.lcd = 0.3;
      return new Promise<void>(done => { const t0 = performance.now(), t = setInterval(() => { if (c.trip?.kind === 'leap') d.x = (c.trip.out.x + c.trip.land.x) / 2; else if (performance.now() - t0 < 10000) return; clearInterval(t); done(); }, 5); }); }, [key, who] as const);   // 人移到牠跳過去的那一段中間
    const f = await pg.evaluate(sp => new Promise<{ n: number; top: number; side: number; lift: number }>(done => {
      const { S, view, SPECIES } = __dtg, t0 = performance.now(), out = { n: 0, top: 1e9, side: 1e9, lift: 0 }; let quiet = 0;
      const look = (now: number): void => {
        const v = S.cr.find(v => v.s[1] === sp);
        if (v) {
          const L = SPECIES[sp].looks[v.s[6]], [x, y] = __dtg.creaturePos(v, now), a = (v.s[7] ?? 0) / 100, w = (L.w * Math.abs(Math.cos(a)) + L.h * Math.abs(Math.sin(a))) / 2, h = (L.w * Math.abs(Math.sin(a)) + L.h * Math.cos(a)) / 2;
          if (y < 0) { quiet = now; out.n++; out.top = Math.min(out.top, y + L.oy - h - view.camY); out.side = Math.min(out.side, x - w - view.camX, view.camX + view.W - x - w); out.lift = Math.max(out.lift, view.lift); }
        }
        if ((out.n && now - quiet > 500) || now - t0 > 12000) done(out); else requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
    }), await host.evaluate(key => __dtg.SP[key], key));
    check(`有動物跳，鏡頭往上移：${key} 在${who === hid ? '房主' : '客人'}的畫面裡從頭到尾都看得到`, f.n > 5 && f.top >= 0 && f.side >= 0 && f.lift > 60, JSON.stringify(f));
    check('　落水之後鏡頭移回來', await pg.waitForFunction(() => __dtg.view.lift < 2, null, { timeout: 6000 }).then(() => true, () => false));
  }
  await host.evaluate(() => { __dtg.HOST.g.cr.length = 0; __dtg.HOST.g.blasts.length = 0; }); await guest.evaluate(() => { __dtg.S.splashes.length = 0; });

  // 噴氣從呼吸孔出來（規格 8.4「換氣」）：抹香鯨換氣，呼氣的每一格畫面看畫布上的顏色，呼吸孔正上方是白的、後面 2 公尺沒有噴氣。加入的人也一樣（生物晚 150 毫秒畫，噴氣要一起晚）
  for (const [who, pg] of [[hid, host], [gid, guest]] as const) {
    await host.evaluate(who => { const g = __dtg.HOST.g, d = g.divers.get(who)!, o = __dtg.rules.o; g.cr.length = 0; g.blasts.length = 0; g.ph = 1; g.tl = 150; d.y = o(30); d.x = o(-900);
      const c = __dtg.addCreature(g, 'sperm', d.x - o(100), o(100), { look: 0, vx: o(10), cruise: { vx: o(10), amp: 0, wf: 0.3, by: o(100) } }); c.lcd = 1e9; c.air = 0.5; }, who);
    const f = await pg.evaluate(() => new Promise<{ n: number; on: number; off: number; dry: number }>(done => {
      const { S, view } = __dtg, cv = document.querySelector<HTMLCanvasElement>('#cv')!, g2 = cv.getContext('2d')!, t0 = performance.now(), out = { n: 0, on: 1, off: 0, dry: 1e9 };
      /** 世界座標 (x, y) 附近 12 × 9 像素裡，白的佔幾成 */
      const white = (x: number, y: number): number => { const r = view.res, p = g2.getImageData(Math.round((x - 6 - view.camX) * r), Math.round((y - 9 - view.camY) * r), Math.max(1, Math.round(12 * r)), Math.max(1, Math.round(9 * r))).data; let n = 0; for (let i = 0; i < p.length; i += 4) if (p[i] > 225) n++; return n / (p.length / 4); };
      const look = (now: number): void => {
        const k = S.blows.find(k => S.crMap.has(k.id)), v = k && S.crMap.get(k.id), dur = 1.9;   // 只看現在這一隻的（上一隻的可能還在散）
        if (v && k.age > 0.5 && k.age < dur - 0.1) { const [x, y] = __dtg.holeNow(v, now)!; out.n++; out.on = Math.min(out.on, white(x + 6, y - 3)); out.off = Math.max(out.off, white(x - 250, Math.min(y - 3, -24))); out.dry = Math.min(out.dry, -y); }
        if ((out.n && (!k || k.age > dur)) || now - t0 > 20000) done(out); else requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
    }));
    check(`抹香鯨換氣，${who === hid ? '房主' : '客人'}的畫面：噴氣的底一直在呼吸孔上，呼吸孔露出水面`, f.n > 5 && f.on > 0.5 && f.off < 0.2 && f.dry > 0, JSON.stringify([f, await host.evaluate(who => { const g = __dtg.HOST.g, d = g.divers.get(who)!; return [g.ph, g.tl, d.x, d.y, d.tow, g.cr.map(c => [c.st, c.air, c.x, c.y])]; }, who), await pg.evaluate(() => [__dtg.S.blows, __dtg.S.hostOff, __dtg.S.cr.length])]));
  }
  await host.evaluate(() => { __dtg.HOST.g.cr.length = 0; }); await guest.evaluate(() => { __dtg.S.blows.length = 0; }); await host.evaluate(() => { __dtg.S.blows.length = 0; });

  // 大型鯨一輪連續噴幾次再潛下去（規格 8.4「一輪換幾口氣」、第 2 節「鯨豚噴氣的時候鏡頭往上移」）：大翅鯨還有 3 次，兩個人都在旁邊。
  // 客人看到噴氣的時候，剛好是房主那邊呼吸孔破水的時候；兩邊的鏡頭第一次噴之後一直停在上面，潛下去才移回來
  await host.evaluate(() => { const g = __dtg.HOST.g, { rules: R } = __dtg, o = R.o, x = o(-900), at: number[][] = window.__trace = []; g.cr.length = 0; g.blasts.length = 0;
    const c = __dtg.addCreature(g, 'humpback', x, o(60), { look: 0, vx: o(10), cruise: { vx: o(10), amp: 0, wf: 0.3, by: o(60) }, left: 2 }); c.air = 1;
    // 噴的那一刻從模擬自己的事件記：每一拍算完、還沒送給客人之前就記好了。不用計時器去看：機器忙的時候計時器會晚好幾格畫面才響，客人都看到第 3 次了這邊還沒記
    let ev = g.ev; Object.defineProperty(g, 'ev', { get: () => ev, set: (next: typeof ev) => { for (const e of ev) if (e[0] === 'b' && e[1] === c.id && c.trip?.kind === 'breath') at.push([(g.time - c.trip.t + c.trip.cut) * 1000]); ev = next; } });
    const t = setInterval(() => { g.ph = 1; g.tl = 150; c.lcd = 1e9; for (const d of g.divers.values()) { d.x = c.x + 100; d.y = R.PXM; }   // 人一直跟著牠
      if (c.dead || (at.length === 3 && !c.trip)) clearInterval(t); }, 5); });
  const watch = () => new Promise<{ at: number[]; low: number; high: number }>(done => {   // at：每一次看到噴氣時，手上的牠是房主哪一刻的（不用客人估的時鐘：機器忙、房主跑得慢的時候會差很多）。看到＝畫面播到了（age 不是負的），不是剛收到：事件和快照走不同的通道，事件可能先到；low、high：第一次噴之後 1 秒到最後一次噴，鏡頭往上移的最少和最多
    const { S, view } = __dtg, seen: number[] = [], at: number[] = [], frames: [number, number][] = [], t0 = performance.now(); let last = 0;
    const look = (now: number): void => {
      for (const k of S.blows) if (k.age >= 0 && !seen.includes(k.at)) { seen.push(k.at); at.push(S.crMap.get(k.id)?.ht ?? 0); last = now; }
      if (seen.length) frames.push([now, view.lift]);
      if (seen.length < 3 && now - t0 < 90000) { requestAnimationFrame(look); return; }
      const mid = frames.filter(f => f[0] > frames[0][0] + 1000 && f[0] <= last).map(f => f[1]); done({ at, low: Math.min(...mid), high: Math.max(...mid) });
    };
    requestAnimationFrame(look);
  });
  const [boutH, boutG] = await Promise.all([host.evaluate(watch), guest.evaluate(watch)]), cuts = (await host.evaluate(() => window.__trace))!.map(q => q[0]), gapsOf = cuts.slice(1).map((t, i) => (t - cuts[i]) / 1000);
  check('大翅鯨連續噴 3 次，每次隔 14.6～19.4 秒', cuts.length === 3 && gapsOf.every(q => q > 14.5 && q < 19.5), JSON.stringify(gapsOf));
  check('客人每一次看到噴氣，都是房主那邊牠的呼吸孔剛破水的時候', boutG.at.length === 3 && boutG.at.every((t, i) => t - cuts[i] > -100 && t - cuts[i] < 1000), JSON.stringify([boutG.at, cuts]));
  for (const [f, who] of [[boutH, '房主'], [boutG, '客人']] as const) check(`一輪噴氣中間鏡頭停在上面不動：${who}`, f.high > RULES.LEAP_CAM.more * 0.98 && f.high - f.low < 3, JSON.stringify(f));
  check('　潛下去之後鏡頭移回來', await Promise.all([host, guest].map(pg => pg.waitForFunction(() => __dtg.view.lift < 2, null, { timeout: 15000 }))).then(() => true, () => false));
  await host.evaluate(() => { __dtg.HOST.g.cr.length = 0; }); await guest.evaluate(() => { __dtg.S.blows.length = 0; }); await host.evaluate(() => { __dtg.S.blows.length = 0; });

  // 水推音樂：拿到水推時開始，結束就停
  check('平常沒有水推音樂', await guest.evaluate(() => __dtg.dpvMusicOn()) === false);
  await host.evaluate(id => { __dtg.HOST.g.divers.get(id)!.dpv = 1.5; }, gid);
  await guest.waitForTimeout(500);
  check('拿到水推，自己聽得到音樂；別人不會', await guest.evaluate(() => __dtg.dpvMusicOn()) === true && await host.evaluate(() => __dtg.dpvMusicOn()) === false);
  await guest.waitForTimeout(1800);
  check('水推結束音樂就停', await guest.evaluate(() => __dtg.dpvMusicOn()) === false);
  // 魚群：每一隻都是獨立的生物，傳到客人那邊也是一隻一隻
  // school() 照群中心那個深度的機率決定放不放（規格 8.3），放不下就重擲
  await host.evaluate(id => { const g = __dtg.HOST.g, d = g.divers.get(id)!, n0 = g.cr.length; for (let k = 0; k < 300 && g.cr.length === n0; k++) __dtg.schoolAt(g, 'jack', d.x + __dtg.rules.o(30), __dtg.rules.o(120), 30); }, gid);
  await guest.waitForTimeout(600);
  check('魚群一隻一隻傳到客人那邊', await guest.evaluate(() => __dtg.S.cr.filter(v => v.s[1] === __dtg.SP.jack).length) === 30);
  await guest.screenshot({ path: '/tmp/e2e_guest.png' });
  // ---- 手機看得到別人的分數（規格「手機介面」）：橫放列出名字和分數，直放一排只有別人的分數 ----
  const ranks = () => guest.evaluate(() => {
    const vis = (q: string) => [...document.querySelectorAll<HTMLElement>(q)].filter(e => e.getClientRects().length > 0), box = (id: string) => document.getElementById(id)!.getBoundingClientRect();
    const banner = document.getElementById('banner')!, wasHidden = banner.classList.contains('hidden'); banner.classList.remove('hidden');
    const bar = box('bar'), sc = box('scores'), bn = box('banner'); banner.classList.toggle('hidden', wasHidden);
    const hit = (a: DOMRect, b: DOMRect) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    return { txt: vis('#scores div').map(e => e.innerText.trim()), clear: !hit(sc, bar) && !hit(sc, bn), inside: sc.left >= 0 && sc.right <= innerWidth };
  });
  const land = await ranks();
  check('手機橫放：左上角列出每個人的名字和分數，不擋資訊列和提示橫幅', land.txt.length === 2 && land.txt.some(t => /^房主A .*\d/.test(t)) && land.txt.some(t => /^yy .*\d/.test(t)) && land.clear && land.inside, JSON.stringify(land));
  await guest.setViewportSize({ width: 390, height: 664 }); await guest.waitForTimeout(400);
  const port = await ranks();
  check('手機直放：資訊列下方一排只有別人的分數，不擋資訊列和提示橫幅', port.txt.length === 1 && /^−?[\d.]+[千萬]?$/.test(port.txt[0]) && port.clear && port.inside, JSON.stringify(port));
  await guest.screenshot({ path: '/tmp/e2e_guest_portrait.png' });
  await guest.setViewportSize({ width: 740, height: 360 }); await guest.waitForTimeout(400);

  // 直接跳到水面等船：客人在教練旁邊，房主離很遠
  // 先把每個人的紀錄塞大（200 種都摸過、側面圖的深度紀錄拉到 2,000 筆）：結算訊息會超過 PeerJS 一則訊息的上限 16,300 bytes，要分段送才收得到
  const big = await host.evaluate(() => { for (const d of __dtg.HOST.g.divers.values()) { for (const k of Object.keys(__dtg.SP)) d.log.touched[k] = 1; while (d.log.prof.length < 2000) d.log.prof.push(12.3); } return JSON.stringify([...__dtg.HOST.g.divers.values()].map(d => [d.log.touched, d.log.prof])).length; });
  check('這一局的結算訊息超過一則訊息的上限', big > 16300, String(big));
  await host.evaluate(([id, BOAT]) => { const g = __dtg.HOST.g; g.ph = BOAT; g.pt = 1.5; g.coach.y = __dtg.rules.SURFACE_Y; for (const d of g.divers.values()) { d.y = __dtg.rules.SURFACE_Y; d.x = d.id === id ? g.coach.x - __dtg.rules.o(12) : g.coach.x - __dtg.rules.o(150); } }, [gid, PH.BOAT] as [string, number]);
  await guest.waitForSelector('#scrResult:not(.hidden)', { timeout: 12000 });
  const rows = await guest.$$eval('#resList li', els => els.map(e => e.textContent));
  check('超過上限的結算，客人也收得到', true);
  check('結算：客人第一名，房主沒上船', rows.length === 2 && rows[0].includes('yy') && rows[1].includes('沒上船'), JSON.stringify(rows));
  check('手機橫放的結算：左邊名次和收支、右邊圖鑑', await guest.isVisible('#resList') && await guest.isVisible('#resMoney') && await guest.isVisible('#dex') && !(await guest.isVisible('#diveLog')) && await guest.evaluate(() => document.getElementById('resLeft')!.getBoundingClientRect().right <= document.getElementById('pgDex')!.getBoundingClientRect().left));
  await guest.click('#resTabs button:nth-child(3)');
  const logTxt = (await guest.textContent('#diveLog'))!;
  check('潛水日誌：深度、水溫、氣瓶、潛伴、摸到的生物', /最大深度/.test(logTxt) && /°C/.test(logTxt) && /200 → \d+ bar/.test(logTxt) && logTxt.includes('教練、房主') && logTxt.includes('海星 ×1') && logTxt.includes('六帶鰺'), logTxt.slice(0, 200));
  check('潛水日誌有側面圖', await guest.evaluate(() => { const p = document.querySelector('#diveLog svg polyline'); return !!p && p.getAttribute('points')!.split(' ').length > 5; }));
  await guest.screenshot({ path: '/tmp/e2e_log.png' });
  await guest.click('#resTabs button:nth-child(2)');
  check('結算標題是上船結算', (await guest.textContent('#scrResult h1'))! === '上船結算');
  const dex1 = (await guest.textContent('#dexTitle'))!;
  check('圖鑑解鎖了海星，總數是 200（隱藏版不列入計算）', dex1.startsWith('圖鑑 1／200'), dex1);
  check('圖鑑存在瀏覽器裡（跨局累積）', await guest.evaluate(() => JSON.parse(localStorage.getItem('dtg-dex')!).includes('star')));
  await guest.screenshot({ path: '/tmp/e2e_result.png' });

  // ---- 手機直放的結算：三頁、按鈕固定在底部（規格第 10 節） ----
  await guest.setViewportSize({ width: 390, height: 664 });
  const pages: string[] = [], reach: boolean[] = [];
  for (let i = 1; i <= 3; i++) {
    await guest.click(`#resTabs button:nth-child(${i})`);
    pages.push(await guest.evaluate(() => ['resList', 'resMoney', 'dex', 'diveLog'].filter(id => document.getElementById(id)!.offsetParent !== null).join('+')));
    reach.push(await guest.evaluate(() => { document.getElementById('resBody')!.scrollTop = 1e5; const b = document.getElementById('btnLeave2')!.getBoundingClientRect(), c = document.getElementById('scrResult')!.getBoundingClientRect(); return b.top >= 0 && b.bottom <= innerHeight && c.top >= 0 && c.bottom <= innerHeight; }));
  }
  check('手機直放的結算：名次和收支、圖鑑、潛水日誌三頁', pages.join() === 'resList+resMoney,dex,diveLog', pages.join());
  check('手機直放的結算：每一頁滑到底，按鈕都還在畫面裡', reach.every(Boolean), reach.join());
  await guest.setViewportSize({ width: 740, height: 360 });
  await guest.click('#resTabs button:nth-child(2)');
  // ---- 結算時加入（規格第 1 節） ----
  check('結算有房間碼，兩邊都看得到', (await host.textContent('#resCode')) === code && await host.isVisible('#resCode') && (await guest.textContent('#resCode')) === code && await guest.isVisible('#resCode'));
  await host.click('#btnCopy2');
  check('結算的複製連結', (await host.evaluate(() => navigator.clipboard.readText())) === link);
  const late = await open('late', { width: 740, height: 360 });
  await late.addInitScript(() => localStorage.setItem('dtg-name', '小花'));   // 取過名字的人：打開連結就進房間，什麼都不用按
  await late.goto(URL0 + '&room=' + code);
  await late.waitForSelector('#scrLobby:not(.hidden)', { timeout: 15000 });
  const told = (p: typeof host, want: string) => p.waitForFunction((w: string) => document.getElementById('resJoin')!.textContent === w, want, { timeout: 5000 }).then(() => true, () => false);
  check('結算時有人加入：看結算的人都看到是誰，而且留在結算', await told(host, '小花 加入了，下一支一起潛') && await told(guest, '小花 加入了，下一支一起潛') && await host.isVisible('#scrResult') && await guest.isVisible('#scrResult'));
  check('結算時加入的人在房間等', /大家在看結算/.test((await late.textContent('#lobbyMsg'))!) && (await late.$$('#lobbyList li')).length === 3, (await late.textContent('#lobbyMsg'))!);
  await late.close();
  check('結算時有人離開：看結算的人也留在結算', await told(host, '') && await told(guest, '') && await host.isVisible('#scrResult') && await guest.isVisible('#scrResult'));
  const late2 = await open('late2', { width: 740, height: 360 });
  await late2.goto(URL0 + '&room=' + code); await late2.fill('#inName', '阿新'); await late2.click('#btnJoin');
  await told(host, '阿新 加入了，下一支一起潛');

  // ---- 岸潛的結算：走上岸的時候臉朝岸上（規格 3b）。兩邊都把這一局的成績當成岸潛重播一次，看真的畫出來的圖朝哪邊 ----
  for (const [who, p] of [['房主', host], ['加入的人', guest]] as const) {
    const seen = await p.evaluate(() => new Promise<{ x: number; pose: string; right: boolean; coach: boolean }[][]>(done => {
      const { RES } = __dtg, { res, t0 } = RES, P = CanvasRenderingContext2D.prototype, draw = P.drawImage, tracks: { x: number; pose: string; right: boolean; coach: boolean }[][] = []; let n = 0;
      RES.res = res.map(r => ({ ...r, out: false, log: { ...r.log, seed: -7 } })); RES.t0 = performance.now() + 500;   // 從結算開始前半秒看起：機器再慢也看得到教練還在游的那一段
      P.drawImage = function (this: CanvasRenderingContext2D, ...a: unknown[]) {   // 游的圖 33×14 格、走路和脫蛙鞋 24×34、教練拿著蛙鞋揮手 22×31；潛水員揮手的圖跟走路一樣大，看右上角有沒有舉起來的手；站著的圖朝右的那一張左邊是氣瓶，朝左的左邊是空的
        const c = a[0] as HTMLCanvasElement, size = ({ '33,14': '游', '24,34': '走', '22,31': '揮手' } as Record<string, string>)[[c.width, c.height].join()];
        const pose = size === '走' && px(c, 1, 15, 1, 1)[3] > 0 && px(c, 18, 3, 4, 4).some(v => v > 0) ? '揮手' : size;
        if (pose && this.canvas.id === 'cv') (tracks[n++] ??= []).push({ x: a[1] as number, pose, right: px(c, 1, 15, 1, 1)[3] > 0, coach: yellow(c) });
        return (draw as (...b: unknown[]) => void).apply(this, a);
      } as typeof draw;
      const px = (c: HTMLCanvasElement, ...r: [number, number, number, number]) => c.getContext('2d')!.getImageData(...r).data;
      const yellow = (c: HTMLCanvasElement) => { const d = px(c, 0, 0, c.width, c.height); for (let i = 0; i < d.length; i += 4) if (d[i] === 255 && d[i + 1] === 212 && d[i + 2] === 0) return true; return false; };   // 教練的黃色防寒衣 #ffd400
      const frame = () => { n = 0; if (performance.now() - RES.t0 < 6500) requestAnimationFrame(frame); else { P.drawImage = draw; RES.res = res; RES.t0 = t0; done(tracks); } };
      requestAnimationFrame(frame);
    }));
    const walks = seen.map(t => t.filter((q, i) => q.pose === '走' && i > 0 && i < t.length - 1 && q.x < t[i - 1].x && t[i + 1].x < q.x)), ends = seen.map(t => t[t.length - 1]), order = seen.map(t => t.map(q => q.pose).filter((k, i, b) => k !== b[i - 1]).join('→'));   // 第一個畫的是教練
    check(`岸潛結算：${who}看到教練和每個人都游到腰深、站起來臉朝岸上走上來，站定後面向海`, walks.length === 3 && order.every(k => k === '游→走→揮手') && walks.every(w => w.length > 3 && w.every(q => !q.right)) && ends.every(q => q.right), JSON.stringify([order, walks.map(w => [w.length, w.filter(q => q.right).length])]));
    const [c, ...ds] = seen, landed = seen.map(t => t.findIndex(q => q.pose === '揮手'));
    check(`岸潛結算：${who}看到教練走在大家前面，第一個站定`, c.every(q => q.coach) && ds.every(t => t.every((q, i) => !q.coach && c[i].x < q.x)) && landed.slice(1).every(i => landed[0] > 0 && landed[0] < i), JSON.stringify([landed, seen.map(t => [t[0].x, t[t.length - 1].x])]));
  }
  // 再潛一支；客人直接關掉分頁，房主名單會把他移除
  await host.click('#btnAgain');
  await guest.waitForSelector('#scrLobby:not(.hidden)', { timeout: 3000 }); await host.waitForTimeout(1500);
  check('再潛一支：大家先回到房間，沒有自己開始倒數', await host.isVisible('#btnStart') && !(await host.isVisible('#countN')) && !(await guest.isVisible('#scrResult')) && (await guest.textContent('#lobbyMsg')) === '等房主開始' && (await late2.textContent('#lobbyMsg')) === '等房主開始');
  await guest.click('[data-do=name]'); await guest.fill('#lobbyList input', '換名'); await guest.click('#lobbyList form button');
  await host.click('[data-do=look]'); await host.click('#lookList [data-look=pony]');
  check('再潛一支回到房間：可以改名、換造型，大家都看得到', await late2.waitForFunction(() => __dtg.S.roster.some(p => p.name === '換名') && __dtg.S.roster.some(p => p.host && p.look === 'pony'), null, { timeout: 5000 }).then(() => true, () => false));
  await host.click('#btnStart'); await guest.waitForSelector('#countN', { state: 'visible', timeout: 3000 });
  check('　房主按開始下潛才倒數', await host.isVisible('#countN'));
  await guest.waitForFunction(() => window.__dtg.S.on, null, { timeout: 9000 });
  check('再潛一支：兩邊都重新開始，結算時加入的人也一起', await host.evaluate(() => __dtg.HOST.g.divers.size) === 3);
  await late2.waitForFunction(() => window.__dtg.S.on, null, { timeout: 9000 });
  await late2.close(); await guest.close();
  check('客人關掉分頁：算斷線，潛水員和位子都留著', await host.waitForFunction(() => [...__dtg.HOST.g.divers.values()].filter(d => d.off).length === 2, null, { timeout: 15000 }).then(() => true, () => false) && await host.evaluate(() => __dtg.S.roster.length) === 3);
  await host.context().close();   // 房主的那一局還在跑：不關掉，後面的段落會一直被它佔著 CPU
}
// ---- 跟配對伺服器斷線（規格第 1 節）：切斷再自動連上，人都留在原本的畫面，連線不會變多 ----
async function brokerReconnect() {
  const h = await open('brokerHost', { width: 800, height: 450 }), g = await open('brokerGuest', { width: 800, height: 450 });
  await h.goto(URL0); await h.fill('#inName', '配對主'); await h.click('#btnHost'); await h.waitForSelector('#scrLobby:not(.hidden)', { timeout: 10000 });
  const room = (await h.textContent('#lobbyCode'))!.trim();
  await g.goto(URL0 + '&room=' + room); await g.fill('#inName', '配對客'); await g.click('#btnJoin'); await g.waitForSelector('#scrLobby:not(.hidden)', { timeout: 15000 });
  await h.waitForFunction(() => __dtg.NET.fasts.size === 1, null, { timeout: 10000 });   // 兩條通道都開好了
  /** 切斷某個人跟配對伺服器的線，等他自己連回來 */
  const cut = async (p: typeof h) => {
    const id = await p.evaluate(() => __dtg.NET.peer.id as string), n = onBroker.get(id)!.n;
    onBroker.get(id)!.cut();
    for (let i = 0; i < 100 && onBroker.get(id)!.n === n; i++) await p.waitForTimeout(100);
    await p.waitForFunction(() => __dtg.NET.peer?.open, null, { timeout: 5000 }); await p.waitForTimeout(500);   // 多開連線的話，這時候已經開了
    return onBroker.get(id)!.n > n;
  };
  /** 這個網頁手上有幾條連線（房主對一個加入的人是 2 條） */
  const lines = (p: typeof h) => p.evaluate(() => [...(__dtg.NET.peer._connections as Map<string, unknown[]>).values()].flat().length);
  const back1 = await cut(h) && await cut(g);
  check('房間裡跟配對伺服器斷線再連上：兩邊都還在房間，連線沒有變多', back1 && await h.isVisible('#btnStart') && await g.isVisible('#scrLobby') && (await h.$$('#lobbyList li')).length === 2 && await lines(h) === 2 && await lines(g) === 2, JSON.stringify([back1, await lines(h), await lines(g)]));
  await h.click('#btnStart'); await g.waitForFunction(() => __dtg.S.on && __dtg.S.snapN > 0, null, { timeout: 9000 });
  const t1 = await h.evaluate(() => __dtg.HOST.g.time), back2 = await cut(h);
  check('潛水中房主跟配對伺服器斷線再連上：房主還在海裡，遊戲照走', back2 && await h.evaluate(t => __dtg.S.on && __dtg.HOST.g.time > t, t1) && !(await h.isVisible('#scrLobby')), JSON.stringify([back2, await h.evaluate(() => __dtg.S.on)]));
  const n1 = await g.evaluate(() => __dtg.S.snapN), back3 = await cut(g);
  check('潛水中加入的人跟配對伺服器斷線再連上：還在海裡、畫面照收，連線沒有變多', back3 && await g.evaluate(n => __dtg.S.on && __dtg.S.snapN > n, n1) && await lines(g) === 2 && await lines(h) === 2, JSON.stringify([back3, await lines(g), await lines(h)]));
  await h.evaluate(BOAT => { const g = __dtg.HOST.g; g.ph = BOAT; g.pt = 0.1; }, PH.BOAT); await h.waitForSelector('#scrResult:not(.hidden)', { timeout: 15000 });
  const back4 = await cut(h);
  check('看結算時房主跟配對伺服器斷線再連上：還在結算，新的人用同一個房間碼進得來', back4 && await h.isVisible('#scrResult') && !(await h.isVisible('#scrLobby')));
  const n = await open('brokerNew', { width: 800, height: 450 }); await n.goto(URL0 + '&room=' + room); await n.fill('#inName', '後來的'); await n.click('#btnJoin');
  check('　新的人進到房間', await n.waitForSelector('#scrLobby:not(.hidden)', { timeout: 15000 }).then(() => true, () => false));
  for (const p of [h, g, n]) await p.context().close();
}
// ---- 加入的人按著方向時斷線（規格第 1 節）：潛水員停下來，不會照最後按的方向一直游 ----
async function guestGoneWhileSwimming() {
  const h = await open('driftHost', { width: 800, height: 450 }), g = await open('driftGuest', { width: 800, height: 450 });
  await h.goto(URL0); await h.fill('#inName', '停主'); await h.click('#btnHost'); await h.waitForSelector('#scrLobby:not(.hidden)', { timeout: 10000 });
  await g.goto(URL0 + '&room=' + (await h.textContent('#lobbyCode'))!.trim()); await g.fill('#inName', '停客'); await g.click('#btnJoin'); await g.waitForSelector('#scrLobby:not(.hidden)', { timeout: 15000 });
  await h.waitForFunction(() => document.querySelectorAll('#lobbyList li').length === 2, null, { timeout: 5000 });
  await h.click('#btnStart'); await g.waitForFunction(() => __dtg.S.on && __dtg.S.snapN > 0, null, { timeout: 9000 });
  const gone = await g.evaluate(() => __dtg.S.myId);
  await h.evaluate(([id, BOTTOM]) => { const g = __dtg.HOST.g, d = g.divers.get(id)!, o = __dtg.rules.o; g.ph = BOTTOM; g.noSpawn = true; g.cr.length = 0; g.gt = 1e9; g.coach.stop = g.coach.timer = 1e9; d.lock = 0; d.x = 0; d.y = o(30); }, [gone, PH.BOTTOM] as [string, number]);   // 水面下 3 公尺：一路往右都沒有東西擋
  await g.waitForFunction(id => __dtg.S.divers.get(id)!.state === 0, gone, { timeout: 5000 });
  await g.keyboard.down('KeyD'); await h.waitForFunction(([id, x]) => __dtg.HOST.g.divers.get(id)!.x > x, [gone, o(40)] as [string, number], { timeout: 10000 });
  const wake = await stop(g);
  const xs = await h.evaluate(id => new Promise<number[]>(done => { const g = __dtg.HOST.g, d = g.divers.get(id)!, t0 = g.time, xs: number[] = []; const look = (): void => { if (g.time - t0 >= xs.length / 2) xs.push(Math.round(d.x)); if (xs.length > 5) done(xs); else setTimeout(look, 5); }; look(); }), gone);   // 從停住起每半秒（遊戲時間）在哪
  check('加入的人按著方向時斷線：最多再游 1 秒多就停下來', xs[3] - xs[0] < RULES.DIVER_SPEED * 1.6 && xs[5] === xs[3], JSON.stringify(xs));
  await wake(); await h.context().close(); await g.context().close();
}
// ---- 岸上的東西站在沙面上（規格 3b「岸上的畫面」）：每一樣的腳邊、緊貼沙面的地方要是它自己的顏色，懸空的話會是天空 ----
async function beachProps() {
  const { sandY } = await import('../dist/js/terrain.js?v=' + JSON.parse(fs.readFileSync(path.join(ROOT, 'js/version.json'), 'utf8')).version) as typeof import('../src/terrain.js');
  const p = await open('beach', { width: 1000, height: 563 }); await p.goto(URL0.replace('dive=boat', 'dive=shore')); await p.fill('#inName', '沙灘'); await p.click('#btnSolo');
  await p.waitForFunction(() => window.__dtg.S.on, null, { timeout: 9000 });
  const feet: [name: string, x: number, col: string][] = [['樹叢', -152, '#1f9d57'], ['椰子樹', -130, '#8a5a2b'], ['衝浪板', -116, '#ffa64d'], ['小屋', -69, '#c58b4e'], ['潛水旗', -64, '#8a5a2b'],
    ['氣瓶 1', -56, '#ffd400'], ['氣瓶 2', -52, '#c9ced6'], ['氣瓶 3', -48, '#ffd400'], ['海灘傘', -46, '#f5f5f5'], ['海邊的椰子樹', -22, '#8a5a2b'], ['海邊的樹叢', -6, '#1f9d57']];   // x：最右邊那一行（上一版的像素）
  for (const [seed, slope] of [[-95, '最陡'], [-703, '最緩']] as const) {   // 最深約 18 公尺和 8 公尺的兩局
    await p.evaluate(seed => { const g = __dtg.HOST.g; g.seed = seed; for (const d of g.divers.values()) d.lock = 1e9; g.pt = 1e3; }, seed);   // 人一直站在沙灘上等；教練已經下水了，不會剛好走過椰子樹前面
    await p.waitForFunction(seed => __dtg.S.seed === seed && __dtg.S.divers.get(__dtg.S.myId)!.rx < 0 && __dtg.S.coach.rx > 300, seed, { timeout: 5000 });
    await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    const pts = feet.map(([name, x, col]) => ({ name, col, x: o(x + 0.5), y: sandY(seed, o(x + 1)) - o(2) }));   // 沙面上面第二格（毛巾只有一格高，不會蓋到）
    const wrong = await p.evaluate(pts => {
      const { view } = __dtg, c = document.getElementById('cv') as HTMLCanvasElement, k = view.res;
      return pts.map(q => ({ ...q, got: '#' + [...c.getContext('2d')!.getImageData(Math.floor((q.x - view.camX) * k), Math.floor((q.y - view.camY) * k), 1, 1).data].slice(0, 3).map(v => v.toString(16).padStart(2, '0')).join('') })).filter(q => q.got !== q.col).map(q => q.name + ' ' + q.got);
    }, pts);
    check(`岸上的東西都站在沙面上（${slope}的沙灘）`, !wrong.length, wrong.join('、'));
  }
  // 單機的再潛一支（規格第 10 節「再玩」）：不回房間，直接開下一局
  await p.evaluate(() => { __dtg.HOST.g.over = true; }); await p.waitForSelector('#scrResult:not(.hidden)', { timeout: 20000 }); await p.click('#btnAgain');
  check('單機的再潛一支：直接下水，不回房間', await p.evaluate(() => __dtg.S.on && !!__dtg.HOST.g && __dtg.S.cd === 0) && !(await p.isVisible('#scrLobby')));
  await p.context().close();
}
// ---- 綠島石朗（規格 3b）：從木棧道下水、上岸也回到木棧道；房主和客人算出來的地形一樣；換回別的潛點顏色要換回來 ----
async function shilang() {
  const url = URL0.replace('dive=boat', 'dive=shilang'), h = await open('shilangHost', { width: 1000, height: 563 }), g = await open('shilangGuest', { width: 390, height: 844 });
  await h.goto(url); await h.fill('#inName', '石主'); await h.click('#btnHost'); await h.waitForSelector('#scrLobby:not(.hidden)', { timeout: 10000 });
  await g.goto(url + '&room=' + (await h.textContent('#lobbyCode'))!.trim()); await g.fill('#inName', '石客'); await g.click('#btnJoin'); await g.waitForSelector('#scrLobby:not(.hidden)', { timeout: 15000 });
  await h.waitForFunction(() => document.querySelectorAll('#lobbyList li').length === 2, null, { timeout: 5000 }); await h.click('#btnStart');
  for (const [who, p] of [['房主', h], ['客人', g]] as const) {
    await p.waitForFunction(() => window.__dtg.S.on && __dtg.S.divers.size === 2 && !__dtg.S.fresh, null, { timeout: 15000 });
    await p.waitForFunction(() => !!document.getElementById('banner')!.textContent, null, { timeout: 5000 });   // 上方的提示每 0.12 秒才更新一次：剛開始潛水的那一瞬間還沒寫上去
    const r = await p.evaluate(() => { const { S, terrain: T } = __dtg, d = S.divers.get(S.myId)!; return { site: T.isShilang(S.seed), lm: T.landmark(S.seed, 2)?.type, above: T.sandY(S.seed, d.x) - T.walkY(S.seed, d.x), txt: document.body.innerText.includes('綠島石朗：從木棧道走進水裡') }; });
    check(`綠島石朗，${who}的畫面：站在木棧道上準備下水，提示寫出潛點`, r.site && r.lm === 'mailbox' && r.above > 0 && r.txt, JSON.stringify(r));
    await p.screenshot({ path: `/tmp/e2e_shilang_${who === '房主' ? 'host' : 'guest'}.png` });
  }
  const sea = (p: typeof h) => p.evaluate(() => { const { view } = __dtg, c = document.getElementById('cv') as HTMLCanvasElement; return [...c.getContext('2d')!.getImageData(c.width - 4, Math.min(c.height - 1, Math.floor((60 - view.camY) * view.res)), 1, 1).data].slice(0, 3); });
  await h.waitForFunction(() => __dtg.HOST.g.ph === 1, null, { timeout: 30000 }); await h.waitForTimeout(300);
  const here = await sea(h);
  await h.evaluate(() => { __dtg.HOST.g.over = true; });
  for (const [who, p] of [['房主', h], ['客人', g]] as const) { await p.waitForFunction(() => __dtg.RES.on, null, { timeout: 8000 }); await p.waitForTimeout(400); await p.screenshot({ path: `/tmp/e2e_shilang_home_${who === '房主' ? 'host' : 'guest'}.png` }); await p.waitForSelector('#scrResult:not(.hidden)', { timeout: 20000 }); }
  check('綠島石朗的潛水日誌寫出潛點', (await h.evaluate(() => document.getElementById('scrResult')!.textContent!)).includes('綠島石朗'));
  await g.context().close(); await h.context().close();
  const b = await open('beachAfter', { width: 1000, height: 563 }); await b.goto(url); await b.fill('#inName', '換'); await b.click('#btnSolo'); await b.waitForFunction(() => window.__dtg.S.on && !__dtg.S.fresh, null, { timeout: 9000 });
  const put = async (seed: number) => { await b.evaluate(seed => { const g = __dtg.HOST.g, d = [...g.divers.values()][0]; g.seed = seed; g.noSpawn = true; g.ph = 1; d.lock = 0; d.x = 1500; d.y = 60; g.coach.x = 1500; g.coach.y = 60; }, seed); await b.waitForFunction(seed => __dtg.S.seed === seed, seed, { timeout: 5000 }); await b.waitForTimeout(400); return sea(b); };
  const clear = await put(-1000095), plain = await put(-95), again = await put(-1000095), far = (x: number[], y: number[]) => Math.max(...x.map((v, i) => Math.abs(v - y[i])));
  check('石朗的海水比較清，換到別的潛點顏色會換回來', far(clear, plain) > 8 && far(clear, again) < 12, JSON.stringify({ here, clear, plain, again }));
  await b.context().close();
}
// ---- 岸潛走進水裡（規格 3b）：房主和客人的畫面上，兩個人都是排隊 → 走 → 穿蛙鞋 → 游，走路四格都有輪到 ----
async function shoreEntry() {
  const url = URL0.replace('dive=boat', 'dive=shore'), h = await open('shoreHost', { width: 800, height: 450 }), g = await open('shoreGuest', { width: 800, height: 450 });
  await h.goto(url); await h.fill('#inName', '岸主'); await h.click('#btnHost'); await h.waitForSelector('#scrLobby:not(.hidden)', { timeout: 10000 });
  await g.goto(url + '&room=' + (await h.textContent('#lobbyCode'))!.trim()); await g.fill('#inName', '岸客'); await g.click('#btnJoin'); await g.waitForSelector('#scrLobby:not(.hidden)', { timeout: 15000 });
  await h.waitForFunction(() => document.querySelectorAll('#lobbyList li').length === 2, null, { timeout: 5000 });
  // 整台機器停住 11 秒再醒來（規格 1「斷線處理」）：房主那段時間收不到消息，不能把還連著的人移出房間
  const freeze = async (ps: typeof h[], secs: number) => { const cs = await Promise.all(ps.map(p => p.context().newCDPSession(p))); for (const c of cs) { await c.send('Debugger.enable'); await c.send('Debugger.pause'); } await new Promise(r => setTimeout(r, secs * 1000)); for (const c of cs) { await c.send('Debugger.disable'); await c.detach(); } };
  await freeze([h, g], 11); await h.waitForTimeout(2500);   // 醒來之後房主至少再看過一次誰沒消息
  check('整台停住 11 秒再醒來，加入的人還在房間裡', (await h.$$('#lobbyList li')).length === 2 && await g.isVisible('#scrLobby'), (await g.textContent('#menuMsg'))!);
  for (const p of [h, g]) await p.evaluate(() => {
    const log: Record<string, string[]> = window.__poses = {}, coach: string[] = window.__coach = [];
    const look = () => { if (__dtg.S.on && !__dtg.S.fresh) { const w = __dtg.coachWading(), a = coach, k = w?.pose ?? '游'; if (a[a.length - 1] !== k) a.push(k); }
      if (__dtg.S.on) for (const d of __dtg.S.divers.values()) { const w = __dtg.wading(d), a = log[d.i] ??= [], k = w ? w.pose + (w.pose === 'walk' ? w.frame : '') : '自己游'; if (a[a.length - 1] !== k) a.push(k); } requestAnimationFrame(look); };
    look();
  });
  await h.click('#btnStart');
  for (const [who, p] of [['房主', h], ['客人', g]] as const) {
    const done = await p.waitForFunction(() => Object.values(window.__poses!).length === 2 && Object.values(window.__poses!).every(a => a[a.length - 1] === '自己游'), null, { timeout: 40000 }).then(() => true, () => false);
    const coach = await p.evaluate(() => window.__coach!.join('→'));
    check(`岸潛教練先走進水裡，${who}的畫面：走、穿蛙鞋、游`, coach.replace('wait→', '') === 'walk→don→游', coach);
    const poses = await p.evaluate(() => Object.values(window.__poses!)), short = poses.map(a => a.map(k => k.replace(/\d/, '')).filter((k, i, b) => k !== b[i - 1]).join('→'));
    check(`岸潛走進水裡，${who}的畫面：兩個人都是排隊、走、穿蛙鞋、游，走路四格都有`, done && short.every(s => s === 'wait→walk→don→swim→自己游') && poses.every(a => new Set(a.filter(k => k.startsWith('walk'))).size === 4), JSON.stringify(poses) + ' ' + await g.textContent('#menuMsg'));   // 客人斷線的話，主選單寫著原因
  }
  await h.context().close(); await g.context().close();
  const h2 = await open('quietHost', { width: 800, height: 450 }), g2 = await open('quietGuest', { width: 800, height: 450 });
  await h2.goto(url); await h2.fill('#inName', '等主'); await h2.click('#btnHost'); await h2.waitForSelector('#scrLobby:not(.hidden)', { timeout: 10000 });
  await g2.goto(url + '&room=' + (await h2.textContent('#lobbyCode'))!.trim()); await g2.fill('#inName', '等客'); await g2.click('#btnJoin'); await g2.waitForSelector('#scrLobby:not(.hidden)', { timeout: 15000 });
  await h2.waitForFunction(() => document.querySelectorAll('#lobbyList li').length === 2, null, { timeout: 5000 });
  const [, left] = await Promise.all([freeze([g2], 14), h2.waitForFunction(() => document.querySelectorAll('#lobbyList li').length === 1, null, { timeout: 13000 }).then(() => true, () => false)]);
  check('在房間裡停住、8～10 秒沒有消息的人，移出名單', left);
  await h2.context().close(); await g2.context().close();
}
// ---- 房主突然不見（規格第 1 節）：沒有斷線通知，加入的人要自己發現 ----
async function hostGone() {
  const start = async (h: Page, g: Page) => {
    await h.goto(URL0); await h.fill('#inName', '不見主'); await h.click('#btnHost'); await h.waitForSelector('#scrLobby:not(.hidden)', { timeout: 10000 });
    await g.goto(URL0); await g.fill('#inName', '等人客'); await g.fill('#inCode', (await h.textContent('#lobbyCode'))!.trim()); await g.click('#btnJoin'); await g.waitForSelector('#scrLobby:not(.hidden)', { timeout: 15000 });
  };
  /** 等到加入的人看到某個字；回傳等了幾毫秒，沒看到回傳 Infinity */
  const until = async (g: Page, id: string, want: string, ms: number) => { const t = Date.now(); return g.waitForFunction(([id, w]) => { const e = document.getElementById(id)!; return e.textContent!.includes(w) && !!e.offsetParent; }, [id, want], { timeout: ms }).then(() => Date.now() - t, () => Infinity); };
  const GONE = '房主沒有回應', LOST = '與房主的連線中斷';
  const h = await open('goneHost', { width: 800, height: 450 }), g = await open('goneGuest', { width: 800, height: 450 });
  await start(h, g);
  let wake = await stop(h);
  const t1 = await until(g, 'lobbyMsg', GONE, 15000); await g.waitForTimeout(4000);
  check('房主在房間停住：3 秒後寫出房主沒有回應，一直不趕人', t1 > 2500 && t1 < 15000 && await g.isVisible('#scrLobby') && await g.isVisible('#btnLeave'), String(t1));
  await wake();
  check('　房主回來：換回等房主開始', await until(g, 'lobbyMsg', '等房主開始', 10000) < 10000, (await g.textContent('#lobbyMsg'))!);
  await h.click('#btnStart'); await g.waitForFunction(() => __dtg.S.on && __dtg.S.snapN > 0, null, { timeout: 9000 });
  wake = await stop(h);
  const t2 = await until(g, 'banner', GONE, 15000); await wake();
  const n = await g.evaluate(() => __dtg.S.snapN), on = await g.waitForFunction(n => __dtg.S.snapN > n + 5 && !document.getElementById('banner')!.textContent!.includes('房主沒有回應'), n, { timeout: 10000 }).then(() => true, () => false);
  check('潛水中房主停住 3 秒：上方寫出房主沒有回應；他回來就接著潛', t2 < 15000 && on && await g.evaluate(() => __dtg.S.on), JSON.stringify([t2, on]));
  wake = await stop(h);
  const t3 = await until(g, 'menuMsg', LOST, 20000);
  check('潛水中房主一直沒回來：5 秒後回到主選單寫出原因，房間碼還填著', t3 > 4500 && t3 < 20000 && await g.isVisible('#btnJoin') && (await g.inputValue('#inCode')).length === 4, String(t3));
  await wake(); await h.context().close();
  // 房主的瀏覽器在倒數時被強制結束（另外開一個瀏覽器，才殺得掉）
  const own = await chromium.launchServer({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-features=WebRtcHideLocalIpsWithMdns'] });
  const dying = await (await (await chromium.connect(own.wsEndpoint())).newContext()).newPage();
  await start(dying, g); await dying.click('#btnStart'); await g.waitForSelector('#countN', { state: 'visible', timeout: 5000 });
  await own.kill();
  const t4 = await until(g, 'menuMsg', LOST, 20000);
  check('倒數中房主的瀏覽器被強制結束：加入的人回到主選單，不會停在倒數', t4 < 20000 && await g.isVisible('#btnJoin'), String(t4));
  await g.context().close();
  console.log(`     （房間 ${t1}、潛水 ${t2} 毫秒後看到提示；潛水 ${t3}、倒數 ${t4} 毫秒後回主選單）`);
}
// ---- 斷線後再按一次「加入」回到同一局（規格第 1 節「斷線處理」「斷線後回到同一局」「認出是同一個人」「新舊版本」） ----
async function rejoin() {
  const h = await open('backHost', { width: 800, height: 450 }), g = await open('backGuest', { width: 800, height: 450 });
  await h.goto(URL0); await h.fill('#inName', '留主'); await h.click('#btnHost'); await h.waitForSelector('#scrLobby:not(.hidden)', { timeout: 10000 });
  const room = (await h.textContent('#lobbyCode'))!.trim();
  /** 打開網頁、按一次加入。typed：自己打房間碼（第一次）；不然房間碼要已經填好 */
  const join = async (p: typeof h, typed?: string) => { await p.goto(URL0); if (typed) { await p.fill('#inName', typed); await p.dispatchEvent('#inName', 'change'); await p.fill('#inCode', room); } await p.click('#btnJoin'); };
  const id = async (p: typeof h) => { await p.waitForFunction(() => __dtg.S.myId !== '', null, { timeout: 15000 }); return p.evaluate(() => __dtg.S.myId); };
  const inSea = (p: typeof h) => p.waitForFunction(() => __dtg.S.on && __dtg.S.snapN > 0, null, { timeout: 15000 }).then(() => true, () => false);
  /** 房主那邊等到某個人斷線了／回來了 */
  const away = (who: string, off: boolean) => h.waitForFunction(([who, off]) => !!__dtg.HOST.g.divers.get(who as string)!.off === off, [who, off] as const, { timeout: 15000 }).then(() => true, () => false);
  const names = () => h.evaluate(() => [...document.querySelectorAll('#labels .lb')].map(e => e.textContent));
  const people = () => h.evaluate(() => __dtg.S.roster.map(p => p.id).join());
  /** 固定在海底、教練停著，不會有生物 */
  const calm = () => h.evaluate(BOTTOM => { const g = __dtg.HOST.g, o = __dtg.rules.o; g.ph = BOTTOM; g.noSpawn = true; g.cr.length = 0; g.gt = 1e9; g.tl = 150; g.coach.stop = g.coach.timer = 1e9; g.coach.x = 0; g.coach.y = o(180); for (const d of g.divers.values()) { d.lock = 0; d.x = o(-40); d.y = o(180); } }, PH.BOTTOM);
  const finish = async () => { await h.evaluate(BOAT => { const g = __dtg.HOST.g; g.ph = BOAT; g.pt = 0.1; for (const d of g.divers.values()) { d.x = g.coach.x; d.y = g.coach.y; } }, PH.BOAT); await h.waitForSelector('#scrResult:not(.hidden)', { timeout: 20000 }); };

  await join(g, '回來客'); const mine = await id(g);
  await h.waitForFunction(() => document.querySelectorAll('#lobbyList li').length === 2, null, { timeout: 5000 });
  check('玩家編號跟連線的名字沒有關係；裝置的編號不會傳給別人', mine === 'p2' && await g.evaluate(() => !JSON.stringify(__dtg.S.roster).includes(localStorage.getItem('dtg-me')!)), mine);
  await h.click('#btnStart'); await g.waitForSelector('#countN', { state: 'visible', timeout: 5000 });
  await g.reload(); const prefilled = await g.inputValue('#inCode'); await g.click('#btnJoin');
  check('倒數中重新整理：房間碼已經填好，按一次加入就回到這一局', prefilled === room && await inSea(g) && await id(g) === mine && await away(mine, false) && await h.evaluate(() => __dtg.HOST.g.divers.size) === 2, JSON.stringify([prefilled, await people()]));

  await calm(); await h.evaluate(who => { const d = __dtg.HOST.g.divers.get(who)!; d.score = 123; d.dpvN = 0; d.log.t = 100; d.log.maxY = 20 * __dtg.rules.PXM; }, mine);
  await g.goto('about:blank');
  check('潛水中關掉網頁：馬上算斷線，頭上寫「斷線中」，潛水員還在', await away(mine, true) && await h.waitForFunction(() => [...document.querySelectorAll('#labels .lb')].some(e => e.textContent === '回來客（斷線中）'), null, { timeout: 5000 }).then(() => true, () => false), JSON.stringify(await names()));
  await h.evaluate(() => { __dtg.HOST.g.coach.x = __dtg.rules.o(400); });
  check('　他自己跟到教練後面', await h.waitForFunction(who => { const g = __dtg.HOST.g, d = g.divers.get(who)!; return Math.abs(d.x - g.coach.x) < 2 * __dtg.rules.PXM; }, mine, { timeout: 30000 }).then(() => true, () => false));
  await join(g);
  const back = await inSea(g), at = await g.evaluate(() => { const d = __dtg.S.divers.get(__dtg.S.myId)!; return { score: d.score, state: d.state, off: d.off }; });
  check('潛水中再按一次加入：直接回到海裡，同一個潛水員、分數還在，不重播入水', back && await id(g) === mine && at.score === 123 && at.state === 0 && await away(mine, false), JSON.stringify(at));
  await g.waitForTimeout(500);
  const watch = await g.evaluate(() => [document.getElementById('dcTime')!.dataset.v, document.getElementById('dcMax')!.dataset.v]);
  check('　潛水電腦表接著算：潛水時間、最大深度', /^(1:[4-5]|2:)/.test(watch[0]!) && +watch[1]! >= 20, JSON.stringify(watch));
  const x0 = await h.evaluate(who => __dtg.HOST.g.divers.get(who)!.x, mine); await g.keyboard.down('KeyA');
  check('　回來就能操作', await h.waitForFunction(([who, x]) => __dtg.HOST.g.divers.get(who as string)!.x < (x as number) - 100, [mine, x0] as const, { timeout: 10000 }).then(() => true, () => false)); await g.keyboard.up('KeyA');

  const wake = await stop(g), quiet = await away(mine, true); await wake();
  check('潛水中停住 3 秒算斷線；醒來不用按加入就接回來', quiet && await away(mine, false) && await g.evaluate(() => __dtg.S.on));
  const wake2 = await stop(g), g2 = await g.context().newPage(); await join(g2, '回來客');
  check('舊的網頁卡住、從另一個分頁加入：接回同一個潛水員，名單沒有多一個人', await inSea(g2) && await id(g2) === mine && await people() === 'p1,p2', await people());
  await wake2(); check('　舊的網頁醒來後回到主選單', await g.waitForFunction(() => !__dtg.S.on && document.getElementById('menuMsg')!.textContent!.includes('中斷'), null, { timeout: 15000 }).then(() => true, () => false));
  await join(g); const other = await id(g);
  check('同一台電腦的兩個分頁都開著：當成兩個人，原本的不會被擠掉', other !== mine && await g2.evaluate(() => __dtg.S.on) && await people() === 'p1,p2,' + other, await people());
  await g.goto('about:blank'); await h.waitForFunction(() => __dtg.S.roster.length === 2 || !!__dtg.S.roster[2].off, null, { timeout: 5000 });

  // 途中才來的新朋友（規格第 3 節「途中才來的人」）：直接下水，從 0 分開始
  await h.evaluate(() => { __dtg.HOST.g.coach.x = 40 * __dtg.rules.PXM; });
  const fresh = await open('freshFriend', { width: 800, height: 450 }); await join(fresh, '新朋友');
  const fid = await id(fresh), dived = await inSea(fresh), start = await h.evaluate(who => { const g = __dtg.HOST.g, d = g.divers.get(who)!; return { score: d.score, late: !!d.late, boat: !!g.boat }; }, fid);
  const told = await fresh.waitForFunction(() => document.getElementById('banner')!.textContent!.includes('跟教練會合'), null, { timeout: 5000 }).then(() => true, () => false);
  check('潛水途中有新朋友加入：直接下水、從 0 分開始，船載他過來，提示寫去跟教練會合', dived && told && start.score === 0 && start.late && start.boat, JSON.stringify([dived, told, start]));
  check('　房主也看得到那艘船；他自己游到教練旁邊之後可以操作', await h.evaluate(() => !!__dtg.S.boat) && await h.waitForFunction(who => !__dtg.HOST.g.divers.get(who)!.late, fid, { timeout: 40000 }).then(() => true, () => false));
  const fx = await h.evaluate(who => __dtg.HOST.g.divers.get(who)!.x, fid); await fresh.keyboard.down('KeyA');
  check('　按方向就會游', await h.waitForFunction(([who, x]) => __dtg.HOST.g.divers.get(who as string)!.x < (x as number) - 100, [fid, fx] as const, { timeout: 10000 }).then(() => true, () => false)); await fresh.keyboard.up('KeyA');
  await fresh.context().close(); await away(fid, true);
  await h.evaluate(PH => { __dtg.HOST.g.ph = PH; __dtg.HOST.g.pt = 1e3; __dtg.HOST.g.coach.y = 7; }, PH.BOAT);
  const tardy = await open('tardy', { width: 800, height: 450 }); await join(tardy, '太晚來');
  check('快結束時才加入：在房間等下一支', await tardy.waitForFunction(() => document.getElementById('lobbyMsg')!.textContent!.includes('快結束了'), null, { timeout: 15000 }).then(() => true, () => false) && !(await tardy.evaluate(() => __dtg.S.on)));
  await tardy.context().close(); await calm();

  // 房間滿了：斷線的人還是回得來（用假的名單湊滿 6 個，不用真的開 6 個網頁）
  await h.evaluate(max => { const r = __dtg.S.roster; for (let i = 0; r.length < max; i++) r.push({ id: 'x' + i, name: '湊數' + i, ci: 5 }); }, RULES.MAX_PLAYERS);
  const stranger = await open('stranger', { width: 800, height: 450 }); await join(stranger, '陌生人');
  check('滿 6 個人：新的人進不來', await stranger.waitForFunction(() => document.getElementById('menuMsg')!.textContent === '房間滿了', null, { timeout: 15000 }).then(() => true, () => false), (await stranger.textContent('#menuMsg'))!);
  await g2.reload(); await g2.click('#btnJoin');
  check('滿 6 個人：斷線的人回得來', await inSea(g2) && await id(g2) === mine, (await g2.textContent('#menuMsg'))!);
  await h.evaluate(() => { __dtg.S.roster = __dtg.S.roster.filter(p => !p.id.startsWith('x')); });
  // 版本不同：把陌生人的程式改成另一個連線版本
  await stranger.route('**/js/rules.js*', async r => { const f = await r.fetch(); await r.fulfill({ response: f, body: (await f.text()).replace(/NET_PROTO = \d+/, 'NET_PROTO = 999') }); });
  await join(stranger, '陌生人');
  check('連線版本不同：進不去，寫出原因', await stranger.waitForFunction(() => document.getElementById('menuMsg')!.textContent!.includes('版本不同'), null, { timeout: 15000 }).then(() => true, () => false), (await stranger.textContent('#menuMsg'))!);
  await stranger.context().close();

  // 結算：沒回來的人照常列入；回來看得到結算；下一支開始前還沒回來才空出位子
  await h.evaluate(who => { __dtg.HOST.g.divers.get(who)!.score = 456; }, mine); await g2.goto('about:blank'); await away(mine, true); await finish();
  const rows = () => h.$$eval('#resList li', l => l.map(e => e.textContent!));
  check('結算：斷線沒回來的人照常列入，分數是斷線前的，名字旁寫「斷線」', (await rows())[0].includes('回來客（斷線）') && (await rows())[0].includes('45.6萬'), JSON.stringify(await rows()));
  await join(g2);
  check('結算時再按一次加入：直接看到這一局的結算，有自己的成績', await g2.waitForSelector('#scrResult:not(.hidden)', { timeout: 15000 }).then(() => true, () => false) && (await g2.textContent('#resList'))!.includes('回來客（斷線）（你）') && await id(g2) === mine, (await g2.textContent('#resList'))!);
  await h.click('#btnAgain'); await h.click('#btnStart');
  check('　下一支一起潛', await inSea(g2) && await h.evaluate(who => __dtg.HOST.g.divers.has(who), mine));
  await g2.goto('about:blank'); await away(mine, true); await finish();
  const kept = (await people()).includes(mine); await h.click('#btnAgain'); await h.click('#btnStart'); await h.waitForSelector('#countN', { state: 'visible', timeout: 5000 });
  check('下一支開始前還沒回來：這時才空出位子', kept && !(await people()).includes(mine), await people());
  await h.waitForFunction(() => __dtg.S.on, null, { timeout: 9000 }); await finish(); await join(g2); await g2.waitForSelector('#scrLobby:not(.hidden)', { timeout: 15000 });
  await h.click('#btnAgain'); await h.click('#btnStart'); await inSea(g2); await finish(); await g2.waitForSelector('#scrResult:not(.hidden)', { timeout: 20000 }); await g2.click('#btnLeave2');
  check('結算時自己按「離開」：位子馬上空出來，不寫斷線', await h.waitForFunction(() => __dtg.S.roster.length === 1, null, { timeout: 5000 }).then(() => true, () => false) && (await g2.textContent('#menuMsg')) === '', await people());
  for (const p of [h, g]) await p.context().close();
}
// ---- 電腦版的開始、房間、結算：左右兩欄（規格第 2 節） ----
async function desktop() {
  const w = await open('desktop', { width: 1440, height: 810 });
  await w.goto(URL0);
  /** 兩個元件是不是一左一右；卡片有沒有整張在視窗裡 */
  const beside = (card: string, l: string, r: string) => w.evaluate(([card, l, r]) => { const b = (s: string) => document.querySelector(s)!.getBoundingClientRect(), c = b(card), a = b(l), z = b(r); return { ok: a.width > 0 && z.width > 0 && a.right <= z.left && c.left >= 0 && c.top >= 0 && c.right <= innerWidth && c.bottom <= innerHeight, c: [c.x, c.y, c.width, c.height].map(Math.round) }; }, [card, l, r]);
  const dm = await beside('#scrMenu', '#btnHost', '#rulesBox');
  check('電腦版開始畫面：左邊操作、右邊規則，整張在視窗裡', dm.ok, JSON.stringify(dm));
  const middle = (c: number[]) => Math.abs(c[0] * 2 + c[2] - 1440) <= 2 && Math.abs(c[1] * 2 + c[3] - 810) <= 2;
  check('電腦版開始畫面：卡片上下左右置中', middle(dm.c), JSON.stringify(dm.c));
  const shown = () => w.evaluate(() => [...document.querySelectorAll<HTMLElement>('.rules')].filter(e => e.offsetParent !== null).map(e => e.id).join());
  const t0 = await shown(); await w.click('#ruleTabs button:nth-child(4)'); const t3 = await shown();
  check('電腦版規則：一次一類，按分類按鈕會換', t0 === 'rg0' && t3 === 'rg3' && await w.evaluate(() => document.querySelectorAll('.rules li:not(.sub)').length) === 31, t0 + ' ' + t3);
  await w.click('#ruleTabs button:nth-child(3)');
  check('電腦版規則：每一類都放得下，不用捲動', await w.evaluate(() => [0, 1, 2, 3, 4].every(i => { (document.querySelectorAll('#ruleTabs button')[i] as HTMLElement).click(); const u = document.getElementById('rg' + i)!; return u.scrollHeight <= u.clientHeight; })));
  await w.click('#ruleTabs button:nth-child(3)');
  check('電腦版規則「回程」：船潛四條、岸潛兩條分開寫，不用捲動', await w.evaluate(() => {
    const u = document.getElementById('rg2')!, li = [...u.children], at = li.findIndex(e => e.textContent === '岸潛');
    return li[0].textContent === '船潛' && at === 5 && li.length === 8 && u.scrollHeight <= u.clientHeight;
  }));
  // 電腦錶（規格 2「潛水儀表板」）：尺寸固定，字一變長就會超出螢幕或疊在一起，所以拿最長的字量
  const dive = await open('電腦錶', { width: 1280, height: 720 });
  await dive.goto(URL0.replace('dive=boat', 'dive=boatnight')); await dive.fill('#inName', '錶'); await dive.click('#btnSolo');
  await dive.waitForFunction(() => +(document.getElementById('dcDepth')?.dataset.v ?? 0) > 1, null, { timeout: 30000 });
  check('電腦錶：深度、時間、最深、水溫、殘壓都有數字', await dive.evaluate(() => ['dcDepth', 'dcTime', 'dcMax', 'dcTemp', 'dcAir'].every(i => /^[\d.:]+$/.test(document.getElementById(i)!.dataset.v ?? '') && !!document.querySelector(`#${i} rect`))));
  await dive.evaluate(() => document.fonts.load('11px "Cubic 11"', '深'));
  const watchBad = await dive.evaluate(() => {
    const $ = (i: string) => document.getElementById(i)!, scr = $('dcScr').getBoundingClientRect(), bad: string[] = [];
    const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!; c.canvas.width = c.canvas.height = 24;
    const ink = (ch: string, font: string) => { c.clearRect(0, 0, 24, 24); c.font = `11px ${font}`; c.fillText(ch, 4, 16); return c.getImageData(0, 0, 24, 24).data.join(); };
    for (const [left, rate, stat] of [['到100bar 2:59', '▲ 24 m/分 太快', '船潛・夜｜安全停留 5m 3:00'], ['回頭 2:59', '▼ 24 m/分', '岸潛・夜｜岸邊集合'], ['到岸 2:59', '— 持平', '岸潛・夜｜回程'], ['', '', '船潛・夜｜準備上升'], ['', '', '岸潛・夜｜入水下潛'], ['', '', '船潛・夜｜海底水面']]) {
      $('dcLeft').textContent = left; $('dcRate').textContent = rate; $('dcStat').textContent = stat;
      const at = [...document.querySelectorAll('#dcScr small,#dcScr b,#dcScr span,#dcScr div')].map(e => { const r = document.createRange(); r.selectNodeContents(e); return { n: e.id || e.textContent!, r: r.getBoundingClientRect() }; }).filter(e => e.r.width);
      at.forEach(({ n, r }, i) => {
        if (r.left < scr.left || r.right > scr.right || r.top < scr.top || r.bottom > scr.bottom + 1) bad.push(n + ' 超出螢幕');
        for (const o of at.slice(i + 1)) if (r.left < o.r.right - 1 && o.r.left < r.right - 1 && r.top < o.r.bottom - 1 && o.r.top < r.bottom - 1) bad.push(n + ' 蓋到 ' + o.n);
      });
      // 字型檔只收用到的字：缺字時兩種備用字型畫出來不一樣
      for (const ch of new Set($('dcScr').textContent!.replace(/\s/g, ''))) if (ink(ch, '"Cubic 11", serif') !== ink(ch, '"Cubic 11", monospace') || ink(ch, '"Cubic 11", serif') === ink(ch, 'serif')) bad.push('像素字型缺「' + ch + '」');
    }
    return bad;
  });
  check('電腦錶：最長的字也不會超出螢幕、不會疊在一起，像素字型沒有缺字', watchBad.length === 0, watchBad.join('、'));
  await dive.context().close();
  check('電腦版的背景圖和像素字型都載得到', await w.evaluate(async () => { await document.fonts.load('48px "Cubic 11"', '偷'); const u = getComputedStyle(document.getElementById('panel')!).backgroundImage.match(/url\("(.+)"\)/)![1]; return document.fonts.check('48px "Cubic 11"', '偷') && (await fetch(u)).ok; }));
  await w.fill('#inName', 'KK'); await w.click('#btnHost'); await w.waitForSelector('#scrLobby:not(.hidden)', { timeout: 10000 });
  /** 房間的畫布真的有畫東西 */
  const roomDrawn = (p: typeof w) => p.evaluate(() => { const c = document.getElementById('roomCv') as HTMLCanvasElement; return new Set(new Uint32Array(c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data.buffer)).size > 20; });
  await w.waitForTimeout(200);
  check('電腦版房間：整個畫面是潛店，東西都放得下、不互相蓋住', await roomDrawn(w) && !(await roomFits(w)), await roomFits(w));
  check('電腦版房間：六個位子，空的寫等人加入', await w.evaluate(() => [document.querySelectorAll('#lobbyList li').length, document.querySelectorAll('#lobbyEmpty li').length].join()) === '1,5');
  await w.click('#btnStart'); await w.waitForSelector('#countN', { state: 'visible', timeout: 3000 });
  check('電腦版倒數：房間碼還在，數字不蓋到別的東西', await w.isVisible('#lobbyCode') && !(await roomFits(w)), await roomFits(w));
  await w.waitForFunction(() => __dtg.S.on && [...__dtg.HOST.g.divers.values()][0].lock <= 0, null, { timeout: 15000 });
  await w.evaluate(BOAT => { const g = __dtg.HOST.g; g.ph = BOAT; g.pt = 0.5; g.coach.y = 7; for (const d of g.divers.values()) { d.y = 7; d.x = g.coach.x - 5; d.log.touched = { star: 2, turtle: 1 }; d.dex = new Set(['star', 'turtle']); } }, PH.BOAT);
  await w.waitForSelector('#scrResult:not(.hidden)', { timeout: 12000 });
  const dr = await beside('#scrResult', '#resList', '#dex');
  check('電腦版結算：左邊名次、右邊圖鑑', dr.ok && await w.isVisible('#resMoney'), JSON.stringify(dr));
  // ---- 圖鑑點開看詳細資料（規格第 10 節） ----
  await w.route('**/dex.json*', r => r.abort());
  await w.click(cellOf('turtle')); await w.waitForSelector('#dexMore dd:has-text("讀不到")');
  check('圖鑑點開：資料讀不到時還是看得到名字和金額', (await more(w)) === '綠蠵龜' && (await w.textContent('#dexMore'))!.includes('+30萬（保育類）'));
  await w.unroute('**/dex.json*'); await w.click('#dexMore button');
  const seenMore: string[] = [await more(w)];
  await w.click(cellOf('turtle')); await w.waitForSelector('#dexMore small'); seenMore.push(await more(w));
  const facts = (await w.textContent('#dexMore'))!;
  await w.click(cellOf('star')); await w.waitForSelector('#dexMore small'); seenMore.push(await more(w), String(await w.locator('#dexMore').count()));
  await w.click(cellOf('star')); seenMore.push(await more(w));
  await w.focus(cellOf('turtle')); await w.keyboard.press('Enter'); await w.waitForSelector('#dexMore small'); seenMore.push(await more(w));
  await w.click('#dexMore button'); seenMore.push(await more(w));
  await w.locator('#dex > .no').first().click(); seenMore.push(await more(w));
  check('圖鑑點開：在那一格下面展開，換一格跟著換，再點一次或按收起就關掉，沒摸過的點不開', seenMore.join('|') === ['', '綠蠵龜Chelonia mydas', '藍指海星Linckia laevigata', '1', '', '綠蠵龜Chelonia mydas', '', ''].join('|'), seenMore.join('|'));
  check('圖鑑點開：有常見名稱、體型、吃什麼、摸到多少錢', ['常見名稱海龜、綠海龜', '105 公分', '海草、藻類', '+30萬（保育類）'].every(t => facts.includes(t)), facts);
  await w.click('#resTabs button:nth-child(3)');
  check('電腦版結算：換到日誌時名次和收支還在，收支只出現一份', (await beside('#scrResult', '#resList', '#diveLog')).ok && await w.isVisible('#resMoney') && !(await w.isVisible('#dex')) && !(await w.textContent('#diveLog'))!.includes('收支'));
  // ---- 日誌的生物名字打開圖鑑小卡（規格第 10 節） ----
  await w.locator(chips).nth(0).scrollIntoViewIfNeeded(); await w.waitForTimeout(200);   // 先捲好：捲動會收起小卡
  const hov: string[] = [await card(w)];
  for (const i of [0, 1]) { await w.locator(chips).nth(i).hover(); hov.push(await card(w)); }
  await w.locator(chips).nth(1).click(); hov.push(await card(w));
  await w.hover('#btnAgain'); hov.push(await card(w));
  const h0 = await wantOf(w, 0), h1 = await wantOf(w, 1);
  check('電腦版日誌：滑鼠停在生物名字上就打開牠的圖鑑，換一個就跟著換，移開收起來', h0 !== h1 && hov.join('|') === ['', h0, h1, h1, ''].join('|'), hov.join('|') + ' 應為 ' + h0 + ' ' + h1);
  await w.close();
}
// ---- 手機介面（單機、觸控螢幕） ----
async function phone() {
  const mctx = await browser.newContext({ viewport: { width: 780, height: 360 }, hasTouch: true, isMobile: true });
  const m = await mctx.newPage(); m.on('pageerror', e => errors.push('mobile: ' + e));
  await m.goto(URL0);
  check('可以加入主畫面：有設定檔和圖示', await m.evaluate(async () => { const mf = await (await fetch(document.querySelector<HTMLLinkElement>('link[rel=manifest]')!.href)).json(); const ic = await fetch(document.querySelector<HTMLLinkElement>('link[rel=apple-touch-icon]')!.href); return mf.display === 'fullscreen' && ic.ok && document.querySelector<HTMLMetaElement>('meta[name=apple-mobile-web-app-capable]')!.content === 'yes'; }));
  check('不是 iPhone 就不顯示「加入主畫面」的提示', !(await m.isVisible('#a2hs')));
  // ---- 手機版的開始和房間（規格第 2 節）：直放一張卡片、橫放兩欄 ----
  const inside = (id: string) => m.evaluate(id => { const c = document.getElementById(id)!.getBoundingClientRect(), ok = (a: number, b: number) => a >= 0 && Math.abs(a - b) <= 2; return { ok: ok(c.left, innerWidth - c.right) && ok(c.top, innerHeight - c.bottom), c: [c.x, c.y, c.width, c.height].map(Math.round) }; }, id);
  const sea = () => m.evaluate(async () => { const u = getComputedStyle(document.getElementById('panel')!).backgroundImage.match(/url\("(.+)"\)/)![1]; return (await fetch(u)).ok ? u.replace(/.*\//, '') : '載不到 ' + u; });
  const besideM = (a: string, b: string) => m.evaluate(([a, b]) => { const p = document.querySelector(a)!.getBoundingClientRect(), q = document.querySelector(b)!.getBoundingClientRect(); return p.right <= q.left; }, [a, b]);
  const m1 = await inside('scrMenu');
  check('手機橫放的開始畫面：左右兩欄、置中、有海底背景', m1.ok && await besideM('#btnHost', '#ruleTabs') && await sea() === 'menu-sea.png', JSON.stringify(m1) + await sea());
  await m.setViewportSize({ width: 390, height: 664 });
  const m2 = await inside('scrMenu');
  check('手機直放的開始畫面：一張卡片、置中、有直放的海底背景', m2.ok && !(await besideM('#btnHost', '#ruleTabs')) && await sea() === 'menu-sea-phone.png', JSON.stringify(m2) + await sea());
  const kinds: string[] = [], tall: number[] = [];
  for (let i = 1; i <= 5; i++) { await m.click(`#ruleTabs button:nth-child(${i})`); kinds.push(await m.evaluate(() => [...document.querySelectorAll<HTMLElement>('.rules')].filter(e => e.offsetParent !== null).map(e => e.id).join())); tall.push((await inside('scrMenu')).c[3]); }
  check('手機的規則：五類切換，一次一類，卡片高度不變', kinds.join() === 'rg0,rg1,rg2,rg3,rg4' && new Set(tall).size === 1 && await m.evaluate(() => document.querySelectorAll('.rules li:not(.sub)').length) === 31, kinds.join() + ' ' + tall.join());
  check('手機的規則：滑得到最後一條', await m.evaluate(() => { const u = document.getElementById('rg4')!; u.scrollTop = 1e5; return u.lastElementChild!.getBoundingClientRect().bottom <= u.getBoundingClientRect().bottom - 20; }));
  await m.click('#btnHost'); await m.waitForSelector('#scrLobby:not(.hidden)', { timeout: 10000 });
  check('手機直放的房間：六個位子、放得進一個畫面', !(await roomFits(m)) && await m.evaluate(() => [...document.querySelectorAll<HTMLElement>('#roster li')].filter(e => e.offsetParent !== null).length) === 6 && await m.isVisible('#btnLeave'), await roomFits(m));
  await m.setViewportSize({ width: 780, height: 360 });
  await m.waitForFunction(() => document.getElementById('scrLobby')!.dataset.lay === 'row', null, { timeout: 5000 });   // 瀏覽器轉向後下一格才通知網頁重排，馬上量會量到直放的版面
  check('手機橫放的房間：六個位子一排、放得進一個畫面', !(await roomFits(m)) && await m.evaluate(() => new Set([...document.querySelectorAll('#roster li')].map(e => Math.round(e.getBoundingClientRect().top))).size) === 1, await roomFits(m));
  await m.click('#btnStart'); await m.waitForSelector('#countN', { state: 'visible', timeout: 3000 });
  check('手機橫放的倒數：放得進一個畫面', !(await roomFits(m)), await roomFits(m));
  await m.waitForFunction(() => __dtg.S.on, null, { timeout: 9000 });
  await m.goto(URL0);
  check('主選單沒有操作方式的開關', await m.evaluate(() => !document.getElementById('ctlRow') && !document.getElementById('btnCtlMove')));
  await m.tap('#btnSolo'); await m.waitForFunction(() => __dtg.HOST.g && [...__dtg.HOST.g.divers.values()][0].lock <= 0, null, { timeout: 12000 });
  const lay = await m.evaluate(() => { const r = document.getElementById('stage')!.getBoundingClientRect(), v = (id: string) => { const e = document.getElementById(id); return !!e && getComputedStyle(e).display !== 'none'; }; return { w: r.width, h: r.height, cw: __dtg.view.W, ch: __dtg.view.H, bar: v('bar'), scores: v('scores'), air: v('air') }; });
  check('手機全螢幕：遊戲畫面鋪滿螢幕（780×360）', lay.w >= 778 && lay.h >= 358 && lay.ch === RULES.PHONE_VIEW_H && lay.cw > RULES.PHONE_VIEW_W && lay.cw <= RULES.VIEW_W, JSON.stringify(lay));
  check('手機資訊列：只有一條；一個人玩時不顯示排名，右上的殘壓區收起來', lay.bar && !lay.scores && !lay.air, JSON.stringify(lay));
  check('手機：有搖桿區和畫了手的「摸」鍵', await m.isVisible('#joyzone') && await m.isVisible('#btnTouch') && await m.evaluate(() => !!document.querySelector('#btnTouch svg rect')));
  await m.evaluate(BOTTOM => { const g = __dtg.HOST.g, d = g.divers.get(__dtg.S.myId)!; g.ph = BOTTOM; g.noSpawn = true; g.cr.length = 0; g.coach.stop = 1e9; g.coach.timer = 1e9; g.coach.st = 0; g.gt = 1e9; const R = __dtg.rules, o = R.o; g.coach.x = 0; g.coach.y = o(150); d.x = o(-130); d.y = o(100); d.face = 1; d.score = 0; __dtg.addCreature(g, 'star', d.x + R.DIVER_HW + __dtg.SPECIES[__dtg.SP.star].hw + o(12), d.y); }, PH.BOTTOM);
  await m.waitForTimeout(400);
  const bar = await m.evaluate(() => ['barScore', 'barAirN', 'barDepth', 'barTime', 'barDist'].map(id => document.getElementById(id)!.textContent));
  check('手機資訊列：有分數、殘壓、深度、剩餘時間、離教練幾公尺', bar[0] !== '' && +bar[1] > 0 && / m$/.test(bar[2]) && /^\d:\d\d$/.test(bar[3]) && /^離教練 [\d.]+ m$/.test(bar[4]), JSON.stringify(bar));
  const cdp = await mctx.newCDPSession(m), touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', x: number, y: number) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const bb = await m.evaluate(() => { const r = document.getElementById('btnTouch')!.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
  await touch('touchStart', bb[0], bb[1]); await m.waitForTimeout(1150);
  check('手機：按住「摸」鍵會蓄力，按鈕變色', await m.evaluate(() => __dtg.HOST.g.divers.get(__dtg.S.myId)!.ch > 0.9 && document.getElementById('btnTouch')!.classList.contains('on')));
  await m.screenshot({ path: '/tmp/e2e_phone_hud.png' });
  await touch('touchEnd', bb[0], bb[1]); await m.waitForTimeout(600);
  check('手機：放開就伸手，摸到前面的海星', await m.evaluate(() => __dtg.HOST.g.divers.get(__dtg.S.myId)!.score) >= 5);
  const jx = await m.evaluate(() => __dtg.HOST.g.divers.get(__dtg.S.myId)!.x);
  await touch('touchStart', 150, 200); await touch('touchMove', 200, 200); await m.waitForTimeout(700);
  check('手機：左邊拖曳搖桿，潛水員會游', await m.evaluate(() => __dtg.HOST.g.divers.get(__dtg.S.myId)!.x) - jx > o(15));
  await touch('touchEnd', 200, 200);
  // ---- 手指離開就放開（規格第 2 節）：iOS 27 有時候不送 pointerup／pointercancel，測試裡把它們攔下來 ----
  const held = async () => { await m.waitForTimeout(200); return m.evaluate(() => { const i = __dtg.HOST.g.divers.get(__dtg.S.myId)!.inp; return [i.dx, i.dy, i.k].join(); }); };
  const fingers = (type: 'touchStart' | 'touchMove', ...pts: [number, number][]) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
  const lose = (...types: string[]) => m.evaluate(types => { (window as any).__lose = types; }, types);
  await m.evaluate(() => { for (const t of ['pointerup', 'pointercancel', 'touchend', 'touchcancel']) addEventListener(t, e => { if ((window as any).__lose?.includes(t)) e.stopImmediatePropagation(); }, true); });
  await lose('pointerup', 'pointercancel');
  await touch('touchStart', 150, 200); await touch('touchMove', 200, 200); const push = await held();
  await touch('touchEnd', 200, 200); const gone = await held();
  await touch('touchStart', bb[0], bb[1]); const press = await held();
  await touch('touchEnd', bb[0], bb[1]); const unpress = await held();
  check('手機：瀏覽器漏送放開的通知，手指離開還是會放開搖桿和「摸」鍵', push === '1,0,0' && gone === '0,0,0' && press === '0,0,1' && unpress === '0,0,0', JSON.stringify([push, gone, press, unpress]));
  await lose('pointerup', 'pointercancel', 'touchend', 'touchcancel');
  await touch('touchStart', 150, 200); await touch('touchMove', 200, 200); await touch('touchEnd', 200, 200);
  await touch('touchStart', 200, 200); await touch('touchMove', 150, 200); const taken = await held();
  check('手機：放開的通知全部漏掉，新的手指也接得回搖桿', taken === '-1,0,0', taken);
  await m.evaluate(() => dispatchEvent(new Event('blur'))); const away = await held();
  check('手機：切到別的 App，搖桿會放開', away === '0,0,0', away);
  await lose(); await touch('touchEnd', 150, 200);
  await fingers('touchStart', [150, 200]); await fingers('touchMove', [200, 200]); await fingers('touchStart', [200, 200], [100, 100]); await fingers('touchMove', [200, 200], [40, 100]); const two1 = await held();
  check('手機：第一根手指還按著，第二根不會搶走搖桿', two1 === '1,0,0', two1);
  await touch('touchEnd', 0, 0);
  // Chrome 不會像 iPhone 的 Safari 那樣連點放大，所以測「觸控有沒有被遊戲收下」：收下了，瀏覽器就不會拿去縮放
  await m.evaluate(() => { const w = window as any; w.__taps = []; for (const t of ['touchstart', 'touchend']) addEventListener(t, e => w.__taps.push(e.defaultPrevented)); });
  const tapped = async (x: number, y: number) => { await m.evaluate(() => { (window as any).__taps = []; }); for (let i = 0; i < 2; i++) { await touch('touchStart', x, y); await touch('touchEnd', x, y); } return m.evaluate(() => (window as any).__taps.join()); };
  const midOf = (id: string) => m.evaluate(id => { const r = document.getElementById(id)!.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, id);
  const sb = await midOf('btnSnd'), snd = () => m.getAttribute('#btnSnd', 'data-on');
  const kept = [await tapped(150, 200), await tapped(bb[0], bb[1]), await tapped(600, 100)];
  check('手機：連點搖桿區、「摸」鍵、畫面空白處，都不會交給瀏覽器放大', kept.every(k => k === 'true,true,true,true'), JSON.stringify(kept));
  const snd0 = await snd(), sndKept = await tapped(sb[0], sb[1]), snd2 = await snd();
  await touch('touchStart', sb[0], sb[1]); await touch('touchEnd', sb[0], sb[1]); const snd3 = await snd();
  check('手機：連點喇叭也不會放大，而且每點一下都有切換', sndKept === 'true,true,true,true' && snd2 === snd0 && snd3 !== snd0, JSON.stringify([sndKept, snd0, snd2, snd3]));
  await touch('touchStart', sb[0], sb[1]); await touch('touchEnd', sb[0], sb[1]);
  // iPhone 不理會網頁寫的「最大 1 倍」，也沒有網頁全螢幕：測試裡把這兩個拿掉，才模擬得出被放大
  await m.evaluate(async () => { if (document.fullscreenElement) await document.exitFullscreen(); document.querySelector<HTMLMetaElement>('meta[name=viewport]')!.content = 'width=device-width,initial-scale=1,minimum-scale=1,maximum-scale=5'; }); await m.waitForTimeout(400);
  const zoom = () => m.evaluate(() => visualViewport!.scale);
  const pinch = async (from: number, to: number) => {
    const two = (type: 'touchStart' | 'touchMove', d: number) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [{ x: 390 - d, y: 180, id: 0 }, { x: 390 + d, y: 180, id: 1 }] });
    await two('touchStart', from); for (let i = 1; i <= 10; i++) await two('touchMove', from + (to - from) * i / 10);
    await touch('touchEnd', 0, 0); await m.waitForTimeout(400); return zoom();
  };
  const spread = await pinch(40, 160);
  await cdp.send('Emulation.setPageScaleFactor', { pageScaleFactor: 2 }); await m.waitForTimeout(400);
  const z2 = await zoom(), back = await pinch(200, 40), spread2 = await pinch(40, 160);
  check('手機：兩指張開不會放大；萬一被放大，兩指捏合縮得回來', spread === 1 && z2 === 2 && back === 1 && spread2 === 1, JSON.stringify([spread, z2, back, spread2]));
  await m.setViewportSize({ width: 390, height: 844 }); await m.waitForTimeout(400);
  const pt = await m.evaluate(() => { const r = document.getElementById('stage')!.getBoundingClientRect(), b = document.getElementById('btnTouch')!.getBoundingClientRect(); return { rot: !!document.getElementById('rotate'), top: r.top, w: r.width, h: r.height, cw: __dtg.view.W, ch: __dtg.view.H, by: b.bottom }; });
  const tallH = Math.round(RULES.PHONE_VIEW_H * 844 / 390);   // 直放：寬度固定，高度照螢幕比例
  check(`手機直放：沒有黑幕，畫面鋪滿、看深度（390×844 → ${RULES.PHONE_VIEW_H}×${tallH}）`, !pt.rot && pt.top === 0 && pt.w >= 388 && pt.h >= 840 && pt.cw === RULES.PHONE_VIEW_H && pt.ch === tallH, JSON.stringify(pt));
  check('手機直放：「摸」鍵在螢幕裡', pt.by < 844 && pt.by > 500, JSON.stringify(pt));
  const px = await m.evaluate(() => __dtg.HOST.g.divers.get(__dtg.S.myId)!.x);
  await touch('touchStart', 100, 600); await touch('touchMove', 150, 600); await m.waitForTimeout(700);
  check('手機直放：在畫面下方拖曳也能游', await m.evaluate(() => __dtg.HOST.g.divers.get(__dtg.S.myId)!.x) - px > o(15));
  await touch('touchEnd', 150, 600); await m.screenshot({ path: '/tmp/e2e_portrait.png' });
  await m.evaluate(BOAT => { const g = __dtg.HOST.g, d = g.divers.get(__dtg.S.myId)!; g.ph = BOAT; g.pt = 0.5; g.coach.y = 7; d.y = 7; d.x = g.coach.x - 5; d.log.touched = { star: 2, turtle: 1 }; d.dex = new Set(['star', 'turtle']); }, PH.BOAT);
  await m.waitForSelector('#scrResult:not(.hidden)', { timeout: 12000 });
  await m.tap('#resTabs button:nth-child(2)'); await m.tap(cellOf('turtle')); await m.waitForSelector('#dexMore small');
  const tapMore = [await more(m)]; await m.tap('#dexMore button'); tapMore.push(await more(m));
  check('手機圖鑑：點一格展開詳細資料，按收起關掉', tapMore.join('|') === '綠蠵龜Chelonia mydas|', tapMore.join('|'));
  await m.tap('#resTabs button:nth-child(3)');
  const chip = m.locator(chips), tapsSeen: string[] = [];
  for (const i of [0, 1, 1, 0]) { await chip.nth(i).tap(); tapsSeen.push(await card(m)); }
  await m.locator('#diveLog h3').last().tap(); tapsSeen.push(await card(m));
  await m.setViewportSize({ width: 390, height: 520 }); await chip.nth(0).scrollIntoViewIfNeeded(); await m.waitForTimeout(200);
  await chip.nth(0).tap(); tapsSeen.push(await card(m)); await m.evaluate(() => { document.getElementById('resBody')!.scrollTop = 0; }); await m.waitForTimeout(200); tapsSeen.push(await card(m));
  const c0 = await wantOf(m, 0), c1 = await wantOf(m, 1);
  check('手機日誌：點生物名字打開圖鑑，再點一次、點別的地方、捲動都會收起來', tapsSeen.join('|') === [c0, c1, '', c0, '', c0, ''].join('|'), tapsSeen.join('|') + ' 應為 ' + c0 + ' ' + c1);
  await mctx.close();
}
// ---- 跨步入水時掉的蛙鞋（規格 3a）：加入的人掉了，他自己先動也是用 1/5 的游速、不會被拉來拉去；房主撿來交給他，兩邊都恢復 ----
async function lostFin() {
  const h = await open('fin-host', { width: 960, height: 540 }), p = await open('fin-guest', { width: 960, height: 540 }), U = URL0 + '&fin=1';
  await h.goto(U); await h.fill('#inName', '撿鞋的'); await h.click('#btnHost'); await h.waitForSelector('#scrLobby:not(.hidden)', { timeout: 10000 });
  await p.goto(U); await p.fill('#inName', '掉鞋的'); await p.fill('#inCode', (await h.textContent('#lobbyCode'))!.trim()); await p.click('#btnJoin'); await p.waitForSelector('#scrLobby:not(.hidden)', { timeout: 15000 });
  await h.waitForFunction(() => document.querySelectorAll('#lobbyList li').length === 2, null, { timeout: 5000 });
  const [hid, pid] = await Promise.all([h, p].map(q => q.evaluate(() => __dtg.S.myId)));
  await h.click('#btnStart');
  const drops = await h.waitForFunction(() => __dtg.HOST.g, null, { timeout: 9000 }).then(() => h.evaluate(id => { const g = __dtg.HOST.g, had = !!g.fin; g.noSpawn = true; g.fin!.owner = id; return had; }, pid));   // 誰掉照種子抽的；這裡要加入的人掉
  check('蛙鞋：白天船潛開局就決定有人會掉', drops);
  await p.waitForFunction(() => __dtg.S.fin && [...__dtg.S.divers.values()].every(d => d.state === 0), null, { timeout: 15000 });
  await h.evaluate(BOTTOM => { const g = __dtg.HOST.g; g.ph = BOTTOM; g.tl = 170; g.gt = g.coach.stop = g.coach.timer = 1e9; g.coach.st = 0; }, PH.BOTTOM);
  const y0 = await p.evaluate(() => __dtg.S.fin!.ry), sinks = await p.waitForFunction(y => __dtg.S.fin!.ry > y + 100, y0, { timeout: 9000 }).then(() => true, () => false);
  check('蛙鞋：加入的人看到自己的蛙鞋往下沉，上面有名字，上方有提示', sinks && await p.evaluate(id => __dtg.S.fin!.owner === id && [...document.querySelectorAll('.lb')].some(e => e.textContent === '掉鞋的的蛙鞋') && document.getElementById('banner')!.textContent!.includes('你的一隻蛙鞋掉了'), pid), String(await p.textContent('#banner')));
  check('蛙鞋：房主也看到，提示他去撿', await h.waitForFunction(() => document.getElementById('banner')!.textContent === '掉鞋的的蛙鞋掉了，下去摸起來還給他', null, { timeout: 5000 }).then(() => true, () => false), String(await h.textContent('#banner')));
  await h.screenshot({ path: '/tmp/e2e_fin.png' });
  /** 加入的人往左游 1.2 秒：每一幀畫出來的位置算出的游速（幾倍的平常游速）、最多往回跳幾像素、這段時間跟房主差最多幾像素（房主的位置晚一點到，扣掉那段時間游的） */
  const swim = async () => {
    await p.evaluate(id => { const log: number[][] = window.__trace = []; const look = (now: number): void => { if (window.__trace !== log) return; const d = __dtg.S.divers.get(id)!; log.push([now, d.rx, d.x]); requestAnimationFrame(look); }; requestAnimationFrame(look); }, pid);
    await p.keyboard.down('KeyA'); await p.waitForTimeout(1500); const log = (await p.evaluate(() => window.__trace))!; await p.keyboard.up('KeyA'); await p.evaluate(() => { window.__trace = undefined; });
    const go = log.filter(r => r[1] < log[0][1] - 2), a = go[0], b = go[go.length - 1];
    return { speed: (a[1] - b[1]) / (b[0] - a[0]) * 1000 / RULES.DIVER_SPEED, back: Math.max(...go.slice(1).map((r, i) => r[1] - go[i][1])), gap: Math.max(...go.map(r => Math.abs(r[1] - r[2]))) };
  };
  const slow = await swim();
  check('蛙鞋：加入的人本地先動也只有 1/5 的游速，不會先衝出去再被拉回來', Math.abs(slow.speed - 0.2) < 0.03 && slow.back < 3 && slow.gap < RULES.DIVER_SPEED * 0.2 * 0.4 + 5, JSON.stringify(slow));
  // 還在沉的蛙鞋先放到沙地上：不然等的時候它會沉走，手就摸不到了
  await h.evaluate(([id, y]) => { const g = __dtg.HOST.g, d = g.divers.get(id as string)!; g.fin!.y = y as number; d.x = g.fin!.x; d.y = (y as number) - 25; }, [hid, RULES.SAND_Y] as const);
  await h.waitForTimeout(500); const bumped = await h.evaluate(() => __dtg.HOST.g!.fin!.by); await h.keyboard.press('Space', { delay: 150 });
  const held = await p.waitForFunction(id => __dtg.S.fin?.by === id, hid, { timeout: 5000 }).then(() => true, () => false);
  check('蛙鞋：房主只是碰到不算，按「摸」才撿起來，加入的人看到他拿著', bumped === undefined && held && await p.waitForFunction(() => document.getElementById('banner')!.textContent!.startsWith('撿鞋的撿到你的蛙鞋了'), null, { timeout: 3000 }).then(() => true, () => false), String(await p.textContent('#banner')));
  await h.evaluate(([a, b]) => { const g = __dtg.HOST.g, d = g.divers.get(a)!, w = g.divers.get(b)!; d.x = w.x + 60; d.y = w.y; }, [hid, pid]);
  const given = await p.waitForFunction(() => !__dtg.S.fin, null, { timeout: 5000 }).then(() => true, () => false), fast = await swim();
  check('蛙鞋：交給他之後游速恢復，圖鑑只有撿的人拿到', given && Math.abs(fast.speed - 1) < 0.12 && fast.back < 3 && await h.evaluate(([a, b]) => { const g = __dtg.HOST.g; return g.divers.get(a)!.dex.has('buddyfin') && !g.divers.get(b)!.dex.has('buddyfin'); }, [hid, pid]), JSON.stringify(fast));
  await h.evaluate(BOAT => { const g = __dtg.HOST.g; g.ph = BOAT; g.pt = 0.5; for (const d of g.divers.values()) { d.x = g.coach.x; d.y = g.coach.y; } }, PH.BOAT);
  await Promise.all([h, p].map(q => q.waitForSelector('#scrResult:not(.hidden)', { timeout: 15000 })));
  const first = (q: typeof h) => q.evaluate(() => { const c = [...document.querySelectorAll('#dex > .secret')]; return [c.length, ...c.map(e => e.textContent + '/' + e.className), document.getElementById('dexTitle')!.textContent].join('|'); }), total = await h.evaluate(() => __dtg.SPECIES.filter(s => !s.parked).length);
  const [d1, d2] = [await first(h), await first(p)];
  check('蛙鞋：撿的人圖鑑多一個隱藏版；掉的人沒有解鎖，圖鑑看不出有隱藏版；總數、已解鎖、新解鎖都不算它', d1 === `1|隱藏版潛伴的蛙鞋/new secret|圖鑑 0／${total}` && d2 === `0|圖鑑 0／${total}`, d1 + ' / ' + d2);
  await h.click('#resTabs button:nth-child(2)'); await h.click('#dex > [data-key=buddyfin]'); await h.waitForSelector('#dexMore dd');
  check('蛙鞋：圖鑑點開寫怎麼拿到，不寫金額', /隱藏版.*潛伴的蛙鞋.*怎麼拿到.*用手摸/s.test((await h.textContent('#dexMore'))!) && !(await h.textContent('#dexMore'))!.includes('金額'), String(await h.textContent('#dexMore')));
  await h.context().close(); await p.context().close();
}
// ---- 跨步入水時掉的配重帶（規格 3a）：加入的人掉了，不按就往上浮，他自己先動算的跟房主一樣、不會被拉來拉去；房主撿來交給他 ----
async function lostBelt() {
  const h = await open('belt-host', { width: 960, height: 540 }), p = await open('belt-guest', { width: 960, height: 540 }), U = URL0 + '&belt=1';
  await h.goto(U); await h.fill('#inName', '撿帶的'); await h.click('#btnHost'); await h.waitForSelector('#scrLobby:not(.hidden)', { timeout: 10000 });
  await p.goto(U); await p.fill('#inName', '掉帶的'); await p.fill('#inCode', (await h.textContent('#lobbyCode'))!.trim()); await p.click('#btnJoin'); await p.waitForSelector('#scrLobby:not(.hidden)', { timeout: 15000 });
  await h.waitForFunction(() => document.querySelectorAll('#lobbyList li').length === 2, null, { timeout: 5000 });
  const [hid, pid] = await Promise.all([h, p].map(q => q.evaluate(() => __dtg.S.myId)));
  await h.click('#btnStart');
  const drops = await h.waitForFunction(() => __dtg.HOST.g, null, { timeout: 9000 }).then(() => h.evaluate(id => { const g = __dtg.HOST.g, had = !!g.belt && !g.fin; g.noSpawn = true; g.belt!.owner = id; return had; }, pid));   // 誰掉照種子抽的；這裡要加入的人掉
  check('配重帶：白天船潛開局就決定有人會掉，跟蛙鞋分開算', drops);
  await p.waitForFunction(() => __dtg.S.belt && [...__dtg.S.divers.values()].every(d => d.state === 0), null, { timeout: 15000 });
  await h.evaluate(BOTTOM => { const g = __dtg.HOST.g; g.ph = BOTTOM; g.tl = 170; g.gt = g.coach.stop = g.coach.timer = 1e9; g.coach.st = 0; }, PH.BOTTOM);
  const lands = await p.waitForFunction(y => __dtg.S.belt!.ry > y, RULES.SAND_Y - 20, { timeout: 9000 }).then(() => true, () => false);
  check('配重帶：加入的人看到自己的配重帶沉到海底，上面有名字，上方有提示', lands && await p.evaluate(id => __dtg.S.belt!.owner === id && [...document.querySelectorAll('.lb')].some(e => e.textContent === '掉帶的的配重帶') && document.getElementById('banner')!.textContent!.startsWith('你的配重帶掉了，會一直往上浮'), pid), String(await p.textContent('#banner')));
  await h.evaluate(() => { const g = __dtg.HOST.g; g.fin = { ...g.belt! }; });   // 同一個人連蛙鞋也掉了
  check('配重帶：同一個人蛙鞋也掉了、沒有水推，提示改成等潛伴把配重帶撿來', await p.waitForFunction(() => document.getElementById('banner')!.textContent === '蛙鞋和配重帶都掉了，游不下去，等潛伴把配重帶撿來', null, { timeout: 5000 }).then(() => true, () => false), String(await p.textContent('#banner')));
  await h.evaluate(() => { __dtg.HOST.g.fin = undefined; });
  await p.waitForFunction(() => !__dtg.S.fin, null, { timeout: 5000 });
  check('配重帶：房主也看到，提示他去撿', await h.waitForFunction(() => document.getElementById('banner')!.textContent === '掉帶的的配重帶掉了，下去摸起來還給他', null, { timeout: 5000 }).then(() => true, () => false), String(await h.textContent('#banner')));
  /** 把加入的人放到 20 公尺深，等他的畫面跟上，再看 1.2 秒：每秒往上幾像素、最多往回（往下）跳幾像素、跟房主最多差幾像素。key：一直按著的鍵；settle：放過去之後等幾毫秒才量（測試把人搬過去，畫面要一點時間才修正完，每個快照只修一部分） */
  const rise = async (key?: string, settle = 500) => {
    await h.evaluate(([id, y]) => { const d = __dtg.HOST.g.divers.get(id as string)!; d.x = -300; d.y = y as number; }, [pid, 20 * RULES.PXM]);
    await p.waitForFunction(([id, y]) => { const d = __dtg.S.divers.get(id as string)!; return Math.abs(d.ry - (y as number)) < 200 && Math.abs(d.ry - d.y) < 80; }, [pid, 20 * RULES.PXM], { timeout: 5000 });
    if (key) await p.keyboard.down(key);
    await p.waitForTimeout(settle);
    await p.evaluate(id => { const log: number[][] = window.__trace = []; const look = (now: number): void => { if (window.__trace !== log) return; const d = __dtg.S.divers.get(id)!; log.push([now, d.ry, d.y]); requestAnimationFrame(look); }; requestAnimationFrame(look); }, pid);
    await p.waitForTimeout(1200); const log = (await p.evaluate(() => window.__trace))!; await p.evaluate(() => { window.__trace = undefined; }); if (key) await p.keyboard.up(key);
    const a = log[0], b = log[log.length - 1], up = (a[1] - b[1]) / (b[0] - a[0]) * 1000, dir = Math.sign(up) || 1;
    return { up, back: Math.max(...log.slice(1).map((r, i) => (r[1] - log[i][1]) * dir)), gap: Math.max(...log.map(r => Math.abs(r[1] - r[2]))) };
  };
  const idle = await rise(), kick = await rise('KeyS'), { rise: RISE } = RULES.LOST_BELT;
  check('配重帶：加入的人不按就往上浮，畫面不會忽上忽下', Math.abs(idle.up / RISE - 1) < 0.12 && idle.back < 3 && idle.gap < RISE * 0.4 + 5, JSON.stringify(idle));
  check('配重帶：一直往下按就慢慢下去', Math.abs(-kick.up - (RULES.DIVER_SPEED - RISE)) < 20 && kick.back < 3, JSON.stringify(kick));
  await h.evaluate(id => { const g = __dtg.HOST.g, d = g.divers.get(id)!; d.x = g.belt!.x; d.y = g.belt!.y - 20; }, hid);
  await h.waitForTimeout(500); const bumped = await h.evaluate(() => __dtg.HOST.g!.belt!.by); await h.keyboard.press('Space', { delay: 150 });
  const held = await p.waitForFunction(id => __dtg.S.belt?.by === id, hid, { timeout: 5000 }).then(() => true, () => false);
  check('配重帶：房主只是碰到不算，按「摸」才撿起來，加入的人看到他拿著', bumped === undefined && held && await p.waitForFunction(() => document.getElementById('banner')!.textContent!.startsWith('撿帶的撿到你的配重帶了'), null, { timeout: 3000 }).then(() => true, () => false), String(await p.textContent('#banner')));
  await p.evaluate(() => { const seen: string[] = []; (window as unknown as { __seen: string[] }).__seen = seen; new MutationObserver(() => document.querySelectorAll('.lb.pop').forEach(e => seen.push(e.textContent!))).observe(document.body, { childList: true, subtree: true }); });
  await h.evaluate(([a, b]) => { const g = __dtg.HOST.g, d = g.divers.get(a)!, w = g.divers.get(b)!; d.x = w.x + 60; d.y = w.y; }, [hid, pid]);
  const given = await p.waitForFunction(() => !__dtg.S.belt, null, { timeout: 5000 }).then(() => true, () => false), still = await rise(undefined, 2000);
  check('配重帶：交給他之後不再往上浮，跳出「配重帶 +0」，圖鑑只有撿的人拿到', given && Math.abs(still.up) < 3 && await p.evaluate(() => (window as unknown as { __seen: string[] }).__seen.includes('配重帶 +0')) && await h.evaluate(([a, b]) => { const g = __dtg.HOST.g; return g.divers.get(a)!.dex.has('weightbelt') && !g.divers.get(b)!.dex.has('weightbelt'); }, [hid, pid]), JSON.stringify(still));
  await h.evaluate(BOAT => { const g = __dtg.HOST.g; g.ph = BOAT; g.pt = 0.5; for (const d of g.divers.values()) { d.x = g.coach.x; d.y = g.coach.y; } }, PH.BOAT);
  await Promise.all([h, p].map(q => q.waitForSelector('#scrResult:not(.hidden)', { timeout: 15000 })));
  const ends = (q: typeof h) => q.evaluate(() => [...document.querySelectorAll('#dex > *')].filter((_, i) => i === 0 || i >= 199).map(c => c.querySelector('b')!.textContent + '/' + c.lastChild!.textContent + '/' + c.className).join('|'));
  const [d1, d2] = [await ends(h), await ends(p)];
  check('配重帶：圖鑑從 No.001 到 No.200，拿到的隱藏版排在後面；掉的人沒拿到，最後一格就是 No.200', d1 === 'No.001/？？？/no|No.200/？？？/no|隱藏版/配重帶/new secret' && d2 === 'No.001/？？？/no|No.200/？？？/no', d1 + ' ／ ' + d2);
  await h.click('#resTabs button:nth-child(2)'); await h.click('#dex > [data-key=weightbelt]'); await h.waitForSelector('#dexMore dd');
  check('配重帶：圖鑑點開寫怎麼拿到，不寫金額', /隱藏版.*配重帶.*怎麼拿到.*用手摸/s.test((await h.textContent('#dexMore'))!) && !(await h.textContent('#dexMore'))!.includes('金額'), String(await h.textContent('#dexMore')));
  await h.context().close(); await p.context().close();
}
// ---- 海底垃圾（規格 9）：兩邊看到一樣的垃圾；加入的人撿一個，兩邊都不見、只有他的圖鑑解鎖；中途重新整理回來也還是不見的 ----
async function litter() {
  const h = await open('litter-host', { width: 960, height: 540 }), p = await open('litter-guest', { width: 960, height: 540 }), U = URL0 + '&litter=1';
  await h.goto(U); await h.fill('#inName', '看的'); await h.click('#btnHost'); await h.waitForSelector('#scrLobby:not(.hidden)', { timeout: 10000 });
  const room = (await h.textContent('#lobbyCode'))!.trim();
  await p.goto(U); await p.fill('#inName', '撿的'); await p.fill('#inCode', room); await p.click('#btnJoin'); await p.waitForSelector('#scrLobby:not(.hidden)', { timeout: 15000 });
  await h.waitForFunction(() => document.querySelectorAll('#lobbyList li').length === 2, null, { timeout: 5000 });
  const [hid, pid] = await Promise.all([h, p].map(q => q.evaluate(() => __dtg.S.myId)));
  await h.click('#btnStart');
  await p.waitForFunction(() => __dtg.S.divers.size === 2 && [...__dtg.S.divers.values()].every(d => d.state === 0), null, { timeout: 25000 });
  /** 停在海底，兩個人在一個寶特瓶上面、旁邊沒有別的可以碰到；教練在旁邊正看著他們 */
  const pet = await h.evaluate(([BOTTOM, a, b]) => {
    const g = __dtg.HOST.g; g.seed = 315;   // 固定地圖：隨機的地圖大約二十局有一局找不到旁邊沒有東西的寶特瓶
    const A = g.divers.get(a as string)!, B = g.divers.get(b as string)!, all = __dtg.litter.litterIn(g.seed, 600, 60000), l = all.find(l => l.item.key === 'litterpet' && !__dtg.terrain.lmAt(g.seed, l.x) && (all.every(q => q === l || Math.abs(q.x - l.x) > 160)
      && all.every(q => ![[l.x - 250, l.y - 200], [l.x - 300, l.y - 230]].some(([x, y]) => __dtg.litter.touches(x, y, q)))))!;   // 房主停的地方、教練那裡（結算前兩個人都搬過去）也不能碰到別的垃圾：掛在高處的釣魚線、塑膠袋、披著的網碰得到，房主會多解鎖一樣（2000 張地圖有 26 張）
    g.noSpawn = true; g.cr = []; g.ph = BOTTOM as number; g.tl = 170; g.gt = g.coach.stop = g.coach.timer = 1e9;
    A.x = l.x - 250; A.y = B.y = l.y - 200; B.x = l.x; g.coach.x = l.x - 300; g.coach.y = l.y - 230; g.coach.st = 2; g.coach.dir = -1; return { id: l.id, x: l.x, y: l.y };
  }, [PH.BOTTOM, hid, pid] as const);
  await p.waitForFunction(([id, x]) => { const d = __dtg.S.divers.get(id as string)!; return __dtg.S.seed === 315 && Math.abs(d.rx - (x as number)) < 5; }, [pid, pet.x] as const, { timeout: 5000 });
  const list = (q: typeof h) => q.evaluate(x => JSON.stringify(__dtg.litter.litterIn(__dtg.S.seed, x - 3000, x + 3000).map(l => [l.id, l.item.key, l.x, l.y, l.flip])), pet.x), [la, lb] = [await list(h), await list(p)];
  check('海底垃圾：兩邊算出來的垃圾一模一樣', la === lb && JSON.parse(la).length > 5, la.slice(0, 200) + ' / ' + lb.slice(0, 200));
  /** 畫面上那個寶特瓶的標籤（藍色）有幾點 */
  const blue = (q: typeof h) => q.evaluate(l => new Promise<number>(done => requestAnimationFrame(() => {
    const cv = document.getElementById('cv') as HTMLCanvasElement, V = __dtg.view, k = cv.width / V.W, px = cv.getContext('2d')!.getImageData(Math.round((l.x - 20 - V.camX) * k), Math.round((l.y - 10 - V.camY) * k), Math.round(40 * k), Math.round(20 * k)).data; let n = 0;
    for (let i = 0; i < px.length; i += 4) if (px[i] === 47 && px[i + 1] === 127 && px[i + 2] === 208) n++;
    done(n);
  })), pet);
  // 剛把人搬到海底，鏡頭還在慢慢跟下來：等寶特瓶整個進到兩邊的畫面裡再數（機器慢的時候鏡頭還沒到，它在畫面下緣外面，一點都數不到）
  await Promise.all([h, p].map(q => q.waitForFunction(l => { const V = __dtg.view; return l.y + 15 < V.camY + V.H && l.y - 15 > V.camY && l.x - 25 > V.camX && l.x + 25 < V.camX + V.W; }, pet, { timeout: 8000 })));
  const seen = [await blue(h), await blue(p)];
  check('海底垃圾：兩邊的畫面上都看得到那個寶特瓶', seen[0] > 5 && seen[1] > 5, seen.join());
  await p.screenshot({ path: '/tmp/e2e_litter.png' });
  /** 畫一格花幾毫秒：同一個畫面，輪流畫、不畫垃圾。各取最快的那一成：機器忙的時候會被別的程式打斷，中間值會差到 1 毫秒，跟垃圾無關 */
  const cost = await p.evaluate(async () => {
    const S = __dtg.S, keep = S.picked, ms: [number[], number[]] = [[], []], frame = (): Promise<void> => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r())));
    for (let i = 0; i < 240; i++) { S.picked = i % 2 ? keep : null; await frame(); ms[i % 2].push(__dtg.perf.ms); }
    S.picked = keep ?? new Set(); return ms.map(a => a.sort((x, y) => x - y)[Math.floor(a.length / 10)]);
  });
  console.log(`     畫一格：沒有垃圾 ${cost[0].toFixed(2)} 毫秒、最髒的一局 ${cost[1].toFixed(2)} 毫秒`);
  check('海底垃圾：畫出來每一格多不到 1 毫秒', cost[1] - cost[0] < 1, cost.join());
  await p.evaluate(() => { const seen: string[] = []; (window as unknown as { __seen: string[] }).__seen = seen; new MutationObserver(() => document.querySelectorAll('.lb.pop').forEach(e => seen.push(e.textContent!))).observe(document.body, { childList: true, subtree: true }); });
  await p.keyboard.down('KeyS'); await h.waitForFunction(([id, y]) => __dtg.HOST.g.divers.get(id as string)!.y > (y as number) - 30, [pid, pet.y] as const, { timeout: 8000 }); await p.waitForTimeout(400);
  const bumped = await h.evaluate(id => __dtg.HOST.g.picked.has(id), pet.id); await p.keyboard.press('Space', { delay: 150 });
  const gone = await Promise.all([h, p].map(q => q.waitForFunction(id => !!__dtg.S.picked?.has(id), pet.id, { timeout: 8000 }).then(() => true, () => false))); await p.keyboard.up('KeyS');
  const left = [await blue(h), await blue(p)];
  check('海底垃圾：加入的人游下去，只是碰到不算，按「摸」才撿起來，兩邊的畫面上都不見了', !bumped && gone.every(Boolean) && left[0] === 0 && left[1] === 0, gone.join() + ' ' + left.join());
  check('海底垃圾：跳出「寶特瓶 +0」；教練看著也不罰、不僵住；圖鑑只有撿的人拿到', await p.evaluate(() => (window as unknown as { __seen: string[] }).__seen.includes('寶特瓶 +0')) && await h.evaluate(([a, b]) => { const g = __dtg.HOST.g, A = g.divers.get(a)!, B = g.divers.get(b)!; return B.dex.has('litterpet') && !A.dex.has('litterpet') && B.score === 0 && B.stun <= 0 && B.log.nCaught === 0; }, [hid, pid]));
  // 被漁網纏住（規格 9「廢棄漁網」）：兩邊都看得到是誰、掙脫到哪裡；被纏的人看到提示，本地不先動
  await h.evaluate(id => { __dtg.HOST.g.divers.get(id)!.net = { id: -1, done: 5, help: 0, by: new Set() }; }, pid);
  const tangled = await Promise.all([h, p].map(q => q.waitForFunction(id => __dtg.S.nets.has(id) && __dtg.S.divers.get(id)!.state === 4, pid, { timeout: 5000 }).then(() => true, () => false)));
  const heldAt = await p.evaluate(id => __dtg.S.divers.get(id)!.x, pid); await p.keyboard.down('KeyD'); await p.waitForTimeout(500); await p.keyboard.up('KeyD');
  check('漁網：被纏住的人兩邊都看得到，他自己看到提示、按了也不會動', tangled.every(Boolean) && (await p.textContent('#banner'))!.startsWith('被漁網纏住了！還要') && await p.evaluate(([id, x]) => Math.abs(__dtg.S.divers.get(id as string)!.rx - (x as number)) < 2, [pid, heldAt] as const), tangled.join() + ' ' + await p.textContent('#banner'));
  await h.evaluate(id => { __dtg.HOST.g.divers.get(id)!.net = undefined; }, pid);
  await p.waitForFunction(() => __dtg.S.nets.size === 0, null, { timeout: 5000 });
  await p.reload(); await p.fill('#inName', '撿的'); await p.fill('#inCode', room); await p.click('#btnJoin');
  check('海底垃圾：重新整理回到同一局，撿走的還是不見', await p.waitForFunction(id => __dtg.S.on && !!__dtg.S.picked?.has(id), pet.id, { timeout: 15000 }).then(() => true, () => false));
  await h.evaluate(BOAT => { const g = __dtg.HOST.g; g.ph = BOAT; g.pt = 0.5; for (const d of g.divers.values()) { d.x = g.coach.x; d.y = g.coach.y; } }, PH.BOAT);
  await Promise.all([h, p].map(q => q.waitForSelector('#scrResult:not(.hidden)', { timeout: 15000 })));
  const secrets = (q: typeof h) => q.evaluate(() => document.getElementById('dexTitle')!.textContent + '|' + [...document.querySelectorAll('#dex > .secret')].map(c => c.querySelector('b')!.textContent + c.lastChild!.textContent).join());
  const [d1, d2] = [await secrets(h), await secrets(p)];
  check('海底垃圾：圖鑑只多撿到的那一個隱藏版，沒撿到的什麼都不顯示，總數還是 200', d1 === '圖鑑 0／200|' && d2 === '圖鑑 0／200|隱藏版寶特瓶', d1 + ' ／ ' + d2);
  await p.click('#resTabs button:nth-child(2)'); await p.click('#dex > [data-key=litterpet]'); await p.waitForSelector('#dexMore dd');
  check('海底垃圾：圖鑑點開寫在哪裡、怎麼拿到、多常見，不寫金額', /隱藏版.*寶特瓶.*在哪裡.*怎麼拿到.*用手摸.*34 份回報/s.test((await p.textContent('#dexMore'))!) && !(await p.textContent('#dexMore'))!.includes('金額'), String(await p.textContent('#dexMore')));
  await h.context().close(); await p.context().close();
}
// ---- 面鏡進水（規格 3a）：加入的人進水，只有他的畫面變霧；霧霧的可以蓄力，停下來排水時按「摸」沒有用，滿 3 秒就清楚 ----
async function maskFlood() {
  const h = await open('mask-host', { width: 960, height: 540 }), p = await open('mask-guest', { width: 960, height: 540 }), U = URL0 + '&mask=1';
  await h.goto(U); await h.fill('#inName', '清楚的'); await h.click('#btnHost'); await h.waitForSelector('#scrLobby:not(.hidden)', { timeout: 10000 });
  await p.goto(U); await p.fill('#inName', '進水的'); await p.fill('#inCode', (await h.textContent('#lobbyCode'))!.trim()); await p.click('#btnJoin'); await p.waitForSelector('#scrLobby:not(.hidden)', { timeout: 15000 });
  await h.waitForFunction(() => document.querySelectorAll('#lobbyList li').length === 2, null, { timeout: 5000 });
  const [hid, pid] = await Promise.all([h, p].map(q => q.evaluate(() => __dtg.S.myId)));
  await h.click('#btnStart');
  const both = await h.waitForFunction(() => __dtg.HOST.g, null, { timeout: 9000 }).then(() => h.evaluate(id => { const g = __dtg.HOST.g, all = [...g.divers.values()].every(d => d.mask!.at >= 15 && d.mask!.at <= 150) && !g.fin && !g.belt; g.noSpawn = true; g.divers.get(id)!.mask = undefined; return all; }, hid));   // 第幾秒照種子抽的；這裡只要加入的人進水
  check('面鏡進水：白天船潛開局就決定每個人什麼時候進水，跟蛙鞋、配重帶分開算', both);
  await p.waitForFunction(() => __dtg.S.divers.size === 2 && [...__dtg.S.divers.values()].every(d => d.state === 0), null, { timeout: 15000 });
  await h.evaluate(([BOTTOM, x, y, a, b]) => {   // 停在有礁石的海底，教練在旁邊；170 = 海底第 10 秒，還沒進水
    const g = __dtg.HOST.g, [A, B] = [a, b].map(id => g.divers.get(id as string)!); g.ph = BOTTOM as number; g.tl = 170; g.gt = g.coach.stop = g.coach.timer = 1e9; g.coach.st = 0;
    g.coach.x = +x + 250; g.coach.y = +y - 60; A.x = +x - 200; A.y = B.y = +y; B.x = +x; B.mask!.at = 100;
  }, [PH.BOTTOM, o(420), 22 * RULES.PXM, hid, pid] as const);
  await p.waitForTimeout(1500);
  /** 畫面有多清楚：每一格跟右邊 3 格的亮度平均差多少（只量中間，四邊的面鏡框和鼻子本來就是清楚的；差 4 以內是顏色慢慢變，不算邊緣）；一起回傳畫面的提示、看不看得到名字 */
  const sight = (q: typeof h) => q.evaluate(() => new Promise<{ sharp: number; banner: string; names: number }>(done => requestAnimationFrame(() => {
    const cv = document.getElementById('cv') as HTMLCanvasElement, w = cv.width, px = cv.getContext('2d')!.getImageData(0, 0, w, cv.height).data; let sum = 0, n = 0;
    for (let y = Math.floor(cv.height * 0.1); y < cv.height * 0.8; y += 2) for (let x = Math.floor(w * 0.1); x < w * 0.9; x += 2) { const i = (y * w + x) * 4; sum += Math.max(0, Math.abs(px[i + 1] - px[i + 13]) - 4); n++; }
    done({ sharp: sum / n, banner: document.getElementById('banner')!.textContent!, names: [...document.querySelectorAll('.lb')].filter(e => getComputedStyle(e).visibility === 'visible').length });
  })));
  const clear0 = await sight(p), buddy0 = await sight(h);
  await p.keyboard.down('KeyA'); await h.evaluate(id => { const g = __dtg.HOST.g; g.divers.get(id)!.mask!.at = 180 - g.tl; }, pid);
  const floods = await p.waitForFunction(() => __dtg.S.fog, null, { timeout: 5000 }).then(() => true, () => false);
  await p.waitForTimeout(300); const fog = await sight(p), buddy = await sight(h);
  await p.screenshot({ path: '/tmp/e2e_mask.png' }); await h.screenshot({ path: '/tmp/e2e_mask_buddy.png' });
  check('面鏡進水：進水的人畫面糊掉、看不到名字，提示怎麼排水；別人的畫面照常', floods && clear0.names >= 3 && fog.sharp < clear0.sharp * 0.25 && fog.names === 0 && fog.banner === '面鏡進水了，停著不動幾秒把水排掉' && Math.abs(buddy.sharp / buddy0.sharp - 1) < 0.35 && buddy.names >= 3 && !buddy.banner && await h.evaluate(() => __dtg.S.fog === null), JSON.stringify({ clear0, fog, buddy0, buddy }));
  /** 按住「摸」0.6 秒，加入的人自己畫面上和房主那邊最多蓄到多少 */
  const press = async () => {
    const seen = p.evaluate(id => new Promise<number>(done => { let top = 0; const t0 = performance.now(), look = (): void => { top = Math.max(top, __dtg.S.divers.get(id)!.ch); if (performance.now() - t0 < 900) requestAnimationFrame(look); else done(top); }; look(); }), pid);
    await p.keyboard.down('Space'); await p.waitForTimeout(600); const there = await h.evaluate(id => __dtg.HOST.g.divers.get(id)!.ch, pid); await p.keyboard.up('Space'); return { here: await seen, there };
  };
  const swimming = await press(); check('面鏡進水：霧霧的還是可以邊游邊蓄力', swimming.here > 0.3 && swimming.there > 0.3 && await p.evaluate(() => !!__dtg.S.fog), JSON.stringify(swimming));
  check('面鏡進水：潛伴看得出他的面鏡進水了（鏡片起霧）', await h.evaluate(id => __dtg.S.divers.get(id)!.mask === 1, pid));
  const takes = (secs: number) => h.evaluate(s => { __dtg.rules.MASK_FLOOD.clear = s; }, secs);
  await takes(60); await p.keyboard.up('KeyA'); await p.waitForFunction(() => __dtg.S.fog && __dtg.S.fog.clear > 0, null, { timeout: 5000 });   // 先改成要排 60 秒：機器再慢，看完「按摸沒有反應」之前都不會排完
  const said = await p.waitForFunction(() => document.getElementById('banner')!.textContent === '面鏡排水中，先不要動，也不能摸', null, { timeout: 5000 }).then(() => true, () => false), clearing = await press();
  check('面鏡進水：他排水的時候，潛伴看得到他的面鏡在冒泡泡', await h.waitForFunction(id => __dtg.S.divers.get(id)!.mask === 2, pid, { timeout: 5000 }).then(() => true, () => false)); await h.screenshot({ path: '/tmp/e2e_mask_buddy.png' });
  check('面鏡進水：停下來就在排水，按「摸」兩邊都沒有反應，也不會打斷；提示換一句', said && clearing.here === 0 && clearing.there === 0 && await p.evaluate(() => __dtg.S.fog!.clear > 0), JSON.stringify({ said, clearing }));
  /** 左邊中間、下面中間（鼻子）多亮：看有沒有面鏡框 */
  const lens = () => p.evaluate(() => new Promise<{ left: number; nose: number }>(done => requestAnimationFrame(() => {
    const cv = document.getElementById('cv') as HTMLCanvasElement, g = cv.getContext('2d')!;
    const lit = (x: number, y: number) => { const [r, gr, b] = g.getImageData(Math.floor(x), Math.floor(y), 1, 1).data; return (r + gr + b) / 3; };
    done({ left: lit(1, cv.height / 2), nose: lit(cv.width / 2, cv.height - 3) });
  })));
  await h.evaluate(id => { __dtg.HOST.g.divers.get(id)!.mask!.clear = 30; }, pid); await p.waitForFunction(() => __dtg.S.fog!.clear >= 0.5, null, { timeout: 5000 }); await p.waitForTimeout(1500);
  const half = await lens(); await p.screenshot({ path: '/tmp/e2e_mask_half.png' });
  await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(500); const tall = await lens(); await p.screenshot({ path: '/tmp/e2e_mask_tall.png' }); await p.setViewportSize({ width: 960, height: 540 });
  check('面鏡進水：橫的四邊有面鏡框、下面是鼻子；直放左右沒有框，只露出鼻子', half.left < 30 && half.nose < 30 && tall.left > 45 && tall.nose < 30, JSON.stringify({ half, tall }));
  await p.keyboard.down('KeyD'); const reset = await p.waitForFunction(() => __dtg.S.fog?.clear === 0, null, { timeout: 5000 }).then(() => true, () => false); await takes(RULES.MASK_FLOOD.clear);
  await p.keyboard.up('KeyD'); const t0 = Date.now(), dry = await p.waitForFunction(() => !__dtg.S.fog, null, { timeout: 15000 }).then(() => true, () => false), took = (Date.now() - t0) / 1000; await p.waitForTimeout(300); const clear1 = await sight(p);
  check('面鏡進水：一動就從頭算，停滿 3 秒才排乾淨，畫面、名字都回來，不會再進水', reset && dry && took > RULES.MASK_FLOOD.clear - 0.5 && clear1.sharp > clear0.sharp * 0.6 && clear1.names >= 3 && !clear1.banner && await h.evaluate(id => __dtg.HOST.g.divers.get(id)!.mask === undefined, pid), JSON.stringify({ reset, dry, took, clear0, clear1 }));
  await h.context().close(); await p.context().close();
}
// ---- 第一次下水教學（規格第 2 節）：三步照順序換、不蓋到別的介面；做完、跳過、圖鑑有東西的裝置都不再出現 ----
async function firstLesson() {
  for (const [name, opts] of [['電腦', { viewport: { width: 1280, height: 720 } }], ['直放', { viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true }], ['橫放', { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }]] as const) {
    const c = await browser.newContext(opts), p = await c.newPage(), phone = name !== '電腦'; p.on('pageerror', e => errors.push('lesson: ' + e));
    const dive = async () => { await p.goto(URL0 + '&teach=1'); await p.fill('#inName', '新手'); await p.click('#btnSolo'); await p.waitForFunction(() => __dtg.S.on && __dtg.HOST.g, null, { timeout: 9000 }); };
    /** 把自己和教練停在海底，教練離 away 公尺、不回頭 */
    const hold = (away: number) => p.evaluate(([ph, away, P]) => {
      const w = window as any, { HOST: { g } } = __dtg, d = [...g.divers.values()][0], x = d.x; g.noSpawn = true; clearInterval(w.__hold);
      w.__hold = setInterval(() => { g.cr = []; g.ph = ph; g.tl = 100; g.gt = 1e9; d.lock = 0; d.far = 0; d.x = x; d.y = 8 * P; g.coach.x = x + away * P; g.coach.y = 8 * P; g.coach.st = 0; g.coach.stop = g.coach.timer = 1e9; g.coach.tow = undefined; }, 5);
    }, [PH.BOTTOM, away, RULES.PXM]);
    const title = (t: string) => p.waitForFunction(t => !document.getElementById('lesson')!.classList.contains('hidden') && document.getElementById('lessonTitle')!.textContent === t, t, { timeout: 8000 }).then(() => true, () => false);
    const clash = () => p.evaluate(() => {
      const el = document.getElementById('banner')!, was = el.classList.contains('hidden'); el.classList.remove('hidden');   // 提示橫幅隨時會出現，位子要留著
      const box = (id: string) => document.getElementById(id)!.getBoundingClientRect(), a = box('lesson'), hit = ['bar', 'banner', 'btnTouch', 'dc', 'btnSnd', 'lessonJoy'].filter(id => { const b = box(id); return b.height > 0 && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom; });
      el.classList.toggle('hidden', was); return [...hit, ...(a.left < 0 || a.right > innerWidth || a.bottom > innerHeight ? ['超出畫面'] : [])];
    });
    const press = async (key: string, ms: number) => { await p.keyboard.down(key); await p.waitForTimeout(ms); await p.keyboard.up(key); };
    await dive(); await hold(25);
    const one = await title('跟著黃色的教練游'), c1 = await clash(), joy = await p.isVisible('#lessonJoy'), keys = await p.evaluate(() => [...document.querySelectorAll('#lessonHow kbd')].map(k => k.textContent).join('')), lines = await p.evaluate(() => { const r = document.createRange(); r.selectNodeContents(document.getElementById('lessonHow')!); return Math.round(r.getBoundingClientRect().height); }); await p.screenshot({ path: `/tmp/e2e_lesson_${name}_1.png` });
    check(`第一次下水教學（${name}）：先教怎麼游，只有手機畫搖桿，不蓋到別的介面`, one && joy === phone && !c1.length && keys === (phone ? '' : 'WASD↑↓←→') && lines < 40, JSON.stringify({ one, joy, c1, keys, lines }));
    await press('KeyS', (RULES.LESSON.swim + 0.5) * 1000); const stays = await title('跟著黃色的教練游'); await hold(6);
    const two = await title('靠近魚，伸手摸'), c2 = await clash(), lit = await p.evaluate(() => document.getElementById('btnTouch')!.classList.contains('teach')); await p.screenshot({ path: `/tmp/e2e_lesson_${name}_2.png` });
    check(`第一次下水教學（${name}）：游過、也到教練旁邊了才教怎麼摸`, stays && two && lit && !c2.length, JSON.stringify({ stays, two, lit, c2 }));
    await p.evaluate(() => { [...__dtg.HOST.g.divers.values()][0].score += 10; });
    const three = await title('別在教練的視線裡摸'), c3 = await clash(); await p.screenshot({ path: `/tmp/e2e_lesson_${name}_3.png` });
    if (phone) await p.tap('#lessonSkip'); else await p.waitForFunction(() => document.getElementById('lesson')!.classList.contains('hidden'), null, { timeout: (RULES.LESSON.read + 5) * 1000 });
    const kept = await p.waitForFunction(() => document.getElementById('lesson')!.classList.contains('hidden') && localStorage.getItem('dtg-taught') === '1', null, { timeout: 3000 }).then(() => true, () => false);
    check(`第一次下水教學（${name}）：摸到了就教躲教練；${phone ? '按「跳過」' : '看完'}就收起來，記在這台裝置`, three && !c3.length && kept, JSON.stringify({ three, c3, kept }));
    if (name === '電腦') for (const [who, k, v] of [['教過的', 'dtg-taught', '1'], ['圖鑑有東西的', 'dtg-dex', '["clown"]']]) {
      await p.evaluate(([k, v]) => { localStorage.clear(); localStorage.setItem(k, v); }, [k, v]); await dive(); await hold(25);
      await p.waitForFunction(() => { const { S } = __dtg; return S.ph === 1 && S.divers.get(S.myId)?.state === 0; }, null, { timeout: 8000 }); await p.waitForTimeout(500);
      check(`第一次下水教學：${who}裝置不再出現`, !(await p.isVisible('#lesson')));
    }
    await c.close();
  }
}
// ---- 放流（規格 3a）：網址加 drift=1 一定有海流；加入的人看到同一個海流、不按就被帶著走，他自己先動算的跟房主一樣，不會被拉來拉去；石頭後面兩邊一樣慢 ----
async function drift() {
  const h = await open('drift-host', { width: 960, height: 540 }), p = await open('drift-guest', { width: 960, height: 540 });
  await h.goto(URL0 + '&drift=1'); await h.fill('#inName', '放流的'); await h.click('#btnHost'); await h.waitForSelector('#scrLobby:not(.hidden)', { timeout: 10000 });
  await p.goto(URL0); await p.fill('#inName', '跟流的'); await p.fill('#inCode', (await h.textContent('#lobbyCode'))!.trim()); await p.click('#btnJoin'); await p.waitForSelector('#scrLobby:not(.hidden)', { timeout: 15000 });
  await h.waitForFunction(() => document.querySelectorAll('#lobbyList li').length === 2, null, { timeout: 5000 });
  const pid = await p.evaluate(() => __dtg.S.myId);
  await h.click('#btnStart'); await h.waitForFunction(() => __dtg.HOST.g, null, { timeout: 9000 });
  const [u, way] = await h.evaluate(() => { const g = __dtg.HOST.g; g.noSpawn = true; return [g.current ?? 0, g.way]; }), { knot, knots } = RULES.CURRENT, V0 = RULES.DIVER_SPEED;
  check('放流：網址加 drift=1 的房主，這一局有 0.5～1 節、往教練帶隊方向的海流', u * way >= Math.round(knots[0] * knot) && u * way <= Math.round(knots[1] * knot), `${u}，往 ${way}`);
  await p.waitForFunction(() => __dtg.S.divers.size === 2 && [...__dtg.S.divers.values()].every(d => d.state === 0), null, { timeout: 15000 });
  check('放流：加入的人收到同一個海流，沒有文字提示', await p.evaluate(u => __dtg.S.current === u && !/流/.test(document.getElementById('banner')!.textContent!), u), String(await p.textContent('#banner')));
  /** 把加入的人放到 at，等畫面跟上，再看 1.2 秒。v：畫出來每秒往右幾像素；back：最多往回跳幾像素；err：每次收到房主的位置，跟自己那時候算的差幾像素（中位數、最多） */
  const ride = async (at: { x: number; y: number }, key?: string) => {
    await h.evaluate(([id, at]) => { const d = __dtg.HOST.g.divers.get(id)!; d.x = at.x; d.y = at.y; }, [pid, at] as const);
    await p.waitForFunction(([id, y]) => Math.abs(__dtg.S.divers.get(id)!.ry - y) < 3, [pid, at.y] as const, { timeout: 5000 });
    if (key) await p.keyboard.down(key);
    await p.waitForTimeout(1000);   // 測試把人搬過去，畫面要一點時間才修正完（每個快照只修一部分）
    await p.evaluate(id => { const log: number[][] = window.__trace = []; const look = (now: number): void => { if (window.__trace !== log) return; const d = __dtg.S.divers.get(id)!; log.push([now, d.rx, d.x, __dtg.S.snapT, __dtg.S.lagMs]); requestAnimationFrame(look); }; requestAnimationFrame(look); }, pid);
    await p.waitForTimeout(1200); const log = (await p.evaluate(() => window.__trace))!; await p.evaluate(() => { window.__trace = undefined; }); if (key) await p.keyboard.up(key);
    const a = log[0], b = log[log.length - 1], v = (b[1] - a[1]) / (b[0] - a[0]) * 1000, dir = Math.sign(v) || 1, errs: number[] = [];
    log.forEach((r, i) => { const then = r[3] - r[4], k = log.findIndex(q => q[0] >= then); if (!i || r[3] === log[i - 1][3] || k < 1) return; const [q, w] = [log[k - 1], log[k]]; errs.push(Math.abs(r[2] - (q[1] + (w[1] - q[1]) * (then - q[0]) / (w[0] - q[0])))); });
    errs.sort((x, y) => x - y);
    return { v, back: Math.max(...log.slice(1).map((r, i) => (log[i][1] - r[1]) * dir)), err: [errs[errs.length >> 1], errs[errs.length - 1]], n: errs.length };
  };
  await h.evaluate(BOTTOM => { const g = __dtg.HOST.g; g.ph = BOTTOM; g.tl = 170; g.gt = g.coach.stop = g.coach.timer = 1e9; g.coach.st = 0; }, PH.BOTTOM);
  const open12 = { x: 0, y: 12 * RULES.PXM }, idle = await ride(open12), up = await ride(open12, way > 0 ? 'KeyA' : 'KeyD'), down = await ride(open12, way > 0 ? 'KeyD' : 'KeyA');
  const steady = (r: typeof idle, want: number) => Math.abs(r.v - want) < Math.max(20, Math.abs(want) * 0.12) && r.back < 5 && r.n > 5 && r.err[0] < 30;
  console.log('     放流量到的：' + JSON.stringify({ u, idle, up, down }));
  check('放流：加入的人不按就被帶著走，畫面不會被拉來拉去', steady(idle, u), JSON.stringify(idle));
  check('放流：逆著游、順著游都是游速加上流速，畫面不會被拉來拉去', steady(up, u - way * V0) && steady(down, u + way * V0), JSON.stringify([up, down]));
  // 生物（規格 8.4「有海流的時候」）：在兩個人旁邊放跟著水漂的、頂著流的、面向水流的、不受影響的；加入的人看到的位置、朝哪邊都要跟房主那邊的一樣（只差網路的延遲）
  const KEYS = ['jelly', 'grey', 'firegoby', 'domino', 'anthias', 'grouper', 'cuda'];
  await h.evaluate(([id, KEYS, way]) => {
    const g = __dtg.HOST.g, d = g.divers.get(id)!, W = __dtg.rules.PXM; d.x = g.coach.x = 0; d.y = 12 * W; g.cr = [];
    KEYS.forEach((key, k) => { const x = (k - 3) * 2 * W, y = 18 * W, mv = __dtg.SPECIES[__dtg.SP[key]].move; __dtg.addCreature(g, key, x, y, mv === 'cruise' ? { cruise: { vx: 125, amp: 0, wf: 1, by: y }, vx: 125 } : mv === 'school' ? { vx: -way, home: { x, y, r: 0 } } : { home: { x, y, r: 0 } }); });
    const log: number[][] = window.__trace = [], t0 = Date.now(), t = setInterval(() => { for (const c of g.cr) log.push([Date.now(), c.sp, c.x, c.y]); if (Date.now() - t0 > 3500) clearInterval(t); }, 10);
  }, [pid, KEYS, way] as const);   // 成群的一開始就朝迎流那邊：只放一隻，沒有同伴推，一開始朝哪邊就會一直往哪邊直直游。整群會不會轉過去，規則測試有測
  await p.waitForTimeout(600);
  await p.evaluate(() => { const log: number[][] = window.__trace = []; const look = (now: number): void => { if (window.__trace !== log) return; for (const v of __dtg.S.cr) { const [x, y] = __dtg.creaturePos(v, now); log.push([Date.now(), v.s[1], x, y, v.s[5]]); } requestAnimationFrame(look); }; requestAnimationFrame(look); });
  await p.waitForTimeout(2400); const [real, shown] = await Promise.all([h, p].map(q => q.evaluate(() => window.__trace!))); await p.evaluate(() => { window.__trace = undefined; }); await h.waitForTimeout(700);
  const spOf = await p.evaluate(KEYS => KEYS.map(k => __dtg.SP[k]), KEYS), same = KEYS.map((key, k) => {
    const A = real.filter(r => r[1] === spOf[k]), B = shown.filter(r => r[1] === spOf[k]);
    const err = (lag: number): number => { const e = B.map(r => { const i = A.findIndex(q => q[0] >= r[0] - lag); return i < 0 ? NaN : Math.hypot(A[i][2] - r[2], A[i][3] - r[3]); }).filter(v => !Number.isNaN(v)).sort((a, b) => a - b); return e.length ? e[Math.floor(e.length * 0.9)] : 1e9; };
    return { key, n: B.length, v: Math.round((B[B.length - 1]?.[2] - B[0]?.[2]) / (B[B.length - 1]?.[0] - B[0]?.[0]) * 1000), dir: B[B.length - 1]?.[4], err: Math.round(Math.min(...Array.from({ length: 30 }, (_, i) => err(i * 20)))) };
  });
  console.log('     放流的生物：' + JSON.stringify(same));
  const by = (key: string) => same.find(s => s.key === key)!;
  check('放流：加入的人看到的生物跟房主那邊的在同一個地方', same.every(s => s.n > 30 && s.err < 20), JSON.stringify(same));
  check('放流：水母跟著海流漂，鯊魚、金梭魚、停著吃浮游生物的都朝迎流那邊，石斑魚不動', Math.abs(by('jelly').v - (u + 125)) < Math.abs(u) * 0.1 + 15 && ['grey', 'firegoby', 'domino', 'anthias', 'cuda'].every(k => by(k).dir === -way) && by('grouper').v === 0 && by('grouper').dir === 0, JSON.stringify({ u, way, same }));
  await h.evaluate(() => { __dtg.HOST.g.cr = []; });
  const lee = await h.evaluate(V => {   // 換到有大石頭的地形，躲到正後面
    const g = __dtg.HOST.g, T = __dtg.terrain; let seed = 1; while (T.landmark(seed, 1)?.type !== 'rocks') seed++;
    const L = T.landmark(seed, 1)!; g.seed = seed; g.current = V; return { x: L.x + L.w + 200, y: L.y - 45 * __dtg.rules.OLD_PX };
  }, Math.round(knot));
  await p.waitForFunction(V => __dtg.S.current === V, Math.round(knot), { timeout: 5000 });
  const hide = await ride(lee, 'KeyA');
  console.log('     石頭後面：' + JSON.stringify(hide));
  check('放流：躲在大石頭後面，1 節的流也逆得過去（外面會被沖走），兩邊算的一樣', hide.v < -20 && hide.back < 5 && hide.err[0] < 15, JSON.stringify(hide));
  await p.screenshot({ path: '/tmp/e2e_drift.png' });
  await h.context().close(); await p.context().close();
}
// ---- 放流：兩個人從下水到上船玩完一局（規格 3a「放流」、第 6 節「放流的時候」）：教練一路漂、搖鈴就躲起來停住，加入的人看到的教練跟房主那邊的一樣，最後在很遠的地方上船 ----
async function driftWholeDive() {
  const h = await open('ride-host', { width: 960, height: 540 }), p = await open('ride-guest', { width: 960, height: 540 });
  await h.goto(URL0 + '&drift=1'); await h.fill('#inName', '帶隊的'); await h.click('#btnHost'); await h.waitForSelector('#scrLobby:not(.hidden)', { timeout: 10000 });
  await p.goto(URL0); await p.fill('#inName', '一起漂'); await p.fill('#inCode', (await h.textContent('#lobbyCode'))!.trim()); await p.click('#btnJoin'); await p.waitForSelector('#scrLobby:not(.hidden)', { timeout: 15000 });
  await h.waitForFunction(() => document.querySelectorAll('#lobbyList li').length === 2, null, { timeout: 5000 });
  await h.click('#btnStart'); await h.waitForFunction(() => __dtg.HOST.g, null, { timeout: 9000 });
  await h.evaluate(([BOTTOM]) => {   // 海底只留 30 秒，一到底就搖鈴（氣瓶太低就不搖了）；兩個人都待在教練旁邊。教練在哪裡每一刻都記下來：現在的時間、x、y、階段、躲好了沒
    const g = __dtg.HOST.g, log: number[][] = window.__trace = []; g.noSpawn = true; let down = false;
    g.seed = 25;   // 固定地圖：每次量到的才比得起來
    const t = setInterval(() => {
      const c = g.coach; if (!down && g.ph === BOTTOM) { down = true; g.tl = 30; g.gt = 1; g.coach.timer = 1e9; }
      for (const d of g.divers.values()) if (d.lock <= 0) { d.x = c.x - g.way * 60; d.y = c.y; }
      log.push([Date.now(), c.x, c.y, g.ph, g.gw > 0 || g.ga > 0 ? 1 : 0, c.hide ? 1 : 0, g.current!]); if (g.over) clearInterval(t);
    }, 10);
  }, [PH.BOTTOM]);
  await p.evaluate(() => { const log: number[][] = window.__trace = []; const look = (): void => { if (!__dtg.HOST.g && document.getElementById('scrResult')!.classList.contains('hidden')) { if (__dtg.S.on) log.push([Date.now(), __dtg.S.coach.rx, __dtg.S.coach.ry]); requestAnimationFrame(look); } }; look(); });
  await p.waitForFunction(BOAT => __dtg.S.ph === BOAT, PH.BOAT, { timeout: 90000 }); await p.waitForTimeout(7000); await p.screenshot({ path: '/tmp/e2e_drift_boat.png' });
  await Promise.all([h, p].map(q => q.waitForSelector('#scrResult:not(.hidden)', { timeout: 30000 })));
  const [there, here] = await Promise.all([h, p].map(q => q.evaluate(() => window.__trace!)));
  const held = there.filter(r => r[4]), secs = held.length ? (held[held.length - 1][0] - held[0][0]) / 1000 : 0, last = there[there.length - 1];
  const drifted = held.length ? (held[held.length - 1][1] - held[0][1]) * Math.sign(held[0][6]) : 0;   // held：搖鈴到集合結束的那一段
  check('放流：搖鈴到集合結束教練不躲、不頂流，一直跟著水漂', secs > 3 && held.every(r => !r[5]) && drifted > Math.abs(held[0][6]) * secs * 0.3, `${secs} 秒漂了 ${Math.round(drifted)} 像素，流每秒 ${held[0]?.[6]}`);
  /** 加入的人那一刻看到的教練，跟房主 lag 毫秒前的差幾像素 */
  const off = (r: number[], lag: number): number => { const k = there.findIndex(q => q[0] >= r[0] - lag); if (k < 1) return NaN; const a = there[k - 1], b = there[k], u = (r[0] - lag - a[0]) / (b[0] - a[0] || 1); return Math.hypot(a[1] + (b[1] - a[1]) * u - r[1], a[2] + (b[2] - a[2]) * u - r[2]); };
  const fits = Array.from({ length: 60 }, (_, i) => { const e = here.map(r => off(r, i * 10)).filter(v => !Number.isNaN(v)).sort((a, b) => a - b); return { lag: i * 10, mid: e[e.length >> 1], p95: e[Math.floor(e.length * 0.95)], n: e.length }; }).sort((a, b) => a.mid - b.mid)[0];
  console.log('     放流整局：' + JSON.stringify({ secs, fits, far: Math.round(Math.abs(last[1]) / RULES.PXM) }));
  check('放流：加入的人看到的教練，從頭到尾跟房主那邊的在同一個地方（只差網路的延遲）', fits.n > 300 && fits.lag < 500 && fits.mid < 10 && fits.p95 < 60, JSON.stringify(fits));
  check('放流：教練浮上來的地方離下水的地方 50 公尺以上，兩個人都上船', Math.abs(last[1]) > 50 * RULES.PXM && await h.evaluate(() => __dtg.HOST.res!.length === 2 && __dtg.HOST.res!.every(r => !r.out)), JSON.stringify(last));
  await h.context().close(); await p.context().close();
}
// ---- 蘭嶼八代灣沈船（規格 3a）：房主和客人算出來的是同一艘船、同樣 40 公尺深；游進船艙，近的那面船殼會淡掉 ----
async function badaiWreck() {
  const url = URL0.replace('dive=boat', 'dive=badai'), h = await open('badaiHost', { width: 1000, height: 563 }), g = await open('badaiGuest', { width: 390, height: 844 });
  await h.goto(url); await h.fill('#inName', '八主'); await h.click('#btnHost'); await h.waitForSelector('#scrLobby:not(.hidden)', { timeout: 10000 });
  await g.goto(url + '&room=' + (await h.textContent('#lobbyCode'))!.trim()); await g.fill('#inName', '八客'); await g.click('#btnJoin'); await g.waitForSelector('#scrLobby:not(.hidden)', { timeout: 15000 });
  await h.waitForFunction(() => document.querySelectorAll('#lobbyList li').length === 2, null, { timeout: 5000 }); await h.click('#btnStart');
  for (const [who, p] of [['房主', h], ['客人', g]] as const) {
    await p.waitForFunction(() => window.__dtg.S.on && __dtg.S.divers.size === 2 && !__dtg.S.fresh, null, { timeout: 15000 });
    const told = await p.waitForFunction(() => document.body.innerText.includes('蘭嶼八代灣沈船：跨步入水'), null, { timeout: 4000 }).then(() => true, () => false);
    const r = await p.evaluate(() => { const { S, terrain: T } = __dtg; return { site: T.isBadai(S.seed), lm: [-2, -1, 0, 1].map(z => T.landmark(S.seed, z)?.type).join(), deep: T.floorY(S.seed) / __dtg.rules.PXM }; });
    check(`八代灣沈船，${who}的畫面：同一艘船、40 公尺深，提示寫出潛點`, r.site && r.lm === 'shipA,shipB,shipC,shipD' && Math.abs(r.deep - 40) < 0.1 && told, JSON.stringify([r, told]));
  }
  const where = await h.evaluate(BOTTOM => {   // 兩個人放進船尾那截的貨艙，教練停在旁邊
    const g = __dtg.HOST.g, T = __dtg.rules.OLD_PX, F = __dtg.rules.BADAI.floor; g.noSpawn = true; g.cr = []; g.current = undefined; g.ph = BOTTOM; g.gt = 1e9; g.belt = g.fin = undefined;
    for (const d of g.divers.values()) { d.lock = 0; d.mask = undefined; d.x = 230 * T; d.y = F - 50 * T; } g.coach.x = 250 * T; g.coach.y = F - 50 * T; g.coach.stop = g.coach.timer = 1e9;
    return { x: 230 * T, floor: F };
  }, PH.BOTTOM);
  for (const p of [h, g]) await p.waitForFunction(x => Math.abs(__dtg.S.divers.get(__dtg.S.myId)!.rx - x) < 5, where.x, { timeout: 8000 });
  await g.keyboard.down('ArrowDown');   // 客人自己往下游：先在自己這邊算的和房主算的都要停在 40 公尺的船底上，不是 30 公尺
  await g.waitForFunction(f => __dtg.S.divers.get(__dtg.S.myId)!.ry > f - 20 * __dtg.rules.OLD_PX, where.floor, { timeout: 8000 }).catch(() => {}); await g.waitForTimeout(600); await g.keyboard.up('ArrowDown'); await g.waitForTimeout(600);
  const low = await g.evaluate(f => { const d = __dtg.S.divers.get(__dtg.S.myId)!; return [(f - d.ry) / __dtg.rules.OLD_PX, (f - d.y) / __dtg.rules.OLD_PX]; }, where.floor);
  check('八代灣沈船：客人在船艙裡游得到船底，自己算的跟房主算的一樣', low.every(v => v > 8 && v < 20) && Math.abs(low[0] - low[1]) < 1, JSON.stringify(low));
  for (const [who, p] of [['host', h], ['guest', g]] as const) await p.screenshot({ path: `/tmp/e2e_badai_${who}.png` });
  await h.evaluate(() => { __dtg.HOST.g.over = true; }); await h.waitForSelector('#scrResult:not(.hidden)', { timeout: 25000 });
  check('八代灣沈船的潛水日誌寫出潛點', (await h.evaluate(() => document.getElementById('scrResult')!.textContent!)).includes('蘭嶼八代灣沈船'));
  await g.context().close(); await h.context().close();
}
// ---- 澎湖東嶼坪（規格 3a）：房主和客人算出來的是同一片珊瑚、同樣 10 公尺深，客人游得到沙地 ----
async function dongyuping() {
  const url = URL0.replace('dive=boat', 'dive=lavender'), h = await open('dypHost', { width: 1000, height: 563 }), g = await open('dypGuest', { width: 390, height: 844 });
  await h.goto(url); await h.fill('#inName', '東主'); await h.click('#btnHost'); await h.waitForSelector('#scrLobby:not(.hidden)', { timeout: 10000 });
  await g.goto(url + '&room=' + (await h.textContent('#lobbyCode'))!.trim()); await g.fill('#inName', '東客'); await g.click('#btnJoin'); await g.waitForSelector('#scrLobby:not(.hidden)', { timeout: 15000 });
  await h.waitForFunction(() => document.querySelectorAll('#lobbyList li').length === 2, null, { timeout: 5000 }); await h.click('#btnStart');
  for (const [who, p] of [['房主', h], ['客人', g]] as const) {
    await p.waitForFunction(() => window.__dtg.S.on && __dtg.S.divers.size === 2 && !__dtg.S.fresh, null, { timeout: 15000 });
    const told = await p.waitForFunction(() => document.body.innerText.includes('澎湖東嶼坪：跨步入水'), null, { timeout: 4000 }).then(() => true, () => false);
    const r = await p.evaluate(() => { const { S, terrain: T } = __dtg; return { site: T.isLavender(S.seed), lm: [-2, -1, 0, 1, 2, 3].map(z => T.landmark(S.seed, z)?.type).join(), deep: T.floorY(S.seed) / __dtg.rules.PXM }; });
    check(`澎湖東嶼坪，${who}的畫面：同一片珊瑚、10 公尺深，提示寫出潛點`, r.site && r.lm === 'roses,meadow,meadow,roses,plates,garden' && Math.abs(r.deep - 10) < 0.1 && told, JSON.stringify([r, told]));
  }
  const where = await h.evaluate(BOTTOM => {   // 兩個人放在玫瑰花園中間那塊白沙空地的上面，教練停在旁邊
    const g = __dtg.HOST.g, T = __dtg.rules.OLD_PX, F = __dtg.rules.LAVENDER.floor, x = __dtg.terrain.landmark(g.seed, 1)!.x + 145 * T; g.noSpawn = true; g.cr = []; g.current = undefined; g.ph = BOTTOM; g.gt = 1e9; g.belt = g.fin = undefined;
    for (const d of g.divers.values()) { d.lock = 0; d.mask = undefined; d.x = x; d.y = F - 50 * T; } g.coach.x = x + 20 * T; g.coach.y = F - 50 * T; g.coach.stop = g.coach.timer = 1e9;
    return { x, floor: F };
  }, PH.BOTTOM);
  for (const p of [h, g]) await p.waitForFunction(x => Math.abs(__dtg.S.divers.get(__dtg.S.myId)!.rx - x) < 5, where.x, { timeout: 8000 });
  await g.keyboard.down('ArrowDown');
  await g.waitForFunction(f => __dtg.S.divers.get(__dtg.S.myId)!.ry > f - 10 * __dtg.rules.OLD_PX, where.floor, { timeout: 8000 }).catch(() => {}); await g.waitForTimeout(600); await g.keyboard.up('ArrowDown'); await g.waitForTimeout(600);
  const low = await g.evaluate(f => { const d = __dtg.S.divers.get(__dtg.S.myId)!; return [(f - d.ry) / __dtg.rules.OLD_PX, (f - d.y) / __dtg.rules.OLD_PX]; }, where.floor);
  check('澎湖東嶼坪：客人游得到 10 公尺的沙地，自己算的跟房主算的一樣', low.every(v => v > 0 && v < 10) && Math.abs(low[0] - low[1]) < 1, JSON.stringify(low));
  for (const [who, p] of [['host', h], ['guest', g]] as const) await p.screenshot({ path: `/tmp/e2e_dongyuping_${who}.png` });
  await h.evaluate(() => { __dtg.HOST.g.over = true; }); await h.waitForSelector('#scrResult:not(.hidden)', { timeout: 25000 });
  check('澎湖東嶼坪的潛水日誌寫出潛點', (await h.evaluate(() => document.getElementById('scrResult')!.textContent!)).includes('澎湖東嶼坪'));
  await g.context().close(); await h.context().close();
}
// ---- 小琉球箱網（規格 3a）：房主和客人算出來的是同一片箱網、同樣 25 公尺深，客人游得進框裡 ----
async function netCage() {
  const url = URL0.replace('dive=boat', 'dive=netcage'), h = await open('cageHost', { width: 1000, height: 563 }), g = await open('cageGuest', { width: 390, height: 844 });
  await h.goto(url); await h.fill('#inName', '箱主'); await h.click('#btnHost'); await h.waitForSelector('#scrLobby:not(.hidden)', { timeout: 10000 });
  await g.goto(url + '&room=' + (await h.textContent('#lobbyCode'))!.trim()); await g.fill('#inName', '箱客'); await g.click('#btnJoin'); await g.waitForSelector('#scrLobby:not(.hidden)', { timeout: 15000 });
  await h.waitForFunction(() => document.querySelectorAll('#lobbyList li').length === 2, null, { timeout: 5000 }); await h.click('#btnStart');
  const seen: string[] = [];
  for (const [who, p] of [['房主', h], ['客人', g]] as const) {
    await p.waitForFunction(() => window.__dtg.S.on && __dtg.S.divers.size === 2 && !__dtg.S.fresh, null, { timeout: 15000 });
    const told = await p.waitForFunction(() => document.body.innerText.includes('小琉球箱網：跨步入水'), null, { timeout: 4000 }).then(() => true, () => false);
    const r = await p.evaluate(() => { const { S, terrain: T } = __dtg; return { site: T.isNetCage(S.seed), lm: JSON.stringify([-2, -1, 0, 1, 2, 3].map(z => T.landmark(S.seed, z))), deep: T.floorY(S.seed) / __dtg.rules.PXM }; }); seen.push(r.lm);
    check(`小琉球箱網，${who}的畫面：同一片箱網、25 公尺深，提示寫出潛點`, r.site && r.lm === seen[0] && Math.abs(r.deep - 25) < 0.1 && told, JSON.stringify([r, told]));
  }
  const where = await h.evaluate(BOTTOM => {   // 兩個人放在箱網左邊外面，教練停在旁邊
    const g = __dtg.HOST.g, T = __dtg.rules.OLD_PX, { landmark } = __dtg.terrain, z = [0, 1, 2].find(z => landmark(g.seed, z)!.type === 'cage')!, L = landmark(g.seed, z)!, x = L.x + 5 * T, y = L.y - 35 * T; g.noSpawn = true; g.cr = []; g.current = undefined; g.ph = BOTTOM; g.gt = 1e9; g.belt = g.fin = undefined;
    for (const d of g.divers.values()) { d.lock = 0; d.mask = undefined; d.x = x; d.y = y; } g.coach.x = x + 20 * T; g.coach.y = y; g.coach.stop = g.coach.timer = 1e9;
    return { x, mid: L.x + L.w / 2 };
  }, PH.BOTTOM);
  for (const p of [h, g]) await p.waitForFunction(x => Math.abs(__dtg.S.divers.get(__dtg.S.myId)!.rx - x) < 5, where.x, { timeout: 8000 });
  await g.keyboard.down('ArrowRight');
  await g.waitForFunction(x => __dtg.S.divers.get(__dtg.S.myId)!.rx > x, where.mid, { timeout: 12000 }).catch(() => {}); await g.keyboard.up('ArrowRight'); await g.waitForTimeout(800);
  const at = await g.evaluate(x => { const d = __dtg.S.divers.get(__dtg.S.myId)!; return [d.rx - x, d.x - x]; }, where.mid);
  check('小琉球箱網：客人游得進箱網的框裡，自己算的跟房主算的一樣', at.every(v => Math.abs(v) < 60 * RULES.OLD_PX) && Math.abs(at[0] - at[1]) < 10, JSON.stringify(at));
  for (const [who, p] of [['host', h], ['guest', g]] as const) await p.screenshot({ path: `/tmp/e2e_netcage_${who}.png` });
  await h.evaluate(() => { __dtg.HOST.g.over = true; });
  for (const [who, p] of [['房主', h], ['客人', g]] as const) { await p.waitForSelector('#scrResult:not(.hidden)', { timeout: 25000 }); check(`小琉球箱網的潛水日誌寫出潛點（${who}）`, (await p.evaluate(() => document.getElementById('scrResult')!.textContent!)).includes('小琉球箱網（船潛')); }
  await h.screenshot({ path: '/tmp/e2e_netcage_log.png', fullPage: true });
  await g.context().close(); await h.context().close();
}
// ---- 大地形畫的位置就是擋路的位置（規格第 9 節）：每一種在船潛、岸潛各找一個，實心的地方在畫面上都要有東西，不能還是海水 ----
async function landmarks() {
  const { landmark, LM_SOLID } = await import('../dist/js/terrain.js?v=' + JSON.parse(fs.readFileSync(path.join(ROOT, 'js/version.json'), 'utf8')).version) as typeof import('../src/terrain.js');
  const p = await open('landmarks', { width: 1000, height: 563 }); await p.goto(URL0); await p.fill('#inName', '地形'); await p.click('#btnSolo');
  await p.waitForFunction(() => window.__dtg.S.on, null, { timeout: 9000 });
  const plain = ['rocks', 'reef', 'cave', 'wreck', 'plane'] as const, sites = [['船潛', 1, 1, plain], ['岸潛', -1, -1, plain], ['綠島石朗', -RULES.SHILANG.seed - 1, -1, ['pier', 'mailbox', 'mushroom', 'rocks', 'reef', 'cave']], ['八代灣沈船', RULES.BADAI.seed + 1, 1, ['shipA', 'shipB', 'shipC', 'shipD', 'frag', 'logs']], ['澎湖東嶼坪', RULES.LAVENDER.seed + 1, 1, ['meadow', 'roses', 'plates', 'garden']], ['小琉球箱網', RULES.NETCAGE.seed + 1, 1, ['cage', 'bommie', 'tilt', 'scrap']]] as const;   // 哪些大地形會在哪裡出現（規格 3a、3b、9）。八代灣外面的礁石跟石朗是同一種圖，不重複看
  for (const [where, first, step, types] of sites) for (const type of types) {
    const near = where === '八代灣沈船' ? -3 : type === 'pier' ? 0 : 1; let seed: number = first, z = near, L = landmark(seed, z);   // 沉城在最靠岸的那一段
    while (L?.type !== type) { if (++z > 8) { z = near; seed += step; } L = landmark(seed, z); }
    const F = L.y, blue = where === '綠島石朗' ? 130 : where === '澎湖東嶼坪' ? 110 : where === '八代灣沈船' ? 60 : where === '小琉球箱網' ? 112 : 80;   // 石朗的海水比較清、比較藍，礁石上也長了藍色的珊瑚（藍比紅多約 110）；八代灣深，底下的海水藍比紅多約 70；箱網的海水多約 120，水泥塊和礁石上的藍色珊瑚多約 108
    const stops = where === '澎湖東嶼坪' ? [-20, L.w / o(2), L.w / o(1) + 20].map(q => ({ x: L!.x + o(q), y: F - o(72) })) : L.w < o(160) ? [{ x: L.x - o(20), y: F - o(35) }] : [90, 380].flatMap(q => [60, 150].map(v => ({ x: L!.x + o(q), y: F - o(v) })));   // 人停在地形左邊，不擋到要看的地方；沈船比畫面還大，分幾個地方看（船底那一塊跨到隔壁一段，那邊的由隔壁看）
    const pts = LM_SOLID[type].flatMap(b => [0.15, 0.5, 0.85].flatMap(u => [0.15, 0.5, 0.85].map(v => [L.x + b[0] + (b[2] - b[0]) * u, F + b[1] + (b[3] - b[1]) * v]))).filter(([x]) => x > L!.x - o(8) && x < L!.x + L!.w + o(8)), seen = new Set<number>(), sea = new Set<number>();
    for (const at of stops) {
      await p.evaluate(([seed, at, far, BOTTOM]) => {
        const g = __dtg.HOST.g, d = [...g.divers.values()][0]; g.noSpawn = true; g.cr = []; g.seed = seed; g.ph = BOTTOM; g.gt = 1e9;
        g.coach.x = at.x - far; g.coach.y = at.y; g.coach.stop = g.coach.timer = 1e9; d.lock = 0; d.x = at.x; d.y = at.y;
      }, [seed, at, o(400), PH.BOTTOM] as const);
      await p.waitForFunction(([seed, x]) => __dtg.S.seed === seed && !__dtg.S.cr.length && Math.abs(__dtg.S.divers.get(__dtg.S.myId)!.rx - x) < 2, [seed, at.x] as const, { timeout: 5000 });
      await p.evaluate(n => new Promise<void>(r => { const next = (k: number): void => { if (k) requestAnimationFrame(() => next(k - 1)); else r(); }; next(n); }), where === '澎湖東嶼坪' || where === '小琉球箱網' ? 20 : 2);   // 東嶼坪的珊瑚、箱網的大地形一格畫面只補幾張，等它補完
      const got = await p.evaluate(([pts, blue]) => {
        const { view } = __dtg, c = document.getElementById('cv') as HTMLCanvasElement, k = view.res;
        return pts.map(([x, y]) => { const a = Math.floor((x - view.camX) * k), q = Math.floor((y - view.camY) * k); if (a < 0 || q < 0 || a >= c.width || q >= c.height) return -1; const [r, , b] = c.getContext('2d')!.getImageData(a, q, 1, 1).data; return b - r > blue ? 1 : 0; });   // 海水的藍比紅多 90 以上，石頭、鐵殼都不到 30
      }, [pts, blue] as const);
      got.forEach((v, n) => { if (v >= 0) seen.add(n); if (v > 0) sea.add(n); });
    }
    const water = sea.size, miss = pts.length - seen.size;
    check(`大地形畫的位置就是擋路的位置：${where}的 ${type}`, water === 0 && miss === 0, `種子 ${seed}：${pts.length} 個實心的點有 ${water} 個還是海水、${miss} 個沒看到`);
  }
  await p.context().close();
}
// ---- 躍身肚子朝上落水的那一刻，畫面上只有一隻（規格 8.4「翻身和長胸鰭的畫法」）：以前正反兩張疊著畫，看起來有兩隻、兩條尾巴 ----
async function bellyUpLeap() {
  const p = await open('roll', { width: 2000, height: 1125 }); await p.goto(URL0); await p.fill('#inName', '翻身'); await p.click('#btnSolo');
  await p.waitForFunction(() => window.__dtg.S.on, null, { timeout: 9000 });
  const { want, got } = await p.evaluate(async BOTTOM => {
    const { HOST: { g }, SP, SPECIES, addCreature, rules: { o } } = __dtg, d = [...g.divers.values()][0], x = o(3000), y = o(60), L = SPECIES[SP.thresher].looks[0];
    g.noSpawn = true; g.cr = []; g.ph = BOTTOM; g.gt = 1e9; g.coach.x = x + o(3000); g.coach.stop = g.coach.timer = 1e9; d.lock = 0; d.x = x - o(60); d.y = o(80);
    const c = addCreature(g, 'thresher', x, y, { cruise: { vx: o(10), amp: 0, wf: 0.3, by: y }, vx: o(10) })!; c.look = 0; c.lcd = 0;
    const hold = setInterval(() => { d.x = x - o(60); d.y = o(80); g.cr = [c]; if (c.trip?.kind === 'leap') c.trip.t = c.trip.tw + c.trip.T; }, 2);   // 一直停在落水的那一刻
    await new Promise(r => setTimeout(r, 1500));
    const [r, gr, b] = [1, 3, 5].map(i => parseInt(L.pal.g.slice(i, i + 2), 16)), cv = document.getElementById('cv') as HTMLCanvasElement;
    const px = await new Promise<Uint8ClampedArray>(done => requestAnimationFrame(() => done(cv.getContext('2d')!.getImageData(0, 0, cv.width, cv.height).data))); clearInterval(hold);
    let got = 0; for (let i = 0; i < px.length; i += 4) if (px[i] === r && px[i + 1] === gr && px[i + 2] === b) got++;
    return { got, want: [...L.rows.join('')].filter(k => k === 'g').length * (__dtg.rules.ART_CELL * __dtg.view.res) ** 2 };
  }, PH.BOTTOM);
  check('躍身肚子朝上落水：淺海狐鯊只有一條尾巴（尾巴和身體的藍灰色只有一隻的份）', got > want * 0.8 && got < want * 1.2, `畫面上 ${got} 個像素，一隻是 ${want}`);
  await p.screenshot({ path: '/tmp/e2e_roll.png' }); await p.context().close();
}
// ---- 安全停留時的教練方位指引（規格第 2 節「教練方位指引」）：只有安全停留、教練不在畫面裡才出現，在他那一側，不蓋到別的介面 ----
async function coachGuide() {
  for (const [name, opts, way] of [['電腦', { viewport: { width: 1280, height: 720 } }, 1], ['直放', { viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true }, 1], ['橫放', { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }, -1]] as const) {
    const c = await browser.newContext(opts), p = await c.newPage(); p.on('pageerror', e => errors.push('guide: ' + e));
    await p.goto(URL0); await p.fill('#inName', '找教練'); await p.click('#btnSolo'); await p.waitForFunction(() => __dtg.S.on && __dtg.HOST.g, null, { timeout: 9000 });
    /** 把教練停在離自己 away 公尺的地方、換到 ph 階段，看指引 */
    const look = async (ph: number, away: number) => {
      await p.evaluate(([ph, away, P]) => {
        const w = window as any, { HOST: { g } } = __dtg, d = [...g.divers.values()][0], x = d.x; g.noSpawn = true; clearInterval(w.__hold);
        w.__hold = setInterval(() => { g.cr = []; g.ph = ph; g.tl = 100; g.pt = 10; g.gt = 1e9; d.lock = 0; d.far = 0; d.x = x; d.y = 8 * P; g.coach.x = x + away * P; g.coach.y = 5 * P; g.coach.stop = g.coach.timer = 1e9; g.coach.tow = undefined; }, 5);
      }, [ph, away, RULES.PXM]);
      await p.waitForFunction(([ph, away, P]) => { const { S } = __dtg, d = S.divers.get(S.myId); return S.ph === ph && !!d && d.state === 0 && Math.abs(S.coach.rx - d.rx - away * P) < 10 && Math.abs(d.ry - 8 * P) < 10; }, [ph, away, RULES.PXM], { timeout: 8000 });
      await p.waitForTimeout(700);
      return p.evaluate(() => {
        const box = (id: string) => document.getElementById(id)!.getBoundingClientRect(), a = box('guide'), v = __dtg.view, hit = ['bar', 'scores', 'air', 'banner', 'btnTouch', 'dc'].filter(id => { const b = box(id); return b.height > 0 && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom; });
        return { on: a.height > 0, mid: (a.left + a.right) / 2 / (v.W * v.scale), inside: a.left >= 0 && a.top >= 0 && a.right <= innerWidth && a.bottom <= innerHeight, hit, txt: document.getElementById('guideDist')!.textContent!, dist: document.getElementById('dist')!.textContent! };
      });
    };
    const far = await look(PH.STOP, 25 * way); await p.screenshot({ path: `/tmp/e2e_guide_${name}.png` });
    check(`教練方位指引（${name}）：安全停留時教練不在畫面裡，他那一側的邊上有指引和距離，不蓋到別的介面`, far.on && (way > 0 ? far.mid > 0.75 : far.mid < 0.25) && far.inside && far.hit.length === 0 && '離' + far.txt === far.dist, JSON.stringify(far));
    check(`教練方位指引（${name}）：教練在畫面裡就不顯示`, !(await look(PH.STOP, 3)).on);
    check(`教練方位指引（${name}）：海底階段不顯示`, !(await look(PH.BOTTOM, 25 * way)).on);
    await c.close();
  }
}
// ---- iPhone 的瀏覽器（規格第 2 節「加入主畫面」） ----
async function iphoneMenu() {
  const ictx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' });
  const ip = await ictx.newPage(); ip.on('pageerror', e => errors.push('iphone: ' + e)); await ip.goto(URL0);
  check('iPhone 的瀏覽器：主選單有「加入主畫面」的提示', await ip.isVisible('#a2hs'));
  await ip.screenshot({ path: '/tmp/e2e_iphone_menu.png' }); await ictx.close();
}

/** 段落：每一段自己開房間、自己收拾，可以單獨跑；順序就是全部跑的順序。
 *  secs：這一段跑幾秒，分片照這個分。2026-12-31 在 2 核的開發機（Node 22、一次只跑這一支、全部跑共 604 秒）量的，還沒在 GitHub 上量過；每次跑完都會印出各段的秒數，段落加了、變慢了就照印出來的改 */
const SECTIONS: { run: () => Promise<void>; secs: number }[] = [
  { run: lobbyToResult, secs: 178 },
  { run: brokerReconnect, secs: 10 },
  { run: guestGoneWhileSwimming, secs: 8 },
  { run: beachProps, secs: 6 },
  { run: shilang, secs: 21 },
  { run: shoreEntry, secs: 40 },
  { run: hostGone, secs: 27 },
  { run: rejoin, secs: 56 },
  { run: desktop, secs: 17 },
  { run: phone, secs: 23 },
  { run: lostFin, secs: 19 },
  { run: lostBelt, secs: 24 },
  { run: litter, secs: 26 },
  { run: maskFlood, secs: 18 },
  { run: firstLesson, secs: 19 },
  { run: drift, secs: 20 },
  { run: driftWholeDive, secs: 91 },
  { run: badaiWreck, secs: 9 },
  { run: dongyuping, secs: 9 },
  { run: netCage, secs: 11 },
  { run: landmarks, secs: 6 },
  { run: bellyUpLeap, secs: 3 },
  { run: coachGuide, secs: 9 },
  { run: iphoneMenu, secs: 1 },
];
/** 分成 n 份，每份加起來的秒數差不多：從最久的段落開始，每次放進目前最短的那一份 */
function split(n: number) {
  const parts = Array.from({ length: n }, () => ({ secs: 0, runs: new Set<() => Promise<void>>() }));
  for (const s of [...SECTIONS].sort((a, b) => b.secs - a.secs)) { const least = parts.reduce((a, b) => (b.secs < a.secs ? b : a)); least.secs += s.secs; least.runs.add(s.run); }
  return parts;
}

try {
  const mine = split(shards)[shard - 1].runs;
  for (const { run } of SECTIONS) if (mine.has(run)) { const t0 = Date.now(); await run(); console.log(`     （段落 ${run.name}：${Math.round((Date.now() - t0) / 1000)} 秒）`); }
  // 網頁錯誤是整份累計的：名字只在最後一份報一次，各份的名單合起來才跟全部跑的一樣；別份有錯也一樣要報出來
  if (shard === shards || errors.length) check('沒有網頁錯誤、沒有載入失敗的檔案', errors.length === 0, errors.join(' | '));
} catch (e) { fail++; console.log('FAIL 測試中斷：' + (e as Error).message); }
console.log(`\n${pass} pass, ${fail} fail`);
await browser.close(); web.close(); (peerServer as { close?: () => void }).close?.();
process.exit(fail ? 1 : 0);
