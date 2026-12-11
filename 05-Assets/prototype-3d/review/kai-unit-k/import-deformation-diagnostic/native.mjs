// Actual installed Three r170 CPU deformation; no renderer, runtime, events or network.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { pathToFileURL } from "node:url";
const [repo, out, transient, mode] = process.argv.slice(2);
const moduleRoot = path.join(repo, "game/node_modules/three");
const THREE = await import(
  pathToFileURL(path.join(moduleRoot, "build/three.module.js"))
);
const { GLTFLoader } = await import(
  pathToFileURL(path.join(moduleRoot, "examples/jsm/loaders/GLTFLoader.js"))
);
const { clone } = await import(
  pathToFileURL(path.join(moduleRoot, "examples/jsm/utils/SkeletonUtils.js"))
);
if (THREE.REVISION !== "170") throw Error("Unexpected Three version");
const source = JSON.parse(fs.readFileSync(path.join(out, "source.json"))),
  plan = JSON.parse(fs.readFileSync(path.join(out, "plan.json")));
const raw = fs.readFileSync(path.join(repo, plan.sourcePins.glbPath));
const hash = (b) => crypto.createHash("sha256").update(b).digest("hex");
if (hash(raw) !== plan.sourcePins.glbSha256) throw Error("GLB hash mismatch");
globalThis.ProgressEvent ??= class ProgressEvent {
  constructor(type, init = {}) {
    this.type = type;
    Object.assign(this, init);
  }
};
const gltf = await new GLTFLoader().parseAsync(
  raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength),
  "",
);
const v = new THREE.Vector3();
const points = (meshes) => {
  const p = [];
  for (const m of meshes)
    for (let i = 0; i < m.geometry.attributes.position.count; i++) {
      m.getVertexPosition(i, v);
      v.applyMatrix4(m.matrixWorld);
      p.push(v.x, -v.z, v.y);
    }
  return p;
};
const asBuffer = (a) => {
  const b = Buffer.alloc(a.length * 8);
  a.forEach((x, i) => b.writeDoubleLE(x, i * 8));
  return b;
};
const state = (root) => {
  const a = [];
  root.traverse((o) =>
    a.push({
      name: o.name,
      type: o.type,
      association: o.userData.st81Association ?? null,
      parentName: o.parent?.name ?? null,
      parentAssociation: o.parent?.userData.st81Association ?? null,
      matrixWorld: o.matrixWorld.toArray(),
      position: o.position.toArray(),
      quaternion: o.quaternion.toArray(),
      scale: o.scale.toArray(),
      morphTargetInfluences: o.morphTargetInfluences ?? null,
    }),
  );
  return a;
};
const meshesOf = (root, original = false) => {
  const a = [];
  root.traverse((o) => {
    if (o.isMesh) {
      const assoc = original
        ? gltf.parser.associations.get(o)
        : o.userData.st81Association;
      if (assoc?.meshes === 0 && Number.isInteger(assoc.primitives))
        a.push([assoc.primitives, o]);
    }
  });
  a.sort((a, b) => a[0] - b[0]);
  if (a.length !== 6 || a.some(([p], i) => p !== i))
    throw Error("Native primitive associations incomplete");
  return a.map((x) => x[1]);
};
gltf.scene.traverse((o) => {
  const a = gltf.parser.associations.get(o);
  if (a) o.userData.st81Association = structuredClone(a);
});
gltf.scene.updateMatrixWorld(true);
gltf.scene.traverse((o) => {
  if (o.isSkinnedMesh) o.skeleton.update();
});
const originalMeshes = meshesOf(gltf.scene, true);
const preflight = {
  node: process.version,
  three: JSON.parse(fs.readFileSync(path.join(moduleRoot, "package.json")))
    .version,
  revision: THREE.REVISION,
  method:
    "GLTFLoader.parseAsync actual source; SkeletonUtils.clone per row; AnimationMixer one action; SkinnedMesh.getVertexPosition then matrixWorld; C applied once",
  files: Object.fromEntries(
    [
      "build/three.module.js",
      "src/animation/AnimationMixer.js",
      "src/animation/AnimationAction.js",
      "src/objects/SkinnedMesh.js",
      "examples/jsm/loaders/GLTFLoader.js",
      "examples/jsm/utils/SkeletonUtils.js",
    ].map((f) => [f, hash(fs.readFileSync(path.join(moduleRoot, f)))]),
  ),
  primitives: originalMeshes.map((m, i) => ({
    primitive: i,
    name: m.name,
    type: m.type,
    count: m.geometry.attributes.position.count,
    association: gltf.parser.associations.get(m),
    indexDigest: hash(asBuffer(Array.from(m.geometry.index.array))),
    worldMatrix: m.matrixWorld.toArray(),
    bindMatrix: m.bindMatrix.toArray(),
    bindMatrixInverse: m.bindMatrixInverse.toArray(),
    attributeF64Sha256: {
      POSITION: hash(
        asBuffer(Array.from(m.geometry.attributes.position.array)),
      ),
      JOINTS_0: hash(
        asBuffer(Array.from(m.geometry.attributes.skinIndex.array)),
      ),
      WEIGHTS_0: hash(
        asBuffer(Array.from(m.geometry.attributes.skinWeight.array)),
      ),
    },
    skinIndexType: m.geometry.attributes.skinIndex.array.constructor.name,
    skinWeightType: m.geometry.attributes.skinWeight.array.constructor.name,
    morphAttributes: Object.keys(m.geometry.morphAttributes),
  })),
  referenceState: state(gltf.scene),
  clips: gltf.animations.map((c) => ({
    name: c.name,
    duration: c.duration,
    tracks: c.tracks.map((t) => ({
      name: t.name,
      valueType: t.ValueTypeName,
      times: Array.from(t.times),
      interpolation:
        t.getInterpolation() ?? "GLTFCubicSpline custom interpolant",
      valueSize: t.getValueSize(),
      createInterpolantName: t.createInterpolant.name,
    })),
  })),
  socket: {
    rawNode: 1,
    name: "Muzzle",
    parentRawNode: 2,
    parentName: "Forearm.R",
    loadedName: gltf.scene.getObjectByName("Muzzle")?.name,
    loadedParent: gltf.scene.getObjectByName("Muzzle")?.parent?.name,
  },
  events: "No listeners/cue dispatch; metadata only",
};
fs.writeFileSync(
  path.join(transient, "native-reference.f64"),
  asBuffer(points(originalMeshes)),
);
fs.writeFileSync(
  path.join(out, "native-preflight.json"),
  JSON.stringify(preflight, null, 2) + "\n",
);
if (mode === "preflight") process.exit(0);
const fd = fs.openSync(path.join(transient, "native.f64"), "wx"),
  rows = [];
try {
  for (const c of source.clips) {
    const clip = gltf.animations.find((a) => a.name === c.name);
    if (!clip || clip.duration !== c.end) throw Error("Clip duration mismatch");
    for (const phase of plan.grid.phases) {
      const root = clone(gltf.scene),
        meshes = meshesOf(root),
        mixer = new THREE.AnimationMixer(root),
        action = mixer.clipAction(clip);
      const t = c.start + ((c.end - c.start) * phase.n) / phase.d;
      mixer.time = 0;
      mixer.timeScale = 1;
      action.reset();
      action.time = 0;
      action.timeScale = 1;
      action.enabled = true;
      action.paused = false;
      action.setEffectiveWeight(1);
      action.setEffectiveTimeScale(1);
      action.setLoop(THREE.LoopOnce, 1);
      action.clampWhenFinished = true;
      action.play();
      mixer.update(t);
      root.updateMatrixWorld(true);
      root.traverse((o) => {
        if (o.isSkinnedMesh) o.skeleton.update();
      });
      const a = points(meshes),
        buf = asBuffer(a),
        muzzle = root.getObjectByName("Muzzle");
      muzzle.getWorldPosition(v);
      const ss = state(root);
      rows.push({
        rowId: c.name + "::" + phase.id,
        t,
        vertexCount: a.length / 3,
        positionSha256: hash(buf),
        finite: a.every(Number.isFinite),
        mixer: {
          time: mixer.time,
          timeScale: mixer.timeScale,
          activeActions: mixer.stats.actions.inUse,
        },
        action: {
          time: action.time,
          timeScale: action.timeScale,
          effectiveTimeScale: action.getEffectiveTimeScale(),
          effectiveWeight: action.getEffectiveWeight(),
          enabled: action.enabled,
          paused: action.paused,
          loop: action.loop,
          repetitions: action.repetitions,
          clampWhenFinished: action.clampWhenFinished,
        },
        meshWorldMatrices: meshes.map((m) => m.matrixWorld.toArray()),
        deformationStateSha256: hash(Buffer.from(JSON.stringify(ss))),
        skeletonBoneMatricesSha256: meshes.map((m) =>
          hash(Buffer.from(m.skeleton.boneMatrices.buffer)),
        ),
        muzzleOrigin: [v.x, -v.z, v.y],
        muzzleWorldMatrixNative: muzzle.matrixWorld.toArray(),
      });
      fs.writeSync(fd, buf);
      mixer.stopAllAction();
      mixer.uncacheAction(clip, root);
      mixer.uncacheRoot(root);
    }
  }
} finally {
  fs.closeSync(fd);
}
fs.writeFileSync(
  path.join(out, "native-rows.json"),
  JSON.stringify(rows, null, 2) + "\n",
);
