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
  {
    id: 'agnes-bench',
    from: 'Agnes',
    message:
      'Sat on the bench with my tea. It holds. So, apparently, do you.',
    place: 'The Platform',
    tint: '#DCEAF0',
  },
  {
    id: 'agnes-blankets',
    from: 'Agnes',
    message:
      'Two passengers asleep in the waiting room by the second train. Asleep. Carry on.',
    place: 'The Waiting Room',
    tint: '#E9DFF1',
  },
  {
    id: 'agnes-clock',
    from: 'Agnes',
    message:
      'Right to the minute. I checked against the church and the church was wrong.',
    place: 'Hollybush Station',
    tint: '#DCEAF0',
  },
  {
    id: 'tom-postcards',
    from: 'Tom',
    message:
      'A lady pinned her badge on before the train came. That is the job.',
    place: 'The Goods Yard',
    tint: '#F3DED4',
  },
  {
    id: 'tom-docket-ink',
    from: 'Tom',
    message:
      'Written in the docket book in ink. Commitment, from me.',
    place: 'The Goods Yard',
    tint: '#F3DED4',
  },
  {
    id: 'tom-nameboard',
    from: 'Tom',
    message:
      'HOLLYBUSH STATION, gold on green. Read it from the lane twice. Once was enough.',
    place: 'The Lane',
    tint: '#F6E3C8',
  },
  {
    id: 'nell-shelves',
    from: 'Nell',
    message:
      'Shelves full, urn humming, seconds asked for before the train was announced.',
    place: 'The Waiting Room',
    tint: '#E4EED6',
  },
  {
    id: 'nell-brenda',
    from: 'Nell',
    message:
      'Brenda sings now, a low note when she is ready. Half the platform comes in out of the weather.',
    place: 'The Waiting Room',
    tint: '#E4EED6',
  },
  {
    id: 'nell-five-cups',
    from: 'Nell',
    message:
      'Five cups, five warmer people. We know what it was, whatever the ledger says.',
    place: 'The Waiting Room',
    tint: '#E4EED6',
  },
  {
    id: 'priya-counter',
    from: 'Priya',
    message:
      'Full shelves, warm hall, Agnes inspecting. She left with a bun.',
    place: 'The Ticket Hall',
    tint: '#F0E2C4',
  },
  {
    id: 'priya-tally',
    from: 'Priya',
    message:
      'Written up in ink. My mother would have underlined it twice.',
    place: 'The Ticket Hall',
    tint: '#F0E2C4',
  },
  {
    id: 'priya-honeybun',
    from: 'Priya',
    message:
      'Half past three exactly. She said it was adequate, which from Agnes is a sonnet.',
    place: 'The Ticket Hall',
    tint: '#F6E3C8',
  },
  {
    id: 'bert-shelves',
    from: 'Bert',
    message:
      'Spines out, titles showing. A man read the almanac standing up, the way people do when a place is working.',
    place: 'The Parcel Office',
    tint: '#E9DFF1',
  },
  {
    id: 'bert-slow-freight',
    from: 'Bert',
    message:
      'A girl read Aubrey’s first page aloud on the platform. He would have pretended not to listen.',
    place: 'The Bookstall',
    tint: '#E9DFF1',
  },
  {
    id: 'bert-readers',
    from: 'Bert',
    message:
      'Five readers, underlined in the ledger. Not like me at all.',
    place: 'The Bookstall',
    tint: '#DCEAF0',
  },
  {
    id: 'lending-shelf',
    from: 'Agnes',
    message:
      'A lending shelf. Thirty-one years I meant to put one up. The books come back with notes in, did you know that would happen?',
    place: 'The Waiting Room',
    tint: '#E9DFF1',
  },
  {
    id: 'bert-nerve',
    from: 'Bert',
    message:
      'Walked past the parcel office every morning for a week, working up to asking. Asked. That is the whole story and it took some doing.',
    place: 'The Parcel Office',
    tint: '#E9DFF1',
  },
];

export const POSTCARD_BY_ID: Record<string, PostcardMeta> = Object.fromEntries(
  POSTCARDS.map((p) => [p.id, p])
);