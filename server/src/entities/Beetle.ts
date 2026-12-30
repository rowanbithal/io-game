import { BeetleState, BEETLE_MAX_HP, BEETLE_RADIUS } from '@io-game/shared';
import { MobBody } from './mobCombat';

let nextId = 0;

/** A hostile mob that hunts players in and around the desert, day or night (see Game.ts's beetle AI). */
export class ServerBeetle extends MobBody {
  readonly id: string;
  hp = BEETLE_MAX_HP;
  readonly maxHp = BEETLE_MAX_HP;

  /**
   * Player this beetle is currently hunting, if any. Held onto across ticks
   * so the chase is sticky: it keeps after this one until they escape
   * BEETLE_LOSE_INTEREST_RANGE rather than re-picking the nearest every tick.
   */
  targetId: string | null = null;

  /**
   * Seconds since this beetle last had a target. Counts up while idle, reset
   * to zero the instant it acquires one — see BEETLE_IDLE_DESPAWN_TIME and
   * Game.ts's updateBeetle, which despawns the beetle once this crosses that
   * threshold.
   */
  idleTimer = 0;

  /** Where an idle beetle is ambling toward — see Game.ts's wanderBeetle. */
  wanderTarget: { x: number; y: number } | null = null;
  wanderTimer = 0;

  constructor(x: number, y: number) {
    super(x, y, BEETLE_RADIUS);
    this.id = `bt${nextId++}`;
  }

  toState(): BeetleState {
    return { id: this.id, x: this.x, y: this.y, angle: this.angle, hp: this.hp, maxHp: this.maxHp, attackSeq: this.attackSeq, windup: this.windupState() };
  }
}
