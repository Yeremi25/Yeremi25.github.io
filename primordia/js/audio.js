// Efectos de sonido generados con Web Audio (no necesita archivos).
let ctx = null, master = null, noiseBuf = null;

export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.35;
    master.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  } catch (e) { ctx = null; }
}

function tone(f0, f1, dur, type = 'sine', vol = 0.3, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function noise(dur, vol = 0.3, freq = 1000, q = 1, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  src.connect(f).connect(g).connect(master);
  src.start(t);
  src.stop(t + dur + 0.02);
}

export const sfx = {
  bite() { noise(0.07, 0.22, 2600, 2); tone(320, 130, 0.08, 'square', 0.06); },
  hit() { noise(0.1, 0.35, 900, 1); tone(190, 60, 0.12, 'triangle', 0.25); },
  crit() { noise(0.12, 0.4, 1400, 1); tone(500, 120, 0.15, 'square', 0.12); },
  kill() { noise(0.25, 0.35, 500, 0.7); tone(260, 40, 0.3, 'sawtooth', 0.12); },
  dash() { noise(0.18, 0.2, 1800, 0.6); tone(450, 900, 0.12, 'sine', 0.05); },
  pickup() { tone(780 + Math.random() * 200, 1300, 0.06, 'sine', 0.07); },
  hurt() { tone(240, 80, 0.25, 'sawtooth', 0.18); noise(0.15, 0.35, 600, 1); },
  shoot() { tone(420, 180, 0.15, 'square', 0.05); },
  stomp() { tone(95, 35, 0.35, 'sine', 0.5); noise(0.25, 0.4, 300, 0.8); },
  card() { tone(700, 1000, 0.08, 'triangle', 0.12); },
  evolve() { [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, f * 1.01, 0.35, 'triangle', 0.14, i * 0.07)); noise(0.6, 0.12, 3000, 0.5); },
  levelUp() { [523, 659, 784].forEach((f, i) => tone(f, f, 0.18, 'sine', 0.12, i * 0.06)); },
  portal() { [262, 330, 392, 523].forEach((f, i) => tone(f, f * 1.5, 0.5, 'sine', 0.1, i * 0.1)); },
  die() { tone(300, 40, 1.2, 'sawtooth', 0.2); noise(0.8, 0.3, 400, 0.5); },
};
