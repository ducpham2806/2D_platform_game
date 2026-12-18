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
import { windows } from "./windows.mjs";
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
async function trace(source, hold, gap, a) {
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
  const positions = [previous.pos, last.pos];
  const runAction = actor.actions.get("Run"),
    idleAction = actor.actions.get("Idle");
  const trial = a !== null;
  let idleTime;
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
      actor.mixer.update(dt);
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
      idleTime = idleAction.time;
    }
    if (step === gap + 1) firstTarget = weights[target];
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
  assert(Math.abs(firstTarget - dt / 0.085) < 1e-5);
  if (gap === 6) assert.equal(outgoingRun, 0);
  // Ignore the first Jump change, which still uses the final Idle step.
  const jumpPositions = positions.slice(gap + 1);
  const laterPeakChange = Math.max(
    ...jumpPositions
      .slice(2)
      .map(
        (point, i) =>
          (Math.hypot(
            ...point.map(
              (x, j) => x - 2 * jumpPositions[i + 1][j] + jumpPositions[i][j],
            ),
          ) *
            1000) /
          dt,
      ),
  );
  assert(Number.isFinite(laterPeakChange));
  return {
    idleTime,
    laterPeakChange,
    outgoingRun,
    firstTarget,
    peakSumError,
    ...windows(positions, dt, gap),
  };
}

const ref = JSON.parse(readFileSync(url("../ST-22-141/results.json"))).rows;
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
for (let gap = 1; gap <= 6; gap++)
  for (let hold = 1; hold <= 5; hold++) {
    verifySequence(hold, gap);
    for (const source of Object.keys(sources)) {
      const live = await trace(source, hold, gap, null);
      const trials = [];
      const baseline = ref.find(
        (r) => r.source === source && r.hold === hold && r.target === "Jump",
      );
      for (const a of [0, 0.25]) {
        const m = await trace(source, hold, gap, a);
        if (gap === 1) {
          const original = baseline.trials.find((t) => t.a === a);
          for (const [now, old] of [
            [live, baseline.live],
            [m, original],
          ]) {
            for (const k of ["peakMm", "peakChange", "firstChange"])
              assert(Math.abs(now.release[k] - old[k]) < 0.001);
          }
        }
        const worse = (part) =>
          ["peakMm", "peakChange"].some(
            (k) => m[part][k] > live[part][k] + 0.001,
          );
        trials.push({
          a,
          ...m,
          jumpWorse: worse("jump"),
          wholeWorse: worse("whole"),
        });
      }
      rows.push({ gap, hold, source, live, trials });
    }
  }
assert.equal(rows.length, 60);
const summary = [0, 0.25].map((a, i) => {
  const failures = rows.filter(
    (r) => r.trials[i].jumpWorse || r.trials[i].wholeWorse,
  );
  return {
    a,
    failed: failures.length,
    byGap: Array.from({ length: 6 }, (_, j) => {
      const group = rows.filter((r) => r.gap === j + 1);
      return {
        gap: j + 1,
        jump: group.filter((r) => r.trials[i].jumpWorse).length,
        whole: group.filter((r) => r.trials[i].wholeWorse).length,
        either: failures.filter((r) => r.gap === j + 1).length,
      };
    }),
  };
});
console.log(JSON.stringify({ summary, rows }, null, 2));
if (
  process.argv.includes("--require-candidate") &&
  summary.every((s) => s.failed)
)
  process.exitCode = 1;
