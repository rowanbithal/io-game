import { MobMove, MobWindup } from '@io-game/shared';

/** What a strike is allowed to hurt. A fox after a rabbit doesn't bite the player next to it. */
export type StrikeVictims = 'players' | 'prey';

/** An attack in progress — see Game.beginStrike/tickStrike. */
export interface Strike {
  move: MobMove;
  victims: StrikeVictims;
  phase: 'windup' | 'dash' | 'recover';
  /** Seconds into the current phase. */
  elapsed: number;
  /** Direction locked in when the wind-up began. */
  dirX: number;
  dirY: number;
  /** Units dashed so far. */
  travelled: number;
}

/** State every animal shares: where it is, the attack it's making, and any shove it's taking. */
export abstract class MobBody {
  abstract readonly id: string;
  angle = 0;
  /** Seconds until it can bite again. */
  attackCooldown = 0;
  /**
   * Seconds until its special move is ready. Starts part-way so a pack that
   * spawned together doesn't all pounce at once.
   */
  specialCooldown = 0.3 + Math.random() * 1.2;
  /** Strikes made so far, sent to the client so it can play a lunge when it changes. */
  attackSeq = 0;
  strike: Strike | null = null;

  /** Direction and seconds left of the current shove — see Game.knockBack. */
  knockX = 0;
  knockY = 0;
  knockTimer = 0;
  /** 1 = shoved normally, 0 = can't be moved. */
  knockbackScale = 1;

  constructor(
    public x: number,
    public y: number,
    readonly radius: number,
  ) {}

  /** The wind-up as clients see it, or undefined when there isn't one. */
  windupState(): MobWindup | undefined {
    const s = this.strike;
    if (!s || s.phase !== 'windup') return undefined;
    return { move: s.move.id, progress: Math.min(1, s.elapsed / s.move.windUp), reach: s.move.reach };
  }
}
