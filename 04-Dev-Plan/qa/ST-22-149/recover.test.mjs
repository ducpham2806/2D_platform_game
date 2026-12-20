import assert from "node:assert/strict";
import test from "node:test";
import {
  AnimationClip,
  AnimationMixer,
  Object3D,
} from "../../../game/node_modules/three/build/three.module.js";
import { tick } from "../ST-22-148/hold.mjs";
import { recover } from "./recover.mjs";

const dt = 1 / 60;
for (const [mode, ticksAtSecond] of [
  ["second", 2],
  ["third", 1],
  ["split", 1.5],
]) {
  test(mode + " restores Run phase by frame three and preserves fades", () => {
    const mixer = new AnimationMixer(new Object3D());
    const [run, idle, jump] = ["Run", "Idle", "Jump"].map((name) =>
      mixer.clipAction(new AnimationClip(name, 1, [])).play(),
    );
    const speed = 0.75;
    run.timeScale = speed;
    run.fadeOut(0.085);
    idle.fadeOut(0.085);
    jump.fadeIn(0.085);
    tick(mixer, dt, run, idle, "run");
    assert.equal(run.time, 0);
    for (const frame of [2, 3]) {
      recover(mixer, dt, run, frame, mode);
      assert.equal(run.timeScale, speed);
      const ticks = frame === 2 ? ticksAtSecond : 3;
      assert.ok(Math.abs(run.time - speed * dt * ticks) < 1e-12);
      assert.equal(mixer.time, frame * dt);
      assert.equal(idle.time, frame * dt);
      assert.equal(jump.time, frame * dt);
      assert.equal(run.getEffectiveWeight(), idle.getEffectiveWeight());
      assert.ok(
        Math.abs(run.getEffectiveWeight() - (1 - (frame * dt) / 0.085)) < 1e-6,
      );
    }
    mixer.update(dt);
    assert.ok(Math.abs(run.time - 4 * speed * dt) < 1e-12);
  });
}
test("restore original Run rate even when the mixer throws", () => {
  const run = { timeScale: 0.5 };
  const failure = new Error("update failed");
  const mixer = {
    update() {
      assert.equal(run.timeScale, 1);
      throw failure;
    },
  };
  assert.throws(
    () => recover(mixer, dt, run, 3, "third"),
    (e) => e === failure,
  );
  assert.equal(run.timeScale, 0.5);
});
test("invalid frames and modes do not advance the mixer", () => {
  const mixer = { update: () => assert.fail("unexpected tick") };
  for (const frame of [1, 2.5, 4])
    assert.throws(() => recover(mixer, dt, {}, frame, "split"), RangeError);
  assert.throws(() => recover(mixer, dt, {}, 2, "other"), RangeError);
});
