import { BossKind, BossMove, BossState, BossDef, BOSS_DEFS } from '@io-game/shared';

let nextId = 0;

/** An attack being wound up: it lands when `remaining` reaches 0 (see Game.updateBoss). */
export interface BossWindupServer {
  move: BossMove;
  remaining: number;
  total: number;
  x: number;
  y: number;
  radius: number;
  angle?: number;
  length?: number;
}

/**
 * A rare biome boss (see BOSS_DEFS). Every attack is a wind-up first, sent to
 * clients as BossState.windup so the danger zone is drawn on the ground and
 * a player who reads it can step out before it lands.
 */
export class ServerBoss {
  readonly id: string;
  readonly kind: BossKind;
  readonly def: BossDef;
  x: number;
  y: number;
  /** Where it spawned — it never strays far from here (see Game.bossTarget). */
  readonly homeX: number;
  readonly homeY: number;
  angle = 0;
  hp: number;

  targetId: string | null = null;
  attackCooldown = 0;
  specialCooldown = 3;
  attackSeq = 0;
  windup: BossWindupServer | null = null;
  /** Frost wolf's charge in progress: direction, time left, and who it has already hit. */
  charge: { dx: number; dy: number; remaining: number; hit: Set<string> } | null = null;
  /** Giant scarab: underground until the burrow wind-up ends. */
  burrowed = false;

  wanderTarget: { x: number; y: number } | null = null;
  wanderTimer = 0;
  path: { x: number; y: number }[] = [];
  repathTimer = 0;

  /** Spider ids the queen has summoned, so she can cap her brood. */
  readonly brood = new Set<string>();

  constructor(kind: BossKind, x: number, y: number) {
    this.id = `boss${nextId++}`;
    this.kind = kind;
    this.def = BOSS_DEFS[kind];
    this.x = x;
    this.y = y;
    this.homeX = x;
    this.homeY = y;
    this.hp = this.def.maxHp;
  }

  toState(): BossState {
    const state: BossState = {
      id: this.id,
      kind: this.kind,
      x: this.x,
      y: this.y,
      angle: this.angle,
      hp: this.hp,
      maxHp: this.def.maxHp,
      aggro: this.targetId !== null,
      attackSeq: this.attackSeq,
    };
    if (this.windup) {
      const w = this.windup;
      state.windup = {
        move: w.move,
        progress: 1 - w.remaining / w.total,
        x: w.x,
        y: w.y,
        radius: w.radius,
        ...(w.angle !== undefined ? { angle: w.angle } : {}),
        ...(w.length !== undefined ? { length: w.length } : {}),
      };
    }
    if (this.burrowed) state.burrowed = true;
    if (this.charge) state.charging = true;
    return state;
  }
}
