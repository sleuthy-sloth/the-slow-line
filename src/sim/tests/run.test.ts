import { describe, expect, it } from 'vitest';
import { initialState, reducer, type GameState } from '../reducer';
import { newGame } from '../save';
import { STOCK, STOCK_BY_ID } from '../content/stock';
import { RULES } from '../rules';
import { ZONE_BY_ID } from '../content/zones';
import { SHOPS } from '../content/shops';

/** Dismiss any dialogue the story has queued. */
function clearDialogue(s: GameState): GameState {
  let guard = 0;
  while (s.dialogue && guard++ < 200) s = reducer(s, { type: 'ADVANCE_DIALOGUE' });
  return s;
}

/**
 * The fourteen-day trial driven through the reducer with a simple, sane policy:
 * buy two of everything affordable each morning, open the best-unlocked zone,
 * work every passenger to a decision, then close up.
 */
function playThrough(seed: number): { final: GameState; days: number[] } {
  let s: GameState = initialState(newGame(seed));
  s = clearDialogue(s);
  const days: number[] = [];

  for (let guard = 0; guard < 4000; guard++) {
    if (s.phase === 'finale') break;

    if (s.phase === 'title' || s.phase === 'morning') {
      // Morning shopping the way the tutorial teaches: boxes from the
      // classifieds, straight onto the shelves via BUY_BOX.
      for (const item of STOCK) {
        const price = item.buy * 3;
        if (s.save.purse > price * 2) {
          s = reducer(s, { type: 'BUY_BOX', itemId: item.id, qty: 3, price });
        }
      }
      // Sign a lease when one is offered and the tin can bear it.
      for (const shop of SHOPS) {
        if (
          s.save.day >= shop.unlockDay &&
          s.save.shops[shop.id] === false &&
          s.save.purse > shop.lease + 20
        ) {
          s = reducer(s, { type: 'LEASE_SHOP', shopId: shop.id });
          s = clearDialogue(s);
        }
      }
      // Open the richest zone unlocked so far.
      const unlocked = s.save.zones.slice().sort((a, b) => ZONE_BY_ID[b].unlockDay - ZONE_BY_ID[a].unlockDay);
      s = reducer(s, { type: 'START', zone: unlocked[0] ?? 'platform' });
      s = clearDialogue(s);
      continue;
    }

    if (s.phase === 'zone') {
      const day = s.save.saves;
      if (!day) {
        s = reducer(s, { type: 'SET_PHASE', phase: 'morning' });
        continue;
      }
      // Trains keep coming until they stop.
      if (!day.passengers.some((p) => p.state === 'browsing' || p.state === 'enquiring') && day.trainIndex < day.trains) {
        s = reducer(s, { type: 'TRAIN' });
        continue;
      }
      // Work the queue. Each browse either sells, raises an enquiry or sends
      // them off; keep going until every passenger has decided.
      const pending = day.passengers.filter((p) => p.state === 'browsing' || p.state === 'enquiring');
      if (pending.length > 0) {
        const p = pending[0];
        if (p.state === 'browsing') {
          s = reducer(s, { type: 'BROWSE', passengerId: p.id });
        } else {
          // Recommend the first thing on our shelves of the right trade.
          const shelfId = Object.keys(s.save.shelves).find(
            (id) => (s.save.shelves[id] ?? 0) > 0 && STOCK_BY_ID[id]?.trade === p.trade
          );
          if (shelfId) {
            s = reducer(s, { type: 'RECOMMEND', passengerId: p.id, itemId: shelfId });
          } else {
            s = reducer(s, { type: 'CLOSE_ENQUIRY' });
            s = reducer(s, { type: 'LEAVE', passengerId: p.id });
          }
        }
        continue;
      }
      // Everyone has decided: close up.
      s = reducer(s, { type: 'CLOSE_UP' });
      s = clearDialogue(s);
      days.push(s.summary?.net ?? 0);
      continue;
    }

    if (s.phase === 'evening') {
      s = reducer(s, { type: 'NEXT_DAY' });
      s = clearDialogue(s);
      continue;
    }
  }

  return { final: s, days };
}

describe('a whole run', () => {
  it('reaches the verdict without crashing', () => {
    const { final } = playThrough(20260101);
    expect(final.phase).toBe('finale');
    expect(final.save.ending).toBe(true);
    expect(final.save.endingKind).toBe('verdict');
    expect(final.save.day).toBe(15);
  });

  it('keeps the purse a finite number throughout', () => {
    const { final } = playThrough(99);
    expect(Number.isFinite(final.save.purse)).toBe(true);
    expect(final.save.purse).toBeGreaterThan(-200);
  });

  it('earns stamps and postcards along the way', () => {
    const { final } = playThrough(7);
    expect(final.save.stamps.length).toBeGreaterThanOrEqual(2);
    expect(final.save.postcards.length).toBeGreaterThanOrEqual(1);
  });

  it('unlocks the waiting room and the goods yard', () => {
    const { final } = playThrough(4242);
    expect(final.save.zones).toContain('waiting-room');
    expect(final.save.zones).toContain('goods-yard');
  });

  it('never takes more than the trial length to reach the verdict', () => {
    const { final } = playThrough(5);
    expect(final.save.day).toBeLessThanOrEqual(RULES.trialDays + 1);
  });
});