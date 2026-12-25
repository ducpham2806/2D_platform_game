import assert from "node:assert/strict";
import {
  AnimationClip,
  QuaternionKeyframeTrack,
} from "../../../game/node_modules/three/build/three.module.js";

export function retime(clip, steps) {
  assert.ok(
    clip instanceof AnimationClip && clip.name === "Shoot",
    "Expected Shoot clip",
  );
  assert.ok(steps === 2 || steps === 4, "Expected 2 or 4 steps");
  const result = clip.clone();
  const target = Math.fround(steps / 60);
  for (const name of ["ArmR.quaternion", "ForearmR.quaternion"]) {
    const matches = result.tracks.filter((track) => track.name === name);
    assert.equal(matches.length, 1, "Expected exactly one " + name);
    const [track] = matches;
    assert.ok(track instanceof QuaternionKeyframeTrack, name);
    const { times } = track;
    assert.ok(times instanceof Float32Array, name);
    assert.equal(times[1], Math.fround(0.13), name);
    assert.ok(
      times[0] < target && (times.length === 2 || times[2] > times[1]),
      name,
    );
    times[1] = target;
  }
  return result;
}
