/**
 * Ambience + generative music. A single slow scheduler tick decides,
 * from the current scene, whether a bird sings, the stove pops, a far
 * train whistles, or a piano note falls. Loop beds (wind, rain, room
 * tone) are persistent filtered-noise nodes whose gains ease between
 * scenes. Everything is sparse and quiet by design.
 */
import { ac, dry, isMuted, noiseBuf, room } from './engine';
import { noise, sound, tone } from './sound';
import type { Weather, ZoneId } from '../sim/types';

export interface Scene {
  /** title | morning | zone | evening | finale */
  phase: string;
  zone: ZoneId | null;
  weather: Weather | null;
  stoveLit: boolean;
  catPresent: boolean;
}

let scene: Scene = { phase: 'title', zone: null, weather: null, stoveLit: false, catPresent: false };
let timer: number | null = null;

interface Bed {
  gain: GainNode;
  filter: BiquadFilterNode;
}
let windBed: Bed | null = null;
let rainBed: Bed | null = null;
let roomBed: Bed | null = null;

export function setScene(next: Scene): void {
  scene = next;
  ensureScheduler();
  updateBeds();
}

function makeBed(filterType: BiquadFilterType, freq: number, q = 0.6): Bed | null {
  const c = ac();
  const out = dry();
  const buffer = noiseBuf();
  if (!c || !out || !buffer) return null;
  const src = c.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = c.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.value = freq;
  filter.Q.value = q;
  const gain = c.createGain();
  gain.gain.value = 0;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(out);
  src.start(0, Math.random() * 1.5);
  return { gain, filter };
}

function ease(bed: Bed | null, target: number): void {
  const c = ac();
  if (!bed || !c) return;
  bed.gain.gain.setTargetAtTime(target, c.currentTime, 1.6);
}

function outdoors(): boolean {
  return scene.phase === 'title' || (scene.phase === 'zone' && scene.zone !== 'waiting-room');
}
function indoors(): boolean {
  return scene.phase === 'zone' && scene.zone === 'waiting-room';
}

function updateBeds(): void {
  if (!ac()) return;
  windBed ??= makeBed('lowpass', 480);
  rainBed ??= makeBed('bandpass', 2100, 0.35);
  roomBed ??= makeBed('lowpass', 260);

  const w = scene.weather;
  const windLevel = !outdoors()
    ? 0
    : w === 'wind'
      ? 0.028
      : w === 'drizzle'
        ? 0.01
        : 0.006;
  ease(windBed, windLevel);
  ease(rainBed, outdoors() && w === 'drizzle' ? 0.02 : indoors() && w === 'drizzle' ? 0.007 : 0);
  ease(roomBed, indoors() ? 0.012 : scene.phase === 'morning' || scene.phase === 'evening' ? 0.006 : 0);
}

/** One little birdsong phrase: two or three chirps, pitch wandering. */
function birdsong(): void {
  const notes = 2 + Math.floor(Math.random() * 2);
  let freq = 2600 + Math.random() * 1400;
  let delay = 0;
  for (let i = 0; i < notes; i++) {
    const dur = 0.09 + Math.random() * 0.08;
    tone({
      freq,
      endFreq: freq * (0.82 + Math.random() * 0.36),
      duration: dur,
      gain: 0.011,
      delay,
      attack: 0.02,
      wet: true,
    });
    freq *= 0.9 + Math.random() * 0.25;
    delay += dur + 0.05 + Math.random() * 0.09;
  }
}

/** Stove crackle: a tiny filtered pop. */
function crackle(): void {
  noise({
    duration: 0.03 + Math.random() * 0.03,
    gain: 0.012 + Math.random() * 0.014,
    freq: 900 + Math.random() * 1600,
    q: 2.2,
    attack: 0.002,
  });
}

/**
 * Generative piano: sparse pentatonic notes, triangle + harmonic,
 * long decay into the room delay. Morning/title brighter (C major
 * pentatonic, higher), evening/finale warmer (A minor pentatonic,
 * lower, slower). A note every ~3–7s; occasionally a soft two-note
 * figure. Never a loop.
 */
const SCALES = {
  bright: [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5], // C D E G A C
  warm: [440.0, 523.25, 587.33, 659.25, 783.99], // A C D E G
};
let lastNote = -1;

function pianoNote(warm: boolean): void {
  const scale = warm ? SCALES.warm : SCALES.bright;
  let idx = Math.floor(Math.random() * scale.length);
  if (idx === lastNote) idx = (idx + 1 + Math.floor(Math.random() * 2)) % scale.length;
  lastNote = idx;
  const freq = scale[idx];
  const play = (f: number, delay: number, gain: number) => {
    tone({ freq: f, duration: 2.8, type: 'triangle', gain, delay, attack: 0.008, wet: true });
    tone({ freq: f * 2, duration: 1.4, type: 'sine', gain: gain * 0.35, delay, attack: 0.006, wet: true });
    tone({ freq: f / 2, duration: 3.2, type: 'sine', gain: gain * 0.4, delay, attack: 0.01, wet: true });
  };
  play(freq, 0, 0.028);
  // Occasionally answer with a neighbouring note.
  if (Math.random() < 0.3) {
    const step = Math.random() < 0.5 ? -1 : 1;
    const j = Math.min(scale.length - 1, Math.max(0, idx + step));
    play(scale[j], 0.55 + Math.random() * 0.5, 0.02);
  }
}

function tick(): void {
  timer = window.setTimeout(tick, 900 + Math.random() * 900);
  if (!ac() || isMuted() || document.hidden) return;
  updateBeds();

  const w = scene.weather;
  const r = Math.random();

  // Music: the heartbeat. Sparser indoors/in the evening.
  const warm = scene.phase === 'evening' || scene.phase === 'finale';
  const musicChance = indoors() ? 0.16 : warm ? 0.2 : 0.3;
  if (r < musicChance) pianoNote(warm);

  // Birdsong outdoors, not in drizzle or hard wind.
  if (outdoors() && w !== 'drizzle' && w !== 'wind' && Math.random() < 0.16) birdsong();
  // A far train, rarely.
  if (outdoors() && Math.random() < 0.008) sound.distantWhistle();
  // Stove crackle + the odd kettle sigh indoors.
  if (indoors() && scene.stoveLit) {
    if (Math.random() < 0.4) crackle();
    if (Math.random() < 0.012) sound.kettle();
  }
  // Marmalade. Rare enough to be a small event.
  if (scene.catPresent && scene.phase === 'zone' && Math.random() < 0.006) sound.meow();
}

function ensureScheduler(): void {
  if (timer !== null || typeof window === 'undefined') return;
  timer = window.setTimeout(tick, 1200);
  // Keep beds honest when the context unlocks after scene was set.
  window.addEventListener('pointerdown', () => updateBeds(), { passive: true });
}
