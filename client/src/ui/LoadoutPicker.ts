import { LOADOUTS, DEFAULT_LOADOUT, Loadout, LoadoutId, PlayerLook, TORCH_ID, loadoutById } from '@io-game/shared';
import { drawCharacter } from '../Renderer';
import { itemDisplayName } from './recipeBook';

// ── Main-menu loadout picker ─────────────────────────────────────────────────
// The row of starting loadouts on the main menu, and under it what the
// selected one gives you: a looping clip of it being played, its starting
// items and its bonus. Like LookPicker it's plain DOM and remembers the choice
// in localStorage; the server hands out the kit and applies the bonus.

const LOADOUT_KEY = 'io-game.loadout';

/** Draws an item's hotbar icon (HUD.drawItemIconOn), so the menu shows the items as the game does. */
export type ItemIconDrawer = (ctx: CanvasRenderingContext2D, item: string, cx: number, cy: number, size: number) => void;

/** The player's character on each button, in CSS pixels. `block` is one of its art pixels. */
const CHARACTER = { width: 60, height: 50, block: 4, x: 22 };
/** Item icon size in CSS pixels, with room around the art for sprites that overshoot. */
const ITEM_ICON = { box: 28, art: 22 };
/** World units per art pixel in the renderer's sprites (its BLOCK). */
const WORLD_BLOCK = 5;

export class LoadoutPicker {
  private selected: Loadout;
  private readonly buttons: HTMLButtonElement[] = [];
  private readonly posters: HTMLImageElement[] = [];
  private readonly frame: HTMLElement;
  private readonly itemsEl: HTMLElement;
  private readonly bonusEl: HTMLElement;
  /** The selected loadout's clip, or null while only its poster shows. */
  private video: HTMLVideoElement | null = null;
  private stopped = false;
  private readonly reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  /** Every icon on screen, to redraw when the page moves to a sharper or coarser display. */
  private readonly icons = new Map<HTMLCanvasElement, { item: string; box: number; art: number }>();
  private readonly characters = new Map<HTMLCanvasElement, Loadout>();
  private iconDpr = window.devicePixelRatio;

  constructor(private readonly drawIcon: ItemIconDrawer, private look: PlayerLook) {
    this.selected = loadLoadout();
    this.frame = document.getElementById('loadout-preview')!;
    this.itemsEl = document.getElementById('loadout-items')!;
    this.bonusEl = document.getElementById('loadout-bonus')!;

    this.buildButtons();
    this.buildPosters();
    this.refresh();

    this.reducedMotion.addEventListener('change', this.playClip);
    window.addEventListener('resize', this.redrawIcons);
  }

  /** The current pick, as sent with the join request. */
  get current(): LoadoutId {
    return this.selected.id;
  }

  /** Dresses the characters on the buttons in a newly picked look. */
  setLook(look: PlayerLook): void {
    this.look = look;
    for (const c of this.characters.keys()) this.paintCharacter(c);
  }

  /** Freezes the clip as the menu starts to fade, and ignores any further picks. */
  stop(): void {
    this.stopped = true;
    this.video?.pause();
  }

  /** Lets go of the clip once the menu is gone, so nothing keeps decoding or downloading in game. */
  unload(): void {
    this.stop();
    this.dropClip();
    this.reducedMotion.removeEventListener('change', this.playClip);
    window.removeEventListener('resize', this.redrawIcons);
  }

  // ── Building ───────────────────────────────────────────────────────────────

  private buildButtons(): void {
    const el = document.getElementById('loadout-options')!;
    LOADOUTS.forEach((l, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'loadout-option';
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-label', l.name);
      const name = document.createElement('span');
      name.textContent = l.name;
      b.append(this.character(l), name);
      b.addEventListener('click', () => this.pick(i));
      b.addEventListener('keydown', (e) => this.onKey(e, i));
      el.appendChild(b);
      this.buttons.push(b);
    });
  }

  /**
   * One stacked poster per loadout, only the selected one visible. They're
   * small and all load up front, so a switch always has a picture to show
   * straight away while its (much bigger) clip is fetched.
   */
  private buildPosters(): void {
    for (const l of LOADOUTS) {
      const img = document.createElement('img');
      img.alt = '';
      img.decoding = 'async';
      // A missing poster leaves the plain frame rather than a broken-image icon.
      img.addEventListener('error', () => img.remove());
      img.src = `/loadouts/${l.id}.jpg`;
      this.frame.appendChild(img);
      this.posters.push(img);
    }
  }

  private character(loadout: Loadout): HTMLCanvasElement {
    const c = document.createElement('canvas');
    c.setAttribute('aria-hidden', 'true');
    c.style.width = `${CHARACTER.width}px`;
    c.style.height = `${CHARACTER.height}px`;
    this.characters.set(c, loadout);
    this.paintCharacter(c);
    return c;
  }

  /** The player's own look, holding the kit's main tool (always its first item) and wearing its gear. */
  private paintCharacter(c: HTMLCanvasElement): void {
    const { items, armor } = this.characters.get(c)!;
    const dpr = window.devicePixelRatio || 1;
    c.width = Math.round(CHARACTER.width * dpr);
    c.height = Math.round(CHARACTER.height * dpr);
    const ctx = c.getContext('2d')!;
    ctx.translate(Math.round(CHARACTER.x * dpr), Math.round(c.height / 2));
    // Whole screen pixels per art pixel, so the edges stay sharp.
    drawCharacter(ctx, this.look, { held: items[0].id, armor, torch: items.some((i) => i.id === TORCH_ID) }, Math.round(CHARACTER.block * dpr) / WORLD_BLOCK);
  }

  private icon(item: string, size: { box: number; art: number }): HTMLCanvasElement {
    const c = document.createElement('canvas');
    c.setAttribute('aria-hidden', 'true');
    c.style.width = c.style.height = `${size.box}px`;
    this.icons.set(c, { item, ...size });
    this.paintIcon(c);
    return c;
  }

  /** Draws at the screen's real resolution, so the art's pixels stay sharp. */
  private paintIcon(c: HTMLCanvasElement): void {
    const { item, box, art } = this.icons.get(c)!;
    const dpr = window.devicePixelRatio || 1;
    c.width = c.height = Math.round(box * dpr);
    const ctx = c.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;
    this.drawIcon(ctx, item, c.width / 2, c.height / 2, art * dpr);
  }

  private readonly redrawIcons = (): void => {
    if (window.devicePixelRatio === this.iconDpr) return;
    this.iconDpr = window.devicePixelRatio;
    for (const c of this.icons.keys()) this.paintIcon(c);
    for (const c of this.characters.keys()) this.paintCharacter(c);
  };

  // ── Picking ────────────────────────────────────────────────────────────────

  /** Arrow keys move the choice along with the focus and wrap, as in any radio group. */
  private onKey(e: KeyboardEvent, i: number): void {
    const n = this.buttons.length;
    let next: number;
    switch (e.key) {
      case 'ArrowRight': case 'ArrowDown': next = (i + 1) % n; break;
      case 'ArrowLeft': case 'ArrowUp': next = (i + n - 1) % n; break;
      case 'Home': next = 0; break;
      case 'End': next = n - 1; break;
      default: return;
    }
    // Kept from the game's own key handling, which reads arrows as walking.
    e.preventDefault();
    e.stopPropagation();
    this.pick(next);
    this.buttons[next].focus();
  }

  private pick(i: number): void {
    if (this.stopped || LOADOUTS[i] === this.selected) return;
    this.selected = LOADOUTS[i];
    try {
      localStorage.setItem(LOADOUT_KEY, this.selected.id);
    } catch {
      /* not remembered, but still used for this join */
    }
    this.refresh();
  }

  private refresh(): void {
    LOADOUTS.forEach((l, i) => {
      const on = l === this.selected;
      this.buttons[i].setAttribute('aria-checked', String(on));
      // One tab stop for the whole group; the arrows do the rest.
      this.buttons[i].tabIndex = on ? 0 : -1;
      this.posters[i].classList.toggle('shown', on);
    });

    for (const c of this.itemsEl.querySelectorAll('canvas')) this.icons.delete(c);
    this.itemsEl.replaceChildren(...this.selected.items.map(({ id, count }) => {
      const li = document.createElement('li');
      const name = document.createElement('span');
      name.textContent = itemDisplayName(id);
      const n = document.createElement('b');
      n.textContent = `×${count}`;
      li.append(this.icon(id, ITEM_ICON), name, n);
      return li;
    }));
    this.bonusEl.textContent = this.selected.bonusText;
    this.playClip();
  }

  // ── The clip ───────────────────────────────────────────────────────────────

  /**
   * Starts the selected loadout's clip over its poster. Each pick gets its own
   * video element, left invisible until it's really playing: a slow, missing
   * or blocked clip just leaves the poster up, and a clip that turns up after
   * the choice has moved on has no element left to appear in.
   */
  private readonly playClip = (): void => {
    this.dropClip();
    if (this.stopped || this.reducedMotion.matches) return;

    const v = document.createElement('video');
    // Muted has to be set before the source, or browsers refuse the autoplay.
    v.muted = true;
    v.defaultMuted = true;
    v.loop = true;
    v.playsInline = true;
    v.autoplay = true;
    v.disablePictureInPicture = true;
    v.setAttribute('aria-hidden', 'true');
    v.addEventListener('playing', () => v.classList.add('shown'), { once: true });
    v.addEventListener('error', () => { if (this.video === v) this.dropClip(); });
    v.src = `/loadouts/${this.selected.id}.mp4`;
    this.frame.appendChild(v);
    this.video = v;
    // Refused (data saver, low power mode) or dropped mid-load: the poster stays.
    v.play().catch(() => {});
  };

  private dropClip(): void {
    const v = this.video;
    if (!v) return;
    this.video = null;
    v.remove();
    v.pause();
    // Removing the element alone doesn't stop its download.
    v.removeAttribute('src');
    v.load();
  }
}

function loadLoadout(): Loadout {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(LOADOUT_KEY);
  } catch {
    /* storage blocked: fall through to the default */
  }
  return loadoutById(saved) ?? loadoutById(DEFAULT_LOADOUT)!;
}
