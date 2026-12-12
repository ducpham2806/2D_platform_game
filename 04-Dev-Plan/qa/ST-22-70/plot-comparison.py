"""Matplotlib figure from retained ST70 raw rows; no new animation samples.

Usage: python3 plot-comparison.py STUDY_DIRECTORY PLOT_DIRECTORY
"""
import csv
import gzip
import hashlib
import json
import os
import sys
from pathlib import Path

os.environ.setdefault("MPLCONFIGDIR", "/tmp/cv-st70-matplotlib")
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

source, out = map(Path, sys.argv[1:])
out.mkdir(parents=True, exist_ok=True)
plt.rcParams.update({"font.size": 10, "svg.hashsalt": "ST70", "axes.spines.top": False,
                     "axes.spines.right": False, "savefig.facecolor": "white"})

def read(name):
    with gzip.open(source / name, "rt") as f:
        return list(csv.DictReader(f))

metrics = read("velocity-carry-metrics.csv.gz")
trajectories = read("velocity-carry-trajectories.csv.gz")
manifest = {"purpose": "Finite comparison and trajectory trade-off; no C1/art/G1 acceptance",
            "inputs": {name: hashlib.sha256((source / name).read_bytes()).hexdigest()
                       for name in ["velocity-carry-metrics.csv.gz", "velocity-carry-trajectories.csv.gz"]},
            "rateSeries": [], "trajectorySeries": []}
fig, axes = plt.subplots(1, 2, figsize=(14, 5.8), layout="constrained")
cases = [("early-cut-1", "early", "#008d9f"), ("rapid-cut-1", "rapid", "#d56d1f"),
         ("recursive-cut-2", "recursive", "#8954b2")]
for seam, scenario, color in cases:
    for variant, style, marker in [("control67", "--", "s"), ("candidate70", "-", "o")]:
        rows = sorted([m for m in metrics if m["seam"] == seam and m["variant"] == variant
                       and m["name"] == "Muzzle"], key=lambda m: float(m["h_s"]))
        assert len(rows) == 4
        x = [float(m["h_s"])*1000 for m in rows]
        y = [float(m["velocity_gap"]) for m in rows]
        axes[0].plot(x, y, linestyle=style, marker=marker, color=color,
                     label=f"{seam} / {variant}")
        manifest["rateSeries"].append({"seam": seam, "variant": variant, "h_ms": x, "gap_mps": y,
            "native_run_gap_mps": [float(m["native_run_velocity_gap"]) for m in rows],
            "pose_row_ids": [json.loads(m["pose_row_ids"]) for m in rows],
            "boundaries": [{k: json.loads(m[k]) for k in ["left_boundaries", "right_boundaries"]} for m in rows]})
    rows = sorted([t for t in trajectories if t["scenario"] == scenario], key=lambda t: float(t["time_s"]))
    start = float(rows[0]["time_s"])
    x = [(float(t["time_s"])-start)*1000 for t in rows]
    y = [float(t["Muzzle_deviation_m"])*1000 for t in rows]
    axes[1].plot(x, y, "o-", color=color, label=f"{scenario} (sample max {max(y):.1f} mm)")
    manifest["trajectorySeries"].append({"scenario": scenario, "start_s": start, "elapsed_ms": x,
        "deviation_mm": y, "rows": [{k: t[k] for k in ["scenario", "event_index", "time_s", "offset_s"]} for t in rows]})

axes[0].set(xscale="log", yscale="log", xlabel="Step h (ms), smaller toward left",
            ylabel="Muzzle branch velocity gap (m/s)", title="Selected finite cut gaps: pose67 vs velocity70")
axes[0].grid(True, which="both", alpha=.2)
axes[0].legend(fontsize=8, loc="lower right")
axes[1].set(xlabel="Time from first interrupted cut (ms)", ylabel="Muzzle deviation from pose67 (mm)",
            title="Trajectory trade-off on retained visible sample grid", ylim=(0, None))
axes[1].grid(alpha=.2); axes[1].legend(fontsize=9)
fig.suptitle("ST70 DRAFT: integrated taper3 on one character rig")
fig.supxlabel("Solid: velocity70. Dashed: pose67. Native Run vectors/key flags stay in raw. Estimator h = 1/15360 s; finite match is not C1 proof.", fontsize=9)
name = "velocity-versus-trajectory"
fig.savefig(out / (name+".png"), dpi=150, metadata={"Software": "ST70 matplotlib"})
fig.savefig(out / (name+".svg"), metadata={"Date": None})
plt.close(fig)
manifest["outputs"] = {ext: hashlib.sha256((out / (name+"."+ext)).read_bytes()).hexdigest() for ext in ["png", "svg"]}
(out / "plot-manifest.json").write_text(json.dumps(manifest, indent=2)+"\n")
print(json.dumps({"rateSeries": len(manifest["rateSeries"]), "trajectorySeries": len(manifest["trajectorySeries"])}))
