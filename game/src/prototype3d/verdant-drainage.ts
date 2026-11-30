import * as THREE from 'three';
import type { Position3 } from '../core/prototype3d-config';
import type { VerdantDrainageConfig } from '../core/thorna-arena-config';

const UP = new THREE.Vector3(0, 1, 0);
const PULSES_PER_OUTLET = 3;

export class VerdantDrainage {
  readonly root = new THREE.Group();
  readonly impacts: THREE.Vector3[];
  private readonly outletTips: readonly THREE.Vector3[];
  private readonly drops: THREE.BufferAttribute;
  private readonly streamSpread: number;
  private readonly streams: THREE.Mesh[] = [];

  constructor(
    private readonly config: VerdantDrainageConfig,
    routes: readonly (readonly Position3[])[] = [],
  ) {
    this.impacts = config.outlets.map(({ to }, i) => new THREE.Vector3(to.x, to.z, i * 0.37));
    this.outletTips = config.outlets.map(
      ({ to }) => new THREE.Vector3(to.x, to.y + config.dropHeight, to.z),
    );
    const radius = routes.length ? 0.105 : 0.061;
    this.streamSpread = routes.length ? 0.023 : 0;
    const sections = routes.flatMap((route) =>
      route.slice(1).map((to, i) => ({ from: route[i]!, to })),
    );
    for (const [i, { from }] of config.outlets.entries()) {
      sections.push({ from, to: this.outletTips[i]! });
    }

    const pipeGeometry = new THREE.CylinderGeometry(1, 1, 1, 8, 1, true);
    const pipes = new THREE.InstancedMesh(
      pipeGeometry,
      new THREE.MeshStandardMaterial({ roughness: 0.72, metalness: 0.27, side: THREE.DoubleSide }),
      sections.length * 3,
    );
    const tubeColor = new THREE.Color(0x57716c);
    const collarColor = new THREE.Color(0x8b9d91);
    const holder = new THREE.Object3D();
    const axis = new THREE.Vector3();
    for (const [i, { from, to }] of sections.entries()) {
      const tip = new THREE.Vector3(to.x, to.y, to.z);
      axis.copy(tip).sub(from);
      const length = axis.length();
      const collarLength = Math.min(length * 0.25, 0.085);
      holder.quaternion.setFromUnitVectors(UP, axis.divideScalar(length));
      holder.position.copy(tip).addScaledVector(axis, -length / 2);
      holder.scale.set(radius, length, radius);
      holder.updateMatrix();
      const base = i * 3;
      pipes.setMatrixAt(base, holder.matrix);
      pipes.setColorAt(base, tubeColor);
      holder.scale.set(radius * 1.42, collarLength, radius * 1.42);
      holder.position.copy(from).addScaledVector(axis, collarLength / 2);
      holder.updateMatrix();
      pipes.setMatrixAt(base + 1, holder.matrix);
      pipes.setColorAt(base + 1, collarColor);
      holder.position.copy(tip).addScaledVector(axis, -collarLength / 2);
      holder.updateMatrix();
      pipes.setMatrixAt(base + 2, holder.matrix);
      pipes.setColorAt(base + 2, collarColor);
    }
    pipes.computeBoundingSphere();

    if (routes.length) {
      const joins = new Map<string, Position3>();
      for (const route of routes) {
        for (const p of route.slice(1)) joins.set(`${p.x},${p.y},${p.z}`, p);
      }
      const joints = new THREE.InstancedMesh(
        new THREE.SphereGeometry(radius * 1.19, 8, 4),
        new THREE.MeshStandardMaterial({ color: tubeColor, roughness: 0.72, metalness: 0.27 }),
        joins.size,
      );
      const matrix = new THREE.Matrix4();
      let i = 0;
      for (const p of joins.values())
        joints.setMatrixAt(i++, matrix.makeTranslation(p.x, p.y, p.z));
      joints.computeBoundingSphere();
      this.root.add(joints);

      const stream = new THREE.CylinderGeometry(0.041, 0.026, config.dropHeight, 6, 1, true);
      const material = new THREE.MeshBasicMaterial({
        color: 0x80c3ba,
        transparent: true,
        opacity: 0.38,
        depthWrite: false,
      });
      for (const tip of this.outletTips) {
        const water = new THREE.Mesh(stream, material);
        water.position.set(tip.x, tip.y - config.dropHeight / 2, tip.z);
        this.streams.push(water);
        this.root.add(water);
      }
    }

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

  update(elapsed: number, levelOffset = 0) {
    const pulse = elapsed / this.config.pulseIntervalSec;
    const height = this.config.dropHeight - levelOffset;
    let vertex = 0;
    for (const [i, tip] of this.outletTips.entries()) {
      const phase = pulse + this.impacts[i]!.z;
      const stream = this.streams[i];
      if (stream) {
        stream.position.y = tip.y - height / 2;
        stream.scale.y = height / this.config.dropHeight;
      }
      for (let drop = 0; drop < PULSES_PER_OUTLET; drop++) {
        const head = (phase + drop / PULSES_PER_OUTLET) % 1;
        const tail = Math.max(0, head - 0.22);
        const x = tip.x + (drop === 0 ? 0 : drop === 1 ? this.streamSpread : -this.streamSpread);
        // The main drop reaches the surface when the shader starts a new ring.
        this.drops.setXYZ(vertex++, x, tip.y - height * tail * tail, tip.z);
        this.drops.setXYZ(vertex++, x, tip.y - height * head * head, tip.z);
      }
    }
    this.drops.needsUpdate = true;
  }
}
