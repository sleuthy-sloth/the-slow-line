import type { DecorItem } from '../types';

/**
 * Each decor is a piece of the station brought back. Its `restoreState`
 * decides how the station building is drawn on the platform zone.
 */
export const DECOR: DecorItem[] = [
  {
    id: 'bench-restored',
    name: 'Platform bench',
    slot: 'platform',
    blurb: 'Slats replaced, ironwork rubbed down, three coats of green.',
    cost: 18,
    upkeep: 0,
    trade: 'comfort',
    bonus: 0.08,
    effect: '+8% comfort · nowhere to sit, no reason to wait',
    restoreState: 'repaired',
  },
  {
    id: 'hanging-baskets',
    name: 'Hanging baskets',
    slot: 'exterior',
    blurb: 'Two, either side of the door. The village will judge you on these.',
    cost: 22,
    upkeep: 1,
    trade: 'comfort',
    bonus: 0.06,
    effect: '+6% comfort · +1 upkeep',
    restoreState: 'repaired',
  },
  {
    id: 'station-clock',
    name: 'Station clock',
    slot: 'exterior',
    blurb: 'Faces repaired by a man in Ipswich who no longer advertises.',
    cost: 30,
    upkeep: 0,
    bonus: 0.05,
    effect: '+5% all trades · trains feel less like bad luck',
    restoreState: 'repaired',
  },
  {
    id: 'lit-stove',
    name: 'The stove, lit',
    slot: 'interior',
    blurb: 'The waiting room keeps a fire from October, whether or not anyone waits.',
    cost: 34,
    upkeep: 2,
    trade: 'comfort',
    bonus: 0.12,
    effect: '+12% comfort · +2 upkeep',
    restoreState: 'repaired',
  },
  {
    id: 'painted-sign',
    name: 'Repainted nameboard',
    slot: 'exterior',
    blurb: 'HOLLYBUSH STATION, gold on green, lettered by hand.',
    cost: 26,
    upkeep: 0,
    trade: 'souvenir',
    bonus: 0.07,
    effect: '+7% souvenir · people stop to photograph it',
    restoreState: 'upgraded',
  },
  {
    id: 'notice-board',
    name: 'Village notice board',
    slot: 'platform',
    blurb: 'Parish council minutes, a lost cat, and a proposal about the hedge.',
    cost: 14,
    upkeep: 0,
    trade: 'reading',
    bonus: 0.06,
    effect: '+6% reading · the village comes to your platform',
    restoreState: 'repaired',
  },
  {
    id: 'bunting',
    name: 'Bunting, for good weather',
    slot: 'exterior',
    blurb: 'Nine flags between the canopy and the signal post. One is a tea towel.',
    cost: 12,
    upkeep: 1,
    trade: 'souvenir',
    bonus: 0.05,
    effect: '+5% souvenir · +1 upkeep',
    restoreState: 'repaired',
  },
  {
    id: 'restored-signal',
    name: 'Restored signal',
    slot: 'exterior',
    blurb: 'Wheel, wire and counterweight all working. It has not been lower since 1951.',
    cost: 40,
    upkeep: 1,
    bonus: 0.08,
    effect: '+8% all trades · the line trusts you again',
    restoreState: 'upgraded',
  },
  {
    id: 'marmalade-cat',
    name: 'Marmalade, sundry',
    slot: 'interior',
    blurb: 'Arrived during the repairs and has declined to leave. Sells nothing.',
    cost: 8,
    upkeep: 1,
    bonus: 0.02,
    effect: '+2% all trades · +1 book, stamp or bun per person',
    restoreState: 'repaired',
  },
  {
    id: 'lending-shelf',
    name: 'The lending shelf',
    slot: 'interior',
    blurb: 'Three books that belong to the station. Lent free, back in a few days, sometimes with a note inside.',
    cost: 24,
    upkeep: 0,
    trade: 'reading',
    bonus: 0.02,
    effect: '+2% reading · three books to lend, free',
    restoreState: 'repaired',
  },
  {
    id: 'tea-urn',
    name: 'The urn, working',
    slot: 'interior',
    blurb: 'Descales beautifully. Nell has opinions about the thermostat.',
    cost: 20,
    upkeep: 1,
    trade: 'refreshment',
    bonus: 0.1,
    effect: '+10% refreshment · +1 upkeep',
    restoreState: 'repaired',
  },
];

export const DECOR_BY_ID: Record<string, DecorItem> = Object.fromEntries(
  DECOR.map((d) => [d.id, d])
);

/** The restore track for the station building, in the order they become possible. */
export const RESTORE_TRACK: { id: string; day: number; label: string }[] = [
  { id: 'bench-restored', day: 1, label: 'Clear the bench' },
  { id: 'hanging-baskets', day: 2, label: 'Hang the baskets' },
  { id: 'notice-board', day: 3, label: 'Put the board back up' },
  { id: 'station-clock', day: 4, label: 'Fix the clock' },
  { id: 'lit-stove', day: 5, label: 'Light the stove' },
  { id: 'painted-sign', day: 7, label: 'Repaint the nameboard' },
  { id: 'restored-signal', day: 9, label: 'Restore the signal' },
];
/**
 * The restores that visibly change the platform painting. Owning six
 * of the seven brings the restored painting fully in — and earns the
 * Under Cover stamp.
 */
export const VISIBLE_RESTORES: string[] = [
  'bench-restored',
  'hanging-baskets',
  'station-clock',
  'painted-sign',
  'notice-board',
  'bunting',
  'restored-signal',
];
