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
const { PrototypeView } = await import("../../../game/src/prototype3d/view.ts");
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
import { Scene } from "../../../game/node_modules/three/build/three.module.js";
const vec = ({ x, y, z }) => new Vector3(x, y, z);
const mm = (a, b) => 1000 * a.distanceTo(b);
const ref = JSON.parse(readFileSync(url("../ST-22-160/frames.json")))[0];
function replay(source, fire) {
  const model = {
    scene: clone(models[source].scene),
    animations: models[source].animations,
  };
  const actor = new KaiActor(model),
    room = new PrototypeRoom(config);
  const socket = model.scene.getObjectByName("Muzzle");
  assert(socket && actor.flash.parent === socket);
  // Exercise the actual view method without a WebGL context. Geometry does not affect the center.
  const view = Object.assign(Object.create(PrototypeView.prototype), {
    actor,
    config,
    scene: new Scene(),
    boltVisuals: new Map(),
    dir: new Vector3(),
    up: new Vector3(0, 1, 0),
  });
  actor.restartPose();
  const frames = [];
  let launch, originMM;
  for (let i = -36; i < fire + 6; i++) {
    room.step({
      x: 0,
      z: i === -6 ? 0.1 : 0,
      jump: i === -4,
      dash: i === 1,
      shoot: i === fire,
    });
    actor.update(room, dt, false);
    view.updateBolts(room);
    actor.root.updateMatrixWorld(true);
    const muzzle = socket.getWorldPosition(new Vector3());
    const {
      currentClip: clip,
      shotFlash: { visible, opacity },
    } = actor.snapshot;
    assert.equal(clip, room.clip);
    if (i < fire) {
      assert(!visible && room.shots === 0);
      if (i >= 1) assert.equal(clip, i <= 12 ? "Dash" : "Jump");
      if (source === "draft" && i >= 12) {
        const expected = new Vector3().fromArray(ref[i + 36].landmarks.Muzzle);
        assert(mm(actor.root.worldToLocal(muzzle), expected) < 0.001);
      }
      continue;
    }
    assert.equal(room.shots, 1);
    assert.equal(room.bolts.length, 1);
    const bolt = room.bolts[0],
      visual = view.boltVisuals.get(bolt.id);
    const logic = vec(bolt.position);
    if (i === fire) {
      launch = muzzle.clone();
      // The room advances a new bolt once before the first view update.
      const origin = logic.clone().addScaledVector(vec(bolt.velocity), -dt);
      assert(mm(origin, vec(room.muzzle)) < 0.001);
      originMM = mm(origin, muzzle);
    }
    const center = visual.mesh.position;
    frames.push({
      age: i - fire,
      clip,
      visible,
      opacity,
      socketMM: mm(actor.barrel, muzzle),
      barrelDriftMM: mm(visual.barrel, launch),
      boltGapMM: mm(center, muzzle),
      logicGapMM: mm(center, logic),
      launch: launch.toArray(),
      muzzle: muzzle.toArray(),
      center: center.toArray(),
      logic: logic.toArray(),
      weights: Object.fromEntries(
        ["Dash", "Jump", "Shoot"].map((name) => {
          const action = actor.actions.get(name);
          return [name, action.isScheduled() ? action.getEffectiveWeight() : 0];
        }),
      ),
    });
  }
  return { source, fire, originMM, frames };
}
const rows = Object.keys(sources).flatMap((source) =>
  Array.from({ length: 7 }, (_, n) => replay(source, n + 13)),
);
console.log(JSON.stringify({ rows }, null, 2));
