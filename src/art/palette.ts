/**
 * One palette for the whole game. Every colour in the art comes from here, so
 * the diorama, the paper panels and the ribbons always sit together.
 */
export const C = {
  // Paper and ink
  paper: '#F6EFDE',
  paperDeep: '#EFE5CF',
  paperEdge: '#DED2B8',
  ink: '#2E3A3F',
  inkSoft: '#55636A',
  inkFaint: '#8A9599',

  // Sky by time of day
  skyHigh: '#A9CDE4',
  skyLow: '#DCEDF3',
  skyEvening: '#E7CDBE',
  skyEveningLow: '#F3E4D2',
  navy: '#2C3A57',
  navyDeep: '#22304A',

  // Landscape
  hillFar: '#A8BFA0',
  hillMid: '#8FA97E',
  hillNear: '#728C63',
  hedge: '#5F7D55',
  leaf: '#6F8B5F',
  leafPale: '#8FA97E',
  blossom: '#D9A8B4',

  // Ground
  ballast: '#9C8E7E',
  ballastDark: '#7B7064',
  sleeper: '#6E6357',
  rail: '#8A8F94',
  railHi: '#C3C8CC',
  platform: '#CFC6B4',
  platformEdge: '#E4DCCA',
  path: '#D7C9AE',

  // Buildings
  stationGreen: '#4E7357',
  stationGreenDeep: '#3C5B45',
  roof: '#3E4C52',
  roofDeep: '#33403F',
  brick: '#B0664F',
  brickDeep: '#8F503C',
  wood: '#A97A4B',
  woodDeep: '#7C5F45',
  stone: '#C8C2B2',
  glass: '#A8C4CE',

  // Metals and light
  brass: '#C9A45B',
  brassDeep: '#A9853F',
  gold: '#D9A94C',
  goldPale: '#F0D9A0',
  flame: '#E8A05A',

  // Weather flecks
  rain: '#B8CCD8',
  snow: '#FFFFFF',

  // Faces
  skinLight: '#F0D2B8',
  skinMid: '#E8C3A4',
  skinDeep: '#C99A79',
  blush: '#E8A7A0',
  hair1: '#3B2C24',
  hair2: '#6B4A32',
  hair3: '#8C6A44',
  hair4: '#C9A46B',
  hairGrey: '#D8D4CE',

  // Semantic
  good: '#5F8043',
  bad: '#A15A41',
  warn: '#C9A45B',

  // --- Depth tones (visual overhaul) -------------------------------------
  // Atmospheric perspective: distant layers go paler and bluer, near layers
  // warmer and darker, so the diorama reads as stacked paper with air in it.
  hillHaze: '#B9CDB4',
  hillHazeBlue: '#AEC4C2',
  hillDeep: '#5E7A52',
  leafDeep: '#4F6B45',
  leafLight: '#A9BE8C',
  leafWarm: '#93A86B',
  blossomDeep: '#C48B9C',
  cream: '#FBF5E4',
  warmLight: '#F7DCA8',
  sunCore: '#FBEBC0',
  stoneDeep: '#A79E8A',
  stonePale: '#DAD3C0',
  woodPale: '#C49A67',
  woodWarm: '#96683C',
  roofTile: '#5A6B6B',
  roofTileDeep: '#465656',
  glassWarm: '#F2C879',
  glassDeep: '#7FA3B0',
  brickPale: '#C07B5F',
  platformWarm: '#D9CDB4',
  ballastPale: '#B3A48F',
  hedgeDeep: '#47603F',
  shadowWarm: 'rgba(74, 52, 32, 0.18)',
} as const;

/** Ink at a given opacity, for shadow fills. */
export function ink(alpha: number): string {
  return `rgba(46, 58, 63, ${alpha})`;
}

/** White at a given opacity, for paper shine. */
export function white(alpha: number): string {
  return `rgba(255, 255, 255, ${alpha})`;
}