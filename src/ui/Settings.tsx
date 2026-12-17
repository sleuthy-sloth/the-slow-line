import { useEffect, useRef, useState } from 'react';
import type { MotionSetting, Settings, TextSize } from '../settings';
import { sound } from '../audio/sound';

/**
 * The settings sheet, reachable from the title menu and the in-game
 * gear. Everything applies live and persists apart from the save.
 * Esc closes; focus lands on the sheet when it opens.
 */

function VolumeSlider({
  label,
  hint,
  value,
  onChange,
  preview,
}: {
  label: string;
  hint: string;
  value: number;
  onChange: (v: number) => void;
  preview?: () => void;
}) {
  return (
    <label className="setting-row">
      <span className="setting-label">
        {label}
        <span className="setting-hint">{hint}</span>
      </span>
      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={Math.round(value * 100)}
        aria-label={`${label} volume`}
        onChange={(e) => onChange(Number(e.target.value) / 100)}
        onPointerUp={preview}
        onKeyUp={preview}
      />
      <span className="setting-value">{Math.round(value * 100)}</span>
    </label>
  );
}

function Choice<T extends string>({
  label,
  hint,
  value,
  options,
  onChange,
}: {
  label: string;
  hint: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="setting-row">
      <span className="setting-label">
        {label}
        <span className="setting-hint">{hint}</span>
      </span>
      <div className="setting-choices" role="radiogroup" aria-label={label}>
        {options.map((o) => (
          <button
            key={o.value}
            role="radio"
            aria-checked={value === o.value}
            className={`setting-choice ${value === o.value ? 'on' : ''}`}
            onClick={() => onChange(o.value)}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function SettingsSheet({
  settings,
  onChange,
  onClose,
  onResetSave,
  hasSave,
}: {
  settings: Settings;
  onChange: (next: Settings) => void;
  onClose: () => void;
  onResetSave: () => void;
  hasSave: boolean;
}) {
  const [confirmingReset, setConfirmingReset] = useState(0);
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    sheetRef.current?.querySelector<HTMLElement>('input, button')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !sheetRef.current) return;
      // Keep focus inside the sheet while it is open.
      const focusables = Array.from(
        sheetRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null);
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      // Hand focus back to whatever opened the sheet (the gear, usually).
      previouslyFocused?.focus?.();
    };
  }, [onClose]);

  const set = (patch: Partial<Settings>) => onChange({ ...settings, ...patch });

  return (
    <div className="overlay overlay-settings" onClick={onClose}>
      <div
        className="settings-sheet paper"
        role="dialog"
        aria-modal="true"
        aria-label="Settings"
        ref={sheetRef}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="settings-head">
          <h2>Settings</h2>
          <button className="btn btn-paper btn-sm" onClick={onClose}>
            Done
          </button>
        </div>

        <VolumeSlider
          label="Master"
          hint="Everything, together"
          value={settings.master}
          onChange={(v) => set({ master: v })}
          preview={() => sound.bell()}
        />
        <VolumeSlider
          label="Music"
          hint="The piano, and the fête band"
          value={settings.music}
          onChange={(v) => set({ music: v })}
          preview={() => sound.previewMusic()}
        />
        <VolumeSlider
          label="Ambience"
          hint="Birdsong, weather, the stove"
          value={settings.ambience}
          onChange={(v) => set({ ambience: v })}
          preview={() => sound.previewAmbience()}
        />
        <VolumeSlider
          label="Effects"
          hint="Bells, coins, trains"
          value={settings.effects}
          onChange={(v) => set({ effects: v })}
          preview={() => sound.shopBell()}
        />

        <div className="setting-row">
          <span className="setting-label">
            Sound
            <span className="setting-hint">Silence, if the house is asleep</span>
          </span>
          <button
            className={`setting-choice ${settings.muted ? 'on' : ''}`}
            aria-pressed={settings.muted}
            onClick={() => set({ muted: !settings.muted })}
          >
            {settings.muted ? 'Muted' : 'On'}
          </button>
        </div>

        <Choice<MotionSetting>
          label="Motion"
          hint="Birds, smoke, drifting clouds"
          value={settings.motion}
          options={[
            { value: 'auto', label: 'Follow device' },
            { value: 'reduce', label: 'Hold still' },
            { value: 'full', label: 'Always move' },
          ]}
          onChange={(v) => set({ motion: v })}
        />

        <Choice<TextSize>
          label="Text size"
          hint="Dialogue, letters, Agnes's prompts"
          value={settings.textSize}
          options={[
            { value: 'comfortable', label: 'Comfortable' },
            { value: 'large', label: 'Large' },
          ]}
          onChange={(v) => set({ textSize: v })}
        />

        <div className="settings-danger">
          {confirmingReset === 0 && (
            <button
              className="btn btn-paper btn-sm"
              disabled={!hasSave}
              onClick={() => setConfirmingReset(1)}
            >
              Reset saved game…
            </button>
          )}
          {confirmingReset === 1 && (
            <>
              <p>
                This clears your saved station — the day, the tin, the stamps, the
                letters, all of it — and starts again from the trial. Your settings
                stay as they are.
              </p>
              <div className="settings-confirm-row">
                <button className="btn btn-paper btn-sm" onClick={() => setConfirmingReset(0)}>
                  Keep my station
                </button>
                <button className="btn btn-brass btn-sm" onClick={() => setConfirmingReset(2)}>
                  Yes, clear it
                </button>
              </div>
            </>
          )}
          {confirmingReset === 2 && (
            <>
              <p>Last check: there is no undo, and Agnes will pretend not to know you.</p>
              <div className="settings-confirm-row">
                <button className="btn btn-paper btn-sm" onClick={() => setConfirmingReset(0)}>
                  Keep my station
                </button>
                <button className="btn btn-brass btn-sm" onClick={onResetSave}>
                  Clear it and start over
                </button>
              </div>
            </>
          )}
        </div>

        <p className="settings-about">
          The Slow Line — a quiet game about a shut-down station. Painted scenes,
          synthesized sound, no accounts, no timers. Your station is saved on this
          device.
        </p>
      </div>
    </div>
  );
}
