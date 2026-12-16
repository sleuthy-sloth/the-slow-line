import { useEffect, useMemo, useRef, useState } from 'react';
import type { Action, GameState } from '../sim/reducer';
import type { Trade } from '../sim/types';
import { RULES, shelfCount, sellChance } from '../sim/rules';
import { ZONE_BY_ID } from '../sim/content/zones';
import { WEATHER } from '../sim/content/weather';
import { RIBBON_ORDER, TRADE_META } from '../sim/content/trades';
import { STAMP_BY_ID } from '../sim/content/stamps';
import { Stage } from '../art/Stage';
import { ArtDefs, PaperOverlay } from '../art/defs';
import { PlatformZone } from '../art/zones/Platform';
import { WaitingRoomZone } from '../art/zones/WaitingRoom';
import { GoodsYardZone } from '../art/zones/GoodsYard';
import { Figure } from '../art/Crowd';
import { Bubble, Tag } from './Bubble';
import { Coin, ScrapTab, TabGlyph, TradeBadge, WeatherGlyph } from './icons';

/**
 * The zone screen: the diorama, the passengers, and the persistent chrome —
 * coins top-right, the trade ribbon column down the right, and the scrapbook
 * tabs bottom-left, as in the reference.
 */
export function ZoneScreen({
  state,
  send,
}: {
  state: GameState;
  send: (a: Action) => void;
}) {
  const save = state.save;
  const day = save.saves;
  const zone = day ? ZONE_BY_ID[day.zone] : ZONE_BY_ID.platform;

  const [frame, setFrame] = useState(0);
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

  const active = useMemo(
    () =>
      (day?.passengers ?? []).filter((p) => p.state === 'browsing' || p.state === 'enquiring'),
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

  // Arrival bookkeeping and patience.
  useEffect(() => {
    const now = Date.now();
    for (const p of active) {
      if (!arrivedAt.current[p.id]) arrivedAt.current[p.id] = now;
    }
  }, [active]);

  // Bring the next train in after a few beats, and let bored passengers go.
  useEffect(() => {
    if (!day || state.enquiryFor || state.dialogue || state.overlay !== 'none') return;
    const t = window.setTimeout(() => {
      if (!day) return;
      if (day.passengers.some((p) => p.state === 'browsing' || p.state === 'enquiring')) {
        // Somebody has waited too long.
        const now = Date.now();
        const stale = day.passengers.find(
          (p) =>
            (p.state === 'browsing' || p.state === 'enquiring') &&
            arrivedAt.current[p.id] &&
            now - arrivedAt.current[p.id] > 24000
        );
        if (stale && !state.enquiryFor) {
          send({ type: 'CLOSE_ENQUIRY' });
          send({ type: 'LEAVE', passengerId: stale.id });
        }
        return;
      }
      if (day.trainIndex < day.trains && !day.closed) {
        send({ type: 'TRAIN' });
      }
    }, 2600);
    return () => window.clearTimeout(t);
  }, [day, state.enquiryFor, state.dialogue, state.overlay, send, active.length]);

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
  const cat = save.decor.includes('marmalade-cat');

  const done = active.length === 0 && day.trainIndex >= day.trains;
  const noMorePassengers = active.length === 0;

  const bareSave = { ...save, shelves: {}, decor: [], shops: {} };
  const bareDay = { ...day, glimmer: { reading: 0, refreshment: 0, comfort: 0, souvenir: 0 } };

  const trading = ['reading', 'refreshment', 'comfort', 'souvenir'] as Trade[];

  // Speech bubbles live in an HTML layer over the diorama so their words stay
  // legible at any screen size.
  const bubbles = active.map((p, i) => {
    const spot = 760 + ((i * 47) % 420);
    const x = Math.min(Math.max(spot - 80, 150), 1180);
    const y = 300 + (i % 2) * 30;
    const talking = p.state === 'enquiring';
    return (
      <Bubble
        key={p.id}
        x={x}
        y={y}
        width={talking ? 270 : 190}
        height={talking ? 130 : 78}
        rotate={(i % 2 === 0 ? -1 : 1) * 1.6}
        onClick={() => {
          if (talking) send({ type: 'OPEN_ENQUIRY', passengerId: p.id });
          else send({ type: 'BROWSE', passengerId: p.id });
        }}
      >
        {talking && p.enquiry ? (
          <div className="bubble-wants">
            <div className="bubble-lead">{p.enquiry.bubble}</div>
            <div className="bubble-ask">
              {p.enquiry.wants.map((wnt) => `“${wnt.says}”`).join(' · ')}
            </div>
            <div className="bubble-cta">Tap to recommend something</div>
          </div>
        ) : (
          <div className="bubble-idle">
            <span className="bubble-dots">···</span>
            <TradeBadge trade={p.trade} size={34} />
            {p.stack.length > 0 && <span className="bubble-count">{p.stack.length}</span>}
          </div>
        )}
      </Bubble>
    );
  });

  return (
    <div className="screen zonescreen">
      <div className="frame">
        <Stage overlay={bubbles}>
          <ArtDefs />
          {zone.id === 'platform' && (
            <PlatformZone weather={day.weather} restore={restore} cat={cat} />
          )}
          {zone.id === 'waiting-room' && (
            <WaitingRoomZone
              weather={day.weather}
              restore={restore}
              bakeryOpen={!!save.shops['priya-bakery']}
            />
          )}
          {zone.id === 'goods-yard' && (
            <GoodsYardZone
              weather={day.weather}
              restore={restore}
              bookstallOpen={!!save.shops['bert-bookstall']}
            />
          )}

          {/* The train's parting breath of steam, on each arrival */}
          {steamKey > 0 && zone.id !== 'waiting-room' && (
            <g key={steamKey} pointerEvents="none" filter="url(#steamBlur)">
              <g className="anim-steam-burst">
                <ellipse cx="240" cy="716" rx="150" ry="42" fill="#FFFFFF" opacity="0.5" />
                <ellipse cx="380" cy="694" rx="110" ry="34" fill="#FFFFFF" opacity="0.42" />
                <ellipse cx="130" cy="736" rx="96" ry="30" fill="#FFFFFF" opacity="0.45" />
              </g>
            </g>
          )}

          {/* Passengers as paper-cut figures, walking in from the left */}
          <g>
            {active.map((p, i) => {
              const lane = 760 - (i % 2) * 16;
              const spot = 760 + ((i * 47) % 420);
              const x = p.state === 'enquiring' ? spot + 40 : spot;
              return (
                <g key={p.id} className="anim-passenger-in">
                  <Figure
                    x={x}
                    y={lane}
                    scale={0.95}
                    colors={p.colors}
                    hasHat={p.hasHat}
                    pose={p.state === 'enquiring' ? 1 : frame % 4}
                    facing={1}
                    notable={!!p.characterId}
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
          {save.stamps.slice(-2).map((id) => (
            <div className="chip chip-stamp" key={id}>
              <span>{STAMP_BY_ID[id]?.station ?? 'STAMP'}</span>
              <b>{save.stamps.length}/{save.stamps.length + 4}</b>
            </div>
          ))}
        </div>

        {/* Top-right: takings and purse */}
        <div className="tr">
          <div className="purse-row">
            <span className="purse-gain">
              {day.takings.reduce((a, t) => a + t.amount, 0) > 0 ? '+' : ''}
              {day.takings.reduce((a, t) => a + t.amount, 0)}
            </span>
            <Coin size={15} />
            <span className="purse-total">{save.purse}</span>
            <Coin size={15} />
            <span className="purse-bag" title="What is in the tin">
              <TabGlyph which="bags" />
            </span>
          </div>
          <Tag tone="blue">{done ? 'Last Train In' : 'In Shop'}</Tag>
          <div className="daychip">Day {day.day} of {RULES.finalDay}</div>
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
              <div className="ribbon" key={trade} role="listitem" title={meta.blurb}>
                <span className="ribbon-n">{count}</span>
                <span className="ribbon-body" style={{ background: meta.colour }}>
                  <TradeBadge trade={trade} size={44} />
                  <span className="ribbon-label">{meta.short.toUpperCase()}</span>
                </span>
                <span className={`ribbon-delta ${delta >= 0 ? 'up' : 'down'}`}>
                  {delta >= 0 ? '+' : ''}
                  {delta}
                </span>
              </div>
            );
          })}
        </div>

        {/* Bottom-left: scrapbook tabs */}
        <div className="bl">
          <ScrapTab n={1} label="Notice board" icon={<TabGlyph which="notice" />} onClick={() => send({ type: 'OVERLAY', overlay: 'village' })} />
          <ScrapTab n={2} label="Journal" icon={<TabGlyph which="journal" />} onClick={() => send({ type: 'OVERLAY', overlay: 'book' })} />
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
              Next train in ({(day.trains - day.trainIndex)} left)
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
                ? 'Click a bubble to help, or a passenger to let them browse.'
                : 'The platform is empty. Another train is on its way.'}
            </div>
          )}
        </div>

        {state.notice && <div className="toast">{state.notice}</div>}
        </div>
      </div>
    </div>
  );
}