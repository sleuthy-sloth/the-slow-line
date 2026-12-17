import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SETTINGS,
  normalizeSettings,
  reducedMotion,
  volumeToGain,
} from '../../settings';

describe('settings normalization', () => {
  it('defaults when nothing is stored', () => {
    expect(normalizeSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(normalizeSettings(undefined)).toEqual(DEFAULT_SETTINGS);
    expect(normalizeSettings('nonsense')).toEqual(DEFAULT_SETTINGS);
  });

  it('clamps volumes into 0..1 and rejects non-numbers', () => {
    const s = normalizeSettings({ master: 2, music: -1, ambience: 'loud', effects: NaN });
    expect(s.master).toBe(1);
    expect(s.music).toBe(0);
    expect(s.ambience).toBe(DEFAULT_SETTINGS.ambience);
    expect(s.effects).toBe(DEFAULT_SETTINGS.effects);
  });

  it('only accepts known motion and text choices', () => {
    expect(normalizeSettings({ motion: 'reduce' }).motion).toBe('reduce');
    expect(normalizeSettings({ motion: 'full' }).motion).toBe('full');
    expect(normalizeSettings({ motion: 'wobbly' }).motion).toBe('auto');
    expect(normalizeSettings({ textSize: 'large' }).textSize).toBe('large');
    expect(normalizeSettings({ textSize: 'huge' }).textSize).toBe('comfortable');
    expect(normalizeSettings({ muted: true }).muted).toBe(true);
    expect(normalizeSettings({ muted: 'yes' }).muted).toBe(false);
  });
});

describe('volume mapping', () => {
  it('is a square curve: half slider, quarter gain', () => {
    expect(volumeToGain(0)).toBe(0);
    expect(volumeToGain(0.5)).toBeCloseTo(0.25);
    expect(volumeToGain(1)).toBe(1);
  });

  it('clamps outside the slider range', () => {
    expect(volumeToGain(-0.5)).toBe(0);
    expect(volumeToGain(1.5)).toBe(1);
  });

  it('default slider positions reproduce the original mix', () => {
    // Engine normalizes by gainOf(0.8); defaults sit at 0.8 so the
    // shipped balance is unchanged until a player moves a slider.
    for (const v of [
      DEFAULT_SETTINGS.master,
      DEFAULT_SETTINGS.music,
      DEFAULT_SETTINGS.ambience,
      DEFAULT_SETTINGS.effects,
    ]) {
      expect(volumeToGain(v) / volumeToGain(0.8)).toBeCloseTo(1);
    }
  });
});

describe('reduced motion override', () => {
  const base = { ...DEFAULT_SETTINGS };
  it('auto follows the device', () => {
    expect(reducedMotion({ ...base, motion: 'auto' }, true)).toBe(true);
    expect(reducedMotion({ ...base, motion: 'auto' }, false)).toBe(false);
  });
  it('reduce and full win either way', () => {
    expect(reducedMotion({ ...base, motion: 'reduce' }, false)).toBe(true);
    expect(reducedMotion({ ...base, motion: 'full' }, true)).toBe(false);
  });
});
