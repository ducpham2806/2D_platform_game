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
      let dominant,
        largest = 0;
      let weight = 0,
        leftWeight = 0;
      for (let j = 0; j < 4; j++) {
        const bone = m.skeleton.bones[skinIndex.getComponent(i, j)];
        if (skinWeight.getComponent(i, j) > largest) {
          largest = skinWeight.getComponent(i, j);
          dominant = bone.name;
        }
        if (bone.name === "FootL") leftWeight += skinWeight.getComponent(i, j);
        if (bone.name === "FootR") weight += skinWeight.getComponent(i, j);
      }
      list.push({
        m,
        i,
        dominant,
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
const peakLiftMm = [0, 0],
  peakLengthChangeMm = [0, 0];
const scales = { q0: 0, relative0: 0, q25: 0.25, relative25: 0.25 };
const candidates = Object.keys(scales);
const peakYErrorMm = Object.fromEntries(
  ["locked", ...candidates].map((key) => [key, 0]),
);
let maxErrorMm = 0;
function solve({ bone, ids }, s, xyz, force, lockedY) {
  const lift = clearance(1000 * Math.min(...ids.map((i) => xyz[3 * i + 1])));
  if (lockedY === undefined && !lift && !(s === 1 && force)) return;
  peakLiftMm[s] = Math.max(peakLiftMm[s], lift);
  const shin = bone.parent,
    thigh = shin.parent;
  const h = pos(thigh),
    k = pos(shin),
    a = pos(bone),
    q = rot(bone);
  const upper = h.distanceTo(k),
    lower = k.distanceTo(a);
  const target = a.clone();
  // ST112 already applied clearance at this time. Do not add it twice.
  target.y = lockedY ?? a.y + lift / 1000;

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
import { measure } from "../ST-22-113/metrics.mjs";
const duration = run.duration;
const step = [times[1], duration - times.at(-2)];
const right = feet[1].ids;
const frame = (t, data, bone) => ({
  t,
  xyz: data.xyz,
  ankle: pos(bone).toArray(),
});
function ik(t, data, force = false, rightY) {
  const saved = bones.map((b) => b.quaternion.clone());
  feet.forEach((f, s) =>
    solve(f, s, data.xyz, force, s === 1 ? rightY : undefined),
  );
  const result = read();
  const f = frame(t, result, feet[1].bone);
  f.post = rot(feet[1].bone);
  f.local = bones.map((b) => b.quaternion.clone());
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
// Both joints use the same pre-IK amplitude. Foot compensation remains full.
const amplitudes = { both: 1, locked: 1, zero: 0, ...scales };
const angles = Object.fromEntries(
  Object.keys(amplitudes).map((k) => [k, { pre: 0, post: 0 }]),
);
function angle(a, b) {
  const q = a.clone().invert().multiply(b);
  return 2 * Math.atan2(Math.hypot(q.x, q.y, q.z), Math.abs(q.w));
}
function smooth(t, key, factor, data, old) {
  const saved = joints.map((j) => j.bone.quaternion.clone());
  const foot = feet[1].bone;
  const local = foot.quaternion.clone();
  const target = rot(foot);
  for (const i of [0, 1]) {
    const { bone, half } = joints[i];
    const angle = half.length() * factor * amplitudes[key];
    bone.quaternion.multiply(
      new Quaternion().setFromAxisAngle(half.clone().normalize(), angle),
    );
  }
  const lockHeight = Object.hasOwn(peakYErrorMm, key);
  if (lockHeight) {
    // Blend in world space, then express the desired orientation in the new parent frame.
    const desired = rot(foot).slerp(target, 1);
    foot.quaternion.copy(
      rot(foot.parent).invert().multiply(desired).normalize(),
    );
  }
  const stats = angles[key];
  stats.pre = Math.max(stats.pre, angle(rot(foot), target));
  const pre = joints.map((j) => j.bone.quaternion.clone().normalize());
  const pose = read();
  assert.deepEqual(data.mu, pose.mu);
  const f = ik(t, pose, false, lockHeight ? old.ankle[1] : undefined);
  if (lockHeight)
    peakYErrorMm[key] = Math.max(
      peakYErrorMm[key],
      1000 * Math.abs(f.ankle[1] - old.ankle[1]),
    );
  stats.post = Math.max(stats.post, angle(f.post, target));
  foot.quaternion.copy(local);
  f.pre = pre;
  joints.forEach(({ bone }, i) => bone.quaternion.copy(saved[i]));
  root.updateMatrixWorld(true);
  return f;
}
let peakRetargetErrorMm = 0;
function relativePose(t, key, data, old, base, trial) {
  const saved = bones.map((b) => b.quaternion.clone());
  const foot = feet[1].bone;
  const target = rot(foot);
  const lengths = () => [
    pos(foot).distanceTo(pos(foot.parent)),
    pos(foot.parent).distanceTo(pos(foot.parent.parent)),
  ];
  const initial = lengths();
  bones.forEach((bone, i) => {
    const q = bone.quaternion.copy(old.local[i]);
    const from = base.local[i],
      to = trial.local[i];
    // Preserve the original stored components for an identity delta.
    if (i < 3 || from.equals(to)) return;
    const delta = from.clone().normalize().invert().multiply(to).normalize();
    q.multiply(delta);
  });
  const result = read();
  assert.deepEqual(result.mu, data.mu);
  const f = frame(t, result, foot);
  f.pre = trial.pre;
  f.post = rot(foot);
  const raw = key === "relative0" ? "q0" : "q25";
  angles[key].pre = angles[raw].pre;
  angles[key].post = Math.max(angles[key].post, angle(f.post, target));
  peakYErrorMm[key] = Math.max(
    peakYErrorMm[key],
    1000 * Math.abs(f.ankle[1] - old.ankle[1]),
  );
  peakRetargetErrorMm = Math.max(
    peakRetargetErrorMm,
    1000 * Math.hypot(...f.ankle.map((v, i) => v - trial.ankle[i])),
  );
  lengths().forEach((x, i) => {
    peakLengthChangeMm[1] = Math.max(
      peakLengthChangeMm[1],
      1000 * Math.abs(x - initial[i]),
    );
  });
  bones.forEach((b, i) => b.quaternion.copy(saved[i]));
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
const grid = new Map();
for (let j = 0; j <= 4608; j++) {
  const k = Math.floor(j / 128);
  grid.set(
    j === 4608
      ? duration
      : times[k] + ((times[k + 1] - times[k]) * (j % 128)) / 128,
    j,
  );
}
assert.equal(grid.size, 4609);
const contact = () => ({ minYmm: Infinity, contacts: [[], []] });
const original = contact();
const keys = Object.keys(amplitudes);
const variants = Object.fromEntries(
  keys.map((k) => [k, { ...contact(), peakXZmm: 0 }]),
);
function record(stats, f, j) {
  const a = f.xyz;
  for (let i = 1; i < a.length; i += 3)
    stats.minYmm = Math.min(stats.minYmm, a[i] * 1000);
  return feet.map(({ ids }, s) => {
    const on = ids.some((i) => a[3 * i + 1] <= 0.001);
    if (on) {
      const w = stats.contacts[s];
      if (w.at(-1)?.[1] === j - 1) w.at(-1)[1] = j;
      else w.push([j, j]);
    }
    return on;
  });
}
for (const t of [...new Set([...grid.keys(), ...probes])].sort(
  (a, b) => a - b,
)) {
  mixer.setTime(t);

  const data = read(),
    old = ik(t, data),
    factor = envelope(t);
  if (!factor) {
    // Outside the trial window all cases reuse ST112, including its IK residual.
    const residual = angle(old.post, rot(feet[1].bone));
    for (const stats of Object.values(angles))
      stats.post = Math.max(stats.post, residual);
  }
  const j = grid.get(t),
    probe = frames.get(t);
  if (probe) {
    old.pre = joints.map((j) => j.bone.quaternion.clone().normalize());
    probe.old = old;
    probe.forced = factor ? ik(t, data, true) : old;
  }
  if (j !== undefined) record(original, old, j);
  const raw = {};
  for (const key of keys) {
    const stats = variants[key];
    let f = old;
    if (factor) {
      if (key === "relative0" || key === "relative25") {
        // Solve zero again independently to check repeatability.
        const trial =
          key === "relative0" ? smooth(t, "q0", factor, data, old) : raw.q25;
        f = relativePose(t, key, data, old, raw.q0, trial);
        if (key === "relative0") {
          assert.deepEqual(f.xyz, old.xyz);
          assert.deepEqual(f.ankle, old.ankle);
        }
      } else {
        f = smooth(t, key, factor, data, old);
        raw[key] = f;
      }
    }
    if (key === "zero" && factor) assert.deepEqual(f.xyz, old.xyz);
    if (probe) probe[key] = f;
    if (j === undefined) continue;
    record(stats, f, j);
    if (!factor) continue;
    for (const { ids } of feet)
      for (const i of ids) {
        const a = 3 * i;
        if (old.xyz[a + 1] > 0.001) continue;
        stats.peakXZmm = Math.max(
          stats.peakXZmm,
          1000 *
            Math.hypot(old.xyz[a] - f.xyz[a], old.xyz[a + 2] - f.xyz[a + 2]),
        );
      }
  }
}
// Use observed pre-IK orientations at 1/2048 of each end interval.
// Forward/backward secants approximate angular velocities at the seam.
function angularJump(i, key) {
  const pair = [0, 1].map((side) => {
    const q = (k) => frames.get(at(side, k, 2048))[key].pre[i];
    const dt = step[side] / 2048;
    return side ? rate(q(1), q(0), dt) : rate(q(0), q(1), dt);
  });
  return pair[0].distanceTo(pair[1]);
}
const rows = levels.map((n) => {
  const compare = (interior) => {
    const results = {};
    let reference;
    const lockedWorse = new Set();
    for (const key of ["old", "forced", ...keys]) {
      const [start, end] = [0, 1].map((s) =>
        [0, 1, 2, 3].map((i) => frames.get(at(s, i, n))[key]),
      );
      const { jumps, ...r } = measure(start, end, interior, right);
      if (key === "forced") {
        results.forcedError = Math.max(
          ...jumps.map((v, i) => Math.abs(v - reference[i])),
        );
        continue;
      }
      if (key === "old") reference = jumps;
      else {
        r.worse = 0;
        r.maxIncrease = 0;
        r.groups = {};
        const scaled = Object.hasOwn(scales, key);
        if (scaled) {
          assert(results.locked);
          r.sharedWithLocked = 0;
          r.sharedGroups = {};
        }
        jumps.forEach((v, i) => {
          const diff = v - reference[i];
          if (diff <= 1e-6) return;
          if (key === "locked") lockedWorse.add(i);
          const bone = list[i].dominant;
          assert(bone);
          if (scaled && lockedWorse.has(i)) {
            r.sharedWithLocked++;
            r.sharedGroups[bone] = (r.sharedGroups[bone] ?? 0) + 1;
          }
          r.groups[bone] = (r.groups[bone] ?? 0) + 1;
          r.worse++;
          r.maxIncrease = Math.max(r.maxIncrease, diff);
        });
      }
      results[key] = r;
    }
    return results;
  };
  return { n, endpoint: compare(false), interior: compare(true) };
});
console.log(
  JSON.stringify(
    {
      source,
      scaledRates: Object.fromEntries(
        candidates.map((key) => [
          key,
          joints.map((_, i) => angularJump(i, key)),
        ]),
      ),
      rates: joints.map(({ name, start, end, half }, i) => ({
        before: angularJump(i, "old"),
        after: angularJump(i, "both"),
        name,
        start: start.toArray(),
        end: end.toArray(),
        half: half.toArray(),
      })),
      original,
      variants,
      angles,
      peakYErrorMm,
      peakRetargetErrorMm,
      maxErrorMm,
      peakLengthChangeMm,
      rows,
    },
    null,
    2,
  ),
);
