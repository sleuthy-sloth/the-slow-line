import { C, ink } from '../palette';
import { Cloud, Flowers, Tuft } from '../Stage';
import type { ZoneArtProps } from './Platform';
import { Backdrop } from './Platform';
import { Bush, ForegroundCorners, Motes, SteamPuffs, Tree } from '../scenery';

export interface InteriorProps {
  stoveLit: boolean;
  urnWarm: boolean;
  clockWorks: boolean;
  bench: boolean;
  baskets: boolean;
  bakeryOpen: boolean;
  weather: ZoneArtProps['weather'];
}

/**
 * The waiting room: a paper cutaway of the old building, seen from inside.
 * The stove and the urn are the two things that change the room most.
 *
 * The overhaul warms the interior: sprigged wallpaper over green wainscot,
 * a light shaft from the window with dust in it, a patterned rug, framed
 * posters, a hanging lamp, and a stove whose flame actually flickers.
 */
export function WaitingRoomZone({ weather, restore, bakeryOpen }: ZoneArtProps) {
  const lit = restore.stove;
  return (
    <g>
      <Backdrop weather={weather} />

      {/* The village going on outside the cutaway */}
      <Tree x={120} y={640} scale={1.1} swayDelay={1.2} />
      <Tree x={1490} y={646} scale={1.0} blossom swayDelay={0.4} />
      <Bush x={252} y={668} scale={0.9} flowers />
      <Bush x={1360} y={672} scale={0.85} />
      <rect x="-40" y="660" width="1680" height="280" fill="url(#meadowGrad)" />
      <rect x="-40" y="660" width="1680" height="280" fill="url(#grassSpeckle)" opacity="0.6" />
      <path d="M 560 900 C 640 800, 720 740, 800 700 L 880 700 C 820 760, 780 830, 760 900 Z" fill={C.path} opacity="0.85" />

      {/* The building itself behind the cutaway: tiled roof with eaves and
          gutter, weatherboarded upper storey, dormers, ivy, chimney smoke.
          The interior below is its ground floor, opened up. */}
      <g transform="translate(398 92) scale(0.82)">
        <ellipse cx="490" cy="486" rx="540" ry="20" fill={ink(0.16)} />
        {/* Upper walls */}
        <rect x="0" y="120" width="980" height="360" fill="#5E7A5C" />
        <rect x="0" y="120" width="980" height="360" fill="url(#weatherboard)" opacity="0.75" />
        <rect x="0" y="120" width="980" height="360" fill="url(#wallGrad)" />
        <rect x="0" y="120" width="980" height="26" fill={ink(0.20)} />
        {/* Corner boards and a string course */}
        <rect x="0" y="120" width="16" height="360" fill={C.cream} opacity="0.75" />
        <rect x="964" y="120" width="16" height="360" fill={C.cream} opacity="0.75" />
        <rect x="0" y="300" width="980" height="12" fill={C.cream} opacity="0.55" />
        {/* Roof: two tiled slopes, ridge, eaves, gutter with downpipe */}
        <path d="M -46 126 L 490 -6 L 1026 126 L 1026 146 L 490 16 L -46 146 Z" fill="url(#roofGrad)" />
        <path d="M -46 126 L 490 -6 L 1026 126 L 1026 146 L 490 16 L -46 146 Z" fill="url(#roofTiles)" />
        <path d="M -46 126 L 490 -6 L 490 16 L -46 146 Z" fill={ink(0.18)} />
        <path d="M 490 -6 L 1026 126 L 1026 146 L 490 16 Z" fill="rgba(255,240,210,0.08)" />
        <rect x="452" y="-14" width="76" height="12" rx="6" fill={C.roofDeep} />
        <rect x="-52" y="142" width="1084" height="11" rx="5" fill={C.roofDeep} />
        <rect x="986" y="150" width="10" height="330" fill={C.roof} opacity="0.85" />
        {/* Dormers poking through the roof slope */}
        {[210, 700].map((dx, i) => (
          <g key={i} transform={`translate(${dx} 66)`}>
            <rect x="-38" y="0" width="76" height="72" fill="#667F62" />
            <rect x="-38" y="0" width="76" height="72" fill="url(#weatherboard)" opacity="0.7" />
            <path d="M -48 2 L 0 -34 L 48 2 L 48 12 L 0 -22 L -48 12 Z" fill="url(#roofGrad)" />
            <path d="M -48 2 L 0 -34 L 48 2 L 48 12 L 0 -22 L -48 12 Z" fill="url(#roofTiles)" />
            <rect x="-24" y="12" width="48" height="52" rx="3" fill={C.paper} />
            <rect x="-19" y="17" width="38" height="42" fill={lit ? 'url(#glassWarmGradient)' : 'url(#glassGradient)'} />
            <line x1="0" y1="17" x2="0" y2="59" stroke={C.paper} strokeWidth="3.4" />
            <line x1="-19" y1="38" x2="19" y2="38" stroke={C.paper} strokeWidth="3.4" />
            <path d="M -19 17 h 9 q -2 21 0 42 h -9 Z M 19 17 h -9 q 2 21 0 42 h 9 Z" fill={C.brick} opacity="0.5" />
          </g>
        ))}
        {/* Upper windows, curtained, warm when the stove is lit */}
        {[120, 420, 560, 852].map((wx, i) => (
          <g key={i} transform={`translate(${wx} 196)`}>
            <rect x="-36" y="-4" width="72" height="92" rx="3" fill={C.paper} />
            <rect x="-30" y="2" width="60" height="80" fill={lit ? 'url(#glassWarmGradient)' : 'url(#glassGradient)'} className={lit ? 'anim-flicker' : undefined} style={{ animationDelay: `${i * 1.9}s` }} />
            <path d="M -30 2 h 13 q -3 40 0 80 h -13 Z M 30 2 h -13 q 3 40 0 80 h 13 Z" fill={C.brick} opacity="0.55" />
            <line x1="0" y1="2" x2="0" y2="82" stroke={C.paper} strokeWidth="4" />
            <line x1="-30" y1="42" x2="30" y2="42" stroke={C.paper} strokeWidth="4" />
            <rect x="-42" y="88" width="84" height="8" rx="3" fill={C.stone} />
            {/* Flower box */}
            <rect x="-34" y="96" width="68" height="13" rx="3" fill={C.woodDeep} />
            <circle cx="-20" cy="94" r="6" fill={C.hedge} /><circle cx="0" cy="92" r="7" fill={C.leaf} />
            <circle cx="20" cy="94" r="6" fill={C.hedge} />
            <circle cx="-12" cy="90" r="3" fill={C.blossom} /><circle cx="12" cy="89" r="3" fill={C.cream} />
          </g>
        ))}
        {/* Ivy climbing the left corner */}
        <g fill={C.hedge} opacity="0.85">
          <circle cx="26" cy="430" r="34" /><circle cx="58" cy="396" r="28" />
          <circle cx="30" cy="356" r="24" /><circle cx="66" cy="330" r="19" />
          <circle cx="40" cy="292" r="16" />
        </g>
        <g fill={C.leafLight} opacity="0.65">
          <circle cx="44" cy="404" r="9" /><circle cx="52" cy="348" r="7" /><circle cx="34" cy="310" r="6" />
        </g>
        {/* Chimney */}
        <rect x="776" y="-58" width="52" height="158" fill={C.brickDeep} />
        <rect x="776" y="-58" width="52" height="158" fill="url(#brickPattern)" />
        <rect x="766" y="-70" width="72" height="14" rx="3" fill={C.stone} />
        <rect x="786" y="-88" width="14" height="20" rx="3" fill={C.brick} />
        <rect x="806" y="-88" width="14" height="20" rx="3" fill={C.brick} />
      </g>
      {lit && <SteamPuffs x={1056} y={18} scale={1.25} tone="smoke" />}
      {/* Hedge and fence tying the building to the ground */}
      <Bush x={330} y={700} scale={1.0} flowers />
      <Bush x={1280} y={704} scale={0.95} />
      <path d="M 120 712 Q 400 692 700 706 M 920 706 Q 1220 692 1500 712" fill="none" stroke={C.hedgerow} strokeWidth="10" strokeLinecap="round" opacity="0.5" />

      {/* Interior, drawn as a paper cutaway in front of the building */}
      <g transform="translate(300 400)">
        {/* Floor: warm boards raking toward the viewer in perspective */}
        <path d="M -150 290 L 742 296 L 700 356 L -104 356 Z" fill={C.woodWarm} />
        <path d="M -150 290 L 742 296 L 700 356 L -104 356 Z" fill="url(#woodPlanks)" opacity="0.5" />
        <g stroke={ink(0.16)} strokeWidth="2">
          <path d="M -138 306 L 730 311 M -124 322 L 718 326 M -112 339 L 708 342" />
          {Array.from({ length: 11 }, (_, i) => (
            <line key={i} x1={-110 + i * 82} y1={294 + (i % 2)} x2={-150 + i * 88} y2="356" />
          ))}
        </g>
        <path d="M -150 290 L 742 296 L 700 356 L -104 356 Z" fill="url(#hillShade)" />
        {/* Lamplight and stove-light pooling on the boards */}
        <ellipse cx="330" cy="326" rx="190" ry="20" fill={C.glassWarm} opacity={lit ? 0.30 : 0.10} />
        <ellipse cx="6" cy="322" rx="110" ry="16" fill={C.flame} opacity={lit ? 0.26 : 0} className="anim-glow" />
        {/* Rug: border, field, diamond motif */}
        <g transform="translate(310 322)">
          <path d="M -210 -14 L 210 -14 L 196 16 L -196 16 Z" fill={C.brick} opacity="0.88" />
          <path d="M -196 -9 L 196 -9 L 185 11 L -185 11 Z" fill="#A15A41" />
          <path d="M -182 -5 L 182 -5 L 174 8 L -174 8 Z" fill={C.paperDeep} opacity="0.9" />
          {[-120, -60, 0, 60, 120].map((rx) => (
            <path key={rx} d={`M ${rx} -4 L ${rx + 11} 1.5 L ${rx} 7 L ${rx - 11} 1.5 Z`} fill={C.brick} opacity="0.8" />
          ))}
        </g>

        {/* Back wall: sprigged wallpaper over the picture rail */}
        <rect x="-20" y="40" width="660" height="260" fill={lit ? '#EFDDBB' : '#E4D6B8'} />
        <rect x="-20" y="40" width="660" height="172" fill="url(#wallpaper)" />
        <rect x="-20" y="40" width="660" height="14" fill={C.paperEdge} />
        <rect x="-20" y="54" width="660" height="4" fill={ink(0.10)} />
        {/* Wainscot */}
        <rect x="-20" y="212" width="660" height="88" fill={C.stationGreen} opacity="0.34" />
        <rect x="-20" y="212" width="660" height="88" fill="url(#woodPlanks)" opacity="0.5" />
        <rect x="-20" y="206" width="660" height="9" fill={C.stationGreenDeep} opacity="0.75" />
        <rect x="-20" y="292" width="660" height="8" fill={ink(0.14)} />

        {/* Left wall, in shade, with a framed print */}
        <path d="M -20 40 L -150 -10 L -150 290 L -20 300 Z" fill="#D8C8A8" />
        <path d="M -20 40 L -150 -10 L -150 290 L -20 300 Z" fill="url(#wallpaper)" opacity="0.7" />
        <path d="M -150 290 L -124 300 L 10 344 L -20 300 Z" fill="#CDBF9F" />
        <g transform="translate(-96 108) skewY(6)">
          <rect x="-34" y="-44" width="68" height="88" rx="2" fill={C.woodDeep} />
          <rect x="-28" y="-38" width="56" height="76" fill={C.skyLow} />
          <path d="M -28 14 Q -8 -16 8 2 Q 20 -8 28 4 L 28 38 L -28 38 Z" fill={C.hillMid} />
          <circle cx="14" cy="-24" r="8" fill={C.goldPale} />
          <path d="M -20 30 L 20 30" stroke={C.roofDeep} strokeWidth="3" />
        </g>

        {/* Right wall sliver, catching the light */}
        <path d="M 640 40 L 742 -6 L 742 296 L 640 300 Z" fill="#E9DCBE" />
        <path d="M 640 40 L 742 -6 L 742 296 L 640 300 Z" fill="url(#wallpaper)" opacity="0.55" />
        <path d="M 640 40 L 742 -6 L 742 296 L 640 300 Z" fill="url(#wallGrad)" />

        {/* Ceiling: plaster between dark beams, sloping to the side walls */}
        <path d="M -150 -10 L -20 40 L 640 40 L 742 -6 L 742 -26 L 640 16 L -20 16 L -150 -30 Z" fill="#EFE3C8" />
        <g fill={C.woodDeep}>
          <path d="M 60 18 L 84 18 L 96 42 L 72 42 Z" />
          <path d="M 300 16 L 324 16 L 330 42 L 306 42 Z" />
          <path d="M 540 16 L 564 16 L 556 42 L 532 42 Z" />
        </g>
        <rect x="-20" y="38" width="660" height="7" fill={ink(0.16)} />
        {/* Skirting boards and picture rail */}
        <rect x="-20" y="290" width="660" height="10" fill={C.stationGreenDeep} opacity="0.8" />
        <rect x="-20" y="66" width="660" height="4" fill={C.woodDeep} opacity="0.55" />
        {/* Roof cap over the cutaway: tiled slopes, fascia, scalloped
            valance — the dollhouse edge finished like a real eave */}
        <g>
          <path d="M -186 -16 L 296 -104 L 778 -12 L 778 8 L 296 -80 L -186 4 Z" fill="url(#roofGrad)" />
          <path d="M -186 -16 L 296 -104 L 778 -12 L 778 8 L 296 -80 L -186 4 Z" fill="url(#roofTiles)" />
          <path d="M -186 -16 L 296 -104 L 296 -80 L -186 4 Z" fill={ink(0.20)} />
          <path d="M 296 -104 L 778 -12 L 778 8 L 296 -80 Z" fill="rgba(255,240,210,0.09)" />
          <rect x="262" y="-112" width="68" height="11" rx="5.5" fill={C.roofDeep} />
          <path d="M -186 4 L 296 -80 L 778 8 L 778 22 L 296 -64 L -186 18 Z" fill={C.stationGreenDeep} />
          {Array.from({ length: 24 }, (_, i) => {
            const t = i / 23;
            const vx = -170 + t * 932;
            const vy = t < 0.52 ? 12 - t * 150 : -66 + (t - 0.52) * 162;
            return <circle key={i} cx={vx} cy={vy + 5} r="7" fill={C.stationGreenDeep} />;
          })}
          <path d="M -186 18 L 296 -64 L 778 22" fill="none" stroke={C.cream} strokeWidth="2.4" opacity="0.5" />
        </g>

        {/* Window with light, curtains and a plant */}
        <g transform="translate(60 80)">
          <rect x="-4" y="-4" width="148" height="128" rx="3" fill={ink(0.12)} />
          <rect x="0" y="0" width="140" height="120" rx="3" fill={C.paper} />
          <rect x="10" y="10" width="120" height="100" rx="2" fill="url(#glassGradient)" />
          {/* The view: hill, tree, a far train of smoke */}
          <path d="M 10 84 Q 50 58 84 76 Q 110 64 130 78 L 130 110 L 10 110 Z" fill={C.hillMid} />
          <circle cx="104" cy="34" r="13" fill={C.sunCore} opacity="0.9" />
          <circle cx="34" cy="66" r="15" fill={C.leaf} />
          <rect x="31" y="74" width="5" height="16" fill={C.woodDeep} />
          <line x1="70" y1="10" x2="70" y2="110" stroke={C.paper} strokeWidth="5" />
          <line x1="10" y1="60" x2="130" y2="60" stroke={C.paper} strokeWidth="5" />
          {/* Weather on the glass */}
          {weather === 'drizzle' && (
            <g stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" opacity="0.65">
              {[26, 48, 84, 108, 122].map((rx, i) => (
                <path key={i} d={`M ${rx} ${16 + (i % 3) * 12} q -2 16 1 30`} fill="none" />
              ))}
              <circle cx="38" cy="88" r="2" fill="#FFFFFF" stroke="none" />
              <circle cx="96" cy="76" r="2" fill="#FFFFFF" stroke="none" />
            </g>
          )}
          {weather === 'frost' && (
            <g fill="#FFFFFF" opacity="0.55">
              <path d="M 10 110 L 10 78 Q 34 92 44 110 Z" />
              <path d="M 130 110 L 130 74 Q 104 90 96 110 Z" />
              <path d="M 10 10 L 44 10 Q 24 22 10 34 Z" />
              <path d="M 130 10 L 98 10 Q 118 24 130 36 Z" />
            </g>
          )}
          {(weather === 'clear' || weather === 'wind') && (
            <path d="M 22 104 L 58 14 L 76 14 L 42 104 Z" fill="#FFFFFF" opacity="0.20" />
          )}
          {/* Curtains, tied back */}
          <path d="M 10 10 h 24 q -8 50 2 100 h -26 Z" fill={C.brick} opacity="0.88" />
          <path d="M 130 10 h -24 q 8 50 -2 100 h 26 Z" fill={C.brick} opacity="0.88" />
          <path d="M 16 10 q 4 50 0 100 M 124 10 q -4 50 0 100" stroke={ink(0.16)} strokeWidth="3" fill="none" />
          <rect x="4" y="4" width="132" height="9" rx="4" fill={C.woodDeep} />
          {/* A potted plant on the sill */}
          <path d="M 54 110 L 58 92 L 84 92 L 88 110 Z" fill={C.brick} />
          <rect x="52" y="88" width="38" height="7" rx="2" fill={C.brickDeep} />
          <Flowers x={71} y={90} scale={1.35} colour={C.blossom} />
        </g>
        {/* Light shaft and dust */}
        <path d="M 86 96 L 196 96 L 330 306 L 150 306 Z" fill={C.warmLight} opacity={weather === 'drizzle' ? 0.05 : 0.13} pointerEvents="none" />
        <Motes x={205} y={195} w={170} h={190} count={12} />

        {/* Hanging lamp */}
        <g transform="translate(330 40)">
          <line x1="0" y1="0" x2="0" y2="34" stroke={ink(0.4)} strokeWidth="2.6" />
          {lit && <circle cy="58" r="74" fill="url(#glowGold)" opacity="0.55" className="anim-glow" />}
          <path d="M -30 58 L 30 58 L 13 32 L -13 32 Z" fill={C.stationGreenDeep} />
          <path d="M -30 58 L 30 58 L 26 64 L -26 64 Z" fill={lit ? C.glassWarm : C.glass} />
          {lit && <circle cy="66" r="6" fill={C.sunCore} className="anim-flicker" />}
        </g>

        {/* Wall clock */}
        <g transform="translate(268 104)">
          <circle r="27" fill={ink(0.13)} cy="2" />
          <circle r="25" fill={C.paper} stroke={C.woodDeep} strokeWidth="4" />
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i * Math.PI) / 6;
            return (
              <line
                key={i}
                x1={18 * Math.sin(a)}
                y1={-18 * Math.cos(a)}
                x2={21 * Math.sin(a)}
                y2={-21 * Math.cos(a)}
                stroke={ink(0.45)}
                strokeWidth={i % 3 === 0 ? 2.4 : 1.3}
              />
            );
          })}
          {restore.clock ? (
            <g stroke={C.ink} strokeWidth="2.8" strokeLinecap="round">
              <line x1="0" y1="0" x2="10" y2="7" />
              <g className="anim-clock">
                <line x1="0" y1="3" x2="0" y2="-16" />
              </g>
              <circle r="2.2" fill={C.brassDeep} stroke="none" />
            </g>
          ) : (
            <path d="M -11 -10 L 11 10 M 11 -10 L -11 10" stroke={ink(0.3)} strokeWidth="3" strokeLinecap="round" />
          )}
        </g>

        {/* Stove: riveted iron, flickering fire, kettle on top */}
        <g transform="translate(-60 200)">
          <ellipse cx="46" cy="104" rx="58" ry="7" fill={ink(0.16)} />
          <rect x="0" y="0" width="88" height="100" rx="5" fill={C.roof} />
          <rect x="0" y="0" width="26" height="100" rx="5" fill={ink(0.18)} />
          <rect x="8" y="10" width="72" height="46" rx="3" fill={C.roofDeep} />
          <rect x="-6" y="-8" width="100" height="12" rx="3" fill={C.roofDeep} />
          <path d="M 68 -8 L 68 -92 L 96 -92 L 96 -80 L 78 -80 L 78 -8 Z" fill={C.roofDeep} />
          <path d="M 68 -8 L 68 -92 L 74 -92 L 74 -8 Z" fill="rgba(255,244,220,0.10)" />
          {/* Rivets */}
          <g fill={ink(0.35)}>
            <circle cx="8" cy="8" r="2" /><circle cx="80" cy="8" r="2" />
            <circle cx="8" cy="92" r="2" /><circle cx="80" cy="92" r="2" />
          </g>
          {/* Kettle */}
          <g transform="translate(30 -8)">
            <path d="M -16 0 Q -18 -20 -6 -24 L 10 -24 Q 20 -20 18 0 Z" fill={C.ink} opacity="0.88" />
            <path d="M 16 -16 L 28 -24 L 30 -19 L 19 -10 Z" fill={C.ink} opacity="0.88" />
            <path d="M -8 -24 Q 2 -36 12 -24" stroke={C.ink} strokeWidth="3.4" fill="none" opacity="0.88" />
            {lit && <SteamPuffs x={29} y={-26} scale={0.55} count={4} />}
          </g>
          {/* Fire door */}
          <rect x="20" y="62" width="48" height="30" rx="2" fill={C.ink} opacity="0.45" />
          {lit ? (
            <g>
              <rect x="22" y="64" width="44" height="26" rx="2" fill={C.flame} opacity="0.9" />
              <g className="anim-flame">
                <path d="M 30 90 C 25 78, 40 74, 35 62 C 47 69, 49 80, 44 90 Z" fill={C.goldPale} opacity="0.95" />
                <path d="M 38 90 C 36 82, 44 79, 42 71 C 49 76, 50 84, 47 90 Z" fill="#FFF3D6" opacity="0.9" />
              </g>
              {/* Bars */}
              <path d="M 31 64 V 90 M 44 64 V 90 M 57 64 V 90" stroke={C.ink} strokeWidth="2.6" opacity="0.55" />
              <ellipse cx="44" cy="72" rx="105" ry="82" fill="url(#glowGold)" opacity="0.5" className="anim-glow" />
            </g>
          ) : (
            <g fill={ink(0.3)}>
              <ellipse cx="34" cy="86" rx="9" ry="4" />
              <ellipse cx="52" cy="87" rx="8" ry="3.6" />
            </g>
          )}
          {/* Log basket beside it */}
          <g transform="translate(104 78)">
            <path d="M -24 22 L -18 -8 L 22 -8 L 27 22 Z" fill={C.woodWarm} />
            <path d="M -24 22 L -18 -8 L 22 -8 L 27 22 Z" fill="url(#woodPlanks)" opacity="0.5" />
            <ellipse cx="-8" cy="-12" rx="11" ry="6" fill={C.woodPale} transform="rotate(-14 -8 -12)" />
            <ellipse cx="10" cy="-14" rx="12" ry="6" fill={C.wood} transform="rotate(10 10 -14)" />
            <circle cx="-8" cy="-12" r="3" fill={C.woodDeep} opacity="0.6" />
          </g>
        </g>

        {/* Bench along the back wall, cushions and a folded blanket */}
        <g transform="translate(250 208)">
          <ellipse cx="110" cy="60" rx="122" ry="7" fill={ink(0.13)} />
          <rect x="0" y="0" width="220" height="14" rx="3" fill={C.wood} />
          <rect x="0" y="0" width="220" height="14" rx="3" fill="url(#woodPlanks)" opacity="0.4" />
          <rect x="0" y="14" width="220" height="12" rx="2" fill={C.woodDeep} />
          <rect x="14" y="26" width="14" height="30" fill={C.woodDeep} />
          <rect x="192" y="26" width="14" height="30" fill={C.woodDeep} />
          <rect x="0" y="-40" width="220" height="16" rx="3" fill={C.wood} />
          <rect x="0" y="-40" width="220" height="5" rx="2" fill={C.woodPale} opacity="0.7" />
          <rect x="0" y="-18" width="220" height="10" rx="3" fill={C.woodWarm} />
          <rect x="14" y="-24" width="12" height="24" fill={C.woodDeep} />
          <rect x="194" y="-24" width="12" height="24" fill={C.woodDeep} />
          {/* Cushions with piping */}
          <g>
            <rect x="24" y="-11" width="48" height="13" rx="6" fill={C.brick} opacity="0.9" />
            <rect x="27" y="-9" width="42" height="9" rx="4" fill="none" stroke="rgba(255,244,220,0.4)" strokeWidth="1.4" strokeDasharray="3 2.4" />
            <rect x="94" y="-11" width="48" height="13" rx="6" fill="#5A8BA6" opacity="0.9" />
            <rect x="97" y="-9" width="42" height="9" rx="4" fill="none" stroke="rgba(255,244,220,0.4)" strokeWidth="1.4" strokeDasharray="3 2.4" />
          </g>
          {/* Folded blanket over the back */}
          <g transform="translate(176 -40)">
            <path d="M -20 0 L 20 0 L 17 34 Q 0 40 -17 34 Z" fill="#8C6BA8" opacity="0.92" />
            <path d="M -18 10 L 18 10 M -17.4 20 L 17.4 20" stroke={C.cream} strokeWidth="2.6" opacity="0.65" />
            <path d="M -14 34 v 6 M -6 36 v 6 M 2 36.4 v 6 M 10 35 v 6" stroke="#8C6BA8" strokeWidth="2.2" strokeLinecap="round" />
          </g>
          {/* A newspaper left behind */}
          <g transform="translate(66 -6) rotate(-5)">
            <rect x="-17" y="-11" width="34" height="12" rx="1.5" fill={C.paper} />
            <rect x="-14" y="-8" width="20" height="2.6" fill={ink(0.3)} />
            <rect x="-14" y="-3.6" width="26" height="2" fill={ink(0.18)} />
          </g>
        </g>

        {/* Timetable poster and a seaside excursion bill */}
        <g transform="translate(470 76)">
          <rect x="-3" y="-3" width="106" height="136" rx="2" fill={ink(0.13)} />
          <rect x="0" y="0" width="100" height="130" rx="2" fill={C.paper} />
          <rect x="0" y="0" width="100" height="18" fill={C.stationGreen} />
          <text x="50" y="13" textAnchor="middle" fontFamily="var(--font-display)" fontSize="10.5" letterSpacing="1.6" fill={C.cream}>
            TRAINS
          </text>
          {[30, 44, 58, 72, 92, 106].map((ly, i) => (
            <g key={ly}>
              <rect x="10" y={ly} width={i % 2 ? 44 : 56} height="4.4" fill={ink(0.18)} />
              <rect x="76" y={ly} width="14" height="4.4" fill={ink(0.28)} />
            </g>
          ))}
          <rect x="10" y="82" width="80" height="2" fill={ink(0.14)} />
        </g>
        <g transform="translate(592 84) rotate(2)">
          <rect x="-3" y="-3" width="82" height="106" rx="2" fill={ink(0.13)} />
          <rect x="0" y="0" width="76" height="100" rx="2" fill={C.paper} />
          <rect x="5" y="5" width="66" height="52" fill={C.skyLow} />
          <circle cx="52" cy="20" r="9" fill={C.goldPale} />
          <path d="M 5 44 Q 24 32 40 42 Q 56 34 71 44 L 71 57 L 5 57 Z" fill="#5A8BA6" />
          <path d="M 28 40 L 36 22 L 44 40 Z" fill={C.cream} />
          <rect x="10" y="64" width="56" height="6" fill={C.brick} opacity="0.85" />
          <rect x="16" y="76" width="44" height="4" fill={ink(0.22)} />
          <rect x="22" y="85" width="32" height="4" fill={ink(0.16)} />
        </g>

        {/* The urn counter — brass urn, cups, a plate of buns */}
        <g transform="translate(560 210)" filter="url(#cutShadow)">
          <ellipse cx="5" cy="108" rx="92" ry="7" fill={ink(0.14)} />
          <rect x="-70" y="40" width="150" height="52" rx="3" fill={C.wood} />
          <rect x="-70" y="40" width="150" height="52" rx="3" fill="url(#woodPlanks)" opacity="0.45" />
          <rect x="-62" y="48" width="60" height="36" rx="2" fill="none" stroke={ink(0.16)} strokeWidth="2.2" />
          <rect x="12" y="48" width="60" height="36" rx="2" fill="none" stroke={ink(0.16)} strokeWidth="2.2" />
          <rect x="-78" y="28" width="166" height="16" rx="3" fill={C.woodDeep} />
          <rect x="-78" y="28" width="166" height="5" rx="2" fill={C.woodPale} opacity="0.65" />
          <rect x="-52" y="92" width="14" height="14" fill={C.woodDeep} />
          <rect x="42" y="92" width="14" height="14" fill={C.woodDeep} />
          {/* Urn */}
          <g transform="translate(20 28)">
            <rect x="-24" y="-56" width="48" height="56" rx="7" fill="url(#brassGradient)" />
            <rect x="-24" y="-40" width="48" height="4" fill={ink(0.14)} />
            <rect x="-24" y="-16" width="48" height="4" fill={ink(0.14)} />
            <rect x="-28" y="-65" width="56" height="11" rx="5" fill={C.brassDeep} />
            <rect x="-9" y="-77" width="18" height="13" rx="5" fill={C.brassDeep} />
            <circle cx="0" cy="-80" r="4.4" fill={C.woodDeep} />
            {/* Tap */}
            <path d="M -24 -34 L -38 -34 L -38 -24" stroke={C.brassDeep} strokeWidth="5.5" fill="none" strokeLinecap="round" />
            <circle cx="-31" cy="-39" r="4" fill={C.brick} />
            <path d="M 24 -44 Q 38 -42 36 -30" stroke={C.brassDeep} strokeWidth="4.5" fill="none" />
            {lit && <SteamPuffs x={0} y={-84} scale={0.8} count={5} />}
          </g>
          {/* Cups on saucers, one steaming */}
          <g transform="translate(-38 28)">
            <ellipse cx="0" cy="0" rx="13" ry="3" fill={C.paperEdge} />
            <path d="M -9 -14 L 9 -14 L 7 0 L -7 0 Z" fill={C.paper} />
            <ellipse cx="0" cy="-14" rx="9" ry="2.6" fill="#8A5A3B" />
            <path d="M 9 -11 Q 16 -9 9 -4" stroke={C.paper} strokeWidth="3" fill="none" />
            {lit && <SteamPuffs x={0} y={-18} scale={0.42} count={3} />}
          </g>
          <g transform="translate(-12 28)">
            <ellipse cx="0" cy="0" rx="11" ry="2.6" fill={C.paperEdge} />
            <path d="M -8 -12 L 8 -12 L 6 0 L -6 0 Z" fill={C.paperDeep} />
          </g>
          {/* Plate of buns under a cloth */}
          <g transform="translate(58 28)">
            <ellipse cx="0" cy="0" rx="24" ry="4.4" fill={C.paperEdge} />
            <ellipse cx="-9" cy="-7" rx="11" ry="7" fill={C.gold} />
            <ellipse cx="8" cy="-8" rx="12" ry="7.6" fill={C.woodPale} />
            <ellipse cx="0" cy="-14" rx="10" ry="6.4" fill={C.goldPale} />
            <circle cx="0" cy="-18" r="2.2" fill={C.brick} />
          </g>
        </g>

        {/* A villager sitting on the bench, reading */}
        <g transform="translate(360 214)">
          <ellipse cx="0" cy="30" rx="26" ry="4.6" fill={ink(0.14)} />
          <g className="anim-bob" style={{ animationDuration: '4.6s' }}>
            <rect x="-9" y="0" width="18" height="27" rx="3" fill={C.roofDeep} />
            <ellipse cx="-7" cy="29" rx="7" ry="3" fill={C.ink} opacity="0.8" />
            <ellipse cx="9" cy="29" rx="7" ry="3" fill={C.ink} opacity="0.7" />
            <path d="M -13 2 L 13 2 L 11 -35 L -11 -35 Z" fill={C.stationGreen} />
            <path d="M 4 -35 L 11 -35 L 13 2 L 5 2 Z" fill="rgba(255,244,220,0.16)" />
            {/* Open book */}
            <g transform="translate(0 -14)">
              <path d="M 0 0 L -17 -5 L -17 9 L 0 13 Z" fill={C.paper} />
              <path d="M 0 0 L 17 -5 L 17 9 L 0 13 Z" fill={C.cream} />
              <path d="M -14 -2 L -3 1 M -14 3 L -3 6 M 3 1 L 14 -2 M 3 6 L 14 3" stroke={ink(0.25)} strokeWidth="1.6" />
              <path d="M -17 -5 L 0 0 L 17 -5 L 17 -8 L 0 -3 L -17 -8 Z" fill="#8C6BA8" />
            </g>
            <circle cx="0" cy="-47" r="12.4" fill={C.skinMid} />
            <ellipse cx="6" cy="-42" rx="3.6" ry="2.4" fill={C.blush} opacity="0.4" />
            <path d="M -12.4 -49 Q -12.4 -63 0 -63 Q 12.4 -63 12.4 -49 Q 8 -57 0 -56 Q -8 -57 -12.4 -49 Z" fill={C.hairGrey} />
            <circle cx="0" cy="-63" r="5.4" fill={C.hairGrey} />
          </g>
        </g>

        {/* Bakery counter in the ticket hall */}
        {bakeryOpen && (
          <g transform="translate(620 150)" filter="url(#cutShadow)">
            <ellipse cx="0" cy="124" rx="112" ry="8" fill={ink(0.14)} />
            <rect x="-90" y="60" width="180" height="60" rx="4" fill={C.platformEdge} />
            <rect x="-90" y="60" width="180" height="60" rx="4" fill="url(#weatherboard)" opacity="0.6" />
            <rect x="-100" y="46" width="200" height="16" rx="4" fill={C.paper} />
            <rect x="-100" y="46" width="200" height="5" rx="2" fill={C.woodPale} opacity="0.7" />
            {/* Priya behind the counter */}
            <g transform="translate(24 48)">
              <g className="anim-bob" style={{ animationDuration: '4.2s' }}>
                <path d="M -12 0 L 12 0 L 10 -34 L -10 -34 Z" fill={C.brick} opacity="0.92" />
                <path d="M -9 -26 L 9 -26 L 8 -2 L -8 -2 Z" fill={C.cream} />
                <path d="M -9 -26 L 9 -26 L 8.6 -20 L -8.6 -20 Z" fill={ink(0.07)} />
                <circle cx="0" cy="-46" r="11.6" fill={C.skinMid} />
                <ellipse cx="6" cy="-41" rx="3.4" ry="2.2" fill={C.blush} opacity="0.45" />
                <path d="M -11.6 -48 Q -11.6 -62 0 -62 Q 11.6 -62 11.6 -48 Q 8 -56 0 -55 Q -8 -56 -11.6 -48 Z" fill={C.hair1} />
                <path d="M 9 -60 q 12 3 9 15 q -2 9 -9 7" fill={C.hair1} />
                <circle cx="-6" cy="-58" r="2.6" fill={C.gold} />
              </g>
            </g>
            {/* Display case */}
            <rect x="-80" y="-56" width="160" height="102" rx="3" fill={C.glass} opacity="0.42" />
            <path d="M -66 40 L -30 -52 L -8 -52 L -44 40 Z" fill="#FFFFFF" opacity="0.16" />
            <rect x="-80" y="-56" width="160" height="10" rx="3" fill={C.wood} />
            <rect x="-80" y="38" width="160" height="8" rx="2" fill={C.wood} />
            <rect x="-76" y="-10" width="152" height="4" fill={C.paper} opacity="0.85" />
            <rect x="-76" y="16" width="152" height="4" fill={C.paper} opacity="0.85" />
            {/* Buns and loaves, with paper doilies */}
            <g>
              <ellipse cx="-52" cy="-16" rx="20" ry="4" fill={C.cream} />
              <ellipse cx="-52" cy="-24" rx="18" ry="10" fill={C.wood} />
              <ellipse cx="-52" cy="-30" rx="16" ry="8" fill={C.goldPale} />
              <path d="M -62 -32 q 10 -5 20 0" stroke={C.woodDeep} strokeWidth="2" fill="none" opacity="0.6" />
              <ellipse cx="-14" cy="-14" rx="16" ry="3.6" fill={C.cream} />
              <ellipse cx="-14" cy="-22" rx="14" ry="9" fill={C.woodDeep} />
              <ellipse cx="-14" cy="-27" rx="12" ry="7" fill={C.gold} />
              <rect x="18" y="-32" width="44" height="18" rx="3" fill={C.paper} />
              <rect x="18" y="-32" width="44" height="6" fill={C.blossom} opacity="0.8" />
              <ellipse cx="-46" cy="10" rx="16" ry="3.6" fill={C.cream} />
              <ellipse cx="-46" cy="4" rx="14" ry="8" fill={C.gold} />
              <circle cx="-46" cy="-2" r="2.6" fill={C.brick} />
              <rect x="4" y="-4" width="34" height="18" rx="3" fill={C.brickDeep} />
              <rect x="44" y="-4" width="30" height="18" rx="3" fill={C.wood} />
              <ellipse cx="-52" cy="34" rx="17" ry="7" fill={C.woodPale} />
              <ellipse cx="-12" cy="35" rx="15" ry="6.4" fill={C.gold} />
              <rect x="24" y="24" width="42" height="14" rx="3" fill={C.paperDeep} />
            </g>
            {/* Striped awning with scalloped edge */}
            <g>
              {Array.from({ length: 8 }, (_, i) => (
                <g key={i}>
                  <rect x={-100 + i * 25} y="-84" width="25" height="30" fill={i % 2 ? C.cream : C.brick} />
                  <path
                    d={`M ${-100 + i * 25} -54 q 12.5 15 25 0 Z`}
                    fill={i % 2 ? C.cream : C.brick}
                  />
                </g>
              ))}
              <rect x="-100" y="-84" width="200" height="5" fill={ink(0.14)} />
            </g>
            <text
              x="0"
              y="104"
              textAnchor="middle"
              fontFamily="var(--font-display)"
              fontSize="20"
              letterSpacing="2"
              fill={C.inkSoft}
            >
              PRIYA’S
            </text>
          </g>
        )}
        {/* Warm interior grade over the whole room */}
        <path d="M -186 -16 L 296 -104 L 778 -12 L 742 296 L 700 356 L -104 356 L -150 290 Z" fill="url(#roomGlow)" pointerEvents="none" />
      </g>

      <Tuft x={180} y={838} scale={1.4} colour={C.hedge} />
      <Tuft x={1420} y={832} scale={1.2} />
      <Cloud x={1290} y={130} scale={0.8} opacity={0.5} drift={52} />
      <ForegroundCorners />
    </g>
  );
}
