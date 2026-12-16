import type { DayState, Passenger, Save, Trade, Weather, ZoneId } from './types';
import { RULES, sellChance } from './rules';
import { clamp, dayRng, pick, randInt, type Rng } from './rng';
import { ZONE_BY_ID } from './content/zones';
import { WEATHER, WEATHER_ORDER } from './content/weather';
import { EVENTS, EVENT_BY_ID } from './content/events';
import { CHARACTERS, PASSENGER_HAIR, PASSENGER_SKIN } from './content/characters';
import { TRADE_META } from './content/trades';
import { STOCK_BY_ID } from './content/stock';
import { makeEnquiry } from './match';

export function emptyGlimmer(): Record<Trade, number> {
  return { reading: 0, refreshment: 0, comfort: 0, souvenir: 0 };
}

/** Roll tomorrow's weather with a bias towards staying put. */
export function rollWeather(rng: Rng, previous: Weather): Weather {
  if (rng() < 0.45) return previous;
  const pool = WEATHER_ORDER.filter((w) => w !== previous);
  return pick(rng, pool);
}

/** The event running today, if any. */
export function eventForDay(rng: Rng, day: number, weather: Weather): string | undefined {
  const eligible = EVENTS.filter((e) => e.days.includes(day) && !(e.except ?? []).includes(weather));
  if (eligible.length === 0) return undefined;
  if (rng() < 0.35) return undefined;
  return pick(rng, eligible).id;
}

export function createDay(save: Save, day: number, zone: ZoneId): DayState {
  const rng = dayRng(save.seed, day);
  const previous: Weather = save.saves?.weather ?? 'overcast';
  const weather = rollWeather(rng, previous);
  const tomorrowWeather = rollWeather(rng, weather);
  const eventId = eventForDay(rng, day, weather);
  const z = ZONE_BY_ID[zone] ?? ZONE_BY_ID.platform;

  return {
    day,
    weather,
    tomorrowWeather,
    zone,
    eventId,
    trains: z.trains,
    trainIndex: 0,
    passengers: [],
    bellRung: 0,
    closed: false,
    takings: [],
    upkeep: 0,
    fee: z.fee,
    glimmer: emptyGlimmer(),
  };
}

let passengerCounter = 0;

/** Spawn one passenger: a named regular if rolled, else a stranger for a trade. */
export function spawnPassenger(save: Save, day: DayState, rng: Rng): Passenger {
  passengerCounter += 1;
  const id = `p${passengerCounter}`;
  const metCharacters = CHARACTERS.filter((c) => save.met.includes(c.id));

  const isRegular = metCharacters.length > 0 && rng() < RULES.regularChance;
  if (isRegular) {
    const c = pick(rng, metCharacters);
    return {
      id,
      characterId: c.id,
      trade: c.wants,
      patience: 16000,
      spawnedAt: 0,
      state: 'browsing',
      purchases: 0,
      stack: [],
      x: 0,
      facing: 1,
      colors: { hair: c.colors.hair, coat: c.colors.coat, skin: c.colors.skin },
      hasHat: c.silhouette === 'hat' || c.silhouette === 'cap',
    };
  }

  // Weight the crowd by the zone's affinity, so each place feels like itself.
  const z = ZONE_BY_ID[day.zone];
  const trades: Trade[] = ['reading', 'refreshment', 'comfort', 'souvenir'];
  const weights = trades.map((t) => Math.max(0.15, z?.affinity[t] ?? 1));
  const total = weights.reduce((a, b) => a + b, 0);
  let roll = rng() * total;
  let trade: Trade = 'reading';
  for (let i = 0; i < trades.length; i++) {
    roll -= weights[i];
    if (roll <= 0) {
      trade = trades[i];
      break;
    }
  }

  return {
    id,
    trade,
    patience: 17000,
    spawnedAt: 0,
    state: 'browsing',
    purchases: 0,
    stack: [],
    x: 0,
    facing: 1,
    colors: { hair: pick(rng, PASSENGER_HAIR), coat: TRADE_META[trade].colour, skin: pick(rng, PASSENGER_SKIN) },
    hasHat: rng() < 0.3,
  };
}

/** How many passengers the next train brings. */
export function passengersForTrain(save: Save, day: DayState, rng: Rng): number {
  const z = ZONE_BY_ID[day.zone];
  const base = z ? randInt(rng, z.crowding[0], z.crowding[1]) : 2;
  const event = day.eventId ? EVENT_BY_ID[day.eventId] : null;
  const crowd = event ? event.crowd : 1;
  const footfall = save.decor.includes('restored-signal') ? 1 : 0;
  return clamp(Math.round(base * crowd) + (rng() < 0.5 ? footfall : 0), 1, 6);
}

export interface BuyResult {
  bought: boolean;
  itemId?: string;
  itemName?: string;
  price: number;
  raisedEnquiry: boolean;
}

/**
 * One browsing attempt: does this passenger find something they want?
 * Their trade sets the chance; a successful roll picks any one item from
 * that trade's shelf.
 */
export function attemptBrowse(save: Save, day: DayState, p: Passenger, rng: Rng): BuyResult {
  const cap = save.decor.includes('marmalade-cat')
    ? RULES.purchasesWithCat
    : RULES.purchasesPerPassenger;

  if (p.purchases >= cap) return { bought: false, price: 0, raisedEnquiry: false };

  const chance = sellChance(save, day, p.trade);
  const shelf = shelfItemsOfTrade(save, p.trade);

  if (rng() < chance && shelf.length > 0) {
    const entry = pick(rng, shelf);
    return { bought: true, itemId: entry.id, itemName: entry.name, price: entry.sell, raisedEnquiry: false };
  }

  const raise = rng() < RULES.enquiryChance;
  return { bought: false, price: 0, raisedEnquiry: raise };
}

function shelfItemsOfTrade(save: Save, trade: Trade): { id: string; name: string; sell: number }[] {
  const out: { id: string; name: string; sell: number }[] = [];
  for (const [id, qty] of Object.entries(save.shelves)) {
    if (qty <= 0) continue;
    const item = STOCK_BY_ID[id];
    if (item && item.trade === trade) out.push({ id, name: item.name, sell: item.sell });
  }
  return out;
}

export function zoneOf(day: DayState) {
  return ZONE_BY_ID[day.zone];
}

export function weatherOf(day: DayState) {
  return WEATHER[day.weather];
}

export { makeEnquiry };