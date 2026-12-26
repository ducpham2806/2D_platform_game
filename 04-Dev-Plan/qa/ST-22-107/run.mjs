import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import {
  AnimationMixer,
  LoopOnce,
  Vector3,
  REVISION,
  LoopRepeat,
  Quaternion,
  InterpolateLinear,
} from "../../../game/node_modules/three/build/three.module.js";
import { GLTFLoader } from "../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js";
import { clone } from "../../../game/node_modules/three/examples/jsm/utils/SkeletonUtils.js";

const qa = new URL("../", import.meta.url);
const assets = new URL("../../05-Assets/prototype-3d/review/kai-unit-k/", qa);
const json = (url) => JSON.parse(readFileSync(url, "utf8"));
const sha = (b) => createHash("sha256").update(b).digest("hex");
const profile = json(new URL("pose-thigh-study/draft-profile.json", assets));
async function load(path, hash) {
  const b = readFileSync(new URL(path, assets));
  assert.equal(sha(b), hash);
  const { scene, animations } = await new GLTFLoader().parseAsync(
    b.buffer.slice(b.byteOffset, b.byteOffset + b.length),
    "",
  );
  const clips = new Map(animations.map((c) => [c.name, c]));
  assert.equal(animations.length, 11);
  assert.equal(clips.size, 11);
  assert.deepEqual(
    Object.fromEntries(animations.map((c) => [c.name, c.duration])),
    profile.clips,
  );
  return { scene, clips, hash };
}

const draft = await load(
  "pose-thigh-study/Unit-K-Pose-Thigh-draft.glb",
  "aa68df68e2269f8790767116ae1cfdee1645e548798c3c5a4f64633fa5bd572d",
);
assert.equal(REVISION, "170");
const run = draft.clips.get("Run");
const shin = (clip) => clip.tracks.find((t) => t.name === "ShinR.quaternion");
const times = shin(run).times,
  N = process.argv.includes("--dense") ? 128 : 64,
  end = 36 * N;
assert.equal(times.length, 37);
assert.equal(times[36], run.duration);
assert.equal(shin(run).getInterpolation(), InterpolateLinear);
const clock = (i) => {
  if (i === end) return run.duration;
  const k = Math.floor(i / N);
  return times[k] + ((times[k + 1] - times[k]) * (i % N)) / N;
};
const quat = (clip, k) =>
  new Quaternion().fromArray(shin(clip).values, k * 4).normalize();
function slope(clip, k) {
  const q = quat(clip, k + 1).multiply(quat(clip, k).invert());
  const axis = new Vector3(q.x, q.y, q.z);
  if (q.w < 0) axis.negate();
  return axis.setLength(
    (2 * Math.atan2(axis.length(), Math.abs(q.w))) / (times[k + 1] - times[k]),
  );
}
function sampler(clip, repeat = false) {
  const root = clone(draft.scene),
    mixer = new AnimationMixer(root);
  root.updateMatrixWorld(true);
  const points = [];
  for (const side of ["L", "R"]) {
    const foot = [];
    root.traverse((m) => {
      if (!m.isSkinnedMesh) return;
      m.skeleton.update();
      const { skinIndex: idx, skinWeight: w } = m.geometry.attributes;
      for (let i = 0; i < idx.count; i++) {
        let weight = 0;
        for (let j = 0; j < 4; j++)
          if (m.skeleton.bones[idx.getComponent(i, j)]?.name === "Foot" + side)
            weight += w.getComponent(i, j);
        if (weight >= 0.9)
          foot.push({
            m,
            i,
            y: m.getVertexPosition(i, new Vector3()).applyMatrix4(m.matrixWorld)
              .y,
          });
      }
    });
    const ids = new Set(
      foot.map(({ m, i }) => m.geometry.attributes._st88_source_vertex.getX(i)),
    );
    assert.equal(ids.size, 300);
    assert.equal(foot.length, 302);
    const low = Math.min(...foot.map((p) => p.y));
    foot.sort((a, b) => a.y - b.y);
    assert.equal(foot.filter((p) => p.y <= low + 0.004).length, 30);
    points.push(...foot);
  }
  const action = mixer
    .clipAction(clip)
    .setLoop(repeat ? LoopRepeat : LoopOnce, repeat ? Infinity : 1);
  action.clampWhenFinished = true;
  action.play();
  const v = new Vector3();
  return (t) => {
    mixer.setTime(t);
    root.updateMatrixWorld(true);
    root.traverse((m) => {
      if (m.isSkinnedMesh) m.skeleton.update();
    });
    const row = new Float64Array(points.length * 3);
    points.forEach(({ m, i }, j) =>
      m
        .getVertexPosition(i, v)
        .applyMatrix4(m.matrixWorld)
        .multiplyScalar(1000)
        .toArray(row, j * 3),
    );
    assert(row.every(Number.isFinite));
    return row;
  };
}
function low(row, start, count) {
  let y = Infinity;
  for (let j = start; j < start + count; j++) y = Math.min(y, row[3 * j + 1]);
  return y;
}
function maxNorm(component, start, count) {
  let max = 0;
  for (let j = start * 3; j < 3 * (start + count); j += 3)
    max = Math.max(
      max,
      Math.hypot(component(j), component(j + 1), component(j + 2)),
    );
  return max;
}
function measure(clip, ref) {
  const sample = sampler(clip),
    repeat = sampler(clip, true);
  const rows = Array.from({ length: end + 1 }, (_, i) => sample(clock(i)));
  for (const i of [0, 1, 32, 24 * N, end - 1])
    assert.deepEqual(repeat(run.duration + clock(i)), rows[i]);
  const feet = [0, 302].map((start) => {
    const height = rows.map((row) => low(row, start, 302));
    const min = Math.min(...height);
    const displacement = ref
      ? rows.map((row, i) => maxNorm((j) => row[j] - ref[i][j], start, 302))
      : null;
    return {
      side: start ? "R" : "L",
      minMm: min,
      at: height.indexOf(min) / N,
      below: height.filter((y) => y < 0).length,
      contactShiftMm: ref
        ? Math.max(
            ...displacement.filter((_, i) => low(ref[i], start, 302) <= 1),
          )
        : 0,
      maxShiftMm: ref ? Math.max(...displacement) : 0,
      maxDipIncreaseMm: ref
        ? Math.max(
            ...height.map(
              (y, i) => Math.min(0, low(ref[i], start, 302)) - Math.min(0, y),
            ),
          )
        : 0,
    };
  });
  const joints = [0, 23, 24, 25].map((k) => {
    const left = (k || 36) * N,
      right = k * N;
    const derivative = (i, s, j) =>
      (4 * rows[i + s][j] - 3 * rows[i][j] - rows[i + 2 * s][j]) /
      (2 * (clock(i + s) - clock(i)));
    const velocityGap = maxNorm(
      (j) => derivative(left, -1, j) - derivative(right, 1, j),
      302,
      30,
    );
    const poses = [...new Set([left - N / 2, left, right, right + N / 2])].map(
      (i) => ({
        key: i / N,
        leftMm: low(rows[i], 0, 30),
        rightMm: low(rows[i], 302, 30),
      }),
    );
    return {
      k,
      angularRadSec: slope(clip, (k + 35) % 36).distanceTo(slope(clip, k)),
      velocityGapMmSec: velocityGap,
      poses,
    };
  });
  return { rows, summary: { feet, joints } };
}
const original = measure(run);
const prior = json(new URL("ST-22-106/results.json", qa));
const baseline = original.summary;
if (N === 64) {
  assert.deepEqual(baseline.feet, prior.baseline.feet);
  assert.deepEqual(
    baseline.joints.filter((j) => j.k === 0 || j.k === 24),
    prior.baseline.joints,
  );
}
const bones = ["ThighR", "ShinR", "FootR"];
function stats(summary) {
  const v = summary.joints.slice(1).map((j) => j.velocityGapMmSec);
  return { peak: Math.max(...v), rms: Math.hypot(...v) / Math.sqrt(v.length) };
}
function test(selected) {
  const trial = run.clone(),
    values = {};
  for (const bone of selected) {
    const find = (c) => c.tracks.find((t) => t.name === bone + ".quaternion");
    const src = find(run),
      dst = find(trial);
    assert.equal(src.getInterpolation(), InterpolateLinear);
    assert.deepEqual(src.times, times);
    assert.notEqual(src.values.buffer, dst.values.buffer);
    const q = (i) => new Quaternion().fromArray(src.values, i * 4).normalize();
    q(24)
      .slerp(q(23).slerp(q(25), 0.5), 0.25)
      .toArray(dst.values, 96);
    values[bone] = Array.from(dst.values.slice(96, 100));
  }
  const { rows, summary } = measure(trial, original.rows);
  let minimumClearanceMm = Infinity;
  for (let i = 0; i <= end; i++) {
    if (i <= 23 * N || i >= 25 * N) assert.deepEqual(rows[i], original.rows[i]);
    else {
      assert.deepEqual(
        rows[i].subarray(0, 906),
        original.rows[i].subarray(0, 906),
      );
      minimumClearanceMm = Math.min(minimumClearanceMm, low(rows[i], 302, 302));
    }
  }
  assert.deepEqual(summary.joints[0], baseline.joints[0]);
  const before = stats(baseline),
    after = stats(summary),
    right = summary.feet[1];
  const candidate = summary.joints[2],
    base = baseline.joints[2];
  const checks = {
    contact: right.contactShiftMm === 0 && right.maxDipIncreaseMm === 0,
    shin: candidate.angularRadSec < base.angularRadSec,
    sole: candidate.velocityGapMmSec < base.velocityGapMmSec,
    peak: after.peak < before.peak,
    rms: after.rms < before.rms,
  };
  return { values, minimumClearanceMm, summary, stats: after, checks };
}
const controls = bones.map((b) => test([b]));
const combined = test(bones);
const eligibleForReview = Object.values(combined.checks).every(Boolean);
console.log(
  JSON.stringify(
    {
      source: draft.hash,
      samples: end + 1,
      baseline,
      stats: stats(baseline),
      controls,
      combined,
      eligibleForReview,
    },
    null,
    2,
  ),
);
