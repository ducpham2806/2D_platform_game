import assert from "node:assert/strict";
import test from "node:test";
import { select } from "./select.mjs";

function trial(h) {
  const rows = [64, 128, 256, 512, 1024, 2048].flatMap((n) =>
    ["endpoint", "interior"].map((mode) => ({
      n,
      mode,
      worse: 100,
      added: 0,
      improved: 200,
      maxIncrease: 3,
    })),
  );
  rows[0].improved += 151;
  return { h, rows };
}

test("largest qualifying step regardless of order or remaining violations", () => {
  const best = trial(0.04);
  best.rows.reverse();
  const missed = trial(0.08);
  missed.rows[0].improved--;
  const extra = trial(0.16);
  extra.rows[11].added++;
  assert.equal(select([extra, best, trial(0.01), missed]), best);
  assert.equal(select([trial(0), extra, missed]), null);
});

test("reject incomplete, duplicated, unknown or malformed measurements", () => {
  for (const mutate of [
    (rows) => rows.pop(),
    (rows) => (rows[11] = rows[0]),
    (rows) => (rows[2].n = 192),
    (rows) => (rows[1].mode = "other"),
    (rows) => (rows[0].maxIncrease = NaN),
    (rows) => (rows[0].added = -1),
  ]) {
    const bad = trial(0.01);
    mutate(bad.rows);
    assert.throws(() => select([trial(0.02), bad]));
  }
});
