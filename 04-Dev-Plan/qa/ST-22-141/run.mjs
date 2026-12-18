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
import { release, handoff } from "./weights.mjs";
import { measure } from "../ST-22-140/velocity.mjs";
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
  draft: [
    "05-Assets/prototype-3d/review/kai-unit-k/pose-thigh-study/Unit-K-Pose-Thigh-draft.glb",
    "aa68df68e2269f8790767116ae1cfdee1645e548798c3c5a4f64633fa5bd572d",
  ],
};
async function trace(source, hold, target, a) {
  const [path, hash] = sources[source];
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
  const foot = model.scene.getObjectByName(
    source === "draft" ? "FootR" : "Boot001",
  );
  function point() {
    actor.root.updateMatrixWorld(true);
    if (source === "draft") return foot.getWorldPosition(new Vector3());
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
  const positions = [previous.pos, last.pos];
  const runAction = actor.actions.get("Run"),
    idleAction = actor.actions.get("Idle");
  const trial = a !== null;
  let peakSumError = 0,
    firstWeight,
    firstTarget;
  for (let step = 1; step <= 8; step++) {
    const clip = step === 1 ? "Idle" : target;
    world.velocity.z = 0;
    world.dashLeft = clip === "Dash" ? config.dashSec : 0;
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
        const w = handoff(firstWeight, (step - 1) * dt);
        const action = actor.actions.get(clip);
        if (step === 2) action.reset().play();
        action.setEffectiveWeight(w.target);
        runAction.setEffectiveWeight(w.run);
        idleAction.setEffectiveWeight(w.idle);
        if (!w.run) runAction.stop();
        if (!w.idle) idleAction.stop();
      }
      actor.mixer.update(dt);
    }
    update(false);
    const now = snapshot(),
      weights = now.weights;
    if (step <= 2) {
      update(true);
      assert.deepEqual(snapshot(), now);
    }
    if (step === 1) firstWeight = weights.Run;
    if (step === 2) firstTarget = weights[target];
    const sum = Object.values(weights).reduce((x, y) => x + y, 0);
    peakSumError = Math.max(peakSumError, Math.abs(sum - 1));
    if (trial) {
      assert(weights.Run <= last.weights.Run + 1e-8);
      assert(peakSumError < 1e-6);
      if (clip !== "Idle") assert(weights[target] >= last.weights[target]);
    }
    positions.push(now.pos);
    last = now;
  }
  assert.equal(last.weights[target], 1);
  assert.equal(last.weights.Run, 0);
  return { firstWeight, firstTarget, peakSumError, ...measure(positions, dt) };
}
const ref = JSON.parse(readFileSync(url("../ST-22-140/results.json"))).rows;
const levels = [0, 0.25, 0.5, 0.75, 1];
// Validate clip reachability separately from the fixed-root pose measurements.
// A small analog input exceeds the Run threshold but brakes in one tick.
function verifySequence(hold, target) {
  const room = new PrototypeRoom(config);
  const step = (z, jump = false, dash = false) =>
    room.step({ x: 0, z, jump, dash, shoot: false });
  for (let i = 0; i < 30; i++) step(0);
  assert.equal(room.clip, "Idle");
  for (let i = 0; i < hold; i++) {
    step(0.1);
    assert.equal(room.clip, "Run");
  }
  step(0);
  assert.equal(room.clip, "Idle");
  for (let i = 0; i < 7; i++) {
    step(0, i === 0 && target === "Jump", i === 0 && target === "Dash");
    assert.equal(room.clip, target);
  }
}
const rows = [];
for (const source of Object.keys(sources))
  for (const hold of [1, 2, 3, 4, 5]) {
    const control = ref.find((r) => r.source === source && r.hold === hold);
    for (const target of ["Idle", "Jump", "Dash"]) {
      verifySequence(hold, target);
      const live = await trace(source, hold, target, null);
      const trials = [];
      for (const a of levels) {
        const m = await trace(source, hold, target, a);
        if (target === "Idle" && a === 0) {
          for (const key of ["peakChange", "firstChange", "peakMm"]) {
            assert(Math.abs(live[key] - control.live[key]) < 0.001);
            assert(Math.abs(m[key] - control.keepFull[key]) < 0.001);
          }
        }
        trials.push({ a, ...m });
      }
      rows.push({ source, hold, target, live, trials });
    }
  }
const summary = levels.map((a, i) => {
  const failures = rows.filter((r) =>
    ["peakChange", "peakMm"].some((k) => r.trials[i][k] > r.live[k] + 0.001),
  );
  return {
    a,
    failures: failures.map(({ source, hold, target }) => [
      source,
      hold,
      target,
    ]),
  };
});
console.log(JSON.stringify({ summary, rows }, null, 2));
if (
  process.argv.includes("--require-candidate") &&
  summary.every((r) => r.failures.length)
)
  process.exitCode = 1;
