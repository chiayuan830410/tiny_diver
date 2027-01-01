// 安全停留時的教練方位指引：教練不在畫面裡，就在畫面邊緣畫他的頭像和箭頭（規格第 2 節「教練方位指引」）。
import { COACH_GUIDE } from '../rules.js';
import { clamp } from '../util.js';
import { PH } from '../sim/types.js';
import { $ } from './dom.js';
import { S } from './state.js';
import { COACH } from './sprites.js';
import { view } from './view.js';

const box = $('guide'), arrow = $('guideArrow'), dist = $('guideDist');
{
  const { x, y, size } = COACH_GUIDE.head, face = $<HTMLCanvasElement>('guideFace');
  face.width = face.height = size; face.getContext('2d')!.drawImage(COACH.swim[0].r, -x, -y);
}

/** 每一格畫完之後呼叫：跟著教練移動，更新得跟畫面一樣勤才不會一跳一跳 */
export function updateGuide(): void {
  const x = (S.coach.rx - view.camX) * view.scale, y = (S.coach.ry - view.camY) * view.scale, W = view.W * view.scale, H = view.H * view.scale;
  const on = S.ph === PH.STOP && !S.fog && S.divers.has(S.myId) && (x < 0 || x > W || y < 0 || y > H);
  box.classList.toggle('hidden', !on); if (!on) return;
  dist.textContent = $('dist').textContent!.replace('離', '');
  // 避開上面的資訊和提示、下面的「摸」鍵和潛水電腦錶：直放、橫放、有沒有排名都不一樣高，所以量現在實際的位置
  const rects = (ids: string[]): DOMRect[] => ids.map(id => $(id).getBoundingClientRect()).filter(r => r.height > 0);
  const gap = COACH_GUIDE.gap, hw = box.offsetWidth / 2 + gap, hh = box.offsetHeight / 2 + gap;
  const top = Math.max(0, ...rects(['bar', 'scores', 'air', 'banner']).map(r => r.bottom)) + hh, bottom = Math.min(H, ...rects(['btnTouch', 'dc']).map(r => r.top)) - hh;
  const px = clamp(x, hw, W - hw), py = clamp(y, top, Math.max(top, bottom));
  box.style.transform = `translate(${px.toFixed(1)}px,${py.toFixed(1)}px) translate(-50%,-50%)`;
  arrow.style.transform = `rotate(${Math.atan2(y - py, x - px).toFixed(3)}rad)`;
}
