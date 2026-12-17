import type { DayState, Passenger, Save, Trade, Weather, ZoneId } from './types';
import { RULES, sellChance } from './rules';
import { clamp, dayRng, pick, randInt, type Rng } from './rng';
import { ZONE_BY_ID } from './content/zones';
import { WEATHER, SEASON_WEATHER } from './content/weather';
import { calendarFor } from './calendar';
import { EVENTS, EVENT_BY_ID, guaranteedEventForDay } from './content/events';
import { CHARACTERS, PASSENGER_HAIR, PASSENGER_SKIN } from './content/characters';
import { TRADE_META } from './content/trades';
import { STOCK_BY_ID } from './content/stock';
import { makeEnquiry } from './match';

export function emptyGlimmer(): Record<Trade, number> {
  return { reading: 0, refreshment: 0, comfort: 0, souvenir: 0 };
}

/**
 * Roll a day's weather from its season's pool (roadmap #1), with a
 * bias towards staying put — yesterday's weather persists only if
 * the season allows it, so snow never lingers into Summer.
 */
export function rollWeather(rng: Rng, previous: Weather, day = 1): Weather {
  const pool = SEASON_WEATHER[calendarFor(day).season];
  if (rng() < 0.45 && pool.some(([w]) => w === previous)) return previous;
  const total = pool.reduce((a, [, n]) => a + n, 0);
  let roll = rng() * total;
  for (const [w, n] of pool) {
    roll -= n;
    if (roll <= 0) return w;
  }
  return pool[0][0];
}

/**
 * The event running today, if any. The fête and the bus are guaranteed
 * on their seeded days; the smaller events still roll, and never land
 * on a guaranteed day.
 */
export function eventForDay(
  seed: number,
  rng: Rng,
  day: number,
  weather: Weather
): string | undefined {
  const guaranteed = guaranteedEventForDay(seed, day);
  if (guaranteed) return guaranteed;
  const eligible = EVENTS.filter(
    (e) => !e.guaranteed && e.days.includes(calendarFor(day).dayOfSeason) && !(e.except ?? []).includes(weather)
  );
  if (eligible.length === 0) return undefined;
  if (rng() < 0.35) return undefined;
  return pick(rng, eligible).id;
}

/**
 * The weather for a given day, derived purely from seed + day so the
 * Notice forecast, the morning preview, and the day itself can never
 * disagree. Yesterday's weather biases today's (45% persistence,
 * season pool permitting), and a fête day softens out of frost or
 * drizzle. Iterating from day 1 is cheap at this game's scale.
 */
export function weatherForDay(seed: number, day: number): Weather {
  let previous: Weather = 'overcast';
  let weather: Weather = 'overcast';
  for (let d = 1; d <= day; d++) {
    weather = rollWeather(dayRng(seed ^ 0x9e3779b9, d), previous, d);
    if (guaranteedEventForDay(seed, d) === 'village-fete') {
      if (weather === 'frost') weather = 'clear';
      else if (weather === 'drizzle') weather = 'overcast';
    }
    previous = weather;
  }
  return weather;
}

export function createDay(save: Save, day: number, zone: ZoneId): DayState {
  const rng = dayRng(save.seed, day);
  const weather = weatherForDay(save.seed, day);
  const eventId = eventForDay(save.seed, rng, day, weather);
  const tomorrowWeather = weatherForDay(save.seed, day + 1);
  const z = ZONE_BY_ID[zone] ?? ZONE_BY_ID.platform;

  return {
    day,
    weather,
    tomorrowWeather,
    zone,
    eventId,
    trains: z.trains,
    trainIndex: 0,
    // One arrival today is the red bus: the second, so the day starts
    // and ends with proper trains and the bus is the middle surprise.
    busTrainIndex:
      eventId === 'rail-replacement' ? Math.min(1, z.trains - 1) : undefined,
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
      patience: 32000,
      spawnedAt: 0,
      state: 'browsing',
      purchases: 0,
      stack: [],
      x: 0,
      facing: 1,
      colors: { hair: c.colors.hair, coat: c.colors.coat, skin: c.colors.skin },
      hasHat: c.silhouette === 'hat' || c.silhouette === 'cap',
      festive: day.eventId === 'village-fete',
    };
  }

  // Weight the crowd by the zone's affinity, so each place feels like
  // itself — and by the day's event, so a fête crowd leans souvenir and
  // refreshment while bus passengers lean comfort and reading. The coat
  // colour still announces the trade, exactly as always.
  const z = ZONE_BY_ID[day.zone];
  const event = day.eventId ? EVENT_BY_ID[day.eventId] : null;
  const trades: Trade[] = ['reading', 'refreshment', 'comfort', 'souvenir'];
  const weights = trades.map(
    (t) => Math.max(0.15, z?.affinity[t] ?? 1) * (1 + (event?.tradeBonus[t] ?? 0) * 4)
  );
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
    // Bus passengers have already waited once today; they are kind about
    // it, but their patience is a little thinner.
    patience: day.eventId === 'rail-replacement' ? 26000 : 35000,
    spawnedAt: 0,
    state: 'browsing',
    purchases: 0,
    stack: [],
    x: 0,
    facing: 1,
    colors: { hair: pick(rng, PASSENGER_HAIR), coat: TRADE_META[trade].colour, skin: pick(rng, PASSENGER_SKIN) },
    hasHat: rng() < (day.eventId === 'village-fete' ? 0.65 : 0.3),
    festive: day.eventId === 'village-fete' && rng() < 0.75,
  };
}

/** How many passengers the next train brings. */
export function passengersForTrain(save: Save, day: DayState, rng: Rng): number {
  const z = ZONE_BY_ID[day.zone];
  const base = z ? randInt(rng, z.crowding[0], z.crowding[1]) : 2;
  const event = day.eventId ? EVENT_BY_ID[day.eventId] : null;
  let crowd = event ? event.crowd : 1;
  // The replacement bus is smaller than a train and some people simply
  // do not come: that one arrival brings about a quarter fewer.
  if (day.busTrainIndex !== undefined && day.trainIndex === day.busTrainIndex) {
    crowd *= 0.75;
  }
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

  // Bus-day passengers ask for help more readily: they have time to fill
  // and a timetable nobody trusts. Nobody leaves cross, as ever.
  const enquiryChance =
    RULES.enquiryChance + (day.eventId === 'rail-replacement' ? 0.15 : 0);
  const raise = rng() < enquiryChance;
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