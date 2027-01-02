// 第一次下水的三步教學：游、摸、躲教練的視線（規格第 2 節「第一次下水教學」）。潛水照常進行，不會停下來等。
import { LESSON, PXM } from '../rules.js';
import { PH } from '../sim/types.js';
import { coachDist } from '../sim/coach.js';
import { $, store } from './dom.js';
import { S } from './state.js';
import { getInput, isTouch } from './input.js';
import { loadDex } from './ui.js';

const caps = (keys: string): string => [...keys].map(k => `<kbd>${k}</kbd>`).join('');
/** 每一步的標題、電腦怎麼做、手機怎麼做 */
const STEPS: readonly (readonly [string, string, string])[] = [
  ['跟著黃色的教練游', `按 ${caps('WASD')} 或 ${caps('↑↓←→')} 游泳，先往下游`, '手指按住左邊，往想去的方向拖'],
  ['靠近魚，伸手摸', '按住 <kbd>空白鍵</kbd> 再放開，按越久手伸越長', '按住右邊的手再放開，按越久手伸越長'],
  ['別在教練的視線裡摸', '變紅色是他回頭了，這時摸會被抓', '變紅色是他回頭了，這時摸會被抓'],
];
const box = $('lesson');
/** step：現在第幾步，-1 是沒在教；swam：自己游了幾秒；since：這一步顯示了幾秒；score、caught：這一步開始時的分數、上次被抓的時間 */
const L = { step: -1, swam: 0, since: 0, score: 0, caught: 0, shown: '' };

/** 每一局開始時呼叫：這台裝置沒教過、圖鑑也是空的（沒摸過東西）才教 */
export function startLesson(): void { L.step = store('dtg-taught') || loadDex().size ? -1 : 0; L.swam = L.since = 0; draw(false); }
/** 學完、跳過、或這一局的海底階段結束：這台裝置以後不再出現 */
function finish(): void { L.step = -1; store('dtg-taught', '1'); draw(false); }
$('lessonSkip').onclick = finish;

function next(): void {
  if (++L.step >= STEPS.length) { finish(); return; }
  L.since = 0; L.score = S.divers.get(S.myId)?.score ?? 0; L.caught = S.caughtAt;
}
/** 畫現在這一步；on：現在能不能顯示 */
function draw(on: boolean, moving = false): void {
  box.classList.toggle('hidden', !on);
  $('lessonJoy').classList.toggle('hidden', !(on && isTouch && L.step === 0 && !moving));   // 手指一按，真的搖桿就出現在手指下面
  $('btnTouch').classList.toggle('teach', on && L.step === 1);
  const now = on ? L.step + (isTouch ? 't' : 'k') : ''; if (!on || now === L.shown) return;
  L.shown = now; const [title, keys, touch] = STEPS[L.step];
  $('lessonTitle').textContent = title; $('lessonHow').innerHTML = isTouch ? touch : keys;
  [...$('lessonDots').children].forEach((d, i) => d.classList.toggle('on', i <= L.step));
}
/** 每一格呼叫。dt：過了幾秒 */
export function updateLesson(dt: number): void {
  if (L.step < 0) return;
  if (S.ph > PH.BOTTOM) { finish(); return; }
  const me = S.divers.get(S.myId);
  // 還在入水、僵住、被拖著、面鏡進水、集合：那時候有別的事要他做，先收起來
  if (!me || me.state !== 0 || me.late || S.fog || S.gw > 0 || S.ga > 0) { draw(false); return; }
  const { dx, dy } = getInput(), moving = !!(dx || dy);
  L.since += dt; if (moving) L.swam += dt;
  const far = coachDist({ x: S.coach.rx, y: S.coach.ry }, { x: me.rx, y: me.ry }) / PXM;
  if (L.step === 0 ? L.swam >= LESSON.swim && far <= LESSON.near : L.step === 1 ? me.score > L.score || S.caughtAt > L.caught : L.since >= LESSON.read) next();
  if (L.step >= 0) draw(true, moving);
}
