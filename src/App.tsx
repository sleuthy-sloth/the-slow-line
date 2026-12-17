import { useGame } from './useGame';
import {
  TitleScreen,
  MorningScreen,
  EveningScreen,
  FinaleScreen,
} from './ui/Screens';
import { ZoneScreen } from './ui/ZoneScreen';
import { Tutorial } from './ui/Tutorial';
import {
  BookOverlay,
  DialogueOverlay,
  LeaseOverlay,
  RecommendOverlay,
  StoreOverlay,
  VillageOverlay,
  WorkshopOverlay,
} from './ui/Overlays';

export default function App() {
  const { state, send, restart } = useGame();

  return (
    <div className="app">
      {state.phase === 'title' && (
        <TitleScreen send={send} hasSave={state.save.day > 1 || state.save.purse !== 40} />
      )}
      {state.phase === 'morning' && <MorningScreen state={state} send={send} />}
      {state.phase === 'zone' && <ZoneScreen state={state} send={send} />}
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

      <button
        className="mute"
        aria-label={state.save.muted ? 'Unmute' : 'Mute'}
        onClick={() => send({ type: 'TOGGLE_MUTE' })}
      >
        {state.save.muted ? '🔇' : '🔔'}
      </button>
    </div>
  );
}