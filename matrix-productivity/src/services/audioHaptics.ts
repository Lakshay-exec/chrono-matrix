// Web Audio API Luxury Tactile & Generative Ambient Synthesizer
// 100% client-side, zero network assets required.

let audioCtx: AudioContext | null = null;
let soundEnabled = false;
let ambientNodes: {
  master: GainNode;
  osc1: OscillatorNode;
  osc2: OscillatorNode;
  lfo: OscillatorNode;
} | null = null;
let lastPluckTime = 0;

const getAudioContext = (): AudioContext | null => {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
};

export const isSoundEnabled = (): boolean => {
  if (typeof window === 'undefined') return soundEnabled;
  const stored = localStorage.getItem('chrono_sound_enabled');
  return stored !== null ? stored === 'true' : soundEnabled;
};

export const setSoundEnabled = (enabled: boolean): void => {
  soundEnabled = enabled;
  if (typeof window !== 'undefined') {
    localStorage.setItem('chrono_sound_enabled', String(enabled));
  }
  if (enabled) {
    startAmbientSoundscape();
  } else {
    stopAmbientSoundscape();
  }
};

/**
 * Subtle deep atmospheric drone inspired by exploratory digital installations
 */
export const startAmbientSoundscape = (): void => {
  if (!isSoundEnabled()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ambientNodes) {
      ambientNodes.master.gain.setTargetAtTime(0.035, ctx.currentTime, 0.6);
      return;
    }

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.035, ctx.currentTime + 1.4);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(240, ctx.currentTime);

    // Subtle breathing filter sweep
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.setValueAtTime(0.09, ctx.currentTime);
    lfoGain.gain.setValueAtTime(90, ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    // Deep root + soft 5th harmonic drone (D2 + A2)
    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(73.42, ctx.currentTime);

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(110.0, ctx.currentTime);

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.setValueAtTime(0.25, ctx.currentTime);

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(master);
    master.connect(ctx.destination);

    osc1.start();
    osc2.start();
    lfo.start();

    ambientNodes = { master, osc1, osc2, lfo };
  } catch {
    // AudioContext blocked until gesture
  }
};

export const stopAmbientSoundscape = (): void => {
  try {
    const ctx = audioCtx;
    if (ctx && ambientNodes) {
      ambientNodes.master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.3);
    }
  } catch {
    // ignore
  }
};

/**
 * Pentatonic glassy marimba/sine pluck when hovering across 3D wall tiles
 */
const PENTATONIC_HZ = [293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0];

export const playTileHoverTone = (normalizedPos: number): void => {
  if (!isSoundEnabled()) return;
  const nowMs = performance.now();
  if (nowMs - lastPluckTime < 68) return; // gentle rate cap so sweeps sound musical
  lastPluckTime = nowMs;

  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const clamped = Math.max(0, Math.min(0.999, normalizedPos));
    const freq = PENTATONIC_HZ[Math.floor(clamped * PENTATONIC_HZ.length)];

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(280, ctx.currentTime + 0.35);

    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.045, ctx.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.42);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.45);
  } catch {
    // ignore
  }
};

/**
 * High-end Leica/Apple Watch mechanical click
 */
export const playTactileClick = (): void => {
  if (!isSoundEnabled()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1400, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.02);

    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.02);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.025);
  } catch {
    // ignore
  }
};

/**
 * Glass harmonic chord when completing a ritual
 */
export const playCompletionChime = (): void => {
  if (!isSoundEnabled()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.025);

      gain.gain.setValueAtTime(0.035, ctx.currentTime + idx * 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.45 + idx * 0.05);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime + idx * 0.025);
      osc.stop(ctx.currentTime + 0.5 + idx * 0.05);
    });
  } catch {
    // ignore
  }
};

/**
 * Deep cinematic sub-bass whoosh on scene change or portal transit
 */
export const playSceneWhoosh = (): void => {
  if (!isSoundEnabled()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(135, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(42, ctx.currentTime + 0.42);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(340, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(75, ctx.currentTime + 0.42);

    gain.gain.setValueAtTime(0.11, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.42);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.45);
  } catch {
    // ignore
  }
};

export const playClickHaptic = playTactileClick;
export const playWhooshHaptic = playSceneWhoosh;
export const playHarmonicChime = playCompletionChime;
