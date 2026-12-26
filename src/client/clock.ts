// 加入的人怎麼估房主的遊戲時鐘（規格 1「估房主的時鐘」）。只有算式，不碰畫面和連線，測試直接跑。
import { NET_CLOCK_WINDOW } from '../rules.js';

/** 最近收到的快照：[什麼時候收到, 上面寫的房主遊戲時間 − 收到的時間]（毫秒） */
export type Heard = [at: number, off: number][];
/** 又收到一個快照（上面寫的房主遊戲時間是 ht）：舊的忘掉，加上這一個 */
export const hear = (heard: Heard, ht: number, now: number): Heard => [...heard.filter(h => h[0] > now - NET_CLOCK_WINDOW), [now, ht - now]];
/** 房主的遊戲時間減掉這邊的時鐘（毫秒）：最近收到的裡面，路上最快的那一個最準（晚到的只會讓差變小）。
 *  只看最近的：房主卡住時遊戲時間會少走一截，卡住之前收到的就不準了，一直記著會永遠跑在前面 */
export const hostOffset = (heard: Heard): number => Math.max(...heard.map(h => h[1]));
