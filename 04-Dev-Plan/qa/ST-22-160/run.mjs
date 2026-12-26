import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { copyFileSync, linkSync, mkdtempSync, rmSync } from "node:fs";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { chromium } from "../../../game/node_modules/playwright/index.mjs";
import { rolldown } from "../../../game/node_modules/rolldown/dist/index.mjs";
const url = (p) => new URL(p, import.meta.url);
const json = (p) => JSON.parse(readFileSync(url(p)));
const glb = readFileSync(
  url(
    "../../../05-Assets/prototype-3d/review/kai-unit-k/pose-thigh-study/Unit-K-Pose-Thigh-draft.glb",
  ),
);
assert.equal(
  createHash("sha256").update(glb).digest("hex"),
  "aa68df68e2269f8790767116ae1cfdee1645e548798c3c5a4f64633fa5bd572d",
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
  const rows = await page.evaluate((args) => window.capture(args), {
    config: json("../../../game/public/data/prototype3d.json"),
    data: glb.toString("base64"),
  });
  const ref = json("../ST-22-159/results.json").rows.find(
    (r) => r.source === "draft" && r.hold === 1 && r.gap === 1 && r.cut === 5,
  );
  assert.equal(rows.length, 2);
  assert.deepEqual(rows[0].slice(0, 49), rows[1].slice(0, 49));
  for (const [side, row] of rows.entries()) {
    assert.equal(row.length, 60);
    for (const expected of side ? ref.smooth85 : ref.live) {
      const sample = row[expected.step + 36];
      assert.equal(sample.clip, expected.clip);
      for (const key of ["mm", "dv", "jumpWeight", "dashWeight"])
        assert(
          Math.abs(sample[key] - expected[key]) <
            (key.endsWith("Weight") ? 1e-6 : 0.001),
          key,
        );
    }
  }
  const dir = mkdtempSync(join(tmpdir(), "unit160-"));
  try {
    let n = 0;
    const framePath = (i) => join(dir, i + ".png");
    async function draw(index, slow) {
      const png = await page.evaluate(
        ([i, s]) => window.frame(i, s),
        [index, slow],
      );
      writeFileSync(framePath(n++), Buffer.from(png, "base64"));
    }
    for (let i = 0; i < 60; i++) await draw(i, false);
    for (; n < 180; n++) linkSync(framePath(n % 60), framePath(n));
    for (let i = 40; i < 60; i++) {
      const first = n;
      await draw(i, true);
      for (let repeat = 1; repeat < 12; repeat++)
        linkSync(framePath(first), framePath(n++));
    }
    assert.equal(n, 420);
    const video = join(dir, "unit-k.mp4");
    execFileSync("ffmpeg", [
      "-v",
      "error",
      "-framerate",
      "60",
      "-i",
      framePath("%d"),
      "-c:v",
      "libx264",
      "-threads",
      "3",
      "-crf",
      "16",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      video,
    ]);
    const probe = JSON.parse(
      execFileSync("ffprobe", [
        "-v",
        "error",
        "-count_frames",
        "-show_streams",
        "-of",
        "json",
        video,
      ]),
    ).streams[0];
    assert.deepEqual(
      [
        probe.width,
        probe.height,
        probe.avg_frame_rate,
        Number(probe.nb_read_frames),
        Number(probe.duration),
      ],
      [960, 720, "60/1", 420, 7],
    );
    copyFileSync(video, url("unit-k.mp4"));
    writeFileSync(url("frames.json"), JSON.stringify(rows, null, 2) + "\n");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
} finally {
  await browser.close();
}
