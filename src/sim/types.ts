export type Trade = 'reading' | 'refreshment' | 'comfort' | 'souvenir';

export const TRADES: Trade[] = ['reading', 'refreshment', 'comfort', 'souvenir'];

export type Weather = 'clear' | 'overcast' | 'drizzle' | 'wind' | 'frost' | 'snow';

export type { Season } from './calendar';
import type { Season } from './calendar';

export type ZoneId = 'platform' | 'waiting-room' | 'goods-yard';

export type RestoreState = 'broken' | 'repaired' | 'upgraded';

/** A tag on a stock item, matched against what a passenger says they want. */
export type Tag =
  | 'pocket'
  | 'hearty'
  | 'light'
  | 'gloomy'
  | 'warm'
  | 'sweet'
  | 'hot'
  | 'cold'
  | 'restful'
  | 'quiet'
  | 'shelter'
  | 'comfy'
  | 'cheap'
  | 'commemorative'
  | 'useful'
  | 'local'
  | 'edible'
  | 'gift'
  | 'long'
  | 'grown-up'
  | 'childish';

export interface StockItem {
  id: string;
  name: string;
  trade: Trade;
  maker: string;
  year: number;
  pitch: string;
  tags: Tag[];
  buy: number;
  sell: number;
}

export interface DecorItem {
  id: string;
  name: string;
  /** Where it hangs: exterior, interior or the platform itself. */
  slot: 'exterior' | 'interior' | 'platform';
  blurb: string;
  cost: number;
  upkeep: number;
  /** Which trade this helps, if any. */
  trade?: Trade;
  /** Additive sell-chance bonus spread across the day. */
  bonus: number;
  /** Human-readable effect line for the store panel. */
  effect: string;
  /** The restore state this decor represents on the station building. */
  restoreState?: RestoreState;
  /**
   * Seasonal pieces (roadmap #1) are only listed — and only buyable —
   * in their season. They come down when the season ends and are
   * bought fresh when it comes round again, like the wreath.
   */
  season?: Season;
}

export interface Zone {
  id: ZoneId;
  name: string;
  blurb: string;
  fee: number;
  /** Trade affinity weights; 1 is neutral, above 1 is a favourite crowd. */
  affinity: Record<Trade, number>;
  /** Day this zone becomes available. */
  unlockDay: number;
  /** Which story beat unlocks it, for the journal. */
  unlockedBy?: string;
  crowding: [number, number];
  trains: number;
}

export interface ShopOffer {
  id: string;
  name: string;
  keeper: string;
  rent: number;
  lease: number;
  blurb: string;
  /** Trade the shop boosts once leased. */
  trade: Trade;
  /** Bonus applied to that trade while leased. */
  bonus: number;
  stockDiscount: number;
  unlockDay: number;
}

export interface Character {
  id: string;
  name: string;
  role: string;
  /** Hair, coat and accent colours for the paper-cut figure and medallion. */
  colors: { hair: string; coat: string; accent: string; skin: string };
  /** Silhouette hint: adds a hat, apron or scarf. */
  silhouette: 'hat' | 'apron' | 'scarf' | 'cap';
  wants: Trade;
  lines: {
    first: string;
    repeat: string[];
  };
}

export interface EnquiryWant {
  tag: Tag;
  /** The words the passenger uses in their bubble. */
  says: string;
}

export interface Enquiry {
  wants: EnquiryWant[];
  trade?: Trade;
  fromCharacter?: string;
  bubble: string;
}

export interface Passenger {
  id: string;
  characterId?: string;
  trade: Trade;
  /** Milliseconds of patience from spawn to giving up. */
  patience: number;
  spawnedAt: number;
  state: 'browsing' | 'enquiring' | 'buying' | 'leaving' | 'served' | 'disappointed';
  purchases: number;
  stack: string[];
  enquiry?: Enquiry;
  /** x position in design units for the walk cycle. */
  x: number;
  facing: 1 | -1;
  /** Palette overrides for anonymous passengers. */
  colors: { hair: string; coat: string; skin: string };
  hasHat: boolean;
  /** Fête day finery: a rosette on the coat. Coat colour still = trade. */
  festive?: boolean;
}

export interface DayState {
  day: number;
  weather: Weather;
  tomorrowWeather: Weather;
  zone: ZoneId;
  eventId?: string;
  trains: number;
  trainIndex: number;
  /**
   * On a rail-replacement day, which arrival (0-based) is the red bus
   * instead of a train. Undefined on ordinary days.
   */
  busTrainIndex?: number;
  passengers: Passenger[];
  bellRung: number;
  closed: boolean;
  takings: { trade: Trade; amount: number; count: number }[];
  upkeep: number;
  fee: number;
  glimmer: Record<Trade, number>;
  /**
   * Recommendations judged "Just the ticket" today. Counted as it
   * happens rather than read back off the glimmer, which is capped and
   * shared between perfect and partial verdicts.
   */
  perfects?: number;
  /** Enquiries a passenger has raised today, counted as they happen. */
  enquiries?: number;
}

export interface RequestState {
  status: 'open' | 'done';
  /** Progress towards a counted condition (shelved / sold so far). */
  progress: number;
  offeredDay: number;
  doneDay?: number;
  /** Whether the letter has been read in the journal. */
  read: boolean;
}

/** A shopkeeper's daily order (roadmap #4): sell `count` of a trade today. */
export interface KeeperOrder {
  day: number;
  trade: Trade;
  count: number;
  progress: number;
  done: boolean;
  /** Coins from the keeper's tin on completion. */
  bonus: number;
}

/** A book out on loan from the lending shelf (roadmap #5). */
export interface Loan {
  id: string;
  /** Stock item id of the loan copy (a Reading title). */
  bookId: string;
  /** Who took it: a regular's name, or a stranger the village knows by sight. */
  borrower: string;
  characterId?: string;
  outDay: number;
  /** Morning it comes back to the shelf. */
  dueDay: number;
}

/** What came back inside a returned book: a note, a bookmark, or both. */
export interface LoanNote {
  id: string;
  bookId: string;
  borrower: string;
  /** Morning the book came back. */
  day: number;
  kind: 'note' | 'bookmark' | 'note-and-bookmark';
  text: string;
  /** Coins tucked inside as a thank-you, 0 most of the time. */
  coins: number;
  read: boolean;
}

export interface Save {
  version: number;
  createdAt: number;
  seed: number;
  day: number;
  purse: number;
  reputation: number;
  /** Stock held in the store cupboard, keyed by item id. */
  store: Record<string, number>;
  /** Stock on the shelves by trade, keyed by item id. */
  shelves: Record<string, number>;
  decor: string[];
  zones: ZoneId[];
  shops: Record<string, boolean>;
  stamps: string[];
  postcards: string[];
  met: string[];
  /** Story beats completed, keyed by id. */
  beats: string[];
  /** Story-chain requests offered so far, keyed by request id. */
  requests: Record<string, RequestState>;
  /** Small changes in the village earned by finished requests. */
  villageChanges: string[];
  /**
   * Stamp ids whose village change has been revealed on a morning
   * Notice (roadmap #6). Earned-but-unrevealed stamps are tomorrow's
   * village news.
   */
  villageRevealed: string[];
  /** Today's keeper orders, keyed by shop id (roadmap #4). */
  orders: Record<string, KeeperOrder>;
  /** Books out on loan from the lending shelf (roadmap #5). */
  loans: Loan[];
  /** Notes and bookmarks found inside returned books, oldest first. */
  loanNotes: LoanNote[];
  /** How many loans the shelf has made all run. */
  loansMade: number;
  saves: DayState | null;
  muted: boolean;
  tutorialDone: boolean;
  /** The last day's ledger, for the evening summary. */
  lastLedger: {
    day: number;
    takings: number;
    upkeep: number;
    fee: number;
    rent: number;
    stockBought: number;
    net: number;
  } | null;
  /**
   * A chapter card is waiting: the district's verdict after the
   * trial, or the year-end reflection. Not game over — the year
   * rolls on when the player says so (roadmap #1).
   */
  ending: boolean;
  endingKind?: 'verdict' | 'year';
  /** The verdict has been read; the trial is behind us. */
  verdictSeen?: boolean;
  /** The part of the station opened yesterday, to mark on the Notice. */
  lastZone?: ZoneId;
}

export interface Beat {
  id: string;
  characterId?: string;
  day?: number;
  requires?: (save: Save) => boolean;
  stamp?: string;
  postcard?: string;
  /** The lines of dialogue, in order. */
  lines: { who: string; text: string }[];
  /** What unlocks when this beat fires. */
  unlockZone?: ZoneId;
  unlockShop?: string;
}