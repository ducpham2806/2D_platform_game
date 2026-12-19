const peaks = ["peakMm", "peakChange"];

export function compare(live, keep, candidate) {
  for (const [name, metrics] of Object.entries({ live, keep, candidate })) {
    for (const part of ["jump", "whole"]) {
      for (const key of peaks) {
        const value = metrics?.[part]?.[key];
        if (!Number.isFinite(value) || value < 0) {
          throw new TypeError(
            `${name}.${part}.${key} must be finite and nonnegative`,
          );
        }
      }
    }
  }

  const worse = (metrics, part) =>
    peaks.some((key) => metrics[part][key] > live[part][key] + 0.001);
  const keepFailed = worse(keep, "jump") || worse(keep, "whole");
  const jumpWorse = worse(candidate, "jump");
  const wholeWorse = worse(candidate, "whole");
  const failed = jumpWorse || wholeWorse;
  return {
    jumpWorse,
    wholeWorse,
    failed,
    resolved: keepFailed && !failed,
    added: !keepFailed && failed,
  };
}
