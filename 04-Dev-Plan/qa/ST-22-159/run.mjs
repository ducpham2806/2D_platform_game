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

import { clone } from "../../../game/node_modules/three/examples/jsm/utils/SkeletonUtils.js";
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

import { Vector3 } from "../../../game/node_modules/three/build/three.module.js";
function replay({ source, hold, gap, cut }, durationMs) {
  const model = {
    scene: clone(models[source].scene),
    animations: models[source].animations,
  };
  const actor = new KaiActor(model);
  const room = new PrototypeRoom(config);
  actor.restartPose();
  if (durationMs) installTrial(actor, durationMs);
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
  function step(input = {}) {
    room.step({ x: 0, z: 0, jump: false, dash: false, shoot: false, ...input });
    actor.update(room, dt, false);
    const clip = room.clip;
    assert.equal(actor.snapshot.currentClip, clip);
    assert(actor.actions.get(clip)?.getEffectiveWeight() > 0, clip);
    return clip;
  }
  for (let i = 0; i < 30; i++) assert.equal(step(), "Idle");
  for (let i = 0; i < hold; i++) assert.equal(step({ z: 0.1 }), "Run");
  for (let i = 0; i < gap; i++) assert.equal(step(), "Idle");
  for (let n = 0; n < cut; n++) assert.equal(step({ jump: n === 0 }), "Jump");
  const samples = [];
  let previous, motion;
  // Steps 10 and 11 establish incoming velocity for the last Dash sample.
  for (let n = 1; n <= 19; n++) {
    const clip = step({ dash: n === 1 });
    assert.equal(clip, n <= 12 ? "Dash" : "Jump");
    assert(!room.grounded && !room.falls);
    if (n < 10) continue;
    const p = actor.root.worldToLocal(point());
    const delta = previous && p.clone().sub(previous);
    if (n >= 12)
      samples.push({
        step: n,
        clip,
        mm: delta.length() * 1000,
        dv: (delta.distanceTo(motion) * 1000) / dt,
        jumpWeight: actor.actions.get("Jump").getEffectiveWeight(),
        dashWeight: actor.actions.get("Dash").isScheduled()
          ? actor.actions.get("Dash").getEffectiveWeight()
          : 0,
      });
    previous = p;
    motion = delta;
  }
  return samples;
}

// Only intercept this clone after the production actor schedules Dash -> Jump.
// Keep the real action clocks, skeleton and mixer evaluation order.
function installTrial(actor, durationMs) {
  const mixer = actor.mixer;
  const update = mixer.update.bind(mixer);
  const jump = actor.actions.get("Jump"),
    dash = actor.actions.get("Dash");
  let last,
    elapsed = 0;
  mixer.update = (delta) => {
    const clip = actor.snapshot.currentClip;
    if (last === "Dash" && clip === "Jump") elapsed = delta;
    else if (elapsed > 0) elapsed += delta;
    last = clip;
    if (!elapsed) return update(delta);
    assert.equal(clip, "Jump");
    const t = Math.min(1, (elapsed * 1000) / durationMs);
    const w = t * t * (3 - 2 * t);
    jump.setEffectiveWeight(w);
    dash.setEffectiveWeight(1 - w);
    const result = update(delta);
    if (w === 1) {
      dash.stop().setEffectiveWeight(1);
      mixer.update = update;
    }
    return result;
  };
}

const prior = JSON.parse(readFileSync(url("../ST-22-158/results.json"))).rows;
const rows = prior.map(({ source, hold, gap, cut, dash }) => {
  const prefix = { source, hold, gap, cut };
  const live = replay(prefix, 0);
  assert.deepEqual(live.slice(0, 7), dash);
  const smooth85 = replay(prefix, 85),
    smooth100 = replay(prefix, 100);
  for (const samples of [smooth85, smooth100]) {
    assert.equal(samples.find((s) => s.jumpWeight === 1).step, 18);
    assert.deepEqual(samples[0], live[0]);
    assert(Math.abs(samples.at(-1).mm - live.at(-1).mm) < 0.001);
  }
  return { ...prefix, live, smooth85, smooth100 };
});
const summary = [];
for (const source of Object.keys(sources)) {
  const group = rows.filter((r) => r.source === source);
  assert.equal(group.length, 150);
  for (const curve of ["live", "smooth85", "smooth100"]) {
    const peak = (samples, key) =>
      Math.max(...samples.slice(1, 7).map((s) => s[key]));
    const max = (key) => Math.max(...group.map((r) => peak(r[curve], key)));
    const improved = (key) =>
      group.filter((r) => peak(r[curve], key) < peak(r.live, key) - 0.001)
        .length;
    summary.push({
      source,
      curve,
      mm: max("mm"),
      dv: max("dv"),
      lowerMM: improved("mm"),
      lowerDV: improved("dv"),
      dv19: Math.max(...group.map((r) => r[curve].at(-1).dv)),
    });
  }
}
console.log(JSON.stringify({ summary, rows }));
