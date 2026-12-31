// The five scenes, one per loadout (see shared/src/loadouts.ts). Coordinates
// are world units from the centre of the shot, which shows about 178 to either
// side and 100 up and down at zoom 1.8.
//
// Each has a lake in one corner, a campfire and a few wild things around the
// edge, so it looks like a real spot on the map. They stay out of reach of the
// action: more than 90 or so from wherever the player swings.

import {
  WOODEN_AXE_ID, WOODEN_PICKAXE_ID, WOODEN_HOE_ID, WATERING_CAN_ID, WHEAT_SEED_ID, CARROT_SEED_ID,
  FISHING_ROD_ID, WOODEN_SWORD_ID, WOODEN_ARMOR_ID, FARM_PLOT_SPAN, FISH_SPECIES_BY_ID,
  darkForestBandAt, isInDesert, isInTundra, LoadoutId,
} from '@io-game/shared';
import { ServerFox } from '../../../server/src/entities/Fox';
import { drawCarrotIcon, drawFishIcon, drawWheatIcon } from '../../src/Renderer';
import type { Scene } from './stage';

/** Open plains well south of the dark forest, on the farm-plot grid. */
const PLAINS = { x: FARM_PLOT_SPAN * 86, y: FARM_PLOT_SPAN * 118 };

const lumberjack: Scene = {
  look: { hair: 4, skin: 0, hat: 2 },
  items: [WOODEN_AXE_ID],
  zoom: 1.8,
  centre: () => PLAINS,
  start: { x: -38, y: 14 },
  setup(s) {
    s.resource('tree', -90, 0);
    s.resource('tree', 90, 0);
    s.lake(170, 118, 62);
    s.campfire(-100, 84);
    s.resource('tree', 15, -98);
    s.resource('tree', -168, 78);
    s.resource('tree', 172, -78);
    s.resource('rock', -160, -72, { scale: 0.75 });
    s.resource('mushroom', -20, 84);
    s.resource('mushroom', 90, -82);
    s.resource('berry', -70, -88);
  },
  *play(s) {
    const [left, right] = s.game.world.resources.values();
    s.aim(-90, 0);
    yield* s.wait(0.35);
    yield* s.swing(() => ({ x: -90, y: 0 }), () => left.isDead);
    yield* s.wait(0.55);
    yield* s.walk(38, 14);
    yield* s.swing(() => ({ x: 90, y: 0 }), () => right.isDead);
    yield* s.wait(0.55);
    yield* s.walk(-38, 14);
    s.aim(-90, 0);
    yield* s.wait(0.6);
  },
};

const miner: Scene = {
  look: { hair: 2, skin: 3, hat: 1 },
  items: [WOODEN_PICKAXE_ID],
  zoom: 1.8,
  centre: () => PLAINS,
  start: { x: -30, y: 14 },
  setup(s) {
    s.resource('rock', -85, 0, { scale: 1.2, hp: 90 });
    s.resource('rock', 85, 0, { scale: 1.4, hp: 90 });
    s.lake(172, -118, 62);
    s.campfire(100, 82);
    s.resource('rock', -10, -84, { scale: 1 });
    s.resource('rock', -150, 72, { scale: 1.3 });
    s.resource('rock', 150, 76, { scale: 0.7 });
    s.resource('tree', -160, -72);
    s.resource('tree', 10, 112);
    s.resource('mushroom', -85, 86);
    s.resource('berry', 58, -86);
  },
  *play(s) {
    const [first, second] = s.game.world.resources.values();
    s.aim(-85, 0);
    yield* s.wait(0.35);
    yield* s.swing(() => ({ x: -85, y: 0 }), () => first.isDead);
    yield* s.wait(0.55);
    yield* s.walk(30, 14);
    yield* s.swing(() => ({ x: 85, y: 0 }), () => second.isDead);
    yield* s.wait(0.55);
    yield* s.walk(-30, 14);
    s.aim(-85, 0);
    yield* s.wait(0.6);
  },
};

const PLOTS = [
  { x: -45, seed: WHEAT_SEED_ID, icon: drawWheatIcon },
  { x: -15, seed: CARROT_SEED_ID, icon: drawCarrotIcon },
  { x: 15, seed: WHEAT_SEED_ID, icon: drawWheatIcon },
  { x: 45, seed: CARROT_SEED_ID, icon: drawCarrotIcon },
];

const farmer: Scene = {
  look: { hair: 3, skin: 1, hat: 4 },
  items: [WOODEN_HOE_ID, WATERING_CAN_ID, WHEAT_SEED_ID, CARROT_SEED_ID],
  zoom: 2,
  // Half a plot over, so four plots sit evenly about the middle.
  centre: () => ({ x: PLAINS.x + FARM_PLOT_SPAN / 2, y: PLAINS.y }),
  start: { x: -45, y: 40 },
  setup(s) {
    s.lake(-158, -108, 62);
    s.campfire(118, 42);
    s.resource('tree', 148, -72);
    s.resource('tree', -140, 82);
    s.resource('wheat', 40, -78);
    s.resource('wheat', 60, -72);
    s.resource('wheat', 50, -60);
    s.resource('rock', -15, -84, { scale: 0.7 });
    s.resource('mushroom', -132, 18);
    s.resource('berry', 95, 88);
    for (const seed of [WHEAT_SEED_ID, CARROT_SEED_ID]) s.game.inventories.get(s.player.id).set(seed, 9);
  },
  *play(s) {
    s.aim(-45, 0);
    yield* s.wait(0.2);
    for (const { x } of PLOTS) {
      yield* s.walk(x, 40, { x, y: 0 });
      s.aim(x, 0);
      s.till(x, 0);
      yield* s.gesture();
      yield* s.wait(0.05);
    }
    for (const { x, seed } of [...PLOTS].reverse()) {
      s.hold(seed);
      yield* s.walk(x, 40, { x, y: 0 });
      s.plant(seed, x, 0);
      yield* s.wait(0.15);
    }
    s.hold(WATERING_CAN_ID);
    for (const x of [-30, 30]) {
      yield* s.walk(x, 40, { x, y: 0 });
      s.water();
      yield* s.gesture();
      yield* s.wait(0.1);
    }
    yield* s.walk(0, 40, { x: 0, y: 0 });
    s.aim(0, 0);
    // The better part of a minute's growth in a second.
    for (let i = 0; i < 18; i++) {
      for (const plot of s.game.farmPlots.values()) plot.update(1.4);
      yield;
    }
    s.hold(WOODEN_HOE_ID);
    yield* s.wait(0.45);
    yield* s.gesture();
    for (const { x, icon } of PLOTS) s.collect(icon, x, 0);
    yield* s.wait(1.05);
    yield* s.walk(-45, 40, { x: -45, y: 0 });
    yield* s.wait(0.3);
  },
};

const BOBBER = { x: 50, y: 8 };

const fisher: Scene = {
  look: { hair: 1, skin: 2, hat: 0 },
  items: [FISHING_ROD_ID],
  zoom: 1.8,
  centre(game) {
    // The first lake out on the plains, looking in from its west bank.
    const lake = game.world.lakes.find((l: any) => l.y > darkForestBandAt(l.x) + 500 && !isInDesert(l.x, l.y) && !isInTundra(l.x, l.y));
    let x = lake.x;
    while (game.world.isInWater(x, lake.y)) x--;
    return { x: Math.round(x) + 40, y: Math.round(lake.y) };
  },
  start: { x: -62, y: 0 },
  setup(s) {
    s.campfire(-120, 62);
    s.resource('tree', -158, -76);
    s.resource('tree', -168, 30);
    s.resource('mushroom', -110, -40);
    s.resource('berry', -118, -88);
    s.resource('rock', -72, 88, { scale: 0.7 });
  },
  *play(s) {
    s.aim(BOBBER.x, BOBBER.y);
    yield* s.wait(0.7);
    s.cast(BOBBER.x, BOBBER.y);
    yield* s.wait(1.4);
    s.player.fishing!.remaining = 0; // rather than sit through FISH_WAIT_MIN
    yield* s.wait(0.9);
    s.reel();
    s.collect((ctx, block) => {
      ctx.scale(-1, 1); // pulled in head first
      drawFishIcon(ctx, FISH_SPECIES_BY_ID.fish_amethyst_eel.color, block + 2);
    }, BOBBER.x, BOBBER.y);
    yield* s.gesture();
    yield* s.wait(2.1);
  },
};

const fighter: Scene = {
  look: { hair: 0, skin: 0, hat: 0 },
  items: [WOODEN_SWORD_ID, WOODEN_ARMOR_ID],
  armor: WOODEN_ARMOR_ID,
  zoom: 1.8,
  centre: () => PLAINS,
  start: { x: 40, y: 30 },
  setup(s) {
    s.lake(-168, -115, 62);
    s.campfire(-45, -72);
    s.resource('tree', 155, -76);
    s.resource('tree', -165, 92);
    s.resource('rock', 95, 98, { scale: 0.8 });
    s.resource('mushroom', 85, -85);
    s.resource('mushroom', -20, 92);
    s.resource('berry', 165, 86);
    s.game.withinFoxLeash = () => true; // it would give up this far from the dark forest
    const fox: any = new ServerFox(s.cx + 140, s.cy + 30);
    // Ready to pounce, and weak enough to go down in a few hits.
    fox.specialCooldown = 0.5;
    fox.hp = fox.maxHp = 200;
    fox.angle = Math.PI;
    s.game.foxes.set(fox.id, fox);
  },
  *play(s) {
    const [fox] = s.game.foxes.values();
    s.aim(140, 30);
    // Sidestep the pounce, then go for it while it catches its breath.
    while (!fox.strike) yield;
    yield* s.wait(0.15);
    yield* s.walk(40, -25, { x: 85, y: 30 });
    while (fox.strike?.phase === 'windup' || fox.strike?.phase === 'dash') yield;
    yield* s.fight(fox, () => !s.game.foxes.size);
    yield* s.wait(0.7);
    yield* s.walk(40, 30);
    s.aim(140, 30);
    yield* s.wait(0.8);
  },
};

export const SCENES: Record<LoadoutId, Scene> = { lumberjack, miner, farmer, fisher, fighter };
