import type { Weather } from '../sim/types';
import platformWorn from '../assets/platform-worn';
import platformRestored from '../assets/platform-restored';
import waitingRoom from '../assets/waiting-room';
import goodsYard from '../assets/goods-yard';

/**
 * The painted scene layer. Each zone is a hand-painted background in the
 * 1600×900 design space; the interactive layer (passengers, bubbles, train,
 * chrome) lives over it. The platform crossfades from worn to restored as
 * the station comes back — see restoreFraction in ZoneScreen.
 */

export type PaintedZone = 'platform' | 'waiting-room' | 'goods-yard';

/** Deterministic drizzle streaks, stable across renders. */
const DRIZZLE = Array.from({ length: 110 }, (_, i) => {
  const x = (i * 149 + 37) % 1600;
  const y = (i * 211 + 53) % 900;
  const len = 14 + ((i * 29) % 16);
  return { x, y, len, o: 0.12 + ((i * 13) % 10) / 55, d: (i % 9) * 0.14 };
});

/** Wind-blown leaves, for the ridge weather. */
const LEAVES = Array.from({ length: 26 }, (_, i) => ({
  x: (i * 173 + 61) % 1600,
  y: 180 + ((i * 197) % 560),
  r: 2.4 + ((i * 7) % 4),
  d: (i % 11) * 0.35,
  fill: ['#C9A45B', '#A8B86B', '#C98A5B'][i % 3],
}));

function WeatherLayer({ weather, interior }: { weather: Weather; interior?: boolean }) {
  if (interior) {
    // Indoors the weather is a mood at the window, not weather on the rug:
    // a cool wash for drizzle/overcast, warmth kept for clear days.
    if (weather === 'drizzle')
      return <rect width="1600" height="900" fill="#7E97A8" opacity="0.13" pointerEvents="none" />;
    if (weather === 'overcast')
      return <rect width="1600" height="900" fill="#8A9AA6" opacity="0.08" pointerEvents="none" />;
    return null;
  }
  return (
    <g pointerEvents="none">
      {weather === 'overcast' && (
        <rect width="1600" height="900" fill="#93A7B4" opacity="0.16" />
      )}
      {weather === 'drizzle' && (
        <>
          <rect width="1600" height="900" fill="#7E97A8" opacity="0.22" />
          <g stroke="#EAF2F4" strokeWidth="1.6" strokeLinecap="round">
            {DRIZZLE.map((s, i) => (
              <line
                key={i}
                x1={s.x}
                y1={s.y}
                x2={s.x - 3}
                y2={s.y + s.len}
                opacity={s.o}
                className="anim-drizzle"
                style={{ animationDelay: `${s.d}s` }}
              />
            ))}
          </g>
        </>
      )}
      {weather === 'wind' && (
        <g>
          {LEAVES.map((l, i) => (
            <ellipse
              key={i}
              cx={l.x}
              cy={l.y}
              rx={l.r + 1.6}
              ry={l.r}
              fill={l.fill}
              opacity="0.75"
              className="anim-leaf"
              style={{ animationDelay: `${l.d}s` }}
            />
          ))}
        </g>
      )}
      {weather === 'frost' && (
        <>
          <rect width="1600" height="900" fill="#DCE9EE" opacity="0.20" />
          <rect width="1600" height="900" fill="url(#vignette)" opacity="0.7" />
        </>
      )}
      {weather === 'clear' && (
        <rect width="1600" height="900" fill="url(#warmWash)" opacity="0.35" />
      )}
    </g>
  );
}

export function PaintedBackdrop({
  zone,
  weather,
  restoreFraction = 0,
  bookstallOpen = false,
  bakeryOpen = false,
  stoveLit = false,
}: {
  zone: PaintedZone;
  weather: Weather;
  /** 0 = worn halt, 1 = fully restored painting. Platform only. */
  restoreFraction?: number;
  bookstallOpen?: boolean;
  bakeryOpen?: boolean;
  stoveLit?: boolean;
}) {
  const base =
    zone === 'platform' ? platformWorn : zone === 'waiting-room' ? waitingRoom : goodsYard;
  return (
    <g>
      <image href={base} x="0" y="0" width="1600" height="900" preserveAspectRatio="none" />
      {zone === 'platform' && (
        <image
          href={platformRestored}
          x="0"
          y="0"
          width="1600"
          height="900"
          preserveAspectRatio="none"
          opacity={restoreFraction}
          style={{ transition: 'opacity 2.4s ease' }}
        />
      )}

      {/* Lease and stove warmth: light pooling where life has come back. */}
      {zone === 'goods-yard' && bookstallOpen && (
        <ellipse cx="975" cy="565" rx="215" ry="165" fill="url(#glowGold)" opacity="0.5" pointerEvents="none" />
      )}
      {zone === 'waiting-room' && stoveLit && (
        <ellipse cx="150" cy="580" rx="175" ry="150" fill="url(#glowGold)" opacity="0.55" pointerEvents="none" className="anim-stove-glow" />
      )}
      {zone === 'waiting-room' && bakeryOpen && (
        <ellipse cx="1225" cy="520" rx="190" ry="145" fill="url(#glowGold)" opacity="0.4" pointerEvents="none" />
      )}

      <WeatherLayer weather={weather} interior={zone === 'waiting-room'} />


      <rect width="1600" height="900" fill="url(#vignette)" pointerEvents="none" />
    </g>
  );
}

/** Title backdrop: the halt as it will be, once somebody loves it again. */
export function TitleBackdrop() {
  return (
    <g>
      <image href={platformRestored} x="0" y="0" width="1600" height="900" preserveAspectRatio="none" />
      <rect width="1600" height="900" fill="url(#warmWash)" opacity="0.3" pointerEvents="none" />
      <rect width="1600" height="900" fill="url(#vignette)" pointerEvents="none" />
    </g>
  );
}
