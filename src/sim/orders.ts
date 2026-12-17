import type { KeeperOrder, Save, Trade } from './types';
import { KEEPERS, KEEPER_BY_SHOP, type Keeper } from './content/keepers';
import { dayRng, pick } from './rng';
import { TRADE_META } from './content/trades';

/**
 * Daily keeper orders (roadmap #4). Each leased shop sets one order a
 * morning: sell `count` of a trade before close. Progress comes from
 * actual sales anywhere in the station — the keeper cares that the
 * station sold, not which counter it sold from. Completion pays a small
 * bonus from the keeper's tin immediately; an unserved order simply
 * expires at the next morning with a kind line and no penalty, no
 * streak, no debt. Orders are derived from the save seed, so a day is
 * reproducible and a reload never rerolls the ask.
 */

export interface OrderEvent {
  kind: 'completed';
  keeper: Keeper;
  order: KeeperOrder;
}

/** How many sales the keeper asks for, scaled to the stage of the run. */
export function orderCount(keeper: Keeper, day: number): number {
  if (keeper.shopId === 'priya-bakery') {
    if (day <= 5) return 3;
    if (day <= 9) return 4;
    return 5;
  }
  // Bert signs later; his crowd is smaller and so is the ask.
  if (day <= 10) return 3;
  return 4;
}

/** Coins from the keeper's tin when the order is served. */
export function orderBonus(count: number): number {
  // One coin per sale asked for. At twice that, econ-sim showed the
  // bonuses adding ~45 to a smart run's final purse (123 → 166) —
  // a second income, not a thank-you. This keeps it a thank-you.
  return count;
}

function makeOrder(save: Save, keeper: Keeper, day: number): KeeperOrder {
  const rng = dayRng(save.seed ^ (keeper.shopId === 'priya-bakery' ? 0x9e37 : 0x51f7), day * 613 + 17);
  // Mostly their own trade; sometimes a neighbour trade, for variety.
  const trade = rng() < 0.72 ? keeper.trade : pick(rng, keeper.altTrades);
  const count = orderCount(keeper, day);
  return { day, trade, count, progress: 0, done: false, bonus: orderBonus(count) };
}

/**
 * Make sure every leased keeper has today's order. Called on the
 * morning, on lease signing, and on opening the station (so a migrated
 * save picks orders up mid-run). Yesterday's unserved order is replaced
 * without comment here; the kind line is the UI's to show from
 * `missedYesterday` before this runs.
 */
export function ensureOrders(save: Save, day: number): Save {
  let orders = save.orders;
  let changed = false;
  for (const keeper of KEEPERS) {
    if (!save.shops[keeper.shopId]) continue;
    const current = orders[keeper.shopId];
    if (current && current.day === day) continue;
    if (!changed) {
      orders = { ...orders };
      changed = true;
    }
    orders[keeper.shopId] = makeOrder(save, keeper, day);
  }
  return changed ? { ...save, orders } : save;
}

/** Yesterday's order went unserved: the keeper has a kind word for it. */
export function missedYesterday(save: Save, day: number): { keeper: Keeper; line: string }[] {
  const out: { keeper: Keeper; line: string }[] = [];
  for (const keeper of KEEPERS) {
    if (!save.shops[keeper.shopId]) continue;
    const order = save.orders[keeper.shopId];
    if (order && order.day === day - 1 && !order.done) {
      const rng = dayRng(save.seed, day * 389 + (keeper.shopId === 'priya-bakery' ? 3 : 5));
      out.push({ keeper, line: pick(rng, keeper.missed) });
    }
  }
  return out;
}

/**
 * A sale happened. Advance any open order asking for that trade;
 * completing one pays the bonus into the purse straight away.
 */
export function noteOrderSold(
  save: Save,
  trade: Trade,
  day: number
): { save: Save; events: OrderEvent[] } {
  let next = save;
  const events: OrderEvent[] = [];
  for (const keeper of KEEPERS) {
    const order = next.orders[keeper.shopId];
    if (!order || order.day !== day || order.done || order.trade !== trade) continue;
    const progress = order.progress + 1;
    const done = progress >= order.count;
    const updated: KeeperOrder = { ...order, progress, done };
    next = {
      ...next,
      orders: { ...next.orders, [keeper.shopId]: updated },
      purse: done ? next.purse + order.bonus : next.purse,
    };
    if (done) events.push({ kind: 'completed', keeper, order: updated });
  }
  return { save: next, events };
}

/** Today's order for a shop, if the keeper is in residence. */
export function orderFor(save: Save, shopId: string, day: number): KeeperOrder | null {
  if (!save.shops[shopId]) return null;
  const order = save.orders[shopId];
  return order && order.day === day ? order : null;
}

/** Plain-words order for HUD and journal: "Sell 4 refreshment — 2 so far." */
export function orderLabel(order: KeeperOrder): string {
  const trade = TRADE_META[order.trade].label.toLowerCase();
  if (order.done) return `Sold ${order.count} ${trade}. Order served.`;
  return `Sell ${order.count} ${trade} today — ${Math.min(order.progress, order.count)} so far.`;
}

/** The keeper's own phrasing of today's ask. */
export function askLine(keeper: Keeper, order: KeeperOrder): string {
  return keeper.ask
    .replace('{count}', String(order.count))
    .replace('{trade}', TRADE_META[order.trade].label.toLowerCase());
}

/** A greeting for zone entry, rotating by day so it isn't a recording. */
export function greetingLine(save: Save, keeper: Keeper, day: number): string {
  const rng = dayRng(save.seed, day * 271 + (keeper.shopId === 'priya-bakery' ? 11 : 13));
  return pick(rng, keeper.greetings);
}

export function thanksLine(save: Save, keeper: Keeper, day: number): string {
  const rng = dayRng(save.seed, day * 337 + (keeper.shopId === 'priya-bakery' ? 7 : 9));
  return pick(rng, keeper.thanks);
}

export { KEEPER_BY_SHOP };
