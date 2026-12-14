// Deep harmonic series rooted on D3 (146.83 Hz) and e-ratio shimmer overtones
const NAPIER_DEEP_HZ = [
  146.83, 220.00, 293.66, 399.13, // 146.83 * e ≈ 399.13 Hz
  440.00, 587.33, 659.25, 798.26, // 293.66 * e ≈ 798.26 Hz
];

// Pentatonic + e-harmonic crystalline bubble frequencies for underwater melody
const ABYSSAL_BUBBLE_HZ = [
  293.66, 329.63, 399.13, 440.00, 523.25, 587.33, 659.25, 798.26, 880.00, 1085.0,
];

// Celestial D-Lydian + 2.718 e-ratio Stardust Celesta scale for the singing galaxy
const STARDUST_MELODY_HZ = [
  293.66, // D4
  329.63, // E4
  370.00, // F#4
  399.13, // D3 * e
  440.00, // A4
  493.88, // B4
  554.37, // C#5
  587.33, // D5
  659.25, // E5
  739.99, // F#5
  798.26, // D4 * e
  880.00, // A5
  987.77, // B5
  1174.66, // D6
];

// Poetic melodic phrases (indices into STARDUST_MELODY_HZ) that the galaxy occasionally sings
const GALAXY_SONG_PHRASES: number[][] = [
  [0, 4, 7, 8, 11],
  [7, 6, 4, 2, 0],
  [2, 4, 6, 9, 7],
  [4, 7, 10, 11, 13],
  [11, 9, 7, 4, 3, 0],
];

// Bright, translucent Crystalline Glass Bell & Jewel Snow scale (Sparkling E-Major9 / Lydian upper register + 2.718 harmonics)
const AURORA_HARP_HZ = [
  523.25,  // C5 (bright crystal root)
  587.33,  // D5
  659.25,  // E5
  739.99,  // F#5 (Lydian sparkle)
  783.99,  // G5
  880.00,  // A5
  987.77,  // B5
  1046.50, // C6 (jewel octave)
  1174.66, // D6
  1318.51, // E6
  1479.98, // F#6 (luminous prism)
  1567.98, // G6
  1760.00, // A6
  1975.53, // B6 (diamond dust bell)
];

// Luminous, uplifting melodic phrases sung by the moonlight & melting jewel snow crystals
const AURORA_SONG_PHRASES: number[][] = [
  [0, 2, 4, 6, 7, 9],
  [2, 4, 6, 9, 11, 9],
  [4, 6, 7, 10, 9, 7],
  [7, 9, 11, 10, 7, 4],
  [0, 4, 7, 8, 11, 13],
];

// Translucent Amber Kalimba & Suikinkutsu (水琴窟) Water-Drop Music Box scale (G-Lydian / Major9 + 2.718 harmonics)
const RAINDROP_KALIMBA_HZ = [
  523.25,  // C5
  587.33,  // D5
  659.25,  // E5
  739.99,  // F#5
  783.99,  // G5 (amber water drop root)
  880.00,  // A5
  987.77,  // B5
  1046.50, // C6
  1174.66, // D6
  1318.51, // E6
  1479.98, // F#6
  1567.98, // G6 (suikinkutsu high chime)
  1760.00, // A6
  1975.53, // B6 (crystal droplet bell)
];

// Poetic water-ripple phrases sung by the Suikinkutsu & Kalimba music box
const RAINDROP_SONG_PHRASES: number[][] = [
  [4, 5, 6, 8, 9, 11],
  [0, 2, 4, 6, 8, 6],
  [4, 6, 8, 11, 9, 6],
  [2, 4, 5, 8, 6, 4],
  [4, 8, 9, 11, 12, 13],
];

// Crystalline Hawking Radiation & Photon Sphere Prism scale (Luminous D-Lydian / Major9 + 2.718 relativistic overtones)
const BLACKHOLE_PRISM_HZ = [
  587.33,  // D5 (Photon sphere root)
  659.25,  // E5
  739.99,  // F#5
  798.26,  // D4 * e (2.718 relativistic harmonic)
  880.00,  // A5
  987.77,  // B5
  1108.73, // C#6
  1174.66, // D6 (ISCO octave)
  1318.51, // E6
  1479.98, // F#6 (Lydian prism)
  1596.52, // D5 * e (Hawking pair chime)
  1760.00, // A6
  1975.53, // B6
  2349.32, // D7 (Singularity starlight bell)
];

// Relativistic orbital resonance phrases sung by the Photon Sphere & Hawking Radiation
const BLACKHOLE_SONG_PHRASES: number[][] = [
  [0, 3, 4, 7, 9, 11],
  [4, 5, 7, 9, 12, 10],
  [0, 2, 4, 6, 7, 9],
  [7, 9, 10, 11, 9, 7],
  [3, 4, 7, 10, 11, 13],
];

class NapierSoundEngine {
  private ctx: AudioContext | null = null;
  private convolver: ConvolverNode | null = null;
  private reverbWetGain: GainNode | null = null;
  private dryBus: GainNode | null = null;
  private lastNoteTime = 0;
  private currentWarmth = 0.65;
  private currentAbyssalTone = 0.68;
  private currentGalaxyShimmer = 0.85;
  private currentGalaxyDrone = 0.12;
  private currentAuroraHarp = 0.85;
  private currentAuroraWind = 0.28;
  private currentRaindropMelody = 0.86;
  private currentRaindropShower = 0.32;
  private currentBlackholeMelody = 0.88;
  private currentBlackholeGravWave = 0.24;
  private currentReverb = 0.95;
  private melodyStepIndex = 0;
  private auroraStepIndex = 0;
  private raindropStepIndex = 4;
  private blackholeStepIndex = 0;
  private lastStarPulseMs = 0;
  private lastStarPulsePitch = 0.5;
  private lastAuroraPulseMs = 0;
  private lastAuroraPulsePitch = 0.5;
  private lastRaindropPulseMs = 0;
  private lastRaindropPulsePitch = 0.5;
  private lastBlackholePulseMs = 0;
  private lastBlackholePulsePitch = 0.5;

  private droneNodes: {
    osc1: OscillatorNode;
    osc2: OscillatorNode;
    lfo: OscillatorNode;
    masterGain: GainNode;
  } | null = null;

  private bonfireNodes: {
    rumbleSource: AudioBufferSourceNode;
    lowpass: BiquadFilterNode;
    rumbleGain: GainNode;
    masterGain: GainNode;
    crackleTimer: number;
  } | null = null;

  private abyssalNodes: {
    currentSource: AudioBufferSourceNode;
    bandpass: BiquadFilterNode;
    swellLfo: OscillatorNode;
    currentGain: GainNode;
    masterGain: GainNode;
    bubbleTimer: number;
  } | null = null;

  private galaxyNodes: {
    padOsc1: OscillatorNode;
    padOsc2: OscillatorNode;
    padOsc3: OscillatorNode;
    padLfo: OscillatorNode;
    padFilter: BiquadFilterNode;
    padGain: GainNode;
    masterGain: GainNode;
    melodyTimer: number;
  } | null = null;

  private auroraNodes: {
    windSource: AudioBufferSourceNode;
    windFilter: BiquadFilterNode;
    windLfo: OscillatorNode;
    windGain: GainNode;
    icePadOsc1: OscillatorNode;
    icePadOsc2: OscillatorNode;
    icePadGain: GainNode;
    masterGain: GainNode;
    harpTimer: number;
  } | null = null;

  private raindropNodes: {
    rainSource: AudioBufferSourceNode;
    rainFilter: BiquadFilterNode;
    rainLfo: OscillatorNode;
    rainGain: GainNode;
    patterTimer: number;
    kalimbaTimer: number;
    masterGain: GainNode;
  } | null = null;

  private blackholeNodes: {
    gravSource: AudioBufferSourceNode;
    gravFilter: BiquadFilterNode;
    gravLfo: OscillatorNode;
    gravGain: GainNode;
    horizonOsc1: OscillatorNode;
    horizonOsc2: OscillatorNode;
    horizonGain: GainNode;
    prismTimer: number;
    masterGain: GainNode;
  } | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.setupSpatialReverb(this.ctx);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /**
   * Builds a stereo e-decay (2.718s time constant) impulse response for deep spatial reverb
   */
  private setupSpatialReverb(ctx: AudioContext): void {
    const duration = 4.0;
    const length = Math.floor(ctx.sampleRate * duration);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const channelData = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const t = i / ctx.sampleRate;
        // Exponential decay governed by Napier's constant e^(-t * 1.95)
        const env = Math.pow(Math.E, -t * 1.95);
        channelData[i] = (Math.random() * 2 - 1) * env * 0.45;
      }
    }

    const convolver = ctx.createConvolver();
    convolver.buffer = impulse;

    const wetGain = ctx.createGain();
    wetGain.gain.setValueAtTime(this.currentReverb * 0.88, ctx.currentTime);

    const dryBus = ctx.createGain();
    dryBus.gain.setValueAtTime(1.0, ctx.currentTime);

    convolver.connect(wetGain).connect(ctx.destination);
    dryBus.connect(ctx.destination);

    this.convolver = convolver;
    this.reverbWetGain = wetGain;
    this.dryBus = dryBus;
  }

  private connectWithReverb(node: AudioNode): void {
    if (!this.ctx) return;
    if (this.dryBus) {
      node.connect(this.dryBus);
    } else {
      node.connect(this.ctx.destination);
    }
    if (this.convolver) {
      node.connect(this.convolver);
    }
  }

  public unlockAudio(): void {
    this.ensureContext();
  }

  public setReverbDepth(depth: number): void {
    this.currentReverb = Math.max(0, Math.min(1, depth));
    if (this.ctx && this.reverbWetGain) {
      this.reverbWetGain.gain.setTargetAtTime(
        this.currentReverb * 0.92,
        this.ctx.currentTime,
        0.08
      );
    }
  }

  public setBonfireWarmth(warmth: number): void {
    this.currentWarmth = Math.max(0.05, Math.min(1, warmth));
    if (this.ctx && this.bonfireNodes) {
      const now = this.ctx.currentTime;
      this.bonfireNodes.lowpass.frequency.setTargetAtTime(
        150 + this.currentWarmth * 190,
        now,
        0.1
      );
      this.bonfireNodes.rumbleGain.gain.setTargetAtTime(
        0.08 + this.currentWarmth * 0.16,
        now,
        0.1
      );
    }
  }

  public setAbyssalDepthTone(tone: number): void {
    this.currentAbyssalTone = Math.max(0.05, Math.min(1, tone));
    if (this.ctx && this.abyssalNodes) {
      const now = this.ctx.currentTime;
      const baseCutoff = 320 - this.currentAbyssalTone * 165;
      this.abyssalNodes.bandpass.frequency.setTargetAtTime(baseCutoff, now, 0.15);
      this.abyssalNodes.currentGain.gain.setTargetAtTime(
        0.11 + this.currentAbyssalTone * 0.12,
        now,
        0.15
      );
    }
  }

  public setGalaxyShimmer(shimmer: number): void {
    this.currentGalaxyShimmer = Math.max(0.05, Math.min(1, shimmer));
  }

  public setGalaxyNebulaDrone(drone: number): void {
    this.currentGalaxyDrone = Math.max(0, Math.min(1, drone));
    if (this.ctx && this.galaxyNodes) {
      const now = this.ctx.currentTime;
      // 0% = 0.00001 (completely silent background hum), 100% = 0.065 (warm sleepy cosmic drone)
      const targetGain =
        this.currentGalaxyDrone <= 0.01
          ? 0.00001
          : this.currentGalaxyDrone * 0.065;
      this.galaxyNodes.padGain.gain.setTargetAtTime(targetGain, now, 0.12);
      this.galaxyNodes.padFilter.frequency.setTargetAtTime(
        180 + this.currentGalaxyDrone * 320,
        now,
        0.15
      );
    }
  }

  /**
   * Returns real-time visual pulse intensity (0..1) and normalized pitch (0..1) of the singing stars
   * so the 3D Constellation Lines pulse in sync with the melody!
   */
  public getStarMelodyPulse(): { intensity: number; pitchNorm: number } {
    const elapsedSec = (performance.now() - this.lastStarPulseMs) * 0.001;
    if (elapsedSec < 0 || elapsedSec > 1.8) {
      return { intensity: 0, pitchNorm: this.lastStarPulsePitch };
    }
    const intensity = Math.exp(-elapsedSec * 2.4);
    return { intensity, pitchNorm: this.lastStarPulsePitch };
  }

  /**
   * Plays a deep, warm e-ratio harmonic resonance with spatial reverb
   */
  public playNapierResonance(
    normX: number,
    normY: number,
    enabled: boolean,
    minIntervalMs = 95
  ): void {
    if (!enabled) return;
    const nowMs = performance.now();
    if (nowMs - this.lastNoteTime < minIntervalMs) return;
    this.lastNoteTime = nowMs;

    const ctx = this.ensureContext();
    if (!ctx) return;

    const clampedX = Math.max(0, Math.min(0.999, normX));
    const clampedY = Math.max(0, Math.min(1, normY));
    const idx =
      Math.floor(((1 - clampedY) * 0.7 + clampedX * 0.3) * NAPIER_DEEP_HZ.length) %
      NAPIER_DEEP_HZ.length;
    const rootFreq = NAPIER_DEEP_HZ[Math.max(0, idx)];
    const eHarmonicFreq = rootFreq * Math.E * 0.5;

    const now = ctx.currentTime;

    const subOsc = ctx.createOscillator();
    const glassOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    const glassGain = ctx.createGain();

    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(rootFreq, now);

    glassOsc.type = 'sine';
    glassOsc.frequency.setValueAtTime(eHarmonicFreq, now);
    glassOsc.frequency.exponentialRampToValueAtTime(eHarmonicFreq * 1.003, now + 1.8);

    subGain.gain.setValueAtTime(0.0001, now);
    subGain.gain.exponentialRampToValueAtTime(0.065, now + 0.03);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.1);

    glassGain.gain.setValueAtTime(0.0001, now);
    glassGain.gain.exponentialRampToValueAtTime(0.026, now + 0.02);
    glassGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.7);

    subOsc.connect(subGain);
    glassOsc.connect(glassGain);
    this.connectWithReverb(subGain);
    this.connectWithReverb(glassGain);

    subOsc.start(now);
    glassOsc.start(now);
    subOsc.stop(now + 2.2);
    glassOsc.stop(now + 1.8);
  }

  /**
   * Plays an interactive underwater bubble & harmonic water chime when touching/swimming
   */
  public playBubbleRipple(
    normX: number,
    normY: number,
    enabled: boolean,
    minIntervalMs = 110
  ): void {
    if (!enabled) return;
    const nowMs = performance.now();
    if (nowMs - this.lastNoteTime < minIntervalMs) return;
    this.lastNoteTime = nowMs;

    const ctx = this.ensureContext();
    if (!ctx) return;

    const clampedX = Math.max(0, Math.min(0.999, normX));
    const clampedY = Math.max(0, Math.min(1, normY));
    const idx =
      Math.floor(((1 - clampedY) * 0.65 + clampedX * 0.35) * ABYSSAL_BUBBLE_HZ.length) %
      ABYSSAL_BUBBLE_HZ.length;
    const baseFreq = ABYSSAL_BUBBLE_HZ[Math.max(0, idx)];
    const now = ctx.currentTime;

    const dropOsc = ctx.createOscillator();
    const dropGain = ctx.createGain();
    dropOsc.type = 'sine';
    dropOsc.frequency.setValueAtTime(baseFreq * 0.85, now);
    dropOsc.frequency.exponentialRampToValueAtTime(baseFreq * 1.38, now + 0.085);

    dropGain.gain.setValueAtTime(0.0001, now);
    dropGain.gain.exponentialRampToValueAtTime(0.048, now + 0.015);
    dropGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);

    const padOsc = ctx.createOscillator();
    const padGain = ctx.createGain();
    padOsc.type = 'sine';
    padOsc.frequency.setValueAtTime(baseFreq * 0.5, now);

    padGain.gain.setValueAtTime(0.0001, now);
    padGain.gain.exponentialRampToValueAtTime(0.032, now + 0.06);
    padGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);

    dropOsc.connect(dropGain);
    padOsc.connect(padGain);
    this.connectWithReverb(dropGain);
    this.connectWithReverb(padGain);

    dropOsc.start(now);
    padOsc.start(now);
    dropOsc.stop(now + 0.35);
    padOsc.stop(now + 2.3);
  }

  /**
   * Plays a crystalline starlight celesta/harp note when touching or scanning galaxy coordinates
   */
  public playStarlightTwinkle(
    normX: number,
    normY: number,
    enabled: boolean,
    minIntervalMs = 95
  ): void {
    if (!enabled) return;
    const nowMs = performance.now();
    if (nowMs - this.lastNoteTime < minIntervalMs) return;
    this.lastNoteTime = nowMs;

    const ctx = this.ensureContext();
    if (!ctx) return;

    const clampedX = Math.max(0, Math.min(0.999, normX));
    const clampedY = Math.max(0, Math.min(1, normY));
    const idx =
      Math.floor(((1 - clampedY) * 0.6 + clampedX * 0.4) * STARDUST_MELODY_HZ.length) %
      STARDUST_MELODY_HZ.length;
    const freq = STARDUST_MELODY_HZ[Math.max(0, idx)];
    this.triggerStarNote(ctx, freq, 0.046, 0);
  }

  /**
   * Synthesizes a single crystalline celesta / starlight harp note with e-ratio overtone
   */
  private triggerStarNote(
    ctx: AudioContext,
    freq: number,
    peakGain: number,
    delaySec = 0,
    targetBus?: GainNode
  ): void {
    const startTime = ctx.currentTime + delaySec;
    const pitchNorm = Math.max(0, Math.min(1, (freq - 290) / 890));
    if (delaySec <= 0.01) {
      this.lastStarPulseMs = performance.now();
      this.lastStarPulsePitch = pitchNorm;
    } else {
      window.setTimeout(() => {
        this.lastStarPulseMs = performance.now();
        this.lastStarPulsePitch = pitchNorm;
      }, delaySec * 1000);
    }

    // Fundamental pure crystal tone
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);

    // Warm e-ratio bell shimmer (f * e ≈ 2.718 * f) with rapid gentle decay
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * Math.E, startTime);

    // Sub-octave velvet warmth
    const oscSub = ctx.createOscillator();
    const gainSub = ctx.createGain();
    oscSub.type = 'triangle';
    oscSub.frequency.setValueAtTime(freq * 0.5, startTime);

    gain1.gain.setValueAtTime(0.0001, startTime);
    gain1.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.018);
    gain1.gain.exponentialRampToValueAtTime(0.0001, startTime + 2.5);

    gain2.gain.setValueAtTime(0.0001, startTime);
    gain2.gain.exponentialRampToValueAtTime(peakGain * 0.24, startTime + 0.008);
    gain2.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.65);

    gainSub.gain.setValueAtTime(0.0001, startTime);
    gainSub.gain.exponentialRampToValueAtTime(peakGain * 0.35, startTime + 0.04);
    gainSub.gain.exponentialRampToValueAtTime(0.0001, startTime + 2.8);

    osc1.connect(gain1);
    osc2.connect(gain2);
    oscSub.connect(gainSub);

    if (targetBus) {
      gain1.connect(targetBus);
      gain2.connect(targetBus);
      gainSub.connect(targetBus);
    } else {
      this.connectWithReverb(gain1);
      this.connectWithReverb(gain2);
      this.connectWithReverb(gainSub);
    }

    osc1.start(startTime);
    osc2.start(startTime);
    oscSub.start(startTime);

    osc1.stop(startTime + 2.6);
    osc2.stop(startTime + 0.7);
    oscSub.stop(startTime + 2.9);
  }

  /**
   * Plays a soft, crystalline clock bell chime (for periodic time chimes & timer completion)
   */
  public playClockBell(enabled: boolean, isTimerComplete = false): void {
    if (!enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = isTimerComplete
      ? [293.66, 399.13, 440.0, 587.33, 798.26] // 5-note e-ratio celestial arpeggio
      : [293.66, 440.0, 587.33]; // Gentle 3-note minute chime

    notes.forEach((freq, idx) => {
      const delay = idx * 0.16;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + delay);

      gain.gain.setValueAtTime(0.0001, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.045 / (idx * 0.4 + 1), now + delay + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 2.8);

      osc.connect(gain);
      this.connectWithReverb(gain);

      osc.start(now + delay);
      osc.stop(now + delay + 2.9);
    });
  }

  /**
   * Triggers a single organic wood/ember crackle pop scaled by bonfireWarmth
   */
  private triggerEmberPop(ctx: AudioContext, masterGain: GainNode): void {
    const now = ctx.currentTime;
    const duration = 0.014 + Math.random() * 0.032;
    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.exp((-i / bufferSize) * 5.8);
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(
      1100 + this.currentWarmth * 900 + Math.random() * 1800,
      now
    );
    filter.Q.setValueAtTime(2.4 + Math.random() * 3.0, now);

    const popGain = ctx.createGain();
    const peak = (0.04 + Math.random() * 0.11) * (0.45 + this.currentWarmth * 0.75);
    popGain.gain.setValueAtTime(peak, now);
    popGain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    noise.connect(filter).connect(popGain).connect(masterGain);
    noise.start(now);
    noise.stop(now + duration);
  }

  /**
   * Triggers a melodic underwater bubble or distant manta/whale harmonic call
   */
  private triggerAbyssalEvent(ctx: AudioContext, masterGain: GainNode): void {
    const now = ctx.currentTime;

    if (Math.random() < 0.18) {
      const whaleNotes = [146.83, 196.0, 220.0, 293.66, 399.13];
      const f0 = whaleNotes[Math.floor(Math.random() * whaleNotes.length)];
      const f1 = f0 * (Math.random() < 0.5 ? 1.25 : 1 / 1.18);
      const dur = 2.2 + Math.random() * 1.4;

      const osc = ctx.createOscillator();
      const sub = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(f0, now);
      osc.frequency.exponentialRampToValueAtTime(f1, now + dur * 0.85);

      sub.type = 'triangle';
      sub.frequency.setValueAtTime(f0 * 0.5, now);
      sub.frequency.exponentialRampToValueAtTime(f1 * 0.5, now + dur * 0.85);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(480, now);

      const peak = 0.032 * (0.5 + this.currentAbyssalTone * 0.6);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peak, now + dur * 0.35);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      osc.connect(filter);
      sub.connect(filter);
      filter.connect(gain);
      gain.connect(masterGain);
      if (this.convolver) {
        gain.connect(this.convolver);
      }

      osc.start(now);
      sub.start(now);
      osc.stop(now + dur + 0.05);
      sub.stop(now + dur + 0.05);
      return;
    }

    const freq =
      ABYSSAL_BUBBLE_HZ[Math.floor(Math.random() * ABYSSAL_BUBBLE_HZ.length)] *
      (1.12 - this.currentAbyssalTone * 0.25);
    const dur = 0.055 + Math.random() * 0.055;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 0.78, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.36, now + dur);

    const peak = (0.022 + Math.random() * 0.032) * (1.15 - this.currentAbyssalTone * 0.35);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + dur * 0.25);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.16);

    osc.connect(gain);
    gain.connect(masterGain);
    if (this.convolver) {
      gain.connect(this.convolver);
    }

    osc.start(now);
    osc.stop(now + dur + 0.18);
  }

  /**
   * Triggers a melodic Stardust Galaxy event (either a singing constellation phrase or a gentle logarithmic spiral note)
   */
  private triggerGalaxyMelodyEvent(ctx: AudioContext, masterGain: GainNode): void {
    const shimmer = this.currentGalaxyShimmer;

    // 32% chance: The galaxy sings a 4-5 note lyrical constellation phrase
    if (Math.random() < 0.32) {
      const phrase =
        GALAXY_SONG_PHRASES[
          Math.floor(Math.random() * GALAXY_SONG_PHRASES.length)
        ];
      phrase.forEach((noteIdx, step) => {
        const freq = STARDUST_MELODY_HZ[noteIdx % STARDUST_MELODY_HZ.length];
        const delay = step * (0.2718 + Math.random() * 0.07);
        const vel = (0.032 + shimmer * 0.022) / (1 + step * 0.11);
        this.triggerStarNote(ctx, freq, vel, delay, masterGain);
      });
      return;
    }

    // 68% chance: Gentle logarithmic walk along the Stardust scale so it feels like an endless cosmic music box
    const stepDelta = Math.random() < 0.62 ? 1 : Math.random() < 0.5 ? 2 : -1;
    this.melodyStepIndex =
      (this.melodyStepIndex + stepDelta + STARDUST_MELODY_HZ.length) %
      STARDUST_MELODY_HZ.length;
    const freq = STARDUST_MELODY_HZ[this.melodyStepIndex];
    const peak = 0.03 + shimmer * 0.022;
    this.triggerStarNote(ctx, freq, peak, 0, masterGain);

    // Occasional fifth/octave harmonic twin star
    if (Math.random() < 0.42 * shimmer) {
      const twinIdx = (this.melodyStepIndex + 4) % STARDUST_MELODY_HZ.length;
      this.triggerStarNote(
        ctx,
        STARDUST_MELODY_HZ[twinIdx],
        peak * 0.68,
        0.18,
        masterGain
      );
    }
  }

  /**
   * Toggles procedural cozy Bonfire Soundscape (warm hearth rumble + random wood crackles)
   */
  public setBonfireSound(active: boolean): void {
    if (!active) {
      if (this.bonfireNodes && this.ctx) {
        window.clearInterval(this.bonfireNodes.crackleTimer);
        const now = this.ctx.currentTime;
        this.bonfireNodes.masterGain.gain.setValueAtTime(
          this.bonfireNodes.masterGain.gain.value,
          now
        );
        this.bonfireNodes.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
        const nodesToStop = this.bonfireNodes;
        this.bonfireNodes = null;
        setTimeout(() => {
          try {
            nodesToStop.rumbleSource.stop();
          } catch {
            // ignore
          }
        }, 400);
      }
      return;
    }

    if (this.bonfireNodes) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const bufferSize = ctx.sampleRate * 3;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = output[i];
      output[i] *= 1.8;
    }

    const rumbleSource = ctx.createBufferSource();
    rumbleSource.buffer = noiseBuffer;
    rumbleSource.loop = true;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(150 + this.currentWarmth * 190, ctx.currentTime);

    const rumbleGain = ctx.createGain();
    rumbleGain.gain.setValueAtTime(0.08 + this.currentWarmth * 0.16, ctx.currentTime);

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.gain.exponentialRampToValueAtTime(0.58, ctx.currentTime + 0.6);

    rumbleSource.connect(lowpass).connect(rumbleGain).connect(masterGain);
    if (this.dryBus) {
      masterGain.connect(this.dryBus);
    } else {
      masterGain.connect(ctx.destination);
    }
    if (this.convolver) {
      const fireReverbSend = ctx.createGain();
      fireReverbSend.gain.value = 0.18;
      masterGain.connect(fireReverbSend).connect(this.convolver);
    }

    rumbleSource.start();

    const crackleTimer = window.setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running') return;
      const probability = 0.25 + this.currentWarmth * 0.55;
      if (Math.random() < probability) {
        this.triggerEmberPop(this.ctx, masterGain);
        if (Math.random() < 0.32 * this.currentWarmth) {
          setTimeout(() => {
            if (this.ctx && this.bonfireNodes) {
              this.triggerEmberPop(this.ctx, masterGain);
            }
          }, 50 + Math.random() * 85);
        }
      }
    }, 170);

    this.bonfireNodes = { rumbleSource, lowpass, rumbleGain, masterGain, crackleTimer };
  }

  /**
   * Toggles procedural Abyssal Underwater Soundscape (1/f ocean current + melodic rising bubbles + whale calls)
   */
  public setAbyssalSound(active: boolean): void {
    if (!active) {
      if (this.abyssalNodes && this.ctx) {
        window.clearInterval(this.abyssalNodes.bubbleTimer);
        const now = this.ctx.currentTime;
        this.abyssalNodes.masterGain.gain.setValueAtTime(
          this.abyssalNodes.masterGain.gain.value,
          now
        );
        this.abyssalNodes.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
        const nodesToStop = this.abyssalNodes;
        this.abyssalNodes = null;
        setTimeout(() => {
          try {
            nodesToStop.currentSource.stop();
            nodesToStop.swellLfo.stop();
          } catch {
            // ignore
          }
        }, 500);
      }
      return;
    }

    if (this.abyssalNodes) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const bufferSize = ctx.sampleRate * 4;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.028;
      b1 = 0.985 * b1 + white * 0.045;
      b2 = 0.95 * b2 + white * 0.06;
      output[i] = (b0 + b1 + b2) * 0.65;
    }

    const currentSource = ctx.createBufferSource();
    currentSource.buffer = noiseBuffer;
    currentSource.loop = true;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'lowpass';
    const baseCutoff = 320 - this.currentAbyssalTone * 165;
    bandpass.frequency.setValueAtTime(baseCutoff, ctx.currentTime);
    bandpass.Q.setValueAtTime(1.4, ctx.currentTime);

    const swellLfo = ctx.createOscillator();
    const swellLfoGain = ctx.createGain();
    swellLfo.type = 'sine';
    swellLfo.frequency.setValueAtTime(1 / Math.E, ctx.currentTime);
    swellLfoGain.gain.setValueAtTime(65, ctx.currentTime);
    swellLfo.connect(swellLfoGain).connect(bandpass.frequency);

    const currentGain = ctx.createGain();
    currentGain.gain.setValueAtTime(0.11 + this.currentAbyssalTone * 0.12, ctx.currentTime);

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.gain.exponentialRampToValueAtTime(0.62, ctx.currentTime + 0.8);

    currentSource.connect(bandpass).connect(currentGain).connect(masterGain);
    if (this.dryBus) {
      masterGain.connect(this.dryBus);
    } else {
      masterGain.connect(ctx.destination);
    }
    if (this.convolver) {
      const waterReverbSend = ctx.createGain();
      waterReverbSend.gain.value = 0.35;
      masterGain.connect(waterReverbSend).connect(this.convolver);
    }

    currentSource.start();
    swellLfo.start();

    const bubbleTimer = window.setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running') return;
      if (Math.random() < 0.42) {
        this.triggerAbyssalEvent(this.ctx, masterGain);
        if (Math.random() < 0.38) {
          setTimeout(() => {
            if (this.ctx && this.abyssalNodes) {
              this.triggerAbyssalEvent(this.ctx, masterGain);
            }
          }, 95 + Math.random() * 140);
        }
      }
    }, 340);

    this.abyssalNodes = {
      currentSource,
      bandpass,
      swellLfo,
      currentGain,
      masterGain,
      bubbleTimer,
    };
  }

  /**
   * Toggles procedural Stardust Galaxy Soundscape (warm breathing nebula pad + singing celesta star melody)
   */
  public setGalaxySound(active: boolean): void {
    if (!active) {
      if (this.galaxyNodes && this.ctx) {
        window.clearInterval(this.galaxyNodes.melodyTimer);
        const now = this.ctx.currentTime;
        this.galaxyNodes.masterGain.gain.setValueAtTime(
          this.galaxyNodes.masterGain.gain.value,
          now
        );
        this.galaxyNodes.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
        const nodesToStop = this.galaxyNodes;
        this.galaxyNodes = null;
        setTimeout(() => {
          try {
            nodesToStop.padOsc1.stop();
            nodesToStop.padOsc2.stop();
            nodesToStop.padOsc3.stop();
            nodesToStop.padLfo.stop();
          } catch {
            // ignore
          }
        }, 550);
      }
      return;
    }

    if (this.galaxyNodes) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Warm Nebula Chord Pad: D3 (146.83 Hz) + A3 (220.0 Hz) + E4 (329.63 Hz)
    const padOsc1 = ctx.createOscillator();
    const padOsc2 = ctx.createOscillator();
    const padOsc3 = ctx.createOscillator();
    padOsc1.type = 'sine';
    padOsc1.frequency.setValueAtTime(146.83, now);

    padOsc2.type = 'triangle';
    padOsc2.frequency.setValueAtTime(220.0, now);

    padOsc3.type = 'sine';
    padOsc3.frequency.setValueAtTime(329.63, now);

    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.setValueAtTime(180 + this.currentGalaxyDrone * 320, now);

    // 1/e Hz (period 2.718s) breathing cosmic tide LFO
    const padLfo = ctx.createOscillator();
    const padLfoGain = ctx.createGain();
    padLfo.type = 'sine';
    padLfo.frequency.setValueAtTime(1 / Math.E, now);
    padLfoGain.gain.setValueAtTime(65, now);
    padLfo.connect(padLfoGain).connect(padFilter.frequency);

    const padGain = ctx.createGain();
    const initialDroneGain =
      this.currentGalaxyDrone <= 0.01 ? 0.00001 : this.currentGalaxyDrone * 0.065;
    padGain.gain.setValueAtTime(initialDroneGain, now);

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.exponentialRampToValueAtTime(0.8, now + 0.9);

    padOsc1.connect(padFilter);
    padOsc2.connect(padFilter);
    padOsc3.connect(padFilter);
    padFilter.connect(padGain).connect(masterGain);

    if (this.dryBus) {
      masterGain.connect(this.dryBus);
    } else {
      masterGain.connect(ctx.destination);
    }
    if (this.convolver) {
      const spaceReverbSend = ctx.createGain();
      spaceReverbSend.gain.value = 0.78;
      masterGain.connect(spaceReverbSend).connect(this.convolver);
    }

    padOsc1.start(now);
    padOsc2.start(now);
    padOsc3.start(now);
    padLfo.start(now);

    // Play an immediate welcoming star chord when turned on
    this.triggerGalaxyMelodyEvent(ctx, masterGain);

    const melodyTimer = window.setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running') return;
      if (Math.random() < 0.25 + this.currentGalaxyShimmer * 0.68) {
        this.triggerGalaxyMelodyEvent(this.ctx, masterGain);
      }
    }, 460);

    this.galaxyNodes = {
      padOsc1,
      padOsc2,
      padOsc3,
      padLfo,
      padFilter,
      padGain,
      masterGain,
      melodyTimer,
    };
  }

  public setAuroraHarpMelody(melody: number): void {
    this.currentAuroraHarp = Math.max(0.05, Math.min(1, melody));
  }

  public setAuroraWindBreeze(wind: number): void {
    this.currentAuroraWind = Math.max(0, Math.min(1, wind));
    if (this.ctx && this.auroraNodes) {
      const now = this.ctx.currentTime;
      const windGainVal =
        this.currentAuroraWind <= 0.01 ? 0.00001 : 0.025 + this.currentAuroraWind * 0.14;
      const icePadVal =
        this.currentAuroraWind <= 0.01 ? 0.00001 : this.currentAuroraWind * 0.028;
      this.auroraNodes.windGain.gain.setTargetAtTime(windGainVal, now, 0.14);
      this.auroraNodes.icePadGain.gain.setTargetAtTime(icePadVal, now, 0.14);
      this.auroraNodes.windFilter.frequency.setTargetAtTime(
        340 + this.currentAuroraWind * 460,
        now,
        0.18
      );
    }
  }

  /**
   * Returns real-time wave-like heartbeat pulse intensity (0..1) and pitchNorm (0..1)
   * so the 3D Aurora curtains & lunar ice crystals ripple in sync with the Glass Harp melody!
   */
  public getAuroraMelodyPulse(): { intensity: number; pitchNorm: number } {
    const elapsedSec = (performance.now() - this.lastAuroraPulseMs) * 0.001;
    if (elapsedSec < 0 || elapsedSec > 2.4) {
      return { intensity: 0, pitchNorm: this.lastAuroraPulsePitch };
    }
    // Wave-like heartbeat envelope: smooth swell up + e-decay + secondary echo heartbeat
    const primaryBeat = Math.sin(Math.min(Math.PI, elapsedSec * 4.5)) * Math.exp(-elapsedSec * 1.4);
    const echoBeat =
      elapsedSec > 0.2718
        ? Math.sin(Math.min(Math.PI, (elapsedSec - 0.2718) * 3.8)) *
          Math.exp(-(elapsedSec - 0.2718) * 1.9) *
          0.55
        : 0;
    const intensity = Math.max(0, Math.min(1, primaryBeat + echoBeat));
    return { intensity, pitchNorm: this.lastAuroraPulsePitch };
  }

  /**
   * Plays a singing Glass Harp & Lunar Ice Chime note when stroking or tapping the Aurora curtains or crystals
   */
  public playAuroraGlassHarp(
    normX: number,
    normY: number,
    enabled: boolean,
    minIntervalMs = 85
  ): void {
    if (!enabled) return;
    const nowMs = performance.now();
    if (nowMs - this.lastNoteTime < minIntervalMs) return;
    this.lastNoteTime = nowMs;

    const ctx = this.ensureContext();
    if (!ctx) return;

    const clampedX = Math.max(0, Math.min(0.999, normX));
    const clampedY = Math.max(0, Math.min(1, normY));
    const idx =
      Math.floor(((1 - clampedY) * 0.55 + clampedX * 0.45) * AURORA_HARP_HZ.length) %
      AURORA_HARP_HZ.length;
    const freq = AURORA_HARP_HZ[Math.max(0, idx)];
    this.triggerGlassHarpNote(ctx, freq, 0.044, 0);
    // Add a sparkling higher 5th/octave crystal twin shimmer when touched
    const twinFreq = AURORA_HARP_HZ[(idx + 4) % AURORA_HARP_HZ.length];
    this.triggerGlassHarpNote(ctx, twinFreq, 0.024, 0.095);
  }

  /**
   * Synthesizes a bright, translucent Crystalline Glass Bell & Harp tone (sparkling attack + 2.718 prism shimmer)
   */
  private triggerGlassHarpNote(
    ctx: AudioContext,
    freq: number,
    peakGain: number,
    delaySec = 0,
    targetBus?: GainNode
  ): void {
    const startTime = ctx.currentTime + delaySec;
    const pitchNorm = Math.max(0, Math.min(1, (freq - 520) / 1450));
    if (delaySec <= 0.01) {
      this.lastAuroraPulseMs = performance.now();
      this.lastAuroraPulsePitch = pitchNorm;
    } else {
      window.setTimeout(() => {
        this.lastAuroraPulseMs = performance.now();
        this.lastAuroraPulsePitch = pitchNorm;
      }, delaySec * 1000);
    }

    // 1. Pure Translucent Glass Fundamental (crisp luminous bell attack + singing tail)
    const rimOsc = ctx.createOscillator();
    const rimGain = ctx.createGain();
    rimOsc.type = 'sine';
    rimOsc.frequency.setValueAtTime(freq, startTime);

    // Subtle 2.718 Hz glass rim singing vibrato
    const vibOsc = ctx.createOscillator();
    const vibGain = ctx.createGain();
    vibOsc.type = 'sine';
    vibOsc.frequency.setValueAtTime(Math.E, startTime);
    vibGain.gain.setValueAtTime(1.2, startTime);
    vibOsc.connect(vibGain).connect(rimOsc.frequency);

    // 2. Sparkling Jewel Prism Overtone (f * 2.0 & f * e)
    const iceOsc = ctx.createOscillator();
    const iceGain = ctx.createGain();
    iceOsc.type = 'sine';
    iceOsc.frequency.setValueAtTime(freq * 2.0, startTime);

    // 3. Diamond Dust Chime Harmonic (f * e ≈ 2.718 * f)
    const haloOsc = ctx.createOscillator();
    const haloGain = ctx.createGain();
    haloOsc.type = 'sine';
    haloOsc.frequency.setValueAtTime(freq * Math.E, startTime);

    // Crisp, bright crystal glass envelope (instant jewel sparkle + long singing glass decay)
    rimGain.gain.setValueAtTime(0.0001, startTime);
    rimGain.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.022);
    rimGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 2.7);

    iceGain.gain.setValueAtTime(0.0001, startTime);
    iceGain.gain.exponentialRampToValueAtTime(peakGain * 0.34, startTime + 0.012);
    iceGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 1.45);

    haloGain.gain.setValueAtTime(0.0001, startTime);
    haloGain.gain.exponentialRampToValueAtTime(peakGain * 0.18, startTime + 0.008);
    haloGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.75);

    rimOsc.connect(rimGain);
    iceOsc.connect(iceGain);
    haloOsc.connect(haloGain);

    if (targetBus) {
      rimGain.connect(targetBus);
      iceGain.connect(targetBus);
      haloGain.connect(targetBus);
    } else {
      this.connectWithReverb(rimGain);
      this.connectWithReverb(iceGain);
      this.connectWithReverb(haloGain);
    }

    rimOsc.start(startTime);
    vibOsc.start(startTime);
    iceOsc.start(startTime);
    haloOsc.start(startTime);

    rimOsc.stop(startTime + 2.8);
    vibOsc.stop(startTime + 2.8);
    iceOsc.stop(startTime + 1.5);
    haloOsc.stop(startTime + 0.8);
  }

  /**
   * Triggers a wave-like heartbeat Glass Harp phrase or gentle ice crystal chime
   */
  private triggerAuroraMelodyEvent(ctx: AudioContext, masterGain: GainNode): void {
    const harpDensity = this.currentAuroraHarp;

    // 42% chance: Wave-like luminous melodic phrase across the aurora curtains & jewel crystals
    if (Math.random() < 0.42) {
      const phrase =
        AURORA_SONG_PHRASES[
          Math.floor(Math.random() * AURORA_SONG_PHRASES.length)
        ];
      phrase.forEach((noteIdx, step) => {
        const freq = AURORA_HARP_HZ[noteIdx % AURORA_HARP_HZ.length];
        // Wave-like breathing rhythm (lub-dub / tide rhythm rooted on 0.2718s)
        const delay = step * 0.2718 + Math.sin(step * 1.1) * 0.04;
        const vel = (0.03 + harpDensity * 0.022) / (1 + step * 0.08);
        this.triggerGlassHarpNote(ctx, freq, vel, Math.max(0, delay), masterGain);
      });
      return;
    }

    // 58% chance: Bright sparkling step along the Glass Harp scale
    const stepDelta = Math.random() < 0.66 ? 1 : Math.random() < 0.55 ? 2 : -1;
    this.auroraStepIndex =
      (this.auroraStepIndex + stepDelta + AURORA_HARP_HZ.length) %
      AURORA_HARP_HZ.length;
    const freq = AURORA_HARP_HZ[this.auroraStepIndex];
    const peak = 0.03 + harpDensity * 0.022;
    this.triggerGlassHarpNote(ctx, freq, peak, 0, masterGain);

    // Heartbeat twin harmonic note (0.2718s after the first beat, like a bright glass bell echo)
    if (Math.random() < 0.58 * harpDensity) {
      const twinIdx = (this.auroraStepIndex + 2) % AURORA_HARP_HZ.length;
      this.triggerGlassHarpNote(
        ctx,
        AURORA_HARP_HZ[twinIdx],
        peak * 0.76,
        0.2718,
        masterGain
      );
    }
  }

  /**
   * Toggles procedural Aurora Sanctuary Soundscape (1/f arctic wind breeze + singing glass harp & ice crystal chimes)
   */
  public setAuroraSound(active: boolean): void {
    if (!active) {
      if (this.auroraNodes && this.ctx) {
        window.clearInterval(this.auroraNodes.harpTimer);
        const now = this.ctx.currentTime;
        this.auroraNodes.masterGain.gain.setValueAtTime(
          this.auroraNodes.masterGain.gain.value,
          now
        );
        this.auroraNodes.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
        const nodesToStop = this.auroraNodes;
        this.auroraNodes = null;
        setTimeout(() => {
          try {
            nodesToStop.windSource.stop();
            nodesToStop.windLfo.stop();
            nodesToStop.icePadOsc1.stop();
            nodesToStop.icePadOsc2.stop();
          } catch {
            // ignore
          }
        }, 550);
      }
      return;
    }

    if (this.auroraNodes) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // 1/f Arctic Wind Breeze noise buffer
    const bufferSize = ctx.sampleRate * 4;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.996 * b0 + white * 0.025;
      b1 = 0.982 * b1 + white * 0.042;
      b2 = 0.945 * b2 + white * 0.055;
      output[i] = (b0 + b1 + b2) * 0.55;
    }

    const windSource = ctx.createBufferSource();
    windSource.buffer = noiseBuffer;
    windSource.loop = true;

    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.setValueAtTime(420 + this.currentAuroraWind * 520, now);
    windFilter.Q.setValueAtTime(2.8, now);

    // 1/e Hz (2.718s period) sweeping arctic breeze LFO
    const windLfo = ctx.createOscillator();
    const windLfoGain = ctx.createGain();
    windLfo.type = 'sine';
    windLfo.frequency.setValueAtTime(1 / Math.E, now);
    windLfoGain.gain.setValueAtTime(150, now);
    windLfo.connect(windLfoGain).connect(windFilter.frequency);

    const windGain = ctx.createGain();
    const initialWindGain =
      this.currentAuroraWind <= 0.01 ? 0.00001 : 0.018 + this.currentAuroraWind * 0.11;
    windGain.gain.setValueAtTime(initialWindGain, now);

    // Bright, airy crystalline lunar shimmer pad (C5 523.25 Hz + G5 783.99 Hz)
    const icePadOsc1 = ctx.createOscillator();
    const icePadOsc2 = ctx.createOscillator();
    icePadOsc1.type = 'sine';
    icePadOsc1.frequency.setValueAtTime(523.25, now);
    icePadOsc2.type = 'sine';
    icePadOsc2.frequency.setValueAtTime(783.99, now);

    const icePadGain = ctx.createGain();
    const initialIcePad =
      this.currentAuroraWind <= 0.01 ? 0.00001 : this.currentAuroraWind * 0.018;
    icePadGain.gain.setValueAtTime(initialIcePad, now);

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.exponentialRampToValueAtTime(0.82, now + 0.9);

    windSource.connect(windFilter).connect(windGain).connect(masterGain);
    icePadOsc1.connect(icePadGain);
    icePadOsc2.connect(icePadGain);
    icePadGain.connect(masterGain);

    if (this.dryBus) {
      masterGain.connect(this.dryBus);
    } else {
      masterGain.connect(ctx.destination);
    }
    if (this.convolver) {
      const auroraReverbSend = ctx.createGain();
      auroraReverbSend.gain.value = 0.84;
      masterGain.connect(auroraReverbSend).connect(this.convolver);
    }

    windSource.start(now);
    windLfo.start(now);
    icePadOsc1.start(now);
    icePadOsc2.start(now);

    // Play an immediate welcoming glass harp phrase when turned on
    this.triggerAuroraMelodyEvent(ctx, masterGain);

    const harpTimer = window.setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running') return;
      if (Math.random() < 0.28 + this.currentAuroraHarp * 0.65) {
        this.triggerAuroraMelodyEvent(this.ctx, masterGain);
      }
    }, 520);

    this.auroraNodes = {
      windSource,
      windFilter,
      windLfo,
      windGain,
      icePadOsc1,
      icePadOsc2,
      icePadGain,
      masterGain,
      harpTimer,
    };
  }

  public setRaindropKalimbaMelody(melody: number): void {
    this.currentRaindropMelody = Math.max(0.05, Math.min(1, melody));
  }

  public setRaindropShowerIntensity(shower: number): void {
    this.currentRaindropShower = Math.max(0, Math.min(1, shower));
    if (this.ctx && this.raindropNodes) {
      const now = this.ctx.currentTime;
      const rainVal =
        this.currentRaindropShower <= 0.01
          ? 0.00001
          : 0.016 + this.currentRaindropShower * 0.13;
      this.raindropNodes.rainGain.gain.setTargetAtTime(rainVal, now, 0.14);
      this.raindropNodes.rainFilter.frequency.setTargetAtTime(
        520 + this.currentRaindropShower * 680,
        now,
        0.16
      );
    }
  }

  /**
   * Returns real-time water-ripple pulse intensity (0..1) and pitchNorm (0..1)
   * so the 3D Raindrop Terrarium pond ripples and bioluminescent moss pulse with the Kalimba & Suikinkutsu melody!
   */
  public getRaindropMelodyPulse(): { intensity: number; pitchNorm: number } {
    const elapsedSec = (performance.now() - this.lastRaindropPulseMs) * 0.001;
    if (elapsedSec < 0 || elapsedSec > 2.4) {
      return { intensity: 0, pitchNorm: this.lastRaindropPulsePitch };
    }
    const primaryRipple =
      Math.sin(Math.min(Math.PI, elapsedSec * 4.8)) * Math.exp(-elapsedSec * 1.45);
    const echoRipple =
      elapsedSec > 0.2718
        ? Math.sin(Math.min(Math.PI, (elapsedSec - 0.2718) * 3.9)) *
          Math.exp(-(elapsedSec - 0.2718) * 1.95) *
          0.52
        : 0;
    const intensity = Math.max(0, Math.min(1, primaryRipple + echoRipple));
    return { intensity, pitchNorm: this.lastRaindropPulsePitch };
  }

  /**
   * Plays a crystalline Kalimba & Suikinkutsu (水琴窟) water-drop note when tapping or drawing ripples on the pond
   */
  public playRaindropKalimba(
    normX: number,
    normY: number,
    enabled: boolean,
    minIntervalMs = 82
  ): void {
    if (!enabled) return;
    const nowMs = performance.now();
    if (nowMs - this.lastNoteTime < minIntervalMs) return;
    this.lastNoteTime = nowMs;

    const ctx = this.ensureContext();
    if (!ctx) return;

    const clampedX = Math.max(0, Math.min(0.999, normX));
    const clampedY = Math.max(0, Math.min(1, normY));
    const idx =
      Math.floor(((1 - clampedY) * 0.58 + clampedX * 0.42) * RAINDROP_KALIMBA_HZ.length) %
      RAINDROP_KALIMBA_HZ.length;
    const freq = RAINDROP_KALIMBA_HZ[Math.max(0, idx)];
    this.triggerKalimbaSuikinkutsuNote(ctx, freq, 0.046, 0);
    // Secondary Suikinkutsu droplet echo 5th/octave above
    const twinFreq = RAINDROP_KALIMBA_HZ[(idx + 4) % RAINDROP_KALIMBA_HZ.length];
    this.triggerKalimbaSuikinkutsuNote(ctx, twinFreq, 0.026, 0.11);
  }

  /**
   * Synthesizes a warm Amber Kalimba tine paired with a crystalline Suikinkutsu (水琴窟) water droplet chirp
   */
  private triggerKalimbaSuikinkutsuNote(
    ctx: AudioContext,
    freq: number,
    peakGain: number,
    delaySec = 0,
    targetBus?: GainNode
  ): void {
    const startTime = ctx.currentTime + delaySec;
    const pitchNorm = Math.max(0, Math.min(1, (freq - 520) / 1450));
    if (delaySec <= 0.01) {
      this.lastRaindropPulseMs = performance.now();
      this.lastRaindropPulsePitch = pitchNorm;
    } else {
      window.setTimeout(() => {
        this.lastRaindropPulseMs = performance.now();
        this.lastRaindropPulsePitch = pitchNorm;
      }, delaySec * 1000);
    }

    // 1. Kalimba Warm Wooden Tine Fundamental (rounded sine + soft pluck envelope)
    const tineOsc = ctx.createOscillator();
    const tineGain = ctx.createGain();
    tineOsc.type = 'sine';
    tineOsc.frequency.setValueAtTime(freq, startTime);

    // 2. Kalimba Metal Tine Overtone (f * e ≈ 2.718 * f, fast sparkly decay)
    const chimeOsc = ctx.createOscillator();
    const chimeGain = ctx.createGain();
    chimeOsc.type = 'sine';
    chimeOsc.frequency.setValueAtTime(freq * Math.E, startTime);

    // 3. Suikinkutsu (水琴窟) Water Droplet Chirp (upward pitch inflection when drop hits cavern water)
    const dropOsc = ctx.createOscillator();
    const dropGain = ctx.createGain();
    dropOsc.type = 'sine';
    dropOsc.frequency.setValueAtTime(freq * 1.65, startTime);
    dropOsc.frequency.exponentialRampToValueAtTime(freq * 2.0, startTime + 0.042);

    tineGain.gain.setValueAtTime(0.0001, startTime);
    tineGain.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.012);
    tineGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 2.4);

    chimeGain.gain.setValueAtTime(0.0001, startTime);
    chimeGain.gain.exponentialRampToValueAtTime(peakGain * 0.25, startTime + 0.006);
    chimeGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.55);

    dropGain.gain.setValueAtTime(0.0001, startTime);
    dropGain.gain.exponentialRampToValueAtTime(peakGain * 0.36, startTime + 0.01);
    dropGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 1.15);

    tineOsc.connect(tineGain);
    chimeOsc.connect(chimeGain);
    dropOsc.connect(dropGain);

    if (targetBus) {
      tineGain.connect(targetBus);
      chimeGain.connect(targetBus);
      dropGain.connect(targetBus);
    } else {
      this.connectWithReverb(tineGain);
      this.connectWithReverb(chimeGain);
      this.connectWithReverb(dropGain);
    }

    tineOsc.start(startTime);
    chimeOsc.start(startTime);
    dropOsc.start(startTime);

    tineOsc.stop(startTime + 2.5);
    chimeOsc.stop(startTime + 0.6);
    dropOsc.stop(startTime + 1.2);
  }

  /**
   * Triggers a soft individual raindrop patter on the glass greenhouse roof
   */
  private triggerRaindropGlassPatter(ctx: AudioContext, masterGain: GainNode): void {
    if (this.currentRaindropShower <= 0.01) return;
    const now = ctx.currentTime;
    const duration = 0.012 + Math.random() * 0.018;
    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.exp((-i / bufferSize) * 6.5);
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400 + Math.random() * 1900, now);
    filter.Q.setValueAtTime(3.2 + Math.random() * 2.5, now);

    const patterGain = ctx.createGain();
    const peak = (0.015 + Math.random() * 0.028) * this.currentRaindropShower;
    patterGain.gain.setValueAtTime(peak, now);
    patterGain.gain.exponentialRampToValueAtTime(0.0004, now + duration);

    noise.connect(filter).connect(patterGain).connect(masterGain);
    noise.start(now);
    noise.stop(now + duration);
  }

  /**
   * Triggers a wave-like Kalimba & Suikinkutsu music box phrase or gentle water droplet chime
   */
  private triggerRaindropMelodyEvent(ctx: AudioContext, masterGain: GainNode): void {
    const melodyDensity = this.currentRaindropMelody;

    // 44% chance: Poetic 6-note Suikinkutsu & Kalimba water-ripple phrase
    if (Math.random() < 0.44) {
      const phrase =
        RAINDROP_SONG_PHRASES[
          Math.floor(Math.random() * RAINDROP_SONG_PHRASES.length)
        ];
      phrase.forEach((noteIdx, step) => {
        const freq = RAINDROP_KALIMBA_HZ[noteIdx % RAINDROP_KALIMBA_HZ.length];
        const delay = step * 0.2718 + Math.sin(step * 1.15) * 0.035;
        const vel = (0.03 + melodyDensity * 0.022) / (1 + step * 0.08);
        this.triggerKalimbaSuikinkutsuNote(ctx, freq, vel, Math.max(0, delay), masterGain);
      });
      return;
    }

    // 56% chance: Gentle raindrop walk along the Kalimba & Suikinkutsu scale
    const stepDelta = Math.random() < 0.65 ? 1 : Math.random() < 0.55 ? 2 : -1;
    this.raindropStepIndex =
      (this.raindropStepIndex + stepDelta + RAINDROP_KALIMBA_HZ.length) %
      RAINDROP_KALIMBA_HZ.length;
    const freq = RAINDROP_KALIMBA_HZ[this.raindropStepIndex];
    const peak = 0.03 + melodyDensity * 0.022;
    this.triggerKalimbaSuikinkutsuNote(ctx, freq, peak, 0, masterGain);

    // Secondary water-ripple echo 0.2718s later
    if (Math.random() < 0.58 * melodyDensity) {
      const twinIdx = (this.raindropStepIndex + 2) % RAINDROP_KALIMBA_HZ.length;
      this.triggerKalimbaSuikinkutsuNote(
        ctx,
        RAINDROP_KALIMBA_HZ[twinIdx],
        peak * 0.74,
        0.2718,
        masterGain
      );
    }
  }

  /**
   * Toggles procedural Raindrop Terrarium Soundscape (1/f greenhouse rain patter + Kalimba & Suikinkutsu water-drop music box)
   */
  public setRaindropSound(active: boolean): void {
    if (!active) {
      if (this.raindropNodes && this.ctx) {
        window.clearInterval(this.raindropNodes.patterTimer);
        window.clearInterval(this.raindropNodes.kalimbaTimer);
        const now = this.ctx.currentTime;
        this.raindropNodes.masterGain.gain.setValueAtTime(
          this.raindropNodes.masterGain.gain.value,
          now
        );
        this.raindropNodes.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
        const nodesToStop = this.raindropNodes;
        this.raindropNodes = null;
        setTimeout(() => {
          try {
            nodesToStop.rainSource.stop();
            nodesToStop.rainLfo.stop();
          } catch {
            // ignore
          }
        }, 550);
      }
      return;
    }

    if (this.raindropNodes) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // 1/f Pink-velvet rain shower noise buffer
    const bufferSize = ctx.sampleRate * 4;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.995 * b0 + white * 0.028;
      b1 = 0.98 * b1 + white * 0.045;
      b2 = 0.94 * b2 + white * 0.06;
      output[i] = (b0 + b1 + b2) * 0.52;
    }

    const rainSource = ctx.createBufferSource();
    rainSource.buffer = noiseBuffer;
    rainSource.loop = true;

    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = 'bandpass';
    rainFilter.frequency.setValueAtTime(520 + this.currentRaindropShower * 680, now);
    rainFilter.Q.setValueAtTime(1.8, now);

    const rainLfo = ctx.createOscillator();
    const rainLfoGain = ctx.createGain();
    rainLfo.type = 'sine';
    rainLfo.frequency.setValueAtTime(1 / Math.E, now);
    rainLfoGain.gain.setValueAtTime(110, now);
    rainLfo.connect(rainLfoGain).connect(rainFilter.frequency);

    const rainGain = ctx.createGain();
    const initialRainGain =
      this.currentRaindropShower <= 0.01
        ? 0.00001
        : 0.016 + this.currentRaindropShower * 0.13;
    rainGain.gain.setValueAtTime(initialRainGain, now);

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.exponentialRampToValueAtTime(0.84, now + 0.85);

    rainSource.connect(rainFilter).connect(rainGain).connect(masterGain);

    if (this.dryBus) {
      masterGain.connect(this.dryBus);
    } else {
      masterGain.connect(ctx.destination);
    }
    if (this.convolver) {
      const rainReverbSend = ctx.createGain();
      rainReverbSend.gain.value = 0.82;
      masterGain.connect(rainReverbSend).connect(this.convolver);
    }

    rainSource.start(now);
    rainLfo.start(now);

    // Immediate welcoming Kalimba & Suikinkutsu phrase
    this.triggerRaindropMelodyEvent(ctx, masterGain);

    const patterTimer = window.setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running') return;
      if (Math.random() < this.currentRaindropShower * 0.72) {
        this.triggerRaindropGlassPatter(this.ctx, masterGain);
      }
    }, 180);

    const kalimbaTimer = window.setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running') return;
      if (Math.random() < 0.3 + this.currentRaindropMelody * 0.65) {
        this.triggerRaindropMelodyEvent(this.ctx, masterGain);
      }
    }, 500);

    this.raindropNodes = {
      rainSource,
      rainFilter,
      rainLfo,
      rainGain,
      patterTimer,
      kalimbaTimer,
      masterGain,
    };
  }

  public setBlackholeSingularityMelody(melody: number): void {
    this.currentBlackholeMelody = Math.max(0.05, Math.min(1, melody));
  }

  public setBlackholeGravWave(grav: number): void {
    this.currentBlackholeGravWave = Math.max(0, Math.min(1, grav));
    if (this.ctx && this.blackholeNodes) {
      const now = this.ctx.currentTime;
      const gravGainVal =
        this.currentBlackholeGravWave <= 0.01
          ? 0.00001
          : 0.012 + this.currentBlackholeGravWave * 0.095;
      const horizonVal =
        this.currentBlackholeGravWave <= 0.01
          ? 0.00001
          : this.currentBlackholeGravWave * 0.022;
      this.blackholeNodes.gravGain.gain.setTargetAtTime(gravGainVal, now, 0.14);
      this.blackholeNodes.horizonGain.gain.setTargetAtTime(horizonVal, now, 0.14);
      this.blackholeNodes.gravFilter.frequency.setTargetAtTime(
        360 + this.currentBlackholeGravWave * 480,
        now,
        0.16
      );
    }
  }

  /**
   * Returns real-time Gravitational Wave & Hawking Radiation pulse intensity (0..1) and pitchNorm (0..1)
   * so the 3D Black Hole Photon Sphere, Accretion Disk, and Spacetime Grid pulse in sync with the melody!
   */
  public getBlackholeMelodyPulse(): { intensity: number; pitchNorm: number } {
    const elapsedSec = (performance.now() - this.lastBlackholePulseMs) * 0.001;
    if (elapsedSec < 0 || elapsedSec > 2.4) {
      return { intensity: 0, pitchNorm: this.lastBlackholePulsePitch };
    }
    // Relativistic ringdown envelope governed by e^(-t * 1.45) + 0.2718s gravitational echo
    const primaryWave =
      Math.sin(Math.min(Math.PI, elapsedSec * 5.0)) * Math.exp(-elapsedSec * 1.45);
    const lensedEcho =
      elapsedSec > 0.2718
        ? Math.sin(Math.min(Math.PI, (elapsedSec - 0.2718) * 4.1)) *
          Math.exp(-(elapsedSec - 0.2718) * 1.9) *
          0.56
        : 0;
    const intensity = Math.max(0, Math.min(1, primaryWave + lensedEcho));
    return { intensity, pitchNorm: this.lastBlackholePulsePitch };
  }

  /**
   * Plays a crystalline Hawking Radiation Prism & Relativistic Photon Ring chime when tapping or warping spacetime
   */
  public playBlackholePrismChime(
    normX: number,
    normY: number,
    enabled: boolean,
    minIntervalMs = 80
  ): void {
    if (!enabled) return;
    const nowMs = performance.now();
    if (nowMs - this.lastNoteTime < minIntervalMs) return;
    this.lastNoteTime = nowMs;

    const ctx = this.ensureContext();
    if (!ctx) return;

    const clampedX = Math.max(0, Math.min(0.999, normX));
    const clampedY = Math.max(0, Math.min(1, normY));
    const idx =
      Math.floor(((1 - clampedY) * 0.56 + clampedX * 0.44) * BLACKHOLE_PRISM_HZ.length) %
      BLACKHOLE_PRISM_HZ.length;
    const freq = BLACKHOLE_PRISM_HZ[Math.max(0, idx)];
    this.triggerHawkingPrismNote(ctx, freq, 0.045, 0);
    // Gravitational lens photon echo (time-delayed lensed twin photon around the photon sphere R_ph = 1.5 R_s)
    const lensedFreq = BLACKHOLE_PRISM_HZ[(idx + 3) % BLACKHOLE_PRISM_HZ.length];
    this.triggerHawkingPrismNote(ctx, lensedFreq, 0.025, 0.135);
  }

  /**
   * Plays the 02.24 Origin Formula & "Black Hole of 718" Heartbeat Wave Arpeggio
   * Priority(718) = Σ((Surprise(t) * Mystery(t)) / Logic) * e^(Your_Gravity)
   */
  public playOrigin718Resonance(enabled: boolean): void {
    if (!enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    // 718 & 02.24 Lydian-e Harmonic Heartbeat Progression (wave-like double pulse: lub-dub along e = 2.718)
    const originNotes = [0, 2, 4, 5, 7, 9, 11, 12];
    originNotes.forEach((noteIdx, i) => {
      const freq = BLACKHOLE_PRISM_HZ[noteIdx % BLACKHOLE_PRISM_HZ.length];
      // Heartbeat wave timing: paired pulses with 0.2718s e-cadence
      const beatGroup = Math.floor(i / 2);
      const isSecondBeat = i % 2 === 1;
      const delay = beatGroup * 0.36 + (isSecondBeat ? 0.135 : 0);
      const gain = isSecondBeat ? 0.046 : 0.036;
      this.triggerHawkingPrismNote(ctx, freq, gain, delay);
    });
  }

  /**
   * Synthesizes a single Crystalline Hawking Prism & Relativistic Doppler Celesta note
   */
  private triggerHawkingPrismNote(
    ctx: AudioContext,
    freq: number,
    peakGain: number,
    delaySec = 0,
    targetBus?: GainNode
  ): void {
    const startTime = ctx.currentTime + delaySec;
    const pitchNorm = Math.max(0, Math.min(1, (freq - 580) / 1770));
    if (delaySec <= 0.01) {
      this.lastBlackholePulseMs = performance.now();
      this.lastBlackholePulsePitch = pitchNorm;
    } else {
      window.setTimeout(() => {
        this.lastBlackholePulseMs = performance.now();
        this.lastBlackholePulsePitch = pitchNorm;
      }, delaySec * 1000);
    }

    // 1. Photon Sphere Fundamental (pure starlight celesta sine with gentle relativistic Doppler glide)
    const photonOsc = ctx.createOscillator();
    const photonGain = ctx.createGain();
    photonOsc.type = 'sine';
    photonOsc.frequency.setValueAtTime(freq * 0.997, startTime);
    photonOsc.frequency.exponentialRampToValueAtTime(freq, startTime + 0.035);

    // 2. Hawking Particle-Antiparticle Pair Overtone (f * 2.0 crystal bell)
    const pairOsc = ctx.createOscillator();
    const pairGain = ctx.createGain();
    pairOsc.type = 'sine';
    pairOsc.frequency.setValueAtTime(freq * 2.0, startTime);

    // 3. Relativistic e-Ratio Lensed Harmonic (f * e ≈ 2.718 * f)
    const einsteinOsc = ctx.createOscillator();
    const einsteinGain = ctx.createGain();
    einsteinOsc.type = 'sine';
    einsteinOsc.frequency.setValueAtTime(freq * Math.E, startTime);

    photonGain.gain.setValueAtTime(0.0001, startTime);
    photonGain.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.016);
    photonGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 2.6);

    pairGain.gain.setValueAtTime(0.0001, startTime);
    pairGain.gain.exponentialRampToValueAtTime(peakGain * 0.34, startTime + 0.01);
    pairGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 1.35);

    einsteinGain.gain.setValueAtTime(0.0001, startTime);
    einsteinGain.gain.exponentialRampToValueAtTime(peakGain * 0.2, startTime + 0.007);
    einsteinGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.68);

    photonOsc.connect(photonGain);
    pairOsc.connect(pairGain);
    einsteinOsc.connect(einsteinGain);

    if (targetBus) {
      photonGain.connect(targetBus);
      pairGain.connect(targetBus);
      einsteinGain.connect(targetBus);
    } else {
      this.connectWithReverb(photonGain);
      this.connectWithReverb(pairGain);
      this.connectWithReverb(einsteinGain);
    }

    photonOsc.start(startTime);
    pairOsc.start(startTime);
    einsteinOsc.start(startTime);

    photonOsc.stop(startTime + 2.7);
    pairOsc.stop(startTime + 1.4);
    einsteinOsc.stop(startTime + 0.72);
  }

  /**
   * Triggers a relativistic Hawking Prism phrase or orbital resonance step
   */
  private triggerBlackholeMelodyEvent(ctx: AudioContext, masterGain: GainNode): void {
    const melodyDensity = this.currentBlackholeMelody;

    // 45% chance: Relativistic orbital resonance phrase around the Photon Sphere
    if (Math.random() < 0.45) {
      const phrase =
        BLACKHOLE_SONG_PHRASES[
          Math.floor(Math.random() * BLACKHOLE_SONG_PHRASES.length)
        ];
      phrase.forEach((noteIdx, step) => {
        const freq = BLACKHOLE_PRISM_HZ[noteIdx % BLACKHOLE_PRISM_HZ.length];
        const delay = step * 0.2718 + Math.sin(step * 1.1) * 0.038;
        const vel = (0.03 + melodyDensity * 0.022) / (1 + step * 0.08);
        this.triggerHawkingPrismNote(ctx, freq, vel, Math.max(0, delay), masterGain);
      });
      return;
    }

    // 55% chance: Logarithmic spiral walk along the Hawking Prism scale
    const stepDelta = Math.random() < 0.66 ? 1 : Math.random() < 0.55 ? 2 : -1;
    this.blackholeStepIndex =
      (this.blackholeStepIndex + stepDelta + BLACKHOLE_PRISM_HZ.length) %
      BLACKHOLE_PRISM_HZ.length;
    const freq = BLACKHOLE_PRISM_HZ[this.blackholeStepIndex];
    const peak = 0.03 + melodyDensity * 0.022;
    this.triggerHawkingPrismNote(ctx, freq, peak, 0, masterGain);

    // Lensed photon twin note 0.2718s later
    if (Math.random() < 0.6 * melodyDensity) {
      const twinIdx = (this.blackholeStepIndex + 3) % BLACKHOLE_PRISM_HZ.length;
      this.triggerHawkingPrismNote(
        ctx,
        BLACKHOLE_PRISM_HZ[twinIdx],
        peak * 0.74,
        0.2718,
        masterGain
      );
    }
  }

  /**
   * Toggles procedural Black Hole Singularity Soundscape (1/f spacetime tide + Hawking Prism & Photon Sphere music box)
   */
  public setBlackholeSound(active: boolean): void {
    if (!active) {
      if (this.blackholeNodes && this.ctx) {
        window.clearInterval(this.blackholeNodes.prismTimer);
        const now = this.ctx.currentTime;
        this.blackholeNodes.masterGain.gain.setValueAtTime(
          this.blackholeNodes.masterGain.gain.value,
          now
        );
        this.blackholeNodes.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
        const nodesToStop = this.blackholeNodes;
        this.blackholeNodes = null;
        setTimeout(() => {
          try {
            nodesToStop.gravSource.stop();
            nodesToStop.gravLfo.stop();
            nodesToStop.horizonOsc1.stop();
            nodesToStop.horizonOsc2.stop();
          } catch {
            // ignore
          }
        }, 550);
      }
      return;
    }

    if (this.blackholeNodes) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // 1/f Cosmic Spacetime Tide noise buffer
    const bufferSize = ctx.sampleRate * 4;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.996 * b0 + white * 0.025;
      b1 = 0.982 * b1 + white * 0.042;
      b2 = 0.945 * b2 + white * 0.055;
      output[i] = (b0 + b1 + b2) * 0.5;
    }

    const gravSource = ctx.createBufferSource();
    gravSource.buffer = noiseBuffer;
    gravSource.loop = true;

    const gravFilter = ctx.createBiquadFilter();
    gravFilter.type = 'bandpass';
    gravFilter.frequency.setValueAtTime(360 + this.currentBlackholeGravWave * 480, now);
    gravFilter.Q.setValueAtTime(2.6, now);

    const gravLfo = ctx.createOscillator();
    const gravLfoGain = ctx.createGain();
    gravLfo.type = 'sine';
    gravLfo.frequency.setValueAtTime(1 / Math.E, now);
    gravLfoGain.gain.setValueAtTime(120, now);
    gravLfo.connect(gravLfoGain).connect(gravFilter.frequency);

    const gravGain = ctx.createGain();
    const initialGravGain =
      this.currentBlackholeGravWave <= 0.01
        ? 0.00001
        : 0.012 + this.currentBlackholeGravWave * 0.095;
    gravGain.gain.setValueAtTime(initialGravGain, now);

    // Translucent upper-register Photon Sphere shimmer pad (D5 587.33 Hz + A5 880.00 Hz)
    const horizonOsc1 = ctx.createOscillator();
    const horizonOsc2 = ctx.createOscillator();
    horizonOsc1.type = 'sine';
    horizonOsc1.frequency.setValueAtTime(587.33, now);
    horizonOsc2.type = 'sine';
    horizonOsc2.frequency.setValueAtTime(880.0, now);

    const horizonGain = ctx.createGain();
    const initialHorizonGain =
      this.currentBlackholeGravWave <= 0.01
        ? 0.00001
        : this.currentBlackholeGravWave * 0.022;
    horizonGain.gain.setValueAtTime(initialHorizonGain, now);

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.exponentialRampToValueAtTime(0.84, now + 0.85);

    gravSource.connect(gravFilter).connect(gravGain).connect(masterGain);
    horizonOsc1.connect(horizonGain);
    horizonOsc2.connect(horizonGain);
    horizonGain.connect(masterGain);

    if (this.dryBus) {
      masterGain.connect(this.dryBus);
    } else {
      masterGain.connect(ctx.destination);
    }
    if (this.convolver) {
      const spaceReverbSend = ctx.createGain();
      spaceReverbSend.gain.value = 0.86;
      masterGain.connect(spaceReverbSend).connect(this.convolver);
    }

    gravSource.start(now);
    gravLfo.start(now);
    horizonOsc1.start(now);
    horizonOsc2.start(now);

    // Immediate welcoming Hawking Prism phrase
    this.triggerBlackholeMelodyEvent(ctx, masterGain);

    const prismTimer = window.setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running') return;
      if (Math.random() < 0.3 + this.currentBlackholeMelody * 0.65) {
        this.triggerBlackholeMelodyEvent(this.ctx, masterGain);
      }
    }, 500);

    this.blackholeNodes = {
      gravSource,
      gravFilter,
      gravLfo,
      gravGain,
      horizonOsc1,
      horizonOsc2,
      horizonGain,
      prismTimer,
      masterGain,
    };
  }

  /**
   * Toggles a subtle 1/2.718 Hz breathing sub-harmonic drone
   */
  public setDeepDrone(active: boolean): void {
    if (!active) {
      if (this.droneNodes && this.ctx) {
        const now = this.ctx.currentTime;
        this.droneNodes.masterGain.gain.setValueAtTime(
          this.droneNodes.masterGain.gain.value,
          now
        );
        this.droneNodes.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
        const nodesToStop = this.droneNodes;
        this.droneNodes = null;
        setTimeout(() => {
          try {
            nodesToStop.osc1.stop();
            nodesToStop.osc2.stop();
            nodesToStop.lfo.stop();
          } catch {
            // ignore
          }
        }, 450);
      }
      return;
    }

    if (this.droneNodes) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const masterGain = ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(110.0, now);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(110.0 * (Math.E / 2), now);

    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(1 / Math.E, now);
    lfoGain.gain.setValueAtTime(0.014, now);

    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.exponentialRampToValueAtTime(0.03, now + 0.8);

    lfo.connect(lfoGain);
    lfoGain.connect(masterGain.gain);

    osc1.connect(masterGain);
    osc2.connect(masterGain);
    this.connectWithReverb(masterGain);

    osc1.start(now);
    osc2.start(now);
    lfo.start(now);

    this.droneNodes = { osc1, osc2, lfo, masterGain };
  }
}

export const soundEngine = new NapierSoundEngine();
