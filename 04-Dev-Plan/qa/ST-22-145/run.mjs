import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import ts from "../../../game/node_modules/typescript/lib/typescript.js";
import { GLTFLoader } from "../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js";

const url = (p) => new URL(p, import.meta.url);
const src = url("../../../game/src/");
const hook = registerHooks({
  resolve(spec, ctx, next) {
    if (
      ctx.parentURL?.startsWith(src.href) &&
      spec.startsWith(".") &&
      !spec.endsWith(".ts")
    )
      return next(spec + ".ts", ctx);
    return next(spec, ctx);
  },
  load(path, ctx, next) {
    if (!path.startsWith(src.href) || !path.endsWith(".ts"))
      return next(path, ctx);
    const { outputText } = ts.transpileModule(
      readFileSync(new URL(path), "utf8"),
      {
        compilerOptions: {
          target: ts.ScriptTarget.ES2022,
          module: ts.ModuleKind.ESNext,
        },
      },
    );
    return { shortCircuit: true, format: "module", source: outputText };
  },
});
import { createHash } from "node:crypto";
import { Vector3 } from "../../../game/node_modules/three/build/three.module.js";
import { release } from "../ST-22-141/weights.mjs";
import { frames } from "./frames.mjs";
import { transfer } from "../ST-22-144/transfer.mjs";
import { windows } from "../ST-22-142/windows.mjs";
const { KaiActor } = await import("../../../game/src/prototype3d/models.ts");
const { PrototypeRoom } =
  await import("../../../game/src/logic/prototype3d/room.ts");
const { parsePrototype3d } =
  await import("../../../game/src/core/prototype3d-config.ts");
hook.deregister();
const config = parsePrototype3d(
  JSON.parse(readFileSync(url("../../../game/public/data/prototype3d.json"))),
);
const dt = config.stepSec;
assert.equal(dt, 1 / 60);
const sources = {
  runtime: [
    "game/public/assets/prototype3d/kai.glb",
    "8696927f5364735513196b9fa1acff5de71bc731d720fb47ad895d5db768ec12",
  ],
};
async function trace(hold, gap, a, factor = 0, freeze = false) {
  const target = "Jump";
  const [path, hash] = sources.runtime;
  const b = readFileSync(url("../../../" + path));
  assert.equal(createHash("sha256").update(b).digest("hex"), hash);
  const model = await new GLTFLoader().parseAsync(
    Uint8Array.from(b).buffer,
    "",
  );
  const actor = new KaiActor(model),
    world = new PrototypeRoom(config);
  world.position.x = world.position.y = world.position.z = 0;
  world.facing.x = 0;
  world.facing.z = 1;
  actor.restartPose();
  const foot = model.scene.getObjectByName("Boot001");
  function point() {
    actor.root.updateMatrixWorld(true);

    // The live rig has no ankle bone. Track the centroid of the right boot.
    foot.skeleton.update();
    const v = new Vector3(),
      center = new Vector3();
    for (let i = 0; i < foot.geometry.attributes.position.count; i++)
      center.add(foot.getVertexPosition(i, v));
    return foot.localToWorld(
      center.divideScalar(foot.geometry.attributes.position.count),
    );
  }
  function snapshot() {
    const { actions, mixerTime } = actor.snapshot;
    const weights = Object.fromEntries(
      actions.map((action) => [
        action.clip,
        action.running ? action.effectiveWeight : 0,
      ]),
    );
    return { weights, mixerTime, pos: point().toArray() };
  }
  let previous, last;
  for (let i = 0; i < 30 + hold; i++) {
    world.velocity.z = i < 30 ? 0 : config.runSpeed;
    actor.update(world, dt, false);
    previous = last;
    last = snapshot();
  }
  const initial = last.weights.Run;
  assert(initial > 0 && initial < 1);
  const clock = [];
  const positions = [previous.pos, last.pos];
  const runAction = actor.actions.get("Run"),
    idleAction = actor.actions.get("Idle");
  const trial = a !== null;

  let peakSumError = 0,
    outgoingRun,
    firstTarget;
  for (let step = 1; step <= gap + 8; step++) {
    const clip = step <= gap ? "Idle" : target;
    world.velocity.z = 0;

    world.grounded = clip !== "Jump";
    world.velocity.y = world.grounded ? 0 : config.jumpSpeed;
    assert.equal(world.clip, clip);
    function update(paused) {
      if (!trial) return actor.update(world, dt, false, undefined, paused);
      if (paused) return;
      if (clip === "Idle") {
        const w = release(initial, step * dt, a);
        runAction.setEffectiveWeight(w);
        idleAction.setEffectiveWeight(1 - w);
        if (!w) runAction.stop();
      } else {
        const w = transfer(outgoingRun, (step - gap) * dt, factor);
        const action = actor.actions.get(clip);
        if (step === gap + 1) action.reset().play();
        action.setEffectiveWeight(w.target);
        runAction.setEffectiveWeight(w.run);
        idleAction.setEffectiveWeight(w.idle);
        if (!w.run) runAction.stop();
        if (!w.idle) idleAction.stop();
      }
      const jump = actor.actions.get(target);
      if (freeze && clip === target) jump.paused = true;
      actor.mixer.update(dt);
      if (freeze && clip === target) jump.paused = false;
    }
    update(false);
    const now = snapshot(),
      weights = now.weights;
    if (step === 1 || step === gap + 1) {
      update(true);
      assert.deepEqual(snapshot(), now);
    }
    if (step === gap) {
      outgoingRun = weights.Run;
    }
    if (step === gap + 1) firstTarget = weights[target];
    const sum = Object.values(weights).reduce((x, y) => x + y, 0);
    peakSumError = Math.max(peakSumError, Math.abs(sum - 1));
    if (trial) {
      assert(weights.Run <= last.weights.Run + 1e-8);
      assert(peakSumError < 1e-6);
      if (clip !== "Idle") assert(weights[target] >= last.weights[target]);
    }
    if (clip === target) {
      const time = actor.actions.get(target).time;
      assert(Math.abs(time - (freeze ? 0 : (step - gap) * dt)) < 1e-8);
      clock.push([
        weights.Run,
        weights.Idle,
        weights.Jump,
        idleAction.time,
        runAction.time,
      ]);
    }
    positions.push(now.pos);
    last = now;
  }
  assert.equal(last.weights[target], 1);
  assert.equal(last.weights.Run, 0);
  assert(Math.abs(firstTarget - dt / 0.085) < 1e-5);
  if (gap === 6) assert.equal(outgoingRun, 0);
  const steps = frames(positions.slice(gap), dt);
  const { jump } = windows(positions, dt, gap);
  assert.equal(Math.max(...steps.map((x) => x.mm)), jump.peakMm);
  assert.equal(Math.max(...steps.map((x) => x.change)), jump.peakChange);
  assert.equal(steps[0].change, jump.firstChange);
  return { steps, jump, clock, before: positions.slice(0, gap + 2) };
}

const ref = JSON.parse(readFileSync(url("../ST-22-142/results.json"))).rows;
function verifySequence(hold, gap) {
  const room = new PrototypeRoom(config);
  function step(z, jump, expected) {
    room.step({ x: 0, z, jump, dash: false, shoot: false });
    assert.equal(room.clip, expected);
  }
  for (let i = 0; i < 30; i++) step(0, false, "Idle");
  for (let i = 0; i < hold; i++) step(0.1, false, "Run");
  for (let i = 0; i < gap; i++) step(0, false, "Idle");
  for (let i = 0; i < 8; i++) step(0, i === 0, "Jump");
}
const rows = [];
const previous = JSON.parse(
  readFileSync(url("../ST-22-144/results.json")),
).rows;
for (let gap = 1; gap <= 6; gap++)
  for (let hold = 1; hold <= 5; hold++) {
    verifySequence(hold, gap);
    const matches = (r) =>
      r.gap === gap && r.hold === hold && r.source === "runtime";
    const live = await trace(hold, gap, null);
    assert.deepEqual(live.jump, ref.find(matches).live.jump);
    const baseline = previous.find((r) => matches(r) && r.a === 0);
    const traces = { live: live.steps };
    for (const b of [0, 1]) {
      const normal = await trace(hold, gap, 0, b);
      assert.deepEqual(normal.jump, baseline.results[b].jump);
      const frozen = await trace(hold, gap, 0, b, true);
      assert.deepEqual(normal.before, frozen.before);
      assert.deepEqual(normal.clock, frozen.clock);
      traces["b" + b] = normal.steps;
      traces["frozen" + b] = frozen.steps;
    }
    rows.push({ gap, hold, traces });
  }
console.log(JSON.stringify(rows));
