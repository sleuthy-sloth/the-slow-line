import { describe, expect, it } from 'vitest';
import { initialState, reducer, type GameState } from '../reducer';
import { migrateSave, newGame, SAVE_VERSION } from '../save';
import type { Save } from '../types';
import { KEEPERS, KEEPER_BY_SHOP } from '../content/keepers';
import {
  ensureOrders,
  missedYesterday,
  noteOrderSold,
  orderBonus,
  orderCount,
  orderFor,
} from '../orders';

function saveWith(patch: Partial<Save>): Save {
  return { ...newGame(42), ...patch };
}

const bothLeased = () =>
  saveWith({ shops: { 'priya-bakery': true, 'bert-bookstall': true }, day: 9 });

describe('keeper content', () => {
  it('gives both keepers a zone, lines, and an ask', () => {
    expect(KEEPERS.map((k) => k.shopId).sort()).toEqual(['bert-bookstall', 'priya-bakery']);
    for (const k of KEEPERS) {
      expect(k.greetings.length).toBeGreaterThanOrEqual(4);
      expect(k.thanks.length).toBeGreaterThanOrEqual(2);
      expect(k.missed.length).toBeGreaterThanOrEqual(2);
      expect(k.ask).toContain('{count}');
      expect(k.ask).toContain('{trade}');
    }
    expect(KEEPER_BY_SHOP['priya-bakery'].zone).toBe('waiting-room');
    expect(KEEPER_BY_SHOP['bert-bookstall'].zone).toBe('goods-yard');
  });
});

describe('order generation', () => {
  it('only leased keepers ask, and the ask is reproducible', () => {
    const none = ensureOrders(saveWith({ shops: {} }), 5);
    expect(Object.keys(none.orders)).toHaveLength(0);

    const a = ensureOrders(bothLeased(), 9);
    const b = ensureOrders(bothLeased(), 9);
    expect(a.orders).toEqual(b.orders);
    expect(orderFor(a, 'priya-bakery', 9)).not.toBeNull();
    expect(orderFor(a, 'priya-bakery', 10)).toBeNull();
  });

  it('scales the count to the stage of the run', () => {
    const priya = KEEPER_BY_SHOP['priya-bakery'];
    const bert = KEEPER_BY_SHOP['bert-bookstall'];
    expect(orderCount(priya, 3)).toBe(3);
    expect(orderCount(priya, 7)).toBe(4);
    expect(orderCount(priya, 12)).toBe(5);
    expect(orderCount(bert, 8)).toBe(3);
    expect(orderCount(bert, 13)).toBe(4);
    expect(orderBonus(4)).toBe(4);
  });

  it('mostly asks for the keeper’s own trade', () => {
    let own = 0;
    let total = 0;
    for (let seed = 0; seed < 40; seed++) {
      for (let day = 3; day <= 14; day++) {
        const save = ensureOrders(
          { ...newGame(seed), shops: { 'priya-bakery': true, 'bert-bookstall': true } },
          day
        );
        for (const k of KEEPERS) {
          total++;
          if (save.orders[k.shopId].trade === k.trade) own++;
        }
      }
    }
    expect(own / total).toBeGreaterThan(0.6);
    expect(own / total).toBeLessThan(0.85);
  });

  it('a new morning replaces yesterday’s order', () => {
    const day9 = ensureOrders(bothLeased(), 9);
    const day10 = ensureOrders(day9, 10);
    expect(day10.orders['priya-bakery'].day).toBe(10);
    expect(day10.orders['priya-bakery'].progress).toBe(0);
    expect(day10.orders['priya-bakery'].done).toBe(false);
  });
});

describe('order progress and completion', () => {
  it('counts only sales of the asked trade, today', () => {
    let save = ensureOrders(bothLeased(), 9);
    const order = save.orders['priya-bakery'];
    const other = order.trade === 'comfort' ? 'souvenir' : 'comfort';
    save = noteOrderSold(save, other, 9).save;
    expect(save.orders['priya-bakery'].progress).toBe(0);
    save = noteOrderSold(save, order.trade, 8).save; // wrong day
    expect(save.orders['priya-bakery'].progress).toBe(0);
    save = noteOrderSold(save, order.trade, 9).save;
    expect(save.orders['priya-bakery'].progress).toBe(1);
  });

  it('pays the bonus once, on completion, and not again', () => {
    let save = ensureOrders(bothLeased(), 9);
    const order = save.orders['bert-bookstall'];
    const purseBefore = save.purse;
    let events = 0;
    for (let i = 0; i < order.count + 2; i++) {
      const r = noteOrderSold(save, order.trade, 9);
      save = r.save;
      events += r.events.length;
    }
    expect(save.orders['bert-bookstall'].done).toBe(true);
    expect(events).toBe(1);
    expect(save.purse).toBe(purseBefore + order.bonus);
  });

  it('missing an order costs nothing and earns a kind line', () => {
    const save = ensureOrders(bothLeased(), 9);
    const purseBefore = save.purse;
    const missed = missedYesterday(save, 10);
    expect(missed.map((m) => m.keeper.shopId).sort()).toEqual([
      'bert-bookstall',
      'priya-bakery',
    ]);
    for (const m of missed) expect(m.line.length).toBeGreaterThan(20);
    const next = ensureOrders(save, 10);
    expect(next.purse).toBe(purseBefore);
    // A served order is not "missed".
    let served = save;
    const o = served.orders['priya-bakery'];
    for (let i = 0; i < o.count; i++) served = noteOrderSold(served, o.trade, 9).save;
    expect(missedYesterday(served, 10).map((m) => m.keeper.shopId)).toEqual(['bert-bookstall']);
  });
});

describe('orders through the reducer', () => {
  function clearDialogue(s: GameState): GameState {
    let guard = 0;
    while (s.dialogue && guard++ < 200) s = reducer(s, { type: 'ADVANCE_DIALOGUE' });
    return s;
  }

  it('signing a lease puts an order on the counter the same day', () => {
    const save = saveWith({
      day: 3,
      purse: 500,
      shops: { 'priya-bakery': false },
      beats: ['agnes-first', 'priya-opens'],
    });
    const s = clearDialogue(
      reducer({ ...initialState(save), phase: 'morning' }, { type: 'LEASE_SHOP', shopId: 'priya-bakery' })
    );
    expect(s.save.shops['priya-bakery']).toBe(true);
    expect(orderFor(s.save, 'priya-bakery', 3)).not.toBeNull();
  });

  it('opening the station ensures orders for a migrated run', () => {
    const save = saveWith({ day: 9, shops: { 'bert-bookstall': true }, zones: ['platform', 'goods-yard'] });
    const s = clearDialogue(
      reducer({ ...initialState(save), phase: 'morning' }, { type: 'START', zone: 'goods-yard' })
    );
    expect(orderFor(s.save, 'bert-bookstall', 9)).not.toBeNull();
  });
});

describe('save migration', () => {
  it('brings a v3 save forward with no orders, then keepers start asking', () => {
    const v3 = { ...newGame(7), version: 3, shops: { 'priya-bakery': true } } as Save;
    delete (v3 as Partial<Save>).orders;
    const migrated = migrateSave(v3);
    expect(migrated?.version).toBe(SAVE_VERSION);
    expect(migrated?.orders).toEqual({});
    const asking = ensureOrders(migrated!, 6);
    expect(orderFor(asking, 'priya-bakery', 6)).not.toBeNull();
  });

  it('refuses a future-version save', () => {
    expect(migrateSave({ ...newGame(7), version: SAVE_VERSION + 1 })).toBeNull();
  });
});
