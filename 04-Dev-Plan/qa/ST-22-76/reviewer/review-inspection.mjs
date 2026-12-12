/** Independent ST76 reviewer. Boilerplate adapted from frozen QA75 reviewer, not Worker selfchecks. REPO SOURCE_PACKAGE FRESH_EXTERNAL_OUTPUT. No product edits. */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import {
  readFile,
  writeFile,
  mkdir,
  realpath,
  lstat,
  cp,
  symlink,
} from "node:fs/promises";
import { resolve, join, dirname } from "node:path";
import { createRequire } from "node:module";
import { gunzipSync } from "node:zlib";
import { pathToFileURL } from "node:url";
const [repoArg, pkgArg, outArg] = process.argv.slice(2);
assert(
  repoArg && pkgArg && outArg,
  "REPO SOURCE_PACKAGE FRESH_EXTERNAL_OUTPUT",
);
const repo = await realpath(resolve(repoArg)),
  pkg = await realpath(resolve(pkgArg)),
  out = resolve(outArg);
assert(
  !out.startsWith(repo + "/") && out !== repo && !repo.startsWith(out + "/"),
);
for (let p = out; ; p = dirname(p)) {
  try {
    const s = await lstat(p);
    assert(s.isDirectory() && !s.isSymbolicLink());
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
await mkdir(out);
const sha = (b) => createHash("sha256").update(b).digest("hex");
const groups = [],
  notes = [];
function pass(id, detail) {
  groups.push({ id, status: "PASS", detail });
}
const sourceFiles = [
  "app.mjs",
  "build-review-room.mjs",
  "index.html",
  "style.css",
  "serve-review-room.mjs",
  "README.md",
  "DELIVERABLES.json",
  "SHA256SUMS",
  "inspection-views.json",
];
const sourcePins = {};
for (const file of sourceFiles)
  sourcePins[file] = sha(await readFile(join(pkg, file)));
assert.equal(
  sourcePins["app.mjs"],
  "da1f53238e511fb582e40146274748e159449d20215e47c5c06b98669251e34d",
);
assert.equal(
  sourcePins["build-review-room.mjs"],
  "d81e4ce9906aed7dd744b19385f5f09bed9421f19af67eb58874c09236213a94",
);
const inventory = JSON.parse(await readFile(join(pkg, "DELIVERABLES.json")));
for (const [file, hash] of Object.entries(inventory.files))
  assert.equal(sourcePins[file], hash);
const sumLines = (await readFile(join(pkg, "SHA256SUMS"), "utf8"))
  .trim()
  .split("\n");
for (const line of sumLines) {
  const [hash, file] = line.split(/\s+/);
  assert.equal(sha(await readFile(join(pkg, file))), hash);
}
const builder = join(pkg, "build-review-room.mjs");
const built = spawnSync(process.execPath, [builder, repo, join(out, "build")], {
  encoding: "utf8",
  maxBuffer: 3e6,
});
await writeFile(join(out, "build-log.txt"), built.stdout + built.stderr);
assert.equal(built.status, 0, built.stderr);
const manifest = JSON.parse(
  await readFile(join(out, "build/build-manifest.json")),
);
const inputPins = {
  source: sourcePins,
  frozen: {},
  parent75: {},
  tools: {},
  references: {},
};
const viewConfig = JSON.parse(
  await readFile(join(pkg, "inspection-views.json")),
);
for (const [f, h] of Object.entries(manifest.parent75.files)) {
  const rel = manifest.parent75.relative + "/" + f;
  assert.equal(sha(await readFile(join(repo, rel))), h);
  inputPins.parent75[rel] = h;
}
assert.deepEqual(manifest.inspectionViews, viewConfig);
assert.equal(
  sha(await readFile(join(out, "build/site/inspection-views.json"))),
  sourcePins["inspection-views.json"],
);
for (const [key, pin] of Object.entries(manifest.inputs)) {
  assert.equal(sha(await readFile(join(repo, pin.path))), pin.sha256);
  inputPins.frozen[key] = pin;
}
for (const [file, hash] of Object.entries(manifest.sourceHashes))
  assert.equal(sourcePins[file], hash);
for (const path of [
  "game/package.json",
  "game/package-lock.json",
  "game/node_modules/three/build/three.module.js",
  "game/node_modules/three/LICENSE",
  "game/node_modules/vite/package.json",
  "game/node_modules/playwright/package.json",
  "game/node_modules/three/examples/jsm/loaders/GLTFLoader.js",
  "game/node_modules/three/src/objects/SkinnedMesh.js",
])
  inputPins.tools[path] = sha(await readFile(join(repo, path)));
const license = await readFile(join(out, "build/site/THREE-LICENSE.txt"));
assert.deepEqual(
  license,
  await readFile(join(repo, "game/node_modules/three/LICENSE")),
);
assert.match(license.toString(), /MIT License/);
for (const [key, name] of [
  ["model", "model.glb"],
  ["fit", "fit.glb"],
  ["concept", "concept.png"],
])
  assert.equal(
    sha(await readFile(join(out, "build/site/assets", name))),
    manifest.inputs[key].sha256,
  );
pass(
  "source-build-provenance",
  "9 source files inventory/checksums;10 frozen input pins+8 parent75source pins; unchanged model/FX/concept bytes; Three r170 MIT license; own static build",
);
const guards = [];
const reject = (id, args, expected) => {
  const r = spawnSync(process.execPath, [builder, ...args], {
    encoding: "utf8",
    maxBuffer: 2e6,
  });
  assert.notEqual(r.status, 0, id);
  assert.match(r.stderr, expected, id);
  guards.push(id);
};
reject("existing-output", [repo, join(out, "build")], /Fresh output required/);
reject(
  "repo-output",
  [repo, join(repo, "review76-must-not-exist")],
  /external output/,
);
reject("filesystem-root", [repo, "/"], /external output/);
await mkdir(join(out, "guard-target"));
await symlink(join(out, "guard-target"), join(out, "guard-link"));
reject("symlink-output", [repo, join(out, "guard-link/fresh")], /symlink/);
const fake = join(out, "tampered-repo"),
  helper = manifest.inputs.helper.path;
await mkdir(dirname(join(fake, helper)), { recursive: true });
await writeFile(join(fake, helper), "// deliberate test corruption\n");
reject(
  "tampered-input",
  [fake, join(out, "tamper-out")],
  /Frozen input mismatch: helper/,
);
assert.equal(
  await lstat(join(out, "tamper-out")).then(
    () => true,
    () => false,
  ),
  false,
);
const badPkg = join(out, "bad-config-package");
await cp(pkg, badPkg, { recursive: true });
const badCfg = structuredClone(viewConfig);
badCfg.views[1].position[0] = null;
await writeFile(join(badPkg, "inspection-views.json"), JSON.stringify(badCfg));
const bad = spawnSync(
  process.execPath,
  [join(badPkg, "build-review-room.mjs"), repo, join(out, "bad-config-out")],
  { encoding: "utf8" },
);
assert.notEqual(bad.status, 0);
assert.match(bad.stderr, /AssertionError/);
guards.push("nonfinite-view-config");
pass("build-output-guards", guards);
const reference = {};
for (const variant of ["control", "candidate"]) {
  const rel = `04-Dev-Plan/qa/ST-22-74/media/${variant}/render-report.json.gz`,
    bytes = await readFile(join(repo, rel));
  reference[variant] = JSON.parse(gunzipSync(bytes)).frames.slice(0, 79);
  inputPins.references[rel] = sha(bytes);
}
inputPins.references["04-Dev-Plan/qa/ST-22-75/media/capture-report.json"] = sha(
  await readFile(
    join(repo, "04-Dev-Plan/qa/ST-22-75/media/capture-report.json"),
  ),
);
const previousReviewerRel = "04-Dev-Plan/qa/ST-22-75/reviewer/review-room.mjs";
inputPins.references[previousReviewerRel] = sha(
  await readFile(join(repo, previousReviewerRel)),
);
await writeFile(
  join(out, "input-pins.json"),
  JSON.stringify(inputPins, null, 2) + "\n",
);
// Independent geometry oracle: original GLB + immutable/reference or captured local TRS.
const toolReq = createRequire(join(repo, "game/package.json"));
const T = await import(pathToFileURL(toolReq.resolve("three")));
const { GLTFLoader } = await import(
  pathToFileURL(
    join(repo, "game/node_modules/three/examples/jsm/loaders/GLTFLoader.js"),
  )
);
globalThis.ProgressEvent ??= class ProgressEvent {
  constructor(type, init = {}) {
    this.type = type;
    Object.assign(this, init);
  }
};
const modelBytes = await readFile(join(repo, manifest.inputs.model.path));
const gltf = await new GLTFLoader().parseAsync(
  modelBytes.buffer.slice(
    modelBytes.byteOffset,
    modelBytes.byteOffset + modelBytes.byteLength,
  ),
  "",
);
let maxWorldMatrixResidual = 0,
  maxProjectionResidual = 0,
  maxMeasurementResidual = 0;
function near(a, b, eps = 2e-12) {
  assert(Number.isFinite(a) && Number.isFinite(b));
  assert(Math.abs(a - b) <= eps, `${a} != ${b}`);
  return Math.abs(a - b);
}
function nearArray(a, b, eps = 2e-12) {
  assert.equal(a.length, b.length);
  let e = 0;
  for (let i = 0; i < a.length; i++) e = Math.max(e, near(a[i], b[i], eps));
  return e;
}
function bounds(points) {
  return {
    min: [0, 1, 2].map((i) => Math.min(...points.map((p) => p[i]))),
    max: [0, 1, 2].map((i) => Math.max(...points.map((p) => p[i]))),
  };
}
function independentVertices(raw) {
  assert(raw);
  new T.Matrix4()
    .fromArray(raw.characterMatrix)
    .decompose(gltf.scene.position, gltf.scene.quaternion, gltf.scene.scale);
  for (const [name, tr] of Object.entries(raw.nodes)) {
    const n = gltf.scene.getObjectByName(name);
    assert(n, name);
    n.position.fromArray(tr.position);
    n.quaternion.fromArray(tr.quaternion);
    n.scale.fromArray(tr.scale);
  }
  gltf.scene.updateMatrixWorld(true);
  for (const [name, tr] of Object.entries(raw.nodes))
    maxWorldMatrixResidual = Math.max(
      maxWorldMatrixResidual,
      nearArray(
        gltf.scene.getObjectByName(name).matrixWorld.toArray(),
        tr.worldMatrix ?? tr.matrixWorld,
      ),
    );
  const body = [],
    helmet = [],
    cannon = [],
    meshes = [];
  gltf.scene.traverse((n) => {
    if (!n.isSkinnedMesh) return;
    n.skeleton.update();
    const attrs = n.geometry.attributes;
    meshes.push({ name: n.name, vertices: attrs.position.count });
    for (let i = 0; i < attrs.position.count; i++) {
      const p = n
        .getVertexPosition(i, new T.Vector3())
        .applyMatrix4(n.matrixWorld)
        .toArray();
      body.push(p);
      for (const [group, bone] of [
        [helmet, "Helmet"],
        [cannon, "ForearmR"],
      ]) {
        let weight = 0;
        for (let k = 0; k < 4; k++)
          if (
            n.skeleton.bones[attrs.skinIndex.getComponent(i, k)].name === bone
          )
            weight += attrs.skinWeight.getComponent(i, k);
        if (weight > 0.5) group.push(p);
      }
    }
  });
  return { body, helmet, cannon, meshes };
}
const rest = independentVertices(reference.control[0].raw);
assert.equal(rest.meshes.length, 6);
for (const [key, points, expected] of [
  ["body", rest.body, viewConfig.measurement.bounds],
  ["helmet", rest.helmet, viewConfig.measurement.regions.Helmet],
  ["cannon", rest.cannon, viewConfig.measurement.regions.ForearmR],
]) {
  const b = bounds(points),
    center = b.min.map((v, i) => (v + b.max[i]) / 2),
    size = b.min.map((v, i) => b.max[i] - v);
  for (const [name, arr] of Object.entries({ ...b, center, size }))
    maxMeasurementResidual = Math.max(
      maxMeasurementResidual,
      nearArray(arr, expected[name]),
    );
}
for (const [name, xyz] of Object.entries(viewConfig.measurement.nodes))
  maxMeasurementResidual = Math.max(
    maxMeasurementResidual,
    nearArray(
      gltf.scene
        .getObjectByName(name)
        .getWorldPosition(new T.Vector3())
        .toArray(),
      xyz,
    ),
  );
for (const v of viewConfig.views.slice(1, 5))
  assert.deepEqual(v.target, viewConfig.measurement.bounds.center);
assert.deepEqual(
  viewConfig.views[5].target,
  viewConfig.measurement.regions.Helmet.center,
);
assert.deepEqual(
  viewConfig.views[6].target,
  viewConfig.measurement.regions.ForearmR.center,
);
function independentProjection(raw, camera, viewport) {
  const points = independentVertices(raw),
    c = new T.PerspectiveCamera(
      camera.fov,
      viewport.width / viewport.height,
      camera.near,
      camera.far,
    );
  c.position.fromArray(camera.position);
  c.up.fromArray(camera.up);
  c.lookAt(new T.Vector3().fromArray(camera.target));
  c.updateMatrixWorld(true);
  c.updateProjectionMatrix();
  nearArray(c.quaternion.toArray(), camera.quaternion);
  return Object.fromEntries(
    ["body", "helmet", "cannon"].map((k) => {
      const pp = points[k].map((p) =>
        new T.Vector3().fromArray(p).project(c).toArray(),
      );
      return [
        k,
        {
          vertices: pp.length,
          ...bounds(pp),
          inside: pp.filter((p) => p.every((v) => v >= -1 && v <= 1)).length,
        },
      ];
    }),
  );
}
await writeFile(
  join(out, "independent-measurement.json"),
  JSON.stringify(
    {
      basis:
        "Original GLB loaded independently; frozen74 control frame0 local bone TRS; Three r170 skinning, no product framing() or Worker measurement runner",
      meshes: rest.meshes,
      vertices: {
        body: rest.body.length,
        helmet: rest.helmet.length,
        cannon: rest.cannon.length,
      },
      maxWorldMatrixResidual,
      maxMeasurementResidual,
      bodyBounds: bounds(rest.body),
      helmetBounds: bounds(rest.helmet),
      cannonBounds: bounds(rest.cannon),
    },
    null,
    2,
  ) + "\n",
);
pass("independent-source-framing-anchors", {
  meshes: 6,
  bodyVertices: rest.body.length,
  helmetVertices: rest.helmet.length,
  cannonVertices: rest.cannon.length,
  maxWorldMatrixResidual,
  maxMeasurementResidual,
  sourcePose: "frozen74 control frame0, sourceGLB independent load",
});

await mkdir(join(out, "web"));
await cp(join(out, "build/site"), join(out, "web/room"), { recursive: true });
const server = spawn(
  process.execPath,
  [join(pkg, "serve-review-room.mjs"), join(out, "web"), "0"],
  { stdio: ["ignore", "pipe", "pipe"] },
);
let serverText = "";
server.stdout.on("data", (c) => (serverText += c));
let port;
await new Promise((yes, no) => {
  const timer = setTimeout(() => no(Error("server timeout")), 10000);
  server.stdout.on("data", () => {
    try {
      port = JSON.parse(serverText.trim()).port;
      clearTimeout(timer);
      yes();
    } catch {}
  });
  server.on("error", no);
});
const req = createRequire(join(repo, "game/package.json")),
  { chromium, devices } = req("playwright");
let browser;
const errors = [],
  externalRequests = [],
  requests = [];
let exportValue;
try {
  browser = await chromium.launch({
    executablePath: "/usr/bin/chromium",
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-dev-shm-usage",
      "--use-gl=angle",
      "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader",
    ],
  });
  const origin = `http://127.0.0.1:${port}`,
    url = origin + "/room/";
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 1,
    acceptDownloads: true,
  });
  context.on("request", (r) => {
    requests.push({ method: r.method(), path: new URL(r.url()).pathname });
    if (
      !r.url().startsWith(origin) &&
      !r.url().startsWith("blob:") &&
      !r.url().startsWith("data:")
    )
      externalRequests.push(r.url());
  });
  const page = await context.newPage();
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto(url + "?debug=1");
  await page.waitForFunction(() => window.reviewRoomReady === true);
  let s = await page.evaluate(() => reviewRoom.inspect());
  assert.equal(s.frame, 0);
  assert.equal(s.resources.liveMixers, 4);
  assert.equal(s.resources.liveCharacterRigs, 2);
  assert.equal(s.guidesEnabled, false);
  assert(s.resources.materialIsolation && s.resources.sourceUnchanged);
  assert.deepEqual(s.panels[0].camera, s.panels[1].camera);
  const options = await page
    .locator("#scenario option")
    .evaluateAll((a) => a.map((o) => o.value));
  assert.equal(options.length, 11);
  pass(
    "boot-two-live-sessions",
    "PC1280x800;2 rigs/4 mixers;coupled camera;11 scenarios;guides hidden;no external request",
  );
  let parityRows = 0;
  const selected = [];
  for (let f = 0; f <= 78; f++) {
    s = await page.evaluate((n) => reviewRoom.seek(n), f);
    for (let panel = 0; panel < 2; panel++) {
      const old = reference[panel ? "candidate" : "control"][f],
        p = s.panels[panel];
      assert.equal(s.fixturePaused, old.paused);
      assert.deepEqual(p.receipt, old.receipt, `receipt ${panel}/${f}`);
      assert.deepEqual(
        p.raw?.nodes ?? null,
        old.raw?.nodes ?? null,
        `nodes ${panel}/${f}`,
      );
      assert.deepEqual(p.aim, old.aimReference, `aim ${panel}/${f}`);
      if (p.raw) {
        assert.deepEqual(p.raw.characterMatrix, old.raw.characterMatrix);
        const mount = p.raw.effect.Fit_MuzzleMount;
        assert.deepEqual(mount.matrixWorld, old.raw.effectMatrix);
        assert.equal(mount.visible, old.raw.effectMountVisible);
      }
      parityRows++;
    }
    if ([0, 13, 18, 23, 24, 33, 54, 72, 78].includes(f)) selected.push(s);
  }
  await writeFile(
    join(out, "manual-selected-snapshots.json"),
    JSON.stringify(selected, null, 2) + "\n",
  );
  pass("frozen74-manual-parity", {
    rows: parityRows,
    framesPerVariant: 79,
    exact:
      "receipt,14 raw bones/socket nodes,character/mount matrix+visibility,observer DTO",
    different: "viewport and guide rendering layout deliberately new",
  });
  // New ST76 camera checks run separately from unchanged motion parity.
  await page.evaluate(() => reviewRoom.seek(23));
  await page.locator("#guides").check();
  const motion = (x) => ({
    scenario: x.scenario,
    frame: x.frame,
    timeSeconds: x.timeSeconds,
    transportPlaying: x.transportPlaying,
    fixturePaused: x.fixturePaused,
    resources: x.resources,
    panels: x.panels.map((p) => ({
      receipt: p.receipt,
      raw: p.raw,
      aim: p.aim,
      guideBuffers: p.guideBuffers,
    })),
  });
  const original = await page.evaluate(() => reviewRoom.inspect());
  const original75 = JSON.parse(
    await readFile(
      join(repo, "04-Dev-Plan/qa/ST-22-75/media/capture-report.json"),
    ),
  ).reports[0].snapshot;
  assert.deepEqual(
    {
      fov: original.panels[0].camera.fov,
      position: original.panels[0].camera.position,
      quaternion: original.panels[0].camera.quaternion,
    },
    original75.panels[0].camera,
  );
  assert.equal(original.view.presetId, "threequarter75");
  assert.equal(original.view.zoom, 1);
  pass(
    "default-camera-exact75",
    "Actual camera fov/position/quaternion exactly matches pinned75 captured camera; original fixed target/up/near/far retained",
  );
  let cameraCases = 0;
  const selectedViews = [];
  for (const v of viewConfig.views) {
    await page.locator("#view").selectOption(v.id);
    for (const z of [0.75, 1, 1.5]) {
      await page.locator("#zoom").evaluate((el, value) => {
        el.value = String(value);
        el.dispatchEvent(new Event("input", { bubbles: true }));
      }, z);
      const x = await page.evaluate(() => reviewRoom.inspect());
      assert.deepEqual(motion(x), motion(original));
      assert.deepEqual(x.panels[0].camera, x.panels[1].camera);
      assert.equal(x.view.presetId, v.id);
      assert.equal(x.view.zoom, z);
      assert.deepEqual(x.view.fixedTargetM, v.target);
      for (const p of x.panels) {
        const c = p.camera;
        assert.deepEqual(
          c.position,
          v.position.map((a, i) => v.target[i] + (a - v.target[i]) / z),
        );
        assert.deepEqual(c.target, v.target);
        assert.deepEqual(c.up, v.up);
        assert.equal(c.fov, v.fovDegrees);
        assert.equal(c.near, v.nearM);
        assert.equal(c.far, v.farM);
      }
      if (v.id !== "threequarter75" || z !== 1)
        assert.notDeepEqual(x.panels[0].guideNdc, original.panels[0].guideNdc);
      selectedViews.push({
        frame: x.frame,
        view: x.view,
        cameras: x.panels.map((p) => p.camera),
        guideNdc: x.panels.map((p) => p.guideNdc),
      });
      cameraCases++;
    }
  }
  await page.locator("#reset-view").click();
  let resetCamera = await page.evaluate(() => reviewRoom.inspect());
  assert.deepEqual(motion(resetCamera), motion(original));
  assert.deepEqual(resetCamera.view, original.view);
  assert.deepEqual(
    resetCamera.panels.map((p) => p.camera),
    original.panels.map((p) => p.camera),
  );
  const invalid = await page.evaluate(() => {
    const results = [];
    for (const value of [NaN, Infinity, 0.7, 1.6, 0.77]) {
      try {
        reviewRoom.setZoom(value);
        results.push(false);
      } catch {
        results.push(true);
      }
    }
    try {
      reviewRoom.chooseView("missing");
      results.push(false);
    } catch {
      results.push(true);
    }
    return results;
  });
  assert(invalid.every(Boolean));
  assert.deepEqual(
    (await page.evaluate(() => reviewRoom.inspect())).view,
    original.view,
  );
  await page.locator("#zoom").focus();
  await page.keyboard.press("ArrowRight");
  assert.equal((await page.evaluate(() => reviewRoom.view())).zoom, 1.05);
  await page.locator("#reset-view").click();
  const copyView = await page.evaluate(() => {
    const v = reviewRoom.view();
    v.fixedTargetM[0] = 999;
    v.authoredPositionM[0] = 999;
    const x = reviewRoom.inspect();
    x.panels[0].camera.target[0] = 999;
    x.view.zoom = 999;
    return (
      reviewRoom.view().fixedTargetM[0] !== 999 &&
      reviewRoom.inspect().panels[0].camera.target[0] !== 999 &&
      reviewRoom.view().zoom !== 999
    );
  });
  assert(copyView);
  await writeFile(
    join(out, "view-selected-snapshots.json"),
    JSON.stringify(selectedViews, null, 2) + "\n",
  );
  pass("camera-only-coupling-zoom-reset-copy", {
    cameraCases,
    zoomRange: [0.75, 1.5],
    invalidInputsRejected: 6,
    motionAndWorldGuidesInvariant: true,
    pairedCamerasExact: true,
    keyboardZoom: 1.05,
    resetExact75: true,
    viewDtoCopied: true,
    fixedTargetsThroughFrames: [0, 13, 23, 54, 72],
  });
  await page.locator("#view").selectOption("cannon-detail");
  await page.locator("#zoom").evaluate((el) => {
    el.value = "1.2";
    el.dispatchEvent(new Event("input", { bubbles: true }));
  });
  const fixedCamera = await page.evaluate(() =>
    reviewRoom.inspect().panels.map((p) => p.camera),
  );
  for (const f of [0, 13, 23, 54, 72]) {
    await page.evaluate((f) => reviewRoom.seek(f), f);
    assert.deepEqual(
      await page.evaluate(() =>
        reviewRoom.inspect().panels.map((p) => p.camera),
      ),
      fixedCamera,
    );
    assert.equal(
      (await page.evaluate(() => reviewRoom.view())).presetId,
      "cannon-detail",
    );
  }
  const projections = [];
  let fullBodyCases = 0;
  for (const v of viewConfig.views.filter((v) => !v.detailCrop))
    for (const f of [0, 13, 23]) {
      await page.evaluate((f) => reviewRoom.seek(f), f);
      await page.locator("#view").selectOption(v.id);
      await page.locator("#zoom").evaluate((el) => {
        el.value = "1";
        el.dispatchEvent(new Event("input", { bubbles: true }));
      });
      const x = await page.evaluate(() => reviewRoom.inspect()),
        product = await page.evaluate(() => reviewRoom.framing());
      for (let i = 0; i < 2; i++) {
        const ours = independentProjection(
          x.panels[i].raw,
          x.panels[i].camera,
          x.panels[i].viewport,
        );
        for (const region of ["body", "helmet", "cannon"]) {
          assert.equal(ours[region].vertices, product[i][region].vertices);
          assert.equal(ours[region].inside, product[i][region].inside);
          maxProjectionResidual = Math.max(
            maxProjectionResidual,
            nearArray(ours[region].min, product[i][region].min),
            nearArray(ours[region].max, product[i][region].max),
          );
        }
        assert.equal(ours.body.inside, ours.body.vertices, `${v.id}/${f}/${i}`);
        projections.push({ view: v.id, frame: f, panel: i, independent: ours });
        fullBodyCases++;
      }
    }
  await writeFile(
    join(out, "independent-projections.json"),
    JSON.stringify(
      {
        method:
          "Separate GLTF scene applies captured local bone TRS and source skin weights; own PerspectiveCamera from snapshot, not product framing() as oracle",
        fullBodyCases,
        maxProjectionResidual,
        maxWorldMatrixResidual,
        rows: projections,
      },
      null,
      2,
    ) + "\n",
  );
  pass("independent-fullbody-projection", {
    views: 5,
    selectedFrames: [0, 13, 23],
    panels: 2,
    cases: fullBodyCases,
    allBodyVerticesInsideAtZoom1: true,
    maxProjectionResidual,
    maxWorldMatrixResidual,
    limitation:
      "Sampled frustum only, no all-frame/zoom or occlusion guarantee",
  });
  await page.locator("#restart").click();
  await page.locator("#play").click();
  await page.waitForFunction(() => reviewRoom.inspect().frame >= 1);
  const liveBefore = await page.evaluate(() => reviewRoom.inspect());
  await page.locator("#view").selectOption("helmet-detail");
  await page.locator("#zoom").evaluate((el) => {
    el.value = "1.2";
    el.dispatchEvent(new Event("input", { bubbles: true }));
  });
  const liveAfter = await page.evaluate(() => reviewRoom.inspect());
  assert(liveBefore.transportPlaying && liveAfter.transportPlaying);
  assert(liveAfter.frame >= liveBefore.frame);
  assert.equal(liveAfter.scenario, liveBefore.scenario);
  assert.equal(
    liveAfter.resources.retiredPairs,
    liveBefore.resources.retiredPairs,
  );
  await page.locator("#play").click();
  assert.equal(
    (await page.evaluate(() => reviewRoom.inspect())).transportPlaying,
    false,
  );
  pass(
    "live-view-controls-keep-playing",
    "Actual view/zoom DOM changes during play keep transport active, frame nondecreasing, scenario and retired-session count unchanged; naturally elapsed time is not claimed invariant",
  );
  await page.evaluate(() => reviewRoom.seek(0));
  await page.locator("#guides").uncheck();
  await page.locator("#zoom").evaluate((el) => {
    el.value = "1";
    el.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await page.locator("#view").selectOption("helmet-detail");
  await page.screenshot({
    path: join(out, "pc-helmet-detail.png"),
    fullPage: true,
  });
  const helmetCapture = await page.evaluate(() => reviewRoom.inspect());
  await page.locator("#view").selectOption("cannon-detail");
  await page.screenshot({
    path: join(out, "pc-cannon-detail.png"),
    fullPage: true,
  });
  const cannonCapture = await page.evaluate(() => reviewRoom.inspect());
  assert(helmetCapture.view.detailCrop && cannonCapture.view.detailCrop);
  assert.match(await page.locator("#view-status").innerText(), /cắt thân/);
  await writeFile(
    join(out, "detail-selected-snapshots.json"),
    JSON.stringify({ helmet: helmetCapture, cannon: cannonCapture }, null, 2) +
      "\n",
  );
  await page.locator("#reset-view").click();
  await page.evaluate(() => reviewRoom.seek(23));

  await page.evaluate(() => reviewRoom.seek(13));
  const paused = await page.evaluate(() => reviewRoom.inspect());
  await page.evaluate(() => reviewRoom.seek(19));
  const advanced = await page.evaluate(() => reviewRoom.inspect());
  assert(paused.fixturePaused && advanced.fixturePaused);
  for (let i = 0; i < 2; i++) {
    assert.equal(
      paused.panels[i].receipt.characterMixerTime,
      advanced.panels[i].receipt.characterMixerTime,
    );
    assert(
      advanced.panels[i].receipt.effectMixerTime >
        paused.panels[i].receipt.effectMixerTime,
    );
    assert(paused.panels[i].receipt.burst.visible);
    assert.equal(advanced.panels[i].receipt.burst.visible, false);
  }
  await page.evaluate(() => reviewRoom.seek(54));
  s = await page.evaluate(() => reviewRoom.inspect());
  for (const p of s.panels) {
    assert(p.receipt.characterMixerTime > 0);
    assert.equal(p.receipt.shot.triggerCount, 0);
    assert.equal(p.receipt.carry.triggerCount, 0);
  }
  await page.evaluate(() => reviewRoom.seek(72));
  s = await page.evaluate(() => reviewRoom.inspect());
  assert.equal(s.resources.liveMixers, 0);
  assert.equal(s.resources.liveCharacterRigs, 0);
  assert(
    s.panels.every((p) => p.aim === null && p.raw === null && !p.guidesVisible),
  );
  pass(
    "fixture-pause-reset-dispose",
    "Character pauses while FX advances/expires;reset preserves global clock but clears shot/carry;dispose has0 owned rigs/mixers and null observer",
  );
  await page.locator("#restart").click();
  assert.equal((await page.evaluate(() => reviewRoom.inspect())).frame, 0);
  await page.locator("#next").click();
  assert.equal((await page.evaluate(() => reviewRoom.inspect())).frame, 1);
  await page.locator("#previous").click();
  assert.equal((await page.evaluate(() => reviewRoom.inspect())).frame, 0);
  assert(await page.locator("#previous").isDisabled());
  await page.locator("#frame").focus();
  await page.keyboard.press("ArrowRight");
  assert.equal((await page.evaluate(() => reviewRoom.inspect())).frame, 1);
  await page.locator("#frame").evaluate((el) => {
    el.value = "23";
    el.dispatchEvent(new Event("input", { bubbles: true }));
  });
  assert.equal((await page.evaluate(() => reviewRoom.inspect())).frame, 23);
  await page.locator("#restart").click();
  await page.locator("#play").click();
  await page.waitForFunction(() => reviewRoom.inspect().frame > 1);
  await page.locator("#play").click();
  const held = await page.evaluate(() => reviewRoom.inspect());
  assert.equal(held.transportPlaying, false);
  await page.waitForTimeout(250);
  assert.deepEqual(
    (await page.evaluate(() => reviewRoom.inspect())).panels.map(
      (p) => p.receipt,
    ),
    held.panels.map((p) => p.receipt),
  );
  assert.equal(
    (await page.evaluate(() => reviewRoom.inspect())).frame,
    held.frame,
  );
  pass(
    "pc-transport-ui",
    "Actual click play/pause/restart/±1,range input and keyboard ArrowRight;view pause holds frame and both clocks",
  );
  await page.evaluate(() => reviewRoom.seek(23));
  const before = await page.evaluate(() => reviewRoom.inspect());
  await page.locator("#guides").check();
  const after = await page.evaluate(() => reviewRoom.inspect());
  assert.deepEqual(
    after.panels.map((p) => [p.receipt, p.raw, p.aim]),
    before.panels.map((p) => [p.receipt, p.raw, p.aim]),
  );
  assert(after.panels.every((p) => p.guidesVisible));
  for (const p of after.panels) {
    for (const [buf, a, b] of [
      [p.guideBuffers[0], p.aim.actualMuzzleM, p.aim.actualTipM],
      [p.guideBuffers[1], p.aim.nativeMuzzleM, p.aim.nativeTipM],
    ])
      assert.deepEqual(buf, Array.from(new Float32Array([...a, ...b])));
  }
  const detached = await page.evaluate(() => {
    const x = reviewRoom.inspect();
    x.panels[0].receipt.shot.triggerCount = 999;
    x.panels[0].raw.nodes.ArmR.quaternion[0] = 999;
    const p = reviewRoom.provenance();
    p.inputs.helper.sha256 = "bad";
    return (
      reviewRoom.inspect().panels[0].receipt.shot.triggerCount !== 999 &&
      reviewRoom.inspect().panels[0].raw.nodes.ArmR.quaternion[0] !== 999 &&
      reviewRoom.provenance().inputs.helper.sha256 !== "bad"
    );
  });
  assert(detached);
  pass(
    "guides-and-copied-dtos",
    "Toggle only visibility;drawnFloat32 buffers exact endpoints fromobserver;copied snapshot/provenance mutation does not reach session",
  );
  const isolation = await page.evaluate(() => reviewRoom.probeIsolation());
  assert(
    isolation.otherPanelUnchanged &&
      isolation.sourceUnchanged &&
      isolation.materialIsolation,
  );
  assert.equal(isolation.restoredFrame, 23);
  for (let k = 0; k < 25; k++) {
    await page.locator("#scenario").selectOption(options[1 + (k % 10)]);
    await page.evaluate(() => reviewRoom.seek(50));
    await page.evaluate(() => reviewRoom.seek(3));
    s = await page.evaluate(() => reviewRoom.inspect());
    assert.equal(s.resources.liveMixers, 4);
    assert.equal(s.resources.liveCharacterRigs, 2);
    assert.equal(s.resources.lastRetired.length, 2);
    assert(
      s.resources.lastRetired.every(
        (r) => r.totalMixerCount === 0 && r.characterRigCount === 0,
      ),
    );
    assert(s.resources.sourceUnchanged && s.resources.materialIsolation);
    assert.equal(s.resources.renderers, 2);
    assert.equal(s.resources.retainedPanelTemplates, 4);
    assert.equal(s.resources.guidePrimitives, 12);
    assert(s.panels.every((p) => p.receipt.burst.triggerCount === 0));
  }
  await page.locator("#scenario").selectOption("equal-time");
  await page.evaluate(() => reviewRoom.seek(17));
  s = await page.evaluate(() => reviewRoom.inspect());
  assert(s.panels.every((p) => p.receipt.shot.triggerCount === 3));
  pass(
    "lifecycle-isolation-and-profiles",
    "25 actual selector changes+backseeks across10profiles;<=4live mixers2rigs;last2retired receipts0resources;FX manual only;equal-time3shoots;leftFX advancement leaves right/source unchanged",
  );
  await page.locator("#scenario").selectOption("manual-pause-fx");
  await page.evaluate(() => reviewRoom.seek(13));
  await page.screenshot({
    path: join(out, "pc-paused-guides.png"),
    fullPage: true,
  });
  await page.locator("#view").selectOption("cannon-detail");
  await page.locator("#zoom").evaluate((el) => {
    el.value = "1.1";
    el.dispatchEvent(new Event("input", { bubbles: true }));
  });
  const expectedExportView = await page.evaluate(() => reviewRoom.inspect());
  const note =
    "Vai / nòng: cần xem lại. Tiếng Việt ✓\n<script>window.reviewInjected=1</script><img src=x onerror=window.reviewInjected=2>";
  await page.locator("#note").fill(note);
  const dl = page.waitForEvent("download");
  await page.locator("#export").click();
  const download = await dl;
  await download.saveAs(join(out, "observation.json"));
  exportValue = JSON.parse(
    await readFile(join(out, "observation.json"), "utf8"),
  );
  assert.equal(exportValue.note, note);
  assert.equal(exportValue.schema, "ST76_DRAFT_OBSERVATION_V1");
  assert.deepEqual(exportValue.snapshot.view, expectedExportView.view);
  assert.deepEqual(
    exportValue.snapshot.panels.map((p) => p.camera),
    expectedExportView.panels.map((p) => p.camera),
  );
  assert.equal(exportValue.snapshot.view.presetId, "cannon-detail");
  assert.equal(exportValue.snapshot.view.zoom, 1.1);
  assert.equal(exportValue.status, "DRAFT_OBSERVATION_NOT_APPROVAL");
  assert.equal(exportValue.snapshot.scenario, "manual-pause-fx");
  assert.equal(exportValue.snapshot.frame, 13);
  assert.deepEqual(exportValue.provenance, manifest);
  assert.equal(await page.evaluate(() => window.reviewInjected), undefined);
  assert.equal(await page.locator("#note script,#note img").count(), 0);
  assert(!JSON.stringify(exportValue).includes("APPROVED"));
  await page.locator("#scenario").selectOption("rapid");
  assert.equal(await page.locator("#note").inputValue(), note);
  await page.reload();
  await page.waitForFunction(() => window.reviewRoomReady);
  assert.equal(await page.locator("#note").inputValue(), "");
  pass(
    "local-draft-export",
    "Real browserdownload;Unicode/HTML note remains plain text;frame/scenario/source pins copied;DRAFT status;no approval;no automatic note persistence",
  );
  const touch = await browser.newContext({
    ...devices["Pixel 7 landscape"],
    viewport: { width: 915, height: 412 },
    acceptDownloads: true,
  });
  const tp = await touch.newPage();
  tp.on("pageerror", (e) => errors.push(e.message));
  tp.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  touch.on("request", (r) => {
    if (
      !r.url().startsWith(origin) &&
      !r.url().startsWith("blob:") &&
      !r.url().startsWith("data:")
    )
      externalRequests.push(r.url());
  });
  await tp.goto(url + "?debug=1");
  await tp.waitForFunction(() => window.reviewRoomReady);
  await tp.locator("#next").tap();
  assert.equal((await tp.evaluate(() => reviewRoom.inspect())).frame, 1);
  await tp.locator("#previous").tap();
  assert.equal((await tp.evaluate(() => reviewRoom.inspect())).frame, 0);
  await tp.locator("#scenario").selectOption("rapid");
  assert.equal(
    (await tp.evaluate(() => reviewRoom.inspect())).scenario,
    "rapid",
  );
  await tp.locator("#scenario").selectOption("manual-pause-fx");
  await tp.evaluate(() => reviewRoom.seek(23));
  await tp.locator("#guides").tap();
  s = await tp.evaluate(() => reviewRoom.inspect());
  assert(s.panels.every((p) => p.guidesVisible));
  await tp.locator("#view").selectOption("back-z-minus");
  await tp.locator("#zoom").focus();
  await tp.keyboard.press("ArrowRight");
  assert.equal((await tp.evaluate(() => reviewRoom.view())).zoom, 1.05);
  await tp.locator("#reset-view").tap();
  assert.equal(
    (await tp.evaluate(() => reviewRoom.view())).presetId,
    "threequarter75",
  );
  await tp.locator("#view").selectOption("back-z-minus");
  await tp.screenshot({
    path: join(out, "touch-back-inspection.png"),
    fullPage: true,
  });
  const layout = await tp.evaluate(() => ({
    width: innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    buttons: [
      ...document.querySelectorAll("button,select,summary,input[type=range]"),
    ].map((el) => ({
      id: el.id,
      tag: el.tagName,
      width: el.getBoundingClientRect().width,
      height: el.getBoundingClientRect().height,
    })),
    stages: [...document.querySelectorAll(".stage")].map((el) => ({
      width: el.getBoundingClientRect().width,
      height: el.getBoundingClientRect().height,
    })),
    stamps:
      document.body.innerText.includes("DRAFT") &&
      document.body.innerText.includes("G1 còn mở"),
  }));
  assert(layout.scrollWidth <= layout.width);
  assert(layout.buttons.every((b) => b.height >= 44));
  assert(layout.stages.every((v) => v.width > 300 && v.height === 200));
  assert(layout.stamps);
  assert.deepEqual(s.panels[0].camera, s.panels[1].camera);
  await writeFile(
    join(out, "touch-layout.json"),
    JSON.stringify(layout, null, 2) + "\n",
  );
  await tp.locator("#note").fill("Cảm ứng: ghi nhận nháp");
  const td = tp.waitForEvent("download");
  await tp.locator("#export").tap();
  const tdownload = await td;
  await tdownload.saveAs(join(out, "touch-observation.json"));
  const touchExport = JSON.parse(
    await readFile(join(out, "touch-observation.json")),
  );
  assert.equal(touchExport.note, "Cảm ứng: ghi nhận nháp");
  assert.equal(touchExport.snapshot.view.presetId, "back-z-minus");
  assert.equal(touchExport.snapshot.view.zoom, 1);
  await touch.close();
  pass(
    "touch-landscape-ui",
    "EmulatedPixel7landscape915x412;taps±1/guide/export+scenario/view/zoomkeyboard/reset;viewmetadata inJSON;stage200CSSpx;allbuttons/select/range/summary>=44px;nohorizontaloverflow;scroll to notes supported",
  );
  const normal = await context.newPage();
  normal.on("pageerror", (e) => errors.push(e.message));
  normal.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await normal.goto(url);
  await normal.waitForFunction(() => window.reviewRoomReady);
  assert.equal(await normal.evaluate(() => window.reviewRoom), undefined);
  await normal.locator("summary").click();
  await normal.locator("details img").scrollIntoViewIfNeeded();
  await normal.waitForFunction(() => {
    const el = document.querySelector("details img");
    return el.complete && el.naturalWidth > 0;
  });
  assert.match(
    await normal.locator("details").innerText(),
    /toàn thân và chi tiết/,
  );
  await normal.close();
  assert.equal(externalRequests.length, 0);
  assert(requests.every((r) => r.method === "GET"));
  assert.equal(errors.length, 0, JSON.stringify(errors));
  pass(
    "static-prefix-normal-mode-network",
    "Static/site works under/room/prefix;normalURL hasno debugAPI;conceptloads;allobservedrequests localGET;0console/pageerrors",
  );
  await context.close();
} finally {
  if (browser) await browser.close();
  server.kill("SIGTERM");
  await once(server, "exit");
}
for (const [file, hash] of Object.entries(sourcePins))
  assert.equal(sha(await readFile(join(pkg, file))), hash);
for (const pin of Object.values(manifest.inputs))
  assert.equal(sha(await readFile(join(repo, pin.path))), pin.sha256);
for (const [path, hash] of Object.entries(inputPins.parent75))
  assert.equal(sha(await readFile(join(repo, path))), hash);
pass(
  "post-run-source-immutability",
  "Product9files+all10frozeninput+8parent75source bytes unchanged after own build/tests;browser and server closed",
);
const report = {
  story: "ST-22-76",
  status: "PASS_FINITE_TECHNICAL_REVIEW",
  baseCommit: "79582abda3b6587b998021101fed5fe0a5c09623",
  productSource: sourcePins,
  groups,
  counts: { PASS: groups.length, NEEDS_WORK: 0, NOT_VERIFIED: 2 },
  notVerified: [
    "Art/naturalness/contact/target/profile/C1/runtime/performance/human/G1acceptance",
    "Realphone/browserplatform coverage and provider/login/credits/jobs",
  ],
  errors,
  externalRequests,
  limits: [
    "Independent review applies to standalone room only,notgame/runtime acceptance",
    "No provider job,balance or purchase action",
    "Guide2m remains diagnostic;no target/range/hit meaning",
    "Resource claims owned helper DTO/materialidentity/sourcefingerprint,notGPU/GC/performance",
  ],
};
await writeFile(
  join(out, "report.json"),
  JSON.stringify(report, null, 2) + "\n",
);
console.log(JSON.stringify({ status: report.status, counts: report.counts }));
