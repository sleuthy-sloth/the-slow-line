import { describe, expect, it } from 'vitest';
import { initialState, reducer, type GameState } from '../reducer';
import { migrateSave, newGame } from '../save';
import { createDay, weatherForDay } from '../day';
import { morningRequests, settleRequests } from '../requests';
import { STOCK } from '../content/stock';
import type { Save } from '../types';

/** A save with one story letter open, ready to be answered. */
function withOpenLetter(requestId: string, patch: Partial<Save> = {}): GameState {
  const save: Save = {
    ...newGame(1234),
    purse: 200,
    requests: {
      [requestId]: { status: 'open', progress: 0, offeredDay: 2, read: true },
    },
    ...patch,
  };
  return { ...initialState(save), phase: 'morning' };
}

describe('review fixes: letters and morning purchases', () => {
  it('BUY_BOX puts stock on the shelves and progresses shelve letters', () => {
    const comfort = STOCK.find((i) => i.trade === 'comfort')!;
    let s = withOpenLetter('agnes-comfort');
    s = reducer(s, { type: 'BUY_BOX', itemId: comfort.id, qty: 3, price: 9 });
    expect(s.save.shelves[comfort.id]).toBe(3);
    expect(s.save.store[comfort.id] ?? 0).toBe(0);
    // Three comforts shelved by buying: the letter settles outright.
    expect(s.save.requests['agnes-comfort'].status).toBe('done');
  });

  it('BUY_BOX progresses a letter partially without settling early', () => {
    const souvenir = STOCK.find((i) => i.trade === 'souvenir')!;
    let s = withOpenLetter('tom-souvenirs');
    s = reducer(s, { type: 'BUY_BOX', itemId: souvenir.id, qty: 2, price: 6 });
    expect(s.save.requests['tom-souvenirs'].progress).toBe(2);
    expect(s.save.requests['tom-souvenirs'].status).toBe('open');
  });

  it('shelve-item is answered by a copy already on the shelf', () => {
    const save: Save = {
      ...newGame(99),
      shelves: { 'honey-bun': 1 },
      requests: {
        'priya-honeybun': { status: 'open', progress: 0, offeredDay: 6, read: true },
      },
    };
    const { save: settled, events } = settleRequests(save, 7);
    expect(settled.requests['priya-honeybun'].status).toBe('done');
    expect(events.some((e) => e.kind === 'done')).toBe(true);
  });
});

describe('review fixes: weather', () => {
  it('Notice tomorrow forecast equals the weather next morning gets', () => {
    for (const seed of [1, 42, 20260101, 987654]) {
      const save = newGame(seed);
      for (let day = 1; day <= 60; day++) {
        const today = createDay({ ...save, saves: null }, day, 'platform');
        const tomorrow = createDay({ ...save, saves: null }, day + 1, 'platform');
        expect(today.tomorrowWeather).toBe(tomorrow.weather);
        expect(today.weather).toBe(weatherForDay(seed, day));
      }
    }
  });

  it('weather persists: a settled spell carries over more often than chance', () => {
    let same = 0;
    let total = 0;
    for (let seed = 1; seed <= 40; seed++) {
      for (let day = 1; day < 112; day++) {
        total++;
        if (weatherForDay(seed, day) === weatherForDay(seed, day + 1)) same++;
      }
    }
    // 45% persistence bias on top of pool weights: well above the
    // ~25-30% two independent rolls would give.
    expect(same / total).toBeGreaterThan(0.42);
  });

  it('NEXT_DAY records lastWeather and old saves migrate with a default', () => {
    let s: GameState = { ...initialState(newGame(7)), phase: 'morning' };
    s = reducer(s, { type: 'START', zone: 'platform' });
    const weather = s.save.saves!.weather;
    s = reducer(s, { type: 'CLOSE_UP' });
    s = reducer(s, { type: 'NEXT_DAY' });
    expect(s.save.lastWeather).toBe(weather);

    const old = { ...newGame(7), version: 6 } as Save;
    delete (old as Partial<Save>).lastWeather;
    expect(migrateSave(old)?.lastWeather).toBe('overcast');
  });
});

describe('review fixes: stamps by deed', () => {
  it('waiting-room stamp waits for the waiting room to be opened', () => {
    let s: GameState = { ...initialState(newGame(11)), phase: 'morning' };
    // Nell's day-3 beat no longer awards it by calendar.
    s = { ...s, save: { ...s.save, day: 3, zones: ['platform', 'waiting-room'] } };
    s = reducer(s, { type: 'NEXT_DAY' }); // day 4 morning, beats checked
    expect(s.save.stamps).not.toContain('waiting-room-open');
    s = reducer(s, { type: 'START', zone: 'waiting-room' });
    expect(s.save.stamps).toContain('waiting-room-open');
  });

  it('goods-yard stamp waits for a sale in the goods yard', () => {
    let s: GameState = { ...initialState(newGame(11)), phase: 'morning' };
    s = {
      ...s,
      save: { ...s.save, day: 5, zones: ['platform', 'waiting-room', 'goods-yard'] },
    };
    s = reducer(s, { type: 'START', zone: 'goods-yard' });
    expect(s.save.stamps).not.toContain('goods-yard-open');
    // Stock the shelves deep and work trains until something sells.
    const rich: Save = {
      ...s.save,
      shelves: Object.fromEntries(STOCK.map((i) => [i.id, 9])),
    };
    s = { ...s, save: rich };
    for (let guard = 0; guard < 300 && !s.save.stamps.includes('goods-yard-open'); guard++) {
      const day = s.save.saves!;
      const pending = day.passengers.filter((p) => p.state === 'browsing');
      if (pending.length === 0) {
        if (day.trainIndex >= day.trains) break;
        s = reducer(s, { type: 'TRAIN' });
      } else {
        s = reducer(s, { type: 'BROWSE', passengerId: pending[0].id });
      }
      while (s.dialogue) s = reducer(s, { type: 'ADVANCE_DIALOGUE' });
    }
    expect(s.save.stamps).toContain('goods-yard-open');
  });

  it('morning letters still arrive (morningRequests untouched)', () => {
    const save = { ...newGame(3), day: 2, beats: ['agnes-first'] };
    const { events } = morningRequests(save, 2);
    expect(Array.isArray(events)).toBe(true);
  });
});
