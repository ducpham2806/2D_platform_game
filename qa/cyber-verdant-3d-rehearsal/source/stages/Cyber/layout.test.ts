import { coversSpike, measureSpikeContact, spike, warningZ } from "./spikes";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { STILL_3D } from "../../recover-cp3/old/source/cyber-verdant-mang-va/game/src/logic/prototype3d/room";
import { config, cp1, cp2, exit, log, VerdantVb, type Lane } from "./layout";
const setup = config(
  JSON.parse(
    readFileSync(
      new URL(
        "../../recover-cp3/old/source/cyber-verdant-mang-va/game/public/data/prototype3d.json",
        import.meta.url,
      ),
      "utf8",
    ),
  ),
);
function run() {
  const v = new VerdantVb(setup);
  v.step(STILL_3D);
  return v;
}
function go(v: VerdantVb, x: number, z: number, jump = false, y = 0) {
  const f = v.room.falls;
  for (let t = 0; t < 370; t++) {
    const p = v.room.position;
    const dx = x - p.x,
      dz = z - p.z,
      d = Math.hypot(dx, dz);
    if (
      (d < 0.065 &&
        v.room.grounded &&
        Math.abs(p.y - y) < 0.0001 &&
        (!jump || t > 0)) ||
      v.finished
    ) {
      for (let i = 0; i < 16; i++) v.step(STILL_3D);
      expect(v.room.falls).toBe(f);
      return;
    }
    const weight = Math.max(0.001, d, 0.9);
    v.step({
      ...STILL_3D,
      x: dx / weight,
      z: dz / weight,
      jump: jump && t === 0,
    });
    if (v.room.falls !== f) break;
  }
  throw new Error(
    "Cannot reach " +
      JSON.stringify({ x, y, z, from: v.room.position, fall: v.room.falls }),
  );
}
function enter(v: VerdantVb, lane: Lane) {
  expect(v.select(lane)).toBe(true);
  const x = lane === "low" ? -3 : 3;
  go(v, x, -2.62);
  go(v, x, -5.1, true, lane === "low" ? 0 : 0.32);
}
function low(v: VerdantVb) {
  enter(v, "low");
  go(v, -3, -9.3);
  go(v, -7, -9.3);
  go(v, -7, -17.6);
  go(v, -7, -20.15, true);
  go(v, cp2.x, cp2.z);
}
function highLog(v: VerdantVb) {
  go(v, 3, -10.7, false, 0.32);
  go(v, 3.93, -10.7, false, 0.32);
  go(v, log.x, log.z, true, 0.32);
  expect(v.hasLog).toBe(true);
  go(v, 5.45, -10.7, false, 0.32);
  go(v, 3, -10.7, true, 0.32);
}
function drop(v: VerdantVb, dx: number, dz: number) {
  const f = v.room.falls;
  for (let t = 0; t < 190 && v.room.falls === f; t++)
    v.step({ ...STILL_3D, x: dx, z: dz });
  expect(v.room.falls).toBe(f + 1);
  for (let t = 0; t < 90 && v.room.respawnLeft > 0; t++) v.step(STILL_3D);
}
describe("Verdant V-B using the real 3D physics step", () => {
  it("takes CP1 before opening a route", () => {
    const v = run();
    expect(v.room.checkpoint).toBe(0);
    expect(v.room.obstacles.length).toBe(5);
    expect(v.room.position).toEqual({ x: cp1.x, y: cp1.y, z: cp1.z });
    go(v, 3, -2.62);
    for (let t = 0; t < 60; t++) v.step({ ...STILL_3D, z: -1, jump: t === 0 });
    expect(v.room.position.z).toBeGreaterThan(-3.4);
    expect(v.select("high")).toBe(false);
  });
  it("cannot squeeze a normal jump between or around unselected entry barriers", () => {
    for (const x of [-5.8, -3, 0.7, 3, 5.8]) {
      const v = run();
      go(v, x, -2.61);
      for (let t = 0; t < 60; t++)
        v.step({ ...STILL_3D, z: -1, jump: t === 0 });
      expect(v.room.position.z).toBeGreaterThan(-3.4);
      expect(v.room.falls).toBe(0);
    }
  });
  it("takes the low lane into CP2 and exits without any log", () => {
    const v = run();
    low(v);
    expect(v.room.checkpoint).toBe(1);
    expect(v.hasLog).toBe(false);
    go(v, exit.x, exit.z);
    expect(v.finished).toBe(true);
  });
  it("crosses the high spur both ways using only normal jumps", () => {
    const v = run();
    enter(v, "high");
    highLog(v);
    expect(v.room.checkpoint).toBe(0);
    go(v, 3, -17.55, false, 0.32);
    go(v, 3, -20.1, true);
    go(v, cp2.x, cp2.z);
    go(v, exit.x, exit.z);
    expect(v.finished).toBe(true);
  });
  it("walks back from the low route after CP2 and gets the log without regressing checkpoint", () => {
    const v = run();
    low(v);
    go(v, -7, -19.27);
    go(v, -7, -16.9, true);
    go(v, -7, -9.3);
    go(v, -3, -9.3);
    go(v, -3, -4.25);
    go(v, -3, -1.8, true);
    go(v, cp1.x, cp1.z);
    expect(v.room.checkpoint).toBe(1);
    enter(v, "high");
    highLog(v);
    expect(v.room.checkpoint).toBe(1);
    drop(v, -1, 0);
    expect(v.room.position).toMatchObject({ x: cp2.x, y: cp2.y, z: cp2.z });
    expect(v.room.lane).toBe("high");
    expect(v.hasLog).toBe(true);
  });
  it("returns to CP1 on a miss when CP2 was not reached, preserving the valve", () => {
    const v = run();
    enter(v, "high");
    drop(v, -1, 0);
    expect(v.room.position).toMatchObject({ x: cp1.x, y: cp1.y, z: cp1.z });
    expect(v.room.lane).toBe("high");
    expect(v.hasLog).toBe(false);
  });
  it("does not finish if CP2 was skirted; replay clears the run state", () => {
    const v = run();
    enter(v, "high");
    highLog(v);
    go(v, 3, -17.55, false, 0.32);
    go(v, 3, -20.1, true);
    go(v, 3, -22.6);
    go(v, exit.x, exit.z);
    expect(v.finished).toBe(false);
    expect(v.room.checkpoint).toBe(0);
    v.replay();
    expect(v.hasLog).toBe(false);
    expect(v.room.lane).toBeUndefined();
    expect(v.room.checkpoint).toBe(-1);
    v.step(STILL_3D);
    expect(v.room.checkpoint).toBe(0);
  });
});

it("leaves the log fork clear and crosses spikes with a normal jump", () => {
  const v = run();
  enter(v, "high");
  go(v, 3, warningZ, false, 0.32);
  // Take the log spur before the hazard teaches the jump.
  expect(coversSpike(3, warningZ, setup.radius)).toBe(false);
  expect(coversSpike(3, -10.7, setup.radius)).toBe(false);
  highLog(v);
  const start = v.room.position.z;
  const peak = spike.baseY + spike.height;
  let min = Infinity,
    sampled = 0;
  for (let t = 0; t < 76; t++) {
    v.step({ ...STILL_3D, z: t < 59 ? -1 : 0, jump: t === 0 });
    if (coversSpike(v.room.position.x, v.room.position.z, setup.radius)) {
      min = Math.min(min, v.room.position.y);
      sampled++;
    }
  }
  expect(start).toBeGreaterThan(spike.maxZ);
  expect(sampled).toBeGreaterThan(5);
  expect(min).toBeGreaterThan(peak + 0.2);
  expect(v.room.position.z).toBeLessThan(spike.minZ);
  expect(v.room.grounded).toBe(true);
  expect(v.room.falls).toBe(0);
  expect(coversSpike(-7, -12, setup.radius)).toBe(false);
});

describe("V-B spike contact from resolved 3D motion", () => {
  it("records each entry once in both directions, not every tick standing on it", () => {
    const v = run();
    enter(v, "high");
    go(v, 3, -12, false, 0.32);
    expect(v.spikeContacts).toBe(1);
    expect(v.onSpikes).toBe(true);
    for (let i = 0; i < 40; i++) v.step(STILL_3D);
    expect(v.spikeContacts).toBe(1);
    go(v, 3, -13.2, false, 0.32);
    expect(v.onSpikes).toBe(false);
    go(v, 3, -12, false, 0.32);
    expect(v.spikeContacts).toBe(2);
    go(v, 3, -10.7, false, 0.32);
    expect(v.onSpikes).toBe(false);
    expect(v.room.falls).toBe(0);
  });
  it("detects a short horizontal jump landing on the strip", () => {
    const v = run();
    enter(v, "high");
    go(v, 3, -10.7, false, 0.32);
    go(v, 3, -12, true, 0.32);
    expect(v.spikeContacts).toBe(1);
    expect(v.onSpikes).toBe(true);
    expect(v.room.falls).toBe(0);
  });
  it("does not fire on the safe ordinary jump, log spur, or lower route", () => {
    const v = run();
    enter(v, "high");
    highLog(v);
    expect(v.spikeContacts).toBe(0);
    for (let i = 0; i < 76; i++)
      v.step({ ...STILL_3D, z: i < 59 ? -1 : 0, jump: i === 0 });
    expect(v.room.position.z).toBeLessThan(spike.minZ);
    expect(v.spikeContacts).toBe(0);
    expect(v.hasLog).toBe(true);
    const l = run();
    low(l);
    expect(l.spikeContacts).toBe(0);
  });
  it("uses real diagonal dash motion at the edge without turning contact into a fall", () => {
    const v = run();
    enter(v, "high");
    go(v, 2.25, -10.7, false, 0.32);
    for (let t = 0; t < 8; t++)
      v.step({ ...STILL_3D, x: 0.3, z: -1, dash: t === 0 });
    expect(v.spikeContacts).toBe(1);
    expect(v.room.falls).toBe(0);
  });
  it("preserves log, CP2 and lane when a real fall subsequently recovers", () => {
    const v = run();
    enter(v, "high");
    highLog(v);
    go(v, 3, -12, false, 0.32);
    expect(v.spikeContacts).toBe(1);
    go(v, 3, -17.55, false, 0.32);
    go(v, 3, -20.1, true);
    go(v, cp2.x, cp2.z);
    drop(v, -1, 0);
    expect(v.spikeContacts).toBe(1);
    expect(v.onSpikes).toBe(false);
    expect(v.hasLog).toBe(true);
    expect(v.room.lane).toBe("high");
    expect(v.room.position).toMatchObject({ x: cp2.x, y: cp2.y, z: cp2.z });
    v.replay();
    expect(v.spikeContacts).toBe(0);
  });
  it("does not conflate diagonal chords or exact tangency with resolved overlap", () => {
    const hit = (
      from: { x: number; y: number; z: number },
      to: { x: number; y: number; z: number },
    ) => measureSpikeContact(from, to, setup.radius, setup.height);
    // This artificial large step isolates the sweep order: the geometric diagonal
    // crosses the volume, but the resolved X segment remains north; then Z is east.
    expect(
      hit({ x: 0, y: 0.32, z: -10 }, { x: 6, y: 0.32, z: -14 }).touched,
    ).toBe(false);
    expect(hit({ x: 3, y: 0.32, z: -10 }, { x: 3, y: 0.32, z: -14 })).toEqual({
      touched: true,
      occupied: false,
    });
    expect(
      hit(
        { x: spike.minX - setup.radius, y: 0.32, z: -10 },
        { x: spike.minX - setup.radius, y: 0.32, z: -14 },
      ).touched,
    ).toBe(false);
  });
});

describe("Verdant V-C detached entry receipt", () => {
  it("emits a single frozen narrow receipt at the door, even without the log", () => {
    const v = run();
    low(v);
    expect(v.pendingEntry).toBeUndefined();
    go(v, exit.x, exit.z);
    const receipt = v.pendingEntry;
    expect(receipt).toEqual({
      room: "verdant-vc",
      lastCheckpoint: "vb-cp2",
      memoryLog1: false,
    });
    expect(Object.isFrozen(receipt)).toBe(true);
    for (let i = 0; i < 30; i++) v.step({ ...STILL_3D, jump: true, z: 1 });
    expect(v.pendingEntry).toBe(receipt);
  });
  it("keeps the optional log on completion, clears it and the receipt on replay", () => {
    const v = run();
    enter(v, "high");
    highLog(v);
    go(v, 3, -17.55, false, 0.32);
    go(v, 3, -20.1, true);
    go(v, cp2.x, cp2.z);
    go(v, exit.x, exit.z);
    expect(v.pendingEntry?.memoryLog1).toBe(true);
    v.replay();
    expect(v.pendingEntry).toBeUndefined();
    expect(v.hasLog).toBe(false);
  });
  it("requires grounded door entry with CP2, not crossing the overhead space", () => {
    const v = run();
    low(v);
    go(v, exit.x, -21.75);
    let crossed = false;
    for (let i = 0; i < 19; i++) {
      v.step({ ...STILL_3D, z: -1, jump: i === 0 });
      if (
        Math.hypot(exit.x - v.room.position.x, exit.z - v.room.position.z) <=
          exit.radius &&
        !v.room.grounded
      )
        crossed = true;
      expect(v.pendingEntry).toBeUndefined();
    }
    expect(crossed).toBe(true);
  });
});
