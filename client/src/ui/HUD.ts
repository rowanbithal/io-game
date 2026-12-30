import {
  PlayerState,
  GameState,
  MAP_SIZE,
  MAX_HUNGER,
  MAX_THIRST,
  MAX_AIR,
  RECIPES,
  RECIPES_BY_ID,
  Recipe,
  canAfford,
  CRAFTING_BENCH_ID,
  WALL_ID,
  BENCH_USE_RADIUS,
  CAMPFIRE_WARMTH_RADIUS,
  WOODEN_AXE_ID,
  WOODEN_PICKAXE_ID,
  WOODEN_SWORD_ID,
  STONE_AXE_ID,
  STONE_PICKAXE_ID,
  STONE_SWORD_ID,
  GOLD_AXE_ID,
  GOLD_PICKAXE_ID,
  GOLD_SWORD_ID,
  WOODEN_ARMOR_ID,
  STONE_ARMOR_ID,
  GOLD_ARMOR_ID,
  TORCH_ID,
  FISHING_ROD_ID,
  STURDY_ROD_ID,
  GOLD_ROD_ID,
  DIAMOND_ROD_ID,
  FISH_SPECIES_BY_ID,
  FISH_SPECIES,
  FOOD_ITEMS,
  RAW_MEAT_ID,
  COOKED_MEAT_ID,
  LEATHER_ID,
  BACKPACK_ID,
  WOODEN_HOE_ID,
  WATERING_CAN_ID,
  BERRY_SEED_ID,
  WHEAT_SEED_ID,
  BREAD_ID,
  TRADE_OFFERS,
  TradeOffer,
  canAffordTrade,
  tradeGiveCount,
  ANY_FISH,
  MAX_TRADE_QUANTITY,
  LakeState,
  IslandState,
  DARK_FOREST_TRANSITION,
  darkForestBandAt,
  SEA_SAND_WIDTH,
  seaCoastAt,
  isInDesert,
  forestBorderIsReplaced,
  isInTundra,
  hashCell,
  lakeHarmonics,
  lobeRadius,
  LakeHarmonic,
  DIAMOND_AXE_ID,
  DIAMOND_PICKAXE_ID,
  DIAMOND_SWORD_ID,
  DIAMOND_ARMOR_ID,
  CHEST_ID,
  CHEST_USE_RADIUS,
  CAMPFIRE_FUEL_RADIUS,
  CAMPFIRE_FUEL_WOOD,
  CAMPFIRE_MAX_LIFE,
  CAMPFIRE_SECONDS_PER_WOOD,
  stormAt,
  stormKindAt,
  isStormSheltered,
  ChestPayload,
  StructureState,
  TICK_RATE,
  naturalRainAt,
  RAINING_THRESHOLD,
  RAIN_MAX_TEMPERATURE,
  ICE_ID,
  ICE_PACK_ID,
  FUR_ID,
  FUR_COAT_ID,
  WATER_FLASK_ID,
  MUSHROOM_STEW_ID,
  CARROT_SEED_ID,
  PUMPKIN_SEED_ID,
  CARROT_CAKE_ID,
  PUMPKIN_SOUP_ID,
  BANDAGE_ID,
  BEDROLL_ID,
  MARKET_PRICES,
  MARKET_TICK_SECONDS,
  MARKET_HISTORY_POINTS,
  MarketHistoryPayload,
  MarketPricesPayload,
  marketSale,
} from '@io-game/shared';
import {
  drawCampfireSprite,
  CAMPFIRE_SPRITE_HALF_BLOCKS,
  drawCraftingBenchSprite,
  BENCH_SPRITE_HALF_BLOCKS,
  drawWallSprite,
  WALL_SPRITE_HALF_BLOCKS,
  drawChestSprite,
  CHEST_SPRITE_HALF_BLOCKS,
  drawToolIcon,
  toolIconHalfBlocks,
  drawArmorIcon,
  ARMOR_ICON_HALF_BLOCKS,
  drawTorchIcon,
  TORCH_ICON_HALF_BLOCKS,
  drawWoodIcon,
  WOOD_ICON_HALF_BLOCKS,
  drawStoneIcon,
  STONE_ICON_HALF_BLOCKS,
  drawGoldIcon,
  GOLD_ICON_HALF_BLOCKS,
  drawDiamondIcon,
  DIAMOND_ICON_HALF_BLOCKS,
  drawWheatIcon,
  WHEAT_ICON_HALF_BLOCKS,
  drawStringIcon,
  STRING_ICON_HALF_BLOCKS,
  drawMeatIcon,
  drawCookedMeatIcon,
  MEAT_ICON_HALF_BLOCKS,
  drawLeatherIcon,
  LEATHER_ICON_HALF_BLOCKS,
  drawBreadIcon,
  BREAD_ICON_HALF_BLOCKS,
  drawBerrySeedIcon,
  drawWheatSeedIcon,
  SEED_ICON_HALF_BLOCKS,
  drawBackpackIcon,
  drawFishIcon,
  FISH_ICON_HALF_BLOCKS,
  drawBerryIcon,
  drawMushroomIcon,
  MAP_COLORS,
  drawFoxPortrait,
  FOX_PORTRAIT_HALF_BLOCKS,
  drawSpiderPortrait,
  SPIDER_PORTRAIT_HALF_BLOCKS,
  drawBeetlePortrait,
  drawPreyPortrait,
  BEETLE_PORTRAIT_HALF_BLOCKS,
  drawFireflyShape,
  FIREFLY_PORTRAIT_HALF_BLOCKS,
  drawIceIcon,
  drawCactusIcon,
  CACTUS_ICON_HALF_BLOCKS,
  drawIcePackIcon,
  ICE_PACK_ICON_HALF_BLOCKS,
  ICE_ICON_HALF_BLOCKS,
  drawFurIcon,
  FUR_ICON_HALF_BLOCKS,
  drawFurCoatIcon,
  FUR_COAT_ICON_HALF_BLOCKS,
  drawWaterFlaskIcon,
  FLASK_ICON_HALF_BLOCKS,
  drawStewIcon,
  drawCarrotIcon,
  CARROT_ICON_HALF_BLOCKS,
  drawPumpkinIcon,
  PUMPKIN_ICON_HALF_BLOCKS,
  drawCarrotCakeIcon,
  CARROT_CAKE_ICON_HALF_BLOCKS,
  drawPumpkinSoupIcon,
  drawCarrotSeedIcon,
  drawPumpkinSeedIcon,
  STEW_ICON_HALF_BLOCKS,
  drawBandageIcon,
  BANDAGE_ICON_HALF_BLOCKS,
  drawBedrollSprite,
  BEDROLL_SPRITE_HALF_BLOCKS,
  drawDoorSprite,
  DOOR_SPRITE_HALF_BLOCKS,
  drawRaftSprite,
  RAFT_SPRITE_HALF_BLOCKS,
  drawTrophyIcon,
  TROPHY_ICON_HALF_BLOCKS,
} from '../Renderer';
import { sizeCanvas, viewScale } from '../viewScale';
import {
  WOOD,
  woodTile,
  woodPanel,
  pixelRoundRect,
  drawCarvedBook,
  drawCarvedCog,
  drawCarvedPaw,
  drawCarvedQuestion,
  drawCarvedStand,
  LEATHER,
  drawLeatherCover,
  drawPageSheet,
  drawLeatherTab,
} from './wood';
import { ANIMALS } from './animals';
import { recommendRecipes } from './recommend';
import { GUIDE_PAGES, GuideSection } from './guide';
import { Hints, TOUCH } from './hints';
import { drawMapLabels } from './mapLabels';
import { SettingsMenu } from './SettingsMenu';
import { settings } from '../settings';
import { RECIPE_BOOK_CATEGORIES, itemDisplayName, noteFor, describeItem } from './recipeBook';

/** Armor items — worn via a toggle (see EquipRequest) rather than held like a tool. */
const ARMOR_ITEM_IDS = new Set([WOODEN_ARMOR_ID, STONE_ARMOR_ID, GOLD_ARMOR_ID, DIAMOND_ARMOR_ID, 'titan_armor']);

/** The torch — same worn-via-toggle shape as armor, just a separate equip slot (see PlayerState.torch). */
const TORCH_ITEM_IDS = new Set([TORCH_ID]);

/** The backpack — same worn-via-toggle shape as armor/the torch, a separate equip slot (see PlayerState.backpack). */
const BACKPACK_ITEM_IDS = new Set([BACKPACK_ID]);

/** The fur coat — another worn-via-toggle equip slot (see PlayerState.coat). */
const COAT_ITEM_IDS = new Set([FUR_COAT_ID]);

/** Every item that's worn/toggled rather than held — armor, the torch, the backpack and the coat alike (see selectSlot and friends below). */
const EQUIP_ITEM_IDS = new Set([...ARMOR_ITEM_IDS, ...TORCH_ITEM_IDS, ...BACKPACK_ITEM_IDS, ...COAT_ITEM_IDS]);

/** What clicking/selecting a hotbar slot should do, when it isn't a plain tool selection. */
interface HotbarSlotAction {
  action: 'eat' | 'equip';
  itemId: string;
}

/** What letting go of a hotbar drag should do: a plain click's action, or a drop onto the ground. */
type HotbarDragResult = HotbarSlotAction | { action: 'drop'; itemId: string } | { action: 'price'; itemId: string };

// How far (screen px) the pointer has to travel from where a hotbar press
// started before it counts as a drag rather than a click — so a click on food
// still eats it, and a click on a tool doesn't flash a carried icon.
const DRAG_START_PX = 6;
// Padding around the hotbar that still counts as "over the hotbar" when a
// drag is let go — releasing in the gaps between slots shouldn't drop.
const HOTBAR_DROP_MARGIN = 14;

interface Notification {
  text: string;
  color: string;
  born: number;
  ttl: number; // ms
  // Set on pickup popups (see notifyPickups) so a second pickup of the
  // same item while this one is still on screen adds to its count instead
  // of stacking another "+1 Wood" line under it.
  item?: string;
  count?: number;
}

/** The trading post's spreads, in tab order — see HUD.tradeSpread. */
type TradeSpread = 0 | 1 | 2;

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface ChatEntry {
  name: string;
  text: string;
  isMe: boolean;
  born: number;
}

// Global chat log, down the right-hand side under the leaderboard. Messages
// stay listed for CHAT_ENTRY_TTL and then fade out, so the log clears itself
// during a quiet stretch instead of sitting there permanently.
const CHAT_LOG_W = 260;
const CHAT_LOG_MAX = 8;
const CHAT_ENTRY_TTL = 25000; // ms
const CHAT_FADE = 2500; // ms of fade at the end of the TTL
const CHAT_LINE_H = 14;
// Clears the leaderboard panel above it (12 top margin + 30 header + 10 rows).
const CHAT_LOG_TOP = 274;

// Minimap. One terrain cell per MINIMAP_CELL screen pixels — chunky on
// purpose, so the map reads as pixel art like the world it depicts.
const MINIMAP_SIZE = 144;
const MINIMAP_CELL = 2;
// How far below the tree line the grass is still visibly in the forest's
// shadow, matching the renderer's own long approach ramp (FOREST_GRASS_REACH).
const FOREST_SHADE_REACH = 340;

/**
 * Ground colour at a world position, for one minimap cell. Mirrors how the
 * world itself is laid out (see the renderer's forest floor and lake shores):
 * lakes sit on top of everything, the dark forest's dirt floor takes over
 * above its wandering border, the grass darkens on the approach to it, and
 * plains grass varies between a few tones. `noise` is the cell's stable 0..1
 * hash — it picks the tone and dithers every boundary, which is what keeps
 * the seams speckled instead of drawn with a ruler.
 */
function terrainColor(
  wx: number,
  wy: number,
  noise: number,
  lakes: { lake: LakeState; harmonics: LakeHarmonic[] }[],
  islands: { island: IslandState; harmonics: LakeHarmonic[] }[],
): string {
  for (const { lake, harmonics } of lakes) {
    const dx = wx - lake.x;
    const dy = wy - lake.y;
    const d = Math.hypot(dx, dy);
    // Cheap reject before the trig: nothing this far out can be lake.
    if (d > lake.radius * 1.6 + lake.shoreWidth * 1.5) continue;

    const coast = lobeRadius(Math.atan2(dy, dx), lake.radius, harmonics);
    if (d <= coast) {
      // Deep water in the middle, shallows at the coastline.
      const depth = d / coast;
      // The tundra's lake is frozen over (see World.ts's isFrozenLake).
      if (isInTundra(lake.x, lake.y)) return pick(MAP_COLORS.frozenLake, depth < 0.5 ? 1 : 2);
      return pick(MAP_COLORS.water, depth < 0.5 ? 0 : depth < 0.85 ? 1 : 2);
    }
    // Sand ring, dithering out into the grass over its last stretch — mud
    // instead, for the desert's one oasis (see Renderer.ts's drawLakes,
    // which tells it apart from an ordinary lake the same way: purely by
    // position).
    const shoreTones = isInDesert(lake.x, lake.y) ? MAP_COLORS.mud : isInTundra(lake.x, lake.y) ? MAP_COLORS.snow : MAP_COLORS.sand;
    const fromWater = d - coast;
    if (fromWater <= lake.shoreWidth) return pick(shoreTones, noise < 0.5 ? 1 : 2);
    if (fromWater <= lake.shoreWidth * 1.5 && noise < 0.45) return pick(shoreTones, 0);
  }

  // A sea island — same lobe-coastline treatment as a lake's above, just
  // inverted (grass in the middle, sand at the edge, sea beyond) — checked
  // before the sea's own coast/sand-ring logic below since an island's
  // whole footprint would otherwise just read as open water.
  for (const { island, harmonics } of islands) {
    const dx = wx - island.x;
    const dy = wy - island.y;
    const d = Math.hypot(dx, dy);
    if (d > island.radius * 1.6 + island.shoreWidth * 1.5) continue;

    const land = lobeRadius(Math.atan2(dy, dx), island.radius, harmonics);
    if (d <= land) return pick(MAP_COLORS.grass, noise < 0.45 ? 0 : noise < 0.85 ? 1 : 2);

    const fromLand = d - land;
    if (fromLand <= island.shoreWidth) return pick(MAP_COLORS.sand, noise < 0.5 ? 1 : 2);
    if (fromLand <= island.shoreWidth * 1.5 && noise < 0.45) return pick(MAP_COLORS.sand, 0);
  }

  // The sea, across the bottom of the map — same coast/sand-ring treatment
  // as a lake's above, just following seaCoastAt's wandering band instead of
  // a circular blob.
  const coast = seaCoastAt(wx);
  if (wy >= coast) {
    const depth = wy - coast;
    return pick(MAP_COLORS.water, depth < 90 ? 2 : depth < 200 ? 1 : 0);
  }
  const fromCoast = coast - wy;
  if (fromCoast <= SEA_SAND_WIDTH) return pick(MAP_COLORS.sand, noise < 0.5 ? 1 : 2);
  if (fromCoast <= SEA_SAND_WIDTH * 1.2 && noise < 0.45) return pick(MAP_COLORS.sand, 0);

  // The desert — the dark forest's own top-right corner (see isInDesert,
  // which checks both of its borders at once) — takes over from the forest
  // there, so this has to preempt the forest/grass logic below rather than
  // fall through to it.
  if (isInDesert(wx, wy)) {
    return pick(MAP_COLORS.desertSand, noise < 0.35 ? 0 : noise < 0.75 ? 2 : 1);
  }
  // The frozen tundra — the forest's top-left corner, same deal as the desert.
  if (isInTundra(wx, wy)) {
    return pick(MAP_COLORS.snow, noise < 0.3 ? 0 : noise < 0.75 ? 1 : 2);
  }

  const band = darkForestBandAt(wx);
  if (wy < band) return pick(MAP_COLORS.forest, noise < 0.4 ? 0 : noise < 0.8 ? 1 : 2);

  // The seam: dirt speckled into grass just below the border, thinning out
  // with distance from it — but only where there's real dark forest north of
  // here to be the seam of. Along the desert's own stretch of this same
  // band(wx) line, there isn't (see forestBorderIsDesert) — that "band" is
  // the desert's south border instead, and it draws its own transition (see
  // isInDesert above), so bleeding a dirt seam south of it too would show
  // dark forest ground the desert doesn't actually border there.
  const belowBand = wy - band;
  if (!forestBorderIsReplaced(wx)) {
    if (belowBand < DARK_FOREST_TRANSITION && noise > belowBand / DARK_FOREST_TRANSITION) {
      return pick(MAP_COLORS.forest, 1);
    }
    // Grass in the forest's shadow, thinning out over a much longer approach.
    if (belowBand < FOREST_SHADE_REACH && noise > belowBand / FOREST_SHADE_REACH) {
      return pick(MAP_COLORS.grassShade, noise < 0.6 ? 0 : 1);
    }
  }

  return pick(MAP_COLORS.grass, noise < 0.45 ? 0 : noise < 0.85 ? 1 : 2);
}

function pick(tones: readonly string[], index: number): string {
  return tones[Math.min(index, tones.length - 1)];
}

/**
 * Greedy word wrap to `maxW`, measured in the context's current font. A word
 * too long to fit on a line of its own is broken mid-word rather than left to
 * run off the panel — nothing stops someone typing 80 characters without a
 * space in them.
 */
function wrapText(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const lines: string[] = [];
  let line = '';

  const pushBroken = (word: string): void => {
    let chunk = '';
    for (const ch of word) {
      if (chunk && ctx.measureText(chunk + ch).width > maxW) {
        lines.push(chunk);
        chunk = ch;
      } else {
        chunk += ch;
      }
    }
    line = chunk;
  };

  for (const word of text.split(' ')) {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxW) {
      line = candidate;
      continue;
    }
    if (line) lines.push(line);
    if (ctx.measureText(word).width > maxW) pushBroken(word);
    else line = word;
  }

  if (line) lines.push(line);
  return lines;
}

// Corner crafting panel, bottom-left. CRAFT_PANEL_BOTTOM clears the hotbar,
// which reaches under the panel once enough slots are filled.
const CRAFT_PANEL_X = 12;
const CRAFT_PANEL_W = 188;
const CRAFT_PANEL_BOTTOM = 84;
// Highest the stack of rows is allowed to reach — leaves room for the header
// and clears the minimap in the top-left corner (12 margin + MINIMAP_SIZE)
// plus its "Map [M]" caption underneath.
const CRAFT_PANEL_TOP = 206;
const CRAFT_ROW_H = 38;
const CRAFT_ROW_GAP = 4;
// The dropdown button under the rows, and how many crafts show while it's shut.
const CRAFT_TOGGLE_H = 24;
const CRAFT_RECOMMENDED = 4;

// The carved book tile, top-right of the screen. LEADERBOARD_W mirrors
// drawLeaderboard's own panel width — the tile sits just left of it.
const LEADERBOARD_W = 180;
const LEADERBOARD_HEAD = 30;
const LEADERBOARD_LINE_H = 22;
const LEADERBOARD_ROWS = 10;
const BOOK_TILE = 42;
/** Space either side of a key's name inside its keycap (see drawKeyText). */
const KEYCAP_PAD = 4;

/** A count short enough for a ledger cell: 1234 stays, 12345 → "12.3k", 1234567 → "1.2m". */
function formatCount(n: number): string {
  if (n < 10000) return String(n);
  if (n < 1_000_000) return `${(n / 1000).toFixed(n < 100000 ? 1 : 0)}k`;
  return `${(n / 1_000_000).toFixed(1)}m`;
}

/** A market price or takings, with cents only where they matter. */
function formatPrice(n: number): string {
  return n < 10 ? n.toFixed(2) : n < 100 ? n.toFixed(1) : Math.round(n).toLocaleString('en-US');
}

/** Moves under half a percent count as steady. */
function trendArrow(trend: number): string {
  return trend > 0.005 ? '▲' : trend < -0.005 ? '▼' : '';
}

function trendInk(trend: number): string {
  return trend > 0.005 ? LEATHER.good : trend < -0.005 ? LEATHER.bad : LEATHER.inkDim;
}

function rectHas(r: Rect, x: number, y: number): boolean {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export class HUD {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  // The trading post's quantity field — see the constructor for setup.
  private readonly qtyInput: HTMLInputElement;
  private inventory: Record<string, number> = {};
  private notifications: Notification[] = [];

  // Hotbar: slots are assigned in the order item types are first collected,
  // and dropped as soon as their count hits 0 — so a used-up campfire or
  // depleted stack doesn't linger as a dead "0" slot. That does mean slots
  // (and what a number key selects) can shift when something empties out.
  private hotbarOrder: string[] = [];
  private selectedIndex = 0;
  // Index currently being drag-reordered, or null when not dragging.
  private draggingIndex: number | null = null;
  // Where the current hotbar press started, and whether it has moved far
  // enough to be a drag (see DRAG_START_PX) rather than a click.
  private dragStartX = 0;
  private dragStartY = 0;
  private dragMoved = false;

  // Crafting panel state, refreshed from the local player each frame.
  private craftingId: string | null = null;
  private craftingProgress = 0;
  // Whether the local player is standing close enough to a bench to use
  // bench-gated recipes. Mirrors the server's own check — the server still
  // re-validates, this only drives what the panel offers.
  private nearBench = false;
  // Same idea for campfire-gated recipes (currently just cooked_meat) —
  // mirrors Game.isNearFire.
  private nearFire = false;

  // Whether the crafting panel's dropdown is open, listing everything
  // affordable instead of the recommended few, and how many rows down that
  // list is scrolled (fractional, so trackpads add up; see craftPanel).
  private craftListOpen = false;
  private craftScroll = 0;

  // Global chat log, newest last (see pushChat / drawChatLog).
  private chatLog: ChatEntry[] = [];

  // The world's lakes (sent once on join) and the terrain they're painted
  // into — see setLakes / buildTerrain. Null until the first frame after the
  // lakes land, then reused for the rest of the session.
  private lakes: LakeState[] = [];
  private islands: IslandState[] = [];
  private terrain: HTMLCanvasElement | null = null;

  // Whether the full recipe catalogue is open over the game, and which of
  // RECIPE_BOOK_CATEGORIES its current spread shows.
  private bookOpen = false;
  private recipeCategoryIndex = 0;
  // Which spread of the current category is showing, for a category with
  // more items than fit on one (see recipeBookLayout). Clamped there.
  private recipeSpread = 0;
  // Whether the animal compendium is open over the game, and which of
  // ANIMALS its current page shows.
  private bestiaryOpen = false;
  private bestiaryPage = 0;
  // Whether the trading post is open over the game — no pagination of its
  // own, every offer fits on its one fixed spread (see tradeLayout).
  private tradeOpen = false;
  // How many batches of an offer a click executes — the stepper's value
  // (see qtyInput/adjustTradeQty), applied uniformly to whichever row is
  // clicked rather than tracked per-row.
  private tradeQty = 1;
  /** Which spread of the trading post is open: 0 = crops (berries/wheat), 1 = fish, 2 = market (sell anything for score). */
  private tradeSpread: TradeSpread = 0;
  // The "How to play" book, and which of GUIDE_PAGES it's open at.
  private guideOpen = false;
  private guidePage = 0;
  /** Which hint is showing, and what the player has already learned — see hints.ts. */
  readonly hints = new Hints();
  private lastHintAt = 0;
  private hintsWereOn: boolean = settings.hints;
  // The settings menu's panel; its corner tile is drawn here (see drawSettingsTile).
  private readonly settingsMenu = new SettingsMenu();
  // Smoothed frame time and when the last frame was drawn, for the FPS counter.
  private frameMs = 0;
  private lastFrameAt = 0;
  // Last known cursor position, fed in each frame by the game loop — the HUD
  // draws hover states for its wooden buttons, which a click-only interface
  // can't tell it about.
  private pointerX = -1;
  private pointerY = -1;

  // Harvested items flying from where they were picked up into their
  // hotbar slot (see spawnPickups), and each slot's landing "pop".
  // The storage chest panel, while one is open (see openChest), and the
  // chest the player is close enough to use with C, if any (see render).
  private chest: ChestPayload | null = null;
  private nearUsable: StructureState | null = null;
  // The Market tab: live prices and their recent past, from the server, and
  // the item whose graph is showing.
  private marketNow: Record<string, number> = {};
  private marketHistory: Record<string, number[]> = {};
  private marketItem: string | null = null;
  // Out in the rain right now (and not by a fire) — the temperature bar
  // shows the cap it imposes (see RAIN_MAX_TEMPERATURE).
  private rainCapped = false;

  private pickups: { item: string; sx: number; sy: number; start: number; dur: number; arc: number }[] = [];
  private readonly slotPop = new Map<string, number>();

  // Per-bar animation state for drawStatBars, keyed by the bar's label — see
  // StatBarAnim. statBarsFor is whose stats those are (spectating can swap
  // `me` to someone else entirely, which should snap rather than animate),
  // and statBarsAt the last frame's time, for a frame-rate-independent dt.
  private readonly statBarAnim = new Map<string, StatBarAnim>();
  private statBarsFor = '';
  private statBarsAt = 0;
  // Last count each hotbar slot showed, and when it last changed — drives
  // the count text's little bump (see drawHotbar). Separate from slotPop,
  // which is the icon's landing bounce for flying pickups.
  private readonly countBump = new Map<string, { count: number; at: number }>();

  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.style.cssText =
      'position:fixed;top:0;left:0;pointer-events:none;z-index:20;';
    document.body.appendChild(this.canvas);
    this.ctx = this.canvas.getContext('2d')!;
    // Off by default; the berry/mushroom/purple-berry icons draw a real
    // sprite image (see drawItemIcon) that needs this to stay crisp at
    // hotbar-icon scale instead of blurring like a photo thumbnail.
    this.ctx.imageSmoothingEnabled = false;

    // The trading post's quantity field: a real <input> laid over the
    // canvas, same reasoning as ChatBox's composer — a caret and selection
    // that behave correctly for free, rather than reimplementing text entry
    // in canvas. Repositioned every frame the panel is open (see
    // drawTradePanel) to stay glued to the stepper's box; hidden otherwise.
    this.qtyInput = document.createElement('input');
    this.qtyInput.type = 'text';
    this.qtyInput.inputMode = 'numeric';
    this.qtyInput.maxLength = String(MAX_TRADE_QUANTITY).length;
    this.qtyInput.autocomplete = 'off';
    this.qtyInput.spellcheck = false;
    this.qtyInput.value = '1';
    this.qtyInput.style.cssText = [
      'position:fixed',
      'display:none',
      'z-index:25',
      'box-sizing:border-box',
      'text-align:center',
      'font:bold 13px "Courier New", monospace',
      'color:#3a2a16',
      'background:#f1e6c6',
      'border:2px solid #1c0f07',
      'border-radius:3px',
      'outline:none',
      'padding:0',
    ].join(';');
    document.body.appendChild(this.qtyInput);

    // Digits only, live — invalid characters are stripped as they're typed
    // rather than rejected key-by-key, so paste works too. An empty field
    // reads as 1 for gameplay purposes without forcing "1" back into the box
    // mid-edit; blur is what actually normalizes what's shown (see below).
    this.qtyInput.addEventListener('input', () => {
      const digits = this.qtyInput.value.replace(/[^0-9]/g, '');
      if (digits !== this.qtyInput.value) this.qtyInput.value = digits;
      const n = digits ? parseInt(digits, 10) : 0;
      this.tradeQty = Math.max(1, Math.min(MAX_TRADE_QUANTITY, n || 1));
    });
    this.qtyInput.addEventListener('blur', () => {
      this.qtyInput.value = String(this.tradeQty);
    });
    // Keys typed here shouldn't also reach the game's window-level listeners
    // (same reasoning as ChatBox) — Escape would otherwise close the panel
    // out from under a field that's still focused.
    this.qtyInput.addEventListener('keydown', (e) => e.stopPropagation());
  }

  resize(): void {
    sizeCanvas(this.canvas);
    // Resizing a canvas resets its 2D context state, smoothing included.
    this.ctx.imageSmoothingEnabled = false;
  }

  updateInventory(inv: Record<string, number>): void {
    this.inventory = inv;
    const selected = this.hotbarOrder[this.selectedIndex];

    for (const type of Object.keys(inv)) {
      if ((inv[type] ?? 0) > 0 && !this.hotbarOrder.includes(type)) this.hotbarOrder.push(type);
    }
    this.hotbarOrder = this.hotbarOrder.filter((type) => (inv[type] ?? 0) > 0);

    // Keep the same item selected if it's still around; otherwise fall back
    // to whatever slot now occupies roughly the same spot.
    const stillThere = selected ? this.hotbarOrder.indexOf(selected) : -1;
    this.selectedIndex = stillThere >= 0 ? stillThere : Math.min(this.selectedIndex, Math.max(0, this.hotbarOrder.length - 1));
  }

  /**
   * Selects a hotbar slot by index (0-based) — unless it holds food (eaten
   * immediately instead) or something worn (armor or a torch, worn/unworn
   * instead via a toggle — see EquipRequest), neither of which can be
   * "held" the way a tool/weapon is. Either way the current selection is
   * left untouched, and the action to take is returned instead of a plain
   * selection.
   */
  selectSlot(index: number): HotbarSlotAction | null {
    if (index < 0 || index >= this.hotbarOrder.length) return null;
    const item = this.hotbarOrder[index];
    if (FOOD_ITEMS.has(item)) return { action: 'eat', itemId: item };
    if (EQUIP_ITEM_IDS.has(item)) return { action: 'equip', itemId: item };
    this.selectedIndex = index;
    return null;
  }

  /** Cycles the selected slot by +1/-1, wrapping around — skips food/worn-equip slots, neither of which can be held (see selectSlot). */
  scrollSlot(direction: number): void {
    const n = this.hotbarOrder.length;
    if (n === 0) return;
    const step = Math.sign(direction);
    let next = this.selectedIndex;
    for (let i = 0; i < n; i++) {
      next = ((next + step) % n + n) % n;
      const item = this.hotbarOrder[next];
      if (!FOOD_ITEMS.has(item) && !EQUIP_ITEM_IDS.has(item)) {
        this.selectedIndex = next;
        return;
      }
    }
    // Every slot is food/worn-equip — nothing else to cycle to.
  }

  /**
   * Starts a press on a hotbar slot at screen (x, y). Moving past
   * DRAG_START_PX turns it into a drag: the item rides along under the
   * cursor, reorders the bar as it passes over other slots, and drops onto
   * the ground if let go away from the hotbar (see endHotbarDrag). A tool
   * slot is selected straight away; food and worn equipment (armor/torch)
   * aren't — letting go without dragging eats/equips them instead, same as
   * selectSlot.
   */
  beginHotbarDrag(index: number, x: number, y: number): void {
    if (index < 0 || index >= this.hotbarOrder.length) return;
    const item = this.hotbarOrder[index];
    this.draggingIndex = index;
    this.dragStartX = x;
    this.dragStartY = y;
    this.dragMoved = false;
    if (!FOOD_ITEMS.has(item) && !EQUIP_ITEM_IDS.has(item)) this.selectedIndex = index;
  }

  /**
   * Called continuously (each frame) while a drag is active. Live-swaps the
   * dragged item into whichever slot the cursor is currently over, so the
   * bar visibly reorders as you drag rather than only on release.
   */
  updateHotbarDrag(x: number, y: number): void {
    if (this.draggingIndex === null) return;
    // The array can shrink mid-drag (the dragged item's count could hit 0
    // from a server update while the mouse is still down) — bail cleanly
    // rather than swapping with a now out-of-range index.
    if (this.draggingIndex >= this.hotbarOrder.length) {
      this.draggingIndex = null;
      return;
    }
    if (!this.dragMoved && Math.hypot(x - this.dragStartX, y - this.dragStartY) >= DRAG_START_PX) this.dragMoved = true;
    const target = this.hitTestHotbar(x, y);
    if (target === null || target === this.draggingIndex) return;

    // Keep whichever item was selected selected, wherever the swap moves it.
    const order = this.hotbarOrder;
    const selected = order[this.selectedIndex];
    [order[this.draggingIndex], order[target]] = [order[target], order[this.draggingIndex]];
    this.draggingIndex = target;
    const kept = order.indexOf(selected);
    if (kept >= 0) this.selectedIndex = kept;
  }

  /**
   * Ends a hotbar drag (on mouseup, wherever the cursor ends up) and says
   * what to do about it: a press that never moved is a click (eat/equip for
   * food and worn gear, nothing more for a tool — already selected), and a
   * drag let go away from the hotbar is a drop. Anything else was just a
   * reorder, already applied live by updateHotbarDrag.
   */
  endHotbarDrag(x: number, y: number): HotbarDragResult | null {
    const index = this.draggingIndex;
    this.draggingIndex = null;
    if (index === null) return null;
    const item = this.hotbarOrder[index];
    if (!item) return null;
    if (!this.dragMoved) {
      if (FOOD_ITEMS.has(item)) return { action: 'eat', itemId: item };
      if (EQUIP_ITEM_IDS.has(item)) return { action: 'equip', itemId: item };
      return null;
    }
    if (this.isNearHotbar(x, y)) return null;
    // Let go over the trading post's Market tab: it's priced up there instead of landing on the ground.
    if (this.isOverMarket(x, y)) return { action: 'price', itemId: item };
    return { action: 'drop', itemId: item };
  }

  /** True when (x, y) is on the hotbar or the small margin around it (see HOTBAR_DROP_MARGIN). */
  private isNearHotbar(x: number, y: number): boolean {
    const rects = this.hotbarSlotRects();
    if (rects.length === 0) return false;
    const first = rects[0];
    const last = rects[rects.length - 1];
    const m = HOTBAR_DROP_MARGIN;
    return x >= first.x - m && x <= last.x + last.w + m && y >= first.y - m && y <= first.y + first.h + m;
  }

  /**
   * The item riding along under the cursor during a hotbar drag, drawn
   * last so it sits over every panel. Away from the hotbar it reads as a
   * drop: a little "Drop" label under it (or "Drop 1" with Shift held —
   * see main.ts's setupHotbar).
   */
  private drawCarriedItem(): void {
    if (this.draggingIndex === null || !this.dragMoved || this.pointerX < 0) return;
    const item = this.hotbarOrder[this.draggingIndex];
    if (!item) return;
    const { ctx } = this;
    const x = this.pointerX;
    const y = this.pointerY;
    const dropping = !this.isNearHotbar(x, y);

    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(x + 3, y + 18, 16, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.95;
    this.drawItemIcon(item, x, y - 2, 40);
    ctx.globalAlpha = 1;

    const count = this.inventory[item] ?? 0;
    ctx.font = 'bold 12px "Courier New"';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(0,0,0,0.7)';
    ctx.strokeText(`${count}`, x + 16, y + 14);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`${count}`, x + 16, y + 14);

    if (dropping) {
      const over = this.isOverMarket(x, y);
      const label = over ? 'Price' : this.dropOneHeld && count > 1 ? 'Drop 1' : 'Drop';
      ctx.font = 'bold 11px "Courier New"';
      ctx.strokeText(label, x, y + 32);
      ctx.fillStyle = '#f1c40f';
      ctx.fillText(label, x, y + 32);
    }
    ctx.restore();
  }

  /** Whether a drop right now would drop just one (Shift held) — only changes the carried item's label. */
  private dropOneHeld = false;
  setDropOne(held: boolean): void {
    this.dropOneHeld = held;
  }

  /**
   * Draws an item's hotbar icon onto another canvas — the renderer uses it
   * for stacks lying on the ground, so they look exactly like their slot.
   */
  drawItemIconOn(target: CanvasRenderingContext2D, item: string, cx: number, cy: number, size: number): void {
    this.drawItemIcon(item, cx, cy, size, undefined, target);
  }

  /**
   * The item type currently held, or null if nothing has been collected yet
   * — or if selectedIndex happens to be sitting on food or something worn
   * (armor/torch), none of which is ever actually "held" (see selectSlot).
   * That's a defensive filter here rather than something
   * selectSlot/scrollSlot/etc. all have to guarantee never happens on their
   * own.
   */
  getSelectedItem(): string | null {
    const item = this.hotbarOrder[this.selectedIndex] ?? null;
    return item && (FOOD_ITEMS.has(item) || EQUIP_ITEM_IDS.has(item)) ? null : item;
  }

  getItemCount(item: string): number {
    return this.inventory[item] ?? 0;
  }

  /** Cursor position in canvas pixels, for hover states on the wooden buttons. */
  setPointer(x: number, y: number): void {
    this.pointerX = x;
    this.pointerY = y;
    this.settingsMenu.drag(x, this.canvas.width, this.canvas.height);
  }

  private pointerInside(x: number, y: number, w: number, h: number): boolean {
    return rectHas({ x, y, w, h }, this.pointerX, this.pointerY);
  }

  /**
   * "+N Item" popups for what was just gathered. Drops of the same item are
   * summed — both within one harvest (two trees felled in one swing) and
   * across harvests that land while that item's popup is still fresh — so a
   * burst of pickups reads as "+3 Wood" rather than three "+1 Wood" lines.
   */
  notifyPickups(drops: { type: string; count: number }[], color = '#f1c40f', ttl = 3000): void {
    const totals = new Map<string, number>();
    for (const d of drops) totals.set(d.type, (totals.get(d.type) ?? 0) + d.count);
    const now = Date.now();
    for (const [item, count] of totals) {
      const live = this.notifications.find((n) => n.item === item && now - n.born < n.ttl * 0.8);
      if (live) {
        live.count = (live.count ?? 0) + count;
        live.text = `+${live.count} ${itemDisplayName(item)}`;
        live.born = now;
        continue;
      }
      this.notifications.push({ text: `+${count} ${itemDisplayName(item)}`, color, born: now, ttl, item, count });
      if (this.notifications.length > 5) this.notifications.shift();
    }
  }

  notify(text: string, color = '#f1c40f', ttl = 3000): void {
    this.notifications.push({ text, color, born: Date.now(), ttl });
    if (this.notifications.length > 5) this.notifications.shift();
  }

  render(state: GameState | null): void {
    const { ctx, canvas } = this;
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    if (!state) return;

    const me = state.players.find((p) => p.isMe);
    this.craftingId = me?.craftingId ?? null;
    this.craftingProgress = me?.craftingProgress ?? 0;
    this.nearBench =
      !!me &&
      state.structures.some(
        (s) =>
          s.type === CRAFTING_BENCH_ID &&
          Math.hypot(me.x - s.x, me.y - s.y) <= BENCH_USE_RADIUS,
      );
    this.nearFire =
      !!me &&
      state.structures.some(
        (s) =>
          s.type === 'campfire' &&
          Math.hypot(me.x - s.x, me.y - s.y) <= CAMPFIRE_WARMTH_RADIUS,
      );

    if (state.spectating) this.drawSpectateBanner(me, W);

    this.nearUsable = this.findNearUsable(state, me);
    const raining = state.rainOverride ?? naturalRainAt(state.tick / TICK_RATE) > RAINING_THRESHOLD;
    this.rainCapped = !!me && raining && !isInDesert(me.x, me.y) && !isInTundra(me.x, me.y) && !this.nearFire;

    this.drawMapNotes(state, W, H);
    this.drawStormBanner(state, me, W);
    this.drawAirBar(me, W, H);
    this.drawStatBars(me, W, H);
    this.drawHotbar(state.spectating ? me?.held ?? null : undefined, me?.armor ?? null, me?.torch ?? null, me?.backpack ?? null, me?.coat ?? null);
    this.drawPickups();
    this.drawChestPanel(W, H);
    this.drawInteractPrompt(W, H);
    this.drawHint(state, me, W, H);
    this.drawCrafting(H);
    this.drawSettingsTile(W);
    this.drawGuideTile(W);
    this.drawBookTile(W);
    this.drawBestiaryTile(W);
    this.drawTradeTile(W);
    this.drawLeaderboard(state, me, W);
    // The full map's notes take the same space (see drawMapNotes).
    if (settings.chatLog && this.mapSize === null) this.drawChatLog(W);
    this.drawClock(state, W, H);
    if (settings.minimap) this.drawMinimap(state, me, W, H);
    this.drawFps(W, H);
    this.drawNotifications(me, W, H);
    // Last, so their dimmed backdrops sit over the rest of the HUD. Only one
    // of them is ever open at once (see toggleRecipeBook/toggleBestiary/
    // toggleTrade), so which one is drawn last here doesn't actually matter.
    this.drawRecipeBook(W, H);
    this.drawBestiary(W, H);
    this.drawTradePanel(W, H);
    this.drawGuide(W, H);
    this.settingsMenu.draw(ctx, W, H, this.pointerX, this.pointerY);
    // Very last, so it sits over everything — including an open book.
    this.drawTooltip(W, H);
    this.drawCarriedItem();

    // Prune expired notifications
    const now = Date.now();
    this.notifications = this.notifications.filter((n) => now - n.born < n.ttl);
  }

  // ── Air ────────────────────────────────────────────────────────────────────

  /**
   * A thin breath meter that only appears while it isn't full — draining
   * while wading (see ServerPlayer.update's AIR_DECAY_RATE) and refilling
   * again on dry land, rather than sitting on screen at full length the
   * whole game the way the stat bars below always do. Deliberately just a
   * bare fill with no label or numeric readout — the countdown itself isn't
   * the point, running out is.
   */
  private drawAirBar(me: PlayerState | undefined, W: number, H: number): void {
    if (!me || me.air >= MAX_AIR) return;

    // Matches drawStatBars' own bW/gap/count below it lines up with that row.
    const bW = 170;
    const gap = 13;
    const totalW = 4 * bW + 3 * gap;
    const barH = 22;
    const thin = 5;
    const x = (W - totalW) / 2;
    const y = H - 78 - 16 - barH - 8 - thin;

    const pct = Math.max(0, Math.min(1, me.air / MAX_AIR));
    const color = pct <= 0.3 ? '#e74c3c' : '#5ec8f0';

    this.ctx.fillStyle = 'rgba(0,0,0,0.45)';
    this.pill(x - 1, y - 1, totalW + 2, thin + 2, thin / 2 + 1);
    this.ctx.fill();

    this.ctx.fillStyle = 'rgba(30,30,30,0.7)';
    this.pill(x, y, totalW, thin, thin / 2);
    this.ctx.fill();

    if (pct > 0.01) {
      this.ctx.fillStyle = color;
      this.pill(x, y, totalW * pct, thin, thin / 2);
      this.ctx.fill();
    }
  }

  // ── Stat bars ──────────────────────────────────────────────────────────────

  private drawStatBars(me: PlayerState | undefined, W: number, H: number): void {
    if (!me) return;
    const { ctx } = this;
    const bars = [
      // threshold is an absolute value (see bar.value < bar.threshold below),
      // not a fraction of max — scaled off maxHealth here so a bot's bigger
      // pool (see BOT_MAX_HEALTH_MULTIPLIER) still flashes low at the same
      // 30% mark a human player's does, same as HP's own fill above already
      // reads a fraction of maxHealth rather than a flat /100.
      { label: '♥ HP', value: me.health, max: me.maxHealth, fill: '#2ecc71', low: '#e74c3c', threshold: me.maxHealth * 0.3 },
      { label: '🍖 Food', value: me.hunger, max: MAX_HUNGER, fill: '#f39c12', low: '#e74c3c', threshold: 30 },
      { label: '❄ Temp', value: me.temperature, max: 100, fill: '#56c9ff', low: '#8e44ad', threshold: 25 },
      { label: '💧 Thirst', value: me.thirst, max: MAX_THIRST, fill: '#2980b9', low: '#e74c3c', threshold: 30 },
    ];

    // Frame time for the bars' easing. Clamped so a backgrounded tab coming
    // back doesn't fast-forward a whole drain in one frame — it just resumes.
    const now = performance.now();
    const dt = this.statBarsAt === 0 ? 0 : Math.min(0.1, (now - this.statBarsAt) / 1000);
    this.statBarsAt = now;
    // A different player's stats (spectating switched targets) aren't a
    // change in *these* bars — forget everything and snap to the new values.
    if (this.statBarsFor !== me.id) {
      this.statBarsFor = me.id;
      this.statBarAnim.clear();
    }

    const bW = 170;
    const bH = 22;
    const gap = 13;
    const totalW = bars.length * bW + (bars.length - 1) * gap;
    let x = (W - totalW) / 2;
    // Sits just above the hotbar (see hotbarSlotRects, whose slots start at
    // canvas.height - 78) with a small gap between the two.
    const y = H - 78 - 16 - bH;

    for (const bar of bars) {
      const pct = Math.max(0, Math.min(1, bar.value / bar.max));
      const low = bar.value < bar.threshold;
      const color = low ? bar.low : bar.fill;
      const anim = this.stepStatBar(bar.label, pct, now, dt);
      // Heartbeat: only HP, only while it's in the red. 0 the rest of the time.
      const beat = bar.label === '♥ HP' && low && me.health > 0 ? heartbeat(now, pct / 0.3) : 0;

      ctx.save();
      if (beat > 0) {
        // Thump outward from the bar's own centre, label and all.
        const s = 1 + STAT_HEARTBEAT_SCALE * beat;
        ctx.translate(x + bW / 2, y + bH / 2);
        ctx.scale(s, s);
        ctx.translate(-(x + bW / 2), -(y + bH / 2));
        ctx.shadowColor = `rgba(255,60,50,${0.85 * beat})`;
        ctx.shadowBlur = 16 * beat;
      }

      // Shadow panel (also what carries the heartbeat's red glow, above)
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      this.pill(x - 1, y - 1, bW + 2, bH + 2, 7);
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;

      // Empty track
      ctx.fillStyle = 'rgba(30,30,30,0.7)';
      this.pill(x, y, bW, bH, 6);
      ctx.fill();

      // Ghost trail — where the bar was before a hit, held for a moment and
      // then drained down to the real value (see stepStatBar). Drawn first
      // so the live fill covers all but the lost chunk.
      if (anim.ghost > anim.shown + 0.002) {
        ctx.fillStyle = bar.label === '♥ HP' ? (low ? '#ffc4b4' : '#ff5a48') : 'rgba(255,236,214,0.7)';
        this.pill(x, y, bW * anim.ghost, bH, 6);
        ctx.fill();
      }

      // Fill
      if (anim.shown > 0.01) {
        ctx.fillStyle = color;
        this.pill(x, y, bW * anim.shown, bH, 6);
        ctx.fill();

        // Rising: a bright leading edge on the fill, fading out as it
        // catches up to where it's heading.
        const rising = Math.min(1, (pct - anim.shown) * 12);
        if (rising > 0.02) {
          const ex = x + bW * anim.shown;
          ctx.fillStyle = `rgba(255,255,255,${0.75 * rising})`;
          ctx.fillRect(Math.max(x + 2, ex - 3), y + 3, 3, bH - 6);
        }

        // The heartbeat's flush of brightness over the fill itself.
        if (beat > 0) {
          ctx.fillStyle = `rgba(255,255,255,${0.32 * beat})`;
          this.pill(x, y, bW * anim.shown, bH, 6);
          ctx.fill();
        }
      }

      // Rain caps how warm you can get — mark the ceiling on the Temp bar.
      if (bar.label === '❄ Temp' && this.rainCapped) {
        const cx = x + bW * (RAIN_MAX_TEMPERATURE / 100);
        ctx.fillStyle = 'rgba(20,30,50,0.55)';
        ctx.fillRect(cx, y + 2, x + bW - 2 - cx, bH - 4);
        ctx.fillStyle = '#cfe8ff';
        ctx.fillRect(Math.round(cx) - 1, y - 3, 2, bH + 6);
      }

      // Label
      ctx.font = 'bold 12px "Courier New"';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fff';
      ctx.fillText(bar.label + (bar.label === '❄ Temp' && this.rainCapped ? ' 🌧' : ''), x + bW / 2, y + bH / 2);
      ctx.restore();

      x += bW + gap;
    }

    // What a meal or an ice pack is doing for you and for how much longer
    // (see the CONSUMABLE_*_SECONDS maps): small tags counting down over the
    // bars, the first above the thirst bar and any others leftwards of it.
    const effects: { label: string; fill: string; text: string }[] = [];
    if (me.cooling) effects.push({ label: `🧊 Cooled ${me.cooling}s`, fill: 'rgba(20,60,90,0.75)', text: '#d8f3ff' });
    if (me.speedy) effects.push({ label: `🥕 Faster ${me.speedy}s`, fill: 'rgba(96,58,12,0.8)', text: '#ffe2b8' });
    if (me.warmed) effects.push({ label: `🎃 Warm ${me.warmed}s`, fill: 'rgba(110,40,14,0.8)', text: '#ffd9bd' });
    let effectRight: number | null = null;
    for (const { label, fill, text } of effects) {
      ctx.font = 'bold 12px "Courier New"';
      const tw = ctx.measureText(label).width + 16;
      const tx: number = effectRight === null ? x - gap - bW / 2 - tw / 2 : effectRight - tw;
      effectRight = tx - 6;
      const ty = y - 24;
      ctx.fillStyle = fill;
      this.pill(tx, ty, tw, 18, 6);
      ctx.fill();
      ctx.fillStyle = text;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, tx + tw / 2, ty + 10);
    }
  }

  /**
   * Advances one stat bar's animation toward its real value `pct` (0..1) and
   * returns it. The live fill eases rather than jumping — quickly on the way
   * down, so a hit still lands as a hit, gently on the way up. The ghost is
   * the fighting-game damage trail: a sharp drop leaves it where the bar
   * was, it holds for STAT_GHOST_HOLD_MS, then drains down at a steady rate
   * that takes STAT_GHOST_DRAIN_MS to close whatever gap it has. Another
   * sharp drop mid-drain re-arms the hold, so a combo stacks into one long
   * trail instead of several stuttering ones.
   *
   * "Sharp" is measured per frame, not per snapshot — StateManager hands the
   * HUD interpolated values, so a 20-damage hit arrives smeared across a few
   * frames, each still far steeper than any passive drain (hunger, cold)
   * ever is. Those slow drains fall under STAT_SHARP_DROP_PER_SEC, never arm
   * the hold, and the ghost just shadows them.
   *
   * Gains never leave a trail: anything at or above the ghost pulls it up
   * with it. That's also what keeps a respawn sensible — HP jumping from 0
   * back to full just eases up, and whatever trail the death left behind is
   * swallowed by it rather than lingering.
   */
  private stepStatBar(key: string, pct: number, now: number, dt: number): StatBarAnim {
    let a = this.statBarAnim.get(key);
    if (!a) {
      a = { shown: pct, ghost: pct, target: pct, holdUntil: 0, drainRate: 0 };
      this.statBarAnim.set(key, a);
      return a;
    }

    // Sharp drop since last frame → (re)arm the hold, ghost stays put.
    if (dt > 0 && (a.target - pct) / dt > STAT_SHARP_DROP_PER_SEC) {
      a.ghost = Math.max(a.ghost, a.shown);
      a.holdUntil = now + STAT_GHOST_HOLD_MS;
      a.drainRate = 0;
    }
    a.target = pct;

    // Live fill: exponential ease toward the target, frame-rate independent.
    const rate = pct < a.shown ? STAT_EASE_DOWN : STAT_EASE_UP;
    a.shown += (pct - a.shown) * (1 - Math.exp(-rate * dt));
    if (Math.abs(pct - a.shown) < 0.0005) a.shown = pct;

    // Ghost: never below the fill, swallowed by any gain (collapsing onto the
    // fill, not the target — a heal is the fill's to animate, never a trail's),
    // and drains after its hold.
    if (a.ghost <= Math.max(pct, a.shown)) {
      a.ghost = a.shown;
      a.drainRate = 0;
    } else if (now >= a.holdUntil) {
      // Fixed for the whole drain, so it closes in ~STAT_GHOST_DRAIN_MS
      // whatever the size of the gap (with a floor so slivers don't crawl).
      if (a.drainRate === 0) a.drainRate = Math.max(0.05, (a.ghost - pct) / (STAT_GHOST_DRAIN_MS / 1000));
      a.ghost = Math.max(pct, a.ghost - a.drainRate * dt);
    }
    return a;
  }

  // ── Hotbar ─────────────────────────────────────────────────────────────────

  /**
   * Screen rect of each hotbar slot, centred at the bottom of the screen.
   * Shared by the renderer and the click hit-test so they can never drift
   * apart (same pattern as craftPanel).
   */
  /**
   * Fly each harvested item from (sx, sy) — screen pixels, where it was
   * picked up — into its hotbar slot. Several icons per stack, staggered,
   * so a big haul reads as a big haul. Call after updateInventory so the
   * slot already exists.
   */
  spawnPickups(drops: { type: string; count: number }[], sx: number, sy: number): void {
    const now = performance.now();
    let delay = 0;
    for (const d of drops) {
      const n = Math.min(4, Math.max(1, d.count));
      for (let i = 0; i < n; i++) {
        this.pickups.push({
          item: d.type,
          sx: sx + (Math.random() - 0.5) * 24,
          sy: sy + (Math.random() - 0.5) * 24,
          start: now + delay,
          dur: 520 + Math.random() * 120,
          arc: 70 + Math.random() * 60,
        });
        delay += 60;
      }
    }
  }

  private drawPickups(): void {
    if (this.pickups.length === 0 && this.slotPop.size === 0) return;
    const now = performance.now();
    const rects = this.hotbarSlotRects();
    const { ctx } = this;

    this.pickups = this.pickups.filter((p) => {
      const u = (now - p.start) / p.dur;
      if (u < 0) return true;
      const idx = this.hotbarOrder.indexOf(p.item);
      const r = rects[idx];
      const tx = r ? r.x + r.w / 2 : this.canvas.width / 2;
      const ty = r ? r.y + r.h / 2 - 6 : this.canvas.height - 50;
      if (u >= 1) {
        this.slotPop.set(p.item, now);
        return false;
      }
      // Ease-in so it lifts off gently and snaps into the slot, along a
      // quadratic arc bowed upward.
      const e = u * u * (3 - 2 * u);
      const cx = (p.sx + tx) / 2;
      const cy = Math.min(p.sy, ty) - p.arc;
      const x = (1 - e) * (1 - e) * p.sx + 2 * (1 - e) * e * cx + e * e * tx;
      const y = (1 - e) * (1 - e) * p.sy + 2 * (1 - e) * e * cy + e * e * ty;
      ctx.save();
      ctx.globalAlpha = Math.min(1, u * 6);
      this.drawItemIcon(p.item, x, y, 26 + 8 * (1 - e));
      ctx.restore();
      return true;
    });

    for (const [item, t] of this.slotPop) if (now - t > 220) this.slotPop.delete(item);
  }

  /**
   * 0..1 bump for a hotbar slot's count text: records `count` and, if it
   * differs from what the slot showed last frame, restarts the bump. A quick
   * rise to the peak then a longer settle, over COUNT_BUMP_MS. A slot seen
   * for the first time just records its count — a brand-new slot already
   * gets the icon's landing pop, and the whole hotbar shouldn't bounce on join.
   */
  private countBumpOf(item: string, count: number): number {
    const now = performance.now();
    const prev = this.countBump.get(item);
    if (!prev) {
      this.countBump.set(item, { count, at: 0 });
      return 0;
    }
    if (prev.count !== count) {
      prev.count = count;
      prev.at = now;
    }
    const u = (now - prev.at) / COUNT_BUMP_MS;
    if (u >= 1 || u < 0) return 0;
    return u < 0.3 ? u / 0.3 : Math.pow(1 - (u - 0.3) / 0.7, 2);
  }

  /** 0..1 landing bounce for a slot, for drawHotbar's icon scale. */
  private popOf(item: string): number {
    const t = this.slotPop.get(item);
    if (t === undefined) return 0;
    const u = (performance.now() - t) / 220;
    return u >= 1 ? 0 : Math.sin(u * Math.PI);
  }

  // ── Chests ─────────────────────────────────────────────────────────────────

  /** The closest chest (storage or island treasure) within reach of `me`, or null. */
  private findNearUsable(state: GameState, me: PlayerState | undefined): StructureState | null {
    if (!me || state.spectating) return null;
    let best: StructureState | null = null;
    let bestDist = Infinity;
    for (const s of state.structures) {
      const reach = s.type === 'campfire' ? CAMPFIRE_FUEL_RADIUS : s.type === CHEST_ID || s.type === 'treasure_chest' ? CHEST_USE_RADIUS : 0;
      const d = Math.hypot(s.x - me.x, s.y - me.y);
      if (d <= reach && d <= bestDist) {
        best = s;
        bestDist = d;
      }
    }
    return best;
  }

  /** The chest or campfire C would act on right now, or null — see main.ts's interact key. */
  getNearUsable(): StructureState | null {
    return this.nearUsable;
  }

  openChest(payload: ChestPayload): void {
    this.chest = payload;
  }

  closeChest(): void {
    this.chest = null;
  }

  /** The id of the open storage chest, or null. */
  getOpenChestId(): string | null {
    return this.chest?.structureId ?? null;
  }

  private chestLayout(W: number, H: number): { panel: Rect; slots: Rect[] } {
    const cols = 6;
    const slot = 48;
    const gap = 6;
    const capacity = this.chest?.capacity ?? 12;
    const rows = Math.ceil(capacity / cols);
    const pad = 12;
    const header = 26;
    const w = cols * slot + (cols - 1) * gap + pad * 2;
    const h = header + rows * slot + (rows - 1) * gap + pad + 18;
    // Above the stat bars, which sit above the hotbar.
    const panel = { x: Math.round((W - w) / 2), y: H - 78 - 16 - 22 - 16 - h, w, h };
    const slots: Rect[] = [];
    for (let i = 0; i < capacity; i++) {
      const c = i % cols;
      const r = Math.floor(i / cols);
      slots.push({ x: panel.x + pad + c * (slot + gap), y: panel.y + header + r * (slot + gap), w: slot, h: slot });
    }
    return { panel, slots };
  }

  private chestItems(): [string, number][] {
    return Object.entries(this.chest?.items ?? {});
  }

  private drawChestPanel(W: number, H: number): void {
    if (!this.chest) return;
    const { ctx } = this;
    const { panel, slots } = this.chestLayout(W, H);

    ctx.fillStyle = 'rgba(28,18,10,0.88)';
    this.pill(panel.x, panel.y, panel.w, panel.h, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(200,150,90,0.6)';
    ctx.lineWidth = 2;
    this.pill(panel.x + 1, panel.y + 1, panel.w - 2, panel.h - 2, 9);
    ctx.stroke();

    ctx.font = 'bold 13px "Courier New"';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f0d9b5';
    ctx.fillText('📦 Storage Chest', panel.x + 12, panel.y + 14);
    ctx.textAlign = 'right';
    ctx.font = '10px "Courier New"';
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillText('Esc to close', panel.x + panel.w - 12, panel.y + 14);

    const items = this.chestItems();
    slots.forEach((r, i) => {
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      this.pill(r.x, r.y, r.w, r.h, 6);
      ctx.fill();
      const entry = items[i];
      if (!entry) return;
      const [item, count] = entry;
      const hover = rectHas(r, this.pointerX, this.pointerY);
      if (hover) {
        ctx.strokeStyle = '#f1c40f';
        ctx.lineWidth = 2;
        this.pill(r.x + 1, r.y + 1, r.w - 2, r.h - 2, 5);
        ctx.stroke();
      }
      this.drawItemIcon(item, r.x + r.w / 2, r.y + r.h / 2 - 5, 30);
      ctx.font = 'bold 11px "Courier New"';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#e0e0e0';
      ctx.fillText(`${count}`, r.x + r.w / 2, r.y + r.h - 8);
    });

    ctx.font = '10px "Courier New"';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillText('Click to take · Shift-click takes 1 · Click hotbar items to store', panel.x + panel.w / 2, panel.y + panel.h - 10);
  }

  /** The chest item under (x, y) in the open chest panel, or null. */
  hitTestChestItem(x: number, y: number): string | null {
    if (!this.chest) return null;
    const { slots } = this.chestLayout(this.canvas.width, this.canvas.height);
    const items = this.chestItems();
    for (let i = 0; i < slots.length; i++) {
      if (rectHas(slots[i], x, y)) return items[i]?.[0] ?? null;
    }
    return null;
  }

  /** True anywhere over the open chest panel — so clicks there don't swing. */
  isOverChest(x: number, y: number): boolean {
    return !!this.chest && rectHas(this.chestLayout(this.canvas.width, this.canvas.height).panel, x, y);
  }

  /** The item in hotbar slot `index`, or null. */
  hotbarItemAt(index: number): string | null {
    return this.hotbarOrder[index] ?? null;
  }

  /** "Press C to …" over the hotbar while a chest or campfire is in reach. */
  private drawInteractPrompt(W: number, H: number): void {
    const c = this.nearUsable;
    if (!c || this.chest) return;
    const words = c.type === 'treasure_chest'
      ? c.opened ? 'Treasure chest — looted, refilling…' : 'Press C to loot the treasure chest'
      : c.type === 'campfire' ? this.firePrompt(c) : 'Press C to open chest';
    // On a phone the Chest button is C.
    const text = TOUCH ? words.replace('Press C', 'Tap Chest') : words;
    const { ctx } = this;
    ctx.font = 'bold 13px "Courier New"';
    const w = ctx.measureText(text).width + 24;
    const x = (W - w) / 2;
    const y = H - 78 - 16 - 22 - 16 - 30;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    this.pill(x, y, w, 26, 8);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = c.type === 'treasure_chest' && !c.opened ? '#f1c40f' : '#ffffff';
    ctx.fillText(text, W / 2, y + 13);
  }

  // ── Full map ───────────────────────────────────────────────────────────────

  /** Width of the full map while it's open (see Renderer.renderCameraOverview), or null. */
  setMapSize(size: number | null): void {
    this.mapSize = size;
  }
  private mapSize: number | null = null;

  /** The regions' notes, in whatever room the rest of the HUD leaves around the open map. */
  private drawMapNotes(state: GameState, W: number, H: number): void {
    if (this.mapSize === null) return;
    const size = Math.round(this.mapSize);
    const map = { x: Math.round((W - size) / 2), y: Math.round((H - size) / 2), w: size, h: size };
    const right = map.x + size;
    // Clear of the map's torn paper edge, which spills past its square.
    const edge = 24;
    const leftTop = settings.minimap ? 12 + MINIMAP_SIZE + 40 : 12;
    const leftBottom = this.craftPanel(H).panel.y - 8;
    const rightTop = Math.max(12 + BOOK_TILE + 34, 12 + LEADERBOARD_HEAD + Math.min(LEADERBOARD_ROWS, state.players.length) * LEADERBOARD_LINE_H + 10);
    // Above the stat bars, which reach past the map in most windows (see drawStatBars).
    const rightBottom = H - 78 - 16 - 22 - 6;
    const tilesLeft = this.tradeButtonRect(W).x - 8;
    // Centred over the map, so only as wide as fits short of the corner tiles.
    const topHalf = Math.min(size / 2, tilesLeft - W / 2);
    drawMapLabels(
      this.ctx,
      {
        map,
        left: { x: 8, y: leftTop, w: map.x - edge - 8, h: leftBottom - leftTop },
        right: { x: right + edge, y: rightTop, w: W - 8 - right - edge, h: rightBottom - rightTop },
        top: { x: W / 2 - topHalf, y: 4, w: topHalf * 2, h: map.y - 14 - 4 },
        bottom: { x: map.x, y: map.y + size + edge, w: size, h: H - map.y - size - edge },
      },
      this.islands,
    );
  }

  // ── Hints ──────────────────────────────────────────────────────────────────

  /**
   * The current hint (see hints.ts) in a plate over the stat bars — the same
   * spot as "Press C to …", which it gives way to. Turns green for a moment
   * once the player has done what it says.
   */
  private drawHint(state: GameState, me: PlayerState | undefined, W: number, H: number): void {
    const now = performance.now();
    const dt = Math.min(0.1, (now - this.lastHintAt) / 1000);
    this.lastHintAt = now;
    // Switching hints off and on again is how a player asks to see them afresh.
    if (settings.hints && !this.hintsWereOn) this.hints.reset();
    this.hintsWereOn = settings.hints;
    // Spectating, `me` is someone else — nothing they do is ours to learn from.
    if (!me || state.spectating || !settings.hints) return;

    const covered = this.nearUsable !== null || this.chest !== null || this.isMenuOpen() || this.mapSize !== null || this.typing;
    const hint = this.hints.update(
      dt,
      { me, state, held: this.getSelectedItem(), inventory: this.inventory, nearFire: this.nearFire, nearBench: this.nearBench },
      !covered,
    );
    if (!hint) return;

    const { ctx } = this;
    const text = hint.done ? `✓ ${hint.text}` : hint.text;
    const font = 'bold 13px "Courier New"';
    const h = 30;
    const w = Math.ceil(this.keyTextWidth(text, font)) + 28;
    const x = Math.round((W - w) / 2);
    const y = H - 78 - 16 - 22 - 16 - 34;
    ctx.fillStyle = 'rgba(12,14,20,0.8)';
    this.pill(x, y, w, h, 8);
    ctx.fill();
    ctx.strokeStyle = hint.done ? '#7ee787' : 'rgba(241,196,15,0.7)';
    ctx.lineWidth = 1.5;
    this.pill(x + 0.5, y + 0.5, w - 1, h - 1, 8);
    ctx.stroke();
    this.drawKeyText(text, x + 14, y + h / 2, font, hint.done ? '#7ee787' : '#ffffff', '#f1c40f');
  }

  /** Splits "Press [M] for…" into its plain runs and its keys. */
  private keyRuns(text: string): { text: string; key: boolean }[] {
    return text
      .split(/(\[[^\]]+\])/)
      .filter((part) => part !== '')
      .map((part) => (part.startsWith('[') && part.endsWith(']') ? { text: part.slice(1, -1), key: true } : { text: part, key: false }));
  }

  /** Width of `text` as drawKeyText draws it. */
  private keyTextWidth(text: string, font: string): number {
    this.ctx.font = font;
    return this.keyRuns(text).reduce((w, r) => w + this.ctx.measureText(r.text).width + (r.key ? KEYCAP_PAD * 2 : 0), 0);
  }

  /** One line of text, vertically centred on `cy`, with every [key] outlined as a keycap. */
  private drawKeyText(text: string, x: number, cy: number, font: string, color: string, keyColor: string): void {
    const { ctx } = this;
    ctx.font = font;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    for (const run of this.keyRuns(text)) {
      const w = ctx.measureText(run.text).width;
      if (run.key) {
        ctx.strokeStyle = keyColor;
        ctx.lineWidth = 1;
        ctx.strokeRect(Math.round(x) + 0.5, Math.round(cy - 8) + 0.5, Math.round(w + KEYCAP_PAD * 2) - 1, 15);
        ctx.fillStyle = keyColor;
        ctx.fillText(run.text, x + KEYCAP_PAD, cy + 1);
        x += w + KEYCAP_PAD * 2;
      } else {
        ctx.fillStyle = color;
        ctx.fillText(run.text, x, cy + 1);
        x += w;
      }
    }
  }

  /** Word-wraps like wrapText, but measuring keycaps and never splitting one. */
  private wrapKeyText(text: string, font: string, maxW: number): string[] {
    const words = text.match(/\[[^\]]+\]\S*|\S+/g) ?? [];
    const lines: string[] = [];
    let line = '';
    for (const word of words) {
      const longer = line ? `${line} ${word}` : word;
      if (line && this.keyTextWidth(longer, font) > maxW) {
        lines.push(line);
        line = word;
      } else {
        line = longer;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  /** The chat box is open — it sits where hints do. */
  setTyping(typing: boolean): void {
    this.typing = typing;
  }
  private typing = false;

  /** Whether any full-screen panel is open. */
  private isMenuOpen(): boolean {
    return this.bookOpen || this.bestiaryOpen || this.tradeOpen || this.guideOpen || this.settingsMenu.isOpen();
  }

  /** What the prompt says beside a fire: how long it has left, and what C would do about it. */
  private firePrompt(fire: StructureState): string {
    const life = fire.life ?? 0;
    const left = `burns for ${Math.ceil(life)}s more`;
    const wood = this.inventory.wood ?? 0;
    const room = Math.floor((CAMPFIRE_MAX_LIFE - life) / CAMPFIRE_SECONDS_PER_WOOD);
    if (room < 1) return `Campfire fully stoked, ${left}`;
    if (wood < 1) return `Campfire ${left}. Bring wood to feed it`;
    return `Press C to add ${Math.min(wood, room, CAMPFIRE_FUEL_WOOD)} wood (${left})`;
  }

  /**
   * The storm pill at the top of the screen: a countdown while one is on its
   * way, then how long is left and whether you're out of its reach. Only for
   * someone standing in the biome it's hitting.
   */
  private drawStormBanner(state: GameState, me: PlayerState | undefined, W: number): void {
    const kind = me && stormKindAt(me.x, me.y);
    const storm = kind && stormAt(kind, state.tick / TICK_RATE);
    if (!me || !storm) return;
    const name = storm.kind === 'sandstorm' ? '🌪 Sandstorm' : '🌨 Blizzard';
    const safe = isStormSheltered(me.x, me.y, state.structures);
    const advice = safe ? 'You are sheltered' : 'Get beside a fire or a wall!';
    const text = storm.startsIn > 0
      ? `${name} in ${Math.ceil(storm.startsIn)}s. ${advice}`
      : `${name}, ${Math.ceil(storm.endsIn)}s left. ${advice}`;
    const { ctx } = this;
    ctx.font = 'bold 14px "Courier New"';
    const w = ctx.measureText(text).width + 28;
    // On a narrow screen the buttons along the top reach the middle, so sit below them.
    const y = W < 1000 ? 100 : state.spectating ? 44 : 12;
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    this.pill((W - w) / 2, y, w, 30, 8);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = safe ? '#7bed9f' : storm.startsIn > 0 ? '#f1c40f' : '#ff7b6b';
    ctx.fillText(text, W / 2, y + 15);
  }

  // ── Tooltips ───────────────────────────────────────────────────────────────

  /**
   * Whatever item is under the pointer — a hotbar slot, a crafting row, a
   * recipe-book entry, or a chest slot — gets a tooltip with its name, what
   * it does, and (for anything craftable) what it costs and where.
   */
  private drawTooltip(W: number, H: number): void {
    const x = this.pointerX;
    const y = this.pointerY;
    if (x < 0 || this.draggingIndex !== null || this.settingsMenu.isOpen() || this.guideOpen) return;

    let itemId: string | null = null;
    let count: number | null = null;
    const hotbar = this.hitTestHotbar(x, y);
    if (hotbar !== null) {
      itemId = this.hotbarOrder[hotbar] ?? null;
      count = itemId ? this.inventory[itemId] ?? 0 : null;
    }
    if (!itemId && this.chest) {
      itemId = this.hitTestChestItem(x, y);
      if (itemId) count = this.chest.items[itemId] ?? 0;
    }
    if (!itemId && this.isMarketOpen()) {
      const hit = this.marketLayout(W, H).goods.find((r) => rectHas(r, x, y));
      if (hit) {
        itemId = hit.item;
        count = hit.count;
      }
    }
    if (!itemId) {
      const targets: (Rect & { recipe: Recipe | null; itemId?: string })[] = this.bookOpen
        ? this.recipeBookLayout(W, H).entries
        : this.tradeOpen
          ? // Only over the "you get" half, so the tooltip doesn't cover the row's own numbers.
            this.tradeLayout(W, H).entries.map((e) => {
              const getX = this.tradeRowColumns(e.x, e.w).getX;
              return { x: getX, y: e.y, w: this.tradeStampRect(e).x - getX - 4, h: e.h, recipe: null, itemId: e.offer.get.type };
            })
          : this.bestiaryOpen
            ? []
            : this.craftPanel(H).rows;
      for (const t of targets) {
        if (!rectHas(t, x, y)) continue;
        itemId = t.recipe?.id ?? t.itemId ?? null;
        break;
      }
    }
    if (!itemId) return;

    const recipe = RECIPES_BY_ID[itemId];
    const title = itemDisplayName(itemId) + (count !== null ? `  ×${count}` : '');
    const lines: { text: string; color: string }[] = [];
    const desc = describeItem(itemId);
    const { ctx } = this;
    const maxW = 260;
    ctx.font = '12px "Courier New"';
    for (const line of this.wrap(desc, maxW)) lines.push({ text: line, color: 'rgba(255,255,255,0.8)' });

    if (recipe) {
      lines.push({ text: '', color: '' });
      for (const [ing, need] of Object.entries(recipe.cost)) {
        const have = this.inventory[ing] ?? 0;
        lines.push({ text: `${have >= need ? '✓' : '✗'} ${need} ${itemDisplayName(ing)}  (have ${have})`, color: have >= need ? '#7ee787' : '#ff8080' });
      }
      const where = recipe.requiresBench ? 'At a crafting bench · ' : recipe.requiresCampfire ? 'At a campfire · ' : '';
      const ok = recipe.requiresBench ? this.nearBench : recipe.requiresCampfire ? this.nearFire : true;
      lines.push({ text: `${where}${recipe.craftTime}s to craft${recipe.makes ? ` ${recipe.makes}` : ''}`, color: ok ? 'rgba(255,255,255,0.5)' : '#ffb070' });
    }

    ctx.font = 'bold 13px "Courier New"';
    const titleW = ctx.measureText(title).width;
    ctx.font = '12px "Courier New"';
    const w = Math.min(maxW, Math.max(titleW, ...lines.map((l) => ctx.measureText(l.text).width))) + 20;
    const h = 30 + lines.length * 15;
    // Beside the pointer, flipped to stay on screen.
    let tx = x + 16;
    let ty = y - h - 8;
    if (tx + w > W - 8) tx = x - w - 16;
    if (ty < 8) ty = y + 20;
    if (ty + h > H - 8) ty = H - 8 - h;

    ctx.fillStyle = 'rgba(12,14,20,0.94)';
    this.pill(tx, ty, w, h, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 1;
    this.pill(tx + 0.5, ty + 0.5, w - 1, h - 1, 8);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 13px "Courier New"';
    ctx.fillStyle = '#f1c40f';
    ctx.fillText(title, tx + 10, ty + 15);
    ctx.font = '12px "Courier New"';
    lines.forEach((l, i) => {
      if (!l.text) return;
      ctx.fillStyle = l.color;
      ctx.fillText(l.text, tx + 10, ty + 32 + i * 15);
    });
  }

  /** Greedy word wrap to `maxW` pixels in the current font. */
  private wrap(text: string, maxW: number): string[] {
    if (!text) return [];
    const out: string[] = [];
    let line = '';
    for (const word of text.split(' ')) {
      const next = line ? `${line} ${word}` : word;
      if (line && this.ctx.measureText(next).width > maxW) {
        out.push(line);
        line = word;
      } else {
        line = next;
      }
    }
    if (line) out.push(line);
    return out;
  }

  private hotbarSlotRects(): { x: number; y: number; w: number; h: number }[] {
    const slotSize = 56;
    const gap = 8;
    const totalW = this.hotbarOrder.length * slotSize + (this.hotbarOrder.length - 1) * gap;
    let x = (this.canvas.width - totalW) / 2;
    const y = this.canvas.height - 78;
    return this.hotbarOrder.map(() => {
      const rect = { x, y, w: slotSize, h: slotSize };
      x += slotSize + gap;
      return rect;
    });
  }

  /**
   * `spectatingHeld` overrides which slot reads as selected with whatever
   * the spectated player actually has out (PlayerState.held, already
   * resolved server-side against their real inventory — see heldItemOf) —
   * this socket's own selectedIndex belongs to its own frozen body (see
   * handleSlashCommand) and has nothing to do with what's on screen while
   * spectating. `undefined` means "not spectating, use selectedIndex as
   * normal" — deliberately distinct from `null`, which means "spectating,
   * and they're holding nothing" (still an override, just to no slot).
   */
  private drawHotbar(spectatingHeld?: string | null, equippedArmor: string | null = null, equippedTorch: string | null = null, equippedBackpack: string | null = null, equippedCoat: string | null = null): void {
    const slots = this.hotbarOrder;
    if (slots.length === 0) return;

    const { ctx } = this;
    const rects = this.hotbarSlotRects();

    slots.forEach((item, i) => {
      const { x, y, w: slotSize } = rects[i];
      // Food/worn-equip are never "held" (see selectSlot) — even if
      // selectedIndex transiently points at one (e.g. the first item ever
      // collected happened to be a berry), it shouldn't render as selected.
      const isSelected =
        spectatingHeld !== undefined
          ? item === spectatingHeld
          : i === this.selectedIndex && !FOOD_ITEMS.has(item) && !EQUIP_ITEM_IDS.has(item);
      const isDragging = i === this.draggingIndex;
      const isWorn = item === equippedArmor || item === equippedTorch || item === equippedBackpack || item === equippedCoat;
      const count = this.inventory[item] ?? 0;

      ctx.fillStyle = isDragging ? 'rgba(255,255,255,0.4)' : isSelected || isWorn ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.45)';
      this.pill(x, y, slotSize, slotSize, 7);
      ctx.fill();

      if (isSelected || isDragging || isWorn) {
        ctx.strokeStyle = isDragging ? '#ffffff' : isWorn ? '#2ecc71' : '#f1c40f';
        ctx.lineWidth = 2;
        this.pill(x + 1, y + 1, slotSize - 2, slotSize - 2, 6);
        ctx.stroke();
      }

      // Lifted out while it's being carried under the cursor (see drawCarriedItem).
      const lifted = isDragging && this.dragMoved;
      if (lifted) ctx.globalAlpha = 0.3;
      this.drawItemIcon(item, x + slotSize / 2, y + slotSize / 2 - 6, 38 * (1 + 0.22 * this.popOf(item)));
      ctx.globalAlpha = 1;

      // Count, bumping up and settling back whenever it changes (see
      // countBumpOf) — a glance at the number tells you something happened.
      const bump = this.countBumpOf(item, count);
      ctx.save();
      ctx.translate(x + slotSize / 2, y + slotSize - 11);
      ctx.scale(1 + COUNT_BUMP_SCALE * bump, 1 + COUNT_BUMP_SCALE * bump);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = 'bold 12px "Courier New"';
      ctx.fillStyle = bump > 0.05 ? '#ffffff' : '#e0e0e0';
      ctx.fillText(`${count}`, 0, 0);
      ctx.restore();

      ctx.font = '10px "Courier New"';
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.fillText(`${i + 1}`, x + 4, y + 11);
    });
  }

  /** Returns the hotbar slot index clicked, or null if the click missed it. */
  hitTestHotbar(x: number, y: number): number | null {
    const rects = this.hotbarSlotRects();
    for (let i = 0; i < rects.length; i++) {
      const r = rects[i];
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
    }
    return null;
  }

  // ── Crafting ───────────────────────────────────────────────────────────────

  /**
   * What the crafting panel's dropdown lists: every recipe the player can pay
   * for right now. The full catalogue, with everything each recipe needs,
   * lives in the recipe book (see drawRecipeBook).
   *
   * Station gating (bench/campfire) deliberately doesn't hide a row: the
   * ingredients are the thing you have to go and gather, and a recipe
   * blinking in and out as you walk past your own bench reads as a bug. Those
   * rows stay listed with a padlock instead.
   *
   * An in-progress craft is always listed too — the server deducts its
   * ingredients the moment it starts (Game.handleCraft), so otherwise the row
   * would vanish exactly when its progress bar became interesting.
   */
  private craftableRecipes(): Recipe[] {
    return RECIPES.filter((r) => r.id === this.craftingId || canAfford(r, this.inventory));
  }

  /**
   * Screen rect of the settings tile — top-right, tucked just left of the
   * leaderboard panel (see drawLeaderboard for the matching numbers).
   */
  private settingsButtonRect(W: number): Rect {
    return {
      x: W - LEADERBOARD_W - 12 - 8 - BOOK_TILE,
      y: 12,
      w: BOOK_TILE,
      h: BOOK_TILE,
    };
  }

  /** Screen rect of the guide's tile — just left of the settings tile, same size. */
  private guideButtonRect(W: number): Rect {
    const cog = this.settingsButtonRect(W);
    return { x: cog.x - 8 - BOOK_TILE, y: cog.y, w: BOOK_TILE, h: BOOK_TILE };
  }

  /** Screen rect of the carved book tile — just left of the guide tile, same size. */
  private bookButtonRect(W: number): Rect {
    const guide = this.guideButtonRect(W);
    return { x: guide.x - 8 - BOOK_TILE, y: guide.y, w: BOOK_TILE, h: BOOK_TILE };
  }

  /**
   * Layout of the corner crafting panel: a header, the recipe rows, and the
   * dropdown button fixed at the bottom so it never moves when toggled. Shut,
   * the rows are the recommended few (see recommendRecipes); open, they're
   * everything affordable, growing upward and scrolling once they'd reach the
   * minimap. Shared by the renderer and the click hit-test so they can never
   * drift apart.
   */
  private craftPanel(H: number): {
    panel: Rect;
    toggle: Rect;
    rows: (Rect & { recipe: Recipe })[];
    /** Index of the first row showing, out of `total`. */
    first: number;
    total: number;
    craftable: number;
  } {
    const toggle = {
      x: CRAFT_PANEL_X,
      y: H - CRAFT_PANEL_BOTTOM - CRAFT_TOGGLE_H,
      w: CRAFT_PANEL_W,
      h: CRAFT_TOGGLE_H,
    };
    const step = CRAFT_ROW_H + CRAFT_ROW_GAP;
    const max = Math.max(1, Math.floor((toggle.y - CRAFT_PANEL_TOP) / step));

    const craftable = this.craftableRecipes();
    const { nearBench, nearFire, craftingId } = this;
    const list = this.craftListOpen
      ? craftable
      : recommendRecipes(this.inventory, { nearBench, nearFire, craftingId }, Math.min(max, CRAFT_RECOMMENDED));
    const first = Math.round(Math.min(this.craftScroll, Math.max(0, list.length - max)));
    const shown = list.slice(first, first + max);

    // An empty open list still keeps one row's space, for its message.
    const top = toggle.y - Math.max(1, shown.length) * step;
    const rows = shown.map((recipe, i) => ({
      recipe,
      x: CRAFT_PANEL_X,
      y: top + i * step,
      w: CRAFT_PANEL_W,
      h: CRAFT_ROW_H,
    }));
    const panel = { x: CRAFT_PANEL_X, y: top - 18, w: CRAFT_PANEL_W, h: toggle.y + toggle.h - top + 18 };
    return { panel, toggle, rows, first, total: list.length, craftable: craftable.length };
  }

  private drawCrafting(H: number): void {
    const { ctx } = this;
    const { panel, toggle, rows, first, total, craftable } = this.craftPanel(H);
    const rowsTop = panel.y + 18;

    ctx.font = 'bold 10px "Courier New"';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.fillText(this.craftListOpen ? '⚒ ALL CRAFTS' : '⚒ RECOMMENDED', panel.x, rowsTop - 6);

    if (rows.length < total) {
      ctx.textAlign = 'right';
      ctx.font = '9px "Courier New"';
      ctx.fillText(`${first + 1}-${first + rows.length} of ${total}`, panel.x + panel.w, rowsTop - 6);

      // Scrollbar, in the margin between the rows and the screen edge.
      const trackH = toggle.y - CRAFT_ROW_GAP - rowsTop;
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.fillRect(panel.x - 7, rowsTop, 3, trackH);
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.fillRect(panel.x - 7, rowsTop + (trackH * first) / total, 3, (trackH * rows.length) / total);
    }

    if (rows.length === 0) {
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      this.pill(panel.x, rowsTop, panel.w, CRAFT_ROW_H, 6);
      ctx.fill();
      ctx.font = '10px "Courier New"';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.fillText('Nothing yet, go gather!', panel.x + panel.w / 2, rowsTop + CRAFT_ROW_H / 2);
    }

    this.drawCraftToggle(toggle, craftable);

    for (const { recipe, x, y, w, h } of rows) {
      const locationLocked = this.isLocationLocked(recipe);
      const affordable = canAfford(recipe, this.inventory) && !locationLocked;
      const isCrafting = this.craftingId === recipe.id;
      const busy = this.craftingId !== null;

      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      this.pill(x, y, w, h, 6);
      ctx.fill();

      // Progress fills the row left-to-right while this recipe is crafting.
      if (isCrafting) {
        ctx.save();
        this.pill(x, y, w, h, 6);
        ctx.clip();
        ctx.fillStyle = 'rgba(241,196,15,0.35)';
        ctx.fillRect(x, y, w * clamp01(this.craftingProgress), h);
        ctx.restore();
      }

      ctx.strokeStyle = isCrafting
        ? '#f1c40f'
        : affordable && !busy
          ? 'rgba(46,204,113,0.7)'
          : 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1.5;
      this.pill(x + 0.75, y + 0.75, w - 1.5, h - 1.5, 5);
      ctx.stroke();

      const dim = !affordable && !isCrafting;

      ctx.globalAlpha = dim ? 0.7 : 1;
      this.drawItemIcon(recipe.id, x + 20, y + h / 2, 26, recipe.icon);

      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.font = 'bold 11px "Courier New"';
      ctx.fillStyle = dim ? '#ccc' : '#fff';
      ctx.fillText(craftLabel(recipe), x + 36, y + h / 2 - 6);

      // Ingredients, red where the player is short. Icons rather than names,
      // and counts capped at what's needed, so three always fit in the row.
      let cx = x + 36;
      ctx.font = '10px "Courier New"';
      for (const [item, need] of Object.entries(recipe.cost)) {
        const have = this.inventory[item] ?? 0;
        // Drawn double-size and halved: sprites won't go this small themselves.
        ctx.save();
        ctx.translate(cx + 6, y + h / 2 + 8);
        ctx.scale(0.5, 0.5);
        this.drawItemIcon(item, 0, 0, 24);
        ctx.restore();
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.font = '10px "Courier New"';
        ctx.fillStyle = have >= need ? '#8ed99a' : '#e06b6b';
        const text = `${Math.min(have, need)}/${need}`;
        ctx.fillText(text, cx + 14, y + h / 2 + 8);
        cx += 14 + ctx.measureText(text).width + 6;
      }

      ctx.textAlign = 'right';
      ctx.font = '9px "Courier New"';
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.fillText(
        isCrafting ? `${Math.ceil(recipe.craftTime * (1 - this.craftingProgress))}s` : `${recipe.craftTime}s`,
        x + w - 8,
        y + h / 2 - 6,
      );

      // Padlock on bench/campfire recipes you're not standing near the
      // right structure for, so it's clear they're gated by location rather
      // than by materials.
      if (locationLocked) {
        ctx.font = '11px "Courier New"';
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.fillText('🔒', x + w - 27, y + h / 2 - 6);
      }

      ctx.globalAlpha = 1;
    }
  }

  /** The dropdown button under the crafting rows: how much is craftable, and an arrow for which way it opens. */
  private drawCraftToggle(t: Rect, craftable: number): void {
    const { ctx } = this;
    const hovered = this.pointerInside(t.x, t.y, t.w, t.h);
    ctx.fillStyle = hovered ? 'rgba(60,60,60,0.75)' : 'rgba(0,0,0,0.6)';
    this.pill(t.x, t.y, t.w, t.h, 6);
    ctx.fill();
    ctx.strokeStyle = hovered || this.craftListOpen ? 'rgba(241,196,15,0.8)' : 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 1.5;
    this.pill(t.x + 0.75, t.y + 0.75, t.w - 1.5, t.h - 1.5, 5);
    ctx.stroke();

    const cy = t.y + t.h / 2;
    ctx.font = 'bold 11px "Courier New"';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff';
    ctx.fillText(this.craftListOpen ? 'Show recommended' : `All crafts (${craftable})`, t.x + 10, cy + 1);

    // The list opens upward, so the arrow points up while it's shut.
    const ax = t.x + t.w - 16;
    const dir = this.craftListOpen ? 1 : -1;
    ctx.beginPath();
    ctx.moveTo(ax - 5, cy - 3 * dir);
    ctx.lineTo(ax + 5, cy - 3 * dir);
    ctx.lineTo(ax, cy + 3 * dir);
    ctx.closePath();
    ctx.fill();
  }

  /** Opens/closes the crafting dropdown if the click landed on its button. */
  handleCraftToggleClick(x: number, y: number): boolean {
    if (this.bookOpen || this.tradeOpen) return false; // Behind the open book
    if (!rectHas(this.craftPanel(this.canvas.height).toggle, x, y)) return false;
    this.craftListOpen = !this.craftListOpen;
    this.craftScroll = 0;
    return true;
  }

  /** Scrolls the open crafting list by `px` if the pointer is over it. Returns whether it took the scroll. */
  scrollCraftList(x: number, y: number, px: number): boolean {
    if (!this.craftListOpen || this.bookOpen || this.tradeOpen || this.bestiaryOpen || this.settingsMenu.isOpen()) return false;
    const { panel, rows, total } = this.craftPanel(this.canvas.height);
    if (!rectHas(panel, x, y)) return false;
    const max = total - rows.length;
    const from = Math.min(this.craftScroll, max);
    this.craftScroll = Math.max(0, Math.min(max, from + px / (CRAFT_ROW_H + CRAFT_ROW_GAP)));
    return true;
  }

  /**
   * The book tile in the top-right corner: a rounded block of timber with the
   * book cut into its face, labelled underneath with its shortcut.
   */
  private drawBookTile(W: number): void {
    const { ctx } = this;
    const t = this.bookButtonRect(W);
    const hovered = this.pointerInside(t.x, t.y, t.w, t.h);

    woodTile(ctx, t.x, t.y, t.w, t.h, { radius: 6, seed: 23, hover: hovered, active: this.bookOpen });
    drawCarvedBook(ctx, t.x + t.w / 2, t.y + t.h / 2 - 2, t.w - 12);

    this.drawTileLabel(t, 'Recipes', 'R');
  }

  /**
   * The caption under a corner tile: what it opens, then its key in a small
   * keycap — so a new player can tell the tiles apart without
   * opening each one.
   */
  private drawTileLabel(t: Rect, label: string, key: string): void {
    const { ctx } = this;
    const cx = t.x + t.w / 2;
    ctx.font = 'bold 9px "Courier New"';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.fillText(label, cx, t.y + t.h + 3);
    const capY = t.y + t.h + 14;
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fill(pixelRoundRect(cx - 6, capY, 12, 12, 2));
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1;
    ctx.strokeRect(cx - 5.5, capY + 0.5, 11, 11);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.textBaseline = 'middle';
    ctx.fillText(key, cx, capY + 6.5);
  }

  /** True when a recipe needs a bench/campfire the player isn't standing by. */
  private isLocationLocked(recipe: Recipe): boolean {
    return (!!recipe.requiresBench && !this.nearBench) || (!!recipe.requiresCampfire && !this.nearFire);
  }

  // ── Settings ───────────────────────────────────────────────────────────────

  /** The cog tile that opens the settings menu, styled to match the others. */
  private drawSettingsTile(W: number): void {
    const { ctx } = this;
    const t = this.settingsButtonRect(W);
    const hovered = this.pointerInside(t.x, t.y, t.w, t.h);

    woodTile(ctx, t.x, t.y, t.w, t.h, { radius: 6, seed: 83, hover: hovered, active: this.settingsMenu.isOpen() });
    drawCarvedCog(ctx, t.x + t.w / 2, t.y + t.h / 2 - 1, t.w - 8);

    this.drawTileLabel(t, 'Settings', 'O');
  }

  /** Opens/closes the settings menu. Opening it closes the other full-screen panels. */
  toggleSettings(): void {
    if (this.settingsMenu.isOpen()) {
      this.settingsMenu.close();
      return;
    }
    this.bookOpen = false;
    this.bestiaryOpen = false;
    this.tradeOpen = false;
    this.guideOpen = false;
    this.settingsMenu.show();
  }

  closeSettings(): void {
    this.settingsMenu.close();
  }

  isSettingsOpen(): boolean {
    return this.settingsMenu.isOpen();
  }

  /** The settings tile, and every click while the menu is open. Returns true when the click was spent. */
  handleSettingsClick(x: number, y: number): boolean {
    const W = this.canvas.width;
    if (rectHas(this.settingsButtonRect(W), x, y)) {
      this.toggleSettings();
      return true;
    }
    if (!this.settingsMenu.isOpen()) return false;
    this.settingsMenu.handleClick(x, y, W, this.canvas.height);
    return true;
  }

  /** The mouse button came up — lets go of a volume slider, if one was held. */
  endSettingsDrag(): void {
    this.settingsMenu.endDrag();
  }

  /** The optional FPS counter, in a small plate just above the clock. */
  private drawFps(W: number, H: number): void {
    const now = performance.now();
    const dt = now - this.lastFrameAt;
    this.lastFrameAt = now;
    // A long gap is a backgrounded tab or a death cinematic, not a slow frame.
    if (dt < 1000) this.frameMs = this.frameMs === 0 ? dt : this.frameMs + (dt - this.frameMs) * 0.05;
    if (!settings.fps || this.frameMs === 0) return;

    const { ctx } = this;
    const w = 64;
    const h = 20;
    const x = W - w - 12;
    const y = H - 42 - 6 - h;
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    this.pill(x, y, w, h, 6);
    ctx.fill();
    ctx.font = 'bold 11px "Courier New"';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ccc';
    ctx.fillText(`${Math.round(1000 / this.frameMs)} FPS`, x + w / 2, y + h / 2 + 1);
  }

  // ── Recipe book ────────────────────────────────────────────────────────────

  /** Opens/closes the full recipe catalogue. Opening it closes the bestiary/trading post — only one full-screen panel at a time. */
  toggleRecipeBook(): void {
    this.bookOpen = !this.bookOpen;
    if (this.bookOpen) {
      this.bestiaryOpen = false;
      this.tradeOpen = false;
      this.guideOpen = false;
      this.settingsMenu.close();
    }
  }

  closeRecipeBook(): void {
    this.bookOpen = false;
  }

  isRecipeBookOpen(): boolean {
    return this.bookOpen;
  }

  /**
   * The frame every leather book (recipe book, trading post) is laid out
   * in: the cover panel, a two-page spread under a `headerH` band of cover
   * text, and the close/prev/next tabs. `topTabsH` reserves room above the
   * cover for bookmark tabs, so the whole thing stays centred on screen.
   */
  private bookFrame(
    W: number,
    H: number,
    maxW: number,
    maxH: number,
    headerH: number,
    topTabsH = 0,
  ): { panel: Rect; close: Rect; prev: Rect; next: Rect; left: Rect; right: Rect; navY: number } {
    const panelW = Math.min(maxW, W - 80);
    const panelH = Math.min(maxH, H - 80 - topTabsH);
    const px = Math.round((W - panelW) / 2);
    const py = Math.round((H - panelH + topTabsH) / 2);

    const pad = 22;
    const gutter = 14;
    const navH = 30;
    const pageW = (panelW - pad * 2 - gutter) / 2;
    const pageH = panelH - pad * 2 - headerH - navH;

    const left: Rect = { x: px + pad, y: py + pad + headerH, w: pageW, h: pageH };
    const right: Rect = { x: left.x + pageW + gutter, y: left.y, w: pageW, h: pageH };
    const navY = py + panelH - pad - 22;

    return {
      panel: { x: px, y: py, w: panelW, h: panelH },
      close: { x: px + panelW - pad - 22, y: py + 12, w: 22, h: 22 },
      prev: { x: px + panelW / 2 - 66, y: navY, w: 34, h: 22 },
      next: { x: px + panelW / 2 + 32, y: navY, w: 34, h: 22 },
      left,
      right,
      navY,
    };
  }

  /** Both cream pages plus the shadow pooling into them at the fold. */
  private drawBookSpread(left: Rect, right: Rect, seed: number): void {
    const { ctx } = this;
    drawPageSheet(ctx, left.x, left.y, left.w, left.h, seed);
    drawPageSheet(ctx, right.x, right.y, right.w, right.h, seed + 1);
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = LEATHER.spine;
    ctx.fillRect(left.x + left.w - 5, left.y, 5, left.h);
    ctx.fillRect(right.x, right.y, 5, right.h);
    ctx.globalAlpha = 1;
  }

  /** A leather tab with a centred glyph or word — the books' close/prev/next/stepper controls. */
  private drawLeatherButton(r: Rect, label: string, opts: { active?: boolean; font?: string } = {}): void {
    const { ctx } = this;
    const hover = this.pointerInside(r.x, r.y, r.w, r.h);
    drawLeatherTab(ctx, r.x, r.y, r.w, r.h, { hover: hover || !!opts.active });
    ctx.font = opts.font ?? 'bold 11px "Courier New"';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = hover || opts.active ? LEATHER.page : LEATHER.stitch;
    ctx.fillText(label, r.x + r.w / 2, r.y + r.h / 2 + 1);
  }

  /**
   * The faint "how to use this" note for a book, in the nav strip's
   * left-hand corner on the cover (wrapped to fit before `maxX`, where the
   * centred controls start) — rather than under the cover, where it would
   * land on the hotbar.
   */
  private drawBookHint(panel: Rect, navY: number, maxX: number, text: string): void {
    const { ctx } = this;
    const x = panel.x + 28;
    ctx.font = '9px "Courier New"';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = LEATHER.stitchDark;
    const lines = wrapText(ctx, text, Math.max(60, maxX - x - 12)).slice(0, 2);
    const lineH = 11;
    let y = navY + 11 - ((lines.length - 1) * lineH) / 2;
    for (const line of lines) {
      ctx.fillText(line, x, y);
      y += lineH;
    }
  }

  /**
   * The recipe book: a bookmark tab per category above the cover, and that
   * category's items as ruled rows down both pages — one row per item, with
   * the same columns everywhere (icon, name + status line, ingredients) so
   * the eye can run straight down a page. A category too long for one
   * spread spills onto more (see recipeSpread), so new items never squeeze
   * rows below a readable height. One place for both drawing and hit-tests.
   */
  private recipeBookLayout(W: number, H: number): {
    panel: Rect;
    close: Rect;
    prev: Rect;
    next: Rect;
    left: Rect;
    right: Rect;
    columnH: number;
    tabs: (Rect & { index: number })[];
    spread: number;
    spreadCount: number;
    pageNumber: number;
    pageCount: number;
    entries: (Rect & { itemId: string; recipe: Recipe | null; row: number })[];
  } {
    const tabsH = 26;
    const f = this.bookFrame(W, H, 900, 620, 40, tabsH);

    const columnH = 22;
    const minRowH = 44;
    const maxRowH = 66;
    const usable = f.left.h - columnH - 6;
    const rowsPerPage = Math.max(1, Math.floor(usable / minRowH));
    const perSpread = rowsPerPage * 2;
    const spreadsOf = (items: string[]): number => Math.max(1, Math.ceil(items.length / perSpread));

    const category = RECIPE_BOOK_CATEGORIES[this.recipeCategoryIndex];
    const spreadCount = spreadsOf(category.items);
    const spread = Math.min(this.recipeSpread, spreadCount - 1);
    const items = category.items.slice(spread * perSpread, (spread + 1) * perSpread);
    const leftCount = Math.min(rowsPerPage, Math.ceil(items.length / 2));
    const rowH = Math.max(minRowH, Math.min(maxRowH, Math.floor(usable / Math.max(1, leftCount))));
    const rowsTop = f.left.y + columnH;

    const entries = items.map((itemId, i) => {
      const inLeft = i < leftCount;
      const page = inLeft ? f.left : f.right;
      const row = inLeft ? i : i - leftCount;
      return { itemId, recipe: RECIPES_BY_ID[itemId] ?? null, row, x: page.x, y: rowsTop + row * rowH, w: page.w, h: rowH };
    });

    // Overall page counter across every category's spreads.
    let pageNumber = 0;
    let pageCount = 0;
    RECIPE_BOOK_CATEGORIES.forEach((c, i) => {
      if (i === this.recipeCategoryIndex) pageNumber = pageCount + spread + 1;
      pageCount += spreadsOf(c.items);
    });

    const n = RECIPE_BOOK_CATEGORIES.length;
    const tabInset = 26;
    const tabGap = 4;
    const tabW = (f.panel.w - tabInset * 2 - tabGap * (n - 1)) / n;
    const tabs = RECIPE_BOOK_CATEGORIES.map((_, index) => ({
      index,
      x: f.panel.x + tabInset + index * (tabW + tabGap),
      y: f.panel.y - tabsH,
      w: tabW,
      h: tabsH + 6,
    }));

    return { ...f, columnH, tabs, spread, spreadCount, pageNumber, pageCount, entries };
  }

  /** Steps the recipe book one spread forward/back, rolling over into the neighbouring category. */
  private flipRecipePage(dir: 1 | -1): void {
    const { spread, spreadCount } = this.recipeBookLayout(this.canvas.width, this.canvas.height);
    const n = RECIPE_BOOK_CATEGORIES.length;
    if (dir > 0) {
      if (spread + 1 < spreadCount) {
        this.recipeSpread = spread + 1;
      } else {
        this.recipeCategoryIndex = (this.recipeCategoryIndex + 1) % n;
        this.recipeSpread = 0;
      }
    } else if (spread > 0) {
      this.recipeSpread = spread - 1;
    } else {
      this.recipeCategoryIndex = (this.recipeCategoryIndex - 1 + n) % n;
      // Land on the previous category's last spread; recipeBookLayout clamps it.
      this.recipeSpread = Number.MAX_SAFE_INTEGER;
    }
    // Normalise the clamp right away so the next flip starts from a real index.
    this.recipeSpread = this.recipeBookLayout(this.canvas.width, this.canvas.height).spread;
  }

  /**
   * A bookmark ribbon poking up from the top of a book's cover. The
   * selected one is cream (a page peeking out) and stands a little taller.
   * Drawn before the cover, which then overlaps its root.
   */
  private drawBookmark(r: Rect, label: string, active: boolean): void {
    const { ctx } = this;
    const hover = this.pointerInside(r.x, r.y, r.w, r.h);
    const lift = active ? 4 : hover ? 2 : 0;
    const x = Math.round(r.x);
    const y = Math.round(r.y - lift);
    const w = Math.round(r.w);
    const h = Math.round(r.h + lift);

    ctx.fillStyle = active ? LEATHER.pageDark : LEATHER.edge;
    ctx.fill(pixelRoundRect(x, y, w, h, 4));
    ctx.fillStyle = active ? LEATHER.page : hover ? LEATHER.coverLight : LEATHER.coverDark;
    ctx.fill(pixelRoundRect(x + 1, y + 1, w - 2, h - 2, 3));

    let size = 10;
    ctx.font = `bold ${size}px "Courier New"`;
    while (size > 7 && ctx.measureText(label).width > w - 8) {
      size--;
      ctx.font = `bold ${size}px "Courier New"`;
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = active ? LEATHER.ink : hover ? LEATHER.page : LEATHER.stitch;
    // Centred on the part that shows above the cover (its bottom 6px tuck under).
    ctx.fillText(label, x + w / 2, y + (h - 6) / 2 + 1);
  }

  /** Column geometry shared by a recipe row and its page's column headings. */
  private recipeRowColumns(x: number, w: number, h: number): { iconSize: number; nameX: number; cellW: number; ingX: number } {
    const iconSize = Math.min(34, h - 12);
    const nameX = x + 16 + iconSize + 10;
    const cellW = Math.max(42, Math.min(54, Math.floor((w - 170) / 3)));
    const ingX = x + w - 8 - cellW * 3;
    return { iconSize, nameX, cellW, ingX };
  }

  private drawRecipeBook(W: number, H: number): void {
    if (!this.bookOpen) return;
    const { ctx } = this;
    const layout = this.recipeBookLayout(W, H);
    const { panel, close, prev, next, left, right, columnH, tabs, entries } = layout;
    const category = RECIPE_BOOK_CATEGORIES[this.recipeCategoryIndex];

    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(0, 0, W, H);

    for (const t of tabs) {
      const c = RECIPE_BOOK_CATEGORIES[t.index];
      this.drawBookmark(t, c.short ?? c.name, t.index === this.recipeCategoryIndex);
    }

    drawLeatherCover(ctx, panel.x, panel.y, panel.w, panel.h, { seed: 71 });

    // Category name and tagline on the bare cover, in the stitch-thread tones.
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 18px "Courier New"';
    ctx.fillStyle = LEATHER.stitch;
    const heading = layout.spreadCount > 1 ? `${category.name.toUpperCase()} (${layout.spread + 1}/${layout.spreadCount})` : category.name.toUpperCase();
    ctx.fillText(heading, panel.x + panel.w / 2, panel.y + 28);
    ctx.font = 'italic 11px "Courier New"';
    ctx.fillStyle = LEATHER.stitchDark;
    ctx.fillText(category.tagline, panel.x + panel.w / 2, panel.y + 47);

    this.drawBookSpread(left, right, 3 + this.recipeCategoryIndex * 2);

    // Column headings over each page that has rows on it.
    for (const page of [left, right]) {
      const first = entries.find((e) => e.x === page.x);
      if (!first) continue;
      const anyRecipe = entries.some((e) => e.x === page.x && e.recipe);
      const { nameX, ingX, cellW } = this.recipeRowColumns(page.x, page.w, first.h);
      ctx.font = 'bold 9px "Courier New"';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = LEATHER.inkDim;
      ctx.textAlign = 'left';
      ctx.fillText('ITEM', nameX, page.y + columnH / 2 + 1);
      ctx.textAlign = 'center';
      ctx.fillText(anyRecipe ? 'INGREDIENTS (HAVE/NEED)' : 'WHERE TO FIND IT', anyRecipe ? ingX + (cellW * 3) / 2 : page.x + page.w - 80, page.y + columnH / 2 + 1);
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = LEATHER.ink;
      ctx.fillRect(page.x + 8, page.y + columnH - 2, page.w - 16, 1);
      ctx.globalAlpha = 1;
    }

    for (const entry of entries) this.drawRecipeRow(entry);

    this.drawLeatherButton(close, '✕');
    this.drawLeatherButton(prev, '‹', { font: 'bold 14px "Courier New"' });
    this.drawLeatherButton(next, '›', { font: 'bold 14px "Courier New"' });
    ctx.font = '10px "Courier New"';
    ctx.textAlign = 'center';
    ctx.fillStyle = LEATHER.stitch;
    ctx.fillText(`${layout.pageNumber} / ${layout.pageCount}`, panel.x + panel.w / 2, prev.y + prev.h / 2 + 1);

    this.drawBookHint(panel, prev.y, prev.x, 'Click a green-marked row to craft it. Hover a row for details. R or Esc closes.');
  }

  /** One item's ruled row in the recipe book — see recipeBookLayout for the columns. */
  private drawRecipeRow(entry: Rect & { itemId: string; recipe: Recipe | null; row: number }): void {
    const { ctx } = this;
    const { itemId, recipe, row, x, y, w, h } = entry;
    const affordable = !!recipe && canAfford(recipe, this.inventory);
    const locked = !!recipe && this.isLocationLocked(recipe);
    const isCrafting = !!recipe && this.craftingId === recipe.id;
    const ready = !!recipe && affordable && !locked;
    const craftable = ready && this.craftingId === null;
    const hovered = this.pointerInside(x, y, w, h);
    const { iconSize, nameX, cellW, ingX } = this.recipeRowColumns(x, w, h);

    // Alternate rows get a faint wash, so each row reads as its own band.
    if (row % 2 === 1) {
      ctx.globalAlpha = 0.45;
      ctx.fillStyle = LEATHER.pageShade;
      ctx.fillRect(x + 6, y, w - 12, h);
      ctx.globalAlpha = 1;
    }
    if (hovered) {
      ctx.globalAlpha = craftable ? 0.35 : 0.2;
      ctx.fillStyle = craftable ? LEATHER.good : LEATHER.pageDark;
      ctx.fillRect(x + 6, y, w - 12, h);
      ctx.globalAlpha = 1;
    }
    if (isCrafting) {
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = LEATHER.gold;
      ctx.fillRect(x + 6, y, (w - 12) * clamp01(this.craftingProgress), h);
      ctx.globalAlpha = 1;
    }

    // Ruled line under the row.
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = LEATHER.ink;
    ctx.fillRect(x + 8, y + h - 1, w - 16, 1);
    ctx.globalAlpha = 1;

    // Status mark down the row's left edge: green = craft now, gold =
    // crafting, rust = right ingredients but wrong place.
    const mark = isCrafting ? LEATHER.gold : ready ? LEATHER.good : affordable && locked ? LEATHER.bad : null;
    if (mark) {
      ctx.fillStyle = mark;
      ctx.fillRect(x + 7, y + 4, 4, h - 9);
    }

    const cy = y + h / 2;
    ctx.globalAlpha = recipe && !affordable && !isCrafting ? 0.55 : 1;
    this.drawItemIcon(itemId, x + 16 + iconSize / 2, cy, iconSize, recipe?.icon);
    ctx.globalAlpha = 1;

    const name = recipe ? craftLabel(recipe) : itemDisplayName(itemId);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 13px "Courier New"';
    ctx.fillStyle = LEATHER.ink;

    if (!recipe) {
      // No recipe: the name, then a field note on where it comes from,
      // wrapped across the rest of the row.
      ctx.fillText(name, nameX, y + 13);
      ctx.font = 'italic 10px "Courier New"';
      ctx.fillStyle = LEATHER.inkDim;
      const lines = wrapText(ctx, noteFor(itemId), x + w - 10 - nameX);
      const maxLines = Math.max(1, Math.floor((h - 26) / 12));
      let ny = y + 27;
      for (const line of lines.slice(0, maxLines)) {
        ctx.fillText(line, nameX, ny);
        ny += 12;
      }
      return;
    }

    ctx.fillText(name, nameX, cy - 8);

    // Status line: what's stopping you (or not), plus the craft time.
    let status: string;
    let statusColor: string;
    if (isCrafting) {
      status = `Crafting… ${Math.round(clamp01(this.craftingProgress) * 100)}%`;
      statusColor = LEATHER.gold;
    } else if (locked) {
      status = recipe.requiresBench ? 'Needs a crafting bench' : 'Needs a campfire';
      statusColor = LEATHER.bad;
    } else if (!affordable) {
      status = 'Missing ingredients';
      statusColor = LEATHER.inkDim;
    } else {
      status = 'Ready to craft';
      statusColor = LEATHER.good;
    }
    let sx = nameX;
    const station = recipe.requiresBench ? CRAFTING_BENCH_ID : recipe.requiresCampfire ? 'campfire' : null;
    if (station) {
      this.drawItemIcon(station, sx + 7, cy + 9, 14);
      sx += 18;
    }
    ctx.font = 'bold 10px "Courier New"';
    ctx.fillStyle = statusColor;
    ctx.fillText(status, sx, cy + 9);
    const statusW = ctx.measureText(status).width;
    ctx.font = '10px "Courier New"';
    ctx.fillStyle = LEATHER.inkDim;
    if (sx + statusW + 40 < ingX) ctx.fillText(`· ${recipe.craftTime}s`, sx + statusW + 6, cy + 9);

    // Ingredients: one fixed-width cell each, icon over a have/need count,
    // right-aligned so every row's ingredients line up in the same columns.
    const cost = Object.entries(recipe.cost);
    const cells = Math.max(3, cost.length);
    const cw = (cellW * 3) / cells;
    const ingIcon = Math.min(24, h - 26, cw - 10);
    cost.forEach(([item, need], i) => {
      const have = this.inventory[item] ?? 0;
      const ccx = ingX + cw * (cells - cost.length + i) + cw / 2;
      this.drawItemIcon(item, ccx, cy - 7, ingIcon, '▪');
      ctx.textAlign = 'center';
      ctx.font = 'bold 10px "Courier New"';
      ctx.fillStyle = have >= need ? LEATHER.good : LEATHER.bad;
      ctx.fillText(`${have > 999 ? '999+' : have}/${need}`, ccx, cy + 14);
    });
  }

  /**
   * Click handling for the book chrome: the corner button toggles it, the ✕
   * and any click off the panel close it, and the tabs flip between
   * categories. Returns true when the click was spent on chrome; clicks
   * *inside* the open book return false so they can still be tested against
   * recipe entries (see hitTestCraft).
   */
  handleRecipeBookClick(x: number, y: number): boolean {
    const button = this.bookButtonRect(this.canvas.width);
    if (rectHas(button, x, y)) {
      this.toggleRecipeBook();
      return true;
    }
    if (!this.bookOpen) return false;

    const { panel, close, prev, next, tabs } = this.recipeBookLayout(this.canvas.width, this.canvas.height);
    // Bookmarks first: they stick out above the cover, outside `panel`.
    const tab = tabs.find((t) => rectHas(t, x, y));
    if (tab) {
      this.recipeCategoryIndex = tab.index;
      this.recipeSpread = 0;
      return true;
    }
    if (rectHas(close, x, y) || !rectHas(panel, x, y)) {
      this.bookOpen = false;
      return true;
    }
    if (rectHas(prev, x, y)) {
      this.flipRecipePage(-1);
      return true;
    }
    if (rectHas(next, x, y)) {
      this.flipRecipePage(1);
      return true;
    }
    return false;
  }

  /**
   * Called with a canvas click. Returns the recipe id to craft if the click
   * landed on a startable recipe — either a corner row or an entry in the
   * open book — or null to let the click fall through to the game. Entries
   * with no recipe (see recipeBookLayout) are never craftable, so a click on
   * one just falls out the bottom of the loop.
   */
  hitTestCraft(x: number, y: number): string | null {
    if (this.craftingId !== null) return null; // One craft at a time
    if (this.tradeOpen) return null; // The panel is behind the trading post

    const targets: (Rect & { recipe: Recipe | null })[] = this.bookOpen
      ? this.recipeBookLayout(this.canvas.width, this.canvas.height).entries
      : this.craftPanel(this.canvas.height).rows;

    for (const target of targets) {
      if (!rectHas(target, x, y)) continue;
      if (!target.recipe) return null;
      if (this.isLocationLocked(target.recipe)) return null;
      return canAfford(target.recipe, this.inventory) ? target.recipe.id : null;
    }
    return null;
  }

  /**
   * True if the click landed on crafting UI (used to swallow it so it doesn't
   * also swing at whatever is behind the panel). While the book is open that
   * includes its dimmed backdrop — the whole screen belongs to the book.
   */
  isOverCrafting(x: number, y: number): boolean {
    if (this.bookOpen) return true;
    if (this.tradeOpen) return false; // Let the trading post have the click
    return (
      rectHas(this.bookButtonRect(this.canvas.width), x, y) ||
      rectHas(this.craftPanel(this.canvas.height).panel, x, y)
    );
  }

  // ── How to play ────────────────────────────────────────────────────────────
  // The guide: one bookmark and one two-page spread per entry in GUIDE_PAGES,
  // in the same leather book as the others. All of its words live in guide.ts.

  /** Opens/closes the guide. Opening it closes the other full-screen panels. */
  toggleGuide(): void {
    this.guideOpen = !this.guideOpen;
    if (!this.guideOpen) return;
    this.bookOpen = false;
    this.bestiaryOpen = false;
    this.tradeOpen = false;
    this.settingsMenu.close();
    this.hints.did('guide');
  }

  closeGuide(): void {
    this.guideOpen = false;
  }

  private drawGuideTile(W: number): void {
    const { ctx } = this;
    const t = this.guideButtonRect(W);
    woodTile(ctx, t.x, t.y, t.w, t.h, { radius: 6, seed: 67, hover: this.pointerInside(t.x, t.y, t.w, t.h), active: this.guideOpen });
    drawCarvedQuestion(ctx, t.x + t.w / 2, t.y + t.h / 2 - 1, t.w - 8);
    this.drawTileLabel(t, 'Guide', 'H');
  }

  private guideLayout(W: number, H: number): ReturnType<HUD['bookFrame']> & { tabs: Rect[] } {
    const tabsH = 26;
    const f = this.bookFrame(W, H, 900, 580, 40, tabsH);
    const inset = 26;
    const gap = 4;
    const n = GUIDE_PAGES.length;
    const w = (f.panel.w - inset * 2 - gap * (n - 1)) / n;
    const tabs = GUIDE_PAGES.map((_, i) => ({ x: f.panel.x + inset + i * (w + gap), y: f.panel.y - tabsH, w, h: tabsH + 6 }));
    return { ...f, tabs };
  }

  private drawGuide(W: number, H: number): void {
    if (!this.guideOpen) return;
    const { ctx } = this;
    const { panel, close, prev, next, left, right, tabs } = this.guideLayout(W, H);
    const page = GUIDE_PAGES[this.guidePage];

    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(0, 0, W, H);
    tabs.forEach((t, i) => this.drawBookmark(t, GUIDE_PAGES[i].name, i === this.guidePage));
    drawLeatherCover(ctx, panel.x, panel.y, panel.w, panel.h, { seed: 53 });

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 18px "Courier New"';
    ctx.fillStyle = LEATHER.stitch;
    ctx.fillText(page.name.toUpperCase(), panel.x + panel.w / 2, panel.y + 28);
    ctx.font = 'italic 11px "Courier New"';
    ctx.fillText(page.tagline, panel.x + panel.w / 2, panel.y + 47);

    this.drawBookSpread(left, right, 31 + this.guidePage * 2);
    this.drawGuideSections(left, page.left);
    this.drawGuideSections(right, page.right);

    this.drawLeatherButton(close, '✕');
    this.drawLeatherButton(prev, '‹', { font: 'bold 14px "Courier New"' });
    this.drawLeatherButton(next, '›', { font: 'bold 14px "Courier New"' });
    ctx.font = '10px "Courier New"';
    ctx.textAlign = 'center';
    ctx.fillStyle = LEATHER.stitch;
    ctx.fillText(`${this.guidePage + 1} / ${GUIDE_PAGES.length}`, panel.x + panel.w / 2, prev.y + prev.h / 2 + 1);
    this.drawBookHint(panel, prev.y, prev.x, 'Click a bookmark to change page. H or Esc closes.');
  }

  /** One page's sections, in the largest text that fits the page. */
  private drawGuideSections(page: Rect, sections: GuideSection[]): void {
    const { ctx } = this;
    const pad = 18;
    const w = page.w - pad * 2;
    let size = 13;
    let wrapped: { heading: string; lines: string[][] }[] = [];
    let lineH = 0;
    for (; ; size--) {
      const font = `${size}px "Courier New"`;
      lineH = size + 6;
      wrapped = sections.map((s) => ({ heading: s.heading, lines: s.lines.map((l) => this.wrapKeyText(l, font, w)) }));
      const h = wrapped.reduce((sum, s) => sum + 40 + s.lines.reduce((n, l) => n + l.length * lineH + 5, 0), 0);
      if (h <= page.h - 12 || size <= 9) break;
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(page.x, page.y, page.w, page.h);
    ctx.clip();
    const x = page.x + pad;
    let y = page.y + 24;
    for (const s of wrapped) {
      ctx.font = `bold ${size + 1}px "Courier New"`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = LEATHER.ink;
      ctx.fillText(s.heading, x, y);
      ctx.globalAlpha = 0.4;
      ctx.fillRect(x, Math.round(y + 10), w, 1);
      ctx.globalAlpha = 1;
      y += 26;
      for (const item of s.lines) {
        for (const line of item) {
          this.drawKeyText(line, x, y, `${size}px "Courier New"`, LEATHER.ink, LEATHER.coverDark);
          y += lineH;
        }
        y += 5;
      }
      y += 14;
    }
    ctx.restore();
  }

  /** The guide's tile, and every click while it's open. Returns true when the click was spent. */
  handleGuideClick(x: number, y: number): boolean {
    const W = this.canvas.width;
    if (rectHas(this.guideButtonRect(W), x, y)) {
      this.toggleGuide();
      return true;
    }
    if (!this.guideOpen) return false;
    const { panel, close, prev, next, tabs } = this.guideLayout(W, this.canvas.height);
    const n = GUIDE_PAGES.length;
    const tab = tabs.findIndex((t) => rectHas(t, x, y));
    if (tab >= 0) this.guidePage = tab;
    else if (rectHas(close, x, y) || !rectHas(panel, x, y)) this.guideOpen = false;
    else if (rectHas(prev, x, y)) this.guidePage = (this.guidePage + n - 1) % n;
    else if (rectHas(next, x, y)) this.guidePage = (this.guidePage + 1) % n;
    return true;
  }

  // ── Animal compendium ──────────────────────────────────────────────────────
  // A field-journal-styled book (leather cover, cream pages — see wood.ts's
  // LEATHER chrome) describing the game's fauna, one animal per page-spread.
  // Deliberately a different material from the recipe book's wooden panel, so
  // the two read as distinct objects rather than the same UI reskinned.

  /** Opens/closes the compendium. Opening it closes the recipe book/trading post — only one full-screen panel at a time. */
  toggleBestiary(): void {
    this.bestiaryOpen = !this.bestiaryOpen;
    if (this.bestiaryOpen) {
      this.bookOpen = false;
      this.tradeOpen = false;
      this.guideOpen = false;
      this.settingsMenu.close();
    }
  }

  closeBestiary(): void {
    this.bestiaryOpen = false;
  }

  isBestiaryOpen(): boolean {
    return this.bestiaryOpen;
  }

  /** Screen rect of the compendium's button — just left of the recipe book tile, same size. */
  private bestiaryButtonRect(W: number): Rect {
    const book = this.bookButtonRect(W);
    return { x: book.x - 8 - BOOK_TILE, y: book.y, w: BOOK_TILE, h: BOOK_TILE };
  }

  /** The paw-stamped wooden tile that opens the compendium, styled to match drawBookTile. */
  private drawBestiaryTile(W: number): void {
    const { ctx } = this;
    const t = this.bestiaryButtonRect(W);
    const hovered = this.pointerInside(t.x, t.y, t.w, t.h);

    woodTile(ctx, t.x, t.y, t.w, t.h, { radius: 6, seed: 41, hover: hovered, active: this.bestiaryOpen });
    drawCarvedPaw(ctx, t.x + t.w / 2, t.y + t.h / 2 - 1, t.w - 14);

    this.drawTileLabel(t, 'Animals', 'B');
  }

  /** Screen rect of the trading post's button — just left of the compendium tile, same size. */
  private tradeButtonRect(W: number): Rect {
    const bestiary = this.bestiaryButtonRect(W);
    return { x: bestiary.x - 8 - BOOK_TILE, y: bestiary.y, w: BOOK_TILE, h: BOOK_TILE };
  }

  /** The market-stand-stamped wooden tile that opens the trading post, styled to match drawBookTile/drawBestiaryTile. */
  private drawTradeTile(W: number): void {
    const { ctx } = this;
    const t = this.tradeButtonRect(W);
    const hovered = this.pointerInside(t.x, t.y, t.w, t.h);

    woodTile(ctx, t.x, t.y, t.w, t.h, { radius: 6, seed: 59, hover: hovered, active: this.tradeOpen });
    drawCarvedStand(ctx, t.x + t.w / 2, t.y + t.h / 2 - 1, t.w - 14);

    this.drawTileLabel(t, 'Trade', 'V');
  }

  /**
   * The book's outer panel plus its two-page spread and nav tabs, all in one
   * place so the renderer and the click hit-test agree (same reasoning as
   * bookLayout). One entry from ANIMALS is shown per spread: a portrait page
   * on the left, its write-up on the right.
   */
  private bestiaryLayout(W: number, H: number): {
    panel: Rect;
    close: Rect;
    prev: Rect;
    next: Rect;
    left: Rect;
    right: Rect;
  } {
    const panelW = Math.min(820, W - 80);
    const panelH = Math.min(560, H - 80);
    const px = Math.round((W - panelW) / 2);
    const py = Math.round((H - panelH) / 2);

    const pad = 22;
    const gutter = 14;
    const titleH = 26;
    const navH = 30;
    const pageW = (panelW - pad * 2 - gutter) / 2;
    const pageH = panelH - pad * 2 - titleH - navH;

    const left: Rect = { x: px + pad, y: py + pad + titleH, w: pageW, h: pageH };
    const right: Rect = { x: left.x + pageW + gutter, y: left.y, w: pageW, h: pageH };
    const navY = py + panelH - pad - 22;

    return {
      panel: { x: px, y: py, w: panelW, h: panelH },
      close: { x: px + panelW - pad - 22, y: py + 10, w: 22, h: 22 },
      prev: { x: px + panelW / 2 - 66, y: navY, w: 34, h: 22 },
      next: { x: px + panelW / 2 + 32, y: navY, w: 34, h: 22 },
      left,
      right,
    };
  }

  private drawBestiary(W: number, H: number): void {
    if (!this.bestiaryOpen) return;
    const { ctx } = this;
    const { panel, close, prev, next, left, right } = this.bestiaryLayout(W, H);
    const entry = ANIMALS[this.bestiaryPage];

    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(0, 0, W, H);

    drawLeatherCover(ctx, panel.x, panel.y, panel.w, panel.h, { seed: 11 });

    ctx.font = 'bold 15px "Courier New"';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = LEATHER.stitch;
    ctx.fillText('ANIMAL COMPENDIUM', panel.x + panel.w / 2, panel.y + 24);

    drawPageSheet(ctx, left.x, left.y, left.w, left.h, 3);
    drawPageSheet(ctx, right.x, right.y, right.w, right.h, 4);

    // Shadow pooling into both pages at the fold between them.
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = LEATHER.spine;
    ctx.fillRect(left.x + left.w - 5, left.y, 5, left.h);
    ctx.fillRect(right.x, right.y, 5, right.h);
    ctx.globalAlpha = 1;

    // Left page: portrait, name, tagline, and a hand-ruled underline.
    const portraitCY = left.y + left.h * 0.36;
    this.drawAnimalPortrait(entry.id, left.x + left.w / 2, portraitCY, Math.min(left.w, left.h) * 0.5);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.font = 'bold 19px "Courier New"';
    ctx.fillStyle = LEATHER.ink;
    const nameY = left.y + left.h * 0.68;
    ctx.fillText(entry.name.toUpperCase(), left.x + left.w / 2, nameY);

    ctx.font = 'italic 12px "Courier New"';
    ctx.fillStyle = LEATHER.inkDim;
    ctx.fillText(entry.tagline, left.x + left.w / 2, nameY + 20);

    ctx.globalAlpha = 0.5;
    ctx.fillStyle = LEATHER.inkDim;
    ctx.fillRect(left.x + left.w * 0.2, nameY + 30, left.w * 0.6, 1);
    ctx.globalAlpha = 1;

    // Right page: the write-up, word-wrapped to the page width, plus a
    // rarity strip under the fish entry's text (see drawFishRarityStrip).
    // Clipped to the page rect as a backstop — the panel's sized to fit
    // every entry's text (checked when writing it), but a clip means a
    // future edit that runs long bleeds off the bottom of its own page
    // rather than into the nav strip below it.
    ctx.save();
    ctx.beginPath();
    ctx.rect(right.x, right.y, right.w, right.h);
    ctx.clip();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = '12px "Courier New"';
    const textPad = 16;
    let ty = right.y + 22;
    for (const para of entry.paragraphs) {
      for (const line of wrapText(ctx, para, right.w - textPad * 2)) {
        ctx.fillStyle = LEATHER.ink;
        ctx.fillText(line, right.x + textPad, ty);
        ty += 16;
      }
      ty += 9;
    }
    if (entry.id === 'fish') this.drawFishRarityStrip(right.x + textPad, ty, right.w - textPad * 2);
    ctx.restore();

    // Prev/next/close tabs, plus a page counter sitting in the gap between
    // prev and next.
    const hoverClose = this.pointerInside(close.x, close.y, close.w, close.h);
    drawLeatherTab(ctx, close.x, close.y, close.w, close.h, { hover: hoverClose });
    ctx.font = 'bold 11px "Courier New"';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = hoverClose ? LEATHER.page : LEATHER.stitch;
    ctx.fillText('✕', close.x + close.w / 2, close.y + close.h / 2 + 1);

    const hoverPrev = this.pointerInside(prev.x, prev.y, prev.w, prev.h);
    drawLeatherTab(ctx, prev.x, prev.y, prev.w, prev.h, { hover: hoverPrev });
    ctx.fillStyle = hoverPrev ? LEATHER.page : LEATHER.stitch;
    ctx.fillText('‹', prev.x + prev.w / 2, prev.y + prev.h / 2 + 1);

    const hoverNext = this.pointerInside(next.x, next.y, next.w, next.h);
    drawLeatherTab(ctx, next.x, next.y, next.w, next.h, { hover: hoverNext });
    ctx.fillStyle = hoverNext ? LEATHER.page : LEATHER.stitch;
    ctx.fillText('›', next.x + next.w / 2, next.y + next.h / 2 + 1);

    ctx.font = '10px "Courier New"';
    ctx.fillStyle = LEATHER.stitch;
    ctx.fillText(`${this.bestiaryPage + 1} / ${ANIMALS.length}`, panel.x + panel.w / 2, prev.y + prev.h / 2 + 1);

    this.drawBookHint(panel, prev.y, prev.x, 'Click the tabs to flip pages. B or Esc closes.');
  }

  /**
   * Draws one animal's portrait centred on (cx, cy), roughly `size` px
   * across — dispatched by id onto the matching in-world sprite (see
   * Renderer's *Portrait exports), reused rather than redrawn so the
   * compendium shows the same art the creature actually appears as in play.
   */
  private drawAnimalPortrait(rawId: string, cx: number, cy: number, size: number): void {
    const { ctx } = this;
    // Pets and bosses are bigger or friendlier versions of the same animals.
    const id = ({ pet_fox: 'fox', frost_wolf: 'arctic_fox', giant_scarab: 'beetle', spider_queen: 'spider' } as Record<string, string>)[rawId] ?? rawId;
    const px = Math.round(cx);
    const py = Math.round(cy);

    if (id === 'fox') {
      const block = Math.max(1, size / (FOX_PORTRAIT_HALF_BLOCKS * 2));
      ctx.save();
      ctx.translate(px, py);
      drawFoxPortrait(ctx, block);
      ctx.restore();
      return;
    }

    if (id === 'arctic_fox') {
      const block = Math.max(1, size / (FOX_PORTRAIT_HALF_BLOCKS * 2));
      ctx.save();
      ctx.translate(px, py);
      drawFoxPortrait(ctx, block, true);
      ctx.restore();
      return;
    }

    if (id === 'spider') {
      const block = Math.max(1, size / (SPIDER_PORTRAIT_HALF_BLOCKS * 2));
      ctx.save();
      ctx.translate(px, py);
      drawSpiderPortrait(ctx, block);
      ctx.restore();
      return;
    }

    if (id === 'beetle') {
      const block = Math.max(1, size / (BEETLE_PORTRAIT_HALF_BLOCKS * 2));
      ctx.save();
      ctx.translate(px, py);
      drawBeetlePortrait(ctx, block);
      ctx.restore();
      return;
    }

    if (id === 'prey') {
      ctx.save();
      ctx.translate(px, py);
      drawPreyPortrait(ctx, size);
      ctx.restore();
      return;
    }

    if (id === 'firefly') {
      // A patch of night behind the glow: on the page's cream background the
      // additive glow (see drawFireflyShape) needs something dark to shine
      // against, the way it does over the real dark forest at night.
      const inset = Math.round(size * 0.85);
      ctx.fillStyle = '#0d1420';
      ctx.fillRect(px - inset / 2, py - inset / 2, inset, inset);

      // Scaled up from its actual in-world size — a single firefly is a tiny
      // point of light by design, which would read as an empty page — but
      // clipped to the inset patch so the additive glow can't wash out onto
      // the cream page around it.
      const block = inset / (FIREFLY_PORTRAIT_HALF_BLOCKS * 2);
      const blink = 0.45 + 0.55 * Math.pow(0.5 + 0.5 * Math.cos((performance.now() / 900) * Math.PI * 2), 1.4);
      ctx.save();
      ctx.beginPath();
      ctx.rect(px - inset / 2, py - inset / 2, inset, inset);
      ctx.clip();
      ctx.translate(px, py);
      ctx.globalCompositeOperation = 'lighter';
      // drawFireflyShape paints in whatever fillStyle is already set (see
      // Renderer's own drawFireflies, which sets this once before its loop)
      // rather than picking a color itself — same glow-yellow it uses in-world.
      ctx.fillStyle = '#e8ff7a';
      drawFireflyShape(ctx, blink, block);
      ctx.restore();
      return;
    }

    if (id === 'fish') {
      const species = FISH_SPECIES_BY_ID['fish_silverfin'];
      if (!species) return;
      const block = Math.max(1, size / (FISH_ICON_HALF_BLOCKS * 2));
      ctx.save();
      ctx.translate(px, py);
      drawFishIcon(ctx, species.color, block);
      ctx.restore();
    }
  }

  /**
   * A row of small fish icons spanning the game's catch-rarity tiers, for
   * the fish page — the compendium's one entry that stands for a whole
   * family of species (see pickRandomFish) rather than a single creature.
   */
  private drawFishRarityStrip(x: number, y: number, w: number): void {
    const { ctx } = this;
    const ids = ['fish_silverfin', 'fish_bluegill', 'fish_koi', 'fish_golden_carp'];
    const species = ids.map((id) => FISH_SPECIES_BY_ID[id]).filter((s): s is NonNullable<typeof s> => !!s);
    if (species.length === 0) return;

    const cell = w / species.length;
    const iconSize = Math.min(26, cell - 10);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    species.forEach((fish, i) => {
      const cx = Math.round(x + cell * i + cell / 2);
      const cy = Math.round(y + iconSize / 2);
      const block = Math.max(1, iconSize / (FISH_ICON_HALF_BLOCKS * 2));
      ctx.save();
      ctx.translate(cx, cy);
      drawFishIcon(ctx, fish.color, block);
      ctx.restore();

      ctx.font = 'bold 9px "Courier New"';
      ctx.fillStyle = LEATHER.ink;
      ctx.fillText(fish.name, cx, y + iconSize + 4);
      ctx.font = '8px "Courier New"';
      ctx.fillStyle = LEATHER.inkDim;
      ctx.fillText(fish.rarity, cx, y + iconSize + 15);
    });
  }

  /**
   * Click handling for the compendium's chrome: the corner button toggles
   * it, the tabs flip pages or close it, and — since there's no interactive
   * content behind the pages themselves (unlike the recipe book's clickable
   * entries) — any other click while it's open is simply swallowed rather
   * than tested against anything further.
   */
  handleBestiaryClick(x: number, y: number): boolean {
    const button = this.bestiaryButtonRect(this.canvas.width);
    if (rectHas(button, x, y)) {
      this.toggleBestiary();
      return true;
    }
    if (!this.bestiaryOpen) return false;

    const { panel, close, prev, next } = this.bestiaryLayout(this.canvas.width, this.canvas.height);
    if (rectHas(close, x, y) || !rectHas(panel, x, y)) {
      this.bestiaryOpen = false;
      return true;
    }
    if (rectHas(prev, x, y)) {
      this.bestiaryPage = (this.bestiaryPage - 1 + ANIMALS.length) % ANIMALS.length;
      return true;
    }
    if (rectHas(next, x, y)) {
      this.bestiaryPage = (this.bestiaryPage + 1) % ANIMALS.length;
      return true;
    }
    return true;
  }

  // ── Trading post ─────────────────────────────────────────────────────────
  // A one-way vendor: sell berries, wheat or fish for wood/stone/gold/diamond, or
  // anything at all for score on the Market tab (see drawMarketSpread and
  // shared TRADE_OFFERS). Bound as a merchant's ledger in the same leather
  // book as the recipe book and compendium — every offer fits on its one
  // spread (berries on the left, wheat on the right), so the only controls
  // are the quantity stepper and its presets (tradeQty), which scale every
  // offer's give/get before it's shown or sent (see qtyInput/adjustTradeQty).

  closeTrade(): void {
    this.tradeOpen = false;
  }

  /** Closes every panel the HUD can have open — see main.ts's onDied. */
  closeAllMenus(): void {
    this.closeRecipeBook();
    this.closeBestiary();
    this.closeTrade();
    this.closeGuide();
    this.closeChest();
    this.closeSettings();
    this.craftListOpen = false;
    this.craftScroll = 0;
    // Normally drawTradePanel hides this, but nothing draws during the death
    // freeze-frame — and left focused, it would swallow the player's keys.
    this.qtyInput.blur();
    this.qtyInput.style.display = 'none';
  }

  isTradeOpen(): boolean {
    return this.tradeOpen;
  }

  /** Opens/closes the trading post. Opening it closes the recipe book/bestiary — only one full-screen panel at a time. */
  toggleTrade(): void {
    this.tradeOpen = !this.tradeOpen;
    if (this.tradeOpen) {
      this.bookOpen = false;
      this.bestiaryOpen = false;
      this.guideOpen = false;
      this.settingsMenu.close();
      this.hints.did('trade');
      this.qtyInput.value = String(this.tradeQty);
    }
  }

  /** The quantity a trade-row click currently executes — see the panel's stepper. */
  getTradeQuantity(): number {
    return this.tradeQty;
  }

  /** Nudges the quantity stepper by `delta`, clamped to [1, MAX_TRADE_QUANTITY] — see qtyMinus/qtyPlus below. */
  private adjustTradeQty(delta: number): void {
    this.setTradeQty(this.tradeQty + delta);
  }

  private setTradeQty(qty: number): void {
    this.tradeQty = Math.max(1, Math.min(MAX_TRADE_QUANTITY, qty));
    this.qtyInput.value = String(this.tradeQty);
  }

  /**
   * The trading post, laid out as a merchant's ledger in the same leather
   * book as the recipe book and compendium: one page per thing you can sell
   * (berries on the left, wheat on the right), a ruled row per offer, and
   * the quantity stepper down in the nav strip where the other books keep
   * their page tabs. One place for both drawing and hit-tests.
   */
  private tradeLayout(W: number, H: number): {
    panel: Rect;
    close: Rect;
    qtyMinus: Rect;
    qtyBox: Rect;
    qtyPlus: Rect;
    presets: (Rect & { qty: number; label: string })[];
    tabs: (Rect & { spread: TradeSpread; label: string })[];
    left: Rect;
    right: Rect;
    headH: number;
    pages: { page: Rect; give: string }[];
    entries: (Rect & { offer: TradeOffer; row: number })[];
  } {
    const f = this.bookFrame(W, H, 860, 580, 40);
    const headH = 56;

    // Three spreads, picked by the tabs up in the header: crops (berries on
    // the left, wheat on the right), fish (any fish on the left, your catch
    // tallied on the right — see drawTradePanel), and the market, which has
    // no offer rows of its own (see marketLayout).
    const offers = this.tradeSpread === 2 ? [] : TRADE_OFFERS.filter((o) => (o.give.type === ANY_FISH) === (this.tradeSpread === 1));
    // One page per item you can give, in TRADE_OFFERS order; if there are
    // ever more than two, they share the pages in turn.
    const giveTypes = [...new Set(offers.map((o) => o.give.type))];
    const pageFor = (give: string): Rect => (giveTypes.indexOf(give) % 2 === 0 ? f.left : f.right);
    const pages = giveTypes.slice(0, 2).map((give) => ({ page: pageFor(give), give }));

    const perPage = [f.left, f.right].map((p) => offers.filter((o) => pageFor(o.give.type) === p).length);
    const rowH = Math.max(42, Math.min(74, Math.floor((f.left.h - headH - 6) / Math.max(1, ...perPage))));
    const counts = new Map<Rect, number>();
    const tabs = (['CROPS', 'FISH', 'MARKET'] as const).map((label, i) => ({
      label,
      spread: i as TradeSpread,
      x: f.panel.x + 26 + i * 70,
      y: f.panel.y + 14,
      w: 66,
      h: 24,
    }));
    const entries = offers.map((offer) => {
      const page = pageFor(offer.give.type);
      const row = counts.get(page) ?? 0;
      counts.set(page, row + 1);
      return { offer, row, x: page.x, y: page.y + headH + row * rowH, w: page.w, h: rowH };
    });

    // Stepper and presets, centred in the nav strip.
    const btn = 22;
    const boxW = 64;
    const presetW = 40;
    const gap = 6;
    const presetVals = [1, 10, 100].map((qty) => ({ qty, label: `×${qty}` }));
    if (this.tradeSpread === 2) presetVals.push({ qty: Math.max(1, this.marketItem ? this.inventory[this.marketItem] ?? 0 : 0), label: 'ALL' });
    const total = btn + gap + boxW + gap + btn + 16 + presetVals.length * presetW + (presetVals.length - 1) * 4;
    let cx = f.panel.x + f.panel.w / 2 - total / 2 + 18;
    const qtyMinus: Rect = { x: cx, y: f.navY, w: btn, h: btn };
    cx += btn + gap;
    const qtyBox: Rect = { x: cx, y: f.navY, w: boxW, h: btn };
    cx += boxW + gap;
    const qtyPlus: Rect = { x: cx, y: f.navY, w: btn, h: btn };
    cx += btn + 16;
    const presets = presetVals.map((p, i) => ({ ...p, x: cx + i * (presetW + 4), y: f.navY, w: presetW, h: btn }));

    return { panel: f.panel, close: f.close, qtyMinus, qtyBox, qtyPlus, presets, tabs, left: f.left, right: f.right, headH, pages, entries };
  }

  private drawTradePanel(W: number, H: number): void {
    // Keeps the real <input> glued to the stepper's box every frame this is
    // open — the panel can move (window resize), and canvas pixel
    // coordinates map 1:1 onto fixed-position CSS pixels the same way
    // ChatBox's own composer does. Hidden the instant the panel isn't.
    this.qtyInput.style.display = this.tradeOpen ? 'block' : 'none';
    if (!this.tradeOpen) return;
    const { ctx } = this;
    const { panel, close, qtyMinus, qtyBox, qtyPlus, presets, tabs, left, right, headH, pages, entries } = this.tradeLayout(W, H);

    const k = viewScale();
    this.qtyInput.style.left = `${Math.round(qtyBox.x / k)}px`;
    this.qtyInput.style.top = `${Math.round(qtyBox.y / k)}px`;
    this.qtyInput.style.width = `${Math.round(qtyBox.w / k)}px`;
    this.qtyInput.style.height = `${Math.round(qtyBox.h / k)}px`;

    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(0, 0, W, H);

    drawLeatherCover(ctx, panel.x, panel.y, panel.w, panel.h, { seed: 53 });

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 18px "Courier New"';
    ctx.fillStyle = LEATHER.stitch;
    ctx.fillText('TRADING POST', panel.x + panel.w / 2, panel.y + 28);
    ctx.font = 'italic 11px "Courier New"';
    ctx.fillStyle = LEATHER.stitchDark;
    ctx.fillText(
      this.tradeSpread === 2
        ? 'Prices drift, and fall when players sell. Pick your moment.'
        : this.tradeSpread === 1
          ? 'Sell what you catch for what you’d otherwise have to mine'
          : 'Sell what you grow for what you’d otherwise have to mine',
      panel.x + panel.w / 2,
      panel.y + 47,
    );
    for (const tab of tabs) this.drawLeatherButton(tab, tab.label, { active: this.tradeSpread === tab.spread, font: 'bold 11px "Courier New"' });

    this.drawBookSpread(left, right, 21);
    if (this.isMarketOpen()) {
      this.drawMarketSpread(W, H);
    }
    if (this.tradeSpread === 1) this.drawFishTally(right, headH);

    // Page headings: what this page buys from you and how much you have,
    // then the ledger's column labels.
    for (const { page, give } of pages) {
      const have = tradeGiveCount(give, this.inventory);
      this.drawItemIcon(give, page.x + 26, page.y + 17, 22);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = 'bold 14px "Courier New"';
      ctx.fillStyle = LEATHER.ink;
      const goods = itemDisplayName(give).replace(/([^aeiou])y$/i, '$1ies');
      ctx.fillText(`SELL ${goods.toUpperCase()}`, page.x + 44, page.y + 17);
      ctx.textAlign = 'right';
      ctx.font = '11px "Courier New"';
      ctx.fillStyle = LEATHER.inkDim;
      ctx.fillText(`you have ${formatCount(have)}`, page.x + page.w - 14, page.y + 18);

      const cols = this.tradeRowColumns(page.x, page.w);
      ctx.font = 'bold 9px "Courier New"';
      ctx.fillStyle = LEATHER.inkDim;
      ctx.textAlign = 'left';
      ctx.fillText('YOU GIVE', cols.giveX, page.y + headH - 11);
      ctx.fillText('YOU GET', cols.getX, page.y + headH - 11);
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = LEATHER.ink;
      ctx.fillRect(page.x + 8, page.y + 32, page.w - 16, 1);
      ctx.fillRect(page.x + 8, page.y + headH - 2, page.w - 16, 1);
      ctx.globalAlpha = 1;
    }

    for (const entry of entries) this.drawTradeRow(entry);

    // Quantity stepper, in the nav strip.
    ctx.font = 'bold 10px "Courier New"';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = LEATHER.stitch;
    ctx.fillText('QTY', qtyMinus.x - 8, qtyMinus.y + qtyMinus.h / 2 + 1);
    this.drawLeatherButton(qtyMinus, '−', { font: 'bold 13px "Courier New"' });
    this.drawLeatherButton(qtyPlus, '+', { font: 'bold 13px "Courier New"' });
    for (const p of presets) this.drawLeatherButton(p, p.label, { active: this.tradeQty === p.qty, font: 'bold 10px "Courier New"' });

    this.drawLeatherButton(close, '✕');
    this.drawBookHint(panel, qtyMinus.y, qtyMinus.x - 34, this.isMarketOpen() ? 'QTY is how many to sell. Selling a lot at once lowers the price.' : 'Click a green-marked offer to trade. QTY multiplies every offer. V or Esc closes.');
  }

  /**
   * The fish spread's right page: every species you're carrying and how
   * many, in the order a fish trade spends them (commonest first), so it's
   * clear the rare catches go last.
   */
  private drawFishTally(page: Rect, headH: number): void {
    const { ctx } = this;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 14px "Courier New"';
    ctx.fillStyle = LEATHER.ink;
    ctx.fillText('YOUR CATCH', page.x + 16, page.y + 17);
    ctx.globalAlpha = 0.5;
    ctx.fillRect(page.x + 8, page.y + 32, page.w - 16, 1);
    ctx.globalAlpha = 1;
    ctx.font = 'italic 10px "Courier New"';
    ctx.fillStyle = LEATHER.inkDim;
    ctx.fillText('Any fish counts. Commonest go first,', page.x + 16, page.y + headH - 12);
    ctx.fillText('so your rare catches are kept longest.', page.x + 16, page.y + headH + 2);

    const order = { common: 0, uncommon: 1, rare: 2, legendary: 3 } as const;
    const caught = FISH_SPECIES.filter((f) => (this.inventory[f.id] ?? 0) > 0).sort(
      (a, b) => order[a.rarity] - order[b.rarity] || b.weight - a.weight,
    );
    const rowH = 30;
    let y = page.y + headH + 22;
    if (caught.length === 0) {
      ctx.font = '12px "Courier New"';
      ctx.fillStyle = LEATHER.inkDim;
      ctx.fillText('No fish yet. Cast a rod at any lake,', page.x + 16, y + 10);
      ctx.fillText('the sea, or through the tundra ice.', page.x + 16, y + 26);
      return;
    }
    for (const f of caught) {
      if (y + rowH > page.y + page.h - 6) break;
      this.drawItemIcon(f.id, page.x + 30, y + rowH / 2, 22);
      ctx.textAlign = 'left';
      ctx.font = 'bold 12px "Courier New"';
      ctx.fillStyle = LEATHER.ink;
      ctx.fillText(f.name, page.x + 50, y + rowH / 2 - 5);
      ctx.font = '10px "Courier New"';
      ctx.fillStyle = LEATHER.inkDim;
      ctx.fillText(f.rarity, page.x + 50, y + rowH / 2 + 8);
      ctx.textAlign = 'right';
      ctx.font = 'bold 13px "Courier New"';
      ctx.fillStyle = LEATHER.ink;
      ctx.fillText(`×${formatCount(this.inventory[f.id] ?? 0)}`, page.x + page.w - 16, y + rowH / 2);
      y += rowH;
    }
  }

  /** Column positions shared by a trade row and its page's column labels. */
  private tradeRowColumns(x: number, w: number): { giveX: number; arrowX: number; getX: number } {
    return { giveX: x + 16, arrowX: x + Math.round(w * 0.36), getX: x + Math.round(w * 0.44) };
  }

  /** One offer's ruled ledger row: what you give → what you get, and a TRADE stamp if you can afford it. */
  private drawTradeRow(entry: Rect & { offer: TradeOffer; row: number }): void {
    const { ctx } = this;
    const { offer, row, x, y, w, h } = entry;
    const qty = this.tradeQty;
    const giveN = offer.give.amount * qty;
    const getN = offer.get.amount * qty;
    const have = tradeGiveCount(offer.give.type, this.inventory);
    const affordable = canAffordTrade(offer, this.inventory, qty);
    const hovered = this.pointerInside(x, y, w, h);
    const { giveX, arrowX, getX } = this.tradeRowColumns(x, w);
    const cy = y + h / 2;

    if (row % 2 === 1) {
      ctx.globalAlpha = 0.45;
      ctx.fillStyle = LEATHER.pageShade;
      ctx.fillRect(x + 6, y, w - 12, h);
      ctx.globalAlpha = 1;
    }
    if (hovered) {
      ctx.globalAlpha = affordable ? 0.3 : 0.18;
      ctx.fillStyle = affordable ? LEATHER.good : LEATHER.pageDark;
      ctx.fillRect(x + 6, y, w - 12, h);
      ctx.globalAlpha = 1;
    }
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = LEATHER.ink;
    ctx.fillRect(x + 8, y + h - 1, w - 16, 1);
    ctx.globalAlpha = 1;
    if (affordable) {
      ctx.fillStyle = LEATHER.good;
      ctx.fillRect(x + 7, y + 4, 4, h - 9);
    }

    const icon = Math.min(30, h - 14);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    // You give.
    this.drawItemIcon(offer.give.type, giveX + icon / 2, cy, icon);
    ctx.font = 'bold 14px "Courier New"';
    ctx.fillStyle = have >= giveN ? LEATHER.good : LEATHER.bad;
    ctx.fillText(`×${formatCount(giveN)}`, giveX + icon + 6, cy - 6);
    ctx.font = '10px "Courier New"';
    ctx.fillStyle = LEATHER.inkDim;
    ctx.fillText(itemDisplayName(offer.give.type), giveX + icon + 6, cy + 9);

    // A blocky arrow between the two halves.
    ctx.fillStyle = LEATHER.inkDim;
    ctx.fillRect(arrowX, cy - 1, 14, 3);
    ctx.fillRect(arrowX + 10, cy - 5, 2, 11);
    ctx.fillRect(arrowX + 12, cy - 3, 2, 7);
    ctx.fillRect(arrowX + 14, cy - 1, 2, 3);

    // You get.
    ctx.globalAlpha = affordable ? 1 : 0.6;
    this.drawItemIcon(offer.get.type, getX + icon / 2, cy, icon);
    ctx.globalAlpha = 1;
    ctx.font = 'bold 14px "Courier New"';
    ctx.fillStyle = LEATHER.ink;
    ctx.fillText(`×${formatCount(getN)}`, getX + icon + 6, cy - 6);
    ctx.font = '10px "Courier New"';
    ctx.fillStyle = LEATHER.inkDim;
    ctx.fillText(itemDisplayName(offer.get.type), getX + icon + 6, cy + 9);

    // TRADE stamp, or how many more you need.
    const stamp = this.tradeStampRect(entry);
    if (affordable) {
      ctx.fillStyle = hovered ? LEATHER.good : 'rgba(0,0,0,0)';
      ctx.fill(pixelRoundRect(stamp.x, stamp.y, stamp.w, stamp.h, 3));
      ctx.strokeStyle = LEATHER.good;
      ctx.lineWidth = 2;
      ctx.strokeRect(stamp.x + 1, stamp.y + 1, stamp.w - 2, stamp.h - 2);
      ctx.textAlign = 'center';
      ctx.font = 'bold 11px "Courier New"';
      ctx.fillStyle = hovered ? LEATHER.page : LEATHER.good;
      ctx.fillText('TRADE', stamp.x + stamp.w / 2, stamp.y + stamp.h / 2 + 1);
    } else {
      ctx.textAlign = 'right';
      ctx.font = 'italic 10px "Courier New"';
      ctx.fillStyle = LEATHER.bad;
      ctx.fillText(`need ${formatCount(giveN - have)} more`, x + w - 12, cy);
    }
  }

  /** Where a trade row's TRADE stamp sits — its right end. */
  private tradeStampRect(r: Rect): Rect {
    return { x: r.x + r.w - 12 - 58, y: r.y + r.h / 2 - 11, w: 58, h: 22 };
  }

  /**
   * Called with a canvas click. Returns the offer id to execute if the
   * click landed on a row affordable at the current quantity in the open
   * panel, or null to let the click fall through to the game.
   */
  hitTestTrade(x: number, y: number): string | null {
    if (!this.tradeOpen) return null;
    for (const { offer, x: ex, y: ey, w, h } of this.tradeLayout(this.canvas.width, this.canvas.height).entries) {
      if (!rectHas({ x: ex, y: ey, w, h }, x, y)) continue;
      return canAffordTrade(offer, this.inventory, this.tradeQty) ? offer.id : null;
    }
    return null;
  }

  /**
   * Click handling for the trading post's chrome: the corner button toggles
   * it, the quantity stepper's −/+ adjust tradeQty, and the ✕ or
   * any click off the panel closes it. Clicks *inside* the open panel
   * return false so they can still be tested against offer rows (see
   * hitTestTrade).
   */
  handleTradeClick(x: number, y: number): boolean {
    const button = this.tradeButtonRect(this.canvas.width);
    if (rectHas(button, x, y)) {
      this.toggleTrade();
      return true;
    }
    if (!this.tradeOpen) return false;

    const { panel, close, qtyMinus, qtyPlus, presets, tabs } = this.tradeLayout(this.canvas.width, this.canvas.height);
    const tab = tabs.find((t) => rectHas(t, x, y));
    if (tab) {
      // A quantity picked for one kind of deal rarely suits another.
      if (tab.spread !== this.tradeSpread) this.setTradeQty(1);
      this.tradeSpread = tab.spread;
      this.qtyInput.blur();
      return true;
    }
    const preset = presets.find((p) => rectHas(p, x, y));
    if (preset) {
      this.setTradeQty(preset.qty);
      return true;
    }
    if (rectHas(close, x, y) || !rectHas(panel, x, y)) {
      this.tradeOpen = false;
      return true;
    }
    if (rectHas(qtyMinus, x, y)) {
      this.adjustTradeQty(-1);
      return true;
    }
    if (rectHas(qtyPlus, x, y)) {
      this.adjustTradeQty(1);
      return true;
    }
    return false;
  }

  /** True if the click landed on trading-post UI (used to swallow it so it doesn't also swing at whatever is behind the panel). */
  isOverTrade(x: number, y: number): boolean {
    if (this.tradeOpen) return true;
    return rectHas(this.tradeButtonRect(this.canvas.width), x, y);
  }

  // ── Trading post: Market tab ───────────────────────────────────────────────
  // Sells anything carried for score, at prices that drift and react to what
  // players sell (see server/src/Market.ts). Left page: what you're carrying
  // and today's prices. Right page: the picked item's price graph, and Sell.

  /** True while the trading post is open on its Market tab. */
  private isMarketOpen(): boolean {
    return this.tradeOpen && this.tradeSpread === 2;
  }

  /** True anywhere over the open Market tab's book — a hotbar item let go here is priced up. */
  private isOverMarket(x: number, y: number): boolean {
    return this.isMarketOpen() && rectHas(this.tradeLayout(this.canvas.width, this.canvas.height).panel, x, y);
  }

  setMarketHistory({ history, prices }: MarketHistoryPayload): void {
    this.marketHistory = history;
    this.marketNow = prices;
  }

  updateMarketPrices({ prices, tick }: MarketPricesPayload): void {
    Object.assign(this.marketNow, prices);
    if (!tick) return;
    for (const [id, price] of Object.entries(prices)) {
      const past = (this.marketHistory[id] ??= []);
      past.push(price);
      if (past.length > MARKET_HISTORY_POINTS) past.shift();
    }
  }

  /** Shows an item's price graph on the Market tab. */
  pickMarketItem(itemId: string): void {
    if (MARKET_PRICES[itemId] === undefined || itemId === this.marketItem) return;
    this.marketItem = itemId;
    this.setTradeQty(1);
  }

  private marketPrice(itemId: string): number {
    return this.marketNow[itemId] ?? MARKET_PRICES[itemId];
  }

  /** How far an item's price has moved over the last minute, as a fraction. */
  private marketTrend(itemId: string): number {
    const past = this.marketHistory[itemId] ?? [];
    const before = past[Math.max(0, past.length - 1 - Math.round(60 / MARKET_TICK_SECONDS))];
    return before ? this.marketPrice(itemId) / before - 1 : 0;
  }

  /** How many Sell would sell: the quantity asked for, or all you have if that's less. */
  private marketSellCount(): number {
    return this.marketItem ? Math.min(this.tradeQty, this.inventory[this.marketItem] ?? 0) : 0;
  }

  /** One place for both drawing and hit-tests, like tradeLayout. */
  private marketLayout(W: number, H: number): { goods: (Rect & { item: string; count: number })[]; plot: Rect; sell: Rect } {
    const { left, right, headH } = this.tradeLayout(W, H);
    const items = this.hotbarOrder.filter((item) => MARKET_PRICES[item] !== undefined);
    const cols = 5;
    // Extra rows only if you somehow carry more kinds of item than the usual hotbar holds.
    const rows = Math.max(4, Math.ceil(items.length / cols));
    const gap = 6;
    const pad = 12;
    const cellW = (left.w - pad * 2 - gap * (cols - 1)) / cols;
    const cellH = Math.min(78, (left.h - headH - pad - gap * (rows - 1)) / rows);
    const sellH = 34;
    const sell: Rect = { x: right.x + pad, y: right.y + right.h - pad - sellH, w: right.w - pad * 2, h: sellH };
    const plotTop = right.y + 84;
    return {
      goods: items.map((item, i) => ({
        item,
        count: this.inventory[item] ?? 0,
        x: left.x + pad + (i % cols) * (cellW + gap),
        y: left.y + headH + Math.floor(i / cols) * (cellH + gap),
        w: cellW,
        h: cellH,
      })),
      // Room for the price scale on the left, the time scale below, and the sale's small print under that.
      plot: { x: right.x + 50, y: plotTop, w: right.w - 50 - 20, h: Math.max(40, sell.y - 52 - plotTop) },
      sell,
    };
  }

  private drawMarketSpread(W: number, H: number): void {
    const { ctx } = this;
    const { left, right, headH } = this.tradeLayout(W, H);
    // Something is always picked, so the graph never starts out blank.
    if (!this.marketItem) {
      const first = this.hotbarOrder.find((item) => MARKET_PRICES[item] !== undefined);
      if (first) this.pickMarketItem(first);
    }
    const { goods, plot, sell } = this.marketLayout(W, H);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 14px "Courier New"';
    ctx.fillStyle = LEATHER.ink;
    ctx.fillText('YOUR GOODS', left.x + 16, left.y + 17);
    ctx.globalAlpha = 0.5;
    ctx.fillRect(left.x + 8, left.y + 32, left.w - 16, 1);
    ctx.globalAlpha = 1;
    ctx.font = 'italic 10px "Courier New"';
    ctx.fillStyle = LEATHER.inkDim;
    ctx.fillText(
      goods.length > 0 ? 'Click an item to see its price.' : 'Nothing to sell yet. Go and gather something.',
      left.x + 16,
      left.y + headH - 12,
    );
    for (const g of goods) this.drawMarketSlot(g);

    const item = this.marketItem;
    if (!item) return;
    const price = this.marketPrice(item);

    // Name on the left, price on the right with its last minute's move under it.
    this.drawItemIcon(item, right.x + 32, right.y + 30, 32);
    ctx.textAlign = 'left';
    ctx.font = 'bold 14px "Courier New"';
    ctx.fillStyle = LEATHER.ink;
    ctx.fillText(itemDisplayName(item), right.x + 56, right.y + 23, right.w - 170);
    ctx.font = '10px "Courier New"';
    ctx.fillStyle = LEATHER.inkDim;
    ctx.fillText(`you have ${formatCount(this.inventory[item] ?? 0)}`, right.x + 56, right.y + 40);
    ctx.textAlign = 'right';
    ctx.font = 'bold 20px "Courier New"';
    ctx.fillStyle = LEATHER.ink;
    ctx.fillText(formatPrice(price), right.x + right.w - 16, right.y + 22);
    const trend = this.marketTrend(item);
    ctx.font = 'bold 10px "Courier New"';
    ctx.fillStyle = trendInk(trend);
    ctx.fillText(`${trendArrow(trend)}${Math.abs(trend * 100).toFixed(0)}% in the last minute`, right.x + right.w - 16, right.y + 41);
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = LEATHER.ink;
    ctx.fillRect(right.x + 8, right.y + 56, right.w - 16, 1);
    ctx.globalAlpha = 1;

    this.drawPriceGraph(plot, item, price);

    // What this sale would do, then the button.
    const count = this.marketSellCount();
    const { earned, priceAfter } = marketSale(item, price, count);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '10px "Courier New"';
    ctx.fillStyle = LEATHER.inkDim;
    const note = count > 0 ? `Selling ${formatCount(count)} moves the price to ${formatPrice(priceAfter)}` : 'You have none left to sell.';
    ctx.fillText(note, sell.x + sell.w / 2, sell.y - 12);

    const ready = count > 0;
    const hover = ready && this.pointerInside(sell.x, sell.y, sell.w, sell.h);
    ctx.globalAlpha = ready ? 1 : 0.4;
    ctx.fillStyle = hover ? LEATHER.good : 'rgba(0,0,0,0)';
    ctx.fill(pixelRoundRect(sell.x, sell.y, sell.w, sell.h, 3));
    ctx.strokeStyle = ready ? LEATHER.good : LEATHER.inkDim;
    ctx.lineWidth = 2;
    ctx.strokeRect(sell.x + 1, sell.y + 1, sell.w - 2, sell.h - 2);
    ctx.font = 'bold 14px "Courier New"';
    ctx.fillStyle = hover ? LEATHER.page : ready ? LEATHER.good : LEATHER.inkDim;
    ctx.fillText(ready ? `SELL ${formatCount(count)} FOR ${formatPrice(earned)} SCORE` : 'SELL', sell.x + sell.w / 2, sell.y + sell.h / 2 + 1);
    ctx.globalAlpha = 1;
  }

  /**
   * The picked item's recent prices as a line, ending at its price right now,
   * with its usual price dashed across for comparison. Pointing at the graph
   * reads off the price at that moment.
   */
  private drawPriceGraph(r: Rect, item: string, price: number): void {
    const { ctx } = this;
    // The latest move and the price now differ only once someone has sold since.
    const points = [...(this.marketHistory[item] ?? []), price];
    const usual = MARKET_PRICES[item];
    const lo = Math.min(usual, ...points);
    const hi = Math.max(usual, ...points);
    const pad = Math.max((hi - lo) * 0.12, usual * 0.04);
    const min = Math.max(0, lo - pad);
    const max = hi + pad;
    const px = (i: number): number => r.x + r.w - ((points.length - 1 - i) / MARKET_HISTORY_POINTS) * r.w;
    const py = (v: number): number => r.y + r.h - ((v - min) / (max - min)) * r.h;

    ctx.save();
    // Faint price lines.
    ctx.font = '10px "Courier New"';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let i = 0; i <= 3; i++) {
      const v = min + ((max - min) * i) / 3;
      const y = Math.round(py(v));
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = LEATHER.ink;
      ctx.fillRect(r.x, y, r.w, 1);
      ctx.globalAlpha = 1;
      ctx.fillStyle = LEATHER.inkDim;
      ctx.fillText(formatPrice(v), r.x - 6, y);
    }
    // Time scale.
    ctx.textAlign = 'left';
    ctx.fillText(`${Math.round((MARKET_HISTORY_POINTS * MARKET_TICK_SECONDS) / 60)} min ago`, r.x, r.y + r.h + 13);
    ctx.textAlign = 'right';
    ctx.fillText('now', r.x + r.w, r.y + r.h + 13);

    // The usual price.
    ctx.strokeStyle = LEATHER.inkDim;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(r.x, Math.round(py(usual)) + 0.5);
    ctx.lineTo(r.x + r.w, Math.round(py(usual)) + 0.5);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = LEATHER.gold;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    points.forEach((v, i) => (i === 0 ? ctx.moveTo(px(i), py(v)) : ctx.lineTo(px(i), py(v))));
    ctx.stroke();

    // Drawn over the line, on a patch of page, so it stays readable where they cross.
    ctx.font = 'italic 10px "Courier New"';
    ctx.textAlign = 'left';
    const label = `usual price ${formatPrice(usual)}`;
    ctx.fillStyle = LEATHER.page;
    ctx.globalAlpha = 0.8;
    ctx.fillRect(r.x + 2, py(usual) - 15, ctx.measureText(label).width + 6, 13);
    ctx.globalAlpha = 1;
    ctx.fillStyle = LEATHER.inkDim;
    ctx.fillText(label, r.x + 5, py(usual) - 8);

    const dot = (i: number): void => {
      ctx.fillStyle = LEATHER.gold;
      ctx.strokeStyle = LEATHER.page;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px(i), py(points[i]), 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    };
    dot(points.length - 1);

    if (rectHas(r, this.pointerX, this.pointerY)) {
      const back = Math.round(((r.x + r.w - this.pointerX) / r.w) * MARKET_HISTORY_POINTS);
      const i = Math.max(0, points.length - 1 - back);
      const x = px(i);
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = LEATHER.ink;
      ctx.fillRect(Math.round(x), r.y, 1, r.h);
      ctx.globalAlpha = 1;
      dot(i);
      const ago = (points.length - 1 - i) * MARKET_TICK_SECONDS;
      const when = ago === 0 ? 'now' : ago < 60 ? `${ago}s ago` : `${Math.floor(ago / 60)}m${ago % 60 ? ` ${ago % 60}s` : ''} ago`;
      const text = `${formatPrice(points[i])}  ${when}`;
      ctx.font = 'bold 11px "Courier New"';
      const w = ctx.measureText(text).width + 14;
      const bx = Math.max(r.x, Math.min(r.x + r.w - w, x - w / 2));
      const by = py(points[i]) - 32 < r.y ? py(points[i]) + 12 : py(points[i]) - 32;
      ctx.fillStyle = LEATHER.ink;
      ctx.fill(pixelRoundRect(bx, by, w, 20, 3));
      ctx.fillStyle = LEATHER.page;
      ctx.textAlign = 'left';
      ctx.fillText(text, bx + 7, by + 11);
    }
    ctx.restore();
  }

  /** One carried item's cell: icon, how many, and its price with which way it's heading. */
  private drawMarketSlot(r: Rect & { item: string; count: number }): void {
    const { ctx } = this;
    const picked = r.item === this.marketItem;
    const hover = this.pointerInside(r.x, r.y, r.w, r.h);
    ctx.globalAlpha = hover || picked ? 0.9 : 0.5;
    ctx.fillStyle = LEATHER.pageShade;
    ctx.fill(pixelRoundRect(r.x, r.y, r.w, r.h, 3));
    ctx.globalAlpha = hover || picked ? 1 : 0.35;
    ctx.strokeStyle = picked ? LEATHER.gold : LEATHER.inkDim;
    ctx.lineWidth = picked ? 2 : 1;
    ctx.strokeRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2);
    ctx.globalAlpha = 1;
    this.drawItemIcon(r.item, r.x + r.w / 2, r.y + (r.h - 28) / 2 + 1, Math.min(32, r.h - 34));
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 12px "Courier New"';
    ctx.fillStyle = LEATHER.ink;
    ctx.fillText(`×${formatCount(r.count)}`, r.x + r.w / 2, r.y + r.h - 21);
    const trend = this.marketTrend(r.item);
    ctx.font = 'bold 10px "Courier New"';
    ctx.fillStyle = trendInk(trend);
    ctx.fillText(`${trendArrow(trend)}${formatPrice(this.marketPrice(r.item))}`, r.x + r.w / 2, r.y + r.h - 9);
  }

  /**
   * A click on the open Market tab: 'picked' when it chose an item to look
   * at, what to sell when it hit Sell, or null when it landed on neither.
   */
  hitTestMarket(x: number, y: number): 'picked' | { itemId: string; count: number } | null {
    if (!this.isMarketOpen()) return null;
    const { goods, sell } = this.marketLayout(this.canvas.width, this.canvas.height);
    const cell = goods.find((r) => rectHas(r, x, y));
    if (cell) {
      this.pickMarketItem(cell.item);
      return 'picked';
    }
    const count = this.marketSellCount();
    return this.marketItem && count > 0 && rectHas(sell, x, y) ? { itemId: this.marketItem, count } : null;
  }

  // ── Chat log ───────────────────────────────────────────────────────────────

  /** Adds a message to the side log. `isMe` picks out your own lines. */
  pushChat(name: string, text: string, isMe: boolean): void {
    this.chatLog.push({ name, text, isMe, born: Date.now() });
    if (this.chatLog.length > CHAT_LOG_MAX) this.chatLog.shift();
  }

  /**
   * The global log, under the leaderboard on the right. Each message is
   * wrapped to the panel width and drawn as `name: text`, oldest at the top,
   * with the panel sized to whatever is currently showing — it takes up no
   * room at all when nobody has said anything.
   */
  private drawChatLog(W: number): void {
    const now = Date.now();
    this.chatLog = this.chatLog.filter((m) => now - m.born < CHAT_ENTRY_TTL);
    if (this.chatLog.length === 0) return;

    const { ctx } = this;
    const x = W - CHAT_LOG_W - 12;
    const y = CHAT_LOG_TOP;
    const pad = 8;

    // Wrap first, so the panel can be sized to the wrapped height.
    ctx.font = '11px "Courier New"';
    const wrapped = this.chatLog.map((m) => ({
      entry: m,
      lines: wrapText(ctx, `${m.name}: ${m.text}`, CHAT_LOG_W - pad * 2),
    }));
    const totalLines = wrapped.reduce((n, w) => n + w.lines.length, 0);
    const panelH = pad * 2 + totalLines * CHAT_LINE_H;

    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    this.pill(x, y, CHAT_LOG_W, panelH, 6);
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    let lineY = y + pad + CHAT_LINE_H / 2;
    for (const { entry, lines } of wrapped) {
      const age = now - entry.born;
      ctx.globalAlpha =
        age > CHAT_ENTRY_TTL - CHAT_FADE ? Math.max(0, (CHAT_ENTRY_TTL - age) / CHAT_FADE) : 1;

      lines.forEach((line, i) => {
        // The sender's name is coloured only on the first line, where it
        // actually appears; continuation lines are all message text.
        if (i === 0) {
          const label = `${entry.name}:`;
          ctx.fillStyle = entry.isMe ? '#56c9ff' : '#ffd479';
          ctx.fillText(label, x + pad, lineY);
          ctx.fillStyle = '#e8e8e8';
          ctx.fillText(line.slice(label.length), x + pad + ctx.measureText(label).width, lineY);
        } else {
          ctx.fillStyle = '#e8e8e8';
          ctx.fillText(line, x + pad, lineY);
        }
        lineY += CHAT_LINE_H;
      });

      ctx.globalAlpha = 1;
    }
  }

  // ── Leaderboard ────────────────────────────────────────────────────────────

  private drawLeaderboard(state: GameState, me: PlayerState | undefined, W: number): void {
    const top10 = [...state.players]
      .sort((a, b) => b.score - a.score)
      .slice(0, LEADERBOARD_ROWS);

    const { ctx } = this;
    const panelW = LEADERBOARD_W;
    const lineH = LEADERBOARD_LINE_H;
    const px = W - panelW - 12;
    const py = 12;

    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    this.pill(px, py, panelW, LEADERBOARD_HEAD + top10.length * lineH, 6);
    ctx.fill();

    ctx.font = 'bold 11px "Courier New"';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#aaa';
    ctx.fillText('⚔ LEADERBOARD', px + panelW / 2, py + 14);

    top10.forEach((p, i) => {
      const isMe = p.id === me?.id;
      ctx.font = `${isMe ? 'bold' : ''} 11px "Courier New"`;
      ctx.fillStyle = isMe ? '#56c9ff' : '#ccc';
      ctx.textAlign = 'left';
      ctx.fillText(`${i + 1}. ${p.name}`, px + 10, py + 36 + i * lineH);
      ctx.textAlign = 'right';
      ctx.fillText(`${p.score}`, px + panelW - 10, py + 36 + i * lineH);
    });
  }

  // ── Clock ──────────────────────────────────────────────────────────────────

  private drawClock(state: GameState, W: number, H: number): void {
    const { ctx } = this;
    const panelW = 96;
    const panelH = 30;
    const px = W - panelW - 12;
    const py = H - panelH - 12;

    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    this.pill(px, py, panelW, panelH, 6);
    ctx.fill();

    ctx.font = 'bold 13px "Courier New"';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = state.isDay ? '#f1c40f' : '#a29bfe';
    ctx.fillText(formatGameTime(state.dayTime), px + panelW / 2, py + panelH / 2 + 1);
  }

  // ── Minimap ────────────────────────────────────────────────────────────────

  /**
   * Hands the minimap the lakes for this world (sent once on join). Everything
   * else about the terrain — the dark forest's wandering border, where grass
   * gives way to dirt — is a pure function of world coordinates, so this is
   * the only piece the map can't work out for itself.
   */
  setLakes(lakes: LakeState[]): void {
    this.lakes = lakes;
    this.terrain = null; // rebuilt on the next frame at map resolution
  }

  /** Same deal as setLakes, for the sea's three islands. */
  setIslands(islands: IslandState[]): void {
    this.islands = islands;
    this.terrain = null;
  }

  /**
   * Paints the whole world's terrain into an offscreen canvas once, at one
   * cell per MINIMAP_CELL screen pixels: grass and its shaded approach to the
   * tree line, the dark forest's dirt floor, and each lake's water and sand.
   * Chunky cells rather than per-pixel, so the map reads as pixel art like
   * everything else, and cached because none of it ever changes — only the
   * dots drawn over it do.
   */
  private buildTerrain(size: number): HTMLCanvasElement {
    const cells = Math.ceil(size / MINIMAP_CELL);
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const g = canvas.getContext('2d')!;
    g.imageSmoothingEnabled = false;

    // Each lake's coastline harmonics, so the map's shoreline is the same
    // irregular outline the world draws rather than a plain circle.
    const lakes = this.lakes.map((lake) => ({ lake, harmonics: lakeHarmonics(lake.seed) }));
    const islands = this.islands.map((island) => ({ island, harmonics: lakeHarmonics(island.seed) }));

    for (let cy = 0; cy < cells; cy++) {
      for (let cx = 0; cx < cells; cx++) {
        const wx = ((cx + 0.5) / cells) * MAP_SIZE;
        const wy = ((cy + 0.5) / cells) * MAP_SIZE;
        // 0..1 per cell, stable across rebuilds — picks tone variation.
        const noise = hashCell(cx, cy, 7) / 4294967295;

        g.fillStyle = terrainColor(wx, wy, noise, lakes, islands);
        g.fillRect(cx * MINIMAP_CELL, cy * MINIMAP_CELL, MINIMAP_CELL, MINIMAP_CELL);
      }
    }

    return canvas;
  }

  private drawMinimap(state: GameState, me: PlayerState | undefined, W: number, H: number): void {
    void W;
    void H;
    const size = MINIMAP_SIZE;
    const pad = 12;
    const mx = pad;
    const my = pad;
    const { ctx } = this;

    if (!this.terrain) this.terrain = this.buildTerrain(size);

    // Terrain, clipped to the panel's rounded corners.
    ctx.save();
    this.pill(mx, my, size, size, 6);
    ctx.clip();
    ctx.drawImage(this.terrain, mx, my);
    // Everything on the map is drawn in daylight tones; a wash over the whole
    // thing at night keeps it from glowing next to the darkened world.
    if (!state.isDay) {
      ctx.fillStyle = 'rgba(10,14,40,0.42)';
      ctx.fillRect(mx, my, size, size);
    }
    ctx.restore();

    // Map border
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 1;
    this.pill(mx, my, size, size, 6);
    ctx.stroke();

    const toMapX = (wx: number): number => mx + (wx / MAP_SIZE) * size;
    const toMapY = (wy: number): number => my + (wy / MAP_SIZE) * size;

    // Resources (only the ones near you are sent, so this reads as "what's
    // around me" layered over the world map rather than a full survey). Kept
    // to single faint pixels — at map scale a whole forest's worth of dots
    // otherwise merges into a smudge that reads as terrain.
    ctx.fillStyle = 'rgba(16,40,16,0.45)';
    for (const r of state.resources) {
      ctx.fillRect(Math.round(toMapX(r.x)), Math.round(toMapY(r.y)), 1, 1);
    }

    // Structures you can see, in ember orange — an island treasure chest
    // that's ready to loot in bright gold, so it stands out.
    for (const s of state.structures) {
      const treasure = s.type === 'treasure_chest' && !s.opened;
      ctx.fillStyle = treasure ? '#ffe14d' : '#ff9b2f';
      const r = treasure ? 2 : 1;
      ctx.fillRect(Math.round(toMapX(s.x)) - r, Math.round(toMapY(s.y)) - r, r * 2 + 1, r * 2 + 1);
    }

    // Bosses, wherever they are: a big dark-red dot with a pale ring.
    for (const b of state.bosses ?? []) {
      ctx.fillStyle = '#5a0000';
      ctx.beginPath();
      ctx.arc(toMapX(b.x), toMapY(b.y), 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffb3b3';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Other players
    for (const p of state.players) {
      if (p.isMe) continue;
      ctx.fillStyle = '#ff6b6b';
      ctx.beginPath();
      ctx.arc(toMapX(p.x), toMapY(p.y), 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Self
    if (me) {
      ctx.fillStyle = '#56c9ff';
      ctx.beginPath();
      ctx.arc(toMapX(me.x), toMapY(me.y), 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.5)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Points at the /camera full-map view (see main.ts's KeyM handler) —
    // this minimap only ever shows what's nearby, so it's the natural spot
    // to mention the key that opens the whole map instead.
    // Same caption-plus-keycap as the corner tiles (see drawTileLabel).
    this.drawTileLabel({ x: mx, y: my + 2, w: size, h: size }, 'Map', 'M');
  }

  // ── Floating notifications ─────────────────────────────────────────────────

  private drawNotifications(_me: PlayerState | undefined, W: number, H: number): void {
    const { ctx } = this;
    const now = Date.now();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    this.notifications.slice().reverse().forEach((n, i) => {
      const age = (now - n.born) / n.ttl;
      const alpha = age < 0.8 ? 1 : 1 - (age - 0.8) / 0.2;
      const floatY = H / 2 - 80 - i * 26 - age * 20;

      ctx.globalAlpha = alpha;
      ctx.font = 'bold 14px "Courier New"';
      ctx.fillStyle = n.color;
      ctx.fillText(n.text, W / 2, floatY);
    });

    ctx.globalAlpha = 1;
  }

  /**
   * Persistent reminder while `state.spectating` is set (see GameState) —
   * without it there's nothing on screen to say the camera, stat bars and
   * hotbar all belong to someone else right now.
   */
  private drawSpectateBanner(me: PlayerState | undefined, W: number): void {
    const { ctx } = this;
    const text = `👁 Spectating ${me?.name ?? '…'} — Esc or /unspectate to stop`;

    ctx.font = 'bold 13px "Courier New"';
    const padX = 14;
    const textW = ctx.measureText(text).width;
    const boxW = textW + padX * 2;
    const boxH = 26;
    const x = (W - boxW) / 2;
    const y = 10;

    ctx.fillStyle = 'rgba(20,20,20,0.75)';
    ctx.fillRect(x, y, boxW, boxH);
    ctx.strokeStyle = '#56c9ff';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, boxW - 1, boxH - 1);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#56c9ff';
    ctx.fillText(text, W / 2, y + boxH / 2 + 1);
  }

  // ── Util ───────────────────────────────────────────────────────────────────

  /**
   * Draws an item's icon centred on (cx, cy) at roughly `size` px across.
   * Items that have real in-world art use that sprite, so the HUD shows the
   * same pixel campfire the player sees on the ground; anything else falls
   * back to an emoji glyph.
   */
  private drawItemIcon(item: string, cx: number, cy: number, size: number, fallback?: string, ctx: CanvasRenderingContext2D = this.ctx): void {

    // Items with real in-world art draw that sprite. Snap to a whole-pixel
    // block size, and offset odd sizes by half a pixel so every block edge
    // lands on an integer — otherwise the icon picks up anti-aliased edges
    // and stops reading as pixel art.
    const drawSprite = (halfBlocks: number, draw: (block: number) => void): void => {
      const block = Math.max(2, Math.round(size / (halfBlocks * 2)));
      const half = block % 2 ? 0.5 : 0;
      ctx.save();
      ctx.translate(Math.round(cx) + half, Math.round(cy) + half);
      draw(block);
      ctx.restore();
    };

    if (item === 'campfire') {
      drawSprite(CAMPFIRE_SPRITE_HALF_BLOCKS, (block) => drawCampfireSprite(ctx, performance.now(), block));
      return;
    }

    if (item === CRAFTING_BENCH_ID) {
      drawSprite(BENCH_SPRITE_HALF_BLOCKS, (block) => drawCraftingBenchSprite(ctx, block));
      return;
    }

    if (item === WALL_ID) {
      drawSprite(WALL_SPRITE_HALF_BLOCKS, (block) => drawWallSprite(ctx, block));
      return;
    }

    if (item === CHEST_ID) {
      drawSprite(CHEST_SPRITE_HALF_BLOCKS, (block) => drawChestSprite(ctx, block));
      return;
    }

    if (item === 'wood') {
      drawSprite(WOOD_ICON_HALF_BLOCKS, (block) => drawWoodIcon(ctx, block));
      return;
    }

    if (item === 'stone') {
      drawSprite(STONE_ICON_HALF_BLOCKS, (block) => drawStoneIcon(ctx, block));
      return;
    }

    if (item === 'gold') {
      drawSprite(GOLD_ICON_HALF_BLOCKS, (block) => drawGoldIcon(ctx, block));
      return;
    }

    if (item === 'diamond') {
      drawSprite(DIAMOND_ICON_HALF_BLOCKS, (block) => drawDiamondIcon(ctx, block));
      return;
    }

    if (item === 'wheat') {
      drawSprite(WHEAT_ICON_HALF_BLOCKS, (block) => drawWheatIcon(ctx, block));
      return;
    }

    if (item === 'string') {
      drawSprite(STRING_ICON_HALF_BLOCKS, (block) => drawStringIcon(ctx, block));
      return;
    }

    if (item === RAW_MEAT_ID) {
      drawSprite(MEAT_ICON_HALF_BLOCKS, (block) => drawMeatIcon(ctx, block));
      return;
    }

    if (item === COOKED_MEAT_ID) {
      drawSprite(MEAT_ICON_HALF_BLOCKS, (block) => drawCookedMeatIcon(ctx, block));
      return;
    }

    if (item === LEATHER_ID) {
      drawSprite(LEATHER_ICON_HALF_BLOCKS, (block) => drawLeatherIcon(ctx, block));
      return;
    }

    if (item === BREAD_ID) {
      drawSprite(BREAD_ICON_HALF_BLOCKS, (block) => drawBreadIcon(ctx, block));
      return;
    }

    if (item === BERRY_SEED_ID) {
      drawSprite(SEED_ICON_HALF_BLOCKS, (block) => drawBerrySeedIcon(ctx, block));
      return;
    }

    // ── Frozen tundra & survival items ──
    const tundraIcon = TUNDRA_ITEM_ICONS[item];
    if (tundraIcon) {
      drawSprite(tundraIcon.halfBlocks, (block) => tundraIcon.draw(ctx, block));
      return;
    }

    if (item === WHEAT_SEED_ID) {
      drawSprite(SEED_ICON_HALF_BLOCKS, (block) => drawWheatSeedIcon(ctx, block));
      return;
    }

    if (TOOL_ITEM_IDS.has(item)) {
      drawSprite(toolIconHalfBlocks(item), (block) => drawToolIcon(ctx, item, block));
      return;
    }

    if (TORCH_ITEM_IDS.has(item)) {
      drawSprite(TORCH_ICON_HALF_BLOCKS, (block) => drawTorchIcon(ctx, block));
      return;
    }

    if (ARMOR_ITEM_IDS.has(item)) {
      drawSprite(ARMOR_ICON_HALF_BLOCKS, (block) => drawArmorIcon(ctx, item, block));
      return;
    }

    // The trading post's pooled "any fish" good draws as the commonest fish.
    const fishSpecies = FISH_SPECIES_BY_ID[item] ?? (item === ANY_FISH ? FISH_SPECIES[0] : undefined);
    if (fishSpecies) {
      drawSprite(FISH_ICON_HALF_BLOCKS, (block) => drawFishIcon(ctx, fishSpecies.color, block));
      return;
    }

    if (item === BACKPACK_ID) {
      ctx.save();
      ctx.translate(Math.round(cx), Math.round(cy));
      drawBackpackIcon(ctx, size);
      ctx.restore();
      return;
    }

    // Sprite-based rather than cell-based (see drawBerryIcon/etc. in
    // Renderer.ts) — takes a raw pixel size, so it doesn't go through the
    // drawSprite(halfBlocks, ...) wrapper above like the cell-drawn icons do.
    const resourceIcon = RESOURCE_SPRITE_ICONS[item];
    if (resourceIcon) {
      ctx.save();
      ctx.translate(Math.round(cx), Math.round(cy));
      resourceIcon(ctx, size);
      ctx.restore();
      return;
    }

    ctx.font = `${Math.round(size * 0.9)}px "Courier New"`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff';
    ctx.fillText(fallback ?? '▪', cx, cy);
  }

  private pill(x: number, y: number, w: number, h: number, r: number): void {
    const { ctx } = this;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r);
    ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h);
    ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r);
    ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
  }
}

/** Cell-drawn icons for the tundra's materials, the farm-only crops and the survival consumables (see Renderer.ts). */
const TUNDRA_ITEM_ICONS: Record<string, { halfBlocks: number; draw: (ctx: CanvasRenderingContext2D, block: number) => void }> = {
  [ICE_ID]: { halfBlocks: ICE_ICON_HALF_BLOCKS, draw: drawIceIcon },
  cactus: { halfBlocks: CACTUS_ICON_HALF_BLOCKS, draw: drawCactusIcon },
  [ICE_PACK_ID]: { halfBlocks: ICE_PACK_ICON_HALF_BLOCKS, draw: drawIcePackIcon },
  [FUR_ID]: { halfBlocks: FUR_ICON_HALF_BLOCKS, draw: drawFurIcon },
  [FUR_COAT_ID]: { halfBlocks: FUR_COAT_ICON_HALF_BLOCKS, draw: drawFurCoatIcon },
  [WATER_FLASK_ID]: { halfBlocks: FLASK_ICON_HALF_BLOCKS, draw: drawWaterFlaskIcon },
  [MUSHROOM_STEW_ID]: { halfBlocks: STEW_ICON_HALF_BLOCKS, draw: drawStewIcon },
  carrot: { halfBlocks: CARROT_ICON_HALF_BLOCKS, draw: drawCarrotIcon },
  pumpkin: { halfBlocks: PUMPKIN_ICON_HALF_BLOCKS, draw: drawPumpkinIcon },
  [CARROT_CAKE_ID]: { halfBlocks: CARROT_CAKE_ICON_HALF_BLOCKS, draw: drawCarrotCakeIcon },
  [PUMPKIN_SOUP_ID]: { halfBlocks: STEW_ICON_HALF_BLOCKS, draw: drawPumpkinSoupIcon },
  [CARROT_SEED_ID]: { halfBlocks: SEED_ICON_HALF_BLOCKS, draw: drawCarrotSeedIcon },
  [PUMPKIN_SEED_ID]: { halfBlocks: SEED_ICON_HALF_BLOCKS, draw: drawPumpkinSeedIcon },
  [BANDAGE_ID]: { halfBlocks: BANDAGE_ICON_HALF_BLOCKS, draw: drawBandageIcon },
  [BEDROLL_ID]: { halfBlocks: BEDROLL_SPRITE_HALF_BLOCKS, draw: drawBedrollSprite },
  door: { halfBlocks: DOOR_SPRITE_HALF_BLOCKS, draw: (ctx, block) => drawDoorSprite(ctx, block) },
  raft: { halfBlocks: RAFT_SPRITE_HALF_BLOCKS, draw: (ctx, block) => drawRaftSprite(ctx, block) },
  frost_fang: { halfBlocks: TROPHY_ICON_HALF_BLOCKS, draw: (ctx, block) => drawTrophyIcon(ctx, 'frost_fang', block) },
  scarab_shell: { halfBlocks: TROPHY_ICON_HALF_BLOCKS, draw: (ctx, block) => drawTrophyIcon(ctx, 'scarab_shell', block) },
  queen_silk: { halfBlocks: TROPHY_ICON_HALF_BLOCKS, draw: (ctx, block) => drawTrophyIcon(ctx, 'queen_silk', block) },
};

/** A recipe's name, plus how many it makes when that's more than one. */
const craftLabel = (r: Recipe): string => (r.makes ? `${r.name} ×${r.makes}` : r.name);

// The two food types' hotbar icons, each reusing the real in-world sprite
// (see drawItemIcon above and Renderer.ts's drawBerryIcon/etc.) rather than
// a unified "food" icon or an emoji placeholder.
const RESOURCE_SPRITE_ICONS: Record<string, (ctx: CanvasRenderingContext2D, size: number) => void> = {
  berry: drawBerryIcon,
  mushroom: drawMushroomIcon,
};

// ── Stat bar animation ───────────────────────────────────────────────────────
// See HUD.stepStatBar for how these fit together.

/** One stat bar's animated state; all values are fractions of the bar (0..1). */
interface StatBarAnim {
  /** Where the live fill is drawn — eases toward `target`. */
  shown: number;
  /** The damage trail's edge: ≥ shown, held after a sharp drop then drained. */
  ghost: number;
  /** The real value as of last frame — for measuring how fast it's falling. */
  target: number;
  /** performance.now() until which the ghost holds still. */
  holdUntil: number;
  /** Ghost drain speed (fraction/second) for the current drain; 0 = not draining. */
  drainRate: number;
}

/** How long the damage trail waits before draining. */
const STAT_GHOST_HOLD_MS = 400;
/** How long the trail takes to drain down once it starts. */
const STAT_GHOST_DRAIN_MS = 500;
/** Falling faster than this (fraction of the bar per second) counts as a hit. */
const STAT_SHARP_DROP_PER_SEC = 0.25;
/** Live fill easing rates (1/s) — snappy on the way down, gentle on the way up. */
const STAT_EASE_DOWN = 18;
const STAT_EASE_UP = 5;
/** How much the HP bar swells at the peak of a heartbeat thump. */
const STAT_HEARTBEAT_SCALE = 0.07;
/** Hotbar count text bump: duration and peak extra scale. */
const COUNT_BUMP_MS = 250;
const COUNT_BUMP_SCALE = 0.5;

/**
 * The low-HP heartbeat as a 0..1 pulse at `now`: a double beat — a strong
 * thump, a softer one just behind it, then a rest — the classic "lub-dub".
 * `severity` is how far into the red HP is, 1 at the threshold down to 0 at
 * empty, and quickens the pulse as it falls (about 75 bpm → 120 bpm).
 */
function heartbeat(now: number, severity: number): number {
  const period = 500 + 300 * Math.max(0, Math.min(1, severity));
  const t = (now % period) / period;
  const bump = (c: number, w: number): number => Math.exp(-(((t - c) / w) ** 2));
  return Math.min(1, bump(0.08, 0.06) + 0.7 * bump(0.3, 0.06));
}

const TOOL_ITEM_IDS = new Set([
  WOODEN_AXE_ID,
  WOODEN_PICKAXE_ID,
  WOODEN_SWORD_ID,
  STONE_AXE_ID,
  STONE_PICKAXE_ID,
  STONE_SWORD_ID,
  GOLD_AXE_ID,
  GOLD_PICKAXE_ID,
  GOLD_SWORD_ID,
  DIAMOND_AXE_ID,
  DIAMOND_PICKAXE_ID,
  DIAMOND_SWORD_ID,
  FISHING_ROD_ID,
  STURDY_ROD_ID,
  GOLD_ROD_ID,
  DIAMOND_ROD_ID,
  WOODEN_HOE_ID,
  WATERING_CAN_ID,
]);

/** dayTime: 0 = noon, 0.5 = midnight, wraps 0..1 → a 12-hour clock string. */
function formatGameTime(dayTime: number): string {
  const totalMinutes = (((dayTime * 24 + 12) % 24) * 60) % 1440;
  const hour24 = Math.floor(totalMinutes / 60);
  const minute = Math.floor(totalMinutes % 60);
  const period = hour24 < 12 ? 'AM' : 'PM';
  const hour12 = hour24 % 12 || 12;
  return `${hour12}:${minute.toString().padStart(2, '0')} ${period}`;
}
