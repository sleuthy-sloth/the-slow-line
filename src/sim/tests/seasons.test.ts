import { describe, expect, it } from 'vitest';
import { calendarFor, dayLabel, SEASON_DAYS, YEAR_DAYS } from '../calendar';
import { rollWeather, createDay, eventForDay } from '../day';
import { SEASON_WEATHER } from '../content/weather';
import { guaranteedEventForDay, busDayForSeason } from '../content/events';
import { DECOR_BY_ID } from '../content/decor';
import { villageFraction, VILLAGE_STAMP_IDS } from '../content/stamps';
import { initialState, reducer, type GameState } from '../reducer';
import { migrateSave, newGame, SAVE_VERSION } from '../save';
import { dayRng } from '../rng';
import type { Save } from '../types';

describe('calendar math', () => {
  it('maps absolute days to season, day of season, and year', () => {
    expect(calendarFor(1)).toMatchObject({ season: 'spring', dayOfSeason: 1, year: 1, inTrial: true });
    expect(calendarFor(14)).toMatchObject({ season: 'spring', dayOfSeason: 14, inTrial: true });
    expect(calendarFor(15)).toMatchObject({ season: 'spring', dayOfSeason: 15, inTrial: false });
    expect(calendarFor(28)).toMatchObject({ season: 'spring', dayOfSeason: 28, isSeasonFinale: true });
    expect(calendarFor(29)).toMatchObject({ season: 'summer', dayOfSeason: 1, isSeasonStart: true });
    expect(calendarFor(57).season).toBe('autumn');
    expect(calendarFor(85).season).toBe('winter');
    expect(calendarFor(112)).toMatchObject({ season: 'winter', dayOfSeason: 28, year: 1 });
    expect(calendarFor(113)).toMatchObject({ season: 'spring', dayOfSeason: 1, year: 2 });
    expect(calendarFor(113 + YEAR_DAYS)).toMatchObject({ season: 'spring', year: 3 });
  });

  it('labels trial and season days in words', () => {
    expect(dayLabel(9)).toBe('Day 9 of the fourteen');
    expect(dayLabel(37)).toBe('Summer, day 9 of 28');
    expect(dayLabel(113)).toContain('Year 2');
  });
});

describe('seasonal weather pools', () => {
  it('snow only ever rolls in winter', () => {
    for (const seasonStart of [1, 29, 57]) {
      for (let seed = 0; seed < 60; seed++) {
        for (let d = 0; d < SEASON_DAYS; d++) {
          const day = seasonStart + d;
          const w = rollWeather(dayRng(seed, day), 'snow', day);
          expect(w).not.toBe('snow');
          expect(SEASON_WEATHER[calendarFor(day).season].some(([x]) => x === w)).toBe(true);
        }
      }
    }
  });

  it('winter actually snows, summer mostly shines', () => {
    let snow = 0;
    let clear = 0;
    let n = 0;
    for (let seed = 0; seed < 40; seed++) {
      let prev = rollWeather(dayRng(seed, 85), 'overcast', 85);
      for (let day = 85; day <= 112; day++) {
        prev = rollWeather(dayRng(seed * 31 + day, day), prev, day);
        if (prev === 'snow') snow++;
        n++;
      }
      prev = rollWeather(dayRng(seed, 29), 'overcast', 29);
      for (let day = 29; day <= 56; day++) {
        prev = rollWeather(dayRng(seed * 17 + day, day), prev, day);
        if (prev === 'clear') clear++;
      }
    }
    expect(snow / n).toBeGreaterThan(0.15);
    expect(clear / n).toBeGreaterThan(0.35);
  });

  it('createDay weather always comes from the season pool', () => {
    const save = newGame(1234);
    for (const day of [1, 14, 28, 29, 56, 84, 85, 112, 113, 200]) {
      const d = createDay({ ...save, saves: null }, day, 'platform');
      const pool = SEASON_WEATHER[calendarFor(day).season].map(([w]) => w);
      // Fête softening only swaps within reason (frost/drizzle), never to snow.
      expect(pool).toContain(d.weather);
    }
  });
});

describe('event recurrence', () => {
  it('fête closes every season and lands once in the trial', () => {
    for (let seed = 0; seed < 50; seed++) {
      for (const finale of [28, 56, 84, 112, 140]) {
        expect(guaranteedEventForDay(seed, finale)).toBe('village-fete');
      }
      const trialFetes = [6, 7].filter((d) => guaranteedEventForDay(seed, d) === 'village-fete');
      expect(trialFetes).toHaveLength(1);
    }
  });

  it('bus comes exactly once a season, never on fête day', () => {
    for (let seed = 0; seed < 50; seed++) {
      for (let seasonIndex = 0; seasonIndex < 8; seasonIndex++) {
        const start = seasonIndex * SEASON_DAYS + 1;
        const busDays = Array.from({ length: SEASON_DAYS }, (_, i) => start + i).filter(
          (d) => guaranteedEventForDay(seed, d) === 'rail-replacement'
        );
        expect(busDays).toHaveLength(1);
        expect(calendarFor(busDays[0]).isSeasonFinale).toBe(false);
        expect(busDayForSeason(seed, seasonIndex)).toBe(busDays[0]);
      }
      // Trial appointment kept.
      expect([10, 11]).toContain(busDayForSeason(seed, 0));
    }
  });

  it('small events roll by day of season in later years too', () => {
    // School trip days-of-season recur; find at least one in year 2.
    let found = 0;
    for (let seed = 0; seed < 30; seed++) {
      for (let day = 113; day <= 224; day++) {
        if (eventForDay(seed, dayRng(seed, day), day, 'clear') === 'school-trip') found++;
      }
    }
    expect(found).toBeGreaterThan(0);
  });
});

describe('seasonal decor and stamps', () => {
  it('seasonal decor is buyable only in its season', () => {
    const base = initialState({ ...newGame(7), purse: 500, day: 29 }); // summer
    const refused = reducer(base, { type: 'BUY_DECOR', decorId: 'winter-wreath' });
    expect(refused.save.decor).not.toContain('winter-wreath');
    expect(refused.notice).toContain('winter');
    const bought = reducer(base, { type: 'BUY_DECOR', decorId: 'platform-parasols' });
    expect(bought.save.decor).toContain('platform-parasols');
    expect(DECOR_BY_ID['platform-parasols'].season).toBe('summer');
  });

  it('seasonal stamps do not dilute the village fraction', () => {
    expect(VILLAGE_STAMP_IDS).toHaveLength(6);
    expect(villageFraction(['midsummer', 'harvest', 'winter-fair', 'first-snow'])).toBe(0);
    expect(villageFraction(VILLAGE_STAMP_IDS)).toBe(1);
  });

  it('season finale fêtes earn their seasonal stamp on opening', () => {
    const save: Save = { ...newGame(11), day: 56, zones: ['platform'] }; // midsummer
    const s = reducer(initialState(save), { type: 'START', zone: 'platform' });
    expect(s.save.saves?.eventId).toBe('village-fete');
    expect(s.save.stamps).toContain('midsummer');
  });
});

describe('the year rolls on', () => {
  function atEvening(day: number, patch: Partial<Save> = {}): GameState {
    const save: Save = {
      ...newGame(99),
      day,
      verdictSeen: day > 15,
      saves: {
        day,
        weather: 'clear',
        tomorrowWeather: 'clear',
        zone: 'platform',
        trains: 4,
        trainIndex: 4,
        passengers: [],
        bellRung: 4,
        closed: true,
        takings: [],
        upkeep: 0,
        fee: 0,
        glimmer: { reading: 0, refreshment: 0, comfort: 0, souvenir: 0 },
      },
      ...patch,
    };
    return { ...initialState(save), phase: 'evening' };
  }

  it('day 14 closes into the verdict, then the year continues', () => {
    let s = reducer(atEvening(14), { type: 'NEXT_DAY' });
    expect(s.phase).toBe('finale');
    expect(s.save.endingKind).toBe('verdict');
    expect(s.save.day).toBe(15);
    s = reducer(s, { type: 'CONTINUE_YEAR' });
    expect(s.phase).toBe('morning');
    expect(s.save.ending).toBe(false);
    expect(s.save.verdictSeen).toBe(true);
    expect(s.save.day).toBe(15);
    // And the next morning is an ordinary morning, not another verdict.
    s = reducer({ ...s, phase: 'evening', save: { ...s.save, saves: { ...atEvening(15).save.saves! } } }, { type: 'NEXT_DAY' });
    expect(s.phase).toBe('morning');
    expect(s.save.day).toBe(16);
  });

  it('year end raises the reflection card, then spring again', () => {
    let s = reducer(atEvening(112), { type: 'NEXT_DAY' });
    expect(s.phase).toBe('finale');
    expect(s.save.endingKind).toBe('year');
    expect(s.save.day).toBe(113);
    s = reducer(s, { type: 'CONTINUE_YEAR' });
    expect(s.phase).toBe('morning');
    expect(calendarFor(s.save.day)).toMatchObject({ season: 'spring', year: 2 });
  });

  it('ordinary season boundaries are just mornings', () => {
    const s = reducer(atEvening(28), { type: 'NEXT_DAY' });
    expect(s.phase).toBe('morning');
    expect(s.save.day).toBe(29);
    expect(calendarFor(s.save.day).season).toBe('summer');
  });
});

describe('save migration v5 → v6', () => {
  it('mid-trial saves continue; finished saves keep their verdict card', () => {
    const mid = migrateSave({ ...newGame(5), version: 5, day: 9 } as Save);
    expect(mid?.version).toBe(SAVE_VERSION);
    expect(mid?.day).toBe(9);
    expect(mid?.verdictSeen).toBe(false);

    const finished = migrateSave({
      ...newGame(5),
      version: 5,
      day: 15,
      ending: true,
    } as Save);
    expect(finished?.ending).toBe(true);
    // The title screen is the front door now; Continue lands back on
    // the verdict card, from which the year can roll on.
    let s = initialState(finished!);
    expect(s.phase).toBe('title');
    s = reducer(s, { type: 'CONTINUE' });
    expect(s.phase).toBe('finale');
    s = reducer(s, { type: 'CONTINUE_YEAR' });
    expect(s.phase).toBe('morning');
    expect(s.save.day).toBe(15);
  });

  it('future-version saves are refused', () => {
    expect(migrateSave({ ...newGame(5), version: SAVE_VERSION + 1 } as Save)).toBeNull();
  });
});
