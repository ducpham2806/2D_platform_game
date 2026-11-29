import {
  SWITCH_DRAFT,
  SWITCH_LANES,
  SWITCH_SAFE_Z,
  SWITCH_TIME,
  type SwitchLane,
} from '../../core/prototype3d-switch-draft';
import type { Marker3, Position3 } from '../../core/prototype3d-config';
import { segmentHit, wallBounds, type Bounds3 } from './geometry';

const bounds = (p: Marker3): Bounds3 => ({
  min: { x: p.x - p.radius, y: p.y - p.radius, z: p.z - p.radius },
  max: { x: p.x + p.radius, y: p.y + p.radius, z: p.z + p.radius },
});

export class SwitchRouting {
  readonly relays = { A: bounds(SWITCH_DRAFT.A.relay), B: bounds(SWITCH_DRAFT.B.relay) };
  private readonly walls = {
    A: wallBounds(SWITCH_DRAFT.A.gate),
    B: wallBounds(SWITCH_DRAFT.B.gate),
  };
  private readonly closed: Record<SwitchLane | 'none', Bounds3[]>;
  active: SwitchLane | undefined;
  pending: SwitchLane | undefined;
  private remaining = 0;
  revision = 0;

  constructor(walls: readonly Bounds3[]) {
    this.closed = {
      none: [...walls, this.walls.A, this.walls.B],
      A: [...walls, this.walls.B],
      B: [...walls, this.walls.A],
    };
  }

  get obstacles() {
    return this.closed[this.active ?? 'none'];
  }

  canSwitch(kai: Position3) {
    return kai.z >= SWITCH_SAFE_Z && !this.pending;
  }

  impact(from: Position3, to: Position3, wall: number, kai: Position3) {
    for (const lane of SWITCH_LANES) {
      const t = segmentHit(from, to, this.relays[lane]);
      if (t === undefined || t >= wall) continue;
      if (this.canSwitch(kai) && this.active !== lane) {
        this.pending = lane;
        this.remaining = SWITCH_TIME;
      }
      return true; // An already-selected node absorbs the shot without another grant.
    }
    return false;
  }

  step(dt: number, kai: Position3) {
    if (!this.pending) return;
    if (kai.z < SWITCH_SAFE_Z) {
      this.cancel();
      return;
    }
    this.remaining -= dt;
    if (this.remaining > 1e-8) return;
    this.active = this.pending;
    this.revision++;
    this.cancel();
  }

  cancel() {
    this.pending = undefined;
    this.remaining = 0;
  }
}
