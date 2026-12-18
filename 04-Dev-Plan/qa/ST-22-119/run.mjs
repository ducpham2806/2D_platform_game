import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import {
  AnimationMixer,
  LoopOnce,
  Vector3,
  Quaternion,
  REVISION,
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
const bytes = readFileSync(new URL("ST-22-109/results.json", qa));
assert.equal(
  sha(bytes),
  "3f1d0d5b3dff54dc90ea0c4fbf4cefb10f86d346b295497a86c3deeaef635b49",
);
const { source, results, selected } = JSON.parse(bytes);
assert.equal(source, draft.hash);
const { patch: values, weights, eligible, peakShiftMm } = results[2];
assert(eligible);
assert.deepEqual(weights, selected);
const trial = run.clone();
const times = run.tracks.find((t) => t.name === "ShinR.quaternion").times;
assert.equal(times.at(-1), run.duration);
for (const [name, patch] of Object.entries(values)) {
  const track = trial.tracks.find((t) => t.name === name + ".quaternion");
  assert.deepEqual(track.times, times);
  assert.equal(track.getInterpolation(), InterpolateLinear);
  track.values.set(patch.flat(), 23 * 4);
}
const vertices = 6995;
function sampler(clip) {
  const root = clone(draft.scene),
    mixer = new AnimationMixer(root);
  mixer.clipAction(clip).setLoop(LoopOnce, 1).play().clampWhenFinished = true;
  const list = [],
    v = new Vector3();
  root.updateMatrixWorld(true);
  root.traverse((m) => {
    if (!m.isSkinnedMesh) return;
    const {
      skinIndex,
      skinWeight,
      _st88_source_vertex: ids,
    } = m.geometry.attributes;
    for (let i = 0; i < ids.count; i++) {
      let weight = 0,
        leftWeight = 0;
      for (let j = 0; j < 4; j++) {
        const bone = m.skeleton.bones[skinIndex.getComponent(i, j)];
        if (bone.name === "FootL") leftWeight += skinWeight.getComponent(i, j);
        if (bone.name === "FootR") weight += skinWeight.getComponent(i, j);
      }
      list.push({
        m,
        i,
        weights: [leftWeight, weight],
      });
    }
  });
  assert.equal(list.length, vertices);
  return {
    list,
    root,
    mixer,
    read() {
      root.updateMatrixWorld(true);
      root.traverse((m) => {
        if (m.isSkinnedMesh) m.skeleton.update();
      });
      const xyz = new Float64Array(vertices * 3);
      list.forEach(({ m, i }, k) =>
        m
          .getVertexPosition(i, v)
          .applyMatrix4(m.matrixWorld)
          .toArray(xyz, 3 * k),
      );
      assert(xyz.every(Number.isFinite));
      return {
        xyz,
        mu: root.getObjectByName("Muzzle").getWorldPosition(v).toArray(),
      };
    },
  };
}
const { root, mixer, read, list } = sampler(trial);
const feet = ["FootL", "FootR"].map((name, s) => {
  const bone = root.getObjectByName(name);
  assert.equal(bone.children.length, 0);
  const ids = list.flatMap(({ weights }, i) => (weights[s] >= 0.9 ? [i] : []));
  assert.equal(ids.length, 302);
  return { bone, ids };
});
// Clearance in mm. Zero slope at the floor on both sides.
// Round the max(0.6, 0.02-y) corner over a 0.1 mm band.
function clearance(y) {
  if (y >= 1) return 0;
  if (y > 0) return 0.6 * (1 - y * y * (3 - 2 * y));
  const d = 0.02 - y - 0.6;
  if (d <= -0.05) return 0.6;
  if (d >= 0.05) return 0.02 - y;
  return 0.6 + (d + 0.05) ** 2 / 0.2;
}
const pos = (b) => b.getWorldPosition(new Vector3());
const rot = (b) => b.getWorldQuaternion(new Quaternion()).normalize();
function aim(bone, child, target) {
  const p = pos(bone);
  const delta = new Quaternion().setFromUnitVectors(
    pos(child).sub(p).normalize(),
    target.clone().sub(p).normalize(),
  );
  const local = rot(bone.parent).invert().multiply(delta).multiply(rot(bone));
  bone.quaternion.copy(local.normalize());
}
const peakLengthChangeMm = [0, 0];
let maxErrorMm = 0;
function solve({ bone, ids }, s, xyz) {
  const lift = clearance(1000 * Math.min(...ids.map((i) => xyz[3 * i + 1])));
  if (!lift) return;
  const shin = bone.parent,
    thigh = shin.parent;
  const h = pos(thigh),
    k = pos(shin),
    a = pos(bone),
    q = rot(bone);
  const upper = h.distanceTo(k),
    lower = k.distanceTo(a);
  const target = a.clone();
  target.y += lift / 1000;

  const axis = target.clone().sub(h),
    length = axis.length();
  assert(length > Math.abs(upper - lower) && length < upper + lower);
  axis.normalize();
  const bend = k.clone().sub(h).projectOnPlane(axis);
  assert(bend.length() > 1e-6);
  const along = (upper ** 2 - lower ** 2 + length ** 2) / (2 * length);
  const knee = h
    .clone()
    .addScaledVector(axis, along)
    .addScaledVector(bend.normalize(), Math.sqrt(upper ** 2 - along ** 2));
  aim(thigh, shin, knee);
  aim(shin, bone, target);
  bone.quaternion.copy(rot(shin).invert().multiply(q).normalize());
  const newK = pos(shin),
    newA = pos(bone);
  maxErrorMm = Math.max(maxErrorMm, 1000 * newA.distanceTo(target));
  peakLengthChangeMm[s] = Math.max(
    peakLengthChangeMm[s],
    1000 * Math.abs(h.distanceTo(newK) - upper),
    1000 * Math.abs(newK.distanceTo(newA) - lower),
  );
}
const bones = feet.flatMap(({ bone }) => [
  bone,
  bone.parent,
  bone.parent.parent,
]);
import { measure, velocity } from "../ST-22-113/metrics.mjs";
const duration = run.duration;
const step = [times[1], duration - times.at(-2)];
const right = feet[1].ids;
const frame = (t, data, bone) => ({
  t,
  xyz: data.xyz,
  ankle: pos(bone).toArray(),
});
function ik(t, data) {
  const before = pos(feet[1].bone);
  const saved = bones.map((b) => b.quaternion.clone());
  feet.forEach((f, s) => solve(f, s, data.xyz));
  const result = read();
  const f = frame(t, result, feet[1].bone);
  f.post = rot(feet[1].bone);
  f.before = before;
  bones.forEach((b, i) => b.quaternion.copy(saved[i]));
  root.updateMatrixWorld(true);
  assert.deepEqual(data.mu, result.mu);
  return f;
}
const levels = [64, 128, 256, 512, 1024, 2048];
const at = (side, i, n) =>
  side ? duration - (step[1] * i) / n : (step[0] * i) / n;

// Body-frame rates for the two SLERP segments, in radians per second.
function rate(q0, q1, dt) {
  const q = q0.clone().invert().multiply(q1).normalize();
  const v = new Vector3(q.x, q.y, q.z);
  if (q.w < 0) v.negate();
  return v
    .clone()
    .normalize()
    .multiplyScalar((2 * Math.atan2(v.length(), Math.abs(q.w))) / dt);
}
const joints = ["ThighR", "ShinR"].map((name) => {
  const track = trial.tracks.find((t) => t.name === name + ".quaternion");
  assert.deepEqual(track.times, times);
  assert.equal(track.getInterpolation(), InterpolateLinear);
  const q = (i) => new Quaternion().fromArray(track.values, i * 4).normalize();
  const last = times.length - 1;
  const start = rate(q(0), q(1), step[0]),
    end = rate(q(last - 1), q(last), step[1]);
  const half = end.clone().sub(start).multiplyScalar(0.5);
  return { name, bone: root.getObjectByName(name), start, end, half };
});
const compensation = { both: 0, partial: 0.5, full: 1 };
function smooth(t, key, factor, data) {
  const saved = joints.map((j) => j.bone.quaternion.clone());
  const foot = feet[1].bone;
  const local = foot.quaternion.clone();
  const target = rot(foot);
  for (const i of [0, 1]) {
    const { bone, half } = joints[i];
    const angle = half.length() * factor;
    bone.quaternion.multiply(
      new Quaternion().setFromAxisAngle(half.clone().normalize(), angle),
    );
  }
  if (compensation[key]) {
    // Blend in world space, then express the desired orientation in the new parent frame.
    const desired = rot(foot).slerp(target, compensation[key]);
    foot.quaternion.copy(
      rot(foot.parent).invert().multiply(desired).normalize(),
    );
  }
  const pose = read();
  assert.deepEqual(data.mu, pose.mu);
  const f = ik(t, pose);
  foot.quaternion.copy(local);
  joints.forEach(({ bone }, i) => bone.quaternion.copy(saved[i]));
  root.updateMatrixWorld(true);
  return f;
}
function envelope(t) {
  const side = t > duration / 2 ? 1 : 0;
  const dist = side ? duration - t : t;
  const u = (8 * dist) / step[side];
  return u >= 1 ? 0 : dist * (1 - u) ** 2;
}
const probes = [
  ...new Set(
    levels.flatMap((n) =>
      [0, 1].flatMap((s) => [0, 1, 2, 3].map((i) => at(s, i, n))),
    ),
  ),
].sort((a, b) => a - b);
const frames = new Map(probes.map((t) => [t, {}]));
const keys = ["old", "both", "partial", "full"];
for (const [t, row] of frames) {
  mixer.setTime(t);
  const data = read(),
    factor = envelope(t);
  row.old = ik(t, data);
  for (const key of keys.slice(1))
    row[key] = factor ? smooth(t, key, factor, data) : row.old;
}
assert(Math.max(maxErrorMm, ...peakLengthChangeMm) <= 0.001);
const vec = (a) => new Vector3().fromArray(a);
const point = (f, i) => new Vector3().fromArray(f.xyz, 3 * i);
const first = frames.get(0).old;
const offsets = right.map((i) =>
  point(first, i)
    .sub(vec(first.ankle))
    .applyQuaternion(first.post.clone().invert()),
);

// Reuse the same linear stencil for all terms, with signed dt at the end.
function jump(start, end, interior, select) {
  const side = (frames) =>
    vec(
      velocity(
        frames.map((f) => ({ t: f.t, ankle: select(f).toArray() })),
        interior,
      ),
    );
  return side(start).sub(side(end)).multiplyScalar(1000);
}
function analyze(n, interior, key) {
  const [start, end] = [0, 1].map((s) =>
    [0, 1, 2, 3].map((i) => frames.get(at(s, i, n))[key]),
  );
  const {
    body,
    right: peak,
    ankle,
    jumps,
  } = measure(start, end, interior, right);
  const delta = (select) => jump(start, end, interior, select);
  const pre = delta((f) => f.before);
  const center = delta((f) => vec(f.ankle));
  const ikShift = delta((f) => vec(f.ankle).sub(f.before));
  const rms = {};
  let maxError = center.distanceTo(pre.clone().add(ikShift)),
    peakId,
    vectors,
    projection;
  right.forEach((i, k) => {
    const arm = (f) => offsets[k].clone().applyQuaternion(f.post);
    const total = delta((f) => point(f, i));
    const rotation = delta(arm);
    const residual = delta((f) => point(f, i).sub(vec(f.ankle)).sub(arm(f)));
    const parts = { total, center, pre, ik: ikShift, rotation, residual };
    const reconstructed = center.clone().add(rotation).add(residual);
    maxError = Math.max(
      maxError,
      total.distanceTo(reconstructed),
      Math.abs(total.length() - jumps[i]),
    );
    for (const [name, v] of Object.entries(parts))
      rms[name] = (rms[name] ?? 0) + v.lengthSq();
    if (jumps[i] === peak && peakId === undefined) {
      peakId = i;
      const direction = total.clone().normalize();
      vectors = {};
      projection = {};
      for (const [name, v] of Object.entries(parts)) {
        vectors[name] = v.toArray();
        projection[name] = v.dot(direction);
      }
    }
  });
  assert(maxError <= 1e-6 && peakId !== undefined);
  for (const name in rms) rms[name] = Math.sqrt(rms[name] / right.length);
  return {
    body,
    right: peak,
    ankle,
    peakId,
    maxError,
    rms,
    projection,
    vectors,
  };
}
const compare = (n, interior) =>
  Object.fromEntries(keys.map((k) => [k, analyze(n, interior, k)]));
const rows = levels.map((n) => ({
  n,
  endpoint: compare(n, false),
  interior: compare(n, true),
}));
console.log(JSON.stringify({ source, count: right.length, rows }, null, 2));
