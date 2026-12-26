import assert from "node:assert/strict";
import test from "node:test";
import {
  AnimationClip,
  QuaternionKeyframeTrack,
} from "../../../game/node_modules/three/build/three.module.js";
import { ready } from "./ready.mjs";

function pose(angle) {
  return [0, 0, Math.sin(angle / 2), Math.cos(angle / 2)];
}

function clips() {
  const times = Array.from({ length: 13 }, (_, i) => i / 60);
  const track = (bone, times, angles) =>
    new QuaternionKeyframeTrack(
      bone + ".quaternion",
      times,
      angles.flatMap(pose),
    );
  return [
    new AnimationClip(
      "Dash",
      -1,
      ["ArmR", "ForearmR", "ArmL"].map((bone) =>
        track(
          bone,
          times,
          times.map((t) => 2 * t),
        ),
      ),
    ),
    new AnimationClip("Shoot", -1, [
      track("ForearmR", [0, 0.13], [0, -1]),
      track("ArmR", [0, 0.13], [0, 2]),
    ]),
  ];
}

for (const strength of [0.5, 1]) {
  test(`blend each right arm key independently at strength ${strength}`, () => {
    const [dash, shoot] = clips();
    const result = ready(dash, shoot, strength);
    assert.notEqual(result, dash);
    assert.equal(result.duration, dash.duration);
    assert.equal(result.tracks.length, 3);
    assert.deepEqual(result.tracks[2], dash.tracks[2]);
    for (const [j, target] of [2, -1].entries()) {
      const track = result.tracks[j];
      const src = dash.tracks[j];
      assert.deepEqual(track.times, src.times);
      assert.deepEqual(track.values.slice(0, 28), src.values.slice(0, 28));
      for (let i = 7; i <= 12; i++) {
        const t = (i - 6) / 6;
        const angle = i / 30;
        const expected = pose(
          angle + (target - angle) * strength * t ** 2 * (3 - 2 * t),
        );
        expected.forEach((v, k) =>
          assert.ok(Math.abs(track.values[4 * i + k] - v) < 1e-6),
        );
      }
    }
    assert.deepEqual(
      [dash.tracks, shoot.tracks],
      clips().map((clip) => clip.tracks),
    );
  });
}

test("reject invalid strength, missing tracks and shifted key times", () => {
  assert.throws(() => ready(...clips(), 0.75));
  const [dash, shoot] = clips();
  dash.tracks[0].times[7] = 0.12;
  assert.throws(() => ready(dash, shoot, 1));
  shoot.tracks[1].times[1] = 0.14;
  assert.throws(() => ready(clips()[0], shoot, 1));
  dash.tracks.shift();
  assert.throws(() => ready(dash, clips()[1], 1));
});

test("read only the middle quaternion of a cubic Shoot key", () => {
  const [dash, shoot] = clips();
  const expected = ready(dash, shoot, 1);
  for (const track of shoot.tracks) {
    const values = new Float32Array(24).fill(7);
    values.set(track.values.slice(0, 4), 4);
    values.set(track.values.slice(4), 16);
    track.values = values;
    track.createInterpolant = () => {};
    track.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline = true;
  }
  assert.deepEqual(ready(dash, shoot, 1).tracks, expected.tracks);
});
