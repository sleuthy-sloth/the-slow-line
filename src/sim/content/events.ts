import type { Trade, Weather } from '../types';
import { makeRng } from '../rng';

export interface GameEvent {
  id: string;
  name: string;
  blurb: string;
  /** Days it can run on. For guaranteed events, the window it lands in. */
  days: number[];
  /** Multiplies passenger numbers per train. */
  crowd: number;
  /** Flat trade bonuses (sell chance; also leans who shows up). */
  tradeBonus: Partial<Record<Trade, number>>;
  /** Weather it will not run in. */
  except?: Weather[];
  /**
   * Guaranteed events happen exactly once in every run, on a seeded day
   * inside their window — the village fête and the rail-replacement bus
   * are story beats, not dice rolls, so every player meets both.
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
    days: [6, 7],
    crowd: 1.45,
    tradeBonus: { souvenir: 0.1, refreshment: 0.08 },
    guaranteed: true,
  },
  {
    id: 'rail-replacement',
    name: 'Rail Replacement Bus',
    blurb:
      'Engineering work past the viaduct. One train today is a red bus instead — its passengers will want somewhere warm to sit and something to read while they wait.',
    days: [10, 11],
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
    days: [3, 9, 12],
    crowd: 1.55,
    tradeBonus: { refreshment: 0.1, souvenir: 0.08 },
    except: ['drizzle', 'frost'],
  },
  {
    id: 'parish-meeting',
    name: 'Parish Council Sits',
    blurb:
      'Seven councillors, one agenda, and a disagreement about the hedge that has lasted since 1949.',
    days: [5, 8, 13],
    crowd: 1.2,
    tradeBonus: { reading: 0.1, comfort: 0.06 },
    except: ['frost'],
  },
];

export const EVENT_BY_ID: Record<string, GameEvent> = Object.fromEntries(
  EVENTS.map((e) => [e.id, e])
);

/**
 * The seeded day a guaranteed event lands on. Pure function of the save
 * seed, so the morning Notice can announce it the day before and every
 * player is guaranteed exactly one fête and one bus day in the slice.
 */
export function guaranteedEventDay(seed: number, eventId: string): number | undefined {
  const event = EVENT_BY_ID[eventId];
  if (!event?.guaranteed) return undefined;
  const rng = makeRng(seed ^ (eventId === 'village-fete' ? 0xfe7e : 0xb05));
  return event.days[Math.floor(rng() * event.days.length) % event.days.length];
}

/** The guaranteed event scheduled for a given day, if any. */
export function guaranteedEventForDay(seed: number, day: number): string | undefined {
  for (const event of EVENTS) {
    if (event.guaranteed && guaranteedEventDay(seed, event.id) === day) return event.id;
  }
  return undefined;
}
