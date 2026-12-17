import { useEffect, useState } from 'react';
import type { Action, GameState } from '../sim/reducer';
import type { Trade, ZoneId } from '../sim/types';
import { shelfCount, sellChance, shelfItems } from '../sim/rules';
import {
  calendarFor,
  dayLabel,
  SEASONS,
  SEASON_DAYS,
  SEASON_META,
  TRIAL_DAYS,
} from '../sim/calendar';
import { guaranteedEventForDay } from '../sim/content/events';
import { STOCK_BY_ID } from '../sim/content/stock';
import { DECOR, DECOR_BY_ID } from '../sim/content/decor';
import { SHOPS } from '../sim/content/shops';
import { ZONE_BY_ID } from '../sim/content/zones';
import { CHARACTER_BY_ID, CHARACTERS } from '../sim/content/characters';
import { STAMPS, VILLAGE_STAMP_IDS } from '../sim/content/stamps';
import { POSTCARDS } from '../sim/content/postcards';
import { EVENT_BY_ID } from '../sim/content/events';
import { TRADE_META } from '../sim/content/trades';
import { wantsAsPhrase } from '../sim/match';
import { dailyUpkeep, dailyRent } from '../sim/ledger';
import { Bubble, Paper, Tag } from './Bubble';
import { STORY_CHAINS } from '../sim/content/requests';
import { greetingFor, openRequestFor, progressLabel, unreadLetters } from '../sim/requests';
import { KEEPERS } from '../sim/content/keepers';
import { askLine, orderFor, orderLabel } from '../sim/orders';
import {
  availableLoanBooks,
  bestLoanBook,
  dueLabel,
  hasLendingShelf,
  loansOut,
  unreadLoanNotes,
} from '../sim/lending';
import { Coin, PortraitMedallion, Postcard, StampPlate, TradeBadge } from './icons';

function CloseBar({ send, label = 'Back' }: { send: (a: Action) => void; label?: string }) {
  return (
    <div className="overlay-close">
      <button className="btn btn-paper" onClick={() => send({ type: 'OVERLAY', overlay: 'none' })}>
        ← {label}
      </button>
    </div>
  );
}

/* --------------------------------------------------------------- Dialogue */

export function DialogueOverlay({ state, send }: { state: GameState; send: (a: Action) => void }) {
  const dlg = state.dialogue;
  if (!dlg) return null;
  const line = dlg.lines[dlg.index];
  const character = CHARACTERS.find((c) => line.who === c.name.split(' ')[0] || c.name === line.who);
  const isYou = line.who === 'You';

  return (
    <div className="overlay overlay-dialogue" onClick={() => send({ type: 'ADVANCE_DIALOGUE' })}>
      <div className="dialogue-cloud">
        <div className="dialogue-portrait">
          {character ? (
            <PortraitMedallion
              characterId={character.id}
              colors={character.colors}
              silhouette={character.silhouette}
              size={132}
            />
          ) : (
            <div className="dialogue-you">
              <TradeBadge trade="comfort" size={78} active={false} />
            </div>
          )}
          <span className="dialogue-name">{line.who}</span>
        </div>
        <p className="dialogue-line">{line.text}</p>
        <span className="dialogue-next">
          Tap to continue ▾{dlg.lines.length > 1 ? ` · ${dlg.index + 1} of ${dlg.lines.length}` : ''}
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------ Recommendation */

export function RecommendOverlay({ state, send }: { state: GameState; send: (a: Action) => void }) {
  const save = state.save;
  const day = save.saves;
  const p = day?.passengers.find((x) => x.id === state.enquiryFor);
  const [trade, setTrade] = useState<Trade | null>(p?.trade ?? null);
  const [selected, setSelected] = useState<string | null>(null);

  if (!p || !p.enquiry || !day) return null;

  const tradeNow: Trade = trade ?? p.trade;
  const onShelf = shelfItems(save, tradeNow);
  // Shelves of every trade are always open to offer from — kindness
  // does not wait on a restored signal (that earns its keep in
  // footfall and sell chance instead). The odds describe the
  // passenger's own trade: their chance of finding something.
  const odds = Math.round(sellChance(save, day, p.trade) * 100);
  const chosen = selected ? STOCK_BY_ID[selected] : null;
  const chosenMet = chosen
    ? p.enquiry.wants.filter((w) => chosen.tags.includes(w.tag)).length
    : 0;
  const chosenVerdict = !chosen
    ? null
    : chosen.trade === p.trade && chosenMet === p.enquiry.wants.length
      ? 'perfect'
      : chosenMet >= Math.ceil(p.enquiry.wants.length / 2) ||
          (chosen.trade === p.trade && chosenMet > 0)
        ? 'partial'
        : 'miss';

  return (
    <div className="overlay overlay-recommend">
      <div className="rec-sheet">
        {/* The enquiry, in a cloud */}
        <div className="rec-ask">
          <Bubble width={330} height={132} rotate={-1.2} className="rec-bubble">
            <div className="bubble-wants">
              <div className="bubble-lead">{p.enquiry.bubble}</div>
              <div className="bubble-ask">{wantsAsPhrase(p.enquiry)}</div>
            </div>
          </Bubble>
          <div className="rec-ask-note">
            {p.characterId
              ? `${CHARACTER_BY_ID[p.characterId]?.name ?? 'A regular'} · ${TRADE_META[p.trade].label} · tapping “${TRADE_META[p.trade].short}”`
              : `A passenger · ${TRADE_META[p.trade].label}`}
          </div>
        </div>

        {/* The shelves */}
        <div className="rec-shelves">
          <div className="rec-shelf-head">
            <div className="rec-tabs">
              {(Object.keys(TRADE_META) as Trade[]).map((t) => (
                <button
                  key={t}
                  className={`rec-tab ${t === tradeNow ? 'on' : ''}`}
                  style={{ background: t === tradeNow ? TRADE_META[t].colour : undefined }}
                  onClick={() => {
                    setTrade(t);
                    setSelected(null);
                  }}
                >
                  {TRADE_META[t].label}
                  <span>{shelfCount(save, t)}</span>
                </button>
              ))}
            </div>
            <span className="rec-odds">
              {odds}% find something
              <span className="rec-odds-note">
                chance a {TRADE_META[p.trade].label.toLowerCase()} passenger buys
              </span>
            </span>
          </div>

          <div className="rec-shelf-body">
            {onShelf.length === 0 ? (
              <p className="rec-empty">
                Nothing on the shelves for {TRADE_META[tradeNow].label.toLowerCase()}.
                Try another trade, or buy stock in the morning — it goes straight
                onto the shelves.
              </p>
            ) : (
              onShelf.map(({ item, qty }) => {
                const met = p.enquiry!.wants.filter((w) => item.tags.includes(w.tag)).length;
                return (
                  <button
                    key={item.id}
                    className={`rec-item ${selected === item.id ? 'on' : ''}`}
                    onClick={() => setSelected(item.id)}
                  >
                    <span className="rec-item-colour" style={{ background: TRADE_META[item.trade].colour }} />
                    <span className="rec-item-name">{item.name}</span>
                    <span className="rec-item-fit">
                      {met}/{p.enquiry!.wants.length} wants
                    </span>
                    <span className="rec-item-qty">×{qty}</span>
                  </button>
                );
              })
            )}
          </div>

          {p.trade === 'reading' && hasLendingShelf(save) && (
            <div className="rec-lend">
              {(() => {
                const copy = bestLoanBook(save, p.enquiry.wants.map((w) => w.tag));
                if (!copy)
                  return (
                    <p className="rec-lend-note">
                      The lending shelf is bare — all three books are out. They come back.
                    </p>
                  );
                const met = p.enquiry.wants.filter((w) => copy.tags.includes(w.tag)).length;
                return (
                  <>
                    <div className="rec-lend-head">
                      <span>Or lend, free</span>
                      <span className="rec-lend-match">
                        {met === p.enquiry.wants.length
                          ? 'fits what they asked for'
                          : met > 0
                            ? 'near enough, and kind'
                            : 'not what they asked for, but a book is a book'}
                      </span>
                    </div>
                    <p className="rec-lend-note">
                      <i>{copy.name}</i> is on the lending shelf. No coins change hands;
                      it comes back in a few days, sometimes with a note inside.
                    </p>
                    <button
                      className="btn btn-paper"
                      onClick={() => {
                        send({ type: 'LEND', passengerId: p.id, bookId: copy.id });
                        setSelected(null);
                        setTrade(null);
                      }}
                    >
                      Lend it instead
                    </button>
                  </>
                );
              })()}
            </div>
          )}

          <div className="rec-foot">
            <button
              className="btn btn-paper"
              onClick={() => send({ type: 'CLOSE_ENQUIRY' })}
            >
              Not now
            </button>
            <button
              className="btn btn-paper"
              onClick={() => {
                send({ type: 'CLOSE_ENQUIRY' });
                send({ type: 'LEAVE', passengerId: p.id });
              }}
            >
              I can’t help
            </button>
            {tradeNow !== p.trade && (
              <button
                className="btn btn-paper"
                onClick={() => {
                  setTrade(null);
                  setSelected(null);
                }}
              >
                Back to {TRADE_META[p.trade].label}
              </button>
            )}
          </div>
        </div>

        {/* The card for whatever is chosen */}
        <div className="rec-card">
          {chosen ? (
            <Paper className="bookcard">
              <div className="bookcard-head" style={{ background: TRADE_META[chosen.trade].colour }}>
                <h3>{chosen.name}</h3>
                <span className="bookcard-year">{chosen.year}</span>
              </div>
              <div className="bookcard-meta">
                <span>{chosen.maker}</span>
                <span>{chosen.tags.length && chosen.tags.join(' · ')}</span>
                <span>{chosen.sell} coins</span>
              </div>
              <p className="bookcard-pitch">{chosen.pitch}</p>
              <div className="bookcard-tags">
                {p.enquiry.wants.map((w) => {
                  const hit = chosen.tags.includes(w.tag);
                  return (
                    <span key={w.tag} className={`tagchip ${hit ? 'hit' : 'miss'}`}>
                      {hit ? '✓' : '✗'} {w.says}
                    </span>
                  );
                })}
              </div>
              <div className={`bookcard-verdict verdict-${chosenVerdict}`}>
                <b>
                  {chosenVerdict === 'perfect'
                    ? 'Just the ticket, by the look of it.'
                    : chosenVerdict === 'partial'
                      ? 'Close enough that they will take it, gladly.'
                      : 'Not their sort of thing — but nobody leaves cross.'}
                </b>
                <span>
                  {chosen.trade === p.trade
                    ? `Same trade, ${chosenMet} of ${p.enquiry.wants.length} wants.`
                    : `Different trade — they asked for ${TRADE_META[p.trade].label.toLowerCase()}, ${chosenMet} of ${p.enquiry.wants.length} wants.`}
                </span>
              </div>
              <button
                className="btn btn-green btn-big"
                onClick={() => {
                  send({ type: 'RECOMMEND', passengerId: p.id, itemId: chosen.id });
                  setSelected(null);
                  setTrade(null);
                }}
              >
                That’s the one
              </button>
            </Paper>
          ) : (
            <Paper className="bookcard bookcard-empty">
              <p>Pick something off the shelf on your left and I will say what I think.</p>
              <div className="bookcard-right">
                <span>Tapping that does no harm.</span>
              </div>
            </Paper>
          )}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------- Station / store */

export function StoreOverlay({ state, send }: { state: GameState; send: (a: Action) => void }) {
  const save = state.save;
  const day = save.saves;

  const trades: Trade[] = ['reading', 'refreshment', 'comfort', 'souvenir'];
  const cupboard = Object.entries(save.store).filter(([, q]) => q > 0);

  return (
    <div className="overlay overlay-store">
      <div className="store-sheet">
        <div className="store-head">
          <h2>The station</h2>
          <Tag tone="blue">Shelves & cupboard</Tag>
        </div>

        <div className="store-cols">
          <Paper className="store-col">
            <h3>On the shelves</h3>
            {trades.map((t) => (
              <div key={t} className="store-group">
                <div className="store-group-head" style={{ background: TRADE_META[t].colour }}>
                  {TRADE_META[t].label}
                  <span>{shelfCount(save, t)}</span>
                </div>
                {shelfItems(save, t).length === 0 && (
                  <p className="store-none">Nothing shelved.</p>
                )}
                {shelfItems(save, t).map(({ item, qty }) => (
                  <div className="store-line" key={item.id}>
                    <span>{item.name}</span>
                    <span className="store-qty">×{qty}</span>
                    <button
                      className="btn btn-paper btn-xs"
                      onClick={() => send({ type: 'UNSHELVE', itemId: item.id, qty: 1 })}
                    >
                      Take down
                    </button>
                  </div>
                ))}
              </div>
            ))}
          </Paper>

          <Paper className="store-col">
            <h3>In the cupboard</h3>
            <p className="store-none">
              Only shelved stock sells. The cupboard is just where taken-down stock waits.
            </p>
            {cupboard.length === 0 && <p className="store-none">The cupboard is bare.</p>}
            {cupboard.map(([id, qty]) => (
              <div className="store-line" key={id}>
                <span>{STOCK_BY_ID[id]?.name ?? id}</span>
                <span className="store-qty">×{qty}</span>
                <button
                  className="btn btn-paper btn-xs"
                  onClick={() => send({ type: 'SHELVE', itemId: id, qty: 1 })}
                >
                  Shelve one
                </button>
              </div>
            ))}
            {cupboard.length > 0 && (
              <button
                className="btn btn-brass"
                onClick={() => cupboard.forEach(([id, qty]) => send({ type: 'SHELVE', itemId: id, qty }))}
              >
                Shelve everything
              </button>
            )}

            <h3>The lending shelf</h3>
            {!hasLendingShelf(save) ? (
              <p className="store-none">
                No lending shelf yet. The workshop could put one up — three books,
                lent free, back in a few days.
              </p>
            ) : (
              <div className="store-lending">
                {availableLoanBooks(save).map((book) => (
                  <div className="store-line" key={book.id}>
                    <span>{book.name}</span>
                    <span className="store-qty">on the shelf</span>
                  </div>
                ))}
                {loansOut(save).map((loan) => (
                  <div className="store-line" key={loan.id}>
                    <span>{STOCK_BY_ID[loan.bookId]?.name ?? loan.bookId}</span>
                    <span className="store-qty">
                      with {loan.borrower} · {dueLabel(loan, save.day)}
                    </span>
                  </div>
                ))}
                <p className="store-none">
                  {save.loanNotes.length === 0
                    ? 'Nothing has come back inside a book yet.'
                    : `${save.loanNotes.length} note${save.loanNotes.length === 1 ? '' : 's'} and bookmark${save.loanNotes.length === 1 ? '' : 's'} kept in the journal.`}
                </p>
              </div>
            )}

            <h3>The station itself</h3>
            <div className="store-decor">
              {save.decor.length === 0 && <p className="store-none">Nothing restored yet.</p>}
              {save.decor.map((id) => (
                <div className="store-decor-item" key={id}>
                  <span>{DECOR_BY_ID[id]?.name ?? id}</span>
                  <span className="store-decor-effect">{DECOR_BY_ID[id]?.effect}</span>
                </div>
              ))}
            </div>
          </Paper>
        </div>

        <div className="store-foot">
          <div>
            <b>In the tin</b> {save.purse}
          </div>
          <div>
            <b>Upkeep</b> {dailyUpkeep(save)}/day at close-up
          </div>
          <CloseBar send={send} label="Back" />
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------- Workshop */

export function WorkshopOverlay({ state, send }: { state: GameState; send: (a: Action) => void }) {
  const save = state.save;
  const owned = save.decor;
  const available = DECOR.filter((d) => !owned.includes(d.id));
  // Restores a regular has asked for in a letter, so the day-2 bench
  // does not sit anonymous in a list of twenty.
  const askedFor = new Set(
    STORY_CHAINS.flatMap((chain) =>
      chain.requests
        .filter(
          (r) =>
            save.requests[r.id]?.status === 'open' && r.condition.kind === 'restore'
        )
        .map((r) => (r.condition as { decorId: string }).decorId)
    )
  );

  return (
    <div className="overlay overlay-workshop">
      <div className="workshop-sheet">
        <div className="store-head">
          <h2>The workshop</h2>
          <Tag tone="gold">Restoration</Tag>
        </div>
        <p className="sheet-lead">
          Restores are for good. “+8% comfort” means comfort passengers find something
          8 points oftener; upkeep, where shown, comes out of the tin each night.
          Nothing here is urgent — buy when the tin can spare it.
        </p>
        <div className="workshop-grid">
          {available.length === 0 && (
            <p className="store-none">Everything in the parish has been brought back.</p>
          )}
          {available.map((d) => {
            const outOfSeason =
              d.season && d.season !== calendarFor(save.day).season;
            return (
            <Paper key={d.id} className={`workshop-card${outOfSeason ? ' locked' : ''}`}>
              <div className="workshop-card-head">
                {d.name}
                {askedFor.has(d.id) && <span className="lease-keeper">asked for in a letter</span>}
              </div>
              <p className="workshop-blurb">{d.blurb}</p>
              <div className="workshop-effect">{d.effect}</div>
              <div className="workshop-buy">
                <span className="workshop-cost">
                  {d.cost} <Coin size={13} />
                </span>
                <button
                  className="btn btn-brass btn-sm"
                  disabled={save.purse < d.cost || !!outOfSeason}
                  onClick={() => send({ type: 'BUY_DECOR', decorId: d.id })}
                >
                  {outOfSeason
                    ? `Come ${SEASON_META[d.season!].label}`
                    : 'Bring it back'}
                </button>
              </div>
              {!outOfSeason && save.purse < d.cost && (
                <p className="workshop-short">{d.cost - save.purse} short in the tin</p>
              )}
            </Paper>
            );
          })}
        </div>
        <div className="store-foot">
          <div>
            <b>In the tin</b> {save.purse}
          </div>
          <div>
            <b>Upkeep</b> {dailyUpkeep(save)}/day at close-up
          </div>
          <CloseBar send={send} />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Lease */

export function LeaseOverlay({ state, send }: { state: GameState; send: (a: Action) => void }) {
  const save = state.save;
  const offers = SHOPS.filter((s) => save.day >= s.unlockDay);

  return (
    <div className="overlay overlay-lease">
      <div className="workshop-sheet">
        <div className="store-head">
          <h2>
            {offers.length === 1
              ? offers[0].id === 'priya-bakery'
                ? 'The ticket hall'
                : 'The parcel office'
              : 'Shop leases'}
          </h2>
          <Tag tone="gold">Shop leases</Tag>
        </div>
        <p className="sheet-lead">
          A lease is for good, and there is no deadline — sign when the tin can spare
          it. The keeper moves in behind the counter, their trade sells oftener,
          classified stock gets cheaper, and they set a small daily order that pays a
          bonus into the tin. Rent comes out every night at close-up.
        </p>
        <div className="workshop-grid">
          {offers.length === 0 && (
            <p className="store-none">Nobody has asked about a shop yet.</p>
          )}
          {offers.map((s) => {
            const leased = !!save.shops[s.id];
            return (
              <Paper key={s.id} className="workshop-card lease-card">
                <div className="workshop-card-head">
                  {s.name}
                  <span className="lease-keeper">{s.keeper}</span>
                </div>
                <p className="workshop-blurb">{s.blurb}</p>
                <div className="workshop-effect">
                  {TRADE_META[s.trade].label} sells {Math.round(s.bonus * 100)} points
                  oftener · {Math.round(s.stockDiscount * 100)}% off classified stock ·
                  rent {s.rent} a night
                </div>
                {leased ? (
                  <div className="workshop-buy">
                    <span className="workshop-cost">Leased</span>
                  </div>
                ) : (
                  <div className="workshop-buy">
                    <span className="workshop-cost">
                      {s.lease} <Coin size={13} />
                    </span>
                    <button
                      className="btn btn-brass btn-sm"
                      disabled={save.purse < s.lease}
                      onClick={() => send({ type: 'LEASE_SHOP', shopId: s.id })}
                    >
                      Sign the lease
                    </button>
                  </div>
                )}
                {!leased && save.purse < s.lease && (
                  <p className="workshop-short">
                    {s.lease - save.purse} short — {save.purse} in the tin. It will keep.
                  </p>
                )}
              </Paper>
            );
          })}
        </div>
        <div className="store-foot">
          <div>
            <b>In the tin</b> {save.purse}
          </div>
          <div>
            <b>Shop rent</b> {dailyRent(save)}/night
          </div>
          <CloseBar send={send} />
        </div>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------- Village / notice */

export function VillageOverlay({ state, send }: { state: GameState; send: (a: Action) => void }) {
  const save = state.save;
  const day = save.saves;
  const zoneIds: ZoneId[] = ['platform', 'waiting-room', 'goods-yard'];

  return (
    <div className="overlay overlay-village">
      <div className="workshop-sheet">
        <div className="store-head">
          <h2>Hollybush</h2>
          <Tag tone="blue">The village</Tag>
        </div>

        <div className="workshop-grid">
          {zoneIds.map((id) => {
            const z = ZONE_BY_ID[id];
            const open = save.zones.includes(id);
            return (
              <Paper key={id} className="workshop-card">
                <div className="workshop-card-head">
                  {z.name}
                  <span className="lease-keeper">{open ? 'Open' : 'Shut'}</span>
                </div>
                <p className="workshop-blurb">{z.blurb}</p>
                <div className="workshop-effect">
                  {z.trains} trains · fee {z.fee} · {z.crowding[0]}–{z.crowding[1]} a train
                </div>
              </Paper>
            );
          })}

          {CHARACTERS.map((c) => {
            const met = save.met.includes(c.id);
            return (
              <Paper key={c.id} className="workshop-card villager-card">
                <div className="villager-row">
                  <PortraitMedallion characterId={met ? c.id : undefined} colors={c.colors} silhouette={c.silhouette} size={58} />
                  <div>
                    <div className="workshop-card-head">
                      {met ? c.name : 'A stranger'}
                      <span className="lease-keeper">{met ? c.role : 'Not yet met'}</span>
                    </div>
                    <p className="workshop-blurb">
                      {met ? greetingFor(save, c.id) : 'You will meet them on a morning, soon.'}
                    </p>
                    {met && openRequestFor(save, c.id) && (
                      <div className="workshop-effect">
                        Asked of you: {openRequestFor(save, c.id)!.ask}
                      </div>
                    )}
                  </div>
                </div>
              </Paper>
            );
          })}
        </div>

        {(save.villageChanges.length > 0 || save.villageRevealed.length > 0) && (
          <div className="village-event">
            <Tag tone="gold">Small changes</Tag>
            <ul className="village-changes">
              {STAMPS.filter(
                (s) =>
                  VILLAGE_STAMP_IDS.includes(s.id) &&
                  save.villageRevealed.includes(s.id)
              ).map((s) => (
                <li key={s.id}>{s.villageChange}</li>
              ))}
              {save.villageChanges.map((change, i) => (
                <li key={i}>{change}</li>
              ))}
            </ul>
          </div>
        )}

        {day?.eventId && EVENT_BY_ID[day.eventId] && (
          <div className="village-event">
            <Tag tone="gold">Today</Tag>
            <h4>{EVENT_BY_ID[day.eventId].name}</h4>
            <p>{EVENT_BY_ID[day.eventId].blurb}</p>
          </div>
        )}

        <div className="store-foot">
          <CloseBar send={send} />
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Journal */

export function BookOverlay({ state, send }: { state: GameState; send: (a: Action) => void }) {
  const save = state.save;
  const unread = unreadLetters(save);
  const unreadNotes = unreadLoanNotes(save);
  const [tab, setTab] = useState<'letters' | 'notes' | 'stamps' | 'postcards' | 'regulars' | 'calendar'>(
    unread > 0 ? 'letters' : unreadNotes > 0 ? 'notes' : 'stamps'
  );

  // Opening the letters is reading them.
  useEffect(() => {
    if (tab === 'letters' && unread > 0) send({ type: 'MARK_LETTERS_READ' });
  }, [tab, unread, send]);

  // Opening the lending notes is reading them, too.
  useEffect(() => {
    if (tab === 'notes' && unreadNotes > 0) send({ type: 'MARK_LOAN_NOTES_READ' });
  }, [tab, unreadNotes, send]);

  return (
    <div className="overlay overlay-book">
      <div className="journal-sheet">
        <div className="store-head">
          <h2>The journal</h2>
          <Tag tone="blue">{dayLabel(save.day)}</Tag>
        </div>

        <div className="journal-tabs">
          {(
            [
              ['letters', unread > 0 ? `Letters (${unread})` : 'Letters'],
              ['notes', unreadNotes > 0 ? `Lending notes (${unreadNotes})` : 'Lending notes'],
              ['stamps', 'Station stamps'],
              ['postcards', 'Postcards'],
              ['regulars', 'Regulars'],
              ['calendar', 'The year'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              className={`journal-tab ${tab === id ? 'on' : ''}`}
              onClick={() => setTab(id)}
            >
              {label}
            </button>
          ))}
        </div>


        {tab === 'letters' && (
          <div className="journal-letters">
            {/* Today's keeper orders, pinned above the letters. */}
            {KEEPERS.filter((k) => save.shops[k.shopId]).map((k) => {
              const order = orderFor(save, k.shopId, save.day);
              const from = CHARACTER_BY_ID[k.characterId];
              if (!order || !from) return null;
              return (
                <Paper key={k.shopId} className={`journal-card letter-card${order.done ? ' done' : ''}`}>
                  <div className="journal-stamp-row">
                    <PortraitMedallion characterId={from.id} colors={from.colors} silhouette={from.silhouette} size={52} />
                    <div>
                      <div className="workshop-card-head">
                        {from.name.split(' ')[0]}’s order for today
                        <span className="lease-keeper">{from.role}</span>
                      </div>
                      <p className="letter-body">“{askLine(k, order)}”</p>
                      <div className="workshop-effect">
                        {orderLabel(order)}
                        {order.done ? '' : ` Serving it pays ${order.bonus} into the tin; missing it costs nothing.`}
                      </div>
                    </div>
                  </div>
                </Paper>
              );
            })}
            {STORY_CHAINS.flatMap((chain) =>
              chain.requests
                .filter((req) => save.requests[req.id])
                .map((req) => {
                  const state = save.requests[req.id];
                  const from = CHARACTER_BY_ID[req.characterId];
                  const done = state.status === 'done';
                  return (
                    <Paper key={req.id} className={`journal-card letter-card ${done ? 'done' : ''}`}>
                      <div className="journal-stamp-row">
                        {from && (
                          <PortraitMedallion characterId={from.id} colors={from.colors} silhouette={from.silhouette} size={52} />
                        )}
                        <div>
                          <div className="workshop-card-head">
                            {req.title}
                            <span className="lease-keeper">
                              {from?.name} · day {state.offeredDay}
                              {done ? ` · done day ${state.doneDay}` : ''}
                            </span>
                          </div>
                          <p className="letter-body">{req.letter}</p>
                          <div className="workshop-effect">
                            {done ? req.thanks : `${req.ask} ${progressLabel(save, req)}`}
                          </div>
                          {done && <p className="letter-change">{req.villageChange}</p>}
                        </div>
                      </div>
                    </Paper>
                  );
                })
            )}
            {Object.keys(save.requests).length === 0 && (
              <p className="store-none">
                No letters yet. The regulars write when they have something to ask — and
                they will. Answer in your own time; there is no deadline and no penalty.
              </p>
            )}
          </div>
        )}

        {tab === 'notes' && (
          <div className="journal-letters">
            {!hasLendingShelf(save) ? (
              <p className="store-none">
                No lending shelf yet. Put one up from the workshop and the books will
                start coming back with things inside them.
              </p>
            ) : (
              <>
                <Paper className="journal-card letter-card">
                  <div className="workshop-card-head">
                    The lending shelf
                    <span className="lease-keeper">
                      {availableLoanBooks(save).length} in · {loansOut(save).length} out ·{' '}
                      {save.loansMade} lent all run
                    </span>
                  </div>
                  {loansOut(save).length === 0 ? (
                    <p className="letter-body">All three books are home.</p>
                  ) : (
                    loansOut(save).map((loan) => (
                      <p className="letter-body" key={loan.id}>
                        <i>{STOCK_BY_ID[loan.bookId]?.name ?? loan.bookId}</i> is with{' '}
                        {loan.borrower}, {dueLabel(loan, save.day)}.
                      </p>
                    ))
                  )}
                </Paper>
                {[...save.loanNotes].reverse().map((note) => (
                  <Paper key={note.id} className="journal-card letter-card done">
                    <div className="workshop-card-head">
                      {note.kind === 'bookmark'
                        ? 'A bookmark, left behind'
                        : note.kind === 'note'
                          ? 'A note inside the cover'
                          : 'A note, and a bookmark'}
                      <span className="lease-keeper">
                        {STOCK_BY_ID[note.bookId]?.name ?? note.bookId} · back day {note.day}
                      </span>
                    </div>
                    <p className="letter-body">“{note.text}”</p>
                    <div className="workshop-effect">
                      Brought back by {note.borrower}.
                      {note.coins > 0
                        ? ` ${note.coins} coin${note.coins === 1 ? '' : 's'} tucked inside for the tin.`
                        : ''}
                    </div>
                  </Paper>
                ))}
                {save.loanNotes.length === 0 && (
                  <p className="store-none">
                    Nothing has come back inside a book yet. Give them a few days.
                  </p>
                )}
              </>
            )}
          </div>
        )}

        {tab === 'stamps' && (
          <>
          <p className="sheet-lead">
            Stamps mark things the station has done. Each one changes something in the
            village overnight — the Notice reports it in the morning.
          </p>
          <div className="journal-grid">
            {STAMPS.map((s) => {
              const got = save.stamps.includes(s.id);
              return (
                <Paper key={s.id} className={`journal-card ${got ? '' : 'locked'}`}>
                  <div className="journal-stamp-row">
                    <StampPlate name={s.station} size={56} />
                    <div>
                      <div className="workshop-card-head">{got ? s.name : '— — —'}</div>
                      <p className="workshop-blurb">{got ? s.blurb : s.hint}</p>
                      {got && save.villageRevealed.includes(s.id) && (
                        <p className="letter-change">{s.villageChange}</p>
                      )}
                    </div>
                  </div>
                </Paper>
              );
            })}
          </div>
          </>
        )}

        {tab === 'postcards' && (
          <div className="journal-grid">
            {POSTCARDS.map((pc) => {
              const got = save.postcards.includes(pc.id);
              return (
                <Paper key={pc.id} className={`journal-card ${got ? '' : 'locked'}`}>
                  <Postcard tint={pc.tint} from={pc.from} place={pc.place} size={150} />
                  <p className="workshop-blurb">
                    {got ? `“${pc.message}”` : 'A card still to be written.'}
                  </p>
                </Paper>
              );
            })}
          </div>
        )}

        {tab === 'regulars' && (
          <div className="journal-grid">
            {CHARACTERS.map((c) => {
              const met = save.met.includes(c.id);
              return (
                <Paper key={c.id} className="journal-card">
                  <div className="journal-stamp-row">
                    <PortraitMedallion
                      characterId={met ? c.id : undefined}
                      colors={c.colors}
                      silhouette={c.silhouette}
                      size={68}
                    />
                    <div>
                      <div className="workshop-card-head">
                        {met ? c.name : 'A face you will know'}
                        <span className="lease-keeper">{met ? c.role : 'Not yet met'}</span>
                      </div>
                      <p className="workshop-blurb">
                        {met ? greetingFor(save, c.id) : c.lines.repeat[0]}
                      </p>
                      <div className="journal-zone">
                        {c.lines.repeat.map((l, i) => (
                          <span key={i}>{l}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </Paper>
              );
            })}
          </div>
        )}


        {tab === 'calendar' && (
          <div className="journal-calendar">
            <p className="letter-body">
              {save.day <= TRIAL_DAYS
                ? `The trial runs to day ${TRIAL_DAYS}. After the verdict, the year turns: four seasons of ${SEASON_DAYS} days, each closing with its fête.`
                : `Four seasons of ${SEASON_DAYS} days, each closing with its fête. The bus comes once a season, when the viaduct needs it.`}
            </p>
            {SEASONS.map((season, si) => {
              const cal = calendarFor(save.day);
              const yearStart = (cal.year - 1) * SEASON_DAYS * 4;
              return (
                <Paper key={season} className="journal-card calendar-season">
                  <div className="workshop-card-head">
                    {SEASON_META[season].label}
                    <span className="lease-keeper">
                      {SEASON_META[season].feteName} · day {SEASON_DAYS}
                    </span>
                  </div>
                  <div className="calendar-grid">
                    {Array.from({ length: SEASON_DAYS }, (_, i) => {
                      const abs = yearStart + si * SEASON_DAYS + i + 1;
                      const ev = guaranteedEventForDay(save.seed, abs);
                      const today = abs === save.day;
                      const past = abs < save.day;
                      return (
                        <span
                          key={i}
                          className={`calendar-day${today ? ' today' : ''}${past ? ' past' : ''}${ev === 'village-fete' ? ' fete' : ''}${ev === 'rail-replacement' ? ' bus' : ''}`}
                          title={
                            ev === 'village-fete'
                              ? SEASON_META[season].feteName
                              : ev === 'rail-replacement'
                                ? 'Rail-replacement bus'
                                : `${SEASON_META[season].label} ${i + 1}`
                          }
                        >
                          {ev === 'village-fete' ? '✿' : ev === 'rail-replacement' ? '▭' : i + 1}
                        </span>
                      );
                    })}
                  </div>
                </Paper>
              );
            })}
            <p className="store-none">
              ✿ fête or fair · ▭ the replacement bus · ringed day is today.
            </p>
          </div>
        )}

        <div className="store-foot">
          <div>
            <b>In the tin</b> {save.purse}
          </div>
          <div>
            <b>Regulars</b> {save.met.length}/{CHARACTERS.length}
          </div>
          <CloseBar send={send} />
        </div>
      </div>
    </div>
  );
}