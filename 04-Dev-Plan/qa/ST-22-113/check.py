"""Check the replay against frozen ST112 and flag changes to contact or seam."""
from pathlib import Path
import json
import math

here = Path(__file__).parent
ref = json.loads((here.parent / 'ST-22-112/results.json').read_text())
r = json.loads((here / 'results.json').read_text())
assert r['source'] == ref['source']
assert max(r['maxErrorMm'], *r['peakLengthChangeMm']) <= .001
dense = ref['grids'][1]['corrected']
assert r['original']['contacts'] == [c['windows'] for c in dense['contacts']]
assert abs(r['original']['minYmm'] - dense['minBodyYmm']) < 1e-6
assert len(r['rows']) == 6
for row, prev in zip(r['rows'], ref['grids'] + ref['seam']):
    assert row['n'] == prev['n']
    for key, control in [('base', prev.get('base', prev)), ('old', prev['corrected'])]:
        for name, expected in [('right', control['footJumpMmS'][1]),
                               ('body', control['loopVelocityJumpMmS'])]:
            actual = row['endpoint'][key][name]
            assert abs(actual - expected) < 1e-6, (row['n'], key, name, actual, expected)
    for mode in ['endpoint', 'interior']:
        data = row[mode]
        assert all(math.isfinite(x) and x >= 0 for m in data.values() for x in m.values())
        trial = data['next']
        assert (trial['worse'] > 0) == (trial['maxIncrease'] > 1e-6)
        assert all(trial[k] - data['old'][k] <= trial['maxIncrease'] + 1e-6
                   for k in ['body', 'right'])
        if trial['worse']:
            print('WARN', row['n'], mode, trial['worse'], 'vertices worse than ST112')
if r['candidate']['minYmm'] < 0 or r['original']['contacts'] != r['candidate']['contacts']:
    print('WARN floor or contact regression')
print('ST112 controls and IK tolerances verified')
