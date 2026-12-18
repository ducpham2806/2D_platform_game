/** ST76 same-author self-check, not independent acceptance. REPO PACKAGE FRESH_OUT */
import assert from "node:assert/strict";
import { spawn, execFileSync } from "node:child_process";
import { once } from "node:events";
import {
  readFile,
  writeFile,
  mkdir,
  realpath,
  lstat,
  symlink,
  copyFile,
} from "node:fs/promises";
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { gunzipSync } from "node:zlib";
const [repoArg, pkgArg, outArg] = process.argv.slice(2);
assert(repoArg && pkgArg && outArg);
const repo = await realpath(resolve(repoArg)),
  pkg = await realpath(resolve(pkgArg)),
  out = resolve(outArg);
assert(
  out !== "/" &&
    out !== repo &&
    !out.startsWith(repo + "/") &&
    !repo.startsWith(out + "/"),
);
for (let p = out; ; p = dirname(p)) {
  try {
    let s = await lstat(p);
    assert(s.isDirectory() && !s.isSymbolicLink());
  } catch (e) {
    if (e.code !== "ENOENT") throw e;
  }
  if (dirname(p) === p) break;
}
await mkdir(out);
const req = createRequire(join(repo, "game/package.json")),
  { chromium, devices } = req("playwright"),
  hash = (b) => createHash("sha256").update(b).digest("hex"),
  checks = [],
  pass = (id, detail) => checks.push({ id, status: "PASS", detail });
const sourceNames = [
    "app.mjs",
    "index.html",
    "style.css",
    "build-review-room.mjs",
    "serve-review-room.mjs",
    "inspection-views.json",
    "README.md",
    "DELIVERABLES.json",
    "SHA256SUMS",
  ],
  sourcePins = {};
for (const n of sourceNames) sourcePins[n] = hash(await readFile(join(pkg, n)));
const builder = join(pkg, "build-review-room.mjs");
await writeFile(
  join(out, "build-log.txt"),
  execFileSync(process.execPath, [builder, repo, join(out, "build")], {
    encoding: "utf8",
  }),
);
const manifest = JSON.parse(
    await readFile(join(out, "build/build-manifest.json"), "utf8"),
  ),
  views = JSON.parse(
    await readFile(join(pkg, "inspection-views.json"), "utf8"),
  );
assert.equal(Object.keys(manifest.inputs).length, 10);
assert.equal(Object.keys(manifest.parent75.files).length, 8);
assert.equal(
  manifest.sourceHashes["inspection-views.json"],
  sourcePins["inspection-views.json"],
);
pass(
  "build-provenance",
  "Own build;10frozen inputs,8immutable parent75pins,newconfig/codehashes;existing Vite/Three MIT",
);
execFileSync(
  process.execPath,
  [
    fileURLToPath(new URL("./measure-frame0.mjs", import.meta.url)),
    repo,
    join(out, "measurement"),
  ],
  { stdio: "pipe" },
);
const measured = JSON.parse(
  await readFile(join(out, "measurement/framing-measurements.json"), "utf8"),
);
for (const k of Object.keys(views.measurement))
  assert.deepEqual(measured[k], views.measurement[k], k);
assert.equal(measured.meshes.length, 6);
assert.equal(
  measured.meshes.reduce((n, m) => n + m.vertices, 0),
  6832,
);
pass(
  "measured-static-anchors",
  "Recomputed6skinnedmeshes/6832vertices,weight>.5Helmet/ForearmR bounds andfixedtargets matchconfig exactly;FX excluded",
);
const rejects = [];
async function reject(id, rr, oo, pattern) {
  assert.throws(
    () => execFileSync(process.execPath, [builder, rr, oo], { stdio: "pipe" }),
    pattern,
  );
  rejects.push(id);
}
await reject("existing", repo, join(out, "build"), /Fresh output/);
await reject(
  "repo-output",
  repo,
  join(repo, "ST76-must-not-write"),
  /outside repo/,
);
await reject("root", repo, "/", /outside repo/);
await symlink(out, join(out, "link"));
await reject("symlink", repo, join(out, "link/bad"), /symlink/);
const fake = join(out, "parent-tamper-repo");
for (const v of Object.values(manifest.inputs)) {
  const d = join(fake, v.path);
  await mkdir(dirname(d), { recursive: true });
  await copyFile(join(repo, v.path), d);
}
for (const name of Object.keys(manifest.parent75.files)) {
  const rel = join(manifest.parent75.relative, name),
    d = join(fake, rel);
  await mkdir(dirname(d), { recursive: true });
  await copyFile(join(repo, rel), d);
}
await writeFile(
  join(fake, manifest.parent75.relative, "README.md"),
  "tampered",
);
await reject(
  "parent75-tamper",
  fake,
  join(out, "bad-parent-output"),
  /Frozen parent75 mismatch/,
);
pass("builder-reject-guards", rejects);
const server = spawn(
  process.execPath,
  [join(pkg, "serve-review-room.mjs"), join(out, "build/site")],
  { stdio: ["ignore", "pipe", "pipe"] },
);
const port = await new Promise((r, j) => {
  server.stdout.once("data", (b) => r(JSON.parse(b).port));
  server.once("error", j);
});
let browser;
const errors = [],
  requests = [];
function observe(page) {
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("request", (r) => requests.push(r.url()));
}
const pure = (s) => ({
  frame: s.frame,
  time: s.timeSeconds,
  transport: s.transportPlaying,
  fixturePaused: s.fixturePaused,
  panels: s.panels.map((p) => ({
    receipt: p.receipt,
    aim: p.aim,
    raw: p.raw,
    guides: p.guideBuffers,
    visible: p.guidesVisible,
  })),
  resources: s.resources,
});
try {
  browser = await chromium.launch({
    executablePath: "/usr/bin/chromium",
    headless: true,
    args: ["--no-sandbox"],
  });
  const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      acceptDownloads: true,
    }),
    page = await context.newPage();
  observe(page);
  await page.goto(`http://127.0.0.1:${port}/?debug=1`);
  await page.waitForFunction(() => window.reviewRoomReady);
  let s = await page.evaluate(() => reviewRoom.inspect());
  assert.equal(s.view.presetId, "threequarter75");
  assert.equal(s.view.zoom, 1);
  const old75 = JSON.parse(
    await readFile(
      join(
        repo,
        "04-Dev-Plan/qa/ST-22-75/worker/selfcheck/final2/pc-state.json",
      ),
      "utf8",
    ),
  );
  for (let p = 0; p < 2; p++) {
    const c = s.panels[p].camera;
    assert.deepEqual(
      { fov: c.fov, position: c.position, quaternion: c.quaternion },
      old75.panels[p].camera,
    );
  }
  pass(
    "default75-camera-exact",
    "Same position,quaternion,FOV as frozen75;defaultzoom1 andcoupled cameras",
  );
  const old = {};
  for (const v of ["control", "candidate"])
    old[v] = JSON.parse(
      gunzipSync(
        await readFile(
          join(
            repo,
            `04-Dev-Plan/qa/ST-22-74/media/${v}/render-report.json.gz`,
          ),
        ),
      ),
    );
  for (let f = 0; f <= 78; f++) {
    s = await page.evaluate((f) => reviewRoom.seek(f), f);
    for (let p = 0; p < 2; p++) {
      const row =
        old[p ? "candidate" : "control"].frames.find(
          (x) => x.frame === f && x.viewport.width === 960,
        ) || old[p ? "candidate" : "control"].frames[f];
      assert.deepEqual(s.panels[p].receipt, row.receipt);
      assert.deepEqual(s.panels[p].aim, row.aimReference);
      if (s.panels[p].raw) {
        assert.deepEqual(
          s.panels[p].raw.characterMatrix,
          row.raw.characterMatrix,
        );
        assert.deepEqual(s.panels[p].raw.nodes, row.raw.nodes);
      }
    }
  }
  assert.equal(s.resources.liveMixers, 0);
  pass(
    "manual158-parity",
    "79frames×2:receipt/aim/raw14nodes/characterMatrix exactfrozen74;dispose0ownedmixers",
  );
  await page.evaluate(() => reviewRoom.seek(23));
  await page.locator("#guides").check();
  const before = await page.evaluate(() => reviewRoom.inspect()),
    ndc = JSON.stringify(before.panels.map((p) => p.guideNdc));
  const cameraChanges = [];
  for (const v of views.views) {
    await page.locator("#view").selectOption(v.id);
    for (const zoom of [0.75, 1, 1.5]) {
      await page.locator("#zoom").fill(String(zoom));
      await page.locator("#zoom").dispatchEvent("input");
      s = await page.evaluate(() => reviewRoom.inspect());
      assert.deepEqual(pure(s), pure(before));
      assert.deepEqual(s.panels[0].camera, s.panels[1].camera);
      assert.equal(s.view.presetId, v.id);
      assert.equal(s.view.zoom, zoom);
      const expected = v.position.map((x, i) =>
        zoom === 1 ? x : (x - v.target[i]) / zoom + v.target[i],
      );
      assert.deepEqual(s.panels[0].camera.position, expected);
      cameraChanges.push({ view: v.id, zoom, camera: s.panels[0].camera });
    }
  }
  assert.notEqual(JSON.stringify(s.panels.map((p) => p.guideNdc)), ndc);
  await page.locator("#reset-view").click();
  s = await page.evaluate(() => reviewRoom.inspect());
  assert.deepEqual(pure(s), pure(before));
  assert.equal(s.view.presetId, "threequarter75");
  assert.equal(s.view.zoom, 1);
  pass(
    "camera-only-21-combinations",
    "7views×3zoom;receipts/raw/aim/worldguidebuffers/clocks/resourcesunchanged,pairedcamerasexact,reset75;NDCchanges",
  );
  await writeFile(
    join(out, "camera-combinations.json"),
    JSON.stringify(cameraChanges, null, 2) + "\n",
  );
  const projections = [];
  for (const frame of [0, 13, 23]) {
    await page.evaluate((f) => reviewRoom.seek(f), frame);
    for (const id of [
      "front-z-plus",
      "back-z-minus",
      "side-x-plus",
      "side-x-minus",
    ]) {
      await page.locator("#view").selectOption(id);
      const p = await page.evaluate(() => reviewRoom.framing());
      for (const q of p) {
        assert.equal(q.body.vertices, 6832);
        assert.equal(q.body.inside, q.body.vertices);
      }
      projections.push({ frame, view: id, projection: p });
    }
  }
  await page.evaluate(() => reviewRoom.seek(0));
  for (const [id, region] of [
    ["helmet-detail", "helmet"],
    ["cannon-detail", "cannon"],
  ]) {
    await page.locator("#view").selectOption(id);
    const p = await page.evaluate(() => reviewRoom.framing());
    for (const q of p) assert.equal(q[region].inside, q[region].vertices);
    projections.push({ frame: 0, view: id, projection: p });
    await page.locator("#guides").uncheck();
    await page.screenshot({
      path: join(out, "pc-" + id + "-frame0.png"),
      fullPage: true,
    });
  }
  pass(
    "finite-frustum-framing",
    "4orthogonalviews×frames0/13/23×2all6832bodyverticesinfrustum atzoom1;head/cannonweightedregionsinsideatframe0;notocclusionproof",
  );
  await writeFile(
    join(out, "projections.json"),
    JSON.stringify(projections, null, 2) + "\n",
  );
  const copied = await page.evaluate(() => {
    let a = reviewRoom.inspect();
    a.view.fixedTargetM[0] = 999;
    a.panels[0].camera.position[0] = 999;
    let v = reviewRoom.view();
    v.fixedTargetM[1] = 999;
    let failures = 0;
    for (const f of [
      () => reviewRoom.chooseView("bad"),
      () => reviewRoom.setZoom(NaN),
      () => reviewRoom.setZoom(0.74),
      () => reviewRoom.setZoom(1.51),
      () => reviewRoom.setZoom(1.03),
    ])
      try {
        f();
      } catch {
        failures++;
      }
    return { failures, snapshot: reviewRoom.inspect() };
  });
  assert.equal(copied.failures, 5);
  assert(copied.snapshot.view.fixedTargetM.every((x) => Math.abs(x) < 99));
  assert(
    copied.snapshot.panels[0].camera.position.every((x) => Math.abs(x) < 99),
  );
  pass(
    "copied-view-and-rejects",
    "Mutatingcopiedview/camera cannotreachlive state;5invalidid/zoomrejections",
  );
  await page.locator("#restart").click();
  await page.locator("#play").click();
  await page.waitForFunction(() => reviewRoom.inspect().frame >= 2);
  const during = await page.evaluate(() => {
    const b = reviewRoom.inspect();
    reviewRoom.chooseView("front-z-plus");
    reviewRoom.setZoom(1.1);
    const a = reviewRoom.inspect();
    return { before: b, after: a };
  });
  assert(during.after.transportPlaying);
  assert.deepEqual(pure(during.after), pure(during.before));
  await page.waitForFunction(
    (f) => reviewRoom.inspect().frame > f,
    during.after.frame,
  );
  await page.locator("#play").click();
  const held = await page.evaluate(() => reviewRoom.inspect());
  await page.waitForTimeout(120);
  assert.deepEqual(await page.evaluate(() => reviewRoom.inspect()), held);
  pass(
    "playing-view-change",
    "View/zoomdo notpause/reset evenwhileplaying;timelinecontinues;viewpauseholdsbothclocks",
  );
  await page.locator("#restart").click();
  await page.locator("#reset-view").click();
  await page.locator("#zoom").focus();
  await page.keyboard.press("ArrowRight");
  s = await page.evaluate(() => reviewRoom.inspect());
  assert.equal(s.view.zoom, 1.05);
  assert.equal(s.frame, 0);
  await page.locator("#view").selectOption("cannon-detail");
  await page.locator("#zoom").fill("1.2");
  await page.locator("#zoom").dispatchEvent("input");
  const note = "<img src=x onerror=alert(1)> Tiếng Việt — nháp";
  await page.locator("#note").fill(note);
  let pending = page.waitForEvent("download");
  await page.locator("#export").click();
  let download = await pending;
  await download.saveAs(join(out, "observation.json"));
  const exported = JSON.parse(
    await readFile(join(out, "observation.json"), "utf8"),
  );
  assert.equal(exported.note, note);
  assert.equal(exported.status, "DRAFT_OBSERVATION_NOT_APPROVAL");
  assert.equal(exported.snapshot.view.presetId, "cannon-detail");
  assert.equal(exported.snapshot.view.zoom, 1.2);
  assert.equal(exported.snapshot.frame, 0);
  assert.equal(
    exported.provenance.sourceHashes["inspection-views.json"],
    sourcePins["inspection-views.json"],
  );
  assert.deepEqual(
    exported.snapshot.panels[0].camera.target,
    views.views.at(-1).target,
  );
  assert.equal(await page.locator(".notes img").count(), 0);
  pass(
    "keyboard-zoom-export",
    "ArrowRight1→1.05withoutadvancingframe;realdownloadplainnoteincludesview/zoom/target/cameraposeandconfig/code/inputpins;DRAFTonly",
  );
  const pcLayout = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth > innerWidth,
    stageHeight: document.querySelector("#stage0").getBoundingClientRect()
      .height,
    targets: [
      ...document.querySelectorAll(
        "button,select,input[type=range],label.check",
      ),
    ].map((e) => ({ id: e.id, height: e.getBoundingClientRect().height })),
  }));
  assert(!pcLayout.overflow);
  assert.equal(pcLayout.stageHeight, 360);
  assert(pcLayout.targets.every((x) => x.height >= 44));
  pass("pc-layout", pcLayout);
  await context.close();
  const touch = await browser.newContext({
      ...devices["Pixel 7"],
      viewport: { width: 915, height: 412 },
      isMobile: true,
      hasTouch: true,
      acceptDownloads: true,
    }),
    tp = await touch.newPage();
  observe(tp);
  await tp.goto(`http://127.0.0.1:${port}/?debug=1`);
  await tp.waitForFunction(() => window.reviewRoomReady);
  await tp.locator("#view").selectOption("back-z-minus");
  await tp.locator("#zoom").fill(".75");
  await tp.locator("#zoom").dispatchEvent("input");
  await tp.locator("#reset-view").tap();
  s = await tp.evaluate(() => reviewRoom.inspect());
  assert.equal(s.view.presetId, "threequarter75");
  assert.equal(s.view.zoom, 1);
  await tp.locator("#view").selectOption("back-z-minus");
  await tp.locator("#frame").fill("13");
  await tp.locator("#frame").dispatchEvent("input");
  await tp.locator("#stage0").scrollIntoViewIfNeeded();
  const touchLayout = await tp.evaluate(() => ({
    overflow: document.documentElement.scrollWidth > innerWidth,
    stageHeight: document.querySelector("#stage0").getBoundingClientRect()
      .height,
    targets: [
      ...document.querySelectorAll(
        "button,select,input[type=range],label.check",
      ),
    ].map((e) => ({ id: e.id, height: e.getBoundingClientRect().height })),
    snapshot: reviewRoom.inspect(),
  }));
  assert(!touchLayout.overflow);
  assert.equal(touchLayout.stageHeight, 200);
  assert(touchLayout.targets.every((x) => x.height >= 44));
  await tp.screenshot({
    path: join(out, "touch-back-frame13.png"),
    fullPage: true,
  });
  await writeFile(
    join(out, "touch-layout.json"),
    JSON.stringify(touchLayout, null, 2) + "\n",
  );
  await tp.locator("#note").fill("Góc sau — ghi nhận nháp");
  pending = tp.waitForEvent("download");
  await tp.locator("#export").tap();
  download = await pending;
  await download.saveAs(join(out, "touch-observation.json"));
  assert.equal(
    JSON.parse(await readFile(join(out, "touch-observation.json"), "utf8"))
      .snapshot.view.presetId,
    "back-z-minus",
  );
  pass(
    "touch-landscape",
    "Pixel7emulated915x412;view/zoom/reset tap,200pxstage,scrollnotes/export;nohorizontaloverflow;>=44pxtargets",
  );
  await touch.close();
  const normal = await browser.newPage();
  observe(normal);
  await normal.goto(`http://127.0.0.1:${port}/`);
  await normal.waitForFunction(() => window.reviewRoomReady);
  assert.equal(
    await normal.evaluate(() => typeof window.reviewRoom),
    "undefined",
  );
  await normal.close();
  assert.deepEqual(errors, []);
  assert(requests.every((u) => u.startsWith(`http://127.0.0.1:${port}/`)));
  for (const [name, pin] of Object.entries(sourcePins))
    assert.equal(hash(await readFile(join(pkg, name))), pin);
  pass(
    "normal-errors-source",
    "NormalURLnoAPI;all3contexts0console/pageerrors/allobservedrequests local;source9filesunchanged",
  );
  await writeFile(
    join(out, "selfcheck-report.json"),
    JSON.stringify(
      {
        status: "PASS_SAME_AUTHOR_SELF_CHECK",
        checks,
        sourcePins,
        notVerified: [
          "Independentreviewbyanotherauthor",
          "Art/motion/occlusion/profile/G1acceptance",
          "Performance/GPU/GC/fullpageteardown/realphone",
        ],
      },
      null,
      2,
    ) + "\n",
  );
  console.log(JSON.stringify({ pass: checks.length, out }));
} finally {
  await browser?.close();
  server.kill("SIGTERM");
  await once(server, "exit");
}
