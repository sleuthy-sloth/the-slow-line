import { C, ink } from './palette';

/**
 * The shared filter set. Mounted once at the root of the stage SVG.
 *
 * `paperGrain` is the single most important filter in the project: flat vector
 * fills read as painted rather than as clip art mostly because of the fine
 * noise and the slightly soft, doubled edge.
 */
export function ArtDefs() {
  return (
    <defs>
      {/* Fine paper tooth, composited at low opacity over everything. */}
      <filter id="paperGrain" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves={4} seed={7} result="noise" />
        <feColorMatrix
          in="noise"
          type="matrix"
          values="0 0 0 0 0.18
                  0 0 0 0 0.19
                  0 0 0 0 0.17
                  0 0 0 0.055 0"
        />
      </filter>

      {/* Coarse wash, for skies and large hills. */}
      <filter id="wash" x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves={3} seed={13} result="t" />
        <feColorMatrix
          in="t"
          type="matrix"
          values="0 0 0 0 0.9
                  0 0 0 0 0.9
                  0 0 0 0 0.86
                  0 0 0 0.14 0"
        />
      </filter>

      {/* The cut-paper shadow every piece carries. */}
      <filter id="cutShadow" x="-20%" y="-20%" width="140%" height="150%">
        <feDropShadow dx="0" dy="4" stdDeviation="2.2" floodColor={C.ink} floodOpacity="0.16" />
      </filter>

      {/* A softer, larger shadow for figures standing on the ground. */}
      <filter id="figureShadow" x="-40%" y="-40%" width="180%" height="200%">
        <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor={C.ink} floodOpacity="0.22" />
      </filter>

      {/* Panels: raised paper with a soft under-shadow. */}
      <filter id="panelShadow" x="-12%" y="-12%" width="124%" height="132%">
        <feDropShadow dx="0" dy="8" stdDeviation="9" floodColor={C.ink} floodOpacity="0.24" />
      </filter>

      {/* Bubbles float a little higher than panels. */}
      <filter id="bubbleShadow" x="-25%" y="-25%" width="150%" height="160%">
        <feDropShadow dx="0" dy="5" stdDeviation="5" floodColor={C.ink} floodOpacity="0.18" />
      </filter>

      {/* Slight edge roughening, so no shape is mechanically smooth. */}
      <filter id="wobble" x="-6%" y="-6%" width="112%" height="112%">
        <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves={2} seed={21} result="w" />
        <feDisplacementMap in="SourceGraphic" in2="w" scale="1.7" xChannelSelector="R" yChannelSelector="G" />
      </filter>

      {/* Sun and lamp glow. */}
      <radialGradient id="glowGold" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor={C.goldPale} stopOpacity="0.85" />
        <stop offset="100%" stopColor={C.goldPale} stopOpacity="0" />
      </radialGradient>

      {/* Sky gradient, driven by weather through CSS custom properties. */}
      <linearGradient id="skyGradient" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="var(--sky-top, #A9CDE4)" />
        <stop offset="100%" stopColor="var(--sky-bottom, #DCEDF3)" />
      </linearGradient>

      {/* Ground shadow under every paper strip. */}
      <linearGradient id="groundFade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={ink(0.12)} />
        <stop offset="100%" stopColor={ink(0)} />
      </linearGradient>

      {/* Ribbon gradient used by the trade column. */}
      <linearGradient id="ribbonShade" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="rgba(0,0,0,0.16)" />
        <stop offset="18%" stopColor="rgba(255,255,255,0.10)" />
        <stop offset="100%" stopColor="rgba(0,0,0,0.10)" />
      </linearGradient>
    </defs>
  );
}

/** A full-stage grain and wash overlay. Sits above the art, below the UI. */
export function PaperOverlay({ width, height }: { width: number; height: number }) {
  return (
    <g pointerEvents="none">
      <rect width={width} height={height} filter="url(#paperGrain)" opacity={0.9} />
      <rect width={width} height={height} fill={C.ink} opacity={0.012} />
    </g>
  );
}