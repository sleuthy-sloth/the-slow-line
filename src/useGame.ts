import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { initialState, reducer, type Action, type GameState } from './sim/reducer';
import { loadGame, newGame, saveGame, clearGame } from './sim/save';
import { sound } from './audio/sound';
import { setScene } from './audio/ambience';
import { calendarFor } from './sim/calendar';

/**
 * The one store for the game. Persists the save on every change and plays
 * sound cues for what just happened, by diffing the state. Also keeps
 * the ambience/music scene in step with phase, zone, and weather.
 */
export function useGame() {
  const [initial] = useState(() => {
    const loaded = loadGame();
    return { save: loaded ?? newGame(), hadSave: loaded !== null };
  });
  const [state, dispatch] = useReducer(reducer, undefined, () => initialState(initial.save));

  const prev = useRef<GameState>(state);
  const departTimer = useRef<number | null>(null);

  useEffect(() => {
    // A first visit that never leaves the title is not a saved station.
    if (!initial.hadSave && state.phase === 'title') return;
    saveGame(state.save);
  }, [state.save, state.phase, initial.hadSave]);

  // Ambience scene: where are we, what's the weather, is the stove lit?
  useEffect(() => {
    setScene({
      phase: state.phase,
      zone: state.save.saves?.zone ?? null,
      weather: state.save.saves?.weather ?? null,
      stoveLit: state.save.decor.includes('lit-stove'),
      catPresent: state.save.decor.includes('marmalade-cat'),
      eventId: state.save.saves?.eventId ?? null,
      season: calendarFor(state.save.day).season,
    });
  }, [state.phase, state.save.saves?.zone, state.save.saves?.weather, state.save.saves?.eventId, state.save.decor, state.save.day]);

  useEffect(() => {
    const before = prev.current;
    const now = state;
    prev.current = now;

    if (before === now) return;

    // A story-chain request finished: the stamp thump, for the postcard.
    const doneBefore = Object.values(before.save.requests ?? {}).filter((r) => r.status === 'done').length;
    const doneNow = Object.values(now.save.requests ?? {}).filter((r) => r.status === 'done').length;
    if (doneNow > doneBefore) {
      sound.stamp();
    }
    // A keeper's daily order served: the shop bell and coins from the tin.
    const ordersDone = (s: GameState) =>
      Object.values(s.save.orders ?? {}).filter((o) => o.done).length;
    if (ordersDone(now) > ordersDone(before)) {
      sound.shopBell();
      sound.coin();
    }
    // A book lent, or back with something inside it: a page turned.
    if (
      (now.save.loans?.length ?? 0) !== (before.save.loans?.length ?? 0) ||
      (now.save.loanNotes?.length ?? 0) > (before.save.loanNotes?.length ?? 0)
    ) {
      sound.page();
    }
    // New stamps and postcards.
    if (now.save.stamps.length > before.save.stamps.length) {
      sound.stamp();
    }
    if (now.save.postcards.length > before.save.postcards.length) {
      sound.page();
    }
    // A restore or a lease: decor got added.
    if (now.save.decor.length > before.save.decor.length) {
      sound.restore();
    }
    // Stock bought in the morning classifieds: coins out of the tin.
    if (now.phase === 'morning' && now.save.purse < before.save.purse) {
      sound.coin();
    }
    // An enquiry sheet opened: the shop bell over the door.
    if (!before.enquiryFor && now.enquiryFor) {
      sound.shopBell();
    }
    // A recommendation verdict moved the notice.
    if (now.notice && now.notice !== before.notice && before.enquiryFor && !now.enquiryFor) {
      if (now.notice.includes('the glimmer lifts')) {
        sound.perfect();
        sound.coin();
      } else if (now.save.purse > before.save.purse) {
        sound.partial();
        sound.coin();
      } else {
        sound.miss();
      }
    }
    // A passenger bought by browsing: the purse went up in the zone
    // with no enquiry sheet involved (recommendations coin above).
    if (
      now.phase === 'zone' &&
      !before.enquiryFor &&
      !now.enquiryFor &&
      now.save.purse > before.save.purse
    ) {
      sound.coin();
    }
    // A new arrival ran: train sounds, or the bus on its one arrival.
    if (
      now.save.saves &&
      before.save.saves &&
      now.save.saves.trainIndex > before.save.saves.trainIndex
    ) {
      const wasBus =
        now.save.saves.busTrainIndex !== undefined &&
        now.save.saves.trainIndex - 1 === now.save.saves.busTrainIndex;
      if (wasBus) sound.busArrival();
      else sound.trainArrival();
      if (departTimer.current) window.clearTimeout(departTimer.current);
      departTimer.current = window.setTimeout(
        () => (wasBus ? sound.busDeparture() : sound.trainDeparture()),
        4600
      );
    }
    // Paper: the morning Notice, the evening ledger.
    if (
      (now.phase === 'morning' && before.phase !== 'morning') ||
      (now.phase === 'evening' && before.phase !== 'evening')
    ) {
      sound.page();
    }
    // Overlays: journal/store/workshop pages.
    if (now.overlay !== 'none' && before.overlay === 'none') {
      sound.page();
    }
  }, [state]);

  const send = useCallback((action: Action) => dispatch(action), []);

  const restart = useCallback(() => {
    clearGame();
    window.location.reload();
  }, []);

  return { state, send, restart, hadSave: initial.hadSave };
}
