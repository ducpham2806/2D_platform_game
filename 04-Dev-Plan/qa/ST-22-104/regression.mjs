import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import {
  AnimationMixer,
  LoopOnce,
  Vector3,
  REVISION,
  PropertyBinding,
} from "../../../game/node_modules/three/build/three.module.js";
import { GLTFLoader } from "../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js";
import { clone } from "../../../game/node_modules/three/examples/jsm/utils/SkeletonUtils.js";

const qa = new URL("../", import.meta.url);
const assets = new URL("../../05-Assets/prototype-3d/review/kai-unit-k/", qa);
const json = (url) => JSON.parse(readFileSync(url, "utf8"));
const sha = (b) => createHash("sha256").update(b).digest("hex");
const profile = json(new URL("pose-thigh-study/draft-profile.json", assets));
const edits = {
  Jump: [99, "Thigh.R", [[7, 12]]],
  Land: [101, "Arm.L", [[30, 39]]],
  Pose_Check: [
    103,
    "Thigh.L",
    [
      [64, 69],
      [166, 172],
    ],
  ],
};
const routes = [
  ["Dash", "DashToIdle", "Idle"],
  ["Dash", "DashToFall", "AirLand", "Idle"],
  ["Jump", "Fall", "Land", "Idle"],
  ["Idle", "Shoot", "Idle"],
  ["Idle", "Idle"],
  ["Run", "Run"],
  ["Fall", "Fall"],
];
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
  play.advance = (dt) => {
    mixer.update(dt);
    return snapshot(root);
  };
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
const clips = [];
let previous = base.hash;
for (const name of Object.keys(profile.clips)) {
  const clip = draft.clips.get(name);
  const [task, bone, ranges] = edits[name] ?? [];
  const times = bone
    ? clip.tracks.find(
        (t) =>
          t.name === PropertyBinding.sanitizeNodeName(bone) + ".quaternion",
      ).times
    : null;
  const clocks = Array.from(
    { length: Math.round(clip.duration * 60) },
    (_, i) => i / 60,
  );
  clocks.push(clip.duration);
  let different = 0,
    replayed = 0;
  for (const t of clocks) {
    const a = rig(base)(name, t),
      b = rig(draft)(name, t);
    assert.deepEqual(a.muzzle, b.muzzle);
    if (a.hash !== b.hash) {
      assert(
        ranges?.some(([l, r]) => t > times[l] && t < times[r]),
        name + " unexpected difference at " + t,
      );
      different++;
    }
  }
  if (task) {
    const report = json(new URL("ST-22-" + task + "/results.json", qa));
    assert.equal(report.rows.length, { 99: 90, 101: 177, 103: 250 }[task]);
    for (const row of report.rows) {
      assert.equal(row.clipName, name);
      const pose = rig(draft)(name, row.clock.actualSeconds);
      assert.equal(pose.hash, row.trial.positions, row.rowId);
      assert.deepEqual(pose.muzzle, row.trial.muzzle);
      replayed++;
    }
  }
  assert.equal(different, { Jump: 3, Land: 2, Pose_Check: 5 }[name] ?? 0);
  clips.push({ name, frames: clocks.length, different, replayed });
}
for (const [task] of Object.values(edits)) {
  const r = json(new URL("ST-22-" + task + "/results.json", qa));
  assert.equal(previous, r.source);
  previous = r.draft;
}
assert.equal(previous, draft.hash);
const cuts = [];
for (const route of routes)
  for (let i = 1; i < route.length; i++) {
    const from = route[i - 1],
      to = route[i];
    const end = profile.clips[from];
    const src = rig(draft)(from, end),
      dst = rig(draft)(to, 0);
    const distance = gap(src, dst);
    assert.deepEqual(distance, gap(rig(base)(from, end), rig(base)(to, 0)));
    const shared = rig(draft);
    shared(from, end);
    for (const t of [0, 1 / 60]) {
      const cut = t === 0 ? shared(to, 0) : shared.advance(t),
        clean = rig(draft)(to, t);
      assert.equal(cut.hash, clean.hash, from + " -> " + to);
      assert.deepEqual(cut.muzzle, clean.muzzle);
    }
    cuts.push({ from, to, ...distance });
  }
console.log(
  JSON.stringify(
    { three: REVISION, base: base.hash, draft: draft.hash, clips, cuts },
    null,
    2,
  ),
);
