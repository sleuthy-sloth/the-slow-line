import { C, ink } from '../palette';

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

  return (
    <g filter="url(#cutShadow)">
      {/* Building mass */}
      <path
        d={`M 0 40 L 0 250 L 400 250 L 400 40 L 200 ${sag ? -18 : -34} Z`}
        fill={state === 'broken' ? '#7E8A74' : C.stationGreen}
      />
      {/* Slightly darker face for depth */}
      <path
        d={`M ${sag ? 210 : 200} ${sag ? -18 : -34} L 400 40 L 400 250 L 210 250 Z`}
        fill={ink(0.07)}
      />
      {/* Brick plinth */}
      <rect x="0" y="196" width="400" height="54" fill={state === 'broken' ? '#9A7B62' : C.brick} />
      <g fill={ink(0.06)}>
        <rect x="14" y="212" width="42" height="7" />
        <rect x="74" y="212" width="42" height="7" />
        <rect x="134" y="212" width="42" height="7" />
        <rect x="44" y="228" width="42" height="7" />
        <rect x="104" y="228" width="42" height="7" />
        <rect x="232" y="212" width="42" height="7" />
        <rect x="292" y="212" width="42" height="7" />
        <rect x="352" y="228" width="42" height="7" />
      </g>

      {/* Roof */}
      <path
        d={`M -22 ${54 + roofY} L 200 ${-44 + roofY} L 422 ${54 + roofY} L 422 ${70 + roofY} L 200 ${-28 + roofY} L -22 ${70 + roofY} Z`}
        fill={C.roof}
      />
      <path
        d={`M -22 ${54 + roofY} L 200 ${-44 + roofY} L 422 ${54 + roofY} L 200 ${-36 + roofY} Z`}
        fill={C.roofDeep}
        opacity="0.55"
      />
      {/* Chimney */}
      <rect x="300" y={-52 + roofY} width="34" height="58" fill={state === 'broken' ? '#8E8478' : C.brickDeep} />
      <rect x="294" y={-58 + roofY} width="46" height="10" fill={C.stone} />
      {stoveLit && (
        <g opacity="0.75">
          <ellipse cx="317" cy={-64 + roofY} rx="16" ry="20" fill="url(#glowGold)" />
          <path
            d={`M 314 ${-62 + roofY} C 306 ${-84 + roofY}, 324 ${-90 + roofY}, 318 ${-104 + roofY}`}
            stroke={ink(0.16)}
            strokeWidth="7"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      )}

      {/* Canopy over the platform */}
      <path
        d={`M -14 ${112 + (sag ? 14 : 0)} L 414 ${112 + (sag ? 18 : 0)} L 414 ${100 + (sag ? 18 : 0)} L -14 ${100 + (sag ? 14 : 0)} Z`}
        fill={state === 'broken' ? '#B9A88E' : C.platformEdge}
      />
      <path
        d={`M -14 ${100 + (sag ? 14 : 0)} L 414 ${100 + (sag ? 18 : 0)} L 414 ${92 + (sag ? 18 : 0)} L -14 ${92 + (sag ? 14 : 0)} Z`}
        fill={state === 'broken' ? '#A08F76' : C.brass}
      />
      {/* Canopy brackets */}
      {[40, 130, 270, 360].map((bx) => (
        <path
          key={bx}
          d={`M ${bx} ${112 + (sag ? 16 : 2)} L ${bx - 12} ${150 + (sag ? 16 : 2)}`}
          stroke={ink(0.16)}
          strokeWidth="5"
          strokeLinecap="round"
        />
      ))}

      {/* Windows */}
      {[
        [26, 132],
        [110, 132],
        [268, 132],
      ].map(([wx, wy]) => (
        <g key={`${wx}`}>
          <rect x={wx} y={wy} width="62" height="56" rx="3" fill={C.paper} />
          <rect x={wx + 6} y={wy + 6} width="50" height="44" rx="2" fill={state === 'broken' ? '#8FA0A6' : C.glass} />
          <line x1={wx + 31} y1={wy + 6} x2={wx + 31} y2={wy + 50} stroke={C.paper} strokeWidth="3" />
          <line x1={wx + 6} y1={wy + 28} x2={wx + 56} y2={wy + 28} stroke={C.paper} strokeWidth="3" />
          {state === 'broken' && (
            <path
              d={`M ${wx + 12} ${wy + 10} L ${wx + 26} ${wy + 30} L ${wx + 18} ${wy + 48}`}
              stroke={ink(0.28)}
              strokeWidth="2"
              fill="none"
            />
          )}
        </g>
      ))}

      {/* Door */}
      <g>
        <rect x="192" y="140" width="60" height="110" rx="3" fill={C.paper} />
        <rect x="198" y="146" width="48" height="104" rx="2" fill={state === 'broken' ? C.woodDeep : C.wood} />
        <rect x="204" y="156" width="36" height="40" rx="2" fill={C.glass} opacity="0.85" />
        <circle cx="238" cy="204" r="3.4" fill={C.brass} />
        {state === 'broken' && (
          <path d="M 198 216 L 246 232" stroke={ink(0.25)} strokeWidth="3" />
        )}
      </g>

      {/* Nameboard */}
      <g>
        <rect x="96" y="96" width="212" height="30" rx="3" fill={nameboard ? C.stationGreenDeep : '#8E8578'} />
        <rect x="100" y="100" width="204" height="22" rx="2" fill={nameboard ? '#2F4C3A' : '#7C7466'} />
        <text
          x="202"
          y="116"
          textAnchor="middle"
          fontFamily="var(--font-display)"
          fontSize="15"
          letterSpacing="2.4"
          fill={nameboard ? C.gold : '#B9B2A4'}
        >
          HOLLYBUSH
        </text>
      </g>

      {/* Bunting */}
      {bunting && (
        <g>
          <path d="M -14 78 Q 190 112 414 74" stroke={ink(0.2)} strokeWidth="1.6" fill="none" />
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
            const t = i / 8;
            const x = -14 + t * 428;
            const y = 78 + Math.sin(t * Math.PI) * 30;
            const colours = [C.brick, C.paper, C.glass, C.gold, C.stationGreen];
            return (
              <path
                key={i}
                d={`M ${x - 7} ${y} L ${x + 7} ${y} L ${x} ${y + 14} Z`}
                fill={colours[i % colours.length]}
              />
            );
          })}
        </g>
      )}

      {/* Hanging baskets either side of the door */}
      {baskets && (
        <g>
          {[168, 276].map((bx) => (
            <g key={bx}>
              <path d={`M ${bx} 118 L ${bx} 150`} stroke={ink(0.25)} strokeWidth="2" />
              <path
                d={`M ${bx - 16} 152 Q ${bx} 184 ${bx + 16} 152 Z`}
                fill={C.woodDeep}
              />
              <circle cx={bx - 9} cy="150" r="7" fill={C.leaf} />
              <circle cx={bx + 2} cy="146" r="8" fill={C.leafPale} />
              <circle cx={bx + 11} cy="151" r="6.5" fill={C.leaf} />
              <circle cx={bx - 6} cy="157" r="4" fill={C.blossom} />
              <circle cx={bx + 6} cy="158" r="4" fill={C.brick} />
            </g>
          ))}
        </g>
      )}

      {/* Clock on the gable */}
      <g transform="translate(330 96)">
        <circle r="19" fill={C.paper} stroke={C.roofDeep} strokeWidth="3.5" />
        {clockWorks ? (
          <g stroke={C.ink} strokeWidth="2.4" strokeLinecap="round">
            <line x1="0" y1="0" x2="0" y2="-11" />
            <line x1="0" y1="0" x2="8" y2="4" />
            <circle r="1.6" fill={C.ink} stroke="none" />
          </g>
        ) : (
          <path d="M -9 -8 L 9 8 M 9 -8 L -9 8" stroke={ink(0.3)} strokeWidth="2.6" />
        )}
      </g>

      {/* Waiting-room stove glow at the window once lit */}
      {stoveLit && (
        <rect x="268" y="132" width="62" height="56" rx="3" fill={C.flame} opacity="0.22" />
      )}
    </g>
  );
}