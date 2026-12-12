/** ST78 ephemeral capture probe. Native source Idle@0 only, no new asset or runtime. */
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { clone } from "three/addons/utils/SkeletonUtils.js";
const meta = await (await fetch("/source-data.json")).json();
if (T.REVISION !== "170") throw Error("Three r170 required");
const gltf = await new GLTFLoader().loadAsync("/model.glb");
gltf.scene.updateMatrixWorld(true);
function nodes(root) {
  const result = {};
  root.traverse((n) => {
    result[n.name] = {
      position: n.position.toArray(),
      quaternion: n.quaternion.toArray(),
      scale: n.scale.toArray(),
      matrixWorld: n.matrixWorld.toArray(),
      visible: n.visible,
    };
  });
  return result;
}
function mats(root) {
  const s = new Set();
  root.traverse((n) => {
    for (const m of n.material
      ? Array.isArray(n.material)
        ? n.material
        : [n.material]
      : [])
      s.add(m);
  });
  return [...s];
}
function fingerprint() {
  return JSON.stringify({
    nodes: nodes(gltf.scene),
    clips: gltf.animations.map((c) => ({
      name: c.name,
      duration: c.duration,
      tracks: c.tracks.map((t) => ({
        name: t.name,
        times: Array.from(t.times),
        values: Array.from(t.values),
      })),
    })),
    materials: mats(gltf.scene).map((m) => ({
      name: m.name,
      opacity: m.opacity,
      color: m.color?.toArray(),
      emissive: m.emissive?.toArray(),
      roughness: m.roughness,
      metalness: m.metalness,
    })),
  });
}
const before = fingerprint();
const sourceNames = {};
gltf.scene.traverse((n) => {
  const index = gltf.parser.associations.get(n)?.nodes;
  if (index !== undefined) sourceNames[index] = n.name;
});
let root = clone(gltf.scene),
  mixer,
  action,
  state = "active";
const materialClones = new Map();
root.traverse((n) => {
  if (n.material) {
    const get = (m) => {
      if (!materialClones.has(m)) materialClones.set(m, m.clone());
      return materialClones.get(m);
    };
    n.material = Array.isArray(n.material)
      ? n.material.map(get)
      : get(n.material);
  }
});
const idle = gltf.animations.filter((c) => c.name === "Idle");
if (idle.length !== 1 || idle[0].tracks.length !== 39)
  throw Error("Unique native Idle39 required");
mixer = new T.AnimationMixer(root);
action = mixer.clipAction(idle[0]);
action.reset().setLoop(T.LoopOnce, 1).setEffectiveWeight(1).play();
action.clampWhenFinished = true;
mixer.update(0);
root.updateMatrixWorld(true);
const scene = new T.Scene();
scene.background = new T.Color("#0d2029");
scene.add(new T.HemisphereLight(0xd5f4ff, 0x26302b, 2.5));
const key = new T.DirectionalLight(0xfff2d6, 3);
key.position.set(3, 5, 4);
scene.add(key);
const floor = new T.Mesh(
  new T.PlaneGeometry(14, 14),
  new T.MeshStandardMaterial({ color: 0x163c43, roughness: 0.9 }),
);
floor.rotation.x = -Math.PI / 2;
floor.position.y = -0.025;
scene.add(floor);
const grid = new T.GridHelper(10, 20, 0x2b6670, 0x21444d);
grid.position.y = -0.024;
scene.add(grid);
scene.add(root);
const renderer = new T.WebGLRenderer({
  antialias: true,
  preserveDrawingBuffer: true,
});
renderer.setPixelRatio(1);
renderer.outputColorSpace = T.SRGBColorSpace;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
document.querySelector("#stage").append(renderer.domElement);
const camera = new T.PerspectiveCamera(40, 1, 0.05, 40);
camera.up.set(0, 1, 0);
const body = [],
  forearm = [],
  meshRows = [];
root.traverse((n) => {
  if (!n.isSkinnedMesh) return;
  const a = n.geometry.attributes;
  meshRows.push({ name: n.name, vertices: a.position.count });
  for (let i = 0; i < a.position.count; i++) {
    const p = n
      .getVertexPosition(i, new T.Vector3())
      .applyMatrix4(n.matrixWorld);
    body.push(p);
    let w = 0;
    for (let k = 0; k < 4; k++)
      if (
        n.skeleton.bones[a.skinIndex.getComponent(i, k)].name ===
        sourceNames[meta.forearmLeftIndex]
      )
        w += a.skinWeight.getComponent(i, k);
    if (w > 0.5) forearm.push(p.clone());
  }
});
if (body.length !== 6832 || forearm.length === 0)
  throw Error("Expected original body and Forearm.L weighted vertices");
function box(points) {
  const b = new T.Box3();
  points.forEach((p) => b.expandByPoint(p));
  return {
    min: b.min.toArray(),
    max: b.max.toArray(),
    center: b.getCenter(new T.Vector3()).toArray(),
    size: b.getSize(new T.Vector3()).toArray(),
    vertices: points.length,
  };
}
const bodyBox = box(body),
  forearmBox = box(forearm),
  cutY = forearmBox.min[1] + 0.45 * (forearmBox.max[1] - forearmBox.min[1]);
const band = forearm.filter((p) => p.y <= cutY),
  bandBox = box(band);
const radius = (b) => Math.hypot(...b.size) / 2,
  fullDistance = (radius(bodyBox) / Math.sin(T.MathUtils.degToRad(20))) * 1.08,
  handDistance = Math.max(
    (radius(bandBox) / Math.sin(T.MathUtils.degToRad(20))) * 1.18,
    0.3,
  );
const views = [
  [
    "front-z-plus",
    "Toàn thân · trước +Z",
    [0, 0, 1],
    bodyBox.center,
    fullDistance,
    false,
  ],
  [
    "back-z-minus",
    "Toàn thân · sau −Z",
    [0, 0, -1],
    bodyBox.center,
    fullDistance,
    false,
  ],
  [
    "side-x-plus",
    "Toàn thân · bên +X",
    [1, 0, 0],
    bodyBox.center,
    fullDistance,
    false,
  ],
  [
    "side-x-minus",
    "Toàn thân · bên −X",
    [-1, 0, 0],
    bodyBox.center,
    fullDistance,
    false,
  ],
  [
    "left-hand-front-oblique",
    "Cận cẳng/bàn tay trái · phía trước",
    [1, 0.12, 1],
    bandBox.center,
    handDistance,
    true,
  ],
  [
    "left-hand-rear-oblique",
    "Cận cẳng/bàn tay trái · phía sau",
    [1, 0.12, -1],
    bandBox.center,
    handDistance,
    true,
  ],
].map(([id, label, direction, target, distance, detailCrop]) => ({
  id,
  label,
  direction: new T.Vector3(...direction).normalize().toArray(),
  target: [...target],
  distance,
  detailCrop,
}));
function pose() {
  if (!root) return null;
  root.updateMatrixWorld(true);
  const rawNodes = {};
  for (const index of [...meta.jointIndices, meta.muzzleIndex]) {
    const n = root.getObjectByName(sourceNames[index]);
    rawNodes[meta.rawNodes[index].name] = {
      nodeIndex: index,
      loadedName: n.name,
      isBone: Boolean(n.isBone),
      position: n.position.toArray(),
      quaternion: n.quaternion.toArray(),
      scale: n.scale.toArray(),
      matrixWorld: n.matrixWorld.toArray(),
    };
  }
  return {
    clip: "Idle",
    authoredTimeSeconds: 0,
    globalMixerTime: mixer.time,
    action: {
      name: action.getClip().name,
      time: action.time,
      duration: action.getClip().duration,
      effectiveWeight: action.getEffectiveWeight(),
      effectiveTimeScale: action.getEffectiveTimeScale(),
      enabled: action.enabled,
      paused: action.paused,
      loop: "LoopOnce",
      clampWhenFinished: action.clampWhenFinished,
    },
    rawNodes,
    rootMatrix: root.matrixWorld.toArray(),
    meshRows,
    resources: {
      activeOwnedRenderedRigs: 1,
      liveMixers: 1,
      mixerCachedActions: mixer._actions.length,
      mixerActiveActions: mixer._actions.filter((a) => a.isRunning()).length,
      loadedSourceRigRetained: true,
      geometryClipsSharedReadOnly: true,
      fxLoaded: false,
    },
    sourceUnchanged: before === fingerprint(),
  };
}
function projection(points) {
  const p = points.map((v) => v.clone().project(camera).toArray());
  return {
    vertices: p.length,
    min: [0, 1, 2].map((i) => Math.min(...p.map((v) => v[i]))),
    max: [0, 1, 2].map((i) => Math.max(...p.map((v) => v[i]))),
    inside: p.filter((v) => v.every((x) => x >= -1 && x <= 1)).length,
  };
}
function draw(id) {
  if (state !== "active") throw Error("Probe disposed");
  const v = views.find((v) => v.id === id);
  if (!v) throw Error("Unknown view");
  const target = new T.Vector3().fromArray(v.target);
  camera.position.fromArray(v.direction).multiplyScalar(v.distance).add(target);
  camera.lookAt(target);
  const rect = document.querySelector("#stage").getBoundingClientRect();
  renderer.setSize(rect.width, rect.height, false);
  camera.aspect = rect.width / rect.height;
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
  document.querySelector("#view").textContent =
    v.label +
    " · Idle@0 · nguồn c036e1cf… · " +
    (v.detailCrop
      ? "Cận có cắt thân; không tách mesh hoặc sửa pose."
      : "Cùng pose và ánh sáng; không đo tỉ lệ concept bằng pixel.");
  return structuredClone({
    view: v,
    camera: {
      position: camera.position.toArray(),
      target: v.target,
      quaternion: camera.quaternion.toArray(),
      up: camera.up.toArray(),
      fov: camera.fov,
      near: camera.near,
      far: camera.far,
      aspect: camera.aspect,
    },
    viewport: {
      width: rect.width,
      height: rect.height,
      devicePixelRatio,
      renderPixelRatio: renderer.getPixelRatio(),
    },
    projection: {
      body: projection(body),
      forearmLeft: projection(forearm),
      lowerForearmBand: projection(band),
    },
    pose: pose(),
  });
}
function dispose() {
  if (state === "active") {
    mixer.stopAllAction();
    mixer.uncacheRoot(root);
    const cachedActionsAfterUncache = mixer._actions.length;
    root.removeFromParent();
    for (const m of materialClones.values()) m.dispose();
    root = mixer = action = null;
    state = "disposed";
    renderer.dispose();
    return {
      state,
      activeOwnedRenderedRigs: 0,
      liveMixers: 0,
      cachedActionsAfterUncache,
      sourceUnchanged: before === fingerprint(),
      sourceAndSceneResourcesRetainedUntilPageClose: true,
    };
  }
  return { state };
}
window.idleProbe78 = {
  draw,
  inspect: () => structuredClone(pose()),
  framing: () =>
    structuredClone({
      body: bodyBox,
      forearmLeft: forearmBox,
      lowerForearmBand: bandBox,
      bandRule: {
        boneRaw: "Forearm.L",
        boneLoaded: sourceNames[meta.forearmLeftIndex],
        dominantWeightGreaterThan: 0.5,
        worldYAtMost: cutY,
        lowerFraction: 0.45,
        meaning: "FRAMING_HEURISTIC_NOT_ANATOMICAL_SEGMENT_OR_FINGER_PROOF",
      },
      fullDistance,
      handDistance,
      views,
    }),
  dispose,
};
window.idleProbe78Ready = true;
draw("front-z-plus");
