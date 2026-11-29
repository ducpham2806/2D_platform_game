import { verdantCEntry, type VerdantCEntry } from "./handoff";
import { measureSpikeContact } from "./spikes";
import {
  parsePrototype3d,
  type Platform3,
  type Prototype3dConfig,
} from "../../recover-cp3/old/source/cyber-verdant-mang-va/game/src/core/prototype3d-config";
import {
  PrototypeRoom,
  type RoomInput,
} from "../../recover-cp3/old/source/cyber-verdant-mang-va/game/src/logic/prototype3d/room";
import { wallBounds } from "../../recover-cp3/old/source/cyber-verdant-mang-va/game/src/logic/prototype3d/geometry";
export type Lane = "low" | "high";
export const cp1 = { id: "vb-cp1", x: 0, y: 0, z: 1, radius: 1 };
export const cp2 = { id: "vb-cp2", x: 0, y: 0, z: -21, radius: 0.95 };
export const log = { x: 6.3, y: 0.32, z: -11.5, radius: 0.48 };
export const exit = { x: 0, y: 0, z: -22.6, radius: 0.34 };
const rect = (
  id: string,
  x1: number,
  x2: number,
  z1: number,
  z2: number,
  y = 0,
): Platform3 => ({
  id,
  x: (x1 + x2) / 2,
  z: (z1 + z2) / 2,
  y,
  width: x2 - x1,
  depth: z2 - z1,
  kind: id === "entry" || id === "merge" ? "floor" : "platform",
});
export const platforms = [
  rect("entry", -6, 6, -3, 3),
  rect("low-bank", -5.6, -0.4, -8.1, -3.9),
  rect("low-turn", -9, -0.4, -11, -8.1),
  rect("low-tunnel", -9, -5, -18, -11),
  rect("high-root", 1.8, 4.2, -18, -3.9, 0.32),
  rect("log-spur", 5.1, 7.5, -13, -10, 0.32),
  rect("merge", -9, 6, -23, -18.9),
];
const barrier = (x1: number, x2: number) =>
  wallBounds({
    x: (x1 + x2) / 2,
    y: -0.5,
    z: -3.7,
    width: x2 - x1,
    depth: 0.24,
    height: 4,
  });
export const gates = { low: barrier(-6, 0.25), high: barrier(1.2, 4.8) };
export const seams = [barrier(-8, -6), barrier(0.25, 1.2), barrier(4.8, 8)];
export function config(stock: unknown): Prototype3dConfig {
  return parsePrototype3d({
    ...parsePrototype3d(stock),
    platforms,
    spawn: cp1,
    checkpoints: [cp1, cp2],
    finish: exit,
    walls: [],
    relay: { x: 50, y: 1.2, z: 50, radius: 0.48 },
    // This stock single-relay gate is not a V-B obstacle.
    gate: { x: 50, y: 0, z: 50, width: 1, depth: 1, height: 1 },
  });
}
class VbRoom extends PrototypeRoom {
  lane: Lane | undefined;
  constructor(c: Prototype3dConfig) {
    super(c);
    this.relayPowered = true;
  }
  override get obstacles() {
    return [
      ...seams,
      ...(this.lane === "low"
        ? [gates.high]
        : this.lane === "high"
          ? [gates.low]
          : [gates.low, gates.high]),
    ];
  }
}
const at = (room: PrototypeRoom, marker: typeof log) =>
  room.grounded &&
  Math.abs(room.position.y - marker.y) < 1e-6 &&
  Math.hypot(room.position.x - marker.x, room.position.z - marker.z) <=
    marker.radius;
export class VerdantVb {
  room: VbRoom;
  hasLog = false;
  private entry: VerdantCEntry | undefined;
  get pendingEntry() {
    return this.entry;
  }
  spikeContacts = 0;
  onSpikes = false;
  constructor(readonly setup: Prototype3dConfig) {
    this.room = new VbRoom(setup);
  }
  get finished() {
    return this.room.finished && this.room.checkpoint === 1;
  }
  select(lane: Lane) {
    if (this.room.finished || this.room.respawnLeft > 0 || !at(this.room, cp1))
      return false;
    this.room.lane = lane;
    return true;
  }
  step(input: RoomInput) {
    if (this.entry) return;
    const wasRecovering = this.room.respawnLeft > 0;
    const oldFalls = this.room.falls;
    const from = { ...this.room.position };
    this.room.step(input);
    if (wasRecovering || this.room.falls !== oldFalls) {
      this.onSpikes = false;
    } else {
      const contact = measureSpikeContact(
        from,
        this.room.position,
        this.setup.radius,
        this.setup.height,
      );
      if (contact.touched && !this.onSpikes) this.spikeContacts++;
      this.onSpikes = contact.occupied;
    }
    if (this.room.respawnLeft <= 0 && at(this.room, log)) this.hasLog = true;
    // If a player skirts CP2 before taking the door, leave the room playable.
    if (this.room.finished && this.room.checkpoint !== 1)
      this.room.finished = false;
    if (this.finished && this.room.grounded && this.room.respawnLeft <= 0)
      this.entry = verdantCEntry(this.hasLog);
  }
  replay() {
    this.room = new VbRoom(this.setup);
    this.hasLog = false;
    this.entry = undefined;
    this.spikeContacts = 0;
    this.onSpikes = false;
  }
}
