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

const prior = JSON.parse(readFileSync(url("../ST-22-153/results.json"))).rows;
const inputs = {
  still: {},
  move: { x: 1 },
  shoot: { shoot: true },
  dash: { dash: true },
  both: { dash: true, shoot: true },
};
function trace(source, hold, gap, cut, kind) {
  const actor = new KaiActor({
    scene: clone(models[source].scene),
    animations: models[source].animations,
  });
  const room = new PrototypeRoom(config);
  actor.restartPose();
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
  for (let i = 0; i < cut; i++) assert.equal(step({ jump: i === 0 }), "Jump");
  const after = step(inputs[kind]);
  assert.equal(
    after,
    inputs[kind].dash ? "Dash" : inputs[kind].shoot ? "Shoot" : "Jump",
  );
  assert.equal(room.shots, Number(Boolean(inputs[kind].shoot)));
  assert(!room.grounded);
  const weight = actor.actions.get(after).getEffectiveWeight();
  const path = [];
  let previous = "Jump";
  let clip = after;
  // Number takeoff as step 1. Pulse the requested input for one step.
  for (let n = cut + 1; n <= 120; n++) {
    if (room.falls) {
      path.push([n, "fallOut"]);
      break;
    }
    if (clip !== previous) path.push([n, clip]);
    previous = clip;
    if (clip === "Idle" || clip === "Run") break;
    clip = step();
  }
  if (room.falls) assert(inputs[kind].dash);
  else {
    assert.equal(path.at(-1)?.[1], "Idle");
    assert.equal(path.at(-2)?.[1], "Land");
  }
  if (after === "Jump") assert.equal(path[0][1], "Fall");
  return { source, hold, gap, cut, kind, after, weight, path };
}
const rows = [];
for (const source of Object.keys(sources))
  for (let hold = 1; hold <= 5; hold++)
    for (let gap = 1; gap <= 6; gap++)
      for (let cut = 1; cut <= 5; cut++)
        for (const kind of Object.keys(inputs))
          rows.push(trace(source, hold, gap, cut, kind));
const key = (r) => [r.source, r.hold, r.gap, r.cut, r.kind].join("/");
const index = new Map(rows.map((r) => [key(r), r]));
assert.equal(index.size, 1500);
const forced = prior.filter((r) => r.cut <= 5);
assert.equal(forced.length, 600);
for (const r of forced) {
  const sample = index.get(
    key({ ...r, kind: r.next === "Run" ? "move" : "still" }),
  );
  assert.equal(sample.after, "Jump");
}
const summary = Object.keys(inputs).map((kind) => {
  const group = rows.filter((r) => r.kind === kind);
  const paths = [
    ...new Set(group.map((r) => r.path.map((pair) => pair[1]).join("/"))),
  ];
  return {
    kind,
    count: group.length,
    paths,
    exit: [...new Set(group.map((r) => r.path[0][0]))],
    fallOut: group.filter((r) => r.path.at(-1)[1] === "fallOut").length,
    land: [
      ...new Set(
        group.flatMap((r) =>
          r.path.filter((p) => p[1] === "Land").map((p) => p[0]),
        ),
      ),
    ],
    idle: [
      ...new Set(
        group.flatMap((r) =>
          r.path.filter((p) => p[1] === "Idle").map((p) => p[0]),
        ),
      ),
    ],
  };
});
console.log(JSON.stringify({ summary, rows }));
