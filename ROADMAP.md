# The Slow Line — roadmap

Feature tickets for the game, in order. 6 of 6 done.
Tickets are listed as the app's roadmap holds them, with the same ids and
statuses.

| # | id | status | icon | title |
|---|---|---|---|---|
| 1 | a7de245a | done | four seasons tree | Make the year turn: seasons instead of days 1–14 |
| 2 | 9d846e3e | done | striped market stall | Bring the village fete and rail-replacement bus into the diorama |
| 3 | 51c81d29 | done | sealed letter envelope | Give each regular a story chain with requests |
| 4 | 29c18079 | done | shop counter with till | Put Priya and Bert behind their counters |
| 5 | fe4649f6 | done | open book with bookmark | Add the station's lending shelf and returns |
| 6 | a7916936 | done | cottages along a lane | Let the town visibly change as stamps come in |

## 1. Make the year turn: seasons instead of days 1–14 — done

Icon: four seasons tree.

Replace the fixed 14-day slice with a rolling year of 28-day seasons (Spring,
Summer, Autumn, Winter). Each season has its own weather pool (snow in Winter,
drizzle in Spring), its own decor listings, and some restores and stamps only
become possible in the right season. The calendar in the journal should show the
whole year and mark the final day of each season as a fete or holiday. The game
must never end on day 14 any more; it keeps going until the player chooses to
stop.

Shipped: the fourteen-day trial is Spring's opening chapter; the morning
after day 14 is the district's verdict card, then the year rolls on —
28-day seasons, year counter, reflection card each new year. Seasonal
weather pools with proper snow, Summer/Autumn/Winter platform paintings
blended by the restore fraction, seasonal grades and birdsong indoors
and in the yard. The fête closes every season (Spring, Midsummer,
Harvest, Winter Fair) and the bus comes once a season, both announced
a day ahead; small events roll by day of season. Five seasonal decor
pieces listed only in their season and taken down when it ends, four
grand restores (250–400) as year-scale goals, rent rising a coin a
season at the district's review — econ-sim over 112 days keeps the
purse meaningful with no spiral. Four seasonal stamps, Agnes season
beats the first year round, journal calendar showing the whole year
with fête/bus days marked and today ringed. Save schema v6 migrates
v5 runs: mid-trial saves continue, finished saves roll on from their
verdict card.

## 2. Bring the village fete and rail-replacement bus into the diorama — done

Icon: striped market stall.

Make the events visible, not just numbers. On a fete day, add a row of striped
stalls, bunting and a brass band stand to the zone scenery, and on a
rail-replacement bus day park a red bus at the halt. Event props should fade in
when the day starts and be gone the next morning. Each event should also change
which passengers come and what they wear.

Shipped: both events are guaranteed once per run on seeded days (fête day 6–7,
bus day 10–11), announced in the Notice a day ahead. Fête day repaints the
platform with stalls/bunting/band chairs, dresses the other zones in bunting,
brings 1.45× crowds leaning souvenir/refreshment in rosettes, with brass-band
chords and chatter. Bus day replaces one arrival with a painted red bus
(diesel rumble and door hiss, red pip in the train row); its passengers are
fewer, lean comfort/reading, and ask for help more readily. Agnes greets both
days; the fête earns a stamp and both leave postcards.

## 3. Give each regular a story chain with requests — done

Icon: sealed letter envelope.

Each of Agnes, Tom and Nell (and later Priya and Bert) gets a short chain of two
or three story beats that only move forward when you do what they ask: stock a
particular trade for a day, restore a named piece of the station, or save a
specific item for them. Their requests appear as letters in the journal, mark
themselves done when satisfied, and each completed request gives a postcard and a
small change to the village. A regular who is half-way through a chain should
mention it in their greeting.

Shipped: all five regulars (Agnes, Tom, Nell, and Priya and Bert once their
leases are signed) write letters in the journal, one open request at a time —
shelve a trade, sell a trade, restore a named piece, or put a particular item
by (a honey bun for Agnes; Bert's brother's Slow Freight). Progress counts
only while the letter is open; finishing earns a postcard and a small change
in the village, recorded in the journal and on the village board. Unread
letters badge the journal tab. Bert also got his introduction beat on the
morning of day 8, when his bookstall lease unlocks. Save schema v2 migrates
v1 runs forward.

## 4. Put Priya and Bert behind their counters — done

Icon: shop counter with till.

Once a shop is leased, its keeper appears in that zone's diorama, behind the
counter, with their own greeting bubble and a daily order (for example three
Refreshment sales or two Reading sales to the right passenger). Serving the order
earns a small bonus and a line of dialogue; missing it costs nothing. The keeper
should be drawn in the same paper-cut style with a distinguishing silhouette,
and the zone art should change to show the shop open.

Shipped: painted keeper sprites clipped at the counter line (Priya behind
the waiting-room counter with her tray, Bert at the bookstall), greeting
bubble on zone entry and tap-for-a-line, a daily order per leased keeper
(sell 3–5 of a trade, mostly their own; bonus one coin per sale asked
for; missing it costs nothing and earns a kind line next morning), order
chip in the zone HUD, orders pinned in the journal letters tab and
printed in the morning Notice, shop-open glow strengthened. Econ-sim:
smart final median 123 → 144, inside targets.

## 5. Add the station's lending shelf and returns — done

Icon: open book with bookmark.

Add a lending shelf stock item that parts with a book for a day instead of
selling it: a passenger who wants Reading takes it as a loan, it leaves the
shelf, and a few days later it comes back with a chance of a bookmark or a note
inside. The lending shelf shows in the station panel with what is out on loan
and how long until it returns.

Shipped: the lending shelf is a workshop restore (24 coins, +2% reading,
offered in the classifieds on day 4 so every stationmaster meets it)
holding three loan copies of its own — The Quiet Hills, Night on the
Slow Line, Wildflowers of Hollybush. A Reading enquiry can be answered
by lending the best-fitting copy instead of selling (free, judged
kindly, glimmers like a recommendation), and a disappointed reader
sometimes borrows instead of leaving empty-handed, one such loan a
day. Books come back in two or three mornings, always, sometimes with
a note, a bookmark, or a coin or two tucked inside; the first return
earns a postcard. The station panel lists what is in, what is out, with
whom, and when it is back; the journal gains a Lending notes tab; the
Notice prints returns; the shelf itself hangs over the waiting-room
bench with a gap for every book out. Save schema v5 migrates v4 runs.

## 6. Let the town visibly change as stamps come in — done

Icon: cottages along a lane.

Make the village around the halt redraw itself as the station revives: fixed
weeds, mended fences, a painted bench and lit windows along the lane, and new
flowers behind the hedge. Each station stamp should unlock one change that stays
for the rest of the save. The lane and village backdrop should be drawn as
separate cut-paper layers behind the station, and the before-and-after should be
clear on the morning after a stamp is earned.

Shipped: the platform painting crossfades worn → restored (by restores)
→ village-revived (by stamps), one visible step per stamp earned in play
— lit windows, mended fences, gardens behind the hedge, chimneys
smoking. Each stamp maps to a named village change; the morning after
it is earned, the Notice prints an "Overnight in the village" line
naming what changed, and opening the station reveals it in the journal
and on the village board alongside the request-chain changes. The
waiting room and goods yard get a warm echo as the lane lights up; the
fête painting still wins on fête day; the title screen shows the fully
revived village. The Under Cover stamp, previously unearnable, is now
awarded when the visible restores come back. Save schema v3 migrates
older runs with their stamps already revealed.
