import assert from "node:assert/strict";
import test from "node:test";
import {
  AnimationClip,
  AnimationMixer,
  Object3D,
} from "../../../game/node_modules/three/build/three.module.js";
import { prepare, restore } from "./fade.mjs";

const dt = 1 / 60;
const duration = 0.085;

function setup() {
  const mixer = new AnimationMixer(new Object3D());
  const [run, idle, jump] = ["Run", "Idle", "Jump"].map((name) =>
    mixer.clipAction(new AnimationClip(name, 1, [])),
  );
  run.play().fadeOut(duration);
  idle.play().fadeIn(duration);
  mixer.update(dt);
  return { mixer, run, idle, jump };
}

function near(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-6, `${actual} != ${expected}`);
}

test("interrupted fades retain the effective ratio until Jump takes over", () => {
  const { mixer, run, idle, jump } = setup();
  const start = run.getEffectiveWeight();
  assert.equal(prepare(run, idle), true);
  idle.fadeOut(duration);
  jump.reset().fadeIn(duration).play();
  for (let i = 1; i <= 8; i++) {
    mixer.update(dt);
    const u = Math.min(1, (i * dt) / duration);
    near(run.getEffectiveWeight(), start * (1 - u));
    near(idle.getEffectiveWeight(), (1 - start) * (1 - u));
    near(jump.getEffectiveWeight(), u);
    near(jump.time, i * dt);
  }
});

test("normalize non-unit totals and leave Idle fade scheduling to KaiActor", () => {
  const { mixer, run, idle } = setup();
  run.setEffectiveWeight(0.75);
  idle.setEffectiveWeight(0.5);
  assert.equal(prepare(run, idle), true);
  assert.equal(run.time, dt);
  assert.equal(idle.time, dt);
  mixer.update(dt);
  near(run.getEffectiveWeight(), 0.6 * (1 - dt / duration));
  near(idle.getEffectiveWeight(), 0.4);
});

for (const state of ["stopped", "zero", "paused"]) {
  test(`${state} Run leaves the current Idle fade intact`, () => {
    const { mixer, run, idle } = setup();
    if (state === "stopped") run.stop();
    if (state === "zero") run.setEffectiveWeight(0);
    if (state === "paused") run.paused = true;
    const before = run.getEffectiveWeight();
    assert.equal(prepare(run, idle), false);
    assert.equal(run.getEffectiveWeight(), before);
    mixer.update(dt);
    near(idle.getEffectiveWeight(), (2 * dt) / duration);
  });
}

test("completed fade restores base weights for the next activation", () => {
  const { mixer, run, idle, jump } = setup();
  const base = [run.weight, idle.weight];
  prepare(run, idle);
  idle.fadeOut(duration);
  jump.reset().fadeIn(duration).play();
  assert.equal(restore(run, idle, base), false);
  for (let i = 0; i < 8; i++) mixer.update(dt);
  assert.equal(restore(run, idle, base), true);
  for (const action of [idle, run]) {
    action.reset().fadeIn(duration).play();
    for (let i = 0; i < 8; i++) mixer.update(dt);
    assert.equal(action.getEffectiveWeight(), 1);
  }
});
