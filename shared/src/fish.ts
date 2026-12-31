import {
  FISHING_ROD_ID, STURDY_ROD_ID, GOLD_ROD_ID, DIAMOND_ROD_ID,
  WOODEN_AXE_ID, WOODEN_PICKAXE_ID, WOODEN_SWORD_ID,
  STONE_AXE_ID, STONE_PICKAXE_ID, STONE_SWORD_ID,
  GOLD_AXE_ID, GOLD_PICKAXE_ID, GOLD_SWORD_ID,
  DIAMOND_AXE_ID, DIAMOND_PICKAXE_ID, DIAMOND_SWORD_ID,
} from './crafting';
import { LoadoutBonus, NO_LOADOUT_BONUS } from './loadouts';

/**
 * Species caught while fishing. Each has its own body/tail color (drawn as
 * a pixel-art icon client-side, see `drawFishIcon` in Renderer.ts) and a
 * catch `weight` — higher weight means more common. Caught fish land in the
 * inventory/hotbar like any other item rather than being auto-eaten.
 */
export type FishRarity = 'common' | 'uncommon' | 'rare' | 'legendary';

export interface FishColor {
  body: string;
  tail: string;
}

export interface FishSpecies {
  id: string; // Also the inventory item type
  name: string;
  rarity: FishRarity;
  weight: number; // Relative catch odds
  color: FishColor;
  /**
   * Only bites through the ice of a frozen tundra lake (see World.ts's
   * isFrozenLake) — and only there: ice fishing draws from these alone plus
   * the ordinary commons, so the trek north is the only way to land one.
   */
  frozenOnly?: boolean;
}

export const FISH_SPECIES: FishSpecies[] = [
  {
    id: 'fish_silverfin',
    name: 'Silverfin',
    rarity: 'common',
    weight: 40,
    color: { body: '#dff0e8', tail: '#a9cfc4' },
  },
  {
    id: 'fish_olive_perch',
    name: 'Olive Perch',
    rarity: 'common',
    weight: 35,
    color: { body: '#8a9b5e', tail: '#647142' },
  },
  {
    id: 'fish_bluegill',
    name: 'Bluegill',
    rarity: 'uncommon',
    weight: 16,
    color: { body: '#7b93a8', tail: '#54707f' },
  },
  {
    id: 'fish_crimson_snapper',
    name: 'Crimson Snapper',
    rarity: 'rare',
    weight: 6,
    color: { body: '#d9695c', tail: '#a13d33' },
  },
  {
    id: 'fish_koi',
    name: 'Koi',
    rarity: 'rare',
    weight: 5,
    color: { body: '#e8935a', tail: '#c06a35' },
  },
  {
    id: 'fish_golden_carp',
    name: 'Golden Carp',
    rarity: 'legendary',
    weight: 2,
    color: { body: '#e0c15a', tail: '#b89638' },
  },
  {
    id: 'fish_amethyst_eel',
    name: 'Amethyst Eel',
    rarity: 'legendary',
    weight: 1,
    color: { body: '#a879c9', tail: '#7a4f9c' },
  },
  {
    id: 'fish_frost_pike',
    name: 'Frost Pike',
    rarity: 'rare',
    weight: 14,
    color: { body: '#cfe6f2', tail: '#86afc8' },
    frozenOnly: true,
  },
  {
    id: 'fish_glacier_char',
    name: 'Glacier Char',
    rarity: 'legendary',
    weight: 4,
    color: { body: '#e9a3a8', tail: '#b9676f' },
    frozenOnly: true,
  },
];

export const FISH_SPECIES_BY_ID: Record<string, FishSpecies> = Object.fromEntries(
  FISH_SPECIES.map((f) => [f.id, f]),
);

// ── Rods ─────────────────────────────────────────────────────────────────────

export interface RodStats {
  /** Multiplier on the wait for a bite — lower is quicker. */
  wait: number;
  /** Extra seconds to reel in once something bites. */
  reelBonus: number;
  /** Multiplier on the odds of anything rarer than a common fish, and of the best treasure. */
  luck: number;
  /** Chance a catch is treasure rather than a fish. */
  treasure: number;
}

export const ROD_STATS: Record<string, RodStats> = {
  [FISHING_ROD_ID]: { wait: 1, reelBonus: 0, luck: 1, treasure: 0.08 },
  [STURDY_ROD_ID]: { wait: 0.85, reelBonus: 0.1, luck: 1.3, treasure: 0.1 },
  [GOLD_ROD_ID]: { wait: 0.7, reelBonus: 0.2, luck: 1.6, treasure: 0.12 },
  [DIAMOND_ROD_ID]: { wait: 0.55, reelBonus: 0.3, luck: 2, treasure: 0.14 },
};

/** True if `itemId` is a fishing rod of any tier. */
export function isFishingRod(itemId: string | null | undefined): itemId is string {
  return !!itemId && Object.prototype.hasOwnProperty.call(ROD_STATS, itemId);
}

/** Seconds a hooked catch stays on the line before it gets away — the rarer, the quicker. */
export const REEL_WINDOW: Record<FishRarity, number> = { common: 1.1, uncommon: 0.95, rare: 0.8, legendary: 0.7 };

// ── Catches ──────────────────────────────────────────────────────────────────

/** What's on the end of the line. */
export interface Catch {
  itemId: string;
  count: number;
  rarity: FishRarity;
  kind: 'fish' | 'treasure' | 'tool';
}

function pickWeighted<T>(pool: T[], weightOf: (entry: T) => number, rng: () => number): T {
  const total = pool.reduce((sum, e) => sum + weightOf(e), 0);
  let roll = rng() * total;
  for (const entry of pool) {
    roll -= weightOf(entry);
    if (roll <= 0) return entry;
  }
  return pool[pool.length - 1];
}

/**
 * Picks a fish species, weighted by rarity — call once per catch. `frozen`
 * is true when the line went through the ice of a frozen tundra lake: those
 * catches draw from the common species plus the frozen-only ones, while open
 * water never yields a frozen-only species. `luck` scales the odds of
 * everything above common (see RodStats).
 */
export function pickRandomFish(rng: () => number = Math.random, frozen = false, luck = 1): FishSpecies {
  const pool = FISH_SPECIES.filter((f) => (frozen ? f.frozenOnly || f.rarity === 'common' : !f.frozenOnly));
  return pickWeighted(pool, (f) => f.weight * (f.rarity === 'common' ? 1 : luck), rng);
}

/** Treasure a line can snag instead of a fish. `lucky` entries' weights scale with the rod's luck. */
const TREASURE_CATCHES: { itemId: string; weight: number; min: number; max: number; rarity: FishRarity; lucky?: boolean }[] = [
  { itemId: 'stone', weight: 22, min: 3, max: 6, rarity: 'common' },
  { itemId: 'string', weight: 20, min: 1, max: 3, rarity: 'common' },
  { itemId: 'gold', weight: 30, min: 1, max: 3, rarity: 'uncommon' },
  { itemId: 'diamond', weight: 8, min: 1, max: 1, rarity: 'rare', lucky: true },
];
/** Weight of a whole tool in the same draw — the rarest thing in the water. */
const TOOL_WEIGHT = 4;

/** Which tier a fished-up tool is. */
const TOOL_TIERS: { weight: number; tools: string[] }[] = [
  { weight: 70, tools: [STONE_AXE_ID, STONE_PICKAXE_ID, STONE_SWORD_ID] },
  { weight: 25, tools: [GOLD_AXE_ID, GOLD_PICKAXE_ID, GOLD_SWORD_ID] },
  { weight: 5, tools: [DIAMOND_AXE_ID, DIAMOND_PICKAXE_ID, DIAMOND_SWORD_ID] },
];

/** Each kind of tool, worst to best. */
const TOOL_LADDERS = [
  [WOODEN_AXE_ID, STONE_AXE_ID, GOLD_AXE_ID, DIAMOND_AXE_ID],
  [WOODEN_PICKAXE_ID, STONE_PICKAXE_ID, GOLD_PICKAXE_ID, DIAMOND_PICKAXE_ID],
  [WOODEN_SWORD_ID, STONE_SWORD_ID, GOLD_SWORD_ID, DIAMOND_SWORD_ID],
];

/** True if `owns` already covers `toolId`, or a better tool of the same kind. */
function toolIsOutclassed(toolId: string, owns: (itemId: string) => boolean): boolean {
  const ladder = TOOL_LADDERS.find((l) => l.includes(toolId));
  return !!ladder && ladder.slice(ladder.indexOf(toolId)).some(owns);
}

/**
 * Decides what has just taken the bait. A tool is only ever one that would be
 * an upgrade for this player; if the tier rolled has none, a handful of gold
 * comes up instead. `bonus` is the angler's loadout, on top of the rod's stats.
 */
export function pickCatch(
  rodId: string,
  frozen: boolean,
  owns: (itemId: string) => boolean,
  rng: () => number = Math.random,
  bonus: Pick<LoadoutBonus, 'fishingLuck' | 'fishingTreasure'> = NO_LOADOUT_BONUS,
): Catch {
  const rod = ROD_STATS[rodId] ?? ROD_STATS[FISHING_ROD_ID];
  const luck = rod.luck * bonus.fishingLuck;
  if (rng() >= rod.treasure * bonus.fishingTreasure) {
    const fish = pickRandomFish(rng, frozen, luck);
    return { itemId: fish.id, count: 1, rarity: fish.rarity, kind: 'fish' };
  }

  const tool = { itemId: 'tool', weight: TOOL_WEIGHT, min: 1, max: 1, rarity: 'legendary' as FishRarity, lucky: true };
  const picked = pickWeighted([...TREASURE_CATCHES, tool], (t) => t.weight * (t.lucky ? luck : 1), rng);
  if (picked !== tool) {
    const count = picked.min + Math.floor(rng() * (picked.max - picked.min + 1));
    return { itemId: picked.itemId, count, rarity: picked.rarity, kind: 'treasure' };
  }

  const tier = pickWeighted(TOOL_TIERS, (t) => t.weight, rng);
  const upgrades = tier.tools.filter((id) => !toolIsOutclassed(id, owns));
  if (upgrades.length === 0) return { itemId: 'gold', count: 4, rarity: 'rare', kind: 'treasure' };
  return { itemId: upgrades[Math.floor(rng() * upgrades.length)], count: 1, rarity: 'legendary', kind: 'tool' };
}
