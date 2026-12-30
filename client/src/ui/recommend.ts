/**
 * Picks the few crafts worth putting in front of the player, from what they
 * are and aren't carrying — pure logic, no drawing. The corner crafting panel
 * shows these (see HUD.craftPanel); its dropdown lists everything affordable.
 */
import {
  RECIPES,
  Recipe,
  canAfford,
  GEAR_IDS,
  CRAFTING_BENCH_ID,
  WALL_ID,
  CHEST_ID,
  BEDROLL_ID,
  WOODEN_AXE_ID,
  WOODEN_PICKAXE_ID,
  WOODEN_SWORD_ID,
  WOODEN_ARMOR_ID,
  STONE_AXE_ID,
  STONE_PICKAXE_ID,
  STONE_SWORD_ID,
  STONE_ARMOR_ID,
  GOLD_AXE_ID,
  GOLD_PICKAXE_ID,
  GOLD_SWORD_ID,
  GOLD_ARMOR_ID,
  DIAMOND_AXE_ID,
  DIAMOND_PICKAXE_ID,
  DIAMOND_SWORD_ID,
  DIAMOND_ARMOR_ID,
  FISHING_ROD_ID,
  STURDY_ROD_ID,
  GOLD_ROD_ID,
  DIAMOND_ROD_ID,
  TORCH_ID,
  COOKED_MEAT_ID,
  BACKPACK_ID,
  WOODEN_HOE_ID,
  WATERING_CAN_ID,
  BERRY_SEED_ID,
  WHEAT_SEED_ID,
  CARROT_SEED_ID,
  PUMPKIN_SEED_ID,
  CARROT_CAKE_ID,
  PUMPKIN_SOUP_ID,
  BREAD_ID,
  WATER_FLASK_ID,
  ICE_PACK_ID,
  MUSHROOM_STEW_ID,
  BANDAGE_ID,
  FUR_COAT_ID,
  TITAN_ARMOR_ID,
  RAFT_ID,
  DOOR_ID,
} from '@io-game/shared';

const CAMPFIRE_ID = 'campfire';

/**
 * Most useful first. Upgrades can safely lead the list: one is only ever
 * considered once the tool it's made from is owned (see recommendRecipes),
 * so a new player still starts at the wooden pickaxe. A recipe missing from
 * here is still recommendable, just after everything that's listed.
 */
const PRIORITY = [
  TITAN_ARMOR_ID,
  DIAMOND_PICKAXE_ID, DIAMOND_SWORD_ID, DIAMOND_ARMOR_ID, DIAMOND_AXE_ID,
  GOLD_PICKAXE_ID, GOLD_SWORD_ID, GOLD_ARMOR_ID, GOLD_AXE_ID,
  STONE_PICKAXE_ID, STONE_AXE_ID, STONE_SWORD_ID, STONE_ARMOR_ID,
  WOODEN_PICKAXE_ID, WOODEN_AXE_ID, WOODEN_SWORD_ID,
  CAMPFIRE_ID, BACKPACK_ID, FUR_COAT_ID, WOODEN_ARMOR_ID, CRAFTING_BENCH_ID,
  COOKED_MEAT_ID, PUMPKIN_SOUP_ID, CARROT_CAKE_ID, MUSHROOM_STEW_ID, BREAD_ID, WATER_FLASK_ID, BANDAGE_ID,
  DIAMOND_ROD_ID, GOLD_ROD_ID, STURDY_ROD_ID, FISHING_ROD_ID, BEDROLL_ID, CHEST_ID, TORCH_ID, RAFT_ID,
  WOODEN_HOE_ID, WATERING_CAN_ID, ICE_PACK_ID, WALL_ID, DOOR_ID,
  CARROT_SEED_ID, PUMPKIN_SEED_ID, BERRY_SEED_ID, WHEAT_SEED_ID,
];
const RANK = new Map(PRIORITY.map((id, i) => [id, i]));

/** How far down the order a craft drops for needing a station that isn't in reach. */
const LOCKED_PENALTY = 8;
/** How far it drops per one already carried, for things worth having several of. */
const STOCKED_PENALTY = 3;
/** How much one place in PRIORITY is worth against gathering progress (0..1). */
const RANK_WEIGHT = 0.015;

/** Gear id → the gear made out of it (wooden axe → stone axe), read off the recipes. */
const UPGRADE_OF = new Map<string, string>();
for (const r of RECIPES) {
  for (const item of Object.keys(r.cost)) if (GEAR_IDS.has(item)) UPGRADE_OF.set(item, r.id);
}

export interface CraftContext {
  nearBench: boolean;
  nearFire: boolean;
  /** Recipe being crafted right now, if any — always kept in the list, on top. */
  craftingId: string | null;
}

/**
 * The best `limit` crafts for this inventory: ones the player can pay for,
 * most useful first, then — if that doesn't fill the list — the ones they're
 * closest to having the materials for. Gear that's already owned or
 * outclassed, and stations already carried or in reach, are left out.
 */
export function recommendRecipes(inventory: Record<string, number>, ctx: CraftContext, limit: number): Recipe[] {
  const has = (id: string): boolean => (inventory[id] ?? 0) > 0;

  // The craft under way counts as owned: its ingredients are already gone, so
  // otherwise upgrading an axe would suggest making the old one again.
  const ownsOrBetter = (id: string): boolean => {
    for (let at: string | undefined = id; at; at = UPGRADE_OF.get(at)) {
      if (has(at) || at === ctx.craftingId) return true;
    }
    return false;
  };

  const locked = (r: Recipe): boolean =>
    (!!r.requiresBench && !ctx.nearBench) || (!!r.requiresCampfire && !ctx.nearFire);

  const worthMaking = (r: Recipe): boolean => {
    if (r.id === ctx.craftingId) return false; // Added separately, on top
    if (GEAR_IDS.has(r.id) && ownsOrBetter(r.id)) return false;
    if (r.placeAs && r.id !== WALL_ID && r.id !== DOOR_ID && has(r.id)) return false;
    if (r.id === CRAFTING_BENCH_ID && ctx.nearBench) return false;
    if (r.id === CAMPFIRE_ID && ctx.nearFire) return false;
    // An upgrade isn't a next step until there's something to upgrade.
    return Object.keys(r.cost).every((item) => !GEAR_IDS.has(item) || has(item));
  };

  const candidates = RECIPES.filter(worthMaking);
  const affordable = candidates.filter((r) => canAfford(r, inventory));

  // Materials in hand but no station: the station itself is the best craft.
  const wanted = new Set<string>();
  for (const r of affordable) {
    if (!locked(r)) continue;
    wanted.add(r.requiresBench ? CRAFTING_BENCH_ID : CAMPFIRE_ID);
  }

  const rank = (r: Recipe): number => {
    if (wanted.has(r.id)) return r.id === CRAFTING_BENCH_ID ? -2 : -1;
    const base = RANK.get(r.id) ?? PRIORITY.length;
    const stocked = GEAR_IDS.has(r.id) ? 0 : Math.min(5, inventory[r.id] ?? 0);
    return base + stocked * STOCKED_PENALTY + (locked(r) ? LOCKED_PENALTY : 0);
  };

  // Share of the raw materials gathered. The tool being upgraded is always
  // owned by this point, so counting it would flatter every upgrade.
  const progress = (r: Recipe): number => {
    const mats = Object.entries(r.cost).filter(([item]) => !GEAR_IDS.has(item));
    const sum = mats.reduce((s, [item, need]) => s + Math.min(1, (inventory[item] ?? 0) / need), 0);
    return mats.length > 0 ? sum / mats.length : 1;
  };
  const closeness = (r: Recipe): number => progress(r) - rank(r) * RANK_WEIGHT;

  const active = RECIPES.filter((r) => r.id === ctx.craftingId);
  const ready = [...affordable].sort((a, b) => rank(a) - rank(b));
  const goals = candidates
    .filter((r) => !affordable.includes(r))
    .sort((a, b) => closeness(b) - closeness(a));
  return [...active, ...ready, ...goals].slice(0, limit);
}
