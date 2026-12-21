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
function replay({ source, hold, gap, cut }, dash) {
  const model = {
    scene: clone(models[source].scene),
    animations: models[source].animations,
  };
  const actor = new KaiActor(model);
  const room = new PrototypeRoom(config);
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
  for (let n = 1; n <= 18; n++) {
    const clip = step({ dash: dash && n === 1 });
    assert.equal(clip, dash && n <= 12 ? "Dash" : "Jump");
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

const prefixes = JSON.parse(
  readFileSync(url("../ST-22-155/results.json")),
).rows;
const rows = prefixes.map(({ source, hold, gap, cut }) => {
  const prefix = { source, hold, gap, cut };
  return {
    ...prefix,
    dash: replay(prefix, true),
    still: replay(prefix, false),
  };
});
const range = (values) => [Math.min(...values), Math.max(...values)];
const summary = [];
for (const source of Object.keys(sources)) {
  const group = rows.filter((r) => r.source === source);
  assert.equal(group.length, 150);
  for (let i = 1; i <= 6; i++) {
    const get = (key) => range(group.map((r) => r.dash[i][key]));
    const higher = (key) =>
      group.filter((r) => r.dash[i][key] - r.still[i][key] > 0.001).length;
    summary.push({
      source,
      step: 12 + i,
      mm: get("mm"),
      dv: get("dv"),
      jumpWeight: get("jumpWeight"),
      dashWeight: get("dashWeight"),
      higherMM: higher("mm"),
      higherDV: higher("dv"),
    });
  }
}
console.log(JSON.stringify({ summary, rows }));
