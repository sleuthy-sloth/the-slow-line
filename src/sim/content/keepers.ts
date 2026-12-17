import type { Trade, ZoneId } from '../types';

/**
 * The shopkeepers behind their counters (roadmap #4). Once a lease is
 * signed the keeper takes up residence in their zone's painting, greets
 * you when you come in, and sets a small daily order: sell so many of a
 * trade before close. Serving it earns a few coins from the keeper's own
 * tin and a line of thanks; missing it costs nothing, ever — tomorrow
 * they simply ask again, kindly.
 */
export interface Keeper {
  shopId: string;
  characterId: string;
  /** Zone whose painting they stand in. */
  zone: ZoneId;
  /** Their own trade; most orders ask for it. */
  trade: Trade;
  /** Occasional other trades they might ask for, for variety. */
  altTrades: Trade[];
  /** Rotating greetings on zone entry / tap, in voice. */
  greetings: string[];
  /** How they phrase the day's order. `{count}` and `{trade}` fill in. */
  ask: string;
  /** Said when the order is served. */
  thanks: string[];
  /** Said the morning after an order went unserved. Never cross. */
  missed: string[];
}

export const KEEPERS: Keeper[] = [
  {
    shopId: 'priya-bakery',
    characterId: 'priya',
    zone: 'waiting-room',
    trade: 'refreshment',
    altTrades: ['comfort', 'souvenir'],
    greetings: [
      'Morning. First batch is out, second is arguing with me.',
      'Mind the counter, it is still warm from the trays.',
      'Agnes has been in twice. Once to inspect. Once for a bun.',
      'It smells like a bakery in here now. I checked. Twice.',
      'Tea is Nell’s department. Everything with a crust is mine.',
    ],
    ask: 'If you can shift {count} {trade} today, there is a little something in it from my tin.',
    thanks: [
      'There. Sold through, and the trays still warm. That is a day.',
      'You see? People come back for a station that feeds them.',
      'Half past three and the shelf is bare. Agnes will pretend not to mind.',
    ],
    missed: [
      'Not every day sells through. The buns keep, mostly. So do we.',
      'Quiet day. I ate the evidence and we shall say no more.',
    ],
  },
  {
    shopId: 'bert-bookstall',
    characterId: 'bert',
    zone: 'goods-yard',
    trade: 'reading',
    altTrades: ['souvenir', 'comfort'],
    greetings: [
      'Morning. Spines out, titles showing. I checked twice.',
      'The stall looks like a stall now. My sister concedes the point.',
      'Slow Freight is by the till. Aubrey would have liked the company.',
      'Mind the browsing chair. Nobody admits to bringing the cushion.',
      'A bookstall at a station. It only took me thirty years to want it out loud.',
    ],
    ask: 'If {count} {trade} find readers today — find people, I mean — there is a little something from my tin.',
    thanks: [
      'Sold through. Somewhere out there, somebody is reading on a train. As it should be.',
      'There. The shelf has a gap in it, and a good gap it is.',
      'My sister says to tell you the nerve is coming along. She usually is right.',
    ],
    missed: [
      'Books are patient. They will keep until the right train.',
      'A quiet day for reading. The stall does not mind, so neither shall I.',
    ],
  },
];

export const KEEPER_BY_SHOP: Record<string, Keeper> = Object.fromEntries(
  KEEPERS.map((k) => [k.shopId, k])
);

export const KEEPER_BY_ZONE: Partial<Record<ZoneId, Keeper>> = Object.fromEntries(
  KEEPERS.map((k) => [k.zone, k])
);
