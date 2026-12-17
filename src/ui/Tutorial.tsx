import { useEffect, useState } from 'react';
import type { GameState } from '../sim/reducer';
import type { Trade } from '../sim/types';
import { CHARACTER_BY_ID } from '../sim/content/characters';
import { STOCK_BY_ID } from '../sim/content/stock';
import { TRADE_META } from '../sim/content/trades';
import { WEATHER } from '../sim/content/weather';
import { ZONE_BY_ID } from '../sim/content/zones';
import { listingsForDay } from '../sim/classifieds';
import { weatherForDay } from '../sim/day';
import { wantsAsPhrase } from '../sim/match';
import { shelfCount, shelfItems, sellChance } from '../sim/rules';
import { hasLendingShelf } from '../sim/lending';
import { PortraitMedallion } from './icons';

/**
 * The first day, taught by Agnes, one action at a time.
 *
 * Presentation only: the current step is derived from game state, so
 * doing the thing early simply moves the lesson on, and a mid-day
 * reload resumes wherever the player actually is. Dismissed
 * read-and-nod steps and the skip flag live in localStorage.
 * Returning players (day 2+, or a finished/skipped tutorial) never
 * see it. Nothing here blocks input — the prompt is click-through,
 * every read-and-nod step can be waved away, and "I know the ropes"
 * ends the whole thing. The sim guarantees the first browse sells
 * and the next untouched passenger asks a matched enquiry, so
 * following Agnes's words always teaches both halves of selling.
 */

const KEY = 'the-slow-line/tutorial/v2';
const OLD_KEY = 'the-slow-line/tutorial/v1';

export interface TutorialFlags {
  skipped: boolean;
  done: boolean;
  dismissed: string[];
}

const BLANK: TutorialFlags = { skipped: false, done: false, dismissed: [] };

function loadFlags(): TutorialFlags {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...BLANK, ...JSON.parse(raw) };
    // The old tutorial's dismissed steps do not carry over — Agnes
    // has more to say now — but a skip or a finish still counts.
    const old = localStorage.getItem(OLD_KEY);
    if (old) {
      const parsed = JSON.parse(old);
      return { skipped: !!parsed.skipped, done: !!parsed.done, dismissed: [] };
    }
  } catch {
    /* storage unavailable: the tutorial simply re-derives each load */
  }
  return { ...BLANK };
}

function saveFlags(flags: TutorialFlags) {
  try {
    localStorage.setItem(KEY, JSON.stringify(flags));
  } catch {
    /* never break play over a flag */
  }
}

/** Called from the title screen's "I know the ropes". */
export function skipTutorial() {
  saveFlags({ ...loadFlags(), skipped: true });
}

/** Replay the tutorial: Agnes teaches the first day again from scratch. */
export function resetTutorial() {
  try {
    localStorage.removeItem(OLD_KEY);
  } catch {
    /* ignore */
  }
  saveFlags({ ...BLANK });
}

export type TutorialStepId =
  | 'notice'
  | 'buy'
  | 'open'
  | 'call-train'
  | 'coats'
  | 'browse'
  | 'sale'
  | 'enquiry-wait'
  | 'enquiry'
  | 'recommend'
  | 'after-recommend'
  | 'served'
  | 'browse-more'
  | 'next-train'
  | 'close'
  | 'ledger';

export interface TutorialStep {
  id: TutorialStepId;
  text: string;
  /** Label for the wave-it-away button, when the step is read-and-nod. */
  dismiss?: string;
}

const COAT: Record<Trade, string> = {
  reading: 'purple',
  refreshment: 'green',
  comfort: 'terracotta',
  souvenir: 'blue',
};

const WANTS: Record<Trade, string> = {
  reading: 'something to read',
  refreshment: 'feeding',
  comfort: 'warming',
  souvenir: 'a keepsake',
};

function weatherWhy(weather: keyof typeof WEATHER): string {
  switch (weather) {
    case 'drizzle':
      return 'drizzle makes hot drinks look clever, so refreshment sells kindly';
    case 'wind':
      return 'wind sends people looking for comfort and shelter';
    case 'frost':
      return 'frost makes a hot drink an easy kindness';
    case 'snow':
      return 'snow sends the whole parish looking for somewhere warm';
    case 'clear':
      return 'a clear day lifts every trade a little';
    default:
      return 'grey weather favours comfort — somewhere warm to sit';
  }
}

export function currentTutorialStep(
  state: GameState,
  flags: TutorialFlags
): TutorialStep | null {
  const save = state.save;
  if (flags.skipped || flags.done || save.tutorialDone) return null;
  if (save.day > 1 || save.ending) return null;
  if (state.dialogue) return null;

  const seen = (id: TutorialStepId) => flags.dismissed.includes(id);
  const day = save.saves;

  if (state.phase === 'morning') {
    if (state.overlay !== 'none') return null;
    const shelfTotal = Object.values(save.shelves).reduce((a, n) => a + Math.max(0, n), 0);
    // The starter shelf is twelve pieces; anything beyond it was bought.
    const boughtStock = shelfTotal > 12;
    const weather = weatherForDay(save.seed, save.day);
    const tomorrow = weatherForDay(save.seed, save.day + 1);

    if (!seen('notice') && !boughtStock) {
      return {
        id: 'notice',
        text: `Morning, stationmaster. This paper is the day before it happens: weather first, village news, then the classifieds. Today is ${WEATHER[weather].label.toLowerCase()} — ${weatherWhy(weather)}. Tomorrow is ${WEATHER[tomorrow].label.toLowerCase()}. Read that before spending a coin.`,
        dismiss: 'Weather first, then',
      };
    }

    if (!boughtStock && !seen('buy')) {
      const favoured = WEATHER[weather].favours;
      const listings = listingsForDay(save.seed, save.day)
        .map((l) => ({ ...l, item: STOCK_BY_ID[l.itemId] }))
        .filter((l) => l.item);
      const suggested =
        listings.find((l) => l.item.trade === favoured) ??
        [...listings].sort(
          (a, b) => shelfCount(save, a.item.trade) - shelfCount(save, b.item.trade)
        )[0];
      const reason =
        favoured && suggested?.item.trade === favoured
          ? `today's weather favours ${TRADE_META[favoured].label.toLowerCase()}`
          : 'of what is listed, that shelf is the thinnest';
      return {
        id: 'buy',
        text: `Now stock, because coats are orders in disguise: purple reading, green refreshment, terracotta comfort, blue souvenirs — and the classified heads use the same colours. Buy the “${suggested?.item.name ?? 'first'}” box${suggested ? ` (${suggested.qty} for ${suggested.price})` : ''}; ${reason}. It goes straight onto the shelves. You already have a starter shelf in every colour, so one box is plenty today.`,
        dismiss: 'Starter shelves will do',
      };
    }

    return {
      id: 'open',
      text: `${boughtStock ? 'Good — that is on the shelves already, no cupboard trip.' : 'Starter shelves it is; watch what sells.'} Where we open chooses the crowd and the fee. The platform: no fee, four trains, everyone passes. The waiting room: fee 2, three trains, a comfort crowd round the stove. Open the platform today and learn where everyone can see you.`,
    };
  }

  if (state.phase === 'evening') {
    if (seen('ledger')) return null;
    const s = state.summary;
    const takings = s?.takings ?? 0;
    const fee = s?.fee ?? 0;
    const upkeep = s?.upkeep ?? 0;
    const rent = s?.rent ?? 0;
    const net = s?.net ?? takings - fee - upkeep - rent;
    const opening =
      takings > 0
        ? 'There. Money in the tin, and nobody walked to the next town.'
        : 'There. Nobody walked to the next town. The money will follow the kindness.';
    return {
      id: 'ledger',
      text: `${opening} The ledger, plainly: ${takings} taken, ${fee} zone fee, ${upkeep} upkeep, ${rent} rent — ${net >= 0 ? `${net} ahead` : `${Math.abs(net)} behind`} today, ${save.purse} in the tin. Thirteen days left: restores to mend, Priya's bakery and Bert's bookstall waiting on leases, stamps to earn, a village lane to light. Tomorrow: Notice, buy, open, sell. Same dance, better stocked.`,
      dismiss: 'To bed, then',
    };
  }

  if (state.phase !== 'zone' || !day) return null;

  const zone = ZONE_BY_ID[day.zone];
  const takings = day.takings.reduce((a, t) => a + t.amount, 0);
  const sold = takings > 0;
  const enquiriesRaised = day.enquiriesRaised ?? 0;
  const recommendationsMade = day.recommendationsMade ?? 0;
  const active = day.passengers.filter(
    (p) => p.state === 'browsing' || p.state === 'enquiring' || p.state === 'served'
  );
  const browsing = active.filter((p) => p.state === 'browsing');
  const enquiring = active.find((p) => p.state === 'enquiring');
  const served = active.filter((p) => p.state === 'served');
  const browsedYet =
    sold ||
    enquiriesRaised > 0 ||
    recommendationsMade > 0 ||
    day.passengers.some(
      (p) => p.purchases > 0 || p.stack.length > 0 || p.state !== 'browsing'
    );

  // The enquiry sheet is open: teach the recommendation itself.
  if (state.enquiryFor) {
    if (seen('recommend')) return null;
    const p = day.passengers.find((x) => x.id === state.enquiryFor);
    if (!p?.enquiry) return null;
    const wants = p.enquiry.wants;
    const best = shelfItems(save, p.trade)
      .map(({ item }) => ({
        item,
        met: wants.filter((w) => item.tags.includes(w.tag)).length,
      }))
      .sort((a, b) => b.met - a.met)[0];
    const lend =
      p.trade === 'reading' && hasLendingShelf(save)
        ? ' The lending shelf is there too — free, and it comes back with a note.'
        : '';
    return {
      id: 'recommend',
      text: `Read her words first: ${wantsAsPhrase(p.enquiry)}. Each item says how many of those ${wants.length} wants it answers. ${best ? `The ${best.item.name} answers ${best.met} — tap it, check the ticks and the verdict, then “That’s the one.”` : 'Nothing in her colour is shelved; another trade is kinder than nothing.'} Highest wants in her colour usually wins. No wrong answers here, only better ones; nobody leaves cross.${lend}`,
    };
  }
  if (state.overlay !== 'none') return null;

  // What just happened, while it is still warm.
  if (recommendationsMade > 0 && !seen('after-recommend')) {
    const glimmer = Math.max(0, ...Object.values(day.glimmer));
    const lent = save.loansMade > 0 && !sold;
    const text = lent
      ? 'Book lent, no coin — and kindness still glimmers: the reading shelf will sell a little likelier for the rest of today. It comes back in a few days, sometimes with a note inside.'
      : glimmer >= 0.12
        ? 'Just the ticket, indeed. Coin in the tin, and word travels: that trade’s find chance is up twelve points for the rest of today. That lift is the glimmer — kind matches make the next sale likelier.'
        : glimmer >= 0.05
          ? 'That’ll do nicely, and it did. Coin in the tin, and the match glimmers: that trade’s find chance is up five points for the rest of today. Closer matches lift it further.'
          : 'No sale there, and nobody cross — that is the rule of the house. The match was too far from her words; next time chase the highest wants in her colour. The platform is still full of chances.';
    return { id: 'after-recommend', text, dismiss: 'Understood' };
  }

  if (sold && enquiriesRaised === 0 && recommendationsMade === 0 && !seen('sale')) {
    const lastItem = [...day.passengers]
      .reverse()
      .flatMap((p) => [...p.stack].reverse())
      .find((name) => !name.startsWith('borrowed '));
    return {
      id: 'sale',
      text: `There — that is selling. ${lastItem ? `${lastItem} off the shelf, ` : ''}${takings} in the tin so far, top right. Shelf counts drop as you sell, so a colour can run thin. Tap a different passenger next: one of them will ask properly, and that is where you earn your keep.`,
      dismiss: 'Who’s next?',
    };
  }

  if (enquiring?.enquiry) {
    return {
      id: 'enquiry',
      text: `Words in the bubble, see? She wants ${wantsAsPhrase(enquiring.enquiry)}. Tap the bubble and listen properly before reaching for a shelf.`,
    };
  }

  if (day.trainIndex === 0) {
    return {
      id: 'call-train',
      text: `Empty ${day.zone === 'waiting-room' ? 'waiting room' : 'platform'}, and it stays that way until you call. No clock, no rush — trains come when you ask. Call the first when you are ready; ${zone.trains} today. Passengers step down in coloured coats.`,
    };
  }

  if (browsing.length > 0) {
    const first = browsing[0];
    if (!browsedYet && !seen('coats')) {
      const count = shelfCount(save, first.trade);
      const chance = Math.round(sellChance(save, day, first.trade) * 100);
      return {
        id: 'coats',
        text: `Here they come. Read coats first: purple reading, green refreshment, terracotta comfort, blue souvenir. That ${COAT[first.trade]} one wants ${WANTS[first.trade]}. The ribbons are your shelves — ${count} ${TRADE_META[first.trade].label.toLowerCase()} shelved, and “${chance}% find” is roughly her chance of buying when she browses. Fuller shelves, steadier sales.`,
        dismiss: 'Mind the coats',
      };
    }
    if (!browsedYet) {
      return {
        id: 'browse',
        text: `Tap the ${COAT[first.trade]} bubble. That sets her browsing the ${TRADE_META[first.trade].label.toLowerCase()} shelf. If something catches her eye, the coin goes straight in the tin. Dots mean she is deciding, not asking yet.`,
      };
    }
    if (!sold && recommendationsMade === 0 && enquiriesRaised === 0) {
      return {
        id: 'browse',
        text: 'Nothing caught that eye — that is the find chance doing its sums. Fuller shelves sell steadier. Tap another passenger; sooner or later one asks properly, and then you choose for them.',
      };
    }
    if (sold && recommendationsMade === 0) {
      const untouched = browsing.some((p) => p.purchases === 0 && p.stack.length === 0);
      return {
        id: 'enquiry-wait',
        text: untouched
          ? 'Tap a different passenger now. Dots mean browsing; words in the bubble mean they want help choosing. That conversation — listening, then matching — is the heart of the business.'
          : 'Tap her again if you like. When another passenger comes, watch for words in the bubble: that is someone asking you to choose, and it is the heart of the business.',
      };
    }
    if (served.length > 0 && !seen('served')) {
      return {
        id: 'served',
        text: 'That thank-you bubble means they have bought their fill. Tap it to wave them off and free the platform for the next arrival.',
      };
    }
    if (!seen('browse-more')) {
      return {
        id: 'browse-more',
        text: 'That is the day in miniature: call a train, read the coats, tap dots to browse, words to recommend, wave off the thank-yous. Work the rest of the platform, and keep an eye on the ribbons so no colour empties.',
        dismiss: 'The day in miniature',
      };
    }
    return null;
  }

  if (served.length > 0) {
    return {
      id: 'served',
      text: 'That thank-you bubble means they have bought their fill. Tap it to wave them off and free the platform for the next arrival.',
    };
  }

  if (active.length === 0) {
    if (day.trainIndex < day.trains) {
      // Teach the call once; after that the hint bar carries it,
      // unless the enquiry lesson is still outstanding.
      if (day.trainIndex > 1 && recommendationsMade > 0) return null;
      const left = day.trains - day.trainIndex;
      return {
        id: 'next-train',
        text: `Platform empty, ${left} train${left === 1 ? '' : 's'} left. Call the next when you are ready — no timer, ever. Unsold stock stays shelved; if a colour ran thin, remember it for tomorrow’s classifieds.`,
      };
    }
    return {
      id: 'close',
      text: 'Last train gone. Close up and count the tin. Unsold stock stays shelved for tomorrow; the ledger will show whether kindness paid.',
    };
  }

  return null;
}

export function Tutorial({ state }: { state: GameState }) {
  const [flags, setFlags] = useState<TutorialFlags>(loadFlags);
  const step = currentTutorialStep(state, flags);

  // On a phone the classifieds start below the fold; bring them to her.
  useEffect(() => {
    if (step?.id !== 'buy') return;
    const t = setTimeout(() => {
      document.querySelector('.classifieds')?.scrollIntoView({
        block: 'start',
        behavior: document.body.dataset.motion === 'reduce' ? 'auto' : 'smooth',
      });
    }, 450);
    return () => clearTimeout(t);
  }, [step?.id]);

  // The highlight pulse is pure CSS, keyed off the step on <body>.
  useEffect(() => {
    if (step) document.body.dataset.tutorial = step.id;
    else delete document.body.dataset.tutorial;
    return () => {
      delete document.body.dataset.tutorial;
    };
  }, [step?.id]);

  if (!step) return null;

  const agnes = CHARACTER_BY_ID.agnes;

  const dismiss = () => {
    const next: TutorialFlags =
      step.id === 'ledger'
        ? { ...flags, done: true }
        : { ...flags, dismissed: [...flags.dismissed, step.id] };
    saveFlags(next);
    setFlags(next);
  };

  const skipAll = () => {
    const next = { ...flags, skipped: true };
    saveFlags(next);
    setFlags(next);
  };

  return (
    <div className={`tutorial-prompt tutorial-${step.id}`} role="note" aria-live="polite">
      <div className="tutorial-portrait">
        <PortraitMedallion characterId={agnes.id} colors={agnes.colors} silhouette={agnes.silhouette} size={46} />
        <span>Agnes</span>
      </div>
      <p className="tutorial-text">{step.text}</p>
      <div className="tutorial-actions">
        {step.dismiss && (
          <button className="btn btn-brass btn-sm" onClick={dismiss}>
            {step.dismiss}
          </button>
        )}
        <button className="tutorial-skip" onClick={skipAll}>
          I know the ropes
        </button>
      </div>
    </div>
  );
}

/** Is a tutorial prompt on screen right now? (Patience pauses for it.) */
export function tutorialShowing(state: GameState): boolean {
  return currentTutorialStep(state, loadFlags()) !== null;
}
