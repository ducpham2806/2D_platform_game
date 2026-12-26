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

import { clone } from "../../../game/node_modules/three/examples/jsm/utils/SkeletonUtils.js";
import { prepare, restore } from "../ST-22-152/fade.mjs";
import { measure } from "../ST-22-140/velocity.mjs";
import { restoreEach } from "./restore.mjs";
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
const models = {};
for (const source of Object.keys(sources)) {
  const [path, hash] = sources[source];
  const b = readFileSync(url("../../../" + path));
  assert.equal(createHash("sha256").update(b).digest("hex"), hash);
  models[source] = await new GLTFLoader().parseAsync(
    Uint8Array.from(b).buffer,
    "",
  );
}
function trace(source, hold, gap, cut, next, mode) {
  const trial = mode !== "live",
    target = "Jump";
  const model = {
    scene: clone(models[source].scene),
    animations: models[source].animations,
  };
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
    if (i < 30 + hold - 2) continue;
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
  for (let step = 1; step <= gap + cut; step++) {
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
    cleanup();
    const now = snapshot();
    if (trial && jumping) {
      const w = now.weights;
      assert(Math.abs(Object.values(w).reduce((a, b) => a + b, 0) - 1) < 1e-6);
      const pre = samples[gap + 1].weights;
      assert(Math.abs(w.Run * pre.Idle - w.Idle * pre.Run) < 1e-6);
    }
    samples.push(now);
  }

  function cleanup() {
    if (!applied) return;
    if (mode === "fixed") restoreEach(run, idle, base, null);
    else if (!restored) restored = restore(run, idle, base);
  }
  const positions = samples.map((s) => s.pos);
  if (cut === 8 && trial) {
    const ref = controls.find(
      (r) => r.source === source && r.gap === gap && r.hold === hold,
    );
    assert.deepEqual(windows(positions, dt, gap).jump, ref.jump);
  }
  world.grounded = true;
  world.velocity.y = 0;
  const points = positions.slice(-2);
  const weights = [];
  for (const clip of [next, next === "Run" ? "Idle" : "Run"]) {
    world.velocity.z = clip === "Run" ? config.runSpeed : 0;
    assert.equal(world.clip, clip);
    if (applied && mode === "fixed") restoreEach(run, idle, base, clip);
    for (let i = 0; i < 8; i++) {
      actor.update(world, dt, false);
      cleanup();
      if (clip === next) points.push(point().toArray());
    }
    const w = snapshot().weights;
    weights.push(w[clip]);
    if (mode !== "legacy") {
      assert.equal(w[clip], 1);
      assert.equal(
        Object.values(w).reduce((a, b) => a + b, 0),
        1,
      );
    }
  }
  return { samples, weights, ...measure(points, dt) };
}

const controls = JSON.parse(
  readFileSync(url("../ST-22-152/results.json")),
).rows;
const rows = [];
for (const source of Object.keys(sources))
  for (let gap = 1; gap <= 6; gap++)
    for (let hold = 1; hold <= 5; hold++)
      for (const cut of [1, 2, 3, 4, 5, 8])
        for (const next of ["Idle", "Run"]) {
          const { samples: pre, ...live } = trace(
            source,
            hold,
            gap,
            cut,
            next,
            "live",
          );
          const { samples: old, ...legacy } = trace(
            source,
            hold,
            gap,
            cut,
            next,
            "legacy",
          );
          const { samples, ...fixed } = trace(
            source,
            hold,
            gap,
            cut,
            next,
            "fixed",
          );
          assert.deepEqual(samples, old);
          assert.deepEqual(samples.slice(0, gap + 2), pre.slice(0, gap + 2));
          if (gap === 6) assert.deepEqual(fixed, live);
          if (cut === 8) assert.deepEqual(fixed, legacy);
          const replayFailure = legacy.weights.some((w) => w !== 1);
          const worse =
            fixed.peakMm > live.peakMm + 0.001 ||
            fixed.peakChange > live.peakChange + 0.001;
          rows.push({
            source,
            hold,
            gap,
            cut,
            next,
            live,
            legacy,
            fixed,
            replayFailure,
            worse,
          });
        }
assert.equal(rows.length, 720);
const summary = [];
for (const source of Object.keys(sources))
  for (const next of ["Idle", "Run"])
    for (const early of [true, false]) {
      const group = rows.filter(
        (r) => r.source === source && r.next === next && r.cut < 8 === early,
      );
      summary.push({
        source,
        next,
        early,
        count: group.length,
        legacyFailures: group.filter((r) => r.replayFailure).length,
        fixedFailures: group.filter((r) => r.fixed.weights.some((w) => w !== 1))
          .length,
        worse: group.filter((r) => r.worse).length,
      });
    }
console.log(JSON.stringify({ summary, rows }));
