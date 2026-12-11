/** ST77 evidence capture only; frozen76 product is read-only. REPO FRESH_EXTERNAL_OUT */
import assert from "node:assert/strict";
import { spawn, execFileSync } from "node:child_process";
import { once } from "node:events";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { resolve, join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { sha, freshExternal, inventory } from "./read-glb-inventory.mjs";
const [repoArg, outArg] = process.argv.slice(2);
assert(repoArg && outArg, "REPO FRESH_EXTERNAL_OUT");
const { repo, out } = await freshExternal(repoArg, outArg),
  own = dirname(fileURLToPath(import.meta.url));
const pins = JSON.parse(await readFile(join(own, "input-pins.json"), "utf8"));
async function checkPins() {
  for (const [rel, expected] of Object.entries(pins.repoFiles))
    assert.equal(sha(await readFile(join(repo, rel))), expected, rel);
  for (const [rel, expected] of Object.entries(pins.packetScripts))
    assert.equal(sha(await readFile(join(own, rel))), expected, rel);
  const doc = execFileSync(
    "git",
    ["show", `${pins.baseCommit}:canvas/documents/unit-k-production.md`],
    { cwd: repo },
  );
  assert.equal(sha(doc), pins.canonicalDocumentAtBaseSha256);
}
await checkPins();
await mkdir(out);
await mkdir(join(out, "captures"));
const product = join(
  repo,
  "05-Assets/prototype-3d/review/kai-unit-k/bridge-inspection-room",
);
const buildLog = execFileSync(
  process.execPath,
  [join(product, "build-review-room.mjs"), repo, join(out, "_build")],
  { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
);
await writeFile(join(out, "build-log.txt"), buildLog);
const manifest = JSON.parse(
  await readFile(join(out, "_build/site/provenance.json"), "utf8"),
);
const frozen = JSON.parse(
  await readFile(
    join(repo, "04-Dev-Plan/qa/ST-22-76/media/capture-report.json"),
    "utf8",
  ),
).reports[0].snapshot;
const req = createRequire(join(repo, "game/package.json")),
  { chromium } = req("playwright");
const server = spawn(
  process.execPath,
  [join(product, "serve-review-room.mjs"), join(out, "_build/site")],
  { stdio: ["ignore", "pipe", "pipe"] },
);
let browser;
try {
  const port = await new Promise((res, rej) => {
    let raw = "";
    server.stdout.on("data", (b) => {
      raw += b;
      try {
        res(JSON.parse(raw.split("\n")[0]).port);
      } catch {}
    });
    server.on("error", rej);
    server.on("exit", (code) => rej(Error("Server exit " + code)));
  });
  browser = await chromium.launch({
    executablePath: "/usr/bin/chromium",
    headless: true,
    args: ["--no-sandbox"],
  });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  const errors = [],
    externalRequests = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("response", (r) => {
    if (r.status() >= 400)
      errors.push("HTTP " + r.status() + " " + new URL(r.url()).pathname);
  });
  page.on("request", (r) => {
    if (!r.url().startsWith(`http://127.0.0.1:${port}/`))
      externalRequests.push(r.url());
  });
  await page.goto(`http://127.0.0.1:${port}/?debug=1`);
  await page.waitForFunction(() => window.reviewRoomReady);
  const reports = [];
  for (const id of [
    "front-z-plus",
    "back-z-minus",
    "side-x-plus",
    "side-x-minus",
    "helmet-detail",
    "cannon-detail",
  ]) {
    await page.locator("#view").selectOption(id);
    const s = await page.evaluate(() => window.reviewRoom.inspect());
    assert.equal(s.frame, 0);
    assert.equal(s.timeSeconds, 0);
    assert.equal(s.scenario, "manual-pause-fx");
    assert(!s.transportPlaying && !s.fixturePaused && !s.guidesEnabled);
    assert.equal(s.view.zoom, 1);
    assert.equal(s.view.presetId, id);
    assert.deepEqual(s.panels[0].camera, s.panels[1].camera);
    assert.equal(s.resources.liveMixers, 4);
    assert(s.resources.sourceUnchanged && s.resources.materialIsolation);
    for (let i = 0; i < 2; i++) {
      assert.deepEqual(s.panels[i].receipt, frozen.panels[i].receipt);
      assert.deepEqual(s.panels[i].raw, frozen.panels[i].raw);
      assert.deepEqual(s.panels[i].aim, frozen.panels[i].aim);
      assert.equal(s.panels[i].receipt.actions[0].time, 0.12);
    }
    assert.deepEqual(s.panels[0].raw, s.panels[1].raw);
    const file = "captures/" + id + ".png";
    await page.screenshot({ path: join(out, file), fullPage: true });
    reports.push({
      id,
      file,
      pngSha256: sha(await readFile(join(out, file))),
      frame: s.frame,
      timeSeconds: s.timeSeconds,
      scenario: s.scenario,
      transportPlaying: s.transportPlaying,
      guidesEnabled: s.guidesEnabled,
      view: s.view,
      panels: s.panels.map((p) => ({
        variant: p.variant,
        camera: p.camera,
        viewport: p.viewport,
        receiptSha256: sha(Buffer.from(JSON.stringify(p.receipt))),
        rawPoseSha256: sha(Buffer.from(JSON.stringify(p.raw))),
        observerSha256: sha(Buffer.from(JSON.stringify(p.aim))),
        state: p.receipt.state,
        baseClip: p.receipt.baseClip,
        actions: p.receipt.actions,
        characterMixerTime: p.receipt.characterMixerTime,
        effectMixerTime: p.receipt.effectMixerTime,
        shotActive: p.receipt.shot.active,
        burstVisible: p.receipt.burst.visible,
        ownedResources: p.receipt.resources,
      })),
      resources: s.resources,
    });
  }
  await page.goto(`http://127.0.0.1:${port}/`);
  await page.waitForFunction(() => window.reviewRoomReady);
  assert.equal(
    await page.evaluate(() => typeof window.reviewRoom),
    "undefined",
  );
  assert.deepEqual(errors, []);
  assert.deepEqual(externalRequests, []);
  await context.close();
  await checkPins();
  const report = {
    schema: "ST77_ART_CAPTURE_PROVENANCE_V1",
    status: "CAPTURE_SELF_CHECKED_NOT_ART_APPROVAL",
    baseCommit: pins.baseCommit,
    authorRole: "AI_WORKER_NOT_HUMAN_FEEDBACK",
    sourceRoom: "ST-22-76 frozen9files",
    scenePose: "Run frame0 with source phase0.12;notneutralTpose",
    viewport: {
      width: 1280,
      height: 800,
      deviceScaleFactor: 1,
      fullPage: true,
    },
    sharedCamera: true,
    fixedLighting: true,
    allSixPosesExactFrozen76Frame0: true,
    pairedVariantRawPoseIdentical: true,
    normalUrlDebugApiAbsent: true,
    errors,
    externalRequests,
    tools: {
      node: process.version,
      chromium: browser.version(),
      three: JSON.parse(
        await readFile(
          join(repo, "game/node_modules/three/package.json"),
          "utf8",
        ),
      ).version,
    },
    sourceManifest: manifest,
    reports,
    limits: [
      "Paired variants identical atframe0;images do not compare bridge motion or choose winner",
      "Concept neutral pose/lighting/perspective differs from Run sample;no image proportion/IoU/colorhex scoring",
      "Capture validity does not approve art,topology,animation,contact,performance,runtime,human orG1",
    ],
  };
  await writeFile(
    join(out, "capture-report.json"),
    JSON.stringify(report, null, 2) + "\n",
  );
  await writeFile(
    join(out, "glb-inventory.json"),
    JSON.stringify(await inventory(repo), null, 2) + "\n",
  );
  console.log(
    JSON.stringify({
      captures: reports.length,
      consolePageErrors: errors.length,
      externalRequests: externalRequests.length,
      status: report.status,
    }),
  );
} finally {
  await browser?.close();
  server.kill("SIGTERM");
  if (server.exitCode === null) await once(server, "exit");
}
