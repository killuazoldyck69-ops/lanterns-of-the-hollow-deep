// Tiny synthesized sound effects with WebAudio — no audio files needed.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    const now = ctx.currentTime;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
    amp.gain.setValueAtTime(gain, now);
    amp.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(now); osc.stop(now + dur);
  } catch { /* sound is decoration; never break the game for it */ }
}

export const sfx = {
  playCard: () => tone(520, 0.12, 'triangle', 0.10, 780),
  hit: () => tone(160, 0.16, 'sawtooth', 0.13, 70),
  block: () => tone(240, 0.14, 'square', 0.07, 180),
  burn: () => tone(320, 0.25, 'sawtooth', 0.06, 90),
  heal: () => { tone(523, 0.16, 'sine', 0.10); setTimeout(() => tone(784, 0.22, 'sine', 0.10), 110); },
  coin: () => { tone(988, 0.09, 'square', 0.06); setTimeout(() => tone(1319, 0.16, 'square', 0.06), 80); },
  death: () => tone(300, 0.5, 'triangle', 0.12, 60),
  win: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.24, 'triangle', 0.11), i * 130)),
  turn: () => tone(392, 0.10, 'sine', 0.07),
};
