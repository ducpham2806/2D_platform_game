/** ST75 standalone review builder. No install, game mutation or provider call. */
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
])
  sourceHashes[file] = sha(await readFile(join(source, file)));
const manifest = {
  schema: "ST75_REVIEW_ROOM_PROVENANCE_V1",
  status: "DRAFT_REVIEW_TOOL_NOT_APPROVAL",
  threeVersion: three.version,
  inputs: Object.fromEntries(
    Object.entries(pins).map(([k, [path, hash]]) => [
      k,
      { path, sha256: hash },
    ]),
  ),
  sourceHashes,
  limits: [
    "No profile winner or art/motion/G1 acceptance",
    "Guide 2m is not range/target/miss/hit",
    "Four live mixers total: two character plus two FX",
    "Transport pause freezes viewing; fixture pause holds character only",
    "No network submission or persistent notes",
  ],
};
await writeFile(
  join(out, ".stage/build-data.json"),
  JSON.stringify({
    control,
    candidate,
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
