// Synthesised sound: pentatonic find-chimes that climb with your streak,
// a soft thud for mistakes, hint shimmer, clear fanfare and a quiet pad.
// No audio files; everything is oscillators, started on the first gesture.

let context = null;
let masterGain = null;
let ambientNodes = null;
export let muted = false;

function ensureContext() {
  if (context) {
    if (context.state === 'suspended') context.resume();
    return context;
  }
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return null;
  context = new AudioCtor();
  masterGain = context.createGain();
  masterGain.gain.value = muted ? 0 : 0.5;
  masterGain.connect(context.destination);
  return context;
}

export function unlockAudio() {
  if (ensureContext()) startAmbientPad();
}

export function toggleMute() {
  muted = !muted;
  if (masterGain) masterGain.gain.value = muted ? 0 : 0.5;
  return muted;
}

function tone(frequency, { type = 'sine', seconds = 0.35, volume = 0.22, delay = 0, slideTo = null } = {}) {
  const ctx = ensureContext();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, start + seconds);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  oscillator.connect(gain).connect(masterGain);
  oscillator.start(start);
  oscillator.stop(start + seconds + 0.05);
}

// C major pentatonic ladder; each streak step rings one rung higher.
const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760];

export function playFindChime(streak) {
  const rung = PENTATONIC[Math.min(streak, PENTATONIC.length - 1)];
  tone(rung, { type: 'triangle', seconds: 0.5, volume: 0.26 });
  tone(rung * 2, { type: 'sine', seconds: 0.34, volume: 0.1, delay: 0.03 });
  if (streak >= 3) tone(rung * 1.5, { type: 'sine', seconds: 0.4, volume: 0.12, delay: 0.07 });
}

export function playMistakeThud() {
  tone(140, { type: 'sine', seconds: 0.28, volume: 0.3, slideTo: 72 });
  tone(95, { type: 'triangle', seconds: 0.22, volume: 0.18, delay: 0.02 });
}

export function playHintShimmer() {
  [1318.51, 1567.98, 2093].forEach((frequency, i) => {
    tone(frequency, { type: 'sine', seconds: 0.45, volume: 0.1, delay: i * 0.09 });
  });
}

export function playButtonClick() {
  tone(740, { type: 'triangle', seconds: 0.09, volume: 0.12 });
}

export function playClearFanfare() {
  [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((frequency, i) => {
    tone(frequency, { type: 'triangle', seconds: 0.65, volume: 0.22, delay: i * 0.13 });
  });
  tone(1567.98, { type: 'sine', seconds: 1.1, volume: 0.16, delay: 0.68 });
}

export function playFailTone() {
  [392, 329.63, 261.63].forEach((frequency, i) => {
    tone(frequency, { type: 'triangle', seconds: 0.5, volume: 0.18, delay: i * 0.18 });
  });
}

function startAmbientPad() {
  if (!context || ambientNodes) return;
  const gain = context.createGain();
  gain.gain.value = 0.035;
  gain.connect(masterGain);
  const oscillators = [196, 246.94, 293.66].map((frequency) => {
    const oscillator = context.createOscillator();
    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    oscillator.connect(gain);
    oscillator.start();
    return oscillator;
  });
  const lfo = context.createOscillator();
  const lfoGain = context.createGain();
  lfo.frequency.value = 0.07;
  lfoGain.gain.value = 0.016;
  lfo.connect(lfoGain).connect(gain.gain);
  lfo.start();
  ambientNodes = { gain, oscillators, lfo };
}
