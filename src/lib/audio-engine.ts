import { noteToFrequency } from './notes';

type ActiveNote = {
  oscillators: OscillatorNode[];
  gainNode: GainNode;
  filterNode: BiquadFilterNode;
  startTime: number;
};

class AudioEngine {
  private context: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private convolver: ConvolverNode | null = null;
  private activeNotes: Map<string, ActiveNote> = new Map();
  private sustainedNotes: Map<string, ActiveNote> = new Map();
  private _volume = 0.5;
  private _sustain = false;
  private _muted = false;
  private initialized = false;

  get volume() { return this._volume; }
  get sustain() { return this._sustain; }
  get muted() { return this._muted; }

  async init(): Promise<boolean> {
    if (this.initialized && this.context) return true;

    try {
      this.context = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();

      // Compressor for clean output
      this.compressor = this.context.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-24, this.context.currentTime);
      this.compressor.knee.setValueAtTime(30, this.context.currentTime);
      this.compressor.ratio.setValueAtTime(4, this.context.currentTime);
      this.compressor.attack.setValueAtTime(0.003, this.context.currentTime);
      this.compressor.release.setValueAtTime(0.25, this.context.currentTime);

      // Master gain
      this.masterGain = this.context.createGain();
      this.masterGain.gain.value = this._volume;

      // Simple reverb via convolver
      this.convolver = this.context.createConvolver();
      this.convolver.buffer = this.createReverbImpulse(1.5, 2.0);

      // Routing: masterGain -> compressor -> destination
      //          masterGain -> convolver (wet) -> compressor
      const reverbGain = this.context.createGain();
      reverbGain.gain.value = 0.15; // subtle reverb

      this.masterGain.connect(this.compressor);
      this.masterGain.connect(this.convolver);
      this.convolver.connect(reverbGain);
      reverbGain.connect(this.compressor);
      this.compressor.connect(this.context.destination);

      if (this.context.state === 'suspended') {
        await this.context.resume();
      }

      this.initialized = true;
      return true;
    } catch {
      console.error('Web Audio API not supported');
      return false;
    }
  }

  private createReverbImpulse(duration: number, decay: number): AudioBuffer {
    const ctx = this.context!;
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * duration;
    const impulse = ctx.createBuffer(2, length, sampleRate);

    for (let channel = 0; channel < 2; channel++) {
      const data = impulse.getChannelData(channel);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
      }
    }

    return impulse;
  }

  setVolume(value: number) {
    this._volume = Math.max(0, Math.min(1, value));
    if (this.masterGain && this.context) {
      this.masterGain.gain.setTargetAtTime(
        this._muted ? 0 : this._volume,
        this.context.currentTime,
        0.01
      );
    }
  }

  setMuted(muted: boolean) {
    this._muted = muted;
    if (this.masterGain && this.context) {
      this.masterGain.gain.setTargetAtTime(
        muted ? 0 : this._volume,
        this.context.currentTime,
        0.01
      );
    }
  }

  setSustain(sustain: boolean) {
    this._sustain = sustain;
    if (!sustain) {
      this.sustainedNotes.forEach((note, key) => {
        this.releaseNote(note);
        this.sustainedNotes.delete(key);
      });
    }
  }

  noteOn(noteLabel: string, velocity = 0.8): number {
    if (!this.context || !this.masterGain) return Date.now();

    // Stop existing note if playing
    this.noteOff(noteLabel);

    const freq = noteToFrequency(noteLabel);
    const now = this.context.currentTime;

    // Low-pass filter that opens with velocity — brighter at higher velocity
    const filterNode = this.context.createBiquadFilter();
    filterNode.type = 'lowpass';
    filterNode.frequency.setValueAtTime(800 + velocity * 4000, now);
    filterNode.frequency.exponentialRampToValueAtTime(400 + velocity * 800, now + 2.0);
    filterNode.Q.setValueAtTime(1.2, now);

    // Note gain node with piano ADSR
    const gainNode = this.context.createGain();
    const attackTime = 0.003;
    const decayTime = 0.4;
    const sustainLevel = velocity * 0.18;

    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(velocity * 0.45, now + attackTime);
    gainNode.gain.exponentialRampToValueAtTime(
      Math.max(sustainLevel, 0.001),
      now + attackTime + decayTime
    );
    // Slow natural decay
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 6.0);

    // Create layered oscillators for rich piano timbre
    const oscillators: OscillatorNode[] = [];

    // 1. Fundamental — sine wave (warm body)
    const osc1 = this.context.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);
    const gain1 = this.context.createGain();
    gain1.gain.setValueAtTime(0.6, now);
    osc1.connect(gain1);
    gain1.connect(gainNode);
    oscillators.push(osc1);

    // 2. Slight detune — triangle (warmth + chorus)
    const osc2 = this.context.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq, now);
    osc2.detune.setValueAtTime(3, now); // subtle chorus
    const gain2 = this.context.createGain();
    gain2.gain.setValueAtTime(0.25, now);
    osc2.connect(gain2);
    gain2.connect(gainNode);
    oscillators.push(osc2);

    // 3. 2nd harmonic (octave) — adds brightness
    const osc3 = this.context.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(freq * 2, now);
    const gain3 = this.context.createGain();
    gain3.gain.setValueAtTime(0.12, now);
    // 2nd harmonic decays faster
    gain3.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
    osc3.connect(gain3);
    gain3.connect(gainNode);
    oscillators.push(osc3);

    // 4. 3rd harmonic (adds character)
    const osc4 = this.context.createOscillator();
    osc4.type = 'sine';
    osc4.frequency.setValueAtTime(freq * 3, now);
    const gain4 = this.context.createGain();
    gain4.gain.setValueAtTime(0.04, now);
    gain4.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
    osc4.connect(gain4);
    gain4.connect(gainNode);
    oscillators.push(osc4);

    // 5. Hammer attack — short noise burst for percussive feel
    const noiseLength = 0.04;
    const noiseBuffer = this.context.createBuffer(1, this.context.sampleRate * noiseLength, this.context.sampleRate);
    const noiseData = noiseBuffer.getChannelData(0);
    for (let i = 0; i < noiseData.length; i++) {
      noiseData[i] = (Math.random() * 2 - 1) * 0.3;
    }
    const noiseSource = this.context.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    const noiseGain = this.context.createGain();
    noiseGain.gain.setValueAtTime(velocity * 0.15, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + noiseLength);
    const noiseFilter = this.context.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.setValueAtTime(freq * 4, now);
    noiseFilter.Q.setValueAtTime(0.5, now);
    noiseSource.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(gainNode);
    noiseSource.start(now);

    // Route through filter to master
    gainNode.connect(filterNode);
    filterNode.connect(this.masterGain);

    // Start all oscillators
    oscillators.forEach((osc) => osc.start(now));

    const startTime = Date.now();
    this.activeNotes.set(noteLabel, { oscillators, gainNode, filterNode, startTime });

    return startTime;
  }

  noteOff(noteLabel: string): number | undefined {
    const active = this.activeNotes.get(noteLabel);
    if (!active) return undefined;

    this.activeNotes.delete(noteLabel);

    if (this._sustain) {
      this.sustainedNotes.set(noteLabel, active);
    } else {
      this.releaseNote(active);
    }

    return active.startTime;
  }

  private releaseNote(note: ActiveNote) {
    if (!this.context) return;
    const now = this.context.currentTime;
    const releaseTime = 0.4;

    note.gainNode.gain.cancelScheduledValues(now);
    note.gainNode.gain.setValueAtTime(note.gainNode.gain.value, now);
    note.gainNode.gain.exponentialRampToValueAtTime(0.0001, now + releaseTime);

    note.oscillators.forEach((osc) => {
      try { osc.stop(now + releaseTime + 0.05); } catch {}
    });
  }

  isSupported(): boolean {
    return typeof window !== 'undefined' &&
      !!(window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext);
  }

  dispose() {
    this.activeNotes.forEach((note) => {
      note.oscillators.forEach((osc) => { try { osc.stop(); } catch {} });
    });
    this.activeNotes.clear();
    this.sustainedNotes.forEach((note) => {
      note.oscillators.forEach((osc) => { try { osc.stop(); } catch {} });
    });
    this.sustainedNotes.clear();

    if (this.context) {
      this.context.close();
      this.context = null;
    }
    this.initialized = false;
  }
}

// Singleton
let engineInstance: AudioEngine | null = null;

export function getAudioEngine(): AudioEngine {
  if (!engineInstance) {
    engineInstance = new AudioEngine();
  }
  return engineInstance;
}

export type { AudioEngine };
