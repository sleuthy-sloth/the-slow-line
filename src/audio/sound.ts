/**
 * Tiny WebAudio synth. No audio files: every cue is generated, so the PWA
 * stays offline and light.
 */

let ctx: AudioContext | null = null;
let muted = false;

function ac(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    if (!ctx) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      ctx = new Ctor();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

export function setMuted(value: boolean): void {
  muted = value;
}

interface ToneOpts {
  freq: number;
  endFreq?: number;
  duration: number;
  type?: OscillatorType;
  gain?: number;
  delay?: number;
}

function tone({ freq, endFreq, duration, type = 'sine', gain = 0.08, delay = 0 }: ToneOpts): void {
  const c = ac();
  if (!c || muted) return;

  const t0 = c.currentTime + delay;
  const osc = c.createOscillator();
  const amp = c.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + duration);
  }

  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

  osc.connect(amp);
  amp.connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

function noise(duration: number, gain = 0.04, freq = 1400, delay = 0): void {
  const c = ac();
  if (!c || muted) return;

  const frames = Math.floor(c.sampleRate * duration);
  const buffer = c.createBuffer(1, frames, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
  }

  const src = c.createBufferSource();
  src.buffer = buffer;

  const filter = c.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;

  const amp = c.createGain();
  amp.gain.value = gain;

  src.connect(filter);
  filter.connect(amp);
  amp.connect(c.destination);
  src.start(c.currentTime + delay);
}

export const sound = {
  /** Platform bell: two notes, unpolished. */
  bell(): void {
    tone({ freq: 1046, duration: 0.42, type: 'triangle', gain: 0.05 });
    tone({ freq: 1318, duration: 0.5, type: 'triangle', gain: 0.035, delay: 0.11 });
  },
  /** A coin into the tin. */
  coin(): void {
    tone({ freq: 1568, duration: 0.1, type: 'square', gain: 0.03 });
    tone({ freq: 2093, duration: 0.16, type: 'square', gain: 0.025, delay: 0.05 });
  },
  /** Paper turned. */
  page(): void {
    noise(0.14, 0.025, 2600);
  },
  /** A speech bubble raised. */
  bubble(): void {
    tone({ freq: 520, endFreq: 880, duration: 0.12, gain: 0.04, type: 'sine' });
  },
  /** Stamp pressed into the book. */
  stamp(): void {
    tone({ freq: 140, endFreq: 70, duration: 0.16, gain: 0.09, type: 'sine' });
    noise(0.06, 0.03, 700);
  },
  /** A good recommendation. */
  perfect(): void {
    tone({ freq: 784, duration: 0.18, gain: 0.04, type: 'triangle' });
    tone({ freq: 988, duration: 0.18, gain: 0.04, type: 'triangle', delay: 0.1 });
    tone({ freq: 1318, duration: 0.3, gain: 0.04, type: 'triangle', delay: 0.2 });
  },
  /** A missed one: soft, never harsh. */
  miss(): void {
    tone({ freq: 392, endFreq: 294, duration: 0.24, gain: 0.035, type: 'sine' });
  },
  /** Something restored. */
  restore(): void {
    tone({ freq: 392, duration: 0.2, gain: 0.05, type: 'triangle' });
    tone({ freq: 523, duration: 0.24, gain: 0.05, type: 'triangle', delay: 0.1 });
    tone({ freq: 784, duration: 0.34, gain: 0.045, type: 'triangle', delay: 0.2 });
  },
};

export type Cue = keyof typeof sound;