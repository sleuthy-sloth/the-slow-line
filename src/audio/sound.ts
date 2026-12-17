/**
 * Event sound recipes. Every cue is synthesized (see engine.ts); gains
 * are conservative throughout — peaks mostly 0.02–0.09 into a 0.5 master.
 */
import { ac, dry, noiseBuf, room, type Bus } from './engine';

export { setMuted, unlockAudio } from './engine';

interface ToneOpts {
  freq: number;
  endFreq?: number;
  duration: number;
  type?: OscillatorType;
  gain?: number;
  delay?: number;
  /** Send through the room delay as well as dry. */
  wet?: boolean;
  attack?: number;
  /** Mix bus the settings sliders ride. Event cues are effects. */
  bus?: Bus;
}

export function tone({
  freq,
  endFreq,
  duration,
  type = 'sine',
  gain = 0.05,
  delay = 0,
  wet = false,
  attack = 0.012,
  bus = 'effects',
}: ToneOpts): void {
  const c = ac();
  const out = dry(bus);
  if (!c || !out) return;
  const t0 = c.currentTime + delay;
  const osc = c.createOscillator();
  const amp = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + duration);
  }
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + attack);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(amp);
  amp.connect(out);
  const send = room(bus);
  if (wet && send) amp.connect(send);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

interface NoiseOpts {
  duration: number;
  gain?: number;
  delay?: number;
  filterType?: BiquadFilterType;
  freq?: number;
  endFreq?: number;
  q?: number;
  attack?: number;
  wet?: boolean;
  bus?: Bus;
}

export function noise({
  duration,
  gain = 0.03,
  delay = 0,
  filterType = 'bandpass',
  freq = 1400,
  endFreq,
  q = 0.8,
  attack = 0.01,
  wet = false,
  bus = 'effects',
}: NoiseOpts): void {
  const c = ac();
  const out = dry(bus);
  const buffer = noiseBuf();
  if (!c || !out || !buffer) return;
  const t0 = c.currentTime + delay;
  const src = c.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  src.playbackRate.value = 0.9 + Math.random() * 0.2;

  const filter = c.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.setValueAtTime(freq, t0);
  if (endFreq !== undefined) {
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t0 + duration);
  }
  filter.Q.value = q;

  const amp = c.createGain();
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + attack);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

  src.connect(filter);
  filter.connect(amp);
  amp.connect(out);
  const send = room(bus);
  if (wet && send) amp.connect(send);
  src.start(t0, Math.random() * 1.5);
  src.stop(t0 + duration + 0.05);
}

/** Two-tone steam whistle, softened. `far` = distant, quieter, duller. */
function whistle(delay: number, gain: number, far = false, bus: Bus = 'effects'): void {
  const base = far ? 587 : 622; // ~D5
  for (const ratio of [1, 1.26]) {
    tone({
      freq: base * ratio,
      endFreq: base * ratio * 0.985,
      duration: far ? 1.6 : 1.1,
      type: 'sine',
      gain: gain / ratio,
      delay,
      wet: true,
      attack: far ? 0.35 : 0.09,
      bus,
    });
  }
  if (!far) noise({ duration: 1.0, gain: gain * 0.25, delay, freq: 3200, q: 0.5, attack: 0.1, bus });
}

export const sound = {
  /** Platform bell: two notes, unpolished. */
  bell(): void {
    tone({ freq: 1046, duration: 0.42, type: 'triangle', gain: 0.04, wet: true });
    tone({ freq: 1318, duration: 0.5, type: 'triangle', gain: 0.028, delay: 0.11, wet: true });
  },
  /** Shop bell over the door: one bright ding with a harmonic. */
  shopBell(): void {
    tone({ freq: 2093, duration: 0.55, type: 'sine', gain: 0.035, wet: true });
    tone({ freq: 3136, duration: 0.3, type: 'sine', gain: 0.012, wet: true });
    tone({ freq: 1568, duration: 0.4, type: 'triangle', gain: 0.014, delay: 0.02, wet: true });
  },
  /** A coin into the tin. */
  coin(): void {
    tone({ freq: 1568, duration: 0.09, type: 'square', gain: 0.016 });
    tone({ freq: 2093, duration: 0.15, type: 'square', gain: 0.013, delay: 0.045 });
    noise({ duration: 0.05, gain: 0.008, freq: 5200, q: 1.2 });
  },
  /** Paper turned / Notice or ledger opened. */
  page(): void {
    noise({ duration: 0.22, gain: 0.02, freq: 2400, endFreq: 1500, q: 0.6, attack: 0.03 });
    noise({ duration: 0.16, gain: 0.012, delay: 0.07, freq: 3400, endFreq: 2000, q: 0.6, attack: 0.03 });
  },
  /** A speech bubble raised. */
  bubble(): void {
    tone({ freq: 520, endFreq: 880, duration: 0.12, gain: 0.03 });
  },
  /** Stamp pressed into the book. */
  stamp(): void {
    tone({ freq: 140, endFreq: 68, duration: 0.18, gain: 0.08 });
    noise({ duration: 0.07, gain: 0.025, freq: 650, q: 0.7 });
  },
  /** "Just the ticket." — bright little arpeggio. */
  perfect(): void {
    tone({ freq: 784, duration: 0.2, gain: 0.032, type: 'triangle', wet: true });
    tone({ freq: 988, duration: 0.2, gain: 0.032, type: 'triangle', delay: 0.09, wet: true });
    tone({ freq: 1318, duration: 0.38, gain: 0.034, type: 'triangle', delay: 0.18, wet: true });
  },
  /** "That'll do nicely." — warm two notes. */
  partial(): void {
    tone({ freq: 659, duration: 0.22, gain: 0.03, type: 'triangle', wet: true });
    tone({ freq: 880, duration: 0.34, gain: 0.03, type: 'triangle', delay: 0.11, wet: true });
  },
  /** A shrug: soft, never harsh. Nobody leaves cross. */
  miss(): void {
    tone({ freq: 392, endFreq: 330, duration: 0.26, gain: 0.024, wet: true });
  },
  /** Something restored / a lease signed. */
  restore(): void {
    tone({ freq: 392, duration: 0.22, gain: 0.04, type: 'triangle', wet: true });
    tone({ freq: 523, duration: 0.26, gain: 0.04, type: 'triangle', delay: 0.1, wet: true });
    tone({ freq: 784, duration: 0.4, gain: 0.036, type: 'triangle', delay: 0.2, wet: true });
  },
  /**
   * Train arriving: distant-ish whistle, steam hiss swell as she rolls
   * in, a softened brake squeal, then a settling sigh of steam.
   * Timed to the ~5.6s arrival animation; departure chuffs separate.
   */
  trainArrival(): void {
    whistle(0, 0.045);
    // Rolling rumble + hiss swell.
    noise({ duration: 3.4, gain: 0.028, delay: 0.4, filterType: 'lowpass', freq: 420, attack: 1.2 });
    noise({ duration: 3.0, gain: 0.016, delay: 0.8, freq: 2600, q: 0.4, attack: 1.4 });
    // Brake squeal, kept gentle and brief.
    tone({ freq: 2350, endFreq: 1980, duration: 0.7, gain: 0.006, delay: 2.9, attack: 0.25 });
    // Steam sigh as she stops.
    noise({ duration: 1.4, gain: 0.03, delay: 3.7, freq: 3400, endFreq: 1600, q: 0.4, attack: 0.15 });
    sound.bell();
  },
  /** Departure: two soft chuffs gathering, whistle far off. */
  trainDeparture(): void {
    for (let i = 0; i < 5; i++) {
      noise({
        duration: 0.32,
        gain: 0.02 - i * 0.002,
        delay: i * (0.52 - i * 0.05),
        filterType: 'lowpass',
        freq: 700,
        attack: 0.04,
      });
    }
    whistle(1.6, 0.02, true);
  },
  /** A far-away train, somewhere beyond the ridge. Ambience only. */
  distantWhistle(): void {
    whistle(0, 0.014, true, 'ambience');
  },
  /**
   * The replacement bus arriving: a low diesel rumble rolling in, air
   * brakes sighing, doors hissing open. No whistle, no steam — that is
   * rather the point of the day.
   */
  busArrival(): void {
    tone({ freq: 56, endFreq: 48, duration: 3.6, type: 'triangle', gain: 0.03, delay: 0.3, attack: 1.1 });
    noise({ duration: 3.4, gain: 0.026, delay: 0.3, filterType: 'lowpass', freq: 300, attack: 1.2 });
    // Air brakes.
    noise({ duration: 0.9, gain: 0.018, delay: 3.2, freq: 2800, endFreq: 1400, q: 0.5, attack: 0.12 });
    // Doors hiss open.
    noise({ duration: 0.7, gain: 0.014, delay: 4.0, freq: 4200, endFreq: 2600, q: 0.6, attack: 0.08 });
  },
  /** The bus leaving: doors hiss shut, diesel gathers and fades. */
  busDeparture(): void {
    noise({ duration: 0.6, gain: 0.013, freq: 4200, endFreq: 2600, q: 0.6, attack: 0.08 });
    tone({ freq: 50, endFreq: 74, duration: 2.6, type: 'triangle', gain: 0.026, delay: 0.7, attack: 0.5 });
    noise({ duration: 2.8, gain: 0.02, delay: 0.7, filterType: 'lowpass', freq: 340, attack: 0.6 });
  },
  /** Kettle just coming to the boil, faint. */
  kettle(): void {
    tone({ freq: 1760, endFreq: 2093, duration: 1.3, gain: 0.008, attack: 0.5, wet: true, bus: 'ambience' });
    noise({ duration: 1.2, gain: 0.006, freq: 4200, q: 0.5, attack: 0.5, bus: 'ambience' });
  },
  /** Marmalade, very occasionally, very quietly. */
  meow(): void {
    tone({ freq: 620, endFreq: 840, duration: 0.18, gain: 0.016, type: 'triangle', attack: 0.05, bus: 'ambience' });
    tone({ freq: 840, endFreq: 540, duration: 0.3, gain: 0.015, type: 'triangle', delay: 0.17, attack: 0.03, bus: 'ambience' });
  },
  /** Settings preview for the music slider: two piano notes, as in game. */
  previewMusic(): void {
    for (const [freq, delay] of [[523, 0], [784, 0.32]] as const) {
      tone({ freq, duration: 1.6, type: 'triangle', gain: 0.03, delay, attack: 0.008, wet: true, bus: 'music' });
      tone({ freq: freq * 2, duration: 0.9, type: 'sine', gain: 0.008, delay, attack: 0.008, wet: true, bus: 'music' });
      tone({ freq: freq / 2, duration: 1.4, type: 'sine', gain: 0.012, delay, attack: 0.008, wet: true, bus: 'music' });
    }
  },
  /** Settings preview for the ambience slider: one birdsong phrase. */
  previewAmbience(): void {
    let freq = 3200;
    let delay = 0;
    for (const dur of [0.11, 0.09, 0.14]) {
      tone({
        freq,
        endFreq: freq * 0.88,
        duration: dur,
        gain: 0.014,
        delay,
        attack: 0.02,
        wet: true,
        bus: 'ambience',
      });
      freq *= 1.08;
      delay += dur + 0.07;
    }
  },
};

export type Cue = keyof typeof sound;
