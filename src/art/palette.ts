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
  skyHigh: '#7FB2D6',
  skyLow: '#C9E2EC',
  skyEvening: '#E7CDBE',
  skyEveningLow: '#F3E4D2',
  navy: '#2C3A57',
  navyDeep: '#22304A',

  // Landscape
  hillFar: '#93B184',
  hillMid: '#7A9C68',
  hillNear: '#5F8152',
  hedge: '#4E6E45',
  leaf: '#5C7F4E',
  leafPale: '#86A96F',
  blossom: '#D9A8B4',

  // Ground
  ballast: '#8D7C68',
  ballastDark: '#7B7064',
  sleeper: '#6E6357',
  rail: '#8A8F94',
  railHi: '#C3C8CC',
  platform: '#C2B299',
  platformEdge: '#E4DCCA',
  path: '#D7C9AE',

  // Buildings
  stationGreen: '#42684C',
  stationGreenDeep: '#3C5B45',
  roof: '#35454D',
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
  hillHaze: '#A9C29C',
  hillHazeBlue: '#93B3B4',
  hillDeep: '#4C6B41',
  leafDeep: '#3E5C36',
  leafLight: '#9DBB77',
  leafWarm: '#84A05C',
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
  platformWarm: '#CDBB9E',
  ballastPale: '#B3A48F',
  hedgeDeep: '#37512F',
  shadowWarm: 'rgba(74, 52, 32, 0.18)',
  // Second pass: meadow / field tones so the ground plane is one graded
  // landscape, not sky showing through under the hills.
  meadowFar: '#9DBA86',
  meadow: '#7FA465',
  meadowNear: '#678C52',
  fieldGold: '#C2B078',
  fieldPale: '#A8BE7E',
  hedgerow: '#4A6B3E',
} as const;

/** Ink at a given opacity, for shadow fills. */
export function ink(alpha: number): string {
  return `rgba(46, 58, 63, ${alpha})`;
}

/** White at a given opacity, for paper shine. */
export function white(alpha: number): string {
  return `rgba(255, 255, 255, ${alpha})`;
}