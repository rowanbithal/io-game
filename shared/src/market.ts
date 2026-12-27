import { RECIPES } from './crafting';
import { FISH_SPECIES, FishRarity } from './fish';

// ── Market ───────────────────────────────────────────────────────────────────
// What the trading post's Market tab pays, in score, for anything a player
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
  meat: 3,
  leather: 6,
  fur: 8,
  string: 3,
  ice: 3,
  // Desert cactus — prickly to collect, so it sells for a lot.
  cactus: 30,
  ice_pack: 10,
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
    prices[id] = Math.max(1, Math.round(sum * CRAFTED_MARKUP));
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
