/**
 * Names on the full map (see Renderer.renderCameraOverview): each region with
 * what's there and what's dangerous, and a tag on every treasure island. The
 * words come from regions.ts; this only places and draws them.
 */
import { IslandState } from '@io-game/shared';
import { REGIONS } from './regions';
import { pixelRoundRect } from './wood';

const PAD_X = 7;
const NAME_H = 15;
const LINE_H = 12;
/** Below this many pixels across, the map only has room for names. */
const DETAIL_MIN_SIZE = 520;

interface Line {
  text: string;
  font: string;
  color: string;
  h: number;
}

/** Draws the labels over a square map `size` px across whose corner is at (x, y). */
export function drawMapLabels(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  mapSize: number,
  islands: readonly IslandState[],
): void {
  const scale = size / mapSize;
  const detailed = size >= DETAIL_MIN_SIZE;
  ctx.save();
  for (const r of REGIONS) {
    const name: Line = { text: r.name.toUpperCase(), font: 'bold 11px "Courier New"', color: '#ffe9b0', h: NAME_H };
    if (!r.at) continue;
    const lines = [name];
    if (detailed) {
      const font = '9px "Courier New"';
      lines.push({ text: r.finds, font, color: '#ffffff', h: LINE_H });
      lines.push({ text: `⚠ ${r.dangers}`, font, color: '#ffb09a', h: LINE_H });
    }
    drawLabel(ctx, lines, x + r.at.x * scale, y + r.at.y * scale, x, size);
  }
  for (const i of islands) {
    const tag: Line = { text: 'Treasure', font: 'bold 9px "Courier New"', color: '#ffe14d', h: LINE_H };
    drawLabel(ctx, [tag], x + i.x * scale, y + i.y * scale, x, size);
  }
  ctx.restore();
}

/** One label centred on (cx, cy), nudged sideways if needed to stay on the map. */
function drawLabel(ctx: CanvasRenderingContext2D, lines: Line[], cx: number, cy: number, mapX: number, size: number): void {
  let w = 0;
  let h = 6;
  for (const l of lines) {
    ctx.font = l.font;
    w = Math.max(w, ctx.measureText(l.text).width);
    h += l.h;
  }
  w = Math.ceil(w) + PAD_X * 2;
  const left = Math.round(Math.max(mapX + 4, Math.min(mapX + size - 4 - w, cx - w / 2)));
  const top = Math.round(cy - h / 2);

  ctx.fillStyle = 'rgba(20,14,8,0.74)';
  ctx.fill(pixelRoundRect(left, top, w, h, 4));
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let ty = top + 3;
  for (const l of lines) {
    ctx.font = l.font;
    ctx.fillStyle = l.color;
    ctx.fillText(l.text, left + w / 2, ty + l.h / 2 + 1);
    ty += l.h;
  }
}
