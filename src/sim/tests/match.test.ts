import { describe, expect, it } from 'vitest';
import { judgeEnquiry, makeEnquiry } from '../match';
import { makeRng } from '../rng';
import { STOCK_BY_ID } from '../content/stock';
import type { Trade } from '../types';

const TRADES: Trade[] = ['reading', 'refreshment', 'comfort', 'souvenir'];

describe('enquiries', () => {
  it('always asks for at least two things, each with words attached', () => {
    const rng = makeRng(7);
    for (const trade of TRADES) {
      for (let i = 0; i < 20; i++) {
        const e = makeEnquiry(rng, trade);
        expect(e.wants.length).toBeGreaterThanOrEqual(2);
        for (const w of e.wants) {
          expect(w.says.length).toBeGreaterThan(4);
        }
      }
    }
  });

  it('keeps its own trade on the enquiry', () => {
    const rng = makeRng(11);
    const e = makeEnquiry(rng, 'comfort');
    expect(e.trade).toBe('comfort');
  });
});

describe('judging a recommendation', () => {
  const rng = makeRng(3);

  it('calls an exact trade and tag match perfect', () => {
    const enquiry = {
      wants: [
        { tag: 'pocket' as const, says: 'pocket-sized' },
        { tag: 'light' as const, says: 'light-hearted' },
      ],
      trade: 'reading' as const,
      bubble: 'Have you…',
    };
    const item = STOCK_BY_ID['beacon-magazine'];
    const result = judgeEnquiry(enquiry, item, rng);
    expect(result.verdict).toBe('perfect');
    expect(result.met.length).toBe(2);
    expect(result.missed.length).toBe(0);
  });

  it('never calls the wrong trade a perfect fit', () => {
    const enquiry = {
      wants: [
        { tag: 'warm' as const, says: 'warm' },
        { tag: 'restful' as const, says: 'restful' },
      ],
      trade: 'comfort' as const,
      bubble: 'Have you…',
    };
    const item = STOCK_BY_ID['the-quiet-hills'];
    const result = judgeEnquiry(enquiry, item, rng);
    expect(result.verdict).not.toBe('perfect');
  });

  it('is a miss when nothing wanted is present', () => {
    const enquiry = {
      wants: [
        { tag: 'commemorative' as const, says: 'a keepsake' },
        { tag: 'gift' as const, says: 'a present' },
      ],
      trade: 'souvenir' as const,
      bubble: 'Have you…',
    };
    const item = STOCK_BY_ID['urn-tea'];
    const result = judgeEnquiry(enquiry, item, rng);
    expect(result.verdict).toBe('miss');
    expect(result.reply.length).toBeGreaterThan(5);
  });

  it('gives every verdict some words', () => {
    const enquiry = makeEnquiry(makeRng(19), 'refreshment');
    for (const id of ['urn-tea', 'honey-bun', 'walking-map']) {
      const r = judgeEnquiry(enquiry, STOCK_BY_ID[id], makeRng(5));
      expect(r.reply.length).toBeGreaterThan(5);
    }
  });
});