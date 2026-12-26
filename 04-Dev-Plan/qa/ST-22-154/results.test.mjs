import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
const load = (file) =>
  JSON.parse(readFileSync(new URL(file, import.meta.url))).rows;
const rows = load("results.json");
const key = (r) => [r.hold, r.gap, r.cut, r.kind].join("/");
test("Both GLBs receive identical transitions and positive clip weights", () => {
  const draft = new Map(
    rows.filter((r) => r.source === "draft").map((r) => [key(r), r]),
  );
  assert.equal(draft.size, 750);
  const live = rows.filter((r) => r.source === "runtime");
  assert.equal(new Set(live.map(key)).size, 750);
  for (const r of live) {
    assert.deepEqual({ ...r, source: "draft" }, draft.get(key(r)));
    assert(r.weight > 0 && r.weight <= 1);
  }
});
test("All early forced ST153 cases remain airborne after the corresponding input", () => {
  const index = new Map(rows.map((r) => [r.source + key(r), r]));
  const forced = load("../ST-22-153/results.json").filter((r) => r.cut <= 5);
  assert.equal(forced.length, 600);
  assert.equal(forced.filter((r) => r.worse).length, 260);
  for (const r of forced) {
    const kind = r.next === "Run" ? "move" : "still";
    const sample = index.get(r.source + key({ ...r, kind }));
    assert.equal(sample.after, "Jump");
    assert.deepEqual(sample.path, [
      [30, "Fall"],
      [58, "Land"],
      [68, "Idle"],
    ]);
  }
});
