/**
 * Endless Highway 3D - Procedural Web Audio Engine
 * Zero external audio files required, runs 100% reliably in all modern browsers.
 */

class AudioManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private soundGain: GainNode | null = null;
  private musicGain: GainNode | null = null;

  // Engine sound nodes
  private engineOsc1: OscillatorNode | null = null;
  private engineOsc2: OscillatorNode | null = null;
  private engineSubOsc: OscillatorNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private engineGain: GainNode | null = null;

  // Wind & Road noise nodes
  private windSource: AudioBufferSourceNode | null = null;
  private windGain: GainNode | null = null;
  private windFilter: BiquadFilterNode | null = null;

  // Music synth interval / state
  private isMusicPlaying = false;
  private musicInterval: number | null = null;
  private musicStep = 0;

  // State
  private soundEnabled = true;
  private musicEnabled = true;
  private initialized = false;

  public init() {
    if (this.initialized) return;

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(1.0, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      this.soundGain = this.ctx.createGain();
      this.soundGain.gain.setValueAtTime(0.8, this.ctx.currentTime);
      this.soundGain.connect(this.masterGain);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.setValueAtTime(0.4, this.ctx.currentTime);
      this.musicGain.connect(this.masterGain);

      this.setupEngineSynth();
      this.setupWindSynth();
      this.initialized = true;
    } catch {
      console.warn('Web Audio API not supported or blocked');
    }
  }

  public resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  private setupEngineSynth() {
    if (!this.ctx || !this.soundGain) return;

    // Dual saw + triangle oscillators for rich motor rumble
    this.engineOsc1 = this.ctx.createOscillator();
    this.engineOsc1.type = 'sawtooth';
    this.engineOsc1.frequency.setValueAtTime(45, this.ctx.currentTime);

    this.engineOsc2 = this.ctx.createOscillator();
    this.engineOsc2.type = 'triangle';
    this.engineOsc2.frequency.setValueAtTime(90, this.ctx.currentTime);

    this.engineSubOsc = this.ctx.createOscillator();
    this.engineSubOsc.type = 'sine';
    this.engineSubOsc.frequency.setValueAtTime(30, this.ctx.currentTime);

    this.engineFilter = this.ctx.createBiquadFilter();
    this.engineFilter.type = 'lowpass';
    this.engineFilter.frequency.setValueAtTime(350, this.ctx.currentTime);
    this.engineFilter.Q.setValueAtTime(2.5, this.ctx.currentTime);

    this.engineGain = this.ctx.createGain();
    this.engineGain.gain.setValueAtTime(0, this.ctx.currentTime);

    this.engineOsc1.connect(this.engineFilter);
    this.engineOsc2.connect(this.engineFilter);
    this.engineSubOsc.connect(this.engineFilter);
    this.engineFilter.connect(this.engineGain);
    this.engineGain.connect(this.soundGain);

    this.engineOsc1.start();
    this.engineOsc2.start();
    this.engineSubOsc.start();
  }

  private setupWindSynth() {
    if (!this.ctx || !this.soundGain) return;

    // Create white noise buffer for continuous wind & asphalt hiss
    const bufferSize = this.ctx.sampleRate * 2;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    this.windSource = this.ctx.createBufferSource();
    this.windSource.buffer = noiseBuffer;
    this.windSource.loop = true;

    this.windFilter = this.ctx.createBiquadFilter();
    this.windFilter.type = 'bandpass';
    this.windFilter.frequency.setValueAtTime(600, this.ctx.currentTime);
    this.windFilter.Q.setValueAtTime(1.0, this.ctx.currentTime);

    this.windGain = this.ctx.createGain();
    this.windGain.gain.setValueAtTime(0, this.ctx.currentTime);

    this.windSource.connect(this.windFilter);
    this.windFilter.connect(this.windGain);
    this.windGain.connect(this.soundGain);

    this.windSource.start();
  }

  public updateEngineSound(speedKmh: number, isAccelerating: boolean, isBraking: boolean, isDriving: boolean) {
    if (!this.ctx || !this.engineGain || !this.engineOsc1 || !this.engineOsc2 || !this.engineSubOsc || !this.engineFilter) return;

    if (!isDriving || !this.soundEnabled) {
      this.engineGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
      if (this.windGain) this.windGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
      return;
    }

    // Simulated 6-gear system for engine pitch
    const speed = Math.max(0, speedKmh);
    const gearRatio = 45;
    const currentGear = Math.min(6, Math.floor(speed / gearRatio) + 1);
    const speedInGear = (speed % gearRatio) / gearRatio;
    
    // Pitch calculation (higher with RPM + gear)
    const baseFreq = 40 + (currentGear * 6) + (speedInGear * 75) + (isAccelerating ? 25 : 0) - (isBraking ? 15 : 0);
    const now = this.ctx.currentTime;

    this.engineOsc1.frequency.setTargetAtTime(Math.max(30, baseFreq), now, 0.08);
    this.engineOsc2.frequency.setTargetAtTime(Math.max(60, baseFreq * 2), now, 0.08);
    this.engineSubOsc.frequency.setTargetAtTime(Math.max(25, baseFreq * 0.5), now, 0.08);

    // Filter opens up as car accelerates
    const filterFreq = 300 + (speed * 8) + (isAccelerating ? 600 : 0);
    this.engineFilter.frequency.setTargetAtTime(Math.min(3200, filterFreq), now, 0.08);

    // Engine volume
    const targetEngineVol = 0.25 + Math.min(0.35, (speed / 200) * 0.35) + (isAccelerating ? 0.15 : 0);
    this.engineGain.gain.setTargetAtTime(targetEngineVol, now, 0.05);

    // Wind & road friction noise
    if (this.windGain && this.windFilter) {
      const windVol = Math.pow(Math.min(1, speed / 240), 2) * 0.3;
      this.windGain.gain.setTargetAtTime(windVol, now, 0.1);
      this.windFilter.frequency.setTargetAtTime(400 + (speed * 6), now, 0.1);
    }
  }

  public playTireScreech() {
    if (!this.ctx || !this.soundGain || !this.soundEnabled) return;

    try {
      const now = this.ctx.currentTime;
      const bufferSize = this.ctx.sampleRate * 0.3;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const whiteNoise = this.ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1400, now);
      filter.Q.setValueAtTime(4.0, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);

      whiteNoise.connect(filter);
      filter.connect(gain);
      gain.connect(this.soundGain);

      whiteNoise.start(now);
      whiteNoise.stop(now + 0.3);
    } catch {
      // Ignored
    }
  }

  public playNearMiss() {
    if (!this.ctx || !this.soundGain || !this.soundEnabled) return;

    try {
      const now = this.ctx.currentTime;
      // High-speed air displacement swoosh + synth reward chime
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.15);
      osc.frequency.exponentialRampToValueAtTime(1200, now + 0.3);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.35, now + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

      osc.connect(gain);
      gain.connect(this.soundGain);

      osc.start(now);
      osc.stop(now + 0.45);
    } catch {
      // Ignored
    }
  }

  public playCrash() {
    if (!this.ctx || !this.soundGain || !this.soundEnabled) return;

    try {
      const now = this.ctx.currentTime;

      // 1. Heavy bass impact
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(25, now + 0.6);

      const oscGain = this.ctx.createGain();
      oscGain.gain.setValueAtTime(0.8, now);
      oscGain.gain.exponentialRampToValueAtTime(0.01, now + 0.6);

      osc.connect(oscGain);
      oscGain.connect(this.soundGain);
      osc.start(now);
      osc.stop(now + 0.6);

      // 2. Metal crunch & debris noise burst
      const bufferSize = this.ctx.sampleRate * 0.8;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.2));
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1800, now);
      filter.frequency.exponentialRampToValueAtTime(200, now + 0.8);

      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.7, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.8);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(this.soundGain);

      noise.start(now);
      noise.stop(now + 0.8);
    } catch {
      // Ignored
    }
  }

  public playClick() {
    if (!this.ctx || !this.soundGain || !this.soundEnabled) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(700, now);
      osc.frequency.exponentialRampToValueAtTime(400, now + 0.05);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

      osc.connect(gain);
      gain.connect(this.soundGain);

      osc.start(now);
      osc.stop(now + 0.05);
    } catch {
      // Ignored
    }
  }

  public playNewRecordFanfare() {
    if (!this.ctx || !this.soundGain || !this.soundEnabled) return;

    try {
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      notes.forEach((freq, idx) => {
        if (!this.ctx || !this.soundGain) return;
        const now = this.ctx.currentTime + idx * 0.12;
        const osc = this.ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

        osc.connect(gain);
        gain.connect(this.soundGain);

        osc.start(now);
        osc.stop(now + 0.4);
      });
    } catch {
      // Ignored
    }
  }

  // --- Procedural Synthwave Arcade Music Generator ---
  public startMusic() {
    if (this.isMusicPlaying || !this.musicEnabled) return;
    this.isMusicPlaying = true;
    this.musicStep = 0;

    // Chord progression in F minor / Synthwave style: Fm -> Db -> Eb -> Cm
    const bassNotes = [
      87.31, 87.31, 87.31, 87.31, // F2
      69.30, 69.30, 69.30, 69.30, // Db2
      77.78, 77.78, 77.78, 77.78, // Eb2
      65.41, 65.41, 65.41, 65.41  // C2
    ];

    const arps = [
      174.61, 207.65, 261.63, 349.23,
      138.59, 174.61, 207.65, 277.18,
      155.56, 196.00, 233.08, 311.13,
      130.81, 164.81, 196.00, 261.63
    ];

    const stepDurationMs = 175; // ~170 BPM arcade tempo

    this.musicInterval = window.setInterval(() => {
      if (!this.ctx || !this.musicGain || !this.musicEnabled || !this.isMusicPlaying) return;

      const now = this.ctx.currentTime;
      const step = this.musicStep % bassNotes.length;

      // 1. Synth Bass Note (Sawtooth + Lowpass)
      const bassFreq = bassNotes[step];
      const bassOsc = this.ctx.createOscillator();
      bassOsc.type = 'sawtooth';
      bassOsc.frequency.setValueAtTime(bassFreq, now);

      const bassFilter = this.ctx.createBiquadFilter();
      bassFilter.type = 'lowpass';
      bassFilter.frequency.setValueAtTime(450, now);
      bassFilter.frequency.exponentialRampToValueAtTime(150, now + 0.15);

      const bGain = this.ctx.createGain();
      bGain.gain.setValueAtTime(0.18, now);
      bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

      bassOsc.connect(bassFilter);
      bassFilter.connect(bGain);
      bGain.connect(this.musicGain);

      bassOsc.start(now);
      bassOsc.stop(now + 0.17);

      // 2. High Arpeggio Pluck
      const arpFreq = arps[step];
      const arpOsc = this.ctx.createOscillator();
      arpOsc.type = 'square';
      arpOsc.frequency.setValueAtTime(arpFreq * 2, now);

      const aFilter = this.ctx.createBiquadFilter();
      aFilter.type = 'lowpass';
      aFilter.frequency.setValueAtTime(1200, now);
      aFilter.frequency.exponentialRampToValueAtTime(300, now + 0.12);

      const aGain = this.ctx.createGain();
      aGain.gain.setValueAtTime(0.06, now);
      aGain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

      arpOsc.connect(aFilter);
      aFilter.connect(aGain);
      aGain.connect(this.musicGain);

      arpOsc.start(now);
      arpOsc.stop(now + 0.14);

      // 3. Procedural Hi-hat pulse on alternate beats
      if (step % 2 === 1) {
        const bufferSize = this.ctx.sampleRate * 0.04;
        const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          output[i] = Math.random() * 2 - 1;
        }

        const hat = this.ctx.createBufferSource();
        hat.buffer = noiseBuffer;

        const hFilter = this.ctx.createBiquadFilter();
        hFilter.type = 'highpass';
        hFilter.frequency.setValueAtTime(7000, now);

        const hGain = this.ctx.createGain();
        hGain.gain.setValueAtTime(0.04, now);
        hGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

        hat.connect(hFilter);
        hFilter.connect(hGain);
        hGain.connect(this.musicGain);

        hat.start(now);
        hat.stop(now + 0.04);
      }

      this.musicStep++;
    }, stepDurationMs);
  }

  public stopMusic() {
    this.isMusicPlaying = false;
    if (this.musicInterval !== null) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
  }

  public setSoundEnabled(enabled: boolean) {
    this.soundEnabled = enabled;
    if (this.soundGain && this.ctx) {
      this.soundGain.gain.setValueAtTime(enabled ? 0.8 : 0, this.ctx.currentTime);
    }
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setValueAtTime(enabled ? 0.35 : 0, this.ctx.currentTime);
    }
    if (enabled && !this.isMusicPlaying) {
      this.startMusic();
    } else if (!enabled && this.isMusicPlaying) {
      this.stopMusic();
    }
  }

  public setSoundVolume(val: number) {
    if (this.soundGain && this.ctx) {
      this.soundGain.gain.setValueAtTime(val * (this.soundEnabled ? 1 : 0), this.ctx.currentTime);
    }
  }

  public setMusicVolume(val: number) {
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setValueAtTime(val * (this.musicEnabled ? 0.35 : 0), this.ctx.currentTime);
    }
  }
}

export const audioManager = new AudioManager();
