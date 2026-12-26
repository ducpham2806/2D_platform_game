export function summarize(frames) {
  let wraps = 0;
  let peakStepPx = 0;
  let peakWrapStepPx = 0;
  let peakWrapChangePx = 0;

  for (let i = 1; i < frames.length; i++) {
    const previous = frames[i - 1];
    const {
      time,
      xy: [x, y],
    } = frames[i];
    const dx = x - previous.xy[0];
    const dy = y - previous.xy[1];
    const step = Math.hypot(dx, dy);
    peakStepPx = Math.max(peakStepPx, step);

    if (time < previous.time) {
      wraps++;
      peakWrapStepPx = Math.max(peakWrapStepPx, step);
      if (i + 1 < frames.length) {
        const [nextX, nextY] = frames[i + 1].xy;
        const change = Math.hypot(nextX - x - dx, nextY - y - dy);
        peakWrapChangePx = Math.max(peakWrapChangePx, change);
      }
    }
  }

  return { wraps, peakStepPx, peakWrapStepPx, peakWrapChangePx };
}
