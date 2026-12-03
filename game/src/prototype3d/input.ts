import { cameraMove } from '../logic/prototype3d/geometry';
import { type RoomInput } from '../logic/prototype3d/room';

const LEFT = ['KeyA', 'ArrowLeft'];
const RIGHT = ['KeyD', 'ArrowRight'];
const FRONT = ['KeyW', 'ArrowUp'];
const BACK = ['KeyS', 'ArrowDown'];
const DASH = ['ShiftLeft', 'ShiftRight'];
const CAPTURE = new Set([...LEFT, ...RIGHT, ...FRONT, ...BACK, ...DASH, 'Space', 'KeyJ']);

// A digital edge fires on the first simulation read, or survives a deliberate
// tap between reads. A canceled contact may not turn into a tap.
class ActionContact {
  private pointerId: number | undefined;
  private sampled = false;
  private tap = false;

  bind(button: HTMLElement, enabled: () => boolean) {
    button.addEventListener('pointerdown', (event) => {
      if (!enabled() || event.button !== 0 || this.pointerId !== undefined) return;
      this.pointerId = event.pointerId;
      this.sampled = false;
      button.setPointerCapture(event.pointerId);
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
      button.addEventListener(type, (event) => {
        if (event.pointerId !== this.pointerId) return;
        if (type === 'pointerup' && !this.sampled) this.tap = true;
        this.pointerId = undefined;
      });
    }
  }

  read() {
    const heldEdge = this.pointerId !== undefined && !this.sampled;
    if (heldEdge) this.sampled = true;
    const edge = this.tap || heldEdge;
    this.tap = false;
    return edge;
  }

  clear() {
    this.pointerId = undefined;
    this.sampled = this.tap = false;
  }
}

export class PrototypeInput {
  private readonly down = new Set<string>();
  private readonly puck: HTMLElement;
  private readonly jumpContact = new ActionContact();
  private readonly dashContact = new ActionContact();
  private stickId: number | undefined;
  private shootId: number | undefined;
  private shootPointerRead = false;
  private shootTap = false;
  private stickX = 0;
  private stickY = 0;
  private jump = false;
  private dash = false;
  private shoot = false;
  enabled = false;

  constructor(
    private readonly stick: HTMLElement,
    jump: HTMLElement,
    dash: HTMLElement,
    shoot: HTMLElement,
  ) {
    this.puck = stick.querySelector<HTMLElement>('.puck')!;
    window.addEventListener('keydown', (e) => {
      if (e.defaultPrevented || e.isComposing) return;
      if (!this.enabled || !CAPTURE.has(e.code) || e.altKey || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      // A held key's auto-repeat must not rebuild state that a room transition cleared.
      if (e.repeat) return;
      this.down.add(e.code);
      if (e.code === 'Space') this.jump = true;
      if (DASH.includes(e.code)) this.dash = true;
      if (e.code === 'KeyJ') this.shoot = true;
    });
    window.addEventListener('keyup', (e) => this.down.delete(e.code));
    // Filter buttons, not isPrimary: another touch contact can still use an action.
    stick.addEventListener('pointerdown', (e) => {
      if (!this.enabled || e.button !== 0 || this.stickId !== undefined) return;
      this.stickId = e.pointerId;
      stick.setPointerCapture(e.pointerId);
      this.steer(e);
    });
    stick.addEventListener('pointermove', (e) => {
      if (e.pointerId === this.stickId) this.steer(e);
    });
    // Layout can disappear while an active pointer is stationary. Observe the
    // border box instead of reading layout on each simulation step.
    if (typeof window.ResizeObserver === 'function') {
      new window.ResizeObserver(() => {
        if (this.stickId === undefined || this.stickBounds()) return;
        if (
          typeof stick.hasPointerCapture === 'function' &&
          !stick.hasPointerCapture(this.stickId)
        ) {
          this.stickId = undefined;
        }
        // A valid box returning must not replay the previous direction.
        this.setStick(0, 0);
      }).observe(stick, { box: 'border-box' });
    }
    this.jumpContact.bind(jump, () => this.enabled);
    this.dashContact.bind(dash, () => this.enabled);
    shoot.addEventListener('pointerdown', (e) => {
      if (!this.enabled || e.button !== 0 || this.shootId !== undefined) return;
      this.shootId = e.pointerId;
      this.shootPointerRead = false;
      shoot.setPointerCapture(e.pointerId);
    });
    // Keyboard and assistive button activation has no originating pointer press.
    for (const [button, queue] of [
      [jump, () => (this.jump = true)],
      [dash, () => (this.dash = true)],
      [shoot, () => (this.shoot = true)],
    ] as const) {
      button.addEventListener('keydown', (e) => {
        // Leave native Space activation intact, without sending it to the global jump.
        if (e.code === 'Space') e.stopPropagation();
        // A focused button otherwise clicks on each native Enter keydown,
        // including keyboard auto-repeat. Do not change pointer or Space activation.
        if (e.repeat && e.key === 'Enter') e.preventDefault();
      });
      button.addEventListener('click', (e) => {
        // Pointer input is already handled at pointerdown, including held fire.
        if (this.enabled && e.detail === 0 && !('pointerType' in e && e.pointerType)) queue();
      });
    }
    for (const end of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
      stick.addEventListener(end, (e) => {
        if (e.pointerId !== this.stickId) return;
        this.stickId = undefined;
        this.setStick(0, 0);
      });
      shoot.addEventListener(end, (e) => {
        if (e.pointerId !== this.shootId) return;
        // Preserve a deliberate tap between ticks, but never queue a canceled contact.
        if (end === 'pointerup' && !this.shootPointerRead) this.shootTap = true;
        this.shootId = undefined;
      });
    }
  }

  private stickBounds() {
    const box = this.stick.getBoundingClientRect();
    return box.width > 0 && box.height > 0 ? box : undefined;
  }

  private steer(e: PointerEvent) {
    const f = this.stickBounds();
    // Keep the event path safe even without ResizeObserver.
    if (!f) {
      this.setStick(0, 0);
      return;
    }
    const radius = f.width * 0.34;
    const x = (e.clientX - (f.x + f.width / 2)) / radius;
    const y = (e.clientY - (f.y + f.height / 2)) / radius;
    const length = Math.hypot(x, y);
    this.setStick(
      length < 0.14 ? 0 : x / Math.max(length, 1),
      length < 0.14 ? 0 : y / Math.max(length, 1),
    );
  }

  private setStick(x: number, y: number) {
    this.stickX = x;
    this.stickY = y;
    this.puck.style.transform = `translate(${x * 25}px,${y * 25}px)`;
  }

  read(yaw: number): RoomInput {
    const pressed = (keys: string[]) => Number(keys.some((key) => this.down.has(key)));
    const x = this.stickId === undefined ? pressed(RIGHT) - pressed(LEFT) : this.stickX;
    const y = this.stickId === undefined ? pressed(FRONT) - pressed(BACK) : -this.stickY;
    const pointerHeld = this.shootId !== undefined;
    if (pointerHeld) this.shootPointerRead = true;
    const input = {
      ...cameraMove(x, y, yaw),
      jump: this.jumpContact.read() || this.jump,
      dash: this.dashContact.read() || this.dash,
      shoot: this.shoot || this.shootTap || pointerHeld || this.down.has('KeyJ'),
    };
    this.jump = this.dash = this.shoot = this.shootTap = false;
    return input;
  }

  clear() {
    this.down.clear();
    this.jumpContact.clear();
    this.dashContact.clear();
    this.stickId = this.shootId = undefined;
    this.jump = this.dash = this.shoot = this.shootTap = false;
    this.setStick(0, 0);
  }
}
