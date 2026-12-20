import assert from "node:assert/strict";
import test from "node:test";
import {
  AnimationClip,
  AnimationMixer,
  Object3D,
} from "../../../game/node_modules/three/build/three.module.js";
import { shift } from "./shift.mjs";

const dt = 1 / 60;
for (let i = 0; i <= 8; i++) {
  const r = i / 8;
  test(`r=${r} restores Run phase by frame two and preserves fades`, () => {
    const mixer = new AnimationMixer(new Object3D());
    const [run, idle, jump] = ["Run", "Idle", "Jump"].map((name) =>
      mixer.clipAction(new AnimationClip(name, 1, [])).play(),
    );
    const speed = 0.75;
    run.timeScale = speed;
    run.time = 0.25;
    run.fadeOut(0.085);
    idle.fadeOut(0.085);
    jump.fadeIn(0.085);
    for (const frame of [1, 2, 3]) {
      if (frame <= 2) shift(mixer, dt, run, frame, r);
      else mixer.update(dt);
      assert.equal(run.timeScale, speed);
      const ticks = frame === 1 ? 1 - r : frame;
      assert.ok(Math.abs(run.time - (0.25 + speed * dt * ticks)) < 1e-12);
      assert.equal(mixer.time, frame * dt);
      assert.equal(idle.time, frame * dt);
      assert.equal(jump.time, frame * dt);
      assert.equal(run.getEffectiveWeight(), idle.getEffectiveWeight());
      assert.ok(
        Math.abs(run.getEffectiveWeight() - (1 - (frame * dt) / 0.085)) < 1e-6,
      );
    }
  });
}
test("restore original Run rate even when the mixer throws", () => {
  const run = { timeScale: 0.5 };
  const failure = new Error("update failed");
  const mixer = {
    update() {
      assert.equal(run.timeScale, 0.75);
      throw failure;
    },
  };
  assert.throws(
    () => shift(mixer, dt, run, 2, 0.5),
    (e) => e === failure,
  );
  assert.equal(run.timeScale, 0.5);
});
test("invalid frames and fractions do not advance the mixer", () => {
  const mixer = { update: () => assert.fail("unexpected tick") };
  for (const frame of [0, 1.5, 3])
    assert.throws(() => shift(mixer, dt, {}, frame, 0.5), RangeError);
  for (const r of [-1, 1.1, Infinity, NaN, "0.5", null])
    assert.throws(() => shift(mixer, dt, {}, 1, r), RangeError);
});
