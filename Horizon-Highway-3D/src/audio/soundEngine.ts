import { AudioSettings, WeatherType, VehicleConfig } from '../types';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private isInitialized = false;

  // Master & Bus gains
  private masterGain: GainNode | null = null;
  private engineGain: GainNode | null = null;
  private roadGain: GainNode | null = null;
  private windGain: GainNode | null = null;
  private ambienceGain: GainNode | null = null;
  private radioGain: GainNode | null = null;
  private effectsGain: GainNode | null = null;

  // Engine Nodes
  private engineOsc1: OscillatorNode | null = null;
  private engineOsc2: OscillatorNode | null = null;
  private engineSubOsc: OscillatorNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private engineDistortion: WaveShaperNode | null = null;

  // Noise generators
  private roadNoiseNode: AudioNode | null = null;
  private roadFilter: BiquadFilterNode | null = null;

  private windNoiseNode: AudioNode | null = null;
  private windFilter: BiquadFilterNode | null = null;

  // Ambience nodes
  private weatherRainNode: AudioNode | null = null;
  private rainFilter: BiquadFilterNode | null = null;
  private birdTimer: number | null = null;
  private cricketTimer: number | null = null;

  // Radio Synthesizer
  private radioTimer: number | null = null;
  private radioStep = 0;
  private currentStation = 1; // 1: Lo-Fi, 2: Synthwave, 3: Ambient, 0: Off

  // Siren
  private sirenOsc: OscillatorNode | null = null;
  private sirenGain: GainNode | null = null;
  private isSirenPlaying = false;

  // Settings Cache
  private settings: AudioSettings = {
    masterVolume: 0.8,
    engineVolume: 0.75,
    ambienceVolume: 0.65,
    radioVolume: 0.55,
    effectsVolume: 0.8,
    isMuted: false,
    radioStation: 1
  };

  private currentVehicleType: VehicleConfig['engineSoundType'] = 'sport';
  private currentWeather: WeatherType = 'day';

  constructor() {
    // Lazy init on first user interaction
  }

  public init() {
    if (this.isInitialized && this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return;
    }

    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtx();

      // Master Gain
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.settings.isMuted ? 0 : this.settings.masterVolume, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      // Sub-busses
      this.engineGain = this.ctx.createGain();
      this.engineGain.gain.setValueAtTime(this.settings.engineVolume, this.ctx.currentTime);
      this.engineGain.connect(this.masterGain);

      this.roadGain = this.ctx.createGain();
      this.roadGain.gain.setValueAtTime(0, this.ctx.currentTime);
      this.roadGain.connect(this.masterGain);

      this.windGain = this.ctx.createGain();
      this.windGain.gain.setValueAtTime(0, this.ctx.currentTime);
      this.windGain.connect(this.masterGain);

      this.ambienceGain = this.ctx.createGain();
      this.ambienceGain.gain.setValueAtTime(this.settings.ambienceVolume, this.ctx.currentTime);
      this.ambienceGain.connect(this.masterGain);

      this.radioGain = this.ctx.createGain();
      this.radioGain.gain.setValueAtTime(this.settings.radioVolume, this.ctx.currentTime);
      this.radioGain.connect(this.masterGain);

      this.effectsGain = this.ctx.createGain();
      this.effectsGain.gain.setValueAtTime(this.settings.effectsVolume, this.ctx.currentTime);
      this.effectsGain.connect(this.masterGain);

      // Start engine sound loops
      this.startEngineAudio();
      this.startRoadAndWindAudio();
      this.startAmbienceAudio();
      this.startRadioPlayer();

      this.isInitialized = true;
    } catch (e) {
      console.warn('AudioContext initialization deferred:', e);
    }
  }

  private makeDistortionCurve(amount = 20) {
    const k = amount;
    const n_samples = 44100;
    const curve = new Float32Array(n_samples);
    const deg = Math.PI / 180;
    for (let i = 0; i < n_samples; ++i) {
      const x = (i * 2) / n_samples - 1;
      curve[i] = ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x));
    }
    return curve;
  }

  private createWhiteNoiseBuffer(seconds = 3): AudioBuffer {
    if (!this.ctx) throw new Error('No audio context');
    const bufferSize = this.ctx.sampleRate * seconds;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private startEngineAudio() {
    if (!this.ctx || !this.engineGain) return;

    this.engineFilter = this.ctx.createBiquadFilter();
    this.engineFilter.type = 'lowpass';
    this.engineFilter.frequency.setValueAtTime(400, this.ctx.currentTime);
    this.engineFilter.Q.setValueAtTime(3, this.ctx.currentTime);

    this.engineDistortion = this.ctx.createWaveShaper();
    this.engineDistortion.curve = this.makeDistortionCurve(8);
    this.engineDistortion.oversample = '2x';

    this.engineOsc1 = this.ctx.createOscillator();
    this.engineOsc1.type = 'sawtooth';
    this.engineOsc1.frequency.setValueAtTime(55, this.ctx.currentTime);

    this.engineOsc2 = this.ctx.createOscillator();
    this.engineOsc2.type = 'triangle';
    this.engineOsc2.frequency.setValueAtTime(55.5, this.ctx.currentTime);

    this.engineSubOsc = this.ctx.createOscillator();
    this.engineSubOsc.type = 'sine';
    this.engineSubOsc.frequency.setValueAtTime(27.5, this.ctx.currentTime);

    const subGain = this.ctx.createGain();
    subGain.gain.setValueAtTime(0.4, this.ctx.currentTime);
    this.engineSubOsc.connect(subGain);
    subGain.connect(this.engineFilter);

    this.engineOsc1.connect(this.engineDistortion);
    this.engineOsc2.connect(this.engineDistortion);
    this.engineDistortion.connect(this.engineFilter);

    this.engineFilter.connect(this.engineGain);

    this.engineOsc1.start();
    this.engineOsc2.start();
    this.engineSubOsc.start();
  }

  private startRoadAndWindAudio() {
    if (!this.ctx || !this.roadGain || !this.windGain) return;

    const noiseBuffer = this.createWhiteNoiseBuffer(2);

    // Road Noise
    const roadSource = this.ctx.createBufferSource();
    roadSource.buffer = noiseBuffer;
    roadSource.loop = true;

    this.roadFilter = this.ctx.createBiquadFilter();
    this.roadFilter.type = 'bandpass';
    this.roadFilter.frequency.setValueAtTime(220, this.ctx.currentTime);
    this.roadFilter.Q.setValueAtTime(1.5, this.ctx.currentTime);

    roadSource.connect(this.roadFilter);
    this.roadFilter.connect(this.roadGain);
    roadSource.start();
    this.roadNoiseNode = roadSource;

    // Wind Noise
    const windSource = this.ctx.createBufferSource();
    windSource.buffer = noiseBuffer;
    windSource.loop = true;

    this.windFilter = this.ctx.createBiquadFilter();
    this.windFilter.type = 'lowpass';
    this.windFilter.frequency.setValueAtTime(300, this.ctx.currentTime);

    windSource.connect(this.windFilter);
    this.windFilter.connect(this.windGain);
    windSource.start();
    this.windNoiseNode = windSource;
  }

  private startAmbienceAudio() {
    if (!this.ctx || !this.ambienceGain) return;

    // Rain noise source
    const rainBuffer = this.createWhiteNoiseBuffer(2);
    const rainSource = this.ctx.createBufferSource();
    rainSource.buffer = rainBuffer;
    rainSource.loop = true;

    this.rainFilter = this.ctx.createBiquadFilter();
    this.rainFilter.type = 'lowpass';
    this.rainFilter.frequency.setValueAtTime(1200, this.ctx.currentTime);

    const rainGain = this.ctx.createGain();
    rainGain.gain.setValueAtTime(0, this.ctx.currentTime);
    rainSource.connect(this.rainFilter);
    this.rainFilter.connect(rainGain);
    rainGain.connect(this.ambienceGain);
    rainSource.start();
    this.weatherRainNode = rainGain;

    // Periodic birds & nature sounds
    this.scheduleBirdChirps();
  }

  private scheduleBirdChirps() {
    if (this.birdTimer) window.clearTimeout(this.birdTimer);

    const nextDelay = 3000 + Math.random() * 5000;
    this.birdTimer = window.setTimeout(() => {
      if (this.currentWeather === 'day' && !this.settings.isMuted && this.ctx && this.ambienceGain) {
        this.playBirdChirp();
      }
      this.scheduleBirdChirps();
    }, nextDelay);
  }

  private playBirdChirp() {
    if (!this.ctx || !this.ambienceGain || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      const baseFreq = 2200 + Math.random() * 800;
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.5, now + 0.08);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.9, now + 0.16);

      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.08 * this.settings.ambienceVolume, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

      osc.connect(gain);
      gain.connect(this.ambienceGain);

      osc.start(now);
      osc.stop(now + 0.25);
    } catch (e) {
      // ignore
    }
  }

  // Chill Generative Synthesizer Radio (Lo-Fi, Synthwave, Ambient)
  private startRadioPlayer() {
    if (this.radioTimer) window.clearInterval(this.radioTimer);

    // Chords database in Hz
    const chordsLofi = [
      [220.0, 261.63, 329.63, 392.0], // Am7
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [261.63, 329.63, 392.0, 493.88], // Cmaj7
      [196.0, 246.94, 293.66, 349.23]  // G7
    ];

    const chordsSynthwave = [
      [146.83, 220.0, 293.66, 369.99], // Dm9
      [110.0, 164.81, 220.0, 261.63],  // Am7
      [130.81, 196.0, 261.63, 329.63], // Cmaj7
      [164.81, 246.94, 329.63, 392.0]  // Em7
    ];

    const chordsAmbient = [
      [130.81, 196.0, 293.66, 392.0],  // C add9
      [174.61, 261.63, 329.63, 440.0], // F add9
      [110.0, 164.81, 246.94, 329.63], // Am9
      [196.0, 293.66, 392.0, 493.88]   // G sus4
    ];

    this.radioTimer = window.setInterval(() => {
      if (!this.ctx || this.settings.radioStation === 0 || this.settings.isMuted || this.ctx.state !== 'running') {
        return;
      }

      let chordProg = chordsLofi;
      if (this.settings.radioStation === 2) chordProg = chordsSynthwave;
      if (this.settings.radioStation === 3) chordProg = chordsAmbient;

      const chord = chordProg[this.radioStep % chordProg.length];
      this.playRadioChord(chord, this.settings.radioStation);
      this.radioStep++;
    }, 2800);
  }

  private playRadioChord(frequencies: number[], stationType: number) {
    if (!this.ctx || !this.radioGain) return;
    try {
      const now = this.ctx.currentTime;
      const duration = 2.7;

      frequencies.forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        const filter = this.ctx!.createBiquadFilter();

        filter.type = 'lowpass';
        if (stationType === 1) { // Lo-Fi
          osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
          filter.frequency.setValueAtTime(750, now);
        } else if (stationType === 2) { // Synthwave
          osc.type = 'sawtooth';
          filter.frequency.setValueAtTime(900, now);
          filter.frequency.exponentialRampToValueAtTime(450, now + duration);
        } else { // Ambient
          osc.type = 'sine';
          filter.frequency.setValueAtTime(600, now);
        }

        osc.frequency.setValueAtTime(freq * (1 + (Math.random() - 0.5) * 0.003), now);

        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.04 * this.settings.radioVolume, now + 0.4 + idx * 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0005, now + duration);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.radioGain!);

        osc.start(now + idx * 0.05);
        osc.stop(now + duration + 0.1);
      });
    } catch (e) {
      // ignore
    }
  }

  // Update vehicle telemetry every frame
  public updateTelemetry(
    speedKmh: number,
    rpmRatio: number, // 0 to 1
    throttle: number,
    brake: number,
    vehicleType: VehicleConfig['engineSoundType'],
    weather: WeatherType
  ) {
    if (!this.ctx || !this.isInitialized) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    const now = this.ctx.currentTime;
    this.currentVehicleType = vehicleType;
    this.currentWeather = weather;

    // 1. Engine Pitch & Tone Tuning
    let baseFreq = 45;
    let maxFreq = 260;
    let filterCutoff = 350;

    switch (vehicleType) {
      case 'v10_f1':
        baseFreq = 85;
        maxFreq = 620;
        filterCutoff = 1800;
        break;
      case 'bike_high':
        baseFreq = 70;
        maxFreq = 480;
        filterCutoff = 1400;
        break;
      case 'cruiser_low':
        baseFreq = 38;
        maxFreq = 160;
        filterCutoff = 320;
        break;
      case 'rickshaw_2stroke':
        baseFreq = 60;
        maxFreq = 290;
        filterCutoff = 800;
        break;
      case 'v8':
        baseFreq = 40;
        maxFreq = 240;
        filterCutoff = 550;
        break;
      case 'diesel_heavy':
        baseFreq = 32;
        maxFreq = 140;
        filterCutoff = 380;
        break;
      case 'electric':
        baseFreq = 120;
        maxFreq = 540;
        filterCutoff = 800;
        break;
      case 'sport':
      default:
        baseFreq = 50;
        maxFreq = 280;
        filterCutoff = 600;
        break;
    }

    const targetEngineFreq = baseFreq + (maxFreq - baseFreq) * rpmRatio;
    const targetFilter = filterCutoff + throttle * 900 + (speedKmh / 200) * 400;

    if (this.engineOsc1 && this.engineOsc2 && this.engineSubOsc && this.engineFilter) {
      this.engineOsc1.frequency.setTargetAtTime(targetEngineFreq, now, 0.08);
      this.engineOsc2.frequency.setTargetAtTime(targetEngineFreq * 1.01, now, 0.08);
      this.engineSubOsc.frequency.setTargetAtTime(targetEngineFreq * 0.5, now, 0.08);
      this.engineFilter.frequency.setTargetAtTime(targetFilter, now, 0.1);
    }

    if (this.engineGain) {
      const vol = this.settings.isMuted
        ? 0
        : (0.35 + throttle * 0.45 + (speedKmh / 300) * 0.2) * this.settings.engineVolume;
      this.engineGain.gain.setTargetAtTime(vol, now, 0.06);
    }

    // 2. Road Hum & Wind
    const speedRatio = Math.min(speedKmh / 250, 1.2);
    if (this.roadGain && this.roadFilter) {
      const roadVol = this.settings.isMuted ? 0 : speedRatio * 0.35 * this.settings.ambienceVolume;
      this.roadGain.gain.setTargetAtTime(roadVol, now, 0.1);
      this.roadFilter.frequency.setTargetAtTime(150 + speedKmh * 2.2, now, 0.1);
    }

    if (this.windGain && this.windFilter) {
      const windVol = this.settings.isMuted ? 0 : Math.pow(speedRatio, 1.6) * 0.45 * this.settings.ambienceVolume;
      this.windGain.gain.setTargetAtTime(windVol, now, 0.1);
      this.windFilter.frequency.setTargetAtTime(200 + speedKmh * 3.5, now, 0.1);
    }

    // 3. Rain Ambience Volume
    if (this.weatherRainNode && (this.weatherRainNode as GainNode).gain) {
      const rainGain = (this.weatherRainNode as GainNode).gain;
      const targetRain = weather === 'rainy' && !this.settings.isMuted ? 0.3 * this.settings.ambienceVolume : 0;
      rainGain.setTargetAtTime(targetRain, now, 0.2);
    }
  }

  // Play Horn depending on vehicle type
  public playHorn(vehicleId: string) {
    this.init();
    if (!this.ctx || !this.effectsGain || this.settings.isMuted) return;

    const now = this.ctx.currentTime;

    if (vehicleId === 'ambulance') {
      this.toggleSiren();
      return;
    }

    if (vehicleId === 'auto_rickshaw') {
      // Quirky double chirp
      [0, 0.12].forEach((offset) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(780, now + offset);
        gain.gain.setValueAtTime(0.3 * this.settings.effectsVolume, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.1);
        osc.connect(gain);
        gain.connect(this.effectsGain!);
        osc.start(now + offset);
        osc.stop(now + offset + 0.11);
      });
      return;
    }

    if (vehicleId === 'funny_chevy') {
      // Classic vintage Awooo-gah horn!
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.45);
      gain.gain.setValueAtTime(0.35 * this.settings.effectsVolume, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.48);
      osc.connect(gain);
      gain.connect(this.effectsGain);
      osc.start(now);
      osc.stop(now + 0.5);
      return;
    }

    if (vehicleId === 'heavy_truck' || vehicleId === 'scenic_bus') {
      // Heavy deep airhorn (185 Hz + 220 Hz)
      [185, 233].forEach((f) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, now);
        gain.gain.setValueAtTime(0.35 * this.settings.effectsVolume, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.6);
        osc.connect(gain);
        gain.connect(this.effectsGain!);
        osc.start(now);
        osc.stop(now + 0.65);
      });
      return;
    }

    // Default twin-tone European car horn (420 Hz & 500 Hz)
    [420, 520].forEach((freq) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.25 * this.settings.effectsVolume, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
      osc.connect(gain);
      gain.connect(this.effectsGain!);
      osc.start(now);
      osc.stop(now + 0.38);
    });
  }

  public toggleSiren() {
    if (!this.ctx || !this.effectsGain) return;
    const now = this.ctx.currentTime;

    if (this.isSirenPlaying) {
      if (this.sirenOsc) {
        this.sirenOsc.stop();
        this.sirenOsc.disconnect();
        this.sirenOsc = null;
      }
      this.isSirenPlaying = false;
      return;
    }

    // Start ambulance siren
    this.sirenOsc = this.ctx.createOscillator();
    this.sirenGain = this.ctx.createGain();
    this.sirenOsc.type = 'sine';

    // Modulate pitch between 650 Hz and 980 Hz
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.setValueAtTime(1.2, now); // 1.2 Hz wail
    lfoGain.gain.setValueAtTime(200, now);
    this.sirenOsc.frequency.setValueAtTime(800, now);

    lfo.connect(this.sirenOsc.frequency);
    lfo.start();

    this.sirenGain.gain.setValueAtTime(0.3 * this.settings.effectsVolume, now);
    this.sirenOsc.connect(this.sirenGain);
    this.sirenGain.connect(this.effectsGain);
    this.sirenOsc.start();
    this.isSirenPlaying = true;
  }

  // Update audio settings
  public updateSettings(newSettings: Partial<AudioSettings>) {
    this.settings = { ...this.settings, ...newSettings };
    if (!this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(this.settings.isMuted ? 0 : this.settings.masterVolume, now, 0.05);

    if (this.engineGain) {
      this.engineGain.gain.setTargetAtTime(this.settings.engineVolume, now, 0.05);
    }
    if (this.ambienceGain) {
      this.ambienceGain.gain.setTargetAtTime(this.settings.ambienceVolume, now, 0.05);
    }
    if (this.radioGain) {
      this.radioGain.gain.setTargetAtTime(this.settings.radioVolume, now, 0.05);
    }
    if (this.effectsGain) {
      this.effectsGain.gain.setTargetAtTime(this.settings.effectsVolume, now, 0.05);
    }
  }

  public setRadioStation(station: number) {
    this.settings.radioStation = station;
  }

  public getSettings(): AudioSettings {
    return { ...this.settings };
  }
}

export const soundEngine = new SoundEngine();
