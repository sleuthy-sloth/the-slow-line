import { C, ink } from './palette';

/**
 * Shared SVG defs for the interactive layer over the painted backgrounds:
 * figure shading, train glass and steam, glow/wash/vignette grades, and the
 * paper grain that ties drawn figures into the painting.
 */
export function ArtDefs() {
  return (
    <defs>
      <filter id="paperGrain" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves={4} seed={7} result="noise" />
        <feColorMatrix
          in="noise"
          type="matrix"
          values="0 0 0 0 0.18
                  0 0 0 0 0.19
                  0 0 0 0 0.17
                  0 0 0 0.07 0"
        />
      </filter>

      {/* Coarser fibre flecks, for the second grain pass. */}
      <filter id="paperFibre" x="-5%" y="-5%" width="110%" height="110%">

        <feTurbulence type="fractalNoise" baseFrequency="0.16 0.55" numOctaves={2} seed={31} result="noise" />
        <feColorMatrix
          in="noise"
          type="matrix"
          values="0 0 0 0 0.99
                  0 0 0 0 0.96
                  0 0 0 0 0.88
                  0 0 0 0.05 0"
        />
      </filter>

      {/* Coarse wash, for skies and large hills. */}

      <filter id="figureShadow" x="-40%" y="-40%" width="180%" height="200%">
        <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor={C.ink} floodOpacity="0.22" />
      </filter>

      {/* Panels: raised paper with a soft under-shadow. */}

      <filter id="steamBlur" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="5" />
      </filter>

      {/* Sun and lamp glow. */}
      <radialGradient id="glowGold" cx="50%" cy="50%" r="50%">

        <stop offset="0%" stopColor={C.goldPale} stopOpacity="0.85" />
        <stop offset="100%" stopColor={C.goldPale} stopOpacity="0" />
      </radialGradient>

      {/* The sun itself: hot core falling off to a warm halo. */}

      <linearGradient id="warmWash" x1="1" y1="0" x2="0.15" y2="1">
        <stop offset="0%" stopColor={C.warmLight} stopOpacity="0.26" />
        <stop offset="45%" stopColor={C.warmLight} stopOpacity="0.05" />
        <stop offset="100%" stopColor="#33475E" stopOpacity="0.10" />
      </linearGradient>

      {/* Sky gradient, driven by weather through CSS custom properties. */}

      <linearGradient id="glassWarmGradient" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#F7DCAC" />
        <stop offset="100%" stopColor={C.glassWarm} />
      </linearGradient>

      {/* Brass, for the urn and fittings. */}

      <radialGradient id="vignette" cx="50%" cy="44%" r="78%">
        <stop offset="58%" stopColor={C.navyDeep} stopOpacity="0" />
        <stop offset="88%" stopColor={C.navyDeep} stopOpacity="0.10" />
        <stop offset="100%" stopColor={C.navyDeep} stopOpacity="0.26" />
      </radialGradient>


      {/* ---- Second pass: unified light & graded ground ---- */}

      <radialGradient id="canopyGrad" cx="68%" cy="26%" r="80%">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
        <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.04" />
        <stop offset="100%" stopColor={C.ink} stopOpacity="0.22" />
      </radialGradient>

      <linearGradient id="wallGrad" x1="0" y1="0" x2="1" y2="0.35">
        <stop offset="0%" stopColor={C.ink} stopOpacity="0.20" />
        <stop offset="42%" stopColor={C.ink} stopOpacity="0" />
        <stop offset="100%" stopColor="#FFF0D2" stopOpacity="0.16" />
      </linearGradient>

      <linearGradient id="coatShade" x1="0" y1="0" x2="1" y2="0.25">
        <stop offset="0%" stopColor={C.ink} stopOpacity="0.26" />
        <stop offset="38%" stopColor={C.ink} stopOpacity="0.02" />
        <stop offset="78%" stopColor="#FFF2D4" stopOpacity="0.14" />
        <stop offset="100%" stopColor="#FFF2D4" stopOpacity="0.02" />
      </linearGradient>

      <pattern id="woodPlanks" width="34" height="90" patternUnits="userSpaceOnUse">
        <path d="M 0.75 0 V 90 M 17 0 V 90" stroke={ink(0.15)} strokeWidth="1.6" />
        <path d="M 8 8 q 2 22 -1 44 M 25 34 q -2 20 1 40 M 9 62 q 1 14 0 24" stroke={ink(0.08)} strokeWidth="1.4" fill="none" />
        <circle cx="26" cy="18" r="1.7" fill={ink(0.14)} />
      </pattern>

    </defs>
  );
}

/** Grain and warm wash over the whole scene, below the UI chrome. */
export function PaperOverlay({ width, height }: { width: number; height: number }) {
  return (
    <g pointerEvents="none">
      <rect width={width} height={height} fill="url(#warmWash)" opacity={0.55} />
      <rect width={width} height={height} filter="url(#paperGrain)" opacity={0.7} />
      <rect width={width} height={height} filter="url(#paperFibre)" opacity={0.55} />
      <rect width={width} height={height} fill={C.ink} opacity={0.012} />
    </g>
  );
}
