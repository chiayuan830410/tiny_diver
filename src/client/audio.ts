// 音效：全部用 Web Audio 合成，不需要音檔。
import { $, store } from './dom.js';

interface Boat { o: OscillatorNode; o2: OscillatorNode; lfo: OscillatorNode; g: GainNode }
const SND = { on: store('dtg-snd') !== '0', ctx: null as AudioContext | null, master: null as GainNode | null, boat: null as Boat | null };
export const soundOn = () => SND.on;

/** 要在使用者按下按鈕時呼叫，瀏覽器才允許出聲 */
export function unlockAudio(): AudioContext | null {
  if (!SND.ctx) {
    const C: typeof AudioContext | undefined = (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!C) return null;
    try { SND.ctx = new C(); SND.master = SND.ctx.createGain(); SND.master.gain.value = SND.on ? 0.6 : 0; SND.master.connect(SND.ctx.destination); } catch (e) { return null; }
  }
  if (SND.ctx.state === 'suspended') SND.ctx.resume().catch(() => {});
  return SND.ctx;
}
function tone(freq: number, dur: number, type: OscillatorType = 'sine', vol = 0.2, slideTo?: number | null, delay = 0): void {
  const a = SND.ctx;
  if (!a || !SND.on || !SND.master) return;
  const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(SND.master); o.start(t); o.stop(t + dur + 0.03);
}
export const sfx = {
  bubbles() { const n = 3 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) tone(350 + Math.random() * 500, 0.1, 'sine', 0.07, 1100 + Math.random() * 600, i * 0.09 + Math.random() * 0.03); },   // 吐氣的泡泡
  bell() { for (let i = 0; i < 4; i++) { tone(1975, 0.45, 'triangle', 0.22, null, i * 0.2); tone(3950, 0.25, 'sine', 0.07, null, i * 0.2); } },   // 教練集合的鈴鐺
  count() { tone(660, 0.16, 'square', 0.1); },                                                           // 開局倒數 3、2、1
  go() { tone(1320, 0.4, 'square', 0.1); },                                                              // 倒數完，開始
  coin(big: boolean) { tone(880, 0.08, 'square', 0.1); tone(1320, 0.16, 'square', 0.1, null, 0.08); if (big) tone(1760, 0.22, 'square', 0.1, null, 0.18); },   // 摸到
  caught() { tone(240, 0.4, 'sawtooth', 0.18, 90); },                                                    // 被教練抓到
  hurt() { tone(520, 0.08, 'square', 0.14, 200); tone(180, 0.2, 'square', 0.12, 120, 0.08); },           // 被咬、被刺
  fine() { tone(330, 0.12, 'square', 0.1); tone(247, 0.2, 'square', 0.1, null, 0.12); },                 // 沒跟上被罰
  smb() { tone(160, 0.5, 'sawtooth', 0.05, 320); tone(300, 1.3, 'sine', 0.12, 1300, 0.85); },            // 浮力袋充氣、飛上去
  dpv() { tone(180, 0.9, 'sawtooth', 0.1, 520); tone(660, 0.12, 'square', 0.1, null, 0.1); tone(990, 0.2, 'square', 0.1, null, 0.22); },   // 拿到水推
  horn() { tone(196, 0.7, 'sawtooth', 0.14); tone(247, 0.7, 'sawtooth', 0.1); },                         // 船到了
  splash() { for (let i = 0; i < 5; i++) tone(900 - i * 120 + Math.random() * 200, 0.12, 'triangle', 0.08, 200, i * 0.03); },   // 入水
};
/* ---------- 水推音樂：自己寫的一段快節奏 8-bit 循環 ---------- */
const N = (semi: number) => 261.63 * Math.pow(2, semi / 12);   // 從中央 C 算起的半音數 → 頻率
// 兩小節、每小節 16 個十六分音符。和弦 C → F → G → C，主旋律是上下跑的分解和弦，最後一拍往上衝
const LEAD = [12, 16, 19, 24, 19, 16, 19, 24, 17, 21, 24, 29, 24, 21, 24, 29, 19, 23, 26, 31, 26, 23, 26, 31, 24, 28, 31, 36, 31, 28, 33, 36];
const BASS = [0, 0, 12, 0, 0, 12, 0, 12, 5, 5, 17, 5, 5, 17, 5, 17, 7, 7, 19, 7, 7, 19, 7, 19, 0, 0, 12, 0, 7, 7, 11, 11];
const STEP = 60 / 200 / 4 * 2;   // 一個音多長（秒）：每分鐘 200 拍、每拍兩個音
const MUSIC = { timer: 0, next: 0, i: 0 };
export const dpvMusicOn = () => MUSIC.timer !== 0;
export function startDpvMusic(): void {
  const a = SND.ctx;
  if (!a || MUSIC.timer) return;
  MUSIC.next = a.currentTime + 0.05; MUSIC.i = 0;
  const pump = () => {   // 每 80ms 把接下來 0.25 秒的音排進去，節拍才準
    while (MUSIC.next < a.currentTime + 0.25) {
      const k = MUSIC.i++ % LEAD.length, d = MUSIC.next - a.currentTime;
      tone(N(LEAD[k]), STEP * 0.9, 'square', 0.07, null, d);
      if (k % 2 === 0) tone(N(BASS[k] - 12), STEP * 1.8, 'triangle', 0.16, null, d);
      MUSIC.next += STEP;
    }
  };
  pump(); MUSIC.timer = window.setInterval(pump, 80);
}
export function stopDpvMusic(): void { if (MUSIC.timer) { clearInterval(MUSIC.timer); MUSIC.timer = 0; } }

/** 船的引擎聲：越靠近越大聲 */
export function startBoat(): void {
  const a = SND.ctx;
  if (!a || SND.boat || !SND.master) return;
  const o = a.createOscillator(), o2 = a.createOscillator(), f = a.createBiquadFilter(), g = a.createGain(), lfo = a.createOscillator(), lg = a.createGain();
  o.type = 'sawtooth'; o.frequency.value = 52; o2.type = 'square'; o2.frequency.value = 78; f.type = 'lowpass'; f.frequency.value = 320; g.gain.value = 0.0001;
  lfo.frequency.value = 11; lg.gain.value = 6; lfo.connect(lg); lg.connect(o.frequency);
  o.connect(f); o2.connect(f); f.connect(g); g.connect(SND.master); o.start(); o2.start(); lfo.start();
  SND.boat = { o, o2, lfo, g };
}
export function boatVolume(v: number): void { if (SND.boat && SND.ctx) SND.boat.g.gain.setTargetAtTime(Math.max(0.0001, v), SND.ctx.currentTime, 0.2); }
export function stopBoat(): void {
  const b = SND.boat, a = SND.ctx;
  if (!b || !a) return;
  SND.boat = null;
  try { b.g.gain.setTargetAtTime(0.0001, a.currentTime, 0.15); for (const n of [b.o, b.o2, b.lfo]) n.stop(a.currentTime + 0.6); } catch (e) { /* 已經停了 */ }
}
const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/>';
export function setSound(on: boolean): void {
  SND.on = on; store('dtg-snd', on ? '1' : '0');
  if (on) unlockAudio();
  if (SND.master) SND.master.gain.value = on ? 0.6 : 0;
  $('btnSnd').dataset.on = on ? '1' : '0';
  $('btnSndMenu').textContent = on ? '音效：開' : '音效：關';
  $('btnSnd').innerHTML = ICON + (on ? '<path d="M15.5 9a4.2 4.2 0 0 1 0 6"/><path d="M18.2 6.3a8 8 0 0 1 0 11.4"/>' : '<path d="M16 9.5l5 5M21 9.5l-5 5"/>') + '</svg>';
}
