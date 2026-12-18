"""Compare controls with the frozen mesh and sole measurements."""
import json
import math
from pathlib import Path

here = Path(__file__).resolve().parent


def read(task, filename='results.json'):
    return json.loads((here.parent / f'ST-22-{task}' / filename).read_text())


report = read(109)
base, previous, *trials = report['results']
assert report['source'] == read(108)['source'] == read(107)['source']
for i, density in enumerate((64, 128)):
    mesh = read(108)['grids'][i]
    foot = read(107, 'dense.json' if i else 'results.json')
    for row, field, control in [(base, 'base', foot['baseline']),
                                (previous, 'trial', foot['combined']['summary'])]:
        grid = row['grids'][i]
        assert grid['n'] == density
        for gap, old, joint in zip(grid['gaps'][1:4], mesh['gaps'], control['joints'][1:], strict=True):
            assert gap['k'] == old['k'] == joint['k']
            for metric in ('peak', 'rms'):
                assert gap['body'][metric] == old[field][metric]
            assert abs(gap['sole']['peak']-joint['velocityGapMmSec']) < 1e-6
    for row in report['results']:
        grid = row['grids'][i]
        assert [g['k'] for g in grid['gaps']] == list(range(22, 27))
        for part in ('body', 'sole'):
            assert max(g[part]['peak'] for g in grid['gaps']) == grid[part]['peak']
            rms = math.sqrt(sum(g[part]['rms']**2 for g in grid['gaps']) / 5)
            assert math.isclose(rms, grid[part]['rms'], rel_tol=1e-12)
            if row in trials:
                for metric in ('peak', 'rms'):
                    assert grid[part][metric] < min(c['grids'][i][part][metric] for c in (base, previous))
assert all(r['minimumRightYmm'] > 1 for r in report['results'])
best = min(trials, key=lambda r: (r['peakShiftMm'], r['grids'][1]['body']['peak']))
assert best['weights'] == report['selected']
print('Controls, metrics and selection verified', report['selected'])
