import type { Save } from './types';
import { RULES } from './rules';
import { createDay, emptyGlimmer } from './day';
import { ZONE_BY_ID } from './content/zones';
import { dailyUpkeep, dailyRent } from './ledger';
import { DECOR_BY_ID } from './content/decor';
import { SHOP_BY_ID } from './content/shops';

export const SAVE_VERSION = 6;
const KEY = 'the-slow-line/save/v1';

export function newGame(seed = Date.now()): Save {
  const save: Save = {
    version: SAVE_VERSION,
    createdAt: Date.now(),
    seed,
    day: 1,
    purse: RULES.startingPurse,
    reputation: RULES.startReputation,
    store: {},
    shelves: {},
    decor: [],
    zones: ['platform'],
    shops: {},
    stamps: [],
    postcards: [],
    met: [],
    beats: [],
    requests: {},
    villageChanges: [],
    villageRevealed: [],
    orders: {},
    loans: [],
    loanNotes: [],
    loansMade: 0,
    saves: null,
    muted: false,
    tutorialDone: false,
    lastLedger: null,
    ending: false,
    verdictSeen: false,
  };
  // A small starter shelf so the first day is not a puzzle box with no pieces.
  save.store['beacon-magazine'] = 4;
  save.store['urn-tea'] = 3;
  save.store['postcard-hollybush-bridge'] = 3;
  save.store['borrowed-blanket'] = 2;
  save.shelves = { ...save.store };
  save.store = {};
  return save;
}

export function loadGame(): Save | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Save;
    if (!parsed || typeof parsed.version !== 'number') return null;
    return migrateSave(parsed);
  } catch {
    return null;
  }
}

/**
 * Bring an older save forward. v1 predates story-chain requests
 * (roadmap #3): chains simply start from wherever the run has reached —
 * letters arrive on the next morning their gates allow. v2 predates
 * the village reviving with stamps (roadmap #6): stamps already earned
 * count as revealed, so an old run's lane is simply as lit as its
 * stamps say, with no backlog of morning news. v3 predates keeper
 * orders (roadmap #4): leased keepers simply start asking tomorrow
 * morning — or today, if the station is opened again. v4 predates
 * the lending shelf (roadmap #5): no books out, no notes yet. v5
 * predates the rolling year (roadmap #1): a mid-trial run simply
 * continues into Spring; a finished run (ending set, day past the
 * trial) keeps its verdict card, from which the year rolls on into
 * the rest of Spring and beyond.
 */
export function migrateSave(parsed: Save): Save | null {
  if (parsed.version > SAVE_VERSION) return null;
  const save: Save = {
    ...parsed,
    version: SAVE_VERSION,
    requests: parsed.requests ?? {},
    villageChanges: parsed.villageChanges ?? [],
    villageRevealed: parsed.villageRevealed ?? [...(parsed.stamps ?? [])],
    orders: parsed.orders ?? {},
    loans: parsed.loans ?? [],
    loanNotes: parsed.loanNotes ?? [],
    loansMade: parsed.loansMade ?? 0,
    verdictSeen: parsed.verdictSeen ?? false,
  };
  return save;
}

export function saveGame(save: Save): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    // A full or unavailable storage must never break play.
  }
}

export function clearGame(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* nothing to do */
  }
}

/** Move everything in the cupboard onto the shelves, up to the shop's capacity. */
export function shelveAll(save: Save): Save {
  const shelves = { ...save.shelves };
  for (const [id, qty] of Object.entries(save.store)) {
    if (qty > 0) shelves[id] = (shelves[id] ?? 0) + qty;
  }
  return { ...save, shelves, store: {} };
}

export function clearShelves(save: Save): Save {
  const store = { ...save.store };
  for (const [id, qty] of Object.entries(save.shelves)) {
    if (qty > 0) store[id] = (store[id] ?? 0) + qty;
  }
  return { ...save, shelves: {}, store };
}

/** Recompute the day's fixed costs from the current save. */
export function refreshDayCosts(save: Save): Save {
  if (!save.saves) return save;
  return {
    ...save,
    saves: {
      ...save.saves,
      upkeep: dailyUpkeep(save),
      fee: ZONE_BY_ID[save.saves.zone]?.fee ?? 0,
    },
  };
}

export { createDay, emptyGlimmer, dailyUpkeep, dailyRent, DECOR_BY_ID, SHOP_BY_ID };