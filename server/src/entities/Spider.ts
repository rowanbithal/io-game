import { SpiderState, SPIDER_MAX_HP, SPIDER_RADIUS } from '@io-game/shared';
import { MobBody } from './mobCombat';

let nextId = 0;

/** A hostile mob that chases and bites the nearest player at night (see Game.ts's spider AI). */
export class ServerSpider extends MobBody {
  readonly id: string;
  hp = SPIDER_MAX_HP;
  readonly maxHp = SPIDER_MAX_HP;

  /** Where an idle (untargeted) spider is currently ambling toward — see Game.ts's wanderSpider. Null until it first goes idle. */
  wanderTarget: { x: number; y: number } | null = null;

  /** Seconds until wanderTarget is replaced, even if not yet reached — keeps an idle spider from beelining forever. */
  wanderTimer = 0;

  /** When this spider spawned (Date.now() ms) — sent as SpiderState.age so the client can play its emerge-from-the-ground anim. */
  readonly spawnedAt = Date.now();

  constructor(x: number, y: number) {
    super(x, y, SPIDER_RADIUS);
    this.id = `sp${nextId++}`;
  }

  toState(): SpiderState {
    return {
      id: this.id,
      x: this.x,
      y: this.y,
      angle: this.angle,
      hp: this.hp,
      maxHp: this.maxHp,
      attackSeq: this.attackSeq,
      windup: this.windupState(),
      age: (Date.now() - this.spawnedAt) / 1000,
    };
  }
}
