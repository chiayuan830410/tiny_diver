// 圖鑑裡不是生物的東西。跟物種（species.ts）分開放：生成、捕食、魚群、摸到算分都是掃過整張物種表，東西放進去會被當成動物；
// 連線也是用物種的索引傳的，插在最前面的話，新舊網頁看到的每一種都會錯開。

/** 在圖鑑裡都是隱藏版，不顯示編號、不算進總數（規格第 10 節）。no：連線用的代號，配重帶穿回去的事件帶著它，改了新舊網頁會對不起來；fine：金額（千元）；rows：圖鑑點開寫什麼 [標題, 內容] */
export interface Item { key: string; no: number; name: string; fine: number; rows: [string, string][] }
/** 跨步入水時掉的配重帶（規格 3a「跨步入水時有人的配重帶掉了」；規則在 sim/belt.ts） */
export const WEIGHT_BELT: Item = {
  key: 'weightbelt', no: -1, name: '配重帶', fine: 0,
  rows: [['在哪裡', '白天船潛，有人跨步入水時掉了，直直沉到船下面的沙地'], ['怎麼拿到', '用手摸就撿起來，交給掉的潛伴；自己掉的，自己撿回來也算']],
};
/** 跨步入水時掉的那一隻（規格 3a「跨步入水時有人的蛙鞋掉了」；規則在 sim/fin.ts） */
export const BUDDY_FIN: Item = {
  key: 'buddyfin', no: 0, name: '潛伴的蛙鞋', fine: 0,
  rows: [['在哪裡', '白天船潛，有人跨步入水時掉了一隻，沉到船下面的沙地'], ['怎麼拿到', '用手摸就撿起來，交給掉的潛伴；自己掉的，自己撿回來也算']],
};

/** 海底垃圾放在哪：沙地、礁石、左右一大片都是礁石的地方 */
export type LitterPlace = 'sand' | 'reef' | 'wide';
/** 海底垃圾（規格 9「海底垃圾」；放在哪裡由 litter.ts 算）。size：海裡的圖幾格寬、幾格高（生物的尺）；share：十樣裡佔多少（34 份真實回報各自的比例平均，research/seabed-litter.md）；
 *  snags：旁邊有珊瑚、海扇就纏在上面；tangles：摸到有時候會被纏住（規則在 sim/litter.ts），只有白天船潛的海底有（廢棄漁網） */
export interface LitterItem extends Item { size: [number, number]; share: number; on: LitterPlace; snags?: boolean; tangles?: boolean }
const PICK: [string, string] = ['怎麼拿到', '用手摸就撿起來；教練看到也不會罰'];
/** 一樣垃圾。seen：台灣 34 份潛水員清點海底垃圾的回報（Dive Against Debris，2016～2024 年）裡，有幾份撿到 */
const litter = (no: number, key: string, name: string, where: string, seen: number, rest: Pick<LitterItem, 'size' | 'share' | 'on' | 'snags' | 'tangles'>, how = PICK): LitterItem =>
  ({ no, key, name, fine: 0, rows: [['在哪裡', where], how, ['台灣的海底', `潛水員清點海底垃圾的 34 份回報裡，有 ${seen} 份撿到這一類`]], ...rest });
/** 照真實回報的多寡排（Ken 2026-12-29）。no 只用在連線，圖鑑不顯示 */
export const LITTER_ITEMS: readonly LitterItem[] = [
  litter(-2, 'litterbag', '塑膠袋', '卡在礁石上', 29, { size: [14, 9], share: 0.222, on: 'reef' }),
  litter(-3, 'litterpet', '寶特瓶', '沙地上，裡面進了水', 24, { size: [10, 3], share: 0.224, on: 'sand' }),
  litter(-4, 'litterline', '釣魚線', '礁石上，常常纏著珊瑚', 20, { size: [11, 10], share: 0.105, on: 'reef', snags: true }),
  litter(-5, 'littersinker', '鉛錘', '礁石上，拖著一小段斷掉的線', 11, { size: [4, 5], share: 0.042, on: 'reef' }),
  litter(-6, 'litterlure', '假餌', '礁石上，釣魚的人斷線留下來的', 13, { size: [4, 2], share: 0.053, on: 'reef' }),
  litter(-7, 'litternet', '廢棄漁網', '白天船潛，塌下來披在礁石上，長了海藻', 18, { size: [66, 15], share: 0.082, on: 'wide', tangles: true }, ['怎麼拿到', '用手摸就撿起來；有時候會被纏住，掙脫了、或幫被纏住的潛伴解開也算']),
  litter(-8, 'littercap', '瓶蓋', '沙地上，很小', 18, { size: [1, 1], share: 0.074, on: 'sand' }),
  litter(-9, 'littercan', '鐵鋁罐', '沙地上，壓扁又褪色', 17, { size: [5, 3], share: 0.094, on: 'sand' }),
  litter(-10, 'litterrope', '繩索', '礁石上，盤成一圈', 14, { size: [16, 8], share: 0.056, on: 'reef' }),
  litter(-11, 'litterbox', '便當盒和免洗餐具', '沙地上', 13, { size: [8, 5], share: 0.048, on: 'sand' }),
];
/** 全部的東西，照圖鑑裡的順序 */
export const ITEMS: readonly Item[] = [WEIGHT_BELT, BUDDY_FIN, ...LITTER_ITEMS];
/** 圖鑑編號寫成三位數 */
export const dexNum = (no: number): string => String(no).padStart(3, '0');
