import type { ShopOffer } from '../types';

/**
 * Lease tuning (econ-sim.ts, 500 games/bot): at 120/8 and 160/11 both leases
 * were reachable on schedule, but combined rent of 19/day outran late-game
 * takings and pushed 13% of naive and 5% of smart runs negative — a death
 * spiral, not a challenge. Priya at 100 lets an engaged player sign on her
 * unlock morning (day 3) with a float left; rents 6+8 keep money meaningful
 * (smart median final purse ~123) without the spiral (naive negative 4%).
 */
export const SHOPS: ShopOffer[] = [
  {
    id: 'priya-bakery',
    name: 'Priya’s Bakery',
    keeper: 'Priya Bramley',
    rent: 6,
    lease: 100,
    blurb:
      'The old ticket hall, with its counter still in it. Priya would take it tomorrow if the roof held.',
    trade: 'refreshment',
    bonus: 0.1,
    stockDiscount: 0.15,
    unlockDay: 3,
  },
  {
    id: 'bert-bookstall',
    name: 'Bert’s Bookstall',
    keeper: 'Bert Tull',
    rent: 8,
    lease: 160,
    blurb:
      'The parcel office, three walls of shelving and a stove pipe. Bert has the stock and none of the nerve.',
    trade: 'reading',
    bonus: 0.12,
    stockDiscount: 0.1,
    unlockDay: 8,
  },
];

export const SHOP_BY_ID: Record<string, ShopOffer> = Object.fromEntries(SHOPS.map((s) => [s.id, s]));