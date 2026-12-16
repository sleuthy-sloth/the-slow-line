import { C, ink } from './palette';
import { SteamPuffs } from './scenery';

export interface StationProps {
  /** How far the building has been brought back. */
  state: 'broken' | 'repaired' | 'upgraded';
  /** Bunting is strung when the decor is in place. */
  bunting?: boolean;
  baskets?: boolean;
  clockWorks?: boolean;
  stoveLit?: boolean;
  nameboard?: boolean;
  /** 0 = clear, 1 = fully in leaf. */
  season?: number;
}

/**
 * The halt itself: a single-storey brick and green-painted building with a
 * canopy along the platform. Drawn from the station's restore state so that
 * every purchase the player makes is visible right here.
 *
 * Materials carry the overhaul: tiled roof, brick courses on the plinth,
 * weatherboarded walls, a scalloped canopy valance, curtained windows that
 * glow warm once the stove is lit, and ivy that only climbs a loved building.
 */
export function StationBuilding({
  state,
  bunting,
  baskets,
  clockWorks,
  stoveLit,
  nameboard,
}: StationProps) {
  const sag = state === 'broken';
  const roofY = sag ? 6 : 0;
  const wall = state === 'broken' ? '#71806A' : C.stationGreen;

  return (
    <g filter="url(#cutShadow)">
      {/* Grounding shadow */}
      <ellipse cx="215" cy="256" rx="250" ry="14" fill={ink(0.22)} /><ellipse cx="205" cy="253" rx="215" ry="9" fill={ink(0.18)} />

      {/* Building mass */}
      <path
        d={`M 0 40 L 0 250 L 400 250 L 400 40 L 200 ${sag ? -18 : -34} Z`}
        fill={wall}
      />
      {/* Weatherboarding over the walls */}
      <path
        d={`M 0 40 L 0 250 L 400 250 L 400 40 L 200 ${sag ? -18 : -34} Z`}
        fill="url(#weatherboard)"
        opacity={sag ? 0.55 : 0.8}
      />
      <path d={`M 0 40 L 0 250 L 400 250 L 400 40 L 200 ${sag ? -18 : -34} Z`} fill="url(#wallGrad)" />
      {/* Ambient occlusion where wall meets plinth and under the eaves */}
      <rect x="0" y="182" width="400" height="16" fill={ink(0.16)} />
      {/* Sunlit right face, shaded left gable */}
      <path
        d={`M ${sag ? 210 : 200} ${sag ? -18 : -34} L 400 40 L 400 250 L 210 250 Z`}
        fill="rgba(255,240,210,0.10)"
      />
      <path d={`M 0 40 L ${sag ? 210 : 200} ${sag ? -18 : -34} L 120 250 L 0 250 Z`} fill={ink(0.06)} />
      {/* Corner boards */}
      <rect x="0" y="40" width="9" height="210" fill={sag ? ink(0.10) : C.stationGreenDeep} />
      <rect x="391" y="40" width="9" height="210" fill={sag ? ink(0.10) : C.stationGreenDeep} />

      {/* Brick plinth with real courses */}
      <rect x="0" y="196" width="400" height="54" fill={state === 'broken' ? '#9A7B62' : C.brick} />
      <rect x="0" y="196" width="400" height="54" fill="url(#brickPattern)" />
      <rect x="0" y="196" width="400" height="5" fill={C.stonePale} opacity="0.8" />
      <rect x="0" y="240" width="400" height="10" fill={ink(0.14)} />
      {sag && (
        <g fill={C.hedge} opacity="0.8">
          <circle cx="36" cy="248" r="9" />
          <circle cx="352" cy="249" r="11" />
          <circle cx="322" cy="250" r="7" />
        </g>
      )}

      {/* Ivy, only once somebody cares */}
      {!sag && (
        <g>
          <path d="M 6 250 C 2 200, 14 168, 8 128 C 4 100, 16 76, 26 58" stroke={C.leafDeep} strokeWidth="4" fill="none" opacity="0.7" />
          {[
            [10, 232, 13], [4, 204, 11], [14, 178, 12], [7, 150, 10], [16, 124, 11],
            [10, 98, 9], [22, 76, 9], [30, 60, 7], [392, 238, 10], [396, 212, 8],
          ].map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill={i % 3 === 0 ? C.leaf : C.hedge} opacity="0.9" />
          ))}
          <circle cx="14" cy="186" r="3.4" fill={C.blossom} />
          <circle cx="8" cy="136" r="3" fill={C.cream} />
          <circle cx="20" cy="104" r="3.2" fill={C.blossom} />
        </g>
      )}

      {/* Roof: tiled slopes, ridge caps, eaves shadow */}
      <path
        d={`M -22 ${54 + roofY} L 200 ${-44 + roofY} L 422 ${54 + roofY} L 422 ${70 + roofY} L 200 ${-28 + roofY} L -22 ${70 + roofY} Z`}
        fill="url(#roofGrad)"
      />
      <path
        d={`M -22 ${54 + roofY} L 200 ${-44 + roofY} L 422 ${54 + roofY} L 422 ${70 + roofY} L 200 ${-28 + roofY} L -22 ${70 + roofY} Z`}
        fill="url(#roofTiles)"
      />
      {/* Shaded left slope, sunlit right slope */}
      <path d={`M -22 ${54 + roofY} L 200 ${-44 + roofY} L 200 ${-28 + roofY} L -22 ${70 + roofY} Z`} fill={ink(0.16)} />
      <path d={`M 200 ${-44 + roofY} L 422 ${54 + roofY} L 422 ${70 + roofY} L 200 ${-28 + roofY} Z`} fill="rgba(255,240,210,0.08)" />
      {/* Ridge */}
      <path d={`M 188 ${-40 + roofY} Q 200 ${-50 + roofY} 212 ${-40 + roofY} L 208 ${-32 + roofY} L 192 ${-32 + roofY} Z`} fill={C.roofTileDeep} />
      {/* Eaves shadow on the wall */}
      <rect x="0" y={66 + roofY} width="400" height="12" fill={ink(0.13)} />
      {sag && (
        <g fill={C.hedge} opacity="0.75">
          <ellipse cx="88" cy={34 + roofY} rx="26" ry="8" transform={`rotate(-24 88 ${34 + roofY})`} />
          <ellipse cx="300" cy={26 + roofY} rx="20" ry="7" transform={`rotate(24 300 ${26 + roofY})`} />
        </g>
      )}

      {/* Chimney with brick courses and a pot */}
      <g>
        <rect x="300" y={-52 + roofY} width="34" height="60" fill={state === 'broken' ? '#8E8478' : C.brickDeep} />
        <rect x="300" y={-52 + roofY} width="34" height="60" fill="url(#brickPattern)" />
        <rect x="300" y={-52 + roofY} width="10" height="60" fill={ink(0.14)} />
        <rect x="294" y={-60 + roofY} width="46" height="10" rx="2" fill={C.stone} />
        <path d={`M 306 ${-60 + roofY} L 309 ${-78 + roofY} L 325 ${-78 + roofY} L 328 ${-60 + roofY} Z`} fill={sag ? '#8E8478' : C.brickPale} />
        <ellipse cx="317" cy={-78 + roofY} rx="8" ry="2.6" fill={ink(0.35)} />
      </g>
      {stoveLit && <SteamPuffs x={317} y={-84 + roofY} scale={1.15} tone="smoke" />}

      {/* Canopy over the platform, with a scalloped valance */}
      <g>
        <path
          d={`M -16 ${116 + (sag ? 14 : 0)} L 416 ${116 + (sag ? 18 : 0)} L 416 ${100 + (sag ? 18 : 0)} L -16 ${100 + (sag ? 14 : 0)} Z`}
          fill={state === 'broken' ? '#B9A88E' : C.platformEdge}
        />
        {/* Glass panes in the canopy roof */}
        {!sag &&
          [30, 110, 190, 270, 350].map((px) => (
            <path
              key={px}
              d={`M ${px} ${113} L ${px + 52} ${113} L ${px + 46} ${102} L ${px + 6} ${102} Z`}
              fill={C.glass}
              opacity="0.5"
            />
          ))}
        <path
          d={`M -16 ${100 + (sag ? 14 : 0)} L 416 ${100 + (sag ? 18 : 0)} L 416 ${90 + (sag ? 18 : 0)} L -16 ${90 + (sag ? 14 : 0)} Z`}
          fill={state === 'broken' ? '#A08F76' : C.stationGreenDeep}
        />
        {/* Valance: alternating scallops, green and cream */}
        {Array.from({ length: 16 }, (_, i) => {
          const vx = -16 + i * 27;
          const vy = 116 + (sag ? 14 + i * 0.27 : 0);
          return (
            <path
              key={i}
              d={`M ${vx} ${vy} q 13.5 15 27 0 Z`}
              fill={sag ? '#A08F76' : i % 2 === 0 ? C.stationGreen : C.cream}
              opacity={sag ? 0.9 : 1}
            />
          );
        })}
        {/* Canopy brackets, proper spandrels */}
        {[40, 130, 270, 360].map((bx) => (
          <path
            key={bx}
            d={`M ${bx} ${116 + (sag ? 16 : 2)} q -16 4 -18 34 M ${bx} ${116 + (sag ? 16 : 2)} L ${bx - 18} ${150 + (sag ? 16 : 2)}`}
            stroke={sag ? ink(0.22) : C.stationGreenDeep}
            strokeWidth="4.5"
            fill="none"
            strokeLinecap="round"
          />
        ))}
        {/* Shadow the canopy throws on the wall */}
        <rect x="0" y={118 + (sag ? 14 : 0)} width="400" height="16" fill={ink(0.10)} />
      </g>

      {/* Windows: curtained, warm when the stove is lit */}
      {[
        [26, 140],
        [110, 140],
        [268, 140],
      ].map(([wx, wy], wi) => (
        <g key={`${wx}`}>
          <rect x={wx - 3} y={wy - 3} width="68" height="62" rx="3" fill={ink(0.12)} />
          <rect x={wx} y={wy} width="62" height="56" rx="3" fill={C.paper} />
          <rect
            x={wx + 6}
            y={wy + 6}
            width="50"
            height="44"
            rx="2"
            fill={stoveLit && wi === 2 ? 'url(#glassWarmGradient)' : sag ? '#8FA0A6' : 'url(#glassGradient)'}
          />
          {/* Curtains */}
          {!sag && (
            <g fill={C.cream} opacity="0.9">
              <path d={`M ${wx + 6} ${wy + 6} h 13 q -5 22 0 44 h -13 Z`} />
              <path d={`M ${wx + 56} ${wy + 6} h -13 q 5 22 0 44 h 13 Z`} />
            </g>
          )}
          {/* Sky reflection slash */}
          {!sag && (
            <path d={`M ${wx + 14} ${wy + 50} L ${wx + 34} ${wy + 6} L ${wx + 44} ${wy + 6} L ${wx + 24} ${wy + 50} Z`} fill="#FFFFFF" opacity="0.18" />
          )}
          <line x1={wx + 31} y1={wy + 6} x2={wx + 31} y2={wy + 50} stroke={C.paper} strokeWidth="3" />
          <line x1={wx + 6} y1={wy + 28} x2={wx + 56} y2={wy + 28} stroke={C.paper} strokeWidth="3" />
          {/* Sill and flower box */}
          <rect x={wx - 2} y={wy + 56} width="66" height="6" rx="2" fill={C.stonePale} />
          {!sag && (
            <g>
              <rect x={wx + 4} y={wy + 62} width="54" height="11" rx="2" fill={C.woodDeep} />
              <circle cx={wx + 14} cy={wy + 62} r="6" fill={C.leaf} />
              <circle cx={wx + 31} cy={wy + 60} r="7" fill={C.hedge} />
              <circle cx={wx + 48} cy={wy + 62} r="6" fill={C.leaf} />
              <circle cx={wx + 20} cy={wy + 58} r="3" fill={C.blossom} />
              <circle cx={wx + 40} cy={wy + 57} r="3" fill={C.gold} />
            </g>
          )}
          {sag && (
            <path
              d={`M ${wx + 12} ${wy + 10} L ${wx + 26} ${wy + 30} L ${wx + 18} ${wy + 48}`}
              stroke={ink(0.28)}
              strokeWidth="2"
              fill="none"
            />
          )}
        </g>
      ))}

      {/* Door: panelled, with a fanlight and a brass knob */}
      <g>
        <rect x="189" y="137" width="66" height="113" rx="3" fill={ink(0.12)} />
        <rect x="192" y="140" width="60" height="110" rx="3" fill={C.paper} />
        <rect x="198" y="146" width="48" height="104" rx="2" fill={state === 'broken' ? C.woodDeep : C.stationGreenDeep} />
        <rect x="198" y="146" width="48" height="104" rx="2" fill="url(#woodPlanks)" opacity="0.5" />
        <rect x="204" y="154" width="36" height="38" rx="2" fill={stoveLit ? 'url(#glassWarmGradient)' : 'url(#glassGradient)'} opacity="0.95" />
        <line x1="222" y1="154" x2="222" y2="192" stroke={state === 'broken' ? C.woodDeep : C.stationGreenDeep} strokeWidth="3" />
        <rect x="204" y="200" width="36" height="20" rx="2" fill="none" stroke={ink(0.22)} strokeWidth="2.4" />
        <rect x="204" y="226" width="36" height="18" rx="2" fill="none" stroke={ink(0.22)} strokeWidth="2.4" />
        <circle cx="238" cy="208" r="3.6" fill="url(#brassGradient)" />
        <rect x="208" y="238" width="28" height="5" rx="2" fill="url(#brassGradient)" opacity="0.9" />
        {sag && <path d="M 198 216 L 246 232" stroke={ink(0.25)} strokeWidth="3" />}
        {/* Step and worn mat */}
        <rect x="186" y="250" width="72" height="7" rx="2" fill={C.stone} />
      </g>

      {/* Nameboard, with a stitched border once repainted */}
      <g>
        <rect x="94" y="94" width="216" height="34" rx="3" fill={ink(0.14)} />
        <rect x="96" y="92" width="212" height="30" rx="3" fill={nameboard ? C.stationGreenDeep : '#8E8578'} />
        <rect x="100" y="96" width="204" height="22" rx="2" fill={nameboard ? '#2F4C3A' : '#7C7466'} />
        {nameboard && (
          <rect x="103" y="99" width="198" height="16" rx="2" fill="none" stroke={C.gold} strokeWidth="1.2" strokeDasharray="4 3" opacity="0.75" />
        )}
        <text
          x="202"
          y="112"
          textAnchor="middle"
          fontFamily="var(--font-display)"
          fontSize="15"
          letterSpacing="2.4"
          fill={nameboard ? C.gold : '#B9B2A4'}
        >
          HOLLYBUSH
        </text>
      </g>

      {/* Bunting, swaying as one string */}
      {bunting && (
        <g className="anim-sway" style={{ animationDuration: '6.5s' }}>
          <path d="M -14 74 Q 190 112 414 70" stroke={ink(0.25)} strokeWidth="1.8" fill="none" />
          {Array.from({ length: 13 }, (_, i) => {
            const t = (i + 0.5) / 13;
            const x = -14 + t * 428;
            const y = 74 + Math.sin(t * Math.PI) * 32 - t * 4;
            const colours = [C.brick, C.cream, C.glass, C.gold, C.stationGreen, C.blossom];
            return (
              <g key={i}>
                <path
                  d={`M ${x - 8} ${y} L ${x + 8} ${y} L ${x} ${y + 16} Z`}
                  fill={colours[i % colours.length]}
                />
                <path d={`M ${x} ${y} L ${x + 8} ${y} L ${x} ${y + 16} Z`} fill={ink(0.10)} />
              </g>
            );
          })}
        </g>
      )}

      {/* Hanging baskets either side of the door, each swinging gently */}
      {baskets &&
        [168, 276].map((bx, bi) => (
          <g key={bx} transform={`translate(${bx} 118)`}>
            <g className="anim-swing" style={{ animationDelay: `${bi * 1.4}s` }}>
              <path d="M 0 0 L -13 34 M 0 0 L 13 34 M 0 0 L 0 34" stroke={ink(0.3)} strokeWidth="1.8" />
              <path d="M -17 34 Q 0 68 17 34 Z" fill={C.woodDeep} />
              <path d="M -17 34 Q 0 68 17 34" fill="none" stroke={ink(0.2)} strokeWidth="2" />
              <ellipse cx="0" cy="34" rx="17" ry="4.4" fill={C.woodWarm} />
              <circle cx="-10" cy="32" r="8" fill={C.leafDeep} />
              <circle cx="1" cy="27" r="9.5" fill={C.leaf} />
              <circle cx="12" cy="32" r="7.5" fill={C.hedge} />
              <circle cx="5" cy="22" r="6" fill={C.leafLight} />
              {/* Trailing strands */}
              <path d="M -14 40 q -3 12 2 20 M 14 40 q 4 11 -1 19" stroke={C.leaf} strokeWidth="2.6" fill="none" strokeLinecap="round" />
              <circle cx="-7" cy="38" r="4" fill={C.blossom} />
              <circle cx="8" cy="39" r="4" fill={C.brick} />
              <circle cx="1" cy="31" r="3.4" fill={C.cream} />
              <circle cx="-13" cy="52" r="3" fill={C.blossomDeep} />
            </g>
          </g>
        ))}

      {/* Clock on the gable; the minute hand creeps when it works */}
      <g transform="translate(330 62)">
        <circle r="21" fill={ink(0.14)} cy="2" />
        <circle r="19" fill={C.paper} stroke={C.roofDeep} strokeWidth="3.5" />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i * Math.PI) / 6;
          return (
            <line
              key={i}
              x1={13.5 * Math.sin(a)}
              y1={-13.5 * Math.cos(a)}
              x2={16 * Math.sin(a)}
              y2={-16 * Math.cos(a)}
              stroke={ink(0.45)}
              strokeWidth={i % 3 === 0 ? 2.2 : 1.2}
            />
          );
        })}
        {clockWorks ? (
          <g stroke={C.ink} strokeWidth="2.4" strokeLinecap="round">
            <line x1="0" y1="0" x2="7" y2="5" />
            <g className="anim-clock">
              <line x1="0" y1="2" x2="0" y2="-12" />
            </g>
            <circle r="1.8" fill={C.brassDeep} stroke="none" />
          </g>
        ) : (
          <path d="M -9 -8 L 9 8 M 9 -8 L -9 8" stroke={ink(0.3)} strokeWidth="2.6" strokeLinecap="round" />
        )}
      </g>

      {/* Warm spill from the waiting-room window once the stove is lit */}
      {stoveLit && (
        <g pointerEvents="none">
          <rect x="268" y="140" width="62" height="56" rx="3" fill={C.flame} opacity="0.16" className="anim-flicker" />
          <ellipse cx="299" cy="205" rx="70" ry="26" fill="url(#glowGold)" opacity="0.35" className="anim-glow" />
        </g>
      )}
    </g>
  );
}
