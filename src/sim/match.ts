import type { Enquiry, Passenger, StockItem, Tag, Trade } from './types';
import type { Rng } from './rng';
import { pick, pickN } from './rng';
import { STOCK, stockOfTrade } from './content/stock';

/** Want-tag pools per trade, and the words a passenger might use for them. */
const WANT_PHRASES: Record<Tag, string[]> = {
  pocket: ['something that fits in a coat pocket', 'nothing bulky', 'something pocket-sized'],
  hearty: ['something that actually fills a gap', 'nothing dainty', 'something substantial'],
  light: ['nothing heavy going', 'something light-hearted', 'cheerful, if possible'],
  gloomy: ['something with a bit of dread in it', 'a proper ghost story', 'something gloomy'],
  warm: ['something to warm me up', 'something hot', 'warmth, ideally'],
  sweet: ['something sweet', 'a bit of sugar', 'something to spoil myself'],
  hot: ['served hot', 'as hot as you can make it', 'something steaming'],
  cold: ['something cold', 'chilled, please', 'something from the cold shelf'],
  restful: ['somewhere restful', 'somewhere to compose myself', 'a quiet sit-down'],
  quiet: ['no noise', 'somewhere quiet', 'somewhere nobody talks to me'],
  shelter: ['out of this wind', 'something under cover', 'a roof, honestly'],
  comfy: ['somewhere comfy', 'something soft to land on', 'somewhere I can put my feet up'],
  cheap: ['nothing fancy', 'cheap and cheerful', 'as cheap as you can'],
  commemorative: ['something to remember it by', 'something commemorative', 'a keepsake'],
  useful: ['something actually useful', 'a map of some sort', 'something I can use'],
  local: ['something made hereabouts', 'something local', 'made in the village'],
  edible: ['something I can eat', 'something edible', 'food, ideally'],
  gift: ['a present for someone', 'a small gift', 'something to take back'],
  long: ['long enough for a journey', 'something substantial to read', 'a proper long book'],
  'grown-up': ['something for me, not the child', 'grown-up reading', 'nothing childish'],
  childish: ['something for a small child', 'for a six-year-old', 'something a child would like'],
};

const TAG_POOL: Record<Trade, Tag[]> = {
  reading: ['pocket', 'long', 'light', 'gloomy', 'local', 'grown-up', 'childish', 'useful'],
  refreshment: ['hot', 'cold', 'sweet', 'hearty', 'edible', 'cheap', 'warm', 'childish'],
  comfort: ['restful', 'quiet', 'shelter', 'comfy', 'warm', 'cheap'],
  souvenir: ['commemorative', 'local', 'useful', 'gift', 'cheap', 'childish', 'grown-up'],
};

const BUBBLES = [
  'I don’t suppose you have…',
  'Sorry to bother you —',
  'Might you have something…',
  'Before the train comes —',
  'You look like you’d know.',
  'One thing, if you’ve a moment.',
];

/**
 * Build an enquiry from a passenger's trade. Wants are drawn from the trade's
 * pool and always include at least one tag that real stock actually carries,
 * so an enquiry is never impossible.
 */
export function makeEnquiry(rng: Rng, trade: Trade, fromCharacter?: string): Enquiry {
  const pool = TAG_POOL[trade];
  const viable = pool.filter((tag) => stockOfTrade(trade).some((item) => item.tags.includes(tag)));
  const count = rng() < 0.45 ? 2 : 3;
  const tags = pickN(rng, viable.length >= 2 ? viable : pool, count);

  const wants = tags.map((tag) => ({
    tag,
    says: pick(rng, WANT_PHRASES[tag] ?? [String(tag)]),
  }));

  return {
    wants,
    trade,
    fromCharacter,
    bubble: pick(rng, BUBBLES),
  };
}

/**
 * An enquiry whose wants are drawn from a particular shelved item, so
 * following Agnes's advice on day 1 can always land a perfect match.
 * Only tags the trade normally asks for are used, keeping the words
 * in the passenger's own vocabulary.
 */
export function makeMatchedEnquiry(
  rng: Rng,
  trade: Trade,
  item: StockItem,
  fromCharacter?: string
): Enquiry {
  const pool = TAG_POOL[trade];
  const tags = item.tags.filter((tag) => pool.includes(tag)).slice(0, 3);
  const wants = (tags.length >= 2 ? tags : item.tags.slice(0, 3)).map((tag) => ({
    tag,
    says: pick(rng, WANT_PHRASES[tag] ?? [String(tag)]),
  }));
  return { wants, trade, fromCharacter, bubble: pick(rng, BUBBLES) };
}

export interface MatchResult {
  verdict: 'perfect' | 'partial' | 'miss';
  met: Tag[];
  missed: Tag[];
  /** The passenger's reply. */
  reply: string;
}

const PERFECT_REPLIES = [
  'Just the ticket. Thank you — really.',
  'That is exactly it. How did you know?',
  'Perfect. I’ll take it, and something for the journey too.',
  'Well found. You’ve done this before.',
];

const PARTIAL_REPLIES = [
  'That’ll do nicely. Not quite what I pictured, but nicely.',
  'I’ll take it. It’s close enough, and the train won’t wait.',
  'Hm. Not quite — but yes, go on then.',
];

const MISS_REPLIES = [
  'Ah. No, that isn’t it. Never mind.',
  'Not to worry. Thanks for looking.',
  'That’s kind, but no. I’ll manage.',
];

/**
 * Judge a recommendation. Matching the trade matters as much as the tags:
 * handing a hungry passenger a walking map should never read as a perfect fit.
 */
export function judgeEnquiry(enquiry: Enquiry, item: StockItem, rng: Rng): MatchResult {
  const wanted = enquiry.wants.map((w) => w.tag);
  const met = wanted.filter((t) => item.tags.includes(t));
  const missed = wanted.filter((t) => !item.tags.includes(t));
  const tradeMatches = !enquiry.trade || item.trade === enquiry.trade;

  let verdict: MatchResult['verdict'];
  if (tradeMatches && met.length === wanted.length) verdict = 'perfect';
  else if (met.length >= Math.ceil(wanted.length / 2) || (tradeMatches && met.length > 0))
    verdict = 'partial';
  else verdict = 'miss';

  const reply =
    verdict === 'perfect'
      ? pick(rng, PERFECT_REPLIES)
      : verdict === 'partial'
        ? pick(rng, PARTIAL_REPLIES)
        : pick(rng, MISS_REPLIES);

  return { verdict, met, missed, reply };
}

export const GLIMMER_PERFECT = 0.12;
export const GLIMMER_PARTIAL = 0.05;

/** The tag words rendered for a bubble, e.g. "pocket-sized, nothing gloomy". */
export function wantsAsPhrase(enquiry: Enquiry): string {
  return enquiry.wants.map((w) => w.says).join(', and ');
}

/** Everything of a given trade on the shelves, for the recommendation sheet. */
export function recommendationPool(trade: Trade): StockItem[] {
  return STOCK.filter((s) => s.trade === trade);
}

export function passengerBlurb(p: Passenger): string {
  return p.characterId ? 'A familiar face' : 'A passenger';
}