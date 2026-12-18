// Two pre-release positions and eight post-release positions in metres.
// Compare adjacent velocity vectors (mm/s) and individual steps (mm).
export function measure(positions, dt) {
  if (!Number.isFinite(dt) || dt <= 0) {
    throw new RangeError("dt must be a positive finite interval in seconds");
  }
  if (!Array.isArray(positions) || positions.length !== 10) {
    throw new TypeError("Expected exactly ten positions");
  }
  for (const point of positions) {
    if (
      !Array.isArray(point) ||
      point.length !== 3 ||
      ![point[0], point[1], point[2]].every(Number.isFinite)
    ) {
      throw new TypeError(
        "Each position must contain three finite coordinates",
      );
    }
  }

  const step = (i) =>
    positions[i].map((value, axis) => value - positions[i - 1][axis]);
  let previous = step(1);
  let firstChange,
    peakChange = 0,
    peakMm = 0;
  for (let i = 2; i < positions.length; i++) {
    const current = step(i);
    const delta = current.map((value, axis) => value - previous[axis]);
    const change = (Math.hypot(...delta) * 1000) / dt;
    if (i === 2) firstChange = change;
    peakChange = Math.max(peakChange, change);
    peakMm = Math.max(peakMm, Math.hypot(...current) * 1000);
    previous = current;
  }
  if (!Number.isFinite(peakChange) || !Number.isFinite(peakMm)) {
    throw new RangeError("Measurement exceeds numeric range");
  }
  return { firstChange, peakChange, peakMm };
}
