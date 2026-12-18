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
  InterpolateDiscrete,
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

// Match the frozen reports' mesh order and Blender axes.
function snapshot(root) {
  root.updateMatrixWorld(true);
  const points = Buffer.alloc(6995 * 24);
  const v = new Vector3();
  let offset = 0;
  root.traverse((m) => {
    if (!m.isSkinnedMesh) return;
    m.skeleton.update();
    for (let i = 0; i < m.geometry.attributes.position.count; i++) {
      m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld);
      assert(Number.isFinite(v.x + v.y + v.z));
      points.writeDoubleLE(v.x, offset);
      points.writeDoubleLE(-v.z, offset + 8);
      points.writeDoubleLE(v.y, offset + 16);
      offset += 24;
    }
  });
  assert.equal(offset, points.length);
  root.getObjectByName("Muzzle").getWorldPosition(v);
  return { points, hash: sha(points), muzzle: [v.x, -v.z, v.y] };
}
function rig(bundle) {
  const root = clone(bundle.scene);
  const mixer = new AnimationMixer(root);
  function play(name, time) {
    mixer.stopAllAction();
    const action = mixer
      .clipAction(bundle.clips.get(name))
      .reset()
      .setLoop(LoopOnce, 1);
    action.clampWhenFinished = true;
    action.play();
    mixer.update(time);
    assert.equal(action.time, time);
    return snapshot(root);
  }
  return play;
}
function gap(a, b) {
  let max = 0;
  for (let i = 0; i < a.points.length; i += 24) {
    const delta = (j) =>
      a.points.readDoubleLE(i + j) - b.points.readDoubleLE(i + j);
    max = Math.max(max, Math.hypot(delta(0), delta(8), delta(16)));
  }
  return {
    vertexMm: max * 1000,
    muzzleMm: 1000 * Math.hypot(...a.muzzle.map((v, i) => v - b.muzzle[i])),
  };
}
assert.equal(REVISION, "170");
const base = await load(
  "full-animation-bundle-study/Unit-K-AllClips-SignGuard-draft.glb",
  "fb11fe45e1f27654719b76360c079c16296992657a2cb22e56d42a035d94d930",
);
const draft = await load(
  "pose-thigh-study/Unit-K-Pose-Thigh-draft.glb",
  "aa68df68e2269f8790767116ae1cfdee1645e548798c3c5a4f64633fa5bd572d",
);
const prior = json(new URL("ST-22-104/results.json", qa));
function repeat(clip, phase) {
  const root = clone(draft.scene),
    mixer = new AnimationMixer(root);
  const action = mixer.clipAction(clip).setLoop(LoopRepeat, Infinity).play();
  let loops = 0;
  mixer.addEventListener("loop", (event) => {
    assert.equal(event.action, action);
    assert.equal(event.loopDelta, 1);
    loops++;
  });
  for (let i = 1; i <= 3; i++) {
    // Approach from inside the clip, then cross the seam with a single frame.
    mixer.update(clip.duration - action.time - (1 / 60 - phase));
    assert.equal(loops, i - 1);
    mixer.update(1 / 60);
    assert.equal(loops, i);
    assert(Math.abs(action.time - phase) < 1e-12);
    const actual = snapshot(root),
      expected = rig(draft)(clip.name, action.time);
    assert.equal(actual.hash, expected.hash);
    assert.deepEqual(actual.muzzle, expected.muzzle);
  }
  return loops;
}
function omega(track, last) {
  const { times, values } = track,
    n = times.length;
  if (track.getInterpolation() === InterpolateDiscrete) return new Vector3();
  if (track.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline) {
    const i = last ? 12 * (n - 1) : 0;
    const q = new Quaternion().fromArray(values, i + 4);
    const dq = new Quaternion()
      .fromArray(values, i + (last ? 0 : 8))
      .multiply(q.clone().conjugate());
    return new Vector3(dq.x, dq.y, dq.z).multiplyScalar(2 / q.lengthSq());
  }
  assert.equal(track.getInterpolation(), InterpolateLinear);
  const i = last ? n - 2 : 0;
  const q = (k) => new Quaternion().fromArray(values, k * 4).normalize();
  const delta = q(i + 1).multiply(q(i).invert());
  const axis = new Vector3(delta.x, delta.y, delta.z);
  if (delta.w < 0) axis.negate();
  const angle = 2 * Math.atan2(axis.length(), Math.abs(delta.w));
  return axis.normalize().multiplyScalar(angle / (times[i + 1] - times[i]));
}
function velocities(name, h) {
  const duration = profile.clips[name];
  function side(t, dt) {
    const [a, b, c] = [0, 1, 2].map((i) => rig(draft)(name, t + i * dt));
    const derivative = (x, y, z) => (4 * (y - x) - (z - x)) / (2 * dt);
    const points = Buffer.alloc(a.points.length);
    for (let i = 0; i < points.length; i += 8)
      points.writeDoubleLE(
        derivative(
          a.points.readDoubleLE(i),
          b.points.readDoubleLE(i),
          c.points.readDoubleLE(i),
        ),
        i,
      );
    return {
      points,
      muzzle: a.muzzle.map((x, i) => derivative(x, b.muzzle[i], c.muzzle[i])),
    };
  }
  const diff = gap(side(duration, -h), side(0, h));
  return {
    hz: 1 / h,
    vertexMmPerSec: diff.vertexMm,
    muzzleMmPerSec: diff.muzzleMm,
  };
}
const clips = [];
for (const name of ["Idle", "Run", "Fall"]) {
  const clip = draft.clips.get(name),
    original = base.clips.get(name);
  assert.equal(clip.tracks.length, 39);
  const angular = [];
  for (const track of clip.tracks) {
    const ref = original.tracks.find((t) => t.name === track.name);
    assert.deepEqual(track.times, ref.times);
    assert.deepEqual(track.values, ref.values);
    assert.equal(track.getInterpolation(), ref.getInterpolation());
    assert.equal(
      track.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline,
      ref.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline,
    );
    assert.equal(track.times[0], 0);
    assert.equal(track.times.at(-1), clip.duration);
    if (track.name.endsWith(".quaternion")) {
      const radPerSec = omega(track, true).distanceTo(omega(track, false));
      assert(Number.isFinite(radPerSec));
      angular.push({ track: track.name, radPerSec });
    }
  }
  assert.equal(angular.length, 13);
  angular.sort((a, b) => b.radPerSec - a.radPerSec);
  const endpoint = gap(rig(draft)(name, clip.duration), rig(draft)(name, 0));
  const cut = prior.cuts.find((c) => c.from === name && c.to === name);
  assert.deepEqual(endpoint, {
    vertexMm: cut.vertexMm,
    muzzleMm: cut.muzzleMm,
  });
  clips.push({
    name,
    endpoint,
    exact: repeat(clip, 0),
    halfStep: repeat(clip, 1 / 120),
    angular,
    velocity: [480, 960, 1920].map((hz) => velocities(name, 1 / hz)),
  });
}
console.log(
  JSON.stringify({ three: REVISION, draft: draft.hash, clips }, null, 2),
);
