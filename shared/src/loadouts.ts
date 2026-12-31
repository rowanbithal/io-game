import {
  WOODEN_AXE_ID, WOODEN_PICKAXE_ID, WOODEN_HOE_ID, WOODEN_SWORD_ID, WOODEN_ARMOR_ID,
  FISHING_ROD_ID, WATERING_CAN_ID, WHEAT_SEED_ID, CARROT_SEED_ID, TORCH_ID,
  BREAD_ID, BANDAGE_ID, COOKED_MEAT_ID,
} from './crafting';

// ── Starting loadouts ────────────────────────────────────────────────────────
// What a player picks on the main menu: the items every life starts with, and
// a bonus for the thing that loadout is about. The server applies both (see
// Game.giveStarterKit and its uses of LOADOUT_BONUSES); the menu only names
// them. Each has a looping preview clip at client/public/loadouts/<id>.mp4,
// recorded from the real game by client/scripts/record-loadouts.

export type LoadoutId = 'lumberjack' | 'miner' | 'farmer' | 'fisher' | 'fighter';

/** Every multiplier is 1, and every extra 0, for a player without that bonus. */
export interface LoadoutBonus {
  /** Multiplier on what a resource pays out, by drop type (stacks with the held tool's). */
  yield: Readonly<Record<string, number>>;
  /** Extra crops from each ripe farm plot picked. */
  extraCrops: number;
  /** Multiplier on the rod's luck: odds of everything rarer than a common fish, and of the best treasure. */
  fishingLuck: number;
  /** Multiplier on the rod's chance of treasure instead of a fish. */
  fishingTreasure: number;
  /** Multiplier on damage to animals, bosses and other players. */
  damage: number;
}

export interface Loadout {
  id: LoadoutId;
  name: string;
  /** Starting items in hotbar order: the main tool comes first. */
  items: readonly { id: string; count: number }[];
  /** A starting item that's already worn, if any. */
  armor?: string;
  bonus: LoadoutBonus;
  /** The bonus in words, for the menu. */
  bonusText: string;
}

export const NO_LOADOUT_BONUS: LoadoutBonus = { yield: {}, extraCrops: 0, fishingLuck: 1, fishingTreasure: 1, damage: 1 };

export const LOADOUTS: readonly Loadout[] = [
  {
    id: 'lumberjack',
    name: 'Lumberjack',
    items: [{ id: WOODEN_AXE_ID, count: 1 }, { id: 'wood', count: 15 }, { id: 'berry', count: 3 }],
    bonus: { ...NO_LOADOUT_BONUS, yield: { wood: 1.25 } },
    bonusText: '25% more wood from trees',
  },
  {
    id: 'miner',
    name: 'Miner',
    items: [{ id: WOODEN_PICKAXE_ID, count: 1 }, { id: 'stone', count: 10 }, { id: TORCH_ID, count: 1 }, { id: 'berry', count: 3 }],
    bonus: { ...NO_LOADOUT_BONUS, yield: { stone: 1.15, gold: 1.15, diamond: 1.15, ice: 1.15 } },
    bonusText: '15% more stone, ice, gold and diamond',
  },
  {
    id: 'farmer',
    name: 'Farmer',
    items: [{ id: WOODEN_HOE_ID, count: 1 }, { id: WATERING_CAN_ID, count: 1 }, { id: WHEAT_SEED_ID, count: 6 }, { id: CARROT_SEED_ID, count: 3 }, { id: BREAD_ID, count: 1 }],
    bonus: { ...NO_LOADOUT_BONUS, extraCrops: 1 },
    bonusText: '1 extra crop from every harvest',
  },
  {
    id: 'fisher',
    name: 'Fisherman',
    items: [{ id: FISHING_ROD_ID, count: 1 }, { id: BREAD_ID, count: 2 }],
    bonus: { ...NO_LOADOUT_BONUS, fishingLuck: 2, fishingTreasure: 1.5 },
    bonusText: 'Better odds of rare fish and treasure',
  },
  {
    id: 'fighter',
    name: 'Fighter',
    items: [{ id: WOODEN_SWORD_ID, count: 1 }, { id: WOODEN_ARMOR_ID, count: 1 }, { id: BANDAGE_ID, count: 2 }, { id: COOKED_MEAT_ID, count: 2 }],
    armor: WOODEN_ARMOR_ID,
    bonus: { ...NO_LOADOUT_BONUS, damage: 1.15 },
    bonusText: '15% more damage',
  },
];

export const DEFAULT_LOADOUT: LoadoutId = 'lumberjack';

/** The loadout with this id, or null for anything that isn't one (untrusted join request, old client). */
export function loadoutById(id: unknown): Loadout | null {
  return LOADOUTS.find((l) => l.id === id) ?? null;
}
