import { useCallback, useEffect, useState } from 'react';
import { useGame } from './useGame';
import {
  TitleScreen,
  MorningScreen,
  EveningScreen,
  FinaleScreen,
} from './ui/Screens';
import { ZoneScreen } from './ui/ZoneScreen';
import { Tutorial, resetTutorial } from './ui/Tutorial';
import { SettingsSheet } from './ui/Settings';
import {
  BookOverlay,
  DialogueOverlay,
  LeaseOverlay,
  RecommendOverlay,
  StoreOverlay,
  VillageOverlay,
  WorkshopOverlay,
} from './ui/Overlays';
import {
  applyDisplaySettings,
  loadSettings,
  saveSettings,
  DEFAULT_SETTINGS,
  type Settings,
} from './settings';
import { setMuted, setVolumes } from './audio/engine';
import { clearGame } from './sim/save';

export default function App() {
  const { state, send, restart, hadSave } = useGame();
  const [settingsOpen, setSettingsOpen] = useState(false);
  // Settings live apart from the save. First run inherits the old
  // save's mute choice, so nobody's quiet house gets loud again.
  const [settings, setSettings] = useState<Settings>(
    () => loadSettings() ?? { ...DEFAULT_SETTINGS, muted: state.save.muted }
  );

  const applySettings = useCallback((next: Settings) => {
    setSettings(next);
    saveSettings(next);
    setMuted(next.muted);
    setVolumes({
      master: next.master,
      music: next.music,
      ambience: next.ambience,
      effects: next.effects,
    });
    applyDisplaySettings(next);
  }, []);

  // Apply on mount, and follow the device if motion is set to auto.
  useEffect(() => {
    applySettings(settings);
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => applyDisplaySettings(settings);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const resetSave = useCallback(() => {
    clearGame();
    resetTutorial();
    window.location.reload();
  }, []);

  return (
    <div className="app">
      {state.phase === 'title' && (
        <TitleScreen
          send={send}
          save={state.save}
          hasSave={hadSave}
          onSettings={() => setSettingsOpen(true)}
        />
      )}
      {state.phase === 'morning' && <MorningScreen state={state} send={send} />}
      {state.phase === 'zone' && <ZoneScreen state={state} send={send} paused={settingsOpen} />}
      {state.phase === 'evening' && <EveningScreen state={state} send={send} />}
      {state.phase === 'finale' && <FinaleScreen state={state} send={send} restart={restart} />}

      {state.overlay === 'store' && <StoreOverlay state={state} send={send} />}
      {state.overlay === 'workshop' && <WorkshopOverlay state={state} send={send} />}
      {state.overlay === 'lease' && <LeaseOverlay state={state} send={send} />}
      {state.overlay === 'village' && <VillageOverlay state={state} send={send} />}
      {state.overlay === 'book' && <BookOverlay state={state} send={send} />}

      {state.enquiryFor && <RecommendOverlay state={state} send={send} />}
      <Tutorial state={state} />
      {state.dialogue && <DialogueOverlay state={state} send={send} />}

      {settingsOpen && (
        <SettingsSheet
          settings={settings}
          onChange={applySettings}
          onClose={() => setSettingsOpen(false)}
          onResetSave={resetSave}
          hasSave={hadSave}
        />
      )}

      {/* Corner buttons step aside whenever a sheet, dialogue or the
          settings are open, so they never sit on readable content. */}
      {(state.phase === 'title' || state.phase === 'zone') &&
        !settingsOpen && state.overlay === 'none' && !state.enquiryFor && !state.dialogue && (
        <div className="corner-buttons">
        {state.phase !== 'title' && (
          <button
            className="corner-btn"
            aria-label="Settings"
            onClick={() => setSettingsOpen(true)}
          >
            ⚙
          </button>
        )}
        <button
          className="corner-btn"
          aria-label={settings.muted ? 'Unmute' : 'Mute'}
          onClick={() => applySettings({ ...settings, muted: !settings.muted })}
        >
          {settings.muted ? '🔇' : '🔔'}
        </button>
        </div>
      )}
    </div>
  );
}
