/** ST76 inspection-room builder, fork of immutable ST75. No install, game mutation or provider call. */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import {
  copyFile,
  mkdir,
  readFile,
  writeFile,
  lstat,
  realpath,
} from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, resolve, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const [repoArg, outArg] = process.argv.slice(2);
assert(
  repoArg && outArg,
  "Usage: node build-review-room.mjs REPO FRESH_EXTERNAL_OUTPUT",
);
const repo = await realpath(resolve(repoArg)),
  out = resolve(outArg),
  source = dirname(fileURLToPath(import.meta.url));
assert(
  out !== "/" &&
    out !== repo &&
    !out.startsWith(repo + "/") &&
    !repo.startsWith(out + "/"),
  "Fresh external output outside repo required",
);
for (let p = out; ; p = dirname(p)) {
  try {
    const s = await lstat(p);
    assert(
      s.isDirectory() && !s.isSymbolicLink(),
      "No symlink output ancestors",
    );
  } catch (e) {
    if (e.code !== "ENOENT") throw e;
  }
  if (dirname(p) === p) break;
}
try {
  await lstat(out);
  throw Error("Fresh output required");
} catch (e) {
  if (e.code !== "ENOENT") throw e;
}
const base = "05-Assets/prototype-3d/review/kai-unit-k/";
const pins = {
  helper: [
    base +
      "single-rig-velocity-carry-study/single-rig-velocity-carry-session.mjs",
    "92c0e60d4abb5ab136b8bbefcaa3eb6924a3961d845f222eb13ecf76ee4eed31",
  ],
  observer: [
    base + "single-rig-aim-cue-study/single-rig-aim-reference.mjs",
    "e98b27dadef735ba882b377ed761a529e665c3d33e49b1bf4ed4d0cba3665fbc",
  ],
  control: [
    base +
      "single-rig-velocity-carry-study/single-rig-velocity-carry-scenarios.json",
    "5950932064cfc0229964d5cf761d8369fecd3879337d021ff8b4eaafba014021",
  ],
  candidate: [
    base +
      "single-rig-short-bridge-study/single-rig-short-bridge-scenarios.json",
    "088fcdd154d79cfd00b82a1258345bffc93b5ed1743548cfebc7c8baa593272e",
  ],
  fixture: [
    base + "single-rig-aim-cue-study/single-rig-aim-cue-scenarios.json",
    "393951cf9992d140e9e4741f5858947d7ded149ee97212da94c8b4929f6c6a61",
  ],
  profiles: [
    base + "single-rig-velocity-audit/velocity-scenarios.json",
    "4133e71963c11e3cf95f330653e40f430273779edf0940fdfa71ba08c470fe24",
  ],
  events: [
    base + "shoot-motion-study/preview-events.json",
    "594545414c637d519d3d9433531d010c154fae48f8772373e20718fdc54abbaf",
  ],
  model: [
    base + "land-plant-study/Unit-K-Land-Plant-draft.glb",
    "c036e1cf11fa47b17a811615cb78eb76183e95f9497eb5b5c81a6c676b46f971",
  ],
  fit: [
    base + "vfx-fit-study/Unit-K-VFX-fit-study.glb",
    "19fe005fb8b00b9a8147708914095698e8623a43e889aca33938351b2102974f",
  ],
  concept: [
    base + "concept/Kai-Unit-K-concept-review.png",
    "b13b83e4016a3690ad2c964caf7c646d8f9f6e3f159a4ac7be1e7bfa67a7a8fc",
  ],
};
const sha = (b) => createHash("sha256").update(b).digest("hex"),
  bytes = {};
for (const [key, [path, expected]] of Object.entries(pins)) {
  bytes[key] = await readFile(join(repo, path));
  assert.equal(sha(bytes[key]), expected, "Frozen input mismatch: " + key);
}
const parse = (k) => JSON.parse(bytes[k]),
  control = parse("control"),
  candidate = parse("candidate");
assert.deepEqual(candidate, { ...control, bridgeDurationSeconds: 0.08 });
assert.equal(control.bridgeDurationSeconds, 0.12);
const parent75Pins = {
  "DELIVERABLES.json":
    "f28a902bff7fef5dbcc8c666852fa177ba07a83a7b1eeb4f6fb014cefd0cf02b",
  "README.md":
    "c9eed6e03bb7dc590e84f3248dba344d6d2f5f75dc09d05df4ffed8de28ed6e8",
  SHA256SUMS:
    "b1c1637877a9fb1730c8a39156d7b8796293a4166295df4c44fe74c345590525",
  "app.mjs": "fc0c646f0ea46d9bc006e82ebd59d8de242a4962ac41a29a86b0293b14e1d54a",
  "build-review-room.mjs":
    "7805a38b5bbfc3343f7de91f9b0cef3fd37693f7ba5cc6d778b46e33e38ed5fc",
  "index.html":
    "a963e26b6981c1c31a5acdebbfcc069a9a5927b5a012a6aeaaf2011e77199b93",
  "serve-review-room.mjs":
    "7847950bcad3ff08d908bc07783ceb443e6f5664867f8ae6a5036156f8d3844e",
  "style.css":
    "7073ec0d834cba8d3af1b0b482f3c0a2e49f0be1bbc264e57bf4b75ea98218ba",
};
for (const [file, expected] of Object.entries(parent75Pins)) {
  assert.equal(
    sha(await readFile(join(repo, base, "bridge-review-room", file))),
    expected,
    "Frozen parent75 mismatch: " + file,
  );
}
const viewBytes = await readFile(join(source, "inspection-views.json"));
const inspectionViews = JSON.parse(viewBytes);
assert.equal(inspectionViews.schema, "ST76_FIXED_INSPECTION_VIEWS_V1");
assert.equal(
  inspectionViews.anchorPolicy,
  "FIXED_SHARED_SOURCE_ANCHORS_NOT_PER_PANEL_OR_FRAME_FOLLOW",
);
assert.equal(inspectionViews.measurement.modelSha256, pins.model[1]);
assert.equal(inspectionViews.measurement.configSha256, pins.control[1]);
assert.deepEqual(inspectionViews.zoom, {
  min: 0.75,
  max: 1.5,
  step: 0.05,
  default: 1,
  semantics: "CAMERA_DISTANCE_DIVIDED_BY_ZOOM",
});
const viewIds = [
  "threequarter75",
  "front-z-plus",
  "back-z-minus",
  "side-x-plus",
  "side-x-minus",
  "helmet-detail",
  "cannon-detail",
];
assert.deepEqual(
  inspectionViews.views.map((v) => v.id),
  viewIds,
);
for (const v of inspectionViews.views) {
  for (const a of [v.position, v.target, v.up])
    assert(Array.isArray(a) && a.length === 3 && a.every(Number.isFinite));
  assert.deepEqual(v.up, [0, 1, 0]);
  assert.equal(v.fovDegrees, 40);
  assert.equal(v.nearM, 0.05);
  assert.equal(v.farM, 40);
  assert(Math.hypot(...v.position.map((x, i) => x - v.target[i])) > 0.2);
  assert.equal(typeof v.detailCrop, "boolean");
  assert.equal(typeof v.framingAnchorId, "string");
}
assert.equal(inspectionViews.defaultViewId, "threequarter75");
assert.deepEqual(inspectionViews.views[0].position, [3.8, 2.3, 5.8]);
assert.deepEqual(inspectionViews.views[0].target, [-0.2, 0.25, 0.5]);
const req = createRequire(join(repo, "game/package.json"));
const three = JSON.parse(
  await readFile(join(repo, "game/node_modules/three/package.json"), "utf8"),
);
assert.equal(three.version, "0.170.0");
const { build } = await import(pathToFileURL(req.resolve("vite")));
await mkdir(join(out, ".stage/public/assets"), { recursive: true });
await mkdir(join(out, ".stage/frozen"));
for (const file of ["index.html", "style.css", "app.mjs"])
  await copyFile(join(source, file), join(out, ".stage", file));
await writeFile(join(out, ".stage/frozen/helper.mjs"), bytes.helper);
await writeFile(join(out, ".stage/frozen/observer.mjs"), bytes.observer);
for (const [key, name] of [
  ["model", "model.glb"],
  ["fit", "fit.glb"],
  ["concept", "concept.png"],
])
  await writeFile(join(out, ".stage/public/assets", name), bytes[key]);
const sourceHashes = {};
for (const file of [
  "build-review-room.mjs",
  "app.mjs",
  "style.css",
  "index.html",
  "serve-review-room.mjs",
  "inspection-views.json",
])
  sourceHashes[file] = sha(await readFile(join(source, file)));
const manifest = {
  schema: "ST76_INSPECTION_ROOM_PROVENANCE_V1",
  status: "DRAFT_REVIEW_TOOL_NOT_APPROVAL",
  threeVersion: three.version,
  inputs: Object.fromEntries(
    Object.entries(pins).map(([k, [path, hash]]) => [
      k,
      { path, sha256: hash },
    ]),
  ),
  sourceHashes,
  parent75: {
    baseCommit: "79582abda3b6587b998021101fed5fe0a5c09623",
    relative: base + "bridge-review-room",
    files: parent75Pins,
  },
  inspectionViews,
  limits: [
    "No profile winner or art/motion/G1 acceptance",
    "Guide 2m is not range/target/miss/hit",
    "Four live mixers total: two character plus two FX",
    "Transport pause freezes viewing; fixture pause holds character only",
    "No network submission or persistent notes",
    "View/zoom changes camera only; fixed shared source-frame0 anchors, detail/zoom crops intentional",
  ],
};
await writeFile(
  join(out, ".stage/build-data.json"),
  JSON.stringify({
    control,
    candidate,
    inspectionViews,
    fixture: parse("fixture"),
    profiles: parse("profiles"),
    events: parse("events"),
    manifest,
  }),
);
await writeFile(
  join(out, ".stage/public/provenance.json"),
  JSON.stringify(manifest, null, 2) + "\n",
);
await writeFile(join(out, ".stage/public/inspection-views.json"), viewBytes);
await copyFile(
  join(repo, "game/node_modules/three/LICENSE"),
  join(out, ".stage/public/THREE-LICENSE.txt"),
);
await build({
  configFile: false,
  root: join(out, ".stage"),
  base: "./",
  resolve: { alias: { three: join(repo, "game/node_modules/three") } },
  build: {
    outDir: join(out, "site"),
    emptyOutDir: false,
    minify: false,
    sourcemap: false,
  },
});
await writeFile(
  join(out, "build-manifest.json"),
  JSON.stringify(manifest, null, 2) + "\n",
);
console.log(
  JSON.stringify({
    status: "BUILT_DRAFT",
    site: join(out, "site"),
    inputs: Object.keys(pins).length,
    three: three.version,
  }),
);
