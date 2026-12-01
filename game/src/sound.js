// All of Sunpetal Acres' sounds are synthesised live with WebAudio: short
// oscillator blips and filtered noise. No sound file is loaded, ever.

export class SoundBank {
  constructor() {
    this.context = null;
    this.muted = false;
    this.master = null;
  }

  /** Create the audio context on the first user gesture, as browsers require. */
  unlock() {
    if (this.context) {
      if (this.context.state === 'suspended') void this.context.resume();
      return;
    }
    try {
      const Ctor = window.AudioContext ?? window.webkitAudioContext;
      if (!Ctor) return;
      this.context = new Ctor();
      this.master = this.context.createGain();
      this.master.gain.value = 0.22;
      this.master.connect(this.context.destination);
    } catch {
      this.context = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  /** One short tone that slides from `fromHz` to `toHz` over `seconds`. */
  tone(fromHz, toHz, seconds, type = 'sine', when = 0) {
    if (!this.context || this.muted) return;
    const start = this.context.currentTime + when;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(fromHz, start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, toHz), start + seconds);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.9, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(start);
    osc.stop(start + seconds + 0.05);
  }

  /** A soft burst of filtered noise, used for water. */
  splash(seconds = 0.28) {
    if (!this.context || this.muted) return;
    const start = this.context.currentTime;
    const length = Math.floor(this.context.sampleRate * seconds);
    const buffer = this.context.createBuffer(1, length, this.context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    }
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    const filter = this.context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2400;
    filter.Q.value = 0.8;
    const gain = this.context.createGain();
    gain.gain.value = 0.7;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    source.start(start);
  }

  plant() {
    this.tone(320, 520, 0.12, 'triangle');
  }

  water() {
    this.splash(0.3);
    this.tone(700, 420, 0.18, 'sine');
  }

  harvest() {
    this.tone(660, 660, 0.1, 'triangle');
    this.tone(880, 880, 0.14, 'triangle', 0.09);
  }

  coin() {
    this.tone(988, 1319, 0.16, 'sine');
  }

  error() {
    this.tone(180, 120, 0.18, 'square');
  }

  daybreak() {
    this.tone(392, 392, 0.12, 'sine');
    this.tone(523, 523, 0.12, 'sine', 0.11);
    this.tone(659, 659, 0.2, 'sine', 0.22);
  }

  seasonFanfare() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((note, i) => this.tone(note, note, 0.22, 'triangle', i * 0.13));
  }
}
