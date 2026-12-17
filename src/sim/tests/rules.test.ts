import { describe, expect, it } from 'vitest';
import { RULES, sellChance, shelfCount, listPrice } from '../rules';
import { createDay } from '../day';
import { newGame } from '../save';
import type { Save, Trade } from '../types';
import { STOCK_BY_ID } from '../content/stock';

function baseSave(patch: Partial<Save> = {}): Save {
  const s = newGame(1234);
  return { ...s, shelves: {}, store: {}, decor: [], shops: {}, ...patch };
}

function dayFor(save: Save, zone: Save['zones'][number] = 'platform') {
  return createDay(save, 1, zone);
}

describe('sell chance', () => {
  it('rises with stock and is capped well below certainty', () => {
    const save = baseSave();
    const day = dayFor(save);
    const empty = sellChance(save, { ...day, weather: 'overcast', eventId: undefined }, 'reading');

    const stocked: Save = { ...save, shelves: { 'beacon-magazine': 12 } };
    const full = sellChance(stocked, { ...day, weather: 'overcast', eventId: undefined }, 'reading');

    expect(empty).toBe(0); // an empty shelf finds nothing
    expect(full).toBeGreaterThan(empty);
    expect(full).toBeLessThanOrEqual(RULES.maxChance);
  });

  it('never exceeds the cap even with every bonus stacked', () => {
    const save: Save = baseSave({
      shelves: Object.fromEntries(
        Object.keys(STOCK_BY_ID)
          .filter((id) => STOCK_BY_ID[id].trade === 'reading')
          .map((id) => [id, 20])
      ),
      decor: ['station-clock', 'restored-signal', 'notice-board'],
    });
    const day = { ...dayFor(save), glimmer: { reading: 0.36, refreshment: 0, comfort: 0, souvenir: 0 } };
    const chance = sellChance(save, day, 'reading');
    expect(chance).toBeLessThanOrEqual(RULES.maxChance);
    expect(chance).toBeGreaterThan(0.5);
  });

  it('decays as the shelf empties', () => {
    const save = baseSave({ shelves: { 'the-quiet-hills': 6 } });
    const day = { ...dayFor(save), weather: 'overcast' as const, eventId: undefined };
    const before = sellChance(save, day, 'reading');
    const after = sellChance({ ...save, shelves: { 'the-quiet-hills': 2 } }, day, 'reading');
    expect(after).toBeLessThan(before);
  });

  it('rewards the zone that favours a trade', () => {
    const save = baseSave({ shelves: { 'borrowed-blanket': 5 } });
    const base = { ...dayFor(save), weather: 'overcast' as const, eventId: undefined };
    const platform = sellChance(save, { ...base, zone: 'platform' }, 'comfort');
    const waitingRoom = sellChance(save, { ...base, zone: 'waiting-room' }, 'comfort');
    expect(waitingRoom).toBeGreaterThan(platform);
  });
});

describe('shelf counting', () => {
  it('ignores emptied lines and other trades', () => {
    const save = baseSave({
      shelves: { 'beacon-magazine': 0, 'urn-tea': 3, 'honey-bun': 2 },
    });
    expect(shelfCount(save, 'reading')).toBe(0);
    expect(shelfCount(save, 'refreshment')).toBe(5);
  });
});

describe('pricing', () => {
  it('applies a shop discount but never lists below one coin', () => {
    const cheap = baseSave({ shops: { 'priya-bakery': true } });
    const item = STOCK_BY_ID['urn-tea'];
    expect(listPrice(baseSave(), item)).toBe(item.buy);
    expect(listPrice(cheap, item)).toBeGreaterThanOrEqual(1);
    expect(listPrice(cheap, item)).toBeLessThanOrEqual(item.buy);
  });
});

describe('day creation', () => {
  it('is deterministic for a seed and day', () => {
    const save = baseSave();
    const a = createDay(save, 4, 'platform');
    const b = createDay(save, 4, 'platform');
    expect(a.weather).toBe(b.weather);
    expect(a.eventId).toBe(b.eventId);
  });

  it('picks up the zone fee and train count', () => {
    const save = baseSave();
    const day = createDay(save, 5, 'goods-yard');
    expect(day.fee).toBe(3);
    expect(day.trains).toBe(4);
    expect(Object.values(day.glimmer).every((g) => g === 0)).toBe(true);
  });
});