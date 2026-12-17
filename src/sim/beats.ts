import type { Beat, Save } from './types';

/**
 * The story: the fourteen-day trial, then the year turning. Beats are
 * declarative so the store can evaluate them each morning and after
 * each train clears. Season beats fire once, the first year round;
 * after that the Notice carries the turning of the year.
 */
export const BEATS: Beat[] = [
  {
    id: 'agnes-first',
    characterId: 'agnes',
    day: 1,
    lines: [
      {
        who: 'Agnes',
        text: 'You must be the new one. Agnes Pellow. I ran this station for thirty-one years, and I have been waiting a fortnight for somebody to come and sweep it.',
      },
      {
        who: 'Agnes',
        text: 'They shut us in the spring — said nobody used the place. Then the village wrote letters, and the district has given us fourteen days to prove them wrong.',
      },
      { who: 'You', text: 'Fourteen days. And if we cannot?' },
      {
        who: 'Agnes',
        text: 'Then the trains stop for good and Hollybush walks to the next town, like it is 1890. So. We shall not fail.',
      },
      {
        who: 'Agnes',
        text: 'Here is the spare key to the waiting room. The stove works if you are patient with the flue. Do not let the draught get the better of you.',
      },
      {
        who: 'Agnes',
        text: 'Stock the shelves, mind the coats — purple wants reading, green wants feeding — and be kind when they ask. Kindness is the whole business.',
      },
      {
        who: 'You',
        text: 'I will start with the bench. Then work outwards.',
      },
      {
        who: 'Agnes',
        text: 'That is the first sensible thing anybody has said to me since 1951.',
      },
    ],
    postcard: 'agnes-key',
    unlockZone: 'waiting-room',
  },
  {
    id: 'waiting-room-first-sale',
    characterId: 'nell',
    day: 3,
    requires: (s: Save) => s.zones.includes('waiting-room'),
    lines: [
      {
        who: 'Nell',
        text: 'I have been keeping the urn warm in the waiting room out of pure stubbornness. You could sell from in there, you know.',
      },
      {
        who: 'Nell',
        text: 'Ten minutes to warm the flue, and tea after that. It is not complicated, this place. It has just been left.',
      },
    ],
    postcard: 'nell-urn',
    unlockShop: 'priya-bakery',
    stamp: 'waiting-room-open',
  },
  {
    id: 'tom-crates',
    characterId: 'tom',
    day: 4,
    requires: (s: Save) => s.stamps.includes('first-train'),
    lines: [
      {
        who: 'Tom',
        text: 'Crates still come through here, government ones, on and off. Nobody has signed for them since the district office moved.',
      },
      {
        who: 'Tom',
        text: 'Open the shed, sell what the passengers want from it, and I will keep my mouth shut about the paperwork.',
      },
      {
        who: 'You',
        text: 'And if the district office asks?',
      },
      {
        who: 'Tom',
        text: 'Then we will both be very surprised.',
      },
    ],
    postcard: 'tom-docket',
    unlockZone: 'goods-yard',
    stamp: 'goods-yard-open',
  },
  {
    id: 'priya-opens',
    characterId: 'priya',
    day: 5,
    requires: (s: Save) => !!s.shops['priya-bakery'],
    lines: [
      {
        who: 'Priya',
        text: 'Six o’clock, first batch out of the old ticket hall. Two for you every morning, whether you asked or not.',
      },
      {
        who: 'Priya',
        text: 'It is strange, having a counter again. Strange in the good way.',
      },
    ],
    stamp: 'first-shop',
    postcard: 'priya-hall',
  },
  {
    id: 'bert-asks',
    characterId: 'bert',
    day: 8,
    lines: [
      {
        who: 'Bert',
        text: 'Bert Tull. You will not know me, though I have been walking past the parcel office every morning for a week, working up to this.',
      },
      {
        who: 'Bert',
        text: 'I have the stock for a bookstall — three walls of shelving in there, and a stove pipe — and, my sister says, none of the nerve. She may be right. She usually is.',
      },
      { who: 'You', text: 'The parcel office is yours if you want it, Bert.' },
      {
        who: 'Bert',
        text: 'Then I had better want it out loud. Sign me up when you are ready, and I shall try to look like a man who meant to.',
      },
    ],
    postcard: 'bert-nerve',
    unlockShop: 'bert-bookstall',
  },
  {
    id: 'village-notices',
    day: 8,
    requires: (s: Save) => s.decor.includes('notice-board') && s.decor.includes('station-clock'),
    lines: [
      {
        who: 'Agnes',
        text: 'The clock is right and the board is up. Do you understand what you have done to this village?',
      },
      { who: 'Agnes', text: 'People are waiting here on purpose. For the pleasure of it.' },
    ],
    postcard: 'village-thanks',
  },
  {
    id: 'village-fete-day',
    characterId: 'agnes',
    day: 6,
    requires: (s: Save) => s.saves?.eventId === 'village-fete',
    lines: [
      {
        who: 'Agnes',
        text: 'Fête day. Stalls on your platform, bunting over your rails, and the brass band has claimed the bench end since seven.',
      },
      {
        who: 'Agnes',
        text: 'Half the parish will pass through here today. Sell them something to take home and something sweet for the walk, and mind you enjoy it. This is what the station is for.',
      },
    ],
    stamp: 'village-fete',
    postcard: 'fete-day',
  },
  {
    id: 'bus-day',
    characterId: 'agnes',
    day: 10,
    requires: (s: Save) => s.saves?.eventId === 'rail-replacement',
    lines: [
      {
        who: 'Agnes',
        text: 'Engineering work past the viaduct, so one of today’s trains is a red bus. It stops where it pleases and leaves when it is ready, like a cat.',
      },
      {
        who: 'Agnes',
        text: 'Its passengers will be cold, late, and in want of a seat and a story. That is your whole trade today. Be kind; nobody chose the bus.',
      },
    ],
    postcard: 'bus-day',
  },
  {
    id: 'last-train',
    day: 14,
    lines: [
      {
        who: 'Agnes',
        text: 'The last train will go through in a quarter-hour and the line is no longer mine to worry about.',
      },
      {
        who: 'Agnes',
        text: 'It is yours. Try to be here in the morning when the first one comes in. It is worth it.',
      },
      { who: 'You', text: 'I will be here.', },
    ],
    stamp: 'last-train',
  },
  {
    id: 'summer-comes',
    characterId: 'agnes',
    day: 29,
    lines: [
      {
        who: 'Agnes',
        text: 'Summer, then. The district kept its word and so did you, which puts you one up on the district.',
      },
      {
        who: 'Agnes',
        text: 'Long light now. People linger. Mind the parasols in the classifieds and do not let Priya work through every warm evening.',
      },
    ],
  },
  {
    id: 'autumn-comes',
    characterId: 'agnes',
    day: 57,
    lines: [
      {
        who: 'Agnes',
        text: 'Autumn. Leaves on the line and soup weather coming. The stove earns its keep from here.',
      },
      {
        who: 'Agnes',
        text: 'Harvest fête at the season\u2019s end. Tom is already growing a marrow with intent.',
      },
    ],
  },
  {
    id: 'winter-comes',
    characterId: 'agnes',
    day: 85,
    lines: [
      {
        who: 'Agnes',
        text: 'Winter. Short days, lamplight at four, and this waiting room the warmest room in the parish.',
      },
      {
        who: 'Agnes',
        text: 'Snow will come. Keep the stove lit, the urn full, and a book by for whoever the weather strands with us.',
      },
    ],
  },
];


/** Which beats are live today: past their day gate, requirement met, not yet fired. */
export function pendingBeats(save: Save, day: number): Beat[] {
  return BEATS.filter((b) => {
    if (save.beats.includes(b.id)) return false;
    if (b.day !== undefined && day < b.day) return false;
    if (b.requires && !b.requires(save)) return false;
    return true;
  });
}

export const BEAT_BY_ID: Record<string, Beat> = Object.fromEntries(BEATS.map((b) => [b.id, b]));