import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, basename } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import * as THREE from "../../../game/node_modules/three/build/three.module.js";
import { GLTFLoader } from "../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js";

const here = fileURLToPath(new URL(".", import.meta.url));
const repo = resolve(here, "../../..");
const read = (p) => JSON.parse(readFileSync(p, "utf8"));
const previous = read(join(here, "../ST-22-92/results.json"));
const tmp = mkdtempSync(join(tmpdir(), "pose102-"));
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
    const v = new THREE.Vector4().fromArray(samples[offset].q).normalize();
    return v.dot(unit) < 0 ? v.negate() : v;
  };
  const time = (offset) => samples[offset].t;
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
  const sides = {};
  for (const sign of [-1, 1]) {
    if (!samples[sign]) continue;
    const fine = derivative(sign),
      coarse = derivative(2 * sign);
    const tangent = new THREE.Vector4().fromArray(
      track.values,
      12 * key + (sign < 0 ? 0 : 8),
    );
    tangent.addScaledVector(unit, -unit.dot(tangent));
    const cosine =
      Math.min(coarse.length(), tangent.length()) < 0.001
        ? null
        : coarse.dot(tangent) / (coarse.length() * tangent.length());
    sides[sign] = { fine, coarse, cosine };
  }
  const left = sides[-1],
    right = sides[1];
  const cosines = [left?.cosine ?? null, right?.cosine ?? null];
  if (!left || !right) return { cosines };
  const gap = (a, b) => 2 * a.clone().sub(b).length();
  const gaps = [
    gap(left.fine, right.fine),
    gap(left.coarse, right.coarse),
    gap(left.fine, left.coarse),
    gap(right.fine, right.coarse),
  ];
  return {
    cosines,
    gaps,
    mean: left.coarse.clone().lerp(right.coarse, 0.5).toArray(),
  };
}

async function loadTrack(role) {
  const current = role === "current";
  const file = current
    ? "land-arm-study/Unit-K-Land-Arm-draft.glb"
    : "full-animation-bundle-study/" +
      basename(
        read(join(here, "../ST-22-91/bundle-preflight-" + role + ".json"))
          .input,
      );
  const bytes = readFileSync(
    join(repo, "05-Assets/prototype-3d/review/kai-unit-k", file),
  );
  assert.equal(
    createHash("sha256").update(bytes).digest("hex"),
    current
      ? "7302d1b3fce8cbb60ccefdfa6ca12c105d2e59e390e9ca5b8817f6a15de5307f"
      : previous[role].sha256,
  );
  const gltf = await new GLTFLoader().parseAsync(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
    "",
  );
  const clip = THREE.AnimationClip.findByName(gltf.animations, "Pose_Check");
  const tracks = clip.tracks.filter(
    (t) =>
      t.name ===
      THREE.PropertyBinding.sanitizeNodeName("Thigh.L") + ".quaternion",
  );
  assert.equal(tracks.length, 1);
  const track = tracks[0];
  assert(track.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline);
  assert.equal(track.times.length, 181);
  assert.equal(track.values.length, 2172);
  return track;
}
try {
  assert.equal(THREE.REVISION, "170");
  const raw = await loadTrack("raw"),
    guarded = await loadTrack("guarded"),
    base = await loadTrack("current"),
    trial = base.clone();
  assert.deepEqual(guarded.times, base.times);
  assert.deepEqual(guarded.values, base.values);
  assert.deepEqual(raw.times, base.times);
  assert.notEqual(base.values.buffer, trial.values.buffer);
  writeFileSync(
    join(tmp, "times.json"),
    JSON.stringify(Array.from(base.times)),
  );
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
  const keys = samples.map((side, i) => {
    const start = i * 12;
    const flipped = raw.values
      .slice(start + 4, start + 8)
      .some((v, j) => v !== base.values[start + 4 + j]);
    for (let j = start; j < start + 12; j++)
      assert.equal(base.values[j], flipped ? -raw.values[j] : raw.values[j]);
    const { cosines, gaps, mean } = estimate(base, i, side);
    const changed = Boolean(
      gaps &&
      gaps.every((v) => v < 0.02) &&
      cosines.every((c) => c !== null && c < 0),
    );
    if (changed) {
      trial.values.set(mean, start);
      trial.values.set(mean, start + 8);
    }
    const inner = i > 0 && i < 180;
    return {
      i,
      flipped,
      cosines,
      gaps,
      changed,
      baselineGap: inner ? jump(base, i) : null,
      trialGap: inner ? jump(trial, i) : null,
    };
  });
  const a = base.createInterpolant(),
    b = trial.createInterpolant();
  for (const t of base.times) assert.deepEqual(a.evaluate(t), b.evaluate(t));
  for (const r of rows) {
    const ref = new THREE.Quaternion().fromArray(r.q).normalize();
    const error = (it) =>
      THREE.MathUtils.radToDeg(
        new THREE.Quaternion()
          .fromArray(it.evaluate(r.t))
          .normalize()
          .angleTo(ref),
      );
    r.baseline = error(a);
    r.trial = error(b);
    assert(Number.isFinite(r.baseline + r.trial));
    if (!keys[r.interval].changed && !keys[r.interval + 1].changed)
      assert.equal(r.baseline, r.trial);
  }
  console.log(
    JSON.stringify(
      {
        blender,
        three: THREE.REVISION,
        keys,
        rows,
        samples,
        trialValues: Array.from(trial.values),
      },
      null,
      2,
    ),
  );
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
