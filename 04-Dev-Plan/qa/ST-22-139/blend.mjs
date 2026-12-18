const BLEND_SECONDS = 0.085;

export function advance(weight, run, dt) {
  const step = Math.max(0, dt) / BLEND_SECONDS;
  return Math.min(1, Math.max(0, weight + (run ? step : -step)));
}
