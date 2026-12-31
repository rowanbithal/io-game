// Runs one loadout's scene inside the page: the real server Game stepped by
// hand, a scripted player driving it through the same handlers a socket would,
// and the real client Renderer drawing the result. record.mjs calls
// __open(id) and then __frame() until it returns null.

import { Game } from '../../../server/src/Game';
import { ServerResource } from '../../../server/src/entities/Resource';
import { ServerStructure, WORLD_OWNER } from '../../../server/src/entities/Structure';
import type { ServerPlayer } from '../../../server/src/entities/Player';
import { GameState, MAP_SIZE, PlayerInput, PlayerLook, ResourceType, LoadoutId, TICK_RATE, CARROT_SEED_ID, WHEAT_SEED_ID } from '@io-game/shared';
import { Camera } from '../../src/Camera';
import { Renderer } from '../../src/Renderer';
import { StateManager } from '../../src/StateManager';
import { updateSettings } from '../../src/settings';
import { SCENES } from './scenes';

const WIDTH = 640;
const HEIGHT = 360;
const FPS = 30;
const TICK_MS = 1000 / TICK_RATE;
/** Mid-morning: full daylight, but shadows long enough to ground everything. */
const DAY_TIME = 0.07;
/** Most the player's aim turns in one tick, so it sweeps round like a mouse rather than snapping. */
const TURN_PER_TICK = 0.55;

const ID = 'actor';

export interface Scene {
  look: PlayerLook;
  /** Everything carried; the first is held to begin with. */
  items: string[];
  armor?: string;
  /** Screen pixels per world unit. Multiples of 0.2 keep the 5-unit blocks on whole pixels. */
  zoom: number;
  /** World point at the centre of the shot. The camera never moves, so the loop's ends line up. */
  centre(game: any): { x: number; y: number };
  /** Where the player starts, from the centre. */
  start: { x: number; y: number };
  setup(stage: Stage): void;
  /** What the player does. Each yield lets one server tick pass. */
  play(stage: Stage): Generator<void>;
}

/** Something collected, flying to the player. In the game it flies to the hotbar, which isn't in shot. */
interface Pickup {
  draw: (ctx: CanvasRenderingContext2D, block: number) => void;
  x: number;
  y: number;
  start: number;
}
const PICKUP_FLY_MS = 550;
/** How long it's shown held up over the player once it arrives. */
const PICKUP_HOLD_MS = 550;
/** Where it ends up, above the player's head. */
const PICKUP_LIFT = 36;

export class Stage {
  /** Private fields are fair game here: staging a scene means placing things directly. */
  readonly game: any;
  readonly player: ServerPlayer;
  readonly cx: number;
  readonly cy: number;
  private readonly pickups: Pickup[] = [];
  private aimAt: number | null = null;
  private readonly input: PlayerInput = { up: false, down: false, left: false, right: false, angle: 0, harvest: false, held: null };

  constructor(scene: Scene, onState: (s: GameState) => void) {
    const socket = { id: ID, emit: (event: string, data: unknown) => { if (event === 'state') onState(JSON.parse(JSON.stringify(data))); } };
    this.game = new Game({
      sockets: { sockets: new Map([[ID, socket]]), adapter: { rooms: new Map() } },
      emit() {}, to: () => ({ emit() {} }), except: () => ({ emit() {} }),
    } as any);
    this.game.addPlayer(socket, '', scene.look);
    this.player = this.game.players.get(ID);
    // Nothing may wander into shot: no wild spawns, and none of the generated
    // resources. setup() lays out the scene and its surroundings by hand.
    for (const kind of ['Spider', 'SpiderInForest', 'Fox', 'Beetle', 'Prey', 'Boss']) this.game[`trySpawn${kind}`] = () => false;
    const { world } = this.game;
    const { x, y } = scene.centre(this.game);
    this.cx = x;
    this.cy = y;
    for (const id of world.resources.keys()) world.setResourceNavBlocking(id, false);
    world.resources.clear();
    world.grid.clear();
    this.game.rainOverride = { raining: false, untilTick: Infinity };

    this.player.x = x + scene.start.x;
    this.player.y = y + scene.start.y;
    const inv: Map<string, number> = this.game.inventories.get(ID);
    inv.clear();
    for (const id of scene.items) inv.set(id, 1);
    this.input.held = scene.items[0];
    if (scene.armor) this.player.armor = scene.armor;
    scene.setup(this);
  }

  /** Puts a resource at (x, y) from the centre. `hp` starts it part-worked, to keep the clip short. */
  resource(type: ResourceType, x: number, y: number, opts: { scale?: number; hp?: number } = {}): ServerResource {
    const { world } = this.game;
    const r = new ServerResource(type, this.cx + x, this.cy + y, opts.scale);
    if (opts.hp) {
      r.hp = opts.hp;
      // Already paid out for the missing part, as if someone had been chopping.
      (r as any).paidFraction = 1 - r.hp / r.maxHp;
    }
    world.resources.set(r.id, r);
    world.insertGrid(r);
    return r;
  }

  /** Puts a lit campfire at (x, y) from the centre. */
  campfire(x: number, y: number): void {
    this.game.structures.push(new ServerStructure('campfire', this.cx + x, this.cy + y, WORLD_OWNER));
  }

  /** Swaps the generated lakes for one at (x, y) from the centre: put it over a corner and only its edge shows. */
  lake(x: number, y: number, radius: number): void {
    const { world } = this.game;
    world.lakes.length = 0;
    world.pushLake({ id: 'staged', x: this.cx + x, y: this.cy + y, radius, shoreWidth: 26, seed: 7 });
  }

  step(): void {
    this.game.dayTime = DAY_TIME;
    if (this.aimAt !== null) {
      const off = Math.atan2(Math.sin(this.aimAt - this.input.angle), Math.cos(this.aimAt - this.input.angle));
      this.input.angle += Math.max(-TURN_PER_TICK, Math.min(TURN_PER_TICK, off));
    }
    this.game.handleInput(ID, { ...this.input });
    this.game.step();
  }

  /** Sends an icon flying from (x, y) to the player. */
  collect(draw: Pickup['draw'], x: number, y: number): void {
    this.pickups.push({ draw, x, y, start: window.__clock });
  }

  /** Draws the pickups in flight, in units from the centre. */
  drawPickups(ctx: CanvasRenderingContext2D): void {
    this.pickups.forEach((p, i) => {
      const age = window.__clock - p.start;
      if (age > PICKUP_FLY_MS + PICKUP_HOLD_MS) return;
      const t = Math.min(1, age / PICKUP_FLY_MS);
      // Several at once end side by side.
      const toX = this.player.x - this.cx + (i - (this.pickups.length - 1) / 2) * 20;
      const toY = this.player.y - this.cy - PICKUP_LIFT;
      ctx.save();
      ctx.translate(p.x + (toX - p.x) * t, p.y + (toY - p.y) * t - Math.sin(t * Math.PI) * 25);
      p.draw(ctx, 3);
      ctx.restore();
    });
  }

  // ── What a player can do, for scenes to script ──────────────────────────────

  hold(item: string): void {
    this.input.held = item;
  }

  aim(x: number, y: number): void {
    const first = this.aimAt === null;
    this.aimAt = Math.atan2(this.cy + y - this.player.y, this.cx + x - this.player.x);
    if (first) this.input.angle = this.aimAt; // already facing it when the scene opens
  }

  *wait(seconds: number): Generator<void> {
    for (let i = Math.round(seconds * TICK_RATE); i > 0; i--) yield;
  }

  /** Walks to (x, y) from the centre with the movement keys, facing that way unless `face` says otherwise. */
  *walk(x: number, y: number, face?: { x: number; y: number }): Generator<void> {
    const near = 4; // half a tick's stride
    for (let i = 0; i < 60; i++) {
      const dx = this.cx + x - this.player.x;
      const dy = this.cy + y - this.player.y;
      if (Math.abs(dx) <= near && Math.abs(dy) <= near) break;
      if (face) this.aim(face.x, face.y);
      else this.aim(x, y);
      this.input.left = dx < -near;
      this.input.right = dx > near;
      this.input.up = dy < -near;
      this.input.down = dy > near;
      yield;
    }
    this.input.left = this.input.right = this.input.up = this.input.down = false;
  }

  /** Swings at a target until `done`, holding the button down as a player would. */
  *swing(target: () => { x: number; y: number }, done: () => boolean): Generator<void> {
    this.input.harvest = true;
    for (let i = 0; i < 200 && !done(); i++) {
      const { x, y } = target();
      this.aim(x, y);
      yield;
    }
    this.input.harvest = false;
  }

  /**
   * Fights an animal until it's gone: swings whenever it's in reach, closes in
   * when it isn't, and gives ground when it gets too close.
   */
  *fight(mob: { x: number; y: number }, gone: () => boolean): Generator<void> {
    for (let i = 0; i < 200 && !gone(); i++) {
      this.aim(mob.x - this.cx, mob.y - this.cy);
      const dx = mob.x - this.player.x;
      const dy = mob.y - this.player.y;
      const dist = Math.hypot(dx, dy);
      this.input.harvest = dist < 70;
      const way = dist > 62 ? 1 : dist < 48 ? -1 : 0;
      this.input.right = dx * way > dist * 0.4;
      this.input.left = dx * way < -dist * 0.4;
      this.input.down = dy * way > dist * 0.4;
      this.input.up = dy * way < -dist * 0.4;
      yield;
    }
    this.input.harvest = this.input.left = this.input.right = this.input.up = this.input.down = false;
  }

  /** One swing at nothing in particular: the arm movement for tilling and pouring. */
  *gesture(): Generator<void> {
    this.player.harvestCooldown = 0;
    this.input.harvest = true;
    yield;
    this.input.harvest = false;
    yield* this.wait(0.15);
  }

  till(x: number, y: number): void { this.game.handleTill(ID, { x: this.cx + x, y: this.cy + y }); }
  plant(itemId: string, x: number, y: number): void { this.game.handlePlant(ID, { itemId, x: this.cx + x, y: this.cy + y }); }
  water(): void { this.game.handleWater(ID); }
  cast(x: number, y: number): void { this.game.handleCast(ID, { x: this.cx + x, y: this.cy + y }); }
  reel(): void { this.game.handleReel(ID); }
}

// ── Frame by frame ───────────────────────────────────────────────────────────

const canvas = document.getElementById('stage') as HTMLCanvasElement;
canvas.width = WIDTH;
canvas.height = HEIGHT;
updateSettings({ damageNumbers: false });

declare global {
  interface Window {
    __clock: number;
    __open(id: LoadoutId): void;
    /** The next frame as base64 RGBA, or null once the scene is over. */
    __frame(): string | null;
  }
}

let next: () => string | null = () => null;
window.__frame = () => next();

window.__open = (id) => {
  const scene = SCENES[id];
  const camera = new Camera();
  const renderer = new Renderer(canvas, camera);
  // Passing birds and cloud shadows would be mid-way across at the loop's join.
  (renderer as any).birds.timer = Infinity;
  renderer.atmosphere.drawClouds = () => {};
  const states = new StateManager();
  const stage = new Stage(scene, (s) => {
    // Seen as a bystander: no reach grid, aim ghosts or camera shake.
    for (const p of s.players) {
      p.isMe = false;
      // A handful of seed has no sprite, only a coloured bar, and no colour of its own.
      if (p.held === WHEAT_SEED_ID || p.held === CARROT_SEED_ID) p.held = 'wheat';
    }
    states.push(s);
    renderer.fx.ingest(s);
  });
  renderer.setLakes(stage.game.world.lakes);
  (renderer as any).lakeFish.clear(); // likewise; the only fish in shot is the one on the line
  renderer.setIslands(stage.game.world.islands);
  camera.zoom = scene.zoom;
  camera.x = Math.round(stage.cx - WIDTH / scene.zoom / 2);
  camera.y = Math.round(stage.cy - HEIGHT / scene.zoom / 2);

  const script = scene.play(stage);
  const began = window.__clock;
  let tick = 0;
  let frame = 0;
  next = () => {
    const at = began + (frame * 1000) / FPS;
    while (began + tick * TICK_MS <= at) {
      window.__clock = began + tick * TICK_MS;
      if (script.next().done) return null;
      stage.step();
      tick++;
    }
    window.__clock = at;
    frame++;
    const ctx = canvas.getContext('2d')!;
    renderer.render(states.interpolated()!, MAP_SIZE, true);
    ctx.save();
    ctx.scale(scene.zoom, scene.zoom);
    ctx.translate(stage.cx - camera.x, stage.cy - camera.y);
    stage.drawPickups(ctx);
    ctx.restore();
    const { data } = ctx.getImageData(0, 0, WIDTH, HEIGHT);
    let s = '';
    for (let i = 0; i < data.length; i += 0x8000) s += String.fromCharCode(...data.subarray(i, i + 0x8000));
    return btoa(s);
  };
};
