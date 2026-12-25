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
  AnimationMixer,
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
import { retime } from "./retime.mjs";
const reference = JSON.parse(readFileSync(url("../ST-22-163/results.json")));
function replay(fire, steps) {
  const animations = glb.animations.map((a) =>
    steps && a.name === "Shoot" ? retime(a, steps) : a,
  );
  const actor = new KaiActor({
    scene: clone(glb.scene),
    animations,
  });
  actor.restartPose();
  const room = new PrototypeRoom(config);
  const frames = [];
  let velocity;
  for (let i = -36; i <= fire + 10; i++) {
    room.step({
      x: 0,
      z: i === -6 ? 0.1 : 0,
      jump: i === -4,
      dash: i === 1,
      shoot: i === fire,
    });
    actor.update(room, dt, false);
    if (i < fire - 2) continue;
    if (i === fire) {
      assert.equal(room.shots, 1);
      const { x, y, z } = room.bolts[0].velocity;
      velocity = new Vector3(x, y, z);
      assert(velocity.length() > 0);
    }
    const shoot = actor.actions.get("Shoot");
    frames.push({
      age: i - fire,
      origin: actor.root.position.toArray(),
      yaw: actor.snapshot.yaw,
      clip: room.clip,
      visible: actor.snapshot.shotFlash.visible,
      ...measure(actor.root),
      shootWeight: shoot.isScheduled() ? shoot.getEffectiveWeight() : 0,
      shootTime: shoot.time,
    });
  }
  // Compare the live blend with the same Shoot clip sampled at the same clock and yaw.
  const isolated = clone(glb.scene);
  const mixer = new AnimationMixer(isolated);
  mixer.clipAction(animations.find((a) => a.name === "Shoot")).play();
  for (const f of frames) {
    f.velocity = velocity.toArray();
    f.angleDeg = MathUtils.radToDeg(velocity.angleTo(new Vector3(...f.axis)));
    if (f.age >= 0) {
      mixer.setTime(f.shootTime);
      isolated.rotation.y = f.yaw;
      const pose = measure(isolated);
      f.isolatedAngleDeg = MathUtils.radToDeg(
        velocity.angleTo(new Vector3(...pose.axis)),
      );
      if (f.shootWeight === 1)
        assert(Math.abs(f.isolatedAngleDeg - f.angleDeg) < 0.001);
    }
  }
  const baseline = reference.rows.find((r) => r.fire === fire);
  if (!steps)
    assert.deepEqual(
      frames.slice(1).map(({ origin, ...f }) => f),
      baseline.frames,
    );
  const local = frames.map((f) => {
    // Remove translation using the recorded root position, then undo yaw.
    return new Vector3(...f.muzzle)
      .sub(new Vector3(...f.origin))
      .applyAxisAngle(new Vector3(0, 1, 0), -f.yaw);
  });
  const samples = frames.slice(2).map((f, i) => {
    const prev = local[i + 1].clone().sub(local[i]);
    const delta = local[i + 2].clone().sub(local[i + 1]);
    const ref = baseline.frames[i + 1];
    for (const key of [
      "age",
      "clip",
      "yaw",
      "visible",
      "shootTime",
      "shootWeight",
      "velocity",
    ])
      assert.deepEqual(f[key], ref[key]);
    return {
      age: f.age,
      angle: f.angleDeg,
      isolated: f.isolatedAngleDeg,
      flash: f.visible,
      mm: delta.length() * 1000,
      deltaV: delta.sub(prev).length() / dt,
    };
  });
  const aligned = samples.find((f) => f.angle < 10);
  assert(aligned);
  return {
    fire,
    steps,
    first: aligned.age,
    peakMm: Math.max(...samples.map((f) => f.mm)),
    peakDeltaV: Math.max(...samples.map((f) => f.deltaV)),
    samples,
  };
}
const rows = [null, 4, 2].flatMap((steps) =>
  Array.from({ length: 7 }, (_, i) => replay(i + 13, steps)),
);
console.log(JSON.stringify({ rows }, null, 2));
