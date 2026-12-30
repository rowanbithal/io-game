import { CropType, StructureType } from './types';
import { DOOR_ID, RAFT_ID, TITAN_ARMOR_ID, FROST_FANG_ID, SCARAB_SHELL_ID, QUEEN_SILK_ID } from './companions';

/**
 * A craftable item. `cost` is keyed by the inventory item types the player
 * gathers (wood/stone/wheat) — or, for stone tools, the wooden tool they're
 * upgraded from. `placeAs` marks the result as a structure that gets placed
 * into the world rather than kept as a plain inventory item, `requiresBench`
 * gates the recipe behind standing near a crafting bench, and
 * `requiresCampfire` gates it behind standing near a campfire instead (see
 * Game.isNearFire) — used for cooking, not construction, so it's a separate
 * flag rather than reusing requiresBench.
 */
export interface Recipe {
  id: string; // Also the inventory item type the craft yields
  name: string;
  icon: string;
  cost: Record<string, number>;
  craftTime: number; // Seconds to craft
  makes?: number; // How many one craft yields, if more than 1
  placeAs?: StructureType;
  requiresBench?: boolean;
  requiresCampfire?: boolean;
}

export const CRAFTING_BENCH_ID = 'crafting_bench';

export const WOODEN_AXE_ID = 'wooden_axe';
export const WOODEN_PICKAXE_ID = 'wooden_pickaxe';
export const WOODEN_SWORD_ID = 'wooden_sword';

export const STONE_AXE_ID = 'stone_axe';
export const STONE_PICKAXE_ID = 'stone_pickaxe';
export const STONE_SWORD_ID = 'stone_sword';

// Gold tools: a third tier upgraded from the stone one, same as stone is
// upgraded from wood (see the recipes below) — gold is the rarer material
// (see shared/constants.ts's GOLD_SPAN and World.ts's DARK_FOREST_ROCK_CONFIG
// neighbor, DARK_FOREST gold veins), so this tier costs more and hits harder.
export const GOLD_AXE_ID = 'gold_axe';
export const GOLD_PICKAXE_ID = 'gold_pickaxe';
export const GOLD_SWORD_ID = 'gold_sword';

// Diamond tools: the top tier, upgraded from gold the same way gold is
// upgraded from stone. Diamonds only come from the far desert's deposits,
// and only a gold pickaxe can mine them — this is the endgame set.
export const DIAMOND_AXE_ID = 'diamond_axe';
export const DIAMOND_PICKAXE_ID = 'diamond_pickaxe';
export const DIAMOND_SWORD_ID = 'diamond_sword';

export const FISHING_ROD_ID = 'fishing_rod';
// Better rods, each upgraded from the one before like every other tool: they
// bite sooner, give longer to reel in, and pull up better catches (see
// fish.ts's ROD_STATS).
export const STURDY_ROD_ID = 'sturdy_rod';
export const GOLD_ROD_ID = 'gold_rod';
export const DIAMOND_ROD_ID = 'diamond_rod';

export const WALL_ID = 'wall';

// Armor: worn rather than held (see PlayerState.armor / EquipRequest), so a
// player can be wearing one of these while still holding a sword/tool in
// hand — a separate equip slot from the hotbar's single "held" item. Same
// three-tier progression as the tools above, upgraded the same way (see the
// recipes below).
export const WOODEN_ARMOR_ID = 'wooden_armor';
export const STONE_ARMOR_ID = 'stone_armor';
export const GOLD_ARMOR_ID = 'gold_armor';
export const DIAMOND_ARMOR_ID = 'diamond_armor';

// A placeable storage chest (see Game.handleChestOpen/handleChestMove) —
// holds up to CHEST_SLOTS item types for anyone who walks up to it. Unlike
// everything else a player builds it survives its owner's death (it's the
// one place to keep things safe from it), and is only cleared when they
// leave the server.
export const CHEST_ID = 'chest';

// The torch is the same kind of equip slot as armor — worn (in the off
// hand) rather than held, so it doesn't compete with the hotbar's held
// tool/weapon (see PlayerState.torch / EquipRequest). Unlike armor it burns
// out: once lit it only lasts TORCH_LIFETIME seconds before being consumed
// (see Game.tickTorch), so it's a cheap, disposable personal light rather
// than a permanent upgrade.
export const TORCH_ID = 'torch';

// Raw meat (a fox kill drop, see Game.processHarvest) has to be cooked at a
// campfire before it's edible — see the cooked_meat recipe below and
// shared/constants.ts's FOOD_ITEMS (raw meat is deliberately absent from it).
export const RAW_MEAT_ID = 'meat';
export const COOKED_MEAT_ID = 'cooked_meat';

// Leather: a fox kill's other drop alongside raw meat (see FOX_LEATHER_DROP
// in shared/constants.ts and Game.ts's processHarvest) — already tanned,
// unlike the meat, so it needs no campfire before it's usable in the
// backpack recipe below.
export const LEATHER_ID = 'leather';

// The backpack: the hotbar's only capacity upgrade (see HOTBAR_BACKPACK_SLOTS
// in shared/constants.ts and Game.ts's hotbarCapacity). Sewn from a fox's
// leather and a spider's string — one predator for the hide, the other for
// the thread. Worn the same toggled way as armor (see PlayerState.backpack)
// rather than simply owned — it has to actually be on to raise the cap.
export const BACKPACK_ID = 'backpack';

// ── Farming ──────────────────────────────────────────────────────────────────
// The hoe tills bare ground into a farm plot (see Game.handleTill) — a
// one-off action per plot, not consumed, same "held tool that does something
// on use" deal as the fishing rod. The watering can is the same shape again:
// held, reusable, and spends a charge per use rather than the plant/craft
// itself (see WATERING_CAN_MAX_CHARGES).
export const WOODEN_HOE_ID = 'wooden_hoe';
export const WATERING_CAN_ID = 'watering_can';

// Seeds: what a berry/wheat harvest converts into before it can be planted
// (see Game.handlePlant) — a deliberate extra step (and cost) rather than
// planting the raw food item directly, so farming trades some of what you
// already gathered for a repeatable future supply instead of being free.
export const BERRY_SEED_ID = 'berry_seed';
export const WHEAT_SEED_ID = 'wheat_seed';
export const CARROT_SEED_ID = 'carrot_seed';
export const PUMPKIN_SEED_ID = 'pumpkin_seed';
/** Which crop each seed grows into (see Game.handlePlant). */
export const SEED_CROPS: Readonly<Record<string, CropType>> = {
  [BERRY_SEED_ID]: 'berry',
  [WHEAT_SEED_ID]: 'wheat',
  [CARROT_SEED_ID]: 'carrot',
  [PUMPKIN_SEED_ID]: 'pumpkin',
};

// Baked from farmed wheat at a campfire — same requiresCampfire gate as
// cooked_meat, and the best hunger restore in the game (see
// FOOD_HUNGER_RESTORE), rewarding the farming loop over foraging alone.
export const BREAD_ID = 'bread';

// The farm-only crops' meals. Each does something no foraged food can: the
// cake makes you faster (see CONSUMABLE_SPEED_SECONDS), the soup keeps the
// cold out (see CONSUMABLE_WARM_SECONDS).
export const CARROT_CAKE_ID = 'carrot_cake';
export const PUMPKIN_SOUP_ID = 'pumpkin_soup';

// ── Frozen tundra & survival consumables ────────────────────────────────────
// Ice is mined from the tundra's ice formations; fur drops from its arctic
// foxes (see ARCTIC_FOX_FUR_DROP). Neither has a recipe of its own.
export const ICE_ID = 'ice';
export const FUR_ID = 'fur';

// Consumables used straight from the hotbar like food (see FOOD_ITEMS and
// the CONSUMABLE_* restore maps in constants.ts): melted ice to drink, a hot
// stew to warm up, and a bandage to patch up without a campfire.
export const WATER_FLASK_ID = 'water_flask';
export const MUSHROOM_STEW_ID = 'mushroom_stew';
export const BANDAGE_ID = 'bandage';
// Packed tundra ice wrapped in cloth: used from the hotbar like a flask, it
// cools you down for a while — no desert heat slowing you or drying you out
// (see CONSUMABLE_COOLING_SECONDS). The tundra's answer to the desert.
export const ICE_PACK_ID = 'ice_pack';

// A placeable respawn point (see Game.checkDeath) — sewn from fur and
// stuffed with wheat straw. Survives its owner's death like a chest does.
export const BEDROLL_ID = 'bedroll';

// A fur-lined coat: its own worn slot (see PlayerState.coat), independent of
// armor/torch/backpack, so it can go on over a suit of armor. Keeps the cold
// out, blunting how fast temperature falls (see FUR_COAT_COLD_REDUCTION).
export const FUR_COAT_ID = 'fur_coat';
/** Fraction of every temperature drop (night, tundra, rain) a worn fur coat blocks. */
export const FUR_COAT_COLD_REDUCTION = 0.5;

/**
 * Everything held or worn rather than used up or placed: tools, weapons,
 * armor and the other equip-slot gear. These never spill when a player is
 * killed (see Game.dropDeathLoot) — anything not listed here does.
 */
export const GEAR_IDS: ReadonlySet<string> = new Set([
  WOODEN_AXE_ID, STONE_AXE_ID, GOLD_AXE_ID, DIAMOND_AXE_ID,
  WOODEN_PICKAXE_ID, STONE_PICKAXE_ID, GOLD_PICKAXE_ID, DIAMOND_PICKAXE_ID,
  WOODEN_SWORD_ID, STONE_SWORD_ID, GOLD_SWORD_ID, DIAMOND_SWORD_ID,
  WOODEN_ARMOR_ID, STONE_ARMOR_ID, GOLD_ARMOR_ID, DIAMOND_ARMOR_ID,
  FISHING_ROD_ID, STURDY_ROD_ID, GOLD_ROD_ID, DIAMOND_ROD_ID, WOODEN_HOE_ID, WATERING_CAN_ID,
  TORCH_ID, BACKPACK_ID, FUR_COAT_ID,
  RAFT_ID, TITAN_ARMOR_ID,
]);

/** Wood yield multiplier while an axe is the held item. */
export const AXE_WOOD_MULTIPLIER = 1.5;
export const STONE_AXE_WOOD_MULTIPLIER = 2;
export const GOLD_AXE_WOOD_MULTIPLIER = 2.5;
export const DIAMOND_AXE_WOOD_MULTIPLIER = 3.5;

/** Stone yield multiplier while a pickaxe is the held item. */
export const PICKAXE_STONE_MULTIPLIER = 1.5;
export const STONE_PICKAXE_STONE_MULTIPLIER = 2;
export const GOLD_PICKAXE_STONE_MULTIPLIER = 2.5;
export const DIAMOND_PICKAXE_STONE_MULTIPLIER = 3.5;

/**
 * Gold yield multiplier for the gold pickaxe. The stone pickaxe deliberately
 * has no entry: it's the tool that *unlocks* gold (see GOLD_CAPABLE_TOOLS),
 * and leaving it at a flat 1x is what gives the gold pickaxe something to be
 * better at. Otherwise the two mine the deposit identically and the upgrade
 * buys nothing at the only resource that requires a pickaxe in the first
 * place.
 */
export const GOLD_PICKAXE_GOLD_MULTIPLIER = 2;
/** The diamond pickaxe is better at every deposit — including the diamonds the gold pickaxe only just scratches. */
export const DIAMOND_PICKAXE_GOLD_MULTIPLIER = 3;
export const DIAMOND_PICKAXE_DIAMOND_MULTIPLIER = 2;

/**
 * Combat damage multiplier vs spiders and other players while a sword is
 * held — swords do nothing for resources, that's what the axe/pickaxe are
 * for.
 */
export const SWORD_DAMAGE_MULTIPLIER = 2;
export const STONE_SWORD_DAMAGE_MULTIPLIER = 3;
export const GOLD_SWORD_DAMAGE_MULTIPLIER = 4;
export const DIAMOND_SWORD_DAMAGE_MULTIPLIER = 5.5;

/**
 * Fraction of incoming damage a worn suit blocks — applies to fox bites,
 * spider bites, and PvP alike (see Game.ts's armorReduction), not just one
 * of them, so armor is a general "get hit less hard" upgrade rather than
 * something narrowly aimed at a single threat.
 */
export const WOODEN_ARMOR_DAMAGE_REDUCTION = 0.15;
export const STONE_ARMOR_DAMAGE_REDUCTION = 0.3;
export const GOLD_ARMOR_DAMAGE_REDUCTION = 0.45;
export const DIAMOND_ARMOR_DAMAGE_REDUCTION = 0.6;

/** How close a player must be to a crafting bench to use bench-gated recipes. */
export const BENCH_USE_RADIUS = 160;

export const RECIPES: Recipe[] = [
  {
    id: 'campfire',
    name: 'Campfire',
    icon: '🔥',
    cost: { wood: 20 },
    craftTime: 5,
    placeAs: 'campfire',
  },
  {
    id: CRAFTING_BENCH_ID,
    name: 'Crafting Bench',
    icon: '🛠️',
    cost: { wood: 40 },
    craftTime: 6,
    placeAs: CRAFTING_BENCH_ID,
  },
  // A solid, tree-sized barricade (see shared/constants.ts's STRUCTURE_SPAN
  // and STRUCTURE_COLLISION_RADIUS) — unlike the campfire/bench it blocks
  // movement outright, for players and mobs alike (see Game.pushOutOfStructures).
  {
    id: WALL_ID,
    name: 'Wooden Wall',
    icon: '🧱',
    cost: { wood: 25 },
    craftTime: 2,
    placeAs: WALL_ID,
  },
  // A wall its builder can walk straight through — everyone else (mobs
  // included) is stopped by it exactly like a wall. See Game.pushOutOfStructures.
  {
    id: DOOR_ID,
    name: 'Wooden Door',
    icon: '🚪',
    cost: { wood: 35, stone: 5 },
    craftTime: 3,
    placeAs: DOOR_ID,
  },
  {
    id: CHEST_ID,
    name: 'Storage Chest',
    icon: '📦',
    cost: { wood: 50, stone: 10 },
    craftTime: 6,
    placeAs: CHEST_ID,
  },
  {
    id: WOODEN_AXE_ID,
    name: 'Wooden Axe',
    icon: '🪓',
    cost: { wood: 15 },
    craftTime: 5,
  },
  {
    id: WOODEN_PICKAXE_ID,
    name: 'Wooden Pickaxe',
    icon: '⛏️',
    cost: { wood: 20 },
    craftTime: 5,
  },
  {
    id: WOODEN_SWORD_ID,
    name: 'Wooden Sword',
    icon: '🗡️',
    cost: { wood: 25 },
    craftTime: 5,
  },
  // Stone tools: bench-gated, slower to make, and consume the wooden tool
  // they upgrade from alongside the stone.
  {
    id: STONE_AXE_ID,
    name: 'Stone Axe',
    icon: '🪓',
    cost: { [WOODEN_AXE_ID]: 1, stone: 15, wood: 15 },
    craftTime: 9,
    requiresBench: true,
  },
  {
    id: STONE_PICKAXE_ID,
    name: 'Stone Pickaxe',
    icon: '⛏️',
    cost: { [WOODEN_PICKAXE_ID]: 1, stone: 20, wood: 20 },
    craftTime: 9,
    requiresBench: true,
  },
  {
    id: STONE_SWORD_ID,
    name: 'Stone Sword',
    icon: '⚔️',
    cost: { [WOODEN_SWORD_ID]: 1, stone: 25, wood: 25 },
    craftTime: 9,
    requiresBench: true,
  },
  // Gold tools: upgraded from the stone tier the same way stone is upgraded
  // from wood — consume the stone tool alongside gold (and wood, to bind the
  // head to a haft). Slower to make than stone, gold being the rarer material.
  {
    id: GOLD_AXE_ID,
    name: 'Gold Axe',
    icon: '🪓',
    cost: { [STONE_AXE_ID]: 1, gold: 15, wood: 15 },
    craftTime: 12,
    requiresBench: true,
  },
  {
    id: GOLD_PICKAXE_ID,
    name: 'Gold Pickaxe',
    icon: '⛏️',
    cost: { [STONE_PICKAXE_ID]: 1, gold: 20, wood: 20 },
    craftTime: 12,
    requiresBench: true,
  },
  {
    id: GOLD_SWORD_ID,
    name: 'Gold Sword',
    icon: '⚔️',
    cost: { [STONE_SWORD_ID]: 1, gold: 25, wood: 25 },
    craftTime: 12,
    requiresBench: true,
  },
  // Diamond tools: upgraded from gold, consuming the gold tool. A deposit
  // yields only 2 diamonds (4 with a diamond pickaxe) and there are ~10 of
  // them, all in the far desert — plus a few from island treasure — so even
  // these halved-from-gold prices make the full set a real expedition.
  {
    id: DIAMOND_AXE_ID,
    name: 'Diamond Axe',
    icon: '🪓',
    cost: { [GOLD_AXE_ID]: 1, diamond: 5, wood: 20 },
    craftTime: 15,
    requiresBench: true,
  },
  {
    id: DIAMOND_PICKAXE_ID,
    name: 'Diamond Pickaxe',
    icon: '⛏️',
    cost: { [GOLD_PICKAXE_ID]: 1, diamond: 6, wood: 20 },
    craftTime: 15,
    requiresBench: true,
  },
  {
    id: DIAMOND_SWORD_ID,
    name: 'Diamond Sword',
    icon: '⚔️',
    cost: { [GOLD_SWORD_ID]: 1, diamond: 8, wood: 20 },
    craftTime: 15,
    requiresBench: true,
  },
  // Armor: same three-tier shape as the tools above — wooden is unbenched,
  // stone/gold are bench-gated and consume the tier below them — but priced
  // higher, since a suit is worn continuously rather than swung once per hit.
  {
    id: WOODEN_ARMOR_ID,
    name: 'Wooden Armor',
    icon: '🥋',
    cost: { wood: 40 },
    craftTime: 8,
  },
  {
    id: STONE_ARMOR_ID,
    name: 'Stone Armor',
    icon: '🥋',
    cost: { [WOODEN_ARMOR_ID]: 1, stone: 35, wood: 20 },
    craftTime: 12,
    requiresBench: true,
  },
  {
    id: GOLD_ARMOR_ID,
    name: 'Gold Armor',
    icon: '🥋',
    cost: { [STONE_ARMOR_ID]: 1, gold: 35, wood: 20 },
    craftTime: 16,
    requiresBench: true,
  },
  {
    id: DIAMOND_ARMOR_ID,
    name: 'Diamond Armor',
    icon: '🥋',
    cost: { [GOLD_ARMOR_ID]: 1, diamond: 10, wood: 20 },
    craftTime: 20,
    requiresBench: true,
  },
  // Made from all three bosses' trophies — the only way past diamond.
  {
    id: TITAN_ARMOR_ID,
    name: 'Titan Armor',
    icon: '🥋',
    cost: { [DIAMOND_ARMOR_ID]: 1, [FROST_FANG_ID]: 1, [SCARAB_SHELL_ID]: 1, [QUEEN_SILK_ID]: 1 },
    craftTime: 25,
    requiresBench: true,
  },
  // Hold it in water to paddle instead of wade: faster, and no drowning.
  {
    id: RAFT_ID,
    name: 'Raft',
    icon: '🛶',
    cost: { wood: 45, string: 6 },
    craftTime: 8,
    requiresBench: true,
  },
  {
    id: FISHING_ROD_ID,
    name: 'Fishing Rod',
    icon: '🎣',
    cost: { wood: 15, string: 2 },
    craftTime: 5,
  },
  {
    id: STURDY_ROD_ID,
    name: 'Sturdy Rod',
    icon: '🎣',
    cost: { [FISHING_ROD_ID]: 1, stone: 20, string: 2 },
    craftTime: 9,
    requiresBench: true,
  },
  {
    id: GOLD_ROD_ID,
    name: 'Gold Rod',
    icon: '🎣',
    cost: { [STURDY_ROD_ID]: 1, gold: 15, string: 3 },
    craftTime: 12,
    requiresBench: true,
  },
  {
    id: DIAMOND_ROD_ID,
    name: 'Diamond Rod',
    icon: '🎣',
    cost: { [GOLD_ROD_ID]: 1, diamond: 5, string: 4 },
    craftTime: 15,
    requiresBench: true,
  },
  {
    id: TORCH_ID,
    name: 'Torch',
    icon: '🔦',
    cost: { wood: 15 },
    craftTime: 3,
  },
  {
    id: COOKED_MEAT_ID,
    name: 'Cooked Meat',
    icon: '🍖',
    cost: { [RAW_MEAT_ID]: 1 },
    craftTime: 3,
    requiresCampfire: true,
  },
  {
    id: BACKPACK_ID,
    name: 'Backpack',
    icon: '🎒',
    cost: { [LEATHER_ID]: 6, string: 4 },
    craftTime: 10,
  },
  {
    id: WOODEN_HOE_ID,
    name: 'Wooden Hoe',
    icon: '🌱',
    cost: { wood: 20 },
    craftTime: 5,
  },
  {
    id: WATERING_CAN_ID,
    name: 'Watering Can',
    icon: '💧',
    cost: { wood: 20, stone: 10 },
    craftTime: 6,
  },
  {
    id: BERRY_SEED_ID,
    name: 'Berry Seeds',
    icon: '🌰',
    cost: { berry: 3 },
    craftTime: 2,
    makes: 3,
  },
  {
    id: WHEAT_SEED_ID,
    name: 'Wheat Seeds',
    icon: '🌾',
    cost: { wheat: 3 },
    craftTime: 2,
    makes: 3,
  },
  {
    id: CARROT_SEED_ID,
    name: 'Carrot Seeds',
    icon: '🥕',
    cost: { carrot: 3 },
    craftTime: 2,
    makes: 3,
  },
  {
    id: PUMPKIN_SEED_ID,
    name: 'Pumpkin Seeds',
    icon: '🎃',
    cost: { pumpkin: 3 },
    craftTime: 2,
    makes: 3,
  },
  {
    id: CARROT_CAKE_ID,
    name: 'Carrot Cake',
    icon: '🍰',
    cost: { carrot: 2, wheat: 2 },
    craftTime: 4,
    requiresCampfire: true,
  },
  {
    id: PUMPKIN_SOUP_ID,
    name: 'Pumpkin Soup',
    icon: '🥣',
    cost: { pumpkin: 2 },
    craftTime: 4,
    requiresCampfire: true,
  },
  {
    id: BREAD_ID,
    name: 'Bread',
    icon: '🍞',
    cost: { wheat: 3 },
    craftTime: 4,
    requiresCampfire: true,
  },
  // ── Frozen tundra & survival ──────────────────────────────────────────────
  {
    id: WATER_FLASK_ID,
    name: 'Flask of Water',
    icon: '🧴',
    cost: { [ICE_ID]: 2 },
    craftTime: 3,
    requiresCampfire: true,
  },
  {
    id: ICE_PACK_ID,
    name: 'Ice Pack',
    icon: '🧊',
    cost: { [ICE_ID]: 4, string: 1 },
    craftTime: 3,
  },
  {
    id: MUSHROOM_STEW_ID,
    name: 'Mushroom Stew',
    icon: '🍲',
    cost: { mushroom: 2, berry: 2 },
    craftTime: 4,
    requiresCampfire: true,
  },
  {
    id: BANDAGE_ID,
    name: 'Bandage',
    icon: '🩹',
    cost: { [LEATHER_ID]: 1, string: 2 },
    craftTime: 4,
  },
  {
    id: FUR_COAT_ID,
    name: 'Fur Coat',
    icon: '🧥',
    cost: { [FUR_ID]: 6, [LEATHER_ID]: 2, string: 2 },
    craftTime: 10,
    requiresBench: true,
  },
  {
    id: BEDROLL_ID,
    name: 'Bedroll',
    icon: '🛏️',
    cost: { [FUR_ID]: 3, wheat: 10, wood: 10 },
    craftTime: 8,
    placeAs: BEDROLL_ID,
  },
];

export const RECIPES_BY_ID: Record<string, Recipe> = Object.fromEntries(
  RECIPES.map((r) => [r.id, r]),
);

/** True if `inventory` holds enough of every ingredient for `recipe`. */
export function canAfford(recipe: Recipe, inventory: Record<string, number>): boolean {
  return Object.entries(recipe.cost).every(([item, need]) => (inventory[item] ?? 0) >= need);
}
