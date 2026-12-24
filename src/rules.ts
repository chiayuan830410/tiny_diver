// 所有可以調的規則數值都在這裡。距離單位是像素（1 公尺 = PXM 像素），金額單位是千元（300 = 30 萬）。

export const VIEW_W = 320, VIEW_H = 180;      // 電腦看到的範圍
export const PHONE_VIEW_W = 240, PHONE_VIEW_H = 135;   // 手機看到的範圍（放大 1.33 倍）
export const PHONE_MIN_H = 110;                // 很長的手機螢幕：寬度到 320 後改縮高度，最低到這裡
export const PHONE_MAX = 500;                 // 螢幕短邊小於這個寬度就當成手機
export const ZOOMED_SCALE = 1.01;             // 網頁被放大超過這個倍率才算「被放大」（留一點給小數誤差）

export const PXM = 16 / 1.7;                  // 1 公尺 = 幾像素（潛水員身長 16px = 1.7m）
// 生物畫多大（規格 8.5「生物畫多大」）：長邊的像素 = c + a × 身長（公分）^b。三個基準點是 Ken 訂的（2026-12-24），a、b、c 是解這三點得到的：
// 巴氏海馬（豆丁海馬，2.4 × 0.62 = 1.488 公分）5 像素、65 公分（訂的時候隆頭鸚哥魚和曲紋唇魚資料的中間）19 像素、大翅鯨（1600 公分）150 像素
export const SIZE_MAX_DISCOUNT = 0.62;        // 只有最大體長的：乘這個比例當成一般看到的大小（遊戲裡同時有兩種數字的 75 種，常見 ÷ 最大的中位數）
export const SIZE_CURVE = { a: 0.7764555, b: 0.7098124, c: 3.970486 };
export const WORLD_H = 298;                   // 海水深度（沙地在 30 公尺）
export const SAND_Y = WORLD_H - 16;           // 沙地的高度
export const SURFACE_Y = 7;
// ---- 岸潛（種子是負數的那一局）：岸邊 → 斜坡下到 30 公尺 → 平底 → 斜坡回到另一處岸邊
export const SHORE_SLOPE = 900;                           // 岸潛：從岸邊下到這一局最深處的斜坡水平長度（像素）；之後是一直延伸的平底
export const SHORE_DEPTH_M: [number, number] = [8, 18];   // 岸潛：每一局最深處的水深（公尺）在這個範圍裡抽一個（2026-12-24 Ken：淺一點，淺水的生物才有機會出現）
export const SHORE_TURN_AIR = 130, SHORE_GO_T = 126, SHORE_BACK_T = 144;   // 岸潛：幾 bar 回頭、去程秒數（200→130）、回程秒數（130→50），耗氣速度跟船潛的海底一樣
export const TIME_SCALE = 12;                              // 遊戲 1 秒代表真實幾秒（安全停留 15 秒 = 3 分鐘）
export const ASCENT_MAX = 10;                              // 潛水電腦表：上升超過每分鐘幾公尺算太快
export const NIGHT_TILT = 15 * Math.PI / 180;                 // 夜潛：手電筒（和教練的視線）往下斜幾度
export const NIGHT_BEAM = 78, NIGHT_HALF = 0.36;          // 夜潛：潛水員手電筒照多遠（像素）、扇形的半角（弧度）
export const BOAT_DAY_P = 4 / 5;                          // 一局是白天船潛的機率；其餘三種（船潛夜潛、岸潛、岸潛夜潛）平分剩下的
export const SHORE_MIN = 20;                              // 水深不到這麼多像素（約 2 公尺）的地方沒有礁石和生物
export const SHORE_ENTRY_T = 5, SHORE_OUT_T = 3;          // 走進水裡、走上岸的秒數
export const BEACH_Y = -10;                               // 沙灘（陸地）的高度                   // 浮在水面時的高度

// ---- 潛水流程
export const BOTTOM_T = 180;                  // 海底時間：200 bar 用到 100 bar 的秒數
export const AIR_START = 200, AIR_MID = 100, AIR_END = 50;
export const WARN_AIR = 115;                  // 低於多少開始提醒回教練身邊
export const ENTRY_T = 1.6;                   // 從船上跨步入水的動畫秒數
export const DEPLOY_T = 2.5;                  // 教練打浮力袋的動作秒數
export const STOP_DEPTH = 5 * PXM;            // 安全停留深度（5 米）
export const STOP_T = 15;                     // 安全停留秒數（代表真實 3 分鐘）
export const SURF_T = 10;                     // 出水後等船的秒數
export const ASCENT_SPEED = 16;               // 教練上升速度

// ---- 潛水員
export const DIVER_SPEED = 46;
export const DIVER_HW = 6, DIVER_HH = 3;      // 碰撞用的半寬、半高
export const CHARGE_T = 1.0;                  // 蓄滿要按住幾秒
export const REACH_MIN = 4, REACH_MAX = 26;   // 輕按和蓄滿時手伸多長
export const REACH_T = 0.4;                   // 伸手到收手的秒數
export const RETOUCH_T = 5;                   // 同一隻生物隔幾秒可以再摸
export const STUN_T = 1.2;                    // 被抓、被咬後僵住幾秒
export const DPV_SCORE = 5000;                // 每賺到 500 萬送一次水推
export const DPV_T = 10, DPV_MULT = 2.2;

// ---- 教練
export const COACH_SPEED = 40;   // 教練往前游的速度（Ken：太慢，24 → 32 → 40）
export const COACH_ALT = 20;                  // 教練離海床多高（約 2 公尺）
export const COACH_RISE = 60;                 // 偶爾往上游，最多多高
export const VIS_R = 12 * PXM;                // 視線距離（12 公尺）
export const VIS_ANG = 40 * Math.PI / 180;    // 視線扇形的半角
export const LOOK_GAP: [number, number] = [3, 8];      // 兩次回頭的間隔
export const LOOK_WARN: [number, number] = [0.35, 0.8]; // 回頭前的預警
export const LOOK_HOLD: [number, number] = [1.2, 2.2];  // 回頭持續
export const SHOW_P = 0.55;                   // 經過海床生物時停下來介紹的機率
export const SHOW_T: [number, number] = [2.5, 4.5];
export const SHOW_GAP = 3;
export const CELLS_PER_DIVE = 44;              // 一局大約會經過幾格海床（量出來的平均），用來把「一局遇到的機率」換算成每格的機率
export const RARITY: Record<string, number> = { S: 0.25, A: 0.6, B: 1.2, C: 3 };   // 各級稀有度：每一種在一局裡平均出現幾次（「帛琉、人品很好」的設定）
export const RARE_FINE = 100;                 // 金額多少以上算稀有（教練會特地帶去看）；保育類一律算
export const RARE_AHEAD = 14 * PXM, RARE_UP = 10 * PXM;   // 前方多遠、上下多遠內的稀有生物會去看
export const RARE_AHEAD_S = 20 * PXM;         // S、A、B 級：前方多遠內會去看；上下不限，教練會帶大家游過去（C 級和其他只看附近的）
export const RARE_NEAR = 3 * PXM;             // 靠到多近停下來介紹
export const RARE_GIVEUP = 10;                // 追幾秒還沒靠近就放棄
export const GATHER_GAP: [number, number] = [25, 45];   // 兩次集合之間隔幾秒
export const GATHER_WARN = 10;                // 搖鈴後幾秒開始集合
export const GATHER_T = 3;                    // 集合持續幾秒

// ---- 跟隨教練的罰則
export const RING_M = 3;                      // 集合、上升、安全停留時要在教練幾公尺內
export const RING_FINE = 10;                  // 不在圈內每秒罰多少（1 萬）
export const MID_FINE = 50;                   // 100 bar 那一刻不在圈內，一次罰多少（5 萬）
export const CHECK_FAR_M = 200;                // 潛水員離教練超過幾公尺，教練才過去看（罰錢的距離是 FAR_M，分開的）
export const CHASE_MAX = 10;                  // 教練追人、拖人回去時水推的最高速，是平常游速的幾倍
export const CHASE_RAMP = [1.5, 0.5];         // 加速度是高斯分布：[最猛的時刻 μ（秒）, 寬度 σ（秒）]
export const CHASE_BRAKE = [60, 20];          // 快到時用同一條曲線煞車，時間換成剩下的距離：[μ（像素）, σ（像素）]
export const TOW_BACK = 10, TOW_LINK = 13;    // 被抓的一串人：第一個人在教練後面幾像素；後面每個人離前一個人幾像素（抓著腳）
export const HAUL_MAX = 60;                   // 岸潛：過了 50 bar 之後最多再抓人、拖人幾秒，時間到就放開上岸
export const TOW_PULL = 600;                  // 被抓的人滑到隊伍位置的速度（像素/秒）
export const FREE_GRACE = 5;                  // 被教練放開後幾秒內不罰圈外
export const MUSTER_MAX = 60;                 // 船潛：打浮力袋前等教練把人抓齊，最多等幾秒
export const SHORE_HAUL_AIR = 50;              // 岸潛回程：氣瓶到這麼多以下還有人離太遠，就把整團拖回岸上
export const CHECK_REST = 30;                 // 追不到而放棄的人，幾秒內不再去追（手上還拖著別人的時候）
export const CHECK_NEAR = 2;                  // 教練要游到太遠的潛水員身邊幾公尺內才算看過
export const CHECK_T = 1.5;                   // 教練游到太遠的潛水員身邊，停下來看他幾秒
export const CHECK_GIVEUP = 10;               // 追幾秒還沒追到就先換下一個
export const BOARD_M = 1;                     // 船到時要在教練幾公尺內才算上船
export const BONUS_PTS: [number, number][] = [[1, 5], [5, 3], [10, 1]];   // 距離加成：[公尺, 倍數]，中間照比例

// ---- 碰到就罰
export const CORAL_FINE = 10;                 // 身體或手碰到珊瑚、海扇，罰多少（1 萬）
export const CORAL_CD = 2;                    // 幾秒內只罰一次
export const CONTACT_CD = 3;                  // 身體碰到同一隻有毒生物，幾秒內只算一次

// ---- 生物
export const START_COUNT = 3;                 // 房主按開始之後，房間畫面倒數幾秒才進遊戲
export const CELL = 40;                       // 海床每 40px 一格小地形
export const SPAWN_R = 270;                   // 每個潛水員和教練周圍多遠內生成生物
export const FREE_R = 480;                    // 離所有人都超過這個距離就釋放
export const ACTIVE_R = 270;                  // 只計算潛水員周圍這個範圍內的生物
export const VIEW_X = 210, VIEW_Y = 270;      // 只傳送玩家周圍這個範圍內的生物
export const FLOOR_SHIFT = 12;                // 貼地的生物（species.ts 的 floor）：為了找平坦、不壓到珊瑚的地方，最多往左右挪幾像素（約 1.3 公尺）
export const ROOF_GAP = 10;                   // 魚離頭上的岩頂至少要多遠（像素，約 1 公尺）
export const ZONE_SCHOOLS_MEAN = 2.5;         // 每一段海域會出現幾種魚群：常態分布的平均
export const ZONE_SCHOOLS_BASE = 15;              // 上面的平均和標準差是名單 15 種時的數字；名單變長就等比例放大
export const SCREEN_CELLS = 8;                 // 一個畫面寬（320px）是幾格海床
export const SCREEN_SCHOOLS_MEAN = 3;         // 一個畫面寬的海底有幾群魚：常態分布的平均
export const SCREEN_SCHOOLS_SD = 1;           // 標準差
export const ZONE_SCHOOLS_SD = 1;             // 標準差（調大，出現很多種的機會就變高）
/** 一種跳法：空中幾秒、空中水平速度（像素/秒）、最高離水面幾像素、落水的水花倍數；
 *  姿勢：follow 身體順著路線斜幾成（預設 1）、bend 彎幾成、turns 空中沿身體長軸轉幾圈、flaps 空中拍幾下胸鰭、back 躍身落水時頭朝上幾弧度 */
export interface LeapSpec { T: number; vx: number; h: number; splash: number; follow?: number; bend?: number; turns?: number; flaps?: number; back?: number }
export const LEAPS: Record<'glide' | 'jump' | 'spin' | 'flop' | 'breach' | 'arc', LeapSpec> = {
  glide: { T: 1.1, vx: 75, h: 16, splash: 0.6, follow: 0.5 },
  jump: { T: 0.8, vx: 55, h: 12, splash: 0.8 },
  spin: { T: 1.25, vx: 40, h: 28, splash: 1.2, turns: 3 },
  flop: { T: 1.1, vx: 40, h: 19, splash: 1.6, follow: 0.4, flaps: 3 },
  breach: { T: 1.6, vx: 10, h: 22, splash: 1.6, back: -0.25 },
  arc: { T: 1.3, vx: 60, h: 14, splash: 0.8, bend: 1 },
};
export const SPLASH_OUT = 0.6, LEAP_WITH_R = 50;   // 出水的水花是落水的幾成；結伴跳：找幾像素內的同伴
export const SPLASH_BODY = 5, SPLASH_MAX = 6;   // 水花大小 ＝ √(半長×半高) ÷ SPLASH_BODY × 跳法的倍數，最大 SPLASH_MAX（潛水員入水是 1）
export const LEAP_ROOM = 30;                  // 單獨巡游的魚要上去跳，海床要比牠巡游的深度再深幾像素
/* 上水面的路線（規格 8.4「上水面的路線」） */
export const BREATH_T = 2.5;                  // 在水面換氣停幾秒（會舉尾的鯨不停；鯨鯊用 SKIM_T）
export const BREATH_V = 14, BREATH_V_FAST = 30; // 換氣上下的平均速度（像素/秒）：平常、被摸到
export const REST_DRIFT = 5;                  // 本來停著的（海龜、海蛇）換氣時順便往旁邊漂，平均每秒幾像素
export const LEAP_RUN_MIN = 0.25;              // 跳之前在水裡至少加速幾秒（離水面太近的衝不到全速）
export const CLEAR_DT = 0.1;                  // 出發前檢查路線：每隔幾秒看一點有沒有進礁石
export const LEAP_RETRY = 2;                  // 路線走不通（頭上有礁石、前面太淺）：過幾秒再試
export const POSE_DT = 0.12, POSE_EDGE = 0.3;   // 彎多少：比較路線前後各幾秒的方向；彎的量在路線頭尾幾秒內慢慢出現、消失
export const BEND_MAX = 0.3;                  // 身體最多彎幾弧度
export const BREATH_FOLLOW = 0.4;             // 會舉尾的鯨換氣時，身體順著路線斜幾成
export const FLUKE_TILT = 0.35, FLUKE_PART = 0.4; // 舉尾：下去那一段的前幾成，頭多栽幾弧度
export const FLAP_DEPTH = 0.7;                // 魟在空中拍胸鰭：最扁時剩幾成厚的反面（1 − 這個數）
export const BREACH_ARCH = 0.25;              // 躍身肚子朝上時往後仰幾弧度
export const LEAP_AGAIN = 8;                  // 每隻跳完幾秒內不再跳
export const LEAP_Y = 36;                     // 離水面這麼近（像素）才跳得出去
export const SKIM_T = 8;                       // 鯨鯊在水面濾食幾秒
export const SLEEP_REACH = 120;               // 夜潛：睡覺的魚在左右幾像素內找礁石腳下的位置
export const SCARE_T = 3;                      // 魚群：最後一次被嚇之後，整群還算「被趕」幾秒（活動中心不動）
export const HOME_R = 75, SCHOOL_HOME_R = 150;   // 被趕開後最遠離原本的地方多遠（像素）：定點的生物約 8 公尺、魚群約 16 公尺
export const CALM_SPEED = 22;                 // 平靜後游回去的速度
export const FLEE_T: [number, number] = [1.6, 2.4];     // 受驚後逃多久
export const INK_T = 5;                       // 墨汁擋視線幾秒
export const INK_R = 22;                      // 墨汁的半徑
export const FEED_FISH = 12;                  // 灑飼料時從遠處游過來的魚
export const FEED_SHARK_P = 0.7;              // 灑飼料引來礁鯊的機率

// ---- 連線
export const MAX_PLAYERS = 6;
export const NAME_MAX = 8;                    // 名字最多幾個字
export const TICK_MS = 33;                    // 主機每秒算 30 次
export const NET_EVERY = 2;                   // 每幾拍送一次給其他人（每秒 15 次）
export const NET_KEY = 15;                    // 每幾個快照送一次完整的（關鍵快照，每秒 1 次）
export const NET_FAR = 5;                     // 畫面外的生物每幾個快照才送一次（每秒 3 次）
export const NET_BACKLOG = 2000;               // 通道裡還沒送出去的資料超過幾 bytes，這次的快照就不送
export const NET_MARGIN = 30;                 // 「畫面內」往外多算幾像素
export const NET_FISH_DELAY = 150;             // 加入的人畫生物用的時間比房主晚幾毫秒：先收著再畫，快照晚到或被跳過一個（間隔 133 毫秒）也有東西可以補（規格 1「生物晚一點播放」）
export const NET_CLOCK_DECAY = 1;               // 對房主時鐘的估計每收一個快照往回放幾毫秒：連線變慢之後才跟得上
export const INPUT_MS = 33;                   // 加入的人每幾毫秒送一次操作
export const PRED_PULL = 0.15, PRED_SNAP = 40, PRED_EXTRA_MS = 60;   // 自己先動：每個快照修正多少比例；差超過幾像素直接跳；延遲除了來回時間再加多少（送操作、房主算一拍、等快照的平均）
export const PEER_PREFIX = 'dtg-sneak-touch-';
export const COLORS = ['#ff5b5b', '#4fc3ff', '#7be36b', '#ffb347', '#d78bff', '#ffffff'];

export const FINE_TXT = ['100 bar 沒跟上教練', '不在教練的圈圈內', '離教練太遠（已取消）', '碰到珊瑚'];

// 有洞的生物（species 的 den）怎麼待在礁石裡
/** 身體露在礁石外面的比例（佔身長，算出來四捨五入成整數像素；用 species.ts 的 denOut 算）：白天、夜潛。
 *  來源只說「白天在縫裡休息、身體常有一部分被擋住」「夜裡出來獵食」，沒有比例；原本是 Claude 訂的 22 像素露 6 和 12（Ken 2026-12-24 請 Claude 訂），
 *  身體照曲線變大後 Ken 決定露出來的長度跟著變大、比例不變（6÷22、12÷22） */
export const DEN_OUT = { day: 0.27, night: 0.55 };
/** 洞後面的礁石至少要這麼厚（像素），身體才不會像是縮進一片薄薄的石頭裡 */
export const DEN_WALL = 6;
/** 找洞口時，從預定的位置往左右、上下各找多遠（像素） */
export const DEN_SEARCH = [40, 24];
/** 會貼著大型生物游的（無齒鰺、海鱺）：身長幾像素以上算大型生物。18 是 2026-12-21 訂的（Claude）；2026-12-24 大小改成曲線後，18 像素大約是常見體長 60 公分 */
export const ESCORT_BIG = 18;
/** 棘冠海星：白天露在珊瑚外面的，是夜裡的幾分之幾。大堡礁 Rib Reef 的調查（PMC7032693，同一種）：早上 13.78%、夜裡 52.09% 露在外面，其餘躲在珊瑚底下 */
export const COTS_DAY_SHARE = 13.78 / 52.09;
/** 嘴巴一開一合一次幾秒（鯙張嘴是在呼吸，不是威嚇）。秒數是 Claude 訂的，沒有來源 */
export const MOUTH_PERIOD = 2.4;
