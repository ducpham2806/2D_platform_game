function checkTriple(v) {
  if (
    !Array.isArray(v) ||
    v.length !== 3 ||
    ![v[0], v[1], v[2]].every(Number.isFinite)
  )
    throw new TypeError("Expected three finite coordinates");
}

// Both inputs must use the same axes and units (mm/s).
export function delta(incoming, outgoing) {
  checkTriple(incoming);
  checkTriple(outgoing);
  const change = Math.hypot(...outgoing.map((v, i) => v - incoming[i]));
  if (!Number.isFinite(change))
    throw new RangeError("Velocity change overflow");
  return change;
}

// Three equally spaced positions in metres. The middle point ends Idle.
export function velocity(points, dt) {
  if (!Number.isFinite(dt) || dt <= 0)
    throw new RangeError("Expected a positive finite interval in seconds");
  if (!Array.isArray(points) || points.length !== 3)
    throw new TypeError("Expected three consecutive positions");
  for (const point of points) checkTriple(point);
  const step = (i) =>
    points[i].map((v, axis) => {
      const speed = ((v - points[i - 1][axis]) * 1000) / dt;
      if (!Number.isFinite(speed)) throw new RangeError("Velocity overflow");
      return speed;
    });
  const incoming = step(1);
  const outgoing = step(2);
  return { incoming, outgoing, change: delta(incoming, outgoing) };
}
