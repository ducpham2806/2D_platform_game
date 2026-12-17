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
import { advance } from "./blend.mjs";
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
async function trace(source, hold, proposal) {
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
  let weight = 0;
  function tick(run, paused = false) {
    world.velocity.z = run ? config.runSpeed : 0;
    assert.equal(world.clip, run ? "Run" : "Idle");
    if (!proposal) actor.update(world, dt, false, undefined, paused);
    else if (!paused) {
      // QA only. Drive the same Three mixer directly instead of scheduling fades.
      const next = advance(weight, run, dt);
      for (const [name, w, previous] of [
        ["Run", next, weight],
        ["Idle", 1 - next, 1 - weight],
      ]) {
        const action = actor.actions.get(name);
        if (w > 0 && previous === 0) action.reset().play();
        action.setEffectiveWeight(w);
        if (!w) action.stop();
      }
      weight = next;
      actor.mixer.update(dt);
    }
    const actions = actor.snapshot.actions;
    const read = (name) => actions.find((a) => a.clip === name);
    const w = read("Run").running ? read("Run").effectiveWeight : 0;
    const idle = read("Idle").running ? read("Idle").effectiveWeight : 0;
    assert(Math.abs(w + idle - 1) < 1e-5);
    return { w, pos: point(), time: actor.snapshot.mixerTime };
  }
  for (let i = 0; i < 30; i++) tick(false);
  let last;
  for (let i = 0; i < hold; i++) last = tick(true);
  assert.deepEqual(tick(true, true), last);
  const before = last.w;
  const steps = [];
  for (let i = 0; i < 8; i++) {
    const now = tick(false);
    steps.push({
      weight: now.w,
      delta: now.w - last.w,
      mm: 1000 * now.pos.distanceTo(last.pos),
    });
    last = now;
  }
  assert.equal(last.w, 0);
  assert(steps.every((s) => Number.isFinite(s.mm)));
  return {
    before,
    first: steps[0],
    peakMm: Math.max(...steps.map((s) => s.mm)),
  };
}
// Verify the one-tick reversal is reachable via the real room controls.
const room = new PrototypeRoom(config);
const inputTrace = [room.clip];
for (const z of [1, 0]) {
  room.step({ x: 0, z, jump: false, dash: false, shoot: false });
  inputTrace.push(room.clip);
}
assert.deepEqual(inputTrace, ["Idle", "Run", "Idle"]);
const rows = [];
for (const source of Object.keys(sources))
  for (const hold of [1, 2, 3, 4, 5, 36]) {
    const live = await trace(source, hold, false),
      trial = await trace(source, hold, true);
    assert(Math.abs(live.before - trial.before) < 1e-5);
    assert(trial.first.delta <= 0 && trial.first.delta >= -dt / 0.085 - 1e-6);
    if (hold === 36) assert(Math.abs(live.first.mm - trial.first.mm) < 0.001);
    rows.push({ source, hold, live, trial });
  }
console.log(JSON.stringify(rows, null, 2));
