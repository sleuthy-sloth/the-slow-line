import type { DayState, Passenger, Save, Trade, ZoneId } from './types';
import { RULES, listPrice, sellChance, shelfItems } from './rules';
import { dayRng } from './rng';
import {
  attemptBrowse,
  createDay,
  passengersForTrain,
  spawnPassenger,
} from './day';
import { GLIMMER_PERFECT, GLIMMER_PARTIAL, judgeEnquiry, makeEnquiry } from './match';
import { pendingBeats } from './beats';
import { DECOR, DECOR_BY_ID, VISIBLE_RESTORES } from './content/decor';
import { SHOP_BY_ID } from './content/shops';
import { STOCK_BY_ID } from './content/stock';
import { STAMP_BY_ID, pendingVillageNews } from './content/stamps';
import { dailyRent, dailyUpkeep } from './ledger';
import { newGame } from './save';
import {
  markLettersRead,
  morningRequests,
  noteShelved,
  noteSold,
  settleRequests,
  type RequestEvent,
} from './requests';
import { CHARACTER_BY_ID } from './content/characters';
import { TRADE_META } from './content/trades';
import { ensureOrders, missedYesterday, noteOrderSold, thanksLine } from './orders';
import {
  AUTO_LOAN_CHANCE,
  lendBook,
  loansStartedOn,
  markLoanNotesRead,
  processReturns,
  returnNotice,
} from './lending';
import { LEND_REPLIES } from './content/lending';
import { pick } from './rng';
import { calendarFor, TRIAL_DAYS, YEAR_DAYS } from './calendar';

export type Phase = 'title' | 'morning' | 'zone' | 'evening' | 'finale';

export interface DialogueState {
  lines: { who: string; text: string }[];
  index: number;
  beatId: string;
  npcName: string;
}

export interface GameState {
  phase: Phase;
  save: Save;
  /** The enquiry sheet currently open, if any. */
  enquiryFor: string | null;
  dialogue: DialogueState | null;
  /** Toast text, cleared by the next action. */
  notice: string | null;
  /** The evening summary, computed when the day closes. */
  summary: {
    day: number;
    takings: number;
    upkeep: number;
    fee: number;
    rent: number;
    net: number;
    served: number;
    enquiries: number;
    perfects: number;
  } | null;
  /** Which overlay is open over the diorama. */
  overlay: 'none' | 'store' | 'book' | 'workshop' | 'lease' | 'village';
}

export const initialState = (save: Save): GameState => ({
  // Always the front door first; Continue picks up wherever the save is.
  phase: 'title',
  save,
  enquiryFor: null,
  dialogue: null,
  notice: null,
  summary: null,
  overlay: 'none',
});

export type Action =
  | { type: 'NEW_GAME'; seed: number }
  | { type: 'CONTINUE' }
  | { type: 'BUY_BOX'; itemId: string; qty: number; price: number }
  | { type: 'START'; zone: ZoneId }
  | { type: 'SET_PHASE'; phase: Phase }
  | { type: 'TRAIN' }
  | { type: 'BROWSE'; passengerId: string }
  | { type: 'OPEN_ENQUIRY'; passengerId: string }
  | { type: 'CLOSE_ENQUIRY' }
  | { type: 'RECOMMEND'; passengerId: string; itemId: string }
  | { type: 'LEND'; passengerId: string; bookId: string }
  | { type: 'LEAVE'; passengerId: string }
  | { type: 'CLOSE_UP' }
  | { type: 'NEXT_DAY' }
  | { type: 'CONTINUE_YEAR' }
  | { type: 'BUY_STOCK'; itemId: string; qty: number }
  | { type: 'SHELVE'; itemId: string; qty: number }
  | { type: 'UNSHELVE'; itemId: string; qty: number }
  | { type: 'BUY_DECOR'; decorId: string }
  | { type: 'REMOVE_DECOR'; decorId: string }
  | { type: 'LEASE_SHOP'; shopId: string }
  | { type: 'ADVANCE_DIALOGUE' }
  | { type: 'OVERLAY'; overlay: GameState['overlay'] }
  | { type: 'TOGGLE_MUTE' }
  | { type: 'MARK_LETTERS_READ' }
  | { type: 'MARK_LOAN_NOTES_READ' }
  | { type: 'NOTICE'; text: string | null }
  | { type: 'RESTART' };

/** Run any story beats that are now due, queueing the first for dialogue. */
function checkBeats(state: GameState): GameState {
  const day = state.save.saves?.day ?? state.save.day;
  const due = pendingBeats(state.save, day);
  if (due.length === 0) return state;

  let save = { ...state.save };
  const stamps = new Set(save.stamps);
  const postcards = new Set(save.postcards);
  const zones = new Set(save.zones);
  const shops = { ...save.shops };

  for (const beat of due) {
    save.beats = [...save.beats, beat.id];
    if (beat.stamp) stamps.add(beat.stamp);
    if (beat.postcard) postcards.add(beat.postcard);
    if (beat.unlockZone) zones.add(beat.unlockZone);
    if (beat.unlockShop) shops[beat.unlockShop] = shops[beat.unlockShop] ?? false;
    if (beat.characterId && !save.met.includes(beat.characterId)) {
      save.met = [...save.met, beat.characterId];
    }
  }

  save = { ...save, stamps: [...stamps], postcards: [...postcards], zones: [...zones] as ZoneId[], shops };

  const first = due[0];
  const npcName = first.lines[0]?.who ?? 'Hollybush';

  return {
    ...state,
    save,
    dialogue: { lines: first.lines, index: 0, beatId: first.id, npcName },
  };
}

/** Toast wording for story-chain happenings. */
function requestNotice(events: RequestEvent[]): string | null {
  const done = events.filter((e) => e.kind === 'done');
  if (done.length > 0) {
    const names = done.map(
      (e) => CHARACTER_BY_ID[e.request.characterId]?.name.split(' ')[0] ?? 'A regular'
    );
    return `${names.join(' and ')}’s request is done. A postcard is in the journal.`;
  }
  const offered = events.filter((e) => e.kind === 'offered');
  if (offered.length === 1) {
    const name =
      CHARACTER_BY_ID[offered[0].request.characterId]?.name.split(' ')[0] ?? 'A regular';
    return `A letter from ${name} is waiting in the journal.`;
  }
  if (offered.length > 1) return 'Letters are waiting in the journal.';
  return null;
}

/** Settle story-chain requests after an action that might satisfy one. */
function withSettled(state: GameState, keepNotice = false): GameState {
  const day = state.save.saves?.day ?? state.save.day;
  const { save, events } = settleRequests(state.save, day);
  if (events.length === 0) return state;
  return {
    ...state,
    save,
    notice: keepNotice ? state.notice : requestNotice(events) ?? state.notice,
  };
}

/** A sale may serve a keeper's daily order (roadmap #4). */
function withOrderSale(state: GameState, trade: Trade): GameState {
  const day = state.save.saves?.day ?? state.save.day;
  const { save, events } = noteOrderSold(state.save, trade, day);
  if (events.length === 0) return { ...state, save };
  const e = events[0];
  const name = CHARACTER_BY_ID[e.keeper.characterId]?.name.split(' ')[0] ?? 'The keeper';
  const line = `${name}: \u201c${thanksLine(save, e.keeper, day)}\u201d (+${e.order.bonus} from the tin)`;
  return {
    ...state,
    save,
    notice: state.notice ? `${state.notice} ${line}` : line,
  };
}

export function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'NEW_GAME': {
      const fresh = newGame(action.seed);
      // The opening beat (Agnes and the spare key) is due on the first morning.
      return checkBeats({ ...initialState(fresh), phase: 'morning' });
    }

    case 'CONTINUE': {
      return {
        ...state,
        phase: state.save.saves ? 'zone' : state.save.ending ? 'finale' : 'morning',
        notice: null,
      };
    }

    case 'BUY_BOX': {
      if (state.save.purse < action.price) return { ...state, notice: 'Not enough in the tin.' };
      // A box bought in the morning goes straight onto the shelves. The
      // cupboard still exists for stock taken down mid-run, but buying
      // and then having to hunt for a second button was where new
      // players lost the thread (nothing on the Notice said so).
      return {
        ...state,
        save: {
          ...state.save,
          purse: state.save.purse - action.price,
          shelves: {
            ...state.save.shelves,
            [action.itemId]: (state.save.shelves[action.itemId] ?? 0) + action.qty,
          },
        },
        notice: `${action.qty} × ${STOCK_BY_ID[action.itemId]?.name ?? 'stock'} onto the shelves.`,
      };
    }

    case 'START': {
      const day = createDay(
        { ...state.save, day: state.save.day },
        state.save.day,
        action.zone
      );
      // The morning Notice has printed the village news; opening the
      // station marks those changes revealed (roadmap #6).
      const revealed = pendingVillageNews(state.save).map((s) => s.id);
      // Seasonal stamps (roadmap #1): the season's fête, and the
      // first proper snow the station stays open through.
      const cal = calendarFor(state.save.day);
      const seasonalStamps: string[] = [];
      if (day.eventId === 'village-fete' && cal.isSeasonFinale) {
        if (cal.season === 'summer') seasonalStamps.push('midsummer');
        if (cal.season === 'autumn') seasonalStamps.push('harvest');
        if (cal.season === 'winter') seasonalStamps.push('winter-fair');
      }
      if (day.weather === 'snow') seasonalStamps.push('first-snow');
      const newStamps = seasonalStamps.filter((id) => !state.save.stamps.includes(id));
      return checkBeats({
        ...state,
        save: {
          ...ensureOrders(state.save, state.save.day),
          stamps: [...state.save.stamps, ...newStamps],
          villageRevealed: [...state.save.villageRevealed, ...revealed],
          lastZone: action.zone,
          saves: { ...day, upkeep: dailyUpkeep(state.save) },
        },
        phase: 'zone',
        notice: null,
      });
    }

    case 'SET_PHASE':
      return { ...state, phase: action.phase };

    case 'TRAIN': {
      const save = state.save;
      const day = save.saves;
      if (!day || day.closed) return state;
      if (day.trainIndex >= day.trains) return state;

      const rng = dayRng(save.seed + day.trainIndex * 7919, day.day);
      const count = passengersForTrain(save, day, rng);
      const fresh: Passenger[] = [];
      for (let i = 0; i < count; i++) {
        const p = spawnPassenger(save, day, rng);
        p.x = -80 - i * 70;
        fresh.push(p);
      }

      // The very first train anyone stops for is worth a stamp.
      const firstTrain = !save.stamps.includes('first-train');

      return {
        ...state,
        save: {
          ...save,
          stamps: firstTrain ? [...save.stamps, 'first-train'] : save.stamps,
          saves: {
            ...day,
            trainIndex: day.trainIndex + 1,
            bellRung: day.bellRung + 1,
            passengers: [...day.passengers, ...fresh],
          },
        },
        notice: firstTrain
          ? 'The first train stops here. That is the first stamp in the book.'
          : day.busTrainIndex !== undefined && day.trainIndex === day.busTrainIndex
            ? 'The replacement bus sighs to a stop by the station. Mind the step down.'
            : `Train ${day.trainIndex + 1} of ${day.trains} in.`,
      };
    }

    case 'BROWSE': {
      const save = state.save;
      const day = save.saves;
      if (!day) return state;
      const p = day.passengers.find((x) => x.id === action.passengerId);
      if (!p || p.state !== 'browsing') return state;

      const rng = dayRng(save.seed + day.day * 31 + p.purchases * 17 + day.trainIndex, day.day);
      const result = attemptBrowse(save, day, p, rng);
      const passengers = day.passengers.map((x) => x);
      const idx = passengers.findIndex((x) => x.id === p.id);

      if (result.bought && result.itemId) {
        const next = { ...passengers[idx] };
        next.purchases += 1;
        next.stack = [...next.stack, result.itemName ?? ''];
        passengers[idx] = next;

        const shelves = { ...save.shelves };
        shelves[result.itemId] = Math.max(0, (shelves[result.itemId] ?? 0) - 1);

        const takings = [...day.takings];
        const tIdx = takings.findIndex((t) => t.trade === p.trade);
        if (tIdx >= 0) {
          takings[tIdx] = {
            ...takings[tIdx],
            amount: takings[tIdx].amount + result.price,
            count: takings[tIdx].count + 1,
          };
        } else {
          takings.push({ trade: p.trade, amount: result.price, count: 1 });
        }

        return withOrderSale(withSettled({
          ...state,
          save: noteSold(
            {
              ...save,
              purse: save.purse + result.price,
              shelves,
              saves: { ...day, passengers, takings },
            },
            p.trade
          ),
          notice: `${result.itemName ?? 'Something'} — +${result.price}.`,
        }), p.trade);
      }

      if (result.raisedEnquiry) {
        // They stand and wait with the bubble over their head: tapping
        // it opens the sheet. Auto-opening would take the decision out
        // of the player's hands (and made the bubble itself untappable).
        const enquiry = makeEnquiry(rng, p.trade, p.characterId);
        passengers[idx] = { ...passengers[idx], state: 'enquiring', enquiry };
        return {
          ...state,
          save: {
            ...save,
            saves: {
              ...day,
              passengers,
              enquiries: (day.enquiries ?? 0) + 1,
            },
          },
          notice: p.characterId ? 'A regular wants a word.' : 'Someone is waving you over.',
        };
      }

      // A disappointed reader and a lending shelf: press a book on
      // them instead of sending them away empty-handed (roadmap #5).
      // One such loan a day, so the shelf is kindness, not a library
      // van; an explicit lend in an enquiry is the player's call.
      if (
        p.trade === 'reading' &&
        loansStartedOn(save, day.day) === 0 &&
        rng() < AUTO_LOAN_CHANCE
      ) {
        const lent = lendBook(save, { day: day.day, passenger: p }, rng);
        if (lent) {
          passengers[idx] = {
            ...passengers[idx],
            state: 'leaving',
            stack: [...passengers[idx].stack, `borrowed ${lent.book.name}`],
          };
          return {
            ...state,
            save: { ...lent.save, saves: { ...day, passengers } },
            notice: `${lent.loan.borrower} borrowed ${lent.book.name} from the lending shelf. Back in a few days.`,
          };
        }
      }

      passengers[idx] = { ...passengers[idx], state: 'leaving' };
      return {
        ...state,
        save: { ...save, saves: { ...day, passengers } },
        notice:
          shelfItems(save, p.trade).length === 0
            ? `Nothing on the shelves for ${TRADE_META[p.trade].label.toLowerCase()} — they had a look and moved on.`
            : `${
                (p.characterId && CHARACTER_BY_ID[p.characterId]?.name.split(' ')[0]) || 'A passenger'
              } had a look and did not find anything.`,
      };
    }

    case 'OPEN_ENQUIRY':
      return { ...state, enquiryFor: action.passengerId };

    case 'CLOSE_ENQUIRY':
      return { ...state, enquiryFor: null };

    case 'RECOMMEND': {
      const save = state.save;
      const day = save.saves;
      if (!day) return state;
      const p = day.passengers.find((x) => x.id === action.passengerId);
      const item = STOCK_BY_ID[action.itemId];
      if (!p || !p.enquiry || !item) return state;

      const rng = dayRng(save.seed + day.day * 53 + p.purchases, day.day);
      const verdict = judgeEnquiry(p.enquiry, item, rng);
      const glimmer = { ...day.glimmer };
      if (verdict.verdict === 'perfect') {
        glimmer[p.trade] = Math.min(0.36, (glimmer[p.trade] ?? 0) + GLIMMER_PERFECT);
      } else if (verdict.verdict === 'partial') {
        glimmer[p.trade] = Math.min(0.36, (glimmer[p.trade] ?? 0) + GLIMMER_PARTIAL);
      }

      const passengers = day.passengers.map((x) => {
        if (x.id !== p.id) return x;
        if (verdict.verdict === 'miss') {
          return { ...x, state: 'leaving' as const, enquiry: undefined };
        }
        return {
          ...x,
          state: 'browsing' as const,
          enquiry: undefined,
          purchases: x.purchases + 1,
          stack: [...x.stack, item.name],
        };
      });

      const shelves = { ...save.shelves };
      const sold = verdict.verdict !== 'miss';
      if (sold) {
        shelves[item.id] = Math.max(0, (shelves[item.id] ?? 0) - 1);
      }

      const takings = [...day.takings];
      if (sold) {
        const tIdx = takings.findIndex((t) => t.trade === p.trade);
        if (tIdx >= 0) {
          takings[tIdx] = {
            ...takings[tIdx],
            amount: takings[tIdx].amount + item.sell,
            count: takings[tIdx].count + 1,
          };
        } else {
          takings.push({ trade: p.trade, amount: item.sell, count: 1 });
        }
      }

      const nextSave: Save = {
        ...save,
        purse: save.purse + (sold ? item.sell : 0),
        reputation: save.reputation + (verdict.verdict === 'perfect' ? 1 : 0),
        shelves,
        saves: {
          ...day,
          passengers,
          glimmer,
          takings,
          perfects: (day.perfects ?? 0) + (verdict.verdict === 'perfect' ? 1 : 0),
        },
      };

      const settled = withSettled(
        {
          ...state,
          save: sold ? noteSold(nextSave, p.trade) : nextSave,
          enquiryFor: null,
          notice:
            verdict.verdict === 'perfect'
              ? `${verdict.reply} (+ inspiration)`
              : verdict.reply,
        },
        true
      );
      return sold ? withOrderSale(settled, p.trade) : settled;
    }

    case 'LEND': {
      // Offer the lending copy instead of a sale (roadmap #5). Free,
      // always back in a few days, and judged kindly: a book that
      // fits what they asked for glimmers like a perfect match, and
      // even a near miss is a kindness, never a shrug.
      const save = state.save;
      const day = save.saves;
      if (!day) return state;
      const p = day.passengers.find((x) => x.id === action.passengerId);
      if (!p || !p.enquiry || p.trade !== 'reading') return state;
      const rng = dayRng(save.seed + day.day * 71 + save.loansMade, day.day);
      const lent = lendBook(save, { day: day.day, passenger: p, bookId: action.bookId }, rng);
      if (!lent) return { ...state, notice: 'That copy is already out on loan.' };
      const met = p.enquiry.wants.filter((w) => lent.book.tags.includes(w.tag)).length;
      const perfect = met === p.enquiry.wants.length;
      const glimmer = { ...day.glimmer };
      glimmer.reading = Math.min(
        0.36,
        (glimmer.reading ?? 0) + (perfect ? GLIMMER_PERFECT : GLIMMER_PARTIAL)
      );
      const passengers = day.passengers.map((x) =>
        x.id === p.id
          ? {
              ...x,
              state: 'browsing' as const,
              enquiry: undefined,
              purchases: x.purchases + 1,
              stack: [...x.stack, `borrowed ${lent.book.name}`],
            }
          : x
      );
      return {
        ...state,
        save: {
          ...lent.save,
          reputation: save.reputation + (perfect ? 1 : 0),
          saves: { ...day, passengers, glimmer, perfects: (day.perfects ?? 0) + (perfect ? 1 : 0) },
        },
        enquiryFor: null,
        notice: `${pick(rng, LEND_REPLIES)} (${lent.book.name}, back day ${lent.loan.dueDay}.)`,
      };
    }

    case 'LEAVE': {
      const day = state.save.saves;
      if (!day) return state;
      return {
        ...state,
        save: {
          ...state.save,
          saves: {
            ...day,
            passengers: day.passengers.map((p) =>
              p.id === action.passengerId ? { ...p, state: 'leaving' as const } : p
            ),
          },
        },
      };
    }

    case 'CLOSE_UP': {
      const save = state.save;
      const day = save.saves;
      if (!day) return state;

      const takings = day.takings.reduce((sum, t) => sum + t.amount, 0);
      const upkeep = dailyUpkeep(save);
      const rent = dailyRent(save);
      const fee = day.fee;
      const net = takings - upkeep - rent - fee;

      const summary = {
        day: day.day,
        takings,
        upkeep,
        fee,
        rent,
        net,
        served: day.passengers.filter((p) => p.purchases > 0).length,
        enquiries: day.enquiries ?? 0,
        perfects: day.perfects ?? 0,
      };

      const nextSave: Save = {
        ...save,
        purse: save.purse - upkeep - rent - fee,
        saves: { ...day, closed: true },
        lastLedger: {
          day: day.day,
          takings,
          upkeep,
          fee,
          rent,
          stockBought: 0,
          net,
        },
      };

      return withSettled({ ...state, save: nextSave, summary, phase: 'evening' });
    }

    case 'NEXT_DAY': {
      const save = state.save;
      const nextDay = (save.saves?.day ?? save.day) + 1;

      // Fire any story beat due on the new morning (including the
      // last-train beat, which closes the trial chapter).
      let next: GameState = checkBeats({
        ...state,
        save: { ...save, day: nextDay, saves: null },
        phase: 'morning',
        summary: null,
      });

      // Lending-shelf returns come back with the morning (roadmap
      // #5), whatever was left inside them and all.
      const returned = processReturns(next.save, nextDay);
      if (returned.events.length > 0) {
        next = {
          ...next,
          save: returned.save,
          notice: next.dialogue ? next.notice : returnNotice(returned.events),
        };
      }

      // Letters from the regulars arrive with the morning, in every
      // season — the chains simply take as long as they take.
      const morning = morningRequests(next.save, nextDay);
      if (morning.events.length > 0) {
        next = {
          ...next,
          save: morning.save,
          notice: next.dialogue
            ? next.notice
            : [next.notice, requestNotice(morning.events)].filter(Boolean).join(' ') || null,
        };
      }

      // Keeper orders (roadmap #4): a kind word for yesterday's
      // unserved ask, then today's orders on the counter.
      const missed = missedYesterday(next.save, nextDay);
      next = { ...next, save: ensureOrders(next.save, nextDay) };
      if (missed.length > 0 && !next.dialogue && !next.notice) {
        const m = missed[0];
        const name = CHARACTER_BY_ID[m.keeper.characterId]?.name.split(' ')[0] ?? 'The keeper';
        next = { ...next, notice: `${name}: \u201c${m.line}\u201d` };
      }

      // Seasonal pieces come down when their season ends (roadmap
      // #1): the wreath, the parasols, the seedlings — fresh ones
      // in the classifieds when their season comes round again.
      const cal = calendarFor(nextDay);
      if (cal.isSeasonStart) {
        const kept = next.save.decor.filter((id) => {
          const d = DECOR_BY_ID[id];
          return !d?.season || d.season === cal.season;
        });
        if (kept.length !== next.save.decor.length) {
          next = {
            ...next,
            save: { ...next.save, decor: kept },
            notice: next.dialogue
              ? next.notice
              : 'The season has turned; last season\u2019s pieces have come down and been put away.',
          };
        }
      }

      // Chapter cards (roadmap #1): the morning after the trial is
      // the district's verdict; the morning a new year begins is a
      // reflection. Neither is game over — CONTINUE_YEAR rolls on.
      const verdictDue = nextDay === TRIAL_DAYS + 1 && !next.save.verdictSeen;
      const yearDue = nextDay > YEAR_DAYS && (nextDay - 1) % YEAR_DAYS === 0;
      if (verdictDue || yearDue) {
        next = {
          ...next,
          save: {
            ...next.save,
            ending: true,
            endingKind: verdictDue ? 'verdict' : 'year',
            day: nextDay,
            saves: null,
          },
          phase: 'finale',
        };
      }

      return next;
    }

    case 'CONTINUE_YEAR': {
      // The verdict is read, the year turns: back to the morning
      // Notice, same station, same tin, longer story.
      return checkBeats({
        ...state,
        save: {
          ...state.save,
          ending: false,
          endingKind: undefined,
          verdictSeen: true,
          saves: null,
        },
        phase: 'morning',
        summary: null,
        notice: null,
      });
    }

    case 'BUY_STOCK': {
      const item = STOCK_BY_ID[action.itemId];
      if (!item) return state;
      const price = listPrice(state.save, item) * action.qty;
      if (state.save.purse < price) return { ...state, notice: 'Not enough in the tin.' };
      return {
        ...state,
        save: {
          ...state.save,
          purse: state.save.purse - price,
          store: {
            ...state.save.store,
            [action.itemId]: (state.save.store[action.itemId] ?? 0) + action.qty,
          },
        },
      };
    }

    case 'SHELVE': {
      const have = state.save.store[action.itemId] ?? 0;
      const qty = Math.min(action.qty, have);
      if (qty <= 0) return state;
      return withSettled({
        ...state,
        save: noteShelved(
          {
            ...state.save,
            store: { ...state.save.store, [action.itemId]: have - qty },
            shelves: {
              ...state.save.shelves,
              [action.itemId]: (state.save.shelves[action.itemId] ?? 0) + qty,
            },
          },
          action.itemId,
          qty
        ),
      });
    }

    case 'UNSHELVE': {
      const have = state.save.shelves[action.itemId] ?? 0;
      const qty = Math.min(action.qty, have);
      if (qty <= 0) return state;
      return {
        ...state,
        save: {
          ...state.save,
          shelves: { ...state.save.shelves, [action.itemId]: have - qty },
          store: {
            ...state.save.store,
            [action.itemId]: (state.save.store[action.itemId] ?? 0) + qty,
          },
        },
      };
    }

    case 'BUY_DECOR': {
      const decor = DECOR_BY_ID[action.decorId];
      if (!decor) return state;
      if (state.save.decor.includes(action.decorId)) return state;
      if (decor.season && decor.season !== calendarFor(state.save.day).season) {
        return {
          ...state,
          notice: `${decor.name} is a ${decor.season} piece. The classifieds will remember, come ${decor.season}.`,
        };
      }
      if (state.save.purse < decor.cost) return { ...state, notice: 'Not enough in the tin.' };
      const decorOwned = [...state.save.decor, action.decorId];
      // Under Cover: once the visible restores are back (six of the
      // seven brings the restored painting fully in), the roof no
      // longer argues with the weather.
      const underCover =
        !state.save.stamps.includes('full-canopy') &&
        VISIBLE_RESTORES.filter((id) => decorOwned.includes(id)).length >= 6;
      return withSettled({
        ...state,
        save: {
          ...state.save,
          purse: state.save.purse - decor.cost,
          decor: decorOwned,
          stamps: underCover
            ? [...state.save.stamps, 'full-canopy']
            : state.save.stamps,
        },
        notice: underCover
          ? `${decor.name} restored. That is the Under Cover stamp — look at the lane tomorrow.`
          : `${decor.name} restored.`,
      });
    }

    case 'REMOVE_DECOR':
      return {
        ...state,
        save: {
          ...state.save,
          decor: state.save.decor.filter((d) => d !== action.decorId),
        },
      };

    case 'LEASE_SHOP': {
      const shop = SHOP_BY_ID[action.shopId];
      if (!shop) return state;
      if (state.save.shops[action.shopId]) return state;
      if (state.save.purse < shop.lease) return { ...state, notice: 'Not enough for the lease.' };
      const next: GameState = {
        ...state,
        save: ensureOrders(
          {
            ...state.save,
            purse: state.save.purse - shop.lease,
            shops: { ...state.save.shops, [action.shopId]: true },
          },
          state.save.day
        ),
        notice: `${shop.name} is open.`,
      };
      const leased = checkBeats(next);
      const morning = morningRequests(leased.save, leased.save.day);
      if (morning.events.length === 0) return leased;
      return {
        ...leased,
        save: morning.save,
        notice: leased.dialogue ? leased.notice : requestNotice(morning.events) ?? leased.notice,
      };
    }

    case 'ADVANCE_DIALOGUE': {
      if (!state.dialogue) return state;
      const next = state.dialogue.index + 1;
      if (next >= state.dialogue.lines.length) {
        return { ...state, dialogue: null };
      }
      return { ...state, dialogue: { ...state.dialogue, index: next } };
    }

    case 'OVERLAY':
      return { ...state, overlay: action.overlay };

    case 'MARK_LETTERS_READ':
      return { ...state, save: markLettersRead(state.save) };

    case 'MARK_LOAN_NOTES_READ':
      return { ...state, save: markLoanNotesRead(state.save) };

    case 'TOGGLE_MUTE':
      return { ...state, save: { ...state.save, muted: !state.save.muted } };

    case 'NOTICE':
      return { ...state, notice: action.text };

    case 'RESTART':
      return state;

    default:
      return state;
  }
}

export { sellChance, STAMP_BY_ID };