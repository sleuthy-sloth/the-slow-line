import { describe, expect, it } from 'vitest';
import { initialState, reducer, type GameState } from '../reducer';
import { migrateSave, newGame, SAVE_VERSION } from '../save';
import type { Save } from '../types';
import { STORY_CHAINS } from '../content/requests';
import { greetingFor, morningRequests, unreadLetters } from '../requests';
import { POSTCARD_BY_ID } from '../content/postcards';
import { pendingBeats } from '../beats';

function saveWith(patch: Partial<Save>): Save {
  return { ...newGame(42), ...patch };
}

function clearDialogue(s: GameState): GameState {
  let guard = 0;
  while (s.dialogue && guard++ < 200) s = reducer(s, { type: 'ADVANCE_DIALOGUE' });
  return s;
}

describe('story chains content', () => {
  it('gives every regular two or three requests with real postcards', () => {
    expect(STORY_CHAINS.map((c) => c.characterId).sort()).toEqual([
      'agnes',
      'bert',
      'nell',
      'priya',
      'tom',
    ]);
    for (const chain of STORY_CHAINS) {
      expect(chain.requests.length).toBeGreaterThanOrEqual(2);
      expect(chain.requests.length).toBeLessThanOrEqual(3);
      for (const req of chain.requests) {
        expect(POSTCARD_BY_ID[req.postcard]).toBeDefined();
        expect(req.letter.length).toBeGreaterThan(40);
        expect(req.villageChange.length).toBeGreaterThan(20);
      }
    }
  });
});

describe('letter offering', () => {
  it('offers Agnes’s first letter on day 2, not before', () => {
    const save = saveWith({ beats: ['agnes-first'] });
    expect(morningRequests(save, 1).events).toHaveLength(0);
    const day2 = morningRequests(save, 2);
    expect(day2.events.map((e) => e.request.id)).toContain('agnes-bench');
    expect(unreadLetters(day2.save)).toBe(1);
  });

  it('keeps Priya and Bert waiting until their leases are signed', () => {
    const save = saveWith({
      beats: ['agnes-first', 'waiting-room-first-sale', 'tom-crates', 'priya-opens', 'bert-asks'],
      shops: {},
    });
    const ids = morningRequests(save, 10).events.map((e) => e.request.id);
    expect(ids).not.toContain('priya-shelf');
    expect(ids).not.toContain('bert-shelves');

    const leased = saveWith({
      beats: save.beats,
      shops: { 'priya-bakery': true, 'bert-bookstall': true },
    });
    const leasedIds = morningRequests(leased, 10).events.map((e) => e.request.id);
    expect(leasedIds).toContain('priya-shelf');
    expect(leasedIds).toContain('bert-shelves');
  });

  it('offers the next letter only after the previous is done, a day later', () => {
    let save = saveWith({ beats: ['agnes-first'] });
    save = morningRequests(save, 2).save;
    // Bench already restored before the letter: settles the same morning.
    save = { ...save, decor: ['bench-restored'] };
    save = morningRequests(save, 3).save;
    expect(save.requests['agnes-bench'].status).toBe('done');
    // No new letter the same morning it was finished...
    expect(save.requests['agnes-comfort']).toBeUndefined();
    // ...but the next morning brings it.
    save = morningRequests(save, 4).save;
    expect(save.requests['agnes-comfort']?.status).toBe('open');
  });
});

describe('request conditions', () => {
  it('counts shelving only while the letter is open', () => {
    let s: GameState = initialState(
      saveWith({
        beats: ['agnes-first'],
        day: 4,
        store: { 'borrowed-blanket': 3, 'warm-bench': 1 },
        shelves: {},
        requests: {
          'agnes-bench': { status: 'done', progress: 0, offeredDay: 2, doneDay: 3, read: true },
          'agnes-comfort': { status: 'open', progress: 0, offeredDay: 4, read: true },
        },
      })
    );
    s = reducer(s, { type: 'SHELVE', itemId: 'borrowed-blanket', qty: 2 });
    expect(s.save.requests['agnes-comfort'].status).toBe('open');
    expect(s.save.requests['agnes-comfort'].progress).toBe(2);
    s = reducer(s, { type: 'SHELVE', itemId: 'warm-bench', qty: 1 });
    expect(s.save.requests['agnes-comfort'].status).toBe('done');
    expect(s.save.postcards).toContain('agnes-blankets');
    expect(s.save.villageChanges.length).toBe(1);
    expect(s.notice).toContain('Agnes');
  });

  it('completes a restore request when the decor is bought', () => {
    let s: GameState = initialState(
      saveWith({
        beats: ['agnes-first'],
        day: 2,
        purse: 100,
        requests: {
          'agnes-bench': { status: 'open', progress: 0, offeredDay: 2, read: false },
        },
      })
    );
    s = reducer(s, { type: 'BUY_DECOR', decorId: 'bench-restored' });
    expect(s.save.requests['agnes-bench'].status).toBe('done');
    expect(s.save.postcards).toContain('agnes-bench');
  });

  it('needs the saved item still on the shelf', () => {
    let s: GameState = initialState(
      saveWith({
        day: 9,
        shops: { 'bert-bookstall': true },
        store: { 'slow-freight': 1 },
        shelves: {},
        requests: {
          'bert-shelves': { status: 'done', progress: 5, offeredDay: 9, doneDay: 9, read: true },
          'bert-slow-freight': { status: 'open', progress: 0, offeredDay: 10, read: true },
        },
      })
    );
    s = reducer(s, { type: 'SHELVE', itemId: 'slow-freight', qty: 1 });
    expect(s.save.requests['bert-slow-freight'].status).toBe('done');
    expect(s.save.postcards).toContain('bert-slow-freight');
  });

  it('marks letters read', () => {
    let s: GameState = initialState(
      saveWith({
        requests: {
          'agnes-bench': { status: 'open', progress: 0, offeredDay: 2, read: false },
        },
      })
    );
    expect(unreadLetters(s.save)).toBe(1);
    s = reducer(s, { type: 'MARK_LETTERS_READ' });
    expect(unreadLetters(s.save)).toBe(0);
  });
});

describe('halfway greetings', () => {
  it('mentions the chain when part done and part asked', () => {
    const save = saveWith({
      requests: {
        'agnes-bench': { status: 'done', progress: 0, offeredDay: 2, doneDay: 2, read: true },
        'agnes-comfort': { status: 'open', progress: 1, offeredDay: 3, read: true },
      },
    });
    expect(greetingFor(save, 'agnes')).toContain('bench is a start');
  });
});

describe('Bert’s introduction beat', () => {
  it('is due on day 8 and unlocks his bookstall offer', () => {
    const save = saveWith({ day: 8, beats: ['agnes-first'] });
    const due = pendingBeats(save, 8).map((b) => b.id);
    expect(due).toContain('bert-asks');
    expect(pendingBeats(save, 7).map((b) => b.id)).not.toContain('bert-asks');
  });

  it('fires through the reducer on the day 8 morning and meets Bert', () => {
    let s: GameState = initialState(
      saveWith({ day: 7, beats: ['agnes-first'], saves: null })
    );
    s = { ...s, phase: 'evening' };
    s = reducer(s, { type: 'NEXT_DAY' });
    expect(s.save.day).toBe(8);
    expect(s.save.beats).toContain('bert-asks');
    expect(s.save.met).toContain('bert');
    expect(s.save.postcards).toContain('bert-nerve');
    expect(s.dialogue?.lines[0].who).toBe('Bert');
    s = clearDialogue(s);
    expect(s.dialogue).toBeNull();
  });
});

describe('save migration', () => {
  it('brings a v1 save forward with empty chains', () => {
    const v1 = { ...newGame(7), version: 1 } as Save;
    delete (v1 as Partial<Save>).requests;
    delete (v1 as Partial<Save>).villageChanges;
    const migrated = migrateSave(v1);
    expect(migrated?.version).toBe(SAVE_VERSION);
    expect(migrated?.requests).toEqual({});
    expect(migrated?.villageChanges).toEqual([]);
    expect(migrated?.purse).toBe(v1.purse);
  });

  it('refuses a save from the future', () => {
    expect(migrateSave({ ...newGame(7), version: SAVE_VERSION + 1 })).toBeNull();
  });
});
