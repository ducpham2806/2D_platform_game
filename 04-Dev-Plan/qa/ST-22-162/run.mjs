import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { chromium } from "../../../game/node_modules/playwright/index.mjs";
import { rolldown } from "../../../game/node_modules/rolldown/dist/index.mjs";
const url = (p) => new URL(p, import.meta.url);
const json = (p) => JSON.parse(readFileSync(url(p)));
const sources = {
  runtime: [
    "game/public/assets/prototype3d/kai.glb",
    "8696927f5364735513196b9fa1acff5de71bc731d720fb47ad895d5db768ec12",
  ],
  draft: [
    "05-Assets/prototype-3d/review/kai-unit-k/pose-thigh-study/Unit-K-Pose-Thigh-draft.glb",
    "aa68df68e2269f8790767116ae1cfdee1645e548798c3c5a4f64633fa5bd572d",
  ],
};
const bundle = await rolldown({
  input: fileURLToPath(url("render.mjs")),
  platform: "browser",
});
const { output } = await bundle.generate({ format: "iife" });
await bundle.close();
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage();
  await page.addScriptTag({ content: output[0].code });
  const prior = json("../ST-22-161/results.json").rows;
  const results = [];
  for (const [source, [path, hash]] of Object.entries(sources)) {
    const glb = readFileSync(url("../../../" + path));
    assert.equal(createHash("sha256").update(glb).digest("hex"), hash);
    const { rows, png } = await page.evaluate((args) => window.capture(args), {
      source,
      data: glb.toString("base64"),
      config: json("../../../game/public/data/prototype3d.json"),
    });
    assert.deepEqual(
      rows.map((r) => r.fire),
      [13, 14, 19],
    );
    for (const r of rows) {
      const ref = prior.find((p) => p.source === source && p.fire === r.fire);
      assert.equal(r.frames.length, 6);
      for (const [i, f] of r.frames.entries()) {
        const expected = ref.frames[i];
        assert.equal(f.age, i);
        assert.equal(f.visible, expected.visible);
        assert.equal(f.opacity, expected.opacity);
        for (const k of ["muzzle", "center"])
          expected[k].forEach((v, j) => assert(Math.abs(f[k][j] - v) < 1e-6));
        if (!f.visible) assert.equal(f.pixels, 0);
      }
      console.log(
        source,
        r.fire,
        r.frames.map((f) => f.pixels),
      );
    }
    results.push(...rows);
    writeFileSync(url(source + ".png"), Buffer.from(png, "base64"));
  }
  writeFileSync(
    url("results.json"),
    JSON.stringify({ rows: results }, null, 2) + "\n",
  );
} finally {
  await browser.close();
}
