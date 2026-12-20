import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const rows = (file) =>
  JSON.parse(readFileSync(new URL(file, import.meta.url))).rows;
const live = rows("../ST-22-142/results.json");
const trials = rows("results.json");

test("Frame 1 alone excludes 22 Kai sequences at every tested slope", () => {
  for (const c of [0, 0.25, 0.5, 0.75, 1]) {
    for (const source of ["runtime", "draft"]) {
      const counts = [0, 0, 0, 0];
      const seen = new Set();
      for (const r of trials.filter((r) => r.source === source && r.c === c)) {
        seen.add([r.hold, r.gap].join("/"));
        const { jump } = live.find(
          (x) => x.source === source && x.hold === r.hold && x.gap === r.gap,
        ).live;
        const distance = r.firstMm > jump.peakMm + 0.001;
        const change = r.jump.firstChange > jump.peakChange + 0.001;
        counts[Number(distance) + 2 * Number(change)]++;
        if (distance || change) assert(r.failed && r.jumpWorse);
      }
      assert.equal(seen.size, 30);
      assert.deepEqual(
        counts,
        source === "runtime" ? [8, 2, 15, 5] : [30, 0, 0, 0],
      );
    }
  }
});
