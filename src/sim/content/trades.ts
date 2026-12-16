import type { Trade } from '../types';

export interface TradeMeta {
  id: Trade;
  label: string;
  short: string;
  /** Ribbon and tag colour. */
  colour: string;
  /** Slightly deeper shade for ribbon shadow and hatching. */
  deep: string;
  tint: string;
  blurb: string;
}

export const TRADE_META: Record<Trade, TradeMeta> = {
  reading: {
    id: 'reading',
    label: 'Reading',
    short: 'Read',
    colour: '#8C6BA8',
    deep: '#6B4E86',
    tint: '#E9DFF1',
    blurb: 'Papers, magazines and paperbacks to see you through the journey.',
  },
  refreshment: {
    id: 'refreshment',
    label: 'Refreshment',
    short: 'Eat',
    colour: '#7FA65A',
    deep: '#5F8043',
    tint: '#E4EED6',
    blurb: 'Something hot in a paper cup and something sweet in a paper bag.',
  },
  comfort: {
    id: 'comfort',
    label: 'Comfort',
    short: 'Rest',
    colour: '#C8785C',
    deep: '#A15A41',
    tint: '#F3DED4',
    blurb: 'Somewhere warm to sit, out of the wind, for as long as you need.',
  },
  souvenir: {
    id: 'souvenir',
    label: 'Souvenir',
    short: 'Keep',
    colour: '#5A8BA6',
    deep: '#40687D',
    tint: '#DCEAF0',
    blurb: 'Postcards, badges and little proofs that you were here.',
  },
};

/** Trade order for the ribbon column, top to bottom. */
export const RIBBON_ORDER: Trade[] = ['souvenir', 'reading', 'comfort', 'refreshment'];

export const TAG_WORDS: Record<string, string> = {
  pocket: 'pocket-sized',
  hearty: 'filling',
  light: 'light-hearted',
  gloomy: 'gloomy',
  warm: 'warm',
  sweet: 'sweet',
  hot: 'piping hot',
  cold: 'chilled',
  restful: 'restful',
  quiet: 'quiet',
  shelter: 'out of the wind',
  comfy: 'comfy',
  cheap: 'cheap',
  commemorative: 'commemorative',
  useful: 'useful',
  local: 'made hereabouts',
  edible: 'edible',
  gift: 'a gift for someone',
  long: 'long enough for a journey',
  'grown-up': 'for a grown-up',
  childish: 'for a small child',
};