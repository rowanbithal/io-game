/**
 * Phones are much smaller than the screens the HUD was laid out for, so on a
 * touch device with a short screen the canvases are drawn at a larger size
 * and shrunk to fit: everything (world and HUD alike) scales down together.
 * Desktop browsers always draw at 1:1.
 */
import { isTouchDevice } from './ui/TouchControls';

/** The shortest side the game is laid out for on a touch screen, in canvas pixels. */
const MIN_SHORT_SIDE = 660;

/** Canvas pixels per CSS pixel. */
export function viewScale(): number {
  if (!isTouchDevice()) return 1;
  const short = Math.min(window.innerWidth, window.innerHeight);
  return short < MIN_SHORT_SIDE ? MIN_SHORT_SIDE / short : 1;
}

/** Sizes a full-window canvas for the current window and view scale. */
export function sizeCanvas(canvas: HTMLCanvasElement): void {
  const k = viewScale();
  canvas.width = Math.round(window.innerWidth * k);
  canvas.height = Math.round(window.innerHeight * k);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
}
