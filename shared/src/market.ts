import { RECIPES } from './crafting';
import { FISH_SPECIES, FishRarity } from './fish';

// ── Market ───────────────────────────────────────────────────────────────────
// What the trading post's Market tab usually pays, in score, for anything a player
// carries (see HUD.drawMarketSpread and Game.handleMarketSell). Like the
// post's other offers it works from anywhere on the map.

// Raw goods have a fixed price; crafted goods are worth CRAFTED_MARKUP times
// what went into them (recursively — a stone axe counts the wooden axe it was
// upgraded from), so crafting before selling always pays a little extra.

const FISH_PRICE: Record<FishRarity, number> = { common: 4, uncommon: 8, rare: 20, legendary: 60 };

/** Score paid per unit for anything that isn't crafted. */
export const BASE_PRICES: Record<string, number> = {
  wood: 1,
  stone: 2,
  gold: 12,
  diamond: 60,
  berry: 1,
  mushroom: 2,
  wheat: 1,
  carrot: 2,
  pumpkin: 5,
  meat: 3,
  leather: 6,
  fur: 8,
  string: 3,
  ice: 3,
  // Desert cactus — prickly to collect, so it sells for a lot.
  cactus: 30,
  ice_pack: 10,
  // Boss trophies — one per kill, so they're worth a lot.
  frost_fang: 400,
  scarab_shell: 400,
  queen_silk: 400,
  ...Object.fromEntries(FISH_SPECIES.map((f) => [f.id, FISH_PRICE[f.rarity]])),
};

const CRAFTED_MARKUP = 1.25;

function computePrices(): Record<string, number> {
  const prices: Record<string, number> = { ...BASE_PRICES };
  const recipes = new Map(RECIPES.map((r) => [r.id, r]));
  const visiting = new Set<string>();
  const priceOf = (id: string): number => {
    if (prices[id] !== undefined) return prices[id];
    const recipe = recipes.get(id);
    if (!recipe || visiting.has(id)) return 0;
    visiting.add(id);
    let sum = 0;
    for (const [ing, n] of Object.entries(recipe.cost)) sum += priceOf(ing) * n;
    visiting.delete(id);
    prices[id] = Math.max(1, Math.round((sum * CRAFTED_MARKUP) / (recipe.makes ?? 1)));
    return prices[id];
  };
  for (const r of RECIPES) priceOf(r.id);
  return prices;
}

/** Score paid per unit of every sellable item. */
export const MARKET_PRICES: Record<string, number> = computePrices();

/** Sent client → server to sell `count` of `itemId` for score. */
export interface MarketSellRequest {
  itemId: string;
  count: number;
}

// ── Moving prices ────────────────────────────────────────────────────────────
// MARKET_PRICES above is each item's usual price. The live one drifts at
// random around it and falls as players sell (see server/src/Market.ts). The
// server owns the live prices; the maths of what a sale pays is shared, so the
// Sell button quotes exactly what the server hands over.

/** Seconds between two price moves, and so between two points on the graph. */
export const MARKET_TICK_SECONDS = 15;
/** How many past prices are kept per item — ten minutes' worth. */
export const MARKET_HISTORY_POINTS = 41;
/** However much is sold, a price never falls below this share of the usual one. */
export const MARKET_PRICE_FLOOR = 0.3;

/**
 * How far selling one unit pushes an item's price down, as a fraction: dearer
 * goods move more per unit, capped so that a single diamond sword doesn't
 * crash its own market.
 */
export function marketImpact(itemId: string): number {
  return Math.min(0.06, (MARKET_PRICES[itemId] ?? 0) / 2000);
}

/**
 * What selling `count` of an item pays with its price currently at `price`,
 * and the price it leaves behind. The price slides down smoothly over the
 * sale, so selling in one go or bit by bit pays the same.
 */
export function marketSale(itemId: string, price: number, count: number): { earned: number; priceAfter: number } {
  const floor = (MARKET_PRICES[itemId] ?? 0) * MARKET_PRICE_FLOOR;
  const k = marketImpact(itemId);
  if (floor <= 0 || k <= 0 || count <= 0) return { earned: 0, priceAfter: price };
  const untilFloor = Math.max(0, Math.log(price / floor) / k);
  const sliding = Math.min(count, untilFloor);
  const priceAfter = Math.max(floor, price * Math.exp(-k * sliding));
  const earned = (price * (1 - Math.exp(-k * sliding))) / k + (count - sliding) * floor;
  return { earned, priceAfter };
}

/** Server → client on joining: every item's past prices, oldest first (the last is the latest move), and its price right now. */
export interface MarketHistoryPayload {
  history: Record<string, number[]>;
  prices: Record<string, number>;
}

/**
 * Server → clients whenever prices change. `tick` marks the regular move,
 * which adds a point to every graph; otherwise it's just the item someone
 * has sold.
 */
export interface MarketPricesPayload {
  prices: Record<string, number>;
  tick: boolean;
}
