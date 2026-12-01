import type { Object3D } from 'three';
import type { VerdantClimateAnimation } from '../core/thorna-arena-config';

export class VerdantClimate {
  private readonly rotors: { node: Object3D; restZ: number }[] = [];

  constructor(private readonly settings: VerdantClimateAnimation) {}

  bind(node: Object3D) {
    this.rotors.push({ node, restZ: node.rotation.z });
  }

  update(elapsed: number) {
    const { fanRevolutionsPerSec, fanStartupSec } = this.settings;
    const rampTime = Math.min(elapsed, fanStartupSec);
    // Integrate the startup ramp so switching to full speed keeps the angle continuous.
    const turns = fanRevolutionsPerSec * (elapsed - rampTime * (1 - rampTime / fanStartupSec / 2));
    const angle = (turns % 1) * Math.PI * 2;
    for (const { node, restZ } of this.rotors) node.rotation.z = restZ + angle;
  }

  get snapshot() {
    return this.rotors.map(({ node }) => node.rotation.z);
  }
}
