// ── Animal attacks ───────────────────────────────────────────────────────────
// Every hostile animal attacks the same way: it stops, winds up for a moment
// facing a fixed direction, then strikes along it. The wind-up is sent to the
// client (see MobWindup) so a player can see the strike coming and step aside.
// Each animal has a quick bite plus one special move that punishes simply
// backing away in a straight line.

/** One attack an animal can make. See Game.beginStrike/tickStrike. */
export interface MobMove {
  id: 'bite' | 'pounce' | 'web' | 'charge';
  /** Seconds between committing to a direction and striking. */
  windUp: number;
  /** Seconds after striking before this move (a bite or a special) can be used again. */
  cooldown: number;
  /** Seconds the animal stands still after striking — the opening to hit it back. */
  recover: number;
  damage: number;
  /** How far the strike reaches: a bite's range, a dash's length, or a web's flight. */
  reach: number;
  /** Units per second for a dash (pounce/charge) or a flying web; absent for a bite. */
  speed?: number;
  /** Distance to the target within which an animal chooses this special move. */
  minRange?: number;
  maxRange?: number;
}

export const FOX_BITE: MobMove = { id: 'bite', windUp: 0.3, cooldown: 0.6, recover: 0, damage: 11, reach: 48 };
export const FOX_POUNCE: MobMove = {
  id: 'pounce', windUp: 0.45, cooldown: 4.5, recover: 0.6, damage: 16, reach: 210, speed: 430, minRange: 50, maxRange: 200,
};
export const SPIDER_BITE: MobMove = { id: 'bite', windUp: 0.3, cooldown: 0.6, recover: 0, damage: 15, reach: 58 };
export const SPIDER_WEB: MobMove = {
  id: 'web', windUp: 0.45, cooldown: 4.5, recover: 0, damage: 0, reach: 400, speed: 330, minRange: 60, maxRange: 300,
};
export const BEETLE_BITE: MobMove = { id: 'bite', windUp: 0.25, cooldown: 0.4, recover: 0, damage: 9, reach: 46 };
export const BEETLE_CHARGE: MobMove = {
  id: 'charge', windUp: 0.5, cooldown: 4.5, recover: 0.7, damage: 14, reach: 250, speed: 400, minRange: 50, maxRange: 230,
};

/** Half-width of the cone in front of an animal that its bite covers. */
export const BITE_HALF_ANGLE = Math.PI / 3;
/** Extra slack added to the two bodies' radii when a dash or web connects. */
export const STRIKE_HIT_SLOP = 3;

/** An attack being wound up, as sent to clients. */
export interface MobWindup {
  move: MobMove['id'];
  /** 0..1 through the wind-up. */
  progress: number;
  /** How far the strike will reach, for drawing the warning on the ground. */
  reach: number;
}

// ── Knockback ────────────────────────────────────────────────────────────────
/** A player's hit shoves an animal back at this speed for KNOCKBACK_SECONDS. */
export const KNOCKBACK_SPEED = 130;
export const KNOCKBACK_SECONDS = 0.12;

// ── Webs ─────────────────────────────────────────────────────────────────────
export const WEB_RADIUS = 8;
/** Walking speed is multiplied by this while webbed. */
export const WEB_SLOW_MULTIPLIER = 0.4;
export const WEB_SLOW_SECONDS = 2.5;
/** A spider rushes in this much faster while its target is webbed. */
export const WEB_RUSH_MULTIPLIER = 1.6;

/** A spider's web in flight. */
export interface WebState {
  id: string;
  x: number;
  y: number;
  angle: number;
}

// ── Peaceful animals ─────────────────────────────────────────────────────────
// Rabbits and deer live on the plains (rabbits also just inside the dark
// forest's edge, where foxes hunt them). They never attack: they sprint away
// from anyone who comes close, then tire and slow down, which is when a
// player on foot can catch them.
export type PreyKind = 'rabbit' | 'deer';

export interface PreyState {
  id: string;
  kind: PreyKind;
  x: number;
  y: number;
  angle: number;
  hp: number;
  maxHp: number;
}

export interface PreyStats {
  radius: number;
  maxHp: number;
  /** Speed while ambling about. */
  walkSpeed: number;
  sprintSpeed: number;
  sprintSeconds: number;
  /** Speed once out of breath — slower than a player's 150. */
  tiredSpeed: number;
  tiredSeconds: number;
  /** Starts running when a player comes this close. */
  fleeRange: number;
  /** Most alive at once. */
  maxCount: number;
  meat: number;
  leather: number;
  score: number;
}

export const PREY: Record<PreyKind, PreyStats> = {
  rabbit: {
    radius: 11, maxHp: 30, walkSpeed: 45, sprintSpeed: 185, sprintSeconds: 1.1, tiredSpeed: 90, tiredSeconds: 1.8,
    fleeRange: 120, maxCount: 26, meat: 1, leather: 0, score: 15,
  },
  deer: {
    radius: 20, maxHp: 90, walkSpeed: 40, sprintSpeed: 195, sprintSeconds: 1.4, tiredSpeed: 90, tiredSeconds: 2.4,
    fleeRange: 170, maxCount: 14, meat: 2, leather: 1, score: 40,
  },
};
/** Seconds between daytime attempts to replace a missing rabbit or deer. */
export const PREY_SPAWN_INTERVAL = 5;
export const PREY_MIN_PLAYER_SPAWN_DIST = 350;
/** Keeps running until this many times fleeRange away. */
export const PREY_CALM_MULTIPLIER = 1.7;
/** How far inside the dark forest's edge a rabbit will live. */
export const RABBIT_FOREST_DEPTH = 450;

// ── Foxes hunting rabbits ────────────────────────────────────────────────────
export const FOX_HUNT_RANGE = 220;
/** Seconds a fox keeps after one rabbit before giving up. */
export const FOX_HUNT_SECONDS = 9;
/** Seconds before a fox hunts again after giving up, and after a kill. */
export const FOX_HUNT_REST = 12;
export const FOX_FED_SECONDS = 45;
