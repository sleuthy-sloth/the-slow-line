import type { Zone } from '../types';

export const ZONES: Zone[] = [
  {
    id: 'platform',
    name: 'Hollybush Station — Platform',
    blurb:
      'One platform, one bench, one canopy with a hole in it. Everyone passes through here, which is the whole opportunity.',
    fee: 0,
    affinity: { reading: 1.1, refreshment: 1, comfort: 0.9, souvenir: 1 },
    unlockDay: 1,
    crowding: [2, 3],
    trains: 4,
  },
  {
    id: 'waiting-room',
    name: 'The Waiting Room',
    blurb:
      'Agnes keeps the key. The stove works if you get the flue warm, and the through-draught stops once the door is fixed.',
    fee: 2,
    affinity: { reading: 0.95, refreshment: 1, comfort: 1.35, souvenir: 0.9 },
    unlockDay: 2,
    unlockedBy: 'agnes-first',
    crowding: [2, 3],
    trains: 3,
  },
  {
    id: 'goods-yard',
    name: 'The Goods Yard',
    blurb:
      'Tom still signs for crates. The shed is open to the track, which is fine in June and a drama in February.',
    fee: 3,
    affinity: { reading: 0.9, refreshment: 1.1, comfort: 0.9, souvenir: 1.35 },
    unlockDay: 5,
    unlockedBy: 'tom-crates',
    crowding: [3, 4],
    trains: 4,
  },
];

export const ZONE_BY_ID: Record<string, Zone> = Object.fromEntries(ZONES.map((z) => [z.id, z]));

export function zoneUnlocked(state: { zones: string[] }, id: string): boolean {
  return state.zones.includes(id);
}