// audio.js — every sound in DOUBLETAKE is synthesised with WebAudio: no
// audio files, no network. A find chime climbs a pentatonic ladder with the
// streak, mistakes thud, hints shimmer, and clearing a scene plays a small
// fanfare over a soft ambient pad that follows the scene's mood.

/** Pentatonic ladder the find chime climbs as the streak grows. */
const LADDER = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

/** Ambient pad root notes per scene (harbor dawn to undersea deep). */
const PAD_ROOTS = [196.0, 220.0, 174.61, 261.63, 164.81, 146.83];

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.padNodes = null;
    this.enabled = true;
  }

  /** Create/resume the context; must be called from a user gesture. */
  unlock() {
    if (!this.ctx) {
      const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return true;
  }

  setEnabled(on) {
    this.enabled = on;
    if (this.master) this.master.gain.value = on ? 0.5 : 0;
    if (!on) this.stopPad();
  }

  /** One oscillator note with a soft attack/decay envelope. */
  note(freq, { type = 'sine', at = 0, dur = 0.35, gain = 0.22, slideTo = null } = {}) {
    if (!this.ctx || !this.enabled) return;
    const t0 = this.ctx.currentTime + at;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    env.gain.setValueAtTime(0, t0);
    env.gain.linearRampToValueAtTime(gain, t0 + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(env).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  /** Filtered noise burst (mistake thud body, paper-ish UI ticks). */
  noise({ at = 0, dur = 0.18, gain = 0.16, freq = 320 } = {}) {
    if (!this.ctx || !this.enabled) return;
    const t0 = this.ctx.currentTime + at;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = freq;
    const env = this.ctx.createGain();
    env.gain.setValueAtTime(gain, t0);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(env).connect(this.master);
    src.start(t0);
  }

  /** Find chime: higher rung for longer streaks, plus a sparkle octave. */
  find(streak = 1) {
    const rung = LADDER[Math.min(LADDER.length - 1, Math.max(0, streak - 1))];
    this.note(rung, { type: 'triangle', dur: 0.42, gain: 0.26 });
    this.note(rung * 2, { type: 'sine', at: 0.05, dur: 0.3, gain: 0.1 });
    this.note(rung * 1.5, { type: 'sine', at: 0.09, dur: 0.34, gain: 0.12 });
  }

  /** Wrong click: low thud with a dull buzz. */
  mistake() {
    this.noise({ dur: 0.2, gain: 0.2, freq: 240 });
    this.note(130, { type: 'square', dur: 0.22, gain: 0.07, slideTo: 82 });
  }

  /** Hint: rising shimmer arpeggio. */
  hint() {
    [880, 1108.73, 1318.51, 1760].forEach((f, i) => {
      this.note(f, { type: 'sine', at: i * 0.07, dur: 0.4, gain: 0.11 });
    });
  }

  /** UI button tick. */
  click() {
    this.note(740, { type: 'triangle', dur: 0.09, gain: 0.1 });
  }

  /** Scene-clear fanfare: a little major-key flourish. */
  fanfare() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.note(f, { type: 'triangle', at: i * 0.13, dur: 0.55, gain: 0.24 });
    });
    this.note(1318.51, { type: 'sine', at: 0.55, dur: 0.8, gain: 0.16 });
    this.note(261.63, { type: 'sine', at: 0.52, dur: 0.9, gain: 0.14 });
  }

  /** Blitz time-out: descending two-tone. */
  fail() {
    this.note(392, { type: 'triangle', dur: 0.4, gain: 0.2 });
    this.note(261.63, { type: 'triangle', at: 0.3, dur: 0.7, gain: 0.2 });
  }

  /** Clock warning tick in the last Blitz seconds. */
  tick() {
    this.note(1180, { type: 'square', dur: 0.05, gain: 0.05 });
  }

  /**
   * Soft ambient pad for a scene: two detuned triangles through a slow
   * filter LFO, quiet enough to sit under the chimes. Restarting with a new
   * scene index retunes it; stopPad silences it.
   */
  startPad(sceneIndex) {
    if (!this.ctx || !this.enabled) return;
    this.stopPad();
    const root = PAD_ROOTS[sceneIndex % PAD_ROOTS.length];
    const gain = this.ctx.createGain();
    gain.gain.value = 0;
    gain.gain.linearRampToValueAtTime(0.045, this.ctx.currentTime + 2.5);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 620;
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 240;
    lfo.connect(lfoGain).connect(filter.frequency);
    const oscs = [root, root * 1.5, root * 2.02].map((f) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = f;
      osc.connect(filter);
      osc.start();
      return osc;
    });
    filter.connect(gain).connect(this.master);
    lfo.start();
    this.padNodes = { oscs, lfo, gain };
  }

  stopPad() {
    if (!this.padNodes || !this.ctx) return;
    const { oscs, lfo, gain } = this.padNodes;
    const t = this.ctx.currentTime;
    gain.gain.cancelScheduledValues(t);
    gain.gain.setValueAtTime(gain.gain.value, t);
    gain.gain.linearRampToValueAtTime(0, t + 0.6);
    for (const osc of [...oscs, lfo]) osc.stop(t + 0.7);
    this.padNodes = null;
  }
}
