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
const previous = read(join(here, "../ST-22-94/results.json"));
const tmp = mkdtempSync(join(tmpdir(), "jump95-"));
const controls = ["Pelvis", "Thigh.R"];

// At a knot, d(normalize(q))/dt = (I - uuᵀ) q' / |q|, u = q/|q|.
// Multiplication by the inverse unit quaternion preserves lengths.
function jump(track, key) {
  const v = track.values,
    i = key * 12;
  const unit = new THREE.Vector4().fromArray(v, i + 4);
  const norm = unit.length();
  unit.normalize();
  const delta = new THREE.Vector4()
    .fromArray(v, i + 8)
    .sub(new THREE.Vector4().fromArray(v, i));
  delta.addScaledVector(unit, -delta.dot(unit));
  return (2 * delta.length()) / norm;
}

function experiments(original, report) {
  const name =
    THREE.PropertyBinding.sanitizeNodeName("Thigh.R") + ".quaternion";
  const find = (clip) => clip.tracks.find((t) => t.name === name);
  const source = find(original);
  assert(source.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline);
  assert.equal(source.values.length, source.times.length * 12);
  const [left, right] = previous.tangents;
  assert.equal(left.keySeconds, source.times[11]);
  assert.equal(right.keySeconds, source.times[12]);
  const variants = {
    baseline: [],
    out11: [[140, left.applied]],
    in12: [[144, right.applied]],
    both: [
      [140, left.applied],
      [144, right.applied],
    ],
    matched: [
      [140, source.values.slice(132, 136)],
      [144, source.values.slice(152, 156)],
    ],
  };
  report.knots = Array.from(source.times.slice(10, 14));
  report.variants = {};
  const clips = {};
  for (const [id, edits] of Object.entries(variants)) {
    const clip = original.clone(),
      track = find(clip);
    assert.notEqual(track.values.buffer, source.values.buffer);
    for (const [i, values] of edits) track.values.set(values, i);
    for (let i = 0; i < track.values.length; i++) {
      if (!edits.some(([offset]) => i >= offset && i < offset + 4))
        assert.equal(track.values[i], source.values[i]);
      assert(Number.isFinite(track.values[i]));
    }
    const sample = track.createInterpolant(),
      ref = source.createInterpolant();
    for (const key of [11, 12]) {
      assert.deepEqual(
        sample.evaluate(track.times[key]),
        ref.evaluate(track.times[key]),
      );
    }
    report.variants[id] = {
      out11: Array.from(track.values.slice(140, 144)),
      in12: Array.from(track.values.slice(144, 148)),
      jumpRadPerSec: [jump(track, 11), jump(track, 12)],
    };
    clips[id] = clip;
  }
  assert.deepEqual(report.variants.matched.jumpRadPerSec, [0, 0]);
  return clips;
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
  const { rows, blender } = read(join(tmp, "source.json"));
  assert.equal(THREE.REVISION, "170");
  const report = { blender, three: THREE.REVISION, units: "m", rows };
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
    assert.equal(report[role], previous[role]);
    const gltf = await new GLTFLoader().parseAsync(
      bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
      "",
    );
    const original = THREE.AnimationClip.findByName(gltf.animations, "Jump");
    const clips = experiments(original, report);
    const [before, lo, hi, after] = report.knots;
    for (const row of rows) {
      const target = read(join(tmp, row.rowId + "-B-points.json"));
      const time = row.clock.actualSeconds;
      assert(time > before && time < after && time !== lo && time !== hi);
      const old = previous.rows.find((r) => r.rowId === row.rowId);
      row.group = old
        ? "control"
        : time < lo
          ? "before"
          : time > hi
            ? "after"
            : "interior";
      for (const [id, clip] of Object.entries(clips)) {
        row[id] = compare(gltf, row, target, clip);
        if (time < lo || time > hi) assert.deepEqual(row[id], row.baseline);
      }
      if (old) {
        assert.deepEqual(row.baseline, old.baseline);
        assert.deepEqual(row.both, old.trial);
      }
    }
    for (const [group, count] of Object.entries({
      control: 12,
      interior: 8,
      before: 3,
      after: 3,
    }))
      assert.equal(rows.filter((r) => r.group === group).length, count);
  }
  console.log(JSON.stringify(report, null, 2));
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
