import { MathUtils, Quaternion, Vector3, type Object3D } from 'three';
import type { VerdantClimateAnimation } from '../core/thorna-arena-config';

const HINGE_AXIS = new Vector3(1, 0, 0);

export class VerdantClimate {
  private readonly rotors: { node: Object3D; restZ: number }[] = [];
  private readonly louvers: { node: Object3D; rest: Quaternion }[] = [];
  private readonly hingeTurn = new Quaternion();

  constructor(private readonly settings: VerdantClimateAnimation) {}

  bind(node: Object3D) {
    this.rotors.push({ node, restZ: node.rotation.z });
  }

  bindVent(model: Object3D) {
    for (const node of model.children) {
      if (node.name.startsWith('RoofLouver')) {
        this.louvers.push({ node, rest: node.quaternion.clone() });
      }
    }
  }

  update(elapsed: number) {
    const { fanRevolutionsPerSec, fanStartupSec } = this.settings;
    const rampTime = Math.min(elapsed, fanStartupSec);
    // Integrate the startup ramp so switching to full speed keeps the angle continuous.
    const turns = fanRevolutionsPerSec * (elapsed - rampTime * (1 - rampTime / fanStartupSec / 2));
    const angle = (turns % 1) * Math.PI * 2;
    for (const { node, restZ } of this.rotors) node.rotation.z = restZ + angle;

    const vent = this.settings.roofVent;
    if (vent && this.louvers.length) {
      const open = MathUtils.smoothstep(elapsed, 0, vent.openSec);
      this.hingeTurn.setFromAxisAngle(HINGE_AXIS, MathUtils.degToRad(vent.openDeg) * open);
      // The rest quaternion holds the hinge parallel to the slope in the GLB.
      for (const { node, rest } of this.louvers)
        node.quaternion.copy(rest).multiply(this.hingeTurn);
    }
  }

  get snapshot() {
    return this.rotors.map(({ node }) => node.rotation.z);
  }

  get roofVentAngles() {
    return this.louvers.map(({ node, rest }) => node.quaternion.angleTo(rest));
  }
}
