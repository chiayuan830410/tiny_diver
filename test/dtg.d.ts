// 瀏覽器測試和量連線的工具會在網頁裡用 __dtg（src/main.ts 最後一行掛上去的）；掛上去時沒有型別，所以在這裡補
import type { dpvMusicOn } from '../src/client/audio.js';
import type { S, creaturePos } from '../src/client/state.js';
import type { NET, HOST } from '../src/client/net.js';
import type { SP } from '../src/species.js';
import type { addCreature } from '../src/sim/creatures.js';
import type { schoolAt } from '../src/sim/spawn.js';
import type { Game } from '../src/sim/types.js';

declare global {
  /** e2e 每秒記一筆連線的累計：這邊的時鐘（毫秒）、對照用的計時器響了幾次、房主算了幾拍、送了幾個快照、客人收到幾個；skip、hz 是診斷列那一秒的數字 */
  interface NetLog { t: number; beats: number; ticks: number; sent: number; got: number; skip: number; hz: number }
  var __net: NetLog[] | undefined;
  var __press: Promise<[number, number, number][]> | undefined;   // e2e 按下按鍵前後兩幀的 [時間, 畫面上的 x, 蓄力]
  var __coach: string[] | undefined;   // 同上，教練的
  var __poses: Record<string, string[]> | undefined;   // e2e 記岸潛走進水裡時每個人換了哪些姿勢
  var __trace: number[][] | undefined;   // e2e 記每一刻位置用的
  var __dtg: {
    holeNow: typeof import('../src/client/body.js').holeNow; wading: typeof import('../src/client/oldart.js').wading; coachWading: typeof import('../src/client/oldart.js').coachWading; coachStanding: typeof import('../src/client/oldart.js').coachStanding; dpvMusicOn: typeof dpvMusicOn; creaturePos: typeof creaturePos; S: typeof S; NET: typeof NET; SP: typeof SP; addCreature: typeof addCreature; schoolAt: typeof schoolAt; rules: typeof import('../src/rules.js'); perf: typeof import('../src/client/render.js').perf; view: typeof import('../src/client/view.js').view; SPECIES: typeof import('../src/species.js').SPECIES; RES: typeof import('../src/client/scenes.js').RES;
    terrain: typeof import('../src/terrain.js'); litter: typeof import('../src/litter.js');
    HOST: Omit<typeof HOST, 'g'> & { g: Game };   // 沒開局時其實是 null；測試幾乎都在開局後才讀，寫成一定有，不用每一處都加 !
  };
}
