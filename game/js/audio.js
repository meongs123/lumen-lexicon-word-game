// Tiny synth: every sound is an oscillator, no audio files, no network.
// The mute toggle lives on the masthead and persists in localStorage.
export class Audio {
  constructor() {
    this.enabled = true;
    try {
      this.enabled = localStorage.getItem('lumen-sound') !== 'off';
    } catch { /* private mode: sound stays on */ }
    this.ctx = null;
  }

  ensure() {
    if (!this.ctx) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (Ctor) this.ctx = new Ctor();
    }
    if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  toggle() {
    this.enabled = !this.enabled;
    try { localStorage.setItem('lumen-sound', this.enabled ? 'on' : 'off'); } catch { /* ignore */ }
    return this.enabled;
  }

  tone(freq, ms, type, gain) {
    if (!this.enabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain ?? 0.08, ctx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + ms / 1000);
    osc.connect(amp).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + ms / 1000);
  }

  pick() { this.tone(520, 70, 'triangle', 0.05); }
  forge() { this.tone(660, 120, 'sine', 0.09); setTimeout(() => this.tone(880, 160, 'sine', 0.09), 70); }
  error() { this.tone(180, 160, 'sawtooth', 0.05); }
  resonate() { this.tone(990, 140, 'sine', 0.08); setTimeout(() => this.tone(1320, 180, 'sine', 0.07), 90); }
  fever() {
    [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, 150, 'triangle', 0.08), i * 80));
  }
}
