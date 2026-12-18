"""Finite-difference diagnostic from independent CSV; no acceptance threshold.
Usage: python3 plot-temporal.py temporal-report.csv output.png
"""
import csv
import os
import sys
import tempfile
from pathlib import Path
os.environ.setdefault('MPLCONFIGDIR', str(Path(tempfile.gettempdir()) / 'cv-motion-plot-cache'))
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

src, target = map(Path, sys.argv[1:3])
with src.open() as f:
    rows = list(csv.DictReader(f))
fig, axes = plt.subplots(2, 2, figsize=(12, 7.8), layout='constrained')
for col, (clip, side, limit, key) in enumerate([
    ('Pose_Check', 'left', 1.5, .824999988079071),
    ('Jump', 'right', .05, .02916666679084301),
]):
    data = [r for r in rows if r['clip'] == clip and float(r['t1_s']) <= limit + 1e-9]
    assert data, clip
    times = [(float(r['t0_s']) + float(r['t1_s'])) / 2 for r in data]
    for row, (field, label) in enumerate([
        ('shin_deg_s', 'Shin angular speed (degrees/s)'),
        ('ankle_y_velocity_m_s', 'Ankle vertical velocity (m/s)'),
    ]):
        ax = axes[row, col]
        for variant, color, title in [('source', '#285a8c', 'Recovered source'), ('candidate', '#d07418', 'Local IK draft')]:
            ax.plot(times, [float(r[f'{variant}_{field}']) for r in data], color=color, lw=1.4, label=title)
        ax.axvline(key, color='#5c6971', ls=':', lw=1)
        ax.set_xlim(0, limit)
        ax.set_ylabel(label)
        ax.set_xlabel('Clip time (seconds)')
        ax.grid(alpha=.2)
        ax.spines[['top', 'right']].set_visible(False)
        if row == 0:
            ax.set_title(f'{clip} · {side} leg' + (' · first 50 ms' if clip == 'Jump' else ''))
            ax.legend(frameon=False, fontsize=9)
        if row == 1:
            ax.axhline(0, color='#c1c7cd', lw=.6)
            ax.text(.98, .96, f'Key boundary at {key:.6f} s', transform=ax.transAxes, ha='right', va='top', fontsize=9,
                    bbox={'facecolor':'white', 'edgecolor':'none', 'alpha':.85})
fig.suptitle('Unit-K · temporal diagnostic · DRAFT', fontsize=16, fontweight='bold')
fig.supxlabel('Three.js r170 playback · 1,920 Hz finite differences · root at origin · no art / gameplay acceptance', fontsize=10)
target.parent.mkdir(parents=True, exist_ok=True)
fig.savefig(target, dpi=140)
plt.close(fig)
print(target)
