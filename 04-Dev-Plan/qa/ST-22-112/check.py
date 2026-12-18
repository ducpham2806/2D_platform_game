"""Verify the ST-22-111 baseline and report ST-22-112 IK regressions."""

import json
import math
from pathlib import Path

HERE = Path(__file__).resolve().parent
EPS = 1e-6
LIMIT_MM = 0.001


def require(condition, message):
    if not condition:
        raise SystemExit(f"FAIL: {message}")


def number(value, label):
    require(type(value) in (float, int) and math.isfinite(value),
            f"{label} must be finite")
    return value


def metrics(record, path):
    jumps = record["footJumpMmS"]
    require(isinstance(jumps, list) and len(jumps) == 2, f"{path}: expected two feet")
    values = {
        "loopGapMm": record["loopGapMm"],
        "loopVelocityJumpMmS": record["loopVelocityJumpMmS"],
        "leftJumpMmS": jumps[0],
        "rightJumpMmS": jumps[1],
    }
    for key, value in values.items():
        require(number(value, f"{path}.{key}") >= 0, f"{path}.{key} is negative")
    return values


def check_grid(grid, ref):
    path = f"n={ref['n']}"
    for key in ("n", "samples"):
        require(grid[key] == ref[key], f"{path}.{key} differs from ST-22-111")
    before = metrics(grid, path)
    expected = metrics(ref, path)
    for key, value in before.items():
        require(abs(value - expected[key]) <= EPS, f"{path}.{key} differs from ST-22-111")
    minimum = number(grid["minBodyYmm"], f"{path}.minBodyYmm")
    require(abs(minimum - ref["minBodyYmm"]) <= EPS, f"{path}: baseline floor differs")

    corrected = grid["corrected"]
    floor = number(corrected["minBodyYmm"], f"{path}.corrected.minBodyYmm")
    require(floor >= 0, f"{path}: corrected body below floor at {floor} mm")
    require(len(grid["contacts"]) == len(corrected["contacts"]) == 2,
            f"{path}: expected two contact records")
    for i, foot in enumerate(ref["contacts"]):
        label = f"{path}.contacts[{i}]"
        base, trial = grid["contacts"][i], corrected["contacts"][i]
        for key in ("count", "windows", "below", "worstSample"):
            require(base[key] == foot[key], f"{label}.{key} differs from ST-22-111")
        require(abs(number(base["minYmm"], label) - foot["minYmm"]) <= EPS,
                f"{label}.minYmm differs from ST-22-111")
        number(trial["minYmm"], f"{label}.corrected.minYmm")
        if any(trial[key] != base[key] for key in ("count", "windows")):
            print(f"WARN {label}: {base['count']} {base['windows']} -> "
                  f"{trial['count']} {trial['windows']}")

    after = metrics(corrected, f"{path}.corrected")
    for key, value in after.items():
        delta = value - before[key]
        status = "WARN" if delta > EPS else "OK"
        print(f"{status} {path}.{key}: {before[key]:.9f} -> {value:.9f} ({delta:+.9f})")
    count = grid["worseVertices"]
    peak = number(grid["maxIncreaseMmS"], f"{path}.maxIncreaseMmS")
    require(type(count) is int and 0 <= count <= 6995 and peak >= 0,
            f"{path}: invalid vertex statistics")
    status = "WARN" if count or peak > EPS else "OK"
    print(f"{status} {path}: {count} worse vertices, max increase {peak:.9f} mm/s")


def main():
    ref = json.loads((HERE.parent / "ST-22-111/results.json").read_text())
    result = json.loads((HERE / "results.json").read_text())
    require(result["source"] == ref["source"], "source differs from ST-22-111")
    changes = result["peakLengthChangeMm"]
    require(isinstance(changes, list) and len(changes) == 2,
            "expected peakLengthChangeMm for both legs")
    require(0 <= number(result["maxErrorMm"], "maxErrorMm") <= LIMIT_MM,
            "ankle target error outside 0–0.001 mm")
    for i, change in enumerate(changes):
        require(0 <= number(change, f"peakLengthChangeMm[{i}]") <= LIMIT_MM,
                f"leg {i} length change outside 0–0.001 mm")
    require(len(result["grids"]) == len(ref["grids"]) == 2, "expected two grids")
    for grid, base in zip(result["grids"], ref["grids"]):
        check_grid(grid, base)
    require([p["n"] for p in result["seam"]] == [256, 512, 1024, 2048], "missing seam probes")
    for p in result["seam"]:
        path = f"seam {p['n']}"
        before = metrics(p["base"], path)
        after = metrics(p["corrected"], path)
        increase = number(p["maxIncreaseMmS"], path)
        count = p["worseVertices"]
        require(type(count) is int and 0 <= count <= 6995 and (count > 0) == (increase > EPS),
                f"{path}: inconsistent vertex count")
        for key in ("leftJumpMmS", "rightJumpMmS", "loopVelocityJumpMmS"):
            require(after[key] - before[key] <= increase + EPS, f"{path}: invalid increase")
        if count:
            print(f"WARN {path}: {count} worse vertices, max increase {increase:.9f} mm/s")
    print("PASS: baseline, floor and IK tolerances. Review any WARN lines before integration.")


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, KeyError, TypeError, OverflowError) as error:
        raise SystemExit(f"FAIL: missing or invalid replay data: {error}") from None
