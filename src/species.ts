// 每種生物一筆資料。要加新生物或調整習性，只改這個檔。
// 這裡只定義「單隻」的樣子和習性；魚群、魚球、風暴都不是另外定義的，是很多隻照 school 參數各自游出來的結果（見 sim/boids.ts）。

export interface Hurt { cost: number; text: string }

/** 單隻魚的群游習性（見 sim/boids.ts） */
export interface School {
  n: [number, number];   // 一次生成幾隻
  nLog?: [number, number];   // 有的話：隻數是對數常態分布 [中位數, 離散程度]，n 是上下限
  sense: number;         // 看得到多遠的同伴
  sepR: number;          // 跟同伴保持的最小距離
  speed: number;         // 平常的游速
  sep: number;           // 「不要撞在一起」的強度
  ali: number;           // 「跟同伴同方向」的強度
  coh: number;           // 「靠近同伴」的強度
  fear: number;          // 人或掠食者多近會躲
  travel: number;        // 想往前游的強度（配合 urge）
  urge: number;          // 平常多想移動：低的會原地繞成球，高的會排成一群往前游
  stay: number;          // 不想移動時，守著自己停下來的位置的強度
  escort?: boolean;      // 會貼著潛水員或大型生物游（無齒鰺）
  alt?: number;          // 最低離地高度（像素），沒寫就是 8
  anchor?: number;       // 有的魚永遠守著一個地方（礁石上方），這是拉回去的強度
}

export interface Species {
  key: string;
  name: string;
  fine: number;                 // 罰金（千元）；0 代表摸了沒有分
  hw: number; hh: number;       // 半寬、半高
  left?: boolean;               // 圖案本來朝左
  isProtected?: boolean;        // 保育類
  rows: string[]; pal: Record<string, string>;
  move: 'still' | 'hover' | 'cruise' | 'school';
  react: 'stay' | 'hide' | 'flee' | 'ink' | 'puff' | 'surface' | 'dive' | 'attack';
  hideT?: number;               // 躲多久
  fleeSpeed?: number;
  bottom?: boolean;             // 平靜下來後回到海床上
  venom?: Hurt;                 // 有毒：摸了一定受傷
  bite?: Hurt & { p: number; only?: boolean };   // 可能咬人；only 代表咬了就不做別的反應
  attack?: { p: number; tele: number; speed: number; dur: number; cost: number; text: string };   // 可能衝過來
  shy?: { r: number; into: 'hide' | 'dive' };    // 人靠近就躲
  prey?: { keys: string[]; range: number; speed: number; cd: [number, number]; seek?: number };   // 吃誰；seek 是會被多遠的魚群吸引
  school?: School;
  leap?: boolean;               // 受驚時會跳出水面滑翔（飛魚）
  camo?: boolean;               // 偽裝：平常幾乎看不到，靠很近才看得清楚
  cleaner?: boolean;            // 清潔站的主人
  client?: boolean;             // 巡游時經過清潔站會停下來讓牠清
  ride?: string[];              // 會吸附在這些宿主身上跟著走（䲟魚）
  spiky?: Hurt;                 // 鼓起來的時候再摸會被刺
  contact?: boolean;            // 身體碰到就受傷（有刺、不會躲的），不只是用手摸
  guard?: { r: number; cone?: boolean };   // 護地盤：人進到範圍內就衝過來；cone = 範圍是往上張開的圓錐
  curious?: boolean;            // 好奇：會游過來繞著人
  breath?: [number, number];    // 用肺呼吸：每隔幾秒要上水面換氣一次
  rare?: 'S' | 'A' | 'B' | 'C'; // 稀有度（見 rules.ts 的 RARITY）；沒寫就是常見
  /** 出現在哪裡：at 地點、p 每格機率（成群的魚填 0，走「每段海域的魚群」名單）、n 幾隻、r 活動範圍、dy 離地多高、minY/maxY 深度限制（像素） */
  spawn?: { at: 'coral' | 'rock' | 'reef' | 'sand' | 'anem' | 'water' | 'surface'; p: number; n?: [number, number]; r?: number; dy?: [number, number]; minY?: number; maxY?: number };
}

/* ---------- 大型生物的圖是算出來的 ---------- */
function whaleSharkRows(W = 70, H = 20): string[] {
  const rows: string[] = [];
  for (let y = 0; y < H; y++) {
    let r = '';
    for (let x = 0; x < W; x++) {
      const u = x / (W - 1), cy = 10; let ch = '.';
      const th = u < 0.86 ? 8.2 * Math.pow(Math.sin(Math.PI * Math.pow(Math.min(1, u / 0.86), 0.62)), 0.75) : 1.6;
      if (Math.abs(y - cy) <= th) ch = y - cy > th * 0.45 ? 'w' : ((x * 5 + y * 9) % 13 === 0 && y < cy + 1 && u < 0.8 ? 'o' : 'b');
      if (u >= 0.86) { const k = (u - 0.86) / 0.14; if (Math.abs(y - cy) <= 1.6 + k * 8 && (Math.abs(y - cy) >= k * 5 - 1 || k < 0.25)) ch = 'b'; }
      if (u > 0.42 && u < 0.52 && y >= cy - th - 3 && y < cy - th + 1 && x - W * 0.42 >= (cy - th - y) * 1.2) ch = 'b';
      if (x === 5 && y === cy) ch = 'e';
      if (x <= 1 && Math.abs(y - cy) <= 2) ch = 'w';
      r += ch;
    }
    rows.push(r);
  }
  return rows;
}
function blueWhaleRows(W = 200, H = 30): string[] {
  const rows: string[] = [];
  for (let y = 0; y < H; y++) {
    let r = '';
    for (let x = 0; x < W; x++) {
      const u = x / (W - 1), cy = 15; let ch = '.';
      const th = u < 0.88 ? 11.5 * Math.pow(Math.sin(Math.PI * Math.pow(Math.min(1, u / 0.9), 0.5)), 0.7) : 2.2;
      if (Math.abs(y - cy) <= th) {
        ch = 'b';
        if (y - cy > th * 0.25) ch = u < 0.55 && y % 2 === 0 ? 'g' : 'w';
        if ((x * 3 + y * 7) % 29 === 0 && y < cy) ch = 'm';
      }
      if (u >= 0.9) { const k = (u - 0.9) / 0.1; if (Math.abs(y - cy) <= 2.2 + k * 11 && Math.abs(y - cy) >= k * 7 - 1.5) ch = 'b'; }
      if (u > 0.72 && u < 0.76 && y >= cy - th - 2 && y < cy - th + 1 && x - W * 0.72 >= (cy - th - y) * 1.5) ch = 'b';
      if (u > 0.24 && u < 0.33 && y >= cy + th * 0.6 && y <= cy + th * 0.6 + 5 && x - W * 0.24 >= (y - (cy + th * 0.6)) * 1.6) ch = 'b';
      if (x === 22 && y === cy + 3) ch = 'e';
      r += ch;
    }
    rows.push(r);
  }
  return rows;
}
const TURTLE_ROWS = ['.....gggggg.....', '...ggdggggdgg...', '..gggggdggggg.ll', '.ggdgggggggdglle', '..ggggggggggglll', '...ggggggggg....', '..ll......ll....', '.ll......ll.....'];
const SHARK = ['..........x...........', '.........xs..........x', '........sss.........xs', '..ssssssssssssss...ss.', '.sesssssssssssssssss..', 'sssswwwwwwwwwssssss...', '..wwwwwwwwwww....ss...', '......xs..........xs..', '.......x............x.'];
const SHARK_ATTACK = { p: 0.6, tele: 0.8, speed: 130, dur: 1, cost: 100, text: '被鯊魚咬' };
const SHARK_PREY = { keys: ['bait', 'sgt', 'grunt', 'goat', 'jack'], range: 95, speed: 135, cd: [9, 16] as [number, number], seek: 130 };

/* ---------- 畫圖用的小工具（每一種魚各畫各的，不共用圖） ---------- */
/** 把圖放大（最近鄰），給特別大隻的用 */
function scaleRows(rows: string[], k: number): string[] {
  const w = Math.max(...rows.map(r => r.length)), W = Math.round(w * k), H = Math.round(rows.length * k), out: string[] = [];
  for (let y = 0; y < H; y++) { const src = rows[Math.min(rows.length - 1, Math.floor(y / k))].padEnd(w, '.'); let r = ''; for (let x = 0; x < W; x++) r += src[Math.min(w - 1, Math.floor(x / k))]; out.push(r); }
  return out;
}
/** 在身體上半部每隔幾格畫一條直紋 */
const barRows = (rows: string[], from: string, to: string, every: number): string[] => rows.map((r, y) => y < rows.length * 0.6 ? [...r].map((ch, x) => (ch === from && x % every === 0 && x > 4 ? to : ch)).join('') : r);

export const SPECIES: Species[] = [
  { key: 'slug', name: '海蛞蝓', fine: 5, hw: 4, hh: 2, move: 'still', react: 'stay',
    rows: ['.o....o.', '..pppp..', '.pwppwpp', 'pppppppp'], pal: { p: '#ff5fd0', w: '#fff', o: '#ffa000' } },
  { key: 'clown', name: '小丑魚', fine: 10, hw: 5, hh: 3, move: 'hover', react: 'hide', hideT: 3, bite: { p: 0.5, cost: 5, text: '被小丑魚咬' },
    rows: ['...oooo...', 'k.owoowoo.', 'kkowoowoeo', 'kkowoowooo', 'k.owoowoo.', '...oooo...'], pal: { o: '#ff7a1a', w: '#fff', k: '#ff9a3a', e: '#000' } },
  { key: 'puffer', name: '河豚', fine: 20, hw: 4, hh: 4, move: 'hover', react: 'puff', fleeSpeed: 10,
    rows: ['...yyy...', '.yyyyyyy.', 'yyyyyeyyy', 'yyyyyyyyy', 'ywwwwwwyy', '.wwwwwww.', '..wwwww..', '...www...'], pal: { y: '#e8d44a', w: '#fff6d0', e: '#000' } },
  { key: 'turtle', breath: [50, 80], name: '海龜', fine: 300, hw: 8, hh: 4, isProtected: true, move: 'still', react: 'surface', bite: { p: 0.35, cost: 30, text: '被海龜咬', only: true },
    prey: { keys: ['jelly'], range: 45, speed: 34, cd: [12, 20] },
    rows: ['.....gggggg.....', '...ggdggggdgg...', '..gggggdggggg.ll', '.ggdgggggggdglle', '..ggggggggggglll', '...ggggggggg....', '..ll......ll....', '.ll......ll.....'], pal: { g: '#2e9e4f', d: '#1c6b34', l: '#9bd47a', e: '#000' } },
  { key: 'sgt', name: '六線豆娘魚', fine: 10, hw: 3, hh: 2, left: true, move: 'school', react: 'flee',
    school: { n: [6, 9], sense: 24, sepR: 6, speed: 9, sep: 50, ali: 0.8, coh: 0.9, fear: 22, travel: 3, urge: 0.2, anchor: 0.25, stay: 0 },
    rows: ['.ykyk.', 'eykykt', 'yykykt', '.ykyk.'], pal: { y: '#e8f0a0', k: '#20242c', e: '#000', t: '#cfd98a' } },
  { key: 'star', name: '海星', fine: 5, hw: 3, hh: 3, move: 'still', react: 'stay',
    rows: ['...o...', '..ooo..', 'ooyoyoo', '.ooooo.', '.oo.oo.', 'o.....o'], pal: { o: '#ff7043', y: '#ffd180' } },
  { key: 'urchin', contact: true, name: '海膽', fine: 0, hw: 3, hh: 3, move: 'still', react: 'stay', venom: { cost: 5, text: '被海膽刺到' },
    rows: ['k..k..k', '.kpppk.', 'kpppppk', '.kpppk.', 'k.kkk.k'], pal: { k: '#1c1030', p: '#5b3a8a' } },
  { key: 'octopus', name: '章魚', fine: 30, hw: 4, hh: 3, move: 'still', react: 'ink', fleeSpeed: 60, bottom: true,
    prey: { keys: ['crab', 'hermit'], range: 32, speed: 60, cd: [10, 16] },
    rows: ['..rrrrr..', '.rrrrrrr.', '.rwkrwkr.', '.rrrrrrr.', '..rrrrr..', '.r.r.r.r.', 'r..r.r..r'], pal: { r: '#c8553d', w: '#fff', k: '#000' } },
  { key: 'moray', name: '裸胸鯙', fine: 20, hw: 4, hh: 2, move: 'still', react: 'hide', hideT: 4, bite: { p: 0.5, cost: 50, text: '被裸胸鯙咬' },
    prey: { keys: ['domino', 'bait', 'glass', 'soldier', 'sgt', 'grunt', 'goat', 'crab'], range: 18, speed: 95, cd: [8, 14] },
    rows: ['....yyyy..', '..ydyyeyy.', 'yyyydyyyyy', '..yyydyww.', '....yyy...'], pal: { y: '#b89b3c', d: '#5e4a1a', e: '#000', w: '#fff' } },
  { key: 'geel', name: '花園鰻', fine: 20, hw: 1, hh: 4, move: 'still', react: 'hide', hideT: 3, shy: { r: 20, into: 'hide' },
    rows: ['.h.', 'hek', '.h.', '.b.', '.h.', '.b.', '.h.', '.b.', '.h.'], pal: { h: '#f3ecd2', b: '#3b3b3b', e: '#000', k: '#f3ecd2' } },
  { key: 'bfly', name: '蝶魚', fine: 10, hw: 3, hh: 3, move: 'hover', react: 'flee',
    rows: ['.yyyy..', 'ywwkwy.', 'ywwkwyy', 'ywwkwyy', 'ywwwwy.', '.yyyy..'], pal: { y: '#ffd400', w: '#fff', k: '#111' } },
  { key: 'lion', contact: true, name: '獅子魚', fine: 0, hw: 5, hh: 3, move: 'hover', react: 'stay', venom: { cost: 30, text: '被獅子魚刺到' },
    prey: { keys: ['domino', 'bait', 'glass'], range: 18, speed: 70, cd: [10, 16] },
    rows: ['r.r.r.r....', '.rwrwrwr...', 'rwrwrwrwrr.', 'wrwrwrwrer.', 'rwrwrwrwrr.', '.rwrwrwr...', 'r.r.r.r....'], pal: { r: '#b3261e', w: '#fff3e0', e: '#000' } },
  { key: 'parrot', name: '鸚哥魚', fine: 20, hw: 5, hh: 3, move: 'hover', react: 'flee',
    rows: ['..tttttt..', '.ttttttet.', 'pttttttttb', 'pttttttttb', '.tttttpt..', '..tttt....'], pal: { t: '#2fc4b2', p: '#ff7fbf', b: '#ffd27a', e: '#000' } },
  { key: 'ray', name: '藍斑魟', fine: 30, hw: 7, hh: 2, left: true, move: 'still', react: 'flee', bottom: true,
    rows: ['.....ssssss.......', '..ssbsessbsss.....', 'ssssssssssssssstttt'], pal: { s: '#a08a5c', b: '#3d8bff', e: '#000', t: '#7a6843' } },
  { key: 'jelly', contact: true, name: '水母', fine: 0, hw: 3, hh: 4, move: 'cruise', react: 'stay', venom: { cost: 10, text: '被水母螫到' },
    rows: ['.jjjjj.', 'jjwjwjj', 'jjjjjjj', '.j.j.j.', '.j.j.j.', '..j.j..', '..j....', '....j..'], pal: { j: '#e6ccff', w: '#fff' } },
  { key: 'manta', rare: 'B', client: true, name: '鬼蝠魟', fine: 300, hw: 12, hh: 3, left: true, isProtected: true, move: 'cruise', react: 'flee',
    rows: ['...........dd.............', '.........dddddd...........', '.w....dddddddddddd........', '.wdddddddddddddddddddd....', 'dddddddddddddddddddddddttt', '..ddddddwwwwwwdddddd......', '......dddd....dddd........'], pal: { d: '#2b3a55', w: '#e8eef5', t: '#2b3a55' } },
  { key: 'shorse', name: '豆丁海馬', fine: 50, hw: 1.5, hh: 2.5, move: 'still', react: 'stay',
    rows: ['.p.', 'pk.', '.p.', '.pp', '..p'], pal: { p: '#ffb3d9', k: '#000' } },
  { key: 'bump', rare: 'C', client: true, name: '隆頭鸚哥魚', fine: 300, hw: 9, hh: 5, left: true, isProtected: true, move: 'cruise', react: 'flee',
    rows: ['..gggg............', '.ggggggggggggg....', '.ggggggggggggggg..', 'pggeggggggggggggt.', 'ppgggggggggggggttt', 'ppgggggggggggggttt', '.gggggggggggggggt.', '..ggggggggggggg...', '....ggggggggg.....'], pal: { g: '#3f8f8a', p: '#f2d7c9', e: '#000', t: '#2f6f6b' } },
  { key: 'napo', rare: 'C', client: true, name: '蘇眉魚', fine: 300, hw: 10, hh: 5, left: true, isProtected: true, move: 'cruise', react: 'flee',
    prey: { keys: ['urchin', 'star'], range: 45, speed: 45, cd: [12, 20] },
    rows: ['......bbbbbbb.......', '...bbbbbbbbbbbbb....', '..bbbbbbbbbbbbbbbb..', '.lbebbbbbbbbbbbbbbt.', 'llbbbwbbbwbbbwbbbttt', 'llbbbbbbbbbbbbbbbttt', '.lbbbbbbbbbbbbbbbbt.', '..bbbbbbbbbbbbbbb...', '....bbbbbbbbbbb.....'], pal: { b: '#3b7fb0', l: '#8fd0c0', t: '#2d5f8a', e: '#000', w: '#6fb0d8' } },
  { key: 'ctrig', name: '小丑砲彈', fine: 30, hw: 6, hh: 4, left: true, move: 'hover', react: 'attack', attack: { p: 0.7, tele: 0.6, speed: 100, dur: 0.8, cost: 30, text: '被砲彈魚咬' },
    prey: { keys: ['urchin'], range: 42, speed: 60, cd: [12, 20] },
    rows: ['....kkkkkk..', '..kkkkykkkk.', '.kkekkkkkkkk', 'okkkkkkkkkkt', 'okwkkwkkwkkt', '.wkwwkwwkwk.', '..wwkwwkww..', '....wwww....'], pal: { k: '#111', w: '#fff', o: '#ffb300', y: '#ffd400', e: '#ddd', t: '#ffd400' } },
  { key: 'rtooth', name: '紅牙鱗魨', fine: 20, hw: 4, hh: 3, left: true, move: 'hover', react: 'dive', hideT: 5, shy: { r: 16, into: 'dive' },
    rows: ['..nnnnn.t', '.nnnnnntt', 'rnennnnt.', 'rnnnnnnt.', '.nnnnnntt', '..nnnnn.t'], pal: { n: '#27408b', r: '#e03a3a', e: '#9cf', t: '#1b2d66' } },
  { key: 'cuke', name: '海參', fine: 5, hw: 5, hh: 2, move: 'still', react: 'stay',
    rows: ['.kkkkkkkk.', 'kkskkskkkk', 'kkkkkkkkkk', '.kkkkkkkk.'], pal: { k: '#3a2a20', s: '#7a5a42' } },
  { key: 'btip', rare: 'C', client: true, name: '黑鰭礁鯊', fine: 100, hw: 11, hh: 4, left: true, move: 'cruise', react: 'attack', attack: SHARK_ATTACK, prey: SHARK_PREY,
    rows: SHARK, pal: { s: '#7d8794', w: '#e9edf1', e: '#000', x: '#111' } },
  { key: 'wtip', rare: 'C', name: '白鰭礁鯊', fine: 100, hw: 11, hh: 4, left: true, move: 'still', react: 'attack', attack: SHARK_ATTACK, bottom: true,
    rows: SHARK, pal: { s: '#8a8f86', w: '#e9edf1', e: '#000', x: '#fff' } },
  { key: 'grey', rare: 'C', client: true, name: '灰礁鯊', fine: 100, hw: 11, hh: 4, left: true, move: 'cruise', react: 'attack', attack: SHARK_ATTACK, prey: SHARK_PREY,
    rows: SHARK, pal: { s: '#6f7a88', w: '#e9edf1', e: '#000', x: '#5a6470' } },
  { key: 'domino', name: '三斑圓雀鯛', fine: 10, hw: 2.5, hh: 2.5, left: true, move: 'hover', react: 'hide', hideT: 3,
    rows: ['.kkk.', 'kwkkk', 'kkkwk', 'kkkkk', '.kkk.'], pal: { k: '#151515', w: '#fff' } },
  { key: 'grunt', name: '黃雞魚', fine: 10, hw: 3, hh: 2, left: true, move: 'school', react: 'flee',
    school: { alt: 5, n: [9, 13], sense: 24, sepR: 6, speed: 8, sep: 50, ali: 1.0, coh: 1.2, fear: 22, travel: 2, urge: 0.15, anchor: 0.3, stay: 0 },
    rows: ['.bbbb..', 'ebbbbbt', 'sssssst', '.bbbb..'], pal: { b: '#d9c95a', s: '#7a6a2a', e: '#000', t: '#e8d84a' } },
  { key: 'goat', client: true, name: '擬羊魚', fine: 10, hw: 4, hh: 2, left: true, move: 'cruise', react: 'flee',
    rows: ['.wwwww..t', 'ewwwwwwtt', 'yyyyyyyt.', '.b.......'], pal: { w: '#f5f0e6', y: '#ffd400', b: '#fff', e: '#000', t: '#ffd400' } },
  { key: 'cuttle', name: '墨魚', fine: 30, hw: 5, hh: 3, left: true, move: 'hover', react: 'ink', fleeSpeed: 60,
    rows: ['...cccccc.', 't.cccdcccf', 'ttceccccdc', 'ttccccdccc', 't.cccccccf', '...cccccc.'], pal: { c: '#c9a27a', d: '#8a6a4a', e: '#000', t: '#a8835e', f: '#e6cfae' } },
  // 梭魚：細長。平常想移動（urge 高）、重視跟同伴同方向，所以會排成一群往前游；偶爾大家都不想動，就會原地繞圈
  { key: 'cuda', name: '暗鰭金梭魚', fine: 30, hw: 7, hh: 1, left: true, move: 'school', react: 'flee',
    school: { n: [30, 2000], nLog: [150, 0.5], sense: 42, sepR: 8, speed: 13, sep: 40, ali: 1.6, coh: 0.15, fear: 30, travel: 7, urge: 0.6, stay: 0.5},
    prey: { keys: ['bait', 'sgt', 'grunt'], range: 60, speed: 125, cd: [10, 18] },
    rows: ['essdssdssdsssk', '.sssssssss....'], pal: { s: '#cfd8e0', d: '#8792a0', e: '#000', k: '#5f6a76' } },
  // 傑克魚：很黏同伴（coh 高）、不太想移動（urge 低），所以一大群會自己繞成一顆球
  { key: 'jack', name: '傑克魚', fine: 20, hw: 3, hh: 1.5, left: true, move: 'school', react: 'flee',
    school: { n: [30, 2000], nLog: [150, 0.5], sense: 36, sepR: 6, speed: 20, sep: 45, ali: 0.9, coh: 0.5, fear: 30, travel: 5, urge: 0.12, stay: 0.4 },
    rows: ['.sss.k', 'essskk', '.sss.k'], pal: { s: '#d5dde5', e: '#000', k: '#e8c84a' } },
  { key: 'grouper', name: '石斑', fine: 50, hw: 7, hh: 4, left: true, move: 'hover', react: 'flee',
    prey: { keys: ['domino', 'bait', 'glass', 'soldier', 'sgt', 'grunt', 'crab', 'lobster'], range: 24, speed: 105, cd: [8, 14] },
    rows: ['....bbbbbb....', '..bbbdbbbdbb..', '.bebbbbdbbbbb.t', 'lbbbdbbbbbdbbtt', 'lbbbbbdbbbbbbtt', '.bbdbbbbbdbbb.t', '..bbbbbdbbbb..', '....bbbbbb....'], pal: { b: '#8a6a4a', d: '#5e4530', e: '#000', l: '#c9a27a', t: '#6e543a' } },
  { key: 'lobster', name: '龍蝦', fine: 30, hw: 5, hh: 3, left: true, move: 'still', react: 'hide', hideT: 5,
    rows: ['a.a.......', '.arrrrrr..', 'akrrrrrrrt', '.rrrrrrrtt', '..l.l.l...'], pal: { r: '#c0392b', a: '#e67e5a', k: '#000', l: '#8e2a1f', t: '#e67e5a' } },
  { key: 'snake', breath: [70, 110], name: '海蛇', fine: 0, hw: 7, hh: 2, left: true, move: 'hover', react: 'stay', venom: { cost: 100, text: '被海蛇咬' },
    prey: { keys: ['geel'], range: 40, speed: 60, cd: [12, 20] },
    rows: ['..kwkw....kwkw', 'hkw..kwkwkw..k'], pal: { h: '#e8d870', k: '#111', w: '#9fc5e8' } },
  { key: 'whale', rare: 'A', name: '鯨鯊', fine: 300, hw: 34, hh: 8, left: true, isProtected: true, move: 'cruise', react: 'stay',
    rows: whaleSharkRows(), pal: { b: '#3a5068', w: '#dfe7ee', o: '#eaf2f8', e: '#000' } },
  { key: 'bat', name: '燕魚', fine: 20, hw: 4, hh: 5, left: true, move: 'hover', react: 'flee',
    rows: ['...kk....', '..kssk...', '.ksssk...', 'kssksssk.', 'ksskssskt', 'esskssktt', 'ksskssskt', 'kssksssk.', '.ksssk...', '..kssk...', '...kk....'], pal: { s: '#d9d2c0', k: '#3a3a3a', e: '#000', t: '#3a3a3a' } },
  { key: 'clam', name: '硨磲貝', fine: 50, hw: 5, hh: 3, move: 'still', react: 'hide', hideT: 4,
    rows: ['.b.b.b.b..', 'bmbmbmbmb.', 'mmmmmmmmm.', 'sssssssss.', '.sssssss..', '..sssss...'], pal: { m: '#3d6fd6', b: '#62d6c8', s: '#cfc8b8' } },
  { key: 'crab', name: '螃蟹', fine: 5, hw: 4, hh: 3, move: 'still', react: 'hide', hideT: 5,
    rows: ['r......r', 'rr.rr.rr', '.rrkrkr.', '.rrrrrr.', 'r.r..r.r'], pal: { r: '#d35400', k: '#000' } },
  { key: 'bait', name: '小魚', fine: 5, hw: 2, hh: 1, left: true, move: 'school', react: 'flee',
    school: { n: [16, 26], sense: 26, sepR: 5, speed: 14, sep: 60, ali: 1.2, coh: 0.6, fear: 26, travel: 6, urge: 0.35, stay: 0.5 },
    rows: ['ess.', '.sst'], pal: { s: '#e6eef5', e: '#000', t: '#b8c4d0' } },
  { key: 'dolphin', breath: [14, 22], rare: 'B', name: '海豚', fine: 300, hw: 10, hh: 4, left: true, isProtected: true, move: 'school', react: 'flee',
    school: { n: [3, 5], sense: 70, sepR: 16, speed: 22, sep: 30, ali: 1.5, coh: 0.8, fear: 24, travel: 12, urge: 0.9, stay: 0 },
    prey: { keys: ['bait', 'flying', 'sgt', 'grunt'], range: 85, speed: 145, cd: [8, 14] },
    rows: ['........dd..........', '.......dddd.........', '...ddddddddddd......', '.dddeddddddddddd...t', 'bbddddddddddddddd.tt', '..wwwwwwwwwwddddddt.', '....wwwwww...ddd....', '......d.............'], pal: { d: '#6f8aa3', w: '#dfe7ee', b: '#8fa5b8', e: '#000', t: '#5d778f' } },
  { key: 'bluewhale', breath: [30, 45], rare: 'S', name: '藍鯨', fine: 300, hw: 95, hh: 11, left: true, isProtected: true, move: 'cruise', react: 'stay',
    rows: blueWhaleRows(), pal: { b: '#4f6f8f', w: '#c9d6e2', g: '#a9bccd', m: '#6f8dab', e: '#000' } },
  // 旗魚：大洋性，單獨在上層快速巡游，會繞著小魚群打轉再衝進去
  { key: 'sail', rare: 'A', name: '旗魚', fine: 100, hw: 13, hh: 4, left: true, move: 'cruise', react: 'flee', fleeSpeed: 90,
    prey: { keys: ['bait', 'flying'], range: 110, speed: 170, cd: [8, 14], seek: 150 },
    rows: ['......ddddddddd...........', '.....dddddddddddd.........', '.....dddddddddddddd......k', '......bbbbbbbbbbbbbbb...kk', 'wwwwwbebbbbbbbbbbbbbbbbkk.', '......sssssssssssssss...kk', '........ssssssssss.......k', '.........k................'],
    pal: { d: '#2b3f8a', b: '#35507a', s: '#cfd8e0', w: '#aab4c0', e: '#000', k: '#22304f' } },
  // 金槍魚：幾隻一群在中上層一直往前游，停不下來（urge 很高）
  { key: 'tuna', rare: 'B', name: '金槍魚', fine: 50, hw: 7, hh: 3, left: true, move: 'school', react: 'flee',
    school: { n: [3, 6], sense: 70, sepR: 14, speed: 26, sep: 30, ali: 1.6, coh: 0.6, fear: 28, travel: 14, urge: 0.95, stay: 0 },
    prey: { keys: ['bait', 'flying'], range: 90, speed: 150, cd: [8, 14] },
    rows: ['....k.......k.', '..bbbbbbb..kk.', '.bebbbbbbbbk..', 'ssssssssssyk..', '..sssssss..kk.', '....y.......k.'],
    pal: { b: '#27406b', s: '#d5dde5', y: '#ffd400', e: '#000', k: '#1b2d4f' } },
  // 玻璃魚：半透明的小魚，白天密密地擠在洞穴、沉船、礁棚底下的暗處
  { key: 'glass', name: '玻璃魚', fine: 5, hw: 2, hh: 1, left: true, move: 'school', react: 'flee',
    school: { alt: 3, n: [22, 30], sense: 20, sepR: 4, speed: 7, sep: 60, ali: 0.8, coh: 1.2, fear: 18, travel: 1, urge: 0.05, stay: 0, anchor: 0.5 },
    rows: ['egg.', '.ggt'], pal: { g: '#f3c98b', e: '#000', t: '#ffe9c4' } },
  // 飛魚：貼著水面成群游，受驚就跳出水面滑翔一段
  { key: 'flying', name: '飛魚', fine: 10, hw: 3.5, hh: 1.5, left: true, move: 'school', react: 'flee', leap: true,
    school: { n: [6, 10], sense: 40, sepR: 7, speed: 16, sep: 40, ali: 1.4, coh: 0.7, fear: 34, travel: 8, urge: 0.7, stay: 0 },
    rows: ['..ww...', 'ebbbbbt', '.sss..t'], pal: { b: '#3f6fb5', s: '#e6eef5', w: '#bfd6f0', e: '#000', t: '#2d4f85' } },
  /* ---------- 第二批（規則見 SPEC.md 第 8 節） ---------- */
  { key: 'cleaner', name: '裂唇魚', fine: 10, hw: 3.5, hh: 1, left: true, move: 'hover', react: 'flee', cleaner: true,
    rows: ['ewwkkkb', '.wwwbb.'], pal: { w: '#eaf4ff', k: '#111', b: '#3aa0ff', e: '#000' } },
  { key: 'remora', name: '䲟魚', fine: 20, hw: 4, hh: 1, left: true, move: 'cruise', react: 'flee', ride: ['whale', 'bluewhale', 'manta', 'turtle', 'btip', 'grey', 'mola', 'zebra'],
    rows: ['ekkkkkkt', '.wwwww..'], pal: { k: '#3a4048', w: '#d8dde2', t: '#3a4048', e: '#fff' } },
  { key: 'flounder', name: '比目魚', fine: 20, hw: 5, hh: 1.5, left: true, move: 'still', react: 'flee', bottom: true, camo: true,
    rows: ['..ssssss..', 'essdssdsst', '..ssssss..'], pal: { s: '#c2a877', d: '#9a8257', e: '#000', t: '#b39a66' } },
  { key: 'scorp', contact: true, name: '石狗公', fine: 0, hw: 4.5, hh: 2.5, left: true, move: 'still', react: 'stay', camo: true, venom: { cost: 50, text: '被石狗公刺到' },
    rows: ['..r.r.r..', '.rrdrrdr.', 'erdrrrdrr', 'rrrrdrrrt', '.rr.rr...'], pal: { r: '#8a5a4a', d: '#5e3a30', e: '#fff', t: '#a8705e' } },
  { key: 'tubeworm', name: '管蟲', fine: 5, hw: 2.5, hh: 2.5, move: 'still', react: 'hide', hideT: 4, shy: { r: 15, into: 'hide' },
    rows: ['.r.b.', 'rrrbb', '.r.b.', '.k.k.', '.k.k.'], pal: { r: '#ff5b5b', b: '#4fc3ff', k: '#8a7f72' } },
  // 鰻鯰：幼魚很黏、貼著沙地一起滾動前進，就是「鯰球」
  { key: 'catfish', contact: true, name: '鰻鯰', fine: 0, hw: 3.5, hh: 1, left: true, move: 'school', react: 'flee', venom: { cost: 30, text: '被鰻鯰刺到' },
    school: { alt: 2, n: [20, 30], sense: 22, sepR: 3.5, speed: 9, sep: 60, ali: 0.8, coh: 2.2, fear: 14, travel: 3, urge: 0.4, stay: 0.3 },
    rows: ['ekykykt', '.wwww..'], pal: { k: '#2a2a2a', y: '#ffe14d', w: '#eee', e: '#fff', t: '#2a2a2a' } },
  { key: 'angelb', name: '藍環神仙', fine: 20, hw: 4, hh: 3, left: true, move: 'hover', react: 'flee',
    rows: ['..bbbb..', '.bybyby.', 'ebybybyb', 'bbybybyt', '.bybyby.', '..bbbb..'], pal: { b: '#2b5fd9', y: '#ffd400', e: '#000', t: '#fff' } },
  { key: 'emperor', name: '皇帝神仙', fine: 30, hw: 4.5, hh: 3, left: true, move: 'hover', react: 'flee',
    rows: ['..yyyyy..', '.ybybyby.', 'ekybybyby', 'kkbybybyo', '.ybybyby.', '..yyyyy..'], pal: { y: '#ffd400', b: '#1f3fb5', k: '#111', e: '#fff', o: '#ff8a00' } },
  { key: 'idol', name: '角蝶魚', fine: 20, hw: 4, hh: 4, left: true, move: 'hover', react: 'flee',
    rows: ['.....w..', '....ww..', '..kwwyk.', 'ekkwwykk', 'wkkwwykk', '..kwwyk.', '....ww..', '.....w..'], pal: { k: '#111', w: '#fff', y: '#ffd400', e: '#ff8a00' } },
  { key: 'tang', name: '粗皮鯛', fine: 10, hw: 3.5, hh: 2, left: true, move: 'school', react: 'flee', bite: { p: 0.3, cost: 10, text: '被粗皮鯛割到' },
    school: { n: [6, 10], sense: 30, sepR: 7, speed: 10, sep: 50, ali: 1.0, coh: 0.8, fear: 22, travel: 3, urge: 0.3, stay: 0, anchor: 0.15 },
    rows: ['.bbbbb.', 'ebbbbby', 'bbbbbby', '.bbbb..'], pal: { b: '#3f4f8f', y: '#ffd400', e: '#fff' } },
  { key: 'box', name: '箱魨', fine: 20, hw: 3, hh: 2.5, left: true, move: 'hover', react: 'flee', fleeSpeed: 14,
    rows: ['.yyyy.', 'eykyyy', 'yyyyky', 'ykyyyt', '.yyyy.'], pal: { y: '#ffd400', k: '#111', e: '#000', t: '#e8b800' } },
  { key: 'porc', name: '刺河豚', fine: 20, hw: 4.5, hh: 3, left: true, move: 'hover', react: 'puff', fleeSpeed: 8, spiky: { cost: 10, text: '被刺河豚刺到' },
    rows: ['.s.s.s...', 'sbbbbbbs.', 'ebbbbbbbt', 'bbbbbbbbt', 'swwwwwws.', '.s.s.s...'], pal: { b: '#c2a877', w: '#f5efe0', s: '#6e5a3a', e: '#000', t: '#9a8257' } },
  { key: 'squirt', name: '海鞘', fine: 5, hw: 2, hh: 2.5, move: 'still', react: 'stay',
    rows: ['.yy.', 'ykky', 'yyyy', 'ywwy', '.yy.'], pal: { y: '#ffd400', k: '#333', w: '#fff' } },
  { key: 'soldier', name: '金鱗魚', fine: 10, hw: 3, hh: 2, left: true, move: 'school', react: 'flee',
    school: { alt: 3, n: [5, 8], sense: 20, sepR: 6, speed: 5, sep: 50, ali: 0.6, coh: 1.0, fear: 16, travel: 1, urge: 0.05, stay: 0, anchor: 0.6 },
    rows: ['.rrrr.', 'ekrrrt', 'rrrrrt', '.rrr..'], pal: { r: '#e03a3a', k: '#111', e: '#fff', t: '#ff8a8a' } },
  { key: 'bigeye', name: '大眼鯛', fine: 10, hw: 3.5, hh: 2.5, left: true, move: 'hover', react: 'flee',
    rows: ['..rrrr.', '.rrrrrt', 'ekkrrrt', '.rrrrrt', '..rrrr.'], pal: { r: '#c8322a', k: '#111', e: '#fff', t: '#e86a5a' } },
  { key: 'shrimp', name: '清潔蝦', fine: 10, hw: 3, hh: 1.5, left: true, move: 'still', react: 'stay', cleaner: true,
    rows: ['w.....', 'wrwrwr', '.r.r..'], pal: { r: '#e03a3a', w: '#fff' } },
  { key: 'zebra', rare: 'B', name: '豹紋鯊', fine: 100, hw: 12, hh: 3, left: true, move: 'still', react: 'flee', fleeSpeed: 30, bottom: true,
    rows: ['......ss................', '..ssssssssssss..........', '.sekskssksskssssss......', 'ssssskssksskssssssssssss', '..wwwwwwwwwww...ssssssss', '....s...s...............'],
    pal: { s: '#c9b27a', k: '#3a2a1a', w: '#efe6cf', e: '#000' } },
  // 雙髻鯊：成群在中上層，很怕人（fear 很大），要很有技巧才摸得到
  { key: 'hammer', rare: 'A', name: '雙髻鯊', fine: 200, hw: 10, hh: 4, left: true, move: 'school', react: 'flee',
    school: { n: [5, 8], sense: 90, sepR: 22, speed: 18, sep: 30, ali: 1.4, coh: 0.5, fear: 58, travel: 10, urge: 0.85, stay: 0 },
    rows: ['..........x.........', '.........xs........x', 's.......sss.......xs', 'sssssssssssssss..ss.', 'sessssssssssssssss..', 's..wwwwwwwwwsssss...', '......xs.........s..', '.......x..........x.'],
    pal: { s: '#7d8794', w: '#e9edf1', e: '#000', x: '#5a6470' } },
  { key: 'mola', rare: 'A', name: '翻車魚', fine: 150, hw: 7, hh: 7.5, left: true, move: 'cruise', react: 'flee', fleeSpeed: 22, client: true,
    rows: ['.......gg.....', '......ggg.....', '......ggg.....', '.....gggg.....', '...ggggggggg..', '.gggggggggggg.', 'geggggggggggww', 'ggggggggggggww', 'wgggggggggggww', '.wwggggggggww.', '...wwwwwwww...', '.....wwww.....', '......www.....', '......www.....', '.......ww.....'],
    pal: { g: '#8f9aa6', w: '#d5dde5', e: '#000' } },
  { key: 'mobula', rare: 'B', name: '蝠鱝', fine: 50, hw: 8, hh: 2.5, left: true, move: 'school', react: 'flee',
    school: { n: [4, 7], sense: 80, sepR: 18, speed: 20, sep: 30, ali: 1.5, coh: 0.6, fear: 30, travel: 12, urge: 0.9, stay: 0 },
    rows: ['......dd........', '..dddddddd......', 'wddddddddddddttt', '..ddwwwwdd......', '......dd........'], pal: { d: '#3b4a66', w: '#e8eef5', t: '#3b4a66' } },
  { key: 'frog', name: '躄魚', fine: 50, hw: 3.5, hh: 3, left: true, move: 'still', react: 'stay', camo: true,
    prey: { keys: ['domino', 'glass', 'bait'], range: 12, speed: 140, cd: [10, 18] },
    rows: ['.l.....', '.ooo...', 'oooooo.', 'eoooooo', 'ooooo.o', '.o.o...'], pal: { o: '#e8a030', l: '#fff', e: '#000' } },
  { key: 'leaf', name: '葉魚', fine: 30, hw: 2.5, hh: 3, left: true, move: 'still', react: 'stay', camo: true,
    rows: ['..y..', '.yyy.', 'eyyy.', 'yyyyy', '.yyy.', '..y..'], pal: { y: '#d9c060', e: '#000' } },
  { key: 'hermit', name: '寄居蟹', fine: 5, hw: 3, hh: 2, left: true, move: 'still', react: 'hide', hideT: 4,
    rows: ['..ss..', '.sdss.', 'rrsss.', 'r.r...'], pal: { s: '#d8c8a8', d: '#a89878', r: '#d35400' } },
  { key: 'crinoid', name: '海百合', fine: 5, hw: 3.5, hh: 3, move: 'still', react: 'stay',
    rows: ['y.y.y.y', '.y.y.y.', 'y.yyy.y', '.yyyyy.', '..yyy..', '...k...'], pal: { y: '#ffd400', k: '#333' } },
  /* ---------- 第三批（規則見 SPEC.md 第 8 節） ---------- */
  { key: 'titan', name: '褐擬鱗魨', fine: 30, hw: 5.5, hh: 3.5, left: true, move: 'hover', react: 'attack', guard: { r: 46, cone: true },
    attack: { p: 0.8, tele: 0.5, speed: 110, dur: 0.8, cost: 30, text: '被砲彈魚咬' }, prey: { keys: ['urchin', 'star', 'cots'], range: 40, speed: 55, cd: [12, 20] },
    rows: ['...gggggg..', '.gggygggggk', 'gegggggggkk', 'yygggygggkk', '.gggggggggk', '..gggggg..k', '....gg.....'], pal: { g: '#4f7a5a', y: '#ffd400', k: '#20242c', e: '#000' } },
  { key: 'trumpet', name: '管口魚', fine: 20, hw: 8, hh: 1, left: true, move: 'cruise', react: 'flee', ride: ['parrot', 'grouper', 'napo', 'bump', 'goat'],
    prey: { keys: ['domino', 'glass', 'cardinal'], range: 16, speed: 110, cd: [8, 14] },
    rows: ['yyyyeyyyyyyyyykk', '...yyyyyyyyyyy..'], pal: { y: '#e8d44a', e: '#000', k: '#111' } },
  { key: 'cornet', name: '馬鞭魚', fine: 20, hw: 10, hh: 1, left: true, move: 'cruise', react: 'flee',
    rows: ['sssssesssssssssssstt', '....ssssssssssss....'], pal: { s: '#9fb8c8', e: '#000', t: '#6f8aa3' } },
  { key: 'goby', name: '鰕虎', fine: 10, hw: 3, hh: 1, left: true, move: 'still', react: 'hide', hideT: 4, shy: { r: 22, into: 'hide' },
    rows: ['ewowot', '.wwww.'], pal: { w: '#f3ecd2', o: '#ff8a00', e: '#000', t: '#d8cfae' } },
  { key: 'pshrimp', name: '槍蝦', fine: 10, hw: 2, hh: 1, left: true, move: 'still', react: 'hide', hideT: 4, shy: { r: 26, into: 'hide' },
    rows: ['r.rr', '.rr.'], pal: { r: '#c8553d' } },
  { key: 'squid', name: '軟絲', fine: 30, hw: 5, hh: 2, left: true, move: 'school', react: 'ink',
    school: { n: [4, 7], sense: 50, sepR: 11, speed: 8, sep: 40, ali: 1.4, coh: 0.6, fear: 30, travel: 4, urge: 0.3, stay: 0.3 },
    rows: ['...cccccc.', 't.ccccccce', 'ttcccccce.', 't..cccc...'], pal: { c: '#e9dfd0', t: '#cbb9a0', e: '#000' } },
  { key: 'mantis', name: '蝦蛄', fine: 20, hw: 4, hh: 1.5, left: true, move: 'still', react: 'hide', hideT: 4, bite: { p: 0.6, cost: 30, text: '被蝦蛄打到' },
    rows: ['g.g.....', 'gggggggg', '.r.r.r..'], pal: { g: '#2fbf71', r: '#e03a3a' } },
  { key: 'farmer', name: '雀鯛', fine: 5, hw: 2.5, hh: 2, left: true, move: 'hover', react: 'hide', hideT: 3, guard: { r: 14 },
    attack: { p: 0, tele: 0.25, speed: 80, dur: 0.4, cost: 2, text: '被雀鯛啄' },
    rows: ['.kkk.', 'ekkkk', 'kkkkt', '.kkk.'], pal: { k: '#3a2f2a', e: '#ffd400', t: '#5a4a40' } },
  { key: 'bluering', name: '藍環章魚', fine: 0, hw: 2.5, hh: 2, move: 'still', react: 'stay', camo: true, venom: { cost: 300, text: '被藍環章魚咬' },
    rows: ['.yyy.', 'ybyby', 'yyyyy', 'y.y.y'], pal: { y: '#d9c060', b: '#2b6fff' } },
  { key: 'cone', name: '芋螺', fine: 0, hw: 2.5, hh: 1.5, move: 'still', react: 'stay', venom: { cost: 200, text: '被芋螺螫到' },
    rows: ['.wow.', 'wowow', '.www.'], pal: { w: '#f5efe0', o: '#a8693f' } },
  { key: 'cots', name: '棘冠海星', fine: 0, hw: 4.5, hh: 2.5, move: 'still', react: 'stay', contact: true, venom: { cost: 30, text: '被棘冠海星刺到' },
    rows: ['r.r.r.r.r', '.rpppppr.', 'rppppppr.', '.rpppppr.', 'r.r.r.r.r'], pal: { r: '#c0392b', p: '#6a4c93' } },
  { key: 'anthias', name: '金花鱸', fine: 5, hw: 2, hh: 1, left: true, move: 'school', react: 'flee',
    school: { alt: 5, n: [18, 26], sense: 22, sepR: 5, speed: 6, sep: 60, ali: 0.6, coh: 0.8, fear: 24, travel: 1, urge: 0.05, stay: 0, anchor: 0.4 },
    rows: ['eoo.', '.oop'], pal: { o: '#ff8a3c', p: '#ff5fd0', e: '#000' } },
  { key: 'fusilier', name: '烏尾鮗', fine: 10, hw: 3, hh: 1, left: true, move: 'school', react: 'flee',
    school: { n: [14, 22], sense: 36, sepR: 6, speed: 24, sep: 50, ali: 1.6, coh: 0.7, fear: 28, travel: 12, urge: 0.9, stay: 0 },
    rows: ['ebbbby', '.ssss.'], pal: { b: '#3aa0ff', s: '#e6eef5', y: '#ffd400', e: '#000' } },
  { key: 'snapper', name: '四線笛鯛', fine: 10, hw: 3.5, hh: 2, left: true, move: 'school', react: 'flee',
    school: { n: [10, 16], sense: 26, sepR: 7, speed: 6, sep: 50, ali: 1.0, coh: 1.0, fear: 22, travel: 2, urge: 0.1, stay: 0, anchor: 0.3 },
    rows: ['.yyyyy.', 'eybybyt', 'ybybyyt', '.yyyy..'], pal: { y: '#ffd400', b: '#4fc3ff', e: '#000', t: '#e8b800' } },
  { key: 'sweetlips', name: '胡椒鯛', fine: 20, hw: 4.5, hh: 2.5, left: true, move: 'hover', react: 'flee',
    rows: ['..yyyyy..', '.ykykykyt', 'eykykykyt', 'yykykykyt', '..wwwww..'], pal: { y: '#ffe14d', k: '#111', w: '#fff', e: '#000', t: '#e8b800' } },
  { key: 'cardinal', name: '天竺鯛', fine: 5, hw: 2, hh: 1.5, left: true, move: 'school', react: 'flee',
    school: { alt: 3, n: [6, 10], sense: 16, sepR: 4, speed: 4, sep: 60, ali: 0.5, coh: 1.2, fear: 14, travel: 1, urge: 0.05, stay: 0, anchor: 0.7 },
    rows: ['.oo.', 'eoot', '.oo.'], pal: { o: '#f2b38a', e: '#000', t: '#d99a70' } },
  { key: 'needle', name: '鶴鱵', fine: 10, hw: 5, hh: 1, left: true, move: 'school', react: 'flee',
    school: { n: [4, 7], sense: 50, sepR: 10, speed: 14, sep: 40, ali: 1.4, coh: 0.6, fear: 30, travel: 6, urge: 0.6, stay: 0 },
    rows: ['wwwessssst'], pal: { w: '#cfd8e0', s: '#9fd0e8', e: '#000', t: '#6fa8c8' } },
  { key: 'gt', rare: 'C', name: '牛港鰺', fine: 50, hw: 8, hh: 4, left: true, move: 'cruise', react: 'flee', fleeSpeed: 70, curious: true,
    prey: { keys: ['bait', 'fusilier', 'sgt'], range: 80, speed: 150, cd: [9, 16] },
    rows: ['......ss........', '....ssssss....k.', '..sssssssssss.kk', '.sesssssssssskk.', 'sssssssssssssk..', '.swwwwwwwwwss.kk', '...wwwwwww....k.', '.....s..........'], pal: { s: '#aab4c0', w: '#e9edf1', k: '#3a4048', e: '#000' } },
  { key: 'hawksbill', breath: [50, 80], rare: 'C', name: '玳瑁', fine: 300, hw: 8, hh: 4, isProtected: true, move: 'still', react: 'surface',
    rows: TURTLE_ROWS, pal: { g: '#a8793f', d: '#5e3a1a', l: '#e8c98a', e: '#000' } },
  { key: 'thresher', rare: 'A', name: '長尾鯊', fine: 150, hw: 15, hh: 4.5, left: true, move: 'cruise', react: 'flee', fleeSpeed: 100, client: true,
    prey: { keys: ['bait', 'fusilier', 'jack'], range: 90, speed: 140, cd: [9, 16], seek: 130 },
    rows: ['..........x.................kk', '.........xs...............kkk.', '........sss.............kkk...', '..ssssssssssssss......kkk.....', '.sesssssssssssssssskkkk.......', 'sssswwwwwwwwwssssss...........', '..wwwwwwwwwww....ss...........', '......xs..........s...........', '.......x......................'],
    pal: { s: '#5f6f86', w: '#e9edf1', e: '#000', x: '#48566a', k: '#5f6f86' } },
  { key: 'nurse', rare: 'B', name: '護士鯊', fine: 100, hw: 11, hh: 2.5, left: true, move: 'still', react: 'flee', fleeSpeed: 28, bottom: true,
    rows: ['.......ss......ss.....', '..sssssssssssssssss...', 'sesssssssssssssssssssk', '.ssssssssssss....sskkk', '..s...s...............'], pal: { s: '#b08a5a', e: '#000', k: '#8a6a40' } },
  { key: 'humpback', breath: [30, 45], rare: 'S', name: '大翅鯨', fine: 300, hw: 70, hh: 10, left: true, isProtected: true, move: 'cruise', react: 'stay',
    rows: blueWhaleRows(150, 28), pal: { b: '#2f3640', w: '#e8eef5', g: '#c9d6e2', m: '#4a5563', e: '#000' } },
  { key: 'sperm', breath: [60, 90], rare: 'S', name: '抹香鯨', fine: 300, hw: 70, hh: 11, left: true, isProtected: true, move: 'cruise', react: 'stay',
    rows: blueWhaleRows(150, 30), pal: { b: '#6b6258', w: '#8a8076', g: '#7a7066', m: '#5a5148', e: '#000' } },
  { key: 'orca', breath: [20, 30], rare: 'S', name: '虎鯨', fine: 300, hw: 15, hh: 4.5, left: true, isProtected: true, move: 'school', react: 'flee',
    school: { n: [2, 4], sense: 110, sepR: 28, speed: 22, sep: 30, ali: 1.5, coh: 0.6, fear: 26, travel: 12, urge: 0.9, stay: 0 },
    prey: { keys: ['tuna', 'dolphin'], range: 100, speed: 150, cd: [12, 20] },
    rows: ['.............kk...............', '............kkk...............', '....kkkkkkkkkkkkkkkk..........', '..kkkkwwkkkkkkkkkkkkkkk.....kk', '.kkekkwwkkkkkkkkkkkkkkkkk..kkk', 'kkkkkkkkkkkkkkkkkkkkkkkkkkkkk.', '.wwwwwwwwwwwwwwkkkkkkkk....kkk', '...wwwwwwwwww...............kk', '.......kk.....................'],
    pal: { k: '#15181d', w: '#f2f4f6', e: '#fff' } },
  { key: 'unicorn', name: '鼻魚', fine: 10, hw: 4.5, hh: 2.5, left: true, move: 'school', react: 'flee',
    school: { n: [5, 8], sense: 34, sepR: 9, speed: 10, sep: 50, ali: 1.1, coh: 0.7, fear: 24, travel: 4, urge: 0.3, stay: 0.2 },
    rows: ['...ggggg.', 'w.gggggg.', 'wgegggggk', '..ggggggk', '...gggg..'], pal: { g: '#6f8aa3', w: '#cfd8e0', e: '#000', k: '#3a4048' } },
  { key: 'seahare', name: '海兔', fine: 5, hw: 3, hh: 1.5, left: true, move: 'still', react: 'ink', fleeSpeed: 3, bottom: true,
    rows: ['b..b..', '.bbbb.', 'bbdbbb'], pal: { b: '#8a6a4a', d: '#5e4530' } },
  { key: 'flatworm', name: '扁蟲', fine: 5, hw: 3, hh: 1, move: 'still', react: 'stay',
    rows: ['.oooo.', 'okookk'], pal: { o: '#ff8a00', k: '#111' } },
  { key: 'dancer', name: '西班牙舞孃', fine: 30, hw: 4, hh: 2, move: 'still', react: 'flee', fleeSpeed: 12, bottom: true,
    rows: ['.rrrrrr.', 'rwrrrrwr', 'rrrrrrrr', '.w.rr.w.'], pal: { r: '#e0203a', w: '#fff' } },
  { key: 'cowrie', name: '寶螺', fine: 10, hw: 2.5, hh: 1.5, move: 'still', react: 'hide', hideT: 3,
    rows: ['.bbb.', 'bwbwb', '.sss.'], pal: { b: '#a8693f', w: '#fff', s: '#f5efe0' } },
  { key: 'seaapple', name: '海蘋果', fine: 5, hw: 2.5, hh: 2.5, move: 'still', react: 'stay',
    rows: ['y.y.y', '.rrr.', 'rprpr', 'rrrrr', '.rrr.'], pal: { r: '#e03a3a', p: '#6a4c93', y: '#ffd400' } },
  { key: 'seapen', name: '海筆', fine: 5, hw: 1.5, hh: 3.5, move: 'still', react: 'hide', hideT: 4, shy: { r: 12, into: 'hide' },
    rows: ['.o.', 'ooo', 'ooo', 'ooo', '.o.', '.k.', '.k.'], pal: { o: '#ff9a3c', k: '#c9b07a' } },
  { key: 'banner', name: '關刀', fine: 10, hw: 3.5, hh: 4, left: true, move: 'school', react: 'flee',
    school: { alt: 10, n: [8, 14], sense: 30, sepR: 9, speed: 7, sep: 50, ali: 1.0, coh: 0.8, fear: 22, travel: 2, urge: 0.15, stay: 0, anchor: 0.2 },
    rows: ['....w..', '...ww..', '.kwwkw.', 'ekwwkwy', 'wkwwkwy', '.kwwkw.', '..ww...', '..yy...'], pal: { k: '#111', w: '#fff', y: '#ffd400', e: '#000' } },
  { key: 'regal', name: '帝王神仙', fine: 30, hw: 4, hh: 3, left: true, move: 'hover', react: 'flee',
    rows: ['..yyyy..', '.ybwbwy.', 'eybwbwyy', 'yybwbwyt', '.ybwbwy.', '..bbbb..'], pal: { y: '#ffb300', b: '#1f3fb5', w: '#fff', e: '#000', t: '#ffd400' } },
  { key: 'threespot', name: '黃新娘', fine: 20, hw: 3.5, hh: 3, left: true, move: 'hover', react: 'flee',
    rows: ['..yyy..', '.yyyyy.', 'bykyyyy', 'byyyyyt', '.yyyyy.', '..kkk..'], pal: { y: '#ffd400', b: '#3aa0ff', k: '#111', t: '#e8b800' } },
  // ---- 第四批：梭魚細分（習性查證見 SPEC「第四批生物」） ----
  { key: 'bcuda', name: '巴拉金梭魚', fine: 80, hw: 9, hh: 2, left: true, move: 'cruise', react: 'flee', fleeSpeed: 75, curious: true,
    bite: { p: 0.5, cost: 80, text: '被巴拉金梭魚咬' },
    prey: { keys: ['bait', 'fusilier', 'sgt'], range: 70, speed: 140, cd: [10, 18] },
    rows: ['..dddddddddddd....', 'essssssssssssss.kk', '.wwwwbwwwbwwbww.k.', '....w.....w.....kk'], pal: { s: '#cfd8e0', d: '#6f7a86', w: '#e9edf1', b: '#2a2f36', k: '#3a4048', e: '#000' } },
  { key: 'pcuda', name: '斑條金梭魚', fine: 50, hw: 8, hh: 1.5, left: true, move: 'school', react: 'flee',
    school: { n: [3, 8], sense: 42, sepR: 10, speed: 10, sep: 40, ali: 1.6, coh: 0.15, fear: 30, travel: 5, urge: 0.4, stay: 0.5 },
    rows: ['esdsdsdsdsdsds.y', '.sssssssssssssyy', '...w....w......y'], pal: { s: '#cfd8e0', d: '#7c8794', w: '#e9edf1', y: '#e8c930', e: '#000' } },
  { key: 'ycuda', name: '黃尾金梭魚', fine: 10, hw: 3.5, hh: 1, left: true, move: 'school', react: 'flee',
    school: { n: [20, 60], sense: 30, sepR: 5, speed: 14, sep: 40, ali: 1.6, coh: 0.2, fear: 55, travel: 6, urge: 0.5, stay: 0.5 },
    rows: ['esssssy', '.sss..y'], pal: { s: '#cfd8e0', y: '#e8c930', e: '#000' } },
  { key: 'ecuda', name: '大眼金梭魚', fine: 20, hw: 5, hh: 1, left: true, move: 'school', react: 'flee',
    school: { n: [20, 600], nLog: [80, 0.5], sense: 34, sepR: 6, speed: 9, sep: 40, ali: 1.6, coh: 0.2, fear: 30, travel: 4, urge: 0.25, stay: 0.6 },
    rows: ['eesssssssk', '.sbssss..k'], pal: { s: '#c9d3dc', b: '#1c2026', k: '#5f6a76', e: '#000' } },
  // ---- 第五批（習性查證見 SPEC「第五批生物」）：每一種各畫各的 ----
  { key: 'bluefin', name: '藍鰭鰺', fine: 30, hw: 8, hh: 3.5, left: true, move: 'cruise', react: 'flee', fleeSpeed: 70,
    prey: { keys: ['bait', 'anthias', 'sgt'], range: 70, speed: 145, cd: [9, 16] },
    rows: ['.....kk.........', '...ssssss....k..', '.sssssssssss.kk.', 'essssssssssskk..', '.swwwwwwwwss.kk.', '...wwwwww....k..', '.....kk.........'], pal: { s: '#a8c0d0', w: '#e9edf1', k: '#2f6fd0', e: '#000' } },
  { key: 'golden', name: '無齒鰺', fine: 30, hw: 5.5, hh: 2.5, left: true, move: 'school', react: 'flee',
    school: { n: [4, 10], sense: 50, sepR: 9, speed: 12, sep: 40, ali: 1.6, coh: 0.3, fear: 28, travel: 8, urge: 0.7, stay: 0.2, alt: 4, escort: true },
    rows: ['...aaaa....', '.abaabaab.t', 'eabaabaabtt', '.abaabaab.t', '...aaaa....'], pal: { a: '#f0d040', b: '#3a3020', t: '#c8a820', e: '#000' } },
  { key: 'runner', name: '雙帶鰺', fine: 20, hw: 6, hh: 1.5, left: true, move: 'school', react: 'flee',
    school: { n: [12, 30], sense: 44, sepR: 8, speed: 24, sep: 40, ali: 1.8, coh: 0.2, fear: 32, travel: 14, urge: 0.95, stay: 0 },
    rows: ['.aaaaaaaaa.t', 'ebbbbbbbbbtt', '.cccccccc..t'], pal: { a: '#3f6f9f', b: '#f0d040', c: '#e9edf1', t: '#d8c040', e: '#000' } },
  { key: 'silvertip', rare: 'B', name: '銀鰭鯊', fine: 150, hw: 11, hh: 4.5, left: true, move: 'cruise', react: 'attack', attack: SHARK_ATTACK, prey: SHARK_PREY,
    rows: ['.........xx...........', '.........ss..........x', '........sss.........ss', '..ssssssssssssss...ss.', '.sesssssssssssssssss..', 'sssswwwwwwwwwssssss...', '..wwwwwwwwwww....ss...', '......sx..........ss..', '.......x............x.'], pal: { s: '#7a8490', w: '#e9edf1', e: '#000', x: '#fff' } },
  { key: 'lemon', rare: 'B', name: '檸檬鯊', fine: 150, hw: 11, hh: 4, left: true, move: 'cruise', react: 'flee', fleeSpeed: 40,
    bite: { p: 0.6, cost: 150, text: '被檸檬鯊咬' }, prey: { keys: ['ray', 'goat', 'flounder'], range: 50, speed: 110, cd: [12, 20] },
    rows: ['........ss.....ss.....', '.......sss....sss....s', '..ssssssssssssssss..ss', '.sesssssssssssssssss..', 'sssswwwwwwwwwwsssss...', '.swwwwwwwwwwww...ss...', '.....ss.......s...ss..', '......s.............s.'], pal: { s: '#b8a868', w: '#efe8c8', e: '#000' } },
  { key: 'tiger', rare: 'A', name: '虎鯊', fine: 300, hw: 15, hh: 6, left: true, move: 'cruise', react: 'attack', attack: { ...SHARK_ATTACK, cost: 300, text: '被虎鯊咬' },
    prey: { keys: ['turtle', 'hawksbill', 'ray'], range: 90, speed: 120, cd: [14, 24] },
    rows: barRows(scaleRows(['.........s............', '........sss..........s', '.......ssss.........ss', '.sssssssssssssss...ss.', 'sesssssssssssssssss...', 'sssswwwwwwwwwssssss...', '.swwwwwwwwwww....ss...', '.....ss...........ss..', '......s.............s.'], 1.4), 's', 'k', 4), pal: { s: '#7f8a80', w: '#eef0e8', k: '#4a544c', e: '#000' } },
  { key: 'wobbe', rare: 'C', name: '葉鬚鯊', fine: 100, hw: 10, hh: 2.5, left: true, move: 'still', react: 'stay', camo: true,
    bite: { p: 0.7, cost: 100, text: '被葉鬚鯊咬' }, prey: { keys: ['soldier', 'glass'], range: 14, speed: 150, cd: [10, 18] },
    rows: ['....aaaa....aa......', 'ffaaabaaabaaaaaaa...', 'eaabaaabaaabaaaaaaat', 'ffaaaaaaaaaaa..aaatt', '....f...f...........'], pal: { a: '#b89a6a', b: '#6a4a2a', f: '#d8c8a0', t: '#9a7a4a', e: '#000' } },
  { key: 'eagle', rare: 'C', name: '眼斑鷂鱝', fine: 80, hw: 10, hh: 2.5, left: true, move: 'cruise', react: 'flee', fleeSpeed: 60,
    rows: ['.......aa.............', '...aaaaaaaa...........', 'caabaabaabaaatttttttt.', '...aacccaa............', '.......aa.............'], pal: { a: '#3f5a5a', b: '#e8f0f0', c: '#f4f8f8', t: '#2a3a3a' } },
  { key: 'wedge', rare: 'B', name: '琵琶鱝', fine: 150, hw: 11, hh: 2.5, left: true, move: 'still', react: 'flee', fleeSpeed: 35, bottom: true,
    rows: ['..........aa......a...', '....aaaaaaaaaa...aa...', 'caaaeaaaaaaaaaaaaaaaat', '..aaaaaaaaaccc...att..', '....c.................'], pal: { a: '#a89878', c: '#e8e0c8', t: '#8a7a5a', e: '#000' } },
  { key: 'raccoon', name: '月斑蝴蝶魚', fine: 10, hw: 3.5, hh: 3, left: true, move: 'hover', react: 'flee',
    rows: ['..aaa..', '.kaaab.', 'ewkaaat', 'akkabat', '.aaaab.', '..aaa..'], pal: { a: '#e8a020', b: '#5a3a10', k: '#111', w: '#fff', e: '#111', t: '#ffd400' } },
  { key: 'threadfin', name: '揚旛蝴蝶魚', fine: 10, hw: 4, hh: 3, left: true, move: 'hover', react: 'flee',
    rows: ['.....y..', '..aaay..', '.aaabyy.', 'ekabbyyt', '.kabyyyt', '..ayyy..'], pal: { a: '#f4f4f4', b: '#b0b0b0', k: '#111', e: '#000', y: '#ffd400', t: '#ffd400' } },
  { key: 'longnose', name: '黃鑷口魚', fine: 10, hw: 4.5, hh: 3, left: true, move: 'hover', react: 'flee',
    rows: ['....yyy..', '...yyyyy.', 'eekyyyyyt', '..kyyyyyt', '...yyyyo.', '....yyy..'], pal: { y: '#ffd400', k: '#111', e: '#d8d8d8', o: '#111', t: '#fff' } },
  { key: 'koran', name: '藍紋神仙', fine: 30, hw: 4.5, hh: 3, left: true, move: 'hover', react: 'flee',
    rows: ['..aaaaa..', '.aababaa.', 'eaabababt', 'aaabababt', '.aababaa.', '..aaaaa..'], pal: { a: '#2f5f6a', b: '#3f9fd0', t: '#3f9fd0', e: '#000' } },
  { key: 'coralbeauty', name: '雙棘刺尻魚', fine: 10, hw: 2.5, hh: 2, left: true, move: 'hover', react: 'hide', hideT: 4, shy: { r: 18, into: 'hide' },
    rows: ['.aaa.', 'eaabt', 'aabbt', '.aaa.'], pal: { a: '#3a2fa0', b: '#ff8a3a', t: '#3a2fa0', e: '#000' } },
  { key: 'mousegr', name: '老鼠斑', fine: 80, hw: 6.5, hh: 3.5, left: true, move: 'hover', react: 'flee',
    prey: { keys: ['domino', 'bait', 'crab'], range: 22, speed: 100, cd: [9, 16] },
    rows: ['.....aaaaaa..', '...aadaadaaa.', '.aaadaaaadaat', 'eaadaadaaaatt', '.aaaadaadaaat', '...adaaaada..', '.....aaaa....'], pal: { a: '#e8e4dc', d: '#111', t: '#d0ccc4', e: '#000' } },
  { key: 'coraltrout', name: '東星斑', fine: 80, hw: 7, hh: 3, left: true, move: 'hover', react: 'flee',
    prey: { keys: ['anthias', 'sgt', 'cardinal'], range: 26, speed: 110, cd: [8, 14] },
    rows: ['...aaaaaaaa...', '.aabaaabaaaa.t', 'eaaaabaaabaatt', '.abaaaabaaaa.t', '..aaabaaaba...', '....aaaaa.....'], pal: { a: '#d8452a', b: '#3aa0ff', t: '#b83a22', e: '#000' } },
  { key: 'hind', name: '青星九刺鮨', fine: 30, hw: 4.5, hh: 2.5, left: true, move: 'hover', react: 'flee',
    prey: { keys: ['anthias'], range: 22, speed: 105, cd: [8, 14] },
    rows: ['..aaaaa..', '.abaabaa.', 'eaabaabat', '.abaabaat', '..aaaaa..'], pal: { a: '#e0402a', b: '#3aa0ff', t: '#c0301e', e: '#000' } },
  { key: 'bohar', name: '白斑笛鯛', fine: 30, hw: 6.5, hh: 3, left: true, move: 'cruise', react: 'flee', fleeSpeed: 60,
    prey: { keys: ['fusilier', 'anthias'], range: 50, speed: 125, cd: [9, 16] },
    rows: ['...aaaaaa....', '.aaaaaaaaa.t.', 'eaaabaaabaatt', 'aaaaaaaaaaatt', '.acccccccc.t.', '...cccc......'], pal: { a: '#8a3a2a', b: '#f0e0d0', c: '#b06050', t: '#5a2218', e: '#000' } },
  { key: 'macolor', name: '黑背羽鰓笛鯛', fine: 20, hw: 3.5, hh: 2, left: true, move: 'school', react: 'flee',
    school: { n: [10, 25], sense: 34, sepR: 7, speed: 8, sep: 40, ali: 1.4, coh: 0.25, fear: 26, travel: 3, urge: 0.2, stay: 0.6 },
    rows: ['.aaaaa.', 'eabaaat', 'aaabaat', '.cccc..'], pal: { a: '#22262c', b: '#e8e8e8', c: '#8a9098', t: '#22262c', e: '#fff' } },
  { key: 'bullethead', name: '藍頭綠鸚哥魚', fine: 10, hw: 5, hh: 2.5, left: true, move: 'school', react: 'flee',
    school: { n: [6, 14], sense: 36, sepR: 9, speed: 10, sep: 40, ali: 1.4, coh: 0.25, fear: 26, travel: 5, urge: 0.5, stay: 0.3, alt: 5 },
    rows: ['..aaaaaa..', '.aaaaaaaa.', 'paeaaaaaat', 'paaaccaatt', '..aaaaaa..'], pal: { a: '#2f9f8f', c: '#e8d070', p: '#f2d7c9', t: '#1f7f70', e: '#000' } },
  { key: 'bicolor', name: '雙色鸚哥魚', fine: 30, hw: 7, hh: 3.5, left: true, move: 'hover', react: 'flee',
    rows: ['...aaaaaaa....', '.aaaaaaaaaaa..', 'paaeaaaaaaaaat', 'ppaaaccccaaatt', '.aaaccccccaat.', '..aaaaaaaaa...', '....aaaaa.....'], pal: { a: '#2f8fa8', c: '#e87aa0', p: '#f2d7c9', t: '#1f6f88', e: '#000' } },
  { key: 'moonwrasse', name: '新月錦魚', fine: 10, hw: 5, hh: 1.5, left: true, move: 'hover', react: 'flee',
    rows: ['.aaaaaaa.t', 'ebabababat', '.aaaaaaa.t'], pal: { a: '#2fa870', b: '#3f7fd0', t: '#ffd400', e: '#d04a8a' } },
  { key: 'coris', name: '蓋馬氏盔魚', fine: 10, hw: 4.5, hh: 1.5, left: true, move: 'hover', react: 'flee',
    rows: ['.abababa.', 'eaaaaaaat', '.abababa.'], pal: { a: '#c8502a', b: '#3aa0ff', t: '#ffd400', e: '#000' } },
  { key: 'maskray', name: '東方新魟', fine: 30, hw: 6.5, hh: 1.5, left: true, move: 'still', react: 'flee', fleeSpeed: 40, bottom: true, camo: true,
    venom: { cost: 30, text: '被魟魚的尾刺刺到' },
    rows: ['....aaaaa....', '.aabaeabaa...', 'aaaabaaaaakwk'], pal: { a: '#b09a6a', b: '#3d8bff', e: '#000', k: '#222', w: '#eee' } },
  { key: 'fiveline', name: '五線笛鯛', fine: 10, hw: 3.5, hh: 2, left: true, move: 'school', react: 'flee',
    school: { n: [15, 300], nLog: [60, 0.5], sense: 32, sepR: 6, speed: 8, sep: 40, ali: 1.4, coh: 0.25, fear: 26, travel: 3, urge: 0.2, stay: 0.6 },
    rows: ['.yyyyy.', 'ebbbbbt', 'ybbkbyt', '.yyyy..'], pal: { y: '#ffd400', b: '#5fc3ff', k: '#111', t: '#e8b800', e: '#000' } },
  { key: 'yface', name: '黃顏神仙', fine: 30, hw: 4.5, hh: 3, left: true, move: 'hover', react: 'flee',
    rows: ['..bbbbb..', '.bbbybyb.', 'yybybybyt', 'eyyybybyt', '.bbbybyb.', '..bbbbb..'], pal: { b: '#2f5fc0', y: '#ffd400', t: '#ffd400', e: '#000' } },
  // ---- 第六批：海葵魚、雀鯛、刺尾鯛（習性查證見 SPEC「第六批生物」） ----
  { key: 'clarkii', name: '克氏海葵魚', fine: 10, hw: 4, hh: 2.5, left: true, move: 'hover', react: 'hide', hideT: 3, spawn: { at: 'anem', p: 0.3, n: [2, 2], r: 3, dy: [11, 16] },
    rows: ['..kkkk..', '.kwkkwky', 'ekwkkwyy', '.owkkwky', '..oooo..'], pal: { k: '#2a1a10', w: '#fff', o: '#f08a20', y: '#ffd400', e: '#000' } },
  { key: 'tomato', name: '白條海葵魚', fine: 10, hw: 3.5, hh: 2.5, left: true, move: 'hover', react: 'hide', hideT: 3, spawn: { at: 'anem', p: 0.25, n: [2, 2], r: 3, dy: [11, 16], maxY: 113 },
    rows: ['..rrrr.', '.rwrrrr', 'erwrrrr', '.rwrrrr', '..rrrr.'], pal: { r: '#d8401e', w: '#fff', e: '#000' } },
  { key: 'pinkskunk', name: '粉紅海葵魚', fine: 10, hw: 3.5, hh: 2, left: true, move: 'hover', react: 'hide', hideT: 3, spawn: { at: 'anem', p: 0.25, n: [2, 2], r: 3, dy: [11, 16] },
    rows: ['.wwwww.', 'epwpppp', '.pwpppp', '..pppp.'], pal: { p: '#f4a890', w: '#fff', e: '#000' } },
  { key: 'saddle', name: '鞍斑海葵魚', fine: 10, hw: 4, hh: 2.5, left: true, move: 'hover', react: 'hide', hideT: 3, spawn: { at: 'sand', p: 0.12, n: [2, 2], r: 2, dy: [3, 6] },
    rows: ['..kkww..', '.kwkwwk.', 'ekwkkwkw', '.owkkkkw', '..okkk..'], pal: { k: '#1c1c1c', w: '#fff', o: '#f08a20', e: '#000' } },
  { key: 'maroon', name: '棘頰海葵魚', fine: 20, hw: 4.5, hh: 2.5, left: true, move: 'hover', react: 'hide', hideT: 3, spawn: { at: 'anem', p: 0.25, n: [2, 2], r: 3, dy: [11, 16], maxY: 150 },
    rows: ['..mmmmm..', '.mwmwmwm.', 'emwmwmwmm', '.mwmwmwm.', '..mmmmm..'], pal: { m: '#8a1e28', w: '#fff', e: '#000' } },
  { key: 'orangeskunk', name: '白背海葵魚', fine: 10, hw: 3.5, hh: 2, left: true, move: 'hover', react: 'hide', hideT: 3, spawn: { at: 'anem', p: 0.25, n: [2, 4], r: 3, dy: [11, 16] },
    rows: ['wwwwww.', 'eoooooo', '.oooooo', '..oooo.'], pal: { o: '#f08a20', w: '#fff', e: '#000' } },
  { key: 'greenchromis', name: '藍綠光鰓雀鯛', fine: 5, hw: 2, hh: 1.5, left: true, move: 'school', react: 'flee', school: { alt: 4, n: [15, 40], sense: 22, sepR: 4, speed: 6, sep: 60, ali: 0.6, coh: 0.8, fear: 24, travel: 1, urge: 0.05, stay: 0, anchor: 0.4 }, spawn: { at: 'reef', p: 0, dy: [8, 16] },
    rows: ['.gg.', 'eggt', '.gg.'], pal: { g: '#7fe0c0', t: '#5fc0a0', e: '#000' } },
  { key: 'humbug', name: '三帶圓雀鯛', fine: 10, hw: 2.5, hh: 2, left: true, move: 'hover', react: 'hide', hideT: 3, spawn: { at: 'coral', p: 0.05, n: [4, 8], r: 3 },
    rows: ['.kwk.', 'ekwkw', 'wkwkw', '.kwk.'], pal: { k: '#111', w: '#fff', e: '#fff' } },
  { key: 'reticulated', name: '網紋圓雀鯛', fine: 10, hw: 2.5, hh: 2, left: true, move: 'hover', react: 'hide', hideT: 3, spawn: { at: 'coral', p: 0.04, n: [5, 9], r: 3 },
    rows: ['.ggg.', 'ekggg', 'gkggb', '.ggg.'], pal: { g: '#c8ccd0', k: '#333', b: '#555', e: '#000' } },
  { key: 'lemondamsel', name: '摩鹿加雀鯛', fine: 5, hw: 2.5, hh: 1.5, left: true, move: 'hover', react: 'flee', spawn: { at: 'coral', p: 0.05, n: [3, 6], r: 3 },
    rows: ['.yyy.', 'eyyyt', '.yyy.'], pal: { y: '#ffe14d', t: '#e8c020', e: '#000' } },
  { key: 'bluedevil', name: '圓尾金翅雀鯛', fine: 5, hw: 2.5, hh: 1.5, left: true, move: 'hover', react: 'flee', spawn: { at: 'coral', p: 0.05, n: [3, 5], r: 3, maxY: 94 },
    rows: ['.bbb.', 'ebkbt', '.bbb.'], pal: { b: '#2f6fff', k: '#111', t: '#2f6fff', e: '#000' } },
  { key: 'blackdamsel', name: '黑新箭雀鯛', fine: 10, hw: 3.5, hh: 2, left: true, move: 'hover', react: 'flee', spawn: { at: 'coral', p: 0.03, n: [1, 2], r: 3, maxY: 113 },
    rows: ['.kkkkk.', 'ekkkkkk', 'kkkkkkk', '.kkkk..'], pal: { k: '#1a1c22', e: '#fff' } },
  { key: 'goldendamsel', name: '金凹牙豆娘魚', fine: 10, hw: 3, hh: 2.5, left: true, move: 'hover', react: 'flee', spawn: { at: 'rock', p: 0.04, n: [1, 2], r: 4, minY: 113 },
    rows: ['..yy..', '.yyyy.', 'eyyyyy', '.yyyyt', '..yy..'], pal: { y: '#ffc820', t: '#ffe14d', e: '#000' } },
  { key: 'jewel', name: '珠點固曲齒鯛', fine: 10, hw: 3, hh: 2, left: true, move: 'hover', react: 'flee', spawn: { at: 'rock', p: 0.04, n: [1, 1], r: 2 },
    rows: ['.nnnn.', 'enbnnt', 'nnnbnt', '.nnn..'], pal: { n: '#6a4a32', b: '#3aa0ff', t: '#c8a878', e: '#000' } },
  { key: 'linedsurgeon', name: '線紋刺尾鯛', fine: 20, hw: 4.5, hh: 2.5, left: true, move: 'hover', react: 'flee', bite: { p: 0.4, cost: 20, text: '被線紋刺尾鯛的尾棘割到' }, spawn: { at: 'coral', p: 0.04, n: [2, 4], r: 5, maxY: 113 },
    rows: ['..yyyyy..', '.ybybyby.', 'eybybybyt', '.oooooo.t', '..oooo...'], pal: { y: '#ffd400', b: '#2f8fe0', o: '#c8b8e0', t: '#2f4f9f', e: '#000' } },
  { key: 'orangeband', name: '一字刺尾鯛', fine: 10, hw: 4.5, hh: 2.5, left: true, move: 'hover', react: 'flee', spawn: { at: 'rock', p: 0.04, n: [1, 3], r: 6, minY: 85 },
    rows: ['..nnnnn..', '.nnnnnnn.', 'enoonnnnt', '.nnnnnnnt', '..nnnnn..'], pal: { n: '#5a4a3a', o: '#ff8a1e', t: '#e8e0d0', e: '#000' } },
  { key: 'whitecheek', name: '白面刺尾鯛', fine: 10, hw: 4, hh: 2.5, left: true, move: 'hover', react: 'flee', spawn: { at: 'rock', p: 0.04, n: [1, 3], r: 5 },
    rows: ['.yyyyyy.', '.kkkkkk.', 'ekwkkkkt', '.kkkkkkt', '.yyyyyy.'], pal: { k: '#1a1c22', y: '#ffd400', w: '#fff', t: '#e8e8ff', e: '#000' } },
  { key: 'convict', name: '綠刺尾鯛', fine: 5, hw: 3.5, hh: 2, left: true, move: 'school', react: 'flee', school: { alt: 4, n: [15, 40], sense: 34, sepR: 7, speed: 10, sep: 40, ali: 1.4, coh: 0.25, fear: 26, travel: 5, urge: 0.5, stay: 0.3 }, spawn: { at: 'reef', p: 0, dy: [6, 12] },
    rows: ['.wwwww.', 'ekwkwkt', 'wkwkwkt', '.wwww..'], pal: { w: '#e8ecd8', k: '#111', t: '#c8ccb8', e: '#000' } },
  { key: 'bristletooth', name: '櫛齒刺尾鯛', fine: 10, hw: 4, hh: 2.5, left: true, move: 'hover', react: 'flee', spawn: { at: 'rock', p: 0.05, n: [1, 4], r: 5 },
    rows: ['..nnnn..', '.nnnnnn.', 'ennnnnnt', '.nnnnnnt', '..nnnn..'], pal: { n: '#5e4a38', t: '#4a3a2c', e: '#c84a1e' } },
  { key: 'brushtail', name: '小高鰭刺尾鯛', fine: 10, hw: 3.5, hh: 3, left: true, move: 'hover', react: 'flee', spawn: { at: 'coral', p: 0.04, n: [2, 5], r: 5 },
    rows: ['...nnn.', '.ynnnn.', 'eynnnnt', '.ynnnnt', '..nnnn.', '...nn..'], pal: { n: '#5a4a2a', y: '#c8a830', t: '#3a3020', e: '#000' } },
  { key: 'bluetang', name: '擬刺尾鯛', fine: 20, hw: 4, hh: 2.5, left: true, move: 'hover', react: 'hide', hideT: 4, shy: { r: 16, into: 'hide' }, spawn: { at: 'coral', p: 0.04, n: [3, 7], r: 4, dy: [8, 18], minY: 94 },
    rows: ['..bbbbb.', '.bkkkkby', 'ebbkbkyy', '.bbbbbby', '..bbbb..'], pal: { b: '#2f6fe0', k: '#101830', y: '#ffd400', e: '#000' } },
  { key: 'orangespine', name: '黑背鼻魚', fine: 20, hw: 5, hh: 2.5, left: true, move: 'hover', react: 'flee', spawn: { at: 'rock', p: 0.04, n: [2, 4], r: 6 },
    rows: ['.kkkkkkk..', '.gggggggg.', 'eygggggoot', '.ggggggg.t', '..wwwww...'], pal: { k: '#111', g: '#6a6e72', y: '#ffd400', o: '#ff7a1a', t: '#e8e8e8', w: '#9a9ea2', e: '#000' } },
  // ---- 第七批生物：刺尾鯛補充、鱗魨（砲彈魚）、四齒魨、刺魨、箱魨（習性查證見 SPEC） ----
  { key: 'mimicsurgeon', name: '火紅刺尾鯛', fine: 10, hw: 4, hh: 2.5, left: true, move: 'hover', react: 'flee', spawn: { at: 'rock', p: 0.04, n: [1, 1], r: 5 },
    rows: ['..nnnnn.', '.nnnnnnn', 'enonnnnt', '.nnnnnnt', '..nnnnn.'], pal: { n: '#4a3a30', o: '#ff8a1e', t: '#e8d060', e: '#000' } },
  { key: 'sailfin', name: '高鰭刺尾鯛', fine: 20, hw: 3.5, hh: 3.5, left: true, move: 'hover', react: 'flee', spawn: { at: 'coral', p: 0.04, n: [1, 2], r: 5 },
    rows: ['..nwnwn', '.nwnwnw', 'enwnwnt', '.wnwnwt', '.nwnwnw', '..nwnwn', '...nwn.'], pal: { n: '#5a4630', w: '#e8dcb8', t: '#c8b040', e: '#000' } },
  { key: 'bignose', name: '絲尾鼻魚', fine: 20, hw: 5.5, hh: 2.5, left: true, move: 'hover', react: 'flee', spawn: { at: 'reef', p: 0.03, n: [1, 2], r: 9, dy: [22, 42] },
    rows: ['..nnnnnnn..', '.nbnbnbnnn.', 'ennnnnnnnbt', '.nbnbnbnn.t', '..nnnnnn...'], pal: { n: '#4a4038', b: '#3f8fe0', t: '#3f8fe0', e: '#000' } },
  { key: 'sleekunicorn', name: '六棘鼻魚', fine: 10, hw: 5, hh: 2, left: true, move: 'school', react: 'flee', school: { n: [15, 40], sense: 40, sepR: 9, speed: 12, sep: 40, ali: 1.5, coh: 0.2, fear: 30, travel: 6, urge: 0.5, stay: 0.3 }, spawn: { at: 'water', p: 0, dy: [40, 90], minY: 94 },
    rows: ['.ggggggg..', 'eggggggggt', '.yyyyyyy.t', '..yyyy....'], pal: { g: '#5a6e80', y: '#c8c080', t: '#3a4a58', e: '#000' } },
  { key: 'picasso', name: '尖吻棘魨', fine: 20, hw: 4.5, hh: 2.5, left: true, move: 'hover', react: 'hide', hideT: 4, shy: { r: 20, into: 'hide' }, spawn: { at: 'rock', p: 0.04, n: [1, 1], r: 5, maxY: 113 },
    rows: ['..wwwww..', '.wwkwwww.', 'ebykkwwwt', '.ywwkkwwt', '..wwwww..'], pal: { w: '#e8e0cc', k: '#111', b: '#3f8fe0', y: '#ffd400', t: '#c8c0a8', e: '#000' } },
  { key: 'wedgetail', name: '斜帶吻棘魨', fine: 20, hw: 4.5, hh: 2.5, left: true, move: 'hover', react: 'flee', spawn: { at: 'rock', p: 0.03, n: [2, 2], r: 5, maxY: 150 },
    rows: ['..nnnnn..', '.nnnknnn.', 'ennkkkknt', '.wwwkkkyt', '..wwwww..'], pal: { n: '#a8906a', k: '#111', w: '#f0ece0', y: '#ffc820', t: '#a8906a', e: '#000' } },
  { key: 'scythe', name: '項帶多棘鱗魨', fine: 20, hw: 4.5, hh: 2.5, left: true, move: 'hover', react: 'flee', spawn: { at: 'rock', p: 0.04, n: [1, 2], r: 5 },
    rows: ['..ggggg..', '.gggggggt', 'egygggggt', '.wygwwwwt', '..wwwww..'], pal: { g: '#8a8f84', y: '#e8c020', w: '#e8e8e0', t: '#70756a', e: '#000' } },
  { key: 'halfmoon', name: '黃鰭多棘鱗魨', fine: 20, hw: 4.5, hh: 2.5, left: true, move: 'hover', react: 'flee', spawn: { at: 'rock', p: 0.04, n: [1, 1], r: 4 },
    rows: ['..nnnnn..', '.nnnnnnnw', 'ennnnnnyw', '.bbnnnnnw', '..bbbnn..'], pal: { n: '#4a3828', b: '#5a4ac8', y: '#e8c020', w: '#f4f4f4', e: '#000' } },
  { key: 'pinktail', name: '黑邊角鱗魨', fine: 20, hw: 4.5, hh: 2.5, left: true, move: 'hover', react: 'flee', spawn: { at: 'reef', p: 0.04, n: [2, 5], r: 9, dy: [15, 35] },
    rows: ['.wwwwwww.', '.kkkkkkkw', 'ekkkkkkpp', '.kkkkkkkw', '.wwwwwww.'], pal: { k: '#1a1e1a', w: '#f4f4f4', p: '#ff9ab0', e: '#fff' } },
  { key: 'blackdurgon', name: '黑角鱗魨', fine: 20, hw: 4.5, hh: 2.5, left: true, move: 'hover', react: 'flee', spawn: { at: 'reef', p: 0.04, n: [3, 6], r: 9, dy: [15, 35], maxY: 188 },
    rows: ['.kkkkkkk.', '.bbbbbbbk', 'ekkkkkkkk', '.bbbbbbbk', '.kkkkkkk.'], pal: { k: '#14181c', b: '#7fd0ff', e: '#fff' } },
  { key: 'yellowmargin', name: '黃緣副鱗魨', fine: 30, hw: 5.5, hh: 3.5, left: true, move: 'hover', react: 'attack', guard: { r: 36, cone: true }, attack: { p: 0.8, tele: 0.5, speed: 105, dur: 0.8, cost: 30, text: '被砲彈魚咬' }, spawn: { at: 'sand', p: 0.12, n: [1, 1], r: 4, dy: [6, 10] },
    rows: ['...gggggg..', '.gggggggggy', 'ppeggggggyy', 'ppggggggggy', '.gggggggggy', '..gggggg...', '....gg.....'], pal: { g: '#b8b08a', p: '#f0c8a0', y: '#e8c020', e: '#000' } },
  { key: 'orangelined', name: '波紋鉤鱗魨', fine: 20, hw: 4.5, hh: 3, left: true, move: 'hover', react: 'flee', spawn: { at: 'coral', p: 0.04, n: [1, 1], r: 4 },
    rows: ['..ggggg..', '.gogogog.', 'egogogogo', 'ogogogogo', '.gogogog.', '..ggggg..'], pal: { g: '#2f6a4a', o: '#ff8a1e', e: '#000' } },
  { key: 'blackspotted', name: '黑斑叉鼻魨', fine: 20, hw: 4, hh: 3, left: true, move: 'hover', react: 'puff', fleeSpeed: 10, spawn: { at: 'coral', p: 0.04, n: [1, 2], r: 3 },
    rows: ['..ggggg.', '.gkggkgg', 'egggggkt', 'gkgggggt', '.wwwkww.', '..wwww..'], pal: { g: '#8a8f96', k: '#111', w: '#e8e8e0', t: '#70757c', e: '#000' } },
  { key: 'whitespotted', name: '紋腹叉鼻魨', fine: 20, hw: 5, hh: 3, left: true, move: 'hover', react: 'puff', fleeSpeed: 10, spawn: { at: 'sand', p: 0.12, n: [1, 1], r: 4, dy: [5, 9] },
    rows: ['..nnnnnn..', '.nwnnwnnn.', 'ennnnnwnnt', 'nnwnnnnnnt', '.yyyyyyyy.', '..yyyyyy..'], pal: { n: '#6a6a52', w: '#f4f4f4', y: '#e8e0b0', t: '#5a5a44', e: '#000' } },
  { key: 'starry', name: '星斑叉鼻魨', fine: 50, hw: 7, hh: 3.5, left: true, move: 'cruise', react: 'puff', fleeSpeed: 10, spawn: { at: 'water', p: 0.015, n: [1, 1], dy: [50, 120] },
    rows: ['...wwwwwww....', '.wkwwkwwwkww..', 'ewwwkwwkwwwwkt', 'wwkwwwwwwkwwwt', '.wwwkwwkwwww.t', '..wwwwwwwww...', '....wwwww.....'], pal: { w: '#e8e8e4', k: '#222', t: '#c8c8c4', e: '#000' } },
  { key: 'mappuffer', name: '輻紋叉鼻魨', fine: 30, hw: 5, hh: 3, left: true, move: 'hover', react: 'puff', fleeSpeed: 10, spawn: { at: 'rock', p: 0.025, n: [1, 1], r: 3 },
    rows: ['..ggggggg.', '.gkgkgkgkg', 'egkgkgkgkt', 'gkgkgkgkgt', '.wwkwwkww.', '..wwwwww..'], pal: { g: '#a8a890', k: '#2a2a2a', w: '#f0f0e8', t: '#8a8a74', e: '#000' } },
  { key: 'valentini', name: '瓦氏尖鼻魨', fine: 10, hw: 3.5, hh: 1.5, left: true, move: 'hover', react: 'puff', fleeSpeed: 12, spawn: { at: 'coral', p: 0.05, n: [3, 6], r: 3 },
    rows: ['.kwkwk.', 'ewkwkwy', '.wwwww.'], pal: { k: '#1a1a1a', w: '#f4f0e0', y: '#ffc820', e: '#000' } },
  { key: 'blotchedporc', name: '密斑刺魨', fine: 20, hw: 5, hh: 3, left: true, move: 'hover', react: 'puff', fleeSpeed: 8, spiky: { cost: 10, text: '被刺魨刺到' }, spawn: { at: 'rock', p: 0.03, n: [1, 1], r: 1, dy: [2, 4], minY: 141 },
    rows: ['.s.s.s.s..', 'sbbkbbbbs.', 'ebbbbkbbbt', 'bkbbbbbbbt', 'swwwwwwws.', '.s.s.s.s..'], pal: { b: '#c2a877', k: '#3a2a1a', w: '#f5efe0', s: '#6e5a3a', t: '#9a8257', e: '#000' } },
  { key: 'spottedbox', name: '米點箱魨', fine: 20, hw: 3.5, hh: 2.5, left: true, move: 'hover', react: 'flee', fleeSpeed: 14, spawn: { at: 'coral', p: 0.03, n: [1, 1], r: 3 },
    rows: ['.kwkwk.', 'ekkwkkk', 'bobbobt', 'bbobbot', '.bbbb..'], pal: { k: '#1a1a1a', w: '#f4f4f4', b: '#2f5fc0', o: '#ffa020', t: '#2f5fc0', e: '#000' } },
  // ---- 第八批生物：隆頭魚、鸚哥魚、石斑、胡椒鯛、龍占、海緋鯉（習性查證見 SPEC） ----
  { key: 'redbreast', name: '橫帶唇魚', fine: 20, hw: 5.5, hh: 2.5, left: true, move: 'hover', react: 'flee', spawn: { at: 'rock', p: 0.04, n: [1, 1], r: 6 },
    rows: ['..kwkwkwk..', '.rrwkwkwkw.', 'errwkwkwkwt', '.rrwkwkwkwt', '..kwkwkwk..'], pal: { k: '#1a1a1a', w: '#f0ece0', r: '#e0502a', t: '#1a1a1a', e: '#000' } },
  { key: 'checkerboard', name: '黑鰭海豬魚', fine: 10, hw: 4.5, hh: 1.5, left: true, move: 'hover', react: 'flee', spawn: { at: 'rock', p: 0.04, n: [1, 1], r: 7, dy: [2, 6] },
    rows: ['.gwgwgwy.', 'ewgwgwgyt', '.gwgwgw..'], pal: { g: '#2f8a5a', w: '#e8f0e0', y: '#ffd400', t: '#ffd400', e: '#d04a8a' } },
  { key: 'birdwrasse', name: '雜色尖嘴魚', fine: 10, hw: 5, hh: 1.5, left: true, move: 'hover', react: 'flee', spawn: { at: 'coral', p: 0.04, n: [1, 1], r: 7 },
    rows: ['...ggggggt', 'eeegggggtt', '...ggggg.t'], pal: { g: '#1f7a6a', t: '#3fb0a0', e: '#2a4a8a' } },
  { key: 'axilspot', name: '中胸狐鯛', fine: 10, hw: 4.5, hh: 2, left: true, move: 'hover', react: 'flee', cleaner: true, spawn: { at: 'rock', p: 0.03, n: [1, 1], r: 4 },
    rows: ['.nnnkyyy.', 'ennnkyyyt', '.nnkyyyyt', '..nkyyy..'], pal: { n: '#6a2a4a', k: '#111', y: '#f0e0a0', t: '#ffd400', e: '#000' } },
  { key: 'spottedwrasse', name: '黃尾阿南魚', fine: 10, hw: 4, hh: 1.5, left: true, move: 'hover', react: 'flee', spawn: { at: 'rock', p: 0.03, n: [1, 1], r: 6, minY: 47 },
    rows: ['.kwkkwk.', 'ekkwkkyy', '.kwkkwk.'], pal: { k: '#1a1a1a', w: '#f4f4f4', y: '#ffd400', e: '#fff' } },
  { key: 'thicklip', name: '黑鰭厚唇魚', fine: 20, hw: 5, hh: 2.5, left: true, move: 'hover', react: 'flee', spawn: { at: 'rock', p: 0.03, n: [1, 1], r: 6 },
    rows: ['..wwwkkkk.', '.wwwwkkkkt', 'pewwwkkkkt', '.wwwwkkkkt', '..wwwkkk..'], pal: { w: '#d8dcc8', k: '#2a2a30', p: '#f0c8b0', t: '#2a2a30', e: '#000' } },
  { key: 'slingjaw', name: '伸口魚', fine: 20, hw: 5, hh: 3, left: true, move: 'hover', react: 'flee', prey: { keys: ['domino', 'cardinal'], range: 14, speed: 150, cd: [10, 18] }, spawn: { at: 'coral', p: 0.03, n: [1, 1], r: 5 },
    rows: ['..nnnnnn..', '.nnnnnnnn.', 'wennnnnnnt', 'wnnnnnnnnt', '.nnnnnnnn.', '..yyyyyy..'], pal: { n: '#4a3020', w: '#e8e0d0', y: '#e8c020', t: '#3a2418', e: '#000' } },
  { key: 'bluebarred', name: '藍點鸚哥魚', fine: 20, hw: 6, hh: 3, left: true, move: 'hover', react: 'flee', spawn: { at: 'rock', p: 0.03, n: [1, 3], r: 8 },
    rows: ['...oooooo...', '.oobooboooo.', 'peoobooboooy', 'poobooboooyy', '.oooooooooo.', '...oooooo...'], pal: { o: '#f0a040', b: '#3f9fe0', p: '#f2d7c9', y: '#3f9fe0', e: '#000' } },
  { key: 'ember', name: '鈍頭鸚哥魚', fine: 20, hw: 6, hh: 3, left: true, move: 'hover', react: 'flee', spawn: { at: 'rock', p: 0.03, n: [1, 2], r: 8 },
    rows: ['..dddddggg..', '.ddddddgggg.', 'pdeddddggggt', 'pddddddggggt', '.ddddddgggg.', '..dddddggg..'], pal: { d: '#1f6f6a', g: '#5fc0a0', p: '#3fa0d0', t: '#1f6f6a', e: '#000' } },
  { key: 'tigergr', name: '棕點石斑魚', fine: 80, hw: 7, hh: 4, left: true, move: 'hover', react: 'flee', prey: { keys: ['sgt', 'grunt', 'crab'], range: 22, speed: 105, cd: [10, 18] }, spawn: { at: 'rock', p: 0.02, n: [1, 1], r: 2 },
    rows: ['....aaaaaa....', '..aabaaabaaa..', '.aeaaabaaaba.t', 'laabaaaabaaatt', 'laaaabaaaabatt', '.abaaaabaaaa.t', '..aaabaaaba...', '....aaaaaa....'], pal: { a: '#a88a5a', b: '#5a3a1e', l: '#c8aa7a', t: '#7a6238', e: '#000' } },
  { key: 'giantgr', name: '鞍帶石斑魚', fine: 300, hw: 12, hh: 5.5, left: true, rare: 'A', move: 'hover', react: 'flee', fleeSpeed: 30, prey: { keys: ['lobster', 'ray', 'crab'], range: 26, speed: 100, cd: [12, 22] }, spawn: { at: 'rock', p: 0.02, n: [1, 1], r: 2, dy: [6, 10] },
    rows: ['........aaaaaaaaaa......', '.....aaaabaaaabaaaaa....', '...aaabaaaaabaaaabaaa...', '..aaaaaaabaaaaabaaaaaa.t', '.aeaaabaaaaabaaaaabaaatt', 'laaaaaaaabaaaaabaaaaaatt', 'llaaabaaaaaabaaaaabaaatt', '.lcccaaabaaaaaabaaaaaa.t', '..ccccccaaabaaaaaabaa...', '....cccccccaaaaaaaa.....', '.......ccccccc..........'], pal: { a: '#6a6a52', b: '#3a3a2a', c: '#b8b490', l: '#8a8a6a', t: '#c8b040', e: '#000' } },
  { key: 'lyretail', name: '星鱠', fine: 50, hw: 6, hh: 2.5, left: true, move: 'hover', react: 'flee', prey: { keys: ['anthias', 'sgt'], range: 24, speed: 110, cd: [9, 16] }, spawn: { at: 'rock', p: 0.025, n: [1, 1], r: 4, minY: 141 },
    rows: ['...rrrrrr..y', '.rrbrrbrrr.y', 'errrrbrrrryy', '.rbrrrrbrr.y', '...rrrrrr..y'], pal: { r: '#d03a3a', b: '#ff9ac0', y: '#ffd400', e: '#000' } },
  { key: 'peacock', name: '斑點九刺鮨', fine: 30, hw: 5, hh: 2.5, left: true, move: 'hover', react: 'flee', prey: { keys: ['sgt', 'domino', 'cardinal'], range: 22, speed: 105, cd: [8, 14] }, spawn: { at: 'rock', p: 0.035, n: [2, 5], r: 3, maxY: 150 },
    rows: ['..nnnnnn..', '.nbnnbnnn.', 'enbnnbnnbt', '.nnbnnbnnt', '..nnnnnn..'], pal: { n: '#3a2a2a', b: '#3aa0ff', t: '#2a1e1e', e: '#000' } },
  { key: 'orientalsweet', name: '條斑胡椒鯛', fine: 20, hw: 5.5, hh: 3, left: true, move: 'hover', react: 'flee', spawn: { at: 'rock', p: 0.035, n: [1, 4], r: 3, dy: [4, 9] },
    rows: ['..yyyyyy...', '.kkkkkkkkky', 'ewwwwwwwwyy', '.kkkkkkkkky', '.wwwwwwww..', '..yyyy.....'], pal: { k: '#1a1a1a', w: '#f4f4f0', y: '#ffd400', e: '#000' } },
  { key: 'linedsweet', name: '條紋胡椒鯛', fine: 20, hw: 5.5, hh: 3, left: true, move: 'hover', react: 'flee', spawn: { at: 'rock', p: 0.03, n: [2, 6], r: 1, dy: [4, 9] },
    rows: ['..yyyyyy...', '.wkwkwkwkwy', 'ekwkwkwkwyy', '.wkwkwkwkwy', '.wwwwwwww..', '..yyyy.....'], pal: { k: '#1a1a1a', w: '#f4f4f0', y: '#ffd400', e: '#000' } },
  { key: 'spangled', name: '青嘴龍占魚', fine: 30, hw: 6, hh: 2.5, left: true, move: 'hover', react: 'flee', spawn: { at: 'sand', p: 0.1, n: [1, 4], r: 7, dy: [5, 10], minY: 94 },
    rows: ['...gggggg...', '.ggbggbggg.t', 'eggggbggggtt', '.gbggggbgg.t', '..wwwwwww...'], pal: { g: '#b0b490', b: '#5fb0e0', w: '#e8e8dc', t: '#8a8e6c', e: '#000' } },
  { key: 'bigeyebream', name: '單列齒鯛', fine: 10, hw: 4, hh: 2, left: true, move: 'school', react: 'flee', school: { n: [8, 30], sense: 34, sepR: 8, speed: 7, sep: 40, ali: 1.3, coh: 0.25, fear: 26, travel: 2, urge: 0.15, stay: 0.7 }, spawn: { at: 'reef', p: 0, dy: [15, 30] },
    rows: ['.kkkkkk.', 'eesssssk', 'eesssskk', '.wwwww..'], pal: { k: '#3a3e44', s: '#c8ccd0', w: '#eef0f0', e: '#000' } },
  { key: 'manybar', name: '多帶海緋鯉', fine: 10, hw: 4.5, hh: 2, left: true, move: 'hover', react: 'flee', spawn: { at: 'sand', p: 0.15, n: [1, 3], r: 6, dy: [2, 4] },
    rows: ['.rrkrrkrr', 'erkrrkrrt', '.wwwkwww.', '.y.......'], pal: { r: '#c86a6a', k: '#2a1a1a', w: '#f0e0e0', y: '#ffd400', t: '#c86a6a', e: '#000' } },
  // ---- 第九批生物：豆娘魚、蝴蝶魚、馬夫魚、刺尻魚、蓋刺魚（習性查證見 SPEC） ----
  { key: 'sergeant', name: '條紋豆娘魚', fine: 5, hw: 3.5, hh: 2, left: true, move: 'hover', react: 'flee', spawn: { at: 'reef', p: 0.04, n: [5, 9], r: 5, dy: [10, 22], maxY: 141 },
    rows: ['.ykyky.', 'ewkwkwt', 'wwkwkwt', '.wkwkw.'], pal: { y: '#e8d860', k: '#1a1a1a', w: '#e8ecec', t: '#b8c0c0', e: '#000' } },
  { key: 'saddlebfly', name: '鞍斑蝴蝶魚', fine: 10, hw: 4, hh: 3, left: true, move: 'hover', react: 'flee', spawn: { at: 'coral', p: 0.04, n: [2, 2], r: 5 },
    rows: ['...gwkk.', '..ggwkkk', 'eggggwkk', 'ygggggwo', '.yggggo.', '..yyyy..'], pal: { g: '#c8c8b8', w: '#fff', k: '#111', y: '#ffc820', o: '#ff8a1e', e: '#000' } },
  { key: 'ornate', name: '華麗蝴蝶魚', fine: 10, hw: 4, hh: 3, left: true, move: 'hover', react: 'flee', spawn: { at: 'coral', p: 0.04, n: [2, 2], r: 4 },
    rows: ['..wowo..', '.wowowo.', 'kwowowok', 'ekwowowk', '.wowowo.', '..ywyw..'], pal: { w: '#f4f4f0', o: '#ff8a1e', k: '#111', y: '#ffd400', e: '#000' } },
  { key: 'blackback', name: '黑背蝴蝶魚', fine: 10, hw: 4, hh: 3, left: true, move: 'hover', react: 'flee', spawn: { at: 'coral', p: 0.04, n: [1, 2], r: 4, maxY: 188 },
    rows: ['..kkkk..', '.ywgwgk.', 'kywgwgwy', 'eywgwgwy', '.ywgwgy.', '..yyyy..'], pal: { w: '#f4f4f0', g: '#9a9a9a', k: '#111', y: '#ffd400', e: '#000' } },
  { key: 'kleinii', name: '克氏蝴蝶魚', fine: 10, hw: 3.5, hh: 3, left: true, move: 'hover', react: 'flee', spawn: { at: 'rock', p: 0.04, n: [1, 2], r: 5 },
    rows: ['..yyy..', '.ywyyy.', 'kywyywy', 'eywyywy', '.ywyyy.', '..yyy..'], pal: { y: '#d8a830', w: '#f0e8c8', k: '#111', e: '#000' } },
  { key: 'chevron', name: '川紋蝴蝶魚', fine: 10, hw: 4.5, hh: 2.5, left: true, move: 'hover', react: 'flee', spawn: { at: 'coral', p: 0.04, n: [1, 2], r: 2, maxY: 113 },
    rows: ['.wgwgwgy.', 'kgwgwgwyk', 'ewgwgwgyk', 'kgwgwgwyk', '.wgwgwgy.'], pal: { w: '#f4f4f0', g: '#8a8a8a', k: '#111', y: '#ffd400', e: '#000' } },
  { key: 'vagabond', name: '飄浮蝴蝶魚', fine: 10, hw: 4, hh: 3, left: true, move: 'hover', react: 'flee', spawn: { at: 'coral', p: 0.05, n: [2, 2], r: 9 },
    rows: ['..wgwk..', '.wgwgwk.', 'kgwgwgky', 'ewgwgwky', '.gwgwgk.', '..wgyy..'], pal: { w: '#f4f4f0', g: '#9a9a9a', k: '#111', y: '#ffd400', e: '#000' } },
  { key: 'latticed', name: '雷氏蝴蝶魚', fine: 10, hw: 3.5, hh: 3, left: true, move: 'hover', react: 'flee', spawn: { at: 'coral', p: 0.04, n: [2, 2], r: 4, maxY: 141 },
    rows: ['..yoy..', '.yoyoyk', 'kyoyoyy', 'eoyoyoy', '.yoyoyk', '..yoy..'], pal: { y: '#ffd400', o: '#d8a000', k: '#111', e: '#000' } },
  { key: 'baroness', name: '曲紋蝴蝶魚', fine: 10, hw: 3.5, hh: 3, left: true, move: 'hover', react: 'flee', spawn: { at: 'coral', p: 0.04, n: [2, 2], r: 2, minY: 47, maxY: 188 },
    rows: ['...pwp.', '..pwpwp', 'kpwpwpw', 'ewpwpwp', '..pwpwp', '...pwp.'], pal: { p: '#7a6a8a', w: '#e8e0d0', k: '#111', e: '#000' } },
  { key: 'pennant', name: '金口馬夫魚', fine: 10, hw: 3.5, hh: 3.5, left: true, move: 'hover', react: 'flee', spawn: { at: 'coral', p: 0.04, n: [2, 2], r: 4 },
    rows: ['....w..', '...ww..', '.nwwnw.', 'enwnnwy', 'ynwnwwy', '.nwnww.', '..nww..'], pal: { n: '#4a3020', w: '#fff', y: '#ffd400', e: '#000' } },
  { key: 'horned', name: '黑身馬夫魚', fine: 10, hw: 4, hh: 3, left: true, move: 'hover', react: 'flee', spawn: { at: 'rock', p: 0.04, n: [1, 3], r: 4 },
    rows: ['..n.nn..', '.nnwnnn.', 'ennwnnwn', 'nnwnnwnn', '.nwnnnw.', '..nnnn..'], pal: { n: '#3a2820', w: '#f4f4f0', e: '#000' } },
  { key: 'bicolorangel', name: '二色刺尻魚', fine: 10, hw: 3, hh: 2, left: true, move: 'hover', react: 'hide', hideT: 4, shy: { r: 18, into: 'hide' }, spawn: { at: 'coral', p: 0.04, n: [2, 4], r: 2 },
    rows: ['.yybb.', 'eybbby', '.yybby', '..yb..'], pal: { y: '#ffd400', b: '#2a3fc0', e: '#2a3fc0' } },
  { key: 'pearlscale', name: '福氏刺尻魚', fine: 10, hw: 3, hh: 2, left: true, move: 'hover', react: 'flee', spawn: { at: 'coral', p: 0.04, n: [2, 2], r: 3 },
    rows: ['.ggkk.', 'egkkkb', '.ggkkb', '..gk..'], pal: { g: '#c8c4b8', k: '#1a1a1a', b: '#3f8fe0', e: '#000' } },
  { key: 'sixbar', name: '六帶蓋刺魚', fine: 30, hw: 5, hh: 3, left: true, move: 'hover', react: 'flee', spawn: { at: 'coral', p: 0.03, n: [1, 2], r: 5 },
    rows: ['...yyyyyy.', '.kkynynynb', 'ekwynynynb', 'kkwynynynb', '.kkynynynb', '...yyyyyy.'], pal: { y: '#c8b070', n: '#4a4030', k: '#1a1a1a', w: '#fff', b: '#2a3f8a', e: '#fff' } },
  { key: 'lamarck', name: '月蝶魚', fine: 20, hw: 4.5, hh: 2, left: true, move: 'hover', react: 'flee', spawn: { at: 'reef', p: 0.035, n: [3, 7], r: 8, dy: [18, 35], minY: 94 },
    rows: ['.kkkkkk.k', 'ewwwwwwk.', '.kkkkkk.k', '.wwwww...'], pal: { k: '#1a1a1a', w: '#f0f0f0', e: '#000' } },
  { key: 'vermiculated', name: '中白荷包魚', fine: 10, hw: 4, hh: 2.5, left: true, move: 'hover', react: 'flee', spawn: { at: 'coral', p: 0.04, n: [2, 4], r: 4, maxY: 188 },
    rows: ['..wwgg..', '.ywwgggy', 'eywwgggy', '.kwwgggy', '..wwgg..'], pal: { y: '#ffd400', w: '#f4f4f0', g: '#4a4a52', k: '#111', e: '#000' } },
  // ---- 第十批生物：塘鱧、鰕虎、䲁、擬雀鯛、花鮨、天竺鯛、棘鱗魚、䱵、䲗、蓑鮋（習性查證見 SPEC） ----
  { key: 'firegoby', name: '絲鰭線塘鱧', fine: 10, hw: 3, hh: 2, left: true, move: 'hover', react: 'hide', hideT: 5, shy: { r: 22, into: 'hide' }, spawn: { at: 'rock', p: 0.04, n: [2, 2], r: 1, dy: [3, 6], minY: 56 },
    rows: ['.w....', '.w....', 'ewwoor', '.wwoor'], pal: { w: '#f4f0e0', o: '#ff8a3a', r: '#c0282a', e: '#000' } },
  { key: 'dartfish', name: '黑尾鰭塘鱧', fine: 10, hw: 4, hh: 1.5, left: true, move: 'hover', react: 'flee', spawn: { at: 'reef', p: 0.04, n: [2, 2], r: 6, dy: [10, 20], maxY: 141 },
    rows: ['.bbbkkk.', 'ebbbkkkk', '.bbbkkk.'], pal: { b: '#a8d0e8', k: '#1a2030', e: '#000' } },
  { key: 'sleepergoby', name: '絲條凡塘鱧', fine: 10, hw: 4, hh: 1.5, left: true, move: 'hover', react: 'hide', hideT: 5, shy: { r: 18, into: 'hide' }, spawn: { at: 'sand', p: 0.12, n: [2, 2], r: 2, dy: [2, 4] },
    rows: ['yyywwwww', 'ebywwwwt', '.wwwwww.'], pal: { y: '#ffd400', b: '#3f9fe0', w: '#e8e8e0', t: '#c8c8c0', e: '#000' } },
  { key: 'bicolorblenny', name: '二色無鬚䲁', fine: 10, hw: 3.5, hh: 1, left: true, move: 'still', react: 'hide', hideT: 4, shy: { r: 14, into: 'hide' }, spawn: { at: 'rock', p: 0.05, n: [1, 1], dy: [1, 2] },
    rows: ['ekkkooo', '.kkkoo.'], pal: { k: '#2a2a4a', o: '#ff8a1e', e: '#fff' } },
  { key: 'fangblenny', name: '黑帶稀棘䲁', fine: 10, hw: 4, hh: 1.5, left: true, move: 'hover', react: 'flee', bite: { p: 0.5, cost: 10, text: '被稀棘䲁的毒牙咬' }, spawn: { at: 'rock', p: 0.04, n: [1, 1], r: 4, maxY: 188 },
    rows: ['ykkkkkk.', 'ewwwwwwt', 'ykkkkkk.'], pal: { y: '#ffd400', k: '#1a1a1a', w: '#f4f4f0', t: '#f4f4f0', e: '#000' } },
  { key: 'falsecleaner', name: '縱帶盾齒䲁', fine: 10, hw: 3.5, hh: 1.5, left: true, move: 'hover', react: 'flee', bite: { p: 0.8, cost: 5, text: '被假清潔魚咬一口' }, spawn: { at: 'rock', p: 0.03, n: [1, 2], r: 4 },
    rows: ['.wwwbbb', 'ekkkkkk', '.wwwbbb'], pal: { w: '#f4f4f0', b: '#5fb0ff', k: '#111', e: '#000' } },
  { key: 'jewelledblenny', name: '細紋鳳䲁', fine: 10, hw: 4, hh: 1.5, left: true, move: 'still', react: 'flee', spawn: { at: 'rock', p: 0.05, n: [1, 1], dy: [1, 2], maxY: 94 },
    rows: ['ennbnnb.', 'nnbnnbnt', '.nnnnn..'], pal: { n: '#8a7a5a', b: '#4a3a2a', t: '#6a5a3a', e: '#000' } },
  { key: 'royaldotty', name: '紫黃擬雀鯛', fine: 10, hw: 2.5, hh: 1, left: true, move: 'hover', react: 'hide', hideT: 4, shy: { r: 16, into: 'hide' }, spawn: { at: 'rock', p: 0.04, n: [1, 3], r: 2, dy: [2, 5] },
    rows: ['eppyy', '.ppyy'], pal: { p: '#c030c0', y: '#ffd400', e: '#000' } },
  { key: 'purpleanthias', name: '紫紅擬花鮨', fine: 5, hw: 2, hh: 1.5, left: true, move: 'school', react: 'flee', school: { alt: 5, n: [12, 30], sense: 22, sepR: 5, speed: 6, sep: 60, ali: 0.6, coh: 0.8, fear: 24, travel: 1, urge: 0.05, stay: 0, anchor: 0.4 }, spawn: { at: 'reef', p: 0, dy: [12, 22], minY: 94 },
    rows: ['.ppp', 'eppy', '.ppp'], pal: { p: '#b040c8', y: '#ffd400', e: '#000' } },
  { key: 'squarespot', name: '側帶擬花鮨', fine: 10, hw: 3, hh: 1.5, left: true, move: 'school', react: 'flee', school: { alt: 6, n: [8, 20], sense: 26, sepR: 6, speed: 7, sep: 60, ali: 0.6, coh: 0.8, fear: 24, travel: 1, urge: 0.05, stay: 0, anchor: 0.4 }, spawn: { at: 'reef', p: 0, dy: [20, 35] },
    rows: ['.mmmm.', 'emvvmt', '.mmmm.'], pal: { m: '#e03a8a', v: '#b070ff', t: '#e03a8a', e: '#000' } },
  { key: 'fivelinecard', name: '五帶巨齒天竺鯛', fine: 5, hw: 3.5, hh: 1.5, left: true, move: 'hover', react: 'flee', spawn: { at: 'rock', p: 0.04, n: [3, 8], r: 1, dy: [2, 5] },
    rows: ['.kkkkk.', 'ewwwwwy', '.kkkkk.'], pal: { k: '#2a2a2a', w: '#f0e8d8', y: '#ffd400', e: '#000' } },
  { key: 'banggai', name: '考氏鰭天竺鯛', fine: 20, hw: 3, hh: 2.5, left: true, move: 'hover', react: 'hide', hideT: 4, shy: { r: 16, into: 'hide' }, spawn: { at: 'sand', p: 0.1, n: [3, 6], r: 2, dy: [3, 7], maxY: 150 },
    rows: ['.k..k.', '.kwwk.', 'ekwkwk', '.kwwk.', '.k..k.'], pal: { k: '#1a1a1a', w: '#e8e8e0', e: '#fff' } },
  { key: 'pajama', name: '絲鰭圓天竺鯛', fine: 10, hw: 3, hh: 2, left: true, move: 'hover', react: 'flee', spawn: { at: 'coral', p: 0.04, n: [5, 10], r: 1, dy: [2, 6], maxY: 132 },
    rows: ['.yy.w.', 'eyykwo', '.yykwo', '..y.w.'], pal: { y: '#e8e070', k: '#1a1a1a', w: '#f0e8e0', o: '#c86a3a', e: '#c02020' } },
  { key: 'sabre', name: '尖吻棘鱗魚', fine: 20, hw: 5.5, hh: 3, left: true, move: 'hover', react: 'flee', bite: { p: 0.4, cost: 20, text: '被棘鱗魚的毒棘刺到' }, spawn: { at: 'rock', p: 0.03, n: [1, 1], r: 1, dy: [2, 5] },
    rows: ['...rrrrr...', '.rrwrwrwrr.', 'eerrrrrrrrt', 'eerwrwrwrrt', '.rrrrrrrr..', '...yyyy....'], pal: { r: '#d8382a', w: '#f0a090', y: '#ffd400', t: '#b02818', e: '#000' } },
  { key: 'frecklehawk', name: '副䱵', fine: 10, hw: 4, hh: 1.5, left: true, move: 'still', react: 'flee', prey: { keys: ['domino', 'glass'], range: 14, speed: 140, cd: [10, 18] }, spawn: { at: 'coral', p: 0.05, n: [1, 1], dy: [1, 2] },
    rows: ['.rrrkkk.', 'ebrrkkyt', 'brryyyy.'], pal: { r: '#c8483a', k: '#2a1a1a', y: '#f0d870', b: '#6a2a2a', t: '#f0d870', e: '#000' } },
  { key: 'pixyhawk', name: '尖頭金䱵', fine: 10, hw: 3.5, hh: 1.5, left: true, move: 'still', react: 'flee', spawn: { at: 'coral', p: 0.05, n: [1, 3], dy: [1, 2], minY: 94 },
    rows: ['.wrwrw.', 'erwrwrt', '.wrwr..'], pal: { w: '#f4ece0', r: '#d8402a', t: '#f4ece0', e: '#000' } },
  { key: 'longnosehawk', name: '尖嘴䱵', fine: 20, hw: 4, hh: 1.5, left: true, move: 'still', react: 'flee', spawn: { at: 'rock', p: 0.06, n: [2, 2], dy: [1, 3], minY: 170 },
    rows: ['...rwrwr', 'eeewrwrt', '...rwrw.'], pal: { r: '#d8282a', w: '#f4f4f0', t: '#f4f4f0', e: '#d8282a' } },
  { key: 'mandarin', name: '花斑連鰭䲗', fine: 30, hw: 3, hh: 1.5, left: true, move: 'hover', react: 'hide', hideT: 5, shy: { r: 16, into: 'hide' }, spawn: { at: 'coral', p: 0.03, n: [2, 4], r: 2, dy: [1, 3], maxY: 170 },
    rows: ['.bobo.', 'eobobt', '.gogo.'], pal: { b: '#2a5fe0', o: '#ff8a1e', g: '#2fa870', t: '#2a5fe0', e: '#c02020' } },
  { key: 'spotfinlion', name: '觸角蓑鮋', fine: 20, hw: 4.5, hh: 2.5, left: true, move: 'hover', react: 'stay', venom: { cost: 30, text: '被蓑鮋刺到' }, contact: true, spawn: { at: 'rock', p: 0.03, n: [1, 1], r: 1, dy: [2, 5] },
    rows: ['w.w.w.w..', '.rwrwrw..', 'erwrwrwrt', 'wrwrwrw..', '.w.w.w...'], pal: { r: '#a8382a', w: '#f4ece0', t: '#a8382a', e: '#000' } },
  { key: 'zebralion', name: '斑馬短鰭蓑鮋', fine: 20, hw: 4, hh: 2.5, left: true, move: 'hover', react: 'stay', venom: { cost: 30, text: '被短鰭蓑鮋刺到' }, contact: true, spawn: { at: 'rock', p: 0.03, n: [2, 3], r: 1, dy: [2, 5] },
    rows: ['.n.n.n..', 'nwnwnwn.', 'ewnwnwnt', 'nnwnwnn.', '.nnnnn..'], pal: { n: '#7a3a2a', w: '#f0e0d0', t: '#7a3a2a', e: '#000' } },
];

export const SP: Record<string, number> = {};
SPECIES.forEach((s, i) => { SP[s.key] = i; });
