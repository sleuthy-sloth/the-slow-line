import { C, ink } from '../palette';
import { Flowers, STAGE_H, STAGE_W, Tuft, hillPath } from '../Stage';
import type { ZoneArtProps } from './Platform';
import { Backdrop, PlatformSlab, Track } from './Platform';
import { Figure } from '../Crowd';

/**
 * The goods yard: open shed, stacked crates, the loading dock and the
 * bookstall's three walls of shelving once Bert leases the parcel office.
 */
export function GoodsYardZone({ weather, restore, bookstallOpen }: ZoneArtProps) {
  return (
    <g>
      <Backdrop weather={weather} hills={1.4} />

      {/* The ridge with the viaduct, so this zone reads as the far end of the line */}
      <path d={hillPath(-60, 520, 780, 170, 0.9)} fill={C.hillMid} opacity="0.9" />
      <path d={hillPath(900, 520, 760, 140, 2.2)} fill={C.hillMid} opacity="0.8" />
      <g transform="translate(120 380)">
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <rect x={i * 160} y="0" width="34" height="150" fill={C.stone} />
            <rect x={i * 160} y="0" width="34" height="10" fill={C.paperEdge} />
          </g>
        ))}
        <rect x="0" y="-30" width="674" height="34" fill={C.stone} />
        <rect x="0" y="-30" width="674" height="8" fill={C.paperEdge} />
      </g>

      <Track y={700} />
      <PlatformSlab y={764} />

      {/* Goods shed, open to the track */}
      <g transform="translate(360 430)">
        {/* Back wall */}
        <rect x="0" y="0" width="620" height="270" fill="#DCCFB6" />
        <g stroke={ink(0.1)} strokeWidth="3">
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1={40 + i * 48} y1="0" x2={40 + i * 48} y2="270" />
          ))}
        </g>
        {/* Roof, a long shallow gable */}
        <path d="M -34 6 L 310 -86 L 654 6 L 654 26 L 310 -66 L -34 26 Z" fill={C.roof} />
        <path d="M -34 6 L 310 -86 L 310 -76 L -34 16 Z" fill={C.roofDeep} opacity="0.55" />
        {/* Posts */}
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect x={i * 286} y="0" width="30" height="276" fill={C.roofDeep} />
            <rect x={i * 286 - 6} y="252" width="42" height="26" fill={C.ballastDark} />
          </g>
        ))}
        {/* Docket board */}
        <g transform="translate(458 40)">
          <rect x="0" y="0" width="120" height="88" rx="2" fill={C.woodDeep} />
          <rect x="6" y="6" width="108" height="76" rx="1" fill={C.paperDeep} />
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x="14" y={16 + i * 12} width={72 - (i % 3) * 12} height="5" fill={ink(0.16)} />
          ))}
        </g>

        {/* Crates */}
        <g filter="url(#cutShadow)">
          <rect x="42" y="170" width="88" height="86" rx="3" fill={C.wood} />
          <rect x="42" y="186" width="88" height="6" fill={C.woodDeep} opacity="0.7" />
          <rect x="134" y="190" width="72" height="66" rx="3" fill={C.woodDeep} />
          <rect x="70" y="120" width="64" height="54" rx="3" fill={C.woodDeep} />
          <rect x="70" y="132" width="64" height="5" fill={C.wood} opacity="0.6" />
          <text x="102" y="158" textAnchor="middle" fontFamily="var(--font-display)" fontSize="14" fill={C.paper}>
            GWR
          </text>
          <rect x="200" y="212" width="56" height="44" rx="3" fill={C.wood} />
        </g>

        {/* Bookstall inside the parcel office */}
        {bookstallOpen && (
          <g filter="url(#cutShadow)">
            {/* Three walls of shelving */}
            {[0, 1, 2].map((i) => (
              <g key={i} transform={`translate(${330 + i * 44} 60)`}>
                <rect x="0" y="0" width="38" height="210" fill={C.woodDeep} />
                {[0, 1, 2, 3, 4, 5].map((shelf) => (
                  <g key={shelf}>
                    <rect x="4" y={14 + shelf * 32} width="30" height="4" fill={C.wood} />
                    <rect
                      x="6"
                      y={14 + shelf * 32 - 20}
                      width="7"
                      height="20"
                      fill={[C.brick, C.glass, C.gold, C.stationGreen, C.paper][(shelf + i) % 5]}
                    />
                    <rect
                      x="15"
                      y={14 + shelf * 32 - 16}
                      width="7"
                      height="16"
                      fill={[C.glass, C.brick, C.paper, C.gold, C.stationGreen][(shelf + i) % 5]}
                    />
                    <rect
                      x="24"
                      y={14 + shelf * 32 - 22}
                      width="7"
                      height="22"
                      fill={[C.gold, C.stationGreen, C.brick, C.paper, C.glass][(shelf + i) % 5]}
                    />
                  </g>
                ))}
              </g>
            ))}
            <text
              x="398"
              y="292"
              textAnchor="middle"
              fontFamily="var(--font-display)"
              fontSize="17"
              letterSpacing="1.6"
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
        <rect x="-170" y="150" width="380" height="20" fill={C.ballastDark} opacity="0.4" />
        <rect x="-180" y="116" width="400" height="10" fill={C.paperEdge} />
        {/* Sacks */}
        <ellipse cx="-90" cy="102" rx="34" ry="18" fill={C.paperDeep} />
        <ellipse cx="-40" cy="108" rx="26" ry="14" fill={C.paper} />
        <rect x="60" y="66" width="70" height="44" rx="3" fill={C.wood} />
      </g>

      {/* A signal box, shuttered */}
      <g transform="translate(1400 520)">
        <rect x="0" y="80" width="110" height="180" fill={C.brick} />
        <rect x="-8" y="40" width="126" height="44" fill={C.paperDeep} />
        <rect x="0" y="48" width="110" height="32" fill={C.glass} />
        <path d="M -16 40 L 55 -10 L 126 40 Z" fill={C.roof} />
        <rect x="14" y="160" width="26" height="100" fill={C.woodDeep} />
      </g>

      <Tuft x={200} y={832} scale={1.7} colour={C.hedge} />
      <Tuft x={1020} y={826} scale={1.3} colour={C.hedge} />
      <Tuft x={1520} y={830} scale={1.5} colour={C.hedge} />
      <Tuft x={56} y={842} scale={1.2} />
      <Flowers x={900} y={848} scale={1.5} colour={C.blossom} />
      <Flowers x={1500} y={846} scale={1.2} colour={C.brick} />

      <Figure
        x={690}
        y={806}
        scale={0.95}
        colors={{ hair: C.hair1, coat: C.stationGreen, skin: C.skinDeep }}
        pose={1}
        facing={1}
        cap
        carrying
        notable
      />
      <Figure
        x={1460}
        y={810}
        scale={0.9}
        colors={{ hair: C.hair3, coat: C.glass, skin: C.skinLight }}
        pose={2}
        facing={-1}
      />
    </g>
  );
}