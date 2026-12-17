import { useEffect, useState } from 'react';
import type { Action, GameState } from '../sim/reducer';
import type { Save } from '../sim/types';
import { unreadLetters } from '../sim/requests';
import { KEEPERS } from '../sim/content/keepers';
import { missedYesterday, orderFor, orderLabel } from '../sim/orders';
import { dueLabel, hasLendingShelf, loansOut } from '../sim/lending';
import { calendarFor, dayLabel, SEASON_META } from '../sim/calendar';
import { ZONES } from '../sim/content/zones';
import { STAMPS, STAMP_BY_ID, pendingVillageNews } from '../sim/content/stamps';
import { POSTCARDS } from '../sim/content/postcards';
import { CHARACTERS } from '../sim/content/characters';
import { STOCK, STOCK_BY_ID } from '../sim/content/stock';
import { EVENT_BY_ID, guaranteedEventForDay } from '../sim/content/events';
import { createDay } from '../sim/day';
import { WEATHER } from '../sim/content/weather';
import { SHOPS } from '../sim/content/shops';
import { DECOR } from '../sim/content/decor';
import { dayRng, pickN } from '../sim/rng';
import { Stage } from '../art/Stage';
import { ArtDefs, PaperOverlay } from '../art/defs';
import { SpriteFigure } from '../art/Crowd';
import { TitleBackdrop } from '../art/PaintedScene';
import { Tag } from './Bubble';
import { resetTutorial, skipTutorial } from './Tutorial';
import { PortraitMedallion, StampPlate, Postcard } from './icons';

/* ------------------------------------------------------------------ Title */

export function TitleScreen({
  send,
  save,
  hasSave,
  onSettings,
}: {
  send: (a: Action) => void;
  save: Save;
  hasSave: boolean;
  onSettings: () => void;
}) {
  const [panel, setPanel] = useState<'none' | 'howto' | 'confirm-new' | 'confirm-replay'>('none');

  useEffect(() => {
    if (panel === 'none') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPanel('none');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [panel]);

  const newGame = () => send({ type: 'NEW_GAME', seed: Date.now() });
  const replayTutorial = () => {
    resetTutorial();
    newGame();
  };

  return (
    <div className="screen titlescreen">
      <div className="frame">
        <Stage>
          <ArtDefs />
          <TitleBackdrop />
          <SpriteFigure x={655} y={850} height={198} trade="souvenir" seed={1} facing={1} />
          <SpriteFigure x={1330} y={852} height={204} trade="reading" seed={0} facing={-1} />
          <PaperOverlay width={1600} height={900} />
        </Stage>

        <div className="title-copy">
          <div className="title-kicker">A quiet game about a shut-down station</div>
          <h1 className="title-text">The Slow Line</h1>
          <p className="title-sub">
            One platform. One stove to light. Take the spare key from Agnes and see what a
            village does when its station comes back.
          </p>

          {panel === 'none' && (
            <>
              <div className="title-actions">
                {hasSave && (
                  <button className="btn btn-green btn-big" onClick={() => send({ type: 'CONTINUE' })}>
                    Continue
                    <span className="title-continue-note">
                      {dayLabel(save.day)} · {save.purse} in the tin
                      {save.stamps.length > 0
                        ? ` · ${save.stamps.length} stamp${save.stamps.length === 1 ? '' : 's'}`
                        : ''}
                    </span>
                  </button>
                )}
                <button
                  className={`btn ${hasSave ? 'btn-paper' : 'btn-brass'} btn-big`}
                  onClick={() => (hasSave ? setPanel('confirm-new') : newGame())}
                >
                  {hasSave ? 'New game' : 'Take the keys'}
                </button>
                <div className="title-menu-row">
                  <button className="btn btn-paper" onClick={() => setPanel('howto')}>
                    How to play
                  </button>
                  <button className="btn btn-paper" onClick={onSettings}>
                    Settings
                  </button>
                </div>
              </div>
              <div className="title-note">
                Fourteen days to prove it. Then the year turns. Plays offline; your
                station is saved on this device.
              </div>
              {!hasSave && (
                <button
                  className="title-skip"
                  onClick={() => {
                    skipTutorial();
                    newGame();
                  }}
                >
                  I know the ropes — straight to the platform
                </button>
              )}
            </>
          )}

          {panel === 'confirm-new' && (
            <div className="title-panel" role="dialog" aria-label="Start a new game">
              <p>
                Start again from the trial? Your saved station — {dayLabel(save.day).toLowerCase()},
                {' '}{save.purse} in the tin — will be replaced. There is no undo.
              </p>
              <div className="title-menu-row">
                <button className="btn btn-green" onClick={() => setPanel('none')}>
                  Keep my station
                </button>
                <button className="btn btn-brass" onClick={newGame}>
                  Start again
                </button>
              </div>
            </div>
          )}

          {panel === 'howto' && (
            <div className="title-panel title-howto" role="dialog" aria-label="How to play">
              <div className="howto-scroll">
              <p>
                <b>The shape of a day.</b> Read the Hollybush Notice, buy stock from the
                classifieds, and shelve it — bought stock sits in the cupboard until you
                put it out, and a cupboard sells nothing. Then pick one part of the station
                to open.
              </p>
              <p>
                <b>Trains are yours to call.</b> When the platform is empty, tap the brass
                button to bring the next one in. Their passengers want what their coat
                colour says: purple reading, green refreshment, terracotta comfort, blue
                souvenirs.
              </p>
              <p>
                <b>Kindness is the whole business.</b> Tap a passenger to let them browse. If
                they find nothing, they may ask for something in particular — tap the tall
                bubble, and the shelf tells you how well each thing answers them before you
                offer it. There are no wrong answers, only better ones, and nobody leaves
                cross.
              </p>
              <p>
                <b>Fourteen days</b> to prove the station deserves its trains. Then the year
                turns — seasons, fêtes, leases, letters, and a village that notices. Agnes
                teaches the first day, if you let her.
              </p>
              </div>
              <div className="title-menu-row">
                <button className="btn btn-green" onClick={() => setPanel('none')}>
                  Back
                </button>
                <button
                  className="btn btn-paper"
                  onClick={() => (hasSave ? setPanel('confirm-replay') : replayTutorial())}
                >
                  Replay the tutorial
                </button>
              </div>
            </div>
          )}

          {panel === 'confirm-replay' && (
            <div className="title-panel" role="dialog" aria-label="Replay the tutorial">
              <p>
                Replaying the tutorial starts a new game from Agnes's first morning and
                replaces your saved station. There is no undo.
              </p>
              <div className="title-menu-row">
                <button className="btn btn-green" onClick={() => setPanel('howto')}>
                  Not yet
                </button>
                <button className="btn btn-brass" onClick={replayTutorial}>
                  Replay from day one
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Morning */

export interface Classified {
  itemId: string;
  qty: number;
  price: number;
  discounted: boolean;
}

/** Today's classified listings: boxes of stock at the day's prices. */
export function listingsForDay(seed: number, day: number): Classified[] {
  const rng = dayRng(seed, day * 131 + 7);
  const picks = pickN(rng, STOCK, 5);
  return picks.map((item, i) => {
    const qty = i === 0 ? 4 : 3;
    const discounted = i < 2;
    const price = Math.max(1, Math.round(item.buy * qty * (discounted ? 0.85 : 1)));
    return { itemId: item.id, qty, price, discounted };
  });
}

export function decorListingForDay(seed: number, day: number, owned: string[]) {
  // The lending shelf is offered in the classifieds on day 4, so every
  // stationmaster meets the idea while there is still time for the
  // books to come back with notes in them (roadmap #5).
  if (day === 4 && !owned.includes('lending-shelf')) {
    return DECOR.find((d) => d.id === 'lending-shelf') ?? null;
  }
  const rng = dayRng(seed, day * 97 + 3);
  const cal = calendarFor(day);
  // Seasonal pieces are listed only in their season (roadmap #1),
  // and the season's own piece is pushed early so nobody misses it.
  const seasonal = DECOR.filter(
    (d) => d.season === cal.season && !owned.includes(d.id)
  );
  if (seasonal.length > 0 && cal.dayOfSeason <= 7) return seasonal[0];
  const pool = DECOR.filter(
    (d) => !owned.includes(d.id) && (!d.season || d.season === cal.season)
  );
  if (pool.length === 0) return null;
  if (day % 3 === 0) return null;
  return pickN(rng, pool, 1)[0];
}

export function MorningScreen({ state, send }: { state: GameState; send: (a: Action) => void }) {
  const save = state.save;
  const day = save.day;
  // Preview today's day exactly as START will create it (same seed/day
  // derivation), so the Notice can print the real weather and event
  // before the player chooses where to open.
  const preview = createDay({ ...save, saves: null }, day, 'platform');
  const weather = WEATHER[preview.weather];
  const tomorrow = WEATHER[preview.tomorrowWeather];
  const event = preview.eventId ? EVENT_BY_ID[preview.eventId] : null;
  // Guaranteed events are announced a day ahead, in-world, so the player
  // can stock for the fête crowd or the bus passengers.
  const tomorrowEventId = guaranteedEventForDay(save.seed, day + 1);
  const tomorrowEvent = tomorrowEventId ? EVENT_BY_ID[tomorrowEventId] : null;
  const listings = listingsForDay(save.seed, day);
  const decorOffer = decorListingForDay(save.seed, day, save.decor);
  const pendingShop = SHOPS.find(
    (s) => save.shops[s.id] !== undefined && !save.shops[s.id] && day >= s.unlockDay
  );
  // The lease the player can afford to sign today, if any: worth saying
  // now rather than making them open the sheet to find out.
  const affordLease = pendingShop !== undefined && save.purse >= pendingShop.lease;

  return (
    <div className="screen morningscreen">
      <div className="newspaper">
        <div className="masthead">
          <div className="masthead-side">
            <span>No. {day}</span>
            <span>{weather.label}</span>
          </div>
          <h2 className="masthead-title">The Hollybush Notice</h2>
          <div className="masthead-side right">
            <span>{dayLabel(day)}</span>
            <span>{save.purse} in the tin</span>
          </div>
        </div>
        <div className="masthead-rule" />

        <div className="np-cols">
          <article className="np-col np-weather">
            <Tag tone="blue">Weather</Tag>
            <p>
              <b>Today:</b> {weather.label.toLowerCase()}. {weather.note}
            </p>
            <p>
              <b>Tomorrow:</b> {tomorrow.label.toLowerCase()}.
            </p>
          </article>

          <article className="np-col np-news">
            <Tag tone="gold">The Week In Hollybush</Tag>
            {calendarFor(day).isSeasonStart && (
              <p className="np-village-news">
                <b>{SEASON_META[calendarFor(day).season].label}:</b>{' '}
                {SEASON_META[calendarFor(day).season].arrivalLine}
              </p>
            )}
            {event ? (
              <>
                <h4>
                  {event.id === 'village-fete' && calendarFor(day).isSeasonFinale
                    ? SEASON_META[calendarFor(day).season].feteName
                    : event.name}
                </h4>
                <p>{event.blurb}</p>
              </>
            ) : (
              <p>
                A quiet day on the parish. Nothing in the diary; the hedge remains
                unaddressed.
              </p>
            )}
            {tomorrowEvent && (
              <p className="np-small">
                <b>Tomorrow:</b>{' '}
                {tomorrowEvent.id === 'village-fete'
                  ? `${SEASON_META[calendarFor(day + 1).season].feteName.toLowerCase()} comes to the station — stalls, bunting and the brass band. Stock souvenirs and something sweet.`
                  : 'engineering work past the viaduct; one train will be a red bus instead. Its passengers will want comfort and reading.'}
              </p>
            )}
            {missedYesterday(save, day).map(({ keeper, line }) => (
              <p key={keeper.shopId} className="np-small">
                <b>{keeper.characterId === 'priya' ? 'Priya' : 'Bert'}:</b> “{line}”
              </p>
            ))}
            {KEEPERS.filter((k) => save.shops[k.shopId]).map((k) => {
              const order = orderFor(save, k.shopId, day);
              if (!order) return null;
              return (
                <p key={k.shopId} className="np-small">
                  <b>{k.characterId === 'priya' ? 'Priya' : 'Bert'}’s order:</b>{' '}
                  {orderLabel(order)}
                </p>
              );
            })}
            {save.loanNotes
              .filter((n) => n.day === day)
              .map((n) => (
                <p key={n.id} className="np-village-news">
                  <b>Back on the lending shelf:</b> {STOCK_BY_ID[n.bookId]?.name ?? 'A book'},
                  brought back by {n.borrower}.{' '}
                  {n.kind === 'bookmark'
                    ? 'Something was left in it as a bookmark — it is in the journal.'
                    : 'There is a note inside — it is in the journal.'}
                  {n.coins > 0 ? ` ${n.coins} coin${n.coins === 1 ? '' : 's'} tucked in for the tin.` : ''}
                </p>
              ))}
            {pendingVillageNews(save).map((stamp) => (
              <p key={stamp.id} className="np-village-news">
                <b>Overnight in the village:</b> {stamp.villageLine}
              </p>
            ))}
            <p className="np-small">
              {CHARACTERS.filter((c) => save.met.includes(c.id))
                .map((c) => c.name.split(' ')[0])
                .join(' · ') || 'You have not been introduced to anybody yet.'}
            </p>
          </article>

          <article className="np-col np-stamps">
            <Tag tone="gold">Stamps</Tag>
            <div className="stamp-row">
              {STAMPS.map((s) => (
                <span
                  key={s.id}
                  className={`stamp-mini ${save.stamps.includes(s.id) ? 'on' : ''}`}
                >
                  {s.name}
                </span>
              ))}
            </div>
            <p className="np-small">
              {save.postcards.length} postcard{save.postcards.length === 1 ? '' : 's'} in the
              journal.
            </p>
            <button
              className="btn btn-paper"
              onClick={() => send({ type: 'OVERLAY', overlay: 'book' })}
            >
              Open the journal{unreadLetters(save) > 0 ? ` — ${unreadLetters(save)} letter${unreadLetters(save) === 1 ? '' : 's'} waiting` : ''}
            </button>
          </article>
        </div>

        <div className="masthead-rule" />

        <div className="classifieds">
          <h3 className="classifieds-title">Classifieds</h3>
          <div className="listing-row">
            {listings.map((l) => {
              const item = STOCK_BY_ID[l.itemId];
              return (
                <div className="listing" key={l.itemId}>
                  <div
                    className="listing-head"
                    style={{ background: `var(--trade-${item.trade})` }}
                  >
                    {item.trade}
                  </div>
                  <div className="listing-body">
                    <div className="listing-name">{item.name}</div>
                    <p className="listing-pitch">{item.pitch}</p>
                    <div className="listing-meta">
                      {item.maker} · {item.year}
                    </div>
                    <div className="listing-buy">
                      <span className="listing-qty">{l.qty} for</span>
                      <span className="listing-price">{l.price}</span>
                      <button
                        className="btn btn-brass btn-sm"
                        disabled={save.purse < l.price}
                        onClick={() =>
                          send({
                            type: 'BUY_BOX',
                            itemId: l.itemId,
                            qty: l.qty,
                            price: l.price,
                          })
                        }
                      >
                        Buy
                      </button>
                    </div>
                    {l.discounted && <span className="listing-tag">This week only</span>}
                  </div>
                </div>
              );
            })}
          </div>

          {decorOffer && (
            <div className="listing listing-decor">
              <div className="listing-head" style={{ background: 'var(--station-green)' }}>
                For the station
              </div>
              <div className="listing-body">
                <div className="listing-name">{decorOffer.name}</div>
                <p className="listing-pitch">{decorOffer.blurb}</p>
                <div className="listing-meta">{decorOffer.effect}</div>
                <div className="listing-buy">
                  <span className="listing-price">{decorOffer.cost}</span>
                  <button
                    className="btn btn-brass btn-sm"
                    disabled={save.purse < decorOffer.cost}
                    onClick={() => send({ type: 'BUY_DECOR', decorId: decorOffer.id })}
                  >
                    Buy
                  </button>
                </div>
              </div>
            </div>
          )}

          <button
            className="btn btn-paper"
            onClick={() => send({ type: 'OVERLAY', overlay: 'workshop' })}
          >
            The workshop (decor still to restore)
          </button>
        </div>
      </div>

      <div className="open-panel">
        <Tag tone="blue">Where will you open?</Tag>
        <p className="open-lead">
          One part of the station a day. Each draws its own crowd — and a fee, if it has one,
          out of the tin at closing.
        </p>
        {ZONES.filter((z) => save.zones.includes(z.id)).map((z) => (
          <button
            key={z.id}
            className={`zone-open${save.lastZone === z.id ? ' zone-open-last' : ''}`}
            onClick={() => send({ type: 'START', zone: z.id })}
          >
            <div className="zone-open-head">
              <span className="zone-open-name">{z.name}</span>
              <span className="zone-open-fee">{z.fee > 0 ? `Fee ${z.fee}` : 'No fee'}</span>
            </div>
            <p className="zone-open-blurb">{z.blurb}</p>
            <div className="zone-open-foot">
              <span>
                {z.trains} trains today
                {preview.eventId === 'rail-replacement' ? ' (one of them a bus)' : ''}
                {preview.eventId === 'village-fete' && z.id === 'platform'
                  ? ' — fête stalls on the platform'
                  : ''}
              </span>
              <span>
                {z.crowding[0]}–{z.crowding[1]} people a train
              </span>
            </div>
            {save.lastZone === z.id && (
              <div className="zone-open-last">You opened here last</div>
            )}
          </button>
        ))}
        {pendingShop && (
          <button
            className={`btn ${affordLease ? 'btn-brass' : 'btn-paper'}`}
            onClick={() => send({ type: 'OVERLAY', overlay: 'lease' })}
          >
            {pendingShop.keeper} would take the {pendingShop.id === 'priya-bakery' ? 'old ticket hall' : 'parcel office'}
            {affordLease ? ` — sign the lease for ${pendingShop.lease}` : ` — ${pendingShop.lease} to lease`}
          </button>
        )}
        <div className="open-foot">
          <span>Events now and then, and the district watching.</span>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Evening */

export function EveningScreen({ state, send }: { state: GameState; send: (a: Action) => void }) {
  const summary = state.summary;
  if (!summary) return null;
  const save = state.save;
  const day = save.saves;

  return (
    <div className="screen eveningscreen">
      <div className="ledger">
        <div className="ledger-head">
          <span className="ledger-kicker">The day is done</span>
          <h2 className="ledger-day">{dayLabel(summary.day)}</h2>
          {day?.eventId === 'village-fete' && (
            <p className="ledger-event">
              {SEASON_META[calendarFor(summary.day).season].feteName}. The stalls are
              packed away, the bunting is down, and the band has gone home humming.
            </p>
          )}
          {hasLendingShelf(save) && loansOut(save).length > 0 && (
            <p className="ledger-event">
              Out on loan: {loansOut(save)
                .map((l) => `${STOCK_BY_ID[l.bookId]?.name ?? 'a book'} (${dueLabel(l, summary.day)})`)
                .join(', ')}.
            </p>
          )}
          {day?.eventId === 'rail-replacement' && (
            <p className="ledger-event">
              The bus came and went, and the line is the line again tomorrow.
            </p>
          )}
        </div>

        <div className="ledger-rows">
          {day?.takings.map((t) => (
            <div className="ledger-row ledger-sub" key={t.trade}>
              <span>
                {t.trade} × {t.count}
              </span>
              <span>+{t.amount}</span>
            </div>
          ))}
          <div className="ledger-row ledger-total">
            <span>Takings</span>
            <span>+{summary.takings}</span>
          </div>
          <div className="ledger-rule" />
          {/* Only the costs that actually happened: three lines of
              "−0" every evening taught the player nothing. */}
          {summary.upkeep > 0 && (
            <div className="ledger-row">
              <span>Station upkeep</span>
              <span>−{summary.upkeep}</span>
            </div>
          )}
          {summary.rent > 0 && (
            <div className="ledger-row">
              <span>Shop rent</span>
              <span>−{summary.rent}</span>
            </div>
          )}
          {summary.fee > 0 && (
            <div className="ledger-row">
              <span>Fee for opening here</span>
              <span>−{summary.fee}</span>
            </div>
          )}
          {summary.upkeep + summary.rent + summary.fee === 0 && (
            <div className="ledger-row ledger-sub">
              <span>No costs today</span>
              <span>−0</span>
            </div>
          )}
          <div className="ledger-rule" />
          <div className={`ledger-row ledger-net ${summary.net >= 0 ? 'good' : 'bad'}`}>
            <span>For the day</span>
            <span>
              {summary.net >= 0 ? '+' : ''}
              {summary.net}
            </span>
          </div>
          <div className="ledger-row ledger-purse">
            <span>In the tin</span>
            <span>{save.purse}</span>
          </div>
        </div>

        <div className="ledger-stats">
          <div>
            <b>{summary.served}</b>
            <span>Bought something</span>
          </div>
          <div>
            <b>{summary.perfects}</b>
            <span>“Just the ticket”</span>
          </div>
          <div>
            <b>{summary.enquiries}</b>
            <span>Asked for help</span>
          </div>
        </div>

        <div className="ledger-actions">
          <button className="btn btn-green btn-big" onClick={() => send({ type: 'NEXT_DAY' })}>
            Tomorrow morning
          </button>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- Finale */

export function FinaleScreen({
  state,
  send,
  restart,
}: {
  state: GameState;
  send: (a: Action) => void;
  restart: () => void;
}) {
  const save = state.save;
  const earned = STAMPS.filter((s) => save.stamps.includes(s.id));
  const met = CHARACTERS.filter((c) => save.met.includes(c.id));
  const yearCard = save.endingKind === 'year';
  const cal = calendarFor(save.day);

  return (
    <div className="screen finalescreen">
      <div className="finale-card">
        <div className="finale-kicker">
          {yearCard ? 'The year has turned' : 'The district has written back'}
        </div>
        <h2 className="finale-title">
          {yearCard
            ? `Year ${cal.year - 1} at Hollybush`
            : 'Hollybush Station is open again'}
        </h2>
        <p className="finale-lead">
          {yearCard
            ? `A full year of trains — spring trial, summer lingering, harvest, and the winter fair. ${save.purse} in the tin, ${earned.length} station stamps and ${met.length} ${met.length === 1 ? 'neighbour' : 'neighbours'} who know your name. Spring is at the door again.`
            : `Fourteen days of trains, and the verdict is in: the trains stay. ${save.purse} in the tin, ${earned.length} station stamps and ${met.length} ${met.length === 1 ? 'neighbour' : 'neighbours'} who know your name. The rest of Spring is yours, and then Summer.`}
        </p>

        <div className="finale-section">
          <div className="finale-h">The station stamps</div>
          <div className="finale-stamps">
            {STAMPS.map((s) => (
              <div
                key={s.id}
                className={`finale-stamp ${save.stamps.includes(s.id) ? 'on' : ''}`}
              >
                <StampPlate name={s.station} size={48} />
                <span>{s.name}</span>
              </div>
            ))}
          </div>
        </div>

        {save.stamps.includes('last-train') && (
          <p className="finale-lead">{STAMP_BY_ID['last-train'].villageLine}</p>
        )}

        <div className="finale-section">
          <div className="finale-h">Postcards kept</div>
          <div className="finale-postcards">
            {POSTCARDS.map((p) => (
              <div
                key={p.id}
                className={`finale-postcard ${save.postcards.includes(p.id) ? 'on' : ''}`}
              >
                <Postcard tint={p.tint} from={p.from} place={p.place} size={104} />
              </div>
            ))}
          </div>
        </div>

        {save.loansMade > 0 && (
          <p className="finale-lead">
            The lending shelf lent {save.loansMade} book{save.loansMade === 1 ? '' : 's'} and
            got {save.loanNotes.length} note{save.loanNotes.length === 1 ? '' : 's'} and
            bookmark{save.loanNotes.length === 1 ? '' : 's'} back inside them.
            {loansOut(save).length > 0
              ? ' The rest will find their way home; the village knows where the shelf is.'
              : ' Every book home.'}
          </p>
        )}

        <div className="finale-section">
          <div className="finale-h">Who you know</div>
          <div className="finale-people">
            {CHARACTERS.map((c) => (
              <div
                key={c.id}
                className={`finale-person ${save.met.includes(c.id) ? 'on' : ''}`}
              >
                <PortraitMedallion characterId={save.met.includes(c.id) ? c.id : undefined} colors={c.colors} silhouette={c.silhouette} size={62} />
                <span>{save.met.includes(c.id) ? c.name : 'Not yet met'}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="finale-actions">
          <button
            className="btn btn-green btn-big"
            onClick={() => send({ type: 'CONTINUE_YEAR' })}
          >
            {yearCard ? 'Into another spring' : 'Carry on — the year turns'}
          </button>
          <button className="btn btn-brass btn-big" onClick={restart}>
            Start again from the trial
          </button>
        </div>
      </div>
    </div>
  );
}