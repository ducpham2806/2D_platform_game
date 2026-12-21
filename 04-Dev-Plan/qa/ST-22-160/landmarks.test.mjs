import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";
const rows = JSON.parse(readFileSync(new URL("frames.json", import.meta.url)));
const names = ["FootR", "FootL", "Helmet", "Muzzle", "Pelvis"];
const point = (f, name) => (name === "FootR" ? f.pos : f.landmarks[name]);
const sub = (a, b) => a.map((x, i) => x - b[i]);
const norm = (v) => Math.hypot(...v);
test("matched inputs and converged landmark positions", () => {
  assert.equal(rows.length, 2);
  assert.deepEqual(rows[0].slice(0, 49), rows[1].slice(0, 49));
  for (const row of rows) {
    assert.equal(row.length, 60);
    row.forEach((s, i) => {
      assert.equal(s.step, i - 36);
      for (const name of names) {
        const p = point(s, name);
        assert.equal(p.length, 3);
        assert(p.every(Number.isFinite));
        if (s.step >= 18) assert(norm(sub(p, point(rows[0][i], name))) < 1e-6);
      }
    });
  }
});
test("compare motion through the first step after blending", () => {
  for (const name of names) {
    const peaks = rows.map((row) => {
      const delta = (i) => sub(point(row[i], name), point(row[i - 1], name));
      const mm = [],
        dv = [];
      for (let i = 49; i <= 55; i++) {
        const motion = delta(i);
        mm.push(norm(motion) * 1000);
        dv.push(norm(sub(motion, delta(i - 1))) * 60);
        if (name === "FootR") {
          assert(Math.abs(mm.at(-1) - row[i].mm) < 0.001);
          assert(Math.abs(dv.at(-1) * 1000 - row[i].dv) < 0.001);
        }
      }
      return [Math.max(...mm), Math.max(...dv)].map((x) => x.toFixed(2));
    });
    console.log(name, peaks);
  }
});
