import assert from "node:assert/strict";
import {
  MathUtils,
  Quaternion,
  QuaternionKeyframeTrack,
} from "../../../game/node_modules/three/build/three.module.js";

function rotation(clip, name) {
  const tracks = clip.tracks.filter((track) => track.name === name);
  assert.equal(tracks.length, 1, `${clip.name} requires one ${name}`);
  const [track] = tracks;
  assert.ok(track instanceof QuaternionKeyframeTrack);
  return track;
}

export function ready(dash, shoot, strength) {
  assert.ok([0.125, 0.25, 0.375].includes(strength), "Expected trial strength");
  assert.equal(dash.name, "Dash");
  assert.equal(shoot.name, "Shoot");
  const result = dash.clone();
  for (const name of ["ArmR.quaternion", "ForearmR.quaternion"]) {
    const arm = rotation(result, name);
    const aim = rotation(shoot, name);
    assert.equal(arm.getValueSize(), 4);
    // glTF CUBICSPLINE stores in-tangent, value, out-tangent at each key.
    const cubic =
      aim.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline;
    assert.equal(aim.getValueSize(), cubic ? 12 : 4);
    assert.equal(arm.times.length, 13);
    arm.times.forEach((time, i) => assert.equal(time, Math.fround(i / 60)));
    assert.equal(aim.times[1], Math.fround(0.13));
    const target = new Quaternion().fromArray(aim.values, cubic ? 16 : 4);
    const pose = new Quaternion();
    for (let i = 7; i <= 12; i++) {
      const weight = strength * MathUtils.smoothstep(i, 6, 12);
      pose
        .fromArray(arm.values, i * 4)
        .slerp(target, weight)
        .toArray(arm.values, i * 4);
    }
  }
  return result;
}
