/**
 * The rolling year (roadmap #1). Days are absolute — day 1 is the
 * first morning of the trial — and the calendar is derived from them:
 * four 28-day seasons, Spring first, year counter after Winter.
 * The fourteen-day trial is the opening chapter of Spring; the
 * district's verdict lands on the morning of day 15, and then the
 * year simply keeps turning until the player chooses to stop.
 */

export type Season = 'spring' | 'summer' | 'autumn' | 'winter';

export const SEASONS: Season[] = ['spring', 'summer', 'autumn', 'winter'];

export const SEASON_DAYS = 28;
export const YEAR_DAYS = SEASON_DAYS * 4;
/** The trial: fourteen days to prove the station deserves its trains. */
export const TRIAL_DAYS = 14;

export interface CalendarDay {
  /** Absolute day, 1-based, never resets. */
  day: number;
  season: Season;
  /** 1–28 within the season. */
  dayOfSeason: number;
  /** 1-based year of the station's new life. */
  year: number;
  /** Inside the fourteen-day trial (Spring, year one). */
  inTrial: boolean;
  /** Final day of a season: the fête or holiday. */
  isSeasonFinale: boolean;
  /** First morning of a season (not the very first morning). */
  isSeasonStart: boolean;
}

export function calendarFor(day: number): CalendarDay {
  const d = Math.max(1, Math.floor(day));
  const seasonIndex = Math.floor((d - 1) / SEASON_DAYS);
  return {
    day: d,
    season: SEASONS[seasonIndex % 4],
    dayOfSeason: ((d - 1) % SEASON_DAYS) + 1,
    year: Math.floor(seasonIndex / 4) + 1,
    inTrial: d <= TRIAL_DAYS,
    isSeasonFinale: ((d - 1) % SEASON_DAYS) + 1 === SEASON_DAYS,
    isSeasonStart: d > 1 && ((d - 1) % SEASON_DAYS) + 1 === 1,
  };
}

export const SEASON_META: Record<
  Season,
  { label: string; feteName: string; arrivalLine: string }
> = {
  spring: {
    label: 'Spring',
    feteName: 'The Spring Fête',
    arrivalLine:
      'Spring again. The baskets are thinking about it, and so is the whole lane.',
  },
  summer: {
    label: 'Summer',
    feteName: 'The Midsummer Fête',
    arrivalLine:
      'Summer has come to Hollybush. Long light, warm rails, and everybody in less of a hurry than they pretend.',
  },
  autumn: {
    label: 'Autumn',
    feteName: 'The Harvest Fête',
    arrivalLine:
      'Autumn. Leaves on the line, soup weather coming, and the stove earning its keep again.',
  },
  winter: {
    label: 'Winter',
    feteName: 'The Winter Fair',
    arrivalLine:
      'Winter. Short days and lamplight, and the waiting room the warmest room in the parish.',
  },
};

/** "Day 9 of the fourteen" in the trial; "Summer, day 9 of 28" after. */
export function dayLabel(day: number): string {
  const cal = calendarFor(day);
  if (cal.inTrial) return `Day ${day} of the fourteen`;
  const season = SEASON_META[cal.season].label;
  const year = cal.year > 1 ? ` · Year ${cal.year}` : '';
  return `${season}, day ${cal.dayOfSeason} of ${SEASON_DAYS}${year}`;
}

/** Short label for chips: "Spring 9" / "Winter 28 · Year 2". */
export function dayChipLabel(day: number): string {
  const cal = calendarFor(day);
  if (cal.inTrial) return `Day ${day} of ${TRIAL_DAYS}`;
  const year = cal.year > 1 ? ` · Year ${cal.year}` : '';
  return `${SEASON_META[cal.season].label} ${cal.dayOfSeason}${year}`;
}
