import type { ReactNode } from 'react';
import { C, ink } from '../palette';
import { Cloud, Flowers, Tuft, hillPath } from '../Stage';
import { StationBuilding } from '../StationBuilding';
import { STAGE_H, STAGE_W } from '../Stage';
import type { Weather } from '../../sim/types';
import { WEATHER } from '../../sim/content/weather';
import { Figure } from '../Crowd';

export interface ZoneArtProps {
  weather: Weather;
  restore: {
    bench: boolean;
    baskets: boolean;
    clock: boolean;
    stove: boolean;
    nameboard: boolean;
    signal: boolean;
    bunting: boolean;
    notice: boolean;
  };
  /** Story extras, so the village visibly changes. */
  bakeryOpen?: boolean;
  bookstallOpen?: boolean;
  cat?: boolean;
}

/** Sky, hills, clouds and weather flecks: shared by every zone. */
export function Backdrop({
  weather,
  children,
  hills = 1,
}: {
  weather: Weather;
  children?: ReactNode;
  hills?: number;
}) {
  const meta = WEATHER[weather];
  return (
    <g>
      <rect width={STAGE_W} height={STAGE_H} fill="url(#skyGradient)" style={{
        ['--sky-top' as string]: meta.sky.top,
        ['--sky-bottom' as string]: meta.sky.bottom,
      }} />
      <g opacity="0.55">
        <Cloud x={230} y={120} scale={1.15} opacity={0.8} />
        <Cloud x={720} y={82} scale={0.85} opacity={0.65} />
        <Cloud x={1220} y={140} scale={1.3} opacity={0.7} />
        <Cloud x={1420} y={70} scale={0.7} opacity={0.5} />
      </g>
      <path d={hillPath(-80, 470, 900, 190, 1.4 * hills)} fill={C.hillFar} opacity="0.85" />
      <path d={hillPath(620, 470, 1100, 150, 2.6 * hills)} fill={C.hillFar} opacity="0.7" />
      {children}
      <Flecks weather={weather} />
    </g>
  );
}

/** Rain, snow and blown leaves. Deterministic so they do not shimmer. */
function Flecks({ weather }: { weather: Weather }) {
  const kind = WEATHER[weather].flecks;
  if (kind === 'none') return null;

  const items = Array.from({ length: 46 }, (_, i) => {
    const x = ((i * 137.5) % STAGE_W) + ((i * 53) % 40);
    const y = ((i * 79.3) % STAGE_H) + 20;
    return { x, y, k: i };
  });

  if (kind === 'rain') {
    return (
      <g stroke={C.rain} strokeWidth="2" strokeLinecap="round" opacity="0.55">
        {items.map(({ x, y, k }) => (
          <line key={k} x1={x} y1={y} x2={x - 5} y2={y + 26} />
        ))}
      </g>
    );
  }
  if (kind === 'snow') {
    return (
      <g fill={C.snow} opacity="0.8">
        {items.map(({ x, y, k }) => (
          <circle key={k} cx={x} cy={y} r={1.6 + (k % 3) * 0.9} />
        ))}
      </g>
    );
  }
  return (
    <g fill={C.gold} opacity="0.5">
      {items.map(({ x, y, k }) => (
        <path
          key={k}
          d={`M ${x} ${y} q 6 -6 12 0 q -6 6 -12 0 Z`}
          transform={`rotate(${(k * 37) % 360} ${x} ${y})`}
        />
      ))}
    </g>
  );
}

/** Ballast, sleepers and the two rails, receding slightly to the left. */
export function Track({ y = 690 }: { y?: number }) {
  return (
    <g>
      <rect x="-40" y={y} width={STAGE_W + 80} height="64" fill={C.ballast} />
      <rect x="-40" y={y} width={STAGE_W + 80} height="10" fill={C.ballastDark} opacity="0.5" />
      <g fill={C.sleeper}>
        {Array.from({ length: 22 }, (_, i) => (
          <rect key={i} x={-30 + i * 76} y={y + 12} width="26" height="42" rx="2" />
        ))}
      </g>
      <rect x="-40" y={y + 14} width={STAGE_W + 80} height="5" fill={C.rail} />
      <rect x="-40" y={y + 16} width={STAGE_W + 80} height="2" fill={C.railHi} opacity="0.8" />
      <rect x="-40" y={y + 46} width={STAGE_W + 80} height="5" fill={C.rail} />
      <rect x="-40" y={y + 48} width={STAGE_W + 80} height="2" fill={C.railHi} opacity="0.8" />
      {/* Ballast stones */}
      <g fill={C.ballastDark} opacity="0.4">
        {Array.from({ length: 60 }, (_, i) => (
          <ellipse
            key={i}
            cx={((i * 97) % (STAGE_W + 60)) - 20}
            cy={y + 8 + ((i * 31) % 50)}
            rx={2 + (i % 3)}
            ry={1.4 + (i % 2)}
          />
        ))}
      </g>
    </g>
  );
}

/** The platform slab, its edge line and the coping stones. */
export function PlatformSlab({ y = 754 }: { y?: number }) {
  return (
    <g>
      <rect x="-40" y={y} width={STAGE_W + 80} height={STAGE_H - y + 40} fill={C.platform} />
      <rect x="-40" y={y} width={STAGE_W + 80} height="9" fill={C.platformEdge} />
      <rect x="-40" y={y + 58} width={STAGE_W + 80} height="3" fill={ink(0.06)} />
      <rect x="-40" y={y + 116} width={STAGE_W + 80} height="3" fill={ink(0.05)} />
    </g>
  );
}

/**
 * The platform zone: the halt head-on, with the canopy, the bench, the signal
 * and the lane climbing away behind it.
 */
export function PlatformZone({ weather, restore, cat }: ZoneArtProps) {
  return (
    <g>
      <Backdrop weather={weather} />

      {/* Distant village on the ridge */}
      <g opacity="0.75">
        <path d={hillPath(980, 500, 700, 130, 3.1)} fill={C.hillMid} />
        <g fill={C.stone}>
          <rect x="1120" y="410" width="54" height="46" />
          <path d="M 1112 410 L 1147 382 L 1182 410 Z" fill={C.roof} />
          <rect x="1200" y="392" width="38" height="64" />
          <path d="M 1193 392 L 1219 368 L 1245 392 Z" fill={C.roofDeep} />
          <rect x="1262" y="418" width="62" height="38" />
          <path d="M 1254 418 L 1293 392 L 1332 418 Z" fill={C.roof} />
        </g>
        {/* Church tower */}
        <g>
          <rect x="1380" y="360" width="46" height="120" fill={C.stone} />
          <path d="M 1372 360 L 1403 318 L 1434 360 Z" fill={C.roofDeep} />
          <rect x="1398" y="386" width="10" height="16" fill={C.roofDeep} opacity="0.7" />
        </g>
      </g>

      {/* Field hedge behind the station */}
      <path d={hillPath(-40, 560, 500, 90, 0.6)} fill={C.hillMid} />
      <path d={hillPath(1180, 560, 520, 100, 1.9)} fill={C.hillMid} />

      <Track y={690} />
      <PlatformSlab y={754} />

      {/* Station building, centred slightly right of the platform's middle */}
      <g transform="translate(600 470) scale(1.02)">
        <StationBuilding
          state={restore.signal ? 'upgraded' : restore.clock ? 'repaired' : 'broken'}
          bunting={restore.bunting}
          baskets={restore.baskets}
          clockWorks={restore.clock}
          stoveLit={restore.stove}
          nameboard={restore.nameboard}
        />
      </g>

      {/* Bench */}
      <g transform="translate(430 748)">
        {restore.bench ? (
          <g filter="url(#cutShadow)">
            <rect x="-52" y="-26" width="104" height="8" rx="3" fill={C.stationGreenDeep} />
            <rect x="-52" y="-14" width="104" height="8" rx="3" fill={C.stationGreen} />
            <rect x="-46" y="-6" width="10" height="22" fill={C.roofDeep} />
            <rect x="36" y="-6" width="10" height="22" fill={C.roofDeep} />
            <path d="M -56 -38 L 56 -38 L 52 -44 L -52 -44 Z" fill={C.stationGreenDeep} />
            <rect x="-4" y="-44" width="8" height="18" fill={C.stationGreenDeep} opacity="0.5" />
          </g>
        ) : (
          <g filter="url(#cutShadow)">
            <path d="M -50 -20 L 46 -14 L 44 -6 L -52 -12 Z" fill="#9A8E7C" />
            <rect x="-40" y="-10" width="9" height="18" fill={C.woodDeep} transform="rotate(8 -40 -10)" />
            <rect x="30" y="-14" width="9" height="6" fill={C.woodDeep} />
            <Tuft x={-14} y={-14} scale={0.8} colour={C.hedge} />
          </g>
        )}
      </g>

      {/* Notice board */}
      <g transform="translate(300 700)">
        {restore.notice ? (
          <g filter="url(#cutShadow)">
            <rect x="-22" y="-46" width="44" height="52" rx="2" fill={C.woodDeep} />
            <rect x="-18" y="-42" width="36" height="42" rx="1" fill={C.paperDeep} />
            <rect x="-14" y="-38" width="26" height="7" fill={C.paper} transform="rotate(-2)" />
            <rect x="-12" y="-27" width="22" height="6" fill={C.goldPale} transform="rotate(1.5)" />
            <rect x="-15" y="-18" width="28" height="6" fill={C.paper} transform="rotate(-1)" />
            <rect x="-4" y="6" width="8" height="42" fill={C.woodDeep} />
          </g>
        ) : null}
      </g>

      {/* Signal, restored or not */}
      <g transform="translate(1370 700)">
        <rect x="-4" y="-250" width="9" height="250" rx="3" fill={C.roof} />
        <rect x="-18" y="-262" width="38" height="34" rx="4" fill={restore.signal ? C.brick : '#8E7A6A'} />
        <circle cx="0" cy="-248" r="7" fill={restore.signal ? C.gold : '#6E6357'} />
        {restore.signal && <circle cx="0" cy="-248" r="14" fill="url(#glowGold)" opacity="0.8" />}
        <rect x="-14" y="-218" width="30" height="7" rx="3" fill={C.roofDeep} />
        {restore.signal && <rect x="-20" y="-120" width="12" height="30" fill={C.brass} />}
      </g>

      {/* Lamp post */}
      <g transform="translate(1120 760)">
        <rect x="-4" y="-220" width="8" height="220" rx="3" fill={C.roof} />
        <path d="M -4 -220 Q -4 -240 -26 -240" stroke={C.roof} strokeWidth="7" fill="none" strokeLinecap="round" />
        <path d="M -36 -240 L -14 -240 L -18 -220 L -32 -220 Z" fill={C.paper} />
        <path d="M -34 -232 L -16 -232 L -18 -222 L -32 -222 Z" fill={C.goldPale} opacity="0.85" />
        <ellipse cx="-25" cy="-214" rx="26" ry="20" fill="url(#glowGold)" opacity="0.5" />
      </g>

      {/* Planting */}
      <Tuft x={120} y={790} scale={1.5} colour={C.hedge} />
      <Tuft x={196} y={800} scale={1.1} />
      <Tuft x={1480} y={792} scale={1.6} colour={C.hedge} />
      <Tuft x={540} y={812} scale={1.2} />
      <Flowers x={1240} y={812} scale={1.4} />
      <Flowers x={260} y={818} scale={1.1} colour={C.brick} />

      {/* A passenger or two walking the platform edge */}
      <Figure
        x={980}
        y={790}
        scale={0.9}
        colors={{ hair: C.hair2, coat: C.brick, skin: C.skinMid }}
        pose={0}
        facing={-1}
        hasHat
      />
      {cat && (
        <g transform="translate(1500 800)">
          <ellipse cx="0" cy="0" rx="17" ry="4" fill={ink(0.14)} />
          <ellipse cx="0" cy="-9" rx="16" ry="8" fill={C.gold} />
        </g>
      )}
    </g>
  );
}