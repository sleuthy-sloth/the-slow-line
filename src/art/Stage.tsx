import type { ReactNode } from 'react';
import { C, ink } from './palette';

/**
 * The stage: a fixed 1600×900 design box, scaled uniformly into whatever
 * space it gets and letterboxed on deep navy. All art coordinates are in
 * design units, so nothing needs to know the viewport size.
 */
export const STAGE_W = 1600;
export const STAGE_H = 900;

export function Stage({
  children,
  overlay,
  className,
}: {
  children: ReactNode;
  /** HTML that sits in the same 16:9 box as the diorama (bubbles, chrome). */
  overlay?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`stage ${className ?? ''}`}>
      <svg
        className="stage-svg"
        viewBox={`0 0 ${STAGE_W} ${STAGE_H}`}
        preserveAspectRatio="none"
        role="presentation"
      >
        {children}
      </svg>
      {overlay && <div className="stage-overlay">{overlay}</div>}
    </div>
  );
}

/** A strip of paper with torn-ish ends. Used for ground, ribbon and panels. */
export function paperPath(x: number, y: number, w: number, h: number, tear = 3): string {
  const t = tear;
  return [
    `M ${x + t} ${y}`,
    `L ${x + w - t} ${y + 1}`,
    `L ${x + w} ${y + h * 0.4}`,
    `L ${x + w - t * 0.6} ${y + h - 1}`,
    `L ${x + t} ${y + h}`,
    `L ${x} ${y + h * 0.55}`,
    `Z`,
  ].join(' ');
}

/**
 * A painted hill: a smooth, slightly asymmetric arc that never looks like a
 * perfect ellipse. `seed` keeps each hill's bumps stable across renders.
 */
export function hillPath(
  x: number,
  baseline: number,
  w: number,
  height: number,
  seed = 1
): string {
  const peaks = 5;
  let d = `M ${x} ${baseline}`;
  for (let i = 0; i < peaks; i++) {
    const px = x + (w / peaks) * i;
    const py = baseline - height * (0.6 + 0.4 * Math.sin(seed + i * 1.7));
    const cx = x + (w / peaks) * (i + 0.5);
    const cy = baseline - height * (0.85 + 0.15 * Math.cos(seed * 2 + i));
    d += ` Q ${px + w / peaks * 0.25} ${py} ${cx} ${cy}`;
  }
  d += ` L ${x + w} ${baseline} Z`;
  return d;
}

/** A small cloud, built from overlapping circles with a flat-ish base. */
export function Cloud({
  x,
  y,
  scale = 1,
  opacity = 0.9,
}: {
  x: number;
  y: number;
  scale?: number;
  opacity?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      <ellipse cx="0" cy="8" rx="46" ry="14" fill={C.paper} />
      <circle cx="-22" cy="0" r="19" fill={C.paper} />
      <circle cx="4" cy="-8" r="25" fill={C.paper} />
      <circle cx="28" cy="2" r="17" fill={C.paper} />
      <ellipse cx="6" cy="12" rx="42" ry="9" fill={ink(0.05)} />
    </g>
  );
}

/** Grass tuft: three strokes off a baseline. */
export function Tuft({
  x,
  y,
  scale = 1,
  colour = C.leaf,
}: {
  x: number;
  y: number;
  scale?: number;
  colour?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} fill={colour}>
      <path d={`M 0 0 C -2 -10, -8 -14, -11 -18 C -6 -15, -2 -8, 0 -2 Z`} />
      <path d={`M 2 0 C 2 -12, 4 -18, 8 -24 C 6 -14, 5 -8, 4 0 Z`} />
      <path d={`M 4 0 C 8 -9, 12 -13, 17 -16 C 12 -10, 8 -5, 6 0 Z`} />
    </g>
  );
}

/** Flower heads for planting, used in the foreground and baskets. */
export function Flowers({
  x,
  y,
  scale = 1,
  colour = C.blossom,
}: {
  x: number;
  y: number;
  scale?: number;
  colour?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {[
        [-8, -10],
        [2, -16],
        [10, -6],
        [-2, -4],
      ].map(([cx, cy], i) => (
        <g key={i}>
          <line x1={cx} y1={cy} x2={cx * 0.4} y2={0} stroke={C.leaf} strokeWidth="1.4" />
          <circle cx={cx} cy={cy} r="3.4" fill={colour} />
          <circle cx={cx} cy={cy} r="1.2" fill={C.gold} />
        </g>
      ))}
    </g>
  );
}

/** The soft vignette that keeps a scene's edges from feeling cropped off. */
export function Vignette({ w = STAGE_W, h = STAGE_H }: { w?: number; h?: number }) {
  return (
    <rect
      width={w}
      height={h}
      fill="url(#vignette)"
      style={{
        // Defined inline to keep the gradient next to its only use.
        background: 'none',
      }}
      pointerEvents="none"
    />
  );
}