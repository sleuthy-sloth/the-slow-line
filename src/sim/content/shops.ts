import type { ShopOffer } from '../types';

export const SHOPS: ShopOffer[] = [
  {
    id: 'priya-bakery',
    name: 'Priya’s Bakery',
    keeper: 'Priya Bramley',
    rent: 8,
    lease: 120,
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
    rent: 11,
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