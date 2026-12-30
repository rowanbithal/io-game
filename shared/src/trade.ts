import { CARROT_SEED_ID, PUMPKIN_SEED_ID } from './crafting';
import { FISH_SPECIES, FishRarity } from './fish';

/**
 * The trading post: a fixed set of one-way exchanges (see Game.handleTrade)
 * that turn farmable food — berries and wheat — into the hard materials
 * everything else is built from. Each offer moves one *batch* at a time
 * (give `give.amount` of `give.type`, get `get.amount` of `get.type`), the
 * same "pay the full cost, get the full result" shape a Recipe already has,
 * just without a craft timer — a trade is instant. The trading post's own
 * quantity stepper (see HUD.tradeQty) scales a batch up before it's sent,
 * so a single click can execute several batches of the same offer at once.
 */
export interface TradeOffer {
  id: string;
  give: { type: string; amount: number };
  get: { type: string; amount: number };
}

/** Upper bound on the quantity stepper / a single TradeRequest — a sanity clamp, not a balance decision. */
export const MAX_TRADE_QUANTITY = 9999;

/**
 * How many berries one unit of each material costs — the value anchor
 * every wheat rate below is derived from. Deliberately not a flat rate
 * scaled off the game's own RESOURCE_SCORE (wood 1 : stone 2 : gold 10 :
 * diamond 50, server-side only) — stone stays cheap and close to that same
 * ratio, but gold and diamond curve up far harder than 10:50 would
 * suggest. Trading should be a real alternative route to wood/stone, only
 * a slow supplementary trickle for gold, and never a substitute for
 * actually finding and mining a diamond — 300 berries is deliberately a
 * serious farming project, not a shortcut.
 *
 * Wheat is worth a flat quarter of a berry (4 wheat : 1 berry) rather than
 * getting its own independent rates — every wheat offer below just charges
 * 4x its berry counterpart's `give` for the same `get`, so the two stay in
 * lockstep if the berry rates above ever change.
 */
const WHEAT_PER_BERRY = 4;

/**
 * Fish trade as one pooled good rather than per species: an offer whose
 * `give.type` is ANY_FISH accepts any mix of caught fish (see
 * tradeGiveCount), spending the commonest first (see fishToSpend) so a
 * prized legendary is the last thing to go. A fish is worth 4 berries —
 * a catch takes a few seconds of waiting plus the walk to water, where a
 * berry is one swing at a bush.
 */
export const ANY_FISH = 'fish';
const BERRIES_PER_FISH = 4;

export const TRADE_OFFERS: TradeOffer[] = [
  { id: 'berry_wood', give: { type: 'berry', amount: 1 }, get: { type: 'wood', amount: 2 } },
  { id: 'berry_stone', give: { type: 'berry', amount: 1 }, get: { type: 'stone', amount: 1 } },
  { id: 'berry_gold', give: { type: 'berry', amount: 20 }, get: { type: 'gold', amount: 1 } },
  { id: 'berry_diamond', give: { type: 'berry', amount: 300 }, get: { type: 'diamond', amount: 1 } },
  // The only way to get a first carrot or pumpkin seed, bar a lucky treasure
  // chest: neither crop grows wild. After that a harvest supplies its own.
  { id: 'berry_carrot_seed', give: { type: 'berry', amount: 5 }, get: { type: CARROT_SEED_ID, amount: 3 } },
  { id: 'wheat_wood', give: { type: 'wheat', amount: 1 * WHEAT_PER_BERRY }, get: { type: 'wood', amount: 2 } },
  { id: 'wheat_stone', give: { type: 'wheat', amount: 1 * WHEAT_PER_BERRY }, get: { type: 'stone', amount: 1 } },
  { id: 'wheat_gold', give: { type: 'wheat', amount: 20 * WHEAT_PER_BERRY }, get: { type: 'gold', amount: 1 } },
  { id: 'wheat_diamond', give: { type: 'wheat', amount: 300 * WHEAT_PER_BERRY }, get: { type: 'diamond', amount: 1 } },
  { id: 'wheat_pumpkin_seed', give: { type: 'wheat', amount: 20 }, get: { type: PUMPKIN_SEED_ID, amount: 3 } },
  { id: 'fish_wood', give: { type: ANY_FISH, amount: 1 }, get: { type: 'wood', amount: 2 * BERRIES_PER_FISH } },
  { id: 'fish_stone', give: { type: ANY_FISH, amount: 1 }, get: { type: 'stone', amount: BERRIES_PER_FISH } },
  { id: 'fish_gold', give: { type: ANY_FISH, amount: 20 / BERRIES_PER_FISH }, get: { type: 'gold', amount: 1 } },
  { id: 'fish_diamond', give: { type: ANY_FISH, amount: 300 / BERRIES_PER_FISH }, get: { type: 'diamond', amount: 1 } },
];

const RARITY_ORDER: Record<FishRarity, number> = { common: 0, uncommon: 1, rare: 2, legendary: 3 };
/** Every fish species, commonest first — the order a fish trade spends them in. */
const FISH_SPEND_ORDER = [...FISH_SPECIES].sort(
  (a, b) => RARITY_ORDER[a.rarity] - RARITY_ORDER[b.rarity] || b.weight - a.weight,
);

/** How much of an offer's `give` type the inventory holds — every species summed for ANY_FISH. */
export function tradeGiveCount(type: string, inventory: Record<string, number>): number {
  if (type !== ANY_FISH) return inventory[type] ?? 0;
  return FISH_SPECIES.reduce((sum, f) => sum + (inventory[f.id] ?? 0), 0);
}

/**
 * Which items actually leave the inventory to pay `amount` of `type`:
 * just the one item for an ordinary offer, or for ANY_FISH a per-species
 * breakdown, commonest species first. Assumes the inventory can afford it.
 */
export function tradeSpend(type: string, amount: number, inventory: Record<string, number>): Record<string, number> {
  if (type !== ANY_FISH) return { [type]: amount };
  const spend: Record<string, number> = {};
  let left = amount;
  for (const f of FISH_SPEND_ORDER) {
    if (left <= 0) break;
    const take = Math.min(left, inventory[f.id] ?? 0);
    if (take > 0) {
      spend[f.id] = take;
      left -= take;
    }
  }
  return spend;
}

export const TRADE_OFFERS_BY_ID: Record<string, TradeOffer> = Object.fromEntries(
  TRADE_OFFERS.map((o) => [o.id, o]),
);

/** True if `inventory` holds enough of the offer's `give` item for `quantity` batches of it (default 1). */
export function canAffordTrade(offer: TradeOffer, inventory: Record<string, number>, quantity = 1): boolean {
  return tradeGiveCount(offer.give.type, inventory) >= offer.give.amount * quantity;
}
