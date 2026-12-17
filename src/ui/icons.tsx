import { C, ink } from '../art/palette';
import type { Trade } from '../sim/types';
import { TRADE_META } from '../sim/content/trades';
import portraitAgnes from '../assets/portrait-agnes';
import portraitTom from '../assets/portrait-tom';
import portraitNell from '../assets/portrait-nell';
import portraitPriya from '../assets/portrait-priya';
import portraitBert from '../assets/portrait-bert';

/** Painted portrait medallions, by character id. */
const PORTRAITS: Record<string, string> = {
  agnes: portraitAgnes,
  tom: portraitTom,
  nell: portraitNell,
  priya: portraitPriya,
  bert: portraitBert,
};

/**
 * Letterpress glyphs. All icons are drawn with a 40×40 box and a single stroke
 * weight so they read as a family, with slightly irregular hand-set lines.
 */

export function TradeBadge({
  trade,
  size = 44,
  active = true,
}: {
  trade: Trade;
  size?: number;
  active?: boolean;
}) {
  const m = TRADE_META[trade];
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className="glyph" aria-hidden>
      <rect x="2" y="2" width="36" height="36" rx="3" fill={active ? m.colour : C.inkFaint} />
      <rect x="5" y="5" width="30" height="30" rx="2" fill="none" stroke={ink(0.14)} strokeWidth="1" />
      <g stroke={C.paper} strokeWidth="2.1" fill="none" strokeLinecap="round" strokeLinejoin="round">
        {trade === 'reading' && (
          <>
            <path d="M 9 12 L 19 15 L 19 30 L 9 27 Z" fill={ink(0.14)} />
            <path d="M 31 12 L 21 15 L 21 30 L 31 27 Z" fill={ink(0.14)} />
            <path d="M 20 14 L 20 29" />
            <path d="M 12 18 L 17 19.4 M 12 22 L 17 23.4 M 23 19.4 L 28 18 M 23 23.4 L 28 22" strokeWidth="1.4" />
          </>
        )}
        {trade === 'refreshment' && (
          <>
            <path d="M 11 14 L 29 14 L 26 31 L 14 31 Z" fill={ink(0.12)} />
            <path d="M 28 18 Q 34 19 32 25 Q 30 28 26 27" />
            <path d="M 15 10 Q 13 7 16 4 M 22 10 Q 20 7 23 4" strokeWidth="1.5" />
          </>
        )}
        {trade === 'comfort' && (
          <>
            <path d="M 8 22 L 8 15 L 32 13 L 32 22 L 8 24 Z" fill={ink(0.12)} />
            <path d="M 12 24 L 12 31 M 28 23 L 28 30" />
            <path d="M 8 16 Q 6 8 10 6" strokeWidth="1.5" />
          </>
        )}
        {trade === 'souvenir' && (
          <>
            <path d="M 8 12 L 32 12 L 30 31 L 10 31 Z" fill={ink(0.12)} />
            <path d="M 8 12 L 12 6 L 28 6 L 32 12" />
            <path d="M 8 19 L 32 19" strokeWidth="1.6" />
            <path d="M 20 19 L 20 31" strokeWidth="1.6" />
          </>
        )}
      </g>
    </svg>
  );
}

/** A coin, for the purse and the evening ledger. */
export function Coin({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <circle cx="20" cy="20" r="17" fill={C.gold} />
      <circle cx="20" cy="20" r="13" fill="none" stroke={C.goldPale} strokeWidth="2" />
      <circle cx="20" cy="20" r="7.5" fill="none" stroke={ink(0.24)} strokeWidth="1.6" />
      <path d="M 20 15 L 20 25" stroke={ink(0.24)} strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

const WEATHER_GLYPH: Record<string, string> = {
  clear: 'sun',
  overcast: 'cloud',
  drizzle: 'rain',
  wind: 'crosswind',
  frost: 'snow',
  snow: 'snow',
};

export function WeatherGlyph({ weather, size = 34 }: { weather: string; size?: number }) {
  const g = WEATHER_GLYPH[weather] ?? 'cloud';
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <g stroke={C.ink} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
        {g === 'sun' && (
          <>
            <circle cx="20" cy="20" r="7.5" fill={C.gold} stroke={ink(0.3)} strokeWidth="1.6" />
            {Array.from({ length: 8 }, (_, i) => {
              const a = (i * Math.PI) / 4;
              return (
                <line
                  key={i}
                  x1={20 + Math.cos(a) * 11}
                  y1={20 + Math.sin(a) * 11}
                  x2={20 + Math.cos(a) * 16}
                  y2={20 + Math.sin(a) * 16}
                  stroke={C.gold}
                />
              );
            })}
          </>
        )}
        {g === 'cloud' && (
          <>
            <path d="M 10 25 Q 6 18 14 17 Q 15 10 23 12 Q 30 11 30 18 Q 35 19 32 25 Z" fill={C.paperDeep} />
            <path d="M 12 30 L 28 30" stroke={C.inkFaint} />
          </>
        )}
        {g === 'rain' && (
          <>
            <path d="M 11 19 Q 8 11 16 10 Q 18 4 25 6 Q 32 6 30 13 Q 34 15 31 19 Z" fill={C.paperDeep} />
            <path d="M 15 23 L 12 31 M 21 23 L 18 31 M 27 23 L 24 31" stroke={C.rail} strokeWidth="2" />
          </>
        )}
        {g === 'crosswind' && (
          <path d="M 7 17 Q 18 15 30 17 Q 24 20 31 23 Q 18 25 7 23" />
        )}
        {g === 'snow' && (
          <>
            <path d="M 20 8 L 20 32 M 9.6 14 L 30.4 26 M 30.4 14 L 9.6 26" />
            <path d="M 16 11 L 20 13 L 24 11 M 16 29 L 20 27 L 24 29" strokeWidth="1.6" />
          </>
        )}
      </g>
    </svg>
  );
}

/** The bottom-left numbered scrapbook tab, as in the reference's UI. */
export function ScrapTab({
  n,
  label,
  icon,
  active,
  badge,
  onClick,
}: {
  n: number;
  label: string;
  icon: React.ReactNode;
  active?: boolean;
  /** Unread count, shown as a wax-seal dot. */
  badge?: number;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      className={`scraptab ${active ? 'scraptab-active' : ''}`}
      onClick={onClick}
      aria-label={label}
      title={label}
    >
      <span className="scraptab-paper">{icon}</span>
      <span className="scraptab-label">{label}</span>
      <span className="scraptab-n">{n}</span>
      {badge !== undefined && badge > 0 && <span className="scraptab-badge">{badge}</span>}
    </button>
  );
}

/** Notebook, board, workshop, station and journal glyphs for the tabs. */
export function TabGlyph({ which }: { which: 'notice' | 'journal' | 'workshop' | 'station' | 'bags' }) {
  return (
    <svg width="38" height="38" viewBox="0 0 40 40" aria-hidden>
      <g stroke={C.ink} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
        {which === 'notice' && (
          <>
            <rect x="7" y="10" width="26" height="20" rx="2" fill={C.paper} />
            <path d="M 11 15 L 29 15 M 11 19 L 25 19 M 11 23 L 22 23" strokeWidth="1.5" />
            <path d="M 12 30 q 4 4 8 0 q 4 -4 8 0" strokeWidth="1.5" />
            <circle cx="9" cy="12" r="1.6" fill={C.brick} stroke="none" />
          </>
        )}
        {which === 'journal' && (
          <>
            <rect x="9" y="7" width="22" height="26" rx="2" fill={C.wood} />
            <rect x="12" y="10" width="16" height="6" fill={C.paper} />
            <path d="M 15 22 L 25 22 M 15 26 L 23 26" strokeWidth="1.5" />
          </>
        )}
        {which === 'workshop' && (
          <>
            <rect x="8" y="11" width="24" height="22" rx="3" fill={C.goldPale} />
            <path d="M 14 11 L 14 7 L 26 7 L 26 11" />
            <path d="M 14 21 L 26 21 M 20 17 L 20 25" strokeWidth="1.6" />
          </>
        )}
        {which === 'station' && (
          <>
            <rect x="7" y="14" width="26" height="18" rx="2" fill={C.stationGreen} />
            <path d="M 4 14 L 20 6 L 36 14" fill={C.roof} />
            <circle cx="12" cy="23" r="2.2" fill={C.gold} stroke="none" />
            <path d="M 19 26 L 27 26" strokeWidth="1.6" />
          </>
        )}
        {which === 'bags' && (
          <>
            <path d="M 10 14 L 30 14 L 27 30 L 13 30 Z" fill={C.paperDeep} />
            <path d="M 15 14 L 17 9 L 23 9 L 25 14" />
          </>
        )}
      </g>
    </svg>
  );
}

export function StampPlate({ size = 52, name }: { size?: number; name: string }) {
  return (
    <svg width={size} height={size * 1.1} viewBox="0 0 60 66" aria-hidden>
      <rect x="3" y="3" width="54" height="60" rx="3" fill={C.stationGreen} />
      <rect x="7" y="7" width="46" height="52" rx="2" fill="none" stroke={C.gold} strokeWidth="1.4" />
      <g stroke={C.gold} strokeWidth="2" fill="none" strokeLinecap="round">
        <path d="M 14 42 L 46 42" />
        <path d="M 18 42 L 18 30 L 30 22 L 42 30 L 42 42" />
        <path d="M 24 42 L 24 32 L 36 32 L 36 42" strokeWidth="1.5" />
      </g>
      <text x="30" y="53" textAnchor="middle" fontFamily="var(--font-display)" fontSize="6.5" fill={C.goldPale} letterSpacing="0.6">
        {name.slice(0, 12).toUpperCase()}
      </text>
    </svg>
  );
}

export function Postcard({
  tint,
  from,
  place,
  size = 118,
}: {
  tint: string;
  from: string;
  place: string;
  size?: number;
}) {
  return (
    <svg width={size} height={size * 0.74} viewBox="0 0 160 118" aria-hidden>
      <rect x="3" y="3" width="154" height="112" rx="2" fill={tint} />
      <rect x="3" y="3" width="154" height="112" rx="2" fill="none" stroke={ink(0.14)} strokeWidth="1.4" />
      <rect x="12" y="12" width="60" height="66" rx="1" fill={C.paper} opacity="0.7" />
      <g stroke={C.ink} strokeWidth="1.6" fill="none" strokeLinecap="round">
        <path d="M 14 62 L 70 62" />
        <path d="M 20 62 L 20 46 L 30 39 L 42 46 L 42 62" />
        <path d="M 46 62 L 46 50 L 60 50 L 60 62" />
      </g>
      <g stroke={ink(0.4)} strokeWidth="1.1">
        <path d="M 84 18 L 142 18 M 84 28 L 136 28 M 84 38 L 140 38" strokeDasharray="4 3" />
      </g>
      <text x="142" y="92" textAnchor="end" fontFamily="var(--font-display)" fontSize="9" fill={ink(0.5)}>
        {from}
      </text>
      <text x="142" y="105" textAnchor="end" fontFamily="var(--font-display)" fontSize="8" fill={ink(0.38)}>
        {place}
      </text>
      <rect x="116" y="20" width="22" height="26" rx="1" fill={C.brick} opacity="0.8" />
    </svg>
  );
}

export function PortraitMedallion({
  characterId,
  colors,
  silhouette,
  size = 80,
}: {
  characterId?: string;
  colors: { hair: string; coat: string; accent?: string; skin: string };
  silhouette: 'hat' | 'apron' | 'scarf' | 'cap';
  size?: number;
}) {
  const painted = characterId ? PORTRAITS[characterId] : undefined;
  if (painted) {
    return (
      <span
        className="portrait-medallion"
        style={{ width: size, height: size, background: `${colors.coat}38` }}
        aria-hidden
      >
        <img src={painted} alt="" draggable={false} />
      </span>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden>
      <circle cx="40" cy="40" r="37" fill={colors.coat} opacity="0.22" />
      <circle cx="40" cy="40" r="37" fill="none" stroke={ink(0.12)} strokeWidth="1.4" />
      {/* Shoulders and coat */}
      <path d="M 14 74 Q 16 52 32 50 L 48 50 Q 64 52 66 74 Z" fill={colors.coat} />
      <path d="M 20 74 Q 22 58 34 56 L 46 56 Q 58 58 60 74 Z" fill={ink(0.08)} />
      {/* Hair behind */}
      <path d="M 22 42 Q 16 16 40 14 Q 64 16 58 42 Q 56 26 40 26 Q 24 26 22 42 Z" fill={colors.hair} />
      {/* Head */}
      <ellipse cx="40" cy="38" rx="16" ry="17" fill={colors.skin} />
      {/* Fringe */}
      <path d="M 23 36 Q 22 12 40 12 Q 58 12 57 36 Q 52 22 40 22 Q 28 22 23 36 Z" fill={colors.hair} />
      {/* Two dot eyes and brows — never a mouth */}
      <circle cx="33.5" cy="37" r="1.9" fill={C.ink} />
      <circle cx="46.5" cy="37" r="1.9" fill={C.ink} />
      <path d="M 30 31 Q 33 29.4 36.5 31" stroke={C.ink} strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <path d="M 50 31 Q 47 29.4 43.5 31" stroke={C.ink} strokeWidth="1.5" fill="none" strokeLinecap="round" />
      {/* Blush */}
      <ellipse cx="29" cy="43" rx="4" ry="2.6" fill={C.blush} opacity="0.55" />
      <ellipse cx="51" cy="43" rx="4" ry="2.6" fill={C.blush} opacity="0.55" />

      {silhouette === 'hat' && (
        <g>
          <ellipse cx="40" cy="21" rx="29" ry="5" fill={C.brickDeep} />
          <path d="M 26 21 Q 40 2 54 21 Z" fill={C.brick} />
          <path d="M 27 18 Q 40 17 53 18" stroke={C.brickDeep} strokeWidth="3" fill="none" />
        </g>
      )}
      {silhouette === 'cap' && (
        <g>
          <path d="M 24 21 Q 40 6 56 21 Z" fill={C.roof} />
          <path d="M 54 21 L 68 25" stroke={C.roofDeep} strokeWidth="4" strokeLinecap="round" />
        </g>
      )}
      {silhouette === 'scarf' && (
        <g>
          <path d="M 27 54 Q 40 60 53 54 L 55 61 Q 40 67 25 61 Z" fill={C.brick} />
          <path d="M 51 60 L 56 76 L 48 77 L 45 62 Z" fill={C.brick} />
        </g>
      )}
      {silhouette === 'apron' && (
        <g>
          <path d="M 28 56 L 52 56 L 54 74 L 26 74 Z" fill={C.paper} opacity="0.9" />
          <path d="M 30 56 L 30 52 M 50 56 L 50 52" stroke={C.paper} strokeWidth="3" />
        </g>
      )}
    </svg>
  );
}