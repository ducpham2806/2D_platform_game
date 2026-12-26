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
import { peaks } from "./metrics.mjs";
const prior = JSON.parse(readFileSync(url("../ST-22-154/results.json"))).rows;
const commands = { still: {}, shoot: { shoot: true }, dash: { dash: true } };
function replay({ source, hold, gap, cut, kind, after, weight }) {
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
  const points = [];
  function sample() {
    points.push(actor.root.worldToLocal(point()));
  }
  // For cut=1 the previous velocity starts at the last Idle sample.
  if (cut === 1) sample();
  for (let i = 0; i < cut; i++) {
    assert.equal(step({ jump: i === 0 }), "Jump");
    if (i >= cut - 2) sample();
  }
  for (let i = 0; i < 8; i++) {
    const clip = step(i === 0 ? commands[kind] : {});
    if (i === 0) {
      assert.equal(clip, after);
      assert.equal(actor.actions.get(clip).getEffectiveWeight(), weight);
    }
    assert(!room.grounded && !room.falls);
    sample();
  }
  return peaks(points, dt);
}
const groups = new Map();
for (const r of prior) {
  if (!Object.hasOwn(commands, r.kind)) continue;
  const { source, hold, gap, cut } = r;
  const key = [source, hold, gap, cut].join("/");
  if (!groups.has(key)) groups.set(key, { source, hold, gap, cut });
  const row = groups.get(key);
  assert(!row[r.kind]);
  row[r.kind] = replay(r);
}
const rows = [...groups.values()];
assert.equal(rows.length, 300);
const summary = [];
for (const source of Object.keys(sources)) {
  const matches = rows.filter((r) => r.source === source);
  assert.equal(matches.length, 150);
  for (const kind of ["shoot", "dash"]) {
    for (const metric of ["mm", "dv"]) {
      const deltas = matches.map((r) => r[kind][metric] - r.still[metric]);
      summary.push({
        source,
        kind,
        metric,
        larger: deltas.filter((n) => n > 0.001).length,
        smaller: deltas.filter((n) => n < -0.001).length,
        min: Math.min(...deltas),
        max: Math.max(...deltas),
      });
    }
  }
}
console.log(JSON.stringify({ summary, rows }));
