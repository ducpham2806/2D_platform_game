import type { Material } from 'three';
import type { Position3, Wall3 } from '../core/prototype3d-config';
import { type Bounds3, segmentHit, wallBounds } from '../logic/prototype3d/geometry';

// Exactly the lower-walk segment verified with the oblique camera, not its three neighbors.
export function isEastRailSection({ x, y, z, width, depth, height }: Wall3) {
  return x === 1.15 && y === 1 && z === -61 && width === 0.62 && depth === 2 && height === 1.4;
}

// Only the run-up end by the narrow bridge, observed on the 844 × 390 touch route.
export function isBridgeTakeoffRailSection({ x, y, z, width, depth, height }: Wall3) {
  return (
    x === 11.45 &&
    y === 2.1 &&
    Math.abs(z + 111.4) < 1e-6 &&
    width === 0.55 &&
    depth === 2.2 &&
    height === 1.5
  );
}

export function hidesKai(
  camera: Position3,
  kai: Position3,
  section: Bounds3,
  target: Position3 = { ...kai },
) {
  target.x = kai.x;
  target.z = kai.z;
  for (const height of [0.9, 0.45]) {
    target.y = kai.y + height;
    const hit = segmentHit(camera, target, section);
    if (hit !== undefined && hit < 1) return true;
  }
  return false;
}

export function makeEastRailVisibility(
  section: Wall3,
  materials: Pick<Material, 'opacity' | 'depthWrite' | 'transparent' | 'needsUpdate'>[],
) {
  const bounds = wallBounds(section);
  const target = { x: 0, y: 0, z: 0 };
  const original = materials.map(({ opacity, depthWrite, transparent }) => ({
    opacity,
    depthWrite,
    transparent,
  }));
  let opacity = 1;
  return {
    opacity: () => opacity,
    update(camera: Position3, kai: Position3, dt: number, snap: boolean, active: boolean) {
      const goal = active && hidesKai(camera, kai, bounds, target) ? 0.27 : 1;
      const next = snap ? goal : goal + (opacity - goal) * Math.exp(-19 * dt);
      const nextOpacity = Math.abs(next - goal) < 0.002 ? goal : next;
      if (nextOpacity === opacity) return;
      opacity = nextOpacity;
      materials.forEach((m, i) => {
        const stock = original[i]!;
        const faded = opacity < 1;
        m.opacity = stock.opacity * opacity;
        m.depthWrite = !faded && stock.depthWrite;
        const transparent = faded || stock.transparent;
        if (m.transparent !== transparent) {
          m.transparent = transparent;
          m.needsUpdate = true;
        }
      });
    },
  };
}
