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
  // Rolling downs, not a sawtooth: three broad swells joined by long cubic
  // curves, crests at varied heights, valleys that never dip to a point.
  // The ends ease down to the baseline so layers melt into the meadow.
  const swell = (t: number) =>
    0.52 +
    0.30 * Math.sin(seed * 1.31 + t * Math.PI * 2.15) +
    0.18 * Math.sin(seed * 2.7 + t * Math.PI * 4.3 + 1.2);
  const pts: Array<[number, number]> = [];
  const N = 7;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const ease = Math.sin(Math.min(1, Math.max(0, t)) * Math.PI) ** 0.35;
    pts.push([x + w * t, baseline - height * swell(t) * (0.35 + 0.65 * ease)]);
  }
  let d = `M ${pts[0][0]} ${baseline} L ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < N; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    const mx = (x0 + x1) / 2;
    d += ` C ${mx} ${y0}, ${mx} ${y1}, ${x1} ${y1}`;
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
  drift = 46,
}: {
  x: number;
  y: number;
  scale?: number;
  opacity?: number;
  /** Seconds for one slow drift there and back. */
  drift?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity} pointerEvents="none">
      <g className="anim-cloud" style={{ animationDuration: `${drift}s` }}>
        {/* Grey belly first, then the lit body, then a bright crown —
            clouds with weather in them, not cotton wool. */}
        <ellipse cx="2" cy="15" rx="52" ry="13" fill="#9DB4BE" opacity="0.55" />
        <ellipse cx="0" cy="9" rx="49" ry="15" fill="#E9EFEA" />
        <circle cx="-26" cy="1" r="20" fill="#EDF1EA" />
        <circle cx="2" cy="-9" r="27" fill="#F2F0E4" />
        <circle cx="30" cy="2" r="18" fill="#E9EFEA" />
        <ellipse cx="4" cy="12" rx="44" ry="8" fill="#A9BCC2" opacity="0.5" />
        <circle cx="12" cy="-17" r="17" fill={C.cream} />
        <circle cx="-14" cy="-11" r="13" fill="#FFF8E6" opacity="0.9" />
        <ellipse cx="16" cy="-24" rx="20" ry="7" fill="#FFF3D4" opacity="0.75" />
      </g>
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
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g className="anim-sway" style={{ animationDelay: `${(x % 7) * 0.4}s` }} fill={colour}>
        <path d={`M 0 0 C -2 -10, -8 -14, -11 -18 C -6 -15, -2 -8, 0 -2 Z`} />
        <path d={`M 2 0 C 2 -12, 4 -18, 8 -24 C 6 -14, 5 -8, 4 0 Z`} />
        <path d={`M 4 0 C 8 -9, 12 -13, 17 -16 C 12 -10, 8 -5, 6 0 Z`} />
        <path d={`M -3 0 C -6 -8, -12 -11, -17 -12 C -11 -8, -6 -4, -3 0 Z`} opacity="0.75" />
        <path d={`M 6 0 C 10 -7, 16 -9, 21 -9 C 15 -6, 10 -3, 7 0 Z`} opacity="0.7" />
      </g>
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
      <g className="anim-sway" style={{ animationDelay: `${(x % 5) * 0.5}s` }}>
        {[
          [-10, -12], [2, -18], [12, -8], [-3, -6], [8, -22], [-16, -4],
        ].map(([cx, cy], i) => (
          <g key={i}>
            <path d={`M ${cx} ${cy} Q ${cx * 0.5} ${cy / 2} 0 0`} stroke={C.leaf} strokeWidth="1.5" fill="none" />
            {/* Five petals round a gold heart */}
            {[0, 72, 144, 216, 288].map((a) => (
              <circle
                key={a}
                cx={cx + 3.1 * Math.cos((a * Math.PI) / 180)}
                cy={cy + 3.1 * Math.sin((a * Math.PI) / 180)}
                r="2.7"
                fill={colour}
              />
            ))}
            <circle cx={cx} cy={cy} r="1.7" fill={C.gold} />
          </g>
        ))}
        {/* Leaves at the base */}
        <path d="M 0 0 C -8 -3, -14 -2, -18 2 C -11 4, -4 3, 0 0 Z" fill={C.leaf} />
        <path d="M 1 0 C 8 -4, 15 -4, 19 0 C 12 3, 5 3, 1 0 Z" fill={C.hedge} />
      </g>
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