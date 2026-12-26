import assert from "node:assert/strict";
import test from "node:test";
import {
  AnimationClip,
  AnimationMixer,
  Object3D,
} from "../../../game/node_modules/three/build/three.module.js";
import { tick } from "./hold.mjs";

const dt = 1 / 60;
for (const [mode, runHeld, idleHeld] of [
  ["none", false, false],
  ["run", true, false],
  ["idle", false, true],
  ["both", true, true],
]) {
  test(
    mode + " holds only selected clocks and resumes without catching up",
    () => {
      const mixer = new AnimationMixer(new Object3D());
      const [run, idle, jump] = ["Run", "Idle", "Jump"].map((name) =>
        mixer.clipAction(new AnimationClip(name, 1, [])).play(),
      );
      mixer.update(dt);
      run.fadeOut(0.085);
      idle.fadeOut(0.085);
      jump.reset().fadeIn(0.085).play();
      tick(mixer, dt, run, idle, mode);
      assert.equal(mixer.time, 2 * dt);
      assert.equal(jump.time, dt);
      for (const [action, held] of [
        [run, runHeld],
        [idle, idleHeld],
      ]) {
        assert.equal(action.paused, false);
        assert.equal(action.time, held ? dt : 2 * dt);
        assert.ok(
          Math.abs(action.getEffectiveWeight() - (1 - dt / 0.085)) < 1e-6,
        );
      }
      mixer.update(dt);
      assert.equal(run.time, runHeld ? 2 * dt : 3 * dt);
      assert.equal(idle.time, idleHeld ? 2 * dt : 3 * dt);
    },
  );
}

test("mixer failure restores pre-existing pause state and propagates", () => {
  const run = { paused: true },
    idle = { paused: false };
  const failure = new Error("update failed");
  const mixer = {
    update() {
      assert.equal(run.paused, true);
      assert.equal(idle.paused, true);
      throw failure;
    },
  };
  assert.throws(
    () => tick(mixer, dt, run, idle, "both"),
    (e) => e === failure,
  );
  assert.equal(run.paused, true);
  assert.equal(idle.paused, false);
});

test("unknown mode rejects before mixer update", () => {
  const mixer = { update: () => assert.fail("unexpected tick") };
  assert.throws(() => tick(mixer, dt, {}, {}, "other"), RangeError);
});
