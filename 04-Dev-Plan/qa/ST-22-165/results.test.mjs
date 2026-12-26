import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const { rows } = JSON.parse(
  readFileSync(new URL("./results.json", import.meta.url)),
);
test("Dash changes only pose during the expected blend window", () => {
  assert.equal(rows.length, 24);
  for (const fire of [null, 13, 14, 15, 16, 17, 18, 19]) {
    const cases = rows.filter((r) => r.fire === fire);
    assert.deepEqual(
      cases.map((r) => r.strength),
      [0, 0.5, 1],
    );
    const base = cases[0].samples;
    for (const r of cases) {
      assert.equal(r.samples.length, 24);
      for (const [j, f] of r.samples.entries()) {
        assert.equal(f.i, 6 + j);
        assert.equal(f.clip, base[j].clip);
        assert.equal(f.flash, Boolean(fire && f.i >= fire && f.i < fire + 5));
        assert.equal(f.angle === null, !fire || f.i < fire);
        if (f.i === 6 || f.i >= 18) assert.deepEqual(f.local, base[j].local);
        if (r.strength && f.i === 12)
          assert.notDeepEqual(f.local, base[j].local);
      }
    }
  }
});
test("No anticipation of a future fire input", () => {
  for (const r of rows.filter((r) => r.fire)) {
    const idle = rows.find((b) => !b.fire && b.strength === r.strength);
    assert.deepEqual(
      r.samples.slice(0, r.fire - 6),
      idle.samples.slice(0, r.fire - 6),
    );
  }
});
