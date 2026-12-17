import { useEffect, useMemo, useRef, useState } from 'react';
import { calendarFor, dayChipLabel } from '../sim/calendar';
import type { Action, GameState } from '../sim/reducer';
import type { Trade } from '../sim/types';
import { RULES, shelfCount, sellChance } from '../sim/rules';
import { ZONE_BY_ID } from '../sim/content/zones';
import { WEATHER } from '../sim/content/weather';
import { RIBBON_ORDER, TRADE_META } from '../sim/content/trades';
import { STAMPS, STAMP_BY_ID, villageFraction } from '../sim/content/stamps';
import { VISIBLE_RESTORES } from '../sim/content/decor';
import { Stage } from '../art/Stage';
import { ArtDefs, PaperOverlay } from '../art/defs';
import { PaintedBackdrop } from '../art/PaintedScene';
import { SpriteFigure, TrainSprite, BusSprite, KeeperFigure, KEEPER_PLACEMENT } from '../art/Crowd';
import { Bubble, Tag } from './Bubble';
import { Coin, PortraitMedallion, ScrapTab, TabGlyph, TradeBadge, WeatherGlyph } from './icons';
import { unreadLetters } from '../sim/requests';
import { availableLoanBooks, hasLendingShelf, unreadLoanNotes } from '../sim/lending';
import { KEEPER_BY_ZONE } from '../sim/content/keepers';
import { askLine, greetingLine, orderFor, orderLabel } from '../sim/orders';
import { CHARACTER_BY_ID } from '../sim/content/characters';
import { tutorialShowing } from './Tutorial';

/**
 * The zone screen: the diorama, the passengers, and the persistent chrome —
 * coins top-right, the trade ribbon column down the right, and the scrapbook
 * tabs bottom-left, as in the reference.
 */
export function ZoneScreen({
  state,
  send,
  paused = false,
}: {
  state: GameState;
  send: (a: Action) => void;
  /** Settings sheet open: patience holds still. */
  paused?: boolean;
}) {
  const save = state.save;
  const day = save.saves;
  const zone = day ? ZONE_BY_ID[day.zone] : ZONE_BY_ID.platform;

  const [, setFrame] = useState(0);
  const arrivedAt = useRef<Record<string, number>>({});
  const [, force] = useState(0);

  // Presentational only: a breath of steam rolls across the platform each
  // time a train comes in, keyed so the CSS animation replays per arrival.
  const [steamKey, setSteamKey] = useState(0);
  const lastTrainIndex = useRef(0);
  useEffect(() => {
    const idx = day?.trainIndex ?? 0;
    if (idx > lastTrainIndex.current) setSteamKey((k) => k + 1);
    lastTrainIndex.current = idx;
  }, [day?.trainIndex]);

  // The keeper behind the counter (roadmap #4): a greeting on entry,
  // a tap for another line, the day's order woven in.
  const keeper = KEEPER_BY_ZONE[zone.id];
  const keeperIn = !!keeper && !!save.shops[keeper.shopId];
  const keeperOrder = keeper ? orderFor(save, keeper.shopId, save.day) : null;
  const [keeperLine, setKeeperLine] = useState<string | null>(null);
  const keeperTaps = useRef(0);
  useEffect(() => {
    if (!keeperIn || !keeper) {
      setKeeperLine(null);
      return;
    }
    keeperTaps.current = 0;
    setKeeperLine(greetingLine(save, keeper, save.day));
    const t = window.setTimeout(() => setKeeperLine(null), 8000);
    return () => window.clearTimeout(t);
    // Greet once per zone entry / lease signing, not on every sale.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zone.id, keeperIn]);
  const tapKeeper = () => {
    if (!keeper) return;
    keeperTaps.current += 1;
    const order = orderFor(save, keeper.shopId, save.day);
    if (keeperTaps.current % 2 === 1 && order && !order.done) {
      setKeeperLine(askLine(keeper, order));
    } else if (order?.done) {
      setKeeperLine('Order served. The tin and I both thank you.');
    } else {
      const lines = keeper.greetings;
      setKeeperLine(lines[(save.day + keeperTaps.current) % lines.length]);
    }
  };

  const active = useMemo(
    () =>
      (day?.passengers ?? []).filter(
        (p) => p.state === 'browsing' || p.state === 'enquiring' || p.state === 'served'
      ),
    [day?.passengers]
  );

  // A pulse for walk cycles and patience.
  useEffect(() => {
    const t = window.setInterval(() => {
      setFrame((f) => f + 1);
      force((n) => n + 1);
    }, 380);
    return () => window.clearInterval(t);
  }, []);

  // Arrival bookkeeping and patience. The clock holds still while an
  // enquiry, dialogue, sheet, settings, or Agnes's tutorial prompt is
  // up — a calm game does not punish slow reading. Trains are called
  // by the player (the button below), never on a timer.
  const patiencePaused =
    paused ||
    !!state.enquiryFor ||
    !!state.dialogue ||
    state.overlay !== 'none' ||
    tutorialShowing(state);
  const lastTick = useRef(Date.now());
  useEffect(() => {
    const now = Date.now();
    for (const p of active) {
      if (!arrivedAt.current[p.id]) arrivedAt.current[p.id] = now;
    }
  }, [active]);

  useEffect(() => {
    const t = window.setInterval(() => {
      const now = Date.now();
      const dt = now - lastTick.current;
      lastTick.current = now;
      if (!day) return;
      if (patiencePaused) {
        // Shift every arrival forward by the paused span.
        for (const id of Object.keys(arrivedAt.current)) {
          arrivedAt.current[id] += dt;
        }
        return;
      }
      const stale = day.passengers.find(
        (p) =>
          (p.state === 'browsing' || p.state === 'enquiring' || p.state === 'served') &&
          arrivedAt.current[p.id] &&
          now - arrivedAt.current[p.id] > p.patience
      );
      if (stale) send({ type: 'LEAVE', passengerId: stale.id });
    }, 500);
    return () => window.clearInterval(t);
  }, [day, patiencePaused, send]);

  if (!day) return null;

  const w = WEATHER[day.weather];
  const restore = {
    bench: save.decor.includes('bench-restored'),
    baskets: save.decor.includes('hanging-baskets'),
    clock: save.decor.includes('station-clock'),
    stove: save.decor.includes('lit-stove'),
    nameboard: save.decor.includes('painted-sign'),
    notice: save.decor.includes('notice-board'),
    bunting: save.decor.includes('bunting'),
    signal: save.decor.includes('restored-signal'),
  };
  // The platform painting revives as the visible restores come back:
  // bench, baskets, clock, nameboard, notice board, bunting, signal.
  const restoreFraction = Math.min(
    1,
    VISIBLE_RESTORES.filter((id) => save.decor.includes(id)).length / 6
  );
  // The village beyond the platform revives one step per stamp earned.
  const village = villageFraction(save.stamps);

  const done = active.length === 0 && day.trainIndex >= day.trains;
  const noMorePassengers = active.length === 0;

  const bareSave = { ...save, shelves: {}, decor: [], shops: {} };
  const bareDay = { ...day, glimmer: { reading: 0, refreshment: 0, comfort: 0, souvenir: 0 } };

  const trading = ['reading', 'refreshment', 'comfort', 'souvenir'] as Trade[];

  // Speech bubbles live in an HTML layer over the diorama so their words stay
  // legible at any screen size.
  // Passengers spread along the platform so figures and bubbles never pile
  // up over the station roof. Slots are presentational only. In the waiting
  // room they stand inside, on the rug and floorboards, a touch smaller
  // for the room's scale; in the goods yard along the dock.
  // Heights are standing height in design units, judged against the
  // paintings: platform figures against the station door and bench, the
  // waiting room against bench back, counter top and the door at right —
  // they stand on the rug in the foreground, so they are tall in frame.
  const PLACEMENT: Record<string, { slots: number[]; lane: number; height: number }> = {
    platform: { slots: [560, 700, 840, 1080, 1350, 630, 1010, 1180], lane: 848, height: 198 },
    'waiting-room': { slots: [430, 590, 750, 910, 1070, 510, 830, 990], lane: 838, height: 332 },
    'goods-yard': { slots: [560, 700, 840, 1080, 1240, 630, 960, 1160], lane: 840, height: 196 },
  };
  const place = PLACEMENT[zone.id] ?? PLACEMENT.platform;
  const spotFor = (i: number) =>
    place.slots[i % place.slots.length] + Math.floor(i / place.slots.length) * 36;
  const laneFor = (i: number) => place.lane - (i % 2) * 15;

  // Bubble layout with collision staggering: the talking bubble is placed
  // first and keeps its spot; idle thought-bubbles step upward until they
  // clear their neighbours, so a cluster never tucks one behind another.
  // Effective widths account for the CSS minimum sizes on small screens,
  // where a legible bubble is far wider than its design units suggest.
  const stagePxW = Math.min(window.innerWidth, window.innerHeight * (16 / 9));
  const portraitPhone = window.matchMedia('(max-width: 640px) and (orientation: portrait)').matches;
  const landscapePhone = window.matchMedia('(max-height: 500px) and (orientation: landscape)').matches;
  const minPx = (talking: boolean) =>
    portraitPhone ? (talking ? 136 : 58) : landscapePhone ? (talking ? 150 : 58) : 0;
  const effW = (talking: boolean, width: number) =>
    Math.max(width, (minPx(talking) / Math.max(stagePxW, 1)) * 1600);
  const effH = (talking: boolean) => (talking ? (portraitPhone ? 190 : 128) : 76);

  interface Placed { x: number; y: number; w: number; h: number }
  const placed: Placed[] = [];
  if (keeperIn && keeper && keeperLine) {
    placed.push({
      x: Math.min(Math.max(KEEPER_PLACEMENT[keeper.shopId].bubbleX - 150, 24), 1600 - 430),
      y: KEEPER_PLACEMENT[keeper.shopId].bubbleY - 96,
      w: effW(true, 300),
      h: 110,
    });
  }
  const overlaps = (a: Placed, b: Placed) =>
    a.x < b.x + b.w + 14 && a.x + a.w + 14 > b.x && a.y < b.y + b.h + 10 && a.y + a.h + 10 > b.y;

  const bubbleSpots = active.map((p, i) => {
    const talking = p.state === 'enquiring';
    const width = talking || p.state === 'served' ? 224 : 116;
    const lane = laneFor(i);
    const px = spotFor(i) + (talking ? 26 : 0);
    const w = effW(talking, width);
    const x = Math.min(Math.max(px - width / 2, 16), Math.max(16, 1600 - w - 16));
    const y = lane - place.height - (talking ? 118 : 72) - (i % 3) * 26;
    return { p, i, talking, width, x, y, w, h: effH(talking) };
  });
  // Talking first, then idle left to right.
  const layoutOrder = [...bubbleSpots].sort(
    (a, b) => Number(b.talking) - Number(a.talking) || a.x - b.x
  );
  for (const spot of layoutOrder) {
    const rect: Placed = { x: spot.x, y: spot.y, w: spot.w, h: spot.h };
    let guard = 0;
    while (placed.some((q) => overlaps(rect, q)) && guard < 8) {
      rect.y -= 58;
      guard += 1;
      if (rect.y < 6) {
        // No headroom left: nudge sideways instead of leaving the stage.
        rect.y = spot.y;
        rect.x = Math.min(rect.x + 90, Math.max(16, 1600 - rect.w - 16));
        if (guard > 4) break;
      }
    }
    spot.x = rect.x;
    spot.y = Math.max(rect.y, 6);
    placed.push({ x: spot.x, y: spot.y, w: spot.w, h: spot.h });
  }

  const bubbles = bubbleSpots.map(({ p, i, talking, width, x, y }) => {
    const served = p.state === 'served';
    const waited = arrivedAt.current[p.id]
      ? Date.now() - arrivedAt.current[p.id]
      : 0;
    const fading = !talking && !served && waited > p.patience - 6000;
    return (
      <Bubble
        key={p.id}
        x={x}
        y={y}
        width={width}
        height={talking ? 104 : 58}
        className={`${talking ? 'bubble-talking' : 'bubble-idle-wrap'}${fading ? ' bubble-fading' : ''}${served ? ' bubble-served' : ''}`}
        rotate={(i % 2 === 0 ? -1 : 1) * 1.2}
        onClick={() => {
          if (served) send({ type: 'LEAVE', passengerId: p.id });
          else if (talking) send({ type: 'OPEN_ENQUIRY', passengerId: p.id });
          else send({ type: 'BROWSE', passengerId: p.id });
        }}
      >
        {talking && p.enquiry ? (
          <div className="bubble-wants">
            <div className="bubble-lead">{p.enquiry.bubble}</div>
            <div className="bubble-ask">
              {p.enquiry.wants.map((wnt) => `\u201c${wnt.says}\u201d`).join(' \u00b7 ')}
            </div>
            <div className="bubble-cta">Tap to recommend something</div>
          </div>
        ) : served ? (
          <div className="bubble-thanks">
            <span>Thank you kindly.</span>
            <span className="bubble-cta">Tap to wave them off</span>
          </div>
        ) : (
          <div className="bubble-idle">
            <span className="bubble-dots">{fading ? '…' : '···'}</span>
            <TradeBadge trade={p.trade} size={30} />
            {p.stack.length > 0 && <span className="bubble-count">{p.stack.length}</span>}
          </div>
        )}
      </Bubble>
    );
  });

  return (
    <div className="screen zonescreen">
      <div className="frame">
        <Stage
          overlay={
            <>
              {bubbles}
              {keeperIn && keeper && keeperLine && (
                <Bubble
                  x={Math.min(Math.max(KEEPER_PLACEMENT[keeper.shopId].bubbleX - 150, 24), 1600 - 430)}
                  y={KEEPER_PLACEMENT[keeper.shopId].bubbleY - 96}
                  width={300}
                  height={86}
                  rotate={1}
                  className="keeper-bubble"
                  onClick={tapKeeper}
                >
                  <div className="bubble-keeper">
                    {CHARACTER_BY_ID[keeper.characterId] && (
                      <PortraitMedallion
                        characterId={keeper.characterId}
                        colors={CHARACTER_BY_ID[keeper.characterId].colors}
                        silhouette={CHARACTER_BY_ID[keeper.characterId].silhouette}
                        size={44}
                      />
                    )}
                    <div>
                      <div className="bubble-keeper-name">
                        {CHARACTER_BY_ID[keeper.characterId]?.name.split(' ')[0]}
                      </div>
                      <div>{keeperLine}</div>
                    </div>
                  </div>
                </Bubble>
              )}
              {keeperIn && keeper && (
                <button
                  className="keeper-tap"
                  aria-label={`Talk to ${CHARACTER_BY_ID[keeper.characterId]?.name ?? 'the keeper'}`}
                  style={{
                    left: `${((KEEPER_PLACEMENT[keeper.shopId].x - 80) / 1600) * 100}%`,
                    top: `${((KEEPER_PLACEMENT[keeper.shopId].feetY - KEEPER_PLACEMENT[keeper.shopId].height) / 900) * 100}%`,
                    width: `${(160 / 1600) * 100}%`,
                    height: `${((KEEPER_PLACEMENT[keeper.shopId].clipY - (KEEPER_PLACEMENT[keeper.shopId].feetY - KEEPER_PLACEMENT[keeper.shopId].height)) / 900) * 100}%`,
                  }}
                  onClick={tapKeeper}
                />
              )}
            </>
          }
        >
          <ArtDefs />
          <PaintedBackdrop
            zone={zone.id as 'platform' | 'waiting-room' | 'goods-yard'}
            weather={day.weather}
            season={calendarFor(day.day).season}
            restoreFraction={restoreFraction}
            villageFraction={village}
            bookstallOpen={!!save.shops['bert-bookstall']}
            bakeryOpen={!!save.shops['priya-bakery']}
            stoveLit={restore.stove}
            eventId={day.eventId}
            lendingShelf={hasLendingShelf(save)}
            loanCopiesIn={availableLoanBooks(save).length}
          />

          {/* The train itself, briefly: carriages roll in along the track,
              breathe steam, and are gone — the fantasy, kept gentle.
              Presentational only, keyed to each arrival. On a
              rail-replacement day one arrival is the red bus instead,
              rolling in along the platform to park by the station. */}
          {steamKey > 0 && zone.id !== 'waiting-room' && (
            day.busTrainIndex !== undefined && day.trainIndex - 1 === day.busTrainIndex ? (
              <g key={`bus-${steamKey}`} pointerEvents="none">
                <g className="anim-bus-arrive">
                  <BusSprite x={430} groundY={806} width={740} />
                </g>
              </g>
            ) : (
            <g key={`train-${steamKey}`} pointerEvents="none">
              <g className="anim-train-arrive">
                <TrainSprite x={150} railY={zone.id === 'goods-yard' ? 726 : 732} width={1180} />
              </g>
              <g filter="url(#steamBlur)">
                {/* Idle wisps from the chimney while she dwells. */}
                {[0, 1, 2].map((i) => (
                  <ellipse
                    key={i}
                    cx="292"
                    cy={zone.id === 'goods-yard' ? 452 : 458}
                    rx="12"
                    ry="8"
                    fill="#FFFFFF"
                    className="anim-kettle"
                    style={{ animationDelay: `${1.9 + i * 0.8}s` }}
                  />
                ))}
                <g className="anim-steam-burst">
                  <ellipse cx="300" cy="690" rx="150" ry="42" fill="#FFFFFF" opacity="0.5" />
                  <ellipse cx="440" cy="668" rx="110" ry="34" fill="#FFFFFF" opacity="0.42" />
                  <ellipse cx="190" cy="712" rx="96" ry="30" fill="#FFFFFF" opacity="0.45" />
                  <ellipse cx="260" cy="520" rx="90" ry="30" fill="#FFFFFF" opacity="0.45" />
                </g>
              </g>
            </g>
            )
          )}

          {/* The keeper behind the counter, once the lease is signed */}
          {keeperIn && keeper && <KeeperFigure shopId={keeper.shopId} />}

          {/* Passengers as painted villagers, stepping in from the train side */}
          <g>
            {active.map((p, i) => {
              const lane = laneFor(i);
              const spot = spotFor(i);
              const x = p.state === 'enquiring' ? spot + 26 : spot;
              const hash = [...p.id].reduce((a, ch) => a + ch.charCodeAt(0), 0);
              return (
                <g key={p.id} className="anim-passenger-in">
                  <SpriteFigure
                    x={x}
                    y={lane}
                    height={place.height * (p.characterId ? 1.04 : 1)}
                    trade={p.trade}
                    seed={hash}
                    facing={1}
                    festive={p.festive}
                  />
                </g>
              );
            })}
          </g>

          <PaperOverlay width={1600} height={900} />
        </Stage>

        {/* ----------------------------------------------------------- Chrome */}
        <div className="chrome">
        {/* Top-left: weather and stamp cards */}
        <div className="tl">
          <div className="chip chip-weather">
            <WeatherGlyph weather={day.weather} size={32} />
            <span>{w.label}</span>
          </div>
          {save.stamps.length > 0 && (
            <div className="chip chip-stamp">
              <span>{STAMP_BY_ID[save.stamps[save.stamps.length - 1]]?.station ?? 'STAMPS'}</span>
              <b>{save.stamps.length}/{STAMPS.length}</b>
            </div>
          )}
          {/* Trains today: filled pips have been and gone. On a
              rail-replacement day the bus arrival gets a red pip. */}
          <div className="chip chip-trains" aria-label={`Arrival ${Math.min(day.trainIndex + 1, day.trains)} of ${day.trains}${day.busTrainIndex !== undefined ? ', one of them the replacement bus' : ''}`}>
            <span className="chip-trains-label">{day.busTrainIndex !== undefined ? 'Trains + bus' : 'Trains'}</span>
            <span className="train-pips">
              {Array.from({ length: day.trains }, (_, i) => (
                <span
                  key={i}
                  className={`train-pip${i === day.busTrainIndex ? ' bus' : ''}${i < day.trainIndex ? ' done' : i === day.trainIndex ? ' now' : ''}`}
                >
                  {i === day.busTrainIndex ? 'BUS' : ''}
                </span>
              ))}
            </span>
          </div>
          {keeperIn && keeper && keeperOrder && (
            <div className={`chip chip-order${keeperOrder.done ? ' done' : ''}`} title={askLine(keeper, keeperOrder)}>
              <span>
                {CHARACTER_BY_ID[keeper.characterId]?.name.split(' ')[0]}’s order: {orderLabel(keeperOrder)}
              </span>
            </div>
          )}
        </div>

        {/* Top-right: takings and purse */}
        <div className="tr">
          <div className="purse-row">
            <span className="purse-figure">
              <span className="purse-gain">
                {day.takings.reduce((a, t) => a + t.amount, 0) > 0 ? '+' : ''}
                {day.takings.reduce((a, t) => a + t.amount, 0)}
              </span>
              <span className="purse-caption">today</span>
            </span>
            <Coin size={15} />
            <span className="purse-figure">
              <span className="purse-total">{save.purse}</span>
              <span className="purse-caption">in the tin</span>
            </span>
            <Coin size={15} />
          </div>
          <Tag tone="blue">{done ? 'Last Train In' : zone.name.replace('Hollybush Station — ', '')}</Tag>
          <div className="daychip">{dayChipLabel(day.day)}</div>
        </div>

        {/* Right: the trade ribbon column */}
        <div className="ribbons" role="list" aria-label="Trades">
          {RIBBON_ORDER.map((trade) => {
            const meta = TRADE_META[trade];
            const count = shelfCount(save, trade);
            const chance = sellChance(save, day, trade);
            const bare = sellChance(bareSave, bareDay, trade);
            const delta = Math.round((chance - bare) * 100);
            return (
              <div className="ribbon" key={trade} role="listitem" aria-label={`${meta.label}: ${count} shelved, ${Math.round(chance * 100)} percent find something`}>
                <span className="ribbon-n">{count}</span>
                <span className="ribbon-body" style={{ background: meta.colour }}>
                  <TradeBadge trade={trade} size={44} />
                  <span className="ribbon-label">{meta.short.toUpperCase()}</span>
                </span>
                <span className="ribbon-chance">
                  {Math.round(chance * 100)}% find
                </span>
                <span
                  className={`ribbon-delta ${delta >= 0 ? 'up' : 'down'}`}
                  title="Lift from the station itself — restores, weather, word of mouth"
                >
                  {delta >= 0 ? '+' : ''}
                  {delta} lift
                </span>
              </div>
            );
          })}
        </div>

        {/* Bottom-left: scrapbook tabs */}
        <div className="bl">
          <ScrapTab n={1} label="Notice board" icon={<TabGlyph which="notice" />} onClick={() => send({ type: 'OVERLAY', overlay: 'village' })} />
          <ScrapTab n={2} label="Journal" badge={unreadLetters(save) + unreadLoanNotes(save)} icon={<TabGlyph which="journal" />} onClick={() => send({ type: 'OVERLAY', overlay: 'book' })} />
          <ScrapTab n={3} label="Workshop" icon={<TabGlyph which="workshop" />} onClick={() => send({ type: 'OVERLAY', overlay: 'workshop' })} />
          <ScrapTab n={4} label="The station" icon={<TabGlyph which="station" />} onClick={() => send({ type: 'OVERLAY', overlay: 'store' })} />
        </div>

        {/* Bottom-centre: the day actions */}
        <div className="bc">
          {noMorePassengers && day.trainIndex < day.trains && (
            <button
              className="btn btn-brass"
              onClick={() => send({ type: 'TRAIN' })}
            >
              {day.trainIndex === day.busTrainIndex
                ? `The bus is due (${day.trains - day.trainIndex} left)`
                : `Next train in (${day.trains - day.trainIndex} left)`}
            </button>
          )}
          {done && (
            <button className="btn btn-green" onClick={() => send({ type: 'CLOSE_UP' })}>
              Close up for the day
            </button>
          )}
          {!done && (
            <div className="hint">
              {active.length > 0
                ? 'Tap a bubble: dots to let them browse, words to recommend something.'
                : day.trainIndex === day.busTrainIndex
                  ? 'Nobody waiting. Call the replacement bus when you are ready.'
                  : `Nobody waiting in the ${zone.id === 'waiting-room' ? 'waiting room' : zone.id === 'goods-yard' ? 'goods yard' : 'platform'}. Call the next train when you are ready.`}
            </div>
          )}
        </div>

        {state.notice && <div className="toast">{state.notice}</div>}
        </div>
      </div>
    </div>
  );
}