"""Validate ST-22-136 measurements and report timing candidates."""
import argparse
import json
import math
from pathlib import Path

HERE = Path(__file__).resolve().parent
EPS = 1e-6
TIMINGS = [f"{a}-{b}" for a in (4, 8, 16) for b in (4, 8, 16)]
PROBES = {(n, mode) for n in (64, 128, 256, 512, 1024, 2048)
          for mode in ("endpoint", "interior")}
COUNTS = ("worse", "added", "improved")
SPEEDS = ("maxIncrease", "ankle", "oldAnkle")


def require(ok, message):
    if not ok:
        raise ValueError(message)


def number(value, field):
    require(type(value) in (int, float) and math.isfinite(value) and value >= 0,
            f"Invalid {field}")
    return value


def check(data):
    reference = HERE.parent / "ST-22-135"
    cycle = json.loads((reference / "cycle.json").read_text())
    sweep = json.loads((reference / "results.json").read_text())
    keys = TIMINGS + ["st135"]
    geometry = data["geometry"]
    require(set(geometry) == {"old", *keys}, "Unexpected geometry keys")
    for key, control in (("old", "old"), ("8-8", "0"), ("st135", "10.24")):
        require(geometry[key] == cycle["geometry"][control], f"{key} geometry mismatch")
    for key, stats in geometry.items():
        require(stats["contacts"] == geometry["old"]["contacts"], f"{key} contacts")
        number(stats["minYmm"], f"{key} minYmm")
        if key != "old":
            number(stats["peakXZmm"], f"{key} peakXZmm")
    for field in ("target", "length", "height", "angle"):
        limit = 1e-5 if field == "angle" else 0.001
        require(number(data["bounds"][field], field) <= limit, f"{field} exceeds limit")

    groups = {key: {} for key in keys}
    for row in data["rows"]:
        key = row["k"]
        probe = row["n"], row["mode"]
        label = f"{key} {probe}"
        require(key in groups and type(row["n"]) is int and probe in PROBES,
                f"Unknown probe {label}")
        require(probe not in groups[key], f"Duplicate probe {label}")
        for field in COUNTS:
            require(type(row[field]) is int and 0 <= row[field] <= 6995,
                    f"Invalid {label} {field}")
        for field in SPEEDS:
            number(row[field], f"{label} {field}")
        require((row["worse"] > 0) == (row["maxIncrease"] > EPS), f"{label} peak")
        groups[key][probe] = row
    for key, rows in groups.items():
        require(rows.keys() == PROBES, f"Incomplete probes for {key}")

    for key, step in (("8-8", "0"), ("st135", "10.24")):
        control = next(t for t in sweep if t["k"] == step)
        for expected in control["rows"]:
            probe = expected["n"], expected["mode"]
            actual = groups[key][probe]
            for field in COUNTS + SPEEDS:
                tolerance = EPS if field in SPEEDS else 0
                require(abs(actual[field] - expected[field]) <= tolerance,
                        f"{key} {probe} {field} mismatch")

    base = groups["8-8"]
    base_peak = max(r["maxIncrease"] for r in base.values())
    eligible = []
    for key, rows in groups.items():
        regressions = 0
        for probe, row in rows.items():
            ref = base[probe]
            require(abs(row["oldAnkle"] - ref["oldAnkle"]) <= EPS,
                    f"{key} {probe} oldAnkle mismatch")
            require(0 <= row["worse"] - row["added"] <= ref["worse"]
                    and row["added"] <= 6995 - ref["worse"]
                    and row["improved"] <= ref["worse"], f"{key} {probe} counts")
            regressions += row["ankle"] > ref["ankle"] + EPS
        worse, added, improved = (sum(r[f] for r in rows.values()) for f in COUNTS)
        peak = max(r["maxIncrease"] for r in rows.values())
        passed = not added and not regressions and peak < base_peak - EPS
        if key in TIMINGS and passed and not worse:
            eligible.append(key)
        print(f"{key} worse={worse} added={added} improved={improved} "
              f"ankleRegressions={regressions} peak={peak:.9f} "
              f"screen={'PASS' if passed else 'FAIL'}")
    print("eligible=" + (",".join(eligible) or "none"))
    return eligible


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("results", nargs="?", type=Path, default=HERE / "results.json")
    parser.add_argument("--require-eligible", action="store_true")
    args = parser.parse_args()
    try:
        eligible = check(json.loads(args.results.read_text()))
    except (OSError, ValueError, TypeError, KeyError, AttributeError, OverflowError) as exc:
        parser.error(f"Invalid results: {exc}")
    return int(args.require_eligible and not eligible)


if __name__ == "__main__":
    raise SystemExit(main())
