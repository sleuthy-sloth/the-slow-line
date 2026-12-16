import type { ReactNode } from 'react';
import { C, ink } from '../palette';
import { Cloud, Flowers, Tuft, hillPath } from '../Stage';
import { StationBuilding } from '../StationBuilding';
import { STAGE_H, STAGE_W } from '../Stage';
import type { Weather } from '../../sim/types';
import { WEATHER } from '../../sim/content/weather';
import { Cat, Figure } from '../Crowd';
import {
  Barrel,
  Bicycle,
  Birds,
  Bush,
  Crate,
  Fence,
  ForegroundCorners,
  LampPost,
  MilkChurn,
  Sun,
  TelegraphPoles,
  Tree,
  VillageHouse,
} from '../scenery';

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

/** How much sun each weather lets through. */
const SUN_STRENGTH: Record<Weather, number> = {
  clear: 1,
  overcast: 0.28,
  drizzle: 0.1,
  wind: 0.55,
  frost: 0.7,
};

/**
 * Sky, sun, drifting clouds, birds and three receding hill layers with a
 * tree line — shared by every zone. Atmospheric perspective does the depth:
 * far hills are pale and blue, near ones warm and dark, and each crest
 * catches a little light along its top edge.
 */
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
  const SKY: Record<Weather, { top: string; bottom: string }> = {
    clear: { top: '#6FA8D2', bottom: '#CFE6EE' },
    overcast: { top: '#93A9B8', bottom: '#CBD8DC' },
    drizzle: { top: '#7E97A6', bottom: '#B4C5CB' },
    wind: { top: '#86AEC2', bottom: '#D2E2DC' },
    frost: { top: '#93B4C9', bottom: '#DFEAEc'.toLowerCase() },
  };
  const sky = SKY[weather];
  return (
    <g>
      <rect width={STAGE_W} height={STAGE_H} fill="url(#skyGradient)" style={{
        ['--sky-top' as string]: sky.top,
        ['--sky-bottom' as string]: sky.bottom,
      }} />
      <Sun strength={SUN_STRENGTH[weather]} />
      <g opacity="0.6">
        <Cloud x={230} y={118} scale={1.15} opacity={0.85} drift={58} />
        <Cloud x={720} y={80} scale={0.85} opacity={0.7} drift={44} />
        <Cloud x={1180} y={150} scale={1.3} opacity={0.75} drift={66} />
        <Cloud x={1440} y={66} scale={0.7} opacity={0.55} drift={38} />
        <Cloud x={470} y={168} scale={0.62} opacity={0.5} drift={34} />
      </g>
      {weather !== 'drizzle' && <Birds y={138} duration={92} delay={-30} />}

      {/* Meadow ground plane: the landscape continues under the hills to
          the track — fields, not sky, fill the middle distance. */}
      <rect x="-40" y="452" width={STAGE_W + 80} height={STAGE_H - 452 + 40} fill="url(#meadowGrad)" />
      <rect x="-40" y="452" width={STAGE_W + 80} height={STAGE_H - 452 + 40} fill="url(#grassSpeckle)" opacity="0.7" />
      {/* Field patches in the middle distance, hedgerows between them */}
      <g opacity="0.85">
        <path d="M -40 560 L 430 536 L 560 640 L -40 690 Z" fill={C.fieldPale} opacity="0.5" />
        <path d="M 980 540 L 1680 566 L 1680 700 L 1120 648 Z" fill={C.fieldGold} opacity="0.34" />
        <path d="M 430 536 L 980 540 L 1120 648 L 560 640 Z" fill={C.meadow} opacity="0.55" />
        <path d="M -40 560 L 430 536 L 560 640" fill="none" stroke={C.hedgerow} strokeWidth="7" strokeLinecap="round" opacity="0.55" />
        <path d="M 980 540 L 1120 648 L 1680 700" fill="none" stroke={C.hedgerow} strokeWidth="7" strokeLinecap="round" opacity="0.5" />
        <path d="M 120 612 Q 420 588 760 606 M 900 612 Q 1240 592 1560 620" fill="none" stroke={C.hedgerow} strokeWidth="5" strokeLinecap="round" opacity="0.35" />
        {/* A lane wandering in from the left */}
        <path d="M -20 700 C 180 656, 300 624, 470 596 L 520 606 C 360 640, 210 676, 60 716 Z" fill={C.path} opacity="0.75" />
        <path d="M -20 700 C 180 656, 300 624, 470 596" fill="none" stroke={ink(0.14)} strokeWidth="3" />
      </g>

      {/* Far ridge, hazed blue, softened with distance */}
      <g filter="url(#farBlur)">
        <path d={hillPath(-120, 540, 1050, 235, 1.4 * hills)} fill={C.hillHazeBlue} opacity="0.8" />
        <path d={hillPath(560, 540, 1180, 195, 2.6 * hills)} fill={C.hillHaze} opacity="0.85" />
      </g>
      {/* Mid ridge with a tree line along the crest */}
      <path d={hillPath(-100, 576, 980, 185, 0.7 * hills)} fill="url(#hillFarGrad)" />
      <path d={hillPath(700, 576, 1020, 158, 1.8 * hills)} fill="url(#hillFarGrad)" opacity="0.96" />
      <path d={hillPath(-100, 576, 980, 185, 0.7 * hills)} fill="url(#grassSpeckle)" opacity="0.45" />
      <path d={hillPath(700, 576, 1020, 158, 1.8 * hills)} fill="url(#grassSpeckle)" opacity="0.45" />
      <g opacity="0.9">
        <Tree x={96} y={462} scale={0.52} tone="far" />
        <Tree x={210} y={476} scale={0.44} tone="far" />
        <Tree x={1268} y={470} scale={0.5} tone="far" />
        <Tree x={1420} y={486} scale={0.42} tone="far" />
        <Tree x={540} y={486} scale={0.4} tone="far" />
      </g>
      {/* Crest light: a pale thread along the mid ridge where the sun
          catches the grass, and valley shade pooled below it */}
      <ellipse cx="420" cy="600" rx="330" ry="42" fill={C.hedgeDeep} opacity="0.16" filter="url(#farBlur)" />
      <ellipse cx="1240" cy="612" rx="300" ry="38" fill={C.hedgeDeep} opacity="0.14" filter="url(#farBlur)" />
      {/* Telegraph poles receding across the middle distance */}
      <TelegraphPoles y={652} />
      {children}
      <Flecks weather={weather} />
    </g>
  );
}

/** Rain, snow and blown leaves, falling gently. Deterministic placement. */
function Flecks({ weather }: { weather: Weather }) {
  const kind = WEATHER[weather].flecks;
  if (kind === 'none') return null;

  const items = Array.from({ length: 52 }, (_, i) => {
    const x = ((i * 137.5) % STAGE_W) + ((i * 53) % 40);
    const y = ((i * 79.3) % STAGE_H) + 10;
    return { x, y, k: i };
  });

  if (kind === 'rain') {
    return (
      <g stroke={C.rain} strokeWidth="2" strokeLinecap="round" opacity="0.55">
        {items.map(({ x, y, k }) => (
          <line
            key={k}
            className="anim-rain"
            style={{ animationDelay: `${-(k % 11) * 0.13}s` }}
            x1={x}
            y1={y}
            x2={x - 5}
            y2={y + 26}
          />
        ))}
      </g>
    );
  }
  if (kind === 'snow') {
    return (
      <g fill={C.snow} opacity="0.85">
        {items.map(({ x, y, k }) => (
          <circle
            key={k}
            className="anim-snow"
            style={{ animationDelay: `${-(k % 13) * 0.7}s`, animationDuration: `${6 + (k % 5)}s` }}
            cx={x}
            cy={y}
            r={1.7 + (k % 3) * 1.0}
          />
        ))}
      </g>
    );
  }
  return (
    <g fill={C.gold} opacity="0.55">
      {items.map(({ x, y, k }) => (
        <path
          key={k}
          className="anim-leaf"
          style={{ animationDelay: `${-(k % 9) * 0.9}s`, animationDuration: `${5.5 + (k % 4)}s` }}
          d={`M ${x} ${y} q 7 -7 14 0 q -7 7 -14 0 Z`}
          transform={`rotate(${(k * 37) % 360} ${x} ${y})`}
        />
      ))}
    </g>
  );
}

/** Ballast, sleepers and the two rails, with grass finding the gaps. */
export function Track({ y = 690 }: { y?: number }) {
  return (
    <g>
      <rect x="-40" y={y} width={STAGE_W + 80} height="64" fill={C.ballast} />
      <rect x="-40" y={y} width={STAGE_W + 80} height="12" fill={C.ballastPale} opacity="0.55" />
      <rect x="-40" y={y + 50} width={STAGE_W + 80} height="14" fill={C.ballastDark} opacity="0.45" />
      {/* Ballast stones, two tones */}
      <g opacity="0.5">
        {Array.from({ length: 90 }, (_, i) => (
          <ellipse
            key={i}
            cx={((i * 97) % (STAGE_W + 60)) - 20}
            cy={y + 7 + ((i * 31) % 52)}
            rx={2 + (i % 3)}
            ry={1.4 + (i % 2)}
            fill={i % 3 === 0 ? C.ballastPale : C.ballastDark}
          />
        ))}
      </g>
      <g>
        {Array.from({ length: 22 }, (_, i) => (
          <g key={i}>
            <rect x={-30 + i * 76} y={y + 12} width="27" height="42" rx="2" fill={C.sleeper} />
            <rect x={-30 + i * 76} y={y + 12} width="27" height="42" rx="2" fill="url(#woodPlanks)" opacity="0.6" />
            <rect x={-30 + i * 76} y={y + 12} width="27" height="5" fill="rgba(255,244,220,0.14)" />
          </g>
        ))}
      </g>
      {/* Rails with a bright running edge */}
      <rect x="-40" y={y + 14} width={STAGE_W + 80} height="6" fill={C.rail} />
      <rect x="-40" y={y + 15} width={STAGE_W + 80} height="2.2" fill={C.railHi} />
      <rect x="-40" y={y + 46} width={STAGE_W + 80} height="6" fill={C.rail} />
      <rect x="-40" y={y + 47} width={STAGE_W + 80} height="2.2" fill={C.railHi} />
      {/* Grass and poppies between the sleepers */}
      <Tuft x={180} y={y + 58} scale={0.85} colour={C.hedge} />
      <Tuft x={620} y={y + 60} scale={0.7} />
      <Tuft x={1090} y={y + 58} scale={0.9} colour={C.hedge} />
      <Flowers x={860} y={y + 60} scale={0.8} colour={C.brick} />
      <Flowers x={1340} y={y + 59} scale={0.75} colour={C.cream} />
    </g>
  );
}

/** The platform slab: paving, worn white line, puddles after rain. */
export function PlatformSlab({ y = 754, weather }: { y?: number; weather?: Weather }) {
  return (
    <g>
      <rect x="-40" y={y} width={STAGE_W + 80} height={STAGE_H - y + 40} fill="url(#platformGrad)" />
      <rect x="-40" y={y} width={STAGE_W + 80} height={STAGE_H - y + 40} fill="url(#paving)" />
      <rect x="-40" y={y} width={STAGE_W + 80} height={STAGE_H - y + 40} fill="url(#stoneSpeckle)" opacity="0.8" />
      {/* Coping stones along the edge */}
      <rect x="-40" y={y} width={STAGE_W + 80} height="10" fill={C.platformEdge} />
      {Array.from({ length: 20 }, (_, i) => (
        <line key={i} x1={i * 84} y1={y} x2={i * 84} y2={y + 10} stroke={ink(0.12)} strokeWidth="2" />
      ))}
      <rect x="-40" y={y + 10} width={STAGE_W + 80} height="4" fill={ink(0.14)} />
      {/* The worn white safety line */}
      <rect x="-40" y={y + 26} width={STAGE_W + 80} height="6" fill={C.cream} opacity="0.75" />
      {Array.from({ length: 14 }, (_, i) => (
        <rect key={i} x={40 + i * 118} y={y + 26} width={26 + (i % 3) * 12} height="6" fill={C.platformWarm} opacity="0.8" />
      ))}
      {/* Perspective joints raking toward the viewer */}
      <g stroke={ink(0.10)} strokeWidth="2.4">
        {Array.from({ length: 13 }, (_, i) => (
          <line key={i} x1={-80 + i * 140} y1={y + 12} x2={-170 + i * 155} y2={STAGE_H + 20} />
        ))}
      </g>
      {/* Building's long shadow pooling across the slabs */}
      <ellipse cx="830" cy={y + 34} rx="360" ry="26" fill={ink(0.10)} />
      {/* Warm light pooling on the slabs, shade at the foot */}
      <rect x="-40" y={y} width={STAGE_W + 80} height={STAGE_H - y + 40} fill="url(#hillShade)" />
      {weather === 'drizzle' && (
        <g opacity="0.8">
          <ellipse cx="330" cy={y + 74} rx="86" ry="11" fill={C.glass} opacity="0.55" />
          <ellipse cx="330" cy={y + 72} rx="60" ry="7" fill="#FFFFFF" opacity="0.35" />
          <ellipse cx="1210" cy={y + 96} rx="110" ry="13" fill={C.glass} opacity="0.5" />
          <ellipse cx="1210" cy={y + 94} rx="76" ry="8" fill="#FFFFFF" opacity="0.3" />
        </g>
      )}
      {weather === 'frost' && (
        <g fill="#FFFFFF" opacity="0.5">
          <ellipse cx="280" cy={y + 66} rx="120" ry="12" />
          <ellipse cx="1150" cy={y + 92} rx="150" ry="14" />
          <ellipse cx="720" cy={y + 40} rx="90" ry="9" />
        </g>
      )}
    </g>
  );
}

/**
 * The platform zone: the halt head-on, the village on the ridge behind it,
 * the lane and its fence climbing away, and the near thicket framing it all.
 */
export function PlatformZone({ weather, restore, cat }: ZoneArtProps) {
  return (
    <g>
      <Backdrop weather={weather} />

      {/* Distant village on the ridge, windows lit as the station revives */}
      <g opacity="0.9">
        <path d={hillPath(940, 620, 760, 190, 3.1)} fill="url(#hillMidGrad)" />
        <path d={hillPath(940, 620, 760, 190, 3.1)} fill="url(#grassSpeckle)" opacity="0.4" />
        <g>
          <VillageHouse x={1022} y={500} w={46} h={38} wall={C.paperDeep} roof={C.roofDeep} lit={restore.nameboard} seed={1} />
          <VillageHouse x={1102} y={490} w={60} h={52} wall={C.stonePale} roof={C.roof} lit={restore.nameboard} seed={2} />
          <VillageHouse x={1186} y={494} w={44} h={68} wall={C.stone} roof={C.roofDeep} lit={restore.nameboard} seed={3} />
          <VillageHouse x={1248} y={492} w={66} h={46} wall="#E3D3B4" roof={C.brickDeep} lit={restore.nameboard} seed={4} />
          {/* Atmospheric haze so the village sits back on its ridge */}
          <rect x="980" y="380" width="520" height="140" fill="#DCE8DC" opacity="0.16" filter="url(#farBlur)" />
          <path d="M 990 512 Q 1200 492 1460 514" fill="none" stroke={C.hedgerow} strokeWidth="9" strokeLinecap="round" opacity="0.55" />
          {/* A lane from the village down toward the halt */}
          <path d="M 1150 500 C 1080 548, 1010 586, 940 622 L 972 636 C 1044 598, 1116 556, 1186 512 Z" fill={C.path} opacity="0.55" />
          {/* Church tower with a clock of its own */}
          <g>
            <rect x="1376" y="382" width="48" height="122" fill={C.stone} />
            <rect x="1376" y="382" width="48" height="122" fill="url(#brickPattern)" opacity="0.5" />
            <path d="M 1368 382 L 1400 336 L 1432 382 Z" fill={C.roofDeep} />
            <path d="M 1392 404 q 8 -10 16 0 v 22 h -16 Z" fill={restore.stove ? C.glassWarm : C.roofDeep} opacity="0.85" />
            <circle cx="1400" cy="452" r="10" fill={C.paper} stroke={C.roofDeep} strokeWidth="2.4" />
            <path d="M 1400 452 L 1400 445 M 1400 452 L 1405 455" stroke={C.ink} strokeWidth="1.8" strokeLinecap="round" />
          </g>
          <Tree x={1006} y={502} scale={0.62} tone="mid" />
          <Tree x={1348} y={498} scale={0.58} tone="mid" blossom />
        </g>
      </g>

      {/* Near field, hedge and the lane fence */}
      <path d={hillPath(-60, 712, 620, 150, 0.6)} fill="url(#hillNearGrad)" />
      <path d={hillPath(-60, 712, 620, 150, 0.6)} fill="url(#grassSpeckle)" opacity="0.55" />
      <path d={hillPath(1080, 712, 620, 158, 1.9)} fill="url(#hillNearGrad)" />
      <path d={hillPath(1080, 712, 620, 158, 1.9)} fill="url(#grassSpeckle)" opacity="0.55" />
      <Tree x={128} y={618} scale={1.05} swayDelay={0.6} />
      <Tree x={1506} y={624} scale={0.95} blossom swayDelay={2.1} />
      <Bush x={300} y={632} scale={0.95} flowers />
      <Bush x={1320} y={640} scale={0.85} />
      <Fence x={24} y={676} posts={5} gap={58} scale={0.9} />
      <Fence x={1290} y={680} posts={5} gap={58} scale={0.9} />

      <Track y={690} />
      <PlatformSlab y={754} weather={weather} />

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

      {/* Bench, restored or slumped */}
      <g transform="translate(430 756)">
        <ellipse cx="0" cy="12" rx="62" ry="6" fill={ink(0.15)} />
        {restore.bench ? (
          <g filter="url(#cutShadow)">
            {/* Cast-iron ends */}
            <path d="M -54 10 L -48 -34 Q -46 -42 -38 -42 L -36 -34 L -42 -8 L -38 10 Z" fill={C.roofDeep} />
            <path d="M 54 10 L 48 -34 Q 46 -42 38 -42 L 36 -34 L 42 -8 L 38 10 Z" fill={C.roofDeep} />
            {/* Slats */}
            <rect x="-54" y="-44" width="108" height="9" rx="4" fill={C.stationGreenDeep} />
            <rect x="-54" y="-31" width="108" height="9" rx="4" fill={C.stationGreen} />
            <rect x="-56" y="-14" width="112" height="9" rx="4" fill={C.stationGreen} />
            <rect x="-56" y="-14" width="112" height="3.4" rx="2" fill="rgba(255,244,220,0.25)" />
            <rect x="-52" y="-3" width="104" height="7" rx="3" fill={C.stationGreenDeep} />
            {/* A forgotten paperback and a paper bag */}
            <g transform="translate(-24 -22) rotate(-7)">
              <rect x="-11" y="-4" width="22" height="7" rx="1.5" fill="#8C6BA8" />
              <rect x="-11" y="-4" width="5" height="7" fill={C.cream} />
            </g>
            <path d="M 26 -14 L 30 -30 L 42 -30 L 45 -14 Z" fill={C.paperDeep} />
            <path d="M 30 -30 L 42 -30 L 41 -25 L 31 -25 Z" fill={C.paperEdge} />
          </g>
        ) : (
          <g filter="url(#cutShadow)">
            <path d="M -50 -20 L 46 -13 L 44 -5 L -52 -12 Z" fill="#9A8E7C" />
            <path d="M -50 -34 L 44 -40 L 45 -33 L -49 -27 Z" fill="#8A7E6C" transform="rotate(3)" />
            <rect x="-40" y="-10" width="9" height="18" fill={C.woodDeep} transform="rotate(8 -40 -10)" />
            <rect x="30" y="-13" width="9" height="7" fill={C.woodDeep} />
            <Tuft x={-14} y={-12} scale={0.9} colour={C.hedge} />
            <Tuft x={18} y={2} scale={0.8} />
          </g>
        )}
      </g>

      {/* Notice board, with pinned cards and a little pitched cap */}
      {restore.notice && (
        <g transform="translate(300 706)">
          <ellipse cx="0" cy="52" rx="30" ry="5" fill={ink(0.14)} />
          <g filter="url(#cutShadow)">
            <rect x="-5" y="4" width="10" height="48" fill={C.woodDeep} />
            <rect x="-27" y="-52" width="54" height="60" rx="3" fill={C.stationGreenDeep} />
            <rect x="-22" y="-47" width="44" height="50" rx="2" fill={C.paperDeep} />
            <rect x="-22" y="-47" width="44" height="50" rx="2" fill="url(#wallpaper)" />
            <g>
              <rect x="-18" y="-43" width="34" height="11" fill={C.paper} transform="rotate(-2)" />
              <rect x="-15" y="-40" width="24" height="3" fill={ink(0.25)} transform="rotate(-2)" />
              <rect x="-16" y="-28" width="28" height="10" fill={C.goldPale} transform="rotate(1.5)" />
              <rect x="-13" y="-25" width="20" height="3" fill={ink(0.22)} transform="rotate(1.5)" />
              <rect x="-18" y="-14" width="32" height="10" fill={C.paper} transform="rotate(-1)" />
              <rect x="-15" y="-11" width="22" height="3" fill={ink(0.22)} transform="rotate(-1)" />
              <circle cx="0" cy="-45" r="2.2" fill={C.brick} />
              <circle cx="-2" cy="-30" r="2" fill={C.stationGreen} />
              <circle cx="1" cy="-16" r="2" fill={C.brassDeep} />
            </g>
            <path d="M -33 -52 L 0 -66 L 33 -52 L 28 -47 L 0 -59 L -28 -47 Z" fill={C.roof} />
          </g>
        </g>
      )}

      {/* Signal: ladder, arm, spectacle plate, lamp */}
      <g transform="translate(1372 706)">
        <ellipse cx="0" cy="4" rx="26" ry="5" fill={ink(0.15)} />
        <rect x="-16" y="-8" width="32" height="12" rx="2" fill={C.stone} />
        <rect x="-4" y="-252" width="9" height="246" rx="3" fill={restore.signal ? C.paper : '#B9B2A4'} />
        <rect x="-4" y="-252" width="3.4" height="246" fill={ink(0.14)} />
        {/* Ladder */}
        <g stroke={C.roof} strokeWidth="2.6" opacity="0.8">
          <line x1="10" y1="-6" x2="10" y2="-196" />
          <line x1="20" y1="-6" x2="20" y2="-196" />
          {Array.from({ length: 9 }, (_, i) => (
            <line key={i} x1="10" y1={-24 - i * 21} x2="20" y2={-24 - i * 21} />
          ))}
        </g>
        {/* Finial and arm */}
        <circle cx="0" cy="-258" r="6" fill={C.roofDeep} />
        <g transform={`rotate(${restore.signal ? -38 : 0} 0 -238)`}>
          <rect x="-64" y="-246" width="66" height="16" rx="3" fill={restore.signal ? C.brick : '#8E7A6A'} />
          <rect x="-64" y="-246" width="20" height="16" fill={C.cream} opacity={restore.signal ? 0.95 : 0.5} />
          <circle cx="-54" cy="-238" r="4.6" fill={restore.signal ? C.brick : '#6E6357'} />
        </g>
        <circle cx="0" cy="-238" r="7" fill={C.roofDeep} />
        {/* Lamp housing */}
        <rect x="-13" y="-224" width="26" height="30" rx="4" fill={C.roofDeep} />
        <circle cx="0" cy="-209" r="7" fill={restore.signal ? C.gold : '#6E6357'} />
        {restore.signal && (
          <circle cx="0" cy="-209" r="20" fill="url(#glowGold)" opacity="0.8" className="anim-glow" />
        )}
        {/* Counterweight and wire */}
        <line x1="2" y1="-232" x2="2" y2="-120" stroke={ink(0.35)} strokeWidth="1.8" />
        <rect x="-5" y="-122" width="14" height="26" rx="3" fill={restore.signal ? C.brass : '#8E7A6A'} />
      </g>

      <LampPost x={1124} y={764} scale={1.02} />
      <LampPost x={168} y={758} scale={0.92} lit={restore.stove} />

      {/* Platform furniture: churns, crates, a trolley with luggage */}
      <MilkChurn x={516} y={772} scale={0.95} />
      <MilkChurn x={548} y={774} scale={0.82} />
      <Crate x={1036} y={778} w={70} h={56} label="TEA" />
      <Barrel x={1186} y={780} scale={0.9} />
      <g transform="translate(1246 782)">
        <ellipse cx="0" cy="2" rx="52" ry="5" fill={ink(0.14)} />
        <rect x="-48" y="-16" width="96" height="8" rx="3" fill={C.woodDeep} />
        <circle cx="-34" cy="-4" r="9" fill={C.roofDeep} />
        <circle cx="34" cy="-4" r="9" fill={C.roofDeep} />
        <circle cx="-34" cy="-4" r="3.4" fill={C.brass} />
        <circle cx="34" cy="-4" r="3.4" fill={C.brass} />
        <path d="M 48 -14 L 66 -38" stroke={C.roof} strokeWidth="5" strokeLinecap="round" />
        {/* Suitcases */}
        <g transform="translate(-16 -16)">
          <rect x="-30" y="-34" width="60" height="34" rx="5" fill={C.woodWarm} />
          <rect x="-30" y="-34" width="60" height="34" rx="5" fill="url(#woodPlanks)" opacity="0.45" />
          <rect x="-30" y="-20" width="60" height="5" fill={ink(0.2)} />
          <rect x="-8" y="-42" width="16" height="9" rx="4" fill="none" stroke={C.woodDeep} strokeWidth="3.4" />
          <rect x="12" y="-30" width="13" height="9" fill={C.cream} transform="rotate(-6 18 -26)" />
        </g>
        <g transform="translate(24 -16) rotate(4)">
          <rect x="-20" y="-24" width="40" height="24" rx="4" fill={C.stationGreen} />
          <rect x="-20" y="-14" width="40" height="4" fill={ink(0.2)} />
        </g>
      </g>

      {/* A bicycle leaning on the fence, parcel in the basket */}
      <Bicycle x={252} y={786} scale={0.92} />
      {/* Stones and worn patches along the platform edge */}
      <g fill={C.ballastDark} opacity="0.5">
        {Array.from({ length: 16 }, (_, i) => (
          <ellipse key={i} cx={60 + i * 98 + (i % 3) * 14} cy={762 + (i % 2) * 5} rx={5 + (i % 3) * 2.4} ry={2.4} />
        ))}
      </g>
      {/* Planting along the platform edge */}
      <Tuft x={120} y={800} scale={1.5} colour={C.hedge} />
      <Tuft x={206} y={812} scale={1.1} />
      <Tuft x={1480} y={800} scale={1.6} colour={C.hedge} />
      <Tuft x={540} y={822} scale={1.2} />
      <Bush x={84} y={824} scale={0.8} flowers />
      <Flowers x={1240} y={820} scale={1.4} />
      <Flowers x={262} y={826} scale={1.1} colour={C.brick} />
      <Flowers x={1446} y={828} scale={1.15} colour={C.cream} />

      {/* A passenger walking the platform edge */}
      <Figure
        x={966}
        y={796}
        scale={0.9}
        colors={{ hair: C.hair2, coat: C.brick, skin: C.skinMid }}
        pose={0}
        facing={-1}
        hasHat
      />
      {cat && <Cat x={1496} y={806} scale={1.05} />}

      <ForegroundCorners />
    </g>
  );
}
