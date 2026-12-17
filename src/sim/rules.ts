import type { DayState, Save, StockItem, Trade } from './types';
import { DECOR_BY_ID } from './content/decor';
import { SHOP_BY_ID } from './content/shops';
import { STOCK_BY_ID } from './content/stock';
import { TRADE_META } from './content/trades';
import { WEATHER } from './content/weather';
import { EVENT_BY_ID } from './content/events';
import { ZONE_BY_ID } from './content/zones';
import { clamp } from './rng';

export const RULES = {
  /** Base sell chance for nothing stocked, and per book on the shelf. */
  baseChance: 0.1,
  perItem: 0.09,
  minChance: 0.05,
  /** Hard cap, as in the reference: a shelf always can still fail. */
  maxChance: 0.78,
  /** Purchases one passenger will make before they leave. */
  purchasesPerPassenger: 4,
  purchasesWithCat: 5,
  /** Chance a disappointed passenger raises an enquiry instead of leaving. */
  enquiryChance: 0.45,
  /** Chance an arrival is one of the named regulars instead of a stranger. */
  regularChance: 0.18,
  startingPurse: 40,
  /** The trial: fourteen days to prove the station (then the year). */
  trialDays: 14,
  startReputation: 0,
};

/** Total items on the shelves for a trade. */
export function shelfCount(save: Save, trade: Trade): number {
  let n = 0;
  for (const [id, qty] of Object.entries(save.shelves)) {
    if (qty <= 0) continue;
    const item = STOCK_BY_ID[id];
    if (item && item.trade === trade) n += qty;
  }
  return n;
}

export function shelfItems(save: Save, trade: Trade): { item: StockItem; qty: number }[] {
  return Object.entries(save.shelves)
    .filter(([id, qty]) => qty > 0 && STOCK_BY_ID[id]?.trade === trade)
    .map(([id, qty]) => ({ item: STOCK_BY_ID[id], qty }));
}

/** Sum of decor bonuses for a trade, including the all-trade decor. */
export function decorBonus(save: Save, trade: Trade): number {
  let bonus = 0;
  for (const id of save.decor) {
    const d = DECOR_BY_ID[id];
    if (!d) continue;
    if (!d.trade || d.trade === trade) bonus += d.bonus;
  }
  return bonus;
}

export function shopBonus(save: Save, trade: Trade): number {
  let bonus = 0;
  for (const [id, leased] of Object.entries(save.shops)) {
    if (!leased) continue;
    const shop = SHOP_BY_ID[id];
    if (shop && shop.trade === trade) bonus += shop.bonus;
  }
  return bonus;
}

export function stockDiscount(save: Save): number {
  let best = 0;
  for (const [id, leased] of Object.entries(save.shops)) {
    if (!leased) continue;
    const shop = SHOP_BY_ID[id];
    if (shop) best = Math.max(best, shop.stockDiscount);
  }
  return best;
}

/**
 * The chance a passenger wanting `trade` finds something to buy.
 * Mirrors the reference game's model: stock sets the base, everything else
 * adds to it, and the result is capped well below certainty.
 */
export function sellChance(save: Save, day: DayState | null, trade: Trade): number {
  const count = shelfCount(save, trade);
  // An empty shelf sells nothing; the ribbon must not promise otherwise.
  if (count === 0) return 0;
  const zone = day ? ZONE_BY_ID[day.zone] : null;
  const weather = day ? WEATHER[day.weather] : null;
  const event = day?.eventId ? EVENT_BY_ID[day.eventId] : null;

  let chance = RULES.baseChance + RULES.perItem * count;

  // Zone affinity is multiplicative on the stock component only, so an empty
  // shelf in a perfect zone is still an empty shelf.
  if (zone) chance = RULES.baseChance + (chance - RULES.baseChance) * zone.affinity[trade];

  chance += decorBonus(save, trade);
  chance += shopBonus(save, trade);

  if (weather) {
    chance *= weather.modifier;
    if (weather.favours === trade && weather.favourBoost) chance += weather.favourBoost;
  }
  if (event) chance += event.tradeBonus[trade] ?? 0;
  if (day) chance += day.glimmer[trade] ?? 0;

  return clamp(chance, RULES.minChance, RULES.maxChance);
}

export function sellChances(save: Save, day: DayState | null): Record<Trade, number> {
  return {
    reading: sellChance(save, day, 'reading'),
    refreshment: sellChance(save, day, 'refreshment'),
    comfort: sellChance(save, day, 'comfort'),
    souvenir: sellChance(save, day, 'souvenir'),
  };
}

/** Money off a stock listing, rounded to whole coins but never below 1. */
export function listPrice(save: Save, item: StockItem): number {
  const discount = stockDiscount(save);
  return Math.max(1, Math.round(item.buy * (1 - discount)));
}

export function tradeLabel(trade: Trade): string {
  return TRADE_META[trade].label;
}

/** The four trades, in a stable order. */
export const ALL_TRADES: Trade[] = ['reading', 'refreshment', 'comfort', 'souvenir'];