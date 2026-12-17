import type { Save, Trade } from './types';
import {
  CHAIN_BY_CHARACTER,
  REQUEST_BY_ID,
  STORY_CHAINS,
  type StoryRequest,
} from './content/requests';
import { CHARACTER_BY_ID } from './content/characters';
import { STOCK_BY_ID } from './content/stock';
import { DECOR_BY_ID } from './content/decor';
import { TRADE_META } from './content/trades';

/**
 * Story-chain mechanics (roadmap #3). Letters arrive in the morning, one
 * open request per regular, in chain order. Progress is counted from the
 * moment the letter is open — shelving and selling done before it arrived
 * does not count, except restores, which are simply true or not.
 * Finishing a request earns its postcard and records its village change.
 * No coins move: the economy sim's targets stay exactly where they were.
 */

export interface RequestEvent {
  kind: 'offered' | 'done';
  request: StoryRequest;
}

function chainStarted(save: Save, characterId: string, day: number): boolean {
  const chain = CHAIN_BY_CHARACTER[characterId];
  if (!chain || day < chain.fromDay) return false;
  if (chain.afterBeat && !save.beats.includes(chain.afterBeat)) return false;
  if (chain.afterLease && !save.shops[chain.afterLease]) return false;
  return true;
}

/** The next request in a chain that has not been offered yet, if any. */
function nextUnoffered(save: Save, characterId: string): StoryRequest | null {
  const chain = CHAIN_BY_CHARACTER[characterId];
  if (!chain) return null;
  for (const req of chain.requests) {
    const state = save.requests[req.id];
    if (!state) return req;
    if (state.status === 'open') return null; // one at a time
  }
  return null;
}

function conditionMet(save: Save, req: StoryRequest): boolean {
  const state = save.requests[req.id];
  if (!state || state.status !== 'open') return false;
  const c = req.condition;
  switch (c.kind) {
    case 'restore':
      return save.decor.includes(c.decorId);
    case 'shelve-item':
      // The words are "shelve a honey bun, put by" — if it is already
      // on the shelf when the letter arrives, that answers it.
      return (save.shelves[c.itemId] ?? 0) > 0;
    case 'shelve-trade':
    case 'serve-trade':
      return state.progress >= c.count;
  }
}

/**
 * Offer any letters due this morning and settle any requests whose
 * condition is already true (a restore bought before the letter came).
 * Returns the new save and what happened, for toasts and sounds.
 */
export function morningRequests(save: Save, day: number): { save: Save; events: RequestEvent[] } {
  let next = save;
  const events: RequestEvent[] = [];

  for (const chain of STORY_CHAINS) {
    if (!chainStarted(next, chain.characterId, day)) continue;
    const req = nextUnoffered(next, chain.characterId);
    if (!req) continue;
    // One new letter per regular per morning, and not on the morning the
    // previous one was finished — letters take a day to write.
    const prev = chain.requests[chain.requests.indexOf(req) - 1];
    if (prev && next.requests[prev.id]?.doneDay === day) continue;
    next = {
      ...next,
      requests: {
        ...next.requests,
        [req.id]: { status: 'open', progress: 0, offeredDay: day, read: false },
      },
    };
    events.push({ kind: 'offered', request: req });
  }

  const settled = settleRequests(next, day);
  return { save: settled.save, events: [...events, ...settled.events] };
}

/** Complete any open requests whose condition now holds. */
export function settleRequests(save: Save, day: number): { save: Save; events: RequestEvent[] } {
  let next = save;
  const events: RequestEvent[] = [];
  for (const req of Object.values(REQUEST_BY_ID)) {
    if (!conditionMet(next, req)) continue;
    const state = next.requests[req.id];
    next = {
      ...next,
      requests: {
        ...next.requests,
        [req.id]: { ...state, status: 'done', doneDay: day },
      },
      postcards: next.postcards.includes(req.postcard)
        ? next.postcards
        : [...next.postcards, req.postcard],
      villageChanges: next.villageChanges.includes(req.villageChange)
        ? next.villageChanges
        : [...next.villageChanges, req.villageChange],
    };
    events.push({ kind: 'done', request: req });
  }
  return { save: next, events };
}

function bump(save: Save, match: (req: StoryRequest) => boolean, by: number): Save {
  let next = save;
  for (const req of Object.values(REQUEST_BY_ID)) {
    const state = next.requests[req.id];
    if (!state || state.status !== 'open' || !match(req)) continue;
    next = {
      ...next,
      requests: {
        ...next.requests,
        [req.id]: { ...state, progress: state.progress + by },
      },
    };
  }
  return next;
}

/** Stock went onto the shelves. */
export function noteShelved(save: Save, itemId: string, qty: number): Save {
  const item = STOCK_BY_ID[itemId];
  if (!item) return save;
  return bump(
    save,
    (req) =>
      (req.condition.kind === 'shelve-trade' && req.condition.trade === item.trade) ||
      (req.condition.kind === 'shelve-item' && req.condition.itemId === itemId),
    qty
  );
}

/** Something sold, by browsing or by recommendation. */
export function noteSold(save: Save, trade: Trade): Save {
  return bump(
    save,
    (req) => req.condition.kind === 'serve-trade' && req.condition.trade === trade,
    1
  );
}

/** Plain-words progress for the journal card. */
export function progressLabel(save: Save, req: StoryRequest): string {
  const state = save.requests[req.id];
  if (!state) return 'Not yet asked.';
  if (state.status === 'done') return 'Done, and thanked.';
  const c = req.condition;
  switch (c.kind) {
    case 'shelve-trade':
      return `Shelved ${Math.min(state.progress, c.count)} of ${c.count} ${TRADE_META[c.trade].label.toLowerCase()}.`;
    case 'serve-trade':
      return `Sold ${Math.min(state.progress, c.count)} of ${c.count} ${TRADE_META[c.trade].label.toLowerCase()}.`;
    case 'restore':
      return `Waiting on: ${DECOR_BY_ID[c.decorId]?.name.toLowerCase() ?? c.decorId}.`;
    case 'shelve-item':
      return (save.shelves[c.itemId] ?? 0) > 0
        ? 'On the shelf. Keep it there for them.'
        : `Waiting on: ${STOCK_BY_ID[c.itemId]?.name ?? c.itemId}, shelved.`;
  }
}

/** Letters offered but not yet read in the journal. */
export function unreadLetters(save: Save): number {
  return Object.values(save.requests).filter((r) => !r.read).length;
}

export function markLettersRead(save: Save): Save {
  if (unreadLetters(save) === 0) return save;
  const requests = { ...save.requests };
  for (const [id, state] of Object.entries(requests)) {
    if (!state.read) requests[id] = { ...state, read: true };
  }
  return { ...save, requests };
}

/**
 * What a regular says when you meet them. Half-way through their chain —
 * something done, something still asked — they mention it.
 */
export function greetingFor(save: Save, characterId: string): string {
  const character = CHARACTER_BY_ID[characterId];
  const chain = CHAIN_BY_CHARACTER[characterId];
  if (!character) return '';
  if (chain) {
    const done = chain.requests.filter((r) => save.requests[r.id]?.status === 'done').length;
    const open = chain.requests.some((r) => save.requests[r.id]?.status === 'open');
    if (done > 0 && open) return chain.halfway;
    if (done === chain.requests.length) {
      return character.lines.repeat[character.lines.repeat.length - 1];
    }
  }
  return character.lines.repeat[0];
}

/** Open request for a character, if any (for journal/village display). */
export function openRequestFor(save: Save, characterId: string): StoryRequest | null {
  const chain = CHAIN_BY_CHARACTER[characterId];
  if (!chain) return null;
  return chain.requests.find((r) => save.requests[r.id]?.status === 'open') ?? null;
}
