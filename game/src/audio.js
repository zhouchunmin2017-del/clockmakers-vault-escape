// The Clockmaker's Vault — every sound synthesised with WebAudio.
// No audio files: clicks, tumblers, a winding crank and the final door
// are all small oscillator and noise recipes.

class VaultAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  tone(freq, dur, type = 'sine', gain = 0.12, delay = 0, slideTo = null) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    amp.gain.setValueAtTime(0, t0);
    amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  noise(dur, gain = 0.08, delay = 0, lowpass = 900) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const amp = ctx.createGain();
    amp.gain.setValueAtTime(gain, t0);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(amp).connect(ctx.destination);
    src.start(t0);
  }

  click() { this.tone(1400, 0.05, 'triangle', 0.05); this.noise(0.03, 0.03, 0, 2400); }
  examine() { this.tone(660, 0.09, 'sine', 0.05); this.tone(880, 0.12, 'sine', 0.04, 0.07); }
  pickup() { [784, 988, 1319].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.08, i * 0.07)); }
  locked() { this.noise(0.09, 0.1, 0, 500); this.tone(150, 0.14, 'square', 0.05); this.tone(130, 0.16, 'square', 0.05, 0.1); }
  unlock() {
    this.noise(0.06, 0.12, 0, 1600);
    this.tone(520, 0.1, 'triangle', 0.09, 0.05);
    this.tone(1040, 0.22, 'triangle', 0.09, 0.14);
    this.noise(0.18, 0.05, 0.12, 700);
  }
  beep() { this.tone(1180, 0.07, 'sine', 0.07); }
  error() { this.tone(220, 0.2, 'sawtooth', 0.05); this.tone(185, 0.26, 'sawtooth', 0.05, 0.12); }
  crankTurn() {
    for (let i = 0; i < 5; i++) this.noise(0.045, 0.09, i * 0.11, 1100);
    this.tone(392, 0.3, 'triangle', 0.05, 0.1, 523);
  }
  chime() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.55, 'sine', 0.09, i * 0.13)); }
  doorOpen() {
    this.noise(0.7, 0.07, 0, 420);
    this.tone(98, 0.8, 'sawtooth', 0.045, 0, 65);
    this.chime();
  }
  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }
}
