import {
  PlayerState,
  MARKET_X,
  MARKET_Y,
  MARKET_RADIUS,
  MARKET_STANDS,
  MARKET_SHOPS,
  MARKET_STAND_RING,
  MARKET_ENTRANCE_GAPS,
  marketGapAngle,
  MarketStand,
  MarketShop,
  Facing,
  FOUNTAIN_RADIUS,
  mulberry32,
} from '@io-game/shared';
import type { Camera } from '../Camera';

// ── The central marketplace, drawn ───────────────────────────────────────────
// Everything here is cosmetic and client-only: the dirt paths, the well,
// the merchant stands, two shops, a few crates and barrels, lanterns, the
// fence marking the edge, and a handful of NPCs. Positions come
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

// ── Ground: dirt paths through the grass ─────────────────────────────────────
// No paving — just trodden earth: a clearing round the well, a path ringing
// past every stand, spokes from the well out to each stand, and the ways in.
// Everything else stays grass (transparent here, so the world's own grass
// shows through).

const DIRT = ['#9b7653', '#8f6c4a', '#a7815d', '#94704d'];

/** Distance from point p to segment ab, in the same units. */
function segDist(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const k = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - (ax + dx * k), py - (ay + dy * k));
}

function buildGround(): HTMLCanvasElement {
  const R = Math.ceil((MARKET_RADIUS + 40) / B);
  const size = R * 2;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const ring = MARKET_STAND_RING / B;
  // Path segments, in blocks relative to the centre.
  const segs: [number, number, number, number, number][] = [];
  for (const st of MARKET_STANDS) segs.push([0, 0, (st.x - MARKET_X) / B, (st.y - MARKET_Y) / B, 2.6]);
  for (const g of MARKET_ENTRANCE_GAPS) {
    const a = marketGapAngle(g);
    segs.push([Math.cos(a) * (ring - 4), Math.sin(a) * (ring - 4), Math.cos(a) * R, Math.sin(a) * R, 3.4]);
  }
  for (const sh of MARKET_SHOPS) {
    const a = Math.atan2(sh.y - MARKET_Y, sh.x - MARKET_X);
    segs.push([Math.cos(a) * (ring - 4), Math.sin(a) * (ring - 4), Math.cos(a) * (MARKET_RADIUS / B - 12), Math.sin(a) * (MARKET_RADIUS / B - 12), 2.4]);
  }

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const gx = x - R + 0.5;
      const gy = y - R + 0.5;
      const r = Math.hypot(gx, gy);
      // How far inside a path this block is (>0 = dirt), with a ragged edge.
      const wobble = (hash2(x, y, 2) - 0.5) * 1.3;
      let depth = 8 - r; // clearing round the well
      depth = Math.max(depth, 3.6 - Math.abs(r - ring) * 1); // ring path past the stands
      for (const [ax, ay, bx, by, w] of segs) depth = Math.max(depth, w - segDist(gx, gy, ax, ay, bx, by));
      depth += wobble;
      if (depth <= 0) continue;
      let c = DIRT[Math.floor(hash2(x, y, 4) * DIRT.length)];
      if (depth < 0.9) c = shade(c, 0.1); // dusty, lighter edge
      else if (hash2(x, y, 8) < 0.06) c = '#7a5a3c'; // ruts
      else if (hash2(x, y, 9) < 0.035) c = '#b9a48a'; // pebbles
      ctx.fillStyle = c;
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

function buildWalkers(): Walker[] {
  const browseR = MARKET_STAND_RING - 55;
  const step = (Math.PI * 2) / MARKET_STANDS.length;
  // A shopper going stall to stall round the ring path, a villager walking
  // in and out along one of the ways in, and one strolling round the well.
  const entrance = marketGapAngle(MARKET_ENTRANCE_GAPS[1] ?? 0);
  return [
    {
      id: 'npc:browse0',
      name: 'Shopper',
      look: { hair: 4, skin: 1, hat: 4 },
      at(t) {
        const dwell = 6;
        const walk = 4;
        const leg = Math.floor(t / (dwell + walk));
        const u = t - leg * (dwell + walk);
        const base = -Math.PI / 2 + leg * step;
        const k = u < dwell ? 0 : smooth((u - dwell) / walk);
        const a = base + step * k;
        return {
          x: MARKET_X + Math.cos(a) * browseR,
          y: MARKET_Y + Math.sin(a) * browseR,
          angle: u < dwell ? a : a + Math.PI / 2,
        };
      },
    },
    {
      id: 'npc:visitor0',
      name: 'Villager',
      look: { hair: 1, skin: 3, hat: 1 },
      at(t) {
        const k = shuttle(t, 30, 0.15);
        const prev = shuttle(t - 0.05, 30, 0.15);
        const r = 60 + (MARKET_RADIUS + 20 - 60) * k;
        const still = Math.abs(k - prev) < 1e-4;
        return {
          x: MARKET_X + Math.cos(entrance) * r,
          y: MARKET_Y + Math.sin(entrance) * r,
          angle: still ? (k > 0.5 ? entrance + Math.PI : entrance) : k > prev ? entrance : entrance + Math.PI,
        };
      },
    },
    {
      id: 'npc:stroll0',
      name: 'Villager',
      look: { hair: 6, skin: 0, hat: 0 },
      at(t) {
        const r = 52;
        const P = 12;
        const a = 0.5 - (30 / r) * (t - (P / (Math.PI * 2)) * Math.sin((Math.PI * 2 * t) / P));
        const moving = 1 - Math.cos((Math.PI * 2 * t) / P);
        return {
          x: MARKET_X + Math.cos(a) * r,
          y: MARKET_Y + Math.sin(a) * r,
          angle: moving > 0.15 ? a - Math.PI / 2 : a + Math.PI,
        };
      },
    },
  ];
}

// ── Scene ────────────────────────────────────────────────────────────────────

interface Decor {
  kind: 'barrel' | 'crate' | 'sacks';
  x: number;
  y: number;
  seed: number;
}

/** Stand-specific goods shown on the counter. */
const COUNTER_GOODS: Record<string, string[]> = {
  lumber: ['wood', 'wooden_axe', 'wall'],
  mason: ['stone', 'stone_pickaxe', 'stone'],
  jeweller: ['gold', 'diamond', 'gold_sword'],
  provisions: ['berry', 'fish_silverfin', 'bread'],
  curios: ['cactus', 'ice', 'leather'],
};

const SPRITE_HALF = 70; // world units either side of a cached sprite's centre
const SPRITE_RES = 2;

export class MarketScene {
  private plaza: HTMLCanvasElement | null = null;
  private readonly walkers = buildWalkers();
  private readonly decor: Decor[] = [];
  /** Lantern posts — lit at night (see lanterns()). */
  readonly lanternPosts: { x: number; y: number }[] = [];
  /** Fence posts marking the edge of the market (and so the safe zone). */
  private readonly fencePosts: { x: number; y: number }[] = [];

  constructor() {
    // One barrel, crate or sack pile beside each stand.
    const kinds: Record<string, Decor['kind']> = { lumber: 'crate', mason: 'crate', jeweller: 'barrel', provisions: 'sacks', curios: 'barrel' };
    MARKET_STANDS.forEach((s, i) => {
      const p = rotateLocal(s.facing, 62, -6);
      this.decor.push({ kind: kinds[s.id] ?? 'crate', x: s.x + p.x, y: s.y + p.y, seed: i * 2 });
    });
    // A lantern either side of each way in.
    for (const g of MARKET_ENTRANCE_GAPS) {
      const a = marketGapAngle(g);
      const r = MARKET_RADIUS - 8;
      for (const side of [-1, 1]) {
        const off = 30 * side;
        this.lanternPosts.push({ x: MARKET_X + Math.cos(a) * r - Math.sin(a) * off, y: MARKET_Y + Math.sin(a) * r + Math.cos(a) * off });
      }
    }
    // Low fence posts round the edge, leaving the ways in open.
    const n = 44;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const nearEntrance = MARKET_ENTRANCE_GAPS.some((g) => {
        let d = Math.abs(a - marketGapAngle(g)) % (Math.PI * 2);
        if (d > Math.PI) d = Math.PI * 2 - d;
        return d * MARKET_RADIUS < 40;
      });
      if (nearEntrance) continue;
      this.fencePosts.push({ x: MARKET_X + Math.cos(a) * MARKET_RADIUS, y: MARKET_Y + Math.sin(a) * MARKET_RADIUS });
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
    if (!this.plaza) this.plaza = buildGround();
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
    for (const f of this.fencePosts) this.drawFencePost(ctx, camera, f.x, f.y);
    this.drawWell(ctx, camera);
    for (const s of MARKET_SHOPS) this.drawShop(ctx, camera, s, t);
    for (const s of MARKET_STANDS) this.drawStandBase(ctx, camera, s, icon);
    for (const d of this.decor) this.drawDecor(ctx, camera, d);
    for (const l of this.lanternPosts) this.drawLanternPost(ctx, camera, l.x, l.y);
  }

  /** Awnings, lanterns, signs — drawn over NPCs and players. */
  drawOverhead(ctx: Ctx, camera: Camera, viewW: number, viewH: number, now: number, night: number): void {
    if (!this.visible(camera, viewW, viewH)) return;
    const t = now / 1000;
    for (const s of MARKET_STANDS) this.drawAwning(ctx, camera, s);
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

  /** A simple stone well in the middle of the clearing. */
  private drawWell(ctx: Ctx, camera: Camera): void {
    const { sx, sy } = camera.toScreen(MARKET_X, MARKET_Y);
    ctx.save();
    ctx.translate(Math.round(sx), Math.round(sy));
    const R = Math.round(FOUNTAIN_RADIUS / B);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(4, 5, R * B + 2, R * B, 0, 0, Math.PI * 2);
    ctx.fill();
    for (let gy = -R; gy <= R; gy++) {
      for (let gx = -R; gx <= R; gx++) {
        const d = Math.hypot(gx, gy);
        if (d > R + 0.2) continue;
        const c = d > R - 1.5 ? shade('#9aa1a7', ((-gx - gy) / (R * 1.4)) * 0.35) : d > R - 2.3 ? '#2f4f66' : '#3b6f93';
        blk(ctx, gx, gy, 1, 1, c);
      }
    }
    // Wooden crossbeam and bucket.
    blk(ctx, -R, -0.5, R * 2 + 1, 1, '#6e4827');
    blk(ctx, -0.8, -0.8, 1.6, 1.6, '#8a5a2f');
    ctx.restore();
  }

  private drawFencePost(ctx: Ctx, camera: Camera, x: number, y: number): void {
    const { sx, sy } = camera.toScreen(x, y);
    ctx.save();
    ctx.translate(Math.round(sx), Math.round(sy));
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.fillRect(-2, 1, 9, 5);
    blk(ctx, -0.8, -0.8, 1.6, 1.6, '#6e4827');
    blk(ctx, -0.8, -0.8, 1.6, 0.6, '#8a5a2f');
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

  private drawDecor(ctx: Ctx, camera: Camera, d: Decor): void {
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
}

export { rotateLocal, facingRotation };
