import assert from "node:assert/strict";
import test from "node:test";
import {
  AnimationClip,
  AnimationMixer,
  Object3D,
} from "../../../game/node_modules/three/build/three.module.js";
import { prepare } from "../ST-22-152/fade.mjs";
import { restoreEach } from "./restore.mjs";

const dt = 1 / 60;
const fade = 0.085;

function setup() {
  const mixer = new AnimationMixer(new Object3D());
  const [run, idle, jump] = ["Run", "Idle", "Jump"].map((name) =>
    mixer.clipAction(new AnimationClip(name, 1, [])),
  );
  run.setEffectiveWeight(0.9).play().fadeOut(fade);
  idle.setEffectiveWeight(0.7).play().fadeIn(fade);
  mixer.update(dt);
  const base = [run.weight, idle.weight];
  assert(prepare(run, idle));
  idle.fadeOut(fade);
  jump.reset().fadeIn(fade).play();
  return { mixer, run, idle, jump, base };
}

for (const next of ["Idle", "Run"]) {
  test(`reactivating ${next} preserves the other fade at Jump steps 1–5`, () => {
    for (let cut = 1; cut <= 5; cut++) {
      const { mixer, run, idle, jump, base } = setup();
      const [incoming, other] = next === "Run" ? [run, idle] : [idle, run];
      const index = next === "Run" ? 0 : 1;
      const otherWeight = other.weight;
      const advance = () => {
        mixer.update(dt);
        restoreEach(run, idle, base, null);
      };
      for (let i = 0; i < cut; i++) advance();
      assert(incoming.enabled && other.enabled);
      assert.notEqual(incoming.weight, base[index]);
      const previous = other.getEffectiveWeight();
      restoreEach(run, idle, base, next);
      assert.equal(other.weight, otherWeight);
      assert.equal(incoming.weight, base[index]);
      jump.fadeOut(fade);
      incoming.reset().fadeIn(fade).play();
      advance();
      assert(other.getEffectiveWeight() < previous);
      for (let i = 1; i < 8; i++) advance();
      assert.equal(incoming.getEffectiveWeight(), base[index]);
      assert.equal(other.enabled, false);
      assert.equal(other.getEffectiveWeight(), 0);
      assert.equal(other.weight, base[1 - index]);
      other.reset().fadeIn(fade).play();
      for (let i = 0; i < 8; i++) advance();
      assert.equal(other.getEffectiveWeight(), base[1 - index]);
    }
  });
}

test("uninterrupted Jump restores both base weights when fades finish", () => {
  const { mixer, run, idle, base } = setup();
  const prepared = [run.weight, idle.weight];
  for (let i = 1; i <= 8; i++) {
    mixer.update(dt);
    restoreEach(run, idle, base, null);
    assert.deepEqual([run.weight, idle.weight], i <= 5 ? prepared : base);
  }
  assert(!run.enabled && !idle.enabled);
});
