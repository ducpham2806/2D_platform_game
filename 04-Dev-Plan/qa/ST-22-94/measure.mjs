import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, basename } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import * as THREE from "../../../game/node_modules/three/build/three.module.js";
import { GLTFLoader } from "../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js";
import { clone } from "../../../game/node_modules/three/examples/jsm/utils/SkeletonUtils.js";

const here = fileURLToPath(new URL(".", import.meta.url));
const repo = resolve(here, "../../..");
const read = (p) => JSON.parse(readFileSync(p, "utf8"));
const previous = read(join(here, "../ST-22-92/results.json"));
const tmp = mkdtempSync(join(tmpdir(), "jump94-"));
const controls = ["Pelvis", "Thigh.R"];

// Differentiate the quadratic through the three actual Blender clocks.
// The incoming side uses negative time offsets, preserving forward velocity.
function estimate(track, key, samples) {
  const offset = key * 12 + (key === 11 ? 8 : 0);
  const value = Array.from(track.values.slice(key * 12 + 4, key * 12 + 8));
  const q = new THREE.Vector4().fromArray(value).normalize();
  const vectors = samples.map((row) => {
    const v = new THREE.Vector4()
      .fromArray(row.rotations["Thigh.R"])
      .normalize();
    if (v.dot(q) < 0) v.negate();
    return v;
  });
  const [t0, t1, t2] = samples.map((row) => row.clock.actualSeconds);
  assert(Math.abs(track.times[key] - t0) < 1e-7);
  const h = t1 - t0,
    k = t2 - t0;
  assert(k / h > 1.9 && k / h < 2.1);
  const [a, b, c] = vectors;
  const derivative = b
    .sub(a)
    .multiplyScalar(k / (h * (k - h)))
    .addScaledVector(c.sub(a), -h / (k * (k - h)));
  const project = (v) => v.clone().addScaledVector(q, -q.dot(v));
  const replacement = project(derivative);
  const original = new THREE.Vector4().fromArray(track.values, offset);
  const projected = project(original);
  track.values.set(replacement.toArray(), offset);
  return {
    key,
    offset,
    value,
    keySeconds: track.times[key],
    endpointDegrees: THREE.MathUtils.radToDeg(
      2 * Math.acos(Math.min(1, q.dot(a))),
    ),
    exported: original.toArray(),
    projected: projected.toArray(),
    applied: Array.from(track.values.slice(offset, offset + 4)),
    projectedDifferencePerSecond: projected.sub(replacement).length(),
  };
}

function compare(gltf, row, target, clip) {
  const root = clone(gltf.scene);
  const mixer = new THREE.AnimationMixer(root);
  const action = mixer.clipAction(clip);
  try {
    action.setLoop(THREE.LoopOnce, 1);
    action.clampWhenFinished = true;
    action.play();
    mixer.setTime(row.clock.actualSeconds);
    assert.equal(action.time, row.clock.actualSeconds);
    const joints = Object.fromEntries(
      controls.map((name) => [
        name,
        root.getObjectByName(THREE.PropertyBinding.sanitizeNodeName(name)),
      ]),
    );
    assert.equal(joints["Thigh.R"].parent, joints.Pelvis);
    const angles = {};
    for (const name of controls) {
      const ref = new THREE.Quaternion()
        .fromArray(row.rotations[name])
        .normalize();
      const q = joints[name].quaternion;
      angles[name] = THREE.MathUtils.radToDeg(
        q.clone().normalize().angleTo(ref),
      );
    }
    root.updateMatrixWorld(true);
    let max = 0,
      count = 0,
      sourceId;
    const v = new THREE.Vector3(),
      seen = new Set();
    root.traverse((m) => {
      if (!m.isSkinnedMesh) return;
      m.skeleton.update();
      const ids = m.geometry.getAttribute("_st88_source_vertex");
      for (let i = 0; i < ids.count; i++) {
        m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld);
        const id = ids.getX(i),
          [x, y, z] = target[id];
        const error = Math.hypot(v.x - x, -v.z - y, v.y - z);
        assert(Number.isFinite(error));
        if (error > max) {
          max = error;
          sourceId = id;
        }
        count++;
        seen.add(id);
      }
    });
    assert.equal(count, 6995);
    assert.equal(seen.size, 6832);
    return { max, sourceId, degrees: angles };
  } finally {
    mixer.stopAllAction();
    mixer.uncacheRoot(root);
  }
}
try {
  execFileSync(
    "blender",
    [
      "--background",
      "--factory-startup",
      "--disable-autoexec",
      "--python-exit-code",
      "1",
      "--python",
      join(here, "source.py"),
      "--",
      repo,
      tmp,
    ],
    {
      cwd: tmp,
      stdio: ["ignore", 2, 2],
      timeout: 180000,
      env: {
        ...process.env,
        BLENDER_USER_CONFIG: join(tmp, "cfg"),
        XDG_CACHE_HOME: tmp,
        BLENDER_USER_EXTENSIONS: join(tmp, "extensions"),
        PYTHONDONTWRITEBYTECODE: "1",
      },
    },
  );
  const { rows, ends, blender } = read(join(tmp, "source.json"));
  assert.equal(THREE.REVISION, "170");
  const report = { blender, three: THREE.REVISION, units: "m", rows, ends };
  {
    const role = "guarded";
    const input = read(
      join(here, "../ST-22-91/bundle-preflight-" + role + ".json"),
    ).input;
    const bytes = readFileSync(
      join(
        repo,
        "05-Assets/prototype-3d/review/kai-unit-k/full-animation-bundle-study",
        basename(input),
      ),
    );
    report[role] = createHash("sha256").update(bytes).digest("hex");
    assert.equal(report[role], previous[role].sha256);
    const gltf = await new GLTFLoader().parseAsync(
      bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
      "",
    );
    const original = THREE.AnimationClip.findByName(gltf.animations, "Jump");
    const trial = original.clone();
    const name =
      THREE.PropertyBinding.sanitizeNodeName("Thigh.R") + ".quaternion";
    const find = (clip) => clip.tracks.find((track) => track.name === name);
    const track = find(trial);
    assert(track.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline);
    assert.equal(track.values.length, track.times.length * 12);
    assert.notEqual(track.values.buffer, find(original).values.buffer);
    report.tangents = ends.map((side, i) => estimate(track, 11 + i, side));
    for (let i = 0; i < track.values.length; i++) {
      if (i < 140 || i >= 148)
        assert.equal(track.values[i], find(original).values[i]);
      assert(Number.isFinite(track.values[i]));
    }
    for (const row of rows) {
      const target = read(join(tmp, row.rowId + "-B-points.json"));
      row.baseline = compare(gltf, row, target, original);
      row.trial = compare(gltf, row, target, trial);
      if (row.rowId.startsWith("1-")) {
        const old = previous.rows.find((r) => r.rowId === row.rowId).guarded;
        assert(Math.abs(old.maxVertex - row.baseline.max) < 1e-12);
        assert.equal(old.sourceId, row.baseline.sourceId);
      }
    }
  }
  console.log(JSON.stringify(report, null, 2));
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
