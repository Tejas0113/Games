/**
 * High-performance browser-native Web Audio API synthesizer.
 * Generates all sound effects, ambient sci-fi drones, collision feedback, and victory fanfares procedurally.
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private ambientGain: GainNode | null = null;
  private ambientOsc1: OscillatorNode | null = null;
  private ambientOsc2: OscillatorNode | null = null;
  private portalGain: GainNode | null = null;
  private portalOsc: OscillatorNode | null = null;
  private isInitialized: boolean = false;

  constructor() {
    const savedMute = localStorage.getItem('maze_escape_muted');
    this.isMuted = savedMute === 'true';
  }

  private initContext() {
    if (!this.ctx) {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtxClass();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    this.isInitialized = true;
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    localStorage.setItem('maze_escape_muted', String(this.isMuted));

    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setTargetAtTime(this.isMuted ? 0 : 0.08, this.ctx.currentTime, 0.1);
    }
    if (this.portalGain && this.ctx) {
      this.portalGain.gain.setTargetAtTime(this.isMuted ? 0 : 0.05, this.ctx.currentTime, 0.1);
    }

    if (!this.isMuted) {
      this.playUiClick();
    }

    return this.isMuted;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public startAmbient() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    if (this.ambientOsc1) return; // already playing

    try {
      const now = this.ctx.currentTime;
      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.setValueAtTime(0.001, now);
      this.ambientGain.gain.exponentialRampToValueAtTime(0.07, now + 3.0);

      // Lowpass filter for warm dark cyber atmosphere
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(240, now);

      // Osc 1: Deep Root note (55 Hz - A1)
      this.ambientOsc1 = this.ctx.createOscillator();
      this.ambientOsc1.type = 'sine';
      this.ambientOsc1.frequency.setValueAtTime(55, now);

      // Osc 2: Sub-harmonic (110 Hz - A2 with subtle detune)
      this.ambientOsc2 = this.ctx.createOscillator();
      this.ambientOsc2.type = 'triangle';
      this.ambientOsc2.frequency.setValueAtTime(110.2, now);

      this.ambientOsc1.connect(filter);
      this.ambientOsc2.connect(filter);
      filter.connect(this.ambientGain);
      this.ambientGain.connect(this.ctx.destination);

      this.ambientOsc1.start();
      this.ambientOsc2.start();

      // Setup portal background hum
      this.setupPortalHum();
    } catch {
      // Audio context might be waiting for user interaction
    }
  }

  private setupPortalHum() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.portalGain = this.ctx.createGain();
    this.portalGain.gain.setValueAtTime(0, now);

    const portalFilter = this.ctx.createBiquadFilter();
    portalFilter.type = 'bandpass';
    portalFilter.frequency.setValueAtTime(480, now);
    portalFilter.Q.setValueAtTime(3.0, now);

    this.portalOsc = this.ctx.createOscillator();
    this.portalOsc.type = 'sawtooth';
    this.portalOsc.frequency.setValueAtTime(220, now);

    this.portalOsc.connect(portalFilter);
    portalFilter.connect(this.portalGain);
    this.portalGain.connect(this.ctx.destination);
    this.portalOsc.start();
  }

  public updatePortalProximity(normalizedDist: number) {
    // normalizedDist: 0 = right at exit, 1 = farthest away
    if (this.isMuted || !this.portalGain || !this.portalOsc || !this.ctx) return;
    const proximity = Math.max(0, Math.min(1, 1 - normalizedDist));
    const targetGain = Math.pow(proximity, 2) * 0.12;
    const targetFreq = 220 + proximity * 330;

    const now = this.ctx.currentTime;
    this.portalGain.gain.setTargetAtTime(targetGain, now, 0.1);
    this.portalOsc.frequency.setTargetAtTime(targetFreq, now, 0.1);
  }

  public stopAmbient() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.ambientGain) {
      this.ambientGain.gain.setTargetAtTime(0.0001, now, 0.5);
      setTimeout(() => {
        try {
          this.ambientOsc1?.stop();
          this.ambientOsc2?.stop();
          this.ambientOsc1?.disconnect();
          this.ambientOsc2?.disconnect();
          this.ambientOsc1 = null;
          this.ambientOsc2 = null;
        } catch {}
      }, 600);
    }
    if (this.portalGain) {
      this.portalGain.gain.setTargetAtTime(0.0001, now, 0.2);
      setTimeout(() => {
        try {
          this.portalOsc?.stop();
          this.portalOsc?.disconnect();
          this.portalOsc = null;
        } catch {}
      }, 300);
    }
  }

  public playMoveStep() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'sine';
    // Subtle low pulse
    osc.frequency.setValueAtTime(140 + Math.random() * 20, now);
    osc.frequency.exponentialRampToValueAtTime(70, now + 0.08);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(300, now);

    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.09);
  }

  public playWallCollision() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    // Resonant cyber forcefield thud
    const osc = this.ctx.createOscillator();
    const noiseGain = this.ctx.createGain();
    const masterGain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(95, now);
    osc.frequency.exponentialRampToValueAtTime(35, now + 0.18);

    masterGain.gain.setValueAtTime(0.18, now);
    masterGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(masterGain);
    masterGain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.19);
  }

  public playUiHover() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(780, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.03);

    gain.gain.setValueAtTime(0.03, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.04);
  }

  public playUiClick() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(1040, now + 0.07);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.09);
  }

  public playVictoryFanfare() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const notes = [
      { freq: 440, time: 0 },       // A4
      { freq: 554.37, time: 0.12 },  // C#5
      { freq: 659.25, time: 0.24 },  // E5
      { freq: 880, time: 0.38 },     // A5
      { freq: 1108.73, time: 0.54 }, // C#6
      { freq: 1318.51, time: 0.72 }, // E6
    ];

    notes.forEach(({ freq, time }) => {
      if (!this.ctx) return;
      const noteTime = now + time;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, noteTime);

      gain.gain.setValueAtTime(0.14, noteTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, noteTime + 0.6);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(noteTime);
      osc.stop(noteTime + 0.65);
    });

    // Chord sustain backdrop
    setTimeout(() => {
      if (!this.ctx || this.isMuted) return;
      const chordNow = this.ctx.currentTime;
      [440, 554.37, 659.25, 880].forEach((freq) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, chordNow);
        gain.gain.setValueAtTime(0.06, chordNow);
        gain.gain.exponentialRampToValueAtTime(0.0001, chordNow + 1.8);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(chordNow);
        osc.stop(chordNow + 1.85);
      });
    }, 450);
  }
}

export const sound = new SoundEngine();
