import { C, ink } from './palette';

/**
 * The shared filter set. Mounted once at the root of the stage SVG.
 *
 * `paperGrain` is the single most important filter in the project: flat vector
 * fills read as painted rather than as clip art mostly because of the fine
 * noise and the slightly soft, doubled edge.
 *
 * The overhaul adds material patterns (brick courses, roof tiles, planks,
 * paving, wallpaper) and light gradients (sun, window glass, brass, warm
 * directional wash) so surfaces carry texture and light instead of reading
 * as flat colour blocks. Patterns are ink linework at low opacity laid over
 * a base fill, so one pattern serves every tint of a material.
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

      {/* Gentle blur for foreground framing and steam. */}
      <filter id="softBlur" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="3.2" />
      </filter>
      <filter id="steamBlur" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="5" />
      </filter>

      {/* Sun and lamp glow. */}
      <radialGradient id="glowGold" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor={C.goldPale} stopOpacity="0.85" />
        <stop offset="100%" stopColor={C.goldPale} stopOpacity="0" />
      </radialGradient>

      {/* The sun itself: hot core falling off to a warm halo. */}
      <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor={C.sunCore} stopOpacity="0.95" />
        <stop offset="28%" stopColor={C.warmLight} stopOpacity="0.55" />
        <stop offset="100%" stopColor={C.warmLight} stopOpacity="0" />
      </radialGradient>

      {/* Warm directional light, raking in from the upper right. */}
      <linearGradient id="warmWash" x1="1" y1="0" x2="0.15" y2="1">
        <stop offset="0%" stopColor={C.warmLight} stopOpacity="0.26" />
        <stop offset="45%" stopColor={C.warmLight} stopOpacity="0.05" />
        <stop offset="100%" stopColor="#33475E" stopOpacity="0.10" />
      </linearGradient>

      {/* Sky gradient, driven by weather through CSS custom properties. */}
      <linearGradient id="skyGradient" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="var(--sky-top, #A9CDE4)" />
        <stop offset="52%" stopColor="var(--sky-bottom, #DCEDF3)" />
        <stop offset="78%" stopColor="#EDE3C2" stopOpacity="0.75" />
        <stop offset="100%" stopColor="#F2DCB2" stopOpacity="0.9" />
      </linearGradient>
      {/* Interior warmth: lamplight pooling from the upper right of a room */}
      <radialGradient id="roomGlow" cx="72%" cy="18%" r="95%">
        <stop offset="0%" stopColor="#FFE9BE" stopOpacity="0.5" />
        <stop offset="55%" stopColor="#FFE9BE" stopOpacity="0.14" />
        <stop offset="100%" stopColor="#5A4030" stopOpacity="0.20" />
      </radialGradient>
      {/* Shed interior: deep shade under the roof, light at the mouth */}
      <linearGradient id="shedShade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#2E2A24" stopOpacity="0.42" />
        <stop offset="34%" stopColor="#2E2A24" stopOpacity="0.14" />
        <stop offset="100%" stopColor="#FFE9BE" stopOpacity="0.08" />
      </linearGradient>

      {/* Window glass: sky at the top, cooler shade at the bottom. */}
      <linearGradient id="glassGradient" x1="0" y1="0" x2="0.35" y2="1">
        <stop offset="0%" stopColor="#CFE2EA" />
        <stop offset="55%" stopColor={C.glass} />
        <stop offset="100%" stopColor={C.glassDeep} />
      </linearGradient>
      <linearGradient id="glassWarmGradient" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#F7DCAC" />
        <stop offset="100%" stopColor={C.glassWarm} />
      </linearGradient>

      {/* Brass, for the urn and fittings. */}
      <linearGradient id="brassGradient" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor={C.brassDeep} />
        <stop offset="30%" stopColor={C.goldPale} />
        <stop offset="58%" stopColor={C.brass} />
        <stop offset="100%" stopColor={C.brassDeep} />
      </linearGradient>

      {/* Hill shading: lit crest, cooler foot. */}
      <linearGradient id="hillShade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.16" />
        <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0" />
        <stop offset="100%" stopColor={C.ink} stopOpacity="0.12" />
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

      {/* The vignette that keeps a scene's edges from feeling cropped off. */}
      <radialGradient id="vignette" cx="50%" cy="44%" r="78%">
        <stop offset="58%" stopColor={C.navyDeep} stopOpacity="0" />
        <stop offset="88%" stopColor={C.navyDeep} stopOpacity="0.10" />
        <stop offset="100%" stopColor={C.navyDeep} stopOpacity="0.26" />
      </radialGradient>


      {/* ---- Second pass: unified light & graded ground ---- */}
      <filter id="farBlur" x="-5%" y="-5%" width="110%" height="110%">
        <feGaussianBlur stdDeviation="1.6" />
      </filter>
      <linearGradient id="meadowGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={C.meadowFar} />
        <stop offset="38%" stopColor={C.meadow} />
        <stop offset="100%" stopColor={C.meadowNear} />
      </linearGradient>
      <linearGradient id="hillFarGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#B4C8A2" />
        <stop offset="100%" stopColor={C.hillFar} />
      </linearGradient>
      <linearGradient id="hillMidGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#9DBA86" />
        <stop offset="100%" stopColor={C.hillMid} />
      </linearGradient>
      <linearGradient id="hillNearGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#7FA465" />
        <stop offset="100%" stopColor={C.hillDeep} />
      </linearGradient>
      <radialGradient id="canopyGrad" cx="68%" cy="26%" r="80%">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
        <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.04" />
        <stop offset="100%" stopColor={C.ink} stopOpacity="0.22" />
      </radialGradient>
      <linearGradient id="roofGrad" x1="0" y1="0" x2="1" y2="0.55">
        <stop offset="0%" stopColor="#2C3A41" />
        <stop offset="52%" stopColor={C.roof} />
        <stop offset="100%" stopColor="#4E6268" />
      </linearGradient>
      <linearGradient id="wallGrad" x1="0" y1="0" x2="1" y2="0.35">
        <stop offset="0%" stopColor={C.ink} stopOpacity="0.20" />
        <stop offset="42%" stopColor={C.ink} stopOpacity="0" />
        <stop offset="100%" stopColor="#FFF0D2" stopOpacity="0.16" />
      </linearGradient>
      <linearGradient id="platformGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#D8C8A8" />
        <stop offset="30%" stopColor={C.platformWarm} />
        <stop offset="100%" stopColor="#AC9A7C" />
      </linearGradient>
      <linearGradient id="coatShade" x1="0" y1="0" x2="1" y2="0.25">
        <stop offset="0%" stopColor={C.ink} stopOpacity="0.26" />
        <stop offset="38%" stopColor={C.ink} stopOpacity="0.02" />
        <stop offset="78%" stopColor="#FFF2D4" stopOpacity="0.14" />
        <stop offset="100%" stopColor="#FFF2D4" stopOpacity="0.02" />
      </linearGradient>
      <pattern id="grassSpeckle" width="54" height="34" patternUnits="userSpaceOnUse">
        <path d="M 8 30 q 2 -9 6 -13 M 22 32 q 0 -10 4 -15 M 40 30 q 3 -8 7 -11" stroke={ink(0.13)} strokeWidth="1.7" fill="none" strokeLinecap="round" />
        <path d="M 15 33 q 1 -7 5 -10 M 33 33 q 2 -8 6 -11 M 49 32 q 0 -7 3 -10" stroke="rgba(255,246,214,0.16)" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        <circle cx="28" cy="12" r="1.5" fill="rgba(255,246,214,0.18)" />
        <circle cx="6" cy="16" r="1.3" fill={ink(0.10)} />
      </pattern>
      <pattern id="stoneSpeckle" width="46" height="30" patternUnits="userSpaceOnUse">
        <circle cx="9" cy="9" r="1.8" fill={ink(0.10)} />
        <circle cx="30" cy="20" r="2.2" fill={ink(0.08)} />
        <circle cx="40" cy="7" r="1.4" fill="rgba(255,248,232,0.20)" />
        <path d="M 4 25 q 10 -3 20 0 M 26 13 q 9 -2 16 1" stroke={ink(0.07)} strokeWidth="1.4" fill="none" />
      </pattern>

      {/* ---------------- Material patterns ----------------
          Each is ink/cream linework at low opacity, laid over a base fill. */}

      {/* Brick courses, stretcher bond. */}
      <pattern id="brickPattern" width="46" height="18" patternUnits="userSpaceOnUse">
        <path d="M 0 0.75 H 46 M 0 9.75 H 46" stroke={ink(0.16)} strokeWidth="1.5" />
        <path d="M 12 0 V 9 M 35 0 V 9 M 0 9 V 18 M 23 9 V 18 M 46 9 V 18" stroke={ink(0.13)} strokeWidth="1.5" />
        <path d="M 0 2.2 H 46" stroke="rgba(255,248,232,0.14)" strokeWidth="1" />
      </pattern>

      {/* Roof tiles: overlapping scalloped rows. */}
      <pattern id="roofTiles" width="30" height="17" patternUnits="userSpaceOnUse">
        <path d="M 0 17 A 15 12 0 0 1 30 17" fill="none" stroke={ink(0.20)} strokeWidth="2" />
        <path d="M -15 8.5 A 15 12 0 0 1 15 8.5 M 15 8.5 A 15 12 0 0 1 45 8.5" fill="none" stroke={ink(0.14)} strokeWidth="2" />
        <path d="M 0 14.5 A 15 12 0 0 1 30 14.5" fill="none" stroke="rgba(255,248,232,0.10)" strokeWidth="1.2" />
      </pattern>

      {/* Vertical wood planks with grain ticks. */}
      <pattern id="woodPlanks" width="34" height="90" patternUnits="userSpaceOnUse">
        <path d="M 0.75 0 V 90 M 17 0 V 90" stroke={ink(0.15)} strokeWidth="1.6" />
        <path d="M 8 8 q 2 22 -1 44 M 25 34 q -2 20 1 40 M 9 62 q 1 14 0 24" stroke={ink(0.08)} strokeWidth="1.4" fill="none" />
        <circle cx="26" cy="18" r="1.7" fill={ink(0.14)} />
      </pattern>

      {/* Horizontal weatherboarding, for shed walls. */}
      <pattern id="weatherboard" width="80" height="16" patternUnits="userSpaceOnUse">
        <path d="M 0 15.2 H 80" stroke={ink(0.18)} strokeWidth="1.8" />
        <path d="M 0 12.6 H 80" stroke="rgba(255,248,232,0.12)" strokeWidth="1.2" />
      </pattern>

      {/* Platform paving slabs. */}
      <pattern id="paving" width="92" height="46" patternUnits="userSpaceOnUse">
        <path d="M 0 0.75 H 92 M 0 23.75 H 92" stroke={ink(0.10)} strokeWidth="1.6" />
        <path d="M 24 0 V 23 M 70 0 V 23 M 0 23 V 46 M 47 23 V 46 M 92 23 V 46" stroke={ink(0.09)} strokeWidth="1.6" />
        <circle cx="58" cy="12" r="1.6" fill={ink(0.08)} />
        <circle cx="14" cy="34" r="1.3" fill={ink(0.07)} />
        <circle cx="82" cy="38" r="1.8" fill={ink(0.06)} />
      </pattern>

      {/* Waiting-room wallpaper: a small sprig dot on a diamond grid. */}
      <pattern id="wallpaper" width="44" height="44" patternUnits="userSpaceOnUse">
        <circle cx="11" cy="11" r="2" fill={ink(0.07)} />
        <circle cx="33" cy="33" r="2" fill={ink(0.07)} />
        <path d="M 33 6 q 3 4 0 8 q -3 -4 0 -8 M 11 28 q 3 4 0 8 q -3 -4 0 -8" fill={ink(0.05)} />
      </pattern>

      {/* Corrugated iron, for the goods-shed roof. */}
      <pattern id="corrugated" width="18" height="60" patternUnits="userSpaceOnUse">
        <path d="M 4 0 V 60" stroke="rgba(255,248,232,0.13)" strokeWidth="3" />
        <path d="M 13 0 V 60" stroke={ink(0.16)} strokeWidth="3" />
      </pattern>
    </defs>
  );
}

/** A full-stage grain and wash overlay. Sits above the art, below the UI. */
export function PaperOverlay({ width, height }: { width: number; height: number }) {
  return (
    <g pointerEvents="none">
      {/* Warm light raking across the whole diorama. */}
      <rect width={width} height={height} fill="url(#warmWash)" />
      <rect width={width} height={height} filter="url(#paperGrain)" opacity={0.95} />
      <rect width={width} height={height} filter="url(#paperFibre)" opacity={0.8} />
      <rect width={width} height={height} fill={C.ink} opacity={0.012} />
      <rect width={width} height={height} fill="url(#vignette)" />
    </g>
  );
}
