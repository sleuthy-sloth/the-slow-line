import { useCallback, useEffect, useReducer, useRef } from 'react';
import { initialState, reducer, type Action, type GameState } from './sim/reducer';
import { loadGame, newGame, saveGame, clearGame } from './sim/save';
import { setMuted, sound } from './audio/sound';

/**
 * The one store for the game. Persists the save on every change and plays a
 * small sound cue for what just happened, by diffing the state.
 */
export function useGame() {
  const [state, dispatch] = useReducer(reducer, undefined, () => {
    const loaded = loadGame();
    return initialState(loaded ?? newGame());
  });

  const prev = useRef<GameState>(state);

  useEffect(() => {
    saveGame(state.save);
    setMuted(state.save.muted);
  }, [state.save]);

  useEffect(() => {
    const before = prev.current;
    const now = state;
    prev.current = now;

    if (before === now) return;

    // New stamps and postcards.
    if (now.save.stamps.length > before.save.stamps.length) {
      sound.stamp();
    }
    if (now.save.postcards.length > before.save.postcards.length) {
      sound.page();
    }
    // A purchase that went through.
    if (now.save.purse > before.save.purse && now.phase !== 'morning') {
      sound.coin();
    }
    // A restore or a lease: decor got added.
    if (now.save.decor.length > before.save.decor.length) {
      sound.restore();
    }
    // A recommendation verdict moved the notice.
    if (now.notice && now.notice !== before.notice) {
      if (now.notice.includes('(+ inspiration)')) sound.perfect();
      else if (before.enquiryFor && !now.enquiryFor) {
        const sold = now.save.purse > before.save.purse;
        if (sold) sound.bubble();
        else sound.miss();
      }
    }
    // A new train ran.
    if (now.save.saves && before.save.saves && now.save.saves.trainIndex > before.save.saves.trainIndex) {
      sound.bell();
    }
    // A new day's paper.
    if (now.phase === 'morning' && before.phase !== 'morning') {
      sound.page();
    }
  }, [state]);

  const send = useCallback((action: Action) => dispatch(action), []);

  const restart = useCallback(() => {
    clearGame();
    window.location.reload();
  }, []);

  return { state, send, restart };
}