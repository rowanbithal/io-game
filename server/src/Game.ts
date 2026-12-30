import { Server, Socket } from 'socket.io';
import {
  GameState,
  ResourceState,
  PreviewState,
  PlayerInput,
  PlayerLook,
  HarvestPayload,
  InventoryPayload,
  JoinedPayload,
  CraftRequest,
  PlaceRequest,
  CastRequest,
  TillRequest,
  PlantRequest,
  TradeRequest,
  TRADE_OFFERS_BY_ID,
  MAX_TRADE_QUANTITY,
  tradeGiveCount,
  tradeSpend,
  EatRequest,
  EquipRequest,
  ChatRequest,
  ChatMessage,
  CHAT_MAX_LENGTH,
  CHAT_BUBBLE_SECONDS,
  CHAT_COOLDOWN,
  TICK_RATE,
  VIEW_DISTANCE,
  DAY_DURATION,
  MAP_SIZE,
  HARVEST_RANGE,
  HARVEST_ANGLE,
  HARVEST_DAMAGE,
  PLAYER_RADIUS,
  MAX_HEALTH,
  MAX_HUNGER,
  FOOD_ITEMS,
  FOOD_HUNGER_RESTORE,
  RAW_MEAT_ID,
  COOKED_MEAT_ID,
  RESOURCE_RADIUS,
  SOLID_COLLISION_RADIUS,
  CACTUS_SPAN,
  CACTUS_CONTACT_DAMAGE,
  CACTUS_CONTACT_COOLDOWN,
  CACTUS_CONTACT_SLOP,
  MAX_SOLID_COLLISION_RADIUS,
  PLACEMENT_CLEARANCE,
  MAX_PLACEMENT_CLEARANCE,
  resourceExtentScale,
  ROCK_SCALE_MAX,
  STRUCTURE_SPAN,
  TREE_SPAN,
  ROCK_SPAN,
  WHEAT_SPAN,
  GOLD_SPAN,
  DIAMOND_SPAN,
  PLACE_RANGE,
  STRUCTURE_COLLISION_RADIUS,
  CAMPFIRE_WARMTH_RADIUS,
  ResourceType,
  StructureType,
  LakeState,
  Recipe,
  RECIPES_BY_ID,
  canAfford,
  isDaytime,
  WOODEN_AXE_ID,
  AXE_WOOD_MULTIPLIER,
  WOODEN_PICKAXE_ID,
  PICKAXE_STONE_MULTIPLIER,
  WOODEN_SWORD_ID,
  SWORD_DAMAGE_MULTIPLIER,
  STONE_AXE_ID,
  STONE_AXE_WOOD_MULTIPLIER,
  STONE_PICKAXE_ID,
  STONE_PICKAXE_STONE_MULTIPLIER,
  STONE_SWORD_ID,
  STONE_SWORD_DAMAGE_MULTIPLIER,
  GOLD_AXE_ID,
  GOLD_AXE_WOOD_MULTIPLIER,
  GOLD_PICKAXE_ID,
  GOLD_PICKAXE_STONE_MULTIPLIER,
  GOLD_PICKAXE_GOLD_MULTIPLIER,
  GOLD_SWORD_ID,
  GOLD_SWORD_DAMAGE_MULTIPLIER,
  DIAMOND_AXE_ID,
  DIAMOND_AXE_WOOD_MULTIPLIER,
  DIAMOND_PICKAXE_ID,
  DIAMOND_PICKAXE_STONE_MULTIPLIER,
  DIAMOND_PICKAXE_GOLD_MULTIPLIER,
  DIAMOND_PICKAXE_DIAMOND_MULTIPLIER,
  DIAMOND_SWORD_ID,
  DIAMOND_SWORD_DAMAGE_MULTIPLIER,
  DIAMOND_ARMOR_ID,
  DIAMOND_ARMOR_DAMAGE_REDUCTION,
  WOODEN_ARMOR_ID,
  STONE_ARMOR_ID,
  GOLD_ARMOR_ID,
  WOODEN_ARMOR_DAMAGE_REDUCTION,
  STONE_ARMOR_DAMAGE_REDUCTION,
  GOLD_ARMOR_DAMAGE_REDUCTION,
  TORCH_ID,
  TORCH_LIFETIME,
  CRAFTING_BENCH_ID,
  BENCH_USE_RADIUS,
  SPIDER_RADIUS,
  SPIDER_SPEED,
  SPIDER_DAMAGE,
  SPIDER_ATTACK_RANGE,
  SPIDER_ATTACK_COOLDOWN,
  SPIDER_AGGRO_RANGE,
  SPIDER_MAX_COUNT,
  SPIDER_SPAWN_INTERVAL,
  SPIDER_SPAWN_INTERVAL_DARK_FOREST,
  SPIDER_MIN_PLAYER_SPAWN_DIST,
  SPIDER_STRING_DROP,
  FOX_RADIUS,
  FOX_MOVE_RADIUS,
  FOX_SPEED,
  FOX_DAMAGE,
  FOX_ATTACK_RANGE,
  FOX_ATTACK_COOLDOWN,
  FOX_AGGRO_RANGE,
  FOX_LOSE_INTEREST_RANGE,
  FOX_MAX_COUNT,
  FOX_SPAWN_INTERVAL,
  FOX_SPAWN_INTERVAL_NIGHT,
  FOX_MIN_PLAYER_SPAWN_DIST,
  FOX_FOOD_DROP,
  FOX_FOREST_LEEWAY,
  FOX_IDLE_DESPAWN_TIME,
  FOX_REPATH_INTERVAL,
  FOX_WAYPOINT_REACHED_DIST,
  WANDER_RADIUS,
  WANDER_INTERVAL,
  WANDER_ARRIVED_DIST,
  WANDER_SPEED_MULTIPLIER,
  BEETLE_RADIUS,
  BEETLE_SPEED,
  BEETLE_DAMAGE,
  BEETLE_ATTACK_RANGE,
  BEETLE_ATTACK_COOLDOWN,
  BEETLE_AGGRO_RANGE,
  BEETLE_LOSE_INTEREST_RANGE,
  BEETLE_MAX_COUNT,
  BEETLE_SPAWN_INTERVAL,
  BEETLE_MIN_PLAYER_SPAWN_DIST,
  BEETLE_FOOD_DROP,
  BEETLE_DESERT_LEEWAY,
  BEETLE_IDLE_DESPAWN_TIME,
  DESERT_SPEED_MULTIPLIER,
  DESERT_THIRST_MULTIPLIER,
  DESERT_BAND,
  DESERT_EDGE_AMPLITUDE,
  DARK_FOREST_EDGE_AMPLITUDE,
  desertBandAt,
  isInDesert,
  resourceCell,
  BOT_SEARCH_RADIUS,
  BOT_ENGAGE_RANGE,
  BOT_STRING_HUNT_RANGE,
  BOT_STRING_HUNT_MIN_HEALTH,
  BOT_WOUNDED_PREY_BIAS,
  BOT_HUNT_ABANDON_RANGE,
  BOT_FLEE_HEALTH,
  BOT_HUNGER_SEEK_FOOD,
  BOT_THIRST_SEEK_WATER,
  BOT_THIRST_DONE,
  BOT_CAMPFIRE_TEMP,
  BOT_HEAL_SEEK_HEALTH,
  BOT_HEAL_DONE_HEALTH,
  BOT_FIRE_REUSE_RANGE,
  BOT_DECISION_INTERVAL,
  BOT_CRAFT_INTERVAL,
  BOT_REPATH_INTERVAL,
  BOT_WAYPOINT_REACHED_DIST,
  BOT_FISH_INTERVAL,
  BOT_STUCK_TIME,
  BOT_STUCK_DIST,
  BOT_UNREACHABLE_MEMORY,
  BOT_ESCAPE_TIME,
  BOT_UNSTICK_WALK,
  BOT_UNSTICK_MIN_DIST,
  BOT_FLEE_DIST,
  BOT_EDGE_MARGIN,
  GOLD_TOP_BAND,
  DARK_FOREST_BAND,
  HEALTH_REGEN_MIN_HUNGER,
  HEALTH_REGEN_MIN_THIRST,
  darkForestBandAt,
  FISHING_ROD_ID,
  CAST_RANGE,
  FISH_WAIT_MIN,
  FISH_WAIT_MAX,
  FISH_BITE_WINDOW,
  pickRandomFish,
  LEATHER_ID,
  FOX_LEATHER_DROP,
  BACKPACK_ID,
  HOTBAR_BASE_SLOTS,
  HOTBAR_BACKPACK_SLOTS,
  DropRequest,
  DroppedItemState,
  DROPPED_ITEM_LIFETIME,
  DROPPED_ITEM_PICKUP_RADIUS,
  DROP_MIN_DISTANCE,
  DROP_MAX_DISTANCE,
  DROP_PICKUP_DELAY,
  KILL_DROP_SHARE,
  GEAR_IDS,
  MAX_DROPPED_ITEMS,
  FarmPlotState,
  CropType,
  WOODEN_HOE_ID,
  WATERING_CAN_ID,
  BERRY_SEED_ID,
  WHEAT_SEED_ID,
  FARM_PLOT_SPAN,
  FARM_PLOT_INTERACT_RADIUS,
  WATERING_CAN_MAX_CHARGES,
  naturalRainAt,
  secondsUntilRainStops,
  RAINING_THRESHOLD,
  RAIN_OVERRIDE_SECONDS,
  RAIN_CANCEL_MAX_SECONDS,
  CHEST_USE_RADIUS,
  CHEST_SLOTS,
  TREASURE_REFILL_SECONDS,
  RAIN_CAMPFIRE_BURN_MULTIPLIER,
  RAIN_MAX_TEMPERATURE,
  ChestOpenRequest,
  ChestMoveRequest,
  ChestPayload,
  DiedPayload,
  ICE_SPAN,
  DAY_FRACTION,
  ARCTIC_FOX_FUR_DROP,
  FUR_ID,
  FUR_COAT_ID,
  FUR_COAT_COLD_REDUCTION,
  CONSUMABLE_THIRST_RESTORE,
  CONSUMABLE_COOLING_SECONDS,
  CONSUMABLE_WARMTH_RESTORE,
  CONSUMABLE_HEALTH_RESTORE,
  MAX_THIRST,
  isInTundra,
  tundraBandAt,
  PLAYER_SPEED,
  THIRST_DECAY_RATE,
  MAX_AIR,
  DIAMOND_FAR_X,
  DIAMOND_MAX_Y,
  MARKET_PRICES,
  MarketSellRequest,
  MarketPricesPayload,
} from '@io-game/shared';

import { Market } from './Market';
import { ServerPlayer } from './entities/Player';
import { ServerResource } from './entities/Resource';
import { ServerStructure, WORLD_OWNER } from './entities/Structure';
import { ServerFarmPlot } from './entities/FarmPlot';
import { ServerSpider } from './entities/Spider';
import { ServerFox } from './entities/Fox';
import { ServerBoss } from './entities/Boss';
import {
  BossKind,
  BossState,
  BossMove,
  BOSS_KINDS,
  BOSS_FIRST_SPAWN,
  BOSS_RESPAWN,
  BOSS_IDLE_REGEN,
  BOSS_CHARGE_SPEED,
  BOSS_CHARGE_TIME,
  BOSS_MIN_PLAYER_SPAWN_DIST,
  BOSS_LEASH_LEEWAY,
  QUEEN_BROOD_SIZE,
  QUEEN_BROOD_MAX,
  TAME_MEAT_NEEDED,
  TAME_CALM_SECONDS,
  PET_FOLLOW_DIST,
  PET_LEASH_DIST,
  PET_GUARD_RANGE,
  PET_SPEED,
  PET_DAMAGE,
  PET_ATTACK_COOLDOWN,
  PET_REGEN_RATE,
  RAFT_ID,
  RAFT_SPEED_MULTIPLIER,
  DOOR_OPEN_RANGE,
  TITAN_ARMOR_ID,
  TITAN_ARMOR_DAMAGE_REDUCTION,
} from '@io-game/shared';
import { ServerBeetle } from './entities/Beetle';
import { ServerBot, BOT_NAMES, ALWAYS_ANGLER_NAME } from './entities/Bot';
import { World } from './World';
import { Leaderboard } from './Leaderboard';

// Trees, rocks, and gold are solid; berries and mushrooms are walkable but
// slow the player down instead (see SLOW_TYPES / SLOW_MULTIPLIER below).
// Wheat is walkable and doesn't slow the player at all — it's just left out
// of both.
const COLLISION_RADIUS = SOLID_COLLISION_RADIUS;
const MAX_COLLISION_RADIUS = MAX_SOLID_COLLISION_RADIUS;

const SLOW_TYPES = new Set<ResourceType>(['berry', 'mushroom', 'purple_berry']);
const SLOW_RADIUS = RESOURCE_RADIUS;
const SLOW_MULTIPLIER = 0.5;
const LAKE_SLOW_MULTIPLIER = 0.4; // Wading through lake water

// Held tools that boost yield while equipped, as drop type → multiplier. A
// tool can boost more than one type: the gold pickaxe is better at both the
// stone a rock gives and the gold a deposit gives, and those are separate
// drops that scale by different amounts. Anything absent from a tool's table
// is left at 1x.
const TOOL_BONUS: Record<string, Record<string, number>> = {
  [WOODEN_AXE_ID]: { wood: AXE_WOOD_MULTIPLIER },
  [STONE_AXE_ID]: { wood: STONE_AXE_WOOD_MULTIPLIER },
  [GOLD_AXE_ID]: { wood: GOLD_AXE_WOOD_MULTIPLIER },
  // Ice formations mine like rock — same per-tier multiplier as stone.
  [WOODEN_PICKAXE_ID]: { stone: PICKAXE_STONE_MULTIPLIER, ice: PICKAXE_STONE_MULTIPLIER },
  [STONE_PICKAXE_ID]: { stone: STONE_PICKAXE_STONE_MULTIPLIER, ice: STONE_PICKAXE_STONE_MULTIPLIER },
  [GOLD_PICKAXE_ID]: {
    stone: GOLD_PICKAXE_STONE_MULTIPLIER,
    gold: GOLD_PICKAXE_GOLD_MULTIPLIER,
    ice: GOLD_PICKAXE_STONE_MULTIPLIER,
  },
  [DIAMOND_AXE_ID]: { wood: DIAMOND_AXE_WOOD_MULTIPLIER },
  [DIAMOND_PICKAXE_ID]: {
    stone: DIAMOND_PICKAXE_STONE_MULTIPLIER,
    ice: DIAMOND_PICKAXE_STONE_MULTIPLIER,
    gold: DIAMOND_PICKAXE_GOLD_MULTIPLIER,
    diamond: DIAMOND_PICKAXE_DIAMOND_MULTIPLIER,
  },
};

// Gold is the one resource with a hard tool requirement rather than the
// axe/pickaxe's usual "bare hands still work, a tool just yields more" bonus
// (see TOOL_BONUS above) — bare hands and a wooden pickaxe both bounce off
// it. The bar is the stone pickaxe, and everything above that bar clears it
// too: a set rather than one exact id, so upgrading to the gold pickaxe can
// never lock a player out of a resource their strictly better tool obviously
// ought to handle. See canMineGold in processHarvest.
const GOLD_CAPABLE_TOOLS = new Set<string>([STONE_PICKAXE_ID, GOLD_PICKAXE_ID, DIAMOND_PICKAXE_ID]);

// Diamond is gated even harder than gold: only the top pickaxe tier scratches
// it, full stop — there's no lower tier that "still works, just worse" the
// way a wooden axe still chops wood. See canMineDiamond in processHarvest.
const DIAMOND_CAPABLE_TOOLS = new Set<string>([GOLD_PICKAXE_ID, DIAMOND_PICKAXE_ID]);

/** Gold-capable pickaxes, weakest first — the tier list bots pick their best from. */
const BOT_GOLD_PICKAXE_TIERS = [STONE_PICKAXE_ID, GOLD_PICKAXE_ID, DIAMOND_PICKAXE_ID];

/** Diamond-capable pickaxes, weakest first — see DIAMOND_CAPABLE_TOOLS. */
const BOT_DIAMOND_PICKAXE_TIERS = [GOLD_PICKAXE_ID, DIAMOND_PICKAXE_ID];

// Held weapons that multiply damage dealt to spiders and other players.
const WEAPON_DAMAGE: Record<string, number> = {
  [WOODEN_SWORD_ID]: SWORD_DAMAGE_MULTIPLIER,
  [STONE_SWORD_ID]: STONE_SWORD_DAMAGE_MULTIPLIER,
  [GOLD_SWORD_ID]: GOLD_SWORD_DAMAGE_MULTIPLIER,
  [DIAMOND_SWORD_ID]: DIAMOND_SWORD_DAMAGE_MULTIPLIER,
};

// Score per unit of a resource actually collected — read both by the wild-
// resource loop and the farm-plot loop in processHarvest, so a wheat/berry
// harvest scores the same per unit whether it was foraged wild or grown on
// a tilled plot (see ServerFarmPlot.harvest's FARMED_WHEAT_YIELD/
// FARMED_BERRY_YIELD, which just change the count handed to this, not
// whether it counts at all). Otherwise ramps up with how hard the resource
// is to reach, gold and diamond needing progressively better pickaxes (see
// GOLD_CAPABLE_TOOLS/DIAMOND_CAPABLE_TOOLS).
const RESOURCE_SCORE: Record<string, number> = {
  wood: 1,
  stone: 2,
  wheat: 1,
  berry: 1,
  gold: 10,
  diamond: 50,
  ice: 2,
  cactus: 3,
};

// Score for killing a mob outright (see the spider/fox/beetle loops in
// processHarvest) — roughly scaled to each mob's HP (BEETLE_MAX_HP <
// SPIDER_MAX_HP < FOX_MAX_HP), so the tougher kill is worth more.
const SPIDER_KILL_SCORE = 30;
const FOX_KILL_SCORE = 40;
const BEETLE_KILL_SCORE = 15;

// Flat score for landing a fish, regardless of species/rarity (see tickFishing).
const FISH_SCORE = 200;

// Worn armor that blocks a fraction of incoming damage — foxes, spiders, and
// other players alike (see armorReduction). A set of valid ids too, so
// handleEquip can reject anything that isn't actually a suit of armor.
const ARMOR_DAMAGE_REDUCTION: Record<string, number> = {
  [WOODEN_ARMOR_ID]: WOODEN_ARMOR_DAMAGE_REDUCTION,
  [STONE_ARMOR_ID]: STONE_ARMOR_DAMAGE_REDUCTION,
  [GOLD_ARMOR_ID]: GOLD_ARMOR_DAMAGE_REDUCTION,
  [DIAMOND_ARMOR_ID]: DIAMOND_ARMOR_DAMAGE_REDUCTION,
  [TITAN_ARMOR_ID]: TITAN_ARMOR_DAMAGE_REDUCTION,
};
const ARMOR_IDS = new Set(Object.keys(ARMOR_DAMAGE_REDUCTION));

// Valid ids for the torch equip slot — just the one item today, but kept as
// a set (mirroring ARMOR_IDS) so handleEquip's ownership check stays the
// same shape as armor's.
const TORCH_IDS = new Set([TORCH_ID]);

// Valid ids for the backpack equip slot — same one-item-set shape as
// TORCH_IDS, worn the same toggled way (see handleEquip) even though it has
// no combat/warmth effect of its own: the hotbar's slot cap (see
// hotbarCapacity) is what actually reads whether one is on.
const BACKPACK_IDS = new Set([BACKPACK_ID]);

// Valid ids for the coat equip slot — same one-item-set shape again. A worn
// coat blunts every temperature drop (see FUR_COAT_COLD_REDUCTION).
const COAT_IDS = new Set([FUR_COAT_ID]);

// Where /day and /night jump the clock to (dayTime: 0 = noon, 0.5 =
// midnight): a little past sunrise and a little past sunset, so a /day
// gives a whole day ahead and a /night a whole night. The sun crosses the
// horizon at dayTime ±DAY_FRACTION/2 (see daycycle.ts's dayPhase).
const DAY_START_TIME = 1 - DAY_FRACTION / 2 + 0.03;
const NIGHT_START_TIME = DAY_FRACTION / 2 + 0.03;

// How often a "/camera" viewer's full-map resource list is recomputed —
// twice a second is plenty fresh for an overview (harvest/respawn popping
// in half a second late is imperceptible there) and cuts the per-tick cost
// of 1000+ resources down to a tenth of sending them every tick.
const CAMERA_RESOURCE_REFRESH_TICKS = Math.round(TICK_RATE / 2);

// The least time between two mapResources replies to the same player.
const MAP_RESOURCES_MIN_INTERVAL_MS = 5000;

// How far a resource's own footprint reaches for harvest purposes — a
// player can hit any part of it, not just its exact center point.
const INTERACT_RADIUS: Record<ResourceType, number> = {
  tree: TREE_SPAN / 2,
  rock: ROCK_SPAN / 2,
  berry: RESOURCE_RADIUS,
  mushroom: RESOURCE_RADIUS,
  wheat: WHEAT_SPAN / 2,
  purple_berry: RESOURCE_RADIUS,
  gold: GOLD_SPAN / 2,
  diamond: DIAMOND_SPAN / 2,
  ice: ICE_SPAN / 2,
  cactus: CACTUS_SPAN / 2,
};
const MAX_INTERACT_RADIUS = Math.max(...Object.values(INTERACT_RADIUS), INTERACT_RADIUS.rock * ROCK_SCALE_MAX);

/**
 * How far this particular resource's footprint reaches for harvest purposes —
 * INTERACT_RADIUS scaled by the resource's own size (quarry rocks come big and
 * small; see resourceExtentScale). Real swings and the bots' "close enough to
 * swing yet?" check both read this, so a bot never stops short of a small rock
 * and swings at thin air.
 */
function resourceInteractRadius(r: ServerResource): number {
  return INTERACT_RADIUS[r.type] * resourceExtentScale(r.type, r.sizeScale);
}

// ── Bot decision tables ───────────────────────────────────────────────────────

const CAMPFIRE_ID = 'campfire';

/** Tool tiers, weakest first — used both to pick the best one owned and to skip recrafting outclassed ones. */
const BOT_AXE_TIERS = [WOODEN_AXE_ID, STONE_AXE_ID, GOLD_AXE_ID, DIAMOND_AXE_ID];
const BOT_PICKAXE_TIERS = [WOODEN_PICKAXE_ID, STONE_PICKAXE_ID, GOLD_PICKAXE_ID, DIAMOND_PICKAXE_ID];
const BOT_SWORD_TIERS = [WOODEN_SWORD_ID, STONE_SWORD_ID, GOLD_SWORD_ID, DIAMOND_SWORD_ID];
const BOT_ARMOR_TIERS = [WOODEN_ARMOR_ID, STONE_ARMOR_ID, GOLD_ARMOR_ID, DIAMOND_ARMOR_ID];

// What an island treasure chest can hold — each entry rolls independently
// (chance, then a count in [min, max]), so a haul is a random mix. Weighted
// toward the materials that are otherwise slow to farm.
const TREASURE_LOOT: { type: string; chance: number; min: number; max: number }[] = [
  { type: 'gold', chance: 0.9, min: 4, max: 10 },
  { type: 'diamond', chance: 0.55, min: 2, max: 6 },
  { type: 'string', chance: 0.5, min: 2, max: 5 },
  { type: 'leather', chance: 0.4, min: 1, max: 3 },
  { type: 'cooked_meat', chance: 0.5, min: 2, max: 4 },
  { type: 'berry_seed', chance: 0.3, min: 3, max: 6 },
  { type: 'wheat_seed', chance: 0.3, min: 3, max: 6 },
];
/** Score for looting an island treasure chest. */
const TREASURE_SCORE = 150;
const BOT_TOOL_TIERS = [BOT_AXE_TIERS, BOT_PICKAXE_TIERS, BOT_SWORD_TIERS, BOT_ARMOR_TIERS];

/**
 * What a bot tries to build, in order. It crafts the first entry it can
 * afford and doesn't already own, so the sequence is the progression: the
 * full wooden set first (nothing else is reachable without it — every stone
 * recipe consumes its wooden counterpart), then a bench to unlock the higher
 * tiers, then stone, then gold.
 *
 * The rod sits between the wooden and stone tiers, and only anglers ever
 * reach it (see ServerBot.likesFishing). It's ahead of stone deliberately:
 * string only drops from spider kills, so a bot that has finally banked
 * enough should go and use it rather than sitting on it through an entire
 * tier of upgrades.
 */
const BOT_CRAFT_ORDER = [
  // Ahead of everything else: raw meat (a fox kill drop) is dead weight
  // until it's cooked — see FOOD_ITEMS, which deliberately excludes it — and
  // letting it sit in inventory while the bot goes off and starts a wooden
  // pickaxe instead just wastes a kill it already has in hand. Special-cased
  // past the "already own one" skip below since it's a stackable consumable,
  // not a tool slot: one cooked portion banked shouldn't stop it cooking the
  // next raw kill.
  COOKED_MEAT_ID,
  WOODEN_PICKAXE_ID,
  WOODEN_AXE_ID,
  WOODEN_SWORD_ID,
  // Straight after the wooden set, and ahead of the campfire in particular.
  // Only one craft starts per cycle, so anything that gets re-made over and
  // over starves everything below it — and a campfire is consumed when it's
  // placed. String only drops from spiders, which only come out at night,
  // which is exactly when a bot is cold enough to be rebuilding campfires. A
  // rod is cheap and permanent, so it converts that hard-won string the
  // moment it has enough rather than carrying it around until something
  // kills it.
  FISHING_ROD_ID,
  CRAFTING_BENCH_ID,
  CAMPFIRE_ID,
  STONE_AXE_ID,
  STONE_PICKAXE_ID,
  STONE_SWORD_ID,
  // Armor trails each tool tier rather than leading it: a suit is a nice
  // extra, but the next tool is what unlocks the next resource. Since the
  // loop below crafts the first entry it can *afford*, an armor entry never
  // blocks a tool behind it — it just gets made whenever the materials for
  // it happen to be lying around.
  WOODEN_ARMOR_ID,
  STONE_ARMOR_ID,
  GOLD_PICKAXE_ID,
  GOLD_SWORD_ID,
  GOLD_AXE_ID,
  GOLD_ARMOR_ID,
  // Diamond is the end of the line. The pickaxe goes first because it
  // doubles every diamond deposit's yield, which pays for the rest faster.
  DIAMOND_PICKAXE_ID,
  DIAMOND_SWORD_ID,
  DIAMOND_AXE_ID,
  DIAMOND_ARMOR_ID,
];

/** The wooden set, which everything later upgrades from. */
const BOT_STARTER_TOOLS = [WOODEN_PICKAXE_ID, WOODEN_AXE_ID, WOODEN_SWORD_ID];

/**
 * The full stone set — see botHasSet, which gates gold on all three of
 * these rather than just the pickaxe canMineGold needs. Without it, a bot
 * that had only just crafted a stone pickaxe (the second of the three, per
 * BOT_CRAFT_ORDER) was already mechanically able to mine gold and would
 * start beeline-ing for the gold band (see botWantsGold), abandoning the
 * stone axe/sword it hadn't gotten to yet right as it stopped gathering the
 * wood/stone they still needed.
 */
const BOT_STONE_TOOLS = [STONE_AXE_ID, STONE_PICKAXE_ID, STONE_SWORD_ID];

/**
 * The gold set — finishing it is what sends a bot on to diamonds (see
 * botWantsDiamond), the same way the stone set gates gold. Armor is left out
 * on purpose: 35 gold for a suit on top of 55 for the tools would keep a bot
 * grinding the gold band long after it could already be mining diamonds.
 */
const BOT_GOLD_TOOLS = [GOLD_AXE_ID, GOLD_PICKAXE_ID, GOLD_SWORD_ID];

/**
 * The diamond set. A bot holding all three has nothing left to upgrade to,
 * so it stops chasing any one resource and farms whatever's around (see
 * botIsMaxedOut and botResourcePriority).
 */
const BOT_DIAMOND_TOOLS = [DIAMOND_AXE_ID, DIAMOND_PICKAXE_ID, DIAMOND_SWORD_ID];

/**
 * What a fully-geared bot rotates its attention between (see
 * ServerBot.farmFocus). Ice stays out: the tundra's cold isn't something the
 * bot AI plans for (see botNearestTreeResource).
 */
const BOT_FARM_FOCUSES: ResourceType[] = ['tree', 'rock', 'gold', 'diamond', 'wheat', 'berry'];

/** Seconds a fully-geared bot sticks with one farm focus before picking another. */
const BOT_FARM_FOCUS_TIME = 120;

/**
 * Air left (seconds) at which a wading bot turns back for dry land. A player
 * only holds MAX_AIR seconds of it before drowning (see ServerPlayer.update),
 * and a lake slows you to LAKE_SLOW_MULTIPLIER, so this leaves time to wade
 * back out.
 */
const BOT_LEAVE_WATER_AIR = 2.5;

/**
 * Seconds a bot will hold its swing because another player is in the arc
 * before it gives up on that target — see botSwingHitsPlayer. Long enough
 * for someone walking past to clear the way, short enough that a player
 * deliberately standing in front of a bot can't pin it there.
 */
const BOT_SWING_BLOCKED_GIVE_UP = 3;

/** How far past the water's edge a thirsty bot stands before stepping in (see botNearestLakeWaterSpot). */
const BOT_SHORE_STAND_OFFSET = 24;
/** Close enough to that spot to stop walking and step into the water. */
const BOT_SHORE_REACHED_DIST = 30;

/**
 * How much a bot wants each resource, normally and when hungry. Higher wins
 * outright; distance only breaks ties between equal priorities. Trees score
 * above zero even on the food pass because they drop a berry alongside wood.
 */
// These are the defaults for a bot still climbing the tool tiers — see
// botResourcePriority, which adjusts gold and diamond as a bot moves past
// needing them and flattens everything once it's maxed out.
const BOT_MATERIAL_PRIORITY: Record<ResourceType, number> = {
  gold: 4, tree: 3, rock: 3, wheat: 1, berry: 1, purple_berry: 1, mushroom: 1, diamond: 0, ice: 0, cactus: 0,
};
const BOT_FOOD_PRIORITY: Record<ResourceType, number> = {
  berry: 4, purple_berry: 4, mushroom: 3, tree: 2, wheat: 1, rock: 0, gold: 0, diamond: 0, ice: 0, cactus: 0,
};

/** A hostile the bot AI is considering, flattened so spiders, foxes, and beetles look alike. */
interface BotThreat {
  id: string;
  x: number;
  y: number;
  radius: number;
  kind: 'spider' | 'fox' | 'beetle';
}

/**
 * Socket.IO room every freshly-connected socket starts in and leaves the
 * moment it joins a real game (see index.ts). Sockets still sitting in it
 * are the menu-screen audience for broadcastPreview below.
 */
export const LOBBY_ROOM = 'lobby';

export class Game {
  /** Set by index.ts; best scores feed the homepage's weekly board (see recordScore). */
  leaderboard: Leaderboard | null = null;
  private leaderboardTimer: NodeJS.Timeout | null = null;
  /** Live prices for the trading post's Market tab. */
  private readonly market = new Market();
  private readonly players = new Map<string, ServerPlayer>();
  private readonly inventories = new Map<string, Map<string, number>>();
  /** Seconds until each player can be pricked by a cactus again (see hurtOnCacti). */
  private readonly cactusCooldown = new Map<string, number>();
  // Spectator socket id -> the id of the player they're watching (see
  // handleSlashCommand). A stale entry (target disconnected) is cleaned up
  // lazily the next time broadcast() looks it up, so removePlayer only needs
  // to clear the watcher's own side of this.
  private readonly spectators = new Map<string, string>();
  // Sockets with "/camera" toggled on — see handleSlashCommand and
  // broadcast's viewDistance. Just the viewer's own id, so nothing to
  // resolve at broadcast time the way spectators' targets are; removePlayer
  // still clears it so a reused id can't inherit a stale entry.
  private readonly cameraViewers = new Set<string>();
  // Cached per-viewer full-map resource list, refreshed only every
  // CAMERA_RESOURCE_REFRESH_TICKS (see broadcast) rather than recomputed and
  // resent whole every tick — 1000+ resources at the full 20Hz rate bloats
  // that socket's own 'state' message enough to visibly delay everything
  // else riding along in it, player/mob positions included.
  private readonly cameraResourceCache = new Map<string, ResourceState[]>();
  // When each player was last sent the full resource list by mapResources.
  private readonly mapResourcesSentAt = new Map<string, number>();
  private readonly structures: ServerStructure[] = [];
  private readonly farmPlots = new Map<string, ServerFarmPlot>();
  // Stacks lying on the ground after being dragged out of a hotbar (see
  // handleDrop/updateDroppedItems), oldest first.
  private readonly droppedItems: DroppedItem[] = [];
  private nextDroppedItemId = 0;
  private readonly spiders = new Map<string, ServerSpider>();
  private readonly foxes = new Map<string, ServerFox>();
  private readonly beetles = new Map<string, ServerBeetle>();
  // At most one of each kind alive; bossTimers counts down to the next spawn
  // of each kind that isn't (see updateBosses).
  private readonly bosses = new Map<BossKind, ServerBoss>();
  private readonly bossTimers = new Map<BossKind, number>(BOSS_KINDS.map((k) => [k, BOSS_FIRST_SPAWN]));
  /**
   * Server-simulated players. Each one's `player` also lives in `players`
   * above, so from every other system's point of view — collision, mobs,
   * broadcast, the leaderboard — a bot simply is a player.
   */
  private readonly bots: ServerBot[] = [];
  // Mirrors `bots` above as a set of player ids, for the O(1) "is this
  // player a bot" check the hotbar cap needs (see isBot) — bots are never
  // removed once added (see addBots), so this only ever grows alongside them.
  private readonly botIds = new Set<string>();
  // The very first bot ever added — Tomas, per BOT_NAMES's fixed order (see
  // addBots). Featured in the pre-join menu backdrop (see buildPreviewState)
  // so a first-time visitor sees something alive happening before they've
  // even entered a name. Null when the server is run with BOT_COUNT=0.
  private previewBot: ServerBot | null = null;
  private readonly world: World;

  private tick = 0;
  private dayTime = 0; // 0 = noon, wraps 0..1
  // A "/rain" in effect: forces rain on (or holds it off) until `untilTick`,
  // overriding the natural tick-driven weather (see naturalRainAt). Sent to
  // every client as GameState.rainOverride; null means natural weather.
  private rainOverride: { raining: boolean; untilTick: number } | null = null;
  private lastTime = Date.now();
  private interval: ReturnType<typeof setInterval> | null = null;

  // Spiders are a night-only threat: they stop spawning and vanish outright
  // the moment day breaks (see updateSpiders), so `wasDay` just needs to
  // catch the night→day edge, not track the cycle in any richer way.
  private wasDay = true; // dayTime starts at 0 (noon), so this matches
  private spiderSpawnTimer = 0;
  // Second, faster timer that only rolls for a spot inside the dark forest
  // (see trySpawnSpiderInForest) — runs alongside spiderSpawnTimer, not
  // instead of it, so the forest gets denser at night on top of the usual
  // map-wide spawning rather than stealing from it.
  private spiderForestSpawnTimer = 0;

  // Foxes, unlike spiders, are tied to the dark forest rather than to the
  // clock — they spawn and hunt through both day and night, so there's no
  // day-edge clearing for them and this timer just runs continuously.
  private foxSpawnTimer = 0;

  // Beetles are the desert's own fox — tied to their biome, not the clock,
  // same continuously-running timer.
  private beetleSpawnTimer = 0;

  constructor(private readonly io: Server) {
    this.world = new World();
    this.world.generate();
    this.spawnTreasureChests();
  }

  /** One treasure chest at the heart of each sea island — the world's, so it's never cleared. */
  private spawnTreasureChests(): void {
    for (const island of this.world.islands) {
      this.structures.push(new ServerStructure('treasure_chest', island.x, island.y, WORLD_OWNER));
    }
  }

  // ── Lifecycle ──────────────────────────────────────────────────────────────

  /**
   * Multiplies every step's dt before anything reads it — movement, hunger,
   * crafting, the day/night cycle, resource respawns, bot decision/craft
   * timers, all of it — since every one of those is driven off the same dt
   * passed down from step() below. A dev-only knob (see index.ts's
   * GAME_SPEED) for watching a bot's whole tool progression play out in a
   * fraction of the real time rather than actually changing any game
   * balance; 1 (real time) unless start() is told otherwise.
   */
  private speedMultiplier = 1;

  start(speedMultiplier = 1): void {
    this.speedMultiplier = speedMultiplier;
    this.interval = setInterval(() => this.step(), 1000 / TICK_RATE);
    // Live scores go on the weekly board as they climb, not just at death,
    // so whoever's mid-run with a big score shows up on the homepage.
    this.leaderboardTimer = setInterval(() => {
      for (const player of this.players.values()) this.recordScore(player);
    }, 5000);
    console.log(`[Game] Running at ${TICK_RATE} ticks/s`);
    if (speedMultiplier !== 1) console.log(`[Game] Time is running at ${speedMultiplier}x`);
  }

  stop(): void {
    if (this.interval) clearInterval(this.interval);
    if (this.leaderboardTimer) clearInterval(this.leaderboardTimer);
  }

  /**
   * Puts a player's current score on the weekly leaderboard (it only keeps
   * their best). Bots count too, so players have someone to chase.
   */
  private recordScore(player: ServerPlayer): void {
    if (!this.leaderboard) return;
    this.leaderboard.submit(player.name, player.score);
  }

  // ── Socket API ─────────────────────────────────────────────────────────────

  addPlayer(socket: Socket, name: string, look?: Partial<PlayerLook> | null): void {
    const sanitised = (name || '').trim().slice(0, 16) || 'Anonymous';
    // The look is untrusted client input — ServerPlayer runs it through
    // sanitizeLook, so out-of-range or missing fields fall back to defaults.
    const player = new ServerPlayer(socket.id, sanitised, MAX_HEALTH, look);
    this.players.set(socket.id, player);
    this.inventories.set(socket.id, new Map());

    const payload: JoinedPayload = { id: socket.id, mapSize: MAP_SIZE, lakes: this.world.lakes, islands: this.world.islands };
    socket.emit('joined', payload);
    socket.emit('marketHistory', this.market.snapshot());
    console.log(`[Game] + ${sanitised} (${socket.id})`);
  }

  removePlayer(id: string): void {
    const player = this.players.get(id);
    if (player) this.recordScore(player);
    this.players.delete(id);
    this.inventories.delete(id);
    this.cactusCooldown.delete(id);
    this.spectators.delete(id);
    this.cameraViewers.delete(id);
    this.cameraResourceCache.delete(id);
    this.mapResourcesSentAt.delete(id);
    // Leaving clears what they built, same as dying. Nothing survives a
    // disconnect to be reclaimed — ids are per-socket, so a returning player
    // is a new player and could never own these again. Without this a
    // crafting bench (which has no lifetime of its own) would sit on the map
    // for the rest of the server's uptime, one more every time anyone quits.
    this.openChests.delete(id);
    this.releasePet(id);
    this.removeStructuresOwnedBy(id);
    this.removeFarmPlotsOwnedBy(id);
    if (player) console.log(`[Game] - ${player.name} (${id})`);
  }

  handleInput(id: string, input: PlayerInput): void {
    if (this.spectators.has(id)) return; // Spectating freezes your own body — see broadcast
    const player = this.players.get(id);
    if (player) player.input = input;
  }

  /**
   * Starts a craft. Ingredients are deducted immediately so they can't be
   * spent twice while the timer runs; the result lands in the inventory when
   * the timer finishes (see tickCrafting).
   */
  handleCraft(id: string, { recipeId }: CraftRequest): void {
    if (this.spectators.has(id)) return;
    const player = this.players.get(id);
    const inv = this.inventories.get(id);
    if (!player || !inv) return;
    if (player.crafting) return; // Already busy

    const recipe = RECIPES_BY_ID[recipeId];
    if (!recipe) return;
    if (recipe.requiresBench && !this.isNearBench(player)) {
      this.sendInventory(player, 'Need a crafting bench');
      return;
    }
    if (recipe.requiresCampfire && !this.isNearFire(player)) {
      this.sendInventory(player, 'Need a campfire');
      return;
    }
    if (!canAfford(recipe, Object.fromEntries(inv))) return;
    if (!inv.has(recipe.id) && !this.hasHotbarRoom(player, inv, recipe.cost)) {
      this.sendInventory(player, 'Hotbar full — craft a backpack for more room');
      return;
    }

    for (const [item, need] of Object.entries(recipe.cost)) {
      const left = (inv.get(item) ?? 0) - need;
      if (left > 0) inv.set(item, left);
      else inv.delete(item);
    }

    player.crafting = { recipe, remaining: recipe.craftTime };
    this.sendInventory(player, `Crafting ${recipe.name}…`);
  }

  /** Places a crafted structure from the inventory into the world. */
  handlePlace(id: string, { itemId, x, y }: PlaceRequest): void {
    if (this.spectators.has(id)) return;
    const player = this.players.get(id);
    const inv = this.inventories.get(id);
    if (!player || !inv) return;

    const recipe = RECIPES_BY_ID[itemId];
    if (!recipe?.placeAs) return; // Not a placeable item
    if ((inv.get(itemId) ?? 0) < 1) return;

    if (Math.hypot(x - player.x, y - player.y) > PLACE_RANGE || x < 0 || y < 0 || x > MAP_SIZE || y > MAP_SIZE) {
      this.sendInventory(player, 'Too far away');
      return;
    }
    if (!this.isPlaceable(x, y, recipe.placeAs)) {
      this.sendInventory(player, "Can't build there");
      return;
    }

    const left = (inv.get(itemId) ?? 0) - 1;
    if (left > 0) inv.set(itemId, left);
    else inv.delete(itemId);

    // One bedroll per player — laying a new one down rolls up the old one,
    // so "where will I wake up" always has a single answer.
    if (recipe.placeAs === 'bedroll') {
      for (let i = this.structures.length - 1; i >= 0; i--) {
        const s = this.structures[i];
        if (s.type === 'bedroll' && s.ownerId === id) this.removeStructure(i);
      }
    }

    const structure = new ServerStructure(recipe.placeAs, x, y, id);
    if (structure.type === 'door') structure.ownerName = player.name;
    this.structures.push(structure);
    // Only a wall needs to be stamped into the fox nav grid — it's the one
    // structure big and solid enough that a fox routing straight through
    // where it now stands would visibly clip it before the physical push-out
    // (see pushOutOfStructures) ever caught it. A campfire/bench is small
    // enough that bumping and settling beside it, same as always, is fine.
    // A door blocks foxes exactly like a wall does.
    if (structure.type === 'wall' || structure.type === 'door') {
      this.world.addNavObstacle(structure.id, structure.x, structure.y, STRUCTURE_COLLISION_RADIUS[structure.type]);
    }
    this.sendInventory(player, `${recipe.name} placed`);
  }

  /** Nearest farm plot to (x, y) within `radius`, or null — used by handlePlant to resolve a mouse-aimed click onto an actual plot (watering isn't aimed this way any more — see handleWater/findFarmPlotsInRange). */
  private nearestFarmPlot(x: number, y: number, radius: number): ServerFarmPlot | null {
    let best: ServerFarmPlot | null = null;
    let bestDist = radius;
    for (const plot of this.farmPlots.values()) {
      const dist = Math.hypot(x - plot.x, y - plot.y);
      if (dist <= bestDist) {
        best = plot;
        bestDist = dist;
      }
    }
    return best;
  }

  /**
   * Rejects a tilling spot that overlaps a resource, water, another farm
   * plot, or a structure — same clearance reasoning as isPlaceable (see its
   * own doc comment), just measured against FARM_PLOT_SPAN's footprint
   * instead of a StructureType's. Also confines plots to ordinary plains
   * ground: the dark forest (and the desert carved out of its own band, see
   * isInDesert) is excluded outright, both so the client's plot rendering
   * never has to contend with the forest/desert ground layers drawn over
   * plains (see Renderer.drawWorld) and so a crop doesn't quietly inherit
   * the desert's own DESERT_THIRST_MULTIPLIER-style hostility for free.
   */
  private isTillable(x: number, y: number): boolean {
    if (y < darkForestBandAt(x) || isInDesert(x, y)) return false;

    const half = FARM_PLOT_SPAN / 2;
    if (this.world.isBlockedByLake(x, y, half)) return false;
    if (this.world.isBlockedBySeaWater(x, y, half)) return false;

    for (const r of this.world.getNearby(x, y, half + MAX_PLACEMENT_CLEARANCE)) {
      if (Math.hypot(x - r.x, y - r.y) < PLACEMENT_CLEARANCE[r.type] * resourceExtentScale(r.type, r.sizeScale) + half) return false;
    }
    for (const s of this.structures) {
      if (Math.hypot(x - s.x, y - s.y) < (FARM_PLOT_SPAN + STRUCTURE_SPAN[s.type]) / 2) return false;
    }
    // Every plot (this one included, once tilled) sits at an exact multiple
    // of FARM_PLOT_SPAN — see handleTill's snap — so this is really an exact
    // "is this the same cell" check: two distinct cells are always this far
    // apart or more, never partway. Adjacent (touching, not overlapping)
    // cells land exactly on the boundary and are still allowed through.
    for (const p of this.farmPlots.values()) {
      if (Math.hypot(x - p.x, y - p.y) < FARM_PLOT_SPAN) return false;
    }
    return true;
  }

  /**
   * Tills a patch of bare ground into a farm plot — must be holding a hoe.
   * The aim point snaps to the nearest FARM_PLOT_SPAN-multiple world
   * position (the exact same "round to a span-sized cell" trick
   * resourceCell already uses to grid-align trees/rocks/wheat — see
   * biome.ts) rather than landing wherever the mouse happened to be. That
   * keeps every plot aligned to the game's placement grid, and — since
   * isTillable's own plot-clearance check is a distance-under-FARM_PLOT_SPAN
   * test — is what actually makes two plots geometrically unable to
   * overlap: snapped to the same grid, two distinct cells are always either
   * identical (rejected below) or a full span-or-more apart.
   */
  handleTill(id: string, { x, y }: TillRequest): void {
    if (this.spectators.has(id)) return;
    const player = this.players.get(id);
    const inv = this.inventories.get(id);
    if (!player || !inv) return;
    if (player.input.held !== WOODEN_HOE_ID || (inv.get(WOODEN_HOE_ID) ?? 0) < 1) return;

    const { gx, gy } = resourceCell(x, y, FARM_PLOT_SPAN);
    const tx = gx * FARM_PLOT_SPAN;
    const ty = gy * FARM_PLOT_SPAN;

    if (Math.hypot(tx - player.x, ty - player.y) > PLACE_RANGE || tx < 0 || ty < 0 || tx > MAP_SIZE || ty > MAP_SIZE) {
      this.sendInventory(player, 'Too far away');
      return;
    }
    if (!this.isTillable(tx, ty)) {
      this.sendInventory(player, "Can't till there");
      return;
    }

    const plot = new ServerFarmPlot(tx, ty, id);
    this.farmPlots.set(plot.id, plot);
    this.sendInventory(player, 'Tilled the soil');
  }

  /** Plants a seed into an existing bare farm plot — must be holding the matching seed. */
  handlePlant(id: string, { itemId, x, y }: PlantRequest): void {
    if (this.spectators.has(id)) return;
    const player = this.players.get(id);
    const inv = this.inventories.get(id);
    if (!player || !inv) return;

    const crop: CropType | null = itemId === BERRY_SEED_ID ? 'berry' : itemId === WHEAT_SEED_ID ? 'wheat' : null;
    if (!crop || (inv.get(itemId) ?? 0) < 1) return;
    if (Math.hypot(x - player.x, y - player.y) > PLACE_RANGE) return;

    const plot = this.nearestFarmPlot(x, y, FARM_PLOT_INTERACT_RADIUS);
    if (!plot) {
      this.sendInventory(player, 'Needs tilled soil');
      return;
    }
    if (plot.crop) {
      this.sendInventory(player, 'Already planted');
      return;
    }

    plot.plant(crop);
    const left = (inv.get(itemId) ?? 0) - 1;
    if (left > 0) inv.set(itemId, left);
    else inv.delete(itemId);
    this.sendInventory(player, `Planted ${RECIPES_BY_ID[itemId].name.toLowerCase()}`);
  }

  /**
   * Waters every farm plot within swing range in one go — must be holding a
   * watering can with charges left. Deliberately the same swing-cone reach
   * a harvest connects with (see inSwingRange/findFarmPlotsInRange), not a
   * single mouse-aimed plot: one pour spends one charge regardless of how
   * many plots it lands on, the same way one harvest swing costs a single
   * cooldown no matter how many resources it hits, so watering a small
   * cluster of beds is one action instead of one click per bed.
   */
  handleWater(id: string): void {
    if (this.spectators.has(id)) return;
    const player = this.players.get(id);
    const inv = this.inventories.get(id);
    if (!player || !inv) return;
    if (player.input.held !== WATERING_CAN_ID || (inv.get(WATERING_CAN_ID) ?? 0) < 1) return;
    if (player.wateringCanCharges < 1) {
      this.sendInventory(player, 'Watering can is empty — refill by wading into water');
      return;
    }

    const plots = this.findFarmPlotsInRange(player, false);
    if (plots.length === 0) return;

    for (const plot of plots) plot.water();
    player.wateringCanCharges -= 1;
    const label = plots.length === 1 ? 'plot' : 'plots';
    this.sendInventory(player, `Watered ${plots.length} ${label} — ${player.wateringCanCharges}/${WATERING_CAN_MAX_CHARGES} uses left`);
  }

  /** Refills a held watering can to full while its owner is wading — see WATERING_CAN_MAX_CHARGES. */
  private refillWateringCan(player: ServerPlayer, inWater: boolean): void {
    if (!inWater || player.wateringCanCharges >= WATERING_CAN_MAX_CHARGES) return;
    const inv = this.inventories.get(player.id);
    if (!inv || (inv.get(WATERING_CAN_ID) ?? 0) < 1) return;
    player.wateringCanCharges = WATERING_CAN_MAX_CHARGES;
  }

  /** Ages every farm plot's growth/wetness — see ServerFarmPlot.update. */
  private updateFarmPlots(dt: number): void {
    // Rain waters every exposed plot for free, keeping it topped up for as
    // long as it falls (and WATERING_WET_DURATION after).
    const raining = this.isRaining();
    for (const plot of this.farmPlots.values()) {
      if (raining && !isInDesert(plot.x, plot.y)) plot.water();
      plot.update(dt);
    }
  }

  /** Removes every farm plot a given player tilled — see checkDeath/removePlayer, same "nothing survives" rule as removeStructuresOwnedBy. */
  private removeFarmPlotsOwnedBy(ownerId: string): void {
    for (const plot of this.farmPlots.values()) {
      if (plot.ownerId === ownerId) this.farmPlots.delete(plot.id);
    }
  }

  /**
   * Ages every structure, dropping the ones that burn out this tick (see
   * ServerStructure.update). Torn-down structures need no teardown beyond
   * leaving the array — except a wall, which also has to give back the nav
   * grid footprint it was stamped with in handlePlace (see removeStructure).
   */
  private updateStructures(dt: number): void {
    for (let i = this.structures.length - 1; i >= 0; i--) {
      const s = this.structures[i];
      // Rain douses an exposed campfire faster (see RAIN_CAMPFIRE_BURN_MULTIPLIER).
      const burn = s.type === 'campfire' && this.isRainingAt(s.x, s.y) ? RAIN_CAMPFIRE_BURN_MULTIPLIER : 1;
      if (s.update(dt * burn)) this.removeStructure(i);
    }
    this.refreshOpenChests();
  }

  /** Splices out structure `index`, undoing whatever handlePlace set up for it. */
  private removeStructure(index: number): void {
    const [structure] = this.structures.splice(index, 1);
    if (structure.type === 'wall' || structure.type === 'door') this.world.removeNavObstacle(structure.id);
  }

  /** Removes everything a given player built — see checkDeath. */
  private removeStructuresOwnedBy(ownerId: string, keepChests = false): void {
    for (let i = this.structures.length - 1; i >= 0; i--) {
      const s = this.structures[i];
      if (s.ownerId !== ownerId) continue;
      // Chests and bedrolls are what outlast a death (see checkDeath).
      if (keepChests && (s.type === 'chest' || s.type === 'bedroll')) continue;
      this.removeStructure(i);
    }
  }

  /** Casts a fishing line at a world position — must be lake water, in range, rod in hand. */
  handleCast(id: string, { x, y }: CastRequest): void {
    if (this.spectators.has(id)) return;
    const player = this.players.get(id);
    const inv = this.inventories.get(id);
    if (!player || !inv) return;
    if (player.fishing) return; // Already got a line out
    if (player.input.held !== FISHING_ROD_ID || (inv.get(FISHING_ROD_ID) ?? 0) < 1) return;

    if (Math.hypot(x - player.x, y - player.y) > CAST_RANGE) {
      this.sendInventory(player, 'Too far to cast');
      return;
    }
    // A frozen tundra lake takes a line too — through the ice (see
    // tickFishing, which draws its catch from the frozen-only species).
    if (!this.world.isInWater(x, y) && !this.world.isOnFrozenLake(x, y)) {
      this.sendInventory(player, 'Cast it in the water');
      return;
    }

    player.fishing = { x, y, bite: false, remaining: FISH_WAIT_MIN + Math.random() * (FISH_WAIT_MAX - FISH_WAIT_MIN) };
    // Reuses the harvest-swing cooldown/animation for the cast fling itself
    // — same forward-lunge motion already driven by harvestCooldown client-side.
    player.startHarvestCooldown();
  }

  /**
   * Eats a food item straight from the hotbar. Unlike place/cast, this isn't
   * gated on player.input.held — food is never held at all (see HUD's
   * selectSlot client-side), so the item comes from the request instead.
   * The inventory is still the authority on whether the player actually
   * owns it, same as everywhere else — the request is just a claim.
   */
  handleEat(id: string, { itemId }: EatRequest): void {
    if (this.spectators.has(id)) return;
    const player = this.players.get(id);
    const inv = this.inventories.get(id);
    if (!player || !inv) return;
    if (!FOOD_ITEMS.has(itemId) || (inv.get(itemId) ?? 0) < 1) return;

    const left = (inv.get(itemId) ?? 0) - 1;
    if (left > 0) inv.set(itemId, left);
    else inv.delete(itemId);

    // A consumable can restore any mix of the four stats — see
    // FOOD_HUNGER_RESTORE and the CONSUMABLE_* maps — so the toast lists
    // whichever ones this item actually touched.
    const gains: string[] = [];
    const hunger = FOOD_HUNGER_RESTORE[itemId];
    if (hunger) {
      player.hunger = Math.min(MAX_HUNGER, player.hunger + hunger);
      gains.push(`+${hunger} hunger`);
    }
    const thirst = CONSUMABLE_THIRST_RESTORE[itemId];
    if (thirst) {
      player.thirst = Math.min(MAX_THIRST, player.thirst + thirst);
      gains.push(`+${thirst} thirst`);
    }
    const warmth = CONSUMABLE_WARMTH_RESTORE[itemId];
    if (warmth) {
      player.temperature = Math.min(100, player.temperature + warmth);
      gains.push(`+${warmth} warmth`);
    }
    const cooling = CONSUMABLE_COOLING_SECONDS[itemId];
    if (cooling) {
      player.cooling = Math.max(player.cooling, cooling);
      gains.push(`cooled for ${cooling}s`);
    }
    const health = CONSUMABLE_HEALTH_RESTORE[itemId];
    if (health && player.health > 0) {
      player.health = Math.min(player.maxHealth, player.health + health);
      gains.push(`+${health} health`);
    }
    this.sendInventory(player, gains.join(', '));
  }

  /**
   * Executes `quantity` batches of a trading-post offer at once (see
   * TRADE_OFFERS and the trading post's quantity stepper) — an instant,
   * one-way exchange with no craft timer and no position/held-item
   * involved, unlike every other inventory-mutating request.
   * Ingredients-then-result is the same "pay first" shape handleCraft uses
   * (see hasHotbarRoom), just resolved in one step instead of over a
   * countdown, and scaled by the whole batch at once rather than looped —
   * a client claiming a huge quantity just fails the affordability check
   * below, the same as claiming a huge single-item cost would.
   */
  handleTrade(id: string, { offerId, quantity }: TradeRequest): void {
    if (this.spectators.has(id)) return;
    const player = this.players.get(id);
    const inv = this.inventories.get(id);
    if (!player || !inv) return;

    const offer = TRADE_OFFERS_BY_ID[offerId];
    if (!offer) return;
    const qty = Math.max(1, Math.min(MAX_TRADE_QUANTITY, Math.floor(quantity) || 1));
    const giveAmount = offer.give.amount * qty;
    const getAmount = offer.get.amount * qty;

    const invRecord = Object.fromEntries(inv);
    if (tradeGiveCount(offer.give.type, invRecord) < giveAmount) return;
    // What actually leaves the inventory — one item, or for a fish offer a
    // mix of species, commonest first (see tradeSpend).
    const spend = tradeSpend(offer.give.type, giveAmount, invRecord);
    if (!inv.has(offer.get.type) && !this.hasHotbarRoom(player, inv, spend)) {
      this.sendInventory(player, 'Hotbar full — craft a backpack for more room');
      return;
    }

    for (const [item, amount] of Object.entries(spend)) {
      const left = (inv.get(item) ?? 0) - amount;
      if (left > 0) inv.set(item, left);
      else inv.delete(item);
    }

    inv.set(offer.get.type, (inv.get(offer.get.type) ?? 0) + getAmount);
    this.sendInventory(player, `Traded ${giveAmount} ${offer.give.type} for ${getAmount} ${offer.get.type}`);
  }

  /**
   * Sells items for score from the trading post's Market tab (see
   * Market for how prices move) — works from anywhere, like handleTrade.
   * Selling pushes the item's price down for everyone. `count` is clamped down to what's actually in the inventory.
   */
  handleMarketSell(id: string, { itemId, count }: MarketSellRequest): void {
    if (this.spectators.has(id)) return;
    const player = this.players.get(id);
    const inv = this.inventories.get(id);
    if (!player || !inv) return;

    if (typeof itemId !== 'string' || !Object.prototype.hasOwnProperty.call(MARKET_PRICES, itemId)) return;

    const owned = inv.get(itemId) ?? 0;
    const qty = Math.min(owned, Math.max(1, Math.floor(Number(count)) || 1));
    if (qty <= 0) return;

    if (owned - qty > 0) inv.set(itemId, owned - qty);
    else inv.delete(itemId);
    const earned = this.market.sell(itemId, qty);
    player.score += earned;
    this.broadcastMarket({ prices: { [itemId]: this.market.price(itemId) }, tick: false });
    this.sendInventory(player, `Sold ${qty} ${itemId.replace(/_/g, ' ')} for ${earned.toFixed(earned < 10 ? 1 : 0)} score`);
  }

  /** Sends new prices to everyone in the game (not the menu-screen lobby). */
  private broadcastMarket(payload: MarketPricesPayload): void {
    this.io.except(LOBBY_ROOM).emit('marketPrices', payload);
  }

  /**
   * Puts on (or, if it's already worn, takes back off) a suit of armor, a
   * torch, or a backpack — three independent equip slots (see
   * ServerPlayer.armor/torch/backpack) that share this one handler since all
   * three toggle the same way. Ownership is re-checked at broadcast time
   * regardless (see armorOf/torchOf/backpackOf), so this just records the
   * player's choice — same toggle-by-resending-the-same-id shape as
   * EquipRequest documents.
   */
  handleEquip(id: string, { itemId }: EquipRequest): void {
    if (this.spectators.has(id)) return;
    const player = this.players.get(id);
    const inv = this.inventories.get(id);
    if (!player || !inv) return;
    if ((inv.get(itemId) ?? 0) < 1) return;

    if (ARMOR_IDS.has(itemId)) {
      player.armor = player.armor === itemId ? null : itemId;
      this.sendInventory(player, player.armor ? `${RECIPES_BY_ID[itemId].name} equipped` : `${RECIPES_BY_ID[itemId].name} unequipped`);
    } else if (TORCH_IDS.has(itemId)) {
      player.torch = player.torch === itemId ? null : itemId;
      // Freshly lit each time it's put on — see ServerPlayer.torchRemaining
      // and Game.tickTorch, which counts it back down to 0 while worn.
      player.torchRemaining = player.torch ? TORCH_LIFETIME : 0;
      this.sendInventory(player, player.torch ? `${RECIPES_BY_ID[itemId].name} equipped` : `${RECIPES_BY_ID[itemId].name} unequipped`);
    } else if (BACKPACK_IDS.has(itemId)) {
      player.backpack = player.backpack === itemId ? null : itemId;
      this.sendInventory(player, player.backpack ? `${RECIPES_BY_ID[itemId].name} equipped` : `${RECIPES_BY_ID[itemId].name} unequipped`);
    } else if (COAT_IDS.has(itemId)) {
      player.coat = player.coat === itemId ? null : itemId;
      this.sendInventory(player, player.coat ? `${RECIPES_BY_ID[itemId].name} equipped` : `${RECIPES_BY_ID[itemId].name} unequipped`);
    }
  }

  /**
   * Burns down a worn torch's remaining life (see ServerPlayer.torchRemaining),
   * only while it's actually equipped — sitting unlit in inventory doesn't
   * age it. Once it hits 0 the torch is spent: unequipped and removed from
   * inventory outright, same as a campfire running out (see
   * CAMPFIRE_LIFETIME) but on a much shorter, disposable timescale.
   */
  private tickTorch(player: ServerPlayer, dt: number): void {
    if (!player.torch) return;
    player.torchRemaining -= dt;
    if (player.torchRemaining > 0) return;

    const itemId = player.torch;
    player.torch = null;
    player.torchRemaining = 0;
    const inv = this.inventories.get(player.id);
    if (!inv) return;
    const remaining = (inv.get(itemId) ?? 0) - 1;
    if (remaining > 0) inv.set(itemId, remaining);
    else inv.delete(itemId);
    this.sendInventory(player, `${RECIPES_BY_ID[itemId].name} burned out`);
  }

  /**
   * Broadcasts a chat message and puts it above the sender's head. The text is
   * re-sanitised here rather than trusted from the client: control characters
   * (newlines included, which would break the log's line layout) are stripped
   * and the length is capped, since nothing stops a modified client from
   * ignoring its own input's maxlength.
   */
  handleChat(id: string, { text }: ChatRequest): void {
    const player = this.players.get(id);
    if (!player || player.chatCooldown > 0) return;

    const clean = String(text ?? '')
      .replace(/[\u0000-\u001f\u007f]/g, ' ')
      .trim()
      .slice(0, CHAT_MAX_LENGTH);
    if (!clean) return;

    player.chatCooldown = CHAT_COOLDOWN;

    // Slash commands are parsed here rather than broadcast — see
    // handleSlashCommand. Currently just spectate.
    if (clean.startsWith('/')) {
      this.handleSlashCommand(player, clean.slice(1));
      return;
    }

    player.chat = clean;
    player.chatRemaining = CHAT_BUBBLE_SECONDS;

    const message: ChatMessage = { id: player.id, name: player.name, text: clean };
    this.io.emit('chat', message);
  }

  /**
   * "/spectate <name>" watches another player through their own camera, stat
   * bars and hotbar instead of your own (see broadcast's anchor swap and
   * sendInventory's relay) — your own body freezes in place meanwhile (see
   * the spectator guards in handleInput/handleCraft/handlePlace/handleCast/
   * handleEat). "/spectate" with no name, or "/unspectate", stops.
   *
   * "/camera" toggles the full-map view (see broadcast's viewDistance and
   * GameState.cameraMode) — unlike spectating it doesn't touch movement or
   * anchor, it just widens what this socket is sent so the client's zoomed-
   * out camera (see Camera.frameMap) has the whole map's resources to draw
   * instead of only whatever was already within VIEW_DISTANCE.
   *
   * Feedback goes back over 'system' to just this socket rather than the
   * public chat log, since nobody else needs to see it.
   */
  private handleSlashCommand(player: ServerPlayer, command: string): void {
    const [rawCmd, ...rest] = command.trim().split(/\s+/);
    const cmd = (rawCmd ?? '').toLowerCase();
    const arg = rest.join(' ').trim();

    if (cmd === 'unspectate' || (cmd === 'spectate' && !arg)) {
      const wasSpectating = this.stopSpectating(player);
      this.sendSystem(player, wasSpectating ? 'Stopped spectating' : 'Not spectating anyone');
      return;
    }

    if (cmd === 'spectate') {
      const target = this.findPlayerByName(arg);
      if (!target) {
        this.sendSystem(player, `No player named "${arg}"`);
        return;
      }
      if (target.id === player.id) {
        this.sendSystem(player, "You can't spectate yourself");
        return;
      }
      this.spectators.set(player.id, target.id);
      this.sendSystem(player, `Now spectating ${target.name}`);
      // Hands over their current hotbar right away rather than waiting for
      // it to next change (see sendInventory's spectator relay).
      this.sendInventory(target);
      return;
    }

    if (cmd === 'camera') {
      const enabled = !this.cameraViewers.delete(player.id);
      if (enabled) this.cameraViewers.add(player.id);
      else this.cameraResourceCache.delete(player.id); // stale once broadcast stops refreshing it
      this.sendSystem(player, enabled ? 'Full map view — Esc or /camera to return' : 'Camera restored');
      return;
    }

    if (cmd === 'rain') {
      this.toggleRain(player);
      return;
    }

    if (cmd === 'help') {
      // Kept to three short lines at most: the chat box only shows its
      // last five, and the heading shouldn't scroll away.
      this.sendSystem(player, 'Commands: /help, /day, /night, /rain, /camera');
      this.sendSystem(player, '/spectate <name>, /unspectate');
      if (process.env.DEV_COMMANDS === '1') this.sendSystem(player, 'Dev: /tp <x> <y>, /give <item> [amount], /boss');
      return;
    }

    // Time is shared, so everyone is told who changed it — same as /rain.
    if (cmd === 'day' || cmd === 'night') {
      // dayTime 0 is noon, 0.5 midnight; these jump to just after sunrise
      // and just after sunset (see DAY_FRACTION and daycycle.ts).
      this.dayTime = cmd === 'day' ? DAY_START_TIME : NIGHT_START_TIME;
      this.io.emit('system', cmd === 'day' ? `☀️ ${player.name} made it day` : `🌙 ${player.name} made it night`);
      return;
    }

    // Testing helpers, only when the server is started with DEV_COMMANDS=1 —
    // never on a normal server, where they'd just be cheats.
    if (process.env.DEV_COMMANDS === '1') {
      if (cmd === 'tp') {
        const [tx, ty] = rest.map(Number);
        if (Number.isFinite(tx) && Number.isFinite(ty)) {
          player.x = clamp(tx, PLAYER_RADIUS, MAP_SIZE - PLAYER_RADIUS);
          player.y = clamp(ty, PLAYER_RADIUS, MAP_SIZE - PLAYER_RADIUS);
          this.sendSystem(player, `Teleported to ${Math.round(player.x)}, ${Math.round(player.y)}`);
        } else {
          this.sendSystem(player, 'Usage: /tp <x> <y>');
        }
        return;
      }
      if (cmd === 'boss') {
        // Wakes every boss that isn't already out.
        for (const kind of BOSS_KINDS) if (!this.bosses.has(kind)) this.bossTimers.set(kind, 0);
        this.sendSystem(player, 'Waking the bosses…');
        return;
      }
      if (cmd === 'give') {
        const itemId = rest[0];
        const amount = Math.max(1, Math.floor(Number(rest[1] ?? 1)) || 1);
        const inv = this.inventories.get(player.id);
        if (itemId && inv) {
          inv.set(itemId, (inv.get(itemId) ?? 0) + amount);
          this.sendInventory(player, `Got ${amount} ${itemId}`);
        } else {
          this.sendSystem(player, 'Usage: /give <item> [amount]');
        }
        return;
      }
    }

    this.sendSystem(player, `Unknown command: /${cmd}`);
  }

  /**
   * "/rain": if it's raining (naturally or from an earlier /rain), stop it;
   * otherwise make it rain for RAIN_OVERRIDE_SECONDS. A cancel holds off
   * only until the natural front it interrupted would have ended (capped at
   * RAIN_CANCEL_MAX_SECONDS) — after that, ordinary weather resumes. Weather
   * is shared, so everyone is told who changed it.
   */
  private toggleRain(player: ServerPlayer): void {
    const seconds = this.tick / TICK_RATE;
    const raining = this.rainOverride ? this.rainOverride.raining : naturalRainAt(seconds) > RAINING_THRESHOLD;
    if (raining) {
      const hold = this.rainOverride?.raining ? 0 : secondsUntilRainStops(seconds, RAIN_CANCEL_MAX_SECONDS);
      // Cancelling a /rain with no natural front behind it just drops the
      // override — natural (dry) weather is already what's left.
      this.rainOverride = hold > 0 ? { raining: false, untilTick: this.tick + hold * TICK_RATE } : null;
      this.io.emit('system', `🌤 ${player.name} cleared the rain`);
    } else {
      this.rainOverride = { raining: true, untilTick: this.tick + RAIN_OVERRIDE_SECONDS * TICK_RATE };
      this.io.emit('system', `🌧 ${player.name} called in the rain`);
    }
  }

  /** True while it's raining anywhere — /rain's override if one is in effect, else the natural weather. */
  private isRaining(): boolean {
    if (this.rainOverride) return this.rainOverride.raining;
    return naturalRainAt(this.tick / TICK_RATE) > RAINING_THRESHOLD;
  }

  /** True where rain actually falls right now — never in the desert (the client draws none there either). */
  private isRainingAt(x: number, y: number): boolean {
    // Neither the desert nor the tundra gets rain — the tundra has its own
    // constant snowfall instead (see Renderer.drawSnowfall and its cold).
    return this.isRaining() && !isInDesert(x, y) && !isInTundra(x, y);
  }

  // ── Chests ─────────────────────────────────────────────────────────────────

  /**
   * Storage chests currently open, player id → chest id — so changes to a
   * chest's contents can be pushed to everyone looking at it, and so a
   * player who walks away stops being sent updates (see refreshOpenChests).
   */
  private readonly openChests = new Map<string, string>();

  private chestNear(player: ServerPlayer, structureId: string): ServerStructure | null {
    const chest = this.structures.find((s) => s.id === structureId);
    if (!chest || (chest.type !== 'chest' && chest.type !== 'treasure_chest')) return null;
    if (Math.hypot(chest.x - player.x, chest.y - player.y) > CHEST_USE_RADIUS) return null;
    return chest;
  }

  /** Opens a storage chest's panel — or, for an island treasure chest, loots it on the spot. */
  handleChestOpen(id: string, { structureId }: ChestOpenRequest): void {
    if (this.spectators.has(id)) return;
    const player = this.players.get(id);
    const inv = this.inventories.get(id);
    if (!player || !inv) return;
    const chest = this.chestNear(player, structureId);
    if (!chest) return;

    if (chest.type === 'treasure_chest') {
      this.lootTreasure(player, inv, chest);
      return;
    }
    this.openChests.set(player.id, chest.id);
    this.sendChest(player, chest);
  }

  private lootTreasure(player: ServerPlayer, inv: Map<string, number>, chest: ServerStructure): void {
    if (chest.looted) {
      this.sendInventory(player, `Empty — refills in ${Math.ceil(chest.refillRemaining / 60)} min`);
      return;
    }
    const drops: { type: string; count: number }[] = [];
    for (const loot of TREASURE_LOOT) {
      if (Math.random() > loot.chance) continue;
      const count = loot.min + Math.floor(Math.random() * (loot.max - loot.min + 1));
      const got = this.gainItem(player, inv, loot.type, count);
      if (got > 0) drops.push({ type: loot.type, count: got });
    }
    if (drops.length === 0) {
      // A full hotbar takes nothing — leave the chest for someone with room.
      this.sendInventory(player, 'Hotbar full — no room for the treasure');
      return;
    }
    chest.refillRemaining = TREASURE_REFILL_SECONDS;
    player.score += TREASURE_SCORE;
    // Same payload a harvest uses, so the client's pickup arcs fly the loot in.
    this.io.sockets.sockets.get(player.id)?.emit('harvest', { drops, inventory: Object.fromEntries(inv) });
    this.io.emit('system', `💰 ${player.name} found island treasure!`);
  }

  /**
   * Moves items between the open storage chest and the player's inventory.
   * Deposits respect CHEST_SLOTS; withdrawals respect the hotbar's own cap
   * (see gainItem). Anyone in reach can use any chest — keeping a stash
   * safe means keeping people away from it.
   */
  handleChestMove(id: string, { structureId, itemId, count, toChest }: ChestMoveRequest): void {
    if (this.spectators.has(id)) return;
    const player = this.players.get(id);
    const inv = this.inventories.get(id);
    if (!player || !inv) return;
    const chest = this.chestNear(player, structureId);
    const storage = chest?.storage;
    if (!chest || !storage) return;
    const want = Math.floor(count);
    if (!(want > 0)) return;

    if (toChest) {
      const have = inv.get(itemId) ?? 0;
      const n = Math.min(want, have);
      if (n <= 0) return;
      if (!storage.has(itemId) && storage.size >= CHEST_SLOTS) {
        this.sendInventory(player, 'Chest is full');
        return;
      }
      // Can't stash something you're wearing — take it off first.
      if (n === have && (player.armor === itemId || player.torch === itemId || player.backpack === itemId || player.coat === itemId)) {
        this.sendInventory(player, 'Unequip it first');
        return;
      }
      storage.set(itemId, (storage.get(itemId) ?? 0) + n);
      if (have - n > 0) inv.set(itemId, have - n);
      else inv.delete(itemId);
    } else {
      const stored = storage.get(itemId) ?? 0;
      const n = Math.min(want, stored);
      if (n <= 0) return;
      if (this.gainItem(player, inv, itemId, n) === 0) {
        this.sendInventory(player, 'Hotbar full');
        return;
      }
      if (stored - n > 0) storage.set(itemId, stored - n);
      else storage.delete(itemId);
    }
    this.sendInventory(player);
    for (const [viewerId, chestId] of this.openChests) {
      const viewer = this.players.get(viewerId);
      if (viewer && chestId === chest.id) this.sendChest(viewer, chest);
    }
  }

  /**
   * Drops `count` of an item from the hotbar onto the ground, where the
   * player let go of the drag — clamped to between DROP_MIN_DISTANCE and
   * DROP_MAX_DISTANCE from them (see DropRequest). Dropping the last of
   * something worn takes it off first, same as it running out would.
   */
  handleDrop(id: string, { itemId, count, x, y }: DropRequest): void {
    if (this.spectators.has(id)) return;
    const player = this.players.get(id);
    const inv = this.inventories.get(id);
    if (!player || !inv) return;
    const have = inv.get(itemId) ?? 0;
    const n = Math.min(have, Math.floor(count));
    if (!(n > 0)) return;
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;

    let dx = x - player.x;
    let dy = y - player.y;
    let dist = Math.hypot(dx, dy);
    if (dist < 0.001) {
      dx = Math.cos(player.angle);
      dy = Math.sin(player.angle);
      dist = 1;
    }
    const reach = clamp(dist, DROP_MIN_DISTANCE, DROP_MAX_DISTANCE);
    const dropX = clamp(player.x + (dx / dist) * reach, 0, MAP_SIZE);
    const dropY = clamp(player.y + (dy / dist) * reach, 0, MAP_SIZE);

    if (have - n > 0) {
      inv.set(itemId, have - n);
    } else {
      inv.delete(itemId);
      if (player.armor === itemId) player.armor = null;
      if (player.backpack === itemId) player.backpack = null;
      if (player.torch === itemId) {
        player.torch = null;
        player.torchRemaining = 0;
      }
    }

    this.addDroppedItem(itemId, n, dropX, dropY, player.id);
    this.sendInventory(player);
  }

  /**
   * Spills KILL_DROP_SHARE of every non-gear stack a player killed by another
   * player was carrying onto the ground around them, for anyone to pick up.
   * Stacks are spread evenly around the body, and kept out of anything solid
   * so none of them lands somewhere nobody can reach.
   */
  private dropDeathLoot(victim: ServerPlayer): void {
    const inv = this.inventories.get(victim.id);
    if (!inv) return;
    const loot = [...inv].filter(([type, count]) => count > 0 && !GEAR_IDS.has(type));
    const startAngle = Math.random() * Math.PI * 2;
    loot.forEach(([type, have], i) => {
      const count = Math.ceil(have * KILL_DROP_SHARE);
      if (have - count > 0) inv.set(type, have - count);
      else inv.delete(type);

      const angle = startAngle + (i / loot.length) * Math.PI * 2;
      const reach = DROP_MIN_DISTANCE + Math.random() * (DROP_MAX_DISTANCE - DROP_MIN_DISTANCE) * 0.5;
      const clear = this.pushOutOfResources(
        clamp(victim.x + Math.cos(angle) * reach, PLAYER_RADIUS, MAP_SIZE - PLAYER_RADIUS),
        clamp(victim.y + Math.sin(angle) * reach, PLAYER_RADIUS, MAP_SIZE - PLAYER_RADIUS),
        PLAYER_RADIUS,
      );
      const { x, y } = this.pushOutOfStructures(clear.x, clear.y, PLAYER_RADIUS);
      this.addDroppedItem(type, count, x, y, victim.id);
    });
  }

  private addDroppedItem(type: string, count: number, x: number, y: number, droppedBy: string): void {
    this.droppedItems.push({ id: `drop${this.nextDroppedItemId++}`, type, count, x, y, age: 0, droppedBy });
    if (this.droppedItems.length > MAX_DROPPED_ITEMS) this.droppedItems.shift();
  }

  /**
   * Ages every dropped stack, despawning it after DROPPED_ITEM_LIFETIME, and
   * hands it to the first player standing on it whose hotbar has room (see
   * gainItem — a stack of something they already carry always fits). Whoever
   * dropped it has to wait DROP_PICKUP_DELAY first.
   */
  private updateDroppedItems(dt: number): void {
    for (let i = this.droppedItems.length - 1; i >= 0; i--) {
      const item = this.droppedItems[i];
      item.age += dt;
      if (item.age >= DROPPED_ITEM_LIFETIME) {
        this.droppedItems.splice(i, 1);
        continue;
      }
      for (const player of this.players.values()) {
        if (player.health <= 0) continue;
        if (player.id === item.droppedBy && item.age < DROP_PICKUP_DELAY) continue;
        if (Math.hypot(player.x - item.x, player.y - item.y) > DROPPED_ITEM_PICKUP_RADIUS) continue;
        const inv = this.inventories.get(player.id);
        if (!inv || this.gainItem(player, inv, item.type, item.count) === 0) continue;
        this.droppedItems.splice(i, 1);
        const payload: HarvestPayload = { drops: [{ type: item.type, count: item.count }], inventory: Object.fromEntries(inv) };
        this.io.sockets.sockets.get(player.id)?.emit('harvest', payload);
        for (const [spectatorId, targetId] of this.spectators) {
          if (targetId === player.id) this.io.sockets.sockets.get(spectatorId)?.emit('inventory', { inventory: payload.inventory });
        }
        break;
      }
    }
  }

  /** Closes a chest panel (the client's Esc / walking away). */
  /**
   * Every resource on the map, for a player's client to get the full-map
   * view (M) ready ahead of time — see main.ts's prefetchMap. The live
   * cameraResources stream only starts once the view is open, so without
   * this the first open waited on a round trip and then had to draw the
   * whole map at once. Rate-limited per player, since it's the full list.
   */
  mapResources(id: string): ResourceState[] | null {
    if (!this.players.has(id)) return null;
    const now = Date.now();
    if (now - (this.mapResourcesSentAt.get(id) ?? 0) < MAP_RESOURCES_MIN_INTERVAL_MS) return null;
    this.mapResourcesSentAt.set(id, now);
    return this.world.getNearby(MAP_SIZE / 2, MAP_SIZE / 2, Infinity).map(r => r.toState());
  }

  handleChestClose(id: string): void {
    this.openChests.delete(id);
  }

  private sendChest(player: ServerPlayer, chest: ServerStructure): void {
    const payload: ChestPayload = { structureId: chest.id, items: Object.fromEntries(chest.storage ?? []), capacity: CHEST_SLOTS };
    this.io.sockets.sockets.get(player.id)?.emit('chest', payload);
  }

  /** Drops open-chest tracking for anyone who walked off or whose chest is gone, telling their client to close it. */
  private refreshOpenChests(): void {
    for (const [playerId, chestId] of this.openChests) {
      const player = this.players.get(playerId);
      if (player && this.chestNear(player, chestId)) continue;
      this.openChests.delete(playerId);
      this.io.sockets.sockets.get(playerId)?.emit('chestClosed');
    }
  }

  /** Returns whether they actually were spectating, so callers can tailor the feedback. */
  private stopSpectating(player: ServerPlayer): boolean {
    if (!this.spectators.delete(player.id)) return false;
    this.sendInventory(player); // restores their own hotbar over the target's
    return true;
  }

  /**
   * Case-insensitive exact match first, then prefix, so "/spectate tom" finds
   * "Tomas" without typing the whole name. Names aren't unique (see
   * addPlayer), so a collision just resolves to whichever matches first.
   */
  private findPlayerByName(name: string): ServerPlayer | null {
    const needle = name.toLowerCase();
    const all = Array.from(this.players.values());
    return (
      all.find(p => p.name.toLowerCase() === needle) ??
      all.find(p => p.name.toLowerCase().startsWith(needle)) ??
      null
    );
  }

  /** A private toast for one socket — command feedback that shouldn't hit the public chat log. */
  private sendSystem(player: ServerPlayer, text: string): void {
    this.io.sockets.sockets.get(player.id)?.emit('system', text);
  }

  /**
   * Rejects spots that overlap a resource, water, or another structure, for
   * whichever structure `type` is about to be placed there.
   *
   * Clearances are measured against what's *drawn* (PLACEMENT_CLEARANCE and
   * STRUCTURE_SPAN) rather than what blocks movement. Collision radii are much
   * tighter than the sprites they belong to, so checking those instead leaves
   * a band — roughly 44 to 73 units from a tree's centre — where a structure
   * is legally placed and still looks buried in the trunk. Players rarely hit
   * it because they aim by eye; bots pick a spot by rolling an offset and land
   * in it constantly.
   *
   * Every resource type has a clearance now, walkable ones included (see
   * PLACEMENT_CLEARANCE) — not just the solid ones a structure would
   * otherwise physically overlap. Without that, a campfire dropped on a
   * berry bush's spot would sit there until the bush respawned right through
   * it.
   *
   * Dead resources don't count here — a harvested stump, an empty berry
   * bush, is exactly the ground a player should be able to reclaim and build
   * on. That used to make a structure planted there just get grown through a
   * minute later, but isRespawnBlocked now stops the resource side of that
   * instead (see World.update): the respawn itself is what's held off, not
   * the placement.
   */
  private isPlaceable(x: number, y: number, type: StructureType): boolean {
    const half = STRUCTURE_SPAN[type] / 2;
    if (this.world.isBlockedByLake(x, y, half)) return false;
    if (this.world.isBlockedBySeaWater(x, y, half)) return false;

    for (const r of this.world.getNearby(x, y, half + MAX_PLACEMENT_CLEARANCE)) {
      if (Math.hypot(x - r.x, y - r.y) < PLACEMENT_CLEARANCE[r.type] * resourceExtentScale(r.type, r.sizeScale) + half) return false;
    }

    // Structures shouldn't overlap each other either — centres a full span
    // apart (averaged between the two types involved) leaves two sprites
    // just touching.
    for (const s of this.structures) {
      if (Math.hypot(x - s.x, y - s.y) < (STRUCTURE_SPAN[type] + STRUCTURE_SPAN[s.type]) / 2) return false;
    }

    // Nor a farm plot — a wall or bench dropped on tilled soil would sit
    // half-buried in it, same overlap reasoning as the structures loop above.
    for (const p of this.farmPlots.values()) {
      if (Math.hypot(x - p.x, y - p.y) < (STRUCTURE_SPAN[type] + FARM_PLOT_SPAN) / 2) return false;
    }

    return true;
  }

  /**
   * True if a structure or farm plot already occupies the ground a dead
   * resource of `type` wants to respawn onto. isPlaceable/isTillable both
   * happily let a player build or till over a harvested stump or empty bush
   * (dead resources carry no clearance of their own there), so this is what
   * actually keeps the tree/rock/etc. from growing back through whatever
   * got placed on top of it — same clearance math as isPlaceable, just
   * checked from the resource's side rather than the structure's/plot's.
   * See World.update, which gates a resource's respawn on this.
   */
  private isRespawnBlocked(x: number, y: number, type: ResourceType, sizeScale: number): boolean {
    const clearance = PLACEMENT_CLEARANCE[type] * resourceExtentScale(type, sizeScale);
    for (const s of this.structures) {
      if (Math.hypot(x - s.x, y - s.y) < clearance + STRUCTURE_SPAN[s.type] / 2) return true;
    }
    for (const p of this.farmPlots.values()) {
      if (Math.hypot(x - p.x, y - p.y) < clearance + FARM_PLOT_SPAN / 2) return true;
    }
    return false;
  }

  // ── Main simulation step ───────────────────────────────────────────────────

  private step(): void {
    const now = Date.now();
    // Cap delta time against real elapsed time first — a lag spike should
    // still only ever simulate 0.1 real seconds' worth in one jump — then
    // apply speedMultiplier, so a dev speed-up scales *that* capped amount
    // rather than swallowing the cap entirely.
    const dt = Math.min((now - this.lastTime) / 1000, 0.1) * this.speedMultiplier;
    this.lastTime = now;
    this.tick++;
    if (this.rainOverride && this.tick >= this.rainOverride.untilTick) this.rainOverride = null;

    // Day/night cycle
    this.dayTime = (this.dayTime + dt / DAY_DURATION) % 1;
    const isDay = isDaytime(this.dayTime);

    if (this.market.update(dt)) this.broadcastMarket({ prices: this.market.prices(), tick: true });

    // Update world (resource respawning)
    this.world.update(dt, (x, y, type, sizeScale) => this.isRespawnBlocked(x, y, type, sizeScale));
    this.updateStructures(dt);
    this.updateFarmPlots(dt);
    this.updateDroppedItems(dt);

    // Bots decide first, writing the same PlayerInput a client would have
    // sent this tick — then fall through the ordinary player loop below.
    this.updateBots(dt);

    // Update each player
    for (const player of this.players.values()) {
      const speedMultiplier = this.getSpeedMultiplier(player);
      const thirstMultiplier = this.getThirstMultiplier(player);
      const inWater = this.world.isInWater(player.x, player.y);
      const maxTemperature = this.isRainingAt(player.x, player.y) ? RAIN_MAX_TEMPERATURE : 100;
      const cold = {
        tundra: isInTundra(player.x, player.y),
        protection: this.coatOf(player) ? FUR_COAT_COLD_REDUCTION : 0,
      };
      player.boating = inWater && this.heldItemOf(player) === RAFT_ID;
      player.update(dt, isDay, speedMultiplier, this.isNearFire(player), inWater, thirstMultiplier, maxTemperature, cold);
      this.refillWateringCan(player, inWater);
      const pushed = this.pushOutOfResources(player.x, player.y, PLAYER_RADIUS);
      const bossPushed = this.pushOutOfBosses(pushed.x, pushed.y, PLAYER_RADIUS);
      const structPushed = this.pushOutOfStructures(bossPushed.x, bossPushed.y, PLAYER_RADIUS, player.id);
      player.x = structPushed.x;
      player.y = structPushed.y;
      this.hurtOnCacti(player, dt);
      this.processHarvest(player);
      this.tickCrafting(player, dt);
      this.tickFishing(player, dt);
      this.tickTorch(player, dt);
      this.checkDeath(player);
    }
    this.resolvePlayerCollisions();
    this.updateDoors();

    this.updateSpiders(dt, isDay);
    this.updateFoxes(dt, isDay);
    this.updateBeetles(dt);
    this.updateBosses(dt);

    // Broadcast state to each player
    this.broadcast(isDay);
    this.broadcastPreview(isDay);
  }

  // ── Collision ──────────────────────────────────────────────────────────────

  /** Berries/mushrooms/lake/sea water don't block movement, they just slow the player while standing in them. */
  private getSpeedMultiplier(player: ServerPlayer): number {
    if (this.world.isInWater(player.x, player.y)) {
      // Paddling a raft beats wading (see RAFT_SPEED_MULTIPLIER).
      return this.heldItemOf(player) === RAFT_ID ? RAFT_SPEED_MULTIPLIER : LAKE_SLOW_MULTIPLIER;
    }

    for (const r of this.world.getNearby(player.x, player.y, SLOW_RADIUS)) {
      if (!SLOW_TYPES.has(r.type)) continue;
      const dx = player.x - r.x;
      const dy = player.y - r.y;
      if (dx * dx + dy * dy <= SLOW_RADIUS * SLOW_RADIUS) return SLOW_MULTIPLIER;
    }

    // The desert's own tax — a mild, constant slowdown rather than a
    // hazard-tile one, checked last since water/berries already answered the
    // question for anyone standing in the (rare) desert water or scatter.
    // An ice pack (see CONSUMABLE_COOLING_SECONDS) shrugs it off entirely.
    if (isInDesert(player.x, player.y) && player.cooling <= 0) return DESERT_SPEED_MULTIPLIER;

    return 1;
  }

  /** Thirst drains faster in the desert's heat — see DESERT_THIRST_MULTIPLIER. */
  private getThirstMultiplier(player: ServerPlayer): number {
    return isInDesert(player.x, player.y) && player.cooling <= 0 ? DESERT_THIRST_MULTIPLIER : 1;
  }

  /**
   * Pushes a point back out of any solid resource (tree, rock) it's
   * overlapping — shared by players and spiders, so both bounce off the
   * same obstacles the same way.
   */
  private pushOutOfResources(x: number, y: number, radius: number): { x: number; y: number } {
    const queryDist = radius + MAX_COLLISION_RADIUS;
    for (const r of this.world.getNearby(x, y, queryDist)) {
      const base = COLLISION_RADIUS[r.type];
      if (base === undefined) continue; // not solid (berry/mushroom)
      const rRadius = base * resourceExtentScale(r.type, r.sizeScale);

      const minDist = radius + rRadius;
      const dx = x - r.x;
      const dy = y - r.y;
      const dist = Math.hypot(dx, dy) || 0.001; // avoid div-by-zero on exact overlap
      if (dist >= minDist) continue;

      const push = minDist - dist;
      x = clamp(x + (dx / dist) * push, radius, MAP_SIZE - radius);
      y = clamp(y + (dy / dist) * push, radius, MAP_SIZE - radius);
    }
    return { x, y };
  }

  /**
   * Cacti block like rocks (see pushOutOfResources), but their spines also
   * prick anyone pressed up against one — a steady CACTUS_CONTACT_DAMAGE
   * every CACTUS_CONTACT_COOLDOWN seconds for as long as they stay touching.
   * Armor blunts it like any other hit.
   */
  private hurtOnCacti(player: ServerPlayer, dt: number): void {
    const left = (this.cactusCooldown.get(player.id) ?? 0) - dt;
    if (left > 0) {
      this.cactusCooldown.set(player.id, left);
      return;
    }
    if (player.health <= 0) return;
    const reach = PLAYER_RADIUS + (COLLISION_RADIUS.cactus ?? 0) + CACTUS_CONTACT_SLOP;
    for (const r of this.world.getNearby(player.x, player.y, reach)) {
      if (r.type !== 'cactus') continue;
      if (Math.hypot(player.x - r.x, player.y - r.y) > reach) continue;
      const inv = this.inventories.get(player.id);
      const reduction = inv ? this.armorReduction(player, inv) : 0;
      player.hurt(CACTUS_CONTACT_DAMAGE * (1 - reduction), 'a cactus');
      this.cactusCooldown.set(player.id, CACTUS_CONTACT_COOLDOWN);
      return;
    }
    this.cactusCooldown.delete(player.id);
  }

  /**
   * Every structure is solid — push a point back out of any it's overlapping.
   * Shared by players, spiders, and foxes (see pushOutOfResources, its
   * resource-side counterpart) so a wall stops all three exactly alike,
   * rather than just the player.
   */
  private pushOutOfStructures(x: number, y: number, radius: number, passerId: string | null = null): { x: number; y: number } {
    for (const s of this.structures) {
      // A door lets its owner (and their pet) straight through.
      if (s.type === 'door' && passerId !== null && s.ownerId === passerId) continue;
      const minDist = radius + STRUCTURE_COLLISION_RADIUS[s.type];
      const dx = x - s.x;
      const dy = y - s.y;
      const dist = Math.hypot(dx, dy);
      if (dist >= minDist) continue;

      // A fire (or a wall dropped point-blank) can legally land right on top
      // of whoever placed it, so the exact-overlap case is reachable here —
      // pick an arbitrary direction rather than dividing by zero and never
      // pushing them free.
      const [nx, ny] = dist > 0.001 ? [dx / dist, dy / dist] : [1, 0];
      const push = minDist - dist;
      x = clamp(x + nx * push, radius, MAP_SIZE - radius);
      y = clamp(y + ny * push, radius, MAP_SIZE - radius);
    }
    return { x, y };
  }

  /** Keeps players from overlapping each other — splits the separation between both. */
  private resolvePlayerCollisions(): void {
    const list = Array.from(this.players.values());
    const minDist = PLAYER_RADIUS * 2;

    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i];
        const b = list[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy) || 0.001;
        if (dist >= minDist) continue;

        const overlap = (minDist - dist) / 2;
        const nx = dx / dist;
        const ny = dy / dist;
        a.x = clamp(a.x - nx * overlap, PLAYER_RADIUS, MAP_SIZE - PLAYER_RADIUS);
        a.y = clamp(a.y - ny * overlap, PLAYER_RADIUS, MAP_SIZE - PLAYER_RADIUS);
        b.x = clamp(b.x + nx * overlap, PLAYER_RADIUS, MAP_SIZE - PLAYER_RADIUS);
        b.y = clamp(b.y + ny * overlap, PLAYER_RADIUS, MAP_SIZE - PLAYER_RADIUS);
      }
    }
  }

  // ── Per-player logic ───────────────────────────────────────────────────────

  /**
   * True if a point `radius` units across falls within a player's swing —
   * HARVEST_RANGE plus the HARVEST_ANGLE aim cone, treating the target as a
   * circle rather than a point so any part of it counts, not just its exact
   * center. Shared by resource, spider, and player targeting so all three
   * use identical reach.
   */
  private inSwingRange(player: ServerPlayer, x: number, y: number, radius: number, angle = player.angle): boolean {
    const dx = x - player.x;
    const dy = y - player.y;
    const centerDist = Math.hypot(dx, dy);
    if (centerDist - radius > HARVEST_RANGE) return false; // nearest point is still out of range

    if (centerDist > radius) {
      // Angular half-width the target's own circle subtends from the
      // player's position — lets an off-center edge still poke into the cone.
      const angularRadius = Math.asin(Math.min(1, radius / centerDist));
      const angleTo = Math.atan2(dy, dx);
      const angleDiff = Math.atan2(Math.sin(angleTo - angle), Math.cos(angleTo - angle));
      if (Math.abs(angleDiff) > HARVEST_ANGLE / 2 + angularRadius) return false;
    } // else: player is inside the target's own radius — always in range/angle

    return true;
  }

  /** Every resource within swing range — a single swing can connect with several at once. */
  private findHarvestTargets(player: ServerPlayer): ServerResource[] {
    const targets: ServerResource[] = [];
    for (const r of this.world.getNearby(player.x, player.y, HARVEST_RANGE + MAX_INTERACT_RADIUS)) {
      if (this.inSwingRange(player, r.x, r.y, resourceInteractRadius(r))) targets.push(r);
    }
    return targets;
  }

  /** Every spider within swing range. */
  private findSpiderTargets(player: ServerPlayer): ServerSpider[] {
    const targets: ServerSpider[] = [];
    for (const spider of this.spiders.values()) {
      if (this.inSwingRange(player, spider.x, spider.y, SPIDER_RADIUS)) targets.push(spider);
    }
    return targets;
  }

  /** Every fox within swing range. */
  private findFoxTargets(player: ServerPlayer): ServerFox[] {
    const targets: ServerFox[] = [];
    for (const fox of this.foxes.values()) {
      if (fox.ownerId === player.id) continue; // never your own pet
      if (this.inSwingRange(player, fox.x, fox.y, FOX_RADIUS)) targets.push(fox);
    }
    return targets;
  }

  /** Every beetle within swing range. */
  private findBeetleTargets(player: ServerPlayer): ServerBeetle[] {
    const targets: ServerBeetle[] = [];
    for (const beetle of this.beetles.values()) {
      if (this.inSwingRange(player, beetle.x, beetle.y, BEETLE_RADIUS)) targets.push(beetle);
    }
    return targets;
  }

  /**
   * Every farm plot within swing range — the same reach a harvest connects
   * with (see inSwingRange), shared by processHarvest (readyOnly: true,
   * only plots with something to pick — see ServerFarmPlot.isReady) and
   * handleWater (readyOnly: false, every plot gets watered regardless of
   * what's growing in it, bare tilled soil included).
   */
  private findFarmPlotsInRange(player: ServerPlayer, readyOnly: boolean): ServerFarmPlot[] {
    const targets: ServerFarmPlot[] = [];
    for (const plot of this.farmPlots.values()) {
      if (readyOnly && !plot.isReady()) continue;
      if (this.inSwingRange(player, plot.x, plot.y, FARM_PLOT_INTERACT_RADIUS)) targets.push(plot);
    }
    return targets;
  }

  /** Every other player within swing range — PvP uses the same swing as everything else. */
  private findPlayerTargets(attacker: ServerPlayer): ServerPlayer[] {
    const targets: ServerPlayer[] = [];
    for (const other of this.players.values()) {
      if (other.id === attacker.id) continue;
      if (this.inSwingRange(attacker, other.x, other.y, PLAYER_RADIUS)) targets.push(other);
    }
    return targets;
  }

  /**
   * The yield bonuses in effect (drop type → multiplier), if the player has a
   * bonus-granting tool selected *and* actually owns one. `input.held` is just
   * what the client says it has out, so the inventory is the authority on
   * whether it applies.
   */
  private activeToolBonus(
    player: ServerPlayer,
    inv: Map<string, number>,
  ): Record<string, number> | null {
    const held = player.input.held;
    if (!held) return null;
    const bonus = TOOL_BONUS[held];
    if (!bonus || (inv.get(held) ?? 0) < 1) return null;
    return bonus;
  }

  /**
   * Damage a swing deals to a spider or another player (not resources — the
   * axe/pickaxe own that). Multiplied while a sword is both selected and
   * actually owned; the inventory is the authority, same as tool bonuses.
   */
  private combatDamage(player: ServerPlayer, inv: Map<string, number>): number {
    const held = player.input.held;
    if (!held) return HARVEST_DAMAGE;
    const multiplier = WEAPON_DAMAGE[held];
    if (!multiplier || (inv.get(held) ?? 0) < 1) return HARVEST_DAMAGE;
    return HARVEST_DAMAGE * multiplier;
  }

  /**
   * Fraction of incoming damage a player's worn armor blocks — 0 if they
   * have nothing equipped, same inventory-is-the-authority check as every
   * other equip/hold lookup (see armorOf, which this could just call, but
   * takes the inventory as a param like combatDamage's sibling above so a
   * caller that already has it doesn't look it up twice).
   */
  private armorReduction(player: ServerPlayer, inv: Map<string, number>): number {
    const armor = player.armor;
    if (!armor) return 0;
    const reduction = ARMOR_DAMAGE_REDUCTION[armor];
    if (!reduction || (inv.get(armor) ?? 0) < 1) return 0;
    return reduction;
  }

  private processHarvest(player: ServerPlayer): void {
    if (!player.input.harvest || !player.canHarvest) return;

    // The swing itself happens whether or not anything is in range — a
    // whiff still costs the cooldown and drives the client's strike
    // animation (harvestCooldown is what Renderer.harvestStrike reads), it
    // just has nothing left to do once nothing is found below.
    player.startHarvestCooldown();

    const targets = this.findHarvestTargets(player);
    const spiderTargets = this.findSpiderTargets(player);
    const foxTargets = this.findFoxTargets(player);
    const beetleTargets = this.findBeetleTargets(player);
    const bossTargets = this.findBossTargets(player);
    const playerTargets = this.findPlayerTargets(player);
    const farmTargets = this.findFarmPlotsInRange(player, true);
    if (
      targets.length === 0 &&
      bossTargets.length === 0 &&
      spiderTargets.length === 0 &&
      foxTargets.length === 0 &&
      beetleTargets.length === 0 &&
      playerTargets.length === 0 &&
      farmTargets.length === 0
    ) {
      return;
    }

    const inv = this.inventories.get(player.id)!;
    const allDrops: { type: string; count: number }[] = [];
    // Set whenever gainItem below refuses a brand-new item type because the
    // hotbar's already full — reported once at the end as a single toast
    // rather than once per blocked drop.
    let hotbarFull = false;
    const gain = (type: string, amount: number): number => {
      const gained = this.gainItem(player, inv, type, amount);
      if (gained > 0) allDrops.push({ type, count: gained });
      else hotbarFull = true;
      return gained;
    };

    // Resolved once per swing, before anything is collected — otherwise
    // gathering mid-swing could change whether the bonus applies.
    const toolBonus = this.activeToolBonus(player, inv);
    const combatDamage = this.combatDamage(player, inv);
    // Same held-item authority rule as everywhere else: the inventory
    // decides, not just the client's claimed `held`.
    const held = player.input.held;
    const canMineGold = held !== null && GOLD_CAPABLE_TOOLS.has(held) && (inv.get(held) ?? 0) >= 1;
    const canMineDiamond = held !== null && DIAMOND_CAPABLE_TOOLS.has(held) && (inv.get(held) ?? 0) >= 1;

    for (const spider of spiderTargets) {
      spider.hp = Math.max(0, spider.hp - combatDamage);
      if (spider.hp === 0) {
        this.spiders.delete(spider.id);
        gain('string', SPIDER_STRING_DROP);
        player.score += SPIDER_KILL_SCORE;
      }
    }

    // Raw meat in hand feeds a wild fox instead of hitting it — enough of it
    // and the fox is tamed (see tryTameFox). Pets are never fed this way.
    const feeding = held === RAW_MEAT_ID && (inv.get(RAW_MEAT_ID) ?? 0) >= 1;
    if (feeding) {
      const wild = foxTargets.find((f) => !f.ownerId);
      if (wild) this.tryTameFox(player, inv, wild);
    }

    for (const fox of foxTargets) {
      if (feeding && !fox.ownerId) continue;
      fox.hp = Math.max(0, fox.hp - combatDamage);
      if (fox.hp === 0) {
        this.foxes.delete(fox.id);
        if (fox.ownerId) {
          // Someone else's pet: no loot, but its owner should know.
          const owner = this.players.get(fox.ownerId);
          if (owner) this.sendSystem(owner, `🦊 ${player.name} killed your fox`);
          continue;
        }
        // Raw, same as any other harvest drop — has to be cooked at a
        // campfire (see the cooked_meat recipe, requiresCampfire, and
        // handleCraft) before FOOD_ITEMS/handleEat will let it be eaten.
        gain(RAW_MEAT_ID, FOX_FOOD_DROP);
        // Leather alongside the meat — the backpack's other ingredient,
        // string being the spider's (see BACKPACK_ID's recipe).
        gain(LEATHER_ID, FOX_LEATHER_DROP);
        // The tundra's arctic fox also drops its white winter fur — the
        // fur coat's and bedroll's main ingredient.
        if (fox.arctic) gain(FUR_ID, ARCTIC_FOX_FUR_DROP);
        player.score += FOX_KILL_SCORE;
      }
    }

    for (const beetle of beetleTargets) {
      beetle.hp = Math.max(0, beetle.hp - combatDamage);
      if (beetle.hp === 0) {
        this.beetles.delete(beetle.id);
        // Same raw-meat drop as a fox kill — has to be cooked before it's edible.
        gain(RAW_MEAT_ID, BEETLE_FOOD_DROP);
        player.score += BEETLE_KILL_SCORE;
      }
    }

    for (const boss of bossTargets) this.hurtBoss(boss, combatDamage, player);

    for (const victim of playerTargets) {
      const victimInv = this.inventories.get(victim.id);
      const reduction = victimInv ? this.armorReduction(victim, victimInv) : 0;
      const wasAlive = victim.health > 0;
      victim.hurt(combatDamage * (1 - reduction), player.name);
      // Spilled on the killing blow itself, before checkDeath empties the
      // victim's inventory and moves them to their respawn point.
      if (wasAlive && victim.health === 0) this.dropDeathLoot(victim);
    }

    // The held tool's effect on yield, as ServerResource.damage wants it —
    // it applies the multiplier itself, since a strike only earns a share of
    // the resource's total and the two have to be scaled together.
    const yieldMultiplier = (dropType: string): number => toolBonus?.[dropType] ?? 1;

    for (const resource of targets) {
      if (resource.type === 'gold' && !canMineGold) continue; // wrong (or no) tool — the swing lands but does nothing
      if (resource.type === 'diamond' && !canMineDiamond) continue; // only a gold pickaxe cracks a diamond deposit
      const { drops, destroyed } = resource.damage(HARVEST_DAMAGE, yieldMultiplier);
      // Just died this swing — open up the ground it was occupying so fox
      // pathfinding (and bot player steering) can route through it instead
      // of detouring around a stump until it respawns (see
      // setResourceNavBlocking). Keyed off `destroyed` rather than whether
      // anything dropped: a strike can now pay out nothing (its share
      // rounded down) and still be the one that felled the tree.
      if (destroyed) this.world.setResourceNavBlocking(resource.id, false);
      for (const drop of drops) {
        // Food items go to the inventory like anything else now — eating is
        // a deliberate action (see handleEat), not automatic on pickup.
        const gained = gain(drop.type, drop.count);
        const scorePerUnit = RESOURCE_SCORE[drop.type];
        if (scorePerUnit && gained > 0) player.score += scorePerUnit * gained;
      }
    }

    for (const plot of farmTargets) {
      const drop = plot.harvest();
      if (!drop) continue;
      const gained = gain(drop.type, drop.count);
      const scorePerUnit = RESOURCE_SCORE[drop.type];
      if (scorePerUnit && gained > 0) player.score += scorePerUnit * gained;
    }

    if (hotbarFull) this.sendInventory(player, 'Hotbar full — craft a backpack for more room');
    if (allDrops.length === 0) return; // No resource drops this swing, no payload to report

    const socket = this.io.sockets.sockets.get(player.id);
    if (socket) {
      const payload: HarvestPayload = {
        drops: allDrops,
        inventory: Object.fromEntries(inv),
      };
      socket.emit('harvest', payload);
    }
  }

  /** True while the player stands inside any campfire's warmth radius. */
  private isNearFire(player: ServerPlayer): boolean {
    return this.structures.some(
      (s) =>
        s.type === 'campfire' &&
        Math.hypot(player.x - s.x, player.y - s.y) <= CAMPFIRE_WARMTH_RADIUS,
    );
  }

  /**
   * True when there's already a campfire close enough to be worth walking to
   * rather than building another. Deliberately a much wider test than
   * isNearFire: that one asks "is this player being warmed right now", which
   * is the wrong question when deciding whether to spend 20 wood — a fire
   * three hundred units away heals just as well once you've walked to it, and
   * the 'heal' goal will do exactly that.
   */
  private botFireWithinReach(player: ServerPlayer): boolean {
    return this.botNearestCampfire(player.x, player.y, BOT_FIRE_REUSE_RANGE) !== null;
  }

  /** Nearest campfire within `range`, for a bot heading somewhere to heal. */
  private botNearestCampfire(x: number, y: number, range: number): { x: number; y: number } | null {
    let best: { x: number; y: number } | null = null;
    let bestDist = range;
    for (const s of this.structures) {
      if (s.type !== 'campfire') continue;
      const d = Math.hypot(s.x - x, s.y - y);
      if (d < bestDist) {
        bestDist = d;
        best = { x: s.x, y: s.y };
      }
    }
    return best;
  }

  /**
   * Nearest live tree within BOT_SEARCH_RADIUS — specifically for a bot
   * gathering wood to build itself a campfire (see botAct's 'heal' case),
   * which cares about wood alone and not the usual food/material priority
   * botPickResource weighs everything else by.
   */
  private botNearestTreeResource(bot: ServerBot): ServerResource | null {
    const { x, y } = bot.player;
    const avoidForest = this.botAvoidsForest(bot);
    let best: ServerResource | null = null;
    let bestDist = BOT_SEARCH_RADIUS;
    for (const r of this.world.getNearby(x, y, BOT_SEARCH_RADIUS)) {
      if (r.type !== 'tree') continue;
      if (avoidForest && this.botInDarkForest(r.x, r.y)) continue; // unarmed — not worth the risk
      if (isInTundra(r.x, r.y)) continue; // the tundra's cold isn't something the bot AI plans for
      const d = Math.hypot(r.x - x, r.y - y);
      if (d < bestDist) {
        bestDist = d;
        best = r;
      }
    }
    return best;
  }

  /**
   * Nearest live resource of one type within BOT_SEARCH_RADIUS — for a bot
   * that specifically wants gold or diamonds (see botWantsGold /
   * botWantsDiamond), the same way botNearestTreeResource is for one that
   * specifically wants wood.
   */
  private botNearestResourceOfType(bot: ServerBot, type: ResourceType): ServerResource | null {
    const { x, y } = bot.player;
    let best: ServerResource | null = null;
    let bestDist = BOT_SEARCH_RADIUS;
    for (const r of this.world.getNearby(x, y, BOT_SEARCH_RADIUS)) {
      if (r.type !== type) continue;
      // Skip ones it recently failed to reach, or it walks straight back to
      // the same blocked deposit on every decision tick.
      if (bot.unreachable.has(r.id)) continue;
      const d = Math.hypot(r.x - x, r.y - y);
      if (d < bestDist) {
        bestDist = d;
        best = r;
      }
    }
    return best;
  }

  /** True while the player is close enough to a crafting bench to use it. */
  private isNearBench(player: ServerPlayer): boolean {
    return this.structures.some(
      (s) =>
        s.type === CRAFTING_BENCH_ID &&
        Math.hypot(player.x - s.x, player.y - s.y) <= BENCH_USE_RADIUS,
    );
  }

  /** Advances an in-progress craft and hands over the result when it finishes. */
  private tickCrafting(player: ServerPlayer, dt: number): void {
    const craft = player.crafting;
    if (!craft) return;

    craft.remaining -= dt;
    if (craft.remaining > 0) return;

    player.crafting = null;
    const inv = this.inventories.get(player.id)!;
    const gained = this.gainItem(player, inv, craft.recipe.id, 1);
    this.sendInventory(player, gained > 0 ? `+1 ${craft.recipe.name}` : 'Hotbar full');
  }

  /**
   * Advances an active cast: cancels it if the player wandered off or put
   * the rod away, flips on the "bite" flourish for the last stretch of the
   * wait, and hands over a randomly-picked fish species (added to the
   * inventory/hotbar, not auto-eaten) once it's up.
   */
  private tickFishing(player: ServerPlayer, dt: number): void {
    const f = player.fishing;
    if (!f) return;

    const inv = this.inventories.get(player.id)!;
    const stillRodded = player.input.held === FISHING_ROD_ID && (inv.get(FISHING_ROD_ID) ?? 0) >= 1;
    if (!stillRodded || Math.hypot(player.x - f.x, player.y - f.y) > CAST_RANGE * 1.5) {
      player.fishing = null;
      return;
    }

    f.remaining -= dt;
    f.bite = f.remaining <= FISH_BITE_WINDOW;
    if (f.remaining > 0) return;

    player.fishing = null;
    const caught = pickRandomFish(Math.random, this.world.isOnFrozenLake(f.x, f.y));
    const gained = this.gainItem(player, inv, caught.id, 1);
    if (gained > 0) {
      player.score += FISH_SCORE;
      const rarityTag = caught.rarity === 'common' ? '' : ` (${caught.rarity})`;
      this.sendInventory(player, `Caught a ${caught.name}${rarityTag}!`);
    } else {
      this.sendInventory(player, 'Hotbar full — the fish got away');
    }
  }

  /** True if `id` belongs to a server-simulated bot rather than a real client. */
  private isBot(id: string): boolean {
    return this.botIds.has(id);
  }

  /**
   * How many distinct item types `player`'s inventory may hold at once — the
   * hotbar's size (see HOTBAR_BASE_SLOTS's own comment). Raised while a
   * backpack is actually worn (same ownership-checked equip slot as armor —
   * see backpackOf), not just owned; crafting one and leaving it in the
   * hotbar isn't enough.
   */
  private hotbarCapacity(player: ServerPlayer): number {
    return this.backpackOf(player) ? HOTBAR_BACKPACK_SLOTS : HOTBAR_BASE_SLOTS;
  }

  /**
   * True if `inv` has room for one more distinct item type, after `cost` (if
   * given) is deducted from it — the state a craft's result will actually
   * land in, not the current one, since handleCraft has to know this before
   * it commits the deduction (ingredients are spent up front — see its own
   * comment). Bots are exempt, same as gainItem below.
   */
  private hasHotbarRoom(player: ServerPlayer, inv: Map<string, number>, cost: Record<string, number> = {}): boolean {
    if (this.isBot(player.id)) return true;
    const projectedTypes = new Set(inv.keys());
    for (const [item, need] of Object.entries(cost)) {
      if ((inv.get(item) ?? 0) - need <= 0) projectedTypes.delete(item);
    }
    return projectedTypes.size < this.hotbarCapacity(player);
  }

  /**
   * Adds `amount` of `type` to `inv`, enforcing the hotbar's slot cap: a
   * player already holding a full hotbar of distinct item types can still
   * add to a type they already carry, but can't pick up an all-new type
   * until something frees a slot (or they wear a backpack — see
   * hotbarCapacity). Bots are exempt — they aren't shown a hotbar, and
   * capping them would stall gathering AI that routinely tracks more
   * distinct materials/tools than a human ever needs to juggle at once (see
   * HOTBAR_BASE_SLOTS's own comment). Returns how much actually fit: either
   * `amount` or, when a brand-new type is blocked by the cap, 0.
   */
  private gainItem(player: ServerPlayer, inv: Map<string, number>, type: string, amount: number): number {
    const has = inv.get(type) ?? 0;
    if (has === 0 && !this.isBot(player.id) && inv.size >= this.hotbarCapacity(player)) return 0;
    inv.set(type, has + amount);
    return amount;
  }

  /**
   * Also relayed to anyone spectating this player (see handleSlashCommand),
   * so a spectator's hotbar tracks the target's in real time instead of
   * showing whatever their own inventory happened to hold.
   */
  private sendInventory(player: ServerPlayer, message?: string): void {
    const inv = this.inventories.get(player.id)!;
    const payload: InventoryPayload = { inventory: Object.fromEntries(inv), message };
    this.io.sockets.sockets.get(player.id)?.emit('inventory', payload);
    for (const [spectatorId, targetId] of this.spectators) {
      if (targetId === player.id) this.io.sockets.sockets.get(spectatorId)?.emit('inventory', payload);
    }
  }

  /**
   * Anything that reaches 0 health dies here: it loses everything it was
   * carrying (half of it already spilled, if a player killed it — see
   * dropDeathLoot) and starts over from a fresh spawn point with its score reset
   * (see ServerPlayer.respawn).
   *
   * The two kinds of player differ only in what happens next. A human is told
   * about it so the client can show its death screen, and then comes back —
   * the client's own copy is written around respawning ("You died!
   * Respawning…"), and it offers no way to rejoin, so leaving them out of the
   * world would strand them staring at a game they can't touch. A bot has
   * nobody to notify, so it just gets put straight back in — but its AI state
   * has to be wiped too, since every waypoint and target it was holding
   * points at wherever it died rather than where it just respawned.
   *
   * A human who's off spectating someone else is a third case: their own body
   * is frozen but still very much in the world (see handleSlashCommand), so
   * it can still starve, freeze, or get bitten while they're not looking. It
   * still respawns the same as any death, but there's no 'died' emit for
   * it — surfacing "You died!" over the person they're actually watching
   * would be confusing, and there's nothing for them to do about it anyway
   * with their own input frozen.
   */
  private checkDeath(player: ServerPlayer): void {
    if (player.health > 0) return;

    this.recordScore(player); // before respawn() zeroes it
    // Captured before respawn() resets them, for the death screen.
    const died: DiedPayload = {
      cause: player.lastDamageCause,
      score: Math.floor(player.score),
      survived: Math.round((Date.now() - player.spawnedAt) / 1000),
    };

    player.respawn();
    this.inventories.set(player.id, new Map());
    // A pet runs back to the wild when its owner dies.
    this.releasePet(player.id, true);
    this.openChests.delete(player.id);
    // Dying costs you what you built, not just what you carried — otherwise a
    // player could seed the map with fires and benches and keep the benefit
    // of every one of them across any number of deaths. Applies to bots too,
    // which is why it sits above the bot branch below. Storage chests are
    // the exception: they're the one way to keep things through a death
    // (see CHEST_ID) — they only go when their owner leaves the server.
    this.removeStructuresOwnedBy(player.id, true);
    this.removeFarmPlotsOwnedBy(player.id);
    // A bedroll (kept through the death just above, like a chest) is where
    // its owner wakes back up, rather than a random spot mid-map.
    const bedroll = this.structures.find((s) => s.type === 'bedroll' && s.ownerId === player.id);
    if (bedroll) {
      const a = Math.random() * Math.PI * 2;
      const r = STRUCTURE_COLLISION_RADIUS.bedroll + PLAYER_RADIUS + 4;
      player.x = clamp(bedroll.x + Math.cos(a) * r, PLAYER_RADIUS, MAP_SIZE - PLAYER_RADIUS);
      player.y = clamp(bedroll.y + Math.sin(a) * r, PLAYER_RADIUS, MAP_SIZE - PLAYER_RADIUS);
    }

    const bot = this.bots.find((b) => b.id === player.id);
    if (bot) {
      bot.resetAfterDeath();
      return;
    }

    if (this.spectators.has(player.id)) return; // see doc comment above

    // Every menu closes on death; the map is the one whose open state lives
    // here rather than on the client (see "/camera").
    this.cameraViewers.delete(player.id);
    this.cameraResourceCache.delete(player.id);

    const socket = this.io.sockets.sockets.get(player.id);
    if (socket) socket.emit('died', died);
  }

  // ── Spiders ────────────────────────────────────────────────────────────────

  /**
   * Handles the whole spider lifecycle for this tick: clearing them out at
   * dawn, spawning new ones through the night, and running each one's AI.
   */
  private updateSpiders(dt: number, isDay: boolean): void {
    if (isDay && !this.wasDay) {
      this.spiders.clear(); // dawn — night threats vanish outright
    }
    this.wasDay = isDay;

    if (isDay) {
      // So the first spawn after dusk isn't delayed by whatever was left
      // over from the night before.
      this.spiderSpawnTimer = 0;
      this.spiderForestSpawnTimer = 0;
    } else {
      this.spiderSpawnTimer -= dt;
      if (this.spiderSpawnTimer <= 0) {
        this.spiderSpawnTimer = SPIDER_SPAWN_INTERVAL;
        this.trySpawnSpider();
      }

      this.spiderForestSpawnTimer -= dt;
      if (this.spiderForestSpawnTimer <= 0) {
        this.spiderForestSpawnTimer = SPIDER_SPAWN_INTERVAL_DARK_FOREST;
        this.trySpawnSpiderInForest();
      }
    }

    for (const spider of this.spiders.values()) {
      this.updateSpider(spider, dt);
    }
  }

  /** Picks a spot clear of players and water; skips this cycle if nothing turns up. */
  private trySpawnSpider(): void {
    if (this.spiders.size >= SPIDER_MAX_COUNT) return;

    const margin = TREE_SPAN;
    const players = Array.from(this.players.values());

    for (let attempt = 0; attempt < 20; attempt++) {
      const x = margin + Math.random() * (MAP_SIZE - margin * 2);
      const y = margin + Math.random() * (MAP_SIZE - margin * 2);
      if (this.world.isBlockedByLake(x, y)) continue;
      if (this.world.isBlockedBySea(x, y)) continue;
      // Start on ground a spider can actually stand on, rather than inside a
      // tree it would spend its first ticks stuck being shoved back out of.
      if (this.world.isNavBlocked(x, y)) continue;
      if (players.some((p) => Math.hypot(p.x - x, p.y - y) < SPIDER_MIN_PLAYER_SPAWN_DIST)) continue;

      const spider = new ServerSpider(x, y);
      this.spiders.set(spider.id, spider);
      return;
    }
  }

  /**
   * Same idea as trySpawnSpider, but the candidate y is confined to inside
   * the dark forest band (reusing trySpawnFox's approach to the same band)
   * instead of anywhere on the map. Feeds the same this.spiders collection
   * and the same SPIDER_MAX_COUNT cap — this only biases *where* an extra
   * spider lands, not a separate population.
   */
  private trySpawnSpiderInForest(): void {
    if (this.spiders.size >= SPIDER_MAX_COUNT) return;

    const margin = TREE_SPAN;
    const players = Array.from(this.players.values());

    for (let attempt = 0; attempt < 20; attempt++) {
      const x = margin + Math.random() * (MAP_SIZE - margin * 2);
      const bandY = darkForestBandAt(x);
      if (bandY <= margin) continue; // no forest to speak of at this x
      const y = margin + Math.random() * (bandY - margin);
      if (this.world.isBlockedByLake(x, y)) continue;
      // Start on ground a spider can actually stand on, rather than inside a
      // tree it would spend its first ticks stuck being shoved back out of.
      if (this.world.isNavBlocked(x, y)) continue;
      if (players.some((p) => Math.hypot(p.x - x, p.y - y) < SPIDER_MIN_PLAYER_SPAWN_DIST)) continue;

      const spider = new ServerSpider(x, y);
      this.spiders.set(spider.id, spider);
      return;
    }
  }

  /** Spiders wade through lake/sea water slower, same as players — but unlike players, berries/mushrooms don't slow them. */
  private spiderSpeedMultiplier(spider: ServerSpider): number {
    return this.world.isInWater(spider.x, spider.y) ? LAKE_SLOW_MULTIPLIER : 1;
  }

  /**
   * Simple seek-and-bite AI: chase the nearest player within aggro range,
   * and bite on cooldown once close enough. There's still no pathfinding —
   * a spider steers straight at its target and relies on pushOutOfResources
   * to bounce it off anything solid in the way, the same as a player
   * walking into a tree, rather than routing around it.
   *
   * Unlike a fox (which routes around obstacles to keep a chase alive — see
   * foxSteerTarget), a spider that loses sight of its target — a tree or
   * structure now standing between them — drops its aggression outright
   * rather than blindly walking toward their last known position. It'll
   * re-aggro the moment someone (the same player or another) is both within
   * range and visible again.
   */
  private updateSpider(spider: ServerSpider, dt: number): void {
    if (spider.attackCooldown > 0) spider.attackCooldown -= dt;

    let nearest: ServerPlayer | null = null;
    let nearestDist = SPIDER_AGGRO_RANGE;
    for (const player of this.players.values()) {
      const d = Math.hypot(player.x - spider.x, player.y - spider.y);
      if (d < nearestDist && this.world.hasClearPath(spider.x, spider.y, player.x, player.y)) {
        nearest = player;
        nearestDist = d;
      }
    }

    if (nearest) {
      const dx = nearest.x - spider.x;
      const dy = nearest.y - spider.y;
      const dist = Math.hypot(dx, dy) || 0.001;
      spider.angle = Math.atan2(dy, dx);

      if (dist > SPIDER_ATTACK_RANGE) {
        const speed = SPIDER_SPEED * this.spiderSpeedMultiplier(spider);
        const nx = dx / dist;
        const ny = dy / dist;
        spider.x = clamp(spider.x + nx * speed * dt, SPIDER_RADIUS, MAP_SIZE - SPIDER_RADIUS);
        spider.y = clamp(spider.y + ny * speed * dt, SPIDER_RADIUS, MAP_SIZE - SPIDER_RADIUS);
      } else if (spider.attackCooldown <= 0) {
        const victimInv = this.inventories.get(nearest.id);
        const reduction = victimInv ? this.armorReduction(nearest, victimInv) : 0;
        nearest.hurt(SPIDER_DAMAGE * (1 - reduction), 'a spider');
        spider.attackCooldown = SPIDER_ATTACK_COOLDOWN;
        spider.attackSeq++;
      }
    } else {
      // Nobody in range/sight — amble around instead of standing frozen.
      this.wanderSpider(spider, dt);
    }

    const pushed = this.pushOutOfResources(spider.x, spider.y, SPIDER_RADIUS);
    const structPushed = this.pushOutOfStructures(pushed.x, pushed.y, SPIDER_RADIUS);
    spider.x = structPushed.x;
    spider.y = structPushed.y;
  }

  /**
   * A random point within WANDER_RADIUS of (x, y) that's actually walkable —
   * clear of solid resources/structures and water. Tried a handful of times
   * before giving up for this tick rather than looping forever, since a spot
   * boxed in on every side, while rare, is possible. Shared by wanderFox and
   * wanderSpider; the optional `inTerritory` predicate is how a fox keeps its
   * wander confined to its own forest — a spider has no such leash.
   */
  private pickWanderTarget(
    x: number,
    y: number,
    inTerritory?: (x: number, y: number) => boolean,
  ): { x: number; y: number } | null {
    for (let attempt = 0; attempt < 8; attempt++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * WANDER_RADIUS;
      const tx = clamp(x + Math.cos(angle) * dist, 0, MAP_SIZE);
      const ty = clamp(y + Math.sin(angle) * dist, 0, MAP_SIZE);
      if (this.world.isNavBlocked(tx, ty)) continue;
      if (this.world.isBlockedByLake(tx, ty)) continue;
      if (this.world.isBlockedBySea(tx, ty)) continue;
      if (inTerritory && !inTerritory(tx, ty)) continue;
      return { x: tx, y: ty };
    }
    return null;
  }

  /**
   * Ambles an untargeted spider toward a random nearby point, picking a new
   * one once reached or after WANDER_INTERVAL, at a fraction of full chase
   * speed (see WANDER_SPEED_MULTIPLIER) — an unhurried amble, not a chase.
   * Movement only; updateSpider still runs its usual push-out-of-solids pass
   * afterward regardless of which branch moved the spider.
   */
  private wanderSpider(spider: ServerSpider, dt: number): void {
    spider.wanderTimer -= dt;
    const arrived =
      !!spider.wanderTarget &&
      Math.hypot(spider.wanderTarget.x - spider.x, spider.wanderTarget.y - spider.y) <= WANDER_ARRIVED_DIST;
    if (!spider.wanderTarget || arrived || spider.wanderTimer <= 0) {
      spider.wanderTarget = this.pickWanderTarget(spider.x, spider.y);
      spider.wanderTimer = WANDER_INTERVAL;
    }
    if (!spider.wanderTarget) return; // nowhere walkable nearby this tick

    const dx = spider.wanderTarget.x - spider.x;
    const dy = spider.wanderTarget.y - spider.y;
    const dist = Math.hypot(dx, dy) || 0.001;
    spider.angle = Math.atan2(dy, dx);

    const speed = SPIDER_SPEED * WANDER_SPEED_MULTIPLIER * this.spiderSpeedMultiplier(spider);
    spider.x = clamp(spider.x + (dx / dist) * speed * dt, SPIDER_RADIUS, MAP_SIZE - SPIDER_RADIUS);
    spider.y = clamp(spider.y + (dy / dist) * speed * dt, SPIDER_RADIUS, MAP_SIZE - SPIDER_RADIUS);
  }

  // ── Foxes ──────────────────────────────────────────────────────────────────

  /**
   * Fox lifecycle for this tick. Deliberately simpler than updateSpiders:
   * foxes are a biome threat rather than a nocturnal one, so nothing here
   * keys off the day/night cycle — they spawn and hunt around the clock, and
   * are never cleared out en masse.
   */
  private updateFoxes(dt: number, isDay: boolean): void {
    this.foxSpawnTimer -= dt;
    if (this.foxSpawnTimer <= 0) {
      // Same forest, same odds per attempt — the only thing night changes is
      // how often the timer fires (see FOX_SPAWN_INTERVAL_NIGHT).
      this.foxSpawnTimer = isDay ? FOX_SPAWN_INTERVAL : FOX_SPAWN_INTERVAL_NIGHT;
      this.trySpawnFox();
    }

    for (const fox of this.foxes.values()) {
      if (fox.ownerId) this.updatePet(fox, dt);
      else this.updateFox(fox, dt);
    }
  }

  /**
   * Picks a spot inside the dark forest, clear of players and water; skips
   * this cycle if nothing turns up. The band's y varies with x (the border
   * meanders — see darkForestBandAt), so the cutoff is recomputed per
   * candidate x rather than being one flat line.
   */
  private trySpawnFox(): void {
    let wild = 0;
    for (const f of this.foxes.values()) if (!f.ownerId) wild++;
    if (wild >= FOX_MAX_COUNT) return; // pets don't use up the forest's spawn slots

    const margin = TREE_SPAN;
    const players = Array.from(this.players.values());

    for (let attempt = 0; attempt < 20; attempt++) {
      const x = margin + Math.random() * (MAP_SIZE - margin * 2);
      const bandY = darkForestBandAt(x);
      if (bandY <= margin) continue; // no forest to speak of at this x
      const y = margin + Math.random() * (bandY - margin);
      if (isInDesert(x, y)) continue; // the desert's own column belongs to beetles, not foxes
      if (this.world.isBlockedByLake(x, y)) continue;
      // Start on ground a fox can actually stand on, rather than inside a
      // trunk it would spend its first ticks being shoved back out of.
      if (this.world.isNavBlocked(x, y)) continue;
      if (players.some((p) => Math.hypot(p.x - x, p.y - y) < FOX_MIN_PLAYER_SPAWN_DIST)) continue;

      // Spawned in the tundra corner, it's the white arctic kind (see
      // withinFoxLeash, which keeps each kind on its own side).
      const fox = new ServerFox(x, y, isInTundra(x, y));
      this.foxes.set(fox.id, fox);
      return;
    }
  }

  /** Foxes wade through lake/sea water slower, same as spiders and players. */
  private foxSpeedMultiplier(fox: ServerFox): number {
    return this.world.isInWater(fox.x, fox.y) ? LAKE_SLOW_MULTIPLIER : 1;
  }

  /**
   * Ambles an untargeted fox toward a random nearby point within its own
   * forest (see withinFoxLeash), picking a new one once reached or after
   * WANDER_INTERVAL — the fox's answer to wanderSpider. Also pushes the fox
   * back out of anything solid it ends up overlapping, same as the chase
   * path does, since a wandering fox has no pathfinding to route around
   * obstacles in the first place.
   */
  private wanderFox(fox: ServerFox, dt: number): void {
    fox.wanderTimer -= dt;
    const arrived =
      !!fox.wanderTarget && Math.hypot(fox.wanderTarget.x - fox.x, fox.wanderTarget.y - fox.y) <= WANDER_ARRIVED_DIST;
    if (!fox.wanderTarget || arrived || fox.wanderTimer <= 0) {
      fox.wanderTarget = this.pickWanderTarget(fox.x, fox.y, (x, y) => this.withinFoxLeash(x, y, fox.arctic));
      fox.wanderTimer = WANDER_INTERVAL;
    }
    if (!fox.wanderTarget) return; // nowhere walkable nearby this tick

    const dx = fox.wanderTarget.x - fox.x;
    const dy = fox.wanderTarget.y - fox.y;
    const dist = Math.hypot(dx, dy) || 0.001;
    fox.angle = Math.atan2(dy, dx);

    const speed = FOX_SPEED * WANDER_SPEED_MULTIPLIER * this.foxSpeedMultiplier(fox);
    fox.x = clamp(fox.x + (dx / dist) * speed * dt, FOX_MOVE_RADIUS, MAP_SIZE - FOX_MOVE_RADIUS);
    fox.y = clamp(fox.y + (dy / dist) * speed * dt, FOX_MOVE_RADIUS, MAP_SIZE - FOX_MOVE_RADIUS);

    const pushed = this.pushOutOfResources(fox.x, fox.y, FOX_MOVE_RADIUS);
    const structPushed = this.pushOutOfStructures(pushed.x, pushed.y, FOX_MOVE_RADIUS);
    fox.x = structPushed.x;
    fox.y = structPushed.y;
  }

  /**
   * Seek-and-bite AI that actually routes around obstacles, unlike the
   * spider's steer-straight-and-bounce approach (which would simply wedge a
   * fox against the first trunk in the dark forest).
   *
   * Two modes, picked per tick by a line-of-sight test:
   *  - clear run at the target → steer straight at it, no search at all,
   *    which is the common case out in the open;
   *  - something solid in between → follow an A* path around it
   *    (World.findPath), refreshed every FOX_REPATH_INTERVAL so a moving
   *    player doesn't trigger a fresh search every single tick.
   *
   * Either way the fox is finally pushed back out of anything solid it has
   * ended up overlapping, exactly like a player or spider — the pathing is
   * what keeps it from needing that, not a replacement for it.
   */
  private updateFox(fox: ServerFox, dt: number): void {
    if (fox.attackCooldown > 0) fox.attackCooldown -= dt;
    if (fox.repathTimer > 0) fox.repathTimer -= dt;

    const nearest = this.foxTarget(fox);
    const nearestDist = nearest ? Math.hypot(nearest.x - fox.x, nearest.y - fox.y) : Infinity;

    if (nearest) {
      fox.idleTimer = 0; // aggro'd — the despawn clock only runs while idle
    } else {
      fox.path = [];
      fox.idleTimer += dt;
      // Lost the scent. If that happened well outside its own biome — it
      // chased someone out onto the plains and they got away — the fox
      // gives up and disappears immediately rather than trudging back.
      // Otherwise, idle long enough with nobody to chase (FOX_IDLE_DESPAWN_TIME)
      // despawns it too, so one that never finds anyone — or loses its
      // target without ever leaving the forest — doesn't just sit there
      // holding one of FOX_MAX_COUNT's slots forever.
      const strandedOutsideForest = !this.withinFoxLeash(fox.x, fox.y, fox.arctic);
      if (strandedOutsideForest || fox.idleTimer >= FOX_IDLE_DESPAWN_TIME) {
        this.foxes.delete(fox.id);
        return;
      }
      // Otherwise, no reason to just stand there — amble around like an
      // actual animal until something worth chasing wanders by.
      this.wanderFox(fox, dt);
      return;
    }

    // Close enough to bite: stop closing and just work the cooldown.
    if (fox.calm > 0) fox.calm -= dt;
    if (nearestDist <= FOX_ATTACK_RANGE) {
      fox.angle = Math.atan2(nearest.y - fox.y, nearest.x - fox.x);
      fox.path = [];
      if (fox.attackCooldown <= 0 && fox.calm <= 0) {
        const victimInv = this.inventories.get(nearest.id);
        const reduction = victimInv ? this.armorReduction(nearest, victimInv) : 0;
        nearest.hurt(FOX_DAMAGE * (1 - reduction), 'a fox');
        fox.attackCooldown = FOX_ATTACK_COOLDOWN;
        fox.attackSeq++;
      }
      return;
    }

    const target = this.foxSteerTarget(fox, nearest);
    if (!target) return; // boxed in with no route — hold position this tick

    const dx = target.x - fox.x;
    const dy = target.y - fox.y;
    const dist = Math.hypot(dx, dy) || 0.001;
    fox.angle = Math.atan2(dy, dx);

    const speed = FOX_SPEED * this.foxSpeedMultiplier(fox);
    fox.x = clamp(fox.x + (dx / dist) * speed * dt, FOX_MOVE_RADIUS, MAP_SIZE - FOX_MOVE_RADIUS);
    fox.y = clamp(fox.y + (dy / dist) * speed * dt, FOX_MOVE_RADIUS, MAP_SIZE - FOX_MOVE_RADIUS);

    const pushed = this.pushOutOfResources(fox.x, fox.y, FOX_MOVE_RADIUS);
    const structPushed = this.pushOutOfStructures(pushed.x, pushed.y, FOX_MOVE_RADIUS);
    fox.x = structPushed.x;
    fox.y = structPushed.y;
  }

  /**
   * The player a fox is hunting this tick, or null if nothing has its
   * attention.
   *
   * Aggro is sticky: once a fox has locked onto someone it stays on them
   * until they break FOX_LOSE_INTEREST_RANGE, at which point it forgets them
   * outright and only re-acquires when somebody comes back inside the
   * (narrower) FOX_AGGRO_RANGE. Keeping those two thresholds apart is what
   * gives a chase a definite end without the fox twitching in and out of
   * pursuit while a player hovers at the edge of its senses.
   *
   * Sticky isn't blind, though: every tick still checks whether someone else
   * has wandered within FOX_AGGRO_RANGE and is now nearer than the current
   * quarry, and switches to them if so — the closer target is always the
   * more tempting one, current chase or not.
   *
   * That stickiness is capped at the forest's edge, though: foxes belong to
   * the dark forest (see trySpawnFox), and a fox that would chase a target
   * clean across the plains defeats the point of confining them there in the
   * first place. FOX_FOREST_LEEWAY gives it a little room to dash after
   * someone right at the treeline without instantly balking, but past that
   * it drops the chase outright — same leash distance updateFox already uses
   * to clean up a fox that wandered out and lost interest, just checked here
   * too so it also applies mid-chase, not only once idle.
   */
  /**
   * True within FOX_FOREST_LEEWAY of the dark forest's own band AND not
   * standing inside the desert corner — a fox belongs to the dark forest
   * specifically, and the desert has its own resident predator (see
   * withinBeetleLeash), so straying into it (even though it's technically
   * still "north of the band," since the desert is carved out of the
   * forest's own territory) counts as leaving home too.
   */
  private withinFoxLeash(x: number, y: number, arctic = false): boolean {
    const nearForest = y <= darkForestBandAt(x) + FOX_FOREST_LEEWAY && !isInDesert(x, y);
    // The arctic fox's home is the tundra corner alone — same leeway past
    // its eastern border as past the southern one.
    if (arctic) return nearForest && x <= tundraBandAt(y) + FOX_FOREST_LEEWAY;
    return nearForest;
  }

  private foxTarget(fox: ServerFox): ServerPlayer | null {
    const withinForestLeash = this.withinFoxLeash(fox.x, fox.y, fox.arctic);
    if (!withinForestLeash) {
      // Too far out to be chasing anyone, current quarry or a new one alike.
      fox.targetId = null;
      fox.path = [];
      return null;
    }

    // Current quarry, if it's still around and hasn't broken
    // FOX_LOSE_INTEREST_RANGE — kept as the baseline the acquisition scan
    // below has to beat, rather than returned outright, so a closer player
    // can still steal aggro (see that scan's comment).
    let current: ServerPlayer | null = null;
    let currentDist = Infinity;
    if (fox.targetId) {
      const quarry = this.players.get(fox.targetId);
      const d = quarry ? Math.hypot(quarry.x - fox.x, quarry.y - fox.y) : Infinity;
      if (quarry && d <= FOX_LOSE_INTEREST_RANGE) {
        current = quarry;
        currentDist = d;
      } else {
        // Got away, or disconnected/died and respawned elsewhere — give up.
        fox.targetId = null;
        fox.path = [];
      }
    }

    // Switch to anyone closer who's wandered within acquisition range —
    // sticky aggro (see this method's doc comment) means a fox doesn't drop
    // its current quarry just because someone else is nearby, but it isn't
    // blind to them either: the nearer of the two is always the more
    // tempting target, current chase or not.
    let nearest = current;
    let nearestDist = Math.min(currentDist, FOX_AGGRO_RANGE);
    for (const player of this.players.values()) {
      if (player === current) continue;
      const d = Math.hypot(player.x - fox.x, player.y - fox.y);
      if (d < nearestDist) {
        nearest = player;
        nearestDist = d;
      }
    }

    if (nearest !== current) fox.path = []; // switching targets — the old path is for the wrong person now
    fox.targetId = nearest?.id ?? null;
    return nearest;
  }

  /**
   * The point a chasing fox should head for right now: the player directly if
   * nothing solid is in the way, otherwise the next waypoint of an A* path
   * around whatever is. Returns null only when the fox is genuinely boxed in
   * and no route exists.
   */
  private foxSteerTarget(fox: ServerFox, prey: { x: number; y: number }): { x: number; y: number } | null {
    if (this.world.hasClearPath(fox.x, fox.y, prey.x, prey.y)) {
      fox.path = [];
      return { x: prey.x, y: prey.y };
    }

    // Drop waypoints already reached, so the fox is always aiming at the next
    // corner rather than one it's standing on.
    while (
      fox.path.length > 0 &&
      Math.hypot(fox.path[0].x - fox.x, fox.path[0].y - fox.y) <= FOX_WAYPOINT_REACHED_DIST
    ) {
      fox.path.shift();
    }

    if (fox.path.length === 0 || fox.repathTimer <= 0) {
      const path = this.world.findPath(fox.x, fox.y, prey.x, prey.y);
      fox.repathTimer = FOX_REPATH_INTERVAL;
      if (path && path.length > 0) fox.path = path;
    }

    return fox.path.length > 0 ? fox.path[0] : null;
  }

  // ── Pets ───────────────────────────────────────────────────────────────────

  /** The fox this player has tamed, if any. */
  private petOf(ownerId: string): ServerFox | null {
    for (const f of this.foxes.values()) if (f.ownerId === ownerId) return f;
    return null;
  }

  /** Lets a player's pet go — it simply leaves (owner died or left). */
  private releasePet(ownerId: string, notify = false): void {
    const pet = this.petOf(ownerId);
    if (!pet) return;
    this.foxes.delete(pet.id);
    const owner = this.players.get(ownerId);
    if (notify && owner) this.sendSystem(owner, '🦊 Your fox ran back to the wild');
  }

  /**
   * One swing with raw meat in hand at a wild fox: it eats the meat and
   * calms down for a moment. After TAME_MEAT_NEEDED feeds it's tamed — it
   * follows its owner and fights for them (see updatePet). One pet each.
   */
  private tryTameFox(player: ServerPlayer, inv: Map<string, number>, fox: ServerFox): void {
    if (this.petOf(player.id)) {
      this.sendInventory(player, 'You already have a pet fox');
      return;
    }
    const left = (inv.get(RAW_MEAT_ID) ?? 0) - 1;
    if (left > 0) inv.set(RAW_MEAT_ID, left);
    else inv.delete(RAW_MEAT_ID);
    fox.tameFeeds++;
    fox.calm = TAME_CALM_SECONDS;
    if (fox.tameFeeds < TAME_MEAT_NEEDED) {
      this.sendInventory(player, `Fed the fox (${fox.tameFeeds}/${TAME_MEAT_NEEDED})`);
      return;
    }
    fox.ownerId = player.id;
    fox.ownerName = player.name;
    fox.hp = fox.maxHp;
    fox.targetId = null;
    fox.path = [];
    this.sendInventory(player, '🦊 Tamed! Your fox follows you and fights for you');
  }

  /**
   * A tamed fox: heals over time, stays at its owner's side (catching up
   * outright if left far behind), and bites any hostile that comes within
   * PET_GUARD_RANGE of its owner — spiders, wild foxes, beetles and bosses.
   * Walks through its owner's doors.
   */
  private updatePet(fox: ServerFox, dt: number): void {
    const owner = fox.ownerId ? this.players.get(fox.ownerId) : undefined;
    if (!owner) {
      this.foxes.delete(fox.id);
      return;
    }
    if (fox.attackCooldown > 0) fox.attackCooldown -= dt;
    if (fox.repathTimer > 0) fox.repathTimer -= dt;
    fox.hp = Math.min(fox.maxHp, fox.hp + PET_REGEN_RATE * dt);

    const ownerDist = Math.hypot(owner.x - fox.x, owner.y - fox.y);
    if (ownerDist > PET_LEASH_DIST) {
      const a = Math.random() * Math.PI * 2;
      fox.x = clamp(owner.x + Math.cos(a) * 40, FOX_MOVE_RADIUS, MAP_SIZE - FOX_MOVE_RADIUS);
      fox.y = clamp(owner.y + Math.sin(a) * 40, FOX_MOVE_RADIUS, MAP_SIZE - FOX_MOVE_RADIUS);
      fox.path = [];
      return;
    }

    const prey = this.petPrey(fox, owner);
    if (prey) {
      const d = Math.hypot(prey.x - fox.x, prey.y - fox.y);
      fox.angle = Math.atan2(prey.y - fox.y, prey.x - fox.x);
      if (d <= FOX_ATTACK_RANGE + prey.radius * 0.6) {
        fox.path = [];
        if (fox.attackCooldown <= 0) {
          prey.bite(owner);
          fox.attackCooldown = PET_ATTACK_COOLDOWN;
          fox.attackSeq++;
        }
        return;
      }
      this.movePet(fox, prey, PET_SPEED, dt);
      return;
    }

    if (ownerDist > PET_FOLLOW_DIST) {
      this.movePet(fox, owner, ownerDist > 250 ? PET_SPEED * 1.3 : PET_SPEED, dt);
    } else {
      fox.path = [];
      fox.angle = Math.atan2(owner.y - fox.y, owner.x - fox.x);
    }
  }

  private movePet(fox: ServerFox, goal: { x: number; y: number }, speed: number, dt: number): void {
    const target = this.foxSteerTarget(fox, goal);
    if (!target) return;
    const dx = target.x - fox.x;
    const dy = target.y - fox.y;
    const dist = Math.hypot(dx, dy) || 0.001;
    fox.angle = Math.atan2(dy, dx);
    const step = Math.min(dist, speed * this.foxSpeedMultiplier(fox) * dt);
    fox.x = clamp(fox.x + (dx / dist) * step, FOX_MOVE_RADIUS, MAP_SIZE - FOX_MOVE_RADIUS);
    fox.y = clamp(fox.y + (dy / dist) * step, FOX_MOVE_RADIUS, MAP_SIZE - FOX_MOVE_RADIUS);
    const pushed = this.pushOutOfResources(fox.x, fox.y, FOX_MOVE_RADIUS);
    const structPushed = this.pushOutOfStructures(pushed.x, pushed.y, FOX_MOVE_RADIUS, fox.ownerId);
    fox.x = structPushed.x;
    fox.y = structPushed.y;
  }

  /** The nearest hostile threatening this pet's owner, wrapped so updatePet can bite it without caring what it is. */
  private petPrey(
    fox: ServerFox,
    owner: ServerPlayer,
  ): { x: number; y: number; radius: number; bite: (owner: ServerPlayer) => void } | null {
    let best: { x: number; y: number; radius: number; bite: (owner: ServerPlayer) => void } | null = null;
    let bestDist = Infinity;
    const consider = (x: number, y: number, radius: number, bite: (owner: ServerPlayer) => void): void => {
      if (Math.hypot(x - owner.x, y - owner.y) > PET_GUARD_RANGE) return;
      const d = Math.hypot(x - fox.x, y - fox.y);
      if (d < bestDist) {
        bestDist = d;
        best = { x, y, radius, bite };
      }
    };
    for (const s of this.spiders.values()) {
      consider(s.x, s.y, SPIDER_RADIUS, (o) => {
        s.hp = Math.max(0, s.hp - PET_DAMAGE);
        if (s.hp > 0) return;
        this.spiders.delete(s.id);
        this.rewardPetKill(o, { string: SPIDER_STRING_DROP }, SPIDER_KILL_SCORE);
      });
    }
    for (const f of this.foxes.values()) {
      if (f.ownerId || f === fox) continue;
      consider(f.x, f.y, FOX_RADIUS, (o) => {
        f.hp = Math.max(0, f.hp - PET_DAMAGE);
        if (f.hp > 0) return;
        this.foxes.delete(f.id);
        const drops: Record<string, number> = { [RAW_MEAT_ID]: FOX_FOOD_DROP, [LEATHER_ID]: FOX_LEATHER_DROP };
        if (f.arctic) drops[FUR_ID] = ARCTIC_FOX_FUR_DROP;
        this.rewardPetKill(o, drops, FOX_KILL_SCORE);
      });
    }
    for (const b of this.beetles.values()) {
      consider(b.x, b.y, BEETLE_RADIUS, (o) => {
        b.hp = Math.max(0, b.hp - PET_DAMAGE);
        if (b.hp > 0) return;
        this.beetles.delete(b.id);
        this.rewardPetKill(o, { [RAW_MEAT_ID]: BEETLE_FOOD_DROP }, BEETLE_KILL_SCORE);
      });
    }
    for (const boss of this.bosses.values()) {
      if (boss.burrowed) continue;
      consider(boss.x, boss.y, boss.def.radius, (o) => this.hurtBoss(boss, PET_DAMAGE, o));
    }
    return best;
  }

  /** What a pet's kill earns its owner — same drops and score as killing it yourself. */
  private rewardPetKill(owner: ServerPlayer, drops: Record<string, number>, score: number): void {
    const inv = this.inventories.get(owner.id);
    if (!inv) return;
    owner.score += score;
    const gained: { type: string; count: number }[] = [];
    for (const [type, count] of Object.entries(drops)) {
      if (this.gainItem(owner, inv, type, count) > 0) gained.push({ type, count });
      else this.addDroppedItem(type, count, owner.x, owner.y, '');
    }
    if (gained.length === 0) return;
    const payload: HarvestPayload = { drops: gained, inventory: Object.fromEntries(inv) };
    this.io.sockets.sockets.get(owner.id)?.emit('harvest', payload);
  }

  // ── Doors ──────────────────────────────────────────────────────────────────

  /** A door swings open (visually) while its owner is right beside it. */
  private updateDoors(): void {
    for (const s of this.structures) {
      if (s.type !== 'door') continue;
      const owner = this.players.get(s.ownerId);
      s.open = !!owner && Math.hypot(owner.x - s.x, owner.y - s.y) <= DOOR_OPEN_RANGE;
    }
  }

  // ── Bosses ─────────────────────────────────────────────────────────────────

  private bossStates(): BossState[] {
    return Array.from(this.bosses.values(), (b) => b.toState());
  }

  /** Bosses are solid — players bump off them rather than walking through. */
  private pushOutOfBosses(x: number, y: number, radius: number): { x: number; y: number } {
    for (const b of this.bosses.values()) {
      if (b.burrowed) continue;
      const minDist = radius + b.def.radius * 0.7;
      const dx = x - b.x;
      const dy = y - b.y;
      const dist = Math.hypot(dx, dy);
      if (dist >= minDist) continue;
      const [nx, ny] = dist > 0.001 ? [dx / dist, dy / dist] : [1, 0];
      x = clamp(x + nx * (minDist - dist), radius, MAP_SIZE - radius);
      y = clamp(y + ny * (minDist - dist), radius, MAP_SIZE - radius);
    }
    return { x, y };
  }

  private findBossTargets(player: ServerPlayer): ServerBoss[] {
    const targets: ServerBoss[] = [];
    for (const b of this.bosses.values()) {
      if (!b.burrowed && this.inSwingRange(player, b.x, b.y, b.def.radius)) targets.push(b);
    }
    return targets;
  }

  /** Damage from a player (or their pet). The killer gets the trophy, the drops and the score. */
  private hurtBoss(boss: ServerBoss, damage: number, by: ServerPlayer): void {
    if (boss.hp <= 0 || boss.burrowed) return;
    boss.hp = Math.max(0, boss.hp - damage);
    if (!boss.targetId) boss.targetId = by.id; // hit it and it comes for you
    if (boss.hp > 0) return;

    this.bosses.delete(boss.kind);
    this.bossTimers.set(boss.kind, BOSS_RESPAWN);
    const def = boss.def;
    by.score += def.score;
    this.rewardPetKill(by, { [def.trophy]: 1, ...def.extraDrops }, 0);
    this.io.emit('system', `🏆 ${by.name} defeated the ${def.name}!`);
  }

  /** True inside the biome this kind of boss lives in. */
  private inBossBiome(kind: BossKind, x: number, y: number): boolean {
    if (kind === 'frost_wolf') return isInTundra(x, y);
    if (kind === 'giant_scarab') return isInDesert(x, y);
    return y <= darkForestBandAt(x) && !isInDesert(x, y) && !isInTundra(x, y);
  }

  private updateBosses(dt: number): void {
    for (const kind of BOSS_KINDS) {
      const boss = this.bosses.get(kind);
      if (boss) {
        this.updateBoss(boss, dt);
        continue;
      }
      const left = (this.bossTimers.get(kind) ?? BOSS_RESPAWN) - dt;
      if (left > 0) {
        this.bossTimers.set(kind, left);
        continue;
      }
      // Nowhere suitable this time (players camping every spot) — try again shortly.
      this.bossTimers.set(kind, this.trySpawnBoss(kind) ? BOSS_RESPAWN : 10);
    }
  }

  /** Spawns a boss somewhere in its biome, away from players, and tells everyone. */
  private trySpawnBoss(kind: BossKind): boolean {
    const players = Array.from(this.players.values());
    for (let attempt = 0; attempt < 80; attempt++) {
      const x = 150 + Math.random() * (MAP_SIZE - 300);
      const y = 150 + Math.random() * (MAP_SIZE - 300);
      if (!this.inBossBiome(kind, x, y)) continue;
      // Not right at the biome's edge, so its home is properly inside it.
      if (!this.inBossBiome(kind, x + 200, y) || !this.inBossBiome(kind, x - 200, y)) continue;
      if (!this.inBossBiome(kind, x, y + 200) || !this.inBossBiome(kind, x, y - 200)) continue;
      if (this.world.isBlockedByLake(x, y) || this.world.isNavBlocked(x, y)) continue;
      if (players.some((p) => Math.hypot(p.x - x, p.y - y) < BOSS_MIN_PLAYER_SPAWN_DIST)) continue;
      const boss = new ServerBoss(kind, x, y);
      this.bosses.set(kind, boss);
      this.io.emit('system', `⚠️ The ${boss.def.name} has appeared in ${boss.def.home}!`);
      return true;
    }
    return false;
  }

  /** Hurts a player caught in a boss attack (armor helps), plus any pet in the blast. */
  private bossHit(boss: ServerBoss, x: number, y: number, radius: number, damage: number, skip?: Set<string>): void {
    for (const p of this.players.values()) {
      if (p.health <= 0 || this.spectators.has(p.id)) continue;
      if (skip?.has(p.id)) continue;
      if (Math.hypot(p.x - x, p.y - y) > radius + PLAYER_RADIUS) continue;
      const inv = this.inventories.get(p.id);
      const reduction = inv ? this.armorReduction(p, inv) : 0;
      p.hurt(damage * (1 - reduction), `the ${boss.def.name}`);
      skip?.add(p.id);
    }
    for (const f of this.foxes.values()) {
      if (!f.ownerId || Math.hypot(f.x - x, f.y - y) > radius + FOX_RADIUS) continue;
      f.hp = Math.max(0, f.hp - damage);
      if (f.hp > 0) continue;
      this.foxes.delete(f.id);
      const owner = this.players.get(f.ownerId);
      if (owner) this.sendSystem(owner, `🦊 Your fox was killed by the ${boss.def.name}`);
    }
  }

  /**
   * The player this boss is after, or null. Sticky like a fox's aggro, but
   * leashed to its home: wander too far from where it spawned and it gives
   * up and heads back.
   */
  private bossTarget(boss: ServerBoss): ServerPlayer | null {
    const leash = 700 + BOSS_LEASH_LEEWAY;
    const awayFromHome = Math.hypot(boss.x - boss.homeX, boss.y - boss.homeY);
    if (awayFromHome > leash) {
      boss.targetId = null;
      return null;
    }
    if (boss.targetId) {
      const t = this.players.get(boss.targetId);
      if (t && t.health > 0 && !this.spectators.has(t.id) && Math.hypot(t.x - boss.x, t.y - boss.y) <= boss.def.loseInterestRange) {
        return t;
      }
      boss.targetId = null;
    }
    let best: ServerPlayer | null = null;
    let bestDist = boss.def.aggroRange;
    for (const p of this.players.values()) {
      if (p.health <= 0 || this.spectators.has(p.id)) continue;
      const d = Math.hypot(p.x - boss.x, p.y - boss.y);
      if (d < bestDist) {
        bestDist = d;
        best = p;
      }
    }
    boss.targetId = best?.id ?? null;
    return best;
  }

  private updateBoss(boss: ServerBoss, dt: number): void {
    const def = boss.def;
    boss.attackCooldown = Math.max(0, boss.attackCooldown - dt);
    boss.specialCooldown = Math.max(0, boss.specialCooldown - dt);
    if (boss.repathTimer > 0) boss.repathTimer -= dt;
    for (const id of boss.brood) if (!this.spiders.has(id)) boss.brood.delete(id);

    if (boss.charge) {
      this.stepBossCharge(boss, dt);
      return;
    }

    const target = this.bossTarget(boss);

    if (boss.windup) {
      const w = boss.windup;
      // Aim keeps tracking for the first half of the wind-up, then locks —
      // that lock is the moment to dodge, with enough time left to get clear.
      const tracking = w.remaining > w.total * 0.5;
      if (w.move === 'slam') {
        w.x = boss.x;
        w.y = boss.y;
      } else if (w.move === 'charge' && target && tracking) {
        w.angle = Math.atan2(target.y - boss.y, target.x - boss.x);
        boss.angle = w.angle;
        w.x = boss.x;
        w.y = boss.y;
      } else if (w.move === 'burrow' && target && tracking) {
        w.x = target.x;
        w.y = target.y;
      }
      w.remaining -= dt;
      if (w.remaining <= 0) {
        boss.windup = null;
        this.landBossMove(boss, w.move, w.x, w.y, w.radius, w.angle ?? boss.angle);
      }
      return;
    }

    if (!target) {
      boss.hp = Math.min(def.maxHp, boss.hp + def.maxHp * BOSS_IDLE_REGEN * dt);
      this.wanderBoss(boss, dt);
      return;
    }

    const d = Math.hypot(target.x - boss.x, target.y - boss.y);
    boss.angle = Math.atan2(target.y - boss.y, target.x - boss.x);

    if (boss.specialCooldown <= 0 && d < 420 && (def.special !== 'summon' || boss.brood.size < QUEEN_BROOD_MAX)) {
      this.startBossSpecial(boss, target);
      return;
    }
    if (d <= def.slamRadius * 0.8 + PLAYER_RADIUS && boss.attackCooldown <= 0) {
      boss.windup = { move: 'slam', remaining: def.slamWindup, total: def.slamWindup, x: boss.x, y: boss.y, radius: def.slamRadius };
      return;
    }
    if (d > def.radius * 0.7 + PLAYER_RADIUS + 4) this.moveBoss(boss, target, def.speed, dt);
  }

  private startBossSpecial(boss: ServerBoss, target: ServerPlayer): void {
    const def = boss.def;
    const base = { remaining: def.specialWindup, total: def.specialWindup, radius: def.specialRadius };
    if (def.special === 'charge') {
      boss.windup = {
        ...base,
        move: 'charge',
        x: boss.x,
        y: boss.y,
        angle: Math.atan2(target.y - boss.y, target.x - boss.x),
        length: BOSS_CHARGE_SPEED * BOSS_CHARGE_TIME,
      };
    } else if (def.special === 'burrow') {
      boss.burrowed = true;
      boss.windup = { ...base, move: 'burrow', x: target.x, y: target.y };
    } else {
      boss.windup = { ...base, move: 'summon', x: boss.x, y: boss.y };
    }
  }

  private landBossMove(boss: ServerBoss, move: BossMove, x: number, y: number, radius: number, angle: number): void {
    const def = boss.def;
    if (move === 'slam') {
      this.bossHit(boss, x, y, radius, def.slamDamage);
      boss.attackCooldown = def.slamCooldown;
      boss.attackSeq++;
      return;
    }
    boss.specialCooldown = def.specialCooldown;
    if (move === 'charge') {
      boss.charge = { dx: Math.cos(angle), dy: Math.sin(angle), remaining: BOSS_CHARGE_TIME, hit: new Set() };
      return;
    }
    if (move === 'burrow') {
      const pushed = this.pushOutOfResources(x, y, FOX_MOVE_RADIUS);
      const out = this.pushOutOfStructures(pushed.x, pushed.y, FOX_MOVE_RADIUS);
      boss.x = clamp(out.x, FOX_MOVE_RADIUS, MAP_SIZE - FOX_MOVE_RADIUS);
      boss.y = clamp(out.y, FOX_MOVE_RADIUS, MAP_SIZE - FOX_MOVE_RADIUS);
      boss.burrowed = false;
      boss.path = [];
      this.bossHit(boss, x, y, radius, def.specialDamage);
      boss.attackSeq++;
      boss.attackCooldown = 1;
      return;
    }
    // summon: a brood of spiders around the queen
    for (let i = 0; i < QUEEN_BROOD_SIZE && boss.brood.size < QUEEN_BROOD_MAX; i++) {
      const a = (i / QUEEN_BROOD_SIZE) * Math.PI * 2 + Math.random();
      const sx = clamp(boss.x + Math.cos(a) * (def.radius + 30), 30, MAP_SIZE - 30);
      const sy = clamp(boss.y + Math.sin(a) * (def.radius + 30), 30, MAP_SIZE - 30);
      const spider = new ServerSpider(sx, sy);
      this.spiders.set(spider.id, spider);
      boss.brood.add(spider.id);
    }
    boss.attackSeq++;
  }

  /** Frost wolf's lunge: straight down the lane at speed, hitting everyone in it once. Stops early on anything solid. */
  private stepBossCharge(boss: ServerBoss, dt: number): void {
    const c = boss.charge!;
    const step = BOSS_CHARGE_SPEED * dt;
    const nx = clamp(boss.x + c.dx * step, FOX_MOVE_RADIUS, MAP_SIZE - FOX_MOVE_RADIUS);
    const ny = clamp(boss.y + c.dy * step, FOX_MOVE_RADIUS, MAP_SIZE - FOX_MOVE_RADIUS);
    const pushed = this.pushOutOfResources(nx, ny, FOX_MOVE_RADIUS);
    const out = this.pushOutOfStructures(pushed.x, pushed.y, FOX_MOVE_RADIUS);
    const moved = Math.hypot(out.x - boss.x, out.y - boss.y);
    boss.x = out.x;
    boss.y = out.y;
    this.bossHit(boss, boss.x, boss.y, boss.def.specialRadius, boss.def.specialDamage, c.hit);
    c.remaining -= dt;
    if (c.remaining <= 0 || moved < step * 0.3) {
      boss.charge = null;
      boss.attackCooldown = 0.9;
      boss.path = [];
    }
  }

  /** Walks toward `goal`, routing around trees like a fox does. */
  private moveBoss(boss: ServerBoss, goal: { x: number; y: number }, speed: number, dt: number): void {
    let target: { x: number; y: number } | null = goal;
    if (!this.world.hasClearPath(boss.x, boss.y, goal.x, goal.y)) {
      while (boss.path.length > 0 && Math.hypot(boss.path[0].x - boss.x, boss.path[0].y - boss.y) <= FOX_WAYPOINT_REACHED_DIST) {
        boss.path.shift();
      }
      if (boss.path.length === 0 || boss.repathTimer <= 0) {
        const path = this.world.findPath(boss.x, boss.y, goal.x, goal.y);
        boss.repathTimer = FOX_REPATH_INTERVAL;
        if (path && path.length > 0) boss.path = path;
      }
      target = boss.path[0] ?? null;
    } else {
      boss.path = [];
    }
    if (!target) return;
    const dx = target.x - boss.x;
    const dy = target.y - boss.y;
    const dist = Math.hypot(dx, dy) || 0.001;
    boss.angle = Math.atan2(dy, dx);
    const slow = this.world.isInWater(boss.x, boss.y) ? LAKE_SLOW_MULTIPLIER : 1;
    const step = Math.min(dist, speed * slow * dt);
    const pushed = this.pushOutOfResources(boss.x + (dx / dist) * step, boss.y + (dy / dist) * step, FOX_MOVE_RADIUS);
    const out = this.pushOutOfStructures(pushed.x, pushed.y, FOX_MOVE_RADIUS);
    boss.x = clamp(out.x, FOX_MOVE_RADIUS, MAP_SIZE - FOX_MOVE_RADIUS);
    boss.y = clamp(out.y, FOX_MOVE_RADIUS, MAP_SIZE - FOX_MOVE_RADIUS);
  }

  /** With nobody to fight: head home if it strayed, otherwise amble around near home. */
  private wanderBoss(boss: ServerBoss, dt: number): void {
    const homeDist = Math.hypot(boss.x - boss.homeX, boss.y - boss.homeY);
    if (homeDist > 350) {
      boss.wanderTarget = null;
      this.moveBoss(boss, { x: boss.homeX, y: boss.homeY }, boss.def.speed * 0.8, dt);
      return;
    }
    boss.wanderTimer -= dt;
    const arrived = !!boss.wanderTarget && Math.hypot(boss.wanderTarget.x - boss.x, boss.wanderTarget.y - boss.y) <= WANDER_ARRIVED_DIST;
    if (!boss.wanderTarget || arrived || boss.wanderTimer <= 0) {
      boss.wanderTarget = this.pickWanderTarget(boss.x, boss.y, (x, y) => Math.hypot(x - boss.homeX, y - boss.homeY) <= 300);
      boss.wanderTimer = WANDER_INTERVAL * 1.5;
    }
    if (boss.wanderTarget) this.moveBoss(boss, boss.wanderTarget, boss.def.speed * WANDER_SPEED_MULTIPLIER, dt);
  }

  // ── Beetles ────────────────────────────────────────────────────────────────

  /**
   * Beetle lifecycle for this tick — the desert's answer to updateFoxes.
   * Same continuously-running (day and night alike) spawn timer as foxes;
   * unlike foxes, a beetle never pathfinds (see updateBeetle), so there's no
   * per-beetle repath bookkeeping to run here either.
   */
  private updateBeetles(dt: number): void {
    this.beetleSpawnTimer -= dt;
    if (this.beetleSpawnTimer <= 0) {
      this.beetleSpawnTimer = BEETLE_SPAWN_INTERVAL;
      this.trySpawnBeetle();
    }

    for (const beetle of this.beetles.values()) {
      this.updateBeetle(beetle, dt);
    }
  }

  /**
   * Picks a spot inside the desert, clear of players and water; skips this
   * cycle if nothing turns up. The band's x varies with y (the border
   * meanders — see desertBandAt), so the cutoff is recomputed per candidate y
   * rather than being one flat line.
   */
  private trySpawnBeetle(): void {
    if (this.beetles.size >= BEETLE_MAX_COUNT) return;

    const margin = TREE_SPAN;
    const players = Array.from(this.players.values());

    // The desert is a small corner now (the dark forest's own east third),
    // not a full-height column — rather than solving for its bounds
    // directly (it's carved out by two independently-wandering borders),
    // sample uniformly inside a bounding box that comfortably contains the
    // corner and reject anything isInDesert says missed it, the same
    // rejection-sampling approach trySpawnSpider already uses for its own,
    // simpler region.
    const xLo = Math.max(margin, DESERT_BAND - DESERT_EDGE_AMPLITUDE);
    const yHi = Math.min(MAP_SIZE - margin, DARK_FOREST_BAND + DARK_FOREST_EDGE_AMPLITUDE);

    for (let attempt = 0; attempt < 30; attempt++) {
      const x = xLo + Math.random() * (MAP_SIZE - margin - xLo);
      const y = margin + Math.random() * Math.max(1, yHi - margin);
      if (!isInDesert(x, y)) continue;
      if (this.world.isBlockedByLake(x, y)) continue;
      if (players.some((p) => Math.hypot(p.x - x, p.y - y) < BEETLE_MIN_PLAYER_SPAWN_DIST)) continue;

      const beetle = new ServerBeetle(x, y);
      this.beetles.set(beetle.id, beetle);
      return;
    }
  }

  /** Beetles wade through the oasis slower, same as spiders/foxes/players. */
  private beetleSpeedMultiplier(beetle: ServerBeetle): number {
    return this.world.isInWater(beetle.x, beetle.y) ? LAKE_SLOW_MULTIPLIER : 1;
  }

  /**
   * Simple seek-and-bite AI, same shape as a spider's: no pathfinding — the
   * desert has nothing dense enough to route around the way the dark
   * forest's trees do, so a beetle just steers straight at its target and
   * relies on pushOutOfResources to bounce off anything solid (the odd
   * player-built wall). What it does borrow from the fox is sticky aggro
   * with a lose-interest hysteresis and a leash back to its own biome — see
   * beetleTarget — since like a fox, a beetle belongs to a specific patch of
   * the map rather than roaming the whole one the way a spider does.
   */
  private updateBeetle(beetle: ServerBeetle, dt: number): void {
    if (beetle.attackCooldown > 0) beetle.attackCooldown -= dt;

    const nearest = this.beetleTarget(beetle);
    const nearestDist = nearest ? Math.hypot(nearest.x - beetle.x, nearest.y - beetle.y) : Infinity;

    if (nearest) {
      beetle.idleTimer = 0; // aggro'd — the despawn clock only runs while idle
    } else {
      beetle.idleTimer += dt;
      // Lost the scent. If that happened well outside its own biome, or it's
      // been idle long enough with nobody to chase, it gives up and
      // disappears — same reasoning as a fox's FOX_FOREST_LEEWAY/
      // FOX_IDLE_DESPAWN_TIME, just for the desert.
      const strandedOutsideDesert = !this.withinBeetleLeash(beetle.x, beetle.y);
      if (strandedOutsideDesert || beetle.idleTimer >= BEETLE_IDLE_DESPAWN_TIME) this.beetles.delete(beetle.id);
      return;
    }

    // Close enough to bite: stop closing and just work the cooldown.
    if (nearestDist <= BEETLE_ATTACK_RANGE) {
      beetle.angle = Math.atan2(nearest.y - beetle.y, nearest.x - beetle.x);
      if (beetle.attackCooldown <= 0) {
        const victimInv = this.inventories.get(nearest.id);
        const reduction = victimInv ? this.armorReduction(nearest, victimInv) : 0;
        nearest.hurt(BEETLE_DAMAGE * (1 - reduction), 'a beetle');
        beetle.attackCooldown = BEETLE_ATTACK_COOLDOWN;
        beetle.attackSeq++;
      }
      return;
    }

    const dx = nearest.x - beetle.x;
    const dy = nearest.y - beetle.y;
    const dist = Math.hypot(dx, dy) || 0.001;
    beetle.angle = Math.atan2(dy, dx);

    const speed = BEETLE_SPEED * this.beetleSpeedMultiplier(beetle);
    beetle.x = clamp(beetle.x + (dx / dist) * speed * dt, BEETLE_RADIUS, MAP_SIZE - BEETLE_RADIUS);
    beetle.y = clamp(beetle.y + (dy / dist) * speed * dt, BEETLE_RADIUS, MAP_SIZE - BEETLE_RADIUS);

    const pushed = this.pushOutOfResources(beetle.x, beetle.y, BEETLE_RADIUS);
    const structPushed = this.pushOutOfStructures(pushed.x, pushed.y, BEETLE_RADIUS);
    beetle.x = structPushed.x;
    beetle.y = structPushed.y;
  }

  /**
   * True within BEETLE_DESERT_LEEWAY of the desert corner — east of its own
   * wandering west border AND still north of the dark forest's own south
   * border (the desert's south edge, now that it's a corner rather than a
   * full-height column — see isInDesert). Both borders get the same leeway,
   * so a beetle can be lured a little past either edge before the leash
   * (see updateBeetle/beetleTarget) actually kicks in.
   */
  private withinBeetleLeash(x: number, y: number): boolean {
    return x >= desertBandAt(y) - BEETLE_DESERT_LEEWAY && y <= darkForestBandAt(x) + BEETLE_DESERT_LEEWAY;
  }

  /**
   * The player a beetle is hunting this tick, or null if nothing has its
   * attention — the beetle's answer to foxTarget, same sticky-aggro-with-
   * hysteresis-and-leash shape, just keyed to the desert's boundary instead
   * of the dark forest's.
   */
  private beetleTarget(beetle: ServerBeetle): ServerPlayer | null {
    if (!this.withinBeetleLeash(beetle.x, beetle.y)) {
      beetle.targetId = null;
      return null;
    }

    let current: ServerPlayer | null = null;
    let currentDist = Infinity;
    if (beetle.targetId) {
      const quarry = this.players.get(beetle.targetId);
      const d = quarry ? Math.hypot(quarry.x - beetle.x, quarry.y - beetle.y) : Infinity;
      if (quarry && d <= BEETLE_LOSE_INTEREST_RANGE) {
        current = quarry;
        currentDist = d;
      } else {
        beetle.targetId = null;
      }
    }

    let nearest = current;
    let nearestDist = Math.min(currentDist, BEETLE_AGGRO_RANGE);
    for (const player of this.players.values()) {
      if (player === current) continue;
      const d = Math.hypot(player.x - beetle.x, player.y - beetle.y);
      if (d < nearestDist) {
        nearest = player;
        nearestDist = d;
      }
    }

    beetle.targetId = nearest?.id ?? null;
    return nearest;
  }

  // ── Bots ───────────────────────────────────────────────────────────────────

  /**
   * Adds `count` server-simulated players. Each gets a real ServerPlayer in
   * the players map and an inventory, exactly like a joining client — the
   * only difference is that no socket is ever associated with its id, which
   * every emit path already tolerates (they all check for a socket first).
   */
  addBots(count: number): void {
    for (let i = 0; i < count; i++) {
      const n = this.bots.length;
      const baseName = BOT_NAMES[n % BOT_NAMES.length];
      const suffix = n >= BOT_NAMES.length ? ` ${Math.floor(n / BOT_NAMES.length) + 1}` : '';
      // Tomas always fishes, wherever he lands in the order. Everyone else
      // alternates, so there's a mix of anglers and bots that stick to
      // gathering — and a lone bot still fishes.
      const likesFishing = baseName === ALWAYS_ANGLER_NAME || n % 2 === 0;
      const bot = new ServerBot(baseName + suffix, likesFishing);
      if (this.bots.length === 0) this.previewBot = bot; // the first bot ever, always Tomas

      this.bots.push(bot);
      this.botIds.add(bot.id);
      this.players.set(bot.id, bot.player);
      this.inventories.set(bot.id, new Map());
      console.log(`[Game] + ${bot.player.name} (bot ${bot.id})`);
    }
  }

  private updateBots(dt: number): void {
    for (const bot of this.bots) this.updateBot(bot, dt);
  }

  /**
   * Decides what one bot is doing this tick and writes it into its
   * PlayerInput. Nothing here moves the bot or harvests anything directly —
   * it only presses keys. The ordinary player loop then runs on it, so a bot
   * is bound by every rule a human is: the same speed, the same collisions,
   * the same swing cooldown and aim cone, the same hunger and cold.
   */
  private updateBot(bot: ServerBot, dt: number): void {
    const p = bot.player;
    bot.decisionTimer -= dt;
    bot.craftTimer -= dt;
    bot.repathTimer -= dt;
    bot.fishTimer -= dt;

    // A maxed-out bot rotates what it favours (see botResourcePriority).
    if (this.botIsMaxedOut(bot)) {
      bot.farmFocusTimer -= dt;
      if (bot.farmFocus === null || bot.farmFocusTimer <= 0) {
        const options = BOT_FARM_FOCUSES.filter((f) => f !== bot.farmFocus);
        bot.farmFocus = options[Math.floor(Math.random() * options.length)];
        bot.farmFocusTimer = BOT_FARM_FOCUS_TIME;
      }
    }

    // Let unreachable targets become interesting again — the world changes
    // (resources respawn, structures come and go), so nothing is written off
    // permanently.
    for (const [id, remaining] of bot.unreachable) {
      if (remaining <= dt) bot.unreachable.delete(id);
      else bot.unreachable.set(id, remaining - dt);
    }

    // Fresh input each tick — behaviours press only the keys they want,
    // rather than inheriting last tick's.
    const input: PlayerInput = {
      up: false,
      down: false,
      left: false,
      right: false,
      angle: p.angle,
      harvest: false,
      held: p.input.held,
    };

    // Mid-cast: stand still and keep the rod out, unlike crafting below —
    // wandering off cancels the cast (see tickFishing), so there's a real
    // cost to moving here that crafting doesn't share.
    if (p.fishing) {
      input.held = FISHING_ROD_ID;
      p.input = input;
      return;
    }

    // Crafting doesn't freeze anything server-side — ingredients are spent
    // up front (see handleCraft) and the result lands whenever the timer
    // finishes regardless of what the player's doing in the meantime, the
    // same as a human crafting mid-walk. A bot used to hold still for the
    // recipe's full craft time here too, which is what actually created the
    // danger the old comment was guarding against: starting one mid-chase
    // planted it in front of whatever it was fleeing, or stood still
    // mid-swing against whatever it was fighting — a bot that keeps moving
    // and fighting through a craft never has that problem in the first
    // place. What still matters is not *starting* a fresh multi-second
    // craft while actively threatened, which busyWithThreat below covers.
    const busyWithThreat = bot.goal === 'flee' || bot.goal === 'hunt';
    if (bot.craftTimer <= 0 && !busyWithThreat) {
      bot.craftTimer = BOT_CRAFT_INTERVAL;
      this.botManageGear(bot);
    }

    if (bot.decisionTimer <= 0) {
      bot.decisionTimer = BOT_DECISION_INTERVAL;
      this.botChooseGoal(bot);
    }

    this.botAct(bot, input, dt);
    this.botLeaveWater(bot, input);
    p.input = input;

    // Eat on the go if hungry and already carrying food — unlike a player,
    // a bot doesn't need to hold it first (see handleEat), so this doesn't
    // interrupt whatever movement/goal the tick above already decided on.
    if (p.hunger < BOT_HUNGER_SEEK_FOOD) {
      const food = this.botFoodItem(bot);
      if (food) this.handleEat(bot.id, { itemId: food });
    }
  }

  /**
   * Picks what to do next. Re-run on a timer rather than only on completion,
   * so a bot mid-way to a tree still notices a fox padding up behind it.
   */
  private botChooseGoal(bot: ServerBot): void {
    const p = bot.player;

    // Threats first — nothing else matters with a spider on you.
    const threat = this.botNearestThreat(bot, BOT_ENGAGE_RANGE);
    if (threat) {
      // A fox hits harder and actually pathfinds around obstacles to keep
      // chasing (unlike a spider, which just steers straight and bounces
      // off them) — trading hits bare-handed is a losing fight. A bot
      // without even a wooden sword runs instead, same as it would at low
      // health, rather than wading in unarmed. Spiders are left alone here:
      // an angler already has reason to fight one unarmed for its string
      // (see botWantsString below), and they're the easier fight regardless.
      const outmatched = threat.kind === 'fox' && this.botBestTool(bot, BOT_SWORD_TIERS) === null;
      bot.goal = p.health <= this.botHealthThreshold(bot, BOT_FLEE_HEALTH) || outmatched ? 'flee' : 'hunt';
      bot.targetId = threat.id;
      bot.targetX = threat.x;
      bot.targetY = threat.y;
      return;
    }

    // Hurt and nothing chasing it: go recover by a fire rather than pressing
    // on into more danger at low health. botManageGear (see updateBot) is
    // what actually builds/places the campfire when the bot doesn't have one
    // yet — this just decides to go stand by it, existing or not.
    // Hysteresis, same idea as the fox's leash: it takes a fairly low health
    // to send a bot looking for a fire, but once it's committed it stays
    // until properly patched up. With a single threshold the slow passive
    // regen nudges it back over the line within seconds and it wanders off
    // again — often before it has even reached the fire, which made
    // BOT_HEAL_DONE_HEALTH dead code.
    // Regen — open-ground or campfire alike — is hard-gated behind hunger
    // (see HEALTH_REGEN_MIN_HUNGER in ServerPlayer.update). Without this
    // check a bot that's both hurt and out of food would camp at a fire
    // that's healing it precisely nothing, burning its hunger down to zero
    // with no food-gathering behaviour to interrupt it — exactly the state
    // that starves a bot to death standing in a lit campfire. If it's
    // already carrying food this doesn't matter: the automatic eat-on-the-go
    // check in updateBot fixes the hunger up within a tick or two regardless
    // of goal, so 'heal' is still worth entering.
    const canRegen =
      (p.hunger > HEALTH_REGEN_MIN_HUNGER || this.botFoodItem(bot) !== null) &&
      p.thirst > HEALTH_REGEN_MIN_THIRST;
    const healUntil = this.botHealthThreshold(
      bot,
      bot.goal === 'heal' ? BOT_HEAL_DONE_HEALTH : BOT_HEAL_SEEK_HEALTH,
    );
    // Raw meat is dead weight until it's cooked at a campfire (see
    // FOOD_ITEMS and BOT_CRAFT_ORDER's cooked_meat entry), so a bot with none
    // ready to eat goes and stands by a fire the same way a hurt one does —
    // this reuses the 'heal' goal wholesale rather than adding a separate
    // one, since "find/build a fire and walk to it" is exactly the same
    // errand either way. botAct's 'heal' case only leaves once both jobs are
    // done (see its exit check below, and botWantsToCook for why this isn't
    // simply "has raw meat").
    if ((p.health <= healUntil && canRegen) || this.botWantsToCook(bot)) {
      bot.goal = 'heal';
      bot.targetId = null;
      return;
    }

    // Thirst has no inventory item to top up on the go the way hunger does
    // (see updateBot's eat-on-the-go check) — a bot has to physically wade
    // into a lake, so this needs its own goal rather than an opportunistic
    // check. Same hysteresis idea as healUntil above: once committed it
    // stays until properly topped up (BOT_THIRST_DONE), not just back over
    // the bare BOT_THIRST_SEEK_WATER line, so it doesn't turn straight back
    // around the moment the threshold ticks past.
    //
    // The seek line also rises with how far away the water is: a bot deep in
    // the desert (where thirst drains DESERT_THIRST_MULTIPLIER times faster)
    // or up in the gold band used to set off for a lake with barely enough
    // thirst left to cover the walk, and died of it on the way.
    const spot = this.botNearestLakeWaterSpot(bot);
    if (spot) {
      const walkSeconds = Math.hypot(spot.standX - p.x, spot.standY - p.y) / (PLAYER_SPEED * DESERT_SPEED_MULTIPLIER);
      const drainPerSecond = THIRST_DECAY_RATE * this.getThirstMultiplier(p);
      const seekAt = Math.min(BOT_THIRST_DONE - 20, BOT_THIRST_SEEK_WATER + walkSeconds * drainPerSecond * 1.5);
      const thirstUntil = bot.goal === 'drink' ? BOT_THIRST_DONE : seekAt;
      if (p.thirst < thirstUntil) {
        bot.goal = 'drink';
        bot.targetId = null;
        bot.targetX = spot.standX;
        bot.targetY = spot.standY;
        bot.castX = spot.waterX;
        bot.castY = spot.waterY;
        return;
      }
    }

    // An angler short of string goes out looking for spiders. They're the
    // only thing that drops it, so without this a rod comes down entirely to
    // whether one happens to wander into BOT_ENGAGE_RANGE on its own — which
    // is why bots so rarely got round to fishing.
    if (this.botWantsString(bot)) {
      const spider = this.botNearestSpider(bot, BOT_STRING_HUNT_RANGE);
      if (spider) {
        bot.goal = 'hunt';
        bot.targetId = spider.id;
        bot.targetX = spider.x;
        bot.targetY = spider.y;
        return;
      }
    }

    // An occasional fishing trip, once it owns a rod.
    if (bot.fishTimer <= 0 && this.botHasItem(bot, FISHING_ROD_ID)) {
      const spot = this.botFishingSpot(bot);
      if (spot) {
        bot.goal = 'fish';
        bot.targetId = null;
        bot.targetX = spot.standX;
        bot.targetY = spot.standY;
        bot.castX = spot.castX;
        bot.castY = spot.castY;
        return;
      }
      bot.fishTimer = BOT_FISH_INTERVAL; // no lake within reach — try again later
    }

    // A stone-pickaxe-or-better bot with the gold set still unfinished makes
    // a beeline for gold rather than going through the usual nearest-anything
    // botPickResource pass below. That pass is priority-weighted, not
    // need-driven — gold outscores wood/stone when it's in range, but the
    // plains keep a tree or a rock within BOT_SEARCH_RADIUS of a bot almost
    // everywhere, so left to that alone a bot would happily spend forever
    // chopping the nearest tree and never once notice gold only seeds near
    // the top of the dark forest (see GOLD_TOP_BAND), routinely well outside
    // that same radius. Skipped while hungry, same reasoning as
    // needsStarterTools in botPickResource: a starving bot chasing gold
    // instead of the berries actually in range is a worse trade, not a
    // better one.
    if (this.botWantsGold(bot) && p.hunger >= BOT_HUNGER_SEEK_FOOD) {
      if (this.botSeekResourceType(bot, 'gold', this.botGoldBandDestination(bot))) return;
    }

    // Same again one tier up: a bot with the full gold set heads for the
    // desert's far corner, the only place diamonds grow (see DIAMOND_FAR_X /
    // DIAMOND_MAX_Y). A gold-or-better pickaxe is all mining one takes.
    if (this.botWantsDiamond(bot) && p.hunger >= BOT_HUNGER_SEEK_FOOD) {
      if (this.botSeekResourceType(bot, 'diamond', this.botDiamondFieldDestination(bot))) return;
    }

    const resource = this.botPickResource(bot);
    if (resource) {
      bot.goal = 'gather';
      bot.targetId = resource.id;
      bot.targetX = resource.x;
      bot.targetY = resource.y;
      return;
    }

    // Picked the area clean — wander off and look somewhere else.
    bot.goal = 'idle';
    bot.targetId = null;
    bot.path = [];
    const wander = this.botPickOpenDirection(p.x, p.y, 300 + Math.random() * 500, this.botAvoidsForest(bot));
    bot.targetX = wander.x;
    bot.targetY = wander.y;
  }

  /**
   * Points a bot at the nearest `type` deposit, or failing that marches it
   * toward `area`, where that type grows. Returns false once the bot is
   * already standing in `area` and there's still none in range — every
   * deposit there is mined out and respawning — so botChooseGoal falls
   * through and the bot works whatever else is around while it waits,
   * rather than standing on the spot re-picking the same empty destination.
   */
  private botSeekResourceType(bot: ServerBot, type: ResourceType, area: { x: number; y: number }): boolean {
    const p = bot.player;
    const deposit = this.botNearestResourceOfType(bot, type);
    if (deposit) {
      bot.goal = 'gather';
      bot.targetId = deposit.id;
      bot.targetX = deposit.x;
      bot.targetY = deposit.y;
      return true;
    }
    if (Math.hypot(area.x - p.x, area.y - p.y) < BOT_SEARCH_RADIUS / 3) return false;
    // None in range yet — head there on purpose rather than wander at random
    // until a deposit happens to drift into range. The gather branch above
    // takes over the moment one enters BOT_SEARCH_RADIUS.
    bot.goal = 'idle';
    bot.targetId = null;
    bot.path = [];
    bot.targetX = area.x;
    bot.targetY = area.y;
    return true;
  }

  /** Carries out the current goal, pressing keys into `input`. */
  private botAct(bot: ServerBot, input: PlayerInput, dt: number): void {
    const p = bot.player;

    switch (bot.goal) {
      case 'hunt': {
        const mob = this.botThreatById(bot.targetId);
        // Generous give-up distance: a bot crossing the map for a spider it
        // wants string from starts out further away than it would ever chase
        // something that merely wandered up to it.
        if (!mob || Math.hypot(mob.x - p.x, mob.y - p.y) > BOT_HUNT_ABANDON_RANGE) {
          bot.decisionTimer = 0; // dead, or we respawned far away — rethink
          return;
        }
        input.held = this.botBestTool(bot, BOT_SWORD_TIERS) ?? input.held;
        input.angle = Math.atan2(mob.y - p.y, mob.x - p.x);
        if (this.botWithinSwing(p, mob.x, mob.y, mob.radius)) {
          input.harvest = !this.botSwingHitsPlayer(bot, input.angle);
          // Kite rather than trade hits standing still: aim and movement are
          // independent (see botPressToward's callers elsewhere), so the bot
          // can keep facing and swinging at the mob while backpedaling away
          // from it. Works because HARVEST_RANGE reaches well past either
          // mob's own attack range (SPIDER_ATTACK_RANGE/FOX_ATTACK_RANGE),
          // and the player outruns both (PLAYER_SPEED > SPIDER_SPEED/
          // FOX_SPEED) — so backing off costs it nothing offensively but
          // steadily pulls it out of biting range. Once that opens up enough
          // ground to fall out of swing range, the branch below takes back
          // over and closes the distance again, so this settles into a
          // steady hit-and-step-back rhythm instead of a one-way retreat.
          this.botPressToward(input, p.x - mob.x, p.y - mob.y);
        } else {
          this.botSteer(bot, input, mob.x, mob.y, dt);
        }
        return;
      }

      case 'flee': {
        const mob = this.botThreatById(bot.targetId);
        if (!mob) {
          bot.decisionTimer = 0;
          return;
        }
        // Run somewhere real rather than simply pressing "away". Straight away
        // from a mob that has you backed against the map edge just holds you
        // there against the boundary clamp — and going through botSteer also
        // means fleeing is covered by the stuck detector.
        const escape = this.botFleeDestination(p, mob, this.botAvoidsForest(bot));
        input.angle = Math.atan2(p.y - mob.y, p.x - mob.x);
        if (!escape || !this.botSteer(bot, input, escape.x, escape.y, dt)) {
          this.botUnstick(bot);
        }
        return;
      }

      case 'fish': {
        input.held = FISHING_ROD_ID;
        if (Math.hypot(bot.castX - p.x, bot.castY - p.y) <= CAST_RANGE * 0.85) {
          input.angle = Math.atan2(bot.castY - p.y, bot.castX - p.x);
          // handleCast reads input.held off the player, so commit first.
          p.input = input;
          this.handleCast(bot.id, { x: bot.castX, y: bot.castY });
          bot.fishTimer = BOT_FISH_INTERVAL;
          if (!p.fishing) bot.decisionTimer = 0; // cast refused — go do something else
          return;
        }
        // Couldn't get to the water — stop trying to fish for a while, or
        // botChooseGoal would just send it back to the same unreachable lake.
        if (!this.botSteer(bot, input, bot.targetX, bot.targetY, dt)) {
          bot.fishTimer = BOT_FISH_INTERVAL;
        }
        return;
      }

      case 'heal': {
        // Healed up with nothing urgent left to cook — or nothing actually
        // happened this run (no wood on hand, say) and it's been at this a
        // while; either way stop camping and get back to work. Still wanting
        // to cook (see botWantsToCook) keeps it here even at full health,
        // but only until the first portion lands: see botChooseGoal, which
        // sends a bot here to cook the same way it does to heal.
        if (p.health >= this.botHealthThreshold(bot, BOT_HEAL_DONE_HEALTH) && !this.botWantsToCook(bot)) {
          bot.decisionTimer = 0;
          return;
        }

        // Same range botManageGear uses to decide whether building another is
        // worth it, so the two can't disagree — a bot must never skip
        // building because a fire is "in reach" and then refuse to walk to it.
        const fire = this.botNearestCampfire(p.x, p.y, BOT_FIRE_REUSE_RANGE);
        if (fire) {
          bot.targetId = null; // done gathering, if it was — head for the fire instead
          if (Math.hypot(fire.x - p.x, fire.y - p.y) <= CAMPFIRE_WARMTH_RADIUS * 0.6) {
            return; // in range — let the passive campfire heal rate do its work
          }
          this.botSteer(bot, input, fire.x, fire.y, dt);
          return;
        }

        // No fire to walk to. If there's already enough wood for one (or
        // it's literally carrying one), just wait — botManageGear (see
        // updateBot) is what actually builds and places it, and wandering
        // off to chop more in the meantime would only strand the bot away
        // from the fire the instant it goes up.
        const inv = this.inventories.get(bot.id)!;
        if (
          (inv.get(CAMPFIRE_ID) ?? 0) >= 1 ||
          canAfford(RECIPES_BY_ID[CAMPFIRE_ID], Object.fromEntries(inv))
        ) {
          return;
        }

        // Not enough wood yet: go get some, the same way any other gather
        // goal would, rather than parking here waiting on regen alone —
        // which for a bot with nothing on hand could otherwise take well
        // over a minute of standing completely still.
        const held = bot.targetId ? this.world.resources.get(bot.targetId) : undefined;
        const tree = held && !held.isDead ? held : this.botNearestTreeResource(bot);
        if (!tree) return; // none in reach — nothing to do but wait
        bot.targetId = tree.id;
        input.held = this.botToolFor(bot, 'tree') ?? input.held;
        input.angle = Math.atan2(tree.y - p.y, tree.x - p.x);
        if (this.botWithinSwing(p, tree.x, tree.y, resourceInteractRadius(tree))) {
          this.botSwingAtResource(bot, input, dt);
        } else {
          this.botSteer(bot, input, tree.x, tree.y, dt);
        }
        return;
      }

      case 'drink': {
        // Topped back up — get back to whatever it was doing. The
        // BOT_THIRST_DONE/BOT_THIRST_SEEK_WATER hysteresis in botChooseGoal
        // is what stops this from immediately re-triggering the moment it
        // steps back onto the shore.
        if (p.thirst >= BOT_THIRST_DONE) {
          bot.decisionTimer = 0;
          return;
        }
        // Standing in the shallows: stay put and drink. botLeaveWater pulls
        // it back out before its air runs out.
        if (this.world.isInWater(p.x, p.y)) return;
        const toShore = Math.hypot(bot.targetX - p.x, bot.targetY - p.y);
        if (toShore <= BOT_SHORE_REACHED_DIST) {
          // At the water's edge. Catch its breath first if a previous dip
          // ran it low, then take one step in.
          if (p.air < MAX_AIR * 0.9) return;
          this.botPressToward(input, bot.castX - p.x, bot.castY - p.y);
          input.angle = Math.atan2(bot.castY - p.y, bot.castX - p.x);
          return;
        }
        // Walk to the dry spot on the shore — routed around water, so it
        // never tries to wade across a lake to reach the other side of it.
        if (!this.botSteer(bot, input, bot.targetX, bot.targetY, dt)) {
          bot.decisionTimer = 0; // couldn't reach the lake — try something else
        }
        return;
      }

      case 'gather': {
        const resource = bot.targetId ? this.world.resources.get(bot.targetId) : undefined;
        if (!resource || resource.isDead || Math.hypot(resource.x - p.x, resource.y - p.y) > BOT_SEARCH_RADIUS) {
          bot.decisionTimer = 0; // harvested, respawning, or out of reach now
          return;
        }
        input.held = this.botToolFor(bot, resource.type) ?? input.held;
        input.angle = Math.atan2(resource.y - p.y, resource.x - p.x);
        if (this.botWithinSwing(p, resource.x, resource.y, resourceInteractRadius(resource))) {
          this.botSwingAtResource(bot, input, dt);
        } else {
          this.botSteer(bot, input, resource.x, resource.y, dt);
        }
        return;
      }

      default: {
        this.botSteer(bot, input, bot.targetX, bot.targetY, dt);
        if (Math.hypot(bot.targetX - p.x, bot.targetY - p.y) < 40) bot.decisionTimer = 0;
      }
    }
  }

  /**
   * Swings at the resource in front of it, unless someone is standing in the
   * arc. A swing hits every player in it (see findPlayerTargets), so two bots
   * sharing a tree or a gold vein used to chop each other to death, and a
   * human walking past a busy bot got clipped too. If the way stays blocked
   * for BOT_SWING_BLOCKED_GIVE_UP seconds it finds something else to do.
   */
  private botSwingAtResource(bot: ServerBot, input: PlayerInput, dt: number): void {
    if (!this.botSwingHitsPlayer(bot, input.angle)) {
      bot.swingBlockedTimer = 0;
      input.harvest = true;
      return;
    }
    bot.swingBlockedTimer += dt;
    if (bot.swingBlockedTimer >= BOT_SWING_BLOCKED_GIVE_UP) {
      bot.swingBlockedTimer = 0;
      if (bot.targetId) bot.unreachable.set(bot.targetId, BOT_SWING_BLOCKED_GIVE_UP * 3);
      bot.targetId = null;
      bot.decisionTimer = 0;
    }
  }

  /** True if a swing aimed at `angle` would land on any other player. */
  private botSwingHitsPlayer(bot: ServerBot, angle: number): boolean {
    const p = bot.player;
    for (const other of this.players.values()) {
      if (other.id === p.id || other.health <= 0) continue;
      if (this.inSwingRange(p, other.x, other.y, PLAYER_RADIUS, angle)) return true;
    }
    return false;
  }

  /**
   * Distance half of inSwingRange, with a little margin. The angle half is
   * skipped deliberately: the caller has just aimed straight at the target,
   * but `player.angle` only catches up when update() runs later this tick, so
   * testing the cone here would spuriously fail for one tick after a turn.
   */
  private botWithinSwing(p: ServerPlayer, x: number, y: number, radius: number): boolean {
    return Math.hypot(x - p.x, y - p.y) - radius <= HARVEST_RANGE * 0.9;
  }

  /**
   * Walks toward (tx, ty), routing around anything solid via the same nav
   * grid the foxes use. Returns false when it has given up on getting there,
   * so the caller stops pressing the point and picks something else.
   */
  private botSteer(bot: ServerBot, input: PlayerInput, tx: number, ty: number, dt: number): boolean {
    const p = bot.player;

    // Digging out comes before any goal: a path search that starts inside an
    // obstacle has nowhere to go, so a wedged bot has to reach open ground
    // before it can route anywhere at all.
    if (bot.escapeTimer > 0) {
      bot.escapeTimer -= dt;
      if (Math.hypot(bot.escapeX - p.x, bot.escapeY - p.y) > BOT_WAYPOINT_REACHED_DIST) {
        this.botPressToward(input, bot.escapeX - p.x, bot.escapeY - p.y);
        input.angle = Math.atan2(bot.escapeY - p.y, bot.escapeX - p.x);
        return true;
      }
      bot.escapeTimer = 0; // arrived, or out of time — carry on normally
    }

    // Stuck check — pressing keys without covering ground.
    bot.stuckTimer += dt;
    if (bot.stuckTimer >= BOT_STUCK_TIME) {
      const covered = Math.hypot(p.x - bot.lastX, p.y - bot.lastY);
      bot.stuckTimer = 0;
      bot.lastX = p.x;
      bot.lastY = p.y;

      if (covered < BOT_STUCK_DIST) {
        this.botAbandonTarget(bot);
        this.botUnstick(bot);
        return false;
      }
    }

    let aimX = tx;
    let aimY = ty;

    // Routed around water as well as solid things: wading is slow, and a
    // player drowns after MAX_AIR seconds in it (see botLeaveWater).
    if (this.world.hasClearPath(p.x, p.y, tx, ty, true)) {
      bot.path = []; // straight shot — no need for waypoints
    } else {
      while (
        bot.path.length > 0 &&
        Math.hypot(bot.path[0].x - p.x, bot.path[0].y - p.y) <= BOT_WAYPOINT_REACHED_DIST
      ) {
        bot.path.shift();
      }

      if (bot.path.length === 0 || bot.repathTimer <= 0) {
        const path = this.world.findPath(p.x, p.y, tx, ty, true);
        bot.repathTimer = BOT_REPATH_INTERVAL;
        if (path && path.length > 0) {
          bot.path = path;
        } else if (bot.path.length === 0) {
          // No route exists. Crucially, don't fall through to aiming at the
          // target itself — that walks the bot into whatever is in the way and
          // holds it there, grinding against the obstacle indefinitely.
          this.botAbandonTarget(bot);
          this.botUnstick(bot);
          return false;
        }
      }

      if (bot.path.length > 0) {
        aimX = bot.path[0].x;
        aimY = bot.path[0].y;
      }
    }

    const dx = aimX - p.x;
    const dy = aimY - p.y;
    if (Math.hypot(dx, dy) < 2) return true;

    this.botPressToward(input, dx, dy);
    // Face where it's going, unless a behaviour already aimed at something.
    if (bot.goal === 'idle' || bot.goal === 'fish') input.angle = Math.atan2(dy, dx);
    return true;
  }

  /**
   * Gives up on the current target and remembers it as unreachable for a
   * while, so the next goal decision picks something genuinely different
   * rather than the same nearest thing it just failed to reach.
   */
  /**
   * Commits the bot to walking blind for a moment, ignoring pathfinding
   * entirely: toward open ground if it's wedged inside geometry, otherwise in
   * some arbitrary direction.
   *
   * This is the backstop for the nav grid being an approximation of the real
   * collision rules rather than a perfect model of them — most notably it
   * can't represent the tree corridors agents squeeze through. A bot that ends
   * up somewhere the grid believes is sealed has no route to anywhere, and
   * without this it would stand still re-picking goals forever. Shoving it in
   * a direction lets it physically stumble back out to somewhere routable.
   */
  private botUnstick(bot: ServerBot): void {
    const p = bot.player;
    const open = this.world.nearestOpenPoint(p.x, p.y);

    // Only worth heading for if it's meaningfully somewhere else. Open ground
    // right under the bot's feet is useless as a destination: the escape would
    // register as already arrived, fall straight through, and re-trigger — a
    // loop that never presses a key and leaves the bot rooted to the spot.
    if (open && Math.hypot(open.x - p.x, open.y - p.y) > BOT_UNSTICK_MIN_DIST) {
      bot.escapeX = open.x;
      bot.escapeY = open.y;
      bot.escapeTimer = BOT_ESCAPE_TIME;
      return;
    }

    // Otherwise strike out blind, rejecting directions that would just pin the
    // bot against the map edge.
    const dest = this.botPickOpenDirection(p.x, p.y, BOT_UNSTICK_WALK, this.botAvoidsForest(bot));
    bot.escapeX = dest.x;
    bot.escapeY = dest.y;
    bot.escapeTimer = BOT_ESCAPE_TIME;
  }

  /**
   * A point `reach` away in some direction that stays well inside the map and
   * is far enough to actually be walked to. Falls back to heading for the
   * middle of the map, which is always a real direction to move in.
   *
   * `avoidForest` rejects candidates north of darkForestBandAt, the same as
   * botPickResource does for gathering targets — an unarmed bot picking a
   * blind wander/unstick direction shouldn't be able to stumble into the
   * dark forest any more than it can deliberately head there. The map centre
   * fallback is always south of the (top-third) forest band already, so it
   * doesn't need the check.
   */
  private botPickOpenDirection(
    x: number,
    y: number,
    reach: number,
    avoidForest = false,
  ): { x: number; y: number } {
    for (let attempt = 0; attempt < 8; attempt++) {
      const angle = Math.random() * Math.PI * 2;
      const dx = clamp(x + Math.cos(angle) * reach, BOT_EDGE_MARGIN, MAP_SIZE - BOT_EDGE_MARGIN);
      const dy = clamp(y + Math.sin(angle) * reach, BOT_EDGE_MARGIN, MAP_SIZE - BOT_EDGE_MARGIN);
      if (avoidForest && this.botInDarkForest(dx, dy)) continue;
      if (this.world.isInWater(dx, dy)) continue;
      if (Math.hypot(dx - x, dy - y) > BOT_UNSTICK_MIN_DIST) return { x: dx, y: dy };
    }

    const toCentre = Math.atan2(MAP_SIZE / 2 - y, MAP_SIZE / 2 - x);
    return {
      x: clamp(x + Math.cos(toCentre) * reach, BOT_EDGE_MARGIN, MAP_SIZE - BOT_EDGE_MARGIN),
      y: clamp(y + Math.sin(toCentre) * reach, BOT_EDGE_MARGIN, MAP_SIZE - BOT_EDGE_MARGIN),
    };
  }

  /**
   * Somewhere to run from `threat`. Prefers straight away, but rotates around
   * until it finds a heading that doesn't lead off the map — otherwise a bot
   * cornered against the boundary would flee into it and stop dead.
   *
   * `avoidForest` makes a first pass that also rejects headings into the
   * dark forest — fleeing an unarmed bot into thicker mob pressure would
   * defeat the point of running in the first place — then falls back to
   * whatever's available (forest included) rather than leave it standing
   * still, on the logic that a live bot in the forest beats a dead one
   * anywhere.
   */
  private botFleeDestination(
    p: ServerPlayer,
    threat: BotThreat,
    avoidForest = false,
  ): { x: number; y: number } | null {
    const away = Math.atan2(p.y - threat.y, p.x - threat.x);
    const offsets = [0, 0.6, -0.6, 1.2, -1.2, 1.8, -1.8, 2.4, -2.4];

    for (const rejectForest of avoidForest ? [true, false] : [false]) {
      for (const offset of offsets) {
        const angle = away + offset;
        const x = p.x + Math.cos(angle) * BOT_FLEE_DIST;
        const y = p.y + Math.sin(angle) * BOT_FLEE_DIST;
        if (x < BOT_EDGE_MARGIN || y < BOT_EDGE_MARGIN) continue;
        if (x > MAP_SIZE - BOT_EDGE_MARGIN || y > MAP_SIZE - BOT_EDGE_MARGIN) continue;
        if (rejectForest && this.botInDarkForest(x, y)) continue;
        if (this.world.isInWater(x, y)) continue; // running into a lake just trades one death for another
        return { x, y };
      }
    }

    return null;
  }

  private botAbandonTarget(bot: ServerBot): void {
    // Only resources are worth remembering. Mobs move — one that's briefly
    // unreachable will have wandered elsewhere a second later, and
    // blacklisting it would leave the bot ignoring something actively biting
    // it. 'heal' counts too now: an unreachable tree it's chopping for
    // campfire wood (see botAct's 'heal' case) is a resource target the same
    // as 'gather's, and without this it would just re-pick the same
    // unreachable tree on the very next decision tick.
    if (bot.targetId && (bot.goal === 'gather' || bot.goal === 'heal')) {
      bot.unreachable.set(bot.targetId, BOT_UNREACHABLE_MEMORY);
    }
    bot.targetId = null;
    bot.path = [];
    bot.decisionTimer = 0; // rethink on the next tick
  }

  /**
   * Turns a heading into the four movement keys. Any axis within ~40% of the
   * dominant one counts as held, which reproduces the eight-way movement a
   * human gets off a keyboard rather than steering on a continuous angle.
   */
  private botPressToward(input: PlayerInput, dx: number, dy: number): void {
    const threshold = Math.max(Math.abs(dx), Math.abs(dy)) * 0.4;
    if (dx > threshold) input.right = true;
    if (dx < -threshold) input.left = true;
    if (dy > threshold) input.down = true;
    if (dy < -threshold) input.up = true;
  }

  /**
   * True when `y` at `x` is inside the dark forest (see darkForestBandAt) —
   * shorthand shared by everywhere the bot AI needs to keep an unarmed bot
   * out of it.
   */
  private botInDarkForest(x: number, y: number): boolean {
    return y < darkForestBandAt(x);
  }

  /**
   * True for a bot with no sword of any tier — the point at which the dark
   * forest's heavier spider/fox pressure (see SPIDER_SPAWN_INTERVAL_DARK_FOREST)
   * stops being a fair fight. Everywhere a bot picks its own destination
   * (gathering, wandering, fleeing) checks this before letting it head north
   * of darkForestBandAt.
   */
  private botAvoidsForest(bot: ServerBot): boolean {
    return this.botBestTool(bot, BOT_SWORD_TIERS) === null;
  }

  /** Best resource in reach, weighted by what the bot currently needs. */
  private botPickResource(bot: ServerBot): ServerResource | null {
    const p = bot.player;
    const inv = this.inventories.get(bot.id)!;
    const hungry = p.hunger < BOT_HUNGER_SEEK_FOOD;
    const avoidForest = this.botAvoidsForest(bot);
    // Wood and stone share the same BOT_MATERIAL_PRIORITY weight (see below),
    // so ordinarily whichever's closer wins — fine when the bot genuinely
    // wants both, but a bot standing in a patch of rock with plenty of wood
    // already banked would keep tiebreaking toward trees it doesn't need
    // over the stone its next tool is actually waiting on. Weighed against
    // what the very next thing in BOT_CRAFT_ORDER still costs, not the
    // recipe after that — a stone pickaxe sitting one rock away is what
    // should pull it, not a gold axe two tiers out.
    const nextCraft = hungry ? null : this.botNextCraftGoal(bot);
    const woodShort = !!nextCraft && (nextCraft.cost.wood ?? 0) > (inv.get('wood') ?? 0);
    const stoneShort = !!nextCraft && (nextCraft.cost.stone ?? 0) > (inv.get('stone') ?? 0);
    // Mechanically able to mine it (right pickaxe) isn't the same question
    // as whether the AI should actually be going after it yet — see
    // botWantsGold and botHasSet(BOT_STONE_TOOLS): a bot with a fresh stone pickaxe but
    // no stone axe/sword yet shouldn't get pulled off toward a gold nugget
    // that happens to be nearby, any more than botWantsGold would send it on
    // a deliberate trip for one.
    const readyForGold = this.botBestTool(bot, BOT_GOLD_PICKAXE_TIERS) !== null && this.botHasSet(bot, BOT_STONE_TOOLS);
    // Diamond is harder still: a gold-or-better pickaxe, or the swing bounces off.
    const canMineDiamond = this.botBestTool(bot, BOT_DIAMOND_PICKAXE_TIERS) !== null;
    // Every wooden tool costs only wood (see BOT_CRAFT_ORDER) — a bot with no
    // pickaxe yet hasn't reached that first tool set, so there's nothing to
    // do with stone yet. Left alone, a distance tiebreak against a nearby
    // tree could just as easily send it to mine bare-handed (no multiplier —
    // see PICKAXE_STONE_MULTIPLIER) before it's gathered enough wood to arm
    // itself at all. Skipped outright rather than merely deprioritised, the
    // same as the gold gate right below.
    const hasPickaxe = this.botBestTool(bot, BOT_PICKAXE_TIERS) !== null;
    // The pickaxe/axe/sword are the actual first thing a bot should be
    // doing — everything past them (bench, rod, stone tier) already waits
    // on them via BOT_CRAFT_ORDER, and an unarmed bot is a bad trade against
    // even a spider (see botChooseGoal's threat handling). That's only
    // guaranteed on the crafting side, though — left to the priority scoring
    // below, a fresh bot with no tree nearby would happily wander off after
    // wheat or a berry patch instead, neither of which the wooden set costs
    // a single unit of. While the set isn't complete, wood is the only thing
    // worth gathering — this doesn't apply while hungry, since a starving
    // bot chasing a sword instead of food is a worse trade, not a better one.
    const needsStarterTools = !hungry && !this.botHasStarterTools(bot);

    let best: ServerResource | null = null;
    let bestScore = -Infinity;

    for (const r of this.world.getNearby(p.x, p.y, BOT_SEARCH_RADIUS)) {
      if (r.type === 'gold' && !readyForGold) continue; // wrong tool, or stone tier unfinished
      if (r.type === 'diamond' && !canMineDiamond) continue; // wrong tool
      if (r.type === 'rock' && !hasPickaxe) continue; // wood first — see above
      if (needsStarterTools && r.type !== 'tree') continue; // wood first — see above
      if (avoidForest && this.botInDarkForest(r.x, r.y)) continue; // unarmed — not worth the risk
      if (bot.unreachable.has(r.id)) continue; // couldn't get to it recently
      let priority = this.botResourcePriority(bot, r.type, hungry);
      // Only break the tie when exactly one of the two is still short — if
      // both are (the common case early in a tier), nearest-first is still
      // the right call, since it'll need the other one too.
      if (r.type === 'tree' && woodShort && !stoneShort) priority += 1;
      if (r.type === 'rock' && stoneShort && !woodShort) priority += 1;
      if (priority <= 0) continue;

      const score = priority * 1000 - Math.hypot(r.x - p.x, r.y - p.y);
      if (score > bestScore) {
        bestScore = score;
        best = r;
      }
    }

    return best;
  }

  /** Nearest spider or fox within `range`, flattened to a common shape. */
  private botNearestThreat(bot: ServerBot, range: number): BotThreat | null {
    const p = bot.player;
    let best: BotThreat | null = null;
    let bestDist = range;

    for (const s of this.spiders.values()) {
      const d = Math.hypot(s.x - p.x, s.y - p.y);
      if (d < bestDist) {
        bestDist = d;
        best = { id: s.id, x: s.x, y: s.y, radius: SPIDER_RADIUS, kind: 'spider' };
      }
    }
    for (const f of this.foxes.values()) {
      if (f.ownerId) continue; // someone's pet, not a threat
      const d = Math.hypot(f.x - p.x, f.y - p.y);
      if (d < bestDist) {
        bestDist = d;
        best = { id: f.id, x: f.x, y: f.y, radius: FOX_RADIUS, kind: 'fox' };
      }
    }
    for (const b of this.beetles.values()) {
      const d = Math.hypot(b.x - p.x, b.y - p.y);
      if (d < bestDist) {
        bestDist = d;
        best = { id: b.id, x: b.x, y: b.y, radius: BEETLE_RADIUS, kind: 'beetle' };
      }
    }

    return best;
  }

  /**
   * True once a bot owns a gold-capable pickaxe *and* has finished the whole
   * stone set (see botHasSet) but hasn't finished the gold set yet —
   * the point at which gold, specifically, is what's standing between it and
   * its next tool upgrade. Drives the deliberate trip to GOLD_TOP_BAND in
   * botChooseGoal, below. No botOwnsBetterTool check is needed here the way
   * BOT_CRAFT_ORDER's other gates use one — gold is the top tier, so there's
   * never a better tool to already be holding.
   */
  private botWantsGold(bot: ServerBot): boolean {
    if (this.botBestTool(bot, BOT_GOLD_PICKAXE_TIERS) === null) return false; // can't mine it yet
    if (!this.botHasSet(bot, BOT_STONE_TOOLS)) return false; // stone axe/sword come first
    // "Or better" matters here: upgrading to diamond consumes the gold tool,
    // and a bare inventory check would send a diamond-geared bot back to
    // grinding gold it no longer needs.
    return !this.botHasSet(bot, BOT_GOLD_TOOLS);
  }

  /**
   * True once a bot has the whole gold set and a pickaxe that can scratch
   * diamond, but not yet the whole diamond set — the point at which diamonds
   * are the only thing standing between it and its next upgrade.
   */
  private botWantsDiamond(bot: ServerBot): boolean {
    if (this.botBestTool(bot, BOT_DIAMOND_PICKAXE_TIERS) === null) return false;
    if (!this.botHasSet(bot, BOT_GOLD_TOOLS)) return false;
    return !this.botHasSet(bot, BOT_DIAMOND_TOOLS);
  }

  /**
   * True once a bot holds the full diamond set — nothing left to upgrade, so
   * it stops chasing gold and diamonds specifically and farms everything
   * (see botResourcePriority).
   */
  private botIsMaxedOut(bot: ServerBot): boolean {
    return this.botHasSet(bot, BOT_DIAMOND_TOOLS);
  }

  /**
   * How much a bot wants a resource type right now — higher wins outright in
   * botPickResource, distance only breaks ties. Climbing bots use the static
   * tables, with gold and diamond boosted only while they're the bottleneck.
   * A maxed-out bot treats every farmable resource alike, plus a bonus for
   * whatever its current farm focus is (see ServerBot.farmFocus), so it
   * keeps moving between trees, rocks, crops, gold and diamonds.
   */
  private botResourcePriority(bot: ServerBot, type: ResourceType, hungry: boolean): number {
    if (hungry) return BOT_FOOD_PRIORITY[type];
    if (this.botIsMaxedOut(bot)) {
      if (type === 'ice') return 0;
      const focus = bot.farmFocus === 'berry' && type === 'purple_berry' ? 'purple_berry' : bot.farmFocus;
      return 3 + (type === focus ? 2 : 0);
    }
    if (type === 'gold') return this.botWantsGold(bot) ? BOT_MATERIAL_PRIORITY.gold : BOT_MATERIAL_PRIORITY.tree;
    if (type === 'diamond') return this.botWantsDiamond(bot) ? BOT_MATERIAL_PRIORITY.gold + 1 : 0;
    return BOT_MATERIAL_PRIORITY[type];
  }

  /**
   * A point near the top of the dark forest, straight north of the bot's
   * current position, for botWantsGold to march it toward when no gold
   * deposit is already within BOT_SEARCH_RADIUS. Gold veins are scattered
   * across the full width of the band (see GOLD_CLUSTER in World.ts) rather
   * than clustered at one spot, so heading due north is enough to bring one
   * into range without needing to know where any specific deposit is.
   */
  private botGoldBandDestination(bot: ServerBot): { x: number; y: number } {
    return {
      x: clamp(bot.player.x, BOT_EDGE_MARGIN, MAP_SIZE - BOT_EDGE_MARGIN),
      y: clamp(GOLD_TOP_BAND * 0.6, BOT_EDGE_MARGIN, GOLD_TOP_BAND),
    };
  }

  /**
   * The middle of the desert's diamond corner (see DIAMOND_CLUSTER in
   * World.ts): east of DIAMOND_FAR_X, north of DIAMOND_MAX_Y. The whole
   * corner sits comfortably inside BOT_SEARCH_RADIUS from here.
   */
  private botDiamondFieldDestination(_bot: ServerBot): { x: number; y: number } {
    return {
      x: clamp((DIAMOND_FAR_X + MAP_SIZE) / 2, BOT_EDGE_MARGIN, MAP_SIZE - BOT_EDGE_MARGIN),
      y: clamp(DIAMOND_MAX_Y / 2, BOT_EDGE_MARGIN, DIAMOND_MAX_Y),
    };
  }

  /**
   * True when this bot is an angler that still needs string for a rod, and is
   * in good enough shape to go and take it off a spider.
   */
  private botWantsString(bot: ServerBot): boolean {
    if (!bot.likesFishing) return false;
    if (bot.player.health < this.botHealthThreshold(bot, BOT_STRING_HUNT_MIN_HEALTH)) return false;
    if (!this.botHasStarterTools(bot)) return false; // wooden set comes first

    const inv = this.inventories.get(bot.id)!;
    if ((inv.get(FISHING_ROD_ID) ?? 0) >= 1) return false; // already got one

    const needed = RECIPES_BY_ID[FISHING_ROD_ID]?.cost.string ?? 0;
    return (inv.get('string') ?? 0) < needed;
  }

  /**
   * The best spider within `range` to go after for its string — specifically
   * spiders, since foxes drop food instead. Returns null during the day, when
   * there are none alive to find.
   *
   * Wounded ones are strongly preferred over merely close ones. A spider takes
   * several swings to bring down and bites back the whole time, so a bot
   * usually has to break off at BOT_FLEE_HEALTH and heal before finishing the
   * job. Going back to whatever happened to be nearest would throw away all
   * that damage and start again on a full-health spider — which is most of the
   * reason anglers so rarely banked the three kills a rod's worth of string
   * takes.
   */
  private botNearestSpider(bot: ServerBot, range: number): BotThreat | null {
    const p = bot.player;
    let best: BotThreat | null = null;
    let bestScore = Infinity;

    for (const s of this.spiders.values()) {
      const dist = Math.hypot(s.x - p.x, s.y - p.y);
      if (dist > range) continue;

      // Distance in world units, plus a penalty for how much fight is left in
      // it — so a half-dead spider is worth crossing a fair bit of ground for.
      const score = dist + (s.hp / s.maxHp) * BOT_WOUNDED_PREY_BIAS;
      if (score < bestScore) {
        bestScore = score;
        best = { id: s.id, x: s.x, y: s.y, radius: SPIDER_RADIUS, kind: 'spider' };
      }
    }

    return best;
  }

  /** Re-resolves a threat by id, or null once it's dead/despawned. */
  private botThreatById(id: string | null): BotThreat | null {
    if (!id) return null;
    const spider = this.spiders.get(id);
    if (spider) return { id, x: spider.x, y: spider.y, radius: SPIDER_RADIUS, kind: 'spider' };
    const fox = this.foxes.get(id);
    if (fox) return { id, x: fox.x, y: fox.y, radius: FOX_RADIUS, kind: 'fox' };
    const beetle = this.beetles.get(id);
    if (beetle) return { id, x: beetle.x, y: beetle.y, radius: BEETLE_RADIUS, kind: 'beetle' };
    return null;
  }

  private botHasItem(bot: ServerBot, itemId: string): boolean {
    return (this.inventories.get(bot.id)?.get(itemId) ?? 0) >= 1;
  }

  /**
   * Rescales a BOT_FLEE_HEALTH-style constant (all written against
   * MAX_HEALTH — see its doc comment) to this bot's actual maxHealth, so
   * "flee at 35%" means the same thing for a bot running
   * BOT_MAX_HEALTH_MULTIPLIER as it does for a human player at MAX_HEALTH.
   */
  private botHealthThreshold(bot: ServerBot, base: number): number {
    return (base / MAX_HEALTH) * bot.player.maxHealth;
  }

  /** A food item the bot currently owns, if any — for eating when hungry. */
  private botFoodItem(bot: ServerBot): string | null {
    const inv = this.inventories.get(bot.id);
    if (!inv) return null;
    for (const type of FOOD_ITEMS) {
      if ((inv.get(type) ?? 0) >= 1) return type;
    }
    return null;
  }

  /**
   * True when there's an actual reason to make a special trip to a fire and
   * cook: raw meat on hand and nothing already edible to fall back on. Once
   * it's got so much as one berry banked, cooking the rest of a big kill
   * haul stops being urgent — see botChooseGoal and botAct's 'heal' case,
   * which both used to key off raw-meat-present alone. A bot that came back
   * from a hunting spree with, say, six raw meat would park itself at a
   * fire and grind through all six one at a time — several seconds apiece,
   * since each cook needs its own trip through handleCraft's "already
   * crafting" gate — reading as frozen solid even at full health, warmth
   * and hunger the whole time. Gating on "nothing edible yet" instead bounds
   * that to roughly one cook: as soon as the first portion lands, this goes
   * false and the bot moves on, leaving any leftover raw meat to get cooked
   * opportunistically next time it's near a fire for some other reason.
   */
  private botWantsToCook(bot: ServerBot): boolean {
    return this.botHasItem(bot, RAW_MEAT_ID) && this.botFoodItem(bot) === null;
  }

  /** Highest tier in `tiers` the bot actually owns. */
  private botBestTool(bot: ServerBot, tiers: string[]): string | null {
    const inv = this.inventories.get(bot.id)!;
    for (let i = tiers.length - 1; i >= 0; i--) {
      if ((inv.get(tiers[i]) ?? 0) >= 1) return tiers[i];
    }
    return null;
  }

  /** Which tool to have out for a given resource, so the yield bonus applies. */
  private botToolFor(bot: ServerBot, type: ResourceType): string | null {
    if (type === 'tree') return this.botBestTool(bot, BOT_AXE_TIERS);
    if (type === 'rock') return this.botBestTool(bot, BOT_PICKAXE_TIERS);
    // Gold needs a stone pickaxe at minimum, so pick the best one at or above
    // that bar rather than the best pickaxe outright — a wooden one would
    // just bounce off.
    if (type === 'gold') return this.botBestTool(bot, BOT_GOLD_PICKAXE_TIERS);
    if (type === 'diamond') return this.botBestTool(bot, BOT_DIAMOND_PICKAXE_TIERS);
    // Ice mines like rock (see TOOL_BONUS).
    if (type === 'ice') return this.botBestTool(bot, BOT_PICKAXE_TIERS);
    return null;
  }

  /** Places benches/fires when useful, then starts the first craft it can afford. */
  private botManageGear(bot: ServerBot): void {
    const p = bot.player;
    const inv = this.inventories.get(bot.id)!;

    // Checked directly here rather than via `bot.goal === 'flee' / 'hunt'`
    // — goal is only refreshed on its own BOT_DECISION_INTERVAL timer, which
    // runs independently of this method's BOT_CRAFT_INTERVAL one and can land
    // up to 1.5s apart. Relying on the (possibly stale) goal let a bot start
    // an unrelated craft — a sword, a bench, whatever was next in
    // BOT_CRAFT_ORDER — in the window right after it took a hit but before
    // its goal caught up to 'flee'/'hunt'. Once started, a craft freezes the
    // bot's input for its full craft time (see updateBot's mid-craft check),
    // which looked like the bot simply seizing up mid-fight. Mirrors
    // botChooseGoal's own ordering: never stop to craft into a fight you'd
    // otherwise be fleeing.
    const threatNearby = this.botNearestThreat(bot, BOT_ENGAGE_RANGE);

    // Wear the best armor it owns. Free and instant (see handleEquip), so it
    // doesn't use up this cycle's craft. Also covers an upgrade, which
    // consumes the suit currently being worn.
    const armor = this.botBestTool(bot, BOT_ARMOR_TIERS);
    if (armor && p.armor !== armor) this.handleEquip(bot.id, { itemId: armor });

    // A carried bench is useless — stone and gold tiers need one standing
    // nearby, and a bot has no other way to find itself next to one.
    if ((inv.get(CRAFTING_BENCH_ID) ?? 0) >= 1 && !this.isNearBench(p) && this.botPlaceNearby(bot, CRAFTING_BENCH_ID)) {
      return;
    }
    // Put a carried campfire down when it's about to be useful. Cold is
    // judged on isNearFire alone — warmth only reaches CAMPFIRE_WARMTH_RADIUS
    // and there's no "walk somewhere to warm up" behaviour, so a freezing bot
    // needs one right here. Being hurt is different: the 'heal' goal will
    // happily walk to an existing fire, so only put a fresh one down when
    // there's genuinely none in reach.
    const hurtWithNoFireInReach =
      p.health <= this.botHealthThreshold(bot, BOT_HEAL_SEEK_HEALTH) && !this.botFireWithinReach(p);
    // Wanting to cook (see botWantsToCook) is just as good a reason as being
    // hurt to want a fire badly enough to build one on the spot — see
    // botChooseGoal, which sends such a bot to the 'heal' goal the same way
    // it does a hurt one. Without this, a warm, healthy bot with nothing
    // edible on hand would walk to the 'heal' goal's target, find no
    // campfire in range, and then just wait there forever: the
    // campfire-building gates below only fired for cold or hurt, so nothing
    // would ever actually get built.
    const wantsToCookWithNoFireInReach = this.botWantsToCook(bot) && !this.botFireWithinReach(p);
    if (
      (inv.get(CAMPFIRE_ID) ?? 0) >= 1 &&
      (p.temperature < 45 || hurtWithNoFireInReach || wantsToCookWithNoFireInReach) &&
      !this.isNearFire(p) &&
      this.botPlaceNearby(bot, CAMPFIRE_ID)
    ) {
      return;
    }

    // Urgently hurt and no fire to place: get one before anything else in the
    // usual priority order below, which would otherwise happily spend the
    // same wood on a workbench or a sword (both come first in
    // BOT_CRAFT_ORDER) and leave nothing for the fire.
    if (
      (hurtWithNoFireInReach || wantsToCookWithNoFireInReach) &&
      !threatNearby &&
      (inv.get(CAMPFIRE_ID) ?? 0) < 1 &&
      canAfford(RECIPES_BY_ID[CAMPFIRE_ID], Object.fromEntries(inv))
    ) {
      this.handleCraft(bot.id, { recipeId: CAMPFIRE_ID });
      return;
    }

    // Same reasoning as the campfire branch above: don't commit to any craft
    // — which locks the bot's input for the full craft time — while
    // something is actually on top of it.
    if (threatNearby) return;

    for (const recipeId of BOT_CRAFT_ORDER) {
      // Every other entry here is a single tool/structure slot — craft one
      // and stop rebuilding. Cooked meat is a stackable consumable instead
      // (see BOT_CRAFT_ORDER's comment on it), so "already carrying one"
      // isn't a reason to leave the rest of a kill raw.
      if (recipeId !== COOKED_MEAT_ID && (inv.get(recipeId) ?? 0) >= 1) continue; // already carrying one
      if (this.botOwnsBetterTool(bot, recipeId)) continue; // outclassed — don't waste the wood
      // Only build a bench when there's actually something bench-gated ready
      // to make. Otherwise a bot builds one, wanders off to gather, finds
      // itself away from a bench and builds another — pouring most of its wood
      // into a trail of workbenches it never uses.
      if (recipeId === CRAFTING_BENCH_ID && (this.isNearBench(p) || !this.botNeedsBench(bot))) continue;
      // Same rule as the bench: only make one when it's actually going to get
      // used. A campfire is spent on being placed, so an unconditional craft
      // here is the one entry a bot returns to indefinitely. "Going to get
      // used" now covers two cases: genuinely cold, or hurt enough to want
      // the faster healing near one (see CAMPFIRE_HEALTH_REGEN_RATE).
      if (
        recipeId === CAMPFIRE_ID &&
        (this.isNearFire(p) ||
          (p.temperature > BOT_CAMPFIRE_TEMP && !hurtWithNoFireInReach && !wantsToCookWithNoFireInReach))
      ) {
        continue;
      }
      // Only anglers take up fishing, and never before they can hold their own
      // — a rod is no use to a bot that hasn't got its wooden set together yet.
      if (recipeId === FISHING_ROD_ID && (!bot.likesFishing || !this.botHasStarterTools(bot))) continue;

      const recipe = RECIPES_BY_ID[recipeId];
      if (!recipe) continue;
      if (recipe.requiresBench && !this.isNearBench(p)) continue;
      if (recipe.requiresCampfire && !this.isNearFire(p)) continue;
      if (!canAfford(recipe, Object.fromEntries(inv))) continue;

      this.handleCraft(bot.id, { recipeId });
      return;
    }
  }

  /**
   * True once the bot holds the whole wooden set (or something better in each
   * slot) — the point at which it has finished starting out and can afford to
   * branch into anything else.
   */
  private botHasStarterTools(bot: ServerBot): boolean {
    const inv = this.inventories.get(bot.id)!;
    return BOT_STARTER_TOOLS.every(
      (id) => (inv.get(id) ?? 0) >= 1 || this.botOwnsBetterTool(bot, id),
    );
  }

  /**
   * True once the bot holds every tool in `set` (or something better in each
   * slot) — e.g. BOT_STONE_TOOLS, which gates gold: mining gold only needs
   * the pickaxe (see BOT_GOLD_PICKAXE_TIERS), but the AI shouldn't chase it
   * before it's also finished the stone axe and sword. BOT_GOLD_TOOLS gates
   * diamonds the same way.
   */
  private botHasSet(bot: ServerBot, set: string[]): boolean {
    const inv = this.inventories.get(bot.id)!;
    return set.every(
      (id) => (inv.get(id) ?? 0) >= 1 || this.botOwnsBetterTool(bot, id),
    );
  }

  /**
   * True if some bench-gated recipe is affordable right now — the only reason
   * a bot has to spend wood on a workbench.
   */
  private botNeedsBench(bot: ServerBot): boolean {
    const inv = this.inventories.get(bot.id)!;
    const owned = Object.fromEntries(inv);

    return BOT_CRAFT_ORDER.some((id) => {
      const recipe = RECIPES_BY_ID[id];
      if (!recipe?.requiresBench) return false;
      if ((inv.get(id) ?? 0) >= 1) return false;
      if (this.botOwnsBetterTool(bot, id)) return false;
      return canAfford(recipe, owned);
    });
  }

  /**
   * True if the bot already holds a higher tier of the same tool. Upgrading
   * consumes the lower tier, so without this a bot would endlessly rebuild the
   * wooden axe it just spent on a stone one.
   */
  private botOwnsBetterTool(bot: ServerBot, recipeId: string): boolean {
    const inv = this.inventories.get(bot.id)!;
    for (const tiers of BOT_TOOL_TIERS) {
      const rank = tiers.indexOf(recipeId);
      if (rank === -1) continue;
      return tiers.slice(rank + 1).some((better) => (inv.get(better) ?? 0) >= 1);
    }
    return false;
  }

  /**
   * The first *tool/structure* entry in BOT_CRAFT_ORDER this bot hasn't
   * finished yet — what it's actually working toward next, for
   * botPickResource to weigh wood vs stone by (see its woodShort/stoneShort).
   * Cooked meat is skipped: it's a stackable food consumable, not a tool
   * upgrade, and cooking it isn't what should decide whether a bot goes for
   * wood or stone (see BOT_CRAFT_ORDER's comment on it). Doesn't reapply
   * BOT_CRAFT_ORDER's situational gates (bench/campfire worth building right
   * now, angler-only rod) either — those decide *whether* to spend a craft
   * slot on an entry this instant, which isn't the question here. A bot two
   * rocks short of a stone pickaxe still wants those rocks even in a tick
   * where, say, it's not currently near a bench to spend them.
   */
  private botNextCraftGoal(bot: ServerBot): Recipe | null {
    const inv = this.inventories.get(bot.id)!;
    for (const recipeId of BOT_CRAFT_ORDER) {
      if (recipeId === COOKED_MEAT_ID) continue;
      if ((inv.get(recipeId) ?? 0) >= 1) continue;
      if (this.botOwnsBetterTool(bot, recipeId)) continue;
      return RECIPES_BY_ID[recipeId] ?? null;
    }
    return null;
  }

  /** Tries a few spots around the bot for somewhere a structure will actually go. */
  private botPlaceNearby(bot: ServerBot, itemId: string): boolean {
    const type = RECIPES_BY_ID[itemId]?.placeAs;
    if (!type) return false;

    const p = bot.player;
    for (let attempt = 0; attempt < 8; attempt++) {
      const angle = Math.random() * Math.PI * 2;
      const reach = 45 + Math.random() * (PLACE_RANGE - 60);
      const x = p.x + Math.cos(angle) * reach;
      const y = p.y + Math.sin(angle) * reach;
      if (!this.isPlaceable(x, y, type)) continue;

      const before = this.structures.length;
      this.handlePlace(bot.id, { itemId, x, y });
      if (this.structures.length > before) return true;
    }
    return false;
  }

  /**
   * Where to stand and where to cast for the nearest lake — approached from
   * whichever side the bot is already on, so it doesn't walk around the water.
   */
  private botFishingSpot(
    bot: ServerBot,
  ): { standX: number; standY: number; castX: number; castY: number } | null {
    const p = bot.player;
    let nearest: LakeState | null = null;
    let nearestDist = Infinity;

    for (const lake of this.world.lakes) {
      const d = Math.hypot(lake.x - p.x, lake.y - p.y);
      if (d < nearestDist) {
        nearestDist = d;
        nearest = lake;
      }
    }
    if (!nearest || nearestDist > BOT_SEARCH_RADIUS * 1.5) return null;

    const angle = Math.atan2(p.y - nearest.y, p.x - nearest.x);
    return {
      // Comfortably open water, well inside the wobbly coastline.
      castX: nearest.x + Math.cos(angle) * nearest.radius * 0.55,
      castY: nearest.y + Math.sin(angle) * nearest.radius * 0.55,
      // Dry land just past the shore ring.
      standX: nearest.x + Math.cos(angle) * (nearest.radius + nearest.shoreWidth + 30),
      standY: nearest.y + Math.sin(angle) * (nearest.radius + nearest.shoreWidth + 30),
    };
  }

  /**
   * Nearest lake's near-edge water — a wading spot for the 'drink' goal.
   * Unlike botFishingSpot's castX/Y this doesn't need deep open water, just
   * anywhere isInLakeWater is true, so it aims for the shallow near edge to
   * keep the walk short.
   */
  private botNearestLakeWaterSpot(
    bot: ServerBot,
  ): { standX: number; standY: number; waterX: number; waterY: number } | null {
    const p = bot.player;
    let nearest: LakeState | null = null;
    let nearestDist = Infinity;

    for (const lake of this.world.lakes) {
      if (this.world.isFrozenLake(lake)) continue; // solid ice — nothing to drink
      const d = Math.hypot(lake.x - p.x, lake.y - p.y);
      if (d < nearestDist) {
        nearestDist = d;
        nearest = lake;
      }
    }
    // No distance cap: a thirsty bot is better off walking a long way to
    // water than staying put and dying of thirst (see botChooseGoal, which
    // sets off earlier the further away this is).
    if (!nearest) return null;

    // Walk out from the middle of the lake toward the bot until the water
    // ends — lakes are lumpy (see lobeRadius), so the radius alone can land
    // the "edge" well inside the water or well out on dry land.
    const angle = Math.atan2(p.y - nearest.y, p.x - nearest.x);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    let edge = 0;
    const limit = nearest.radius * 2 + nearest.shoreWidth;
    while (edge < limit && this.world.isInWater(nearest.x + cos * edge, nearest.y + sin * edge)) edge += 8;
    return {
      standX: nearest.x + cos * (edge + BOT_SHORE_STAND_OFFSET),
      standY: nearest.y + sin * (edge + BOT_SHORE_STAND_OFFSET),
      waterX: nearest.x,
      waterY: nearest.y,
    };
  }

  /**
   * Overrides the movement keys to wade back to dry land when a bot is in
   * water for any reason other than drinking — or is drinking but running
   * low on air. A player drowns after MAX_AIR seconds in water, and before
   * this bots routinely died that way: standing in a lake waiting for a
   * campfire, fleeing straight into one, or wading in deep to drink.
   */
  private botLeaveWater(bot: ServerBot, input: PlayerInput): void {
    const p = bot.player;
    if (!this.world.isInWater(p.x, p.y)) return;
    if (bot.goal === 'drink' && p.air > BOT_LEAVE_WATER_AIR && p.thirst < BOT_THIRST_DONE) return;
    const dry = this.world.nearestDryPoint(p.x, p.y);
    if (!dry) return;
    input.up = input.down = input.left = input.right = false;
    this.botPressToward(input, dry.x - p.x, dry.y - p.y);
  }

  // ── State broadcast ────────────────────────────────────────────────────────

  /**
   * What a player is genuinely holding, for everyone else to render. Filtered
   * against the inventory for the same reason tool bonuses and gold mining
   * are: `input.held` is a client claim rather than proof of possession (see
   * PlayerInput), so without this check a doctored packet could put a gold
   * sword in someone's hands on every other player's screen.
   */
  private heldItemOf(player: ServerPlayer): string | null {
    const held = player.input.held;
    if (!held) return null;
    return (this.inventories.get(player.id)?.get(held) ?? 0) >= 1 ? held : null;
  }

  /**
   * What a player is genuinely wearing, for everyone else to render. Same
   * ownership check as heldItemOf — player.armor is the equip choice (see
   * handleEquip), but the inventory still decides whether it actually
   * applies, so crafting away an equipped suit's last copy quietly strips it
   * rather than leaving a phantom armor rendered (and damage-reduced) on
   * nothing.
   */
  private armorOf(player: ServerPlayer): string | null {
    const armor = player.armor;
    if (!armor) return null;
    return (this.inventories.get(player.id)?.get(armor) ?? 0) >= 1 ? armor : null;
  }

  /** Same ownership check as armorOf, for the torch equip slot. */
  private torchOf(player: ServerPlayer): string | null {
    const torch = player.torch;
    if (!torch) return null;
    return (this.inventories.get(player.id)?.get(torch) ?? 0) >= 1 ? torch : null;
  }

  /** Same ownership check as armorOf, for the fur coat equip slot. */
  private coatOf(player: ServerPlayer): string | null {
    const coat = player.coat;
    if (!coat) return null;
    return (this.inventories.get(player.id)?.get(coat) ?? 0) >= 1 ? coat : null;
  }

  /** Same ownership check as armorOf, for the backpack equip slot. */
  private backpackOf(player: ServerPlayer): string | null {
    const backpack = player.backpack;
    if (!backpack) return null;
    return (this.inventories.get(player.id)?.get(backpack) ?? 0) >= 1 ? backpack : null;
  }

  private broadcast(isDay: boolean): void {
    const allPlayers = Array.from(this.players.values());

    for (const player of allPlayers) {
      const socket = this.io.sockets.sockets.get(player.id);
      if (!socket) continue;

      // Spectating swaps the view's anchor from this socket's own player to
      // whoever they're watching (see handleSlashCommand) — everything below
      // that's centred on a position, plus isMe (and everything client-side
      // keyed off it: camera-follow, stat bars, hotbar, reach grid), follows
      // the target instead of the viewer for free. A target that vanished
      // (disconnected) self-heals back to the viewer's own position here
      // rather than needing removePlayer to hunt down every watcher.
      const spectateTargetId = this.spectators.get(player.id);
      let anchor = player;
      if (spectateTargetId) {
        const target = this.players.get(spectateTargetId);
        if (target) anchor = target;
        else this.spectators.delete(player.id);
      }

      // "/camera" widens structures/spiders/foxes to the whole map — see
      // handleSlashCommand — everyone else keeps the normal VIEW_DISTANCE
      // cutoff. Those lists stay small (dozens at most) regardless, unlike
      // resources (see cameraResources below), so there's no separate
      // throttling need here.
      const isCameraViewer = this.cameraViewers.has(player.id);
      const viewDistance = isCameraViewer ? Infinity : VIEW_DISTANCE;

      // `resources` is always just the nearby list, camera mode or not —
      // otherwise the normal follow-camera view (rendered right alongside
      // the overview inset, see Renderer.render vs renderCameraOverview)
      // would inherit 1000+ off-screen resources it never draws, for
      // nothing. The overview's own full-map list rides in cameraResources
      // instead, and only on the tick it's actually refreshed (see that
      // field's doc comment in GameState) — everyone else's cameraResources
      // stays undefined, so JSON.stringify drops the key entirely.
      let cameraResources: ResourceState[] | undefined;
      if (isCameraViewer) {
        const cached = this.cameraResourceCache.get(player.id);
        if (!cached || this.tick % CAMERA_RESOURCE_REFRESH_TICKS === 0) {
          cameraResources = this.world.getNearby(anchor.x, anchor.y, Infinity).map(r => r.toState());
          this.cameraResourceCache.set(player.id, cameraResources);
        }
      }

      const state: GameState = {
        tick: this.tick,
        dayTime: this.dayTime,
        isDay,
        // All players visible regardless of distance (small player counts)
        players: allPlayers.map(p => p.toState(p.id === anchor.id, this.heldItemOf(p), this.armorOf(p), this.torchOf(p), this.backpackOf(p), this.coatOf(p))),
        // Only send resources within the client's view frustum
        resources: this.world.getNearby(anchor.x, anchor.y, VIEW_DISTANCE).map(r => r.toState()),
        structures: this.structures
          .filter(s => Math.hypot(s.x - anchor.x, s.y - anchor.y) <= viewDistance)
          .map(s => s.toState()),
        spiders: Array.from(this.spiders.values())
          .filter(s => Math.hypot(s.x - anchor.x, s.y - anchor.y) <= viewDistance)
          .map(s => s.toState()),
        foxes: Array.from(this.foxes.values())
          .filter(f => Math.hypot(f.x - anchor.x, f.y - anchor.y) <= viewDistance)
          .map(f => f.toState()),
        beetles: Array.from(this.beetles.values())
          .filter(b => Math.hypot(b.x - anchor.x, b.y - anchor.y) <= viewDistance)
          .map(b => b.toState()),
        bosses: this.bossStates(),
        farmPlots: Array.from(this.farmPlots.values())
          .filter(p => Math.hypot(p.x - anchor.x, p.y - anchor.y) <= viewDistance)
          .map(p => p.toState()),
        droppedItems: this.droppedItemStates(anchor.x, anchor.y, viewDistance),
        spectating: anchor.id !== player.id,
        cameraMode: isCameraViewer,
        cameraResources,
        rainOverride: this.rainOverride?.raining,
      };

      socket.emit('state', state);
    }
  }

  /**
   * The world behind the main menu — same shape as a real player's GameState
   * (see broadcast above), just anchored on the featured bot's position
   * instead of a specific socket's player, and with every player's isMe left
   * false since nobody watching is actually "them" (see PreviewState's own
   * doc comment for why that matters). Returns null once there's no preview
   * bot to anchor on, which callers treat as "nothing to send" rather than
   * falling back to some other anchor — a preview with no bot in it isn't
   * the point of this at all.
   */
  private buildPreviewState(isDay: boolean): PreviewState | null {
    if (!this.previewBot) return null;
    const { x, y } = this.previewBot.player;

    const allPlayers = Array.from(this.players.values());
    const nearbyResources = this.world.getNearby(x, y, VIEW_DISTANCE);

    return {
      tick: this.tick,
      dayTime: this.dayTime,
      isDay,
      players: allPlayers.map(p => p.toState(false, this.heldItemOf(p), this.armorOf(p), this.torchOf(p), this.backpackOf(p), this.coatOf(p))),
      resources: nearbyResources.map(r => r.toState()),
      structures: this.structures
        .filter(s => Math.hypot(s.x - x, s.y - y) <= VIEW_DISTANCE)
        .map(s => s.toState()),
      spiders: Array.from(this.spiders.values())
        .filter(s => Math.hypot(s.x - x, s.y - y) <= VIEW_DISTANCE)
        .map(s => s.toState()),
      foxes: Array.from(this.foxes.values())
        .filter(f => Math.hypot(f.x - x, f.y - y) <= VIEW_DISTANCE)
        .map(f => f.toState()),
      beetles: Array.from(this.beetles.values())
        .filter(b => Math.hypot(b.x - x, b.y - y) <= VIEW_DISTANCE)
        .map(b => b.toState()),
      bosses: this.bossStates(),
      farmPlots: Array.from(this.farmPlots.values())
        .filter(p => Math.hypot(p.x - x, p.y - y) <= VIEW_DISTANCE)
        .map(p => p.toState()),
      droppedItems: this.droppedItemStates(x, y, VIEW_DISTANCE),
      rainOverride: this.rainOverride?.raining,
      focus: this.previewBot.id,
      lakes: this.world.lakes,
      islands: this.world.islands,
    };
  }

  /** Dropped stacks within `range` of (x, y), as sent to clients. */
  private droppedItemStates(x: number, y: number, range: number): DroppedItemState[] {
    const out: DroppedItemState[] = [];
    for (const d of this.droppedItems) {
      if (Math.hypot(d.x - x, d.y - y) > range) continue;
      out.push({
        id: d.id,
        type: d.type,
        count: d.count,
        x: Math.round(d.x),
        y: Math.round(d.y),
        life: Math.round((DROPPED_ITEM_LIFETIME - d.age) * 10) / 10,
        age: Math.round(d.age * 10) / 10,
      });
    }
    return out;
  }

  /**
   * Sends the menu backdrop to every socket that hasn't joined yet (see
   * index.ts's 'lobby' room). Skips the work entirely when the room is
   * empty — nobody sitting on the menu screen is the common case once a
   * server's been up a while, not the exception.
   */
  private broadcastPreview(isDay: boolean): void {
    if ((this.io.sockets.adapter.rooms.get(LOBBY_ROOM)?.size ?? 0) === 0) return;
    const preview = this.buildPreviewState(isDay);
    if (preview) this.io.to(LOBBY_ROOM).emit('preview', preview);
  }
}

/** A stack lying on the ground — see Game.handleDrop/updateDroppedItems. */
interface DroppedItem {
  id: string;
  type: string;
  count: number;
  x: number;
  y: number;
  /** Seconds since it was dropped. */
  age: number;
  /** Player id of whoever dropped it — they can't pick it back up for DROP_PICKUP_DELAY. */
  droppedBy: string;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
