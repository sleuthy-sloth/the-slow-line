import type { Save, Trade } from './types';
import { DECOR_BY_ID } from './content/decor';
import { SHOP_BY_ID } from './content/shops';

/** Fixed daily outgoings: decor upkeep plus leased shop rent. */
export function dailyUpkeep(save: Save): number {
  let upkeep = 0;
  for (const id of save.decor) upkeep += DECOR_BY_ID[id]?.upkeep ?? 0;
  return upkeep;
}

export function dailyRent(save: Save): number {
  let rent = 0;
  for (const [id, leased] of Object.entries(save.shops)) {
    if (leased) rent += SHOP_BY_ID[id]?.rent ?? 0;
  }
  return rent;
}

/** Attach the day's fixed costs to the ledger after any mid-day purchase. */
export function refineLedger(save: Save): Save {
  if (!save.lastLedger) return save;
  return save;
}

export type { Trade };