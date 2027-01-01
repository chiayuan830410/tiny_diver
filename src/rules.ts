// 所有可以調的規則數值都在這裡。距離單位是像素（1 公尺 = PXM 像素），速度是像素/秒，金額單位是千元（300 = 30 萬）。

// ---- 尺（規格 8.5「大小規則」）：整個世界的大小從這裡來，要換比例只改這一段
export const DIVER_LEN = 100;                 // 潛水員身長幾像素（Ken 2026-12-25 訂的）
export const DIVER_M = 1.7;                   // 潛水員身長幾公尺
export const PXM = DIVER_LEN / DIVER_M;       // 海的尺：1 公尺 = 幾像素（深度、距離、路程都用這把；落水的衝擊不用）
export const ART_CELL = 3;                    // 圖的 1 格 = 幾像素（潛水員、教練、所有生物都一樣，再大的也是）
export const SIZE_PX_PER_CM = 1.25;           // 生物的尺：身長 1 公分 = 幾像素（大翅鯨 1,600 公分 = 2,000 像素；比海的尺大 2.1 倍，Ken 訂的）
export const CREATURE_PXM = 100 * SIZE_PX_PER_CM;   // 生物的尺：1 公尺 = 幾像素（落水的水花、波、水流離多遠也都用這把，Ken 2026-12-25、26 選的：跟鯨魚的比例才對）
export const SIZE_MIN_CELLS = 8;              // 生物的長邊最少幾格（算出來不到的一律畫成這麼大）
export const SIZE_MAX_DISCOUNT = 0.62;        // 只有最大體長的：乘這個比例當成一般看到的大小（同時有兩種數字的 75 種，常見 ÷ 最大的中位數）
/** 這個身長（公分）的生物，長邊該畫幾格：身長 × SIZE_PX_PER_CM ÷ ART_CELL，四捨五入，最少 SIZE_MIN_CELLS */
export const sizeCells = (cm: number): number => Math.max(SIZE_MIN_CELLS, Math.floor(cm * SIZE_PX_PER_CM / ART_CELL + 0.5));
/** 上一版（畫面 320 × 180、潛水員 16 像素）的 1 像素是現在的幾像素。地形、船、岸上、介面的圖還沒照新的解析度重畫，先照這個倍率放大（規格第 2 節「還沒照新解析度重畫的」）；
 *  上一版調好的距離和速度也是用它換算過來的（下面寫成 o(舊的數字) 的那些），所以畫面看到的海域範圍、每局的路程跟上一版一樣 */
export const OLD_PX = DIVER_LEN / 16;
/** 上一版的像素 → 現在的像素 */
export const o = (n: number): number => n * OLD_PX;
/** 身體的範圍（碰撞、貼地、擋路用）：從輪廓往內縮，留下離邊緣至少「最厚處的 BODY_CORE 成」的那一塊，再往外放回同樣的格數。細的鰭、尾柄、觸手會被去掉，身體留著（species.ts 的 bodyBox）。
 *  摸得到的範圍不用這個框：手要真的碰到圖上有畫東西的格子才算（sim/touch.ts） */
export const BODY_CORE = 0.34;

export const VIEW_W = o(320), VIEW_H = o(180);            // 電腦看到的範圍（2000 × 1125）
export const PHONE_VIEW_W = o(240), PHONE_VIEW_H = Math.round(o(135));   // 手機看到的範圍（放大 1.33 倍）
export const PHONE_MIN_H = Math.round(o(110));           // 很長的手機螢幕：寬度到 VIEW_W 後改縮高度，最低到這裡
export const CAM = { lead: o(20), at: 0.62, sky: o(34) };   // 鏡頭：自己在畫面中間偏左多少（前面看得比較遠）、自己在畫面高度的幾成、最高可以看到水面上多高的天空
/** 有動物跳得比平常看得到的天空高時，鏡頭往上移（規格 2「有動物跳的時候鏡頭往上移」；client/leapcam.ts）。
 *  more：最多往上移多少（像素，生物的尺 1.5 公尺）；pad：最高點上面留多少（像素，0.2 公尺）；keep：移完之後自己最低到畫面高度的幾成；up、down：移上去、移回來的快慢（1/秒，走完 98% 約 5.8 ÷ 這個數 秒）；lost：起跳後這麼多秒還沒收到落水就不等了。
 *  blows：鯨豚噴氣的時候也移（規格 2「鯨豚噴氣的時候鏡頭往上移」），改成 false 就只剩跳的時候移；leave：噴氣孔離開畫面左右多遠（像素）才算看不到了 */
export const LEAP_CAM = { more: 1.5 * CREATURE_PXM, pad: 0.2 * CREATURE_PXM, keep: 0.85, up: 7, down: 3, lost: 20, blows: true, leave: o(20) };
export const LABEL_PX = o(5), LABEL_MIN = 10;   // 名字和浮字的字高：遊戲裡幾像素；在螢幕上最小幾個 CSS 像素
export const PHONE_MAX = 500;                 // 螢幕短邊小於這個寬度（網頁的 CSS 像素）就當成手機
export const ZOOMED_SCALE = 1.01;             // 網頁被放大超過這個倍率才算「被放大」（留一點給小數誤差）

export const WORLD_H = o(298);                // 海水深度（沙地在 30 公尺）
export const SAND_Y = WORLD_H - o(16);           // 沙地的高度
export const SURFACE_Y = o(7);
export const VIEW_MAX_H = WORLD_H + CAM.sky;      // 畫面最高看到多少（像素）：從最高的天空到海底，再高也沒有東西可以看
// ---- 岸潛（種子是負數的那一局）：岸邊 → 斜坡下到 30 公尺 → 平底 → 斜坡回到另一處岸邊
export const SHORE_SLOPE = o(900);                           // 岸潛：從岸邊下到這一局最深處的斜坡水平長度（像素）；之後是一直延伸的平底
/** 岸潛的另一張地圖：綠島石朗（規格 3b「綠島石朗」）。chance：岸潛裡有幾成是它；seed：種子比 -seed 還小的就是石朗；floor：平底的水深；slope：斜坡的水平長度；
 *  pier、mailbox：沉城和海馬郵筒的左邊離岸多遠；landSlope、landTop：岸上礁石灘的坡度、最高多高；queue：大家在木棧道上排隊的位置比沙灘的往岸上退多少（都是像素）；bat：幾成的局愛心旁有燕魚（牠平常只在沉船旁，石朗沒有沉船；跟沙灘那張遇到的機會差不多）。
 *  大香菇：drop：斜坡從哪裡開始、到哪裡下到深的那片平底；deep：那片平底的水深；mushroom：大香菇的左邊離岸多遠（都是像素）。
 *  rush：教練過了這裡（像素）才開始算趕不趕得到；by：回頭前幾秒要到；brisk、dash：趕路時平均游多快、最快可以多快（平常速度的幾倍，扣掉回頭看的時間） */
export const SHILANG = { chance: 1 / 3, seed: 1_000_000, floor: o(108), slope: o(560), pier: o(250), mailbox: o(970), landSlope: 0.05, landTop: o(14), queue: o(112), bat: 0.33,
  drop: [o(2100), o(2388)], deep: o(169), mushroom: o(2409), by: 6, rush: o(800), brisk: 0.62, dash: 0.8 };
/** 船潛的另一張地圖：蘭嶼八代灣沈船（規格 3a「蘭嶼八代灣沈船」）。chance：船潛裡有幾成是它；seed：種子比它大的就是八代灣；floor：沙地的水深（像素，40 公尺）；
 *  slow：教練在船艙裡的游速是平常的幾倍；focus：離下水點這麼近（像素，整艘船加一點）的時候教練不離開路線去看生物；big：半個身長這麼多像素以上的不進船艙；clear：大型的從甲板上面多高的地方過（像素） */
export const BADAI = { chance: 1 / 5, seed: 1_000_000, floor: o(376), slow: 0.7, focus: o(960), big: o(8), clear: o(8) };
/** 澎湖東嶼坪（船潛，規格 3a「澎湖東嶼坪」）。chance：船潛裡有幾成是它；seed：種子比它大的就是這裡；floor：沙溝的深度（10 公尺）；head：安全停留時離腳下的珊瑚至少多高（珊瑚頂只有 4、5 公尺深，停在 5 公尺會卡進去） */
export const LAVENDER = { chance: 1 / 5, seed: 2_000_000, floor: o(94), head: o(12) };
/** 小琉球箱網（船潛，規格 3a「小琉球箱網」）。chance：船潛裡有幾成是它；seed：種子比它大的就是這裡；floor：沙地的深度（25 公尺） */
export const NETCAGE = { chance: 1 / 5, seed: 3_000_000, floor: o(235) };
/** 石朗走在木棧道上時鏡頭抬高，人才不會被上面的資訊列蓋住。from：身體比這個高度（像素，水面是 0）高就開始抬；over：再高多少抬到底；up：最多抬幾像素；part：也不超過畫面高度的幾成 */
export const WALK_CAM = { from: 40, over: 146, up: 260, part: 0.2 };
export const SHORE_DEPTH_M: [number, number] = [8, 18];   // 岸潛：每一局最深處的水深（公尺）在這個範圍裡抽一個（2026-12-24 Ken：淺一點，淺水的生物才有機會出現）
export const SHORE_TURN_AIR = 130, SHORE_GO_T = 126, SHORE_BACK_T = 144;   // 岸潛：幾 bar 回頭、去程秒數（200→130）、回程秒數（130→50），耗氣速度跟船潛的海底一樣
export const TIME_SCALE = 12;                              // 遊戲 1 秒代表真實幾秒（安全停留 15 秒 = 3 分鐘）
export const ASCENT_MAX = 10;                              // 潛水電腦表：上升超過每分鐘幾公尺算太快
export const NIGHT_TILT = 15 * Math.PI / 180;                 // 夜潛：手電筒（和教練的視線）往下斜幾度
export const NIGHT_BEAM = o(78), NIGHT_HALF = 0.36;          // 夜潛：潛水員手電筒照多遠（像素）、扇形的半角（弧度）
export const BOAT_DAY_P = 4 / 5;                          // 一局是白天船潛的機率；其餘三種（船潛夜潛、岸潛、岸潛夜潛）平分剩下的
export const SHORE_MIN = o(20);                              // 水深不到這麼多像素（約 2 公尺）的地方沒有礁石和生物
/** 岸潛用走的那一段（規格 3b；sim/shorewalk.ts）。speed：走多快（像素/秒）；stride：走一輪（左右各一步）前進多遠，決定腳動多快；
 *  chest：胸口深（像素），走到這裡停下來穿蛙鞋、之後用游的；waist：腰深，穿蛙鞋最淺在這裡；donT：穿兩隻蛙鞋幾秒；drift：穿的時候身體被水帶著往前漂多遠 */
export const SHORE_WALK = { speed: o(48), stride: o(16), chest: 1.2 * PXM, waist: 1.0 * PXM, donT: 1, drift: o(2) };
/** 站在水裡的人，水面以下的身體蓋上一層海水的顏色：多不透明；line：水面那一格的顏色（只影響畫面） */
export const WADE_ART = { sea: 0.25, line: 'rgba(216,243,255,0.8)' };
/** 岸潛的結算畫面（client/scenepath.ts）：wait：走在最前面的教練幾秒後游到腰深、站起來；lead：第一個潛水員比教練晚幾秒，要夠教練脫完蛙鞋走開，不然兩個人疊在一起；gap：潛水員之間隔幾秒，也要夠前一個人脫完走開，比 doffT 大約多 0.3 秒才不會疊；doffT：站著脫兩隻蛙鞋幾秒；speed：走多快（像素/秒，比下水快一點，不讓人等太久）；stay：最後一個人站好之後幾秒才跳出結算 */
export const ASHORE_WALK = { wait: 0.1, lead: 1, gap: 1, doffT: 0.7, speed: o(58), stay: 0.6 };
// 船潛的結算：一個接一個上船（規格第 10 節）。秒：wait 第一個人幾秒後開始、gap 下一個隔多久、swim 游到船尾、climb 爬梯子、walk 走到位置
export const BOARD_SHIP = { wait: 0.2, gap: 0.35, swim: 0.7, climb: 0.35, walk: 0.45 };
// 全部站好之後一起換氣瓶。steps：姿勢、演幾秒、氣瓶是哪一支（null：在船舷後面，看不到）、氣瓶的左上角在人的圖的第幾格；stay：換完再站幾秒才跳出結算
export const TANK_SWAP = {
  steps: [
    { pose: 'grip', sec: 0.3, tank: 'used', at: [1, 12] }, { pose: 'back', sec: 0.3, tank: 'used', at: [-2, 15] }, { pose: 'hold', sec: 0.35, tank: 'used', at: [15, 10] },
    { pose: 'down', sec: 0.3, tank: 'used', at: [16, 23] }, { pose: 'down', sec: 0.3, tank: null, at: [0, 0] }, { pose: 'down', sec: 0.3, tank: 'full', at: [16, 23] },
    { pose: 'hold', sec: 0.35, tank: 'full', at: [15, 10] }, { pose: 'back', sec: 0.3, tank: 'full', at: [-2, 15] }, { pose: 'grip', sec: 0.3, tank: 'full', at: [1, 12] },
  ],
  stay: 0.8,
} as const;
export const BEACH_Y = o(-10);                               // 沙灘（陸地）的高度                   // 浮在水面時的高度

// ---- 潛水流程
export const BOTTOM_T = 180;                  // 海底時間：200 bar 用到 100 bar 的秒數
export const AIR_START = 200, AIR_MID = 100, AIR_END = 50;
export const WARN_AIR = 115;                  // 低於多少開始提醒回教練身邊
export const ENTRY_T = 1.6;                   // 從船上跨步入水的動畫秒數
export const DEPLOY_T = 2.5;                  // 教練打浮力袋的動作秒數
export const STOP_DEPTH = 5 * PXM;            // 安全停留深度（5 米）
export const STOP_T = 15;                     // 安全停留秒數（代表真實 3 分鐘）
export const SURF_T = 10;                     // 出水後等船的秒數
export const BOAT_X = o(-30), DECK_Y = o(-9);  // 船的位置、站在甲板上時身體中心的高度
export const BOAT_MID = BOAT_X - 42 * ART_CELL, BOAT_HW = 108 * ART_CELL;   // 船身的中間在哪裡、半寬：跟著水面的波上下多少照這一段算（船頭往左伸得比較長）
export const BOAT_LAMP = { r: o(78), up: o(10) };   // 夜潛船上的燈：照多遠、離水面多高
export const PICKUP = { ahead: o(26), from: o(230) };   // 來接人的船：到的時候船頭停在教練前方多遠、從那裡再多遠的地方開過來
export const DECK_LINE = { x0: o(-26), gap: o(9) };            // 甲板上排隊：第一個人在船的哪裡、每個人隔多遠
export const ENTRY_LAND = { x0: o(34), gap: o(4), y: o(9), hop: o(7) };   // 跨步入水：落在船的哪裡、每個人隔多遠、落到水面下多深、跨出去時往上抬多高
export const ENTRY_GAP = 0.45;                // 一個接一個跳，間隔幾秒
export const ENTRY_WAIT = 0.8;                // 第一個人等幾秒才動
export const LATE = { from: o(120), come: 1.5, stay: 1, go: 3, near: 15 * PXM };   // 途中才來的人（船潛）的船：從多遠開過來、開幾秒到、最後一個人入水後停幾秒、幾秒開走；教練離原本的船這麼近就從原本那艘跳
export const COACH_DESCENT = o(34);           // 教練入水後下潛的速度
export const COACH_START_Y = o(12);           // 船潛：教練跨步入水落到水面下多深（之後往下潛）
export const SHORE_LINE = { x0: o(-34), gap: o(9), up: o(5), spread: o(8), lead: o(20), coachY: o(2) };   // 岸潛：沙灘上排隊的位置和間隔、身體中心離沙地多高、走進水裡後每個人隔多遠、教練在大家前面多遠、在水面下多深
export const GATHER_AIR = 14;                 // 離 100 bar 不到這麼多 bar 就不再集合
export const ASCENT_SPEED = o(16);               // 教練上升速度

// ---- 潛水員
export const DIVER_SPEED = o(46);
export const DIVER_HW = o(6), DIVER_HH = o(3);      // 碰撞用的半寬、半高
export const DIVER_TOP = o(6);                // 潛水員最淺游到這個高度（頭不出水）
export const DIVER_FLOOR = o(4);              // 潛水員離沙地最少多遠
export const DIVER_UNSTICK = o(40);           // 萬一卡進地形裡，每秒往上擠出來多少
export const HAND_THICK = o(3);               // 手上下多寬：手伸出去那一條線的上下這麼遠內，碰到生物圖上有畫東西的格子就算摸到
export const TOUCH_PAD = o(1);                // 手和身體的邊緣多算（碰珊瑚、碰有毒的生物時是少算）這麼多
export const FACE_DEAD = 0.15;                // 搖桿左右推超過這個比例才轉身
export const CHARGE_T = 1.0;                  // 蓄滿要按住幾秒
export const REACH_MIN = o(4), REACH_MAX = o(26);   // 輕按和蓄滿時手伸多長
export const REACH_T = 0.4;                   // 伸手到收手的秒數
export const RETOUCH_T = 5;                   // 同一隻生物隔幾秒可以再摸
export const STUN_T = 1.2;                    // 被抓、被咬後僵住幾秒
export const DPV_SCORE = 5000;                // 每賺到 500 萬送一次水推
/** 第一次下水的三步教學（規格 2「第一次下水教學」；client/lesson.ts）。第一步：自己游滿 swim 秒、離教練 near 公尺內才算會了；第三步顯示 read 秒 */
export const LESSON = { swim: 1.5, near: 10, read: 8 };
export const DPV_T = 10, DPV_MULT = 2.2;

/** 跨步入水時掉的蛙鞋（規格 3a「跨步入水時有人的蛙鞋掉了」；sim/fin.ts）。chance：白天船潛一局掉的機率（五局一次；2026-12-29 Ken 測過之後訂的）；slow：掉的人自己踢水時游速剩幾成（水推照常）；
 *  sink：每秒沉多少像素，真的蛙鞋每秒約 0.20 公尺（算的，research/fin-sinking.md）× 遊戲 1 秒代表真實幾秒；free：剛掉的幾秒內撿不到；give：拿著的人離掉的人多近（像素）就交給他；hw、hh：蛙鞋的半寬、半高（像素，跟圖一樣大） */
export const LOST_FIN = { chance: 1 / 5, slow: 1 / 5, sink: 0.2 * TIME_SCALE * PXM, free: 1.5, give: DIVER_LEN, hw: 6.5 * ART_CELL, hh: 2.5 * ART_CELL };
/** 跨步入水時掉的配重帶（規格 3a「跨步入水時有人的配重帶掉了」；sim/belt.ts）。chance：白天船潛一局掉的機率，跟蛙鞋各算各的（2026-12-29 Ken）；
 *  rise：掉的人每秒往上浮多少像素，真的約 0.30 公尺（6 公斤的配重；算的，research/weight-belt.md）× 遊戲 1 秒代表真實幾秒，是平常游速的 74%，兩隻蛙鞋都在的話往下游還壓得住；
 *  sink：每秒沉多少像素，真的約 1.0 公尺（算的，同一份）；free、give、hw、hh 跟蛙鞋一樣的意思 */
export const LOST_BELT = { chance: 1 / 5, rise: 0.3 * TIME_SCALE * PXM, sink: 1.0 * TIME_SCALE * PXM, free: LOST_FIN.free, give: LOST_FIN.give, hw: 7.5 * ART_CELL, hh: 2.5 * ART_CELL };
/** 面鏡進水（規格 3a「面鏡進水」；sim/mask.ts）。chance：白天船潛每個人各自遇到的機率（2026-12-29 Ken：1/5，互不影響）；when：海底階段開始後第幾秒到第幾秒之間進水；
 *  clear：停著不動幾秒排乾淨，真的一口氣吐 3～4 秒（research/mask-clearing.md；沒有照 TIME_SCALE 換，換了只剩 0.3 秒）；still：搖桿推不到這個比例算沒動，拇指放在上面會晃 */
export const MASK_FLOOD = { chance: 1 / 5, when: [15, 150], clear: 3, still: FACE_DEAD };
/** 面鏡進水的畫面（client/fog.ts）。cells：分幾次縮小，每次縮到一點等於幾個邏輯像素（潛水員長約 94）；一次只縮一半左右，每一點才會是周圍的平均；
 *  strips、sway：糊掉的畫面切成幾條、每條左右晃畫面寬的多少，像水在鏡片裡動；tint：染上的海水顏色，畫面最上面和最下面；surface：水面那條線；bubbles：排水時每秒冒幾顆泡泡 */
export const FOG = { cells: [4, 8, 16, 32], strips: 30, sway: 1 / 90, tint: ['rgba(38,128,178,0.30)', 'rgba(8,62,110,0.42)'], surface: 'rgba(190,235,250,0.55)', bubbles: 34 };
/** 安全停留時的教練方位指引（規格 2「教練方位指引」；client/guide.ts）。head：頭像從教練游泳的圖剪哪一塊（左上角和邊長，格）；gap：離畫面邊緣和其他介面多遠（CSS 像素） */
export const COACH_GUIDE = { head: { x: 18, y: 0, size: 14 }, gap: 6 };
/** 面鏡進水的人在畫面上的樣子（規格 2「面鏡進水的畫面」），大家都看得到。lens：鏡片起霧的顏色；排水時從面鏡冒的泡泡：at 最下面那一顆離身體中心幾格（往前、往下；臉的前緣，才不會擋住鏡片）、
 *  trains 同時有幾串、every 一串從冒出來到消失幾秒、rise 往上飄幾格（一串高 7 格，三串接起來剛好不斷） */
export const MASK_LOOK = { lens: '#f2f6f8', at: [15, 0], trains: 3, every: 1.2, rise: 21 };
/** 海流（規格 3a「放流」；sim/current.ts）。chance：白天船潛一局有海流的機率（Ken：1/5）；knots：最慢、最快幾節，每一局平均抽一個（Ken）；
 *  knot：1 節是每秒幾像素（1,852 公尺/小時 × 遊戲 1 秒代表真實幾秒，跟蛙鞋沉多快同一個換算）；cell：水流的格子多大（像素，跟一根礁石一樣寬）。
 *  bed 貼著海底變慢，照對數曲線：full 離底多少像素以上不再變慢（2 公尺，教練平常的高度）、rough 粗糙長度（像素，2.5 公分）。
 *  lee 礁石後面變慢：cut 正後面慢幾成、near 在它高度的幾倍以內都是最慢、end 到幾倍恢復到只慢 1%。都是量到的，來源在 research/current-near-reef.md。
 *  shelter 教練停下來時躲的地方（規格 6「放流的時候」；sim/ride.ts）：flow 流剩幾成以下才算躲得住（1 節也只剩每秒 182 像素，教練和潛水員都頂得住）、near 介紹生物時找多遠以內的（像素，上下也是）、
 *  high 最高躲在礁石上面多少（像素）、room 身邊這麼近有珊瑚的地方不躲（像素）、notice 提早幾秒會漂到的距離就決定要不要停（來得及往下躲）、late 和 tuck 躲進去最多花「漂過去的時間 × late + tuck 秒」，超過就不躲了 */
export const CURRENT = {
  chance: 1 / 5, knots: [0.5, 1] as [number, number], knot: 1852 / 3600 * TIME_SCALE * PXM, cell: o(6),
  bed: { full: 2 * PXM, rough: 0.025 * PXM }, lee: { cut: 0.63, near: 0.94, end: 9.4 },
  shelter: { flow: 0.5, near: 5 * PXM, high: 2.5 * PXM, room: 2 * PXM, notice: 1, tuck: 4, late: 3 },
};

// ---- 教練
export const COACH_SPEED = o(40);   // 教練往前游的速度（Ken：太慢，24 → 32 → 40）
export const COACH_ALT = o(20);                  // 教練離海床多高（約 2 公尺）
export const COACH_RISE = o(60);                 // 偶爾往上游，最多多高
export const COACH_HW = o(8), COACH_HH = o(3);   // 教練身體的半寬、半高（量距離、量會不會卡進地形用）
export const COACH_VY = o(40);                // 教練上下移動的速度
export const COACH_BODY = {
  inner: [o(6), o(2)],       // 量會不會卡進地形時，除了整個身體再看小一圈的框（solidAt 只看方框的邊角）
  eye: o(7),                 // 眼睛在身體中心前面多遠（視線從這裡出發）
  near: o(1),                // 水平離目標這麼近就不用再往前
  minY: o(12),               // 追人、去看稀有生物時最淺到水面下多少
  stuck: o(4), closer: o(1), // 每秒動不到這麼多算卡住；比之前最近的距離再近這麼多才算有在靠近
  towY: o(3), towTop: o(4),  // 拖人：第一個人跟在教練下方多少；被拖的人最淺到水面下多少
  drop: [o(3), o(1), o(2)],  // 拖到岸邊放下：離教練左右多遠（第一個人）、每多一個人再遠多少、下方多少
  ashore: o(2),              // 離上岸的位置這麼近算到了
  turn: 0.01,                // 教練和被他拖著的人，一拍往左右移動超過幾像素才把臉轉過去
};
export const DETOUR = { grid: o(4), back: o(200), ahead: o(240), v: 3, wait: 2, probe: o(1), top: o(2) };   // 找路繞過地形：格子大小、往後往前找多遠、照著路游的最高速（平常游速的幾倍）、找不到時隔幾秒再找、每格多看多大一塊、最淺到水面下多少
export const SHOW = { up: o(40), ahead: [o(8), o(22)] as [number, number], behind: o(10), below: o(8), level: o(6), over: o(6), group: o(120), late: o(20), wait: o(40) };
// ↑ 介紹生物：離海床這麼高以內的才介紹、在前方這段距離內就停下來；稀有的：落到後面這麼多就不看了、教練停在牠肚子下方多少、深度差這麼少算到了、離牠這麼近就原地等、多遠內的同類一起算看過；
//   岸潛回程：比進度落後這麼多就不再停、超前這麼多就原地等
export const VIS_R = 12 * PXM;                // 視線距離（12 公尺）
export const VIS_ANG = 40 * Math.PI / 180;    // 視線扇形的半角
export const LOOK_GAP: [number, number] = [3, 8];      // 兩次回頭的間隔
export const LOOK_WARN: [number, number] = [0.35, 0.8]; // 回頭前的預警
export const LOOK_HOLD: [number, number] = [1.2, 2.2];  // 回頭持續
export const SHOW_P = 0.55;                   // 經過海床生物時停下來介紹的機率
export const SHOW_T: [number, number] = [2.5, 4.5];
export const SHOW_GAP = 3;
export const CELLS_PER_DIVE = 44;              // 一局大約會經過幾格海床（量出來的平均），用來把「一局遇到的機率」換算成每格的機率
/** 海底垃圾（規格 9「海底垃圾」；src/litter.ts）。perMinute：每人每分鐘撿到幾件（圖鑑裡的十樣），台灣 33 份真實回報各一個數字，每一局照種子抽一個（來源和算法在 research/seabed-litter.md）；
 *  slots：一格海床分成幾格，一格最多一件；widest：最寬的那一樣（漁網）的半寬（像素）；room：放得下沙地、礁石、寬的礁石上的東西的格子各佔全部的幾成（量出來的，種子各 300 個；地形改了要重量，測試會看平均對不對）；
 *  flat：沙地上的東西左右幾像素內要是平的、漁網左右幾像素內要是礁石；snag：纏在珊瑚上的，中心在珊瑚左邊往右幾像素、海扇當成多高、往下陷幾像素；sag：漁網在兩個高處中間，每往旁邊一格最多垂幾格；
 *  net 廢棄漁網纏人（2026-12-30 Ken 訂的玩法，沒有文獻）：chance 摸到的時候被纏住的機率；free 自己一個人掙脫要幾秒，每多一個潛伴在旁邊多一倍速；near 潛伴離多近算在幫忙（像素，跟交蛙鞋一樣） */
export const LITTER = {
  perMinute: [0.0143, 0.02, 0.02, 0.0205, 0.0229, 0.0233, 0.028, 0.0301, 0.032, 0.0333, 0.0417, 0.0503, 0.0556, 0.0585, 0.06, 0.064, 0.07, 0.076, 0.0769, 0.0833, 0.098, 0.1167, 0.1178, 0.1917, 0.2127, 0.2214, 0.2236, 0.2667, 0.2872, 0.2886, 0.364, 0.505, 1.42],
  slots: 3, widest: 33 * ART_CELL, room: { sand: 0.235, reef: 0.53, wide: 0.46 }, flat: { sand: 15, wide: 90 }, snag: { x: o(5), fan: o(16), sink: o(3) }, sag: 0.6, net: { chance: 1 / 5, free: 20, near: LOST_FIN.give },
};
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
export const CHASE_BRAKE = [o(60), o(20)];          // 快到時用同一條曲線煞車，時間換成剩下的距離：[μ（像素）, σ（像素）]
export const TOW_BACK = o(10), TOW_LINK = o(13);    // 被抓的一串人：第一個人在教練後面幾像素；後面每個人離前一個人幾像素（抓著腳）
export const FOLLOW = { near: o(1), far: 10 * PXM };   // 斷線的人跟著教練游。far：落後超過這麼多像素（10 公尺）就用水推的速度追；near：離要去的地方這麼近（像素），那個方向就不算被地形擋住
export const TOW_PULL = o(600);                  // 被抓的人滑到隊伍位置的速度（像素/秒）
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
// 房間（潛店）裡組氣瓶（client/roompath.ts；規格第 2 節「房間畫面」）。walk：走進來每秒幾格；其他是站到位子之後第幾秒做完那一步：
// bcd 把 BCD 套上氣瓶、strap 綁緊氣瓶帶、lift 拿起調節器、screw 鎖上閥頭、air 開氣瓶、gauge 看殘壓、ok 比 OK
export const ROOM_GEAR = { walk: 62, bcd: 1.3, strap: 2.4, lift: 3.4, screw: 4.5, air: 5.5, gauge: 6.9, ok: 7.9 };
export const ROOM_LOOK = { every: 7, sec: 1.8 };   // 組好的人每幾秒一起看一次殘壓、看幾秒
export const START_COUNT = 3;                 // 房主按開始之後，房間畫面倒數幾秒才進遊戲
export const CELL = o(40);                       // 海床每 40px 一格小地形
export const SPAWN_R = o(270);                   // 每個潛水員和教練周圍多遠內生成生物
export const FREE_R = o(480);                    // 離所有人都超過這個距離就釋放
export const ACTIVE_R = o(270);                  // 只計算潛水員周圍這個範圍內的生物
export const VIEW_X = o(210), VIEW_Y = o(270);      // 只傳送玩家周圍這個範圍內的生物
export const FLOOR_SHIFT = o(12);                // 貼地的生物（species.ts 的 floor）：為了找平坦、不壓到珊瑚的地方，最多往左右挪幾像素（約 1.3 公尺）
export const ROOF_GAP = o(10);                   // 魚離頭上的岩頂至少要多遠（像素，約 1 公尺）
export const ZONE_SCHOOLS_MEAN = 2.5;         // 每一段海域會出現幾種魚群：常態分布的平均
export const ZONE_SCHOOLS_BASE = 15;              // 上面的平均和標準差是名單 15 種時的數字；名單變長就等比例放大
export const SCREEN_CELLS = 8;                 // 一個畫面寬（320px）是幾格海床
export const SCREEN_SCHOOLS_MEAN = 3;         // 一個畫面寬的海底有幾群魚：常態分布的平均
export const SCREEN_SCHOOLS_SD = 1;           // 標準差
export const ZONE_SCHOOLS_SD = 1;             // 標準差（調大，出現很多種的機會就變高）
/** 一種跳法：身體在空中怎麼動（多高、多久、多遠看物種，在 impacts.ts）。
 *  follow 身體順著路線斜幾成（預設 1）、bend 彎幾成、turns 空中沿身體長軸轉幾圈、flaps 空中拍幾下胸鰭、roll 躍身：空中翻半圈，肚子朝上落水 */
export interface LeapSpec { follow?: number; bend?: number; turns?: number; flaps?: number; roll?: boolean }
export const LEAPS: Record<'glide' | 'jump' | 'spin' | 'flop' | 'breach' | 'arc', LeapSpec> = {
  glide: { follow: 0.5 },
  jump: {},
  spin: { turns: 3 },
  flop: { follow: 0.4, flaps: 3 },
  breach: { roll: true },
  arc: { bend: 1 },
};
export const LEAP_WITH_R = o(50);   // 結伴跳：找幾像素內的同伴
/* 落水的衝擊（規格 8.4「落水的衝擊」；公式在 sim/impact.ts，每一種的體重和落水方式在 impacts.ts）。單位是真實世界的 */
export const WATER_RHO = 1025;                // 海水的密度（公斤/立方公尺）
export const GRAVITY = 9.81;                  // 重力（公尺/秒²）
export const SPLASH_C = { side: 0.5, flat: 0.5, head: 0.1 };   // 水花的高度是落下高度的幾倍：側面或背、魟的體盤平拍、頭先（實驗的範圍 0.3～0.87、0.08～1，從裡面挑的）
export const SPLASH_ANGLE = 60;               // 最外圈的水珠往外噴的角度（跟水面夾幾度；假設，沒有來源）
export const SIDE_ADDED = 0.5;                // 側面或背落水：身體的動量有幾成一下子傳給水（圓柱橫著動，附加質量等於自己的質量）
export const CAVITY = 0.623, CAVITY_DRAG = { side: 0.79, flat: 0.79, head: 0.29 };   // 落水帶進水裡的氣泡多深 ＝ CAVITY × 落水速度 × √(身體的寬 × √CAVITY_DRAG ÷ 重力)：公式是小東西落水的實驗，放大到動物是外推
export const BUBBLE_RISE = 0.22;               // 氣泡往上浮的速度（公尺/秒）
export const RAY_AREA = 0.3;                  // 魟的體盤面積 ÷ 體盤寬的平方（假設）
export const WAVE_STEEP = 0.142;             // 波高（谷到峰）最多是波長的幾倍，再陡就碎了（Miche 的深水極限）
export const WAVE_SHOAL = 0.78;               // 波高最多是水深的幾倍（孤立波的碎波指標）：到水邊剛好是 0
export const WAVE_SEEN = ART_CELL / 2 / CREATURE_PXM;   // 水面起伏低於幾公尺就當成沒有（半格，畫不出來；0.012 公尺）
export const WAVES_MAX = 8;                   // 最多同時算幾次落水的波，超過就丟掉最早的
export const FLOAT_FADE = CREATURE_PXM;       // 身體比浮在水面時深多少像素，就完全不跟著水面上下（1 公尺，生物的尺，跟落水的波同一把；中間慢慢變）
export const PUSH_SEEN = 0.5 / CREATURE_PXM;   // 水下被帶開不到幾公尺就當成沒有（半個像素；0.004 公尺）
export const OFF_CENTRE = 0.25;               // 身體沉下去帶動的水：人離身體的正中間幾公尺（畫面看不到的那個方向；一個人肩寬的一半左右，假設）。剛好 0 的話會被一路頂著往下，真實不會這樣
export const SINK_DT = 1 / 30;                // 沉下去的身體，每隔幾秒記一次在哪裡
export const CARRY_MIN = 0.05;                // 懸停的魚：身邊的水流超過每秒幾公尺，算正被沉下去的身體帶走（還不能停回原位）
export const STARTLE_ACC = 0.023;             // 小魚感覺到水的加速度到這麼多就逃（公尺/秒²；擬鯉的實驗 0.023±0.004，6.7 Hz）
export const STARTLE_MIN_T = 0.05;            // 落水拍下去那一下最短當成幾秒（假設）
export const RAY_CHORD = 0.45;                // 魟的體盤前後多長 ÷ 體盤寬（假設）：算平拍那一下多久用
export const STARTLE_MAX = 1 * CREATURE_PXM;  // 圖的長度在這以下的才會被落水嚇到（1 公尺，生物的尺）
export const DIVER_SPLASH = { high: o(2.8), half: o(4), reach: o(19), dur: 0.6, plume: 0, rise: 0 };   // 潛水員入水的水花：高、一開始的半寬、最遠（像素）、幾秒。不是照衝擊模型算的，大小跟原本一樣
export const SPLASH_ART = {                   // 水花怎麼畫（只影響畫面；大小、秒數由衝擊模型算）
  colors: ['#9fd0ea', '#d6eefa', '#ffffff'],  // 由後往前三層水柱的顏色
  jets: 5, gap: 0.15,                         // 每一層最少幾股；隔多遠一股（水花高度的幾倍；最多跟 wideMax 一樣寬）
  wide: 0.17, wideMax: 27, low: 0.25,         // 水柱根部多寬（水花高度的幾倍）、最多幾像素（再大的水花也是同樣大小的水塊，只是更多）；最矮的水柱是最高的幾成
  feed: 0.6,                                  // 水面持續往上噴的時間，佔整個水花的幾成
  sink: 2,                                    // 水花的底在水面線下面幾格（蓋住波浪的起伏）
  bunch: 0.55,                                // 水柱幾股一束往中間靠攏幾成：底下才會高高低低、有空隙
  foam: 0.1, foamMax: 27, heap: 0.13,         // 底下的泡沫團：半徑是水花高度的幾倍、最多幾像素；堆到水花高度的幾倍高
  foamIn: 0.1, foamOut: 0.55, foamEnd: 1.3,   // 泡沫團多久冒出來、什麼時候開始消、什麼時候消完（整個水花的幾倍）
  chop: 6,                                    // 旁邊被打亂的水面：每隔幾格一個小浪
  dive: 0.2,                                  // 氣泡多久被帶到最深（整個水花的幾倍）
  bubbles: 220, bubblesMax: 500, cloud: 0.4,  // 水面下的氣泡：每多少平方像素一顆、最多幾顆；靠近水面那一團白霧的不透明度
  drops: 500, dropsMax: 400, bigDrop: 60,     // 散開的水珠：每多少平方像素一顆、最多幾顆；水花高過多少像素才有兩格大的
};
/** 噴氣怎麼畫（只影響畫面；高度、寬度、秒數是物種資料）。grow：呼氣的前幾成長到最高；fade：呼完氣幾秒淡掉；drift：每秒往上飄幾像素；spread：淡掉時變寬幾成；alpha：最濃的時候多不透明；rag、puff：邊緣參差多少（寬度的幾成）、每隔幾像素一團 */
export const BLOW_ART = { grow: 0.5, fade: 1.5, drift: 25, spread: 0.6, alpha: 0.8, rag: 0.5, puff: 15 };
export const LEAP_ROOM = o(30);                  // 單獨巡游的魚要上去跳，海床要比牠巡游的深度再深幾像素
/* 上水面的路線（規格 8.4「上水面的路線」） */
export const WATER_Y = 0;                     // 水面的高度（畫面上浪的位置）：跳多高從這裡量，身體中心過這條線算出水、入水
export const BREATH_TOP = o(7), BREATH_OUT = o(10);   // 浮在水面時身體中心最淺到哪；大型的（鯨鯊）只有背部露出水面：背最多高出這個位置多少。用肺呼吸的不看這個，照呼吸孔算
export const HOLE_OUT = { part: 0.1, min: 2 * ART_CELL };   // 換氣時呼吸孔高出水面多少：身體半高的幾成、最少幾像素
export const HOLD_MIN = 0.4;                  // 換氣到頂之後，最少幾秒才往下
export const BREATH_ROLL = { level: 0.4, arch: 0.1, part: 0.4 };   // 鯨和海豚在水面那幾秒：抬頭的角度放到剩幾成、背拱起來多少（弧度）；下去那一段的前幾成把這兩個收回去
/** 一輪換好幾口氣的，兩口中間在水面附近做什麼（規格 8.4「換氣的路線」）：roll 大型鯨，整個身體沉到水面下往前游；head 海龜，身體留在水面，只把頭放回水裡。
 *  under：身體的上緣在水面下多深（像素；roll 是 0.3 公尺）；t：上去、下來各幾秒；arch：背只拱最後一次的幾成 */
export const BETWEEN_BREATHS = { roll: { under: 0.3 * CREATURE_PXM, t: 2.5, arch: 0.4 }, head: { under: ART_CELL, t: 1, arch: 0 } };
export const TRIP_MIN_V = o(1), TRIP_MIN_T = 0.6;     // 算身體斜幾度時，往前的速度最少當成這麼多；上去、下來最少各幾秒
export const BREATH_V = o(14), BREATH_V_FAST = o(30); // 換氣上下的平均速度（像素/秒）：平常、被摸到
export const REST_DRIFT = o(5);                  // 本來停著的（海龜）換氣時順便往旁邊漂，平均每秒幾像素
export const LEAP_RUN_MIN = 0.25;              // 跳之前在水裡至少加速幾秒（離水面太近的衝不到全速）
export const CLEAR_DT = 0.1;                  // 出發前檢查路線：每隔幾秒看一點有沒有進礁石
export const LEAP_RETRY = 2;                  // 路線走不通（頭上有礁石、前面太淺）：過幾秒再試
export const POSE_DT = 0.12, POSE_EDGE = 0.3;   // 彎多少：比較路線前後各幾秒的方向；彎的量在路線頭尾幾秒內慢慢出現、消失
export const BEND_MAX = 0.3;                  // 身體最多彎幾弧度
export const BREATH_FOLLOW = 0.4;             // 鯨和海豚換氣時，身體順著路線斜幾成
export const FLUKE_TILT = 0.35, FLUKE_PART = 0.4; // 舉尾：下去那一段的前幾成，頭多栽幾弧度
export const FLAP_DEPTH = 0.7;                // 魟在空中拍胸鰭：最扁時剩幾成厚的反面（1 − 這個數）
export const BREACH_ARCH = 0.25;              // 躍身肚子朝上時往後仰幾弧度
export const ROLL_FIN = 0.25;                 // 翻身時，凸出軀幹而且比這個窄的當成鰭（身體長度的幾成）
/** 細長的身體游的時候扭動（client/undulate.ts；規格 8.4「扭動身體」）。每一種扭多大、多快在 species.ts 的 undulate。
 *  view：左右擺從斜上方 40 度看到幾成；head：頭那一端幾成身長不彎；maxHz：每秒最多扭幾下；ease：開始扭、停下來各花幾秒；still：每秒走不到幾個身長就當成停著；
 *  colony：插在沙裡搖的，隔多遠（像素）差一整次：近的一起搖，像水流過一片草 */
export const UNDULATE = { view: Math.sin(40 * Math.PI / 180), head: 0.13, maxHz: 5, ease: 0.5, still: 0.02, colony: 12 * PXM };
/** 沿著礁石來回找吃的（sim/patrol.ts；規格 8.4「沿著礁石來回」；每一種游多快、一段多長、探一個洞多久在 species.ts 的 patrol）。長度是像素（生物的尺）。
 *  over：平常游在礁石上方多高（0.5 公尺）；ramp：靠近、離開洞口時用多長的路慢慢降下去、升上來；minWide：這一片礁石至少要幾個身長寬；
 *  look、step：看前後多遠的礁石、每隔多遠看一點，斜坡才平順；nose：探洞時頭往下幾弧度；steep：最多斜幾弧度；turn：每秒最多轉幾弧度；
 *  level：上水面換氣前幾秒先放平；least：換氣那一趟至少前進平常的幾成 */
export const PATROL = { over: 0.5 * CREATURE_PXM, ramp: 1.2 * CREATURE_PXM, minWide: 2, look: 75, step: 12.5, nose: 0.35, steep: 0.6, turn: 1, level: 0.7, least: 0.4 };
export const ROLL_TAIL = [0.05, 0.33] as const;   // 鯨的尾柄（最細的地方）在離尾端多遠的範圍裡找（身體長度的幾成）
export const LEAP_AGAIN = 8;                  // 每隻跳完幾秒內不再跳
export const DIVE_T = 215;                    // 一局幾秒（船潛全程，規格第 3 節）：照「一局幾次」訂的都用這個（鯨魚跳、海龜換氣）
export const TURTLE_REST = DIVE_T / 2;        // 海龜換完氣離開水面之後，平均隔幾秒再上去換氣（規格 8.4「一輪換幾口氣」）：半局。真實比一整局還久，照做就看不到牠換氣
/** 鯨魚一局跳幾次（規格 8.4「鯨魚一局跳幾次」）。dive：一局幾秒；min：真實頻率低於這個數字的，一局平均還是跳這麼多次（Ken 2026-12-26）；
 *  spread：每次隔多久在平均的上下幾成之間隨機；rest：大型鯨跳完至少幾秒內不再跳 */
export const WHALE_LEAPS = { dive: DIVE_T, min: 2, spread: 1 / 3, rest: 20 };
export const LEAP_Y = o(36);                     // 離水面這麼近（像素）才跳得出去
export const SKIM_T = 8;                       // 鯨鯊在水面濾食幾秒
export const SLEEP_REACH = o(120);               // 夜潛：睡覺的魚在左右幾像素內找礁石腳下的位置
export const SCARE_T = 3;                      // 魚群：最後一次被嚇之後，整群還算「被趕」幾秒（活動中心不動）
export const HOME_R = o(75), SCHOOL_HOME_R = o(150);   // 被趕開後最遠離原本的地方多遠（像素）：定點的生物約 8 公尺、魚群約 16 公尺
const MPS = TIME_SCALE * PXM;                 // 真的每秒 1 公尺是遊戲裡每秒幾像素
/** 有海流的時候生物怎麼反應（規格 8.4「有海流的時候」；sim/station.ts）。流速是像素/秒，跟 CURRENT 同一個換算（真的公尺/秒 × TIME_SCALE × PXM）；來源在 research/fish-in-current.md。
 *  edge：吃浮游生物的停在礁石、珊瑚的迎流邊緣外面多遠以內（1 公尺）；step：腳下的東西矮下去這麼多就算到了邊緣（像素）；shelter：流到這麼快就不吃了，躲起來（約每秒 1 公尺）；
 *  lee：躲流的地方，流最多剩幾成（珊瑚後面慢 60～66%）；reach：往旁邊最多找多遠（像素，定點的生物平常離家最遠也是這麼多）。
 *  eel 花園鰻：hide 流到這麼快就縮回洞裡（每秒 0.30～0.35 公尺的中間）；from、short：流超過 from 之後，每快 1 像素/秒，露出來的身體短幾成（54.2 公分在每秒 3 公分、41.3 公分在每秒 30 公分） */
export const FISH_FLOW = {
  edge: PXM, step: 0.5 * PXM, shelter: 1 * MPS, lee: 0.4, reach: HOME_R,
  eel: { hide: 0.325 * MPS, from: 0.03 * MPS, short: (1 - 41.3 / 54.2) / (0.27 * MPS) },
};
// 生物的身體和地形（creatures.ts）
export const BODY_CAP = { hw: o(5), hh: o(8), wide: o(13), belly: o(5), ride: o(9), coach: o(12) };   // 量「會不會卡進地形」時身體最多當成這麼大（半寬、半高；大型生物只用中間這一塊去量，才游得過礁石）；wide：找不卡石頭的位置時用的半寬；belly、ride、coach：停在清潔站、䲟魚貼上去、教練停在牠下方時，牠的半高最多算這麼多
export const TOP_GAP = o(2);                  // 身體頂端離水面至少多遠
export const BODY_ROOM_PAD = o(8);            // 身體需要的水深：身高的兩倍再加這麼多（或身長的 1.5 倍）
export const FREE_STEP = o(2), FREE_TRIES = 60;   // 生成位置在石頭裡：每次往上移多少、最多移幾次
export const REST_SCAN = o(3), REST_GAP = o(1);   // 趴在海床上：身體底下每隔多遠看一次地面、離地面多高
export const SLEEP_SCAN = o(4), SLEEP_LIFT = o(4);   // 睡覺的位置：每隔多遠找一次、被墊高超過這麼多就不算礁石腳下
export const SURFACE_FREE = o(6), SEA_FLOOR_GAP = o(1);   // 換氣、跳出水面時可以到多淺；身體中心離沙地最少多遠
export const DODGE_V = o(36);                 // 撞到地形時往上或往下繞的速度
export const HIDE_REACH = o(90), HIDE_CELLS = 3;   // 躲起來：多遠內的遮蔽物會游過去、往左右各找幾格
export const HIDE_AT = { flat: o(13), other: o(6), anem: o(8), top: o(1) };   // 躲在遮蔽物的哪裡（照地形的舊圖）：平石、其他的離左邊多遠；海葵離地多高；珊瑚和石頭頂端往下多少
export const FLEE_ROOF = o(16), FLEE_ROOF_VY = o(2);   // 頭上這麼近有岩頂就不往上逃，改成慢慢往下
export const BUSY_R = o(55);                  // 原位這麼近有人：不回原位，在附近找新位置
export const SETTLE_TOP = o(20), SETTLE_FLOOR = o(8);   // 找新位置時最淺到哪、離海床至少多高
export const SCARE_R = o(40), SCARE_V = o(40), SCARE_VY = o(8);   // 被摸：多遠內的同類也嚇到、牠們逃的速度、上下最多偏多少
export const REACT_V = { puff: o(10), ink: o(60), inkUp: o(-6), flee: o(45), fleeUp: o(-4) };   // 被摸後逃的速度（物種沒寫 fleeSpeed 時）：河豚、噴墨的、其他；inkUp、fleeUp 是同時往上的速度
export const PUFF_T = 6;                      // 河豚鼓幾秒
export const NEAR_FLOOR = o(10);              // 離海床這麼近的逃走時不往上
export const EAT_R = o(5);                    // 掠食者離獵物這麼近算吃到
export const HUNT_T = 1.4, HUNT_EVERY = 0.25; // 追一隻獵物最多幾秒；每隔幾秒看一次有沒有獵物
export const SEEK_MIN = 6, SEEK_TURN = o(34), SEEK_DY = o(2.5);   // 被魚群吸引：至少幾隻才算一群、離魚群中心多遠就掉頭、每次看深度最多調多少
export const GUARD_CONE = { top: o(6), slope: 0.9, base: o(14) };   // 護地盤的圓錐：巢上方多高開始、每升高 1 像素多寬幾像素、底部的半寬
export const GUARD_CD = 6;                    // 衝過一次之後幾秒內不再衝
export const FEED_DART = { dx: o(34), up: o(10), down: o(32), edge: o(10), v: o(55), t: [0.7, 1.8] as [number, number] };   // 吃飼料：衝向教練左右多遠、上下多遠內的碎屑、離水面和沙地至少多遠、速度、每隔幾秒衝一次
export const SHORE_TURN = { pad: o(6), ahead: o(24), sink: o(14) };   // 岸潛的斜坡：巡游的往前看多遠、太淺時每秒往深處游多少
export const CURIOUS = { dx: o(95), dy: o(70), near: o(22), below: o(8), dy1: o(2.5) };   // 好奇的：左右、上下多遠內有人就游過去；離多近就不再靠近；游在人下方多少
export const CLEAN_R = o(56), CLEAN_GAP = o(3), CLEAN_V = o(20), CLEAN_NEAR = o(3);   // 清潔站：多遠內會去、停在清潔魚旁邊多遠、游過去的速度、多近算到了
export const CLEAN_T: [number, number] = [6, 10]; export const CLEAN_CD = 40;   // 讓牠清幾秒；清完幾秒內不再去
export const RIDE_R = o(170), RIDE_V = o(70), RIDE_NEAR = o(4), RIDE_AT = 0.4, RIDE_GAP = o(1);   // 䲟魚：多遠內有宿主就貼上去、游過去的速度、多近算貼上、貼在宿主身長的哪裡（從中心算的比例）、離宿主肚子多遠
export const ARRIVE_R = o(2.5);               // 游回去：離目標這麼近算到了
export const HIDE_V = o(60), HIDE_FLOOR = o(4);   // 游向遮蔽物的速度；離海床這麼近就算躲好了
export const BITE_PAD = o(3);                 // 衝撞：身體外面這麼近算咬到
export const CRUISE_DEFAULT = { vx: o(-10), amp: o(2), wf: 0.7 };   // 巡游的生物沒指定時：速度、上下擺多少、擺動的頻率
export const VX_STILL = o(0.5);               // 水平速度比這個慢就當成沒在游（圖不轉向）
/** 鯙獵食完回原本的地方：離家不到 far 個身長的倒著游回去；更遠的先掉頭、頭朝前游，剩 near 個身長再掉頭一次，倒著進洞（兩次掉頭各要 0.65 個身長，所以 far 要夠遠） */
export const BACK_IN = { far: 2, near: 1 };
export const TURN_AT = 0.3;                   // 掉頭要彎身體的（鶴鱵、鯙）：往另一邊的速度超過游速的幾成才掉頭（差不多直直往上、往下游的時候不換邊）
export const INK_KEEP = 6;                    // 墨汁留幾秒
// 群游（boids.ts）。力是加速度（像素/秒²）；沒寫單位的倍數是「每差 1 像素加多少加速度」，不跟著比例變
export const FLOCK = {
  flowX: 0.002 / OLD_PX,     // 海流的強弱隨位置變：每往右 1 像素，相位差多少弧度
  gridY: o(64),              // 分格子找同伴時，y 先加這麼多（跳出水面的也是正的）
  alt: o(8),                 // 魚群離腳下的地面最少多高（物種沒寫 alt 時）
  look: o(10), ahead: o(12), low: o(8),   // 腳下往下看多遠、往前看多遠；離地不到「最低高度 + low」就不往下躲
  roof: o(8),                // 頭上往上多看多遠（加在 ROOF_GAP 上）；這麼近有岩頂就不往上躲
  tight: o(2),               // 上下都很窄（空間不到 最低高度 + ROOF_GAP + 這麼多）：游在正中間
  diverPush: o(240), predatorPush: o(300),   // 人、掠食者把魚推開的最大加速度
  homeBack: o(260), homeLift: o(4),          // 被趕離家太遠時往回拉的最大加速度；家在海床裡時改成海床上方多高
  bandPad: o(6), bandTop: o(14), bandFloor: o(10), bandMin: o(4),   // 喜歡的深度：離海床多留多少、最淺到哪、海床上方至少多高、範圍最窄多少
  shorePush: o(90), shoreDrift: o(24),       // 岸潛的斜坡容不下牠：往深處游的最大加速度、家每秒往外移多少
  escortR: o(150), escortBelow: o(9), escortGap: o(4), escortPull: o(50), escortFear: o(5),   // 貼著人或大型生物游：多遠內會貼上去、游在人下方多少、大型生物肚子下多少、拉過去的最大加速度、這時多近才躲人
  feedR: o(220), feedDx: o(30), feedBelow: o(10), feedDy: o(18), feedPull: o(60), feedFear: 0.45,   // 灑飼料：教練左右多遠內的魚會來、繞著教練左右多寬、下方多少、上下多寬、拉過去的最大加速度、這時怕人的距離剩幾成
  panicSpeed: 2.6,           // 驚慌時游速是平常的幾倍
};
export const CALM_SPEED = o(22);                 // 平靜後游回去的速度
export const FLEE_T: [number, number] = [1.6, 2.4];     // 受驚後逃多久
export const INK_T = 5;                       // 墨汁擋視線幾秒
export const INK_R = o(22);                      // 墨汁的半徑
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
export const NET_MARGIN = o(30);                 // 「畫面內」往外多算幾像素
export const NET_FISH_DELAY = 150;             // 加入的人畫生物用的時間比房主晚幾毫秒：先收著再畫，快照晚到或被跳過一個（間隔 133 毫秒）也有東西可以補（規格 1「生物晚一點播放」）
export const NET_CLOCK_WINDOW = 500;            // 估房主的時鐘看最近幾毫秒收到的快照：房主卡住、連線變慢之後，過這麼久就重新對準（規格 1「估房主的時鐘」）
export const INPUT_MS = 33;                   // 加入的人每幾毫秒送一次操作
export const INPUT_STALE_S = 1;               // 房主幾秒沒收到某個人的操作，就當作他放開了所有按鍵（規格 1「加入的人沒消息時停下來」）
export const HB_MS = 2000;                    // 加入的人每幾毫秒報到一次；房主也每隔這麼久看一次誰沒消息
export const HB_MISS = 4;                     // 連續幾次看都沒消息，下一次還是沒有就移除（4 次 × 2 秒 = 8 秒）
export const HOST_GONE_MS = 3000;             // 加入的人連續幾毫秒沒收到房主的任何消息，就當作房主不見了（規格 1「房主突然不見」）
export const GONE_S = 3;                      // 潛水中房主幾秒沒收到某個人的操作，就算他斷線（規格 1「斷線處理」）
export const ASK_MS = 1000;                   // 有人用同一個編號進來、原本那個人看起來還在：問他一聲，等幾毫秒沒回就當作是他回來了
/** 潛水員的造型，第一個是沒選過的人用的。只有畫面不同，不影響玩法；圖在 tools/art/looks.json */
export const LOOKS = ['short', 'hood', 'long', 'pony'] as const;
export type Look = (typeof LOOKS)[number];
/** 收到的、記在裝置裡的不一定是認得的造型 */
export const asLook = (v: unknown): Look => LOOKS.find(k => k === v) ?? LOOKS[0];
export const NET_PROTO = 7;                   // 連線的版本：訊息改到新舊版不能在同一間玩的時候加 1（規格 1「新舊版本」）
export const HOST_WAIT_MS = 2000;             // 房主不見之後，潛水中和倒數中再等他幾毫秒，還是沒有就回主選單
export const HOST_CHECK_MS = 250;             // 每幾毫秒看一次房主有沒有消息
export const AWAKE_MAX_MS = 1000;             // 算「多久沒消息」時，兩次看之間最多算幾毫秒：自己整台停住的那一段不算在別人頭上
export const PRED_PULL = 0.15, PRED_SNAP = o(40), PRED_EXTRA_MS = 60;   // 自己先動：每個快照修正多少比例；差超過幾像素直接跳；延遲除了來回時間再加多少（送操作、房主算一拍、等快照的平均）
export const PEER_PREFIX = 'dtg-sneak-touch-';
export const COLORS = ['#ff5b5b', '#4fc3ff', '#7be36b', '#ffb347', '#d78bff', '#ffffff'];

export const FINE_TXT = ['100 bar 沒跟上教練', '不在教練的圈圈內', '離教練太遠（已取消）', '碰到珊瑚'];

// 有洞的生物（species 的 den）怎麼待在礁石裡
/** 身體露在礁石外面的比例（佔身長，算出來四捨五入成整數像素；用 species.ts 的 denOut 算）：白天、夜潛。
 *  來源只說「白天在縫裡休息、身體常有一部分被擋住」「夜裡出來獵食」，沒有比例；原本是 Claude 訂的 22 像素露 6 和 12（Ken 2026-12-24 請 Claude 訂），
 *  身體照曲線變大後 Ken 決定露出來的長度跟著變大、比例不變（6÷22、12÷22） */
export const DEN_OUT = { day: 0.27, night: 0.55 };
/** 洞後面的礁石至少要這麼厚（像素），身體才不會像是縮進一片薄薄的石頭裡 */
export const DEN_WALL = o(6);
/** 找洞口時，從預定的位置往左右、上下各找多遠（像素） */
export const DEN_SEARCH = [o(40), o(24)];
/** 會貼著大型生物游的（無齒鰺、海鱺）：身長幾公分以上算大型生物（上一版是「18 像素以上」，照那時的大小曲線大約是常見體長 60 公分） */
export const ESCORT_BIG = 60 * SIZE_PX_PER_CM;
/** 棘冠海星：白天露在珊瑚外面的，是夜裡的幾分之幾。大堡礁 Rib Reef 的調查（PMC7032693，同一種）：早上 13.78%、夜裡 52.09% 露在外面，其餘躲在珊瑚底下 */
export const COTS_DAY_SHARE = 13.78 / 52.09;
/** 嘴巴一開一合一次幾秒（鯙張嘴是在呼吸，不是威嚇）。秒數是 Claude 訂的，沒有來源 */
export const MOUTH_PERIOD = 2.4;

// ---- 畫面（client/render.ts）
export const SWIM_STEP = 0.3;                 // 游泳的圖幾秒換一格（海龜的 A → B → A → C；秒數是 Claude 訂的）
export const SWIM_CYCLE = [0, 1, 0, 2];        // 游泳的圖輪的順序（0 是平常那一格）：滑翔 → 划水往上 → 滑翔 → 划水往下
export const CAMO_R = o(19);                  // 偽裝的生物：自己離牠這麼近才看得清楚
export const STAND_FEET = o(5);               // 站著的人：腳在身體中心下面多少（甲板、沙灘的高度是照這個定的）
export const JUMP_SNAP = { diver: o(60), creature: o(40) };   // 兩次更新之間位置差超過這麼多（左右加上下）：直接跳過去，不補間

// ---- 海、礁石、沙地怎麼畫（client/seascape.ts、backdrop.ts；規格第 2 節「海、礁石、沙地怎麼畫」）。長度單位都是「格」（1 格 = ART_CELL 像素），只影響畫面
export const SEA_ART = {
  dither: 0.45,                                // 兩階藍色交界的地方，這麼多比例的高度用網點混過去
  shafts: [{ w: 26, gap: 190, alpha: 0.07 }, { w: 12, gap: 133, alpha: 0.06 }],   // 斜光：光帶多寬、隔多遠一道、水面處的不透明度
  shaftLean: 0.55, shaftDeep: 480, shaftSteps: 5,   // 斜光：每往下 1 格往左偏幾格、照到多深、分幾階變淡
  far: [{ base: 60, amp: 70, alpha: 0.3 }, { base: 22, amp: 52, alpha: 0.42 }],   // 遠方礁石的剪影（遠的、近的）：離沙地最少多高、起伏多高、不透明度
  night: 0.62,                                 // 夜潛：海水的顏色剩幾成（被燈照到的地方才不會像白天）
  waveSpeed: 6,                                // 水面的波浪每秒往旁邊移幾格
  specks: { gap: 23, small: 0.4, big: 0.12, sway: 4 },   // 浮游生物：每隔幾格一點、1 格大的和 2 格大的機率、上下飄幾格
  drift: { life: [2, 4] as [number, number], fade: 0.5, streak: 0.12, alpha: [0.5, 0.3] as [number, number], pad: 20 },   // 有海流時的小點：幾秒換一次地方、淡入淡出幾秒、拖著幾秒走的距離、1 格大的和 2 格大的不透明度（原本 0.33、0.2，0.5 節看不太出來，2026-12-29 Ken 同意加明顯）、畫面外多留幾格
};
export const ROCK_ART = {
  block: [27, 15] as [number, number],         // 一塊石頭大約多寬、多高
  bump: 2,                                     // 輪廓最多比實心範圍多出幾格
  mid: 10, deep: 15, ragged: 4,                // 離表面幾格以內是最亮的外層、幾格以內是中間層，再裡面是暗而平的；這兩條界線凹凸幾格
  maxNoise: 9.5,                               // 岩石自己的花紋最多多花（顏色差 ΔE 的標準差）：小魚在前面才看得清楚
};
export const SAND_ART = {
  mid: 26, deep: 64,                           // 沙面下幾格開始變深一階、再深一階
  dryEdge: { rise: 5, wave: 15 },              // 沙灘上乾沙和濕沙的交界：離水面最多上下幾格、一個起伏大約幾格寬
};
// 睡覺時的黏液繭（client/cocoon.ts；規格 8.3「睡覺」）。長度單位是「格」。照照片調的：幾乎透明，看得到的是反光的膜邊和黏在上面的白色小顆粒
export const COCOON_ART = {
  gap: 2, under: 1,                            // 膜離身體幾格；底下幾格（貼著礁石、沙地，比較扁）
  film: 0.12, edge: 0.75, speck: 0.85,         // 裡面那一層、膜的邊、小顆粒的不透明度
  torn: 0.25,                                  // 膜的邊有幾成沒有反光（斷斷續續的）
  specks: 0.1,                                 // 膜和魚之間幾成的格子有小顆粒
  tint: '#dff6ff',                             // 膜的顏色
};
export const TILE_CELLS = 64, TILE_KEEP = 400;   // 不會動的背景切成幾格見方的小塊存起來；每一層最多留幾塊
