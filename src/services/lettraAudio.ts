// Web Audio procedural soundscape for Lettra showcase (breeze, water ripple plucks, CRT key ticks)

let ctx: AudioContext | null = null;
let enabled = false;
let noiseGain: GainNode | null = null;
let noiseFilter: BiquadFilterNode | null = null;
let lastWaterTime = 0;

function ensureCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) ctx = new AudioCtx();
  }
  if (ctx && ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

export function isLettraSoundOn(): boolean {
  return enabled;
}

export function setLettraSoundOn(next: boolean): void {
  enabled = next;
  const c = ensureCtx();
  if (!c) return;

  if (next) {
    if (!noiseGain) {
      // Soft breeze/rain atmospheric white-pink noise filter
      const bufferSize = c.sampleRate * 2;
      const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
      const data = buffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2) * 0.14;
      }
      const src = c.createBufferSource();
      src.buffer = buffer;
      src.loop = true;

      noiseFilter = c.createBiquadFilter();
      noiseFilter.type = 'bandpass';
      noiseFilter.frequency.setValueAtTime(520, c.currentTime);
      noiseFilter.Q.setValueAtTime(0.8, c.currentTime);

      noiseGain = c.createGain();
      noiseGain.gain.setValueAtTime(0.0001, c.currentTime);
      src.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(c.destination);
      src.start();
    }
    noiseGain.gain.setTargetAtTime(0.045, c.currentTime, 0.4);
  } else if (noiseGain) {
    noiseGain.gain.setTargetAtTime(0.0001, c.currentTime, 0.25);
  }
}

export function playWaterDrop(pitchOffset = 0): void {
  if (!enabled) return;
  const now = performance.now();
  if (now - lastWaterTime < 85) return;
  lastWaterTime = now;

  try {
    const c = ensureCtx();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    const base = 460 + pitchOffset * 280;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(base, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(base * 1.45, c.currentTime + 0.09);

    gain.gain.setValueAtTime(0.001, c.currentTime);
    gain.gain.linearRampToValueAtTime(0.035, c.currentTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.14);

    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(c.currentTime);
    osc.stop(c.currentTime + 0.16);
  } catch {
    // ignore
  }
}

export function playKeyClack(): void {
  if (!enabled) return;
  try {
    const c = ensureCtx();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(980 + Math.random() * 160, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(220, c.currentTime + 0.028);

    gain.gain.setValueAtTime(0.06, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.032);

    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(c.currentTime);
    osc.stop(c.currentTime + 0.035);
  } catch {
    // ignore
  }
}
