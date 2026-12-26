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

import { compare } from "../ST-22-143/compare.mjs";
import { prepare, restore } from "./fade.mjs";
import { frames } from "../ST-22-145/frames.mjs";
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
  draft: [
    "05-Assets/prototype-3d/review/kai-unit-k/pose-thigh-study/Unit-K-Pose-Thigh-draft.glb",
    "aa68df68e2269f8790767116ae1cfdee1645e548798c3c5a4f64633fa5bd572d",
  ],
};
async function trace(source, hold, gap, trial, cleanup = true) {
  const target = "Jump";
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
  const samples = [previous, last];
  const run = actor.actions.get("Run"),
    idle = actor.actions.get("Idle");
  const base = [run.weight, idle.weight];
  let applied = false,
    restored = false;
  for (let step = 1; step <= gap + 8; step++) {
    const jumping = step > gap;
    world.velocity.z = 0;
    world.grounded = !jumping;
    world.velocity.y = jumping ? config.jumpSpeed : 0;
    assert.equal(world.clip, jumping ? target : "Idle");
    if (trial && step === gap + 1) {
      applied = prepare(run, idle);
      assert.equal(applied, gap < 6);
    }
    actor.update(world, dt, false);
    if (cleanup && applied && !restored) restored = restore(run, idle, base);
    const now = snapshot();
    if (trial && jumping) {
      const w = now.weights;
      assert(Math.abs(Object.values(w).reduce((a, b) => a + b, 0) - 1) < 1e-6);
      const pre = samples[gap + 1].weights;
      assert(Math.abs(w.Run * pre.Idle - w.Idle * pre.Run) < 1e-6);
    }
    samples.push(now);
  }
  assert.equal(samples.at(-1).weights.Jump, 1);
  if (cleanup) assert.equal(restored, applied);
  const positions = samples.map((s) => s.pos);
  const { jump, whole } = windows(positions, dt, gap);
  const steps = frames(positions.slice(gap), dt);
  // Probe the next Idle after the measured window, without resetting the actor.
  world.grounded = true;
  world.velocity.y = 0;
  assert.equal(world.clip, "Idle");
  for (let i = 0; i < 8; i++) actor.update(world, dt, false);
  const replayIdle = snapshot().weights.Idle;
  world.velocity.z = config.runSpeed;
  for (let i = 0; i < 8; i++) actor.update(world, dt, false);
  const replayRun = snapshot().weights.Run;
  return { samples, jump, whole, steps, replayIdle, replayRun, applied };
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
const focus = JSON.parse(readFileSync(url("../ST-22-151/results.json"))).rows;
for (let gap = 1; gap <= 6; gap++)
  for (let hold = 1; hold <= 5; hold++) {
    verifySequence(hold, gap);
    for (const source of Object.keys(sources)) {
      const match = (r) => r.gap === gap && r.hold === hold;
      const expected = ref.find((r) => match(r) && r.source === source).live;
      const live = await trace(source, hold, gap, false);
      assert.deepEqual(live.jump, expected.jump);
      assert.deepEqual(live.whole, expected.whole);
      assert.equal(live.replayIdle, 1);
      assert.equal(live.replayRun, 1);
      const raw = await trace(source, hold, gap, true, false);
      const { samples, steps, ...m } = await trace(source, hold, gap, true);
      assert.deepEqual(
        samples.slice(0, gap + 2),
        live.samples.slice(0, gap + 2),
      );
      assert.deepEqual(raw.samples, samples);
      assert.equal(m.replayIdle, 1);
      assert.equal(m.replayRun, 1);
      if (!m.applied) assert.deepEqual(samples, live.samples);
      const weights = samples.slice(gap + 2).map((s, i) => {
        assert.equal(s.weights.Jump, live.samples[gap + 2 + i].weights.Jump);
        return [s.weights.Run, s.weights.Idle, s.weights.Jump];
      });
      const { failed, jumpWorse, wholeWorse } = compare(live, live, m);
      rows.push({
        source,
        hold,
        gap,
        ...m,
        rawIdle: raw.replayIdle,
        rawRun: raw.replayRun,
        rawFailed: raw.replayIdle !== 1 || raw.replayRun !== 1,
        weights,
        failed,
        jumpWorse,
        wholeWorse,
        focus: source === "runtime" && focus.some(match),
        firstWorse: m.jump.firstChange > live.jump.peakChange + 0.001,
        replayFailed: m.replayRun !== 1 || m.replayIdle !== 1,
      });
    }
  }
const summary = Object.keys(sources).map((source) => {
  const group = rows.filter((r) => r.source === source);
  assert.equal(group.length, 30);
  const count = (k) => group.filter((r) => r[k]).length;
  return {
    source,
    rawFailed: count("rawFailed"),
    applied: count("applied"),
    failed: count("failed"),
    firstWorse: count("firstWorse"),
    replayFailed: count("replayFailed"),
    focus: count("focus"),
    focusFirst: group.filter((r) => r.focus && r.firstWorse).length,
    focusFailed: group.filter((r) => r.focus && r.failed).length,
  };
});
console.log(JSON.stringify({ summary, rows }, null, 2));
