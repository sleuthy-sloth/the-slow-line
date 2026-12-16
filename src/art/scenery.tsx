import { C, ink } from './palette';

/**
 * Shared scenery kit for the diorama: trees, hedges, fences, birds, steam
 * and the soft foreground framing that makes a zone feel looked-into rather
 * than looked-at. Everything is layered cut paper — a dark silhouette, a
 * mid tone, then a few lit flecks on the sun side (upper right).
 *
 * Animated pieces carry a CSS class on an inner group (see the `anim-*`
 * rules in styles.css); the outer group owns the position transform, since
 * a CSS transform would override the attribute.
 */

/** A round-headed village tree: trunk, three canopy tones, lit flecks. */
export function Tree({
  x,
  y,
  scale = 1,
  tone = 'near',
  blossom = false,
  swayDelay = 0,
}: {
  x: number;
  y: number;
  scale?: number;
  tone?: 'far' | 'mid' | 'near';
  blossom?: boolean;
  swayDelay?: number;
}) {
  const dark = tone === 'far' ? C.hillHazeBlue : tone === 'mid' ? C.hillMid : C.leafDeep;
  const mid = tone === 'far' ? C.hillHaze : tone === 'mid' ? C.leaf : C.hedge;
  const lit = tone === 'far' ? '#CBDCC6' : tone === 'mid' ? C.leafPale : C.leafLight;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="2" cy="2" rx="34" ry="5" fill={ink(0.13)} />
      {/* Trunk with a fork */}
      <path
        d="M -4 0 C -3 -26, -5 -44, -14 -62 L -8 -66 C -2 -52, 0 -44, 2 -38 C 4 -50, 10 -60, 18 -68 L 22 -63 C 12 -50, 7 -34, 6 0 Z"
        fill={tone === 'far' ? C.stoneDeep : C.woodDeep}
      />
      <g className="anim-sway" style={{ animationDelay: `${swayDelay}s` }}>
        <circle cx="-26" cy="-78" r="30" fill={dark} />
        <circle cx="24" cy="-84" r="34" fill={dark} />
        <circle cx="0" cy="-104" r="38" fill={mid} />
        <circle cx="-30" cy="-96" r="24" fill={mid} />
        <circle cx="30" cy="-104" r="26" fill={mid} />
        <circle cx="12" cy="-122" r="24" fill={lit} opacity="0.9" />
        <circle cx="-14" cy="-116" r="17" fill={lit} opacity="0.75" />
        {/* Sun flecks */}
        <g fill={blossom ? C.blossom : C.leafLight} opacity="0.85">
          <circle cx="26" cy="-118" r="4.5" />
          <circle cx="40" cy="-96" r="3.6" />
          <circle cx="4" cy="-132" r="3.8" />
          <circle cx="-30" cy="-104" r="3.2" />
          {blossom && (
            <>
              <circle cx="-8" cy="-96" r="4.2" fill={C.blossomDeep} />
              <circle cx="18" cy="-88" r="3.6" fill={C.blossomDeep} />
              <circle cx="-38" cy="-84" r="3.4" />
            </>
          )}
        </g>
      </g>
    </g>
  );
}

/** A hedge bush: overlapping scallops with a lit top edge. */
export function Bush({
  x,
  y,
  scale = 1,
  tone = 'near',
  flowers = false,
}: {
  x: number;
  y: number;
  scale?: number;
  tone?: 'mid' | 'near';
  flowers?: boolean;
}) {
  const dark = tone === 'mid' ? C.hillMid : C.hedgeDeep;
  const mid = tone === 'mid' ? C.leafPale : C.hedge;
  const lit = tone === 'mid' ? C.leafLight : C.leafWarm;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="0" cy="2" rx="52" ry="6" fill={ink(0.13)} />
      <path
        d="M -56 0 a 20 17 0 0 1 14 -30 a 24 20 0 0 1 30 -14 a 26 21 0 0 1 34 2 a 22 18 0 0 1 30 16 a 18 15 0 0 1 6 26 Z"
        fill={dark}
      />
      <path
        d="M -44 -6 a 18 15 0 0 1 16 -24 a 22 18 0 0 1 30 -10 a 20 16 0 0 1 26 8 a 16 13 0 0 1 10 22 q -40 8 -82 4 Z"
        fill={mid}
      />
      <g fill={lit} opacity="0.8">
        <circle cx="18" cy="-34" r="7" />
        <circle cx="-6" cy="-40" r="6" />
        <circle cx="38" cy="-24" r="5.5" />
      </g>
      {flowers && (
        <g>
          <circle cx="-24" cy="-22" r="3.4" fill={C.blossom} />
          <circle cx="6" cy="-30" r="3.2" fill={C.cream} />
          <circle cx="28" cy="-16" r="3.4" fill={C.gold} />
          <circle cx="-38" cy="-12" r="3" fill={C.cream} />
        </g>
      )}
    </g>
  );
}

/** A run of post-and-rail fencing, slightly uneven like the real thing. */
export function Fence({
  x,
  y,
  posts = 6,
  gap = 64,
  scale = 1,
  tone = C.woodDeep,
}: {
  x: number;
  y: number;
  posts?: number;
  gap?: number;
  scale?: number;
  tone?: string;
}) {
  const w = (posts - 1) * gap;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity="0.92">
      <path d={`M -8 -34 Q ${w / 2} -29 ${w + 8} -35`} stroke={tone} strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d={`M -8 -16 Q ${w / 2} -12 ${w + 8} -17`} stroke={tone} strokeWidth="4.5" fill="none" strokeLinecap="round" opacity="0.85" />
      {Array.from({ length: posts }, (_, i) => (
        <g key={i} transform={`translate(${i * gap} 0) rotate(${((i * 37) % 5) - 2})`}>
          <rect x="-4" y="-46" width="8" height="46" rx="2" fill={tone} />
          <path d="M -4 -46 L 0 -52 L 4 -46 Z" fill={tone} />
        </g>
      ))}
    </g>
  );
}

/** The sun, low and warm in the upper right; dimmed by weather. */
export function Sun({ x = 1330, y = 150, strength = 1 }: { x?: number; y?: number; strength?: number }) {
  if (strength <= 0.03) return null;
  return (
    <g transform={`translate(${x} ${y})`} opacity={strength} pointerEvents="none">
      <circle r="230" fill="url(#sunGlow)" className="anim-glow" />
      <circle r="46" fill={C.sunCore} opacity="0.9" />
      <circle r="46" fill="none" stroke={C.warmLight} strokeWidth="3" opacity="0.5" />
    </g>
  );
}

/** A small skein of birds crossing the sky, slowly, forever. */
export function Birds({ y = 150, duration = 85, delay = 0 }: { y?: number; duration?: number; delay?: number }) {
  const birds: Array<[number, number, number]> = [
    [0, 0, 1],
    [52, 18, 0.8],
    [98, -6, 0.9],
    [140, 24, 0.7],
    [-46, 26, 0.75],
  ];
  return (
    <g transform={`translate(0 ${y})`} opacity="0.55" pointerEvents="none">
      <g
        className="anim-bird-flight"
        style={{ animationDuration: `${duration}s`, animationDelay: `${delay}s` }}
      >
        {birds.map(([bx, by, s], i) => (
          <g key={i} transform={`translate(${bx} ${by}) scale(${s})`}>
            <path
              className="anim-bird-flap"
              style={{ animationDelay: `${i * 0.22}s` }}
              d="M -13 0 Q -6 -7 0 0 Q 6 -7 13 0"
              stroke={C.inkSoft}
              strokeWidth="2.6"
              fill="none"
              strokeLinecap="round"
            />
          </g>
        ))}
      </g>
    </g>
  );
}

/**
 * Rising steam or chimney smoke: soft puffs that swell, drift and fade.
 * `tone` is 'steam' (pale) or 'smoke' (greyer, for the stove chimney).
 */
export function SteamPuffs({
  x,
  y,
  scale = 1,
  tone = 'steam',
  count = 5,
}: {
  x: number;
  y: number;
  scale?: number;
  tone?: 'steam' | 'smoke';
  count?: number;
}) {
  const fill = tone === 'steam' ? '#FFFFFF' : '#C9CFD2';
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} pointerEvents="none" filter="url(#steamBlur)">
      {Array.from({ length: count }, (_, i) => (
        <circle
          key={i}
          className="anim-steam"
          style={{ animationDelay: `${(i * 3.6) / count}s` }}
          cx={(i % 3 - 1) * 5}
          cy={0}
          r={7 + (i % 3) * 2.5}
          fill={fill}
          opacity="0"
        />
      ))}
    </g>
  );
}

/** A milk churn, the halt's most faithful resident. */
export function MilkChurn({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} filter="url(#cutShadow)">
      <ellipse cx="0" cy="1" rx="17" ry="3.6" fill={ink(0.15)} />
      <path d="M -13 0 L -11 -34 Q -11 -42 -6 -46 L -6 -52 L 6 -52 L 6 -46 Q 11 -42 11 -34 L 13 0 Z" fill={C.railHi} />
      <path d="M -13 0 L -11 -34 Q -11 -42 -6 -46 L -2 -46 L -3 0 Z" fill="#FFFFFF" opacity="0.35" />
      <rect x="-8" y="-58" width="16" height="7" rx="3" fill={C.rail} />
      <path d="M -11 -30 H 11 M -12 -12 H 12" stroke={ink(0.14)} strokeWidth="2.4" />
      <path d="M -11 -40 Q -19 -38 -18 -30 M 11 -40 Q 19 -38 18 -30" stroke={C.rail} strokeWidth="3" fill="none" />
    </g>
  );
}

/** A slatted crate with stencilled lettering. */
export function Crate({
  x,
  y,
  w = 76,
  h = 62,
  label,
  tone = C.wood,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  label?: string;
  tone?: string;
}) {
  return (
    <g transform={`translate(${x} ${y})`} filter="url(#cutShadow)">
      <rect x={-w / 2} y={-h} width={w} height={h} rx="3" fill={tone} />
      <rect x={-w / 2} y={-h} width={w} height={h} rx="3" fill="url(#woodPlanks)" />
      <path
        d={`M ${-w / 2} ${-h} L ${w / 2} 0 M ${w / 2} ${-h} L ${-w / 2} 0`}
        stroke={ink(0.13)}
        strokeWidth="5"
      />
      <rect x={-w / 2} y={-h} width={w} height="7" fill={ink(0.14)} />
      <rect x={-w / 2} y="-7" width={w} height="7" fill={ink(0.14)} />
      {label && (
        <text
          x="0"
          y={-h / 2 + 5}
          textAnchor="middle"
          fontFamily="var(--font-display)"
          fontSize="15"
          letterSpacing="2"
          fill={C.cream}
          opacity="0.85"
        >
          {label}
        </text>
      )}
    </g>
  );
}

/** A barrel with iron hoops. */
export function Barrel({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} filter="url(#cutShadow)">
      <ellipse cx="0" cy="1" rx="24" ry="4" fill={ink(0.15)} />
      <path d="M -20 0 C -26 -22, -26 -44, -19 -64 L 19 -64 C 26 -44, 26 -22, 20 0 Z" fill={C.woodWarm} />
      <path d="M -20 0 C -26 -22, -26 -44, -19 -64 L -8 -64 C -13 -42, -13 -20, -9 0 Z" fill={C.woodPale} opacity="0.55" />
      <ellipse cx="0" cy="-64" rx="19" ry="5" fill={C.woodPale} />
      <path d="M -23 -14 Q 0 -9 23 -14 M -25 -34 Q 0 -29 25 -34 M -22 -54 Q 0 -49 22 -54" stroke={C.roofDeep} strokeWidth="4" fill="none" opacity="0.75" />
    </g>
  );
}

/** A platform lamp with a warm, gently breathing glow. */
export function LampPost({ x, y, scale = 1, lit = true }: { x: number; y: number; scale?: number; lit?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="0" cy="2" rx="20" ry="4" fill={ink(0.14)} />
      <path d="M -9 0 L -5 -16 L 5 -16 L 9 0 Z" fill={C.roofDeep} />
      <rect x="-3.5" y="-196" width="7" height="182" rx="3" fill={C.roof} />
      <rect x="-7" y="-128" width="14" height="6" rx="3" fill={C.roofDeep} />
      {/* Ladder rest */}
      <path d="M -3 -168 L -26 -176" stroke={C.roof} strokeWidth="4" strokeLinecap="round" />
      {/* Lantern */}
      <g transform="translate(0 -196)">
        {lit && <circle r="52" fill="url(#glowGold)" className="anim-glow" opacity="0.75" />}
        <path d="M -15 0 L 15 0 L 11 -34 L -11 -34 Z" fill={lit ? 'url(#glassWarmGradient)' : C.glass} />
        <path d="M -15 0 L 15 0 L 11 -34 L -11 -34 Z" fill="none" stroke={C.roofDeep} strokeWidth="3.5" />
        <line x1="0" y1="0" x2="0" y2="-34" stroke={C.roofDeep} strokeWidth="2.4" />
        <path d="M -19 -34 L 19 -34 L 8 -48 L -8 -48 Z" fill={C.roofDeep} />
        <circle cy="-52" r="4" fill={C.roofDeep} />
        {lit && <circle cy="-17" r="5.5" fill={C.sunCore} className="anim-flicker" />}
      </g>
    </g>
  );
}

/**
 * Soft, out-of-focus foliage in the near corners — the framing device that
 * turns a flat backdrop into a place you're standing in. Kept to the edges
 * so it never covers passengers or bubbles.
 */
export function ForegroundCorners({ tone = 'near' }: { tone?: 'near' | 'dark' }) {
  const dark = tone === 'dark' ? '#2E4034' : C.hedgeDeep;
  const mid = tone === 'dark' ? '#3A5040' : C.leafDeep;
  return (
    <g pointerEvents="none" filter="url(#softBlur)" opacity="0.92">
      {/* Bottom-left thicket */}
      <g>
        <circle cx="-30" cy="920" r="120" fill={dark} />
        <circle cx="90" cy="945" r="105" fill={dark} />
        <circle cx="30" cy="880" r="72" fill={mid} />
        <circle cx="150" cy="915" r="58" fill={mid} opacity="0.9" />
        <g fill={C.leafWarm} opacity="0.55">
          <circle cx="70" cy="862" r="13" />
          <circle cx="132" cy="892" r="10" />
          <circle cx="16" cy="842" r="9" />
        </g>
      </g>
      {/* Bottom-right thicket */}
      <g>
        <circle cx="1635" cy="925" r="125" fill={dark} />
        <circle cx="1510" cy="950" r="100" fill={dark} />
        <circle cx="1575" cy="878" r="70" fill={mid} />
        <circle cx="1462" cy="918" r="54" fill={mid} opacity="0.9" />
        <g fill={C.leafWarm} opacity="0.5">
          <circle cx="1540" cy="858" r="12" />
          <circle cx="1480" cy="890" r="9" />
        </g>
      </g>
      {/* Overhanging branch, top-left */}
      <g className="anim-sway" style={{ animationDuration: '9s' }}>
        <path d="M -20 -14 Q 130 26 250 6" stroke={C.woodDeep} strokeWidth="13" fill="none" strokeLinecap="round" />
        <circle cx="36" cy="16" r="46" fill={dark} />
        <circle cx="118" cy="30" r="40" fill={mid} />
        <circle cx="196" cy="16" r="32" fill={dark} />
        <circle cx="86" cy="52" r="26" fill={mid} opacity="0.9" />
        <g fill={C.leafWarm} opacity="0.5">
          <circle cx="140" cy="18" r="10" />
          <circle cx="64" cy="40" r="8" />
        </g>
      </g>
    </g>
  );
}

/** Dust motes drifting in a shaft of light (waiting room, bookstall). */
export function Motes({ x, y, w = 220, h = 260, count = 14 }: { x: number; y: number; w?: number; h?: number; count?: number }) {
  return (
    <g transform={`translate(${x} ${y})`} pointerEvents="none">
      {Array.from({ length: count }, (_, i) => (
        <circle
          key={i}
          className="anim-mote"
          style={{ animationDelay: `${(i % 7) * 1.3}s`, animationDuration: `${7 + (i % 5)}s` }}
          cx={((i * 61) % w) - w / 2}
          cy={((i * 83) % h) - h / 2}
          r={1.6 + (i % 3) * 0.8}
          fill={C.warmLight}
          opacity="0.5"
        />
      ))}
    </g>
  );
}
