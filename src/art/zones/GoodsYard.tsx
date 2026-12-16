import { C, ink } from '../palette';
import { Flowers, Tuft, hillPath } from '../Stage';
import type { ZoneArtProps } from './Platform';
import { Backdrop, PlatformSlab, Track } from './Platform';
import { Figure } from '../Crowd';
import { Barrel, Bush, Crate, Fence, ForegroundCorners, LampPost, Motes, Tree } from '../scenery';

const BOOK_COLOURS = ['#8C6BA8', '#5A8BA6', '#B0664F', '#4E7357', '#C9A45B', '#7A4A56', '#3E5C6B', '#A9713F'];

/** One shelf of books: varied heights, a leaning volume, a gap with a plant. */
function BookShelf({ x, y, w, seed }: { x: number; y: number; w: number; seed: number }) {
  const books: Array<{ bx: number; bw: number; bh: number; fill: string; lean?: number }> = [];
  let bx = 0;
  let i = 0;
  while (bx < w - 10) {
    const bw = 6 + ((seed + i * 7) % 5);
    const bh = 24 + ((seed * 3 + i * 11) % 13);
    books.push({
      bx,
      bw,
      bh,
      fill: BOOK_COLOURS[(seed + i * 3) % BOOK_COLOURS.length],
      lean: (seed + i) % 9 === 4 ? -9 : undefined,
    });
    bx += bw + 1.6;
    i += 1;
    if ((seed + i) % 11 === 6) bx += 13; // a breathing gap
  }
  return (
    <g transform={`translate(${x} ${y})`}>
      {books.map((b, bi) => (
        <g key={bi} transform={b.lean ? `rotate(${b.lean} ${b.bx + b.bw} 0)` : undefined}>
          <rect x={b.bx} y={-b.bh} width={b.bw} height={b.bh} rx="1" fill={b.fill} />
          <rect x={b.bx} y={-b.bh + 4} width={b.bw} height="2.2" fill={C.goldPale} opacity="0.75" />
          <rect x={b.bx} y={-7} width={b.bw} height="2" fill={ink(0.18)} />
        </g>
      ))}
      <rect x="-3" y="0" width={w + 6} height="5" rx="1.6" fill={C.woodWarm} />
      <rect x="-3" y="0" width={w + 6} height="1.8" fill={C.woodPale} opacity="0.7" />
    </g>
  );
}

/**
 * The goods yard: open shed, stacked crates, the loading dock and the
 * bookstall's three walls of shelving once Bert leases the parcel office.
 * A stone viaduct carries the line away behind it all.
 */
export function GoodsYardZone({ weather, restore, bookstallOpen }: ZoneArtProps) {
  return (
    <g>
      <Backdrop weather={weather} hills={1.4} />

      {/* Ridge and viaduct, so this zone reads as the far end of the line */}
      <path d={hillPath(-60, 540, 820, 185, 0.9)} fill={C.hillMid} opacity="0.95" />
      <path d={hillPath(-60, 540, 820, 185, 0.9)} fill="url(#grassSpeckle)" opacity="0.6" />
      <path d={hillPath(880, 540, 800, 155, 2.2)} fill={C.hillMid} opacity="0.9" />
      <path d={hillPath(880, 540, 800, 155, 2.2)} fill="url(#hillShade)" />
      <g transform="translate(96 372)">
        {/* Deck and parapet */}
        <rect x="-16" y="-34" width="724" height="30" fill={C.stone} />
        <rect x="-16" y="-34" width="724" height="30" fill="url(#brickPattern)" opacity="0.55" />
        <rect x="-16" y="-42" width="724" height="10" rx="2" fill={C.stonePale} />
        {/* Piers with real arches between them */}
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <rect x={i * 168} y="-4" width="40" height="168" fill={C.stone} />
            <rect x={i * 168} y="-4" width="40" height="168" fill="url(#brickPattern)" opacity="0.5" />
            <rect x={i * 168} y="-4" width="11" height="168" fill={ink(0.12)} />
            <rect x={i * 168 - 4} y="-12" width="48" height="12" rx="2" fill={C.stonePale} />
          </g>
        ))}
        {[0, 1, 2, 3].map((i) => (
          <path
            key={i}
            d={`M ${40 + i * 168} 164 L ${40 + i * 168} 66 A 64 58 0 0 1 ${168 + i * 168} 66 L ${168 + i * 168} 164 Z`}
            fill={C.hillNear}
            opacity="0.85"
          />
        ))}
        {[0, 1, 2, 3].map((i) => (
          <path
            key={i}
            d={`M ${40 + i * 168} 66 A 64 58 0 0 1 ${168 + i * 168} 66`}
            fill="none"
            stroke={C.stoneDeep}
            strokeWidth="9"
          />
        ))}
        {/* A distant train crossing, just its smoke and rooftops */}
        <g opacity="0.8">
          <rect x="430" y="-66" width="120" height="22" rx="4" fill={C.roofDeep} />
          <rect x="440" y="-60" width="16" height="11" fill={C.glassWarm} />
          <rect x="464" y="-60" width="16" height="11" fill={C.glassWarm} />
          <rect x="488" y="-60" width="16" height="11" fill={C.glassWarm} />
          <rect x="556" y="-62" width="52" height="18" rx="4" fill={C.ink} />
          <circle cx="592" cy="-78" r="10" fill="#FFFFFF" opacity="0.75" />
          <circle cx="612" cy="-90" r="13" fill="#FFFFFF" opacity="0.55" />
          <circle cx="638" cy="-102" r="16" fill="#FFFFFF" opacity="0.38" />
        </g>
      </g>
      <Tree x={124} y={612} scale={0.95} swayDelay={0.9} />
      <Tree x={1120} y={600} scale={0.8} tone="mid" />
      <Bush x={300} y={640} scale={0.85} />
      <Fence x={1180} y={652} posts={4} gap={56} scale={0.85} />

      <Track y={700} />
      <PlatformSlab y={764} weather={weather} />

      {/* Goods shed, open to the track */}
      <g transform="translate(360 430)">
        <ellipse cx="310" cy="282" rx="345" ry="14" fill={ink(0.16)} />
        {/* Back wall: weatherboard in warm shade, deep under the roof */}
        <rect x="0" y="0" width="620" height="272" fill="#D8C6A4" />
        <rect x="0" y="0" width="620" height="272" fill="url(#weatherboard)" />
        <rect x="0" y="0" width="620" height="272" fill="url(#woodPlanks)" opacity="0.35" />
        <rect x="0" y="0" width="620" height="272" fill="url(#shedShade)" />
        <rect x="0" y="0" width="200" height="272" fill={ink(0.10)} />
        <rect x="430" y="0" width="190" height="272" fill="rgba(255,233,190,0.10)" />
        {/* Vertical battens and rust weep streaks under the eaves */}
        <g opacity="0.5">
          {Array.from({ length: 9 }, (_, i) => (
            <rect key={i} x={36 + i * 72} y="0" width="7" height="272" fill={ink(0.10)} />
          ))}
          {[90, 250, 470, 580].map((rx, i) => (
            <path key={i} d={`M ${rx} 6 q 3 44 -1 88 q -4 -44 1 -88 Z`} fill={C.brickDeep} opacity="0.16" />
          ))}
        </g>
        {/* Interior floor shadow where wall meets dock */}
        <rect x="0" y="246" width="620" height="26" fill={ink(0.16)} />
        {/* Roof: corrugated iron, rust at the eaves */}
        <path d="M -36 8 L 310 -88 L 656 8 L 656 28 L 310 -68 L -36 28 Z" fill={C.roofTile} />
        <path d="M -36 8 L 310 -88 L 656 8 L 656 28 L 310 -68 L -36 28 Z" fill="url(#corrugated)" />
        <path d="M -36 8 L 310 -88 L 310 -68 L -36 28 Z" fill={ink(0.18)} />
        <path d="M 310 -88 L 656 8 L 656 28 L 310 -68 Z" fill="rgba(255,240,210,0.07)" />
        <path d="M 296 -84 Q 310 -94 324 -84 L 320 -74 L 300 -74 Z" fill={C.roofTileDeep} />
        <rect x="-36" y="24" width="692" height="7" fill={C.brickDeep} opacity="0.45" />
        {/* Gable vent */}
        <g transform="translate(310 -34)">
          <circle r="15" fill={C.roofDeep} />
          <path d="M -11 -6 H 11 M -13 0 H 13 M -11 6 H 11" stroke={C.stonePale} strokeWidth="2.6" />
        </g>
        {/* Eaves beam the roof actually rests on */}
        <rect x="-30" y="18" width="680" height="17" rx="3" fill={C.woodDeep} />
        <rect x="-30" y="18" width="680" height="5" fill={C.woodPale} opacity="0.55" />
        <rect x="-30" y="31" width="680" height="4" fill={ink(0.22)} />
        {/* King-post truss in the gable */}
        <g stroke={C.woodDeep} strokeWidth="9" strokeLinecap="round">
          <path d="M 310 -66 L 310 18" />
          <path d="M 310 -30 L 216 18 M 310 -30 L 404 18" strokeWidth="7" />
        </g>
        {/* Timber posts with stone feet, knee brackets and bolt plates */}
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <ellipse cx={i * 286 + 15} cy="280" rx="34" ry="6" fill={ink(0.18)} />
            <rect x={i * 286} y="30" width="30" height="248" fill={C.woodDeep} />
            <rect x={i * 286} y="30" width="30" height="248" fill="url(#woodPlanks)" opacity="0.55" />
            <rect x={i * 286 + 21} y="30" width="9" height="248" fill="rgba(255,244,220,0.16)" />
            <rect x={i * 286} y="30" width="7" height="248" fill={ink(0.18)} />
            <rect x={i * 286 - 7} y="250" width="44" height="28" rx="3" fill={C.ballastDark} />
            <rect x={i * 286 - 7} y="250" width="44" height="7" fill={C.stonePale} opacity="0.6" />
            {/* Knee brackets into the beam */}
            <path d={`M ${i * 286 + 30} 84 L ${i * 286 + 82} 34 L ${i * 286 + 82} 52 L ${i * 286 + 30} 100 Z`} fill={C.woodDeep} />
            {i > 0 && (
              <path d={`M ${i * 286} 84 L ${i * 286 - 52} 34 L ${i * 286 - 52} 52 L ${i * 286} 100 Z`} fill={C.woodDeep} />
            )}
            <g fill={C.brassDeep}>
              <circle cx={i * 286 + 15} cy="120" r="2.6" />
              <circle cx={i * 286 + 15} cy="210" r="2.6" />
            </g>
          </g>
        ))}
        {/* Lamp light pooling on the dock boards */}
        <ellipse cx="452" cy="272" rx="150" ry="13" fill={C.glassWarm} opacity="0.30" className="anim-glow" />
        <ellipse cx="150" cy="274" rx="170" ry="11" fill={ink(0.14)} />
        {/* Hanging lamp under the eaves */}
        <g transform="translate(452 26)">
          <line x1="0" y1="0" x2="0" y2="26" stroke={ink(0.4)} strokeWidth="2.6" />
          <circle cy="44" r="56" fill="url(#glowGold)" opacity="0.5" className="anim-glow" />
          <path d="M -24 44 L 24 44 L 11 24 L -11 24 Z" fill={C.stationGreenDeep} />
          <circle cy="48" r="5.4" fill={C.sunCore} className="anim-flicker" />
        </g>
        {/* Docket board */}
        <g transform="translate(496 44)">
          <rect x="-3" y="-3" width="126" height="94" rx="2" fill={ink(0.13)} />
          <rect x="0" y="0" width="120" height="88" rx="2" fill={C.woodDeep} />
          <rect x="6" y="6" width="108" height="76" rx="1" fill={C.paperDeep} />
          <rect x="6" y="6" width="108" height="14" fill={C.stationGreen} />
          <text x="60" y="17" textAnchor="middle" fontFamily="var(--font-display)" fontSize="10" letterSpacing="1.8" fill={C.cream}>
            GOODS
          </text>
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x="14" y={30 + i * 12} width={66 - (i % 3) * 12} height="5" fill={ink(0.17)} />
              <rect x="92" y={30 + i * 12} width="14" height="5" fill={ink(0.26)} />
            </g>
          ))}
        </g>

        {/* Crates, barrels and sacks waiting for a train */}
        <Crate x={92} y={262} w={92} h={88} label="GWR" />
        <Crate x={104} y={174} w={68} h={56} tone={C.woodDeep} />
        <Crate x={196} y={264} w={76} h={68} label="FRAGILE" tone={C.woodPale} />
        <Crate x={262} y={266} w={58} h={46} />
        <Barrel x={330} y={268} scale={1.02} />
        <g>
          <ellipse cx="238" cy="196" rx="34" ry="19" fill={C.paperDeep} />
          <ellipse cx="238" cy="188" rx="27" ry="13" fill={C.paper} />
          <path d="M 216 190 q 22 8 44 0" stroke={ink(0.16)} strokeWidth="2.4" fill="none" />
          <ellipse cx="292" cy="222" rx="28" ry="16" fill={C.paper} />
          <ellipse cx="292" cy="215" rx="21" ry="11" fill={C.cream} />
        </g>
        {/* Stacked sleepers and a coil of rope */}
        <g transform="translate(52 268)">
          {[0, 1, 2].map((i) => (
            <rect key={i} x={-44 + i * 5} y={-13 - i * 13} width="96" height="12" rx="2" fill={i % 2 ? C.woodDeep : C.sleeper} />
          ))}
        </g>
        <g transform="translate(368 258)" fill="none" stroke={C.woodPale} strokeWidth="5">
          <ellipse rx="26" ry="9" />
          <ellipse rx="19" ry="6.4" stroke={C.woodWarm} />
          <ellipse rx="12" ry="4" />
        </g>

        {/* Bookstall inside the parcel office */}
        {bookstallOpen && (
          <g>
            {/* Warm interior glow and dust */}
            <rect x="408" y="34" width="196" height="238" fill={C.warmLight} opacity="0.16" />
            <Motes x={505} y={140} w={170} h={200} count={12} />
            {/* Three walls of shelving */}
            {[0, 1, 2].map((i) => (
              <g key={i} transform={`translate(${416 + i * 64} 44)`}>
                <rect x="-4" y="-6" width="62" height="232" rx="3" fill={C.woodDeep} />
                <rect x="-4" y="-6" width="62" height="232" rx="3" fill="url(#woodPlanks)" opacity="0.4" />
                {[0, 1, 2, 3, 4].map((shelf) => (
                  <BookShelf key={shelf} x={2} y={40 + shelf * 44} w={50} seed={i * 17 + shelf * 7 + 3} />
                ))}
                {/* A plant and a stack lying flat on the bottom shelf */}
                {i === 1 && (
                  <g transform="translate(27 226)">
                    <path d="M -9 0 L -6 -13 L 6 -13 L 9 0 Z" fill={C.brick} />
                    <circle cx="-5" cy="-18" r="6.4" fill={C.leaf} />
                    <circle cx="5" cy="-20" r="7" fill={C.hedge} />
                    <circle cx="0" cy="-25" r="5.6" fill={C.leafLight} />
                  </g>
                )}
              </g>
            ))}
            {/* Counter with a till, a lamp and a stack of returns */}
            <g transform="translate(505 272)">
              <rect x="-104" y="-34" width="208" height="34" rx="3" fill={C.woodWarm} />
              <rect x="-104" y="-34" width="208" height="34" rx="3" fill="url(#weatherboard)" opacity="0.55" />
              <rect x="-112" y="-44" width="224" height="12" rx="3" fill={C.woodDeep} />
              <rect x="-112" y="-44" width="224" height="4" rx="2" fill={C.woodPale} opacity="0.7" />
              {/* Till */}
              <g transform="translate(-64 -44)">
                <rect x="-19" y="-26" width="38" height="26" rx="3" fill="url(#brassGradient)" />
                <rect x="-13" y="-36" width="26" height="12" rx="3" fill={C.brassDeep} />
                <rect x="-9" y="-33" width="18" height="6" fill={C.cream} />
                <g fill={ink(0.3)}>
                  <circle cx="-10" cy="-16" r="2.4" /><circle cx="0" cy="-16" r="2.4" /><circle cx="10" cy="-16" r="2.4" />
                  <circle cx="-10" cy="-8" r="2.4" /><circle cx="0" cy="-8" r="2.4" /><circle cx="10" cy="-8" r="2.4" />
                </g>
              </g>
              {/* Reading lamp */}
              <g transform="translate(66 -44)">
                <circle cy="-34" r="44" fill="url(#glowGold)" opacity="0.55" className="anim-glow" />
                <path d="M 0 0 L -4 -30" stroke={C.brassDeep} strokeWidth="4" strokeLinecap="round" />
                <path d="M -20 -30 L 14 -30 L 6 -48 L -12 -48 Z" fill={C.stationGreenDeep} />
                <circle cx="-3" cy="-29" r="4.6" fill={C.sunCore} className="anim-flicker" />
              </g>
              {/* Returns stack */}
              <g transform="translate(6 -44)">
                <rect x="-22" y="-9" width="44" height="9" rx="1.6" fill="#5A8BA6" />
                <rect x="-19" y="-17" width="39" height="8" rx="1.6" fill="#B0664F" transform="rotate(-2)" />
                <rect x="-16" y="-24" width="34" height="7.4" rx="1.6" fill="#8C6BA8" transform="rotate(2)" />
              </g>
            </g>
            <text
              x="505"
              y="296"
              textAnchor="middle"
              fontFamily="var(--font-display)"
              fontSize="17"
              letterSpacing="1.8"
              fill={C.inkSoft}
            >
              BERT’S
            </text>
          </g>
        )}
      </g>

      {/* Loading dock */}
      <g transform="translate(1180 664)" filter="url(#cutShadow)">
        <rect x="-160" y="90" width="360" height="26" fill={C.ballastDark} />
        <rect x="-170" y="112" width="380" height="52" fill={C.stone} />
        <rect x="-170" y="112" width="380" height="52" fill="url(#brickPattern)" opacity="0.6" />
        <rect x="-170" y="150" width="380" height="20" fill={C.ballastDark} opacity="0.4" />
        <rect x="-180" y="106" width="400" height="12" rx="2" fill={C.paperEdge} />
        {Array.from({ length: 6 }, (_, i) => (
          <line key={i} x1={-140 + i * 64} y1="106" x2={-140 + i * 64} y2="118" stroke={ink(0.14)} strokeWidth="2.4" />
        ))}
        {/* Sacks and a crate on the dock */}
        <ellipse cx="-96" cy="100" rx="36" ry="19" fill={C.paperDeep} />
        <ellipse cx="-96" cy="92" rx="28" ry="13" fill={C.paper} />
        <ellipse cx="-42" cy="106" rx="27" ry="15" fill={C.paper} />
        <ellipse cx="-42" cy="99" rx="20" ry="10" fill={C.cream} />
        <Crate x={86} y={108} w={74} h={58} label="HONEY" tone={C.woodPale} />
        <Barrel x={156} y={108} scale={0.86} />
      </g>

      {/* Signal box, lamplit, levers silhouetted */}
      <g transform="translate(1396 512)">
        <ellipse cx="56" cy="272" rx="78" ry="9" fill={ink(0.16)} />
        <rect x="0" y="92" width="112" height="178" fill={C.brick} />
        <rect x="0" y="92" width="112" height="178" fill="url(#brickPattern)" />
        <rect x="0" y="92" width="26" height="178" fill={ink(0.14)} />
        <rect x="-8" y="44" width="128" height="52" fill={C.paperDeep} />
        <rect x="0" y="52" width="112" height="38" fill={restore.signal ? 'url(#glassWarmGradient)' : 'url(#glassGradient)'} />
        {/* Lever frame and the signalman, in silhouette */}
        <g fill={ink(0.55)}>
          <path d="M 14 90 L 22 66 L 27 68 L 21 90 Z" />
          <path d="M 34 90 L 40 64 L 45 66 L 41 90 Z" />
          <path d="M 54 90 L 58 66 L 63 68 L 61 90 Z" />
          <circle cx="86" cy="68" r="8" />
          <path d="M 76 90 L 78 76 Q 86 71 94 76 L 96 90 Z" />
        </g>
        <g stroke={C.paper} strokeWidth="3.4">
          <line x1="28" y1="52" x2="28" y2="90" />
          <line x1="56" y1="52" x2="56" y2="90" />
          <line x1="84" y1="52" x2="84" y2="90" />
        </g>
        <path d="M -18 44 L 56 -8 L 130 44 L 130 56 L 56 6 L -18 56 Z" fill={C.roof} />
        <path d="M -18 44 L 56 -8 L 130 44 L 130 56 L 56 6 L -18 56 Z" fill="url(#roofTiles)" />
        {/* Door, nameplate, steps */}
        <rect x="14" y="168" width="28" height="102" rx="2" fill={C.woodDeep} />
        <rect x="18" y="176" width="20" height="34" rx="2" fill="url(#glassGradient)" opacity="0.9" />
        <circle cx="37" cy="222" r="2.8" fill="url(#brassGradient)" />
        <rect x="54" y="120" width="46" height="16" rx="2" fill={C.stationGreenDeep} />
        <text x="77" y="132" textAnchor="middle" fontFamily="var(--font-display)" fontSize="9.5" letterSpacing="1.2" fill={C.cream}>
          HOLLYBUSH
        </text>
        <rect x="8" y="270" width="42" height="7" fill={C.stone} />
        <LampPost x={126} y={274} scale={0.78} lit={restore.signal} />
      </g>

      <Tuft x={200} y={838} scale={1.7} colour={C.hedge} />
      <Tuft x={1020} y={832} scale={1.3} colour={C.hedge} />
      <Tuft x={1520} y={836} scale={1.5} colour={C.hedge} />
      <Tuft x={56} y={848} scale={1.2} />
      <Bush x={108} y={852} scale={0.85} flowers />
      <Flowers x={900} y={854} scale={1.5} colour={C.blossom} />
      <Flowers x={1500} y={852} scale={1.2} colour={C.brick} />

      <Figure
        x={690}
        y={812}
        scale={0.95}
        colors={{ hair: C.hair1, coat: C.stationGreen, skin: C.skinDeep }}
        pose={1}
        facing={1}
        cap
        carrying
        notable
      />
      <Figure
        x={1452}
        y={816}
        scale={0.9}
        colors={{ hair: C.hair3, coat: C.glass, skin: C.skinLight }}
        pose={2}
        facing={-1}
        scarf
      />

      <ForegroundCorners />
    </g>
  );
}
