import { STOCK } from './content/stock';
import { dayRng, pickN } from './rng';

export interface Classified {
  itemId: string;
  qty: number;
  price: number;
  discounted: boolean;
}

/** Today's classified listings: boxes of stock at the day's prices. */
export function listingsForDay(seed: number, day: number): Classified[] {
  const rng = dayRng(seed, day * 131 + 7);
  const picks = pickN(rng, STOCK, 5);
  return picks.map((item, i) => {
    const qty = i === 0 ? 4 : 3;
    const discounted = i < 2;
    const price = Math.max(1, Math.round(item.buy * qty * (discounted ? 0.85 : 1)));
    return { itemId: item.id, qty, price, discounted };
  });
}
