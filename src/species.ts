import { DEPTHS } from './depths.js';
import { DIEL } from './diel.js';
import { FLOWS, Flow } from './flow.js';
import { PARKED } from './parked.js';
import { SLEEP, COCOON } from './sleep.js';
import { IMPACTS, Impact } from './impacts.js';
import { ART, LookArt } from './art.js';
import { DEN_OUT, ART_CELL, BODY_CORE, SWIM_STEP, SWIM_CYCLE, WHALE_LEAPS, TURTLE_REST, BETWEEN_BREATHS, o } from './rules.js';

/** 怎麼跳出水面：張開胸鰭滑翔（飛魚）｜直接跳（鶴鱵）｜旋轉跳（飛旋海豚）｜直上直下肚子拍水（蝠鱝）｜躍身擊浪（大翅鯨） */
export type LeapKind = 'glide' | 'jump' | 'spin' | 'flop' | 'breach' | 'arc';
/** 怎麼睡：貼著礁石或海床｜鑽進洞和縫隙｜鑽進沙裡｜不停下來一直游｜本來就固著不動｜沒查到 */
export type SleepMode = 'rest' | 'crevice' | 'bury' | 'swim' | 'attached' | 'unknown';
/** 夜潛時，白天活動的生物照睡法分成：睡在底上看得到｜看不到（不出現）｜照常活動 */
export const NIGHT_OF: Record<SleepMode, 'asleep' | 'absent' | 'active'> = { rest: 'asleep', crevice: 'asleep', unknown: 'asleep', bury: 'absent', swim: 'active', attached: 'active' };
// 每種生物一筆資料（下一版留下的 200 種；沒留下的在 tools/species-dropped.ts）。要調整習性，只改這個檔；圖和大小在 art.ts。
// 這個檔裡的距離和速度是上一版的像素（畫面 320 × 180 那時調的），載入時照 rules.ts 的 OLD_PX 換算成現在的像素（下面的 toPx）。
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
  escort?: boolean | 'big';   // 會貼著潛水員或大型生物游，跟著時不怕人（無齒鰺）；'big' = 只跟大型生物，照樣怕人（海鱺：跟潛水員沒有文獻）
  alt?: number;          // 最低離地高度（像素），沒寫就是 8
  anchor?: number;       // 有的魚永遠守著一個地方（礁石上方），這是拉回去的強度
}

/** 噴氣，代表圖那個大小的（公尺，生物的尺；其他樣子照身長縮放）：高、最寬、底部的寬是最寬的幾成、每升高 1 公尺往前偏幾公尺、呼氣幾秒。來源在 research/breathing/ */
export interface Blow { h: number; w: number; foot: number; lean?: number; dur: number }
/** 一輪換幾口氣（規格 8.4「一輪換幾口氣」，來源在 research/breathing/）。
 *  n：真實世界一輪幾次（平均抽，四捨五入）；shown：遊戲只做其中幾成（沒寫就是全部）；gap：兩次隔幾秒（從噴到噴，真實的秒數）；
 *  between：兩次之間不離開水面，在水面附近做什麼（rules.ts 的 BETWEEN_BREATHS）；沒寫的每一口都回到原本的深度再上來；
 *  dive：最後一次潛到這麼深（公尺，海的尺）；沒寫的回到原本待的地方（海龜是海床、海蛇是同一片礁石） */
export interface Bout { n: [number, number]; shown?: number; gap: [number, number]; between?: keyof typeof BETWEEN_BREATHS; dive?: number }
/** 換氣的秒數借近親的：大型鯨借大翅鯨、海豚科借瓶鼻海豚、海龜用綠蠵龜 */
const WHALE = { air: 2.85, nose: 10, roll: true }, DOLPHIN = { air: 1, nose: 10, roll: true }, TURTLE = { air: 1.46, nose: 30 };
const WHALE_EXHALE = 1.9;
/** 海龜在海床待幾秒，平均 TURTLE_REST；spread：每次差幾成，用真實潛水時間的標準差÷平均 */
const turtleRest = (spread: number): [number, number] => [TURTLE_REST * (1 - spread), TURTLE_REST * (1 + spread)];

/** 游的時候身體怎麼左右扭（規格 8.4「扭動身體」，來源在 research/undulation/）。長度都是身長的幾倍：wave 一個波多長；stride 扭一個波往前游多遠；
 *  amp 離中線擺多遠，從吻端到尾端等距的幾個點 */
interface Wave { wave: number; amp: readonly number[] }
/** 掉頭時身體彎過來（規格 8.4「掉頭時身體彎過來」，sim/turn.ts）。r：彎的半徑；go：離開翻面的那一點多遠時整條剛好彎完（有 within 的：從翻面起一共游了多遠）；stiff：吻端到鰓蓋是硬的，整段一起轉、不跟著彎。都是身長的幾倍。
 *  within：最慢幾秒彎完（會停下來的也要轉完；轉完才會再換邊）。
 *  backs：回原本的地方是倒著游、尾巴先進去（rules.ts 的 BACK_IN） */
export interface Rounding { r: number; go: number; stiff?: number; within?: number; backs?: boolean }
/** straight：圖上的身體本來就是直的，不用先拉直（有背鰭、尾鰭的拉直會把鰭弄歪）；turn：掉頭時身體彎過來，沒寫的是一瞬間左右翻面 */
export interface Swimming extends Wave { stride: number; straight?: boolean; turn?: Rounding }
/** 身體插在沙裡、圖是直立的：跟著水流左右搖，尾端不動。every 搖一次幾秒 */
export interface Planted extends Wave { every: number }
export type Undulate = Swimming | Planted;
/** 借同屬的聖吉氏扁尾海蛇（Laticauda saintgironsi，40 條）的實測，吻肛長換成全長；turn 借淡水的蛇（Nerodia rhombifer、Natrix maura）180 度掉頭的疊圖 */
const KRAIT: Swimming = { wave: 0.64, stride: 0.56, amp: [0.036, 0.082, 0.110], turn: { r: 0.1, go: 0.65 } };
/** 借同科的大西洋鶴鱵（Strongylura marina，4 條）每秒游 1 個身長時的實測：頭和嘴不動，越往尾巴擺得越大。
 *  turn 沒有人量過鶴鱵：r 借大丹尼魚（Devario aequipinnatus，4.6 公分）平常轉彎最彎的程度，stiff 是牠自己的頭長，go、within 跟海蛇用同一次實測 */
const NEEDLEFISH: Swimming = { wave: 0.6, stride: 0.26, amp: [0, 0.001, 0.0021, 0.0028, 0.0042, 0.0071, 0.0126, 0.0223, 0.039], straight: true, turn: { r: 0.17, go: 0.65, stiff: 0.3, within: 1.35 } };
/** 鯙沒有人量過：借美洲鰻（Anguilla rostrata）的實測；turn 跟海蛇借同一次淡水蛇的實測 */
const EEL: Swimming = { wave: 0.604, stride: 0.44, amp: [0.0044, 0.0087, 0.0174, 0.0347, 0.0693], turn: { r: 0.1, go: 0.65, within: 1.35, backs: true } };
/** 花園鰻（黑身管鼻鯙見 RIBBON）：來源只說會搖。every 借另一種花園鰻多久咬一次浮游生物（每分鐘 18.8 次）；wave、amp 是 Claude 訂的 */
const SWAY: Planted = { wave: 2, every: 3.2, amp: [0.06, 0.015, 0] };

/** 沿著礁石來回找吃的（規格 8.4「沿著礁石來回」，來源在 research/foraging/，sim/patrol.ts）。公尺是生物的尺：
 *  v 每秒游幾公尺；leg 游多遠探一個洞；probe 探一個洞幾秒 */
export interface Patrol { v: number; leg: [number, number]; probe: [number, number] }
/** 黑身管鼻鯙露在沙洞外面幾成的身體：平常只露頭到前段，撲獵物時最多到一半；照片裡伸得最長的一張約四分之一（來源在 research/ribbon-eel-burrow.md） */
const RIBBON_SHOWS = 0.25;
/** 只剩露出來的那一段在搖：頭擺全長的 6%，跟 SWAY 一樣；頭和上半段整塊一起移（沒有波），才不會變形 */
const RIBBON: Planted = { wave: Infinity, every: SWAY.every, amp: [1, 1, 1, 1 / 3, 0].map(a => a * SWAY.amp[0] / RIBBON_SHOWS) };

/** 一個樣子：art.ts 的圖，加上從圖算出來的大小。w、h：整張圖的像素；hw、hh：身體的半寬、半高（像素，bodyBox）；
 *  ox、oy：整張圖的中心在身體中心的右邊、下面幾像素（朝右時；朝左時 ox 反過來）。生物的位置 (x, y) 是身體的中心；
 *  cocoon：這個樣子睡覺時包黏液繭（資料在 sleep.ts） */
export interface Look extends LookArt { w: number; h: number; hw: number; hh: number; ox: number; oy: number; cocoon?: boolean }

export interface Species {
  key: string;
  name: string;
  fine: number;                 // 罰金（千元）；0 代表摸了沒有分
  hw: number; hh: number;       // 身體的半寬、半高（像素；代表圖的。每一隻實際的大小看牠抽到的樣子，記在 Creature 上）
  looks: Look[];                // 牠的每個樣子（第一個是代表圖）；圖和大小從 art.ts 來
  isProtected?: boolean;        // 保育類
  move: 'still' | 'hover' | 'cruise' | 'school';
  react: 'stay' | 'hide' | 'flee' | 'ink' | 'puff' | 'surface' | 'dive' | 'attack';
  hideT?: number;               // 躲多久
  burrow?: boolean;             // 會鑽沙：只放在身體底下整段都是沙的地方（spawn.ts 的 onSand）；躲的時候畫面上整隻往下沉進沙裡（render.ts 的 drawBurrow），規則跟其他原地縮回去的一樣
  shows?: number;               // 住在沙洞裡，只露出前面幾成的身體（直立的圖，頭在上）：圖只留露出來的那一段，碰撞、摸的判定、站的高度都跟著它
  den?: boolean;                // 住在礁石的洞裡：只出現在現有礁石的側面，身體後段藏在礁石裡（spawn.ts 的 denSpot），躲的時候整條抽進去（render.ts 的 drawDen）；離開後一定回原位
  fleeSpeed?: number;
  floor?: boolean;              // 一定貼著實心的表面（海床、礁石、石頭），不會飄在珊瑚旁邊的水裡（spawn.ts 的 onFloor）
  bottom?: boolean;             // 平靜下來後回到海床上
  venom?: Hurt;                 // 有毒：摸了一定受傷
  bite?: Hurt & { p: number };  // 被摸有機率咬人或刺人
  attack?: { p: number; tele: number; speed: number; dur: number; cost: number; text: string };   // 可能衝過來
  shy?: { r: number; into: 'hide' | 'dive' };    // 人靠近就躲
  prey?: { keys: string[]; reach: number; speed: number; cd: [number, number]; seek?: number; night?: boolean };   // 吃誰；reach：鼻子前面多遠內的會去咬（像素，從身體前端量，不是從中心）；seek 是會被多遠的魚群吸引；night：只在夜潛獵食
  school?: School;
  patrol?: Patrol;              // 單獨巡游的：不是一直往前，是沿著一片礁石來回、一個洞一個洞探（海蛇）
  leap?: LeapKind;              // 會跳出水面，怎麼跳（身體怎麼動在 rules.ts 的 LEAPS；多高多遠照 impact 的出水資料算）
  impact?: Impact;              // 會跳的都有：體重、怎麼出水和落水（資料在 impacts.ts；路線由 sim/surfacing.ts 算、水花由 sim/impact.ts 算）
  gasp?: { air: number; nose: number; roll?: boolean };   // 用肺呼吸的都有，換一口氣的樣子：呼吸孔露出水面幾秒、抬頭幾度；roll：接著低頭拱背滑下去（鯨和海豚）
  bout?: Bout;                  // 一輪換好幾口氣的（大型鯨、虎鯨、海龜、海蛇）；沒有的每次只換一口
  fluke?: number;               // 換完氣（一輪的最後一次）下潛時舉尾的機率
  leapWith?: number;            // 成群的：去跳的時候帶幾隻附近的同伴一起跳
  pec?: number;                 // 躍身時甩出來的長胸鰭，長度佔身長的比例
  leapEvery?: [number, number]; // 每隔幾秒自己游到水面跳一次（有 breaches 的由它算出來，不另外寫）
  breaches?: { perHour?: number };   // 會躍身的鯨魚：真實每小時跳幾次（取查到的平均裡最高的；沒寫＝沒查到），一局跳幾次由它和 rules.ts 的 WHALE_LEAPS 算
  blow?: Blow;                  // 換氣時噴水氣（鯨豚）
  skim?: boolean;               // 上水面是為了濾食（鯨鯊）：在水面往前游一段，不噴氣
  undulate?: Undulate;          // 身體細長、游的時候會扭；插在沙裡的左右搖（只是畫面，client/undulate.ts）
  floats?: boolean;             // 一直漂在水面上：跟著落水的波上下（只是畫面）
  camo?: boolean;               // 偽裝：平常幾乎看不到，靠很近才看得清楚
  cleaner?: 'fish' | 'shrimp';  // 清潔站的主人：清潔魚｜清潔蝦
  client?: boolean | 'fish';    // 巡游時經過清潔站會停下來讓牠清；'fish' = 只找清潔魚，不找清潔蝦
  ride?: string[];              // 會吸附在這些宿主身上跟著走（䲟魚）
  sleep?: SleepMode;            // 怎麼睡（資料在 sleep.ts，由 tools/sleep.ts 產生）
  act?: 'day' | 'night' | 'both';   // 日夜活動：白天活動的夜潛不出現，夜行性的只在夜潛出現（資料在 diel.ts）
  flow?: Flow;                  // 有海流的時候會怎樣（sim/station.ts；資料在 flow.ts），沒有就是照平常
  contact?: boolean;            // 身體碰到就受傷（有刺、不會躲的），不只是用手摸
  guard?: { r: number; cone?: boolean };   // 護地盤：人進到範圍內就衝過來；cone = 範圍是往上張開的圓錐
  curious?: boolean;            // 好奇：會游過來繞著人
  breath?: [number, number];    // 用肺呼吸：換完氣（一輪的最後一次）潛下去之後，幾秒要再上水面
  rare?: 'S' | 'A' | 'B' | 'C'; // 稀有度（見 rules.ts 的 RARITY）；沒寫就是常見
  depth?: [number, number, number?];     // 常出現的深度（公尺）：最淺、最深、最常出現（沒填就是正中間）；由 depths.ts 填入，沒有就是不限
  parked?: boolean;             // 暫時不出現、圖鑑不算（見 parked.ts）
  /** 出現在哪裡：at 地點、p 每格機率（成群的魚填 0，走「每段海域的魚群」名單）、n 幾隻、r 活動範圍、dy 離地多高、minY/maxY 深度限制（距離是生成表的單位，見 sim/spawn.ts） */
  spawn?: { at: 'coral' | 'rock' | 'reef' | 'sand' | 'anem' | 'water' | 'surface'; p: number; n?: [number, number]; r?: number; dy?: [number, number]; minY?: number; maxY?: number };
}

const SHARK_ATTACK = { p: 0.6, tele: 0.8, speed: 130, dur: 1, cost: 100, text: '被鯊魚咬' };
/** 三種礁鯊吃的東西一樣；「鼻子前面多遠內的會去咬」（reach）每一種照自己的身長各寫各的 */
const SHARK_PREY = { keys: ['bait', 'sgt', 'goat', 'jack'], speed: 135, cd: [9, 16] as [number, number], seek: 130 };

/** 寫在這個檔裡的部分（大小和樣子是載入時從圖算的） */
type SpeciesData = Omit<Species, 'hw' | 'hh' | 'looks'>;
const DATA: SpeciesData[] = [
  { key: 'slug', name: '腫紋葉海牛', fine: 5, move: 'still', react: 'stay' },
  { key: 'clown', name: '眼斑雙鋸魚', fine: 10, move: 'hover', react: 'hide', hideT: 3 },
  { key: 'puffer', name: '紋腹叉鼻魨', fine: 20, move: 'hover', react: 'puff', fleeSpeed: 10 },
  { key: 'turtle', bout: { n: [3.4, 8.4], gap: [6.3, 9.6], between: 'head' }, gasp: TURTLE, breath: turtleRest(7.2 / 21.9), name: '綠蠵龜', fine: 300, isProtected: true, move: 'still', react: 'surface',
    prey: { keys: ['jelly'], reach: 37, speed: 34, cd: [12, 20] } },
  { key: 'sgt', name: '六線豆娘魚', fine: 10, move: 'school', react: 'flee',
    school: { n: [6, 9], sense: 24, sepR: 6, speed: 9, sep: 50, ali: 0.8, coh: 0.9, fear: 22, travel: 3, urge: 0.2, anchor: 0.25, stay: 0 } },
  { key: 'star', name: '藍指海星', fine: 5, move: 'still', react: 'stay' },
  { key: 'urchin', contact: true, name: '刺冠海膽', floor: true, fine: 0, move: 'still', react: 'stay', venom: { cost: 5, text: '被海膽刺到' } },
  { key: 'octopus', name: '藍章', fine: 30, move: 'still', react: 'ink', fleeSpeed: 60, bottom: true,
    prey: { keys: ['crab', 'hermit'], reach: 29.3, speed: 60, cd: [10, 16] } },
  { key: 'moray', undulate: EEL, name: '爪哇裸胸鯙', fine: 20, den: true, move: 'still', react: 'hide', hideT: 4, bite: { p: 0.5, cost: 100, text: '被裸胸鯙咬' },
    prey: { keys: ['domino', 'glass', 'soldier', 'sgt', 'goat', 'crab'], reach: 7, speed: 95, cd: [8, 14], night: true } },
  { key: 'geel', undulate: SWAY, name: '哈氏異糯鰻', fine: 20, move: 'still', react: 'hide', hideT: 3, shy: { r: 20, into: 'hide' } },
  { key: 'bfly', name: '飄浮蝴蝶魚', fine: 10, move: 'hover', react: 'flee' },
  { key: 'lion', contact: true, name: '魔鬼蓑鮋', fine: 0, move: 'hover', react: 'stay', venom: { cost: 30, text: '被獅子魚刺到' },
    prey: { keys: ['domino', 'bait', 'glass'], reach: 14.8, speed: 70, cd: [10, 16] } },
  { key: 'parrot', name: '藍點鸚哥魚', fine: 20, move: 'hover', react: 'flee' },
  { key: 'ray', name: '藍斑條尾魟', fine: 30, move: 'still', react: 'flee', venom: { cost: 30, text: '被魟魚的尾刺刺到' }, bottom: true },
  { key: 'jelly', name: '海月水母', fine: 0, move: 'cruise', react: 'stay' },
  { key: 'manta', leap: 'flop', leapEvery: [30, 60], rare: 'B', client: true, name: '阿氏前口蝠鱝', fine: 300, isProtected: true, move: 'cruise', react: 'flee' },
  { key: 'shorse', name: '巴氏海馬', fine: 50, move: 'still', react: 'stay' },
  { key: 'bump', rare: 'C', client: true, name: '隆頭鸚哥魚', fine: 300, isProtected: true, move: 'cruise', react: 'flee' },
  { key: 'napo', rare: 'C', client: true, name: '曲紋唇魚', fine: 300, isProtected: true, move: 'cruise', react: 'flee',
    prey: { keys: ['urchin', 'star'], reach: 40, speed: 45, cd: [12, 20] } },
  { key: 'ctrig', name: '花斑擬鱗魨', fine: 30, move: 'hover', react: 'flee',
    prey: { keys: ['urchin'], reach: 38, speed: 60, cd: [12, 20] } },
  { key: 'rtooth', name: '紅牙鱗魨', fine: 20, move: 'hover', react: 'dive', hideT: 5, shy: { r: 16, into: 'dive' } },
  { key: 'cuke', name: '黑海參', fine: 5, move: 'still', react: 'stay' },
  { key: 'btip', rare: 'C', name: '汙翅真鯊', fine: 100, move: 'cruise', react: 'attack', attack: { ...SHARK_ATTACK, p: 0.1 }, prey: { ...SHARK_PREY, reach: 87 } },
  { key: 'wtip', rare: 'C', name: '灰三齒鯊', fine: 100, move: 'still', react: 'attack', attack: SHARK_ATTACK, bottom: true },
  { key: 'grey', rare: 'C', client: true, name: '鈍吻真鯊', fine: 100, move: 'cruise', react: 'attack', attack: SHARK_ATTACK, prey: { ...SHARK_PREY, reach: 85.5 } },
  { key: 'domino', name: '三斑圓雀鯛', fine: 10, move: 'hover', react: 'hide', hideT: 3 },
  { key: 'goat', client: true, name: '無斑擬羊魚', fine: 10, move: 'cruise', react: 'flee' },
  { key: 'cuttle', name: '寬腕烏賊', fine: 30, move: 'hover', react: 'ink', fleeSpeed: 60 },
  // 梭魚：細長。平常想移動（urge 高）、重視跟同伴同方向，所以會排成一群往前游；偶爾大家都不想動，就會原地繞圈
  { key: 'cuda', name: '暗鰭金梭魚', fine: 30, move: 'school', react: 'flee',
    school: { n: [30, 2000], nLog: [150, 0.5], sense: 42, sepR: 8, speed: 13, sep: 40, ali: 1.6, coh: 0.15, fear: 30, travel: 7, urge: 0.6, stay: 0.5},
    prey: { keys: ['bait', 'sgt'], reach: 53, speed: 125, cd: [10, 18] } },
  // 傑克魚：很黏同伴（coh 高）、不太想移動（urge 低），所以一大群會自己繞成一顆球
  { key: 'jack', name: '六帶鰺', fine: 20, move: 'school', react: 'flee',
    school: { n: [30, 2000], nLog: [150, 0.5], sense: 36, sepR: 6, speed: 20, sep: 45, ali: 0.9, coh: 0.5, fear: 30, travel: 5, urge: 0.12, stay: 0.4 } },
  { key: 'grouper', name: '棕點石斑魚', fine: 50, move: 'hover', react: 'flee',
    prey: { keys: ['domino', 'bait', 'glass', 'soldier', 'sgt', 'crab', 'lobster'], reach: 19.8, speed: 105, cd: [8, 14] } },
  { key: 'lobster', name: '雜色龍蝦', fine: 30, move: 'still', react: 'hide', hideT: 5 },
  { key: 'snake', undulate: KRAIT, bout: { n: [0.6, 3.4], gap: [3.5, 5], between: 'head' }, gasp: { air: 1.5, nose: 30 }, breath: [70, 110], name: '黃唇青斑海蛇', fine: 0, move: 'cruise', patrol: { v: 0.15, leg: [1.8, 4.3], probe: [3, 7] }, react: 'stay', bite: { p: 0.05, cost: 100, text: '被海蛇咬' },
    prey: { keys: ['geel'], reach: 33, speed: 60, cd: [12, 20] } },
  { key: 'whale', breath: [40, 70], skim: true, rare: 'A', name: '鯨鯊', fine: 300, isProtected: true, move: 'cruise', react: 'stay' },
  { key: 'bat', name: '尖翅燕魚', fine: 20, move: 'hover', react: 'flee' },
  { key: 'clam', name: '長硨磲蛤', fine: 50, move: 'still', react: 'hide', hideT: 4 },
  { key: 'crab', name: '紅斑瓢蟹', fine: 5, move: 'still', react: 'hide', hideT: 5 },
  { key: 'bait', name: '鏽眼銀帶鯡', fine: 5, move: 'school', react: 'flee',
    school: { n: [16, 26], sense: 26, sepR: 5, speed: 14, sep: 60, ali: 1.2, coh: 0.6, fear: 26, travel: 6, urge: 0.35, stay: 0.5 } },
  { key: 'dolphin', gasp: DOLPHIN, blow: { h: 0.4, w: 0.3, foot: 0.3, dur: 0.25 }, leap: 'arc', leapWith: 2, leapEvery: [20, 45], breath: [16, 25], rare: 'B', name: '長吻飛旋海豚', fine: 300, isProtected: true, move: 'school', react: 'flee',
    school: { n: [3, 5], sense: 70, sepR: 16, speed: 22, sep: 30, ali: 1.5, coh: 0.8, fear: 24, travel: 12, urge: 0.9, stay: 0 } },
  { key: 'bluewhale', bout: { n: [7.9, 10.7], gap: [15, 20], between: 'roll', dive: 14 }, fluke: 0.55, gasp: WHALE, blow: { h: 10, w: 1.5, foot: 0.25, dur: WHALE_EXHALE }, breath: [30, 45], rare: 'S', name: '藍鯨', fine: 300, isProtected: true, move: 'cruise', react: 'stay' },
  // 旗魚：大洋性，單獨在上層快速巡游，會繞著小魚群打轉再衝進去
  { key: 'sail', leap: 'jump', leapEvery: [20, 40], rare: 'A', name: '雨傘旗魚', fine: 100, move: 'cruise', react: 'flee', fleeSpeed: 90,
    prey: { keys: ['bait', 'flying'], reach: 97, speed: 170, cd: [8, 14], seek: 150 } },
  // 金槍魚：幾隻一群在中上層一直往前游，停不下來（urge 很高）
  { key: 'tuna', leap: 'jump', leapEvery: [20, 40], rare: 'B', name: '黃鰭鮪', fine: 50, move: 'school', react: 'flee',
    school: { n: [3, 6], sense: 70, sepR: 14, speed: 26, sep: 30, ali: 1.6, coh: 0.6, fear: 28, travel: 14, urge: 0.95, stay: 0 },
    prey: { keys: ['bait', 'flying'], reach: 81, speed: 150, cd: [8, 14] } },
  // 玻璃魚：半透明的小魚，白天密密地擠在洞穴、沉船、礁棚底下的暗處
  { key: 'glass', name: '雷氏充金眼鯛', fine: 5, move: 'school', react: 'flee',
    school: { alt: 3, n: [22, 30], sense: 20, sepR: 4, speed: 7, sep: 60, ali: 0.8, coh: 1.2, fear: 18, travel: 1, urge: 0.05, stay: 0, anchor: 0.5 } },
  // 飛魚：貼著水面成群游，受驚就跳出水面滑翔一段
  { key: 'flying', name: '大頭飛魚', fine: 10, move: 'school', react: 'flee', leap: 'glide',
    school: { n: [6, 10], sense: 40, sepR: 7, speed: 16, sep: 40, ali: 1.4, coh: 0.7, fear: 34, travel: 8, urge: 0.7, stay: 0 } },
  /* ---------- 第二批（規則見 SPEC.md 第 8 節） ---------- */
  { key: 'cleaner', name: '裂唇魚', fine: 10, move: 'hover', react: 'flee', cleaner: 'fish' },
  { key: 'remora', name: '長印魚', fine: 20, move: 'cruise', react: 'flee', ride: ['whale', 'bluewhale', 'manta', 'turtle', 'grey', 'mola', 'zebra'] },
  { key: 'flounder', name: '凹吻鮃', fine: 20, move: 'still', react: 'flee', bottom: true, camo: true },
  { key: 'scorp', contact: true, name: '尖頭擬鮋', fine: 0, move: 'still', react: 'stay', camo: true, venom: { cost: 50, text: '被石狗公刺到' } },
  { key: 'tubeworm', name: '旋鰓蟲', fine: 5, move: 'still', react: 'hide', hideT: 4, shy: { r: 15, into: 'hide' } },
  // 鰻鯰：幼魚很黏、貼著沙地一起滾動前進，就是「鯰球」
  { key: 'catfish', contact: true, name: '線紋鰻鯰', fine: 0, move: 'school', react: 'flee', venom: { cost: 30, text: '被鰻鯰刺到' },
    school: { alt: 2, n: [20, 30], sense: 22, sepR: 3.5, speed: 9, sep: 60, ali: 0.8, coh: 2.2, fear: 14, travel: 3, urge: 0.4, stay: 0.3 } },
  { key: 'angelb', name: '環紋蓋刺魚', fine: 20, move: 'hover', react: 'flee' },
  { key: 'emperor', name: '背紋蓋刺魚', fine: 30, move: 'hover', react: 'flee' },
  { key: 'idol', name: '角蝶魚', fine: 20, move: 'hover', react: 'flee' },
  { key: 'box', name: '粒突箱魨', fine: 20, move: 'hover', react: 'flee', fleeSpeed: 14 },
  { key: 'porc', name: '密斑二齒魨', fine: 20, move: 'hover', react: 'puff', fleeSpeed: 8 },
  { key: 'soldier', name: '赤鋸鱗魚', fine: 10, move: 'school', react: 'flee',
    school: { alt: 3, n: [5, 8], sense: 20, sepR: 6, speed: 5, sep: 50, ali: 0.6, coh: 1.0, fear: 16, travel: 1, urge: 0.05, stay: 0, anchor: 0.6 } },
  { key: 'bigeye', name: '寶石大眼鯛', fine: 10, move: 'hover', react: 'flee' },
  { key: 'shrimp', name: '安波鞭腕蝦', fine: 10, move: 'still', react: 'stay', cleaner: 'shrimp' },
  { key: 'zebra', rare: 'B', name: '大尾虎鯊', fine: 100, move: 'still', react: 'flee', bite: { p: 0.2, cost: 30, text: '被大尾虎鯊咬' }, fleeSpeed: 30, bottom: true },
  // 雙髻鯊：成群在中上層，很怕人（fear 很大），要很有技巧才摸得到
  { key: 'hammer', rare: 'A', name: '路易氏雙髻鯊', fine: 200, move: 'school', react: 'flee',
    school: { n: [5, 8], sense: 90, sepR: 22, speed: 18, sep: 30, ali: 1.4, coh: 0.5, fear: 58, travel: 10, urge: 0.85, stay: 0 } },
  { key: 'mola', leap: 'breach', leapEvery: [30, 60], rare: 'A', name: '翻車魨', fine: 150, move: 'cruise', react: 'flee', fleeSpeed: 22, client: true },
  { key: 'mobula', leap: 'flop', leapWith: 1, leapEvery: [15, 30], rare: 'B', name: '庫氏蝠鱝', fine: 50, move: 'school', react: 'flee',
    school: { n: [4, 7], sense: 80, sepR: 18, speed: 20, sep: 30, ali: 1.5, coh: 0.6, fear: 30, travel: 12, urge: 0.9, stay: 0 } },
  { key: 'frog', name: '康氏躄魚', fine: 50, move: 'still', react: 'stay', camo: true,
    prey: { keys: ['domino', 'glass', 'bait'], reach: 8.5, speed: 140, cd: [10, 18] } },
  { key: 'leaf', name: '三棘帶鮋', fine: 30, move: 'still', react: 'stay', contact: true, venom: { cost: 20, text: '被三棘帶鮋的毒棘刺到' }, camo: true },
  { key: 'hermit', name: '斑點真寄居蟹', fine: 5, move: 'still', react: 'hide', hideT: 4 },
  { key: 'crinoid', name: '許氏大羽花', fine: 5, move: 'still', react: 'stay' },
  /* ---------- 第三批（規則見 SPEC.md 第 8 節） ---------- */
  { key: 'titan', name: '綠擬鱗魨', fine: 30, move: 'hover', react: 'attack', guard: { r: 46, cone: true },
    attack: { p: 0.8, tele: 0.5, speed: 110, dur: 0.8, cost: 30, text: '被砲彈魚咬' }, prey: { keys: ['urchin', 'cots'], reach: 34.5, speed: 55, cd: [12, 20] } },
  { key: 'trumpet', name: '中國管口魚', fine: 20, move: 'cruise', react: 'flee', ride: ['parrot', 'grouper', 'napo', 'bump', 'goat'],
    prey: { keys: ['domino', 'glass', 'cardinal'], reach: 11, speed: 110, cd: [8, 14] } },
  { key: 'cornet', name: '康氏馬鞭魚', fine: 20, move: 'cruise', react: 'flee' },
  { key: 'goby', name: '尾斑鈍鰕虎', fine: 10, move: 'still', react: 'hide', hideT: 4, shy: { r: 22, into: 'hide' } },
  { key: 'pshrimp', name: '美麗槍蝦', fine: 10, move: 'still', react: 'hide', hideT: 4, shy: { r: 26, into: 'hide' } },
  { key: 'squid', name: '萊氏擬烏賊', fine: 30, move: 'school', react: 'ink',
    school: { n: [4, 7], sense: 50, sepR: 11, speed: 8, sep: 40, ali: 1.4, coh: 0.6, fear: 30, travel: 4, urge: 0.3, stay: 0.3 } },
  { key: 'mantis', name: '蟬形齒指蝦蛄', fine: 20, move: 'still', react: 'hide', hideT: 4, bite: { p: 0.6, cost: 30, text: '被蝦蛄打到' } },
  { key: 'farmer', name: '黑高身雀鯛', fine: 5, move: 'hover', react: 'hide', hideT: 3, guard: { r: 14 },
    attack: { p: 0, tele: 0.25, speed: 80, dur: 0.4, cost: 2, text: '被雀鯛啄' } },
  { key: 'bluering', name: '大藍環章魚', fine: 0, move: 'still', react: 'stay', camo: true, venom: { cost: 300, text: '被藍環章魚咬' } },
  { key: 'cone', name: '殺手芋螺', fine: 0, move: 'still', react: 'stay', venom: { cost: 200, text: '被芋螺螫到' } },
  { key: 'cots', name: '棘冠海星', fine: 0, move: 'still', react: 'stay', contact: true, venom: { cost: 30, text: '被棘冠海星刺到' } },
  { key: 'anthias', name: '絲鰭擬花鮨', fine: 5, move: 'school', react: 'flee',
    school: { alt: 5, n: [18, 26], sense: 22, sepR: 5, speed: 6, sep: 60, ali: 0.6, coh: 0.8, fear: 24, travel: 1, urge: 0.05, stay: 0, anchor: 0.4 } },
  { key: 'fusilier', name: '黃尾梅鯛', fine: 10, move: 'school', react: 'flee',
    school: { n: [14, 22], sense: 36, sepR: 6, speed: 24, sep: 50, ali: 1.6, coh: 0.7, fear: 28, travel: 12, urge: 0.9, stay: 0 } },
  { key: 'snapper', name: '四線笛鯛', fine: 10, move: 'school', react: 'flee',
    school: { n: [10, 16], sense: 26, sepR: 7, speed: 6, sep: 50, ali: 1.0, coh: 1.0, fear: 22, travel: 2, urge: 0.1, stay: 0, anchor: 0.3 } },
  { key: 'sweetlips', name: '條斑胡椒鯛', fine: 20, move: 'hover', react: 'flee' },
  { key: 'cardinal', name: '絲鰭圓天竺鯛', fine: 5, move: 'school', react: 'flee',
    school: { alt: 3, n: [6, 10], sense: 16, sepR: 4, speed: 4, sep: 60, ali: 0.5, coh: 1.2, fear: 14, travel: 1, urge: 0.05, stay: 0, anchor: 0.7 } },
  { key: 'needle', undulate: NEEDLEFISH, leap: 'jump', name: '鱷形叉尾鶴鱵', fine: 10, move: 'school', react: 'flee',
    school: { n: [4, 7], sense: 50, sepR: 10, speed: 14, sep: 40, ali: 1.4, coh: 0.6, fear: 30, travel: 6, urge: 0.6, stay: 0 } },
  { key: 'gt', rare: 'C', name: '浪人鰺', fine: 50, move: 'cruise', react: 'flee', fleeSpeed: 70, curious: true,
    prey: { keys: ['bait', 'fusilier', 'sgt'], reach: 72, speed: 150, cd: [9, 16] } },
  { key: 'hawksbill', bout: { n: [5.3, 7.9], gap: [12.3, 14.6], between: 'head' }, gasp: TURTLE, breath: turtleRest(9.3 / 27.4), rare: 'C', name: '玳瑁', fine: 300, isProtected: true, move: 'still', react: 'surface' },
  { key: 'thresher', leap: 'breach', leapEvery: [400, 800], rare: 'A', name: '淺海狐鯊', fine: 150, move: 'cruise', react: 'flee', fleeSpeed: 100, client: 'fish',
    prey: { keys: ['bait', 'fusilier'], reach: 75, speed: 140, cd: [9, 16], seek: 130 } },
  { key: 'nurse', rare: 'B', name: '鏽鬚鯊', fine: 100, move: 'still', react: 'flee', bite: { p: 0.2, cost: 30, text: '被鏽鬚鯊咬' }, fleeSpeed: 28, bottom: true },
  { key: 'humpback', bout: { n: [4.1, 6.8], gap: [14.6, 19.4], between: 'roll', dive: 9 }, fluke: 0.7, gasp: WHALE, blow: { h: 3, w: 2.4, foot: 0.2, dur: WHALE_EXHALE }, leap: 'breach', pec: 0.3, breaches: { perHour: 3.6 }, breath: [30, 45], rare: 'S', name: '大翅鯨', fine: 300, isProtected: true, move: 'cruise', react: 'stay' },
  { key: 'sperm', bout: { n: [21.9, 46.8], shown: 0.25, gap: [13.4, 20.1], between: 'roll', dive: 15 }, fluke: 0.9, gasp: WHALE, leap: 'breach', breaches: {}, blow: { h: 3.5, w: 1.6, foot: 0.25, lean: 1, dur: WHALE_EXHALE }, breath: [60, 90], rare: 'S', name: '抹香鯨', fine: 300, isProtected: true, move: 'cruise', react: 'stay' },
  { key: 'orca', bout: { n: [6, 9], gap: [20, 30] }, gasp: DOLPHIN, blow: { h: 1.5, w: 1, foot: 0.25, dur: 0.36 }, leap: 'arc', leapWith: 1, breaches: { perHour: 2.4 }, breath: [90, 126], rare: 'S', name: '虎鯨', fine: 300, isProtected: true, move: 'school', react: 'flee',
    school: { n: [2, 4], sense: 110, sepR: 28, speed: 22, sep: 30, ali: 1.5, coh: 0.6, fear: 26, travel: 12, urge: 0.9, stay: 0 },
    prey: { keys: ['tuna', 'dolphin'], reach: 70, speed: 150, cd: [12, 20] } },
  { key: 'unicorn', name: '單角鼻魚', fine: 10, move: 'school', react: 'flee',
    school: { n: [5, 8], sense: 34, sepR: 9, speed: 10, sep: 50, ali: 1.1, coh: 0.7, fear: 24, travel: 4, urge: 0.3, stay: 0.2 } },
  { key: 'dancer', name: '血紅六鰓海牛', fine: 30, move: 'still', react: 'flee', fleeSpeed: 12, bottom: true },
  { key: 'cowrie', name: '黑星寶螺', fine: 10, move: 'still', react: 'hide', hideT: 3 },
  { key: 'seaapple', name: '紫偽翼手參', fine: 5, move: 'still', react: 'stay' },
  { key: 'banner', name: '白吻雙帶立旗鯛', fine: 10, move: 'school', react: 'flee',
    school: { alt: 10, n: [8, 14], sense: 30, sepR: 9, speed: 7, sep: 50, ali: 1.0, coh: 0.8, fear: 22, travel: 2, urge: 0.15, stay: 0, anchor: 0.2 } },
  { key: 'regal', name: '雙棘甲尻魚', fine: 30, move: 'hover', react: 'flee' },
  // ---- 第四批：梭魚細分（習性查證見 SPEC「第四批生物」） ----
  { key: 'bcuda', name: '巴拉金梭魚', fine: 80, move: 'cruise', react: 'flee', fleeSpeed: 75, curious: true,
    bite: { p: 0.5, cost: 80, text: '被巴拉金梭魚咬' },
    prey: { keys: ['bait', 'fusilier', 'sgt'], reach: 61, speed: 140, cd: [10, 18] } },
  // ---- 第五批（習性查證見 SPEC「第五批生物」）：每一種各畫各的 ----
  { key: 'bluefin', name: '藍鰭鰺', fine: 30, move: 'cruise', react: 'flee', fleeSpeed: 70,
    prey: { keys: ['bait', 'anthias', 'sgt'], reach: 65, speed: 145, cd: [9, 16] } },
  { key: 'golden', name: '無齒鰺', fine: 30, move: 'school', react: 'flee',
    school: { n: [4, 10], sense: 50, sepR: 9, speed: 12, sep: 40, ali: 1.6, coh: 0.3, fear: 28, travel: 8, urge: 0.7, stay: 0.2, alt: 4, escort: true } },
  { key: 'silvertip', rare: 'B', name: '白邊鰭真鯊', fine: 150, move: 'cruise', react: 'attack', attack: SHARK_ATTACK, prey: { ...SHARK_PREY, reach: 84 } },
  { key: 'lemon', rare: 'B', name: '尖齒檸檬鯊', fine: 150, move: 'cruise', react: 'flee', fleeSpeed: 40,
    bite: { p: 0.6, cost: 150, text: '被檸檬鯊咬' }, prey: { keys: ['ray', 'goat', 'flounder'], reach: 39, speed: 110, cd: [12, 20] } },
  { key: 'tiger', rare: 'A', name: '鼬鯊', fine: 300, move: 'cruise', react: 'attack', attack: { ...SHARK_ATTACK, cost: 300, text: '被虎鯊咬' },
    prey: { keys: ['turtle', 'hawksbill', 'ray'], reach: 65.8, speed: 120, cd: [14, 24] } },
  { key: 'eagle', rare: 'C', name: '眼斑鷂鱝', fine: 80, move: 'cruise', react: 'flee', bite: { p: 0.2, cost: 30, text: '被鷂鱝的尾刺刺到' }, fleeSpeed: 60 },
  { key: 'raccoon', name: '月斑蝴蝶魚', fine: 10, move: 'hover', react: 'flee' },
  { key: 'threadfin', name: '揚旛蝴蝶魚', fine: 10, move: 'hover', react: 'flee' },
  { key: 'longnose', name: '黃鑷口魚', fine: 10, move: 'hover', react: 'flee' },
  { key: 'koran', name: '疊波蓋刺魚', fine: 30, move: 'hover', react: 'flee' },
  { key: 'coralbeauty', name: '雙棘刺尻魚', fine: 10, move: 'hover', react: 'hide', hideT: 4, shy: { r: 18, into: 'hide' } },
  { key: 'mousegr', name: '駝背鱸', fine: 80, move: 'hover', react: 'flee',
    prey: { keys: ['domino', 'bait', 'crab'], reach: 17.5, speed: 100, cd: [9, 16] } },
  { key: 'coraltrout', name: '花斑刺鰓鮨', fine: 80, move: 'hover', react: 'flee',
    prey: { keys: ['anthias', 'sgt', 'cardinal'], reach: 19, speed: 110, cd: [8, 14] } },
  { key: 'bohar', name: '白斑笛鯛', fine: 30, move: 'cruise', react: 'flee', fleeSpeed: 60,
    prey: { keys: ['fusilier', 'anthias'], reach: 43.5, speed: 125, cd: [9, 16] } },
  { key: 'bullethead', name: '藍頭綠鸚哥魚', fine: 10, move: 'school', react: 'flee',
    school: { n: [6, 14], sense: 36, sepR: 9, speed: 10, sep: 40, ali: 1.4, coh: 0.25, fear: 26, travel: 5, urge: 0.5, stay: 0.3, alt: 5 } },
  { key: 'bicolor', name: '斑點鯨鸚哥魚', fine: 30, move: 'hover', react: 'flee' },
  { key: 'moonwrasse', name: '新月錦魚', fine: 10, move: 'hover', react: 'flee' },
  { key: 'fiveline', name: '五線笛鯛', fine: 10, move: 'school', react: 'flee',
    school: { n: [1, 300], nLog: [10.5, 1.1], sense: 32, sepR: 6, speed: 8, sep: 40, ali: 1.4, coh: 0.25, fear: 26, travel: 3, urge: 0.2, stay: 0.6 } },
  { key: 'yface', name: '黃顱蓋刺魚', fine: 30, move: 'hover', react: 'flee' },
  // ---- 第六批：海葵魚、雀鯛、刺尾鯛（習性查證見 SPEC「第六批生物」） ----
  { key: 'clarkii', name: '克氏雙鋸魚', fine: 10, move: 'hover', react: 'hide', hideT: 3, spawn: { at: 'anem', p: 0.3, n: [2, 2], r: 3, dy: [11, 16] } },
  { key: 'tomato', name: '白條雙鋸魚', fine: 10, move: 'hover', react: 'hide', hideT: 3, spawn: { at: 'anem', p: 0.25, n: [2, 2], r: 3, dy: [11, 16], maxY: 113 } },
  { key: 'pinkskunk', name: '粉紅雙鋸魚', fine: 10, move: 'hover', react: 'hide', hideT: 3, spawn: { at: 'anem', p: 0.25, n: [2, 2], r: 3, dy: [11, 16] } },
  { key: 'saddle', name: '鞍斑雙鋸魚', fine: 10, move: 'hover', react: 'hide', hideT: 3, spawn: { at: 'sand', p: 0.12, n: [2, 2], r: 2, dy: [3, 6] } },
  { key: 'maroon', name: '棘頰海葵魚', fine: 20, move: 'hover', react: 'hide', hideT: 3, spawn: { at: 'anem', p: 0.25, n: [2, 2], r: 3, dy: [11, 16], maxY: 150 } },
  { key: 'greenchromis', name: '藍綠光鰓雀鯛', fine: 5, move: 'school', react: 'flee', school: { alt: 4, n: [15, 40], sense: 22, sepR: 4, speed: 6, sep: 60, ali: 0.6, coh: 0.8, fear: 24, travel: 1, urge: 0.05, stay: 0, anchor: 0.4 }, spawn: { at: 'reef', p: 0, dy: [8, 16] } },
  { key: 'humbug', name: '三帶圓雀鯛', fine: 10, move: 'hover', react: 'hide', hideT: 3, spawn: { at: 'coral', p: 0.05, n: [4, 8], r: 3 } },
  { key: 'bluedevil', name: '圓尾金翅雀鯛', fine: 5, move: 'hover', react: 'flee', spawn: { at: 'coral', p: 0.05, n: [3, 5], r: 3, maxY: 94 } },
  { key: 'linedsurgeon', name: '線紋刺尾鯛', fine: 20, move: 'hover', react: 'flee', bite: { p: 0.4, cost: 20, text: '被線紋刺尾鯛的尾棘割到' }, spawn: { at: 'coral', p: 0.04, n: [2, 4], r: 5, maxY: 113 } },
  { key: 'convict', name: '綠刺尾鯛', fine: 5, move: 'school', react: 'flee', school: { alt: 4, n: [15, 40], sense: 34, sepR: 7, speed: 10, sep: 40, ali: 1.4, coh: 0.25, fear: 26, travel: 5, urge: 0.5, stay: 0.3 }, spawn: { at: 'reef', p: 0, dy: [6, 12] } },
  { key: 'bluetang', name: '擬刺尾鯛', fine: 20, move: 'hover', react: 'hide', bite: { p: 0.2, cost: 10, text: '被刺尾鯛尾柄的刀片割到' }, hideT: 4, shy: { r: 16, into: 'hide' }, spawn: { at: 'coral', p: 0.04, n: [3, 7], r: 4, dy: [8, 18], minY: 94 } },
  { key: 'orangespine', name: '黑背鼻魚', fine: 20, move: 'hover', react: 'flee', bite: { p: 0.2, cost: 10, text: '被鼻魚尾柄的骨板割到' }, spawn: { at: 'rock', p: 0.04, n: [2, 4], r: 6 } },
  { key: 'sailfin', name: '高鰭刺尾鯛', fine: 20, move: 'hover', react: 'flee', spawn: { at: 'coral', p: 0.04, n: [1, 2], r: 5 } },
  { key: 'picasso', name: '尖吻棘魨', fine: 20, move: 'hover', react: 'hide', hideT: 4, shy: { r: 20, into: 'hide' }, spawn: { at: 'rock', p: 0.04, n: [1, 1], r: 5, maxY: 113 } },
  { key: 'starry', name: '星斑叉鼻魨', fine: 50, move: 'cruise', react: 'puff', fleeSpeed: 10, spawn: { at: 'water', p: 0.015, n: [1, 1], dy: [50, 120] } },
  { key: 'mappuffer', name: '輻紋叉鼻魨', fine: 30, move: 'hover', react: 'puff', fleeSpeed: 10, spawn: { at: 'rock', p: 0.025, n: [1, 1], r: 3 } },
  { key: 'valentini', name: '瓦氏尖鼻魨', fine: 10, move: 'hover', react: 'puff', fleeSpeed: 12, spawn: { at: 'coral', p: 0.05, n: [3, 6], r: 3 } },
  { key: 'birdwrasse', name: '雜色尖嘴魚', fine: 10, move: 'hover', react: 'flee', spawn: { at: 'coral', p: 0.04, n: [1, 1], r: 7 } },
  { key: 'giantgr', name: '鞍帶石斑魚', fine: 300, rare: 'A', move: 'hover', react: 'flee', fleeSpeed: 30, prey: { keys: ['lobster', 'ray', 'crab'], reach: 14, speed: 100, cd: [12, 22] }, spawn: { at: 'rock', p: 0.02, n: [1, 1], r: 2, dy: [6, 10] } },
  { key: 'lyretail', name: '星鱠', fine: 50, move: 'hover', react: 'flee', prey: { keys: ['anthias', 'sgt'], reach: 18, speed: 110, cd: [9, 16] }, spawn: { at: 'rock', p: 0.025, n: [1, 1], r: 4, minY: 141 } },
  { key: 'peacock', name: '斑點九刺鮨', fine: 30, move: 'hover', react: 'flee', prey: { keys: ['sgt', 'domino', 'cardinal'], reach: 17, speed: 105, cd: [8, 14] }, spawn: { at: 'rock', p: 0.035, n: [2, 5], r: 3, maxY: 150 } },
  // ---- 第九批生物：豆娘魚、蝴蝶魚、馬夫魚、刺尻魚、蓋刺魚（習性查證見 SPEC） ----
  { key: 'sergeant', name: '條紋豆娘魚', fine: 5, move: 'hover', react: 'flee', spawn: { at: 'reef', p: 0.04, n: [5, 9], r: 5, dy: [10, 22], maxY: 141 } },
  { key: 'saddlebfly', name: '鞍斑蝴蝶魚', fine: 10, move: 'hover', react: 'flee', spawn: { at: 'coral', p: 0.04, n: [2, 2], r: 5 } },
  { key: 'ornate', name: '華麗蝴蝶魚', fine: 10, move: 'hover', react: 'flee', spawn: { at: 'coral', p: 0.04, n: [2, 2], r: 4 } },
  { key: 'pennant', name: '金口馬夫魚', fine: 10, move: 'hover', react: 'flee', spawn: { at: 'coral', p: 0.04, n: [2, 2], r: 4 } },
  { key: 'bicolorangel', name: '二色刺尻魚', fine: 10, move: 'hover', react: 'hide', hideT: 4, shy: { r: 18, into: 'hide' }, spawn: { at: 'coral', p: 0.04, n: [2, 4], r: 2 } },
  { key: 'sixbar', name: '六帶蓋刺魚', fine: 30, move: 'hover', react: 'flee', spawn: { at: 'coral', p: 0.03, n: [1, 2], r: 5 } },
  // ---- 第十批生物：塘鱧、鰕虎、䲁、擬雀鯛、花鮨、天竺鯛、棘鱗魚、䱵、䲗、蓑鮋（習性查證見 SPEC） ----
  { key: 'firegoby', name: '絲鰭線塘鱧', fine: 10, move: 'hover', react: 'hide', hideT: 5, shy: { r: 22, into: 'hide' }, spawn: { at: 'rock', p: 0.04, n: [2, 2], r: 1, dy: [3, 6], minY: 56 } },
  { key: 'falsecleaner', name: '縱帶盾齒鳚', fine: 10, move: 'hover', react: 'flee', spawn: { at: 'rock', p: 0.03, n: [1, 2], r: 4 } },
  { key: 'purpleanthias', name: '靜擬花鮨', fine: 5, move: 'school', react: 'flee', school: { alt: 5, n: [12, 30], sense: 22, sepR: 5, speed: 6, sep: 60, ali: 0.6, coh: 0.8, fear: 24, travel: 1, urge: 0.05, stay: 0, anchor: 0.4 }, spawn: { at: 'reef', p: 0, dy: [12, 22], minY: 94 } },
  { key: 'banggai', name: '考氏鰭天竺鯛', fine: 20, move: 'hover', react: 'hide', hideT: 4, shy: { r: 16, into: 'hide' }, spawn: { at: 'sand', p: 0.1, n: [3, 6], r: 2, dy: [3, 7], maxY: 150 } },
  { key: 'longnosehawk', name: '尖吻䱵', fine: 20, move: 'still', react: 'flee', spawn: { at: 'rock', p: 0.06, n: [2, 2], dy: [1, 3], minY: 235 } },
  { key: 'mandarin', name: '花斑連鰭䲗', fine: 30, move: 'hover', react: 'hide', hideT: 5, shy: { r: 16, into: 'hide' }, spawn: { at: 'coral', p: 0.03, n: [2, 4], r: 2, dy: [1, 3], maxY: 170 } },
  { key: 'spotfinlion', name: '觸角蓑鮋', fine: 20, move: 'hover', react: 'stay', venom: { cost: 30, text: '被蓑鮋刺到' }, contact: true, spawn: { at: 'rock', p: 0.03, n: [1, 1], r: 1, dy: [2, 5] } },
  { key: 'zebralion', name: '斑馬短鰭蓑鮋', fine: 20, move: 'hover', react: 'stay', venom: { cost: 30, text: '被短鰭蓑鮋刺到' }, contact: true, spawn: { at: 'rock', p: 0.03, n: [2, 3], r: 1, dy: [2, 5] } },
  { key: 'honeycomb', undulate: EEL, name: '大斑裸胸鯙', fine: 50, den: true, move: 'still', react: 'hide', hideT: 5, bite: { p: 0.6, cost: 100, text: '被大斑裸胸鯙咬' }, prey: { keys: ['squid', 'domino'], reach: 5, speed: 120, cd: [10, 18], night: true }, spawn: { at: 'rock', p: 0.04, n: [1, 1], dy: [2, 4] } },
  { key: 'ribbon', undulate: RIBBON, name: '黑身管鼻鯙', fine: 30, burrow: true, shows: RIBBON_SHOWS, move: 'still', react: 'hide', hideT: 5, shy: { r: 18, into: 'hide' }, spawn: { at: 'sand', p: 0.1, n: [1, 1], dy: [3, 4] } },
  { key: 'snowflake', undulate: EEL, name: '星帶蝮鯙', fine: 20, move: 'still', react: 'hide', hideT: 4, prey: { keys: ['crab', 'hermit'], reach: 9, speed: 90, cd: [12, 20] }, spawn: { at: 'rock', p: 0.04, n: [1, 1], dy: [1, 3], maxY: 113 } },
  { key: 'kuda', name: '庫達海馬', fine: 50, move: 'still', react: 'stay', spawn: { at: 'coral', p: 0.03, n: [2, 2], dy: [2, 4], maxY: 113 } },
  { key: 'ringedpipe', name: '帶紋矛吻海龍', fine: 30, move: 'hover', react: 'flee', spawn: { at: 'rock', p: 0.03, n: [1, 2], r: 1, dy: [2, 4], minY: 47 } },
  { key: 'stonefish', name: '玫瑰毒鮋', fine: 0, move: 'still', react: 'stay', camo: true, venom: { cost: 100, text: '被石頭魚刺到' }, contact: true, spawn: { at: 'rock', p: 0.025, n: [1, 1], dy: [1, 2] } },
  { key: 'weedy', name: '前鰭吻鮋', fine: 80, move: 'still', react: 'stay', contact: true, venom: { cost: 50, text: '被前鰭吻鮋的毒棘刺到' }, camo: true, spawn: { at: 'rock', p: 0.012, n: [1, 1], dy: [1, 2], minY: 94 } },
  // ---- 第十二批生物：霞蝶魚、鯙、剃刀魚、革單棘魨、鰆、鯖、烏尾鮗、笛鯛、鋸鱗魚、雙髻鯊、條尾魟（習性查證見 SPEC） ----
  { key: 'pyramid', name: '多鱗霞蝶魚', fine: 10, move: 'school', react: 'flee', school: { alt: 8, n: [20, 60], sense: 26, sepR: 6, speed: 7, sep: 60, ali: 0.6, coh: 0.8, fear: 24, travel: 1, urge: 0.05, stay: 0, anchor: 0.4 }, spawn: { at: 'reef', p: 0, dy: [18, 35] } },
  { key: 'whitemouth', undulate: EEL, name: '白口裸胸鯙', fine: 30, den: true, move: 'still', react: 'hide', hideT: 4, bite: { p: 0.5, cost: 50, text: '被白口裸胸鯙咬' }, prey: { keys: ['domino', 'sgt'], reach: 11, speed: 120, cd: [10, 18] }, spawn: { at: 'rock', p: 0.04, n: [1, 1], dy: [2, 4] } },
  { key: 'ghostpipe', name: '剃刀魚', fine: 50, move: 'still', react: 'stay', camo: true, spawn: { at: 'rock', p: 0.02, n: [1, 2], dy: [3, 6], minY: 38 } },
  { key: 'spanish', leap: 'jump', leapEvery: [20, 40], name: '康氏馬加鰆', fine: 50, move: 'cruise', react: 'flee', fleeSpeed: 90, prey: { keys: ['bait', 'fusilier'], reach: 82, speed: 160, cd: [9, 16] }, spawn: { at: 'water', p: 0.02, n: [1, 1], dy: [40, 100], minY: 94 } },
  { key: 'dogtooth', name: '裸鰆', fine: 100, rare: 'C', move: 'cruise', react: 'flee', fleeSpeed: 90, prey: { keys: ['fusilier', 'squid'], reach: 86, speed: 160, cd: [9, 16] }, spawn: { at: 'water', p: 0.03, n: [1, 3], dy: [40, 100] } },
  { key: 'greathammer', name: '無溝雙髻鯊', fine: 300, rare: 'A', move: 'cruise', react: 'flee', fleeSpeed: 70, prey: { keys: ['ray', 'grouper'], reach: 70.5, speed: 125, cd: [14, 24] }, spawn: { at: 'water', p: 0.014, n: [1, 1], dy: [20, 70] } },
  { key: 'blotchedray', name: '邁氏擬條尾魟', fine: 100, rare: 'C', move: 'still', react: 'flee', venom: { cost: 30, text: '被魟魚的尾刺刺到' }, fleeSpeed: 35, bottom: true, spawn: { at: 'sand', p: 0.12, n: [1, 1], dy: [1, 2], minY: 170 } },
  { key: 'pinnatus', name: '圓翅燕魚', fine: 30, move: 'hover', react: 'flee', spawn: { at: 'rock', p: 0.025, n: [1, 1], r: 3, dy: [5, 10], minY: 141 } },
  { key: 'mahi', leap: 'jump', leapEvery: [20, 40], name: '鬼頭刀', fine: 100, rare: 'B', move: 'school', react: 'flee', school: { n: [3, 8], sense: 60, sepR: 14, speed: 26, sep: 40, ali: 1.8, coh: 0.3, fear: 34, travel: 14, urge: 0.95, stay: 0 }, prey: { keys: ['flying', 'bait'], reach: 72, speed: 160, cd: [9, 16] }, spawn: { at: 'surface', p: 0, dy: [42, 95] } },
  { key: 'cobia', name: '海鱺', fine: 50, move: 'school', react: 'flee', school: { n: [1, 3], sense: 60, sepR: 14, speed: 13, sep: 40, ali: 1.5, coh: 0.3, fear: 26, travel: 7, urge: 0.6, stay: 0.1, escort: 'big' }, spawn: { at: 'water', p: 0, dy: [30, 90] } },
  { key: 'crocodile', name: '博氏孔鯒', fine: 30, move: 'still', react: 'flee', camo: true, spawn: { at: 'rock', p: 0.03, n: [1, 1], dy: [1, 2] } },
  { key: 'cowfish', name: '角箱魨', fine: 20, move: 'hover', react: 'flee', fleeSpeed: 16, spawn: { at: 'sand', p: 0.1, n: [1, 1], r: 5, dy: [2, 5] } },
  { key: 'foxface', name: '狐籃子魚', fine: 20, move: 'hover', react: 'flee', bite: { p: 0.3, cost: 20, text: '被籃子魚的毒棘刺到' }, spawn: { at: 'coral', p: 0.04, n: [1, 2], r: 4 } },
  { key: 'harlequinsweet', name: '斑胡椒鯛', fine: 20, move: 'hover', react: 'flee', spawn: { at: 'rock', p: 0.03, n: [1, 1], r: 1, dy: [4, 9] } },
  { key: 'bull', name: '低鰭真鯊', fine: 300, rare: 'A', move: 'cruise', react: 'flee', fleeSpeed: 50, bite: { p: 0.8, cost: 300, text: '被公牛鯊咬' }, prey: { keys: ['ray', 'grouper'], reach: 67.5, speed: 120, cd: [12, 22] }, spawn: { at: 'water', p: 0.014, n: [1, 1], dy: [20, 60], maxY: 281 } },
  { key: 'yellowedge', undulate: EEL, name: '黃邊鰭裸胸鯙', fine: 50, den: true, move: 'still', react: 'hide', hideT: 5, bite: { p: 0.6, cost: 90, text: '被黃邊鰭裸胸鯙咬' }, prey: { keys: ['sgt', 'squid'], reach: 7, speed: 120, cd: [10, 18] }, spawn: { at: 'rock', p: 0.04, n: [1, 1], dy: [2, 4] } },
  { key: 'paintedfrog', name: '白斑躄魚', fine: 50, move: 'still', react: 'flee', fleeSpeed: 8, camo: true, spawn: { at: 'rock', p: 0.02, n: [1, 1], dy: [1, 2] } },
  { key: 'gurnard', name: '東方飛角魚', fine: 50, move: 'still', react: 'flee', fleeSpeed: 10, camo: true, bottom: true, spawn: { at: 'sand', p: 0.06, n: [1, 1], dy: [1, 2] } },
  // ---- 無脊椎動物（三）（習性查證見 SPEC） ----
  { key: 'i3_triton', name: '大法螺', fine: 50, move: 'still', react: 'stay', bottom: true, spawn: { at: 'reef', p: 0.02, n: [1, 1], dy: [1, 2] } },
  { key: 'i3_annaslug', name: '安娜多彩海蛞蝓', fine: 10, move: 'still', react: 'stay', bottom: true, spawn: { at: 'reef', p: 0.04, n: [1, 1], dy: [1, 2], minY: 141 } },
  { key: 'i3_kubaryana', name: '庫柏利多角海牛', fine: 10, move: 'still', react: 'stay', bottom: true, spawn: { at: 'reef', p: 0.04, n: [1, 1], dy: [1, 2] } },
  { key: 'i3_magnifica', name: '公主海葵', fine: 30, move: 'still', react: 'stay', bottom: true, spawn: { at: 'rock', p: 0.02, n: [1, 1], dy: [1, 2] } },
  { key: 'i3_quadricolor', name: '奶嘴海葵', fine: 30, move: 'still', react: 'hide', hideT: 4, bottom: true, spawn: { at: 'rock', p: 0.02, n: [1, 3], dy: [1, 2] } },
  { key: 'i3_mastigias', name: '巴布亞硝水母', fine: 10, move: 'hover', react: 'stay', spawn: { at: 'surface', p: 0.02, n: [1, 1], dy: [3, 20] } },
  { key: 'i3_physalia', floats: true, name: '僧帽水母', fine: 0, move: 'cruise', react: 'stay', contact: true, venom: { cost: 20, text: '被僧帽水母螫到' }, spawn: { at: 'surface', p: 0.02, n: [1, 1], dy: [13, 17] } },
  { key: 'i3_chironex', name: '澳洲箱形水母', fine: 50, move: 'cruise', react: 'stay', contact: true, venom: { cost: 300, text: '被澳洲箱形水母螫到' }, spawn: { at: 'surface', p: 0.02, n: [1, 1], dy: [5, 40], maxY: 47 } },
  // ---- 無脊椎動物（一）（習性查證見 SPEC） ----
  { key: 'i1_mimicoctopus', name: '擬態章魚', fine: 100, move: 'still', react: 'hide', hideT: 6, bottom: true, spawn: { at: 'sand', p: 0.02, n: [1, 1], dy: [1, 2] } },
  { key: 'i1_coconutoctopus', name: '條紋蛸', fine: 50, move: 'still', react: 'hide', hideT: 5, bottom: true, spawn: { at: 'sand', p: 0.1, n: [1, 1], dy: [1, 2] } },
  { key: 'i1_flamboyant', name: '火焰烏賊', fine: 100, move: 'hover', react: 'flee', fleeSpeed: 15, bottom: true, spawn: { at: 'sand', p: 0.02, n: [1, 1], r: 4, dy: [1, 2], minY: 28 } },
  { key: 'i1_bobtail', name: '目斗仔', fine: 10, move: 'still', react: 'hide', hideT: 6, burrow: true, spawn: { at: 'sand', p: 0.1, n: [1, 1] } },   // p、hideT 沒有實測依據：沒查到密度和埋多久，數字是 Ken 決定的（規格 8.5）
  { key: 'i1_bandedcoral', name: '猬蝦', fine: 10, move: 'still', react: 'stay', spawn: { at: 'rock', p: 0.04, n: [1, 1], dy: [1, 3] } },
  { key: 'i1_emperorshrimp', name: '象鼻岩蝦', fine: 20, move: 'still', react: 'stay', bottom: true, spawn: { at: 'sand', p: 0.05, n: [1, 1], dy: [1, 2] } },
  { key: 'i1_harlequin', name: '油彩蠟膜蝦', fine: 30, move: 'still', react: 'hide', hideT: 4, prey: { keys: ['star', 'cots'], reach: 13.5, speed: 6, cd: [20, 30] }, spawn: { at: 'rock', p: 0.02, n: [1, 1], dy: [1, 2], maxY: 188 } },
  { key: 'i1_boxer', name: '花紋細螯蟹', fine: 20, move: 'still', react: 'hide', hideT: 4, bottom: true, spawn: { at: 'rock', p: 0.04, n: [1, 1], dy: [1, 2], maxY: 188 } },
  { key: 'i1_porcelain', name: '紅斑新岩瓷蟹', fine: 10, move: 'still', react: 'stay', spawn: { at: 'anem', p: 0.2, n: [1, 1], r: 2, dy: [9, 13], maxY: 94 } },
  // ---- 無脊椎動物（二）（習性查證見 SPEC） ----
  { key: 'i2_cushion', name: '麵包海星', fine: 20, move: 'still', react: 'stay', bottom: true, spawn: { at: 'coral', p: 0.04, n: [1, 1], dy: [1, 2], maxY: 188 } },
  { key: 'i2_chocchip', name: '瘤海星', fine: 20, move: 'still', react: 'stay', bottom: true, spawn: { at: 'sand', p: 0.1, n: [1, 1], dy: [1, 2] } },
  { key: 'i2_slatepencil', name: '石筆海膽', floor: true, fine: 20, move: 'still', react: 'stay', bottom: true, spawn: { at: 'rock', p: 0.04, n: [1, 1], dy: [1, 2], maxY: 235 } },
  { key: 'i2_fireurchin', name: '火海膽', floor: true, fine: 0, move: 'still', react: 'stay', contact: true, venom: { cost: 20, text: '被火海膽刺到' }, bottom: true, spawn: { at: 'sand', p: 0.1, n: [1, 1], dy: [1, 2] } },
  { key: 'i2_giantclam', name: '巨硨磲蛤', fine: 150, move: 'still', react: 'stay', bottom: true, spawn: { at: 'reef', p: 0.02, n: [1, 1], dy: [1, 2] } },
  { key: 'f2_undulatedmoray', undulate: EEL, name: '波紋裸胸鯙', fine: 50, den: true, move: 'still', react: 'hide', hideT: 5, bite: { p: 0.5, cost: 80, text: '被波紋裸胸鯙咬' }, prey: { keys: ['domino', 'octopus'], reach: 9, speed: 120, cd: [10, 18], night: true }, spawn: { at: 'rock', p: 0.02, n: [1, 1], dy: [2, 4] } },
  { key: 'n42_oceanicmanta', leap: 'flop', leapEvery: [30, 60], name: '雙吻前口蝠鱝', fine: 300, rare: 'A', move: 'cruise', react: 'flee', fleeSpeed: 40, spawn: { at: 'water', p: 0.01, n: [1, 2], dy: [30, 120] } },
];

/** 圖上身體的範圍 [左, 上, 右, 下]（格；右和下不含）：規則見 rules.ts 的 BODY_CORE。
 *  先算每一格離輪廓邊緣幾格（斜的也算一格），留下夠裡面的那些格，取它們的外框再往外放回去 */
export function bodyBox(rows: string[]): [number, number, number, number] {
  const W = rows[0].length, H = rows.length, d = new Uint16Array(W * H), at = (x: number, y: number): number => (x < 0 || y < 0 || x >= W || y >= H ? 0 : d[y * W + x]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (rows[y][x] !== '.') d[y * W + x] = 1 + Math.min(at(x - 1, y), at(x, y - 1), at(x - 1, y - 1), at(x + 1, y - 1));
  let deep = 0;
  for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { const i = y * W + x; if (d[i]) { d[i] = Math.min(d[i], 1 + Math.min(at(x + 1, y), at(x, y + 1), at(x + 1, y + 1), at(x - 1, y + 1))); deep = Math.max(deep, d[i]); } }
  const need = Math.max(1, Math.ceil(BODY_CORE * deep)), grow = need - 1;
  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[y * W + x] >= need) { x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); }
  return [Math.max(0, x0 - grow), Math.max(0, y0 - grow), Math.min(W, x1 + grow), Math.min(H, y1 + grow)];
}
function makeLook(art: LookArt, shows = 1): Look {
  const a = { ...art, rows: art.rows.slice(0, Math.round(art.rows.length * shows)) }, W = a.rows[0].length, H = a.rows.length, [x0, y0, x1, y1] = bodyBox(a.rows);
  return { ...a, w: W * ART_CELL, h: H * ART_CELL, hw: (x1 - x0) * ART_CELL / 2, hh: (y1 - y0) * ART_CELL / 2, ox: (W - x0 - x1) * ART_CELL / 2, oy: (H - y0 - y1) * ART_CELL / 2 };
}
/** 畫出來的身體，中間離整張圖的中線幾像素（往下是正的）：有畫的格子的平均高度 */
export function midOf(L: Look): number {
  let sum = 0, n = 0;
  L.rows.forEach((row, y) => { for (const cell of row) if (cell !== '.') { sum += y + 0.5; n++; } });
  return (sum / n - L.rows.length / 2) * ART_CELL;
}
/** 圖上這一點有沒有畫東西。lx、ly：從身體中心算的像素（朝右時；朝左的先把 lx 反過來再問） */
export function lookSolid(L: Look, lx: number, ly: number): boolean {
  const cx = Math.floor((lx + L.w / 2 - L.ox) / ART_CELL), cy = Math.floor((ly + L.h / 2 - L.oy) / ART_CELL);
  return cy >= 0 && cy < L.rows.length && cx >= 0 && cx < L.rows[0].length && L.rows[cy][cx] !== '.';
}

/** 這個樣子現在該畫哪一格：0 是平常那一格，1 以上是 swim 裡的第幾張。有游泳圖的（海龜）在游的時候照 SWIM_CYCLE 輪，停著用平常那一格。t：秒；phase：每隻錯開一點 */
export const swimFrame = (L: Look, moving: boolean, t: number, phase = 0): number => (L.swim && moving ? SWIM_CYCLE[Math.floor(t / SWIM_STEP + phase) % SWIM_CYCLE.length] : 0);

/** 住在礁石洞裡的（den）平常露在礁石外面幾像素：身長（半寬的兩倍）× DEN_OUT 的比例，四捨五入。hw：這一隻的半寬 */
export const denOut = (hw: number, night: boolean): number => Math.round(2 * hw * (night ? DEN_OUT.night : DEN_OUT.day));

/** 這個檔裡的距離和速度是上一版的像素：換成現在的像素。哪些欄位是距離或速度列在這裡 */
function toPx(s: SpeciesData): void {
  const scale = <T extends object>(obj: T | undefined, ...keys: (keyof T)[]): void => { if (obj) for (const k of keys) { const v = obj[k]; if (typeof v === 'number') (obj[k] as number) = o(v); else if (Array.isArray(v)) (obj[k] as number[]) = v.map(o); } };
  if (s.prey) s.prey = { ...s.prey }; if (s.attack) s.attack = { ...s.attack };   // 幾種鯊魚共用同一份（SHARK_ATTACK、SHARK_PREY）：先各自複製，才不會被換算好幾次
  scale(s, 'fleeSpeed'); scale(s.attack, 'speed'); scale(s.shy, 'r'); scale(s.guard, 'r'); scale(s.prey, 'reach', 'speed', 'seek');
  scale(s.school, 'sense', 'sepR', 'speed', 'sep', 'fear', 'travel', 'alt');   // spawn 欄位不換：它是生成表的單位，由 sim/spawn.ts 換
}
/** 鯨魚隔幾秒跳一次：照真實的，但一局平均不少於 WHALE_LEAPS.min 次 */
export function breachEvery(perHour = 0): [number, number] {
  const mean = Math.min(WHALE_LEAPS.dive / WHALE_LEAPS.min, 3600 / perHour);
  return [mean * (1 - WHALE_LEAPS.spread), mean * (1 + WHALE_LEAPS.spread)];
}
export const SP: Record<string, number> = {};
export const SPECIES: Species[] = DATA.map((d, i) => {
  if (!ART[d.key]) throw new Error(`${d.key} 沒有圖（tools/art/creatures/）`);
  toPx(d);
  const looks = ART[d.key].map(a => makeLook(a, d.shows)), s: Species = { ...d, looks, hw: looks[0].hw, hh: looks[0].hh };
  SP[s.key] = i;
  if (PARKED.has(s.key)) s.parked = true;
  s.act = DIEL[s.key] ?? 'both';
  s.flow = FLOWS[s.key];
  s.sleep = SLEEP[s.key] ?? 'unknown';
  const who = COCOON[s.key] ?? [];
  if (who === 'all') for (const L of looks) L.cocoon = true;
  else for (const id of who) { const L = looks.find(l => l.id === id); if (!L) throw new Error(`${s.key} 沒有 ${id} 這個樣子（sleep.json 的 cocoon.who）`); L.cocoon = true; }
  s.impact = IMPACTS[s.key];
  if (s.breaches) s.leapEvery = breachEvery(s.breaches.perHour);
  if (s.gasp && looks.some(L => !L.blowhole)) throw new Error(`${s.key} 用肺呼吸，但有樣子沒標呼吸孔（圖檔的 blowhole）`);
  if (s.leap && !s.impact) throw new Error(`${s.key} 會跳，但 impacts.ts 沒有牠的落水資料`);
  if (DEPTHS[s.key]) { s.depth = DEPTHS[s.key]; if (s.spawn) { delete s.spawn.minY; delete s.spawn.maxY; } }   // 有深度資料的：以深度表為準，不再用各批自己寫的深度限制
  return s;
});
