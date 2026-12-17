import type { Trade } from '../types';

/**
 * Story chains (roadmap #3): each regular asks for two or three things,
 * one letter at a time, in the journal. A request only moves when the
 * player does what was asked; finishing one earns a postcard and a small
 * change somewhere in the village. No money changes hands — kindness is
 * the whole business, and the economy stays where the sim put it.
 */

export type RequestCondition =
  /** Shelve this many items of a trade while the letter is open. */
  | { kind: 'shelve-trade'; trade: Trade; count: number }
  /** Sell this many items of a trade while the letter is open. */
  | { kind: 'serve-trade'; trade: Trade; count: number }
  /** Bring this piece of the station back. */
  | { kind: 'restore'; decorId: string }
  /** Put this particular thing on the shelf and keep it there for them. */
  | { kind: 'shelve-item'; itemId: string };

export interface StoryRequest {
  id: string;
  characterId: string;
  /** Short title for the journal card. */
  title: string;
  /** The letter itself, in their voice. */
  letter: string;
  /** Plain words for what would satisfy it. */
  ask: string;
  condition: RequestCondition;
  /** Their note when it is done. */
  thanks: string;
  /** Postcard earned (id in content/postcards). */
  postcard: string;
  /** The small change in the village, recorded in the journal. */
  villageChange: string;
}

export interface StoryChain {
  characterId: string;
  /** Earliest morning the first letter can arrive. */
  fromDay: number;
  /** Beat that must have fired before the chain starts, if any. */
  afterBeat?: string;
  /** Shop that must be leased before the chain starts, if any. */
  afterLease?: string;
  /** What they say when you meet them half-way through the chain. */
  halfway: string;
  requests: StoryRequest[];
}

export const STORY_CHAINS: StoryChain[] = [
  {
    characterId: 'agnes',
    fromDay: 2,
    afterBeat: 'agnes-first',
    halfway: 'The bench is a start. Do not let it go to your head.',
    requests: [
      {
        id: 'agnes-bench',
        characterId: 'agnes',
        title: 'The bench first',
        letter:
          'Stationmaster — You said the bench, then work outwards, and I have decided to hold you to it. Slats, ironwork, three coats of green. A station where nobody can sit is a corridor with delusions. — A. Pellow',
        ask: 'Bring back the platform bench.',
        condition: { kind: 'restore', decorId: 'bench-restored' },
        thanks:
          'Sat on it this morning with my tea. It holds. So, apparently, do you. — A.',
        postcard: 'agnes-bench',
        villageChange:
          'Mrs Hartley has started taking her knitting to the platform bench of a morning.',
      },
      {
        id: 'agnes-comfort',
        characterId: 'agnes',
        title: 'Somewhere warm to wait',
        letter:
          'The bench is sat upon, which is progress. Now the waiting room: blankets, cushions, whatever comfort you can shelve. People forgive a late train. They do not forgive a cold one. — A. Pellow',
        ask: 'Shelve three comforts — blankets, cushions, warm corners.',
        condition: { kind: 'shelve-trade', trade: 'comfort', count: 3 },
        thanks:
          'Two passengers asleep in there by the second train. Asleep. In my waiting room. Carry on. — A.',
        postcard: 'agnes-blankets',
        villageChange:
          'The WI has left two more blankets in the waiting room, initialled and folded.',
      },
      {
        id: 'agnes-clock',
        characterId: 'agnes',
        title: 'A station with no clock',
        letter:
          'I have told you before: a station with no clock makes liars of us all. The man in Ipswich still answers letters, whatever he claims about advertising. Get it mended and I shall stop checking my watch against the church. — A. Pellow',
        ask: 'Bring back the station clock.',
        condition: { kind: 'restore', decorId: 'station-clock' },
        thanks:
          'Right to the minute. I checked against the church, out of habit, and the church was wrong. — A.',
        postcard: 'agnes-clock',
        villageChange:
          'People have started setting their watches by the station clock again. The vicar included.',
      },
    ],
  },
  {
    characterId: 'tom',
    fromDay: 5,
    afterBeat: 'tom-crates',
    halfway: 'Yard is looking less like a secret every day. Mind how you go.',
    requests: [
      {
        id: 'tom-souvenirs',
        characterId: 'tom',
        title: 'Something to take home',
        letter:
          'Morning. Yard is open, crates are behaving, and now I need the shelves to look like a shop and not a confession. Postcards, badges, maps — the blue stuff, four pieces at least. People like proof they were somewhere. — T. Kerrigan',
        ask: 'Shelve four souvenirs in the goods yard spirit.',
        condition: { kind: 'shelve-trade', trade: 'souvenir', count: 4 },
        thanks:
          'Shelves look proper now. A lady bought a badge and pinned it on before the train came. That is the job. — T.',
        postcard: 'tom-postcards',
        villageChange:
          'Hollybush postcards have started turning up pinned in the shop window on the high street.',
      },
      {
        id: 'tom-sales',
        characterId: 'tom',
        title: 'Proof of trade',
        letter:
          'District office has not asked, which I am taking as encouragement. Sell three souvenirs and I will write it in the docket book in ink. Ink, mind. That is commitment, from me. — T. Kerrigan',
        ask: 'Sell three souvenirs while this letter is open.',
        condition: { kind: 'serve-trade', trade: 'souvenir', count: 3 },
        thanks:
          'Ink. Done. If the district office ever reads that book we are both for it, and I find I do not mind. — T.',
        postcard: 'tom-docket-ink',
        villageChange:
          'Tom has painted the goods shed door. Nobody asked him to. It is a good green.',
      },
      {
        id: 'tom-nameboard',
        characterId: 'tom',
        title: 'The old nameboard',
        letter:
          'You will have noticed nobody asks about the old nameboard. That is because it is a disgrace and we are all pretending. Gold on green, lettered by hand, the way it was. I will hold the ladder and deny everything. — T. Kerrigan',
        ask: 'Bring back the repainted nameboard.',
        condition: { kind: 'restore', decorId: 'painted-sign' },
        thanks:
          'HOLLYBUSH STATION, gold on green. Read it from the lane twice this morning. Once was enough, but still. — T.',
        postcard: 'tom-nameboard',
        villageChange:
          'Walkers have started photographing the nameboard. One of them asked Tom for directions and he gave them, cheerfully.',
      },
    ],
  },
  {
    characterId: 'nell',
    fromDay: 4,
    afterBeat: 'waiting-room-first-sale',
    halfway: 'Brenda the urn sends her regards. She is warming nicely.',
    requests: [
      {
        id: 'nell-shelves',
        characterId: 'nell',
        title: 'Tea is a favour',
        letter:
          'Dear Stationmaster, Tea is not a transaction, it is a favour you charge for, but the favour needs stock. Four things to eat or drink on the shelves, please — buns, biscuits, cocoa, whatever the classifieds are kind about. — Nell Ashby, keeper of the urn',
        ask: 'Shelve four refreshments.',
        condition: { kind: 'shelve-trade', trade: 'refreshment', count: 4 },
        thanks:
          'Shelves full, urn humming, one gentleman asked for seconds before his train was even announced. — Nell',
        postcard: 'nell-shelves',
        villageChange:
          'The waiting room has become the warmest place in the parish to hear the news.',
      },
      {
        id: 'nell-urn',
        characterId: 'nell',
        title: 'Brenda, working',
        letter:
          'Brenda — the urn — deserves better than stubbornness and a pilot light. Get her properly working and I will do the rest: the tea, the timing, the telling people to sit down before they fall down. — Nell',
        ask: 'Bring back the urn, working.',
        condition: { kind: 'restore', decorId: 'tea-urn' },
        thanks:
          'She sings now. A low note, when she is ready. Half the platform can hear it and comes in out of the weather. — Nell',
        postcard: 'nell-brenda',
        villageChange:
          'Nell has started a second cup for whoever is mending the hedge. The hedge is nearly done.',
      },
      {
        id: 'nell-teas',
        characterId: 'nell',
        title: 'Five cups out',
        letter:
          'Last thing, and then I shall stop writing letters like a woman in a novel. Five refreshments sold — five people sent on their way warmer than they arrived. That is the whole of my religion, more or less. — Nell',
        ask: 'Sell five refreshments while this letter is open.',
        condition: { kind: 'serve-trade', trade: 'refreshment', count: 5 },
        thanks:
          'Five cups, five warmer people. You may put that in the ledger under takings, but we know what it was. — Nell',
        postcard: 'nell-five-cups',
        villageChange:
          'Someone has left a bunch of sweet peas in a jam jar on the waiting-room sill. No note.',
      },
    ],
  },
  {
    characterId: 'priya',
    fromDay: 5,
    afterBeat: 'priya-opens',
    afterLease: 'priya-bakery',
    halfway: 'The queue is forming earlier every morning. Your doing, partly.',
    requests: [
      {
        id: 'priya-shelf',
        characterId: 'priya',
        title: 'A counter that looks open',
        letter:
          'Stationmaster — the ticket hall smells of bread again, which still surprises me at six in the morning. Help me look open: five refreshments on the shelves, so the first train sees a bakery and not a promise. — Priya Bramley',
        ask: 'Shelve five refreshments.',
        condition: { kind: 'shelve-trade', trade: 'refreshment', count: 5 },
        thanks:
          'Full shelves, warm hall, and Agnes pretending she only came in to inspect. She left with a bun. — Priya',
        postcard: 'priya-counter',
        villageChange:
          'The bakery queue now reaches the bench on market mornings, and nobody minds.',
      },
      {
        id: 'priya-queue',
        characterId: 'priya',
        title: 'Five through the till',
        letter:
          'My mother kept a tally of every first week, in pencil, on the back of a flour sack. Five refreshments sold and I will write ours up properly. In ink. Tom says ink is commitment and for once Tom is right. — Priya',
        ask: 'Sell five refreshments while this letter is open.',
        condition: { kind: 'serve-trade', trade: 'refreshment', count: 5 },
        thanks:
          'Written up. My mother would have underlined it twice. Two buns for you tomorrow, whether you asked or not. — Priya',
        postcard: 'priya-tally',
        villageChange:
          'Priya’s honey buns have been mentioned in the parish magazine. Twice. The hedge got one line.',
      },
      {
        id: 'priya-honeybun',
        characterId: 'priya',
        title: 'One put by',
        letter:
          'A small favour, the kind that is not in any lease. Put a honey bun by on the shelf for Agnes. She will say she does not want it, then she will want it at half past three exactly. Shelve one and leave it where she can find it. — Priya',
        ask: 'Shelve a honey bun, put by for Agnes.',
        condition: { kind: 'shelve-item', itemId: 'honey-bun' },
        thanks:
          'Half past three. Exactly. She said it was adequate, which from Agnes is a sonnet. — Priya',
        postcard: 'priya-honeybun',
        villageChange:
          'Agnes and Priya have a standing arrangement now. Neither will describe it. Both keep it.',
      },
    ],
  },
  {
    characterId: 'bert',
    fromDay: 9,
    afterLease: 'bert-bookstall',
    halfway: 'The stall looks like a stall now. I checked twice.',
    requests: [
      {
        id: 'bert-shelves',
        characterId: 'bert',
        title: 'Shelves, filled',
        letter:
          'Dear Stationmaster, I have signed, which my sister says is the bravest thing I have done since the war, and she may be right. Five books or papers on the shelves, please, so the parcel office looks like a bookstall and not a storage decision. — Bert Tull',
        ask: 'Shelve five reading items.',
        condition: { kind: 'shelve-trade', trade: 'reading', count: 5 },
        thanks:
          'Spines out, titles showing. A man stood and read the almanac standing up, the way people do when a place is working. — Bert',
        postcard: 'bert-shelves',
        villageChange:
          'Bert has put a chair by the bookstall for browsers. It is occupied most mornings.',
      },
      {
        id: 'bert-slow-freight',
        characterId: 'bert',
        title: 'My brother’s book',
        letter:
          'There is a book — Slow Freight, by Aubrey Tull. My brother. He drove the branch line and wrote it all down, patient as you like. If a copy crosses your shelves, put it out where people can find it. I should like strangers to read him. — Bert',
        ask: 'Shelve a copy of Slow Freight by Aubrey Tull.',
        condition: { kind: 'shelve-item', itemId: 'slow-freight' },
        thanks:
          'A girl bought it for her grandfather and read the first page aloud on the platform. Aubrey would have pretended not to listen. — Bert',
        postcard: 'bert-slow-freight',
        villageChange:
          'Slow Freight has a waiting list now, kept in pencil on the back of a docket.',
      },
      {
        id: 'bert-readers',
        characterId: 'bert',
        title: 'Five readers',
        letter:
          'Last letter, I promise, though my sister says I make promises like the district makes timetables. Five reading sales. Five people going somewhere with something to read. That is the stall earning its keep, and me earning mine. — Bert',
        ask: 'Sell five reading items while this letter is open.',
        condition: { kind: 'serve-trade', trade: 'reading', count: 5 },
        thanks:
          'Five readers. I have written it in the front of the ledger and underlined it, which is not like me at all. — Bert',
        postcard: 'bert-readers',
        villageChange:
          'The bookstall chair has acquired a cushion. Nobody admits to bringing it.',
      },
    ],
  },
];

export const REQUEST_BY_ID: Record<string, StoryRequest> = Object.fromEntries(
  STORY_CHAINS.flatMap((c) => c.requests.map((r) => [r.id, r]))
);

export const CHAIN_BY_CHARACTER: Record<string, StoryChain> = Object.fromEntries(
  STORY_CHAINS.map((c) => [c.characterId, c])
);
