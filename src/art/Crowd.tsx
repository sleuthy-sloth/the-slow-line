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
  /** A hand prop: shopping bag, furled umbrella, or a parcel. */
  prop?: 'bag' | 'umbrella' | 'parcel' | 'none';
}

/**
 * A faceless paper-cut figure. No eyes, no mouth — the reference's crowd reads
 * as warm precisely because the faces stay blank. The coat colour always
 * carries the trade, so shading is ink/cream overlays only: the coat hue is
 * never shifted, just lit from the upper right like everything else.
 *
 * A gentle idle bob (CSS, on the inner group) keeps standing passengers
 * alive between walk frames; the delay is derived from x so a crowd never
 * bobs in unison.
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
  prop = 'none',
}: FigureProps) {
  const p = POSES[pose % POSES.length];
  const h = notable ? 1.08 : 1;

  return (
    <g
      transform={`translate(${x} ${y}) scale(${facing * scale * h} ${scale * h})`}
      filter="url(#figureShadow)"
    >
      {/* Contact shadow: a soft core and a wider, fainter pool */}
      <ellipse cx="1" cy="2.5" rx="24" ry="5.5" fill={ink(0.10)} />
      <ellipse cx="0" cy="2" rx="17" ry="4.2" fill={ink(0.18)} />

      <g className="anim-bob" style={{ animationDelay: `${(Math.abs(x) % 9) * 0.37}s` }}>
        <g transform={`translate(0 ${p.bob})`}>
          {/* Legs */}
          <g>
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
            {/* Trouser shading */}
            <path
              d={`M -5 -30 L ${-5 + p.legA * 0.6} -4`}
              stroke={ink(0.18)}
              strokeWidth="8"
              strokeLinecap="round"
              fill="none"
            />
            {/* Shoes */}
            <ellipse cx={-10 + p.legA} cy="-1" rx="6.5" ry="3.2" fill={C.ink} opacity="0.8" />
            <ellipse cx={10 + p.legB} cy="-1" rx="6.5" ry="3.2" fill={C.ink} opacity="0.65" />
          </g>

          {/* Far arm, behind the torso */}
          <path
            d={`M -13 -52 L ${-17 + p.armA} -33`}
            stroke={colors.coat}
            strokeWidth="7"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d={`M -13 -52 L ${-17 + p.armA} -33`}
            stroke={ink(0.16)}
            strokeWidth="7"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx={-17 + p.armA} cy="-32" r="3.4" fill={colors.skin} />

          {/* Torso: a slightly tapered coat */}
          <path
            d="M -13 -30 L -12 -60 Q 0 -66 12 -60 L 13 -30 Q 0 -24 -13 -30 Z"
            fill={colors.coat}
          />
          {/* Lit side and shaded side, hue untouched */}
          <path d="M 3 -63 Q 11 -61 12 -60 L 13 -30 Q 8 -27 3 -26 Z" fill="rgba(255,244,220,0.20)" />
          <path d="M -13 -30 L -12 -60 Q -6 -64 -3 -64 L -4 -26 Q -9 -27 -13 -30 Z" fill={ink(0.13)} />
          <path d="M -13 -30 L -12 -60 Q 0 -66 12 -60 L 13 -30 Q 0 -24 -13 -30 Z" fill="url(#coatShade)" />
          {/* Fold lines */}
          <path d="M -7 -56 Q -8 -42 -7 -31 M 7 -56 Q 8 -42 7 -31" stroke={ink(0.14)} strokeWidth="1.6" fill="none" />
          <path d="M -10 -52 Q -11 -40 -10 -32" stroke="rgba(255,244,220,0.16)" strokeWidth="1.4" fill="none" />
          {/* Coat hem and opening */}
          <path d="M -13 -33 Q 0 -27 13 -33 L 13 -30 Q 0 -24 -13 -30 Z" fill={ink(0.10)} />
          <path d="M 0 -58 L 0 -30" stroke={ink(0.16)} strokeWidth="2" />
          {/* Buttons */}
          <circle cx="2.6" cy="-50" r="1.3" fill={ink(0.3)} />
          <circle cx="2.6" cy="-42" r="1.3" fill={ink(0.3)} />
          {/* Collar */}
          <path d="M -7 -60 L 0 -52 L 7 -60" fill={C.paper} opacity="0.75" />
          <path d="M -7 -60 L 0 -52 L 0 -58 Z" fill={ink(0.10)} />

          {apron && (
            <g>
              <path d="M -9 -44 L 9 -44 L 7 -26 L -7 -26 Z" fill={C.paper} opacity="0.92" />
              <path d="M -9 -44 L 9 -44 L 8.4 -38 L -8.4 -38 Z" fill={ink(0.06)} />
              <path d="M -4 -34 L 4 -34 L 3.4 -28 L -3.4 -28 Z" fill="none" stroke={ink(0.14)} strokeWidth="1.4" />
            </g>
          )}
          {scarf && (
            <g>
              <path d="M -9 -60 Q 0 -54 9 -60 L 8 -55 Q 0 -49 -8 -55 Z" fill={C.brick} />
              <g className="anim-sway" style={{ animationDuration: '3.4s' }}>
                <path d="M 6 -55 L 11 -40 L 6 -38 L 2 -52 Z" fill={C.brick} />
                <path d="M 6 -55 L 11 -40 L 8.4 -39 L 4.6 -52 Z" fill={ink(0.14)} />
              </g>
            </g>
          )}

          {/* Near arm, over the torso */}
          <path
            d={`M 13 -52 L ${17 + p.armB} -33`}
            stroke={colors.coat}
            strokeWidth="7"
            strokeLinecap="round"
            fill="none"
            opacity="0.95"
          />
          <path
            d={`M 13 -52 L ${17 + p.armB} -33`}
            stroke="rgba(255,244,220,0.16)"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx={17 + p.armB} cy="-32" r="3.4" fill={colors.skin} />

          {carrying && (
            <g transform="translate(21 -38)">
              <rect x="-8" y="-10" width="16" height="18" rx="2" fill={C.wood} />
              <rect x="-8" y="-10" width="16" height="18" rx="2" fill="url(#woodPlanks)" />
              <path d="M -8 -10 L 0 -16 L 8 -10" fill={C.woodDeep} />
              <rect x="-8" y="-3" width="16" height="3" fill={ink(0.16)} />
            </g>
          )}

          {/* Hand props, hanging from the near hand */}
          {prop === 'bag' && (
            <g transform={`translate(${17 + p.armB} -32)`}>
              <path d="M -5 0 Q 0 -7 5 0" stroke={C.woodDeep} strokeWidth="2.2" fill="none" />
              <path d="M -8 1 L 8 1 L 6.4 17 L -6.4 17 Z" fill={C.paperDeep} />
              <path d="M -8 1 L 8 1 L 7.4 6 L -7.4 6 Z" fill={ink(0.10)} />
              <circle cx="0" cy="11" r="2.6" fill={C.brick} opacity="0.8" />
            </g>
          )}
          {prop === 'umbrella' && (
            <g transform={`translate(${17 + p.armB} -32) rotate(7)`}>
              <path d="M 0 -4 Q 4 -6 4 -11" stroke={C.woodDeep} strokeWidth="2.6" fill="none" strokeLinecap="round" />
              <path d="M -3.4 -2 L 3.4 -2 L 1.2 24 L -1.2 24 Z" fill={C.roof} />
              <path d="M 0 -2 L 3.4 -2 L 1.2 24 L 0 24 Z" fill="rgba(255,244,220,0.18)" />
              <rect x="-3" y="6" width="6" height="2.6" fill={C.brass} />
              <path d="M 0 24 L 0 29" stroke={C.woodDeep} strokeWidth="2.2" strokeLinecap="round" />
            </g>
          )}
          {prop === 'parcel' && (
            <g transform="translate(-16 -44) rotate(-6)">
              <rect x="-11" y="-8" width="22" height="16" rx="2" fill={C.paperDeep} />
              <path d="M -11 0 H 11 M 0 -8 V 8" stroke={C.woodDeep} strokeWidth="1.8" opacity="0.7" />
              <rect x="3" y="-6" width="6" height="4.4" fill={C.cream} />
            </g>
          )}
          {/* Coat hem, breathing with the idle sway */}
          <g className="anim-sway" style={{ animationDuration: '4.4s' }}>
            <path d="M -13 -32 Q 0 -26 13 -32 L 14.6 -25 Q 0 -18 -14.6 -25 Z" fill={colors.coat} opacity="0.9" />
            <path d="M -14.6 -25 Q 0 -18 14.6 -25 L 14 -22.4 Q 0 -16 -14 -22.4 Z" fill={ink(0.12)} />
          </g>

          {/* Neck and head */}
          <rect x="-3.5" y="-68" width="7" height="8" fill={colors.skin} />
          <rect x="-3.5" y="-68" width="7" height="3.4" fill={ink(0.10)} />
          <ellipse cx="0" cy="-78" rx="11" ry="12" fill={colors.skin} /><ellipse cx="0" cy="-78" rx="11" ry="12" fill="url(#canopyGrad)" opacity="0.7" />
          {/* Cheek warmth, still faceless */}
          <ellipse cx="5.5" cy="-73" rx="3.6" ry="2.4" fill={C.blush} opacity="0.4" />
          <ellipse cx="-6" cy="-73" rx="3.2" ry="2.2" fill={C.blush} opacity="0.28" />
          {/* Hair, with a lit crown */}
          <path
            d="M -11.5 -80 Q -12 -94 0 -94 Q 12 -94 11.5 -80 Q 8 -88 0 -87 Q -8 -88 -11.5 -80 Z"
            fill={colors.hair}
          />
          <path d="M -6 -92 Q 2 -95 9 -90 Q 2 -89 -5 -88 Z" fill="rgba(255,244,220,0.22)" />
          <path d="M -11.5 -82 Q -14 -74 -11 -70" stroke={colors.hair} strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M 11.5 -82 Q 13.5 -75 11 -71" stroke={colors.hair} strokeWidth="3.4" fill="none" strokeLinecap="round" opacity="0.85" />

          {hasHat && !cap && (
            <g>
              <ellipse cx="0" cy="-87" rx="19" ry="4.6" fill={C.brickDeep} />
              <ellipse cx="1" cy="-88" rx="17" ry="3.6" fill={C.brick} />
              <path d="M -10 -88 Q -9 -102 0 -102 Q 9 -102 10 -88 Z" fill={C.brick} />
              <path d="M -10 -91 Q 0 -88 10 -91 L 10 -88 Q 0 -85 -10 -88 Z" fill={C.cream} opacity="0.85" />
              <circle cx="9" cy="-93" r="2.6" fill={C.blossom} />
            </g>
          )}
          {cap && (
            <g>
              <path d="M -12 -86 Q 0 -99 12 -86 Z" fill={C.roof} />
              <path d="M -12 -86 Q 0 -99 12 -86 L 12 -83 Q 0 -90 -12 -83 Z" fill={ink(0.14)} />
              <path d="M 10 -86 L 22 -83.4" stroke={C.roofDeep} strokeWidth="4.4" strokeLinecap="round" />
              <circle cx="0" cy="-95" r="2" fill={C.roofDeep} />
            </g>
          )}
        </g>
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
      <ellipse cx="0" cy="0" rx="19" ry="4" fill={ink(0.15)} />
      {/* Tail, flicking at nothing in particular */}
      <g className="anim-tail">
        <path d="M 11 -9 Q 27 -11 23 -27" stroke={C.gold} strokeWidth="5.5" fill="none" strokeLinecap="round" />
        <path d="M 21 -20 Q 24 -24 23 -27" stroke={C.woodDeep} strokeWidth="5.5" fill="none" strokeLinecap="round" opacity="0.5" />
      </g>
      {/* Body, breathing slowly */}
      <g className="anim-breathe">
        <ellipse cx="0" cy="-9" rx="16" ry="8.6" fill={C.gold} />
        <ellipse cx="3" cy="-13" rx="11" ry="5" fill={C.goldPale} opacity="0.55" />
        {/* Stripes */}
        <path d="M -5 -16 L -5 -5 M 2 -17 L 2 -5 M 8 -15 L 8 -6" stroke={C.woodDeep} strokeWidth="1.8" opacity="0.4" strokeLinecap="round" />
        {/* Front paws tucked out */}
        <ellipse cx="-15" cy="-2.4" rx="6" ry="2.8" fill={C.gold} />
        <path d="M -17 -4.6 L -17 -1 M -13.4 -4.8 L -13.4 -1" stroke={C.woodDeep} strokeWidth="1.2" opacity="0.45" />
        {/* Head */}
        <circle cx="-14" cy="-16" r="8.4" fill={C.gold} />
        <path d="M -20 -21 L -18.4 -30 L -12.6 -23.4 Z" fill={C.gold} />
        <path d="M -9 -23 L -6.6 -30 L -3 -22.4 Z" fill={C.gold} />
        <path d="M -18.6 -23.4 L -17.8 -27.4 L -14.8 -23.8 Z" fill={C.blossom} opacity="0.8" />
        <path d="M -7.6 -24 L -6.4 -27.6 L -4.6 -23.4 Z" fill={C.blossom} opacity="0.8" />
        {/* Closed, contented eyes */}
        <path d="M -19 -16.4 Q -16.8 -14.8 -14.8 -16.4 M -11.4 -16.4 Q -9.4 -14.8 -7.4 -16.4" stroke={C.woodDeep} strokeWidth="1.5" fill="none" strokeLinecap="round" opacity="0.75" />
        <path d="M -14.6 -12.6 L -12.8 -12.6 L -13.7 -11.2 Z" fill={C.blossomDeep} />
        {/* Whiskers */}
        <path d="M -21 -12 L -27 -13.4 M -21 -10.4 L -26.6 -9.4 M -6.4 -12 L -1 -13.2" stroke={ink(0.3)} strokeWidth="1" strokeLinecap="round" />
      </g>
    </g>
  );
}
