import type { Trade, Weather } from '../types';
import { makeRng } from '../rng';
import { calendarFor, SEASON_DAYS, TRIAL_DAYS } from '../calendar';

export interface GameEvent {
  id: string;
  name: string;
  blurb: string;
  /**
   * Days of the season it can run on. For the small events these are
   * the mornings they might roll; the guaranteed events schedule
   * themselves (see below) and ignore this.
   */
  days: number[];
  /** Multiplies passenger numbers per train. */
  crowd: number;
  /** Flat trade bonuses (sell chance; also leans who shows up). */
  tradeBonus: Partial<Record<Trade, number>>;
  /** Weather it will not run in. */
  except?: Weather[];
  /**
   * Guaranteed events are story beats, not dice rolls: the fête
   * closes every season, the bus comes once a season, and every
   * player meets both in the trial.
   */
  guaranteed?: boolean;
}

/**
 * Small, legible events. Each should be readable from the notice board and
 * felt within one day. The fête and the bus are visible in the diorama
 * itself (painted stalls and bunting; a red bus at the station).
 */
export const EVENTS: GameEvent[] = [
  {
    id: 'village-fete',
    name: 'The Village Fête',
    blurb:
      'Stalls on the platform, bunting over the rails and a brass band by the bench. Everyone comes to the station first — bring out the souvenirs and something sweet.',
    days: [SEASON_DAYS],
    crowd: 1.45,
    tradeBonus: { souvenir: 0.1, refreshment: 0.08 },
    guaranteed: true,
  },
  {
    id: 'rail-replacement',
    name: 'Rail Replacement Bus',
    blurb:
      'Engineering work past the viaduct. One train today is a red bus instead — its passengers will want somewhere warm to sit and something to read while they wait.',
    days: [],
    // The day as a whole is ordinary; the bus itself brings fewer people
    // (see passengersForTrain) and they lean comfort/reading.
    crowd: 1,
    tradeBonus: { comfort: 0.12, reading: 0.06 },
    guaranteed: true,
  },
  {
    id: 'school-trip',
    name: 'The School Trip',
    blurb:
      'Thirty children, two teachers and one very tired whistle. They have been saving their pennies for a week.',
    days: [3, 9, 12, 17, 23],
    crowd: 1.55,
    tradeBonus: { refreshment: 0.1, souvenir: 0.08 },
    except: ['drizzle', 'frost', 'snow'],
  },
  {
    id: 'parish-meeting',
    name: 'Parish Council Sits',
    blurb:
      'Seven councillors, one agenda, and a disagreement about the hedge that has lasted since 1949.',
    days: [5, 8, 13, 19, 25],
    crowd: 1.2,
    tradeBonus: { reading: 0.1, comfort: 0.06 },
    except: ['frost', 'snow'],
  },
];

export const EVENT_BY_ID: Record<string, GameEvent> = Object.fromEntries(
  EVENTS.map((e) => [e.id, e])
);

/**
 * The seeded day a guaranteed event lands on inside the trial, so
 * every player meets the fête (day 6–7) and the bus (day 10–11)
 * while the district is still deciding. Pure function of the save
 * seed, so the morning Notice can announce it the day before.
 */
export function guaranteedEventDay(seed: number, eventId: string): number | undefined {
  if (eventId === 'village-fete') {
    const rng = makeRng(seed ^ 0xfe7e);
    return 6 + Math.floor(rng() * 2);
  }
  if (eventId === 'rail-replacement') {
    const rng = makeRng(seed ^ 0xb05);
    return 10 + Math.floor(rng() * 2);
  }
  return undefined;
}

/**
 * The bus comes once a season, on a seeded morning in the middle
 * stretch — engineering work past the viaduct, regular as clockwork,
 * just never the same week twice. In the trial spring it keeps its
 * original day 10–11 appointment.
 */
export function busDayForSeason(seed: number, seasonIndex: number): number {
  if (seasonIndex === 0) return guaranteedEventDay(seed, 'rail-replacement')!;
  const rng = makeRng(seed ^ (0xb05 + seasonIndex * 0x9e37));
  const dayOfSeason = 8 + Math.floor(rng() * 13); // 8–20
  return seasonIndex * SEASON_DAYS + dayOfSeason;
}

/**
 * The guaranteed event scheduled for a given absolute day, if any.
 * The fête closes every season (day 28 — spring, midsummer, harvest,
 * winter fair) and also lands once inside the trial, because the
 * village could not wait. The bus comes once a season.
 */
export function guaranteedEventForDay(seed: number, day: number): string | undefined {
  const cal = calendarFor(day);
  if (cal.isSeasonFinale) return 'village-fete';
  if (day <= TRIAL_DAYS && guaranteedEventDay(seed, 'village-fete') === day) {
    return 'village-fete';
  }
  const seasonIndex = Math.floor((day - 1) / SEASON_DAYS);
  if (busDayForSeason(seed, seasonIndex) === day) return 'rail-replacement';
  return undefined;
}
