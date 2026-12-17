import type { Trade } from '../sim/types';
import { TRADE_META } from '../sim/content/trades';
import readingA from '../assets/figure-reading-a';
import readingB from '../assets/figure-reading-b';
import refreshmentA from '../assets/figure-refreshment-a';
import refreshmentB from '../assets/figure-refreshment-b';
import comfortA from '../assets/figure-comfort-a';
import comfortB from '../assets/figure-comfort-b';
import souvenirA from '../assets/figure-souvenir-a';
import souvenirB from '../assets/figure-souvenir-b';
import trainSprite from '../assets/train';
import busSprite from '../assets/bus';

/**
 * Painted passenger sprites, cut from a single painted lineup
 * (art-src/figures-src.webp, see cut-sprites.py). Two villagers per trade;
 * the coat colour always announces the trade, exactly as the flat figures
 * did — Reading purple, Refreshment green, Comfort terracotta, Souvenir
 * blue. Aspect ratios are the trimmed sprite dimensions.
 */
const SPRITES: Record<Trade, { href: string; aspect: number }[]> = {
  reading: [
    { href: readingA, aspect: 102 / 320 },
    { href: readingB, aspect: 123 / 320 },
  ],
  refreshment: [
    { href: refreshmentA, aspect: 102 / 320 },
    { href: refreshmentB, aspect: 102 / 320 },
  ],
  comfort: [
    { href: comfortA, aspect: 112 / 320 },
    { href: comfortB, aspect: 101 / 320 },
  ],
  souvenir: [
    { href: souvenirA, aspect: 105 / 320 },
    { href: souvenirB, aspect: 122 / 320 },
  ],
};

export interface SpriteFigureProps {
  /** Centre x, feet y, in design units. */
  x: number;
  y: number;
  /** Standing height in design units. */
  height: number;
  trade: Trade;
  /** Stable per-passenger seed: picks the variant and bob phase. */
  seed: number;
  facing?: 1 | -1;
  /** Fête day: a rosette pinned to the coat. */
  festive?: boolean;
}

/**
 * A painted villager standing in the scene. A soft contact shadow pools at
 * the feet; a gentle bob and sway (CSS, nested so transforms don't fight)
 * keep them alive. The bob phase comes from the seed so a crowd never
 * moves in unison.
 */
export function SpriteFigure({ x, y, height, trade, seed, facing = 1, festive = false }: SpriteFigureProps) {
  const sprite = SPRITES[trade][Math.abs(seed) % 2];
  const w = height * sprite.aspect;
  const rosetteR = Math.min(11, Math.max(5, height * 0.04));
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="2" cy="3" rx={w * 0.62} ry={height * 0.035} fill="rgba(46,58,63,0.16)" />
      <ellipse cx="0" cy="2" rx={w * 0.44} ry={height * 0.026} fill="rgba(46,58,63,0.24)" />
      <g className="anim-sway" style={{ animationDuration: `${4.6 + (Math.abs(seed) % 5) * 0.5}s`, animationDelay: `${(Math.abs(seed) % 7) * 0.43}s` }}>
        <g className="anim-bob" style={{ animationDelay: `${(Math.abs(seed) % 9) * 0.37}s` }}>
          <image
            href={sprite.href}
            x={-w / 2}
            y={-height}
            width={w}
            height={height}
            transform={facing === -1 ? 'scale(-1 1)' : undefined}
          />
          {festive && (
            <g transform={`translate(${w * 0.16} ${-height * 0.66})`} pointerEvents="none">
              {/* Rosette tails, then the pleated disc: parish colours. */}
              <path d={`M ${-rosetteR * 0.5} ${rosetteR * 0.6} L ${-rosetteR * 0.9} ${rosetteR * 2.1} L 0 ${rosetteR * 1.5} Z`} fill="#5B7FA6" />
              <path d={`M ${rosetteR * 0.5} ${rosetteR * 0.6} L ${rosetteR * 0.9} ${rosetteR * 2.1} L 0 ${rosetteR * 1.5} Z`} fill="#C4533C" />
              <circle r={rosetteR} fill="#C4533C" />
              <circle r={rosetteR * 0.68} fill="#F3E9D2" />
              <circle r={rosetteR * 0.38} fill="#E4B34C" />
            </g>
          )}
        </g>
      </g>
    </g>
  );
}

/**
 * The painted train: locomotive and one lamplit carriage, cut from
 * art-src/train-src.webp. Width in design units; the sprite's bottom edge
 * is the wheel line, so y is where the wheels meet the rails.
 */
export const TRAIN_ASPECT = 317 / 1400;

export function TrainSprite({ x, railY, width }: { x: number; railY: number; width: number }) {
  const h = width * TRAIN_ASPECT;
  return (
    <g>
      <ellipse cx={x + width / 2} cy={railY + 6} rx={width * 0.48} ry="13" fill="rgba(46,58,63,0.22)" />
      <image href={trainSprite} x={x} y={railY - h} width={width} height={h} />
    </g>
  );
}

/**
 * The rail-replacement bus, cut from art-src/bus-src.webp. Same contract
 * as the train: width in design units, bottom edge is the wheel line.
 */
export const BUS_ASPECT = 408 / 1100;

export function BusSprite({ x, groundY, width }: { x: number; groundY: number; width: number }) {
  const h = width * BUS_ASPECT;
  return (
    <g>
      <ellipse cx={x + width / 2} cy={groundY + 6} rx={width * 0.47} ry="12" fill="rgba(46,58,63,0.24)" />
      <image href={busSprite} x={x} y={groundY - h} width={width} height={h} />
    </g>
  );
}

/** The trade swatch a passenger's coat announces, for UI badges. */
export function tradeColour(trade: Trade): string {
  return TRADE_META[trade].colour;
}
