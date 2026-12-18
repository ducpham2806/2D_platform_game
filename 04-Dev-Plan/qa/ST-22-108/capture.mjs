import { posePair } from "./measure.mjs";
import { chromium } from "../../../game/node_modules/playwright/index.mjs";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
const read = (path) => readFileSync(new URL(path, import.meta.url));
const report = JSON.parse(read("results.json"));
const asset = read(
  "../../../05-Assets/prototype-3d/review/kai-unit-k/pose-thigh-study/Unit-K-Pose-Thigh-draft.glb",
);
const sha = (b) => createHash("sha256").update(b).digest("hex");
assert.equal(sha(asset), report.source);
const browser = await chromium.launch({
  headless: true,
  executablePath: "/usr/bin/chromium",
  args: [
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
  ],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1600, height: 910 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route("**/*", (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === "/")
      return route.fulfill({
        contentType: "text/html",
        body: read("viewer.html"),
      });
    if (path === "/asset.glb")
      return route.fulfill({ contentType: "model/gltf-binary", body: asset });
    if (/^\/(build|examples)\/[\w/.-]+\.js$/.test(path) && !path.includes(".."))
      return route.fulfill({
        contentType: "text/javascript",
        body: read("../../../game/node_modules/three" + path),
      });
    return route.abort();
  });
  await page.goto("https://unit-k.invalid/");
  const frames = await page.evaluate(
    async (data) => await window.renderSheet(data),
    report,
  );
  const refs = report.grids[1].poses.flatMap((p) => posePair(p.t));
  assert.deepEqual(
    refs.map(sha),
    report.grids[1].poses.flatMap((p) => [p.base, p.trial]),
  );
  assert.equal(frames.length, refs.length);
  let maxComponentErrorM = 0;
  for (const [i, row] of frames.entries()) {
    assert.equal(row.length, refs[i].length);
    for (const [j, x] of row.entries())
      maxComponentErrorM = Math.max(
        maxComponentErrorM,
        Math.abs(refs[i][j] - x),
      );
  }
  assert(maxComponentErrorM < 1e-9, String(maxComponentErrorM));
  assert.deepEqual(errors, []);
  const png = await page.screenshot({ path: process.argv[2] });
  console.log(
    JSON.stringify(
      {
        browser: browser.version(),
        poses: frames.length,
        maxComponentErrorM,
        sha256: sha(png),
        errors,
      },
      null,
      2,
    ),
  );
} finally {
  await browser.close();
}
