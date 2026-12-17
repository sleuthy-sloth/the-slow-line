import { describe, expect, it } from 'vitest';
import { createDay, passengersForTrain, spawnPassenger } from '../day';
import { guaranteedEventDay, guaranteedEventForDay } from '../content/events';
import { newGame } from '../save';
import { dayRng, makeRng } from '../rng';
import type { Trade } from '../types';

describe('guaranteed events: the fête and the bus', () => {
  it('every seed gets exactly one fête (day 6–7) and one bus day (10–11)', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const fete = guaranteedEventDay(seed, 'village-fete');
      const bus = guaranteedEventDay(seed, 'rail-replacement');
      expect(fete).toBeGreaterThanOrEqual(6);
      expect(fete).toBeLessThanOrEqual(7);
      expect(bus).toBeGreaterThanOrEqual(10);
      expect(bus).toBeLessThanOrEqual(11);
      // And they show up in the created days, once each.
      const save = newGame(seed);
      const seen: string[] = [];
      for (let day = 1; day <= 14; day++) {
        const d = createDay({ ...save, saves: null }, day, 'platform');
        if (d.eventId === 'village-fete' || d.eventId === 'rail-replacement') {
          seen.push(`${d.eventId}@${day}`);
        }
      }
      expect(seen.sort()).toEqual([`rail-replacement@${bus}`, `village-fete@${fete}`].sort());
    }
  });

  it('guaranteedEventForDay agrees with the schedule (Notice announcements)', () => {
    for (let seed = 1; seed <= 50; seed++) {
      for (let day = 1; day <= 14; day++) {
        const id = guaranteedEventForDay(seed, day);
        if (day === guaranteedEventDay(seed, 'village-fete')) expect(id).toBe('village-fete');
        else if (day === guaranteedEventDay(seed, 'rail-replacement')) {
          expect(id).toBe('rail-replacement');
        } else expect(id).toBeUndefined();
      }
    }
  });

  it('fête day never dawns in frost or drizzle', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const save = newGame(seed);
      const fete = guaranteedEventDay(seed, 'village-fete')!;
      const d = createDay({ ...save, saves: null }, fete, 'platform');
      expect(d.eventId).toBe('village-fete');
      expect(['clear', 'overcast', 'wind']).toContain(d.weather);
    }
  });

  it('bus day marks exactly one arrival as the bus', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const save = newGame(seed);
      const bus = guaranteedEventDay(seed, 'rail-replacement')!;
      for (const zone of ['platform', 'waiting-room', 'goods-yard'] as const) {
        const d = createDay({ ...save, saves: null }, bus, zone);
        expect(d.eventId).toBe('rail-replacement');
        expect(d.busTrainIndex).toBeDefined();
        expect(d.busTrainIndex!).toBeGreaterThanOrEqual(0);
        expect(d.busTrainIndex!).toBeLessThan(d.trains);
      }
      const ordinary = createDay({ ...save, saves: null }, 2, 'platform');
      expect(ordinary.busTrainIndex).toBeUndefined();
    }
  });

  it('the bus brings fewer passengers than a train on the same day', () => {
    const save = newGame(42);
    const busDay = guaranteedEventDay(42, 'rail-replacement')!;
    const day = createDay({ ...save, saves: null }, busDay, 'goods-yard');
    let busTotal = 0;
    let trainTotal = 0;
    for (let i = 0; i < 400; i++) {
      busTotal += passengersForTrain(
        save,
        { ...day, trainIndex: day.busTrainIndex! },
        makeRng(1000 + i)
      );
      trainTotal += passengersForTrain(save, { ...day, trainIndex: 0 }, makeRng(1000 + i));
    }
    expect(busTotal).toBeLessThan(trainTotal);
  });

  it('fête crowds lean souvenir/refreshment and wear rosettes; bus crowds lean comfort', () => {
    const countTrades = (eventId: string) => {
      const save = newGame(7);
      const dayNum = guaranteedEventDay(7, eventId)!;
      const day = createDay({ ...save, saves: null }, dayNum, 'platform');
      const counts: Record<Trade, number> = {
        reading: 0, refreshment: 0, comfort: 0, souvenir: 0,
      };
      let festive = 0;
      const rng = dayRng(1234, 5);
      for (let i = 0; i < 800; i++) {
        const p = spawnPassenger(save, day, rng);
        counts[p.trade] += 1;
        if (p.festive) festive += 1;
      }
      return { counts, festive };
    };
    const fete = countTrades('village-fete');
    expect(fete.counts.souvenir + fete.counts.refreshment).toBeGreaterThan(
      fete.counts.reading + fete.counts.comfort
    );
    expect(fete.festive).toBeGreaterThan(400);
    const bus = countTrades('rail-replacement');
    expect(bus.counts.comfort).toBeGreaterThan(bus.counts.souvenir);
    expect(bus.festive).toBe(0);
  });
});
