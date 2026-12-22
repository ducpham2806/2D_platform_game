import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) =>
  JSON.parse(readFileSync(new URL(path, import.meta.url))).rows;
const rows = read("results.json");
const draft = read("../ST-22-161/results.json").filter(
  (r) => r.source === "draft",
);
const minus = (a, b) => a.map((v, i) => v - b[i]);
const degrees = (radians) => (radians * 180) / Math.PI;

test("one pre-shot and eleven shot samples per firing step", () => {
  assert.deepEqual(
    rows.map((r) => r.fire).sort((a, b) => a - b),
    [13, 14, 15, 16, 17, 18, 19],
  );
  for (const { fire, frames } of rows) {
    assert.deepEqual(
      frames.map((f) => f.age),
      Array.from({ length: 12 }, (_, i) => i - 1),
    );
    for (const f of frames) {
      const id = fire + "/" + f.age;
      assert.deepEqual(f.velocity, frames[1].velocity, id);
      assert(Math.hypot(...f.velocity) > 0, id);
      assert(f.shootWeight >= 0 && f.shootWeight <= 1, id);
      if (f.age >= 0) assert.equal(f.clip, "Shoot", id);
    }
  }
});

test("world elbow-to-muzzle geometry reproduces launch angle and pitch", () => {
  for (const { fire, frames } of rows)
    for (const f of frames) {
      const id = fire + "/" + f.age;
      for (const v of [f.muzzle, f.elbow, f.axis, f.velocity]) {
        assert.equal(v.length, 3, id);
        assert(v.every(Number.isFinite), id);
      }
      const delta = minus(f.muzzle, f.elbow);
      const length = Math.hypot(...delta);
      assert(length > 0, id);
      const [x, y, z] = delta;
      const [u, v, w] = f.velocity;
      const cross = Math.hypot(y * w - z * v, z * u - x * w, x * v - y * u);
      const angle = degrees(Math.atan2(cross, x * u + y * v + z * w));
      const pitch = degrees(Math.atan2(y, Math.hypot(x, z)));
      assert(
        Math.hypot(
          ...minus(
            delta.map((n) => n / length),
            f.axis,
          ),
        ) < 1e-6,
        id,
      );
      assert(Math.abs(angle - f.angleDeg) < 1e-4, id);
      assert(Math.abs(pitch - f.pitchDeg) < 1e-4, id);
    }
});

test("each draft muzzle and flash matches ST161 for ages zero to five", () => {
  for (const { fire, frames } of rows) {
    const expected = draft.find((r) => r.fire === fire).frames;
    assert.equal(expected.length, 6);
    for (const ref of expected) {
      const f = frames[ref.age + 1];
      const id = fire + "/" + ref.age;
      assert.equal(f.visible, ref.visible, id);
      assert(Math.hypot(...minus(f.muzzle, ref.muzzle)) < 1e-6, id);
      assert(Math.abs(f.shootWeight - ref.weights.Shoot) < 1e-6, id);
    }
  }
});
