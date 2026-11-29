// Detached V-B runtime receipt. This is not a save format or a V-C level.
export type VerdantCEntry = Readonly<{
  room: "verdant-vc";
  lastCheckpoint: "vb-cp2";
  memoryLog1: boolean;
}>;
export function verdantCEntry(memoryLog1: boolean): VerdantCEntry {
  return Object.freeze({
    room: "verdant-vc",
    lastCheckpoint: "vb-cp2",
    memoryLog1,
  });
}
