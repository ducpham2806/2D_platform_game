import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { list } from "../ST-22-126/sample.mjs";

const trials = JSON.parse(
  readFileSync(new URL("results.json", import.meta.url), "utf8"),
);
const trial = trials.find((r) => r.k === 25);
const ids = (mode) => trial[mode].newVertices.map((v) => v.id);
assert.deepEqual(ids("endpoint"), ids("interior"));
assert.equal(ids("endpoint").length, 7);
const clusters = new Map();
for (const id of ids("endpoint")) {
  const { m, i, dominant } = list[id];
  const {
    position,
    skinWeight,
    skinIndex,
    _st88_source_vertex: source,
  } = m.geometry.attributes;
  const xyz = [0, 1, 2].map((j) => position.getComponent(i, j));
  const influences = [0, 1, 2, 3]
    .map((j) => [
      m.skeleton.bones[skinIndex.getComponent(i, j)].name,
      skinWeight.getComponent(i, j),
    ])
    .filter(([, w]) => w !== 0);
  assert.deepEqual(influences, [[dominant, 1]]);
  const key = JSON.stringify([m.name, xyz, dominant]);
  if (!clusters.has(key))
    clusters.set(key, { mesh: m.name, xyz, dominant, vertices: [] });
  clusters.get(key).vertices.push({ id, local: i, source: source.getX(i) });
}
console.log(JSON.stringify([...clusters.values()], null, 2));
