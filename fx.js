// Small sounds and buzzes. Sounds are made on the fly (no audio files).
// Phones only allow sound after a tap, so the audio starts on the first touch.
// Vibration works on Android browsers; iPhone browsers don't allow it (the native app will).
let ctx = null;
let on = localStorage.getItem('sound') !== 'off';

export const soundOn = () => on;
export function setSound(v) { on = v; localStorage.setItem('sound', v ? 'on' : 'off'); }

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
addEventListener('pointerdown', () => { if (on) audio(); }, { passive: true });

function tone(freq, start, len, { type = 'sine', gain = 0.12, slide = 0 } = {}) {
  const a = audio(); if (!a) return;
  const t = a.currentTime + start;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t + len);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(a.destination);
  o.start(t); o.stop(t + len + 0.05);
}
function noise(start, len, { gain = 0.08, freq = 2000, q = 0.8, sweep = 1 } = {}) {
  const a = audio(); if (!a) return;
  const t = a.currentTime + start;
  const buf = a.createBuffer(1, Math.ceil(a.sampleRate * len), a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = a.createBufferSource(); src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q;
  f.frequency.setValueAtTime(freq, t);
  if (sweep !== 1) f.frequency.exponentialRampToValueAtTime(freq * sweep, t + len);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  src.connect(f).connect(g).connect(a.destination);
  src.start(t); src.stop(t + len);
}
const buzz = (p) => { try { navigator.vibrate?.(p); } catch (e) { /* not allowed */ } };

// Notes for each rarity: brighter and longer the rarer the card.
const CHORDS = {
  common: [659, 988],
  uncommon: [587, 880, 1175],
  rare: [523, 784, 1047, 1319],
  legendary: [523, 659, 784, 1047, 1319, 1568]
};

export const fx = {
  shutter() { if (on) { noise(0, 0.05, { gain: 0.18, freq: 3500 }); noise(0.06, 0.07, { gain: 0.12, freq: 2200 }); } buzz(12); },
  develop() { if (on) noise(0, 1.2, { gain: 0.035, freq: 600, sweep: 5, q: 1.2 }); },
  frame(tier) { if (on) tone(tier === 'common' ? 330 : 262, 0, 0.5, { type: 'triangle', gain: 0.09, slide: 1.5 }); buzz(18); },
  burst(tier) {
    const notes = CHORDS[tier] || CHORDS.common;
    if (on) notes.forEach((n, i) => tone(n, i * 0.07, 0.9 - i * 0.05, { gain: 0.07 }));
    buzz({ common: [20], uncommon: [20, 60, 20], rare: [25, 50, 25, 50, 40], legendary: [30, 40, 30, 40, 30, 40, 80] }[tier] || [20]);
  },
  flip() { if (on) noise(0, 0.16, { gain: 0.06, freq: 1200, sweep: 2.5, q: 0.6 }); buzz(8); },
  pop() { if (on) tone(880, 0, 0.12, { gain: 0.08, slide: 1.3 }); buzz(10); },
  chime() { if (on) [784, 1175].forEach((n, i) => tone(n, i * 0.09, 0.7, { gain: 0.06 })); buzz([15, 40, 15]); },
  tap() { if (on) noise(0, 0.03, { gain: 0.05, freq: 4000 }); }
};
