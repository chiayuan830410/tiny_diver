// 圖鑑裡不是生物的東西。跟物種（species.ts）分開放：生成、捕食、魚群、摸到算分都是掃過整張物種表，東西放進去會被當成動物；
// 連線也是用物種的索引傳的，插在最前面的話，新舊網頁看到的每一種都會錯開。

/** no：圖鑑編號（可以是負的）；fine：金額（千元）；rows：圖鑑點開寫什麼 [標題, 內容] */
export interface Item { key: string; no: number; name: string; fine: number; rows: [string, string][] }
/** -001 號：跨步入水時掉的配重帶（規格 3a「跨步入水時有人的配重帶掉了」；規則在 sim/belt.ts） */
export const WEIGHT_BELT: Item = {
  key: 'weightbelt', no: -1, name: '配重帶', fine: 0,
  rows: [['在哪裡', '白天船潛，有人跨步入水時掉了，直直沉到船下面的沙地'], ['怎麼拿到', '撿起來交給掉的潛伴；自己掉的，自己撿回來也算']],
};
/** 000 號：跨步入水時掉的那一隻（規格 3a「跨步入水時有人的蛙鞋掉了」；規則在 sim/fin.ts） */
export const BUDDY_FIN: Item = {
  key: 'buddyfin', no: 0, name: '潛伴的蛙鞋', fine: 0,
  rows: [['在哪裡', '白天船潛，有人跨步入水時掉了一隻，沉到船下面的沙地'], ['怎麼拿到', '撿起來交給掉的潛伴；自己掉的，自己撿回來也算']],
};
/** 全部的東西，照編號從小到大：負的在前面，再來 000 */
export const ITEMS: readonly Item[] = [WEIGHT_BELT, BUDDY_FIN];
/** 圖鑑編號寫成三位數，負的前面加減號 */
export const dexNum = (no: number): string => (no < 0 ? '-' : '') + String(Math.abs(no)).padStart(3, '0');
