// 讀「體型」那一欄的文字：從一句話裡挑出用來算畫面大小的公分數。規則見規格 8.5「生物畫多大」。
// 獨立成一個檔案是因為 sizes.ts 一執行就會寫檔，測試只需要讀文字的這一段
export type Basis = 'common' | 'max';

const UNIT = '(公分|公尺|毫米|公釐)';
const NUM = String.raw`(\d+(?:\.\d+)?)\s*${UNIT}`;
// 常見值可以寫成範圍（「常見 25～38 公分」）。最大值不收範圍：最大只會有一個數字，寫成範圍的多半是兩個來源或兩個部位
const NUM_OR_RANGE = String.raw`(\d+(?:\.\d+)?)(?:\s*[～~–-]\s*(\d+(?:\.\d+)?))?\s*${UNIT}`;
// 「平均不到 30 公分」的 30 是上限，不是平均值，所以標記和數字之間有「不到」的不算
const COMMON = String.raw`(?:常見|成體|通常|平均|一般)(?:(?!不到)[^\d，；。]){0,8}`;
// 只量身體一部分的說法，後面緊接著數字才算（「最大 10 公分（殼長）」是在註明前面那個數字怎麼量，不是另一個數字）
const PART = /(?:外套膜|胴長|盤寬|體盤|背甲|頭胸甲|殼|傘|腕長|輻長|棘|觸手|觸角|鰓冠|口盤)[^\d，；。（）]{0,10}\d/;

const cm = (v: string, unit: string) => +v * (unit === '公尺' ? 100 : unit === '公分' ? 1 : 0.1);

/** 整隻的數字寫在前面、部位的寫在後面時，只留整隻那一段；整句都在講部位的（只查得到盤寬、殼長）原樣留著 */
function wholeOnly(text: string): string {
  const part = text.match(PART);
  return part && new RegExp(NUM).test(text.slice(0, part.index)) ? text.slice(0, part.index) : text;
}

/** 有寫常見值的用常見值（範圍取中間）；沒有就用「最大」後面的數字；都沒寫的用第一個數字，當成最大 */
export function readSize(full: string): { common: number | null; max: number | null } {
  const text = wholeOnly(full);
  const one = (lead: string) => { const m = text.match(new RegExp(lead + NUM)); return m ? cm(m[1], m[2]) : null; };
  const c = text.match(new RegExp(COMMON + NUM_OR_RANGE));
  return {
    common: c ? (c[2] ? (cm(c[1], c[3]) + cm(c[2], c[3])) / 2 : cm(c[1], c[3])) : null,
    max: one('最大[^\\d，；。]{0,10}') ?? one(''),
  };
}
