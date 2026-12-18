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

/**
 * Picks a fish species, weighted by rarity — call once per catch. `frozen`
 * is true when the line went through the ice of a frozen tundra lake: those
 * catches draw from the common species plus the frozen-only ones, while open
 * water never yields a frozen-only species.
 */
export function pickRandomFish(rng: () => number = Math.random, frozen = false): FishSpecies {
  const pool = FISH_SPECIES.filter((f) => (frozen ? f.frozenOnly || f.rarity === 'common' : !f.frozenOnly));
  const total = pool.reduce((sum, f) => sum + f.weight, 0);
  let roll = rng() * total;
  for (const species of pool) {
    roll -= species.weight;
    if (roll <= 0) return species;
  }
  return pool[pool.length - 1];
}
