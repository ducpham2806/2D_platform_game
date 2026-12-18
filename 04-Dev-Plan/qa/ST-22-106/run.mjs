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
  N = 64,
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
  const joints = [0, 24].map((k) => {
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
    const poses = [...new Set([left - 32, left, right, right + 32])].map(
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
const previous = json(new URL("ST-22-105/results.json", qa));
assert.equal(previous.draft, draft.hash);
const runGap = previous.clips
  .find((c) => c.name === "Run")
  .angular.find((a) => a.track === "ShinR.quaternion");
assert(
  Math.abs(original.summary.joints[0].angularRadSec - runGap.radPerSec) < 1e-8,
);
const trial = run.clone();
assert.notEqual(shin(trial).values.buffer, shin(run).values.buffer);
for (const k of [0, 24, 36]) {
  const mid = quat(run, (k + 35) % 36).slerp(quat(run, (k % 36) + 1), 0.5);
  quat(run, k)
    .slerp(mid, 0.25)
    .toArray(shin(trial).values, k * 4);
}
const candidate = measure(trial, original.rows).summary;
const baseline = original.summary;
const reasons = [];
if (candidate.feet.some((f) => f.maxDipIncreaseMm > 0))
  reasons.push("deeper penetration");
if (candidate.feet.some((f) => f.contactShiftMm > 1))
  reasons.push("foot displacement over 1 mm");
if (
  candidate.joints.some(
    (v, i) =>
      v.velocityGapMmSec > baseline.joints[i].velocityGapMmSec ||
      v.angularRadSec > baseline.joints[i].angularRadSec,
  )
)
  reasons.push("velocity gap increased");
assert.deepEqual(candidate.feet[0], baseline.feet[0]);
assert.equal(reasons.length, 3);
console.log(
  JSON.stringify(
    { source: draft.hash, samples: end + 1, baseline, candidate, reasons },
    null,
    2,
  ),
);
