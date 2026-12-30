// ── Pets, rafts and bosses ───────────────────────────────────────────────────
// Tuning for the tamed fox, the raft and the three biome bosses. Kept apart
// from constants.ts so each feature's numbers sit together.

import type { BossKind, BossMove } from './types';

// ── Pets ─────────────────────────────────────────────────────────────────────
/** Raw meat a wild fox has to be fed (by swinging at it with meat in hand) before it's tamed. */
export const TAME_MEAT_NEEDED = 3;
/** Seconds a fox stays calm (won't bite) after being fed. */
export const TAME_CALM_SECONDS = 2.5;
/** A pet trots back once it's further than this from its owner. */
export const PET_FOLLOW_DIST = 70;
/** Further than this and it simply catches up (teleports beside its owner). */
export const PET_LEASH_DIST = 700;
/** A pet attacks hostiles within this distance of its owner. */
export const PET_GUARD_RANGE = 240;
export const PET_SPEED = 170; // A touch faster than a player, so it keeps up
export const PET_DAMAGE = 40;
export const PET_ATTACK_COOLDOWN = 0.8;
export const PET_REGEN_RATE = 4; // HP per second

// ── Raft ─────────────────────────────────────────────────────────────────────
export const RAFT_ID = 'raft';
/** Speed on water while holding a raft (wading without one is LAKE_SLOW_MULTIPLIER). */
export const RAFT_SPEED_MULTIPLIER = 1.2;

// ── Doors ────────────────────────────────────────────────────────────────────
export const DOOR_ID = 'door';

// ── Bosses ───────────────────────────────────────────────────────────────────
export const FROST_FANG_ID = 'frost_fang';
export const SCARAB_SHELL_ID = 'scarab_shell';
export const QUEEN_SILK_ID = 'queen_silk';
export const TITAN_ARMOR_ID = 'titan_armor';
export const TITAN_ARMOR_DAMAGE_REDUCTION = 0.72;

export interface BossDef {
  kind: BossKind;
  name: string;
  /** Where it lives, as shown in announcements: "the frozen tundra". */
  home: string;
  maxHp: number;
  speed: number;
  /** Body radius — how big it is to hit, and to bump into. */
  radius: number;
  /** Its basic attack: a slam around itself, after a short wind-up. */
  slamDamage: number;
  slamRadius: number;
  slamWindup: number;
  slamCooldown: number;
  /** Its signature move. */
  special: Exclude<BossMove, 'slam'>;
  specialWindup: number;
  specialCooldown: number;
  specialDamage: number;
  specialRadius: number;
  aggroRange: number;
  loseInterestRange: number;
  /** Unique drop, plus a pile of the ordinary stuff. */
  trophy: string;
  extraDrops: Record<string, number>;
  score: number;
}

export const BOSS_DEFS: Record<BossKind, BossDef> = {
  frost_wolf: {
    kind: 'frost_wolf',
    name: 'Frost Wolf',
    home: 'the frozen tundra',
    maxHp: 3000,
    speed: 118,
    radius: 42,
    slamDamage: 24,
    slamRadius: 90,
    slamWindup: 0.65,
    slamCooldown: 1.6,
    // Lunges down a straight lane — step sideways out of it.
    special: 'charge',
    specialWindup: 0.9,
    specialCooldown: 6,
    specialDamage: 32,
    specialRadius: 46, // half the lane's width
    aggroRange: 330,
    loseInterestRange: 520,
    trophy: FROST_FANG_ID,
    extraDrops: { fur: 8, meat: 4 },
    score: 600,
  },
  giant_scarab: {
    kind: 'giant_scarab',
    name: 'Giant Scarab',
    home: 'the desert',
    maxHp: 3400,
    speed: 104,
    radius: 46,
    slamDamage: 26,
    slamRadius: 95,
    slamWindup: 0.75,
    slamCooldown: 1.8,
    // Digs under the sand and bursts up beneath you — keep moving.
    special: 'burrow',
    specialWindup: 1.5,
    specialCooldown: 8,
    specialDamage: 38,
    specialRadius: 85,
    aggroRange: 330,
    loseInterestRange: 520,
    trophy: SCARAB_SHELL_ID,
    extraDrops: { meat: 6, diamond: 2 },
    score: 650,
  },
  spider_queen: {
    kind: 'spider_queen',
    name: 'Spider Queen',
    home: 'the dark forest',
    maxHp: 3200,
    speed: 108,
    radius: 48,
    slamDamage: 24,
    slamRadius: 88,
    slamWindup: 0.7,
    slamCooldown: 1.7,
    // Calls a brood of spiders to her side.
    special: 'summon',
    specialWindup: 1.1,
    specialCooldown: 11,
    specialDamage: 0,
    specialRadius: 110,
    aggroRange: 330,
    loseInterestRange: 520,
    trophy: QUEEN_SILK_ID,
    extraDrops: { string: 10, gold: 6 },
    score: 600,
  },
};

export const BOSS_KINDS = Object.keys(BOSS_DEFS) as BossKind[];
/** Seconds after the server starts before each boss first appears. */
export const BOSS_FIRST_SPAWN = 120;
/** Seconds after a boss dies before it comes back. */
export const BOSS_RESPAWN = 600;
/** How fast a boss heals while nobody is fighting it, as a share of max HP per second. */
export const BOSS_IDLE_REGEN = 0.03;
/** Frost wolf's charge: speed and how long it runs. */
export const BOSS_CHARGE_SPEED = 460;
export const BOSS_CHARGE_TIME = 0.6;
/** Spiders the queen calls each time, and how many of hers may be alive at once. */
export const QUEEN_BROOD_SIZE = 3;
export const QUEEN_BROOD_MAX = 6;
/** Spawn chance-of-not-blocking: bosses never spawn within this of a player. */
export const BOSS_MIN_PLAYER_SPAWN_DIST = 450;
/** How far past its biome a boss will follow someone before turning back. */
export const BOSS_LEASH_LEEWAY = 250;
