import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import ts from "../../../game/node_modules/typescript/lib/typescript.js";
import {
  Vector3,
  PerspectiveCamera,
} from "../../../game/node_modules/three/build/three.module.js";
import { GLTFLoader } from "../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js";
import { sample, duration, right } from "../ST-22-136/sample.mjs";
import { summarize } from "./metrics.mjs";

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
const { PrototypeView } = await import("../../../game/src/prototype3d/view.ts");
const { KaiActor } = await import("../../../game/src/prototype3d/models.ts");
const { cameraMove } =
  await import("../../../game/src/logic/prototype3d/geometry.ts");
const { parsePrototype3d } =
  await import("../../../game/src/core/prototype3d-config.ts");
hook.deregister();
const config = parsePrototype3d(
  JSON.parse(readFileSync(url("../../../game/public/data/prototype3d.json"))),
);
const dt = config.stepSec,
  settings = config.camera,
  yaw = (settings.yawDeg * Math.PI) / 180;
assert.equal(dt, 1 / 60);
const bytes = readFileSync(
  url(
    "../../../05-Assets/prototype-3d/review/kai-unit-k/pose-thigh-study/Unit-K-Pose-Thigh-draft.glb",
  ),
);
const facing = cameraMove(1, 0, yaw);
const width = 1280,
  height = 720;
async function capture(offset) {
  const gltf = await new GLTFLoader().parseAsync(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length),
    "",
  );
  const actor = new KaiActor(gltf);
  const foot = gltf.scene.getObjectByName("FootR");
  const camera = new PerspectiveCamera(
    settings.fovDeg,
    width / height,
    0.14,
    106,
  );
  const view = {
    config,
    camera,
    focus: new Vector3(),
    candidate: new Vector3(),
    followOffset: new Vector3(
      Math.sin(yaw) * settings.distance,
      settings.height,
      Math.cos(yaw) * settings.distance,
    ),
  };
  const world = {
    clip: "Run",
    position: { x: 0, y: 0, z: 0 },
    facing,
    respawnLeft: 0,
    shots: 0,
    obstacles: [],
  };
  const frames = [];
  for (let i = 0; i <= 360; i++) {
    const elapsed = i * dt + offset;
    for (const axis of ["x", "z"])
      world.position[axis] = elapsed * config.runSpeed * facing[axis];
    const delta = i ? dt : offset;
    actor.update(world, delta, i === 0);
    PrototypeView.prototype.follow.call(view, world, delta, i === 0, false);
    if (i < 180) continue;
    camera.updateMatrixWorld();
    actor.root.updateMatrixWorld(true);
    const action = actor.snapshot.actions.find((a) => a.clip === "Run");
    assert.equal(action.effectiveWeight, 1);
    const time = action.time;
    assert(Math.abs(time - (elapsed % duration)) < 1e-10);
    const projection = camera.projectionMatrix
      .clone()
      .multiply(camera.matrixWorldInverse)
      .multiply(actor.root.matrixWorld);
    const raw = actor.root
      .worldToLocal(foot.getWorldPosition(new Vector3()))
      .toArray();
    frames.push({ time, projection, raw });
  }
  return frames;
}
const runs = await Promise.all([0, 0.001, dt - 0.001].map(capture));
const trials = [8, 16].map((b) => ({
  k: String(b),
  thigh: 0.2161,
  shin: 0.2139,
  widths: [8, b],
}));
const times = [...new Set(runs.flat().map((r) => r.time))].sort(
  (a, b) => a - b,
);
const poses = new Map(times.map((t) => [t, sample(t, trials)]));
function report(frames) {
  const traces = { raw: [], old: [], 8: [], 16: [] };
  let peakTimingPx = 0,
    peakFootPx = 0,
    changed = 0;
  for (const { time, projection, raw } of frames) {
    const pose = poses.get(time);
    const pixel = (v) => {
      const { x, y, z } = v.applyMatrix4(projection);
      assert(Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) < 1);
      return [((1 + x) * width) / 2, ((1 - y) * height) / 2];
    };
    for (const k of Object.keys(traces)) {
      const xy = pixel(
        new Vector3().fromArray(k === "raw" ? raw : pose[k].ankle),
      );
      traces[k].push({ time, xy });
    }
    let peak = 0;
    for (const id of right) {
      const points = ["old", "8", "16"].map((k) =>
        pixel(new Vector3().fromArray(pose[k].xyz, 3 * id)),
      );
      peakTimingPx = Math.max(
        peakTimingPx,
        Math.hypot(points[1][0] - points[2][0], points[1][1] - points[2][1]),
      );
      for (const [x, y] of points.slice(1))
        peak = Math.max(peak, Math.hypot(x - points[0][0], y - points[0][1]));
    }
    if (peak > 1e-9) changed++;
    peakFootPx = Math.max(peakFootPx, peak);
  }
  const metrics = Object.fromEntries(
    Object.entries(traces).map(([k, trace]) => [k, summarize(trace)]),
  );
  for (const m of Object.values(metrics)) assert(m.wraps >= 3);
  return { changed, peakFootPx, peakTimingPx, metrics };
}
console.log(
  JSON.stringify(
    {
      duration,
      dt,
      runSpeed: config.runSpeed,
      settings,
      width,
      height,
      vertices: right.length,
      aligned: report(runs[0]),
      offset1ms: report(runs[1]),
      before1ms: report(runs[2]),
    },
    null,
    2,
  ),
);
