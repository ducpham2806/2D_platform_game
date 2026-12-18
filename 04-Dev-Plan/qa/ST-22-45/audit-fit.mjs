// Review-only audit using the game's actual Three.js GLTFLoader, without a browser.
// node audit-fit.mjs --game /path/to/repo/game --fit /path/to/fit-study --out report.json
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve, relative } from "node:path";
import { pathToFileURL } from "node:url";

const args = process.argv.slice(2);
const options = {};
while (args.length) {
  const key = args.shift();
  assert.ok(
    ["--game", "--fit", "--out"].includes(key),
    `Unknown option ${key}`,
  );
  assert.ok(args.length, `Missing value for ${key}`);
  options[key.slice(2)] = resolve(args.shift());
}
assert.ok(
  options.game && options.fit && options.out,
  "Provide --game, --fit and --out",
);
const repo = dirname(options.game);
const source = join(repo, "05-Assets/prototype-3d/review/kai-unit-k");
const THREE = await import(
  pathToFileURL(join(options.game, "node_modules/three/build/three.module.js"))
);
const { GLTFLoader } = await import(
  pathToFileURL(
    join(options.game, "node_modules/three/examples/jsm/loaders/GLTFLoader.js"),
  )
);
assert.equal(THREE.REVISION, "170", "Use the reviewed game Three.js version");
const sha = (data) => createHash("sha256").update(data).digest("hex");
const round = (n) => Math.round(n * 1e8) / 1e8;
const vector = (v) => v.toArray().map(round);
const axis = (object, direction) =>
  new THREE.Vector3(...direction).transformDirection(object.matrixWorld);
function update(scene) {
  scene.updateMatrixWorld(true);
  scene.traverse((object) => {
    if (object.isSkinnedMesh) object.skeleton.update();
  });
}
async function load(file) {
  const bytes = readFileSync(file);
  assert.equal(bytes.readUInt32LE(0), 0x46546c67, "Expected GLB magic");
  assert.equal(bytes.readUInt32LE(4), 2, "Expected glTF 2");
  assert.equal(
    bytes.readUInt32LE(8),
    bytes.length,
    "GLB declared length differs from complete file",
  );
  assert.equal(bytes.readUInt32LE(16), 0x4e4f534a, "Expected JSON chunk first");
  const json = JSON.parse(
    bytes.subarray(20, 20 + bytes.readUInt32LE(12)).toString("utf8"),
  );
  assert.ok(
    (json.buffers ?? []).every((buffer) => !buffer.uri),
    "Audit requires embedded buffers",
  );
  assert.ok(
    (json.images ?? []).every((image) => !image.uri),
    "Audit forbids external image requests",
  );
  const gltf = await new GLTFLoader().parseAsync(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
    "",
  );
  update(gltf.scene);
  return { ...gltf, file, sha256: sha(bytes) };
}
function meshPoints(root) {
  const result = [];
  root.traverse((object) => {
    if (!object.isMesh) return;
    assert.ok(
      !Array.isArray(object.material),
      "Expected GLTFLoader primitive mesh",
    );
    for (
      let index = 0;
      index < object.geometry.attributes.position.count;
      index++
    ) {
      const point = object
        .getVertexPosition(index, new THREE.Vector3())
        .applyMatrix4(object.matrixWorld);
      result.push({ point, material: object.material.name, mesh: object.name });
    }
  });
  return result;
}
function summary(gltf) {
  const bones = new Set();
  let skinnedMeshes = 0;
  gltf.scene.traverse((object) => {
    if (object.isSkinnedMesh) {
      skinnedMeshes++;
      for (const bone of object.skeleton.bones) bones.add(bone.uuid);
    }
  });
  const bounds = new THREE.Box3();
  for (const { point } of meshPoints(gltf.scene)) bounds.expandByPoint(point);
  return {
    file: gltf.file,
    sha256: gltf.sha256,
    rootNodes: gltf.scene.children.map((object) => object.name),
    joints: bones.size,
    skinnedMeshes,
    bounds: {
      min: vector(bounds.min),
      max: vector(bounds.max),
      size: vector(bounds.getSize(new THREE.Vector3())),
    },
    clips: gltf.animations.map((clip) => ({
      name: clip.name,
      duration: round(clip.duration),
      tracks: clip.tracks.length,
    })),
  };
}
const sourceFiles = [
  join(source, "rig-v1/Unit-K-Rig.glb"),
  join(source, "rig-v1/Unit-K-Rig.blend"),
  join(source, "ohmygame-inputs/vfx/Unit-K-MuzzleBurst.glb"),
  join(source, "ohmygame-inputs/vfx/Unit-K-DashWake.glb"),
  join(options.game, "public/assets/prototype3d/kai.glb"),
];
const originalFiles = sourceFiles.map((file) => {
  const path = relative(repo, file);
  const current = sha(readFileSync(file));
  const committed = sha(
    execFileSync("git", ["show", `HEAD:${path}`], {
      cwd: repo,
      maxBuffer: 32 * 1024 * 1024,
    }),
  );
  assert.equal(current, committed, `Original changed: ${path}`);
  return { path, sha256: current, unchangedFromHEAD: true };
});
const rig = await load(sourceFiles[0]);
const muzzle = rig.scene.getObjectByName("Muzzle");
assert.ok(muzzle, "Missing original Muzzle socket");
assert.equal(
  muzzle.parent.name,
  "ForearmR",
  "GLTFLoader sanitizes raw Forearm.R to ForearmR",
);
const position = muzzle.getWorldPosition(new THREE.Vector3());
const elbow = muzzle.parent.getWorldPosition(new THREE.Vector3());
const barrel = position.clone().sub(elbow).normalize();
const muzzleY = axis(muzzle, [0, 1, 0]);
const muzzleZ = axis(muzzle, [0, 0, 1]);
assert.ok(
  barrel.dot(muzzleY) > 0.99999,
  "Recovered socket +Y must follow barrel",
);
assert.ok(
  Math.abs(barrel.dot(muzzleZ)) < 0.00001,
  "Recovered socket +Z is perpendicular to barrel",
);
const inverse = muzzle.matrixWorld.clone().invert();
const near = meshPoints(rig.scene)
  .filter(({ point }) => point.distanceTo(position) < 0.13)
  .map(({ point, ...rest }) => ({
    ...rest,
    local: point.clone().applyMatrix4(inverse),
  }));
const lip = near.filter((point) => /Petrol|Porcelain/.test(point.material));
assert.ok(
  lip.length >= 16,
  "Need physical rim vertices, not only socket metadata",
);
assert.ok(
  lip.every((point) => Math.abs(point.local.y) < 0.00001),
  "Socket must be on actual barrel rim plane",
);
const carbon = near.filter((point) => /Recess/.test(point.material));
assert.ok(
  Math.min(...carbon.map((point) => point.local.y)) < -0.05,
  "Carbon recess must sit behind exit",
);
const aperture = {
  muzzlePosition: vector(position),
  elbowPosition: vector(elbow),
  barrelDirection: vector(barrel),
  muzzleLocalY: vector(muzzleY),
  muzzleLocalZ: vector(muzzleZ),
  rimVertexCount: lip.length,
  maxRimPlaneErrorMeters: Math.max(
    ...lip.map((point) => Math.abs(point.local.y)),
  ),
  recessBackMeters: Math.min(...carbon.map((point) => point.local.y)),
  requiredCorrection:
    "VFX glTF +Z maps to recovered socket local +Y; use local Rx(-pi/2) on an unanimated wrapper.",
};

function sample(gltf, clipName, time, inspect) {
  const clip = gltf.animations.find((value) => value.name === clipName);
  assert.ok(clip, `Missing ${clipName} in ${gltf.file}`);
  const mixer = new THREE.AnimationMixer(gltf.scene);
  const action = mixer.clipAction(clip);
  action.setLoop(THREE.LoopOnce, 1);
  action.clampWhenFinished = true;
  action.play();
  mixer.setTime(time);
  update(gltf.scene);
  const result = inspect();
  mixer.stopAllAction();
  update(gltf.scene);
  return result;
}
const fit = await load(join(options.fit, "Unit-K-VFX-fit-study.glb"));
const flashSource = await load(sourceFiles[2]);
const dashSource = await load(sourceFiles[3]);
const fitSummary = summary(fit);
assert.equal(
  fitSummary.joints,
  13,
  "Recovered character must retain 13 skin joints",
);
assert.deepEqual(fit.animations.map((value) => value.name).sort(), [
  "DashWake",
  "MuzzleBurst",
  "Pose_Check",
]);
const originalClips = [rig, flashSource, dashSource].flatMap(
  (value) => value.animations,
);
for (const clip of fit.animations) {
  const original = originalClips.find((value) => value.name === clip.name);
  assert.ok(
    original && Math.abs(clip.duration - original.duration) < 0.00001,
    `${clip.name} duration changed`,
  );
}
const fitMuzzle = fit.scene.getObjectByName("Muzzle");
const mount = fit.scene.getObjectByName("Fit_MuzzleMount");
const flash = fit.scene.getObjectByName("UnitK_MuzzleVFX");
const feet = fit.scene.getObjectByName("Fit_DashFeet");
const dash = fit.scene.getObjectByName("UnitK_DashVFX");
assert.ok(
  fitMuzzle && mount && flash && feet && dash,
  "Missing fit attachment nodes",
);
assert.equal(mount.parent, fitMuzzle);
assert.equal(flash.parent, mount);
assert.equal(dash.parent, feet);
assert.equal(feet.parent.name, "Unit-K");
assert.equal(fitMuzzle.parent.name, "ForearmR");
assert.ok(
  Math.abs(mount.position.y - 0.002) < 0.00001,
  "Flash clearance must be 2 mm",
);
assert.ok(
  Math.hypot(mount.position.x, mount.position.z) < 0.00001,
  "Flash mount must be centered",
);
assert.ok(
  Math.hypot(feet.position.x, feet.position.z) < 0.00001,
  "Dash must be centered at feet",
);
assert.ok(
  Math.abs(feet.position.y - 0.002) < 0.00001,
  "Dash foot anchor must sit 2 mm above ground",
);
const muzzleSamples = [];
for (let frame = 0; frame <= 45; frame++) {
  const time = frame / 30;
  const original = sample(rig, "Pose_Check", time, () => ({
    position: muzzle.getWorldPosition(new THREE.Vector3()),
    forward: axis(muzzle, [0, 1, 0]),
  }));
  const actual = sample(fit, "Pose_Check", time, () => {
    const origin = fitMuzzle.getWorldPosition(new THREE.Vector3());
    const anchor = mount.getWorldPosition(new THREE.Vector3());
    const forward = axis(fitMuzzle, [0, 1, 0]);
    const offset = anchor.clone().sub(origin);
    const clearance = offset.dot(forward);
    const lateralError = offset
      .clone()
      .sub(forward.clone().multiplyScalar(clearance))
      .length();
    const directionDot = axis(mount, [0, 0, 1]).dot(forward);
    const sourcePositionError = origin.distanceTo(original.position);
    assert.ok(
      directionDot > 0.99999,
      `VFX axis diverged at pose frame ${frame}`,
    );
    assert.ok(
      Math.abs(clearance - 0.002) < 0.00001,
      `Clearance diverged at frame ${frame}`,
    );
    assert.ok(lateralError < 0.00001, `Lateral offset at frame ${frame}`);
    assert.ok(
      sourcePositionError < 0.0001,
      `Recovered rig pose changed at frame ${frame}`,
    );
    assert.ok(
      forward.dot(original.forward) > 0.99999,
      `Recovered muzzle basis changed at frame ${frame}`,
    );
    return {
      frame,
      time: round(time),
      muzzle: vector(origin),
      anchor: vector(anchor),
      directionDot: round(directionDot),
      clearanceMeters: round(clearance),
      lateralErrorMeters: round(lateralError),
      sourcePositionErrorMeters: round(sourcePositionError),
    };
  });
  muzzleSamples.push(actual);
}
const scaleSamples = [];
for (const [name, original, objectName] of [
  ["MuzzleBurst", flashSource, "UnitK_MuzzleVFX"],
  ["DashWake", dashSource, "UnitK_DashVFX"],
]) {
  const clip = original.animations.find((value) => value.name === name);
  const sourceObject = original.scene.getObjectByName(objectName);
  const fitObject = fit.scene.getObjectByName(objectName);
  const candidateClip = fit.animations.find((value) => value.name === name);
  assert.deepEqual(
    candidateClip.tracks.map((value) => value.name),
    [`${objectName}.scale`],
    "VFX action may only animate its original root scale",
  );
  for (let step = 0; step <= 12; step++) {
    const time = (clip.duration * step) / 12;
    const expected = sample(original, name, time, () =>
      sourceObject.scale.clone(),
    );
    const actual = sample(fit, name, time, () => fitObject.scale.clone());
    assert.ok(
      actual.distanceTo(expected) < 0.00001,
      `${name} scale animation changed at ${time}`,
    );
    scaleSamples.push({
      clip: name,
      time: round(time),
      scale: vector(actual),
      sourceScaleError: round(actual.distanceTo(expected)),
    });
  }
}
const flashGeometry = sample(fit, "MuzzleBurst", 1 / 30, () => {
  const origin = fitMuzzle.getWorldPosition(new THREE.Vector3());
  const forward = axis(fitMuzzle, [0, 1, 0]);
  const distances = meshPoints(flash).map(({ point }) =>
    point.sub(origin).dot(forward),
  );
  assert.ok(
    distances.length > 0 && Math.min(...distances) > 0,
    "Flash geometry must emerge outside cannon exit",
  );
  return {
    vertexCount: distances.length,
    minAheadMeters: round(Math.min(...distances)),
    maxAheadMeters: round(Math.max(...distances)),
  };
});
const dashGeometry = sample(fit, "DashWake", 2 / 30, () => {
  const points = meshPoints(dash).map(({ point }) => point);
  const bounds = new THREE.Box3().setFromPoints(points);
  const behindFraction =
    points.filter((point) => point.z < -0.01).length / points.length;
  assert.ok(bounds.min.y > -0.00001, "Dash wake must remain above floor");
  assert.ok(bounds.max.y < 0.5, "Dash wake must remain near feet");
  assert.ok(
    bounds.min.z < -1 && bounds.max.z < 0.05 && behindFraction > 0.8,
    "Dash must trail -Z with only small leading overlap",
  );
  assert.ok(
    Math.abs((bounds.min.x + bounds.max.x) / 2) < 0.04,
    "Dash must be centered across feet",
  );
  return {
    peakTime: 2 / 30,
    vertexCount: points.length,
    bounds: { min: vector(bounds.min), max: vector(bounds.max) },
    behindFraction: round(behindFraction),
  };
});
const candidates = [fitSummary];
const report = {
  status:
    "PASS — review-only fit, source preservation and loader/animation checks",
  scope:
    "Review-only recovered Unit-K rig and local Blender VFX. No provider output, runtime swap or game integration claim.",
  threeRevision: THREE.REVISION,
  sourceCommit: execFileSync("git", ["rev-parse", "HEAD"], {
    cwd: repo,
    encoding: "utf8",
  }).trim(),
  originalFiles,
  rig: summary(rig),
  aperture,
  candidates,
  attachment: {
    muzzleWrapper: mount.name,
    dashWrapper: feet.name,
    muzzleSamples,
    flashGeometry,
    dashGeometry,
  },
  scaleSamples,
  limitations: [
    "No character Shoot or Dash animation was created",
    "No Tripo generation or new rig",
    "No runtime replacement or in-engine gameplay integration",
    "Image/video review is separate from these numerical tests",
  ],
};
writeFileSync(options.out, JSON.stringify(report, null, 2) + "\n");
console.log(
  JSON.stringify({
    status: report.status,
    report: options.out,
    candidates: candidates.length,
  }),
);
