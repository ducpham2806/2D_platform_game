"""Plot retained finite diagnostic rows, not rendered or interpolated animation.

Usage: python3 plot-velocity.py RAW_DIRECTORY PLOT_DIRECTORY
Requires the environment's existing matplotlib; no installation or network.
"""
import csv
import gzip
import hashlib
import json
import os
import sys
from pathlib import Path

os.environ.setdefault("MPLCONFIGDIR", "/tmp/cv-st69-matplotlib")
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np

raw, out = map(Path, sys.argv[1:])
out.mkdir(parents=True, exist_ok=True)
plt.rcParams.update({"font.size": 10, "svg.hashsalt": "ST-22-69", "axes.spines.top": False,
                     "axes.spines.right": False, "savefig.facecolor": "white"})

def read(name):
    with gzip.open(raw / name, "rt") as f:
        return list(csv.DictReader(f))

poses = read("velocity-poses.csv.gz")
metrics = read("velocity-metrics.csv.gz")
pose_by_id = {p["row_id"]: p for p in poses}
chosen = ["default-cut-1", "early-cut-1", "late-cut-1", "recursive-cut-2"]
colors = ["#344454", "#008d9f", "#d56d1f", "#8954b2"]
manifest = {"purpose": "Finite diagnostic plots only; no C1, art or G1 acceptance",
            "inputs": {n: hashlib.sha256((raw / n).read_bytes()).hexdigest()
                       for n in ["velocity-poses.csv.gz", "velocity-metrics.csv.gz"]}, "figures": []}

def selected(seam, name):
    return sorted([m for m in metrics if m["seam"] == seam and m["name"] == name
                   and m.get("scope", "actual") == "actual"], key=lambda m: float(m["h_s"]), reverse=True)

def baseline(m):
    rows = {pose_by_id[i]["slot"]: pose_by_id[i] for i in json.loads(m["pose_row_ids"])}
    def p(slot):
        return np.array([float(rows[slot][f"base_{m['name']}_{a}"]) for a in "xyz"])
    h = float(m["h_s"])
    left = (3*p("old-anchor") - 4*p("minus1") + p("minus2"))/(2*h)
    right = (-3*p("new-anchor") + 4*p("plus1") - p("plus2"))/(2*h)
    return float(np.linalg.norm(right-left))

def save(fig, name, data):
    fig.savefig(out / (name + ".png"), dpi=160, metadata={"Software": "ST-22-69 matplotlib"})
    fig.savefig(out / (name + ".svg"), metadata={"Date": None})
    plt.close(fig)
    manifest["figures"].append({"name": name, "data": data,
        "sha256": {ext: hashlib.sha256((out / (name + '.' + ext)).read_bytes()).hexdigest()
                   for ext in ["png", "svg"]}})

fig, ax = plt.subplots(figsize=(11, 5.5), layout="constrained")
data = []
for seam, color in zip(chosen, colors):
    rows = selected(seam, "Muzzle")
    assert len(rows) == 4, (seam, len(rows))
    x = [float(m["h_s"])*1000 for m in rows]
    actual = [float(m["velocity_gap"]) for m in rows]
    native = [baseline(m) for m in rows]
    ax.plot(x, actual, "o-", color=color, label=seam)
    ax.plot(x, native, "x--", color=color, alpha=.65)
    flags = [bool(json.loads(m[side])["crossings"]) for m in rows
             for side in ["left_boundaries", "right_boundaries"]]
    data.append({"seam": seam, "h_ms": x, "actual_gap_mps": actual,
                 "native_run_gap_mps": native, "left_right_crossings_interleaved": flags,
                 "pose_row_ids": [json.loads(m["pose_row_ids"]) for m in rows]})
ax.set(xscale="log", yscale="symlog", xlabel="Step h (ms), smaller toward left",
       ylabel="Muzzle branch velocity gap (m/s)", title="Frozen ST67: finite Muzzle velocity gaps")
ax.set_yscale("symlog", linthresh=1e-5)
ax.set_ylim(bottom=0)
ax.grid(True, alpha=.2, which="both")
ax.legend(loc="upper left", bbox_to_anchor=(1.01, 1), fontsize=9)
fig.supxlabel("Solid: actual carried pose. Dashed: native Run comparator, not isolated carry contribution. Finite estimates only.", fontsize=9)
save(fig, "muzzle-convergence", data)

fig, ax = plt.subplots(figsize=(11, 5.5), layout="constrained")
data = []
x = np.arange(len(chosen)); width = .34
for offset, joint, color in [(-width/2, "ArmR", "#008d9f"), (width/2, "ForearmR", "#8954b2")]:
    rows = [selected(s, joint)[-1] for s in chosen]
    values = [float(m["velocity_gap"]) for m in rows]
    ax.bar(x+offset, values, width, label=joint, color=color)
    for xx, yy in zip(x+offset, values):
        ax.annotate(f"{yy:.3g}", (xx, yy), xytext=(0, 5), textcoords="offset points", ha="center", fontsize=9)
    data.append({"joint": joint, "seams": chosen, "h_s": [float(m["h_s"]) for m in rows],
                 "gap_radps": values, "pose_row_ids": [json.loads(m["pose_row_ids"]) for m in rows]})
ax.set_xticks(x, chosen, rotation=12)
ax.set(ylabel="Local spatial-parent angular velocity gap (rad/s)",
       title="Frozen ST67: local arm finite rate gaps at h = 1/15360 s")
ax.margins(y=.16); ax.legend(); ax.grid(axis="y", alpha=.2)
fig.supxlabel("Each branch uses its own quaternion anchor; sign-aligned normalized diagnostic copies. No C1 or art approval.", fontsize=9)
save(fig, "arm-rate-gaps", data)

seam = "recursive-cut-2"
m = selected(seam, "Muzzle")[0]
rows = {pose_by_id[i]["slot"]: pose_by_id[i] for i in json.loads(m["pose_row_ids"])}
fig, axes = plt.subplots(1, 3, figsize=(13, 4.8), layout="constrained")
data = []
for ax, axis in zip(axes, "xyz"):
    anchor = float(rows["old-anchor"][f"Muzzle_{axis}"])
    for side, slots, color in [("left", ["minus2", "minus1", "old-anchor"], "#008d9f"),
                               ("right", ["new-anchor", "plus1", "plus2"], "#d56d1f")]:
        tx = [(float(rows[s]["time_s"])-float(m["seam_time_s"]))*1000 for s in slots]
        yy = [(float(rows[s][f"Muzzle_{axis}"])-anchor)*1000 for s in slots]
        ax.plot(tx, yy, "o-", color=color, label=side)
        data.append({"axis": axis, "side": side, "time_offset_ms": tx, "position_offset_mm": yy,
                     "pose_row_ids": [rows[s]["row_id"] for s in slots]})
    ax.axvline(0, color="#aaa", lw=.8); ax.grid(alpha=.2)
    ax.set(xlabel="Time from cut (ms)", ylabel=f"World Muzzle {axis.upper()} offset (mm)")
axes[0].legend()
fig.suptitle(f"Frozen ST67: raw branch stencil, {seam} at {m['seam_time_s']} s")
fig.supxlabel("Six recorded poses, h = 1/240 s. Lines connect samples; no extra animation poses. Separate cut anchors; finite diagnostic only.", fontsize=9)
save(fig, "raw-branch-stencil", data)
(out / "plot-manifest.json").write_text(json.dumps(manifest, indent=2)+"\n")
print(json.dumps({"figures": len(manifest["figures"]), "output": str(out)}))
