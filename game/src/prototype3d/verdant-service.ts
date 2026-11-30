import * as THREE from 'three';
import type { VerdantServiceAnimation } from '../core/thorna-arena-config';
import type { ThornaRoom } from '../logic/prototype3d/thorna-room';

const DIM = new THREE.Color(0x4c6e70);
const LIT = new THREE.Color(0xa5ddcf);

export class VerdantService {
  private readonly leaves: { node: THREE.Object3D; closedX: number; direction: number }[] = [];
  private lens: THREE.MeshStandardMaterial | undefined;
  private openness = 0;

  constructor(private readonly settings: VerdantServiceAnimation) {}

  bind(model: THREE.Object3D) {
    const left = model.getObjectByName('ServiceLeafLeft');
    const right = model.getObjectByName('ServiceLeafRight');
    if (left && right) {
      this.leaves.push(
        { node: left, closedX: left.position.x, direction: -1 },
        { node: right, closedX: right.position.x, direction: 1 },
      );
    }
    model.traverse((part) => {
      if (
        part instanceof THREE.Mesh &&
        part.material instanceof THREE.MeshStandardMaterial &&
        part.material.name === 'Service lens'
      ) {
        // Keep the shared GLB material on the floor lamps unchanged.
        this.lens ??= part.material.clone();
        part.material = this.lens;
      }
    });
  }

  update(arena: ThornaRoom, preview: boolean) {
    if (preview) this.openness = 1;
    else if (arena.outcome === 'victory') {
      // Battle elapsed freezes at victory; the result transition still advances.
      this.openness = THREE.MathUtils.smoothstep(arena.boss.progress, 0, 1);
    } else {
      this.openness = 1 - THREE.MathUtils.smoothstep(arena.elapsed, 0, this.settings.closeSec);
    }
    for (const { node, closedX, direction } of this.leaves) {
      node.position.x = closedX + direction * this.settings.travelMeters * this.openness;
    }
    if (this.lens) {
      this.lens.color.lerpColors(DIM, LIT, this.openness);
      this.lens.emissive.copy(this.lens.color);
      this.lens.emissiveIntensity = 0.07 + 0.39 * this.openness;
    }
  }

  get snapshot() {
    return {
      openness: this.openness,
      leafX: this.leaves.map(({ node }) => node.position.x),
      signal: this.lens?.emissiveIntensity,
    };
  }
}
