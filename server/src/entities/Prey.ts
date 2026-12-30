import { PREY, PreyKind, PreyState } from '@io-game/shared';
import { MobBody } from './mobCombat';

let nextId = 0;

/** A peaceful animal that runs from players — see Game.ts's updatePrey. */
export class ServerPrey extends MobBody {
  readonly id: string;
  hp: number;
  readonly maxHp: number;

  /** Running from someone right now. */
  fleeing = false;
  /** Seconds of the current sprint used up; past sprintSeconds it's tired. */
  effort = 0;

  wanderTarget: { x: number; y: number } | null = null;
  wanderTimer = 0;

  constructor(readonly kind: PreyKind, x: number, y: number) {
    super(x, y, PREY[kind].radius);
    this.id = `${kind === 'rabbit' ? 'rb' : 'dr'}${nextId++}`;
    this.hp = this.maxHp = PREY[kind].maxHp;
  }

  toState(): PreyState {
    return { id: this.id, kind: this.kind, x: this.x, y: this.y, angle: this.angle, hp: this.hp, maxHp: this.maxHp };
  }
}
