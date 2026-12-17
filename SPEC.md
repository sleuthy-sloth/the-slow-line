# The Slow Line — design record

A browser game and PWA in the idiom of *Tiny Bookshop*, about a shut-down rural
railway station. You are the new stationmaster at **Hollybush Station**: you clear the
platform, get the waiting room open, lease the goods yard, and put two shut shops
back to work. Fourteen days is the slice.

## The shape of the game

Each morning you read **The Hollybush Notice** (weather, the week's events, the
village news, today's classified listings), stock and shelve what you can, and
choose one of the parts of the station you have open. You trade there until the
last train's passengers have gone through, close up, and read the evening ledger.

- **Days are gated by trains, not a clock.** Each zone has a train count; each
  train brings 2–4 people (up to 6 in an event, +1 with the signal restored).
- **A passenger** browses twice over, against their trade's *sell chance*. If they
  find something, they buy it and look again. They will make up to four purchases
  (five with Marmalade the cat).
- If they find nothing, they sometimes raise an **enquiry**: a cloud bubble saying
  what they want in their own words. Tapping it opens the recommendation sheet.
- **Recommendations** are judged on tags and on trade. All wants met, same trade:
  *"Just the ticket."* — +12% to that trade's chance for the rest of the day.
  Some wants met: *"That'll do nicely."* — +5%. Nothing met: a shrug, and no
  penalty, ever.

## The four trades

| Ribbon | Trade | What it is |
|---|---|---|
| purple | Reading | papers, magazines, paperbacks, a lending shelf |
| green | Refreshment | tea from the urn, buns, sweets, lemonade |
| terracotta | Comfort | a warm bench, a blanket, out of the wind, the stove lit |
| blue | Souvenir | postcards, enamel badges, walking maps, local honey |

A passenger's coat is always the colour of their trade.

## Numbers (starting values, to tune)

- Sell chance: `clamp(0.10 + 0.09 × stocked, 0.05, 0.78)`, the stock component
  multiplied by the zone's affinity for that trade, plus decor and shop bonuses,
  times the weather modifier, plus event, weather and inspiration glimmer.
- A disappointed passenger raises an enquiry 45% of the time.
- 18% of arrivals are a named regular, once you have met them.
- Purse starts at 40. Stock costs 1–5 and sells at 3–8. Decor costs 8–40, with
  upkeep 0–2 a day. Zone fees 0 / 2 / 3. Shop leases 100 and 160, rent 6 and 8 a
  day, with a 10–15% stock discount while leased.

## The stations three parts

- **Hollybush Station — Platform** (day 1, free): 4 trains, 2–3 a train.
- **The Waiting Room** (unlocked by Agnes, day 1): 3 trains, 2–3 a train, fee 2;
  favours comfort.
- **The Goods Yard** (unlocked by Tom after your first stamp stamp): 4 trains,
  3–4 a train, fee 3; favours souvenir, crowds refreshment.

## The restores (decor)

Eleven pieces, each of which visibly changes the diorama: bench, hanging baskets,
station clock (works or crossed out), the stove lit, repainted nameboard, village
notice board, bunting, restored signal, Marmalade the cat, the working urn,
the lending shelf. Each
has an effect line and most cost a little upkeep.

## The cast

- **Agnes Pellow**, stationmaster emeritus — hands over the spare key (waiting room).
- **Tom Kerrigan**, goods hand — opens the goods yard for stamps.
- **Nell Ashby**, keeper of the urn — the refreshment trade and Priya's bakery.
- **Priya Bramley** and **Bert Tull** — the two shop leases.

## The two shop leases

- **Priya's Bakery** in the old ticket hall (day 3): +10% refreshment, 15% off stock.
- **Bert's Bookstall** in the parcel office (day 8): +12% reading, 10% off stock.

## Stamps and postcards

Seven **station stamps** (platform plates) for the first train, the waiting room,
the goods yard, the first shop, the fête, the last train; **postcards** for the
characters you get to know and the requests you finish for them. The journal
holds them all.

Each stamp earned in play also changes the village itself, visibly: the
platform painting crossfades worn → restored (by restores) → village-revived
(by stamps), one step per stamp — a lamp lit in the Hart cottage, curtains
washed along the lane, the fence mended, flowers behind the hedge, chimneys
smoking by six, fête bunting left up. The morning after a stamp, the Notice
prints an "Overnight in the village" line naming the change, and it is
recorded in the journal and on the village board. The waiting room and goods
yard warm as the lane lights up. The last train's line belongs to the ending:
every window on the lane lit.

## Letters from the regulars

Each regular — Agnes, Tom, Nell, and Priya and Bert once their leases are
signed — writes letters in the journal, one open request at a time, three
apiece: shelve a trade, sell a trade, restore a named piece of the station,
or put a particular item by for them. Progress counts only while the letter
is open. Finishing one earns a postcard and a small change somewhere in the
village (knitting on the bench, sweet peas on the sill, a waiting list for
*Slow Freight*), recorded in the journal and on the village board. No coins
change hands. Half-way through a chain, a regular mentions it when you meet
them. Bert introduces himself on the morning of day 8, when his bookstall
lease unlocks, having walked past the parcel office for a week working up
to it.

## Keepers behind their counters

Once a lease is signed, the keeper lives in their zone's painting: Priya
behind the waiting-room counter with a tray of honey buns, Bert at the
bookstall with a stack of books, each clipped at the counter line so the
painted counter occludes them. They greet you when you come in; tapping
them cycles lines, including the day's order. Each leased keeper sets
one **daily order** each morning — sell 3–5 of a trade (mostly their
own, scaled to the stage of the run) anywhere in the station before
close. Serving it pays a coin per sale asked for from the keeper's tin,
with the shop bell and a line of thanks; missing it costs nothing, no
streaks, and the keeper has a kind word about it in the next morning's
Notice. The order shows as a chip in the zone, pinned above the journal
letters, and in the Notice. The shop-open glow deepens: bun-display
warmth on Priya's counter, Bert's lamp lit over the shelves.

## The lending shelf

A workshop restore (24 coins, offered in the classifieds on day 4):
three books that belong to the station — *The Quiet Hills*, *Night on
the Slow Line*, *Wildflowers of Hollybush* — lent free and always back
in two or three mornings. A Reading enquiry can be answered by lending
the best-fitting copy instead of selling; it glimmers like a
recommendation and the passenger may still buy something besides. A
disappointed reader sometimes borrows instead of leaving empty-handed,
one such loan a day, so the shelf never clears itself. Loans are not
sales: no coins, no order progress, no penalty anywhere. What comes
back inside the book is the point — a note in a stranger's hand, a
bookmark left behind, occasionally a coin or two for the tin — kept in
the journal's Lending notes tab, with the first return earning a
postcard. The station panel shows what is in, what is out, with whom,
and when it is back; the Notice prints returns; the shelf hangs over
the waiting-room bench with a gap for every book out.

## The end

After the last train on day 14, the ending card shows your purse, stamps,
postcards and everyone you met.

## Art

Everything is drawn in code as layered cut-paper SVG on a fixed 1600 × 900 stage,
letterboxed in deep navy (`src/styles.css`) and scaled uniformly. Paper grain,
soft shadows and a slight edge wobble come from a single filter set in
`src/art/defs.tsx`. The UI chrome (coins, ribbon column, scrapbook tabs, bubbles)
is HTML over the same 16:9 frame so the words stay legible on a phone.

## Events in the diorama

Two events are guaranteed in every run and visible in the scene itself. The
**village fête** lands on day 6 or 7 (seeded, announced in the Notice the day
before): the platform is repainted with stalls, bunting and the brass band's
chairs, the other zones get bunting, crowds run 1.45× and lean souvenir and
refreshment, and passengers wear rosettes. The **rail-replacement bus** lands
on day 10 or 11: one arrival that day is a red bus instead of a train — fewer
passengers, leaning comfort and reading, readier to ask for help — with a red
pip in the train row so the day reads honestly. Smaller events (school trip,
parish council) still roll on their days.

## Not in this slice (next)

See `ROADMAP.md` for the ticket that comes next: a full year of seasons.
