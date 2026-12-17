import type { Loan, LoanNote, Passenger, Save, StockItem, Tag } from './types';
import {
  BORROWER_NAMES,
  LENDING_DECOR_ID,
  LOAN_BOOKMARKS,
  LOAN_BOOK_IDS,
  LOAN_NOTES,
} from './content/lending';
import { STOCK_BY_ID } from './content/stock';
import { CHARACTER_BY_ID } from './content/characters';
import { dayRng, pick, type Rng } from './rng';
import { RULES } from './rules';

/**
 * The lending shelf (roadmap #5). Once the shelf is restored, its three
 * books can be lent free to a Reading passenger — offered instead of a
 * sale in an enquiry, or pressed on a disappointed reader who would
 * otherwise leave empty-handed. A loan is kindness, not commerce: no
 * coins change hands, it never counts as a sale, and the book always
 * comes back in two or three days, sometimes with a note or a bookmark
 * inside. The shelf's small Reading bonus is the trade it draws; the
 * notes are the point.
 */

/** Chance a disappointed reader borrows instead of leaving empty-handed. */
export const AUTO_LOAN_CHANCE = 0.4;

export function hasLendingShelf(save: Save): boolean {
  return save.decor.includes(LENDING_DECOR_ID);
}

/** Loan copies currently on the shelf, as stock items. */
export function availableLoanBooks(save: Save): StockItem[] {
  if (!hasLendingShelf(save)) return [];
  const out = new Set(save.loans.map((l) => l.bookId));
  return LOAN_BOOK_IDS.filter((id) => !out.has(id))
    .map((id) => STOCK_BY_ID[id])
    .filter(Boolean);
}

export function loansOut(save: Save): Loan[] {
  return [...save.loans].sort((a, b) => a.dueDay - b.dueDay);
}

/** Loans started today — the gentle cap on shelf-clearing. */
export function loansStartedOn(save: Save, day: number): number {
  return save.loans.filter((l) => l.outDay === day).length;
}

/**
 * The available copy that best fits what a passenger asked for, so the
 * recommendation sheet can offer a real choice, tags and all.
 */
export function bestLoanBook(save: Save, wants: Tag[]): StockItem | null {
  const available = availableLoanBooks(save);
  if (available.length === 0) return null;
  return [...available].sort(
    (a, b) =>
      wants.filter((t) => b.tags.includes(t)).length -
      wants.filter((t) => a.tags.includes(t)).length
  )[0];
}

export interface LendResult {
  save: Save;
  loan: Loan;
  book: StockItem;
}

/**
 * Lend a copy. `bookId` picks a specific copy (the enquiry offer);
 * otherwise the first available goes. Returns null when there is no
 * shelf, no copy in, or the named copy is already out.
 */
export function lendBook(
  save: Save,
  opts: { day: number; passenger?: Passenger; bookId?: string },
  rng: Rng
): LendResult | null {
  const available = availableLoanBooks(save);
  const book = opts.bookId
    ? available.find((b) => b.id === opts.bookId)
    : available[0];
  if (!book) return null;

  const character = opts.passenger?.characterId
    ? CHARACTER_BY_ID[opts.passenger.characterId]
    : undefined;
  const borrower = character ? character.name : pick(rng, BORROWER_NAMES);
  // Back in two or three days — and never later than the last train,
  // so a book lent late in the slice still comes home inside it.
  const dueDay = Math.min(RULES.finalDay, opts.day + 2 + Math.floor(rng() * 2));
  const loan: Loan = {
    id: `loan-${save.loansMade + 1}`,
    bookId: book.id,
    borrower,
    characterId: character?.id,
    outDay: opts.day,
    dueDay,
  };
  return {
    save: {
      ...save,
      loans: [...save.loans, loan],
      loansMade: save.loansMade + 1,
    },
    loan,
    book,
  };
}

export interface ReturnEvent {
  loan: Loan;
  note: LoanNote;
  book: StockItem;
}

/**
 * Morning returns: every book due by `day` is back on the shelf, with
 * whatever was left inside it. Deterministic from the save seed and
 * the loan, so a reload never rerolls a note. The first return earns
 * the lending-shelf postcard.
 */
export function processReturns(
  save: Save,
  day: number
): { save: Save; events: ReturnEvent[] } {
  const due = save.loans.filter((l) => l.dueDay <= day);
  if (due.length === 0) return { save, events: [] };

  let next = save;
  const events: ReturnEvent[] = [];
  for (const loan of due) {
    const n = Number(loan.id.replace('loan-', '')) || 1;
    const rng = dayRng(save.seed ^ 0x10a4, n * 104729 + loan.outDay);
    const roll = rng();
    const kind: LoanNote['kind'] =
      roll < 0.55 ? 'note' : roll < 0.8 ? 'bookmark' : 'note-and-bookmark';
    const parts: string[] = [];
    if (kind !== 'bookmark') parts.push(pick(rng, LOAN_NOTES));
    if (kind !== 'note') parts.push(pick(rng, LOAN_BOOKMARKS));
    // Sometimes a coin or two tucked in as a thank-you. Never a fee.
    const coinRoll = rng();
    const coins = coinRoll < 0.08 ? 2 : coinRoll < 0.33 ? 1 : 0;
    const note: LoanNote = {
      id: `note-${loan.id}`,
      bookId: loan.bookId,
      borrower: loan.borrower,
      day,
      kind,
      text: parts.join(' '),
      coins,
      read: false,
    };
    const book = STOCK_BY_ID[loan.bookId];
    next = {
      ...next,
      loans: next.loans.filter((l) => l.id !== loan.id),
      loanNotes: [...next.loanNotes, note],
      purse: next.purse + coins,
      postcards: next.postcards.includes('lending-shelf')
        ? next.postcards
        : [...next.postcards, 'lending-shelf'],
    };
    events.push({ loan, note, book });
  }
  return { save: next, events };
}

export function unreadLoanNotes(save: Save): number {
  return save.loanNotes.filter((n) => !n.read).length;
}

export function markLoanNotesRead(save: Save): Save {
  if (unreadLoanNotes(save) === 0) return save;
  return {
    ...save,
    loanNotes: save.loanNotes.map((n) => (n.read ? n : { ...n, read: true })),
  };
}

/** Plain words for when a book is due: "back tomorrow", "back day 9". */
export function dueLabel(loan: Loan, today: number): string {
  if (loan.dueDay <= today) return 'back this morning';
  if (loan.dueDay === today + 1) return 'back tomorrow';
  return `back day ${loan.dueDay}`;
}

/** Toast wording for a morning's returns. */
export function returnNotice(events: ReturnEvent[]): string | null {
  if (events.length === 0) return null;
  const first = events[0];
  const extra = events.length > 1 ? ` And ${events.length - 1} more.` : '';
  const inside =
    first.note.kind === 'note'
      ? 'There is a note inside.'
      : first.note.kind === 'bookmark'
        ? 'Something was left in it as a bookmark.'
        : 'A note and a bookmark inside.';
  return `${first.book.name} is back on the lending shelf. ${inside}${extra}`;
}
