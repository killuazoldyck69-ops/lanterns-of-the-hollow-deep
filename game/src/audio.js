// Tiny synthesized sound effects with WebAudio — no audio files needed.
// Layered oscillators + filtered noise through one master gain, so mute and
// volume apply to every effect. Preferences persist (best-effort) locally.
let ctx = null;
let master = null;
let noiseBuffer = null;

const store = {
  get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch { /* private mode */ } },
};
let muted = store.get('lanterns-muted') === '1';
const savedVolume = store.get('lanterns-volume');
let volume = savedVolume == null ? 0.8 : Math.min(1, Math.max(0, Number(savedVolume) || 0));

export function setMuted(value) {
  muted = !!value;
  store.set('lanterns-muted', muted ? '1' : '0');
  ensure(); applyGain();
  if (!muted) sfx.click();
}
export function isMuted() { return muted; }
export function toggleMuted() { setMuted(!muted); return muted; }
export function getVolume() { return volume; }
export function setVolume(value) {
  volume = Math.min(1, Math.max(0, Number(value) || 0));
  if (volume > 0 && muted) { muted = false; store.set('lanterns-muted', '0'); }
  store.set('lanterns-volume', String(volume));
  ensure(); applyGain();
  return volume;
}

function ensure() {
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : volume;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -18; comp.ratio.value = 6;
      master.connect(comp).connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch { return null; /* sound is decoration; never break the game for it */ }
}

function applyGain() {
  if (master && ctx) master.gain.setTargetAtTime(muted ? 0 : volume, ctx.currentTime, 0.02);
}

const vary = (freq) => freq * (1 + (Math.random() - 0.5) * 0.03);

function tone(freq, dur, type = 'sine', gain = 0.1, delay = 0, slideTo = null) {
  const ac = ensure(); if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(vary(freq), t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(gain, t + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(master);
  osc.start(t); osc.stop(t + dur + 0.05);
}

function noise(dur, gain = 0.05, delay = 0, filterFreq = 1200, type = 'bandpass') {
  const ac = ensure(); if (!ac) return;
  if (!noiseBuffer) {
    noiseBuffer = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  const t = ac.currentTime + delay;
  const src = ac.createBufferSource(); src.buffer = noiseBuffer; src.loop = true;
  const filter = ac.createBiquadFilter(); filter.type = type; filter.frequency.value = filterFreq; filter.Q.value = 0.8;
  const g = ac.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(g).connect(master);
  src.start(t); src.stop(t + dur + 0.05);
}

export const sfx = {
  playCard() { noise(0.14, 0.03, 0, 1000); tone(520, 0.12, 'triangle', 0.09, 0, 780); tone(1040, 0.12, 'sine', 0.03, 0.05); },
  hit() { noise(0.15, 0.07, 0, 650, 'lowpass'); tone(160, 0.16, 'sawtooth', 0.11, 0, 70); tone(90, 0.2, 'triangle', 0.09, 0.02, 55); },
  block() { tone(240, 0.14, 'square', 0.06, 0, 180); tone(480, 0.12, 'triangle', 0.045, 0.02, 360); noise(0.08, 0.025, 0, 1900); },
  shield() { tone(330, 0.18, 'triangle', 0.06, 0, 495); tone(660, 0.2, 'sine', 0.04, 0.06); },
  burn() { noise(0.28, 0.055, 0, 900); tone(320, 0.25, 'sawtooth', 0.045, 0, 90); },
  heal() { [523, 659, 784].forEach((f, i) => tone(f, 0.22, 'sine', 0.07, i * 0.1)); },
  coin() { tone(988, 0.09, 'square', 0.05); tone(1319, 0.18, 'square', 0.05, 0.08); tone(1976, 0.14, 'sine', 0.03, 0.14); },
  death() { tone(300, 0.5, 'triangle', 0.11, 0, 60); noise(0.45, 0.04, 0, 420, 'lowpass'); },
  win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.3, 'triangle', 0.09, i * 0.12)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.45, 'triangle', 0.08, i * 0.16)); },
  turn() { tone(392, 0.12, 'sine', 0.06); tone(587, 0.16, 'sine', 0.05, 0.08); },
  click() { tone(700, 0.06, 'sine', 0.035); },
  press() { tone(440, 0.05, 'triangle', 0.02, 0, 360); },
  select() { tone(620, 0.09, 'triangle', 0.05, 0, 880); },
  deselect() { tone(760, 0.09, 'triangle', 0.04, 0, 500); },
  invalid() { tone(185, 0.14, 'square', 0.04); tone(147, 0.18, 'square', 0.04, 0.09); },
  power() { tone(262, 0.35, 'triangle', 0.07, 0, 523); tone(784, 0.35, 'sine', 0.045, 0.12); noise(0.3, 0.02, 0, 2800, 'highpass'); },
  reward() { [784, 988, 1175].forEach((f, i) => tone(f, 0.22, 'triangle', 0.06, i * 0.09)); },
  step() { noise(0.1, 0.035, 0, 380, 'lowpass'); tone(196, 0.12, 'sine', 0.04, 0.02, 147); },
};
