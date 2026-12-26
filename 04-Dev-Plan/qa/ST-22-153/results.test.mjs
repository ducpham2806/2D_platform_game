import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const { rows } = JSON.parse(
  readFileSync(new URL("results.json", import.meta.url)),
);

test("Replay regression is confined to overlapping fades and absent after restoration", () => {
  const keys = new Set();
  for (const { source, hold, gap, cut, next, legacy, fixed, live } of rows) {
    keys.add([source, hold, gap, cut, next].join("/"));
    assert.equal(
      legacy.weights.some((w) => w !== 1),
      gap < 6 && cut < 6,
    );
    assert.deepEqual(fixed.weights, [1, 1]);
    assert.deepEqual(live.weights, [1, 1]);
  }
  assert.equal(keys.size, 720);
});

test("Motion risk remains visible separately from successful replay", () => {
  for (const [source, next, expected] of [
    ["runtime", "Idle", 1],
    ["runtime", "Run", 100],
    ["draft", "Idle", 52],
    ["draft", "Run", 107],
  ]) {
    const group = rows.filter((r) => r.source === source && r.next === next);
    const failures = group.filter(
      ({ fixed, live }) =>
        fixed.peakMm > live.peakMm + 0.001 ||
        fixed.peakChange > live.peakChange + 0.001,
    );
    assert.equal(group.length, 180);
    assert.equal(failures.length, expected);
    assert(failures.every((r) => r.cut <= 5));
  }
});
