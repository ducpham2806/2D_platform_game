import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { chromium } from "../../../game/node_modules/playwright/index.mjs";
import { rolldown } from "../../../game/node_modules/rolldown/dist/index.mjs";
const url = (p) => new URL(p, import.meta.url);
const json = (p) => JSON.parse(readFileSync(url(p)));
const glb = readFileSync(
  url("../../../game/public/assets/prototype3d/kai.glb"),
);
assert.equal(
  createHash("sha256").update(glb).digest("hex"),
  "8696927f5364735513196b9fa1acff5de71bc731d720fb47ad895d5db768ec12",
);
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
  const { png, rows } = await page.evaluate((args) => window.capture(args), {
    config: json("../../../game/public/data/prototype3d.json"),
    data: glb.toString("base64"),
  });
  const ref = json("../ST-22-155/results.json").rows.find(
    (r) => r.source === "runtime" && r.hold === 1 && r.gap === 1 && r.cut === 5,
  );
  assert.deepEqual(rows[0].slice(0, 2), rows[1].slice(0, 2));
  for (const [i, row] of rows.entries()) {
    const target = i ? ref.dash : ref.still;
    assert.equal(row.length, 10);
    assert.equal(row[2].clip, i ? "Dash" : "Jump");
    for (const metric of ["mm", "dv"]) {
      const peak = row.slice(2).sort((a, b) => b[metric] - a[metric])[0];
      assert.equal(peak.step, target[metric + "Step"]);
      assert(
        Math.abs(peak[metric] - target[metric]) < 0.001,
        JSON.stringify(peak),
      );
    }
  }
  writeFileSync(url("frames.json"), JSON.stringify(rows, null, 2) + "\n");
  writeFileSync(url("kai.png"), Buffer.from(png, "base64"));
} finally {
  await browser.close();
}
