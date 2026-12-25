// 瀏覽器測試和量連線的工具會在網頁裡用 __dtg（src/main.ts 最後一行掛上去的）；掛上去時沒有型別，所以在這裡補
import type { dpvMusicOn } from '../src/client/audio.js';
import type { S, creaturePos } from '../src/client/state.js';
import type { NET, HOST } from '../src/client/net.js';
import type { SP } from '../src/species.js';
import type { addCreature } from '../src/sim/creatures.js';
import type { schoolAt } from '../src/sim/spawn.js';
import type { Game } from '../src/sim/types.js';

declare global {
  var __trace: number[][] | undefined;   // e2e 記每一刻位置用的
  var __dtg: {
    holeNow: typeof import('../src/client/body.js').holeNow; dpvMusicOn: typeof dpvMusicOn; creaturePos: typeof creaturePos; S: typeof S; NET: typeof NET; SP: typeof SP; addCreature: typeof addCreature; schoolAt: typeof schoolAt; rules: typeof import('../src/rules.js'); view: typeof import('../src/client/view.js').view; SPECIES: typeof import('../src/species.js').SPECIES;
    HOST: Omit<typeof HOST, 'g'> & { g: Game };   // 沒開局時其實是 null；測試幾乎都在開局後才讀，寫成一定有，不用每一處都加 !
  };
}
