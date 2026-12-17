import { describe, expect, it } from 'vitest';
import { initialState, reducer, type GameState } from '../reducer';
import { newGame } from '../save';
import { STOCK_BY_ID } from '../content/stock';
import { currentTutorialStep, type TutorialFlags } from '../../ui/Tutorial';

const flags = (dismissed: string[] = []): TutorialFlags => ({
  skipped: false,
  done: false,
  dismissed,
});

function morning(seed: number): GameState {
  let s: GameState = reducer(initialState(newGame(seed)), {
    type: 'NEW_GAME',
    seed,
  });
  while (s.dialogue) s = reducer(s, { type: 'ADVANCE_DIALOGUE' });
  return { ...s, phase: 'morning' };
}

describe('tutorial: the first sale and enquiry are taught, not gambled', () => {
  it('first browse sells and the next untouched passenger asks a matched enquiry, across seeds', () => {
    for (const seed of [1, 7, 42, 1234, 987654, 20261216]) {
      let s = morning(seed);
      s = reducer(s, { type: 'START', zone: 'platform' });
      s = reducer(s, { type: 'TRAIN' });
      const day = s.save.saves!;
      expect(day.passengers.length).toBeGreaterThanOrEqual(2);

      const first = day.passengers[0];
      s = reducer(s, { type: 'BROWSE', passengerId: first.id });
      const takings = s.save.saves!.takings.reduce((a, t) => a + t.amount, 0);
      expect(takings).toBeGreaterThan(0);

      const second = s.save.saves!.passengers.find(
        (p) => p.id !== first.id && p.state === 'browsing'
      )!;
      s = reducer(s, { type: 'BROWSE', passengerId: second.id });
      const asker = s.save.saves!.passengers.find((p) => p.id === second.id)!;
      expect(asker.state).toBe('enquiring');
      expect(s.enquiryFor).toBe(second.id);
      expect(s.save.saves!.enquiriesRaised).toBe(1);

      // A shelved item in their trade answers every want, so following
      // Agnes (highest wants) lands a perfect sale.
      const shelf = Object.entries(s.save.shelves)
        .filter(([id, qty]) => qty > 0 && STOCK_BY_ID[id]?.trade === asker.trade)
        .map(([id]) => STOCK_BY_ID[id]);
      const best = shelf
        .map((item) => ({
          item,
          met: asker.enquiry!.wants.filter((w) => item.tags.includes(w.tag)).length,
        }))
        .sort((a, b) => b.met - a.met)[0];
      expect(best.met).toBe(asker.enquiry!.wants.length);

      const purseBefore = s.save.purse;
      s = reducer(s, { type: 'RECOMMEND', passengerId: second.id, itemId: best.item.id });
      expect(s.save.purse).toBeGreaterThan(purseBefore);
      expect(s.save.saves!.recommendationsMade).toBe(1);
      expect(Math.max(...Object.values(s.save.saves!.glimmer))).toBeGreaterThanOrEqual(0.12);
    }
  });

  it('an enquiry waved away still leaves the lesson available', () => {
    let s = morning(42);
    s = reducer(s, { type: 'START', zone: 'platform' });
    s = reducer(s, { type: 'TRAIN' });
    const [a, b] = s.save.saves!.passengers;
    s = reducer(s, { type: 'BROWSE', passengerId: a.id });
    s = reducer(s, { type: 'BROWSE', passengerId: b.id });
    expect(s.enquiryFor).toBe(b.id);
    // "I can't help": sheet closes, passenger leaves, no recommendation.
    s = reducer(s, { type: 'CLOSE_ENQUIRY' });
    s = reducer(s, { type: 'LEAVE', passengerId: b.id });
    // Next train brings another untouched passenger, who asks again.
    s = reducer(s, { type: 'TRAIN' });
    const next = s.save.saves!.passengers.find(
      (p) => p.state === 'browsing' && p.purchases === 0 && p.stack.length === 0
    )!;
    s = reducer(s, { type: 'BROWSE', passengerId: next.id });
    expect(s.enquiryFor).toBe(next.id);
  });
});

describe('tutorial: Agnes walks every step in order', () => {
  it('morning: notice, then buy, then open; buying early advances', () => {
    const s = morning(42);
    expect(currentTutorialStep(s, flags())?.id).toBe('notice');
    expect(currentTutorialStep(s, flags(['notice']))?.id).toBe('buy');
    expect(currentTutorialStep(s, flags(['notice', 'buy']))?.id).toBe('open');
    const bought = reducer(s, {
      type: 'BUY_BOX',
      itemId: 'urn-tea',
      qty: 3,
      price: 3,
    });
    expect(currentTutorialStep(bought, flags())?.id).toBe('open');
  });

  it('zone: call train, coats, browse, sale, enquiry, recommend, after, close, ledger', () => {
    let s = morning(42);
    s = reducer(s, { type: 'START', zone: 'platform' });
    expect(currentTutorialStep(s, flags())?.id).toBe('call-train');

    s = reducer(s, { type: 'TRAIN' });
    expect(currentTutorialStep(s, flags())?.id).toBe('coats');
    expect(currentTutorialStep(s, flags(['coats']))?.id).toBe('browse');

    const [a, b] = s.save.saves!.passengers;
    s = reducer(s, { type: 'BROWSE', passengerId: a.id });
    expect(currentTutorialStep(s, flags(['coats']))?.id).toBe('sale');
    expect(currentTutorialStep(s, flags(['coats', 'sale']))?.id).toBe('enquiry-wait');

    s = reducer(s, { type: 'BROWSE', passengerId: b.id });
    expect(currentTutorialStep(s, flags(['coats', 'sale']))?.id).toBe('recommend');

    const asker = s.save.saves!.passengers.find((p) => p.id === b.id)!;
    const best = Object.entries(s.save.shelves)
      .filter(([id, qty]) => qty > 0 && STOCK_BY_ID[id]?.trade === asker.trade)
      .map(([id]) => STOCK_BY_ID[id])
      .sort(
        (x, y) =>
          asker.enquiry!.wants.filter((w) => y.tags.includes(w.tag)).length -
          asker.enquiry!.wants.filter((w) => x.tags.includes(w.tag)).length
      )[0];
    s = reducer(s, { type: 'RECOMMEND', passengerId: b.id, itemId: best.id });
    expect(currentTutorialStep(s, flags(['coats', 'sale']))?.id).toBe('after-recommend');

    // Work the rest of the day out: wave off, browse, call trains.
    const dismissed = ['coats', 'sale', 'after-recommend', 'browse-more'];
    for (let guard = 0; guard < 200; guard++) {
      const day = s.save.saves!;
      const active = day.passengers.filter((p) =>
        ['browsing', 'enquiring', 'served'].includes(p.state)
      );
      if (active.length === 0) {
        if (day.trainIndex >= day.trains) break;
        s = reducer(s, { type: 'TRAIN' });
        continue;
      }
      const p = active[0];
      if (p.state === 'served' || p.state === 'enquiring') {
        s = reducer(s, { type: 'LEAVE', passengerId: p.id });
        s = { ...s, enquiryFor: null };
      } else {
        s = reducer(s, { type: 'BROWSE', passengerId: p.id });
        if (s.enquiryFor) {
          const q = s.save.saves!.passengers.find((x) => x.id === s.enquiryFor)!;
          const item = Object.entries(s.save.shelves).find(
            ([id, qty]) => qty > 0 && STOCK_BY_ID[id]?.trade === q.trade
          );
          s = item
            ? reducer(s, { type: 'RECOMMEND', passengerId: q.id, itemId: item[0] })
            : { ...reducer(s, { type: 'LEAVE', passengerId: q.id }), enquiryFor: null };
        }
      }
    }
    expect(currentTutorialStep(s, flags(dismissed))?.id).toBe('close');
    s = reducer(s, { type: 'CLOSE_UP' });
    expect(currentTutorialStep(s, flags(dismissed))?.id).toBe('ledger');
  });

  it('skip and day 2 silence Agnes', () => {
    const s = morning(42);
    expect(
      currentTutorialStep(s, { skipped: true, done: false, dismissed: [] })
    ).toBeNull();
    const day2 = { ...s, save: { ...s.save, day: 2 } };
    expect(currentTutorialStep(day2, flags())).toBeNull();
  });
});
