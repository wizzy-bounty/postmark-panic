// Tiny WebAudio synth: stamp thumps, paper swishes, bicycle bell. No assets.
let ctx = null, muted = false;
export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0) {
  if (muted) return;
  const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), a.currentTime + dur);
  g.gain.setValueAtTime(gain, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + dur);
  o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + dur);
}
export const sfx = {
  play: () => tone(520, 0.09, 'triangle', 0.1, 240),
  hit: () => tone(140, 0.16, 'square', 0.12, -70),
  block: () => tone(300, 0.1, 'sine', 0.1, -60),
  bell: () => { tone(1568, 0.35, 'sine', 0.08); setTimeout(() => tone(2093, 0.3, 'sine', 0.06), 90); },
  coin: () => { tone(988, 0.08, 'square', 0.05); setTimeout(() => tone(1319, 0.14, 'square', 0.05), 70); },
  hurt: () => tone(220, 0.2, 'sawtooth', 0.09, -110),
  win: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.1), i * 110)),
};
