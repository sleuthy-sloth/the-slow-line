export interface StampMeta {
  id: string;
  name: string;
  blurb: string;
  /** How it is earned, shown while it is still locked. */
  hint: string;
  /** Short line stamped under the plate. */
  station: string;
  /**
   * The change this stamp makes in the village itself (roadmap #6):
   * recorded in the journal and on the village board once revealed.
   */
  villageChange: string;
  /**
   * The morning-after line for the Notice, naming what changed
   * overnight so the crossfade step is legible.
   */
  villageLine: string;
  /**
   * Seasonal stamps (roadmap #1) mark the turning year. They do not
   * step the village painting — the lane is already lit by then.
   */
  seasonal?: boolean;
}

/** Station stamps: the achievement track. Drawn as a railway platform plate. */
export const STAMPS: StampMeta[] = [
  {
    id: 'first-train',
    name: 'First Train In',
    station: 'PLATFORM 1',
    blurb: 'You opened the doors and somebody actually came in.',
    hint: 'Call your first train in.',
    villageChange: 'A lamp lit in the Hart cottage front room, first time in a year.',
    villageLine:
      'Mrs Hart has lit her front-room lamp again. She says a lit station deserves a lit lane.',
  },
  {
    id: 'full-canopy',
    name: 'Under Cover',
    station: 'CANOPY',
    blurb: 'The roof no longer argues with the weather.',
    hint: 'Bring back most of the visible station — bench, baskets, clock, nameboard, board, bunting, signal.',
    villageChange: 'Sweet peas and hollyhocks behind the hedge, all along the lane.',
    villageLine:
      'Flowers have appeared behind the hedge the whole length of the lane. The WI denies everything.',
  },
  {
    id: 'waiting-room-open',
    name: 'The Waiting Room',
    station: 'WAITING ROOM',
    blurb: 'Opened the waiting room and traded from it, stove and all.',
    hint: 'Open the waiting room and trade from it.',
    villageChange: 'Curtains washed and rehung in half the cottages on the lane.',
    villageLine:
      'Half the lane has washed its curtains. Nobody will say why. Everybody knows why.',
  },
  {
    id: 'first-shop',
    name: 'A Tenant At Last',
    station: 'TICKET HALL',
    blurb: 'Somebody else put a sign up, under your roof.',
    hint: 'Sign a shop lease and let a keeper move in.',
    villageChange: 'Cottage windows lit at dusk and chimneys smoking by six.',
    villageLine:
      'Three chimneys were smoking before six this morning. The village is keeping station hours now.',
  },
  {
    id: 'goods-yard-open',
    name: 'Goods In',
    station: 'GOODS YARD',
    blurb: 'First sale out of the goods yard, paperwork be damned.',
    hint: 'Make a first sale out of the goods yard.',
    villageChange: 'The lane fence mended and the gate rehung; it clicks shut now.',
    villageLine:
      'Tom mended the lane fence on his way home and rehung the gate. It swings shut with a click, like it means it.',
  },
  {
    id: 'village-fete',
    name: 'Fête Day',
    station: 'THE VILLAGE FÊTE',
    blurb: 'Stalls on the platform and the brass band by the bench. Half the parish came through.',
    hint: 'Trade through fête day on the platform.',
    villageChange: 'Fête bunting left up on the cottages; the gardens competing.',
    villageLine:
      'Nobody has taken the fête bunting down, and the gardens have decided to compete. The lane is showing off.',
  },
  {
    id: 'last-train',
    name: 'The Last Train',
    station: 'HOLLYBUSH STATION',
    blurb: 'Fourteen days of trains, and the district kept its word. The line is yours.',
    hint: 'See the fourteen days through.',
    villageChange: 'The whole lane lit, gardens blooming, fences mended, chimneys smoking.',
    villageLine:
      'Every window on the lane is lit tonight. Hollybush is a place trains stop again.',
  },
  {
    id: 'midsummer',
    name: 'Midsummer',
    station: 'MIDSUMMER FÊTE',
    blurb: 'The longest day, and the platform full until the light gave up.',
    hint: 'Trade through the summer fête.',
    villageChange: 'Parasols and deckchairs appearing in cottage gardens.',
    villageLine: 'Deckchairs have appeared in three cottage gardens. Summer is official.',
    seasonal: true,
  },
  {
    id: 'harvest',
    name: 'Harvest Home',
    station: 'HARVEST FÊTE',
    blurb: 'Marrow judging on the platform. The winner was disputed, as is traditional.',
    hint: 'Trade through the harvest fête.',
    villageChange: 'Jam and chutney changing hands along the lane.',
    villageLine: 'Every cottage on the lane is giving away jam. Nobody is refusing.',
    seasonal: true,
  },
  {
    id: 'winter-fair',
    name: 'The Winter Fair',
    station: 'WINTER FAIR',
    blurb: 'Lanterns, carols by the bench, and the stove doing double duty.',
    hint: 'Trade through the winter fair.',
    villageChange: 'Wreaths on every door on the lane.',
    villageLine: 'There is a wreath on every door on the lane, and two on the signal box.',
    seasonal: true,
  },
  {
    id: 'first-snow',
    name: 'First Snow',
    station: 'SNOW ON THE LINE',
    blurb: 'You kept the station open through the first proper snow.',
    hint: 'Keep the station open through the first snow.',
    villageChange: 'A snowman by the lane gate, wearing a stationmaster cap.',
    villageLine: 'There is a snowman by the lane gate wearing a cap very like yours. Nobody admits anything.',
    seasonal: true,
  },
];


export const STAMP_BY_ID: Record<string, StampMeta> = Object.fromEntries(
  STAMPS.map((s) => [s.id, s])
);

/**
 * The stamps that revive the village painting, one visible step each.
 * The last train is the finale, not a step: by then the lane is already
 * lit, and its line belongs to the ending card.
 */
export const VILLAGE_STAMP_IDS: string[] = STAMPS.filter(
  (s) => s.id !== 'last-train' && !s.seasonal
).map((s) => s.id);

/**
 * How far the village painting has come back: one step per village
 * stamp earned, 0 (as found) to 1 (the lane fully lit and blooming).
 */
export function villageFraction(stamps: string[]): number {
  const earned = VILLAGE_STAMP_IDS.filter((id) => stamps.includes(id)).length;
  return Math.min(1, earned / VILLAGE_STAMP_IDS.length);
}

/**
 * Village changes earned but not yet revealed on a morning: the Notice
 * prints their lines, and opening the station marks them revealed, so
 * the before-and-after lands the morning after the stamp — and a reload
 * during that morning shows the news again rather than losing it.
 */
export function pendingVillageNews(save: {
  stamps: string[];
  villageRevealed: string[];
}): StampMeta[] {
  return VILLAGE_STAMP_IDS.filter(
    (id) => save.stamps.includes(id) && !save.villageRevealed.includes(id)
  ).map((id) => STAMP_BY_ID[id]);
}
