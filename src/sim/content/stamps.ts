export interface StampMeta {
  id: string;
  name: string;
  blurb: string;
  /** Short line stamped under the plate. */
  station: string;
}

/** Station stamps: the achievement track. Drawn as a railway platform plate. */
export const STAMPS: StampMeta[] = [
  {
    id: 'first-train',
    name: 'First Train In',
    station: 'PLATFORM 1',
    blurb: 'You opened the doors and somebody actually came in.',
  },
  {
    id: 'full-canopy',
    name: 'Under Cover',
    station: 'CANOPY',
    blurb: 'The roof no longer argues with the weather.',
  },
  {
    id: 'waiting-room-open',
    name: 'The Waiting Room',
    station: 'WAITING ROOM',
    blurb: 'Agnes handed over the key without being asked twice.',
  },
  {
    id: 'first-shop',
    name: 'A Tenant At Last',
    station: 'TICKET HALL',
    blurb: 'Somebody else put a sign up, under your roof.',
  },
  {
    id: 'goods-yard-open',
    name: 'Goods In',
    station: 'GOODS YARD',
    blurb: 'Tom signed the shed over on the back of a docket.',
  },
  {
    id: 'village-fete',
    name: 'Fête Day',
    station: 'THE VILLAGE FÊTE',
    blurb: 'Stalls on the platform and the brass band by the bench. Half the parish came through.',
  },
  {
    id: 'last-train',
    name: 'The Last Train',
    station: 'HOLLYBUSH STATION',
    blurb: 'Fourteen days of trains, and the line is yours.',
  },
];

export const STAMP_BY_ID: Record<string, StampMeta> = Object.fromEntries(
  STAMPS.map((s) => [s.id, s])
);