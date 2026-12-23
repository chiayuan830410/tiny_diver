import { $, store } from "./dom.js?v=1.0.236";
const SND = { on: store("dtg-snd") !== "0", ctx: null, master: null, boat: null };
const soundOn = () => SND.on;
function unlockAudio() {
  if (!SND.ctx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    try {
      SND.ctx = new C();
      SND.master = SND.ctx.createGain();
      SND.master.gain.value = SND.on ? 0.6 : 0;
      SND.master.connect(SND.ctx.destination);
    } catch (e) {
      return null;
    }
  }
  if (SND.ctx.state === "suspended") SND.ctx.resume().catch(() => {
  });
  return SND.ctx;
}
function tone(freq, dur, type = "sine", vol = 0.2, slideTo, delay = 0) {
  const a = SND.ctx;
  if (!a || !SND.on || !SND.master) return;
  const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(1e-4, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
  o.connect(g);
  g.connect(SND.master);
  o.start(t);
  o.stop(t + dur + 0.03);
}
const sfx = {
  bubbles() {
    const n = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) tone(350 + Math.random() * 500, 0.1, "sine", 0.07, 1100 + Math.random() * 600, i * 0.09 + Math.random() * 0.03);
  },
  // 吐氣的泡泡
  bell() {
    for (let i = 0; i < 4; i++) {
      tone(1975, 0.45, "triangle", 0.22, null, i * 0.2);
      tone(3950, 0.25, "sine", 0.07, null, i * 0.2);
    }
  },
  // 教練集合的鈴鐺
  count() {
    tone(660, 0.16, "square", 0.1);
  },
  // 開局倒數 3、2、1
  go() {
    tone(1320, 0.4, "square", 0.1);
  },
  // 倒數完，開始
  coin(big) {
    tone(880, 0.08, "square", 0.1);
    tone(1320, 0.16, "square", 0.1, null, 0.08);
    if (big) tone(1760, 0.22, "square", 0.1, null, 0.18);
  },
  // 摸到
  caught() {
    tone(240, 0.4, "sawtooth", 0.18, 90);
  },
  // 被教練抓到
  hurt() {
    tone(520, 0.08, "square", 0.14, 200);
    tone(180, 0.2, "square", 0.12, 120, 0.08);
  },
  // 被咬、被刺
  fine() {
    tone(330, 0.12, "square", 0.1);
    tone(247, 0.2, "square", 0.1, null, 0.12);
  },
  // 沒跟上被罰
  smb() {
    tone(160, 0.5, "sawtooth", 0.05, 320);
    tone(300, 1.3, "sine", 0.12, 1300, 0.85);
  },
  // 浮力袋充氣、飛上去
  dpv() {
    tone(180, 0.9, "sawtooth", 0.1, 520);
    tone(660, 0.12, "square", 0.1, null, 0.1);
    tone(990, 0.2, "square", 0.1, null, 0.22);
  },
  // 拿到水推
  horn() {
    tone(196, 0.7, "sawtooth", 0.14);
    tone(247, 0.7, "sawtooth", 0.1);
  },
  // 船到了
  splash() {
    for (let i = 0; i < 5; i++) tone(900 - i * 120 + Math.random() * 200, 0.12, "triangle", 0.08, 200, i * 0.03);
  }
  // 入水
};
const N = (semi) => 261.63 * Math.pow(2, semi / 12);
const LEAD = [12, 16, 19, 24, 19, 16, 19, 24, 17, 21, 24, 29, 24, 21, 24, 29, 19, 23, 26, 31, 26, 23, 26, 31, 24, 28, 31, 36, 31, 28, 33, 36];
const BASS = [0, 0, 12, 0, 0, 12, 0, 12, 5, 5, 17, 5, 5, 17, 5, 17, 7, 7, 19, 7, 7, 19, 7, 19, 0, 0, 12, 0, 7, 7, 11, 11];
const STEP = 60 / 200 / 4 * 2;
const MUSIC = { timer: 0, next: 0, i: 0 };
const dpvMusicOn = () => MUSIC.timer !== 0;
function startDpvMusic() {
  const a = SND.ctx;
  if (!a || MUSIC.timer) return;
  MUSIC.next = a.currentTime + 0.05;
  MUSIC.i = 0;
  const pump = () => {
    while (MUSIC.next < a.currentTime + 0.25) {
      const k = MUSIC.i++ % LEAD.length, d = MUSIC.next - a.currentTime;
      tone(N(LEAD[k]), STEP * 0.9, "square", 0.07, null, d);
      if (k % 2 === 0) tone(N(BASS[k] - 12), STEP * 1.8, "triangle", 0.16, null, d);
      MUSIC.next += STEP;
    }
  };
  pump();
  MUSIC.timer = window.setInterval(pump, 80);
}
function stopDpvMusic() {
  if (MUSIC.timer) {
    clearInterval(MUSIC.timer);
    MUSIC.timer = 0;
  }
}
function startBoat() {
  const a = SND.ctx;
  if (!a || SND.boat || !SND.master) return;
  const o = a.createOscillator(), o2 = a.createOscillator(), f = a.createBiquadFilter(), g = a.createGain(), lfo = a.createOscillator(), lg = a.createGain();
  o.type = "sawtooth";
  o.frequency.value = 52;
  o2.type = "square";
  o2.frequency.value = 78;
  f.type = "lowpass";
  f.frequency.value = 320;
  g.gain.value = 1e-4;
  lfo.frequency.value = 11;
  lg.gain.value = 6;
  lfo.connect(lg);
  lg.connect(o.frequency);
  o.connect(f);
  o2.connect(f);
  f.connect(g);
  g.connect(SND.master);
  o.start();
  o2.start();
  lfo.start();
  SND.boat = { o, o2, lfo, g };
}
function boatVolume(v) {
  if (SND.boat && SND.ctx) SND.boat.g.gain.setTargetAtTime(Math.max(1e-4, v), SND.ctx.currentTime, 0.2);
}
function stopBoat() {
  const b = SND.boat, a = SND.ctx;
  if (!b || !a) return;
  SND.boat = null;
  try {
    b.g.gain.setTargetAtTime(1e-4, a.currentTime, 0.15);
    for (const n of [b.o, b.o2, b.lfo]) n.stop(a.currentTime + 0.6);
  } catch (e) {
  }
}
const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/>';
function setSound(on) {
  SND.on = on;
  store("dtg-snd", on ? "1" : "0");
  if (on) unlockAudio();
  if (SND.master) SND.master.gain.value = on ? 0.6 : 0;
  $("btnSnd").dataset.on = on ? "1" : "0";
  $("btnSndMenu").textContent = on ? "\u97F3\u6548\uFF1A\u958B" : "\u97F3\u6548\uFF1A\u95DC";
  $("btnSnd").innerHTML = ICON + (on ? '<path d="M15.5 9a4.2 4.2 0 0 1 0 6"/><path d="M18.2 6.3a8 8 0 0 1 0 11.4"/>' : '<path d="M16 9.5l5 5M21 9.5l-5 5"/>') + "</svg>";
}
export {
  boatVolume,
  dpvMusicOn,
  setSound,
  sfx,
  soundOn,
  startBoat,
  startDpvMusic,
  stopBoat,
  stopDpvMusic,
  unlockAudio
};
//# sourceMappingURL=audio.js.map
