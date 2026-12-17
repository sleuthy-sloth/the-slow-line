import { describe, expect, it } from 'vitest';
import { initialState, reducer } from '../reducer';
import { migrateSave, newGame, SAVE_VERSION } from '../save';
import type { Save } from '../types';
import {
  STAMPS,
  VILLAGE_STAMP_IDS,
  pendingVillageNews,
  villageFraction,
} from '../content/stamps';
import { VISIBLE_RESTORES } from '../content/decor';

function saveWith(patch: Partial<Save>): Save {
  return { ...newGame(42), ...patch };
}

describe('village revival content (roadmap #6)', () => {
  it('maps every stamp to a named village change and a morning line', () => {
    for (const stamp of STAMPS) {
      expect(stamp.villageChange.length).toBeGreaterThan(20);
      expect(stamp.villageLine.length).toBeGreaterThan(30);
    }
    // One step per stamp earned in play; the last train is the
    // chapter ending and seasonal stamps mark the year, not the lane.
    expect(VILLAGE_STAMP_IDS).toEqual(
      STAMPS.filter((s) => s.id !== 'last-train' && !s.seasonal).map((s) => s.id)
    );
    expect(VILLAGE_STAMP_IDS.length).toBe(6);
  });

  it('crossfades one step per village stamp, capped at fully revived', () => {
    expect(villageFraction([])).toBe(0);
    expect(villageFraction(['first-train'])).toBeCloseTo(1 / 6);
    expect(villageFraction(['first-train', 'waiting-room-open', 'goods-yard-open'])).toBeCloseTo(0.5);
    expect(villageFraction(VILLAGE_STAMP_IDS)).toBe(1);
    // The finale stamp adds no step, and duplicates cannot overflow.
    expect(villageFraction(['last-train'])).toBe(0);
    expect(villageFraction([...VILLAGE_STAMP_IDS, 'last-train', 'first-train'])).toBe(1);
  });
});

describe('morning-after reveal', () => {
  it('holds earned stamps as pending news until revealed', () => {
    const save = saveWith({ stamps: ['first-train'], villageRevealed: [] });
    expect(pendingVillageNews(save).map((s) => s.id)).toEqual(['first-train']);
    const revealed = { ...save, villageRevealed: ['first-train'] };
    expect(pendingVillageNews(revealed)).toEqual([]);
    // The last train never queues morning news; its line is the finale's.
    const finale = saveWith({ stamps: ['last-train'], villageRevealed: [] });
    expect(pendingVillageNews(finale)).toEqual([]);
  });

  it('reveals on opening the station, so a morning reload keeps the news', () => {
    const save = saveWith({
      day: 2,
      stamps: ['first-train'],
      villageRevealed: [],
      beats: ['agnes-first'],
      zones: ['platform', 'waiting-room'],
    });
    // Still pending while the Notice is being read…
    expect(pendingVillageNews(save)).toHaveLength(1);
    const started = reducer(
      { ...initialState(save), phase: 'morning' },
      { type: 'START', zone: 'platform' }
    );
    expect(started.save.villageRevealed).toEqual(['first-train']);
    expect(pendingVillageNews(started.save)).toEqual([]);
    // …and the stamp itself is untouched.
    expect(started.save.stamps).toEqual(['first-train']);
  });

  it('queues several stamps earned together as one morning of news', () => {
    const save = saveWith({
      stamps: ['first-train', 'waiting-room-open', 'goods-yard-open'],
      villageRevealed: ['first-train'],
    });
    expect(pendingVillageNews(save).map((s) => s.id)).toEqual([
      'waiting-room-open',
      'goods-yard-open',
    ]);
  });
});

describe('Under Cover stamp', () => {
  it('is earned when the visible restores come back', () => {
    const almost = VISIBLE_RESTORES.slice(0, 5);
    const save = saveWith({ purse: 500, decor: almost, stamps: [] });
    const bought = reducer(
      { ...initialState(save), phase: 'morning' },
      { type: 'BUY_DECOR', decorId: VISIBLE_RESTORES[5] }
    );
    expect(bought.save.stamps).toContain('full-canopy');
    expect(pendingVillageNews(bought.save).map((s) => s.id)).toContain('full-canopy');
  });

  it('is not earned early, and never twice', () => {
    const save = saveWith({ purse: 500, decor: VISIBLE_RESTORES.slice(0, 4), stamps: [] });
    const early = reducer(
      { ...initialState(save), phase: 'morning' },
      { type: 'BUY_DECOR', decorId: VISIBLE_RESTORES[4] }
    );
    expect(early.save.stamps).not.toContain('full-canopy');

    const done = saveWith({
      purse: 500,
      decor: VISIBLE_RESTORES.slice(0, 6),
      stamps: ['full-canopy'],
    });
    const again = reducer(
      { ...initialState(done), phase: 'morning' },
      { type: 'BUY_DECOR', decorId: VISIBLE_RESTORES[6] }
    );
    expect(again.save.stamps.filter((id) => id === 'full-canopy')).toHaveLength(1);
  });
});

describe('save migration to v3', () => {
  it('counts already-earned stamps as revealed in an older save', () => {
    const v2 = saveWith({
      version: 2,
      stamps: ['first-train', 'waiting-room-open'],
    }) as Partial<Save>;
    delete v2.villageRevealed;
    const migrated = migrateSave(v2 as Save);
    expect(migrated?.version).toBe(SAVE_VERSION);
    expect(migrated?.villageRevealed).toEqual(['first-train', 'waiting-room-open']);
    expect(migrated && pendingVillageNews(migrated)).toEqual([]);
    // The painting still reflects those stamps immediately.
    expect(migrated && villageFraction(migrated.stamps)).toBeCloseTo(2 / 6);
  });

  it('refuses a future-version save', () => {
    const future = saveWith({ version: SAVE_VERSION + 1 });
    expect(migrateSave(future)).toBeNull();
  });
});
