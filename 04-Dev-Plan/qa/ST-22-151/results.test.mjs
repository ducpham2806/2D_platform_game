import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const { rows } = JSON.parse(
  readFileSync(new URL("results.json", import.meta.url)),
);
test("Incoming and outgoing vector swaps isolate distinct sequences", () => {
  assert.equal(rows.length, 13);
  const counts = [0, 0, 0, 0];
  for (const { trials, limit } of rows) {
    assert.equal(trials.length, 9);
    const flags = new Set(
      trials.map((t) => {
        assert(t.change > limit);
        return (
          Number(t.withLiveIncoming <= limit) +
          2 * Number(t.withLiveOutgoing <= limit)
        );
      }),
    );
    assert.equal(flags.size, 1);
    counts[[...flags][0]]++;
  }
  assert.deepEqual(counts, [1, 11, 1, 0]);
});

test("Residual Run overlaps live Idle and Jump only for gaps below five in this cohort", () => {
  const sum = (sample) =>
    Object.values(sample.weights).reduce((a, b) => a + b, 0);
  for (const { live, gap, trials } of rows) {
    const jump = live.onset[2];
    assert.equal(sum(jump) > 1 + 1e-6, gap < 5);
    assert(Math.abs(sum(jump) - jump.weights.Run - 1) < 1e-6);
    for (const t of trials) {
      assert(Math.abs(sum(t.onset[2]) - 1) < 1e-6);
      assert(Math.abs(jump.weights.Jump - t.onset[2].weights.Jump) < 1e-6);
    }
  }
});
