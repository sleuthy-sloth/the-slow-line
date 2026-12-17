import { describe, expect, it } from 'vitest';
import { initialState, reducer, type GameState } from '../reducer';
import { migrateSave, newGame, SAVE_VERSION } from '../save';
import type { Passenger, Save } from '../types';
import { DECOR_BY_ID } from '../content/decor';
import { LOAN_BOOK_IDS } from '../content/lending';
import {
  AUTO_LOAN_CHANCE,
  availableLoanBooks,
  bestLoanBook,
  dueLabel,
  hasLendingShelf,
  lendBook,
  loansOut,
  markLoanNotesRead,
  processReturns,
  unreadLoanNotes,
} from '../lending';
import { makeRng } from '../rng';

function saveWith(patch: Partial<Save>): Save {
  return { ...newGame(42), ...patch };
}

const withShelf = (patch: Partial<Save> = {}) =>
  saveWith({ decor: ['lending-shelf'], day: 5, ...patch });

const reader = (patch: Partial<Passenger> = {}): Passenger => ({
  id: 'p1',
  trade: 'reading',
  patience: 17000,
  spawnedAt: 0,
  state: 'browsing',
  purchases: 0,
  stack: [],
  x: 0,
  facing: 1,
  colors: { hair: '#4a3428', coat: '#8c6ba8', skin: '#e8b48f' },
  hasHat: false,
  ...patch,
});

describe('lending shelf content', () => {
  it('is a restore with three real Reading titles to lend', () => {
    const decor = DECOR_BY_ID['lending-shelf'];
    expect(decor).toBeTruthy();
    expect(decor.trade).toBe('reading');
    expect(LOAN_BOOK_IDS).toHaveLength(3);
    expect(availableLoanBooks(withShelf()).map((b) => b.id)).toEqual(LOAN_BOOK_IDS);
    expect(availableLoanBooks(saveWith({}))).toHaveLength(0);
    expect(hasLendingShelf(withShelf())).toBe(true);
  });

  it('offers the copy that best fits the enquiry', () => {
    const save = withShelf();
    expect(bestLoanBook(save, ['gloomy'])?.id).toBe('night-on-the-slow-line');
    expect(bestLoanBook(save, ['local', 'useful'])?.id).toBe('wildflowers-of-the-halt');
    expect(bestLoanBook(saveWith({}), ['gloomy'])).toBeNull();
  });
});

describe('lending a book', () => {
  it('lends free, names the borrower, and is back in two or three days', () => {
    const save = withShelf({ purse: 50 });
    const lent = lendBook(save, { day: 5, passenger: reader() }, makeRng(7));
    expect(lent).not.toBeNull();
    expect(lent!.save.purse).toBe(50); // kindness, not commerce
    expect(lent!.loan.borrower.length).toBeGreaterThan(3);
    expect(lent!.loan.dueDay).toBeGreaterThanOrEqual(7);
    expect(lent!.loan.dueDay).toBeLessThanOrEqual(8);
    expect(lent!.save.loansMade).toBe(1);
    expect(availableLoanBooks(lent!.save)).toHaveLength(2);
  });

  it('a regular signs their own name', () => {
    const lent = lendBook(
      withShelf(),
      { day: 9, passenger: reader({ characterId: 'bert' }) },
      makeRng(3)
    );
    expect(lent!.loan.borrower).toBe('Bert Tull');
    expect(lent!.loan.characterId).toBe('bert');
  });

  it('the shelf holds three copies and no more', () => {
    let save = withShelf();
    for (let i = 0; i < 3; i++) {
      const lent = lendBook(save, { day: 5, passenger: reader() }, makeRng(i + 1));
      expect(lent).not.toBeNull();
      save = lent!.save;
    }
    expect(loansOut(save)).toHaveLength(3);
    expect(lendBook(save, { day: 5, passenger: reader() }, makeRng(9))).toBeNull();
    // A named copy already out cannot be lent twice.
    expect(
      lendBook(save, { day: 5, bookId: LOAN_BOOK_IDS[0] }, makeRng(9))
    ).toBeNull();
  });

  it('no shelf, no loans', () => {
    expect(lendBook(saveWith({}), { day: 5 }, makeRng(1))).toBeNull();
  });

  it('a book lent late in the trial comes home after the verdict, in the year', () => {
    for (let seed = 0; seed < 20; seed++) {
      const lent = lendBook(withShelf({ day: 13 }), { day: 13 }, makeRng(seed));
      // No longer capped at day 14: the year rolls on (roadmap #1).
      expect(lent!.loan.dueDay).toBeGreaterThanOrEqual(15);
      expect(lent!.loan.dueDay).toBeLessThanOrEqual(16);
    }
  });
});

describe('returns', () => {
  it('comes back on its morning with a note or bookmark, and a postcard first time', () => {
    let save = withShelf();
    const lent = lendBook(save, { day: 5, passenger: reader() }, makeRng(11))!;
    save = lent.save;
    // Not before it is due.
    expect(processReturns(save, lent.loan.dueDay - 1).events).toHaveLength(0);
    const { save: after, events } = processReturns(save, lent.loan.dueDay);
    expect(events).toHaveLength(1);
    expect(after.loans).toHaveLength(0);
    expect(after.loanNotes).toHaveLength(1);
    expect(after.loanNotes[0].text.length).toBeGreaterThan(20);
    expect(after.loanNotes[0].borrower).toBe(lent.loan.borrower);
    expect(after.postcards).toContain('lending-shelf');
    expect(availableLoanBooks(after)).toHaveLength(3);
    // Deterministic: same save, same note.
    const again = processReturns(save, lent.loan.dueDay);
    expect(again.events[0].note).toEqual(events[0].note);
  });

  it('notes can be read, and coins tucked inside are a thank-you, never a fee', () => {
    let totalCoins = 0;
    let notes = 0;
    for (let seed = 0; seed < 30; seed++) {
      let save = withShelf({ seed });
      const lent = lendBook(save, { day: 5 }, makeRng(seed))!;
      save = lent.save;
      const purseBefore = save.purse;
      const { save: after, events } = processReturns(save, lent.loan.dueDay);
      expect(after.purse).toBeGreaterThanOrEqual(purseBefore);
      expect(events[0].note.coins).toBeLessThanOrEqual(2);
      totalCoins += events[0].note.coins;
      notes++;
      expect(unreadLoanNotes(after)).toBe(1);
      expect(unreadLoanNotes(markLoanNotesRead(after))).toBe(0);
    }
    // Occasional, not an income: well under a coin a return on average.
    expect(totalCoins / notes).toBeLessThan(0.75);
  });

  it('due labels read plainly', () => {
    const loan = {
      id: 'loan-1',
      bookId: LOAN_BOOK_IDS[0],
      borrower: 'Mrs Hart',
      outDay: 5,
      dueDay: 8,
    };
    expect(dueLabel(loan, 8)).toBe('back this morning');
    expect(dueLabel(loan, 7)).toBe('back tomorrow');
    expect(dueLabel(loan, 5)).toBe('back day 8');
  });
});

describe('loans through the reducer', () => {
  function zoneState(save: Save, passengers: Passenger[]): GameState {
    return {
      ...initialState(save),
      phase: 'zone',
      save: {
        ...save,
        saves: {
          day: save.day,
          weather: 'clear',
          tomorrowWeather: 'clear',
          zone: 'platform',
          trains: 4,
          trainIndex: 1,
          passengers,
          bellRung: 1,
          closed: false,
          takings: [],
          upkeep: 0,
          fee: 0,
          glimmer: { reading: 0, refreshment: 0, comfort: 0, souvenir: 0 },
        },
      },
    };
  }

  it('an enquiry can be answered with a loan instead of a sale', () => {
    const p = reader({
      state: 'enquiring',
      enquiry: {
        wants: [{ tag: 'gloomy', says: 'something gloomy' }],
        trade: 'reading',
        bubble: 'Might you have something…',
      },
    });
    const save = withShelf({ purse: 50 });
    const s = reducer(
      { ...zoneState(save, [p]), enquiryFor: p.id },
      { type: 'LEND', passengerId: p.id, bookId: 'night-on-the-slow-line' }
    );
    expect(s.save.loans).toHaveLength(1);
    expect(s.save.purse).toBe(50); // free
    expect(s.enquiryFor).toBeNull();
    const after = s.save.saves!.passengers[0];
    expect(after.state).toBe('browsing'); // may still buy something too
    expect(after.stack.join(' ')).toContain('borrowed Night on the Slow Line');
    // A perfect tag fit glimmers like a perfect recommendation.
    expect(s.save.saves!.glimmer.reading).toBeGreaterThan(0.1);
    // Not a sale: no takings, keeper orders untouched.
    expect(s.save.saves!.takings).toHaveLength(0);
  });

  it('lending is refused without the shelf or the copy', () => {
    const p = reader({
      state: 'enquiring',
      enquiry: {
        wants: [{ tag: 'gloomy', says: 'something gloomy' }],
        trade: 'reading',
        bubble: 'Might you have something…',
      },
    });
    const noShelf = reducer(
      { ...zoneState(saveWith({ day: 5 }), [p]), enquiryFor: p.id },
      { type: 'LEND', passengerId: p.id, bookId: 'night-on-the-slow-line' }
    );
    expect(noShelf.save.loans).toHaveLength(0);
    expect(noShelf.notice).toContain('already out');
  });

  it('a disappointed reader sometimes borrows instead of leaving empty-handed', () => {
    expect(AUTO_LOAN_CHANCE).toBeGreaterThan(0);
    expect(AUTO_LOAN_CHANCE).toBeLessThan(0.75);
    let borrowed = 0;
    let browsed = 0;
    for (let seed = 0; seed < 60; seed++) {
      // Empty reading shelves: browsing cannot succeed, so the reader
      // either enquires, leaves, or borrows from the lending shelf.
      const save = withShelf({ seed, shelves: {} });
      const s = reducer(zoneState(save, [reader()]), {
        type: 'BROWSE',
        passengerId: 'p1',
      });
      browsed++;
      if (s.save.loans.length > 0) {
        borrowed++;
        expect(s.save.saves!.passengers[0].stack.join(' ')).toContain('borrowed');
        expect(s.notice).toContain('lending shelf');
      }
    }
    expect(borrowed).toBeGreaterThan(0);
    expect(borrowed).toBeLessThan(browsed); // capped, not every reader
  });

  it('returns land on the morning through NEXT_DAY', () => {
    let save = withShelf({ day: 5 });
    const lent = lendBook(save, { day: 5 }, makeRng(4))!;
    save = { ...lent.save, day: lent.loan.dueDay - 1 };
    const evening: GameState = {
      ...initialState(save),
      phase: 'evening',
      save: {
        ...save,
        saves: {
          day: save.day,
          weather: 'clear',
          tomorrowWeather: 'clear',
          zone: 'platform',
          trains: 4,
          trainIndex: 4,
          passengers: [],
          bellRung: 4,
          closed: true,
          takings: [],
          upkeep: 0,
          fee: 0,
          glimmer: { reading: 0, refreshment: 0, comfort: 0, souvenir: 0 },
        },
      },
    };
    const s = reducer(evening, { type: 'NEXT_DAY' });
    expect(s.save.day).toBe(lent.loan.dueDay);
    expect(s.save.loans).toHaveLength(0);
    expect(s.save.loanNotes).toHaveLength(1);
    // The toast names the return, unless a story beat owns the
    // morning — then the Notice prints the return line instead.
    if (!s.dialogue) expect(s.notice ?? '').toContain('lending shelf');
  });
});

describe('save migration', () => {
  it('brings a v4 save forward with an empty shelf record', () => {
    const v4 = { ...newGame(7), version: 4 } as Save;
    delete (v4 as Partial<Save>).loans;
    delete (v4 as Partial<Save>).loanNotes;
    delete (v4 as Partial<Save>).loansMade;
    const migrated = migrateSave(v4);
    expect(migrated?.version).toBe(SAVE_VERSION);
    expect(migrated?.loans).toEqual([]);
    expect(migrated?.loanNotes).toEqual([]);
    expect(migrated?.loansMade).toBe(0);
  });

  it('refuses a future-version save', () => {
    expect(migrateSave({ ...newGame(7), version: SAVE_VERSION + 1 })).toBeNull();
  });
});
