/**
 * The settings menu: volume sliders, graphics quality and a handful of
 * on/off switches, on a single page in the same leather binding as the
 * recipe book and trading post. Owns only its own panel — the corner tile
 * that opens it, and closing the other menus, belong to the HUD.
 */
import { quality, setQuality } from '../fx/quality';
import { sound, VolumeChannel } from '../fx/Sound';
import { settings, updateSettings, resetSettings, Settings } from '../settings';
import { LEATHER, drawLeatherCover, drawLeatherTab, drawPageSheet } from './wood';

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

type Row =
  | { kind: 'heading'; label: string }
  | { kind: 'volume'; label: string; channel: VolumeChannel }
  | { kind: 'quality'; label: string }
  | { kind: 'toggle'; label: string; key: keyof Settings };

const ROWS: Row[] = [
  { kind: 'heading', label: 'SOUND' },
  { kind: 'volume', label: 'Master volume', channel: 'master' },
  { kind: 'volume', label: 'Effects', channel: 'effects' },
  { kind: 'volume', label: 'Ambience', channel: 'ambience' },
  { kind: 'heading', label: 'GRAPHICS' },
  { kind: 'quality', label: 'Quality' },
  { kind: 'toggle', label: 'Screen shake', key: 'screenShake' },
  { kind: 'toggle', label: 'Damage numbers', key: 'damageNumbers' },
  { kind: 'heading', label: 'ON SCREEN' },
  { kind: 'toggle', label: 'Hints', key: 'hints' },
  { kind: 'toggle', label: 'Minimap', key: 'minimap' },
  { kind: 'toggle', label: 'Chat messages', key: 'chatLog' },
  { kind: 'toggle', label: 'FPS counter', key: 'fps' },
];

const PANEL_W = 440;
const PANEL_H = 530;
const HEADER_H = 54;
const FOOTER_H = 46;
const PAD = 22;
const CONTROL_W = 190;
/** Room to the right of a slider's track for its "100%" readout. */
const READOUT_W = 42;
const KNOB_W = 10;

function rectHas(r: Rect, x: number, y: number): boolean {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export class SettingsMenu {
  private open = false;
  /** The slider being dragged, if any. */
  private dragging: VolumeChannel | null = null;

  isOpen(): boolean {
    return this.open;
  }

  show(): void {
    this.open = true;
  }

  close(): void {
    this.open = false;
    this.dragging = null;
  }

  /** Shared by drawing and hit-testing, so the two can't drift apart. */
  private layout(W: number, H: number): {
    panel: Rect;
    page: Rect;
    close: Rect;
    reset: Rect;
    rows: { row: Row; rect: Rect; control: Rect }[];
  } {
    const w = Math.min(PANEL_W, W - 24);
    const h = Math.min(PANEL_H, H - 24);
    const panel: Rect = { x: Math.round((W - w) / 2), y: Math.round((H - h) / 2), w, h };
    const page: Rect = { x: panel.x + PAD, y: panel.y + HEADER_H, w: w - PAD * 2, h: h - HEADER_H - FOOTER_H };

    const rowH = (page.h - 12) / ROWS.length;
    const controlW = Math.min(CONTROL_W, page.w * 0.55);
    const rows = ROWS.map((row, i) => {
      const rect: Rect = { x: page.x + 16, y: page.y + 6 + i * rowH, w: page.w - 32, h: rowH };
      const controlH = Math.min(22, rowH - 4);
      const control: Rect = {
        x: rect.x + rect.w - controlW,
        y: Math.round(rect.y + (rowH - controlH) / 2),
        w: controlW,
        h: controlH,
      };
      return { row, rect, control };
    });

    return {
      panel,
      page,
      close: { x: panel.x + w - PAD - 22, y: panel.y + 14, w: 22, h: 22 },
      reset: { x: page.x, y: panel.y + h - 34, w: 130, h: 22 },
      rows,
    };
  }

  /** The two halves of an either/or control: Low | High, Off | On. */
  private halves(control: Rect): [Rect, Rect] {
    const w = (control.w - 6) / 2;
    return [
      { ...control, w },
      { ...control, x: control.x + w + 6, w },
    ];
  }

  /**
   * Handles a press while the menu is open. Every click is the menu's: on a
   * control it changes it, off the panel it closes the menu, and anywhere
   * else on the panel it does nothing.
   */
  handleClick(x: number, y: number, W: number, H: number): void {
    const { panel, close, reset, rows } = this.layout(W, H);
    if (rectHas(close, x, y) || !rectHas(panel, x, y)) {
      this.close();
      sound.play('click');
      return;
    }
    if (rectHas(reset, x, y)) {
      sound.resetVolumes();
      setQuality('high');
      resetSettings();
      sound.play('click');
      return;
    }

    for (const { row, control } of rows) {
      if (!rectHas(control, x, y)) continue;
      if (row.kind === 'volume') {
        this.dragging = row.channel;
        this.drag(x, W, H);
      } else if (row.kind === 'quality' || row.kind === 'toggle') {
        const [left, right] = this.halves(control);
        const second = rectHas(right, x, y);
        if (!second && !rectHas(left, x, y)) return;
        if (row.kind === 'quality') setQuality(second ? 'high' : 'low');
        else updateSettings({ [row.key]: second });
        sound.play('click');
      }
      return;
    }
  }

  /** Follows the pointer with whichever slider is held — call as it moves. */
  drag(x: number, W: number, H: number): void {
    const held = this.dragging;
    if (!held) return;
    const slider = this.layout(W, H).rows.find((r) => r.row.kind === 'volume' && r.row.channel === held);
    if (!slider) return;
    const travel = slider.control.w - READOUT_W - KNOB_W;
    const at = Math.max(0, Math.min(1, (x - slider.control.x - KNOB_W / 2) / travel));
    sound.setVolume(held, Math.round(at * 20) / 20); // 5% steps
  }

  /** Lets go of the slider, with a sample sound so the new level can be heard. */
  endDrag(): void {
    if (!this.dragging) return;
    // Ambience is already playing continuously, so it's its own sample.
    if (this.dragging !== 'ambience') sound.play('pickup');
    this.dragging = null;
  }

  draw(ctx: CanvasRenderingContext2D, W: number, H: number, pointerX: number, pointerY: number): void {
    if (!this.open) return;
    const { panel, page, close, reset, rows } = this.layout(W, H);
    const hover = (r: Rect): boolean => !this.dragging && rectHas(r, pointerX, pointerY);

    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(0, 0, W, H);
    drawLeatherCover(ctx, panel.x, panel.y, panel.w, panel.h, { seed: 97 });

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 18px "Courier New"';
    ctx.fillStyle = LEATHER.stitch;
    ctx.fillText('SETTINGS', panel.x + panel.w / 2, panel.y + 30);

    drawPageSheet(ctx, page.x, page.y, page.w, page.h, 19);

    for (const { row, rect, control } of rows) {
      const cy = rect.y + rect.h / 2;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      if (row.kind === 'heading') {
        ctx.font = 'bold 11px "Courier New"';
        ctx.fillStyle = LEATHER.inkDim;
        ctx.fillText(row.label, rect.x, cy + 3);
        ctx.globalAlpha = 0.4;
        ctx.fillStyle = LEATHER.ink;
        ctx.fillRect(rect.x, Math.round(rect.y + rect.h - 3), rect.w, 1);
        ctx.globalAlpha = 1;
        continue;
      }

      ctx.font = 'bold 13px "Courier New"';
      ctx.fillStyle = LEATHER.ink;
      ctx.fillText(row.label, rect.x + 6, cy + 1);

      if (row.kind === 'volume') {
        this.drawSlider(ctx, control, sound.getVolume(row.channel), hover(control) || this.dragging === row.channel);
        continue;
      }
      const [left, right] = this.halves(control);
      const second = row.kind === 'quality' ? quality() === 'high' : settings[row.key];
      const labels = row.kind === 'quality' ? ['Low', 'High'] : ['Off', 'On'];
      this.drawChoice(ctx, left, labels[0], !second, hover(left));
      this.drawChoice(ctx, right, labels[1], second, hover(right));
    }

    this.drawButton(ctx, close, '✕', hover(close));
    this.drawButton(ctx, reset, 'Reset to default', hover(reset));
    ctx.font = '10px "Courier New"';
    ctx.textAlign = 'right';
    ctx.fillStyle = LEATHER.stitch;
    ctx.fillText('O or Esc closes', page.x + page.w, reset.y + reset.h / 2 + 1);
  }

  private drawSlider(ctx: CanvasRenderingContext2D, r: Rect, value: number, lit: boolean): void {
    const trackW = r.w - READOUT_W;
    const cy = Math.round(r.y + r.h / 2);
    const knobX = Math.round(r.x + value * (trackW - KNOB_W));

    ctx.fillStyle = LEATHER.edge;
    ctx.fillRect(r.x, cy - 3, trackW, 6);
    ctx.fillStyle = LEATHER.pageShade;
    ctx.fillRect(r.x + 1, cy - 2, trackW - 2, 4);
    ctx.fillStyle = LEATHER.coverLight;
    ctx.fillRect(r.x + 1, cy - 2, Math.max(0, knobX - r.x), 4);
    drawLeatherTab(ctx, knobX, cy - 9, KNOB_W, 18, { hover: lit });

    ctx.font = 'bold 11px "Courier New"';
    ctx.textAlign = 'right';
    ctx.fillStyle = value > 0 ? LEATHER.ink : LEATHER.inkDim;
    ctx.fillText(value > 0 ? `${Math.round(value * 100)}%` : 'Off', r.x + r.w, cy + 1);
  }

  /** One half of an either/or: solid leather when it's the current choice, bare outline when not. */
  private drawChoice(ctx: CanvasRenderingContext2D, r: Rect, label: string, chosen: boolean, hovered: boolean): void {
    if (chosen) {
      drawLeatherTab(ctx, r.x, r.y, r.w, r.h);
    } else {
      ctx.globalAlpha = hovered ? 0.9 : 0.4;
      ctx.strokeStyle = LEATHER.ink;
      ctx.lineWidth = 1;
      ctx.strokeRect(Math.round(r.x) + 0.5, Math.round(r.y) + 0.5, Math.round(r.w) - 1, Math.round(r.h) - 1);
      ctx.globalAlpha = 1;
    }
    ctx.font = 'bold 11px "Courier New"';
    ctx.textAlign = 'center';
    ctx.fillStyle = chosen ? LEATHER.page : hovered ? LEATHER.ink : LEATHER.inkDim;
    ctx.fillText(label, r.x + r.w / 2, r.y + r.h / 2 + 1);
  }

  private drawButton(ctx: CanvasRenderingContext2D, r: Rect, label: string, hovered: boolean): void {
    drawLeatherTab(ctx, r.x, r.y, r.w, r.h, { hover: hovered });
    ctx.font = 'bold 11px "Courier New"';
    ctx.textAlign = 'center';
    ctx.fillStyle = hovered ? LEATHER.page : LEATHER.stitch;
    ctx.fillText(label, r.x + r.w / 2, r.y + r.h / 2 + 1);
  }
}
