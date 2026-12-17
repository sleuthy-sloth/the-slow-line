export interface PostcardMeta {
  id: string;
  from: string;
  /** The message written across the card. */
  message: string;
  /** Where it appears to have been sent from. */
  place: string;
  tint: string;
}

/** Postcards: small character memories, the emotional record of the run. */
export const POSTCARDS: PostcardMeta[] = [
  {
    id: 'agnes-key',
    from: 'Agnes',
    message:
      'The spare key was always going to go to someone. I am glad it was someone who swept.',
    place: 'Hollybush Station',
    tint: '#DCEAF0',
  },
  {
    id: 'tom-docket',
    from: 'Tom',
    message:
      'Third crate from the left is yours. Do not tell the district office, they will only want a form.',
    place: 'The Goods Yard',
    tint: '#F3DED4',
  },
  {
    id: 'nell-urn',
    from: 'Nell',
    message:
      'The urn has a name now. She is called Brenda. I thought you should know before the fête.',
    place: 'The Waiting Room',
    tint: '#E4EED6',
  },
  {
    id: 'priya-hall',
    from: 'Priya',
    message:
      'First batch out of the ticket hall at six. Two for you, whether you asked or not.',
    place: 'The Ticket Hall',
    tint: '#F0E2C4',
  },
  {
    id: 'fete-day',
    from: 'The Parish',
    message:
      'Best fête in years, and half of it happened on your platform. The band sends its regards and one lost tuba mouthpiece.',
    place: 'Hollybush Station',
    tint: '#F6E3C8',
  },
  {
    id: 'bus-day',
    from: 'Agnes',
    message:
      'The bus came, the bus went, and nobody was left standing in the cold. That counts as a triumph in this parish.',
    place: 'Hollybush Station',
    tint: '#F3D9D2',
  },
  {
    id: 'village-thanks',
    from: 'The Parish',
    message:
      'It has been a long time since anything about this station was worth writing down. Thank you.',
    place: 'Hollybush',
    tint: '#E9DFF1',
  },
];

export const POSTCARD_BY_ID: Record<string, PostcardMeta> = Object.fromEntries(
  POSTCARDS.map((p) => [p.id, p])
);