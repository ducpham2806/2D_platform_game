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
const previous = read(join(here, "../ST-22-96/results.json"));
const tmp = mkdtempSync(join(tmpdir(), "jump97-"));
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

// Differentiate in actual Blender seconds. Align q and -q before subtraction.
function estimate(track, key, samples) {
  const unit = new THREE.Vector4()
    .fromArray(track.values, key * 12 + 4)
    .normalize();
  const q = (offset) => {
    const v = new THREE.Vector4()
      .fromArray(samples[offset].rotations["Thigh.R"])
      .normalize();
    return v.dot(unit) < 0 ? v.negate() : v;
  };
  const time = (offset) => samples[offset].clock.actualSeconds;
  assert(Math.abs(time(0) - track.times[key]) < 1e-7);
  const derivative = (step) => {
    const h = time(step) - time(0),
      k = time(2 * step) - time(0);
    assert(h * step > 0 && Math.abs(k / h - 2) < 0.01);
    const v = q(step)
      .sub(q(0))
      .multiplyScalar(k / (h * (k - h)))
      .addScaledVector(q(2 * step).sub(q(0)), -h / (k * (k - h)));
    return v.addScaledVector(unit, -unit.dot(v));
  };
  const left = derivative(-2),
    right = derivative(2),
    fineLeft = derivative(-1),
    fineRight = derivative(1);
  const gap = (a, b) => 2 * a.clone().sub(b).length();
  const gaps = {
    onePercent: gap(fineLeft, fineRight),
    twoPercent: gap(left, right),
    leftSensitivity: gap(left, fineLeft),
    rightSensitivity: gap(right, fineRight),
  };
  const candidate = Array.from(
    Float32Array.from(left.clone().lerp(right, 0.5).toArray()),
  );
  return {
    key,
    unit: unit.toArray(),
    gaps,
    candidate,
    eligible: Object.values(gaps).every((v) => v < 0.02),
  };
}

function scan(track) {
  const [a, b] = track.times.slice(10, 12),
    dt = b - a;
  const [p, m, n, q] = [124, 128, 132, 136].map((i) =>
    new THREE.Vector4().fromArray(track.values, i),
  );
  const interp = track.createInterpolant();
  let min = Infinity,
    max = 0,
    maxDegrees = 0;
  for (let i = 0; i <= 1000; i++) {
    const u = i / 1000,
      v = 1 - u;
    const raw = p
      .clone()
      .multiplyScalar(v * v * (1 + 2 * u))
      .addScaledVector(q, u * u * (1 + 2 * v))
      .addScaledVector(m, dt * u * v * v)
      .addScaledVector(n, -dt * u * u * v);
    const length = raw.length();
    assert(Number.isFinite(length) && length > 0);
    min = Math.min(min, length);
    max = Math.max(max, length);
    const actual = new THREE.Quaternion()
      .fromArray(interp.evaluate(a + u * dt))
      .normalize();
    const expected = new THREE.Quaternion()
      .fromArray(raw.toArray())
      .normalize();
    maxDegrees = Math.max(
      maxDegrees,
      THREE.MathUtils.radToDeg(expected.angleTo(actual)),
    );
  }
  assert(maxDegrees < 0.0001);
  return { min, max, maxDegrees };
}

function experiments(original, report) {
  const name =
    THREE.PropertyBinding.sanitizeNodeName("Thigh.R") + ".quaternion";
  const find = (clip) => clip.tracks.find((t) => t.name === name);
  const source = find(original);
  assert(source.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline);
  assert.equal(source.values.length, source.times.length * 12);
  report.times = Array.from(source.times.slice(10, 12));
  const ten = estimate(source, 10, report.samples[10]);
  const eleven = previous.estimates.find((e) => e.key === 11);
  report.estimates = [ten, eleven];
  const parts = report.estimates.map((e, i) => {
    const unit = new THREE.Vector4().fromArray(e.unit);
    assert.deepEqual(
      unit.toArray(),
      new THREE.Vector4()
        .fromArray(source.values, 12 * e.key + 4)
        .normalize()
        .toArray(),
    );
    const exported = new THREE.Vector4().fromArray(source.values, 128 + i * 4);
    const scalar = exported.dot(unit),
      radial = unit.clone().multiplyScalar(scalar);
    const projected = exported.clone().sub(radial);
    const candidate = new THREE.Vector4().fromArray(e.candidate);
    return {
      exported: exported.toArray(),
      scalar,
      projected: projected.toArray(),
      candidate: e.candidate,
      withRadial: candidate.clone().add(radial).toArray(),
      cosine:
        projected.dot(candidate) / (projected.length() * candidate.length()),
    };
  });
  report.parts = parts;
  const options = {
    baseline: ["exported", "exported"],
    projected: ["projected", "projected"],
    in11: ["exported", "candidate"],
    out10: ["candidate", "exported"],
    both: ["candidate", "candidate"],
    withRadial: ["withRadial", "withRadial"],
  };
  const clips = {};
  report.variants = {};
  for (const [id, fields] of Object.entries(options)) {
    const clip = original.clone(),
      track = find(clip);
    assert.notEqual(track.values.buffer, source.values.buffer);
    fields.forEach((field, i) =>
      track.values.set(parts[i][field], 128 + i * 4),
    );
    for (let i = 0; i < track.values.length; i++)
      if (i < 128 || i >= 136) assert.equal(track.values[i], source.values[i]);
    assert.deepEqual(track.times, source.times);
    report.variants[id] = {
      ...scan(track),
      tangents: Array.from(track.values.slice(128, 136)),
      gaps: [jump(track, 10), jump(track, 11)],
    };
    clips[id] = clip;
  }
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
  const { rows, samples, blender } = read(join(tmp, "source.json"));
  assert.equal(THREE.REVISION, "170");
  const report = { blender, three: THREE.REVISION, units: "m", samples, rows };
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
    for (const row of rows) {
      const target = read(join(tmp, row.rowId + "-B-points.json"));
      for (const [id, clip] of Object.entries(clips))
        row[id] = compare(gltf, row, target, clip);
      if (row.group !== "test") {
        const old = previous.rows.find((r) => r.rowId === row.rowId);
        assert.deepEqual(row.baseline, old.baseline);
        assert.deepEqual(row.in11, old.trial);
      }
    }
  }
  console.log(JSON.stringify(report, null, 2));
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
