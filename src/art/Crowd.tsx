import { C, ink } from './palette';
import type { Trade } from '../sim/types';
import { TRADE_META } from '../sim/content/trades';

/** Four walk poses: which leg is forward and how high the body rides. */
const POSES = [
  { legA: -7, legB: 7, bob: 0, armA: 6, armB: -6 },
  { legA: 0, legB: 0, bob: -1.5, armA: 0, armB: 0 },
  { legA: 7, legB: -7, bob: 0, armA: -6, armB: 6 },
  { legA: 0, legB: 0, bob: -1.5, armA: 0, armB: 0 },
];

export interface FigureProps {
  x: number;
  y: number;
  scale?: number;
  colors: { hair: string; coat: string; skin: string };
  hasHat?: boolean;
  /** Walk cycle frame, 0-3. */
  pose?: number;
  facing?: 1 | -1;
  /** A named regular gets a slightly taller, more defined silhouette. */
  notable?: boolean;
  apron?: boolean;
  scarf?: boolean;
  cap?: boolean;
  carrying?: boolean;
}

/**
 * A faceless paper-cut figure. No eyes, no mouth — the reference's crowd reads
 * as warm precisely because the faces stay blank. The coat colour always
 * carries the trade.
 */
export function Figure({
  x,
  y,
  scale = 1,
  colors,
  hasHat,
  pose = 0,
  facing = 1,
  notable = false,
  apron,
  scarf,
  cap,
  carrying,
}: FigureProps) {
  const p = POSES[pose % POSES.length];
  const h = notable ? 1.08 : 1;

  return (
    <g
      transform={`translate(${x} ${y}) scale(${facing * scale * h} ${scale * h})`}
      filter="url(#figureShadow)"
    >
      {/* Contact shadow */}
      <ellipse cx="0" cy="2" rx="19" ry="4.5" fill={ink(0.16)} />

      <g transform={`translate(0 ${p.bob})`}>
        {/* Legs */}
        <g stroke={C.ink} strokeOpacity="0.75" strokeWidth="0" >
          <path
            d={`M -5 -30 L ${-5 + p.legA * 0.6} -4 L ${-9 + p.legA} 0`}
            stroke={colors.coat}
            strokeWidth="8"
            strokeLinecap="round"
            fill="none"
            opacity="0.82"
          />
          <path
            d={`M 5 -30 L ${5 + p.legB * 0.6} -4 L ${9 + p.legB} 0`}
            stroke={colors.coat}
            strokeWidth="8"
            strokeLinecap="round"
            fill="none"
            opacity="0.68"
          />
          {/* Shoes */}
          <ellipse cx={-10 + p.legA} cy="-1" rx="6.5" ry="3.2" fill={C.ink} opacity="0.8" />
          <ellipse cx={10 + p.legB} cy="-1" rx="6.5" ry="3.2" fill={C.ink} opacity="0.65" />
        </g>

        {/* Arms */}
        <path
          d={`M -13 -52 L ${-17 + p.armA} -33`}
          stroke={colors.coat}
          strokeWidth="7"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d={`M 13 -52 L ${17 + p.armB} -33`}
          stroke={colors.coat}
          strokeWidth="7"
          strokeLinecap="round"
          fill="none"
          opacity="0.85"
        />

        {/* Torso: a slightly tapered coat */}
        <path
          d="M -13 -30 L -12 -60 Q 0 -66 12 -60 L 13 -30 Q 0 -24 -13 -30 Z"
          fill={colors.coat}
        />
        {/* Coat opening */}
        <path d="M 0 -58 L 0 -30" stroke={ink(0.14)} strokeWidth="2" />
        {/* Collar */}
        <path d="M -7 -60 L 0 -52 L 7 -60" fill={C.paper} opacity="0.7" />

        {apron && (
          <path d="M -9 -44 L 9 -44 L 7 -26 L -7 -26 Z" fill={C.paper} opacity="0.85" />
        )}
        {scarf && (
          <path d="M -9 -60 Q 0 -54 9 -60 L 8 -56 Q 0 -50 -8 -56 Z" fill={C.brick} />
        )}

        {carrying && (
          <g transform="translate(20 -40)">
            <rect x="-7" y="-9" width="14" height="16" rx="1.5" fill={C.wood} />
            <path d="M -7 -9 L 0 -14 L 7 -9" fill={C.woodDeep} />
          </g>
        )}

        {/* Neck and head */}
        <rect x="-3.5" y="-68" width="7" height="8" fill={colors.skin} />
        <ellipse cx="0" cy="-78" rx="11" ry="12" fill={colors.skin} />
        {/* Hair */}
        <path
          d="M -11.5 -80 Q -12 -94 0 -94 Q 12 -94 11.5 -80 Q 8 -88 0 -87 Q -8 -88 -11.5 -80 Z"
          fill={colors.hair}
        />
        <path d="M -11.5 -82 Q -14 -74 -11 -70" stroke={colors.hair} strokeWidth="4" fill="none" strokeLinecap="round" />

        {hasHat && !cap && (
          <g>
            <ellipse cx="0" cy="-88" rx="19" ry="4.5" fill={C.brickDeep} />
            <path d="M -10 -88 Q 0 -102 10 -88 Z" fill={C.brick} />
          </g>
        )}
        {cap && (
          <g>
            <path d="M -12 -86 Q 0 -98 12 -86 Z" fill={C.roof} />
            <path d="M 10 -86 L 21 -84" stroke={C.roofDeep} strokeWidth="4" strokeLinecap="round" />
          </g>
        )}
      </g>
    </g>
  );
}

/** The trade swatch a passenger's coat announces, for UI badges. */
export function tradeColour(trade: Trade): string {
  return TRADE_META[trade].colour;
}

/** Marmalade the cat: small, unbothered, occasionally useful. */
export function Cat({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} filter="url(#figureShadow)">
      <ellipse cx="0" cy="0" rx="16" ry="3.6" fill={ink(0.16)} />
      <ellipse cx="0" cy="-9" rx="15" ry="8" fill={C.gold} />
      <path d="M 10 -10 Q 24 -12 20 -24" stroke={C.gold} strokeWidth="5" fill="none" strokeLinecap="round" />
      <circle cx="-13" cy="-16" r="8" fill={C.gold} />
      <path d="M -19 -21 L -17 -29 L -12 -23 Z" fill={C.gold} />
      <path d="M -8 -22 L -6 -29 L -3 -22 Z" fill={C.gold} />
      {/* Stripes */}
      <path d="M -4 -14 L -4 -4 M 3 -13 L 3 -5" stroke={C.woodDeep} strokeWidth="1.6" opacity="0.45" />
    </g>
  );
}