import { useEffect, useState } from 'react';
import type { GameState } from '../sim/reducer';
import { CHARACTER_BY_ID } from '../sim/content/characters';
import { PortraitMedallion } from './icons';

/**
 * The first day, taught by Agnes.
 *
 * Presentation only: the current step is derived from game state, so doing
 * the thing early simply moves the lesson on, and a mid-day reload resumes
 * wherever the player actually is. Dismissed steps and the skip flag live
 * in localStorage. Returning players (day 2+, or a finished/skipped
 * tutorial) never see it. Nothing here blocks input — every prompt can be
 * waved away, and "I know the ropes" ends the whole thing.
 */

const KEY = 'the-slow-line/tutorial/v1';

interface Flags {
  skipped: boolean;
  done: boolean;
  dismissed: string[];
}

function loadFlags(): Flags {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { skipped: false, done: false, dismissed: [], ...JSON.parse(raw) };
  } catch {
    /* storage unavailable: the tutorial simply re-derives each load */
  }
  return { skipped: false, done: false, dismissed: [] };
}

function saveFlags(flags: Flags) {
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
  saveFlags({ skipped: false, done: false, dismissed: [] });
}

type StepId =
  | 'notice'
  | 'open'
  | 'shelve'
  | 'coats'
  | 'browse'
  | 'enquiry'
  | 'recommend'
  | 'close'
  | 'ledger';

interface Step {
  id: StepId;
  text: string;
  /** Label for the wave-it-away button, when the step is read-and-nod. */
  dismiss?: string;
}

function currentStep(state: GameState, flags: Flags): Step | null {
  const save = state.save;
  if (flags.skipped || flags.done || save.tutorialDone) return null;
  if (save.day > 1 || save.ending) return null;
  if (state.dialogue) return null;

  const seen = (id: StepId) => flags.dismissed.includes(id);
  const day = save.saves;
  // Buying in the morning puts stock straight on the shelves now, so
  // "have they shopped yet?" is a question about the purse and the
  // shelves, not about the cupboard.
  const shelved = Object.values(save.shelves).some((q) => q > 0);
  const bought = shelved || save.purse < 40;

  if (state.phase === 'morning') {
    if (!seen('notice') && !bought) {
      return {
        id: 'notice',
        text: 'Morning, stationmaster. The Notice tells you the weather and who is selling what. The coloured tabs on each card are the four trades — purple reading, green refreshment, terracotta comfort, blue souvenirs. Tap Buy on a card or two; there is forty in the tin and the shelves are thin.',
        dismiss: 'Skip the shopping',
      };
    }
    if (!seen('open')) {
      return {
        id: 'open',
        text: 'Now choose where to open: tap one of the cards under "Where will you open?" at the foot of the Notice. Start on the platform — four trains and no fee. The waiting room is mine and I lend it gladly, but find your feet out here first.',
        dismiss: 'To the platform',
      };
    }
    return null;
  }

  if (state.phase === 'evening') {
    if (seen('ledger')) return null;
    const takings = state.summary?.takings ?? 0;
    const opening =
      takings > 0
        ? 'There. First stamp in the book, money in the tin, and nobody walked to the next town.'
        : 'There. First stamp in the book, and nobody walked to the next town. The money will follow the kindness.';
    return {
      id: 'ledger',
      text: `${opening} This ledger is the day in numbers — takings, upkeep, what is left in the tin. Thirteen days to prove the station: restores to mend, Priya's bakery and Bert's bookstall waiting on leases, stamps to earn. Tomorrow we do it again, better.`,
      dismiss: 'To bed, then',
    };
  }

  if (state.phase !== 'zone' || !day) return null;

  // An enquiry sheet is open: teach the recommendation, kindly.
  if (state.enquiryFor && !seen('recommend')) {
    return {
      id: 'recommend',
      text: 'They are asking properly now. Each thing on the shelf shows how many of their wants it answers — tap one and I will say what I think before you offer it. No wrong answers here, only better ones; nobody leaves cross.',
      dismiss: 'Got it',
    };
  }
  if (state.enquiryFor || state.overlay === 'book' || state.overlay === 'workshop' || state.overlay === 'village' || state.overlay === 'lease') {
    return null;
  }

  const active = day.passengers.filter(
    (p) => p.state === 'browsing' || p.state === 'enquiring'
  );
  const takings = day.takings.reduce((a, t) => a + t.amount, 0);

  // Someone is standing there asking. Say what the tall bubble is.
  if (!seen('enquiry') && !seen('recommend') && active.some((p) => p.state === 'enquiring')) {
    return {
      id: 'enquiry',
      text: 'That tall bubble is somebody asking for something in particular. Tap it and we shall see what they want.',
      dismiss: 'Got it',
    };
  }

  // Anything still in the cupboard earns nothing. This now only comes
// up if the player has taken something off the shelves, which is the
// only way stock lands there.
  if (!seen('shelve') && Object.values(save.store).some((q) => q > 0)) {
    return {
      id: 'shelve',
      text:
        state.overlay === 'store'
          ? 'There it is, in the cupboard, earning nothing. Shelve everything and it can start paying its way.'
          : 'That stock is in the cupboard, where it earns nothing. The station tab, bottom left — shelve everything, then let them browse.',
      dismiss: 'Later',
    };
  }
  if (state.overlay !== 'none') return null;

  if (active.length === 0 && day.trainIndex >= day.trains && !seen('close')) {
    return {
      id: 'close',
      text: 'Last train has gone through. Close up, and we shall count the tin — the green button at the foot of the screen.',
      dismiss: 'Count the tin',
    };
  }

  if (!seen('coats') && takings === 0 && !seen('recommend') && (day.trainIndex === 0 || active.length > 0)) {
    return {
      id: 'coats',
      text: 'Here they come — call them in with the brass button when the platform is empty. Mind the coats: purple wants reading, green wants feeding, terracotta wants warming, blue wants a keepsake. The four ribbons below the painting count what is on your shelves for each.',
      dismiss: 'Mind the coats',
    };
  }

  if (!seen('browse') && takings === 0 && active.some((p) => p.state === 'browsing')) {
    return {
      id: 'browse',
      text: 'Tap a passenger, or the little bubble over their head, and they will have a browse. If the shelves please them they buy — sometimes twice over. A tall bubble means they are asking for something in particular.',
      dismiss: 'Got it',
    };
  }

  return null;
}

export function Tutorial({ state }: { state: GameState }) {
  const [flags, setFlags] = useState<Flags>(loadFlags);
  const step = currentStep(state, flags);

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
    const next: Flags =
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
    <div
      className={`tutorial-prompt tutorial-${step.id}${
        step.id === 'close' || step.id === 'notice' ? ' tutorial-high' : ''
      }`}
      role="note"
      aria-live="polite"
    >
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
