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
import { release, handoff } from "../ST-22-141/weights.mjs";
import { velocity, delta } from "./velocity.mjs";
import { shift } from "../ST-22-150/shift.mjs";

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
async function trace(hold, gap, ratio = null) {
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
    return {
      weights,
      mixerTime,
      pos: point().toArray(),
      times: Object.fromEntries(
        actions
          .filter((x) => ["Run", "Idle", "Jump"].includes(x.clip))
          .map((x) => [x.clip, x.time]),
      ),
    };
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
  const runAction = actor.actions.get("Run"),
    idleAction = actor.actions.get("Idle");
  const trial = ratio !== null;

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
        const w = release(initial, step * dt, 0);
        runAction.setEffectiveWeight(w);
        idleAction.setEffectiveWeight(1 - w);
        if (!w) runAction.stop();
      } else {
        const w = handoff(outgoingRun, (step - gap) * dt);
        const action = actor.actions.get(clip);
        if (step === gap + 1) action.reset().play();
        action.setEffectiveWeight(w.target);
        runAction.setEffectiveWeight(w.run);
        idleAction.setEffectiveWeight(w.idle);
        if (!w.run) runAction.stop();
        if (!w.idle) idleAction.stop();
      }
      const frame = step - gap;
      if (frame !== 1 && frame !== 2) return actor.mixer.update(dt);
      const start = runAction.time;
      shift(actor.mixer, dt, runAction, frame, ratio);
      assert.equal(runAction.timeScale, 1);
      if (runAction.getEffectiveWeight() > 0) {
        const expected = start + dt * (frame === 1 ? 1 - ratio : 1 + ratio);
        assert(Math.abs(runAction.time - expected) < 1e-10);
      }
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
    if (step > gap)
      assert(
        Math.abs(actor.actions.get(target).time - (step - gap) * dt) < 1e-8,
      );
    samples.push(now);
    last = now;
  }
  assert.equal(last.weights[target], 1);
  assert(Math.abs(firstTarget - dt / 0.085) < 1e-5);
  const { jump } = windows(
    samples.map((x) => x.pos),
    dt,
    gap,
  );
  const onset = samples.slice(gap, gap + 3);
  const v = velocity(
    onset.map((x) => x.pos),
    dt,
  );
  assert(Math.abs(v.change - jump.firstChange) < 1e-8);
  return { jump, onset, ...v };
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
const prev = JSON.parse(
  readFileSync(url("../ST-22-150/results.json")),
).rows.filter((r) => r.source === "runtime");
const rows = [];
for (let gap = 1; gap <= 6; gap++)
  for (let hold = 1; hold <= 5; hold++) {
    const match = (r) => r.gap === gap && r.hold === hold;
    const expected = ref.find((r) => match(r) && r.source === "runtime").live
      .jump;
    const limit = expected.peakChange + 0.001;
    const group = prev.filter(match);
    assert.deepEqual(
      group.map((r) => r.ratio),
      Array.from({ length: 9 }, (_, i) => i / 8),
    );
    if (!group.every((r) => r.jump.firstChange > limit)) continue;
    verifySequence(hold, gap);
    const live = await trace(hold, gap);
    assert.deepEqual(live.jump, expected);
    const trials = [];
    for (const { ratio, jump } of group) {
      const trial = await trace(hold, gap, ratio);
      assert.deepEqual(trial.jump, jump);
      if (trials.length) {
        assert.deepEqual(trial.onset.slice(0, 2), trials[0].onset.slice(0, 2));
        assert.deepEqual(trial.onset[2].weights, trials[0].onset[2].weights);
      }
      trials.push({
        ratio,
        ...trial,
        withLiveIncoming: delta(live.incoming, trial.outgoing),
        withLiveOutgoing: delta(trial.incoming, live.outgoing),
      });
    }
    rows.push({ hold, gap, limit, live, trials });
  }
assert.equal(rows.length, 13);
const summary = rows.map(({ hold, gap, limit, live, trials }) => ({
  hold,
  gap,
  incomingGap: delta(live.incoming, trials[0].incoming),
  outgoingGap: delta(live.outgoing, trials[0].outgoing),
  passWithLiveIncoming: trials.filter((t) => t.withLiveIncoming <= limit)
    .length,
  passWithLiveOutgoing: trials.filter((t) => t.withLiveOutgoing <= limit)
    .length,
}));
console.log(JSON.stringify({ summary, rows }, null, 2));
