import { MAP_SIZE } from './constants';
import { RECIPES } from './crafting';
import { FISH_SPECIES, FishRarity } from './fish';

// ── Central marketplace ──────────────────────────────────────────────────────
// A fixed plaza dead in the middle of the map (always plains — the dark
// forest, desert, tundra and sea all sit around the edges). Like the dark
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
export const MARKET_Y = MAP_SIZE / 2;
/** The safe zone and the paved plaza's radius. */
export const MARKET_RADIUS = 420;
/** Extra margin kept clear of trees/rocks/lakes around the plaza, so its edge isn't crowded. */
export const MARKET_CLEARING_MARGIN = 60;
/** Ring the eight stands sit on. */
export const MARKET_STAND_RING = 235;
/** Ring the four shop buildings sit on, between the stands. */
export const MARKET_SHOP_RING = 355;
/** How close (to a stand's centre) a player must be to trade with its merchant. */
export const STAND_USE_RADIUS = 110;
/** Solid radius of a stand, for players and pathing. */
export const STAND_COLLISION_RADIUS = 36;
/** Solid radius of a shop building. */
export const SHOP_COLLISION_RADIUS = 46;
/** The central fountain's solid radius. */
export const FOUNTAIN_RADIUS = 42;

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

// Clockwise from north. Each lands on one of eight evenly spaced slots on
// MARKET_STAND_RING; the gaps between them are the plaza's ways in.
const STAND_DEFS: StandDef[] = [
  {
    id: 'lumber',
    name: 'Lumber Merchant',
    blurb: 'Wood and anything made of wood',
    awning: ['#c0392b', '#f5e6c8'],
    look: { hair: 2, skin: 2, hat: 2 },
    shouts: ['Timber! Buying timber!', 'Old axes? I\'ll take them!', 'Walls, benches, chests — all wanted!'],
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
    shouts: ['Solid stone, solid prices!', 'Bring me your rocks!', 'Stone tools bought here!'],
    goods: ['stone', 'stone_axe', 'stone_pickaxe', 'stone_sword', 'stone_armor', 'watering_can'],
  },
  {
    id: 'goldsmith',
    name: 'Goldsmith',
    blurb: 'Gold and golden gear',
    awning: ['#f1c40f', '#8e44ad'],
    look: { hair: 1, skin: 3, hat: 3 },
    shouts: ['Gold! Glittering gold!', 'Top score for golden tools!', 'Shiny things wanted!'],
    goods: ['gold', 'gold_axe', 'gold_pickaxe', 'gold_sword', 'gold_armor'],
  },
  {
    id: 'gems',
    name: 'Gem Dealer',
    blurb: 'Diamonds and diamond gear',
    awning: ['#2ecc71', '#16a085'],
    look: { hair: 6, skin: 0, hat: 3 },
    shouts: ['Diamonds are forever!', 'Rare gems, rare rewards!', 'Psst... got any diamonds?'],
    goods: ['diamond', 'diamond_axe', 'diamond_pickaxe', 'diamond_sword', 'diamond_armor'],
  },
  {
    id: 'grocer',
    name: 'Greengrocer',
    blurb: 'Berries, wheat, mushrooms and baked goods',
    awning: ['#27ae60', '#f9e79f'],
    look: { hair: 3, skin: 1, hat: 4 },
    shouts: ['Fresh berries wanted!', 'Wheat and bread, bought daily!', 'Mushrooms! Any mushrooms?'],
    goods: [
      'berry', 'mushroom', 'wheat', 'berry_seed', 'wheat_seed', 'bread', 'mushroom_stew',
    ],
  },
  {
    id: 'fish',
    name: 'Fishmonger',
    blurb: 'Every fish that swims',
    awning: ['#2980b9', '#ecf0f1'],
    look: { hair: 4, skin: 0, hat: 2 },
    shouts: ['Fresh fish! Fresh fish!', 'Golden carp? Name your price!', 'Ice-cold catches wanted!'],
    goods: FISH_SPECIES.map((f) => f.id),
  },
  {
    id: 'tanner',
    name: 'Tanner & Furrier',
    blurb: 'Hides, furs, string and meat',
    awning: ['#a0522d', '#f0d9b5'],
    look: { hair: 2, skin: 4, hat: 0 },
    shouts: ['Leather and furs!', 'Spider silk, good price!', 'Meat for the stew pot!'],
    goods: ['leather', 'fur', 'string', 'meat', 'cooked_meat', 'backpack', 'bandage', 'fur_coat', 'bedroll'],
  },
  {
    id: 'curios',
    name: 'Desert & Frost Curios',
    blurb: 'Cactus, ice and exotic wares',
    awning: ['#e67e22', '#5dade2'],
    look: { hair: 7, skin: 3, hat: 4 },
    shouts: ['Cactus! Top score for cactus!', 'Ice from the far north!', 'Exotic goods wanted!'],
    goods: ['cactus', 'ice', 'ice_pack', 'water_flask'],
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

const SHOP_DEFS: Omit<MarketShop, 'x' | 'y' | 'facing'>[] = [
  { id: 'bakery', name: 'Bakery', roof: '#c0392b' },
  { id: 'tavern', name: 'Tavern', roof: '#2c3e50' },
  { id: 'tailor', name: 'Tailor', roof: '#8e44ad' },
  { id: 'smithy', name: 'Smithy', roof: '#d35400' },
];

/** Decorative wooden shop buildings, on the diagonals between stands. */
export const MARKET_SHOPS: MarketShop[] = SHOP_DEFS.map((def, i) => {
  const angle = -Math.PI / 4 + (i / SHOP_DEFS.length) * Math.PI * 2 + Math.PI / 8;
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
