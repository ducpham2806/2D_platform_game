// A strict descent direction must have a negative dot product with every gradient.
export function cone(gradients) {
  if (!Array.isArray(gradients) || !gradients.length) {
    throw new TypeError("Expected a nonempty array of gradients");
  }
  const angles = [];
  for (const pair of gradients) {
    if (
      !Array.isArray(pair) ||
      pair.length !== 2 ||
      !Number.isFinite(pair[0]) ||
      !Number.isFinite(pair[1])
    ) {
      throw new TypeError("Expected finite [x, y] gradients");
    }
    const [x, y] = pair;
    if (x !== 0 || y !== 0) angles.push(Math.atan2(y, x));
  }
  const zeroCount = gradients.length - angles.length;
  if (!angles.length) return { gapDegrees: 360, zeroCount, direction: null };

  angles.sort((a, b) => a - b);
  const turn = 2 * Math.PI;
  let gap = turn - (angles.at(-1) - angles[0]);
  let start = angles.at(-1);
  for (let i = 1; i < angles.length; i++) {
    const width = angles[i] - angles[i - 1];
    if (width > gap) {
      gap = width;
      start = angles[i - 1];
    }
  }

  // The midpoint of the empty arc points away from the occupied arc.
  let direction = null;
  if (!zeroCount && gap > Math.PI) {
    const middle = start + gap / 2;
    const dx = Math.cos(middle);
    const dy = Math.sin(middle);
    if (gradients.every(([x, y]) => x * dx + y * dy < 0)) direction = [dx, dy];
  }
  return { gapDegrees: gap * (180 / Math.PI), zeroCount, direction };
}
