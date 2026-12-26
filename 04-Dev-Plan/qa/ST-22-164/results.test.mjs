import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const { rows } = JSON.parse(
  readFileSync(new URL("./results.json", import.meta.url)),
);
test("Seven matched Dash exits per timing, sampled through age 10", () => {
  assert.equal(rows.length, 21);
  for (const steps of [null, 4, 2]) {
    const cases = rows.filter((r) => r.steps === steps);
    assert.deepEqual(
      cases.map((r) => r.fire),
      [13, 14, 15, 16, 17, 18, 19],
    );
    for (const r of cases) {
      assert.deepEqual(
        r.samples.map((f) => f.age),
        Array.from({ length: 11 }, (_, i) => i),
      );
      assert.equal(r.peakMm, Math.max(...r.samples.map((f) => f.mm)));
      assert.equal(r.peakDeltaV, Math.max(...r.samples.map((f) => f.deltaV)));
      assert.equal(
        r.first,
        r.samples.findIndex((f) => f.angle < 10),
      );
    }
  }
});
test("Earlier alignment during flash costs a higher peak velocity change", () => {
  for (const r of rows.filter((r) => r.steps)) {
    const base = rows.find((b) => b.steps === null && b.fire === r.fire);
    assert.equal(base.first, 5);
    assert.equal(base.samples[5].flash, false);
    assert.equal(r.first, 4);
    assert.equal(r.samples[4].flash, true);
    assert(r.samples[0].angle < base.samples[0].angle);
    assert(r.samples[0].angle > 55);
    assert(r.peakDeltaV > base.peakDeltaV);
  }
});
