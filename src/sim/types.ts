// 主機端的遊戲狀態。這個資料夾裡的程式不碰瀏覽器，可以直接在 Node 裡跑測試。

import type { Blast } from './impact.js';
import type { Turn } from './turn.js';
import type { Look } from '../rules.js';

/** 生物同一時間只會在一個狀態 */
export type CState =
  | 'sleep'     // 夜潛：白天活動的魚在睡覺，貼著底不動
  | 'idle'      // 待在自己的位置（不動，或在原地小範圍晃）
  | 'cruise'    // 巡游：朝一個方向慢慢游過去（有 patrol 的沿著一片礁石來回）
  | 'school'    // 群游：照 boids 規則跟同伴一起游
  | 'flee'      // 受驚逃開
  | 'return'    // 平靜下來，游回原位或新位置
  | 'hide'      // 躲起來（縮進洞、沙、殼）
  | 'dive'      // 往下鑽進礁洞（紅牙鱗魨）
  | 'hunt'      // 追獵物
  | 'warn'      // 被摸後停住發抖，準備反擊
  | 'charge'    // 朝潛水員衝過去
  | 'surface'   // 游上水面換氣再下來（海龜、海蛇、鯨豚）
  | 'leap'      // 跳出水面滑翔（飛魚）
  | 'clean'     // 停在清潔站讓清潔魚清
  | 'ride';     // 吸附在宿主身上跟著走（䲟魚）

/** 有大小的東西（物種、樣子、一隻生物都算）：身體的半寬、半高（像素） */
export interface Box { hw: number; hh: number }

export interface Creature {
  rng: number;             // 牠自己那一條亂數的狀態（util.ts 的 useRng／rnd）
  fx?: number; fy?: number;   // 群游：上一次算出來要往哪游（魚很多時輪流算）
  id: number;
  sp: number;              // species.ts 裡 SPECIES 的索引
  look: number;            // 牠是這一種的哪個樣子（species.ts 的 looks 的索引）；生成時抽一次，之後不變，跟著快照傳給每個玩家
  hw: number; hh: number;  // 這一隻身體的半寬、半高（像素；照牠的樣子，幼體比較小）
  vw: number; vh: number;  // 這一隻的圖離身體中心最遠到哪（像素，左右、上下）：量「離人多遠」「在不在畫面裡」從圖的邊緣算，很長的鯨魚才不會露出半身卻還沒開始動、還沒傳給玩家
  x: number; y: number;
  vx: number; vy: number;
  st: CState;
  t: number;               // 目前狀態的計時器
  ph: number;              // 每隻不同的相位，讓擺動不同步
  home?: { x: number; y: number; r: number };                    // 有固定位置的生物
  cruise?: { vx: number; amp: number; wf: number; by: number };  // 巡游的生物
  patrol?: { x0: number; x1: number; leg: number; gone: number; rest: number };   // 沿著礁石來回的：這一片礁石的左右、這一段多長、已經游多遠、還要探洞幾秒
  tilt?: number;           // 沒在走上水面路線時，身體斜幾弧度（正的＝頭朝下；沿著礁石來回的才有）
  way?: number;            // 頭朝哪邊（1 右、-1 左）：掉頭要彎完才再換邊、停下來也不換的才有（species 的 undulate.turn 的 within）
  turn?: Turn;             // 正在掉頭、身體還彎著（species 的 undulate.turn 才有）：摸的判定用
  band?: [number, number]; // 群游的魚喜歡待的深度範圍
  urge: number;            // 群游：現在多想移動（0～1）
  panic: number;           // 群游：還要驚慌幾秒
  scare?: number;          // 群游：這一群還算「被趕」幾秒（一隻被嚇到會傳遍整群）
  pose: number;            // 1 = 正在吃海草
  puff: number;            // 河豚還要鼓幾秒
  up: number; ux: number; uy: number;      // 上水面換氣：0 上升、1 換氣、2 下降
  target: number;          // 追的獵物 id
  who: string;             // 要衝撞的潛水員 id
  tx: number; ty: number;  // 衝撞或游回去的目標點
  rs: number;              // 游回去的速度
  bit: boolean;            // 這次衝撞已經咬到了
  pcd: number;             // 還要幾秒才會再餓；-1 = 還沒設定
  ccd: number;             // 還要幾秒才會再去清潔站／再找宿主
  air: number;             // 還能憋幾秒（用肺呼吸的才用得到）
  left?: number;           // 這一輪還要換幾口氣（正在一輪中間的才有；species.ts 的 bout）
  head?: number;           // 有海流的局：停著的時候面朝哪邊（迎流的那一側；station.ts）
  bait?: boolean;          // 安全停留時被飼料引來的
  feed: number;            // 吃飼料：幾秒後衝向下一口；0 = 不是來吃飼料的
  tb: Record<string, number>;   // 每個潛水員上次摸牠的時間
  cb: Record<string, number>;   // 每個潛水員上次身體碰到牠的時間
  lcd?: number;            // 多久之後自己去跳一次（有 leapEvery 的）。鯨魚的可以是負的：時間早就到了，還在等換氣結束
  early?: number;          // 鯨魚：被同伴帶著提早跳的，原本還差幾秒才輪到
  trip?: Trip;             // 正在走的上水面路線（換氣或跳）
  asleep?: boolean;        // 夜潛：這一隻是在睡覺的（被摸醒之後會回去繼續睡）
  org?: { x: number; y: number };   // 牠原本待的地方（生成時的位置）：被趕開之後不會離這裡太遠
  cell?: number; lmz?: number;   // 生成牠的那一格海床、大地形的編號（釋放後讓那一格可以再生成）
  shown: boolean;          // 教練已經介紹過
  dead: boolean;
}

/** 被漁網纏住。id：哪一張網（litter.ts 的 id）；done：掙脫的進度（秒，到 LITTER.net.free 就掙脫）；help：現在幾個潛伴在旁邊幫；by：幫過忙的人 */
export interface Tangle { id: number; done: number; help: number; by: Set<string> }
export interface Diver {
  id: string;
  x: number; y: number;
  face: number;            // 1 朝右、-1 朝左
  score: number;
  gave?: number;           // 教練上一次追不到他而放棄的時間
  ch: number;              // 蓄力 0～1
  rt: number;              // 伸手剩餘時間
  rl: number;              // 這次伸手的長度
  hit: boolean;            // 這次伸手已經摸到了
  pk: number;              // 上一拍有沒有按著
  stun: number;
  cc: number;              // 碰到珊瑚後還要幾秒才會再罰
  ck: boolean;             // 這次伸手已經碰到珊瑚了
  lock: number;            // 入水動畫還剩幾秒（這段時間不能操作）
  freed?: number;          // 上一次被教練放開的時間（之後幾秒內不罰圈外）
  boat?: boolean;          // 從途中開來的船（Game.boat）下水，不是原本那艘
  came?: { t: number; air: number };   // 途中才來的：遊戲時間第幾秒、氣瓶剩多少的時候來的（日誌用）
  net?: Tangle;            // 正被哪一張漁網纏住（sim/litter.ts）
  mask?: Mask;             // 這一局會進水的面鏡；不會的人、已經排乾淨的人、還沒會合的人沒有（mask.ts）
  late?: boolean;          // 途中才來的：正在入水、游去跟教練會合，還不能操作（late.ts、follow.ts）
  off?: boolean;           // 這個人斷線了：自己跟在教練後面（follow.ts）
  tow?: boolean;           // 正被教練拖回去（不能操作，位置跟著前一個人）
  far: number;             // 在圈外累計的秒數
  dpv: number; dpvN: number;  // 水推剩餘秒數、個人已經領過幾次
  dex: Set<string>;        // 這一局摸到過的物種
  log: DiveLog;            // 潛水日誌用的記錄
  inp: { dx: number; dy: number; k: number };
}

export interface DiveLog {
  maxY: number; sumY: number; t: number;          // 最深、深度累計、在水裡的秒數
  prof: number[];                                 // 每秒一個深度（公尺），畫潛水側面圖用
  seen: Set<string>;                              // 出現在自己畫面範圍內的物種
  touched: Record<string, number>;                // 每一種摸了幾次
  nTouch: number; earn: number;                   // 偷摸成功幾次、賺多少
  nCaught: number; caught: number;                // 被教練抓到幾次、罰多少
  nHurt: number; hurt: number;                    // 被咬被刺幾次、醫藥費
  follow: number;                                 // 沒跟上教練罰多少
  nCoral: number; coral: number;                  // 碰到珊瑚幾次、罰多少
}
/** 結算時送給玩家的日誌 */
export interface LogOut {
  seed: number; night: boolean; time: number; maxDepth: number; avgDepth: number; tempTop: number; tempBottom: number; airIn: number; airOut: number;
  touched: Record<string, number>; seen: string[]; profile: number[];
  nTouch: number; earn: number; nCaught: number; caught: number; nHurt: number; hurt: number; follow: number; nCoral: number; coral: number;
}
/** 上水面的路線（規格 8.4）：t 已經走了幾秒；從 (x0, y0) 出發，往 dir 那邊，出發時往前的速率 v0 */
interface TripBase { t: number; x0: number; y0: number; dir: number; v0: number }
/** 換氣：往上 tu 秒到 top，在水面 hold 秒（身體繞著呼吸孔換姿勢，結束時中心在 end），往下 td 秒到 y1；drift 是本來停著的順便漂多遠；fluke 這一趟舉不舉尾；
 *  sp、look：誰、哪個樣子（姿勢和高度由呼吸孔在圖上的位置算）；cut：呼吸孔破水是第幾秒（鯨豚在這時候噴氣）；left：這一口之後，這一輪還有幾口。
 *  連續噴的，t 從負的開始：還沒到下一次的時間，先在水面下平平往前游 */
export interface BreathTrip extends TripBase { kind: 'breath'; sp: number; look: number; top: number; end: number; y1: number; tu: number; hold: number; td: number; drift: number; fluke: boolean; cut: number; left: number }
/** 跳（起跳時全部算好，之後整條路線只由這些數字決定）：水裡 tw 秒把身體中心送到水面，那時往上的速度 u、往前的速度 V；接著 T 秒在水面上；入水後 ts 秒減速回到原本的深度。
 *  hold：滑翔時在最高點平飛幾秒；topple：不整隻離水、像樹一樣倒下的（沒有就是整隻離水）；landing：這一次怎麼落水（impacts.ts 的 landings 的索引）；power：跳得多高（全力的幾成）；
 *  out、land：出水、落水是第幾秒、在哪裡（水花的時間和位置） */
export interface LeapTrip extends TripBase { kind: 'leap'; V: number; u: number; tw: number; T: number; ts: number; hold: number; topple?: Topple; landing: number; power: number; out: SplashAt; land: SplashAt }
/** 像樹一樣倒下：half 半個身長（像素）；pitch 出水的角度（弧度）；reach 最多露出多長（像素）；w 露出的長度照 sin(w·時間) 變；rise、fall 從露出一半升到最高、再倒下，各幾秒 */
export interface Topple { half: number; pitch: number; reach: number; w: number; rise: number; fall: number }
export interface SplashAt { t: number; x: number }
export type Trip = BreathTrip | LeapTrip;

/** 教練躲海流的地方。in：已經躲進去了；until：遊戲時間到第幾秒還沒躲進去就不躲了 */
export interface Shelter { x: number; y: number; in: boolean; until: number }

export interface Coach {
  x: number; y: number;
  st: number;              // 0 往前游、1 回頭前的預警、2 回頭
  dir: number;             // 現在往哪邊游：1 = 右、-1 = 左。入水時一律朝右（船潛是往船外、岸潛是往海）。船潛帶隊時是 Game.way；岸潛去程 1（離岸）、回程 -1（往岸邊）
  timer: number;           // 回頭狀態機的計時
  stop: number;            // 停下來介紹生物還剩幾秒
  gap: number;             // 還要游幾秒才會再停
  tgt: number;             // 正要帶去看的稀有生物 id（0 = 沒有）
  dpv: number;             // 水推剩餘秒數（隊上每個人都到 500 萬的倍數，全隊和教練一起拿）
  chk?: string;            // 正要過去看的潛水員 id（離教練太遠的）
  path?: { x: number; y: number }[];   // 正在照著走的繞路路線（還沒走到的點）
  pfor?: string;                       // 這條路是通到哪個潛水員身邊的（追人鑽洞用）；沒有就是繞過障礙的路
  pdir?: number; pwait?: number;       // 這條路是往哪邊的；找不到路時，幾秒（遊戲時間）之後才再找
  av?: number;             // 前面被地形擋住時正在往哪邊繞：-1 往上、1 往下、0 沒在繞
  ckt?: number;            // 追這個人，已經幾秒沒有更靠近
  cbest?: number;          // 追這個人到目前最近的距離
  haul?: boolean;          // 岸潛快沒氣：抓到的人不放，整串拖回岸邊
  round?: boolean;         // 正在把全隊抓到一起（有人離太遠就開始，抓到最後一個人為止）
  rt?: number;             // 這一段路（追一個人）已經開了幾秒水推：加速用
  tow?: string[];          // 正拖著的一串潛水員 id：第一個被教練拖著，後面每個抓著前一個的腳
  tt: number;              // 已經追了幾秒
  hide?: Shelter;          // 放流的局停下來時躲的地方（sim/ride.ts）
}

/** 潛水流程的階段 */
export const PH = { ENTRY: 0, BOTTOM: 1, DEPLOY: 2, STOP: 3, ASCEND: 4, BOAT: 5 } as const;   // 階段從 0 開始（規格第 3 節）

export type GEvent = (string | number)[];
export interface Ink { x: number; y: number; born: number }

/** x：比原本的船往右多少像素；x0、to：從哪裡開、停在哪裡；t：開過來幾秒了；idle：上面的人都下水幾秒了 */
export interface LateBoat { x: number; x0: number; to: number; t: number; idle: number }

/** 這一局會掉的裝備：一隻蛙鞋、一條配重帶（sim/gear.ts）。owner：誰的；at：遊戲時間第幾秒掉的（沒有就是還穿在身上）；x、y：在哪裡；by：撿起來拿著的人 */
export interface LostGear { owner: string; at?: number; x: number; y: number; by?: string; rest?: boolean }   // rest：有海流的局沉到底、停住了（gear.ts）

/** 會進水的面鏡（sim/mask.ts）。at：海底階段第幾秒進水；clear：已經停著排幾秒了（沒有就是還沒進水） */
export interface Mask { at: number; clear?: number }

export interface Game {
  night: boolean;          // 夜潛
  way: number;             // 教練這一局往哪邊帶：1 = 右、-1 = 左（船潛隨機；岸潛一定是 1，往外海）
  tx0?: number;            // 岸潛：教練回頭的位置（算回程進度用）
  turned?: boolean;        // 岸潛：已經提示過折返
  seed: number;
  time: number;
  ph: number;
  tl: number;              // 海底時間還剩幾秒
  airD?: number;           // 船潛：打浮力袋那一刻的氣瓶（等教練抓人會低於 100），上升時從這裡接著扣
  air: number;
  pt: number;              // 目前階段的計時（安全停留、等船、入水）
  et: number; t2: number;  // 100 bar 之後經過的秒數、預計總秒數（算殘壓用）
  dp: number;              // 打浮力袋的進度 0～1
  gt: number; gw: number; ga: number;   // 下次集合倒數、搖鈴後倒數、集合剩餘
  over: boolean;
  boat?: LateBoat;         // 載途中才來的人過來的船
  fin?: LostGear;          // 這一局會掉的蛙鞋；沒有人掉、或已經穿回去了就沒有
  belt?: LostGear;         // 這一局會掉的配重帶，同上
  picked: Set<number>;     // 被撿走的海底垃圾（litter.ts 的 id）；在哪裡由種子算，所以只記這個
  current?: number;        // 這一局的海流每秒幾像素（正的往右），整局不變；沒有海流就沒有（sim/current.ts）
  water?: Set<number>;     // 有海流的局：已經生成過水母的水（跟著流走的格子，spawn.ts）
  coach: Coach;
  divers: Map<string, Diver>;
  cr: Creature[];
  spawned: Set<number>;    // 已經生成過生物的海床格子
  lmDone: Set<number>;     // 已經生成過生物的大地形
  cid: number;
  ev: GEvent[];
  inks: Ink[];
  blasts: Blast[];         // 已經起跳、正要或剛落水的（推水用；impact.ts）
  huntAcc: number;
  dpvN: number;            // 全隊已經領過幾次水推
  noSpawn: boolean;        // 測試用：不自動生成生物
}

/** 房間名單上的一個人。look：造型，沒寫就當成第一個（舊網頁當房主時不會送）；host：開房的人；off：斷線了，位子還留著 */
export interface Player { id: string; name: string; ci: number; look?: Look; host?: boolean; off?: boolean }
export interface Result { id: string; name: string; ci: number; look?: Look; score: number; final: number; out: boolean; off: boolean; dist: number; dex: string[]; log: LogOut }
