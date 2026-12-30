/**
 * On-screen controls for phones and tablets: a thumb joystick to walk, an
 * attack button (held, like the mouse), a Use button for the right-click
 * action (place, cast, till, water, plant), and a row of small buttons for
 * the keyboard shortcuts (chest, map, chat). Built from plain DOM elements over the canvas, and only on a
 * device with a touch screen.
 *
 * Tapping the game world itself aims and swings at that spot, and taps on
 * the hotbar and menus work like clicks — see Input's touch handlers.
 */
import { Input } from '../Input';

export function isTouchDevice(): boolean {
  return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
}

const SHORTCUTS: { label: string; code: string; title: string }[] = [
  // The trading post, animals, recipes and settings already have tappable
  // tiles in the top-right corner, so only the keys without one are here.
  { label: 'Chest', code: 'KeyC', title: 'Open chest' },
  { label: 'Map', code: 'KeyM', title: 'Map' },
  { label: 'Chat', code: 'KeyT', title: 'Chat' },
];

const STICK_RADIUS = 52; // px the knob can travel from the centre

export class TouchControls {
  private readonly root: HTMLDivElement;
  private readonly knob: HTMLDivElement;
  private readonly base: HTMLDivElement;
  private stickId: number | null = null;
  private stickCX = 0;
  private stickCY = 0;

  constructor(private readonly input: Input) {
    this.root = document.createElement('div');
    this.root.id = 'touch-controls';
    this.root.innerHTML = `
      <div class="tc-stick-zone"><div class="tc-stick-base"><div class="tc-stick-knob"></div></div></div>
      <div class="tc-actions">
        <button class="tc-btn tc-use" aria-label="Use">USE</button>
        <button class="tc-btn tc-attack" aria-label="Attack">⚔</button>
      </div>
      <div class="tc-shortcuts">
        ${SHORTCUTS.map((s) => `<button class="tc-small" data-code="${s.code}" aria-label="${s.title}">${s.label}</button>`).join('')}
      </div>`;
    document.body.appendChild(this.root);
    this.base = this.root.querySelector('.tc-stick-base') as HTMLDivElement;
    this.knob = this.root.querySelector('.tc-stick-knob') as HTMLDivElement;

    const zone = this.root.querySelector('.tc-stick-zone') as HTMLDivElement;
    zone.addEventListener('touchstart', (e) => this.stickStart(e), { passive: false });
    zone.addEventListener('touchmove', (e) => this.stickMove(e), { passive: false });
    zone.addEventListener('touchend', (e) => this.stickEnd(e), { passive: false });
    zone.addEventListener('touchcancel', (e) => this.stickEnd(e), { passive: false });

    const attack = this.root.querySelector('.tc-attack') as HTMLButtonElement;
    const press = (down: boolean) => (e: TouchEvent): void => {
      e.preventDefault();
      this.input.setTouchAttack(down);
      attack.classList.toggle('down', down);
    };
    attack.addEventListener('touchstart', press(true), { passive: false });
    attack.addEventListener('touchend', press(false), { passive: false });
    attack.addEventListener('touchcancel', press(false), { passive: false });

    const use = this.root.querySelector('.tc-use') as HTMLButtonElement;
    use.addEventListener('touchstart', (e) => {
      e.preventDefault();
      this.input.touchAltAction();
    }, { passive: false });

    for (const btn of Array.from(this.root.querySelectorAll<HTMLButtonElement>('.tc-small'))) {
      btn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        const code = btn.dataset.code!;
        // The game's own keyboard handlers do the rest, exactly as for a key.
        window.dispatchEvent(new KeyboardEvent('keydown', { code, key: code.replace('Key', '').toLowerCase(), bubbles: true }));
        window.dispatchEvent(new KeyboardEvent('keyup', { code, bubbles: true }));
      }, { passive: false });
    }
  }

  /** Shown only while actually playing (not on the menu). */
  setVisible(visible: boolean): void {
    this.root.classList.toggle('visible', visible);
    if (!visible) {
      this.input.setJoystick(0, 0);
      this.input.setTouchAttack(false);
    }
  }

  private stickStart(e: TouchEvent): void {
    e.preventDefault();
    if (this.stickId !== null) return;
    const t = e.changedTouches[0];
    this.stickId = t.identifier;
    // The stick centres wherever the thumb lands inside its zone.
    const zone = (e.currentTarget as HTMLElement).getBoundingClientRect();
    this.stickCX = t.clientX;
    this.stickCY = t.clientY;
    this.base.style.left = `${t.clientX - zone.left}px`;
    this.base.style.top = `${t.clientY - zone.top}px`;
    this.base.classList.add('active');
    this.updateStick(t.clientX, t.clientY);
  }

  private stickMove(e: TouchEvent): void {
    e.preventDefault();
    for (const t of Array.from(e.changedTouches)) {
      if (t.identifier === this.stickId) this.updateStick(t.clientX, t.clientY);
    }
  }

  private stickEnd(e: TouchEvent): void {
    e.preventDefault();
    for (const t of Array.from(e.changedTouches)) {
      if (t.identifier !== this.stickId) continue;
      this.stickId = null;
      this.knob.style.transform = 'translate(-50%, -50%)';
      this.base.classList.remove('active');
      this.base.style.left = '';
      this.base.style.top = '';
      this.input.setJoystick(0, 0);
    }
  }

  private updateStick(x: number, y: number): void {
    let dx = x - this.stickCX;
    let dy = y - this.stickCY;
    const len = Math.hypot(dx, dy);
    if (len > STICK_RADIUS) {
      dx = (dx / len) * STICK_RADIUS;
      dy = (dy / len) * STICK_RADIUS;
    }
    this.knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    this.input.setJoystick(dx / STICK_RADIUS, dy / STICK_RADIUS);
  }
}
