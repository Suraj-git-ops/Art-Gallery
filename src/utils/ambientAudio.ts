/**
 * Procedural Web Audio API nocturnal botanical soundscape.
 * Zero external audio assets — synthesizes a warm harmonic pad,
 * gentle breeze rustling through foliage (modulated by scroll speed),
 * and soft pentatonic pollen chimes.
 */
export class BotanicalAmbientAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private breezeFilter: BiquadFilterNode | null = null;
  private breezeGain: GainNode | null = null;
  private chimeTimer: number | null = null;
  private enabled = false;
  private isFadedOut = false;

  public isEnabled(): boolean {
    return this.enabled;
  }

  public isTemporarilyFaded(): boolean {
    return this.isFadedOut;
  }

  public toggle(): boolean {
    if (this.enabled) {
      this.mute();
    } else {
      this.unmute();
    }
    return this.enabled;
  }

  private ensureInitialized(): boolean {
    if (this.ctx) return true;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;

    const ctx = new AudioCtx();
    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.0001;
    masterGain.connect(ctx.destination);

    // 1. Warm nocturnal harmonic pad (D2, A2, F#3, E4)
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.value = 650;
    padFilter.Q.value = 0.8;

    const padGain = ctx.createGain();
    padGain.gain.value = 0.45;
    padFilter.connect(padGain);
    padGain.connect(masterGain);

    const droneFreqs = [73.42, 110.0, 185.0, 293.66];
    droneFreqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx < 2 ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      osc.detune.value = (idx - 1.5) * 4.2;

      const oscGain = ctx.createGain();
      oscGain.gain.value = idx === 0 ? 0.45 : idx === 1 ? 0.38 : 0.30;
      osc.connect(oscGain);
      oscGain.connect(padFilter);
      osc.start();
    });

    // Subtle breathing LFO on the pad cutoff frequency
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.1;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 180;
    lfo.connect(lfoGain);
    lfoGain.connect(padFilter.frequency);
    lfo.start();

    // 2. Soft foliage breeze (pink-ish filtered noise)
    const bufferSize = ctx.sampleRate * 3;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.015) * 0.55;
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;

    const breezeFilter = ctx.createBiquadFilter();
    breezeFilter.type = 'bandpass';
    breezeFilter.frequency.value = 380;
    breezeFilter.Q.value = 1.0;

    const breezeGain = ctx.createGain();
    breezeGain.gain.value = 0.12;

    noiseSource.connect(breezeFilter);
    breezeFilter.connect(breezeGain);
    breezeGain.connect(masterGain);
    noiseSource.start();

    this.ctx = ctx;
    this.masterGain = masterGain;
    this.breezeFilter = breezeFilter;
    this.breezeGain = breezeGain;
    return true;
  }

  private scheduleChime(): void {
    if (!this.enabled || this.isFadedOut || !this.ctx || !this.masterGain) return;
    const notes = [440, 493.88, 587.33, 659.25, 739.99, 880, 987.77];
    const freq = notes[Math.floor(Math.random() * notes.length)];

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(0.12, now + 0.08);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 3.8);

    osc.connect(env);
    env.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 3.9);

    this.chimeTimer = window.setTimeout(() => this.scheduleChime(), 2400 + Math.random() * 3200);
  }

  public unmute(timeConstant = 0.35): void {
    if (!this.ensureInitialized() || !this.ctx || !this.masterGain) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    this.enabled = true;
    this.isFadedOut = false;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(0.85, now, timeConstant);

    if (this.chimeTimer === null) {
      this.chimeTimer = window.setTimeout(() => this.scheduleChime(), 700);
    }
  }

  public mute(timeConstant = 0.25): void {
    this.enabled = false;
    this.isFadedOut = false;
    if (this.chimeTimer !== null) {
      window.clearTimeout(this.chimeTimer);
      this.chimeTimer = null;
    }
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(0.0, now, timeConstant);
  }

  /**
   * Smoothly fades sound to 0 (volume -> 0) whenever the music button disappears
   * or a modal/gallery is opened, keeping user preference intact.
   */
  public fadeOut(timeConstant = 0.12): void {
    if (this.chimeTimer !== null) {
      window.clearTimeout(this.chimeTimer);
      this.chimeTimer = null;
    }
    this.isFadedOut = true;
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(0.0, now, timeConstant);
  }

  /**
   * Smoothly fades sound back up when the music button reappears,
   * provided the user has nocturnal meadow audio turned on.
   */
  public fadeIn(timeConstant = 0.22): void {
    if (!this.enabled) return;
    this.isFadedOut = false;
    if (!this.ensureInitialized() || !this.ctx || !this.masterGain) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(0.85, now, timeConstant);

    if (this.chimeTimer === null) {
      this.chimeTimer = window.setTimeout(() => this.scheduleChime(), 850);
    }
  }

  /**
   * Modulates foliage breeze resonance gently as the user scrolls deeper through the corridor.
   */
  public setScrollVelocity(velocity: number): void {
    if (!this.enabled || this.isFadedOut || !this.ctx || !this.breezeFilter || !this.breezeGain) return;
    const mag = Math.min(1, Math.abs(velocity) * 14);
    const now = this.ctx.currentTime;
    this.breezeFilter.frequency.setTargetAtTime(360 + mag * 650, now, 0.12);
    this.breezeGain.gain.setTargetAtTime(0.12 + mag * 0.18, now, 0.12);
  }

  public dispose(): void {
    this.mute();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
      this.breezeFilter = null;
      this.breezeGain = null;
    }
  }
}
