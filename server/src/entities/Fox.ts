import { FoxState, FOX_MAX_HP, FOX_MOVE_RADIUS, TAME_MEAT_NEEDED } from '@io-game/shared';
import { MobBody } from './mobCombat';

let nextId = 0;

/** A hostile mob that hunts players in and around the dark forest, day or night (see Game.ts's fox AI). */
export class ServerFox extends MobBody {
  readonly id: string;
  hp = FOX_MAX_HP;
  readonly maxHp = FOX_MAX_HP;

  /**
   * Remaining waypoints to its target, nearest first (see World.findPath).
   * Empty whenever the fox has a clear run at its target and is just steering
   * straight at it, which is the common case out in the open.
   */
  path: { x: number; y: number }[] = [];

  /** Seconds until the current path is recomputed (see FOX_REPATH_INTERVAL). */
  repathTimer = 0;

  /**
   * Player this fox is currently hunting, if any. Held onto across ticks so
   * the chase is sticky: it keeps after this one until they escape
   * FOX_LOSE_INTEREST_RANGE rather than re-picking the nearest every tick.
   */
  targetId: string | null = null;

  /**
   * Seconds since this fox last had a target. Counts up while idle, reset to
   * zero the instant it acquires one — see FOX_IDLE_DESPAWN_TIME and Game.ts's
   * updateFox, which despawns the fox once this crosses that threshold.
   */
  idleTimer = 0;

  /** Where an idle (untargeted) fox is currently ambling toward — see Game.ts's wanderFox. Null until it first goes idle. */
  wanderTarget: { x: number; y: number } | null = null;

  /** Seconds until wanderTarget is replaced, even if not yet reached — keeps an idle fox from beelining forever. */
  wanderTimer = 0;

  /** Rabbit this fox is chasing while no player is around — see Game.ts's huntRabbit. */
  rabbitId: string | null = null;
  /** Seconds left of the current rabbit chase. */
  huntTimer = 0;
  /** Seconds before it goes after another rabbit. */
  huntRest = 0;

  /** The frozen tundra's white-coated variant — same AI, leashed to the tundra instead, and drops fur (see ARCTIC_FOX_FUR_DROP). */
  readonly arctic: boolean;

  /** The player who tamed this fox, or null while it's wild (see Game.updatePet). */
  ownerId: string | null = null;
  ownerName = '';

  /** Raw meat fed so far toward taming it (see TAME_MEAT_NEEDED). */
  tameFeeds = 0;

  /** Seconds left of calm after a feed — it won't bite until this runs out. */
  calm = 0;

  constructor(x: number, y: number, arctic = false) {
    super(x, y, FOX_MOVE_RADIUS);
    this.id = `fx${nextId++}`;
    this.arctic = arctic;
  }

  toState(): FoxState {
    return {
      id: this.id,
      x: this.x,
      y: this.y,
      angle: this.angle,
      hp: this.hp,
      maxHp: this.maxHp,
      aggro: this.targetId !== null,
      attackSeq: this.attackSeq,
      windup: this.windupState(),
      ...(this.arctic ? { arctic: true as const } : {}),
      ...(this.ownerId ? { ownerId: this.ownerId, ownerName: this.ownerName } : {}),
      ...(!this.ownerId && this.tameFeeds > 0 ? { tame: this.tameFeeds / TAME_MEAT_NEEDED } : {}),
    };
  }
}
