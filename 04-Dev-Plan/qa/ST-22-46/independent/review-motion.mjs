// Independent, read-only audit. Writes only the requested JSON report.
// node review-motion.mjs /path/to/repo /path/to/library.glb /path/to/report.json
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { join, resolve, relative } from "node:path";
import { pathToFileURL } from "node:url";

const [repoArg, libraryArg, reportArg] = process.argv.slice(2);
assert.ok(
  repoArg && libraryArg && reportArg,
  "Supply repo, library GLB and report output",
);
const repo = resolve(repoArg),
  libraryFile = resolve(libraryArg),
  reportFile = resolve(reportArg);
const prefix = "05-Assets/prototype-3d/review/kai-unit-k/";
const sourcePaths = [
  "rig-v1/Unit-K-Rig.glb",
  "run-v1/Unit-K-Run.glb",
  "jump-v1/Unit-K-Jump.glb",
  "dash-v1/Unit-K-Dash.glb",
  "air-v1/Unit-K-Air.glb",
].map((p) => prefix + p);
assert.ok(
  ![libraryFile, ...sourcePaths.map((p) => join(repo, p))].includes(reportFile),
  "Report must not overwrite assets",
);
const THREE = await import(
  pathToFileURL(join(repo, "game/node_modules/three/build/three.module.js"))
);
const { GLTFLoader } = await import(
  pathToFileURL(
    join(repo, "game/node_modules/three/examples/jsm/loaders/GLTFLoader.js"),
  )
);
assert.equal(THREE.REVISION, "170");
const sha = (b) => createHash("sha256").update(b).digest("hex");
const expectedClips = [
  "Pose_Check",
  "Run",
  "Jump",
  "Dash",
  "DashToIdle",
  "Idle",
  "DashToFall",
  "AirLand",
];

function raw(file) {
  const bytes = readFileSync(file);
  assert.equal(bytes.readUInt32LE(0), 0x46546c67);
  assert.equal(bytes.readUInt32LE(4), 2);
  assert.equal(bytes.readUInt32LE(8), bytes.length);
  assert.equal(bytes.readUInt32LE(16), 0x4e4f534a);
  const jsonLength = bytes.readUInt32LE(12);
  const doc = JSON.parse(bytes.subarray(20, 20 + jsonLength).toString());
  assert.equal(bytes.readUInt32LE(24 + jsonLength), 0x004e4942);
  const bin = bytes.subarray(28 + jsonLength);
  assert.equal(doc.buffers.length, 1);
  assert.ok(
    !doc.buffers[0].uri && (doc.images ?? []).every((image) => !image.uri),
    "Embedded resources only",
  );
  assert.ok(doc.buffers[0].byteLength <= bin.length);
  const names = doc.nodes.map((node) => node.name);
  assert.equal(new Set(names).size, names.length);
  const parents = {};
  doc.nodes.forEach((node) =>
    (node.children ?? []).forEach((index) => {
      assert.ok(
        !Object.hasOwn(parents, names[index]),
        "Node must have one parent",
      );
      parents[names[index]] = node.name;
    }),
  );
  function accessor(index) {
    const a = doc.accessors[index],
      view = doc.bufferViews[a.bufferView];
    assert.ok(!a.sparse && view.buffer === 0);
    const components = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }[
      a.type
    ];
    const size =
      { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 }[
        a.componentType
      ] * components;
    assert.ok(size > 0);
    const stride = view.byteStride ?? size,
      offset = (view.byteOffset ?? 0) + (a.byteOffset ?? 0);
    const chunks = [];
    for (let i = 0; i < a.count; i++) {
      assert.ok(offset + i * stride + size <= bin.length);
      chunks.push(
        bin.subarray(offset + i * stride, offset + i * stride + size),
      );
    }
    return {
      type: a.type,
      count: a.count,
      componentType: a.componentType,
      bytes: Buffer.concat(chunks),
    };
  }
  return { file, bytes, doc, names, parents, accessor, sha256: sha(bytes) };
}
async function parsed(value) {
  const { bytes } = value;
  const gltf = await new GLTFLoader().parseAsync(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
    "",
  );
  gltf.scene.updateMatrixWorld(true);
  const meshes = [];
  gltf.scene.traverse((node) => {
    if (node.isSkinnedMesh) meshes.push(node);
  });
  meshes.sort((a, b) => a.material.name.localeCompare(b.material.name));
  const defaults = [];
  gltf.scene.traverse((node) =>
    defaults.push([
      node,
      node.position.clone(),
      node.quaternion.clone(),
      node.scale.clone(),
    ]),
  );
  return {
    ...gltf,
    meshes,
    defaults,
    mixer: new THREE.AnimationMixer(gltf.scene),
  };
}
function start(value, name) {
  value.mixer.stopAllAction();
  for (const [node, p, q, s] of value.defaults) {
    node.position.copy(p);
    node.quaternion.copy(q);
    node.scale.copy(s);
  }
  const clip = value.animations.find((clip) => clip.name === name);
  assert.ok(clip, `Clip ${name} unavailable`);
  const action = value.mixer
    .clipAction(clip)
    .reset()
    .setLoop(THREE.LoopOnce, 1);
  action.clampWhenFinished = true;
  action.play();
  return clip;
}
function at(value, time) {
  value.mixer.setTime(time);
  value.scene.updateMatrixWorld(true);
  value.meshes.forEach((mesh) => mesh.skeleton.update());
}
const sourceRaw = sourcePaths.map((path) => raw(join(repo, path)));
const candidateRaw = raw(libraryFile),
  base = sourceRaw[0];
const library = await parsed(candidateRaw);
assert.deepEqual(
  library.animations.map((clip) => clip.name).sort(),
  [...expectedClips].sort(),
);
assert.deepEqual(
  candidateRaw.doc.nodes,
  base.doc.nodes,
  "Packed library must preserve base rig node defaults/hierarchy",
);
assert.deepEqual(
  candidateRaw.doc.meshes,
  base.doc.meshes,
  "Packed library uses base mesh",
);
assert.deepEqual(
  candidateRaw.doc.skins,
  base.doc.skins,
  "Packed library uses base skin",
);
for (const primitive of base.doc.meshes.flatMap((mesh) => mesh.primitives)) {
  for (const index of [
    ...Object.values(primitive.attributes),
    primitive.indices,
  ]) {
    assert.deepEqual(
      candidateRaw.accessor(index),
      base.accessor(index),
      "Base mesh buffers changed",
    );
  }
}
const baseline = sourcePaths
  .concat(["game/public/assets/prototype3d/kai.glb"])
  .map((path) => {
    const current = readFileSync(join(repo, path));
    const committed = execFileSync("git", ["show", `HEAD:${path}`], {
      cwd: repo,
      maxBuffer: 32 * 1024 * 1024,
    });
    assert.equal(
      sha(current),
      sha(committed),
      `Original differs from HEAD: ${path}`,
    );
    return { path, sha256: sha(current), unchangedFromHEAD: true };
  });
const sources = [],
  clips = [];
let totalVertices = 0;
const va = new THREE.Vector3(),
  vb = new THREE.Vector3();
function correspond(a, b) {
  const pa = a.geometry.attributes.position,
    pb = b.geometry.attributes.position;
  const weights = (mesh, index) => {
    const j = mesh.geometry.attributes.skinIndex,
      w = mesh.geometry.attributes.skinWeight;
    const values = new Map();
    for (let k = 0; k < 4; k++) {
      const weight = w.array[index * 4 + k];
      if (weight) values.set(j.array[index * 4 + k], weight);
    }
    return JSON.stringify([...values].sort((x, y) => x[0] - y[0]));
  };
  const position = (attribute, index) =>
    new THREE.Vector3().fromBufferAttribute(attribute, index);
  const buckets = new Map(),
    quantum = 0.00001;
  const grid = (p) =>
    [p.x, p.y, p.z].map((value) => Math.round(value / quantum));
  const targetWeights = [],
    canonical = [];
  for (let i = 0; i < pb.count; i++) {
    const p = position(pb, i),
      key = grid(p).join(",");
    const bucket = buckets.get(key) ?? [];
    bucket.push(i);
    buckets.set(key, bucket);
    targetWeights.push(weights(b, i));
    canonical.push(key + ":" + targetWeights[i]);
  }
  const indices = [],
    errors = [];
  for (let i = 0; i < pa.count; i++) {
    const p = position(pa, i),
      [x, y, z] = grid(p),
      weight = weights(a, i);
    let closest = -1,
      distance = Infinity;
    for (let dx = -1; dx <= 1; dx++)
      for (let dy = -1; dy <= 1; dy++)
        for (let dz = -1; dz <= 1; dz++) {
          for (const j of buckets.get([x + dx, y + dy, z + dz].join(",")) ??
            []) {
            if (weight !== targetWeights[j]) continue;
            const delta = p.distanceTo(position(pb, j));
            if (delta < distance) {
              distance = delta;
              closest = j;
            }
          }
        }
    assert.ok(
      closest >= 0 && distance < quantum,
      `No bind-position/skin match: ${a.material.name} vertex ${i}, nearest ${distance}`,
    );
    indices.push(closest);
    errors.push(distance);
  }
  function faces(mesh, mapping) {
    const index = mesh.geometry.index.array,
      result = [];
    for (let i = 0; i < index.length; i += 3) {
      const labels = [0, 1, 2].map(
        (j) => canonical[mapping ? mapping[index[i + j]] : index[i + j]],
      );
      // Reordering triangles or their start corner is allowed, reversing winding is not.
      result.push(
        [
          labels.join("|"),
          [labels[1], labels[2], labels[0]].join("|"),
          [labels[2], labels[0], labels[1]].join("|"),
        ].sort()[0],
      );
    }
    return result.sort();
  }
  assert.ok(
    JSON.stringify(faces(a, indices)) === JSON.stringify(faces(b, null)),
    `Geometric triangle topology/winding differs: ${a.material.name}`,
  );
  return { indices, maxBindPositionError: Math.max(...errors) };
}
for (const source of sourceRaw) {
  assert.deepEqual(source.parents, base.parents);
  assert.equal(source.doc.skins.length, 1);
  const joints = source.doc.skins[0].joints.map((index) => source.names[index]);
  const baseJoints = base.doc.skins[0].joints.map((index) => base.names[index]);
  assert.deepEqual(joints, baseJoints);
  assert.equal(joints.length, 13);
  assert.deepEqual(
    source.accessor(source.doc.skins[0].inverseBindMatrices),
    base.accessor(base.doc.skins[0].inverseBindMatrices),
  );
  const loaded = await parsed(source);
  assert.equal(loaded.meshes.length, library.meshes.length);
  const mappings = [];
  for (let i = 0; i < loaded.meshes.length; i++) {
    const a = loaded.meshes[i],
      b = library.meshes[i];
    assert.equal(a.material.name, b.material.name);
    assert.equal(
      a.geometry.attributes.position.count,
      b.geometry.attributes.position.count,
    );
    mappings.push(correspond(a, b));
  }
  sources.push({
    file: relative(repo, source.file),
    sha256: source.sha256,
    joints,
    inverseBindExact: true,
    geometricTopologyAndWindingPreserved: true,
    matchedSkinWeightsExact: true,
    maxBindPositionErrorMeters: Math.max(
      ...mappings.map((mapping) => mapping.maxBindPositionError),
    ),
    vertexOrderMayDiffer: true,
  });
  for (const animation of source.doc.animations) {
    const packed = candidateRaw.doc.animations.find(
      (value) => value.name === animation.name,
    );
    const key = (rawValue, channel) =>
      `${rawValue.names[channel.target.node]}.${channel.target.path}`;
    const channelKeys = animation.channels.map((channel) =>
      key(source, channel),
    );
    assert.equal(channelKeys.length, 39);
    assert.equal(new Set(channelKeys).size, 39);
    for (const joint of joints)
      for (const path of ["translation", "rotation", "scale"])
        assert.ok(channelKeys.includes(`${joint}.${path}`));
    for (const channel of animation.channels) {
      const match = packed.channels.find(
        (candidate) => key(candidateRaw, candidate) === key(source, channel),
      );
      assert.ok(match);
      const a = animation.samplers[channel.sampler],
        b = packed.samplers[match.sampler];
      assert.equal(a.interpolation ?? "LINEAR", b.interpolation ?? "LINEAR");
      assert.deepEqual(
        source.accessor(a.input),
        candidateRaw.accessor(b.input),
      );
      assert.deepEqual(
        source.accessor(a.output),
        candidateRaw.accessor(b.output),
      );
    }
    const original = start(loaded, animation.name),
      target = start(library, animation.name);
    assert.equal(original.duration, target.duration);
    const keys = [
      ...new Set(original.tracks.flatMap((track) => Array.from(track.times))),
    ].sort((a, b) => a - b);
    const times = [
      ...new Set([
        0,
        original.duration,
        ...keys,
        ...keys.slice(1).map((time, index) => (time + keys[index]) / 2),
      ]),
    ].sort((a, b) => a - b);
    let maxVertexError = 0,
      maxSocketError = 0,
      maxSocketAxisError = 0,
      comparisons = 0;
    for (const time of times) {
      at(loaded, time);
      at(library, time);
      const aSocket = loaded.scene.getObjectByName("Muzzle"),
        bSocket = library.scene.getObjectByName("Muzzle");
      maxSocketError = Math.max(
        maxSocketError,
        aSocket.getWorldPosition(va).distanceTo(bSocket.getWorldPosition(vb)),
      );
      const aAxis = new THREE.Vector3(0, 1, 0).transformDirection(
          aSocket.matrixWorld,
        ),
        bAxis = new THREE.Vector3(0, 1, 0).transformDirection(
          bSocket.matrixWorld,
        );
      maxSocketAxisError = Math.max(
        maxSocketAxisError,
        aAxis.distanceTo(bAxis),
      );
      for (let i = 0; i < loaded.meshes.length; i++) {
        const a = loaded.meshes[i],
          b = library.meshes[i];
        for (
          let vertex = 0;
          vertex < a.geometry.attributes.position.count;
          vertex++
        ) {
          a.getVertexPosition(vertex, va).applyMatrix4(a.matrixWorld);
          b.getVertexPosition(mappings[i].indices[vertex], vb).applyMatrix4(
            b.matrixWorld,
          );
          maxVertexError = Math.max(maxVertexError, va.distanceTo(vb));
          comparisons++;
        }
      }
    }
    assert.ok(
      maxVertexError < 0.00001,
      `${animation.name} full posed mesh differs ${maxVertexError}m`,
    );
    assert.ok(
      maxSocketError < 0.00001 && maxSocketAxisError < 0.00001,
      `${animation.name} socket differs`,
    );
    totalVertices += comparisons;
    clips.push({
      name: animation.name,
      source: relative(repo, source.file),
      duration: original.duration,
      channels: 39,
      rawSamplerBytesAndInterpolationExact: true,
      samples: times.length,
      vertexComparisons: comparisons,
      maxVertexErrorMeters: maxVertexError,
      maxSocketErrorMeters: maxSocketError,
      maxSocketAxisVectorError: maxSocketAxisError,
    });
  }
}
for (const item of baseline)
  assert.equal(
    sha(readFileSync(join(repo, item.path))),
    item.sha256,
    "Original changed during audit",
  );
const report = {
  status: "PASS_INDEPENDENT_SOURCE_PRESERVATION_REVIEW",
  scope:
    "Independent raw skin/hierarchy/topology/track audit plus all skinned vertices and muzzle at source keys and interpolation midpoints. Review-only recovered assets.",
  sourceCommit: execFileSync("git", ["rev-parse", "HEAD"], {
    cwd: repo,
    encoding: "utf8",
  }).trim(),
  threeRevision: THREE.REVISION,
  librarySha256: candidateRaw.sha256,
  originalFiles: baseline,
  sources,
  clips,
  totalSamples: clips.reduce((sum, clip) => sum + clip.samples, 0),
  totalVertexComparisons: totalVertices,
  missingRuntimeClips: ["Fall", "Land", "Shoot"],
  limitations: [
    "No retarget or newly authored motion",
    "No Tripo result",
    "Loop, transition, foot-contact and gameplay acceptance are separate",
    "No runtime model or source asset modified",
  ],
};
writeFileSync(reportFile, JSON.stringify(report, null, 2) + "\n");
console.log(
  JSON.stringify({
    status: report.status,
    totalSamples: report.totalSamples,
    totalVertexComparisons: totalVertices,
    maxVertexErrorMeters: Math.max(
      ...clips.map((clip) => clip.maxVertexErrorMeters),
    ),
    report: reportFile,
  }),
);
