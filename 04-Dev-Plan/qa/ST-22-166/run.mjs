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
import {
  Vector3,
  MathUtils,
} from "../../../game/node_modules/three/build/three.module.js";
const b = readFileSync(
  url(
    "../../../05-Assets/prototype-3d/review/kai-unit-k/pose-thigh-study/Unit-K-Pose-Thigh-draft.glb",
  ),
);
assert.equal(
  createHash("sha256").update(b).digest("hex"),
  "aa68df68e2269f8790767116ae1cfdee1645e548798c3c5a4f64633fa5bd572d",
);
const glb = await new GLTFLoader().parseAsync(Uint8Array.from(b).buffer, "");
function measure(root) {
  root.updateMatrixWorld(true);
  const socket = root.getObjectByName("Muzzle");
  assert.equal(socket.parent.name, "ForearmR");
  const muzzle = socket.getWorldPosition(new Vector3());
  const elbow = socket.parent.getWorldPosition(new Vector3());
  // The draft VFX fit study defines local +Y in glTF as the bore direction.
  const axis = new Vector3(0, 1, 0).transformDirection(socket.matrixWorld);
  const check = axis.angleTo(muzzle.clone().sub(elbow));
  assert(check < 1e-5);
  return {
    axis: axis.toArray(),
    muzzle: muzzle.toArray(),
    elbow: elbow.toArray(),
    pitchDeg: MathUtils.radToDeg(Math.asin(axis.y)),
  };
}
import { retime } from "../ST-22-164/retime.mjs";
import { ready } from "./ready.mjs";
const ref = JSON.parse(readFileSync(url("../ST-22-163/results.json")));
const shoot = glb.animations.find((a) => a.name === "Shoot");
function replay(fire, strength, steps) {
  const actor = new KaiActor({
    scene: clone(glb.scene),
    animations: glb.animations.map((a) =>
      steps && a.name === "Shoot"
        ? retime(a, steps)
        : strength && a.name === "Dash"
          ? ready(a, shoot, strength)
          : a,
    ),
  });
  actor.restartPose();
  const room = new PrototypeRoom(config);
  const samples = [];
  let previous, prevDelta, velocity;
  for (let i = -36; i <= 29; i++) {
    room.step({
      x: 0,
      z: i === -6 ? 0.1 : 0,
      jump: i === -4,
      dash: i === 1,
      shoot: i === fire,
    });
    actor.update(room, dt, false);
    if (i < 4) continue;
    if (i === fire) {
      const { x, y, z } = room.bolts[0].velocity;
      velocity = new Vector3(x, y, z);
      assert(velocity.length() > 0);
    }
    const pose = measure(actor.root);
    const local = actor.root.worldToLocal(new Vector3(...pose.muzzle));
    const delta = previous && local.clone().sub(previous);
    if (prevDelta) {
      const angle = velocity
        ? MathUtils.radToDeg(velocity.angleTo(new Vector3(...pose.axis)))
        : null;
      const flash = actor.snapshot.shotFlash.visible;
      if (!fire) assert(!flash);
      if (fire && !steps && !strength && i >= fire - 1 && i <= fire + 10) {
        const f = ref.rows.find((r) => r.fire === fire).frames[i - fire + 1];
        assert.deepEqual(pose.muzzle, f.muzzle);
        if (angle !== null) assert.equal(angle, f.angleDeg);
        assert.equal(flash, f.visible);
      }
      samples.push({
        i,
        clip: room.clip,
        flash,
        angle,
        local: local.toArray(),
        mm: delta.length() * 1000,
        deltaV: delta.clone().sub(prevDelta).length() / dt,
      });
    }
    previous = local;
    prevDelta = delta;
  }
  assert.equal(room.shots, fire ? 1 : 0);
  const window = samples.filter((s) => s.i >= 7 && s.i <= (fire ?? 19) + 10);
  return {
    fire,
    strength,
    steps,
    pathMm: window.reduce((sum, f) => sum + f.mm, 0),
    angle: fire ? samples.find((s) => s.i === fire).angle : null,
    first: fire
      ? window.find((s) => s.angle !== null && s.angle < 10).i - fire
      : null,
    peakMm: Math.max(...window.map((s) => s.mm)),
    peakDeltaV: Math.max(...window.map((s) => s.deltaV)),
    samples,
  };
}
const rows = [null, 13, 14, 15, 16, 17, 18, 19].flatMap((fire) =>
  [null, 4].flatMap((steps) =>
    [0, 0.125, 0.25, 0.375].map((strength) => replay(fire, strength, steps)),
  ),
);
console.log(JSON.stringify({ rows }, null, 2));
