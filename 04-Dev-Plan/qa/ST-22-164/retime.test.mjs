import assert from "node:assert/strict";
import test from "node:test";
import {
  AnimationClip,
  QuaternionKeyframeTrack,
} from "../../../game/node_modules/three/build/three.module.js";
import { retime } from "./retime.mjs";

function shoot() {
  return new AnimationClip(
    "Shoot",
    0.5,
    ["ForearmR", "ArmL", "ArmR"].map(
      (bone) =>
        new QuaternionKeyframeTrack(
          bone + ".quaternion",
          [0, 0.13, 0.32],
          [0, 0, 0, 1, 0, 0.6, 0, 0.8, 0, 0, 0, 1],
        ),
    ),
  );
}

for (const steps of [2, 4]) {
  test("retimes only the two right-arm keys to step " + steps, () => {
    const clip = shoot();
    const original = clip.clone();
    const result = retime(clip, steps);
    assert.notEqual(result, clip);
    assert.equal(result.name, clip.name);
    assert.equal(result.duration, clip.duration);
    assert.deepEqual(clip.tracks, original.tracks);
    const expected = shoot();
    expected.tracks[0].times[1] = steps / 60;
    expected.tracks[2].times[1] = steps / 60;
    assert.deepEqual(result.tracks, expected.tracks);
    result.tracks.forEach((track, i) => {
      assert.notEqual(track.times, clip.tracks[i].times);
      assert.notEqual(track.values, clip.tracks[i].values);
    });
  });
}

test("rejects unsupported steps and unexpected source clips", () => {
  assert.throws(() => retime(shoot(), 3), /steps/);
  const clip = shoot();
  clip.name = "Walk";
  assert.throws(() => retime(clip, 2), /Shoot/);
  const missing = shoot();
  missing.tracks.pop();
  assert.throws(() => retime(missing, 2), /ArmR/);
  const duplicate = shoot();
  duplicate.tracks.push(duplicate.tracks[0].clone());
  assert.throws(() => retime(duplicate, 4), /ForearmR/);
  const changed = shoot();
  changed.tracks[0].times[1] = 0.14;
  assert.throws(() => retime(changed, 4), /ForearmR/);
  assert.equal(changed.tracks[2].times[1], Math.fround(0.13));
});
