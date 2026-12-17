/**
 * Player settings, kept apart from the game save so starting again
 * never loses your volume, and resetting the save never touches them.
 *
 * Volumes are 0..1 slider positions; the audio engine maps them to
 * gains with a square curve so the lower half of the slider is where
 * the fine control lives.
 */

export type MotionSetting = 'auto' | 'reduce' | 'full';
export type TextSize = 'comfortable' | 'large';

export interface Settings {
  /** Slider positions, 0..1. */
  master: number;
  music: number;
  ambience: number;
  effects: number;
  muted: boolean;
  /** auto = follow the device, reduce = always still, full = always animate. */
  motion: MotionSetting;
  textSize: TextSize;
}

export const DEFAULT_SETTINGS: Settings = {
  master: 0.8,
  music: 0.8,
  ambience: 0.8,
  effects: 0.8,
  muted: false,
  motion: 'auto',
  textSize: 'comfortable',
};

const KEY = 'the-slow-line/settings/v1';

const clamp01 = (v: unknown, fallback: number): number =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : fallback;

/** Merge untrusted stored JSON over the defaults, field by field. */
export function normalizeSettings(raw: unknown): Settings {
  const r = (raw ?? {}) as Partial<Settings>;
  return {
    master: clamp01(r.master, DEFAULT_SETTINGS.master),
    music: clamp01(r.music, DEFAULT_SETTINGS.music),
    ambience: clamp01(r.ambience, DEFAULT_SETTINGS.ambience),
    effects: clamp01(r.effects, DEFAULT_SETTINGS.effects),
    muted: typeof r.muted === 'boolean' ? r.muted : DEFAULT_SETTINGS.muted,
    motion: r.motion === 'reduce' || r.motion === 'full' ? r.motion : 'auto',
    textSize: r.textSize === 'large' ? 'large' : 'comfortable',
  };
}

export function loadSettings(): Settings | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    return normalizeSettings(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function saveSettings(settings: Settings): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    // A full or unavailable storage must never break play.
  }
}

/**
 * Slider position -> gain multiplier. Square curve: 0.5 on the slider
 * is a quarter of full gain, which is where quiet games live.
 */
export function volumeToGain(position: number): number {
  const p = Math.min(1, Math.max(0, position));
  return p * p;
}

/** Should the scene hold still, given the setting and the device? */
export function reducedMotion(settings: Settings, devicePrefersReduce: boolean): boolean {
  if (settings.motion === 'reduce') return true;
  if (settings.motion === 'full') return false;
  return devicePrefersReduce;
}

/**
 * Reflect motion/text choices onto <body> for CSS. The stylesheet keys
 * its reduced-motion rules off body[data-motion='reduce'] rather than
 * the media query, so the player's override can win either way.
 */
export function applyDisplaySettings(settings: Settings): void {
  if (typeof document === 'undefined') return;
  const device =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.body.dataset.motion = reducedMotion(settings, device) ? 'reduce' : 'full';
  document.body.dataset.text = settings.textSize;
}
