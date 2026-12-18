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
import { advance } from "../ST-22-139/blend.mjs";
import { measure } from "./velocity.mjs";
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
  let releaseWeight,
    elapsed = 0;
  function tick(run, paused = false) {
    world.velocity.z = run ? config.runSpeed : 0;
    assert.equal(world.clip, run ? "Run" : "Idle");
    // Intervene only on a partially blended return to Idle.
    if (releaseWeight === undefined)
      actor.update(world, dt, false, undefined, paused);
    else if (!paused) {
      elapsed += dt;
      const remaining = Math.max(0, 1 - elapsed / 0.085);
      const fraction = proposal.smooth
        ? remaining ** 2 * (3 - 2 * remaining)
        : remaining;
      const next = proposal.full
        ? releaseWeight * fraction
        : advance(releaseWeight, false, elapsed);
      actor.actions.get("Idle").setEffectiveWeight(1 - next);
      const running = actor.actions.get("Run").setEffectiveWeight(next);
      if (!next) running.stop();
      actor.mixer.update(dt);
    }
    const actions = actor.snapshot.actions;
    const read = (name) => actions.find((a) => a.clip === name);
    const w = read("Run").running ? read("Run").effectiveWeight : 0;
    const idle = read("Idle").running ? read("Idle").effectiveWeight : 0;
    assert(Math.abs(w + idle - 1) < 1e-5);
    return { w, pos: point(), time: actor.snapshot.mixerTime };
  }

  let previous, last;
  for (let i = 0; i < 30 + hold; i++) {
    previous = last;
    last = tick(i >= 30);
  }
  assert.deepEqual(tick(true, true), last);
  if (proposal && last.w > 0 && last.w < 1) {
    releaseWeight = last.w;
    if (proposal.reset) actor.actions.get("Idle").reset().play();
  }
  const positions = [previous.pos.toArray(), last.pos.toArray()];
  const before = last.w,
    weights = [];
  for (let i = 0; i < 8; i++) {
    const now = tick(false);
    if (i === 0) assert.deepEqual(tick(false, true), now);
    if (proposal) assert(now.w <= last.w);
    weights.push(now.w);
    positions.push(now.pos.toArray());
    last = now;
  }
  assert.equal(last.w, 0);
  return {
    before,
    firstWeight: weights[0],
    settled: weights.indexOf(0) + 1,
    ...measure(positions, dt),
  };
}

const controls = JSON.parse(readFileSync(url("../ST-22-139/results.json")));
const near = (a, b, eps = 0.001) =>
  assert(Math.abs(a - b) <= eps, JSON.stringify({ a, b, eps }));
const rows = [];
const variants = {
  keepRate: {},
  resetRate: { reset: true },
  keepFull: { full: true },
  resetFull: { reset: true, full: true },
  keepSmooth: { full: true, smooth: true },
};
for (const source of Object.keys(sources)) {
  for (const hold of [1, 2, 3, 4, 5, 36]) {
    const ref = controls.find((r) => r.source === source && r.hold === hold);
    const live = await trace(source, hold, null);
    const row = { source, hold, live };
    for (const [key, options] of Object.entries(variants)) {
      const m = await trace(source, hold, options);
      near(m.before, live.before, 1e-5);
      if (hold === 36)
        for (const field of ["firstChange", "peakChange", "peakMm"])
          near(m[field], live[field]);
      row[key] = m;
    }
    for (const [actual, expected] of [
      [live, ref.live],
      [row.keepRate, ref.trial],
    ]) {
      near(actual.peakMm, expected.peakMm);
      near(actual.firstWeight, expected.first.weight, 1e-6);
    }
    rows.push(row);
  }
}
const summary = {};
for (const key of Object.keys(variants)) {
  const early = rows.filter((r) => r.hold < 6);
  const worse = (field) =>
    early
      .filter((r) => r[key][field] > r.live[field] + 0.001)
      .map((r) => r.source + "-" + r.hold);
  const displacement = worse("peakMm"),
    velocity = worse("peakChange");
  summary[key] = {
    displacement,
    velocity,
    passes: !displacement.length && !velocity.length,
  };
}
console.log(JSON.stringify({ summary, rows }, null, 2));
if (
  process.argv.includes("--require-candidate") &&
  !Object.values(summary).some((s) => s.passes)
)
  process.exitCode = 1;
