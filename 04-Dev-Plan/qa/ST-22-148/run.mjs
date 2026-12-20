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
import { compare } from "../ST-22-143/compare.mjs";
import { tick } from "./hold.mjs";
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
async function trace(source, hold, gap, a, mode = "none") {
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
  const schedule = [];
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
        const w = handoff(outgoingRun, (step - gap) * dt);
        const action = actor.actions.get(clip);
        if (step === gap + 1) action.reset().play();
        action.setEffectiveWeight(w.target);
        runAction.setEffectiveWeight(w.run);
        idleAction.setEffectiveWeight(w.idle);
        if (!w.run) runAction.stop();
        if (!w.idle) idleAction.stop();
      }
      if (step !== gap + 1) return actor.mixer.update(dt);
      const before = [runAction.time, idleAction.time];
      tick(actor.mixer, dt, runAction, idleAction, mode);
      for (const [i, action] of [runAction, idleAction].entries()) {
        if (action.getEffectiveWeight() === 0) continue;
        const held = mode === "both" || mode === ["run", "idle"][i];
        assert.equal(action.time === before[i], held);
        assert.equal(action.paused, false);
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
    schedule.push(weights);
    positions.push(now.pos);
    last = now;
  }
  assert.equal(last.weights[target], 1);
  assert.equal(last.weights.Run, 0);
  const u = dt / 0.085;
  assert(Math.abs(firstTarget - u) < 1e-5);
  const steps = frames(positions.slice(gap), dt);
  const { jump, whole } = windows(positions, dt, gap);
  function peak(key, value) {
    assert.equal(Math.max(...steps.map((x) => x[key])), value);
    return steps.find((x) => x[key] === value).frame;
  }
  return {
    jump,
    whole,
    firstTarget,
    mmFrame: peak("mm", jump.peakMm),
    changeFrame: peak("change", jump.peakChange),
    firstMm: steps[0].mm,
    steps,
    schedule,
    before: positions.slice(0, gap + 2),
  };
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
const previous = JSON.parse(readFileSync(url("../ST-22-145/results.json")));
const controls = JSON.parse(
  readFileSync(url("../ST-22-147/results.json")),
).rows.filter((r) => r.c === 0);
assert.equal(controls.length, 60);
const modes = ["none", "run", "idle", "both"];
for (let gap = 1; gap <= 6; gap++)
  for (let hold = 1; hold <= 5; hold++) {
    verifySequence(hold, gap);
    for (const source of Object.keys(sources)) {
      const match = (r) => r.gap === gap && r.hold === hold;
      const baseline = ref.find((r) => match(r) && r.source === source);
      const live = await trace(source, hold, gap, null);
      const keep = baseline.trials.find((t) => t.a === 0);
      assert.deepEqual(live.jump, baseline.live.jump);
      assert.deepEqual(live.whole, baseline.live.whole);
      if (source === "runtime")
        assert.deepEqual(live.steps, previous.find(match).traces.live);
      let control;
      const firstFlags = (m) => ({
        distance: m.firstMm > live.jump.peakMm + 0.001,
        change: m.jump.firstChange > live.jump.peakChange + 0.001,
      });
      for (const mode of modes) {
        const { steps, schedule, before, ...m } = await trace(
          source,
          hold,
          gap,
          0,
          mode,
        );
        const status = compare(live, keep, m);
        if (mode === "none") {
          control = { schedule, before, steps, ...firstFlags(m) };
          assert.deepEqual(
            {
              source,
              gap,
              hold,
              c: 0,
              ...m,
              ...status,
              late: steps.slice(4, 6),
            },
            controls.find((r) => match(r) && r.source === source),
          );
          if (source === "runtime")
            assert.deepEqual(steps, previous.find(match).traces.b0);
        }
        assert.deepEqual(schedule, control.schedule);
        assert.deepEqual(before, control.before);
        if (gap === 6 && mode === "run") assert.deepEqual(steps, control.steps);
        rows.push({
          source,
          hold,
          gap,
          mode,
          ...m,
          ...status,
          ...firstFlags(m),
          changeOnlyControl: control.change && !control.distance,
          deltaChange: m.jump.firstChange - control.steps[0].change,
        });
      }
    }
  }
const summary = [];
for (const source of Object.keys(sources))
  for (const mode of modes) {
    const group = rows.filter((r) => r.source === source && r.mode === mode);
    assert.equal(group.length, 30);
    const focus = group.filter((r) => r.changeOnlyControl);
    assert.equal(focus.length, source === "runtime" ? 15 : 0);
    const count = (k) => group.filter((r) => r[k]).length;
    const first = (r) => r.change || r.distance;
    summary.push({
      source,
      mode,
      failed: count("failed"),
      added: count("added"),
      resolved: count("resolved"),
      firstFailed: group.filter(first).length,
      focusFirstPass: focus.filter((r) => !first(r)).length,
      focusPass: focus.filter((r) => !r.failed).length,
      focusLower: focus.filter((r) => r.deltaChange < -0.001).length,
      minDelta: Math.min(...group.map((r) => r.deltaChange)),
      maxDelta: Math.max(...group.map((r) => r.deltaChange)),
    });
  }
console.log(JSON.stringify({ summary, rows }, null, 2));
