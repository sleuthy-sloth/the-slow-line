import type { Trade, Weather } from '../types';

export interface GameEvent {
  id: string;
  name: string;
  blurb: string;
  /** Days it can run on. */
  days: number[];
  /** Multiplies passenger numbers per train. */
  crowd: number;
  /** Flat trade bonuses. */
  tradeBonus: Partial<Record<Trade, number>>;
  /** Weather it will not run in. */
  except?: Weather[];
}

/**
 * Small, legible events. Each should be readable from the notice board and
 * felt within one day.
 */
export const EVENTS: GameEvent[] = [
  {
    id: 'village-fete',
    name: 'The Village Fête',
    blurb:
      'The field behind the goods yard, bunting up, a brass band at two. Everyone comes to the station first.',
    days: [6, 7],
    crowd: 1.45,
    tradeBonus: { souvenir: 0.1, refreshment: 0.08 },
    except: ['frost'],
  },
  {
    id: 'rail-replacement',
    name: 'Rail Replacement Bus',
    blurb:
      'Engineering work past the viaduct. The bus stops at the station and nobody knows when it leaves.',
    days: [4, 10, 11],
    crowd: 1.3,
    tradeBonus: { comfort: 0.12, reading: 0.06 },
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