// Asset-space observations, not gameplay acceptance or a root-motion/foot-slip verdict.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve, join, basename } from "node:path";
import { pathToFileURL } from "node:url";
const [repoArg, libraryArg, outArg] = process.argv.slice(2);
assert.ok(
  repoArg && libraryArg && outArg,
  "Usage: node motion-quality.mjs repo library.glb report.json",
);
const repo = resolve(repoArg),
  file = resolve(libraryArg);
const THREE = await import(
  pathToFileURL(join(repo, "game/node_modules/three/build/three.module.js"))
);
const { GLTFLoader } = await import(
  pathToFileURL(
    join(repo, "game/node_modules/three/examples/jsm/loaders/GLTFLoader.js"),
  )
);
assert.equal(THREE.REVISION, "170");
const bytes = readFileSync(file);
const gltf = await new GLTFLoader().parseAsync(
  bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
  "",
);
const defaults = [],
  meshes = [],
  bones = [];
gltf.scene.traverse((n) => {
  defaults.push([n, n.position.clone(), n.quaternion.clone(), n.scale.clone()]);
  if (n.isSkinnedMesh) meshes.push(n);
  if (n.isBone) bones.push(n);
});
const mixer = new THREE.AnimationMixer(gltf.scene);
function update() {
  gltf.scene.updateMatrixWorld(true);
  for (const m of meshes) m.skeleton.update();
}
update();
const point = (m, i) =>
  m.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(m.matrixWorld);
const soles = {};
for (const side of ["L", "R"]) {
  const selected = [];
  for (const m of meshes) {
    const si = m.geometry.attributes.skinIndex,
      sw = m.geometry.attributes.skinWeight;
    for (let i = 0; i < si.count; i++) {
      let weight = 0;
      for (let c = 0; c < 4; c++) {
        const bone = m.skeleton.bones[si.getComponent(i, c)];
        if (bone?.name === `Foot${side}`) weight += sw.getComponent(i, c);
      }
      if (weight >= 0.9) selected.push({ mesh: m, index: i, y: point(m, i).y });
    }
  }
  assert.ok(selected.length, "Need foot-weighted vertices");
  const min = Math.min(...selected.map((x) => x.y));
  soles[side] = selected.filter((x) => x.y <= min + 0.004);
}
function set(clip, time) {
  mixer.stopAllAction();
  for (const [n, p, q, s] of defaults) {
    n.position.copy(p);
    n.quaternion.copy(q);
    n.scale.copy(s);
  }
  const action = mixer.clipAction(clip);
  action.reset().setLoop(THREE.LoopOnce, 1);
  action.clampWhenFinished = true;
  action.play();
  mixer.setTime(time);
  update();
}
function pose() {
  return {
    bones: bones.map((n) => ({
      name: n.name,
      position: n.position.clone(),
      quaternion: n.quaternion.clone(),
      scale: n.scale.clone(),
    })),
    vertices: meshes.flatMap((m) =>
      Array.from({ length: m.geometry.attributes.position.count }, (_, i) =>
        point(m, i),
      ),
    ),
    muzzle: gltf.scene
      .getObjectByName("Muzzle")
      .getWorldPosition(new THREE.Vector3()),
  };
}
function gap(a, b) {
  assert.equal(a.vertices.length, b.vertices.length);
  let localPosition = 0,
    angle = 0,
    scale = 0,
    vertex = 0;
  for (let i = 0; i < a.bones.length; i++) {
    assert.equal(a.bones[i].name, b.bones[i].name);
    localPosition = Math.max(
      localPosition,
      a.bones[i].position.distanceTo(b.bones[i].position),
    );
    angle = Math.max(
      angle,
      THREE.MathUtils.radToDeg(
        a.bones[i].quaternion
          .clone()
          .normalize()
          .angleTo(b.bones[i].quaternion.clone().normalize()),
      ),
    );
    scale = Math.max(scale, a.bones[i].scale.distanceTo(b.bones[i].scale));
  }
  for (let i = 0; i < a.vertices.length; i++)
    vertex = Math.max(vertex, a.vertices[i].distanceTo(b.vertices[i]));
  return {
    maxLocalBoneTranslationM: localPosition,
    maxLocalBoneRotationDeg: angle,
    maxLocalScaleDelta: scale,
    maxSkinnedVertexGapM: vertex,
    muzzleGapM: a.muzzle.distanceTo(b.muzzle),
  };
}
const endpoints = new Map(),
  clips = [];
for (const clip of gltf.animations) {
  set(clip, 0);
  const first = pose();
  set(clip, clip.duration);
  const last = pose();
  endpoints.set(clip.name, { first, last });
  const samples = [];
  const count = Math.ceil(clip.duration * 60);
  for (let frame = 0; frame <= count; frame++) {
    const time = Math.min(frame / 60, clip.duration);
    set(clip, time);
    const feet = {};
    for (const side of ["L", "R"]) {
      const pts = soles[side].map((x) => point(x.mesh, x.index));
      const center = pts
        .reduce((a, b) => a.add(b), new THREE.Vector3())
        .divideScalar(pts.length);
      feet[side] = {
        minY: Math.min(...pts.map((p) => p.y)),
        center: center.toArray(),
      };
    }
    samples.push({ time, feet });
  }
  clips.push({
    clip: clip.name,
    duration: clip.duration,
    samples: samples.length,
    soleMinYRange: Object.fromEntries(
      ["L", "R"].map((s) => [
        s,
        [
          Math.min(...samples.map((x) => x.feet[s].minY)),
          Math.max(...samples.map((x) => x.feet[s].minY)),
        ],
      ]),
    ),
    samplesData: samples,
  });
}
const loops = ["Idle", "Run"].map((clip) => ({
  clip,
  ...gap(endpoints.get(clip).first, endpoints.get(clip).last),
}));
const transitions = [
  ["Dash", "DashToIdle"],
  ["DashToIdle", "Idle"],
  ["Dash", "DashToFall"],
  ["DashToFall", "AirLand"],
  ["AirLand", "Idle"],
].map(([from, to]) => ({
  from,
  to,
  ...gap(endpoints.get(from).last, endpoints.get(to).first),
}));
const report = {
  status: "MEASURED_NOT_GAMEPLAY_APPROVED",
  librarySha256: createHash("sha256").update(bytes).digest("hex"),
  threeRevision: THREE.REVISION,
  scope:
    "Recovered asset-space, root at source origin. Endpoint comparisons have no blending; foot markers are source foot-weighted sole vertices selected in bind pose, not physics contacts.",
  footMarkerCounts: Object.fromEntries(
    Object.entries(soles).map(([s, a]) => [s, a.length]),
  ),
  loops,
  transitions,
  clips,
  limitations: [
    "Numbers do not establish stride matching, visual quality or in-game foot slip without world motion/collision and blending.",
    "AirLand and DashToFall names are retained; no Fall/Land/Shoot runtime clip substituted.",
  ],
};
for (const entry of [...loops, ...transitions])
  for (const value of Object.values(entry))
    if (typeof value === "number") assert.ok(Number.isFinite(value));
assert.ok(outArg.endsWith(".json"), "Report path must end .json");
const csvPath = resolve(outArg.slice(0, -5) + ".csv");
const csv = ["clip,time_s,side,sole_min_y_m,mean_x_m,mean_y_m,mean_z_m"];
for (const clip of clips)
  for (const sample of clip.samplesData)
    for (const side of ["L", "R"])
      csv.push(
        [
          JSON.stringify(clip.clip),
          sample.time,
          side,
          sample.feet[side].minY,
          ...sample.feet[side].center,
        ].join(","),
      );
writeFileSync(csvPath, csv.join("\n") + "\n");
report.samplesCsv = basename(csvPath);
report.clips = clips.map(({ samplesData, ...rest }) => ({
  ...rest,
  minima: Object.fromEntries(
    ["L", "R"].map((side) => {
      const sample = samplesData.reduce((a, b) =>
        a.feet[side].minY < b.feet[side].minY ? a : b,
      );
      return [side, { time: sample.time, ...sample.feet[side] }];
    }),
  ),
}));
writeFileSync(resolve(outArg), JSON.stringify(report, null, 2) + "\n");
console.log(
  JSON.stringify(
    {
      status: report.status,
      feet: report.footMarkerCounts,
      loops,
      transitions,
      footRanges: clips.map(({ clip, soleMinYRange }) => ({
        clip,
        soleMinYRange,
      })),
    },
    null,
    2,
  ),
);
