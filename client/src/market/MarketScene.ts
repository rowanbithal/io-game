import {
  PlayerState,
  MARKET_X,
  MARKET_Y,
  MARKET_RADIUS,
  MARKET_STANDS,
  MARKET_SHOPS,
  MARKET_STAND_RING,
  MarketStand,
  MarketShop,
  Facing,
  FOUNTAIN_RADIUS,
  mulberry32,
  HAIR_COLORS,
  SKIN_COLORS,
  HATS,
} from '@io-game/shared';
import type { Camera } from '../Camera';

// ── The central marketplace, drawn ───────────────────────────────────────────
// Everything here is cosmetic and client-only: the plaza's cobbles, the
// fountain, the eight merchant stands, four shops, barrels/crates/planters,
// bunting, lanterns, and the NPCs who keep the place busy. Positions come
// from shared/market.ts (the server uses the same ones for collision and
// selling); NPC motion is a pure function of the clock, so it costs no
// network traffic at all.
//
// Same chunky block look as the rest of the world: everything snaps to a
// BLOCK-unit grid, light comes from the upper left.

const B = 5; // world units per block — matches Renderer's BLOCK

type Ctx = CanvasRenderingContext2D;
export type IconDrawer = (ctx: Ctx, item: string, cx: number, cy: number, size: number) => void;

/** Rotation that turns a "counter faces +y" local frame into `facing`. */
function facingRotation(f: Facing): number {
  switch (f) {
    case 'down': return 0;
    case 'up': return Math.PI;
    case 'left': return Math.PI / 2;
    case 'right': return -Math.PI / 2;
  }
}

/** Local (counter faces +y) → world offset, for a given facing. */
function rotateLocal(f: Facing, lx: number, ly: number): { x: number; y: number } {
  const a = facingRotation(f);
  const c = Math.cos(a);
  const s = Math.sin(a);
  return { x: Math.round(lx * c - ly * s), y: Math.round(lx * s + ly * c) };
}

function hash2(x: number, y: number, seed = 0): number {
  let h = (x * 374761393 + y * 668265263 + seed * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** Fill a rect in block units (relative to the current transform). */
function blk(ctx: Ctx, gx: number, gy: number, gw: number, gh: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(gx * B, gy * B, gw * B, gh * B);
}

function shade(hex: string, amt: number): string {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number): number => Math.max(0, Math.min(255, Math.round(amt >= 0 ? c + (255 - c) * amt : c * (1 + amt))));
  const r = f((n >> 16) & 255);
  const g = f((n >> 8) & 255);
  const b = f(n & 255);
  return `rgb(${r},${g},${b})`;
}

// ── Plaza ground ─────────────────────────────────────────────────────────────

const COBBLES = ['#b9a98b', '#ad9c7c', '#c4b597', '#a39274', '#bcae92'];
const MORTAR = '#857761';
const ROSETTE = ['#8e9aa5', '#a3adb6', '#7d8893'];
const TERRACOTTA = ['#b8643c', '#c97a4e', '#a65532'];

function buildPlaza(): HTMLCanvasElement {
  const R = Math.ceil(MARKET_RADIUS / B) + 4; // a few blocks of jagged fringe
  const size = R * 2;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rim = MARKET_RADIUS / B;
  const standR = MARKET_STAND_RING / B;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const gx = x - R + 0.5;
      const gy = y - R + 0.5;
      const r = Math.hypot(gx, gy);
      // Jagged rim: cobbles thin out into the grass over the last few blocks.
      const fringe = rim - 2 + hash2(Math.round(Math.atan2(gy, gx) * 40), 7) * 4;
      if (r > fringe) continue;

      let color: string;
      if (r > fringe - 1.6) {
        // Darker kerb stones right at the edge.
        color = hash2(x, y, 3) < 0.5 ? '#8c7d64' : '#97876c';
      } else if (r < FOUNTAIN_RADIUS / B + 5) {
        // Fan of blue-grey setts around the fountain.
        const ring = Math.floor(r / 1.6);
        const seg = Math.floor(((Math.atan2(gy, gx) + Math.PI) / (Math.PI * 2)) * (8 + ring * 4));
        const edge = r % 1.6 < 0.35;
        color = edge ? '#6c7782' : ROSETTE[(ring + seg) % ROSETTE.length];
      } else if (Math.abs(r - (FOUNTAIN_RADIUS / B + 7)) < 1 || Math.abs(r - (standR - 11)) < 0.8) {
        // Terracotta bands — one around the fountain, one inside the stands.
        color = TERRACOTTA[Math.floor(hash2(x, y, 5) * TERRACOTTA.length)];
      } else {
        // Running-bond cobbles: rows two blocks tall, stones three wide.
        const row = Math.floor(y / 2);
        const off = row % 2 ? 1 : 0;
        const col = Math.floor((x + off) / 3);
        const inRowY = y % 2;
        const inColX = (x + off) % 3;
        if (inColX === 2 && inRowY === 1) color = MORTAR;
        else {
          const base = COBBLES[Math.floor(hash2(col, row, 1) * COBBLES.length)];
          // Low-frequency wear so the paving isn't one flat tone.
          const wear = hash2(Math.floor(x / 9), Math.floor(y / 9), 9) * 0.12 - 0.06;
          color = shade(base, inColX === 0 && inRowY === 0 ? 0.12 + wear : inRowY === 1 ? -0.08 + wear : wear);
        }
      }
      ctx.fillStyle = color;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return canvas;
}

// ── NPCs ─────────────────────────────────────────────────────────────────────

interface Walker {
  id: string;
  name: string;
  look: { hair: number; skin: number; hat: number };
  /** Position + facing at time t (seconds). */
  at(t: number): { x: number; y: number; angle: number };
}

function npcState(id: string, name: string, x: number, y: number, angle: number, look: Walker['look'], held: string | null = null): PlayerState {
  return {
    id,
    name,
    x,
    y,
    angle,
    health: 100,
    maxHealth: 100,
    hunger: 100,
    temperature: 100,
    thirst: 100,
    air: 5,
    score: 0,
    harvestCooldown: 0,
    craftingId: null,
    craftingProgress: 0,
    fishing: null,
    held,
    armor: null,
    torch: null,
    backpack: null,
    chat: null,
    look,
  };
}

/** 0..1 eased back and forth with a rest at each end: spends `rest` of the period stopped at each end. */
function shuttle(t: number, period: number, rest: number): number {
  const u = ((t / period) % 1 + 1) % 1;
  const moving = 0.5 - rest;
  if (u < rest) return 0;
  if (u < rest + moving) return smooth((u - rest) / moving);
  if (u < rest * 2 + moving) return 1;
  return 1 - smooth((u - rest * 2 - moving) / moving);
}
function smooth(u: number): number {
  return u * u * (3 - 2 * u);
}

const NPC_NAMES = [
  'Villager', 'Shopper', 'Farmer', 'Traveller', 'Townsfolk', 'Merchant\'s Aide', 'Wanderer', 'Pilgrim',
];

function buildWalkers(): Walker[] {
  const rng = mulberry32(0x6d61726b);
  const look = (): Walker['look'] => ({
    hair: Math.floor(rng() * HAIR_COLORS.length),
    skin: Math.floor(rng() * SKIN_COLORS.length),
    hat: Math.floor(rng() * HATS.length),
  });
  const walkers: Walker[] = [];
  const name = (): string => NPC_NAMES[Math.floor(rng() * NPC_NAMES.length)];

  // Strollers circling the fountain at different radii, speeds and directions,
  // with the odd pause to admire it.
  for (let i = 0; i < 6; i++) {
    const r0 = 95 + rng() * 60;
    const dir = rng() < 0.5 ? 1 : -1;
    const speed = (28 + rng() * 18) / r0; // rad/s
    const phase = rng() * Math.PI * 2;
    const wobble = rng() * Math.PI * 2;
    const P = 9 + rng() * 6; // pause rhythm
    walkers.push({
      id: `npc:stroll${i}`,
      name: name(),
      look: look(),
      at(t) {
        // a(t) = w(t - P/2π·sin(2πt/P)) — speed dips to zero once per P.
        const a = phase + dir * speed * (t - (P / (Math.PI * 2)) * Math.sin((Math.PI * 2 * t) / P));
        const r = r0 + 10 * Math.sin(t * 0.21 + wobble);
        const x = MARKET_X + Math.cos(a) * r;
        const y = MARKET_Y + Math.sin(a) * r;
        const moving = 1 - Math.cos((Math.PI * 2 * t) / P);
        // Facing along the path; while stopped, turn to face the fountain.
        const along = a + dir * Math.PI / 2;
        const inward = a + Math.PI;
        return { x, y, angle: moving > 0.15 ? along : inward };
      },
    });
  }

  // Shoppers browsing from stand to stand around the inside of the ring.
  const browseR = MARKET_STAND_RING - 62;
  for (let i = 0; i < 5; i++) {
    const startStand = Math.floor(rng() * MARKET_STANDS.length);
    const dir = rng() < 0.5 ? 1 : -1;
    const dwell = 4 + rng() * 4;
    const walk = 3.2 + rng() * 1.2;
    const offset = rng() * (dwell + walk);
    const step = (Math.PI * 2) / MARKET_STANDS.length;
    walkers.push({
      id: `npc:browse${i}`,
      name: 'Shopper',
      look: look(),
      at(t) {
        const tt = t + offset;
        const leg = Math.floor(tt / (dwell + walk));
        const u = tt - leg * (dwell + walk);
        const base = -Math.PI / 2 + (startStand + dir * leg) * step;
        const k = u < dwell ? 0 : smooth((u - dwell) / walk);
        const a = base + dir * step * k;
        const x = MARKET_X + Math.cos(a) * browseR;
        const y = MARKET_Y + Math.sin(a) * browseR;
        // Looking at the stall while browsing, along the ring while walking.
        return { x, y, angle: u < dwell ? a : a + dir * Math.PI / 2 };
      },
    });
  }

  // Comers and goers: walking the spokes between the stands — out to a shop
  // door or off the plaza, and back to the fountain.
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + Math.PI / 8 + (i / 8) * Math.PI * 2;
    const toShop = MARKET_SHOPS.some((s) => Math.abs(Math.atan2(s.y - MARKET_Y, s.x - MARKET_X) - a) < 0.05 || Math.abs(Math.atan2(s.y - MARKET_Y, s.x - MARKET_X) - a + Math.PI * 2) < 0.05);
    const inner = 85 + rng() * 20;
    const outer = toShop ? 292 : MARKET_RADIUS + 30;
    const period = 22 + rng() * 10;
    const offset = rng() * period;
    const side = (rng() - 0.5) * 14;
    walkers.push({
      id: `npc:spoke${i}`,
      name: name(),
      look: look(),
      at(t) {
        const k = shuttle(t + offset, period, 0.12);
        const prev = shuttle(t + offset - 0.05, period, 0.12);
        const r = inner + (outer - inner) * k;
        const px = -Math.sin(a) * side;
        const py = Math.cos(a) * side;
        const x = MARKET_X + Math.cos(a) * r + px;
        const y = MARKET_Y + Math.sin(a) * r + py;
        const out = k >= prev;
        const still = Math.abs(k - prev) < 1e-4;
        return { x, y, angle: still ? (k > 0.5 ? a + Math.PI : a) : out ? a : a + Math.PI };
      },
    });
  }
  return walkers;
}

// ── Scene ────────────────────────────────────────────────────────────────────

interface Decor {
  kind: 'barrel' | 'crate' | 'planter' | 'sacks' | 'hay';
  x: number;
  y: number;
  seed: number;
}

/** Stand-specific goods shown on the counter. */
const COUNTER_GOODS: Record<string, string[]> = {
  lumber: ['wood', 'wooden_axe', 'wall', 'wooden_pickaxe'],
  mason: ['stone', 'stone_pickaxe', 'stone', 'stone_sword'],
  goldsmith: ['gold', 'gold_sword', 'gold', 'gold_armor'],
  gems: ['diamond', 'diamond_pickaxe', 'diamond', 'diamond_sword'],
  grocer: ['berry', 'wheat', 'mushroom', 'bread'],
  fish: ['fish_silverfin', 'fish_koi', 'fish_bluegill', 'fish_golden_carp'],
  tanner: ['leather', 'fur', 'string', 'meat'],
  curios: ['cactus', 'ice', 'water_flask', 'cactus'],
};

const SPRITE_HALF = 70; // world units either side of a cached sprite's centre
const SPRITE_RES = 2;

const BUNTING_COLORS = ['#e74c3c', '#f1c40f', '#2ecc71', '#3498db', '#9b59b6', '#e67e22', '#ecf0f1'];

export class MarketScene {
  private plaza: HTMLCanvasElement | null = null;
  private readonly walkers = buildWalkers();
  private readonly decor: Decor[] = [];
  /** Lantern posts — lit at night (see lanterns()). */
  readonly lanternPosts: { x: number; y: number }[] = [];
  private readonly bunting: { ax: number; ay: number; bx: number; by: number; sag: number }[] = [];

  constructor() {
    const rng = mulberry32(0x5eed);
    // Barrels/crates/sacks flanking each stand.
    for (const s of MARKET_STANDS) {
      for (const side of [-1, 1]) {
        const kinds: Decor['kind'][] = s.id === 'grocer' ? ['sacks', 'hay'] : s.id === 'fish' ? ['barrel', 'barrel'] : ['barrel', 'crate'];
        const kind = kinds[side < 0 ? 0 : 1];
        const p = rotateLocal(s.facing, side * 62, -6);
        this.decor.push({ kind, x: s.x + p.x, y: s.y + p.y, seed: Math.floor(rng() * 1e6) });
      }
    }
    // Flower planters ringing the fountain.
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      this.decor.push({ kind: 'planter', x: MARKET_X + Math.cos(a) * 72, y: MARKET_Y + Math.sin(a) * 72, seed: Math.floor(rng() * 1e6) });
    }
    // Lanterns: four round the fountain, one beside each way in.
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + (i / 4) * Math.PI * 2;
      this.lanternPosts.push({ x: MARKET_X + Math.cos(a) * 118, y: MARKET_Y + Math.sin(a) * 118 });
    }
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI / 2 + Math.PI / 8 + (i / 8) * Math.PI * 2;
      const r = MARKET_RADIUS - 22;
      const off = 30;
      this.lanternPosts.push({ x: MARKET_X + Math.cos(a) * r - Math.sin(a) * off, y: MARKET_Y + Math.sin(a) * r + Math.cos(a) * off });
    }
    // Bunting strung between neighbouring stands, and from each round-the-
    // fountain lantern out to the nearest stands.
    for (let i = 0; i < MARKET_STANDS.length; i++) {
      const a = MARKET_STANDS[i];
      const b = MARKET_STANDS[(i + 1) % MARKET_STANDS.length];
      this.bunting.push({ ax: a.x, ay: a.y, bx: b.x, by: b.y, sag: 18 });
    }
    for (let i = 0; i < 4; i++) {
      const l = this.lanternPosts[i];
      const s1 = MARKET_STANDS[(i * 2 + 3) % 8];
      this.bunting.push({ ax: l.x, ay: l.y, bx: s1.x, by: s1.y, sag: 14 });
    }
  }

  // Each stand/shop/awning is a few hundred blocks — rasterised once into its
  // own canvas (SPRITE_RES pixels per world unit) and blitted after that.
  private readonly sprites = new Map<string, HTMLCanvasElement>();

  private blitCached(ctx: Ctx, key: string, sx: number, sy: number, draw: (c: Ctx) => void): void {
    let sprite = this.sprites.get(key);
    if (!sprite) {
      sprite = document.createElement('canvas');
      sprite.width = SPRITE_HALF * 2 * SPRITE_RES;
      sprite.height = SPRITE_HALF * 2 * SPRITE_RES;
      const c = sprite.getContext('2d')!;
      c.scale(SPRITE_RES, SPRITE_RES);
      c.translate(SPRITE_HALF, SPRITE_HALF);
      draw(c);
      this.sprites.set(key, sprite);
    }
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sprite, Math.round(sx) - SPRITE_HALF, Math.round(sy) - SPRITE_HALF, SPRITE_HALF * 2, SPRITE_HALF * 2);
    ctx.restore();
  }

  /** True if any of the market could be on screen. */
  visible(camera: Camera, viewW: number, viewH: number): boolean {
    const pad = MARKET_RADIUS + 80;
    return (
      MARKET_X + pad > camera.x &&
      MARKET_X - pad < camera.x + viewW &&
      MARKET_Y + pad > camera.y &&
      MARKET_Y - pad < camera.y + viewH
    );
  }

  /** The paved plaza — call after the ground/lakes, before anything stands on it. */
  drawGround(ctx: Ctx, camera: Camera, viewW: number, viewH: number): void {
    if (!this.visible(camera, viewW, viewH)) return;
    if (!this.plaza) this.plaza = buildPlaza();
    const half = (this.plaza.width / 2) * B;
    const { sx, sy } = camera.toScreen(MARKET_X - half, MARKET_Y - half);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(this.plaza, sx, sy, this.plaza.width * B, this.plaza.height * B);
    ctx.restore();
  }

  /** Fountain, stands, shops and clutter — drawn with the structures, before NPCs and players. */
  drawProps(ctx: Ctx, camera: Camera, viewW: number, viewH: number, now: number, icon: IconDrawer | null): void {
    if (!this.visible(camera, viewW, viewH)) return;
    const t = now / 1000;
    for (const d of this.decor) if (d.kind === 'planter') this.drawDecor(ctx, camera, d, t);
    this.drawFountain(ctx, camera, t);
    for (const s of MARKET_SHOPS) this.drawShop(ctx, camera, s, t);
    for (const s of MARKET_STANDS) this.drawStandBase(ctx, camera, s, icon);
    for (const d of this.decor) if (d.kind !== 'planter') this.drawDecor(ctx, camera, d, t);
    for (const l of this.lanternPosts) this.drawLanternPost(ctx, camera, l.x, l.y);
  }

  /** Awnings, bunting, signs — drawn over NPCs and players. */
  drawOverhead(ctx: Ctx, camera: Camera, viewW: number, viewH: number, now: number, night: number): void {
    if (!this.visible(camera, viewW, viewH)) return;
    const t = now / 1000;
    for (const s of MARKET_STANDS) this.drawAwning(ctx, camera, s);
    for (const b of this.bunting) this.drawBunting(ctx, camera, b, t);
    for (const l of this.lanternPosts) this.drawLanternHead(ctx, camera, l.x, l.y, night, t);
    for (const s of MARKET_SHOPS) this.drawShopSign(ctx, camera, s);
  }

  /**
   * Every NPC on screen right now, as PlayerStates the renderer draws like
   * any player — keepers behind their counters, and the strollers, shoppers
   * and passers-by.
   */
  npcs(now: number, camera: Camera, viewW: number, viewH: number): PlayerState[] {
    if (!this.visible(camera, viewW, viewH)) return [];
    const t = now / 1000;
    const out: PlayerState[] = [];
    MARKET_STANDS.forEach((s, i) => {
      const p = rotateLocal(s.facing, 0, -2);
      const face = facingRotation(s.facing) + Math.PI / 2;
      // A glance left or right now and then.
      const glance = Math.sin(t * 0.7 + i * 1.9) > 0.6 ? 0.5 * Math.sin(t * 0.5 + i) : 0;
      out.push(npcState(`npc:keeper:${s.id}`, s.name, s.x + p.x, s.y + p.y, face + glance, s.look));
    });
    for (const w of this.walkers) {
      const { x, y, angle } = w.at(t);
      out.push(npcState(w.id, w.name, x, y, angle, w.look));
    }
    return out;
  }

  /** What each merchant is calling out right now (or null), by stand id — shown as speech bubbles. */
  shout(stand: MarketStand, index: number, now: number): string | null {
    const t = now / 1000 + index * 3.7;
    const cycle = 17;
    if (t % cycle > 4.5) return null;
    return stand.shouts[Math.floor(t / cycle) % stand.shouts.length];
  }

  /** World positions of the lanterns, for the night-lighting pass. */
  lanterns(camera: Camera, viewW: number, viewH: number): { x: number; y: number }[] {
    return this.visible(camera, viewW, viewH) ? this.lanternPosts : [];
  }

  // ── Pieces ─────────────────────────────────────────────────────────────────

  private drawFountain(ctx: Ctx, camera: Camera, t: number): void {
    const { sx, sy } = camera.toScreen(MARKET_X, MARKET_Y);
    ctx.save();
    ctx.translate(Math.round(sx), Math.round(sy));
    const R = Math.round(FOUNTAIN_RADIUS / B);
    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(4, 6, R * B + 2, R * B, 0, 0, Math.PI * 2);
    ctx.fill();
    for (let gy = -R; gy <= R; gy++) {
      for (let gx = -R; gx <= R; gx++) {
        const d = Math.hypot(gx, gy);
        if (d > R + 0.2) continue;
        let c: string;
        if (d > R - 1.6) {
          // Stone rim, lit from the upper left.
          const lit = (-gx - gy) / (R * 1.4);
          c = shade('#a9b0b6', lit * 0.35);
        } else if (d < 1.6) {
          c = d < 0.8 ? '#e8eef2' : '#b9c2c9'; // pedestal
        } else {
          // Water: two blues with a moving shimmer.
          const w = Math.sin(gx * 0.9 + t * 2.2) + Math.sin(gy * 1.1 - t * 1.7) + Math.sin((gx + gy) * 0.6 + t * 3.1);
          c = w > 1.6 ? '#bfe9ff' : w > 0.2 ? '#4fa3d9' : '#3b86c0';
        }
        blk(ctx, gx, gy, 1, 1, c);
      }
    }
    // Spray: a ring of droplets arcing out of the pedestal.
    ctx.fillStyle = 'rgba(230,248,255,0.9)';
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + t * 0.4;
      const k = ((t * 0.9 + i * 0.37) % 1);
      const r = 6 + k * (R - 3) * B;
      ctx.fillRect(Math.round(Math.cos(a) * r) - 2, Math.round(Math.sin(a) * r - Math.sin(k * Math.PI) * 10) - 2, 3, 3);
    }
    ctx.restore();
  }

  private drawStandBase(ctx: Ctx, camera: Camera, s: MarketStand, icon: IconDrawer | null): void {
    const { sx, sy } = camera.toScreen(s.x, s.y);
    this.blitCached(ctx, `stand:${s.id}`, sx, sy, (c) => MarketScene.paintStandBase(c, s));
    // Goods laid out on the counter, drawn unrotated so the icons read.
    if (icon) {
      ctx.save();
      ctx.translate(Math.round(sx), Math.round(sy));
      const goods = COUNTER_GOODS[s.id] ?? [];
      goods.forEach((g, i) => {
        const p = rotateLocal(s.facing, -33 + i * 22, 25);
        icon(ctx, g, p.x, p.y, 17);
      });
      ctx.restore();
    }
  }

  private static paintStandBase(ctx: Ctx, s: MarketStand): void {
    ctx.save();
    ctx.rotate(facingRotation(s.facing));
    // Shadow, then the plank floor.
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.fillRect(-9 * B + 4, -8 * B + 6, 18 * B, 15 * B);
    for (let gy = -7; gy <= 3; gy++) {
      const plank = (gy + 7) % 2 === 0;
      for (let gx = -9; gx < 9; gx++) {
        const v = hash2(gx, gy, 11) * 0.08;
        blk(ctx, gx, gy, 1, 1, shade(plank ? '#9a6a3c' : '#8a5c32', v));
      }
    }
    // Back shelf with goods crates.
    blk(ctx, -9, -8, 18, 2, '#5a3a1f');
    blk(ctx, -9, -8, 18, 1, '#6e4827');
    // Counter: light top, dark front lip.
    blk(ctx, -9, 4, 18, 2, '#c99559');
    blk(ctx, -9, 4, 18, 1, '#ddb07a');
    blk(ctx, -9, 6, 18, 1, '#6d4422');
    for (let gx = -9; gx < 9; gx += 4) blk(ctx, gx, 4, 1, 2, '#b07c44');
    // Corner posts.
    for (const [px, py] of [[-9, -8], [8, -8], [-9, 5], [8, 5]]) {
      blk(ctx, px, py, 1, 2, '#4a2e17');
    }
    ctx.restore();
  }

  private drawAwning(ctx: Ctx, camera: Camera, s: MarketStand): void {
    const { sx, sy } = camera.toScreen(s.x, s.y);
    this.blitCached(ctx, `awning:${s.id}`, sx, sy, (c) => MarketScene.paintAwning(c, s));
  }

  private static paintAwning(ctx: Ctx, s: MarketStand): void {
    ctx.save();
    ctx.rotate(facingRotation(s.facing));
    // Covers the back of the stall; the merchant stands just in front of it.
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(-10 * B + 3, -10 * B + 5, 20 * B, 7 * B);
    for (let gy = -10; gy <= -5; gy++) {
      for (let gx = -10; gx < 10; gx++) {
        const stripe = Math.floor((gx + 10) / 2) % 2;
        const base = s.awning[stripe];
        const k = gy === -10 ? 0.22 : gy === -5 ? -0.2 : gy <= -8 ? 0.08 : -0.05;
        blk(ctx, gx, gy, 1, 1, shade(base, k));
      }
    }
    // Scalloped front edge.
    for (let gx = -10; gx < 10; gx++) {
      const stripe = Math.floor((gx + 10) / 2) % 2;
      if ((gx + 10) % 2 === 0) blk(ctx, gx, -4, 1, 1, shade(s.awning[stripe], -0.3));
    }
    ctx.restore();
  }

  private drawShop(ctx: Ctx, camera: Camera, s: MarketShop, t: number): void {
    const { sx, sy } = camera.toScreen(s.x, s.y);
    this.blitCached(ctx, `shop:${s.id}`, sx, sy, (c) => MarketScene.paintShop(c, s));
    // Chimney smoke on the bakery and smithy drifts in world space (up the
    // screen), not with the roof's rotation.
    if (s.id !== 'bakery' && s.id !== 'smithy') return;
    const c = rotateLocal(s.facing, 6.5 * B, -6.5 * B);
    ctx.save();
    ctx.translate(Math.round(sx + c.x), Math.round(sy + c.y));
    for (let i = 0; i < 4; i++) {
      const k = (t * 0.35 + i / 4) % 1;
      ctx.fillStyle = `rgba(220,220,220,${(0.45 * (1 - k)).toFixed(3)})`;
      const r = 3 + k * 7;
      ctx.fillRect(Math.round(k * 10 + Math.sin(t + i) * 3 - r), Math.round(-k * 45 - r), r * 2, r * 2);
    }
    ctx.restore();
  }

  private static paintShop(ctx: Ctx, s: MarketShop): void {
    ctx.save();
    ctx.rotate(facingRotation(s.facing));
    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(-10 * B + 6, -9 * B + 8, 20 * B, 18 * B);
    // Front wall (the side facing the plaza): vertical planks, door, windows.
    for (let gx = -10; gx < 10; gx++) {
      const v = hash2(gx, 3, 21) * 0.1;
      const c = gx % 3 === 0 ? '#7a4f2a' : '#946137';
      for (let gy = 4; gy < 9; gy++) blk(ctx, gx, gy, 1, 1, shade(c, v - (gy - 4) * 0.03));
    }
    blk(ctx, -2, 5, 4, 4, '#4a2c16'); // door
    blk(ctx, -2, 5, 4, 1, '#5e3a1e');
    blk(ctx, 1, 7, 1, 1, '#d4ac4a'); // knob
    for (const wx of [-8, 5]) {
      blk(ctx, wx, 5, 3, 3, '#3d2614');
      blk(ctx, wx + 0.5, 5.5, 2, 2, '#f6d77a'); // warm light behind the glass
      blk(ctx, wx + 1.25, 5.5, 0.5, 2, '#3d2614');
    }
    blk(ctx, -10, 8.4, 20, 0.6, '#3d2614'); // sill
    // Roof: two slopes meeting at a ridge, tiled.
    for (let gy = -9; gy < 4; gy++) {
      const upper = gy < -3;
      for (let gx = -11; gx < 11; gx++) {
        const row = (gy + 9) % 2 === 1;
        const tile = (gx + (Math.floor((gy + 9) / 2) % 2)) % 2 === 0;
        let k = upper ? 0.12 : -0.12;
        if (row) k -= 0.12;
        if (tile && !row) k += 0.05;
        k += hash2(gx, gy, 31) * 0.06;
        blk(ctx, gx, gy, 1, 1, shade(s.roof, k));
      }
    }
    blk(ctx, -11, -4, 22, 1, shade(s.roof, 0.35)); // ridge
    blk(ctx, -11, 3, 22, 1, shade(s.roof, -0.45)); // eave
    // Chimney on the bakery and smithy.
    if (s.id === 'bakery' || s.id === 'smithy') {
      blk(ctx, 5, -8, 3, 3, '#8a4b3a');
      blk(ctx, 5, -8, 3, 1, '#a65d48');
      blk(ctx, 5.5, -7.5, 2, 1.5, '#2b1a14');
    }
    ctx.restore();
  }

  private drawShopSign(ctx: Ctx, camera: Camera, s: MarketShop): void {
    const p = rotateLocal(s.facing, 0, 9 * B + 6);
    const { sx, sy } = camera.toScreen(s.x + p.x, s.y + p.y);
    ctx.save();
    ctx.font = 'bold 9px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const w = Math.ceil(ctx.measureText(s.name).width) + 10;
    const x = Math.round(sx - w / 2);
    const y = Math.round(sy - 7);
    ctx.fillStyle = '#3d2614';
    ctx.fillRect(x - 1, y - 1, w + 2, 15);
    ctx.fillStyle = '#c99559';
    ctx.fillRect(x, y, w, 13);
    ctx.fillStyle = '#ddb07a';
    ctx.fillRect(x, y, w, 2);
    ctx.fillStyle = '#3d2614';
    ctx.fillText(s.name, Math.round(sx), y + 7);
    ctx.restore();
  }

  private drawDecor(ctx: Ctx, camera: Camera, d: Decor, t: number): void {
    const { sx, sy } = camera.toScreen(d.x, d.y);
    ctx.save();
    ctx.translate(Math.round(sx), Math.round(sy));
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.fillRect(-2 * B + 3, -2 * B + 4, 4 * B, 4 * B);
    switch (d.kind) {
      case 'barrel': {
        for (let gy = -2; gy < 2; gy++) {
          for (let gx = -2; gx < 2; gx++) {
            if ((gx === -2 || gx === 1) && (gy === -2 || gy === 1)) continue;
            blk(ctx, gx, gy, 1, 1, gx + gy < -1 ? '#a8733f' : gx + gy > 0 ? '#6e4423' : '#8a5a2f');
          }
        }
        blk(ctx, -2, -0.5, 4, 0.6, '#4a4a4a'); // hoop
        // Fishmonger's barrels hold fish; the others apples.
        const fish = d.seed % 2 === 0;
        blk(ctx, -1, -1, 1, 1, fish ? '#cfe6f2' : '#d64541');
        blk(ctx, 0, -1, 1, 1, fish ? '#9fb8c6' : '#e8b33c');
        break;
      }
      case 'crate': {
        blk(ctx, -2, -2, 4, 4, '#a87b4a');
        blk(ctx, -2, -2, 4, 1, '#c29462');
        blk(ctx, -2, 1, 4, 1, '#7d5530');
        blk(ctx, -0.5, -2, 1, 4, '#7d5530');
        break;
      }
      case 'sacks': {
        for (const [ox, c] of [[-2, '#d8c49a'], [0.4, '#cbb68a']] as const) {
          blk(ctx, ox, -1.5, 1.8, 3, c);
          blk(ctx, ox, -1.5, 1.8, 0.8, '#efe0bd');
          blk(ctx, ox + 0.5, -2, 0.8, 0.6, '#8a6a3a');
        }
        break;
      }
      case 'hay': {
        blk(ctx, -2.5, -1.5, 5, 3, '#d9b84a');
        blk(ctx, -2.5, -1.5, 5, 1, '#ead070');
        blk(ctx, -2.5, 1, 5, 0.5, '#b09030');
        blk(ctx, -1, -1.5, 0.4, 3, '#9c7a2a');
        blk(ctx, 1, -1.5, 0.4, 3, '#9c7a2a');
        break;
      }
      case 'planter': {
        blk(ctx, -2, -1, 4, 2, '#8a5a2f');
        blk(ctx, -2, -1, 4, 0.6, '#a8733f');
        const colors = ['#e74c3c', '#f1c40f', '#ff7eb6', '#9b59b6', '#ffffff'];
        const rng = mulberry32(d.seed);
        for (let i = 0; i < 6; i++) {
          const fx = -1.8 + rng() * 3.2;
          const fy = -2 + rng() * 1.6 + Math.sin(t * 1.5 + i) * 0.08;
          blk(ctx, fx, fy, 0.8, 0.8, '#2f8f3a');
          blk(ctx, fx + 0.1, fy - 0.3, 0.6, 0.6, colors[Math.floor(rng() * colors.length)]);
        }
        break;
      }
    }
    ctx.restore();
  }

  private drawLanternPost(ctx: Ctx, camera: Camera, x: number, y: number): void {
    const { sx, sy } = camera.toScreen(x, y);
    ctx.save();
    ctx.translate(Math.round(sx), Math.round(sy));
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(-3, 2, 12, 5);
    blk(ctx, -1, -1, 2, 2, '#3a3a3a');
    blk(ctx, -0.5, -6, 1, 5.5, '#2b2b2b');
    ctx.restore();
  }

  private drawLanternHead(ctx: Ctx, camera: Camera, x: number, y: number, night: number, t: number): void {
    const { sx, sy } = camera.toScreen(x, y - 32);
    ctx.save();
    ctx.translate(Math.round(sx), Math.round(sy));
    blk(ctx, -1.5, -1.5, 3, 3, '#2b2b2b');
    const lit = night > 0.15;
    const flick = 0.85 + 0.15 * Math.sin(t * 9 + x);
    blk(ctx, -1, -1, 2, 2, lit ? `rgba(255,${Math.round(200 * flick)},90,1)` : '#d9c9a0');
    blk(ctx, -1.5, -2, 3, 0.6, '#1d1d1d');
    if (lit) {
      ctx.globalAlpha = Math.min(1, night) * 0.35 * flick;
      ctx.fillStyle = '#ffcf6b';
      ctx.fillRect(-12, -12, 24, 24);
    }
    ctx.restore();
  }

  private drawBunting(ctx: Ctx, camera: Camera, b: { ax: number; ay: number; bx: number; by: number; sag: number }, t: number): void {
    const a = camera.toScreen(b.ax, b.ay - 34);
    const c = camera.toScreen(b.bx, b.by - 34);
    const len = Math.hypot(c.sx - a.sx, c.sy - a.sy);
    const n = Math.max(2, Math.floor(len / 14));
    const point = (k: number): { x: number; y: number } => ({
      x: a.sx + (c.sx - a.sx) * k,
      y: a.sy + (c.sy - a.sy) * k + Math.sin(k * Math.PI) * b.sag,
    });
    ctx.save();
    ctx.strokeStyle = 'rgba(60,40,25,0.8)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i <= 20; i++) {
      const p = point(i / 20);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
    for (let i = 1; i < n; i++) {
      const k = i / n;
      const p = point(k);
      const sway = Math.sin(t * 2.4 + i * 0.9 + b.ax * 0.01) * 1.5;
      ctx.fillStyle = BUNTING_COLORS[(i + Math.floor(b.ax + b.ay)) % BUNTING_COLORS.length];
      ctx.beginPath();
      ctx.moveTo(p.x - 4, p.y);
      ctx.lineTo(p.x + 4, p.y);
      ctx.lineTo(p.x + sway, p.y + 8);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
}

export { rotateLocal, facingRotation };
