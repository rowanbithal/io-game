import { PlayerInput } from '@io-game/shared';

/** Returns true if the UI consumed the click, so it shouldn't also swing. */
type ClickInterceptor = (screenX: number, screenY: number) => boolean;

/** True for the game's own text fields — the chat composer and the name box. */
function isTextField(target: EventTarget | null): boolean {
  return target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;
}

/** A page position in canvas pixels — the canvas can be drawn larger than it shows (see viewScale). */
function toCanvas(canvas: HTMLCanvasElement, clientX: number, clientY: number): { x: number; y: number } {
  const rect = canvas.getBoundingClientRect();
  const kx = rect.width > 0 ? canvas.width / rect.width : 1;
  const ky = rect.height > 0 ? canvas.height / rect.height : 1;
  return { x: (clientX - rect.left) * kx, y: (clientY - rect.top) * ky };
}

export class Input {
  private keys = new Set<string>();
  private mouseDown = false; // Held, like a movement key — swings repeat every tick while true
  // One-shot: right-click / F, consumed by consumeAltAction(). Context-
  // sensitive — the caller decides whether it means "place" or "cast"
  // based on what's currently held.
  private altActionPulse = false;
  // One-shot: a fresh left-click on the world, consumed by consumeClick().
  private clickPulse = false;
  private clickInterceptor: ClickInterceptor | null = null;
  // True while the chat composer is open (see setTyping).
  private typing = false;

  /** Mouse position in canvas pixels — used to aim structure placement. */
  mouseX = 0;
  mouseY = 0;

  // ── Touch (see ui/TouchControls) ──
  /** Set once the first touch lands: from then on aiming follows the joystick unless a finger is on the world. */
  touchMode = false;
  private joyX = 0;
  private joyY = 0;
  private touchAttack = false;
  /** The finger currently on the canvas, and whether the HUD took it (a hotbar press/drag) or it's aiming at the world. */
  private canvasTouch: { id: number; ui: boolean } | null = null;
  /** Last facing while in touch mode, so it holds when the thumb lets go. */
  private touchAngle = 0;
  /** Where the player is on screen (canvas px), from the last getInput — touch aiming is measured from there. */
  private aimX = 0;
  private aimY = 0;

  constructor(canvas: HTMLCanvasElement) {
    window.addEventListener('keydown', (e) => {
      // Typing into a text field (chat, the name box on the menu) is never
      // game input — otherwise saying "wade" would walk you into a lake.
      if (this.typing || isTextField(e.target)) return;

      this.keys.add(e.code);
      if (e.code === 'KeyF') {
        this.altActionPulse = true;
      }
      // Prevent page scroll with arrow/space keys
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }
    });

    // Not gated on `typing`: a key pressed before the chat box opened still
    // has to be released, or it stays down forever.
    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    canvas.addEventListener('mousemove', (e) => {
      const p = toCanvas(canvas, e.clientX, e.clientY);
      this.mouseX = p.x;
      this.mouseY = p.y;
    });

    canvas.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return; // left button only — right-click is placement
      if (this.typing) return; // clicking the world while chatting only dismisses the box
      const { x, y } = toCanvas(canvas, e.clientX, e.clientY);
      // Give the HUD first refusal — clicking a craft button shouldn't also
      // start swinging the tool at whatever happens to be in front of the
      // player, and shouldn't keep swinging if the button stays held there.
      if (this.clickInterceptor?.(x, y)) return;
      this.mouseDown = true;
      this.clickPulse = true;
    });

    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) this.mouseDown = false;
    });

    // Touch on the game world: tap or hold to aim there and swing; a touch
    // that lands on the hotbar or a menu acts like a click (and a drag) on it.
    const touchPoint = (t: Touch): { x: number; y: number } => {
      return toCanvas(canvas, t.clientX, t.clientY);
    };
    canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      this.touchMode = true;
      if (this.canvasTouch || this.typing) return;
      const t = e.changedTouches[0];
      const { x, y } = touchPoint(t);
      this.mouseX = x;
      this.mouseY = y;
      const ui = !!this.clickInterceptor?.(x, y);
      this.canvasTouch = { id: t.identifier, ui };
      if (!ui) {
        this.mouseDown = true;
        this.clickPulse = true;
      }
    }, { passive: false });
    canvas.addEventListener('touchmove', (e) => {
      e.preventDefault();
      for (const t of Array.from(e.changedTouches)) {
        if (t.identifier !== this.canvasTouch?.id) continue;
        const { x, y } = touchPoint(t);
        this.mouseX = x;
        this.mouseY = y;
      }
    }, { passive: false });
    const touchEnd = (e: TouchEvent): void => {
      e.preventDefault();
      for (const t of Array.from(e.changedTouches)) {
        if (t.identifier !== this.canvasTouch?.id) continue;
        this.canvasTouch = null;
        this.mouseDown = false;
        // Ends a hotbar press/drag exactly the way releasing the mouse does.
        window.dispatchEvent(new MouseEvent('mouseup', { button: 0 }));
      }
    };
    canvas.addEventListener('touchend', touchEnd, { passive: false });
    canvas.addEventListener('touchcancel', touchEnd, { passive: false });

    // Right-click places the selected structure, or casts a fishing rod
    // (left-click is already harvest).
    canvas.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      if (!this.typing) this.altActionPulse = true;
    });
  }

  /** Lets the HUD claim clicks that land on its interactive panels. */
  setClickInterceptor(fn: ClickInterceptor): void {
    this.clickInterceptor = fn;
  }

  /**
   * Puts input on hold while the player is typing a chat message. Keys held
   * when it goes on are released rather than left stuck down — walking into
   * the chat box shouldn't leave you walking for as long as you type.
   */
  setTyping(typing: boolean): void {
    this.typing = typing;
    if (typing) {
      this.keys.clear();
      this.mouseDown = false;
      this.altActionPulse = false;
      this.clickPulse = false;
    }
  }

  /** Thumb joystick, -1..1 on each axis (0, 0 when let go). */
  setJoystick(x: number, y: number): void {
    this.touchMode = true;
    this.joyX = x;
    this.joyY = y;
    if (Math.hypot(x, y) > 0.3) this.touchAngle = Math.atan2(y, x);
  }

  /** The on-screen attack button, held like the mouse button. */
  setTouchAttack(down: boolean): void {
    this.touchMode = true;
    this.touchAttack = down;
    if (down) this.clickPulse = true; // reels in a line, like a click
  }

  /** The on-screen Use button: the right-click action, aimed just ahead of the player. */
  touchAltAction(): void {
    this.touchMode = true;
    this.aimAhead();
    this.altActionPulse = true;
  }

  /** Puts the "mouse" a short way ahead of the player along their facing — where Use places or casts. */
  private aimAhead(): void {
    if (this.canvasTouch && !this.canvasTouch.ui) return; // a finger is already aiming
    this.mouseX = this.aimX + Math.cos(this.touchAngle) * 90;
    this.mouseY = this.aimY + Math.sin(this.touchAngle) * 90;
  }

  /** True once per right-click / F press, then resets. */
  consumeAltAction(): boolean {
    const fired = this.altActionPulse;
    this.altActionPulse = false;
    return fired;
  }

  /** True once per left-click on the world, then resets. */
  consumeClick(): boolean {
    const fired = this.clickPulse;
    this.clickPulse = false;
    return fired;
  }

  /**
   * Returns the current input state and resets one-shot actions.
   * Call once per send interval. `held` is the hotbar selection, which the
   * server needs in order to apply held-tool bonuses. `aimX`/`aimY` are the
   * player's own on-screen position in canvas pixels — the facing angle is
   * measured from there rather than the canvas center, since the camera
   * clamps at the map edges and stops centering the player once it does
   * (see Camera.follow).
   */
  getInput(held: string | null, aimX: number, aimY: number): PlayerInput {
    this.aimX = aimX;
    this.aimY = aimY;
    let angle = Math.atan2(this.mouseY - aimY, this.mouseX - aimX);
    if (this.touchMode) {
      // A finger on the world aims there; otherwise face where the thumb
      // last pushed the joystick, and keep the placement point just ahead.
      if (this.canvasTouch && !this.canvasTouch.ui) this.touchAngle = angle;
      else this.aimAhead();
      angle = this.touchAngle;
    }
    // The joystick counts as a key once pushed past a small dead zone; a
    // diagonal push presses two.
    const jx = this.joyX;
    const jy = this.joyY;
    const pushed = Math.hypot(jx, jy) > 0.3;
    return {
      up: this.keys.has('KeyW') || this.keys.has('ArrowUp') || (pushed && jy < -0.38),
      down: this.keys.has('KeyS') || this.keys.has('ArrowDown') || (pushed && jy > 0.38),
      left: this.keys.has('KeyA') || this.keys.has('ArrowLeft') || (pushed && jx < -0.38),
      right: this.keys.has('KeyD') || this.keys.has('ArrowRight') || (pushed && jx > 0.38),
      angle,
      // Held like a movement key, not a one-shot pulse — the server's own
      // HARVEST_COOLDOWN already throttles actual swings, so sending this
      // continuously while the button/key is down is what makes holding it
      // auto-repeat instead of requiring a fresh click per swing.
      harvest: this.mouseDown || this.touchAttack || this.keys.has('KeyE') || this.keys.has('Space'),
      held,
    };
  }
}
