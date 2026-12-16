import type { ReactNode } from 'react';
import { C, ink } from '../palette';
import { Cloud, Flowers, Tuft, STAGE_H, STAGE_W } from '../Stage';
import type { ZoneArtProps } from './Platform';
import { Backdrop } from './Platform';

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
 */
export function WaitingRoomZone({ weather, restore, bakeryOpen }: ZoneArtProps) {
  return (
    <g>
      <Backdrop weather={weather} />

      {/* The building's exterior, flat-on behind the cutaway */}
      <g transform="translate(470 250) scale(0.66)">
        <path d="M -30 -20 L 430 -20 L 430 300 L -30 300 Z" fill="#E7DCC7" />
        <g stroke={ink(0.12)} strokeWidth="3" fill="none">
          <path d="M -30 80 L 430 80 M -30 180 L 430 180 M -30 250 L 430 250" />
          <path d="M 60 -20 L 60 80 M 160 -20 L 160 80 M 260 -20 L 260 80 M 360 -20 L 360 80" />
        </g>
        <path d="M -55 -20 L 200 -90 L 455 -20 Z" fill={C.roof} />
        <path d="M -55 -20 L 200 -78 L 455 -20 Z" fill={C.roofDeep} opacity="0.5" />
        {/* Window */}
        <rect x="150" y="80" width="100" height="84" rx="3" fill={C.paper} />
        <rect x="158" y="88" width="84" height="68" rx="2" fill={C.glass} />
        <line x1="200" y1="88" x2="200" y2="156" stroke={C.paper} strokeWidth="4" />
        <line x1="158" y1="122" x2="242" y2="122" stroke={C.paper} strokeWidth="4" />
      </g>

      {/* Interior, drawn as a paper cutaway in front of the building */}
      <g transform="translate(300 400)">
        {/* Floor */}
        <path d="M -20 300 L 640 300 L 610 340 L 10 340 Z" fill={C.wood} opacity="0.9" />
        {/* Back wall */}
        <rect x="-20" y="40" width="660" height="260" fill={C.paperDeep} />
        <rect x="-20" y="40" width="660" height="14" fill={C.paperEdge} />
        {/* Wainscot */}
        <rect x="-20" y="212" width="660" height="88" fill={C.stationGreen} opacity="0.28" />
        <g stroke={ink(0.08)} strokeWidth="2">
          {Array.from({ length: 22 }, (_, i) => (
            <line key={i} x1={-20 + i * 30} y1="212" x2={-20 + i * 30} y2="300" />
          ))}
        </g>

        {/* Left wall, in shade */}
        <path d="M -20 40 L -150 -10 L -150 290 L -20 300 Z" fill="#E0D4BC" />
        <path d="M -150 290 L -124 300 L 10 340 L -20 300 Z" fill="#CDBF9F" />

        {/* Window with light */}
        <g transform="translate(60 80)">
          <rect x="0" y="0" width="140" height="120" rx="3" fill={C.paper} />
          <rect x="10" y="10" width="120" height="100" rx="2" fill={C.glass} />
          <line x1="70" y1="10" x2="70" y2="110" stroke={C.paper} strokeWidth="5" />
          <line x1="10" y1="60" x2="130" y2="60" stroke={C.paper} strokeWidth="5" />
          {/* A potted plant on the sill */}
          <rect x="54" y="94" width="32" height="18" rx="2" fill={C.brick} />
          <Flowers x={70} y={96} scale={1.5} colour={C.leaf} />
        </g>

        {/* Stove */}
        <g transform="translate(-60 200)">
          <rect x="0" y="0" width="88" height="100" rx="4" fill={C.roof} />
          <rect x="8" y="10" width="72" height="46" rx="3" fill={C.roofDeep} />
          <rect x="-6" y="-8" width="100" height="12" rx="3" fill={C.roofDeep} />
          <path d="M 68 -8 L 68 -90 L 94 -90 L 94 -80 L 78 -80 L 78 -8 Z" fill={C.roofDeep} />
          {/* Fire door */}
          <rect x="20" y="62" width="48" height="30" rx="2" fill={C.ink} opacity="0.4" />
          {restore.stove && (
            <g>
              <rect x="22" y="64" width="44" height="26" rx="2" fill={C.flame} opacity="0.85" />
              <path d="M 30 88 C 26 78, 40 74, 36 64 C 46 70, 48 80, 44 88 Z" fill={C.goldPale} opacity="0.9" />
              <ellipse cx="44" cy="70" rx="90" ry="70" fill="url(#glowGold)" opacity="0.5" />
            </g>
          )}
        </g>

        {/* Bench along the back wall */}
        <g transform="translate(250 208)">
          <rect x="0" y="0" width="220" height="14" rx="3" fill={C.wood} />
          <rect x="0" y="14" width="220" height="12" rx="2" fill={C.woodDeep} />
          <rect x="14" y="26" width="14" height="30" fill={C.woodDeep} />
          <rect x="192" y="26" width="14" height="30" fill={C.woodDeep} />
          {/* Back rest */}
          <rect x="0" y="-38" width="220" height="16" rx="3" fill={C.wood} />
          <rect x="14" y="-22" width="12" height="22" fill={C.woodDeep} />
          <rect x="194" y="-22" width="12" height="22" fill={C.woodDeep} />
          {/* Cushions */}
          <rect x="26" y="-8" width="44" height="10" rx="4" fill={C.brick} opacity="0.8" />
          <rect x="96" y="-8" width="44" height="10" rx="4" fill={C.glass} opacity="0.8" />
        </g>

        {/* A timetable poster */}
        <g transform="translate(470 76)">
          <rect x="0" y="0" width="100" height="130" rx="2" fill={C.paper} />
          <rect x="0" y="0" width="100" height="16" fill={C.stationGreen} />
          <rect x="10" y="30" width="80" height="6" fill={ink(0.18)} />
          <rect x="10" y="44" width="66" height="4" fill={ink(0.13)} />
          <rect x="10" y="56" width="72" height="4" fill={ink(0.13)} />
          <rect x="10" y="68" width="52" height="4" fill={ink(0.13)} />
          <rect x="10" y="88" width="80" height="4" fill={ink(0.1)} />
          <rect x="10" y="100" width="60" height="4" fill={ink(0.1)} />
        </g>

        {/* The urn counter — always there; the urn is only warm once lit */}
        <g transform="translate(560 210)" filter="url(#cutShadow)">
            <rect x="-70" y="40" width="150" height="52" rx="3" fill={C.wood} />
            <rect x="-78" y="28" width="166" height="16" rx="3" fill={C.woodDeep} />
            <rect x="-52" y="92" width="14" height="14" fill={C.woodDeep} />
            <rect x="42" y="92" width="14" height="14" fill={C.woodDeep} />
            {/* Urn */}
            <g transform="translate(20 28)">
              <rect x="-24" y="-56" width="48" height="56" rx="6" fill={C.brass} />
              <rect x="-24" y="-56" width="48" height="8" rx="4" fill={C.brassDeep} />
              <rect x="-28" y="-64" width="56" height="10" rx="4" fill={C.brassDeep} />
              <rect x="-18" y="-76" width="14" height="14" rx="4" fill={C.brassDeep} />
              <path d="M -32 -32 Q -44 -32 -44 -22 Q -44 -12 -32 -12" stroke={C.brassDeep} strokeWidth="5" fill="none" />
              {restore.stove && (
                <path d="M 4 -84 C -8 -96, 12 -104, 4 -118" stroke={ink(0.16)} strokeWidth="5" fill="none" strokeLinecap="round" />
              )}
            </g>
            {/* Cups */}
            <g transform="translate(-36 24)">
              <rect x="-8" y="-16" width="16" height="18" rx="3" fill={C.paper} />
              <rect x="10" y="-14" width="14" height="16" rx="3" fill={C.paperDeep} />
            </g>
          </g>

        {/* A villager sitting on the bench */}
        <g transform="translate(360 214)">
          <rect x="-8" y="0" width="16" height="26" rx="3" fill={C.roofDeep} />
          <path d="M -12 0 L 12 0 L 10 -34 L -10 -34 Z" fill={C.stationGreen} />
          <circle cx="0" cy="-46" r="12" fill={C.skinMid} />
          <path d="M -12 -48 Q -12 -62 0 -62 Q 12 -62 12 -48 Q 8 -56 0 -55 Q -8 -56 -12 -48 Z" fill={C.hairGrey} />
        </g>

        {/* Bakery counter in the ticket hall */}
        {bakeryOpen && (
          <g transform="translate(620 150)" filter="url(#cutShadow)">
            <rect x="-90" y="60" width="180" height="60" rx="4" fill={C.platformEdge} />
            <rect x="-100" y="46" width="200" height="16" rx="4" fill={C.paper} />
            {/* Display case */}
            <rect x="-80" y="-56" width="160" height="100" rx="3" fill={C.glass} opacity="0.5" />
            <rect x="-80" y="-56" width="160" height="10" rx="3" fill={C.wood} />
            <rect x="-80" y="38" width="160" height="8" rx="2" fill={C.wood} />
            {/* Shelves in the case */}
            <rect x="-76" y="-10" width="152" height="4" fill={C.paper} opacity="0.8" />
            <rect x="-76" y="16" width="152" height="4" fill={C.paper} opacity="0.8" />
            {/* Buns and loaves */}
            <g>
              <ellipse cx="-52" cy="-24" rx="18" ry="10" fill={C.wood} />
              <ellipse cx="-52" cy="-30" rx="16" ry="8" fill={C.goldPale} />
              <ellipse cx="-14" cy="-22" rx="14" ry="9" fill={C.woodDeep} />
              <ellipse cx="-14" cy="-27" rx="12" ry="7" fill={C.gold} />
              <rect x="18" y="-32" width="44" height="18" rx="3" fill={C.paper} />
              <rect x="6" y="-4" width="34" height="18" rx="3" fill={C.brickDeep} />
              <rect x="46" y="-4" width="30" height="18" rx="3" fill={C.wood} />
              <ellipse cx="-46" cy="6" rx="14" ry="8" fill={C.gold} />
            </g>
            {/* Awning */}
            <g>
              <path d="M -100 -56 L 100 -56 L 100 -30 L -100 -30 Z" fill={C.brick} opacity="0.9" />
              {Array.from({ length: 8 }, (_, i) => (
                <path
                  key={i}
                  d={`M ${-100 + i * 25} -30 q 12.5 14 25 0 Z`}
                  fill={C.brick}
                  opacity="0.9"
                />
              ))}
            </g>
            {/* Priya behind the counter */}
            <g transform="translate(20 44)">
              <path d="M -10 0 L 10 0 L 8 -32 L -8 -32 Z" fill={C.platformEdge} />
              <circle cx="0" cy="-44" r="11" fill={C.skinMid} />
              <path d="M -11 -46 Q -11 -60 0 -60 Q 11 -60 11 -46 Q 8 -54 0 -53 Q -8 -54 -11 -46 Z" fill={C.hair1} />
              <path d="M 8 -58 q 10 2 8 12 q -2 8 -8 6" fill={C.hair1} />
            </g>
            <text
              x="0"
              y="104"
              textAnchor="middle"
              fontFamily="var(--font-display)"
              fontSize="20"
              fill={C.inkSoft}
            >
              PRIYA’S
            </text>
          </g>
        )}
      </g>

      <Tuft x={180} y={820} scale={1.4} colour={C.hedge} />
      <Tuft x={1420} y={812} scale={1.2} />
      <Cloud x={1290} y={130} scale={0.8} opacity={0.5} />
    </g>
  );
}