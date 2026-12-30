/**
 * What the full map means (see Renderer.renderCameraOverview): a plate for
 * each region in the space around the map, with an arrow to the place it's
 * about, so nothing covers the map itself. The words come from regions.ts;
 * this only places and draws them.
 */
import { IslandState, MAP_SIZE } from '@io-game/shared';
import { REGIONS, Region } from './regions';
import { pixelRoundRect } from './wood';

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** The free space around the map, between it and the rest of the HUD. */
export interface MapSurroundings {
  map: Box;
  left: Box;
  right: Box;
  top: Box;
  /** Tall windows have no room beside the map; labels go under it instead. */
  bottom: Box;
}

const PAD = 8;
const GAP = 8;
const NAME_FONT = 'bold 13px "Courier New"';
const SMALL_NAME_FONT = 'bold 10px "Courier New"';
const DETAIL_FONT = '11px "Courier New"';

interface Line {
  text: string;
  font: string;
  color: string;
  h: number;
}

type Side = 'left' | 'right' | 'top' | 'bottom';

interface Label {
  lines: Line[];
  target: { x: number; y: number };
  box: Box;
  side: Side;
  /** Bow the arrow downward, to pass under the one above it. */
  under?: true;
}

export function drawMapLabels(ctx: CanvasRenderingContext2D, around: MapSurroundings, islands: readonly IslandState[]): void {
  ctx.save();
  // The most detail that fits; a small window gets names alone.
  const labels = layout(ctx, around, islands, true) ?? layout(ctx, around, islands, false) ?? [];
  // Arrows first, so none crosses a plate.
  labels.forEach((l, i) => drawArrow(ctx, l, startOf(l), i + 1));
  for (const l of labels) drawPlate(ctx, l);
  ctx.restore();
}

/** Places every label, or null if they don't all fit. */
function layout(ctx: CanvasRenderingContext2D, around: MapSurroundings, islands: readonly IslandState[], detailed: boolean): Label[] | null {
  const { map } = around;
  const scale = map.w / MAP_SIZE;
  const toMap = (p: { x: number; y: number }): { x: number; y: number } => ({ x: map.x + p.x * scale, y: map.y + p.y * scale });

  const make = (region: Region): Label | null => {
    // One arrow reads better than one per island, so it's the nearest: the
    // islands' note sits on the right.
    const nearest = [...islands].sort((a, b) => b.x - a.x)[0];
    const at = region.at ?? nearest;
    const target = at ? toMap(at) : null;
    if (!target) return null;

    const lines: Line[] = [{ text: region.name.toUpperCase(), font: detailed ? NAME_FONT : SMALL_NAME_FONT, color: '#ffe9b0', h: detailed ? 18 : 14 }];
    if (detailed) {
      lines.push({ text: region.finds, font: DETAIL_FONT, color: '#ffffff', h: 15 });
      lines.push({ text: `⚠ ${region.dangers}`, font: DETAIL_FONT, color: '#ffb09a', h: 15 });
    }
    let w = 0;
    for (const l of lines) {
      ctx.font = l.font;
      w = Math.max(w, ctx.measureText(l.text).width);
    }
    const box = { x: 0, y: 0, w: Math.ceil(w) + PAD * 2, h: lines.reduce((h, l) => h + l.h, 0) + 8 };
    return { lines, target, box, side: region.side };
  };
  const labels = REGIONS.map(make).filter((l): l is Label => l !== null);

  const beside = labels.every((l) => l.box.w <= around.left.w && l.box.w <= around.right.w);
  if (beside) {
    // No headroom (or the corner tiles are in the way): use the left instead.
    for (const l of labels) {
      if (l.side === 'top' && !(l.box.h <= around.top.h && l.box.w <= around.top.w)) {
        l.side = 'left';
        l.under = true;
      }
    }
    return stack(labels.filter((l) => l.side === 'left'), around.left)
      && stack(labels.filter((l) => l.side === 'right'), around.right)
      && row(labels.filter((l) => l.side === 'top'), around.top)
      ? labels
      : null;
  }
  if (detailed) return null;
  const north = labels.filter((l) => l.target.y < map.y + map.h * 0.4);
  const south = labels.filter((l) => !north.includes(l));
  for (const l of north) l.side = 'top';
  for (const l of south) l.side = 'bottom';
  return row(north, { ...around.top, x: map.x, w: map.w }) && row(south, around.bottom) ? labels : null;
}

/** One column of labels, each as level with its target as the others allow. */
function stack(labels: Label[], area: Box): boolean {
  const total = labels.reduce((h, l) => h + l.box.h + GAP, -GAP);
  if (total > area.h) return false;
  // Of two at the same height, the one nearer this side goes first, so their arrows don't cross.
  const reach = (l: Label): number => (l.side === 'left' ? l.target.x : -l.target.x);
  labels.sort((a, b) => a.target.y - b.target.y || reach(a) - reach(b));
  let room = total;
  let y = area.y;
  for (const l of labels) {
    const { box } = l;
    // Low enough to be level, but leaving space for the ones still to come.
    const lowest = area.y + area.h - room;
    box.y = Math.round(Math.max(y, Math.min(lowest, l.target.y - box.h / 2)));
    box.x = Math.round(l.side === 'left' ? area.x + area.w - box.w : area.x);
    y = box.y + box.h + GAP;
    room -= box.h + GAP;
  }
  return true;
}

/** One row of labels along the map's top or bottom edge. */
function row(labels: Label[], area: Box): boolean {
  const total = labels.reduce((w, l) => w + l.box.w + GAP, -GAP);
  if (total > area.w || labels.some((l) => l.box.h > area.h)) return false;
  labels.sort((a, b) => a.target.x - b.target.x);
  let room = total;
  let x = area.x;
  for (const l of labels) {
    const { box } = l;
    const furthest = area.x + area.w - room;
    box.x = Math.round(Math.max(x, Math.min(furthest, l.target.x - box.w / 2)));
    box.y = Math.round(l.side === 'top' ? area.y + area.h - box.h : area.y);
    x = box.x + box.w + GAP;
    room -= box.w + GAP;
  }
  return true;
}

/** Where a label's arrow leaves it: the middle of the edge facing the map. */
function startOf({ box, side, target }: Label): { x: number; y: number } {
  const cy = box.y + box.h / 2;
  if (side === 'left') return { x: box.x + box.w, y: cy };
  if (side === 'right') return { x: box.x, y: cy };
  return { x: Math.max(box.x + 6, Math.min(box.x + box.w - 6, target.x)), y: side === 'top' ? box.y + box.h : box.y };
}

/**
 * A loose, marker-pen arrow: a bowed line with a slight wobble and an open,
 * uneven head. Cream over a dark edge, so it reads on snow and forest alike.
 * `seed` varies the hand between arrows but keeps each one still from frame
 * to frame.
 */
function drawArrow(ctx: CanvasRenderingContext2D, { side, under, target: to }: Label, from: { x: number; y: number }, seed: number): void {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.max(1, Math.hypot(dx, dy));
  // Unit normal, turned so arrows from the sides arc over the top (or under, if asked).
  const flip = (side === 'left') !== !!under ? 1 : -1;
  const nx = (dy / len) * flip;
  const ny = (-dx / len) * flip;
  const bow = Math.min(70, len * (0.34 + 0.06 * Math.sin(seed * 5)));
  const mid = { x: from.x + dx * 0.45 + nx * bow * 1.6, y: from.y + dy * 0.45 + ny * bow * 1.6 };

  const line = new Path2D();
  const steps = 28;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    // The wobble dies away at both ends, so the arrow still starts and lands where it should.
    const wobble = Math.sin(t * 9 + seed * 2.3) * 2 * Math.sin(t * Math.PI);
    const x = (1 - t) ** 2 * from.x + 2 * t * (1 - t) * mid.x + t * t * to.x + nx * wobble;
    const y = (1 - t) ** 2 * from.y + 2 * t * (1 - t) * mid.y + t * t * to.y + ny * wobble;
    if (i === 0) line.moveTo(x, y);
    else line.lineTo(x, y);
  }
  // The head: two flicks of the pen, along the way the curve arrives.
  const a = Math.atan2(to.y - mid.y, to.x - mid.x);
  for (const [spread, size] of [[-0.6, 15], [0.5, 17]]) {
    const ex = to.x - Math.cos(a + spread) * size;
    const ey = to.y - Math.sin(a + spread) * size;
    line.moveTo(to.x, to.y);
    line.quadraticCurveTo((to.x + ex) / 2 + Math.cos(a) * 2, (to.y + ey) / 2 + Math.sin(a) * 2, ex, ey);
  }

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(20,14,8,0.85)';
  ctx.lineWidth = 6;
  ctx.stroke(line);
  ctx.strokeStyle = '#ffe9b0';
  ctx.lineWidth = 3;
  ctx.stroke(line);
}

function drawPlate(ctx: CanvasRenderingContext2D, { box, lines }: Label): void {
  ctx.fillStyle = 'rgba(20,14,8,0.88)';
  ctx.fill(pixelRoundRect(box.x, box.y, box.w, box.h, 4));
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let y = box.y + 4;
  for (const l of lines) {
    ctx.font = l.font;
    ctx.fillStyle = l.color;
    ctx.fillText(l.text, box.x + box.w / 2, y + l.h / 2 + 1);
    y += l.h;
  }
}
