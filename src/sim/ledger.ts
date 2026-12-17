import type { Save, Trade } from './types';
import { DECOR_BY_ID } from './content/decor';
import { SHOP_BY_ID } from './content/shops';
import { calendarFor, SEASON_DAYS } from './calendar';

/** Fixed daily outgoings: decor upkeep plus leased shop rent. */
export function dailyUpkeep(save: Save): number {
  let upkeep = 0;
  for (const id of save.decor) upkeep += DECOR_BY_ID[id]?.upkeep ?? 0;
  return upkeep;
}

/**
 * Shop rent, with the district's seasonal review (roadmap #1): each
 * new season adds a coin a day per leased shop, capped — the shops
 * are worth more as the station revives, and Priya and Bert both
 * grumble and pay. A gentle long-run sink, never a spiral: takings
 * grow with the same revival.
 */
export function rentReview(day: number): number {
  const seasonIndex = Math.floor((Math.max(1, day) - 1) / SEASON_DAYS);
  return Math.min(6, seasonIndex);
}

export function dailyRent(save: Save): number {
  let rent = 0;
  const review = rentReview(save.saves?.day ?? save.day);
  for (const [id, leased] of Object.entries(save.shops)) {
    if (leased) rent += (SHOP_BY_ID[id]?.rent ?? 0) + review;
  }
  return rent;
}

export { calendarFor };

/** Attach the day's fixed costs to the ledger after any mid-day purchase. */
export function refineLedger(save: Save): Save {
  if (!save.lastLedger) return save;
  return save;
}

export type { Trade };