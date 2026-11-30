import * as THREE from 'three';
import type { VerdantSprayConfig } from '../core/thorna-arena-config';

const STREAM_DROPS = 7;
const SPLASH_DROPS = 4;

type Jet = VerdantSprayConfig['jets'][number] & { sideX: number; sideZ: number };

export class VerdantSpray {
  readonly root = new THREE.Group();
  private readonly streams: THREE.BufferAttribute;
  private readonly splashes: THREE.BufferAttribute;
  private readonly jets: readonly Jet[];

  constructor(private readonly config: VerdantSprayConfig) {
    this.jets = config.jets.map((jet) => {
      const dx = jet.to.x - jet.from.x;
      const dz = jet.to.z - jet.from.z;
      const length = Math.hypot(dx, dz) || 1;
      return { ...jet, sideX: -dz / length, sideZ: dx / length };
    });

    this.streams = new THREE.BufferAttribute(
      new Float32Array(this.jets.length * STREAM_DROPS * 2 * 3),
      3,
    ).setUsage(THREE.DynamicDrawUsage);
    const streamGeometry = new THREE.BufferGeometry().setAttribute('position', this.streams);
    const streams = new THREE.LineSegments(
      streamGeometry,
      new THREE.LineBasicMaterial({
        color: 0x91cbc7,
        transparent: true,
        opacity: 0.69,
        depthWrite: false,
      }),
    );

    this.splashes = new THREE.BufferAttribute(
      new Float32Array(this.jets.length * SPLASH_DROPS * 3),
      3,
    ).setUsage(THREE.DynamicDrawUsage);
    const splashGeometry = new THREE.BufferGeometry().setAttribute('position', this.splashes);
    const splashes = new THREE.Points(
      splashGeometry,
      new THREE.PointsMaterial({
        color: 0x94cec7,
        size: 0.042,
        transparent: true,
        opacity: 0.66,
        depthWrite: false,
      }),
    );

    // Each batch spans all beds and its vertices move when the water advances.
    streams.frustumCulled = splashes.frustumCulled = false;
    this.root.add(streams, splashes);
  }

  private placeDrop(vertex: number, jet: Jet, t: number, spread: number) {
    this.streams.setXYZ(
      vertex,
      THREE.MathUtils.lerp(jet.from.x, jet.to.x, t) + jet.sideX * spread * t,
      THREE.MathUtils.lerp(jet.from.y, jet.to.y, t) + 4 * this.config.arcHeight * t * (1 - t),
      THREE.MathUtils.lerp(jet.from.z, jet.to.z, t) + jet.sideZ * spread * t,
    );
  }

  update(elapsed: number) {
    const flight = elapsed / this.config.flightSec;
    let vertex = 0;
    let splash = 0;
    for (const [i, jet] of this.jets.entries()) {
      for (let drop = 0; drop < STREAM_DROPS; drop++) {
        const head = (flight + drop / STREAM_DROPS + i * 0.27) % 1;
        const spread = Math.sin(drop * 2.4 + i) * 0.036;
        this.placeDrop(vertex++, jet, Math.max(0, head - 0.1), spread);
        this.placeDrop(vertex++, jet, head, spread);
      }
      for (let drop = 0; drop < SPLASH_DROPS; drop++) {
        const t = (flight * 1.7 + drop / SPLASH_DROPS + i * 0.31) % 1;
        const angle = drop * 2.4 + i;
        this.splashes.setXYZ(
          splash++,
          jet.to.x + Math.cos(angle) * 0.16 * t,
          jet.to.y + 0.23 * t * (1 - t),
          jet.to.z + Math.sin(angle) * 0.16 * t,
        );
      }
    }
    this.streams.needsUpdate = this.splashes.needsUpdate = true;
  }
}
