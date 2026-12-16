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
  // Passengers spread along the platform so figures and bubbles never pile
  // up over the station roof. Slots are presentational only. In the waiting
  // room they stand inside, on the rug and floorboards, a touch smaller
  // for the room's scale; in the goods yard along the dock.
  const PLACEMENT: Record<string, { slots: number[]; lane: number; scale: number }> = {
    platform: { slots: [640, 790, 940, 1090, 1240, 700, 1010, 1170], lane: 760, scale: 0.95 },
    'waiting-room': { slots: [470, 600, 730, 860, 985, 540, 800, 930], lane: 722, scale: 0.8 },
    'goods-yard': { slots: [620, 770, 920, 1070, 1220, 690, 990, 1140], lane: 766, scale: 0.95 },
  };
  const place = PLACEMENT[zone.id] ?? PLACEMENT.platform;
  const spotFor = (i: number) =>
    place.slots[i % place.slots.length] + Math.floor(i / place.slots.length) * 36;
  const laneFor = (i: number) => place.lane - (i % 2) * 15;

  const bubbles = active.map((p, i) => {
    const talking = p.state === 'enquiring';
    const width = talking ? 224 : 116;
    const lane = laneFor(i);
    const px = spotFor(i) + (talking ? 26 : 0);
    // Small thought-bubble centred above the head, staggered by row.
    const x = Math.min(Math.max(px - width / 2, 24), 1600 - width - 130);
    const y = lane - (talking ? 252 : 196) - (i % 3) * 34;
    return (
      <Bubble
        key={p.id}
        x={x}
        y={y}
        width={width}
        height={talking ? 104 : 58}
        rotate={(i % 2 === 0 ? -1 : 1) * 1.2}
        onClick={() => {
          if (talking) send({ type: 'OPEN_ENQUIRY', passengerId: p.id });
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
        ) : (
          <div className="bubble-idle">
            <span className="bubble-dots">{'···'}</span>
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

          {/* The train itself, briefly: carriages roll in along the track,
              breathe steam, and are gone — the fantasy, kept gentle.
              Presentational only, keyed to each arrival. */}
          {steamKey > 0 && zone.id !== 'waiting-room' && (
            <g key={`train-${steamKey}`} pointerEvents="none">
              <g className="anim-train-arrive">
                {/* Locomotive */}
                <g transform="translate(120 618)">
                  <ellipse cx="150" cy="128" rx="330" ry="12" fill="rgba(46,58,63,0.20)" />
                  <rect x="0" y="34" width="196" height="62" rx="10" fill="#33473C" />
                  <rect x="0" y="34" width="196" height="62" rx="10" fill="url(#wallGrad)" />
                  <rect x="0" y="80" width="196" height="8" fill="#C9A45B" opacity="0.85" />
                  <rect x="150" y="-8" width="62" height="104" rx="6" fill="#2C3E34" />
                  <rect x="160" y="4" width="42" height="40" rx="4" fill="url(#glassWarmGradient)" />
                  <path d="M 142 -8 L 220 -8 L 212 -22 L 150 -22 Z" fill="#22302A" />
                  <rect x="18" y="2" width="17" height="36" rx="4" fill="#22302A" />
                  <path d="M 10 2 h 33 l -5 -12 h -23 Z" fill="#22302A" />
                  <circle cx="86" cy="22" r="13" fill="#3E5A4A" />
                  <rect x="-16" y="78" width="20" height="26" rx="4" fill="#8F503C" />
                  <circle cx="44" cy="108" r="21" fill="#22302A" /><circle cx="44" cy="108" r="8" fill="#55636A" />
                  <circle cx="112" cy="108" r="21" fill="#22302A" /><circle cx="112" cy="108" r="8" fill="#55636A" />
                  <circle cx="182" cy="112" r="16" fill="#22302A" /><circle cx="182" cy="112" r="6" fill="#55636A" />
                  <path d="M 44 108 L 112 108" stroke="#8A8F94" strokeWidth="5" strokeLinecap="round" />
                </g>
                {/* Two carriages with lamplit windows */}
                {[356, 742].map((cx, ci) => (
                  <g key={ci} transform={`translate(${cx} 612)`}>
                    <rect x="0" y="0" width="368" height="96" rx="12" fill={ci ? '#6E4A3A' : '#7A5240'} />
                    <rect x="0" y="0" width="368" height="96" rx="12" fill="url(#wallGrad)" />
                    <path d="M -8 2 Q 184 -26 376 2 L 376 14 Q 184 -12 -8 14 Z" fill="#3A3436" />
                    <rect x="0" y="66" width="368" height="7" fill="#C9A45B" opacity="0.8" />
                    {Array.from({ length: 6 }, (_, wi) => (
                      <g key={wi} transform={`translate(${26 + wi * 58} 20)`}>
                        <rect x="-17" y="-3" width="34" height="42" rx="5" fill="#2E3A3F" />
                        <rect x="-13" y="1" width="26" height="34" rx="3" fill="url(#glassWarmGradient)" />
                        <path d="M -13 1 h 7 q -2 17 0 34 h -7 Z M 13 1 h -7 q 2 17 0 34 h 7 Z" fill="#8F503C" opacity="0.65" />
                        {wi % 2 === 0 && <circle cx="2" cy="24" r="6" fill="rgba(46,58,63,0.55)" />}
                      </g>
                    ))}
                    <circle cx="52" cy="112" r="17" fill="#22302A" /><circle cx="52" cy="112" r="6.4" fill="#55636A" />
                    <circle cx="316" cy="112" r="17" fill="#22302A" /><circle cx="316" cy="112" r="6.4" fill="#55636A" />
                  </g>
                ))}
              </g>
              <g filter="url(#steamBlur)">
                <g className="anim-steam-burst">
                  <ellipse cx="240" cy="716" rx="150" ry="42" fill="#FFFFFF" opacity="0.5" />
                  <ellipse cx="380" cy="694" rx="110" ry="34" fill="#FFFFFF" opacity="0.42" />
                  <ellipse cx="130" cy="736" rx="96" ry="30" fill="#FFFFFF" opacity="0.45" />
                  <ellipse cx="180" cy="600" rx="90" ry="30" fill="#FFFFFF" opacity="0.45" />
                </g>
              </g>
            </g>
          )}

          {/* Passengers as paper-cut figures, walking in from the left */}
          <g>
            {active.map((p, i) => {
              const lane = laneFor(i);
              const spot = spotFor(i);
              const x = p.state === 'enquiring' ? spot + 26 : spot;
              // A prop or two per passenger, stable per person: a bag, a
              // furled umbrella, a parcel under one arm, a scarf.
              const hash = [...p.id].reduce((a, ch) => a + ch.charCodeAt(0), 0);
              const prop = (['bag', 'umbrella', 'parcel', 'none'] as const)[hash % 4];
              return (
                <g key={p.id} className="anim-passenger-in">
                  <Figure
                    x={x}
                    y={lane}
                    scale={place.scale}
                    colors={p.colors}
                    hasHat={p.hasHat}
                    pose={p.state === 'enquiring' ? 1 : frame % 4}
                    facing={1}
                    notable={!!p.characterId}
                    scarf={hash % 5 === 2}
                    prop={prop}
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
          {/* Trains today: filled pips have been and gone */}
          <div className="chip chip-trains" aria-label={`Train ${Math.min(day.trainIndex + 1, day.trains)} of ${day.trains}`}>
            <span className="chip-trains-label">Trains</span>
            <span className="train-pips">
              {Array.from({ length: day.trains }, (_, i) => (
                <span key={i} className={`train-pip${i < day.trainIndex ? ' done' : i === day.trainIndex ? ' now' : ''}`} />
              ))}
            </span>
          </div>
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