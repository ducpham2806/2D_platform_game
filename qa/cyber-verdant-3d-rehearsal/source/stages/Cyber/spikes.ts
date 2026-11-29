export const spike = {
  minX: 1.8,
  maxX: 4.2,
  minZ: -12.3,
  maxZ: -11.7,
  baseY: 0.32,
  height: 0.32,
} as const;
export const warningZ = -8.5;
export function coversSpike(x: number, z: number, radius: number) {
  return (
    x + radius > spike.minX &&
    x - radius < spike.maxX &&
    z + radius > spike.minZ &&
    z - radius < spike.maxZ
  );
}

type Point = { x: number; y: number; z: number };
export function measureSpikeContact(
  from: Point,
  to: Point,
  radius: number,
  height: number,
) {
  const min = {
    x: spike.minX - radius,
    y: spike.baseY - height,
    z: spike.minZ - radius,
  };
  const max = {
    x: spike.maxX + radius,
    y: spike.baseY + spike.height,
    z: spike.maxZ + radius,
  };
  const inside = (p: Point) =>
    p.x > min.x &&
    p.x < max.x &&
    p.y > min.y &&
    p.y < max.y &&
    p.z > min.z &&
    p.z < max.z;
  const intersects = (a: Point, b: Point, axis: keyof Point) => {
    if (
      (["x", "y", "z"] as const).some(
        (d) => d !== axis && (a[d] <= min[d] || a[d] >= max[d]),
      )
    )
      return false;
    return (
      Math.max(a[axis], b[axis]) > min[axis] &&
      Math.min(a[axis], b[axis]) < max[axis]
    );
  };
  const afterX = { ...from, x: to.x },
    afterZ = { ...afterX, z: to.z };
  return {
    touched:
      intersects(from, afterX, "x") ||
      intersects(afterX, afterZ, "z") ||
      intersects(afterZ, to, "y"),
    occupied: inside(to),
  };
}
