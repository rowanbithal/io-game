import { MAP_SIZE, DARK_FOREST_BAND, SEA_BAND, SEA_SAND_WIDTH } from './constants';
import { RECIPES } from './crafting';
import { FISH_SPECIES, FishRarity } from './fish';

// ── Central marketplace ──────────────────────────────────────────────────────
// A fixed clearing in the middle of the plains — halfway between the dark
// forest's edge and the top of the beach, centred left to right. Like the dark
// forest band it is a pure function of MAP_SIZE, so the server (safe zone,
// collision, selling) and the client (drawing the plaza, stands, shops and
// NPCs) agree on every position without anything crossing the network.
//
// Inside MARKET_RADIUS:
// - no resources, lakes, structures or farm plots (see World.generate and
//   Game.isPlaceable/isTillable);
// - no PvP — a swing never damages a player when either side is inside;
// - spiders, foxes and beetles can't enter and won't target anyone inside.
//
// Each stand has a merchant who buys one family of goods for score (see
// MarketStand.buys and Game.handleMarketSell).

export const MARKET_X = MAP_SIZE / 2;
export const MARKET_Y = Math.round((DARK_FOREST_BAND + SEA_BAND - SEA_SAND_WIDTH) / 2);
/** The safe zone's radius — marked on the ground by a ring of fence posts. */
export const MARKET_RADIUS = 320;
/** Extra margin kept clear of trees/rocks/lakes around the plaza, so its edge isn't crowded. */
export const MARKET_CLEARING_MARGIN = 60;
/** Ring the stands sit on. */
export const MARKET_STAND_RING = 180;
/** Ring the two shop buildings sit on, between the stands. */
export const MARKET_SHOP_RING = 258;
/** How close (to a stand's centre) a player must be to trade with its merchant. */
export const STAND_USE_RADIUS = 110;
/** Solid radius of a stand, for players and pathing. */
export const STAND_COLLISION_RADIUS = 36;
/** Solid radius of a shop building. */
export const SHOP_COLLISION_RADIUS = 46;
/** The central well's solid radius. */
export const FOUNTAIN_RADIUS = 24;

/** Which way a stand's counter (and its merchant) faces — the side toward the plaza's centre. */
export type Facing = 'up' | 'down' | 'left' | 'right';

export interface MarketStand {
  id: string;
  /** The merchant's title, shown over their head and on the sell panel. */
  name: string;
  /** Short line on what they buy, for the sell panel's header. */
  blurb: string;
  x: number;
  y: number;
  facing: Facing;
  /** Awning stripe colours (two alternating). */
  awning: [string, string];
  /** Merchant look indices — see shared/appearance.ts. */
  look: { hair: number; skin: number; hat: number };
  /** Lines the merchant calls out now and then. */
  shouts: string[];
  /** Item id → score paid per unit. */
  buys: Record<string, number>;
}

export interface MarketShop {
  id: string;
  name: string;
  x: number;
  y: number;
  /** Which way its front door faces — toward the plaza's centre. */
  facing: Facing;
  roof: string;
}

// ── Prices ───────────────────────────────────────────────────────────────────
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

function buying(ids: string[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const id of ids) {
    const p = MARKET_PRICES[id];
    if (p !== undefined) out[id] = p;
  }
  return out;
}

// ── Layout ───────────────────────────────────────────────────────────────────

interface StandDef extends Omit<MarketStand, 'x' | 'y' | 'facing' | 'buys'> {
  goods: string[];
}

// Clockwise from north, evenly spaced on MARKET_STAND_RING.
const STAND_DEFS: StandDef[] = [
  {
    id: 'lumber',
    name: 'Lumber Merchant',
    blurb: 'Wood and anything made of wood',
    awning: ['#c0392b', '#f5e6c8'],
    look: { hair: 2, skin: 2, hat: 2 },
    shouts: ['Timber! Buying timber!', 'Old axes? I\'ll take them!'],
    goods: [
      'wood', 'wooden_axe', 'wooden_pickaxe', 'wooden_sword', 'wooden_armor', 'wall', 'campfire',
      'crafting_bench', 'chest', 'torch', 'wooden_hoe', 'fishing_rod',
    ],
  },
  {
    id: 'mason',
    name: 'Stonemason',
    blurb: 'Stone and stone gear',
    awning: ['#7f8c8d', '#ecf0f1'],
    look: { hair: 5, skin: 1, hat: 1 },
    shouts: ['Bring me your rocks!', 'Stone tools bought here!'],
    goods: ['stone', 'stone_axe', 'stone_pickaxe', 'stone_sword', 'stone_armor', 'watering_can'],
  },
  {
    id: 'jeweller',
    name: 'Jeweller',
    blurb: 'Gold, diamonds and precious gear',
    awning: ['#f1c40f', '#8e44ad'],
    look: { hair: 1, skin: 3, hat: 3 },
    shouts: ['Gold and diamonds wanted!', 'Top score for shiny things!'],
    goods: [
      'gold', 'gold_axe', 'gold_pickaxe', 'gold_sword', 'gold_armor',
      'diamond', 'diamond_axe', 'diamond_pickaxe', 'diamond_sword', 'diamond_armor',
    ],
  },
  {
    id: 'provisions',
    name: 'Grocer & Fishmonger',
    blurb: 'Food, crops and fish',
    awning: ['#27ae60', '#f9e79f'],
    look: { hair: 3, skin: 1, hat: 4 },
    shouts: ['Fresh fish! Fresh berries!', 'Wheat and bread bought daily!'],
    goods: [
      'berry', 'mushroom', 'wheat', 'berry_seed', 'wheat_seed', 'bread', 'mushroom_stew', 'cooked_meat',
      ...FISH_SPECIES.map((f) => f.id),
    ],
  },
  {
    id: 'curios',
    name: 'Hides & Curios',
    blurb: 'Cactus, ice, hides and furs',
    awning: ['#e67e22', '#5dade2'],
    look: { hair: 7, skin: 3, hat: 2 },
    shouts: ['Cactus! Top score for cactus!', 'Furs and leather wanted!'],
    goods: [
      'cactus', 'ice', 'ice_pack', 'water_flask', 'leather', 'fur', 'string', 'meat',
      'backpack', 'bandage', 'fur_coat', 'bedroll',
    ],
  },
];

function facingToCentre(angle: number): Facing {
  // Screen angles: 0 = east, π/2 = south. The counter faces back toward the
  // centre, i.e. opposite the stand's own direction from it. Diagonals pick
  // the vertical side, which reads better for a top-down stall.
  const dx = -Math.cos(angle);
  const dy = -Math.sin(angle);
  if (Math.abs(dx) > Math.abs(dy) + 0.01) return dx > 0 ? 'right' : 'left';
  return dy > 0 ? 'down' : 'up';
}

export const MARKET_STANDS: MarketStand[] = STAND_DEFS.map((def, i) => {
  const angle = -Math.PI / 2 + (i / STAND_DEFS.length) * Math.PI * 2;
  const { goods, ...rest } = def;
  return {
    ...rest,
    x: Math.round(MARKET_X + Math.cos(angle) * MARKET_STAND_RING),
    y: Math.round(MARKET_Y + Math.sin(angle) * MARKET_STAND_RING),
    facing: facingToCentre(angle),
    buys: buying(goods),
  };
});

export const MARKET_STANDS_BY_ID: Record<string, MarketStand> = Object.fromEntries(
  MARKET_STANDS.map((s) => [s.id, s]),
);

/** Angle (radians, 0 = east) halfway between stand `i` and the next one. */
export function marketGapAngle(i: number): number {
  return -Math.PI / 2 + ((i + 0.5) / STAND_DEFS.length) * Math.PI * 2;
}

const SHOP_DEFS: (Omit<MarketShop, 'x' | 'y' | 'facing'> & { gap: number })[] = [
  { id: 'bakery', name: 'Bakery', roof: '#c0392b', gap: 0 },
  { id: 'tavern', name: 'Tavern', roof: '#2c3e50', gap: 3 },
];

/** Gaps between stands that lead out of the market (the others have a shop in them). */
export const MARKET_ENTRANCE_GAPS: number[] = STAND_DEFS.map((_, i) => i).filter((i) => !SHOP_DEFS.some((d) => d.gap === i));

/** Decorative wooden shop buildings, in two of the gaps between stands. */
export const MARKET_SHOPS: MarketShop[] = SHOP_DEFS.map(({ gap, ...def }) => {
  const angle = marketGapAngle(gap);
  return {
    ...def,
    x: Math.round(MARKET_X + Math.cos(angle) * MARKET_SHOP_RING),
    y: Math.round(MARKET_Y + Math.sin(angle) * MARKET_SHOP_RING),
    facing: facingToCentre(angle),
  };
});

/** Every solid circle in the market (fountain, stands, shops) — shared by server collision and pathing. */
export const MARKET_SOLIDS: { x: number; y: number; r: number }[] = [
  { x: MARKET_X, y: MARKET_Y, r: FOUNTAIN_RADIUS },
  ...MARKET_STANDS.map((s) => ({ x: s.x, y: s.y, r: STAND_COLLISION_RADIUS })),
  ...MARKET_SHOPS.map((s) => ({ x: s.x, y: s.y, r: SHOP_COLLISION_RADIUS })),
];

/** True inside the market's safe zone. `margin` grows (or, negative, shrinks) the circle. */
export function isInMarket(x: number, y: number, margin = 0): boolean {
  const r = MARKET_RADIUS + margin;
  const dx = x - MARKET_X;
  const dy = y - MARKET_Y;
  return dx * dx + dy * dy < r * r;
}

/** The stand whose merchant (x, y) is close enough to trade with, or null. */
export function nearestStand(x: number, y: number, range = STAND_USE_RADIUS): MarketStand | null {
  let best: MarketStand | null = null;
  let bestDist = range;
  for (const s of MARKET_STANDS) {
    const d = Math.hypot(x - s.x, y - s.y);
    if (d <= bestDist) {
      best = s;
      bestDist = d;
    }
  }
  return best;
}

/** Sent client → server to sell `count` of `itemId` to a stand's merchant for score. */
export interface MarketSellRequest {
  standId: string;
  itemId: string;
  count: number;
}
