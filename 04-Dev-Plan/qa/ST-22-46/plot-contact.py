"""Plot asset-space sole samples. Not a gameplay collision/foot-slip verdict.

python plot-contact.py samples.csv chart.png
"""
import csv
import os
import sys
import tempfile
from pathlib import Path

os.environ.setdefault('MPLCONFIGDIR', str(Path(tempfile.gettempdir()) / 'cv-motion-mpl'))
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

rows = list(csv.DictReader(Path(sys.argv[1]).open()))
fig, axes = plt.subplots(3, 1, figsize=(8, 8.5), constrained_layout=True)
panels = [('Pose_Check', None, 'Pose_Check: full clip'),
          ('Jump', None, 'Jump: full clip'),
          ('Jump', 0.08, 'Jump: first 80 ms (detail)')]
for ax, (clip, cutoff, title) in zip(axes, panels):
    for side, color in [('L', '#0072b2'), ('R', '#d55e00')]:
        data = [r for r in rows if r['clip'] == clip and r['side'] == side
                and (cutoff is None or float(r['time_s']) <= cutoff + 1e-9)]
        t = [float(r['time_s']) for r in data]
        y = [float(r['sole_min_y_m']) * 1000 for r in data]
        ax.plot(t, y, color=color, linewidth=1.8, marker='o' if cutoff else None,
                markersize=3, label=f'{side} sole markers')
    ax.axhline(0, color='#444444', linestyle='--', linewidth=1, label='Reference Y = 0')
    ax.set_title(title, loc='left', fontsize=11)
    ax.set_xlabel('Clip time (s)')
    ax.set_ylabel('Minimum height (mm)')
    ax.grid(alpha=.2)
    ax.legend(loc='upper right', fontsize=8)
    ax.fill_between(ax.get_xlim(), ax.get_ylim()[0], 0, color='#cc6677', alpha=.1)
fig.suptitle('Recovered Unit-K: sole heights in asset space\nSource poses preserved; root/world motion and blending not applied', fontsize=12)
fig.savefig(sys.argv[2], dpi=160)
plt.close(fig)
