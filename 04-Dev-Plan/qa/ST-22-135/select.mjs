import assert from "node:assert/strict";

const sizes = [64, 128, 256, 512, 1024, 2048];
const modes = ["endpoint", "interior"];

export function select(trials) {
  let best = null;
  for (const trial of trials) {
    const { h, rows } = trial;
    assert(Number.isFinite(h) && h >= 0, "Invalid step");
    assert(Array.isArray(rows) && rows.length === 12, "Expected 12 probes");
    const seen = new Set();
    let gains = 0;
    let additions = 0;
    for (const { n, mode, worse, added, improved, maxIncrease } of rows) {
      const key = [n, mode].join("/");
      assert(sizes.includes(n) && modes.includes(mode), "Unknown probe");
      assert(!seen.has(key), "Duplicate probe");
      seen.add(key);
      for (const count of [worse, added, improved]) {
        assert(
          Number.isInteger(count) && count >= 0 && count <= 6995,
          "Invalid count",
        );
      }
      assert(Number.isFinite(maxIncrease), "Invalid peak");
      gains += improved;
      additions += added;
    }
    // A jump can improve yet still exceed ST112 and block integration.
    if (h > 0 && gains === 2551 && additions === 0 && (!best || h > best.h)) {
      best = trial;
    }
  }
  return best;
}
