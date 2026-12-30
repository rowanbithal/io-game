/**
 * The one-line hints that teach the game as it's played: "Right-click to
 * till" the first time a hoe is held, "Wade into water to drink" the first
 * time thirst runs low. Each goes away for good once the player has done the
 * thing. This file decides which hint is showing; HUD.drawHint draws it.
 *
 * To teach a new feature, add an entry to HINTS (earlier wins when several
 * apply) and, if doing it isn't already reported, a `did(…)` call where it
 * happens. Anything in [square brackets] is drawn as a key.
 */
import {
  PlayerState,
  GameState,
  MAX_AIR,
  isFishingRod,
  WOODEN_HOE_ID,
  WATERING_CAN_ID,
  SEED_CROPS,
  RAFT_ID,
  RAW_MEAT_ID,
  TAME_MEAT_NEEDED,
  TITAN_ARMOR_ID,
  TORCH_ID,
  BACKPACK_ID,
  FUR_COAT_ID,
  WOODEN_ARMOR_ID,
  STONE_ARMOR_ID,
  GOLD_ARMOR_ID,
  DIAMOND_ARMOR_ID,
  FISH_SCORE,
  FOOD_HUNGER_RESTORE,
  RECIPES,
  RECIPES_BY_ID,
  canAfford,
  darkForestBandAt,
  isInDesert,
  isInTundra,
  seaSandStartAt,
} from '@io-game/shared';
import { itemDisplayName } from './recipeBook';

/** Something a player can do that a hint teaches. */
export type HintAction =
  | 'move' | 'gather' | 'drink' | 'warm' | 'eat' | 'wear' | 'craft'
  | 'place' | 'cast' | 'reel' | 'tame' | 'till' | 'plant' | 'water' | 'loot'
  | 'guide' | 'trade' | 'map' | 'chat';

export interface HintContext {
  me: PlayerState;
  state: GameState;
  /** The hotbar item in hand, as this client has it. */
  held: string | null;
  inventory: Record<string, number>;
  nearFire: boolean;
  nearBench: boolean;
}

interface Hint {
  id: string;
  text: string | ((c: HintContext) => string);
  when: (c: HintContext) => boolean;
  /** Doing this retires the hint for good. Without one, having been shown is enough. */
  until?: HintAction;
  /** Seconds it may spend on screen in all before it stops asking. */
  seconds: number;
  /** General tip rather than help with what's happening now: waits for a quiet moment. */
  tip?: true;
  /** A warning, shown every time it applies. */
  always?: true;
}

const has = (c: HintContext, item: string): boolean => (c.inventory[item] ?? 0) > 0;
const inCornerBiome = (c: HintContext): boolean => isInDesert(c.me.x, c.me.y) || isInTundra(c.me.x, c.me.y);

const ARMOR = [WOODEN_ARMOR_ID, STONE_ARMOR_ID, GOLD_ARMOR_ID, DIAMOND_ARMOR_ID, TITAN_ARMOR_ID];
/** How close an animal's warning or a boss has to be to be worth explaining. */
const DANGER_RANGE = 350;
const near = (c: HintContext, o: { x: number; y: number }): boolean => Math.hypot(o.x - c.me.x, o.y - c.me.y) < DANGER_RANGE;
/** Something carried that could be worn but isn't. */
function unworn(c: HintContext): string | undefined {
  const { me } = c;
  if (!me.armor) {
    const suit = ARMOR.find((id) => has(c, id));
    if (suit) return suit;
  }
  if (!me.backpack && has(c, BACKPACK_ID)) return BACKPACK_ID;
  if (!me.coat && has(c, FUR_COAT_ID)) return FUR_COAT_ID;
  if (!me.torch && !c.state.isDay && has(c, TORCH_ID)) return TORCH_ID;
  return undefined;
}

export const HINTS: Hint[] = [
  // ── Right now ──────────────────────────────────────────────────────────────
  { id: 'breath', always: true, seconds: Infinity, text: 'Get back to dry land before your breath runs out!', when: ({ me }) => me.air < 2.5 },
  { id: 'reel', until: 'reel', seconds: Infinity, text: 'A bite! [Left-click] now to reel it in', when: ({ me }) => !!me.fishing?.bite },
  { id: 'line', until: 'reel', seconds: 30, text: 'Wait for the bobber to dip, then [Left-click] to reel in', when: ({ me }) => !!me.fishing },
  { id: 'boss', seconds: 12, text: 'A boss! It marks the ground before each attack. Get out of the mark', when: (c) => c.state.bosses.some((b) => near(c, b)) },
  {
    id: 'dodge', seconds: 10, text: 'Animals mark the ground before they strike. Step sideways to dodge',
    when: (c) => [...c.state.foxes, ...c.state.spiders, ...c.state.beetles].some((a) => a.windup !== undefined && near(c, a)),
  },
  { id: 'move', until: 'move', seconds: Infinity, text: '[WASD] or arrow keys to move', when: () => true },
  { id: 'drink', until: 'drink', seconds: 60, text: 'Thirsty? Wade into water to drink', when: ({ me }) => me.thirst < 55 },
  {
    id: 'warm', until: 'warm', seconds: 60, when: ({ me }) => me.temperature < 55,
    text: (c) => has(c, 'campfire')
      ? 'Getting cold. Select your campfire and [Right-click] to place it'
      : 'Getting cold. Craft a campfire and stand beside it',
  },
  {
    id: 'eat', until: 'eat', seconds: 60, when: ({ me }) => me.hunger < 60,
    text: (c) => Object.keys(FOOD_HUNGER_RESTORE).some((id) => has(c, id))
      ? 'Hungry? Click food in your hotbar to eat it'
      : 'Hungry? Pick berries and mushrooms',
  },

  // ── What's in hand ─────────────────────────────────────────────────────────
  {
    id: 'place', until: 'place', seconds: 40,
    text: (c) => `[Right-click] or [F] to place the ${itemDisplayName(c.held!).toLowerCase()}`,
    when: ({ held }) => !!held && !!RECIPES_BY_ID[held]?.placeAs,
  },
  {
    id: 'cast', until: 'cast', seconds: 40, text: 'Aim at water and [Right-click] to cast',
    when: ({ held, me }) => isFishingRod(held) && !me.fishing,
  },
  { id: 'till', until: 'till', seconds: 40, text: '[Right-click] open grass to till it for planting', when: ({ held }) => held === WOODEN_HOE_ID },
  {
    id: 'plant', until: 'plant', seconds: 40,
    text: (c) => c.state.farmPlots.length > 0
      ? '[Right-click] tilled soil to plant the seeds'
      : 'Seeds need tilled soil. Craft a wooden hoe to make some',
    when: ({ held }) => !!held && held in SEED_CROPS,
  },
  { id: 'water', until: 'water', seconds: 40, text: '[Right-click] near crops to water them. They grow faster wet', when: ({ held }) => held === WATERING_CAN_ID },
  { id: 'raft', seconds: 12, text: 'Hold the raft and walk into water to paddle. You won’t run out of breath', when: ({ held }) => held === RAFT_ID },
  {
    id: 'tame', until: 'tame', seconds: 25, text: `Hold raw meat and swing at a wild fox to feed it. ${TAME_MEAT_NEEDED} feeds tames it`,
    when: (c) => has(c, RAW_MEAT_ID) && c.state.foxes.some((f) => !f.ownerId && near(c, f)) && !c.state.foxes.some((f) => f.ownerId === c.me.id),
  },
  {
    id: 'wear', until: 'wear', seconds: 40,
    text: (c) => `Click the ${itemDisplayName(unworn(c)!).toLowerCase()} in your hotbar to wear it`,
    when: (c) => unworn(c) !== undefined,
  },
  { id: 'gather', until: 'gather', seconds: Infinity, text: 'Aim at a tree and hold [Left-click] to gather wood', when: () => true },
  {
    id: 'craft', until: 'craft', seconds: 60, text: 'You can craft something. Click a bright item on the left',
    when: (c) => RECIPES.some((r) => canAfford(r, c.inventory) && (!r.requiresBench || c.nearBench) && (!r.requiresCampfire || c.nearFire)),
  },

  // ── Where and when ─────────────────────────────────────────────────────────
  { id: 'night', seconds: 10, text: 'Night brings spiders and cold. A campfire keeps you warm', when: ({ state }) => !state.isDay },
  { id: 'tundra', seconds: 10, text: 'Frozen tundra: cold even by day, but home to ice, fur and rare fish', when: ({ me }) => isInTundra(me.x, me.y) },
  { id: 'desert', seconds: 10, text: 'Desert: you’ll get thirsty faster. Diamonds lie in the far corner', when: ({ me }) => isInDesert(me.x, me.y) },
  {
    id: 'forest', seconds: 10, text: 'Dark forest: foxes hunt here, but there’s gold to the north',
    when: (c) => c.me.y < darkForestBandAt(c.me.x) && !inCornerBiome(c),
  },
  {
    id: 'islands', until: 'loot', seconds: 12, text: 'The islands out here hold treasure chests. A raft gets you there safely',
    when: ({ me }) => me.y > seaSandStartAt(me.x),
  },

  // ── Quiet moments ──────────────────────────────────────────────────────────
  { id: 'guide', until: 'guide', tip: true, seconds: 12, text: 'Press [H] to see how everything works', when: () => true },
  { id: 'map', until: 'map', tip: true, seconds: 10, text: 'Press [M] for the full map, with what each region holds', when: () => true },
  { id: 'farming', until: 'till', tip: true, seconds: 10, text: 'Farming: craft a wooden hoe and seeds to grow your own food', when: () => true },
  { id: 'trade', until: 'trade', tip: true, seconds: 10, text: 'Press [V] to trade crops, or sell things for score at the market', when: () => true },
  { id: 'fishing', until: 'cast', tip: true, seconds: 10, text: `Fishing: each fish is worth ${FISH_SCORE} score. A rod needs wood and spider string`, when: () => true },
  { id: 'chat', until: 'chat', tip: true, seconds: 8, text: 'Press [T] to chat', when: ({ state }) => state.players.length > 1 },
];

/** Playing with thumbs (see TouchControls) rather than a mouse and keyboard. */
export const TOUCH = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
/** A hint's keys and clicks as the on-screen buttons that do the same. Longest first. */
const TOUCH_WORDS: [string, string][] = [
  ['[WASD] or arrow keys to move', 'Drag your left thumb to move'],
  ['[Right-click] or [F]', '[USE]'],
  ['[Right-click]', '[USE]'],
  ['Aim at a tree and hold [Left-click]', 'Face a tree and hold [⚔]'],
  ['[Left-click]', '[⚔]'],
  ['Press [H]', 'Tap the Guide button'],
  ['Press [V]', 'Tap the Trade button'],
  ['Press [M]', 'Tap [Map]'],
  ['Press [T]', 'Tap [Chat]'],
  ['Click', 'Tap'],
];
function forTouch(text: string): string {
  return TOUCH_WORDS.reduce((t, [from, to]) => t.replace(from, to), text);
}

const STORAGE_KEY = 'io-game.hints';
/** Quiet seconds before each general tip, so they arrive one at a time. */
const TIP_GAP = 20;
/** How long a hint stays up, ticked off, after the player does what it says. */
const DONE_SECONDS = 1.4;

export interface ShownHint {
  text: string;
  done: boolean;
}

export class Hints {
  private readonly learned: Set<string>;
  /** Seconds each hint has been on screen since the page loaded. */
  private readonly shownFor = new Map<string, number>();
  private current: Hint | null = null;
  private currentText = '';
  private doneLeft = 0;
  private quiet = 0;
  private lastThirst: number | null = null;

  constructor() {
    let saved: unknown = [];
    try {
      saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    } catch {
      // Storage blocked or garbled — start from scratch.
    }
    this.learned = new Set(Array.isArray(saved) ? saved.filter((v): v is string => typeof v === 'string') : []);
  }

  /** The player did something a hint teaches. Cheap to call repeatedly. */
  did(action: HintAction): void {
    if (this.learned.has(action)) return;
    this.learned.add(action);
    this.save();
    if (this.current?.until === action) this.doneLeft = DONE_SECONDS;
  }

  /** Forgets everything learned, so every hint can show again. */
  reset(): void {
    this.learned.clear();
    this.shownFor.clear();
    this.current = null;
    this.doneLeft = 0;
    this.quiet = 0;
    this.save();
  }

  /**
   * Moves on by `dt` seconds and returns the hint to draw, if any. `visible`
   * is false while something covers the spot hints appear in — time on screen
   * isn't used up then, but what the player does still counts.
   */
  update(dt: number, c: HintContext, visible: boolean): ShownHint | null {
    this.watch(c);
    if (!visible) return null;

    if (this.doneLeft > 0) {
      this.doneLeft -= dt;
      return { text: this.currentText, done: true };
    }

    const next = HINTS.find((h) => this.open(h) && h.when(c) && (!h.tip || h === this.current || this.quiet >= TIP_GAP)) ?? null;
    this.current = next;
    if (!next) {
      this.quiet += dt;
      return null;
    }
    this.quiet = 0;
    const shown = (this.shownFor.get(next.id) ?? 0) + dt;
    this.shownFor.set(next.id, shown);
    // A tip, or a hint with nothing to do, is learned by being read; one that
    // asks for something just stops asking until the next visit.
    if (shown >= next.seconds && (next.tip || !next.until)) {
      this.learned.add(`seen:${next.id}`);
      this.save();
    }
    const words = typeof next.text === 'function' ? next.text(c) : next.text;
    this.currentText = TOUCH ? forTouch(words) : words;
    return { text: this.currentText, done: false };
  }

  private open(h: Hint): boolean {
    if (h.always) return true;
    if (h.until && this.learned.has(h.until)) return false;
    return !this.learned.has(`seen:${h.id}`) && (this.shownFor.get(h.id) ?? 0) < h.seconds;
  }

  /** Things learned that show in the snapshot itself rather than arriving as an event. */
  private watch({ me, nearFire }: HintContext): void {
    // Breath is only ever below full in water, so this is a wade, not a flask.
    if (me.air < MAX_AIR && me.thirst > (this.lastThirst ?? me.thirst)) this.did('drink');
    this.lastThirst = me.thirst;
    if (nearFire) this.did('warm');
    if (me.fishing) this.did('cast');
    if (me.craftingId) this.did('craft');
  }

  private save(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...this.learned]));
    } catch {
      // Storage blocked — hints just start over next visit.
    }
  }
}
