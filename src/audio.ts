// Procedural Web Audio API Synthesizer for PETER GRIFFIN: CYBER APOCALYPSE 2077
// Dynamic cyberpunk synthwave music (Explore / Wave Siege / Boss) + 20+ punchy retro-cyber SFX

export type MusicMode = 'title' | 'explore' | 'wave' | 'boss' | 'silent';

class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  public muted = false;
  public musicVolume = 0.28;
  public sfxVolume = 0.45;

  private musicMode: MusicMode = 'silent';
  private stepTimer: number | null = null;
  private stepIndex = 0;

  public unlock(): void {
    if (typeof window === 'undefined') return;
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return;
    }
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : 1;
    this.masterGain.connect(this.ctx.destination);

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = this.musicVolume;
    this.musicGain.connect(this.masterGain);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = this.sfxVolume;
    this.sfxGain.connect(this.masterGain);

    // Pre-build white noise buffer for explosions, gunfire, rain, impacts
    const length = this.ctx.sampleRate * 1.5;
    this.noiseBuffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    if (this.musicMode !== 'silent') {
      this.startSequencer();
    }
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(mute ? 0 : 1, this.ctx.currentTime, 0.03);
    }
  }

  public setMusicVolume(v: number): void {
    this.musicVolume = Math.max(0, Math.min(1, v));
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(this.musicVolume, this.ctx.currentTime, 0.03);
    }
  }

  public setSfxVolume(v: number): void {
    this.sfxVolume = Math.max(0, Math.min(1, v));
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(this.sfxVolume, this.ctx.currentTime, 0.03);
    }
  }

  public setMusicMode(mode: MusicMode): void {
    if (this.musicMode === mode) return;
    this.musicMode = mode;
    this.stepIndex = 0;
    this.stopSequencer();
    if (mode !== 'silent' && this.ctx) {
      this.startSequencer();
    }
  }

  private stopSequencer(): void {
    if (this.stepTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
  }

  private startSequencer(): void {
    this.stopSequencer();
    const bpm =
      this.musicMode === 'boss'
        ? 148
        : this.musicMode === 'wave'
          ? 132
          : this.musicMode === 'title'
            ? 104
            : 96;
    const stepMs = (60 / bpm / 4) * 1000;
    this.stepTimer = window.setInterval(() => this.tickMusic(), stepMs);
  }

  private midiToFreq(midi: number): number {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  private tickMusic(): void {
    if (!this.ctx || !this.musicGain || this.muted || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const s = this.stepIndex % 32;
    this.stepIndex++;

    // Basslines (Cyberpunk D-minor / Phrygian)
    const exploreBass = [38, 0, 38, 0, 41, 0, 38, 0, 45, 0, 43, 0, 41, 0, 36, 0, 38, 0, 38, 0, 46, 0, 45, 0, 43, 0, 41, 0, 40, 0, 38, 0];
    const waveBass = [38, 38, 50, 38, 41, 41, 53, 41, 45, 45, 57, 45, 43, 43, 41, 40, 38, 38, 50, 38, 46, 46, 58, 46, 45, 45, 43, 43, 41, 40, 38, 36];
    const bossBass = [38, 38, 39, 38, 45, 38, 44, 38, 38, 38, 46, 45, 43, 41, 39, 38, 36, 36, 39, 36, 43, 36, 41, 36, 38, 39, 41, 43, 45, 46, 45, 39];

    const bassSeq =
      this.musicMode === 'boss'
        ? bossBass
        : this.musicMode === 'wave'
          ? waveBass
          : exploreBass;
    const bassNote = bassSeq[s];

    if (bassNote > 0) {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(this.midiToFreq(bassNote), now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(this.musicMode === 'boss' ? 780 : 480, now);
      filter.frequency.exponentialRampToValueAtTime(140, now + 0.16);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + 0.19);
    }

    // Lead arpeggio
    const leadExplore = [62, 0, 0, 65, 0, 0, 69, 0, 67, 0, 65, 0, 62, 0, 0, 0, 62, 0, 65, 0, 70, 0, 69, 0, 67, 0, 0, 64, 62, 0, 0, 0];
    const leadWave = [74, 0, 77, 74, 81, 0, 79, 77, 74, 72, 74, 0, 69, 72, 74, 0, 74, 0, 77, 81, 82, 0, 81, 79, 77, 76, 74, 72, 74, 0, 69, 0];
    const leadBoss = [74, 75, 74, 69, 74, 75, 81, 79, 74, 75, 74, 70, 79, 77, 75, 74, 72, 74, 75, 77, 79, 77, 75, 74, 81, 0, 82, 0, 81, 79, 75, 74];

    const leadSeq =
      this.musicMode === 'boss'
        ? leadBoss
        : this.musicMode === 'wave'
          ? leadWave
          : leadExplore;
    const leadNote = leadSeq[s];
    if (leadNote > 0 && (this.musicMode !== 'title' || s % 2 === 0)) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = this.musicMode === 'explore' || this.musicMode === 'title' ? 'triangle' : 'square';
      osc.frequency.setValueAtTime(this.midiToFreq(leadNote), now);
      gain.gain.setValueAtTime(this.musicMode === 'explore' ? 0.08 : 0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(gain);
      gain.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + 0.17);
    }

    // Synthwave drums
    const kickSteps = this.musicMode === 'explore' ? [0, 8, 16, 24] : [0, 4, 8, 12, 16, 20, 24, 28];
    if (kickSteps.includes(s)) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(135, now);
      osc.frequency.exponentialRampToValueAtTime(38, now + 0.11);
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      osc.connect(gain);
      gain.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + 0.14);
    }
    if ((s === 4 || s === 12 || s === 20 || s === 28) && this.noiseBuffer && this.musicMode !== 'title') {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 1200;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain);
      src.start(now);
      src.stop(now + 0.1);
    }
  }

  public playSfx(
    kind:
      | 'shoot'
      | 'shotgun'
      | 'plasma'
      | 'railgun'
      | 'laser'
      | 'flame'
      | 'rocket'
      | 'explosion'
      | 'shock'
      | 'hit'
      | 'crit'
      | 'hurt'
      | 'jump'
      | 'dash'
      | 'mine'
      | 'break'
      | 'build'
      | 'upgrade'
      | 'pickup'
      | 'levelup'
      | 'boss_roar'
      | 'ui_click'
      | 'dialogue'
      | 'emp'
      | 'beer'
      | 'peter_laugh'
      | 'burp'
      | 'grok_arrival'
      | 'grok_core'
      | 'grok_phase'
  ): void {
    if (!this.ctx || !this.sfxGain || this.muted || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;

    const tone = (
      type: OscillatorType,
      f1: number,
      f2: number,
      dur: number,
      vol = 0.25,
      delay = 0
    ) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f1, now + delay);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, f2), now + delay + dur);
      gain.gain.setValueAtTime(vol, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + delay);
      osc.stop(now + delay + dur + 0.01);
    };

    const noise = (dur: number, freq: number, filterType: BiquadFilterType, vol = 0.25) => {
      if (!this.ctx || !this.sfxGain || !this.noiseBuffer) return;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(freq, now);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);
      src.start(now);
      src.stop(now + dur + 0.01);
    };

    switch (kind) {
      case 'shoot':
        tone('square', 380, 90, 0.07, 0.18);
        noise(0.06, 1500, 'bandpass', 0.16);
        break;
      case 'shotgun':
        tone('sawtooth', 190, 45, 0.15, 0.26);
        noise(0.16, 700, 'lowpass', 0.32);
        break;
      case 'plasma':
        tone('sawtooth', 920, 240, 0.11, 0.2);
        tone('sine', 1400, 420, 0.09, 0.12);
        break;
      case 'railgun':
        tone('sawtooth', 1800, 120, 0.24, 0.28);
        noise(0.18, 2200, 'highpass', 0.24);
        break;
      case 'laser':
        tone('sawtooth', 1200, 700, 0.06, 0.11);
        break;
      case 'flame':
        noise(0.12, 420, 'bandpass', 0.14);
        break;
      case 'rocket':
        tone('sawtooth', 260, 80, 0.18, 0.18);
        noise(0.22, 600, 'bandpass', 0.16);
        break;
      case 'explosion':
        tone('sine', 120, 26, 0.38, 0.42);
        noise(0.42, 480, 'lowpass', 0.42);
        break;
      case 'shock':
        tone('square', 1600, 320, 0.08, 0.16);
        tone('sawtooth', 850, 2100, 0.06, 0.12, 0.02);
        break;
      case 'hit':
        tone('triangle', 280, 110, 0.05, 0.16);
        break;
      case 'crit':
        tone('square', 740, 1480, 0.1, 0.22);
        tone('sine', 1100, 400, 0.08, 0.15, 0.03);
        break;
      case 'hurt':
        tone('sawtooth', 190, 70, 0.18, 0.28);
        noise(0.12, 600, 'lowpass', 0.18);
        break;
      case 'jump':
        tone('square', 220, 480, 0.11, 0.14);
        break;
      case 'dash':
        tone('sawtooth', 620, 180, 0.14, 0.18);
        noise(0.14, 1800, 'highpass', 0.14);
        break;
      case 'mine':
        tone('triangle', 680, 320, 0.05, 0.16);
        break;
      case 'break':
        tone('square', 180, 60, 0.12, 0.2);
        noise(0.12, 900, 'bandpass', 0.22);
        break;
      case 'build':
        tone('square', 320, 640, 0.09, 0.18);
        tone('triangle', 480, 960, 0.1, 0.16, 0.06);
        break;
      case 'upgrade':
        tone('triangle', 440, 660, 0.1, 0.2);
        tone('triangle', 660, 880, 0.12, 0.2, 0.08);
        tone('triangle', 880, 1320, 0.18, 0.22, 0.16);
        break;
      case 'pickup':
        tone('sine', 660, 990, 0.08, 0.15);
        break;
      case 'levelup':
        [523, 659, 784, 1046].forEach((f, idx) => {
          tone('square', f, f * 1.02, 0.16, 0.18, idx * 0.09);
        });
        break;
      case 'boss_roar':
        tone('sawtooth', 140, 38, 0.65, 0.4);
        tone('square', 92, 28, 0.7, 0.32, 0.05);
        noise(0.6, 350, 'lowpass', 0.35);
        break;
      case 'ui_click':
        tone('sine', 780, 520, 0.04, 0.12);
        break;
      case 'dialogue':
        tone('square', 420 + Math.random() * 140, 360, 0.03, 0.07);
        break;
      case 'emp':
        tone('sawtooth', 1500, 60, 0.45, 0.32);
        tone('sine', 240, 880, 0.3, 0.24, 0.04);
        noise(0.35, 2400, 'bandpass', 0.22);
        break;
      case 'beer':
        tone('sine', 300, 620, 0.1, 0.2);
        tone('sine', 450, 880, 0.12, 0.18, 0.09);
        break;
      case 'peter_laugh':
        this.playPeterLaugh();
        break;
      case 'burp':
        this.playBurp();
        break;
      case 'grok_arrival':
        // Deep ominous sub-bass cyber horn + electric blue plasma surge!
        tone('sawtooth', 98, 36, 0.95, 0.42);
        tone('triangle', 146, 52, 0.85, 0.34, 0.08);
        tone('sine', 220, 880, 0.55, 0.18, 0.25);
        noise(0.75, 1100, 'bandpass', 0.26);
        break;
      case 'grok_core':
        // Crystalline electric-blue Energy Core charge + discharge!
        tone('sine', 320, 1480, 0.45, 0.28);
        tone('sawtooth', 160, 740, 0.4, 0.22, 0.06);
        noise(0.32, 2600, 'highpass', 0.24);
        break;
      case 'grok_phase':
        // Reality-tearing metallic phase shift roar!
        tone('sawtooth', 180, 44, 0.72, 0.44);
        tone('square', 640, 120, 0.5, 0.26, 0.05);
        tone('sine', 960, 220, 0.45, 0.22, 0.12);
        noise(0.6, 1600, 'bandpass', 0.32);
        break;
    }
  }

  // Signature recognizable Peter Griffin staccato nasal laugh ("He-he-he-he-he-he-he!")
  public playPeterLaugh(): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    // Characteristic rapid nasal "heh-heh-heh-heh-heh-heh-hehhh" cadence
    const syllables = [
      { t: 0.0, f: 220, d: 0.075, g: 0.24 },
      { t: 0.095, f: 248, d: 0.075, g: 0.26 },
      { t: 0.19, f: 222, d: 0.075, g: 0.25 },
      { t: 0.285, f: 252, d: 0.075, g: 0.27 },
      { t: 0.38, f: 224, d: 0.075, g: 0.24 },
      { t: 0.475, f: 246, d: 0.08, g: 0.22 },
      { t: 0.575, f: 205, d: 0.13, g: 0.19 }
    ];

    for (const s of syllables) {
      const osc = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const formant1 = this.ctx.createBiquadFilter();
      const formant2 = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc2.type = 'triangle';
      const st = now + s.t;
      osc.frequency.setValueAtTime(s.f * 0.96, st);
      osc.frequency.exponentialRampToValueAtTime(s.f * 1.07, st + s.d * 0.45);
      osc.frequency.exponentialRampToValueAtTime(s.f * 0.92, st + s.d);

      osc2.frequency.setValueAtTime(s.f * 2.0, st);
      osc2.frequency.exponentialRampToValueAtTime(s.f * 1.85, st + s.d);

      // Dual nasal formant shaping ("eh/heh" vowel!)
      formant1.type = 'bandpass';
      formant1.frequency.setValueAtTime(660, st);
      formant1.Q.setValueAtTime(4.2, st);

      formant2.type = 'peaking';
      formant2.frequency.setValueAtTime(1650, st);
      formant2.Q.setValueAtTime(3.0, st);
      formant2.gain.setValueAtTime(8, st);

      gain.gain.setValueAtTime(0.0001, st);
      gain.gain.linearRampToValueAtTime(s.g, st + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, st + s.d);

      osc.connect(formant1);
      osc2.connect(formant1);
      formant1.connect(formant2);
      formant2.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(st);
      osc2.start(st);
      osc.stop(st + s.d + 0.02);
      osc2.stop(st + s.d + 0.02);
    }
  }

  // Comedic low resonant burp + bubble pops for Peter's boss intro reaction!
  public playBurp(): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    const bp = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(105, now);
    osc.frequency.exponentialRampToValueAtTime(64, now + 0.52);

    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(28, now);
    lfoGain.gain.setValueAtTime(18, now);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(320, now);
    bp.frequency.linearRampToValueAtTime(190, now + 0.52);
    bp.Q.setValueAtTime(3.2, now);

    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.36, now + 0.06);
    g.gain.setValueAtTime(0.32, now + 0.34);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.58);

    osc.connect(bp);
    bp.connect(g);
    g.connect(this.sfxGain);

    osc.start(now);
    lfo.start(now);
    osc.stop(now + 0.6);
    lfo.stop(now + 0.6);

    // 3 cheeky bubble pops right after!
    [0.42, 0.52, 0.63].forEach((dt, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const b = this.ctx.createOscillator();
      const bg = this.ctx.createGain();
      const st = now + dt;
      b.type = 'sine';
      b.frequency.setValueAtTime(280 + idx * 90, st);
      b.frequency.exponentialRampToValueAtTime(640 + idx * 120, st + 0.065);
      bg.gain.setValueAtTime(0.14, st);
      bg.gain.exponentialRampToValueAtTime(0.001, st + 0.07);
      b.connect(bg);
      bg.connect(this.sfxGain);
      b.start(st);
      b.stop(st + 0.08);
    });
  }
}

export const audio = new AudioEngine();
