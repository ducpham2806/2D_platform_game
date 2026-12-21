import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url))).rows;
const rows = read("results.json");
const prior = read("../ST-22-161/results.json");
test("both rigs reproduce the three six-frame shot traces", () => {
  const cases = new Set(
    ["runtime", "draft"].flatMap((s) => [13, 14, 19].map((n) => s + n)),
  );
  for (const { source, fire, frames } of rows) {
    assert(cases.delete(source + fire));
    const ref = prior.find((r) => r.source === source && r.fire === fire);
    assert.equal(frames.length, 6);
    for (const [i, f] of frames.entries()) {
      assert.equal(f.age, i);
      const expected = ref.frames[i];
      assert.equal(f.opacity, expected.opacity);
      assert.equal(f.visible, expected.visible);
      for (const k of ["center", "muzzle"])
        expected[k].forEach((v, j) => assert(Math.abs(v - f[k][j]) < 1e-6));
    }
  }
  assert.equal(cases.size, 0);
});
test("flash affects pixels only on visible steps, with or without the bolt", () => {
  for (const { frames } of rows)
    for (const f of frames) {
      for (const n of [f.pixels, f.noBoltPixels]) {
        assert(Number.isInteger(n) && n >= 0 && n <= 420 * 260);
        assert.equal(n > 0, f.visible);
      }
    }
});
