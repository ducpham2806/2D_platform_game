import * as THREE from 'three';
import type { VerdantDrainageConfig } from '../core/thorna-arena-config';

const UP = new THREE.Vector3(0, 1, 0);
const PULSES_PER_OUTLET = 3;

export class VerdantDrainage {
  readonly root = new THREE.Group();
  readonly impacts: THREE.Vector3[];
  private readonly outletTips: readonly THREE.Vector3[];
  private readonly drops: THREE.BufferAttribute;

  constructor(private readonly config: VerdantDrainageConfig) {
    this.impacts = config.outlets.map(({ to }, i) => new THREE.Vector3(to.x, to.z, i * 0.37));
    this.outletTips = config.outlets.map(
      ({ to }) => new THREE.Vector3(to.x, to.y + config.dropHeight, to.z),
    );

    const pipeGeometry = new THREE.CylinderGeometry(1, 1, 1, 8, 1, true);
    const pipes = new THREE.InstancedMesh(
      pipeGeometry,
      new THREE.MeshStandardMaterial({ roughness: 0.72, metalness: 0.27, side: THREE.DoubleSide }),
      config.outlets.length * 3,
    );
    const tubeColor = new THREE.Color(0x57716c);
    const collarColor = new THREE.Color(0x8b9d91);
    const holder = new THREE.Object3D();
    const axis = new THREE.Vector3();
    for (const [i, { from }] of config.outlets.entries()) {
      const tip = this.outletTips[i]!;
      axis.copy(tip).sub(from);
      const length = axis.length();
      holder.quaternion.setFromUnitVectors(UP, axis.divideScalar(length));
      holder.position.copy(tip).addScaledVector(axis, -length / 2);
      holder.scale.set(0.061, length, 0.061);
      holder.updateMatrix();
      const base = i * 3;
      pipes.setMatrixAt(base, holder.matrix);
      pipes.setColorAt(base, tubeColor);
      holder.scale.set(0.087, 0.078, 0.087);
      holder.position.copy(from).addScaledVector(axis, 0.04);
      holder.updateMatrix();
      pipes.setMatrixAt(base + 1, holder.matrix);
      pipes.setColorAt(base + 1, collarColor);
      holder.position.copy(tip).addScaledVector(axis, -0.04);
      holder.updateMatrix();
      pipes.setMatrixAt(base + 2, holder.matrix);
      pipes.setColorAt(base + 2, collarColor);
    }
    pipes.computeBoundingSphere();

    this.drops = new THREE.BufferAttribute(
      new Float32Array(config.outlets.length * PULSES_PER_OUTLET * 2 * 3),
      3,
    ).setUsage(THREE.DynamicDrawUsage);
    const drops = new THREE.LineSegments(
      new THREE.BufferGeometry().setAttribute('position', this.drops),
      new THREE.LineBasicMaterial({
        color: 0xa0dad4,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
      }),
    );
    drops.frustumCulled = false;
    this.root.add(pipes, drops);
  }

  update(elapsed: number) {
    const pulse = elapsed / this.config.pulseIntervalSec;
    let vertex = 0;
    for (const [i, tip] of this.outletTips.entries()) {
      const phase = pulse + this.impacts[i]!.z;
      for (let drop = 0; drop < PULSES_PER_OUTLET; drop++) {
        const head = (phase + drop / PULSES_PER_OUTLET) % 1;
        const tail = Math.max(0, head - 0.22);
        // The main drop reaches the surface when the shader starts a new ring.
        this.drops.setXYZ(vertex++, tip.x, tip.y - this.config.dropHeight * tail * tail, tip.z);
        this.drops.setXYZ(vertex++, tip.x, tip.y - this.config.dropHeight * head * head, tip.z);
      }
    }
    this.drops.needsUpdate = true;
  }
}
