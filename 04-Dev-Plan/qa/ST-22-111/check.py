"""Compare ST-22-111 replay measurements with the ST-22-110 baseline."""

import json
import math
from pathlib import Path

HERE = Path(__file__).resolve().parent
TOL_MM = 1e-6


def require(condition, message):
    if not condition:
        raise SystemExit(f"FAIL: {message}")


def measure(record, key, path):
    value = record[key]
    require(type(value) in (float, int) and math.isfinite(value),
            f"{path}.{key} must be finite")
    return value


def compare_mm(actual, expected, key, path):
    value = measure(actual, key, path)
    require(abs(value - expected[key]) <= TOL_MM,
            f"{path}.{key} = {value}, expected {expected[key]} ± {TOL_MM} mm")


def check_contacts(record, baseline, path, corrected=False):
    contacts = record["contacts"]
    require(len(contacts) == len(baseline), f"{path}: wrong number of feet")
    for i, (foot, ref) in enumerate(zip(contacts, baseline)):
        label = f"{path}.contacts[{i}]"
        for key in ("count", "windows"):
            require(foot[key] == ref[key], f"{label}.{key} differs from ST-22-110")
        if corrected:
            measure(foot, "minYmm", label)
        else:
            compare_mm(foot, ref, "minYmm", label)


def main():
    ref = json.loads((HERE.parent / "ST-22-110/results.json").read_text())
    result = json.loads((HERE / "results.json").read_text())
    require(result["source"] == ref["source"], "source differs from ST-22-110")
    require(len(result["grids"]) == len(ref["grids"]) == 2, "expected two grids")
    for i, (grid, base) in enumerate(zip(result["grids"], ref["grids"])):
        path = f"grids[{i}]"
        for key in ("n", "samples"):
            require(grid[key] == base[key], f"{path}.{key} differs from ST-22-110")
        check_contacts(grid, base["contacts"], path)
        for key in ("loopGapMm", "minBodyYmm"):
            compare_mm(grid, base, key, path)

        corrected = grid["corrected"]
        path += ".corrected"
        check_contacts(corrected, base["contacts"], path, corrected=True)
        measure(corrected, "loopGapMm", path)
        compare_mm(corrected, grid, "loopVelocityJumpMmS", path)
        for record in (grid, corrected):
            jumps = record["footJumpMmS"]
            require(len(jumps) == 2 and all(math.isfinite(v) and 0 <= v <= record["loopVelocityJumpMmS"]
                                             for v in jumps), "invalid foot velocity jumps")
        increase = corrected["footJumpMmS"][1] - grid["footJumpMmS"][1]
        require(increase > 0 and grid["worseVertices"] > 0 and
                measure(grid, "maxIncreaseMmS", path) >= increase - 1e-6,
                "expected right foot regression in this trial")
        minimum = measure(corrected, "minBodyYmm", path)
        require(minimum >= 0, f"{path}.minBodyYmm = {minimum} mm below floor")
    print("PASS: both baselines match, corrected contacts preserved and floor clear, right foot regression confirmed")


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, KeyError, TypeError) as error:
        raise SystemExit(f"FAIL: missing or invalid replay data: {error}") from None
