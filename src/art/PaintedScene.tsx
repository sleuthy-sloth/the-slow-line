import type { Weather } from '../sim/types';
import type { Season } from '../sim/calendar';
import platformWorn from '../assets/platform-worn';
import platformRestored from '../assets/platform-restored';
import platformFete from '../assets/platform-fete';
import platformVillageRevived from '../assets/platform-village-revived';
import platformSummer from '../assets/platform-summer';
import platformAutumn from '../assets/platform-autumn';
import platformWinter from '../assets/platform-winter';
import waitingRoom from '../assets/waiting-room';
import goodsYard from '../assets/goods-yard';

/**
 * The painted scene layer. Each zone is a hand-painted background in the
 * 1600×900 design space; the interactive layer (passengers, bubbles, train,
 * chrome) lives over it. The platform crossfades worn → restored as the
 * station's restores come back, then restored → village-revived as
 * stamps are earned (roadmap #6) — see ZoneScreen.
 */

export type PaintedZone = 'platform' | 'waiting-room' | 'goods-yard';

/** Deterministic drizzle streaks, stable across renders. */
const DRIZZLE = Array.from({ length: 110 }, (_, i) => {
  const x = (i * 149 + 37) % 1600;
  const y = (i * 211 + 53) % 900;
  const len = 14 + ((i * 29) % 16);
  return { x, y, len, o: 0.12 + ((i * 13) % 10) / 55, d: (i % 9) * 0.14 };
});

/** Falling snow, slow and sideways a little. */
const SNOW = Array.from({ length: 90 }, (_, i) => ({
  x: (i * 173 + 41) % 1600,
  y: (i * 137 + 29) % 900,
  r: 1.6 + ((i * 7) % 5) * 0.7,
  o: 0.35 + ((i * 11) % 10) / 18,
  d: (i % 12) * 0.7,
}));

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
    if (weather === 'snow' || weather === 'frost')
      // Frost feathering the window corners; the room stays warm.
      return (
        <g pointerEvents="none">
          <rect width="1600" height="900" fill="#B9CFDC" opacity="0.10" />
          <ellipse cx="340" cy="255" rx="105" ry="80" fill="#EAF3F6" opacity="0.16" filter="url(#steamBlur)" />
          <ellipse cx="545" cy="565" rx="90" ry="62" fill="#EAF3F6" opacity="0.13" filter="url(#steamBlur)" />
        </g>
      );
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
      {weather === 'snow' && (
        <>
          <rect width="1600" height="900" fill="#D8E4EC" opacity="0.16" />
          <g fill="#FFFFFF">
            {SNOW.map((f, i) => (
              <circle
                key={i}
                cx={f.x}
                cy={f.y}
                r={f.r}
                opacity={f.o}
                className="anim-snowfall"
                style={{ animationDelay: `${f.d}s` }}
              />
            ))}
          </g>
        </>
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

/* ------------------------------------------------ Ambient life
   The intro-video layer: birds crossing now and then, clouds breathing
   across the painted sky, chimney smoke, lamp flicker, dust motes and
   kettle steam indoors. Transform/opacity only, pointer-events none,
   everything stops under prefers-reduced-motion. */

function Bird({ x, y, s, flapDelay }: { x: number; y: number; s: number; flapDelay: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path
        d="M -13 0 Q -6 -6 0 0 Q 6 -6 13 0"
        fill="none"
        stroke="#3A4652"
        strokeWidth="2.4"
        strokeLinecap="round"
        className="anim-bird-flap"
        style={{ animationDelay: `${flapDelay}s` }}
      />
    </g>
  );
}

/** Two flocks on long cycles: visible for a crossing, then minutes of sky. */
function Birds() {
  return (
    <g pointerEvents="none" opacity="0.8">
      <g className="anim-flock-a">
        <Bird x={0} y={150} s={1} flapDelay={0} />
        <Bird x={-46} y={172} s={0.8} flapDelay={0.22} />
        <Bird x={-88} y={140} s={0.9} flapDelay={0.4} />
        <Bird x={-52} y={196} s={0.65} flapDelay={0.13} />
        <Bird x={-130} y={168} s={0.75} flapDelay={0.31} />
      </g>
      <g className="anim-flock-b">
        <Bird x={0} y={96} s={0.7} flapDelay={0.1} />
        <Bird x={42} y={116} s={0.55} flapDelay={0.3} />
      </g>
    </g>
  );
}

/** Soft translucent cloud shapes drifting over the painted sky, barely. */
function DriftingClouds() {
  const cloud = (cx: number, cy: number, rx: number, cls: string, delay: string) => (
    <g className={cls} style={{ animationDelay: delay }} filter="url(#steamBlur)">
      <ellipse cx={cx} cy={cy} rx={rx} ry={rx * 0.24} fill="#FFF6E8" opacity="0.20" />
      <ellipse cx={cx - rx * 0.4} cy={cy + 8} rx={rx * 0.62} ry={rx * 0.18} fill="#FFF6E8" opacity="0.16" />
      <ellipse cx={cx + rx * 0.45} cy={cy + 6} rx={rx * 0.55} ry={rx * 0.16} fill="#F3E4CE" opacity="0.14" />
    </g>
  );
  return (
    <g pointerEvents="none">
      {cloud(340, 108, 210, 'anim-cloud-drift', '0s')}
      {cloud(1080, 72, 260, 'anim-cloud-drift', '-70s')}
      {cloud(1420, 168, 170, 'anim-cloud-drift', '-130s')}
    </g>
  );
}

/** Chimney smoke: soft puffs rising, swelling, and coming apart. */
function ChimneySmoke({ x, y }: { x: number; y: number }) {
  return (
    <g pointerEvents="none" filter="url(#steamBlur)">
      {[0, 1, 2, 3, 4].map((i) => (
        <ellipse
          key={i}
          cx={x}
          cy={y}
          rx={13}
          ry={9}
          fill="#F4EFE6"
          className="anim-smoke"
          style={{ animationDelay: `${i * 1.35}s` }}
        />
      ))}
    </g>
  );
}

/** Lamp glow that breathes and occasionally gutters, for grey weathers. */
function LampGlow({ x, y, delay }: { x: number; y: number; delay: number }) {
  return (
    <ellipse
      cx={x}
      cy={y}
      rx="52"
      ry="46"
      fill="url(#glowGold)"
      pointerEvents="none"
      className="anim-lamp"
      style={{ animationDelay: `${delay}s` }}
    />
  );
}

function OutdoorAmbient({ zone, weather }: { zone: PaintedZone; weather: Weather }) {
  const grey = weather === 'overcast' || weather === 'drizzle' || weather === 'frost' || weather === 'snow';
  return (
    <g pointerEvents="none">
      <DriftingClouds />
      {weather !== 'drizzle' && weather !== 'snow' && <Birds />}
      {zone === 'platform' && <ChimneySmoke x={927} y={372} />}
      {grey && zone === 'platform' && (
        <>
          <LampGlow x={174} y={566} delay={0} />
          <LampGlow x={1116} y={566} delay={1.4} />
        </>
      )}
      {grey && zone === 'goods-yard' && <LampGlow x={892} y={448} delay={0.7} />}
    </g>
  );
}

const MOTES = Array.from({ length: 16 }, (_, i) => ({
  x: 300 + ((i * 67) % 330),
  y: 270 + ((i * 89) % 330),
  r: 1.4 + ((i * 3) % 3) * 0.7,
  d: (i % 8) * 0.9,
}));

const WINDOW_RAIN = Array.from({ length: 22 }, (_, i) => ({
  x: 322 + ((i * 41) % 215),
  y: 248 + ((i * 73) % 300),
  len: 16 + ((i * 17) % 22),
  d: (i % 7) * 0.55,
}));

function IndoorAmbient({ weather, stoveLit }: { weather: Weather; stoveLit: boolean }) {
  return (
    <g pointerEvents="none">
      {/* Dust motes turning in the window light. */}
      {weather !== 'drizzle' && weather !== 'snow' &&
        MOTES.map((m, i) => (
          <circle
            key={i}
            cx={m.x}
            cy={m.y}
            r={m.r}
            fill="#FFF3D6"
            className="anim-mote"
            style={{ animationDelay: `${m.d}s` }}
          />
        ))}
      {/* Rain finding its way down the window glass. */}
      {weather === 'drizzle' && (
        <g stroke="#E8F1F2" strokeWidth="1.7" strokeLinecap="round">
          {WINDOW_RAIN.map((s, i) => (
            <line
              key={i}
              x1={s.x}
              y1={s.y}
              x2={s.x - 2}
              y2={s.y + s.len}
              className="anim-window-rain"
              style={{ animationDelay: `${s.d}s` }}
            />
          ))}
        </g>
      )}
      {/* Kettle steam, once the stove is lit. */}
      {stoveLit && (
        <g filter="url(#steamBlur)">
          {[0, 1, 2].map((i) => (
            <ellipse
              key={i}
              cx={196}
              cy={468}
              rx={9}
              ry={6}
              fill="#FFFFFF"
              className="anim-kettle"
              style={{ animationDelay: `${i * 1.15}s` }}
            />
          ))}
        </g>
      )}
      {/* The hanging lamp, breathing very slightly. */}
      <ellipse cx="1042" cy="150" rx="86" ry="64" fill="url(#glowGold)" className="anim-lamp" />
    </g>
  );
}

/**
 * Fête dressing for the zones without their own fête painting: strings
 * of bunting across the top of the scene and a warm glow, so the day
 * reads festive indoors and in the goods yard too. Fades in with the
 * morning and is gone the next day, like the stalls themselves.
 */
function FeteBunting({ interior }: { interior?: boolean }) {
  const strings = interior
    ? [
        { x1: -20, y1: 30, x2: 820, y2: 10, sag: 95 },
        { x1: 780, y1: 14, x2: 1620, y2: 44, sag: 105 },
      ]
    : [
        { x1: -20, y1: 70, x2: 820, y2: 36, sag: 110 },
        { x1: 780, y1: 40, x2: 1620, y2: 84, sag: 120 },
      ];
  const colours = ['#C4533C', '#E4B34C', '#5B7FA6', '#7FA05B', '#E8DCC0'];
  return (
    <g pointerEvents="none" className="anim-event-fade">
      <rect width="1600" height="900" fill="url(#warmWash)" opacity="0.22" />
      {strings.map((s, si) => {
        const flags = Array.from({ length: 17 }, (_, i) => {
          const t = (i + 0.5) / 17;
          const x = s.x1 + (s.x2 - s.x1) * t;
          const y = s.y1 + (s.y2 - s.y1) * t + Math.sin(t * Math.PI) * s.sag;
          const slope =
            ((s.y2 - s.y1) + Math.cos(t * Math.PI) * Math.PI * s.sag) / (s.x2 - s.x1);
          const ang = (Math.atan(slope) * 180) / Math.PI;
          return { x, y, ang, fill: colours[(i + si * 2) % colours.length] };
        });
        return (
          <g key={si}>
            <path
              d={`M ${s.x1} ${s.y1} Q ${(s.x1 + s.x2) / 2} ${Math.max(s.y1, s.y2) + s.sag * 1.7} ${s.x2} ${s.y2}`}
              fill="none"
              stroke="rgba(70,58,44,0.55)"
              strokeWidth="2"
            />
            {flags.map((f, i) => (
              <path
                key={i}
                d="M -15 0 L 15 0 L 0 30 Z"
                fill={f.fill}
                opacity="0.92"
                transform={`translate(${f.x} ${f.y}) rotate(${f.ang})`}
              />
            ))}
          </g>
        );
      })}
    </g>
  );
}

/**
 * The lending shelf (roadmap #5): a small wall shelf over the waiting
 * room bench, once restored. The three taller books are the loan
 * copies — a gap where one is out on loan, so the shelf tells the
 * truth at a glance.
 */
function LendingShelfProp({ copiesIn }: { copiesIn: number }) {
  const spines = [
    { x: 0, w: 13, h: 44, fill: '#7A4A3A', loan: false },
    { x: 15, w: 16, h: 52, fill: '#5E4A7A', loan: true },
    { x: 33, w: 12, h: 40, fill: '#4E6B57', loan: false },
    { x: 47, w: 16, h: 54, fill: '#6B5B8C', loan: true },
    { x: 65, w: 13, h: 43, fill: '#96604A', loan: false },
    { x: 80, w: 16, h: 50, fill: '#54486E', loan: true },
    { x: 98, w: 12, h: 41, fill: '#7A6A42', loan: false },
  ];
  let loanSeen = 0;
  return (
    <g pointerEvents="none" className="anim-event-fade">
      <ellipse cx="962" cy="438" rx="105" ry="62" fill="url(#glowGold)" opacity="0.35" />
      {/* shadow on the wall, then the board and its brackets */}
      <rect x="900" y="452" width="128" height="10" rx="3" fill="rgba(60,44,30,0.35)" />
      <rect x="898" y="446" width="128" height="9" rx="3" fill="#6B4A32" />
      <rect x="898" y="446" width="128" height="3" rx="2" fill="#8A6544" />
      <path d="M 908 455 l 0 16 l 14 -16 Z" fill="#54382A" />
      <path d="M 1016 455 l 0 16 l -14 -16 Z" fill="#54382A" />
      {spines.map((b, i) => {
        if (b.loan) {
          loanSeen += 1;
          if (loanSeen > copiesIn) return null; // out on loan: a gap
        }
        return (
          <g key={i}>
            <rect x={906 + b.x} y={446 - b.h} width={b.w} height={b.h} rx="2" fill={b.fill} />
            <rect x={906 + b.x} y={446 - b.h} width="3" height={b.h} fill="rgba(255,244,220,0.25)" />
            <rect x={906 + b.x + 2} y={446 - b.h + 7} width={b.w - 4} height="2.4" fill="rgba(232,220,192,0.75)" />
          </g>
        );
      })}
      {/* a little brass label under the shelf */}
      <rect x="946" y="458" width="34" height="7" rx="2" fill="#C9A45B" opacity="0.9" />
    </g>
  );
}

const SEASON_PAINTING: Partial<Record<Season, string>> = {
  summer: platformSummer,
  autumn: platformAutumn,
  winter: platformWinter,
};

/** Seasonal grade for the zones without their own season painting. */
const SEASON_GRADE: Record<Season, { fill: string; opacity: number } | null> = {
  spring: null,
  summer: { fill: '#F2C879', opacity: 0.10 },
  autumn: { fill: '#D98E4A', opacity: 0.13 },
  winter: { fill: '#AFC6D4', opacity: 0.15 },
};

export function PaintedBackdrop({
  zone,
  weather,
  season = 'spring',
  restoreFraction = 0,
  villageFraction = 0,
  bookstallOpen = false,
  bakeryOpen = false,
  stoveLit = false,
  eventId,
  lendingShelf = false,
  loanCopiesIn = 3,
}: {
  zone: PaintedZone;
  weather: Weather;
  /** The turning year (roadmap #1): platform painting + zone grade. */
  season?: Season;
  /** 0 = worn station, 1 = fully restored painting. Platform only. */
  restoreFraction?: number;
  /**
   * 0 = village as found, 1 = lane fully lit and blooming. One step
   * per stamp earned; the platform painting crossfades to the revived
   * village, the other zones get a warm echo.
   */
  villageFraction?: number;
  bookstallOpen?: boolean;
  bakeryOpen?: boolean;
  stoveLit?: boolean;
  /** Today's event: the fête repaints the platform for one day. */
  eventId?: string;
  /** The lending shelf is up in the waiting room (roadmap #5). */
  lendingShelf?: boolean;
  /** Loan copies currently home, 0–3: gaps on the shelf for the rest. */
  loanCopiesIn?: number;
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
      {/* The village reviving (roadmap #6): lit windows, mended fences,
          gardens behind the hedge — one crossfade step per stamp, so
          the lane changes the morning after each is earned. */}
      {zone === 'platform' && villageFraction > 0 && (
        <image
          href={platformVillageRevived}
          x="0"
          y="0"
          width="1600"
          height="900"
          preserveAspectRatio="none"
          opacity={villageFraction}
          style={{ transition: 'opacity 2.4s ease' }}
        />
      )}
      {/* The turning year (roadmap #1): Summer, Autumn and Winter have
          their own paintings of the same platform. They are painted
          restored, so they blend in by the restore fraction — a worn
          station in Winter is still worn, under snow. Spring is the
          worn → restored → village layers above. */}
      {zone === 'platform' && SEASON_PAINTING[season] && (
        <image
          href={SEASON_PAINTING[season]}
          x="0"
          y="0"
          width="1600"
          height="900"
          preserveAspectRatio="none"
          opacity={Math.max(restoreFraction, villageFraction)}
          style={{ transition: 'opacity 2.4s ease' }}
        />
      )}
      {/* Seasonal grade indoors and in the yard: summer brightness,
          autumn amber, winter cool — the echo of the season outside. */}
      {zone !== 'platform' && SEASON_GRADE[season] && (
        <rect
          width="1600"
          height="900"
          fill={SEASON_GRADE[season]!.fill}
          opacity={SEASON_GRADE[season]!.opacity}
          pointerEvents="none"
          style={{ transition: 'opacity 2.4s ease' }}
        />
      )}

      {/* Fête day: the platform repainted with stalls, bunting and the
          brass band's chairs. Fades in as the day opens; tomorrow the
          field is a field again. */}
      {zone === 'platform' && eventId === 'village-fete' && (
        <image
          href={platformFete}
          x="0"
          y="0"
          width="1600"
          height="900"
          preserveAspectRatio="none"
          className="anim-event-fade"
        />
      )}

      {/* The village echo indoors and in the yard: as the lane lights
          up, a warmth comes with it — lamplight through the waiting
          room window, a golden edge on the goods shed. */}
      {zone !== 'platform' && villageFraction > 0 && (
        <rect
          width="1600"
          height="900"
          fill="url(#warmWash)"
          opacity={0.28 * villageFraction}
          pointerEvents="none"
          style={{ transition: 'opacity 2.4s ease' }}
        />
      )}

      {/* Lease and stove warmth: light pooling where life has come back. */}
      {zone === 'goods-yard' && bookstallOpen && (
        <g pointerEvents="none">
          {/* The bookstall open for business: lamp lit over the shelves,
              warmth pooling on the spines and the counter (roadmap #4). */}
          <ellipse cx="930" cy="545" rx="230" ry="180" fill="url(#glowGold)" opacity="0.55" />
          <ellipse cx="892" cy="448" rx="58" ry="52" fill="url(#glowGold)" className="anim-lamp" style={{ animationDelay: '0.7s' }} />
          <ellipse cx="930" cy="622" rx="180" ry="34" fill="url(#glowGold)" opacity="0.4" />
        </g>
      )}
      {zone === 'waiting-room' && stoveLit && (
        <ellipse cx="150" cy="580" rx="175" ry="150" fill="url(#glowGold)" opacity="0.55" pointerEvents="none" className="anim-stove-glow" />
      )}
      {zone === 'waiting-room' && bakeryOpen && (
        <g pointerEvents="none">
          {/* Priya's bakery open: bun-display warmth on the counter,
              lamplight over the till end (roadmap #4). */}
          <ellipse cx="1180" cy="510" rx="215" ry="160" fill="url(#glowGold)" opacity="0.5" />
          <ellipse cx="1162" cy="462" rx="150" ry="42" fill="url(#glowGold)" opacity="0.45" className="anim-stove-glow" />
          <ellipse cx="1296" cy="392" rx="52" ry="48" fill="url(#glowGold)" className="anim-lamp" style={{ animationDelay: '1.1s' }} />
        </g>
      )}

      {zone === 'waiting-room' && lendingShelf && (
        <LendingShelfProp copiesIn={loanCopiesIn} />
      )}

      <WeatherLayer weather={weather} interior={zone === 'waiting-room'} />

      {eventId === 'village-fete' && zone !== 'platform' && (
        <FeteBunting interior={zone === 'waiting-room'} />
      )}

      {zone === 'waiting-room' ? (
        <IndoorAmbient weather={weather} stoveLit={stoveLit} />
      ) : (
        <OutdoorAmbient zone={zone} weather={weather} />
      )}

      <rect width="1600" height="900" fill="url(#vignette)" pointerEvents="none" />
    </g>
  );
}

/** Title backdrop: the station and village as they will be, once
 * somebody loves them again — the full promise, lane lit and blooming. */
export function TitleBackdrop() {
  return (
    <g>
      <image href={platformVillageRevived} x="0" y="0" width="1600" height="900" preserveAspectRatio="none" />
      <OutdoorAmbient zone="platform" weather="clear" />
      <rect width="1600" height="900" fill="url(#warmWash)" opacity="0.3" pointerEvents="none" />
      <rect width="1600" height="900" fill="url(#vignette)" pointerEvents="none" />
    </g>
  );
}
