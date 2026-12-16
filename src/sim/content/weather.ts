import type { Trade, Weather } from '../types';

export interface WeatherMeta {
  id: Weather;
  label: string;
  /** One-line notice-board forecast. */
  note: string;
  /** Multiplies every trade's sell chance. */
  modifier: number;
  /** Which trade this weather favours, if any. */
  favours?: Trade;
  /** Extra weight for the favoured trade. */
  favourBoost?: number;
  /** Drives the sky and the rain/snow flecks in the zone art. */
  sky: { top: string; bottom: string };
  flecks: 'none' | 'rain' | 'snow' | 'leaves';
}

export const WEATHER: Record<Weather, WeatherMeta> = {
  clear: {
    id: 'clear',
    label: 'Clear',
    note: 'Bright and still. Everyone is in a better mood than usual.',
    modifier: 1.06,
    sky: { top: '#A9CDE4', bottom: '#DCEDF3' },
    flecks: 'none',
  },
  overcast: {
    id: 'overcast',
    label: 'Overcast',
    note: 'Flat grey, no rain in it. The sort of day people sit down on.',
    modifier: 1.0,
    favours: 'comfort',
    favourBoost: 0.04,
    sky: { top: '#B9C6D0', bottom: '#D9E1E5' },
    flecks: 'none',
  },
  drizzle: {
    id: 'drizzle',
    label: 'Fine drizzle',
    note: 'The kind that soaks you slowly and makes a hot drink obvious.',
    modifier: 0.94,
    favours: 'refreshment',
    favourBoost: 0.1,
    sky: { top: '#9AACB8', bottom: '#C4D0D6' },
    flecks: 'rain',
  },
  wind: {
    id: 'wind',
    label: 'Wind off the ridge',
    note: 'Nothing stays on a shelf. Everybody wants to be inside something.',
    modifier: 0.9,
    favours: 'comfort',
    favourBoost: 0.12,
    sky: { top: '#AFC4CE', bottom: '#DCE5E4' },
    flecks: 'leaves',
  },
  frost: {
    id: 'frost',
    label: 'Hard frost',
    note: 'The rails are singing. Fewer people, but they are in no hurry.',
    modifier: 0.88,
    favours: 'refreshment',
    favourBoost: 0.08,
    sky: { top: '#B7CBD8', bottom: '#E7EEF0' },
    flecks: 'snow',
  },
};

export const WEATHER_ORDER: Weather[] = ['clear', 'overcast', 'drizzle', 'wind', 'frost'];