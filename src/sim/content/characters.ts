import type { Character } from '../types';

export const CHARACTERS: Character[] = [
  {
    id: 'agnes',
    name: 'Agnes Pellow',
    role: 'Stationmaster Emeritus',
    colors: { hair: '#D8D4CE', coat: '#7B6E8A', accent: '#C8695A', skin: '#E8C3A4' },
    silhouette: 'hat',
    wants: 'comfort',
    lines: {
      first:
        'I ran this station for thirty-one years. Nobody has swept it since. Take the spare key, and take it seriously.',
      repeat: [
        'The bench wants painting before it wants anything else.',
        'A station with no clock makes liars of us all.',
        'You are doing better than I expected. Not that I said so.',
      ],
    },
  },
  {
    id: 'tom',
    name: 'Tom Kerrigan',
    role: 'Goods Hand',
    colors: { hair: '#4A3A2E', coat: '#5A7A8C', accent: '#C9A45B', skin: '#C99A79' },
    silhouette: 'cap',
    wants: 'souvenir',
    lines: {
      first:
        'Crates still come through the goods yard, on and off. If the shed were open you could sell from it.',
      repeat: [
        'The yard is worth more than it looks. It always was.',
        'Fifteen minutes and I am in and out. That is all anyone needs.',
        'Nobody has asked about the old nameboard for years. Do not ask me why.',
      ],
    },
  },
  {
    id: 'nell',
    name: 'Nell Ashby',
    role: 'Keeper of the Urn',
    colors: { hair: '#B4674A', coat: '#8AA36B', accent: '#F0E2C4', skin: '#F0D2B8' },
    silhouette: 'apron',
    wants: 'refreshment',
    lines: {
      first:
        'There is an urn in the waiting room that has not been warmed since the war. I could get it going.',
      repeat: [
        'Tea is not a transaction, it is a favour you charge for.',
        'The urn needs ten minutes. So does the pilot light.',
        'If you get the stove lit I will do the rest.',
      ],
    },
  },
  {
    id: 'priya',
    name: 'Priya Bramley',
    role: 'Keeper of the Bakery',
    colors: { hair: '#2E211C', coat: '#8AA36B', accent: '#C8695A', skin: '#A8765A' },
    silhouette: 'apron',
    wants: 'refreshment',
    lines: {
      first:
        'Six o’clock, first batch out of the old ticket hall. Two for you every morning, whether you asked or not.',
      repeat: [
        'The queue is forming earlier every morning. Your doing, partly.',
        'Agnes pretends she only comes in to inspect. She leaves with a bun.',
        'It is strange, having a counter again. Strange in the good way.',
      ],
    },
  },
  {
    id: 'bert',
    name: 'Bert Tull',
    role: 'Keeper of the Bookstall',
    colors: { hair: '#8C8C84', coat: '#7B6E8A', accent: '#C9A45B', skin: '#E8C3A4' },
    silhouette: 'cap',
    wants: 'reading',
    lines: {
      first:
        'I have the stock and, my sister says, none of the nerve. She may be right. She usually is.',
      repeat: [
        'The stall looks like a stall now. I checked twice.',
        'Spines out, titles showing. That is the whole secret, mostly.',
        'My brother drove this line. Wrote it all down, patient as you like.',
      ],
    },
  },
];

export const CHARACTER_BY_ID: Record<string, Character> = Object.fromEntries(
  CHARACTERS.map((c) => [c.id, c])
);

/** Anonymous passengers borrow these colours; the coat always matches their trade. */
export const PASSENGER_HAIR = ['#3B2C24', '#6B4A32', '#8C6A44', '#C9A46B', '#4A4A4A', '#7A5C4A'];
export const PASSENGER_SKIN = ['#E8C3A4', '#D9A987', '#C99A79', '#A8765A', '#F0D2B8', '#8C5F45'];