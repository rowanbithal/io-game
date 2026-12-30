import type { MobWindup, PreyState, WebState } from './mobs';

// ── Primitives ────────────────────────────────────────────────────────────────
export interface Vec2 {
  x: number;
  y: number;
}

// ── Resources ────────────────────────────────────────────────────────────────
export type ResourceType = 'tree' | 'rock' | 'berry' | 'mushroom' | 'wheat' | 'purple_berry' | 'gold' | 'diamond' | 'ice' | 'cactus' | 'carrot' | 'pumpkin';

export interface ResourceState {
  id: string;
  type: ResourceType;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  /** Set for about a second after it respawns — the client plays its "pop" back in (see Renderer's pop animation). */
  fresh?: true;
  /**
   * Size relative to the type's ordinary one, when the world picked it at
   * generation rather than it following from position — a quarry's big or
   * small rocks (see BIG_ROCK_SCALE). Absent means "work it out from where
   * it stands" (resourceSizeScale), as before.
   */
  scale?: number;
}

// ── Farming ──────────────────────────────────────────────────────────────────
// Tilled ground a player made with a hoe, optionally planted with a seed.
// Player-built like a structure (cleared with the rest of what its owner
// built on death/disconnect — see Game.removeFarmPlotsOwnedBy), but kept as
// its own array rather than folded into StructureType: unlike a campfire or
// wall a plot is never solid, so it never belongs in the collision/placement
// machinery every StructureType entry is required to answer for (see
// STRUCTURE_SPAN/STRUCTURE_COLLISION_RADIUS in constants.ts).
export type CropType = 'wheat' | 'berry' | 'carrot' | 'pumpkin';

export interface FarmPlotState {
  id: string;
  x: number;
  y: number;
  /** True while watered — speeds growth (see WET_GROWTH_MULTIPLIER) until wateredRemaining runs out. */
  wet: boolean;
  /** What's planted, or null for bare tilled soil. */
  crop: CropType | null;
  /** 0..1 through the crop's growth to maturity — meaningless while crop is null. */
  growth: number;
  /** True once growth reaches 1. A one-shot crop waits to be harvested; a regrowing one (see CROP_REGROW_TIME) starts producing. */
  mature: boolean;
  /** Regrowing crops only: true while a batch is ripe and ready to pick. */
  hasFruit: boolean;
  /** Regrowing crops only: 0..1 progress toward hasFruit flipping back true after being picked. */
  regrowth: number;
}

// ── Lakes ─────────────────────────────────────────────────────────────────────
// Static terrain features — generated once at world startup and sent to the
// client a single time (in JoinedPayload), unlike resources which change and
// are re-sent every tick.
export interface LakeState {
  id: string;
  x: number;
  y: number;
  radius: number; // Water radius
  shoreWidth: number; // Sand/pebble ring thickness beyond the water's edge
  seed: number; // Deterministic seed for the client's procedural shoreline shape
}

// ── Islands ──────────────────────────────────────────────────────────────────
// Static landmasses out in the sea — a lake's mirror image (land ringed by
// beach, sitting in water, rather than water ringed by beach sitting in
// land). Same shape as LakeState and generated/sent the same way (once at
// world startup, in JoinedPayload) so the client can reuse the exact same
// shoreline-harmonics math (see Renderer.ts's lakeHarmonics/lakeShoreCells).
export interface IslandState {
  id: string;
  x: number;
  y: number;
  radius: number; // Land radius
  shoreWidth: number; // Sand/pebble ring thickness beyond the land's edge
  seed: number; // Deterministic seed for the client's procedural shoreline shape
}

// ── Structures ────────────────────────────────────────────────────────────────
// Player-built objects placed into the world at runtime (unlike resources,
// which the world generates, and lakes, which never change).
// 'chest' is a player's storage chest; 'treasure_chest' is the world's own
// loot chest on each sea island (see Game.spawnTreasureChests) — owned by
// nobody, never removed, refilling on a timer once looted.
// 'bedroll' is a player's respawn point (see Game.checkDeath) — like a chest
// it survives its owner's death, since that's the whole point of it.
// 'door' is a wall its owner (and their pet) can walk through — see
// Game.pushOutOfStructures. Everyone else, mobs included, is blocked by it.
export type StructureType = 'campfire' | 'crafting_bench' | 'wall' | 'chest' | 'treasure_chest' | 'bedroll' | 'door';

export interface StructureState {
  id: string;
  type: StructureType;
  x: number;
  y: number;
  /**
   * Seconds until this burns out, or null if it never does. Sent so the
   * client can gutter a campfire's light as its last seconds run down (see
   * CAMPFIRE_BURNOUT_FADE) — the countdown itself stays server-authoritative,
   * the client only decides how to draw it.
   */
  life: number | null;
  /** Treasure chests only: true while looted and waiting to refill — drawn with the lid open. */
  opened?: boolean;
  /** Set for about a second after it's placed — the client plays its "pop" into place. */
  fresh?: true;
  /**
   * Walls only: whole seconds since it was placed. Walls stand until their
   * owner dies, so the client weathers them with age — cracks, then moss
   * (see Renderer's WALL_WEAR_* constants). Purely cosmetic.
   */
  age?: number;
  /** Barriers only (see BARRIER_MAX_HP): health left, and what it started with. */
  hp?: number;
  maxHp?: number;
  /** Doors only: true while its owner stands close enough for it to swing open. */
  open?: true;
  /** Doors only: who built it, so the client can say "Rowan's door". */
  ownerName?: string;
}

// ── Spiders ───────────────────────────────────────────────────────────────────
// A night-only hostile mob: spawns after dark, chases the nearest player, and
// vanishes at dawn (see SPIDER_* constants). Purely server-driven, like
// resources — no client-side simulation.
export interface SpiderState {
  id: string;
  x: number;
  y: number;
  angle: number;
  hp: number;
  maxHp: number;
  /** Bites landed so far — bumps by one per bite, so the client plays an attack lunge whenever it changes. Optional so older senders can leave it out. */
  attackSeq?: number;
  /** The attack it's winding up, if any, so the client can warn of it. */
  windup?: MobWindup;
  /** Seconds since this spider spawned — lets the client play its emerge-from-the-ground anim only for genuinely new spiders, not ones that merely scroll into view. */
  age?: number;
}

// ── Foxes ─────────────────────────────────────────────────────────────────────
// The dark forest's resident predator. Unlike spiders (night-only, map-wide)
// foxes are tied to the biome instead of the clock — they spawn inside the
// dark forest and hunt around it through both day and night. Same
// server-driven, no-client-simulation deal as spiders.
export interface FoxState {
  id: string;
  x: number;
  y: number;
  angle: number;
  hp: number;
  maxHp: number;
  /** True while locked onto a player (see ServerFox.targetId). */
  aggro: boolean;
  /** True for the frozen tundra's white-coated arctic fox (see ARCTIC_FOX_FUR_DROP) — same AI, different coat and loot. */
  arctic?: true;
  /** Bites landed so far — bumps by one per bite, so the client plays an attack lunge whenever it changes. Optional so older senders can leave it out. */
  attackSeq?: number;
  /** The attack it's winding up, if any, so the client can warn of it. */
  windup?: MobWindup;
  /** Set once a player has tamed it with raw meat: it follows and fights for them (see Game.updatePet). */
  ownerId?: string;
  ownerName?: string;
  /** 0..1 progress toward being tamed while a player is still feeding it raw meat. */
  tame?: number;
}

// ── Bosses ───────────────────────────────────────────────────────────────────
// One rare boss per wild biome (see BOSS_DEFS in constants.ts). Every attack
// winds up first, shown on the ground, so a player who reads it can step out.
export type BossKind = 'frost_wolf' | 'giant_scarab' | 'spider_queen';

/** The attack a boss is winding up. */
export type BossMove = 'slam' | 'charge' | 'burrow' | 'summon';

export interface BossWindup {
  move: BossMove;
  /** 0..1 through the wind-up — the attack lands at 1. */
  progress: number;
  /** Where it lands (slam/burrow/summon: a circle there; charge: the lane starts at the boss). */
  x: number;
  y: number;
  radius: number;
  /** Charge only: the lane's direction and length. */
  angle?: number;
  length?: number;
}

export interface BossState {
  id: string;
  kind: BossKind;
  x: number;
  y: number;
  angle: number;
  hp: number;
  maxHp: number;
  /** True while chasing someone. */
  aggro: boolean;
  /** Bumps once per landed attack, so the client can play a hit. */
  attackSeq: number;
  windup?: BossWindup;
  /** Giant scarab only: underground and untouchable until it erupts. */
  burrowed?: true;
  /** Frost wolf only: mid-charge. */
  charging?: true;
}

// ── Beetles ───────────────────────────────────────────────────────────────────
// The desert's resident predator — tied to the biome the same way a fox is
// tied to the dark forest (see FoxState's own doc comment), just confined to
// the map's east quarter instead of its top third. Same server-driven,
// no-client-simulation deal as spiders and foxes.
export interface BeetleState {
  id: string;
  x: number;
  y: number;
  angle: number;
  hp: number;
  maxHp: number;
  /** Bites landed so far — bumps by one per bite, so the client plays an attack lunge whenever it changes. Optional so older senders can leave it out. */
  attackSeq?: number;
  /** The attack it's winding up, if any, so the client can warn of it. */
  windup?: MobWindup;
}

// ── Fishing ───────────────────────────────────────────────────────────────────
// A player's active cast, if any — the bobber's world position plus whether
// something is biting right now — the moment to reel in (see Game.handleReel).
export interface FishingState {
  x: number;
  y: number;
  bite: boolean;
}

// ── Dropped items ─────────────────────────────────────────────────────────────
// A stack a player dragged out of their hotbar onto the ground. Anyone who
// walks over it picks it up if their hotbar has room (see Game.ts's
// updateDroppedItems), and it despawns after DROPPED_ITEM_LIFETIME seconds.
export interface DroppedItemState {
  id: string;
  type: string;
  count: number;
  x: number;
  y: number;
  /** Seconds until it despawns — the client blinks it over the last few. */
  life: number;
  /** Seconds since it was dropped — the client plays its landing bounce off this. */
  age: number;
}

// ── Player ────────────────────────────────────────────────────────────────────
export interface PlayerState {
  id: string;
  name: string;
  x: number;
  y: number;
  angle: number; // direction player is facing (radians)
  health: number; // 0-maxHealth
  maxHealth: number; // Usually MAX_HEALTH (100) — bots run higher, see BOT_MAX_HEALTH_MULTIPLIER
  hunger: number; // 0-100
  temperature: number; // 0-100
  thirst: number; // 0-100
  air: number; // 0-MAX_AIR seconds of breath left; only drains while wading in water
  score: number;
  harvestCooldown: number; // Seconds until the next harvest swing is allowed; used client-side to animate the swing
  craftingId: string | null; // Recipe currently being crafted, if any
  craftingProgress: number; // 0..1 through the current craft
  fishing: FishingState | null; // Active cast, if any
  // Item this player has out, so everyone can see the axe/sword/pickaxe in
  // their hands — not just the player holding it. Already filtered against
  // their inventory server-side, so it reflects something they genuinely own
  // rather than the raw claim from PlayerInput.
  held: string | null;
  // Armor worn, if any — a separate slot from `held` above, so a player can
  // swing a sword while wearing a suit at the same time. Set via
  // EquipRequest and, like `held`, already filtered against inventory
  // server-side (see Game.armorOf).
  armor: string | null;
  // Torch worn in the off hand, if any — a third, independent slot from
  // `held`/`armor` above, so a player can light their way while swinging a
  // tool and wearing armor at the same time. Set via EquipRequest and, like
  // `armor`, already filtered against inventory server-side (see Game.torchOf).
  torch: string | null;
  // Backpack worn on the back, if any — a fourth independent slot alongside
  // `held`/`armor`/`torch`, worn the same toggled way as armor (see
  // EquipRequest and Game.backpackOf) rather than simply owned: raising the
  // hotbar's capacity (see HOTBAR_BACKPACK_SLOTS) requires it actually be on.
  backpack: string | null;
  // Fur coat worn, if any — a fifth independent worn slot (see
  // FUR_COAT_COLD_REDUCTION and Game.coatOf). Optional so older senders can
  // leave it out.
  coat?: string | null;
  // Seconds of ice-pack cooling left (see CONSUMABLE_COOLING_SECONDS), or
  // left out when not cooled.
  cooling?: number;
  // Seconds left of a carrot cake's burst of speed / a pumpkin soup's warmth
  // (see CONSUMABLE_SPEED_SECONDS and CONSUMABLE_WARM_SECONDS), or left out.
  speedy?: number;
  warmed?: number;
  /** True while slowed by a spider's web. */
  webbed?: true;
  // What this player last said, or null. Lives on the snapshot rather than
  // being tracked client-side off the chat event so that a player who walks
  // into view mid-message still shows their bubble, and so the server owns
  // when it expires (see CHAT_BUBBLE_SECONDS).
  chat: string | null;
  // Chosen hair/skin/hat (see shared/appearance.ts). Optional so bots and
  // older code paths can leave it out — the renderer treats a missing look
  // as DEFAULT_LOOK.
  look?: import('./appearance').PlayerLook;
  // True while afloat on a raft (holding one in water) — see Game.isBoating.
  boat?: true;
  isMe?: boolean; // Set client-side
}

// ── Network messages ──────────────────────────────────────────────────────────

/** Sent client → server every tick */
export interface PlayerInput {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  angle: number; // mouse angle relative to player
  harvest: boolean; // one-shot pulse (E key / click)
  // Hotbar item the player currently has out. The server re-checks that the
  // player actually owns it before granting any tool bonus — this field is
  // a client claim, not proof of possession.
  held: string | null;
}

/** Sent client → server to begin crafting a recipe */
export interface CraftRequest {
  recipeId: string;
}

/** Sent client → server to place a crafted structure at a world position */
export interface PlaceRequest {
  itemId: string;
  x: number;
  y: number;
}

/** Sent client → server to cast a fishing line at a world position */
export interface CastRequest {
  x: number;
  y: number;
}

/** Sent client → server to till a patch of ground at a world position — must be holding a hoe. */
export interface TillRequest {
  x: number;
  y: number;
}

/**
 * Sent client → server to plant a seed into a farm plot at a world position.
 * `itemId` names the seed explicitly (same shape as PlaceRequest) rather
 * than relying on the server's cached input.held.
 */
export interface PlantRequest {
  itemId: string;
  x: number;
  y: number;
}

/** Sent client → server to execute a trading-post offer (see TradeOffer) — instant, no position or held item involved. */
export interface TradeRequest {
  offerId: string;
  /** How many batches of the offer to execute at once — see the trading post's quantity stepper (HUD.tradeQty). */
  quantity: number;
}

/**
 * Sent client → server to eat a food item straight from the hotbar. Unlike
 * PlaceRequest/CastRequest, this isn't derived from PlayerInput.held — food
 * is never held at all (eating it doesn't equip it), so the item has to be
 * named explicitly. The server re-verifies ownership regardless.
 */
export interface EatRequest {
  itemId: string;
}

/**
 * Sent client → server to put on (or take off) a suit of armor. Toggles:
 * sending the id of whatever's already worn takes it off again. Unlike
 * PlayerInput.held, armor isn't re-sent every tick — it's a deliberate
 * equip action, so the server holds onto the choice (see ServerPlayer.armor)
 * until told otherwise.
 */
export interface EquipRequest {
  itemId: string;
}

/**
 * Sent client → server to drop items from the hotbar onto the ground, by
 * dragging a slot out of the hotbar. (x, y) is where the cursor let go, in
 * world units — the server clamps it to within DROP_MAX_DISTANCE of the
 * player (and at least DROP_MIN_DISTANCE away, so it isn't scooped straight
 * back up).
 */
export interface DropRequest {
  itemId: string;
  count: number;
  x: number;
  y: number;
}

/** Sent client → server when a player sends a chat message */
export interface ChatRequest {
  text: string;
}

/**
 * Sent server → every client when anyone chats — this is what fills the chat
 * log on the side of the screen. The bubble over the sender's head comes from
 * PlayerState.chat instead, since that has to expire on its own.
 */
export interface ChatMessage {
  id: string; // Sender's player id, so a client can spot its own messages
  name: string;
  text: string;
}

/** Authoritative snapshot sent server → client every tick */
export interface GameState {
  tick: number;
  dayTime: number; // 0 = noon, 0.5 = midnight, wraps 0..1
  isDay: boolean;
  players: PlayerState[];
  resources: ResourceState[]; // Only nearby resources are included
  structures: StructureState[]; // Only nearby structures are included
  spiders: SpiderState[]; // Only nearby spiders are included
  foxes: FoxState[]; // Only nearby foxes are included
  beetles: BeetleState[]; // Only nearby beetles are included
  prey: PreyState[]; // Only nearby rabbits and deer are included
  webs: WebState[]; // Only nearby spider webs in flight are included
  // Every living boss, wherever it is — there are at most three, and the
  // map and minimap mark them.
  bosses: BossState[];
  farmPlots: FarmPlotState[]; // Only nearby farm plots are included
  droppedItems: DroppedItemState[]; // Only nearby dropped items are included
  /**
   * True when this socket is watching another player via "/spectate <name>"
   * instead of playing their own. When set, `isMe` in `players` marks the
   * spectated player rather than this socket's own entity — everything
   * anchored on isMe (camera, stat bars, hotbar, reach grid) follows them
   * for free. See Game.ts's broadcast and handleSlashCommand.
   */
  spectating?: boolean;
  /**
   * True when this socket has toggled "/camera" on: structures/spiders/foxes
   * above are sent for the whole map instead of just VIEW_DISTANCE around
   * the player (`resources` itself stays nearby-only always — see
   * `cameraResources` below), so the client's full-map view (see
   * Camera.frameMap) has something to draw beyond whatever's already in
   * earshot.
   */
  cameraMode?: boolean;
  /**
   * The full map's resources, for the /camera overview inset specifically —
   * kept out of `resources` above so the normal view's own render doesn't
   * inherit 1000+ off-screen resources just because the overview is also on
   * (see Game.ts's broadcast). Only ever present on the tick it's actually
   * refreshed (every CAMERA_RESOURCE_REFRESH_TICKS, not every tick — 1000+
   * resources is too much to reserialize and resend at the full rate); the
   * client caches whatever it last received and keeps drawing that in
   * between (see main.ts's cachedCameraResources).
   */
  cameraResources?: ResourceState[];
  /**
   * Set while someone's "/rain" is in effect: true forces rain, false holds
   * it off. Absent means the natural, tick-driven weather (see
   * naturalRainAt) — the client only ever needs this to override it.
   */
  rainOverride?: boolean;
}

/**
 * Sent server → client, on a loop, to any socket that hasn't joined yet —
 * the live world behind the main menu, so a first-time visitor sees the game
 * being played before they've entered a name. Everything is filtered the
 * same way a real player's GameState is (see Game.ts's buildPreviewState),
 * just anchored on a featured bot instead of a specific viewer. `focus` is
 * that bot's id — a stand-in for the `isMe` flag a real GameState uses,
 * since nothing here is genuinely "you" and marking one player isMe would
 * also switch on player-only UI (the reach grid, placement ghosts) that a
 * menu backdrop shouldn't show.
 *
 * Deliberately an id into `players` rather than a raw {x, y}: the client
 * interpolates entries in `players` between ticks for smooth motion (see
 * StateManager), but a bare coordinate pair sent alongside it would still
 * jump once per tick — exactly the mismatch that made the camera look
 * jittery relative to the smoothly-moving bot before this was an id.
 */
export interface PreviewState extends GameState {
  focus: string;
  lakes: LakeState[];
  islands: IslandState[];
}

/** Sent once when client successfully joins */
export interface JoinedPayload {
  id: string;
  mapSize: number;
  lakes: LakeState[];
  islands: IslandState[];
}

/** Sent when a harvest action yields drops */
export interface HarvestPayload {
  drops: { type: string; count: number }[];
  inventory: Record<string, number>;
}

/**
 * Sent whenever the inventory changes outside of harvesting (crafting
 * consuming ingredients, a finished craft arriving, placing a structure).
 * `message` is an optional toast for the client to surface.
 */
export interface InventoryPayload {
  inventory: Record<string, number>;
  message?: string;
}

/** Sent client → server to open (or loot, for a treasure chest) the chest with this id. */
export interface ChestOpenRequest {
  structureId: string;
}

/**
 * Sent client → server to move items between the open storage chest and the
 * player's inventory. `toChest` true deposits from the inventory; false
 * withdraws from the chest.
 */
export interface ChestMoveRequest {
  structureId: string;
  itemId: string;
  count: number;
  toChest: boolean;
}

/** Sent client → server to put wood on the campfire with this id (see Game.handleFuel). */
export interface FuelRequest {
  structureId: string;
}

/** Sent server → client with a storage chest's contents — on open, and again whenever they change while it's open. */
export interface ChestPayload {
  structureId: string;
  items: Record<string, number>;
  /** How many distinct item types it can hold (see CHEST_SLOTS). */
  capacity: number;
}

/** Sent server → client when the player dies — what the death screen shows. */
export interface DiedPayload {
  /** What did it, e.g. "a spider", "Copper", "the cold". */
  cause: string;
  /** Score at the moment of death (it resets on respawn). */
  score: number;
  /** Seconds survived since the last spawn. */
  survived: number;
}

/** One row of the weekly leaderboard: a player's best single-life score this week. */
export interface LeaderboardEntry {
  name: string;
  score: number;
}

/** GET /api/leaderboard — the homepage's weekly score board. */
export interface LeaderboardPayload {
  /** Epoch ms of the Monday 00:00 UTC this week started. */
  weekStart: number;
  /** Epoch ms of the next reset. */
  resetsAt: number;
  /** Best first, at most 10. */
  entries: LeaderboardEntry[];
}

/** Leaderboard entry */
export interface LeaderEntry {
  name: string;
  score: number;
}
