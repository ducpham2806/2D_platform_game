import {
  parsePrototype3d,
  type Marker3,
  type Prototype3dConfig,
  type Wall3,
} from './prototype3d-config';

export type SwitchLane = 'A' | 'B';
export const SWITCH_LANES = ['A', 'B'] as const;
export const SWITCH_SAFE_Z = -2.7;
export const SWITCH_TIME = 0.24;

export const SWITCH_DRAFT: Record<SwitchLane, { relay: Marker3; gate: Wall3 }> = {
  A: {
    relay: { x: -3.1, y: 1.2, z: -1.6, radius: 0.48 },
    gate: { x: -3.05, y: 0, z: -4.15, width: 6.1, depth: 0.42, height: 2.37 },
  },
  B: {
    relay: { x: 3.1, y: 1.2, z: -1.6, radius: 0.48 },
    gate: { x: 3.05, y: 0, z: -4.15, width: 6.1, depth: 0.42, height: 2.37 },
  },
};

/** Short reversible experiment. No story, public URL, or measurement gate changes. */
export function withSwitchDraft(stock: Prototype3dConfig): Prototype3dConfig {
  return parsePrototype3d({
    ...stock,
    spawn: { x: 0, y: 0, z: 4.6 },
    platforms: [
      { id: 'switch-approach', x: 0, y: 0, z: 0, width: 12, depth: 12, kind: 'floor' },
      { id: 'switch-a', x: -3.05, y: 0, z: -9, width: 5.2, depth: 4.2, kind: 'platform' },
      { id: 'switch-b', x: 3.05, y: 0.32, z: -9, width: 3.1, depth: 4.2, kind: 'platform' },
      { id: 'switch-exit', x: 0, y: 0, z: -15, width: 12, depth: 6, kind: 'floor' },
    ],
    walls: [],
    checkpoints: [{ id: 'switch-safe', x: 0, y: 0, z: 3, radius: 1.05 }],
    relay: SWITCH_DRAFT.A.relay,
    gate: SWITCH_DRAFT.A.gate,
    finish: { x: 0, y: 0, z: -16.5, radius: 1.15 },
  });
}
