"""Cross-check stored Three.js angles by evaluating scalar Hermite polynomials."""
import json
import math
import struct
from pathlib import Path

here = Path(__file__).resolve().parent
report = json.loads((here / 'results.json').read_text())
prior = json.loads((here.parent / 'ST-22-93/results.json').read_text())
left, right = report['tangents']
dt = right['keySeconds'] - left['keySeconds']
assert [left['key'], right['key']] == [11, 12] and dt > 0
assert len(report['rows']) == 12
assert len({row['clock']['actualSeconds'] for row in
            report['rows'] + report['ends'][0] + report['ends'][1]}) == 18


def unit(q):
    length = math.hypot(*q)
    return [x / length for x in q]


def error_degrees(row, tangent):
    u = (row['clock']['actualSeconds'] - left['keySeconds']) / dt
    assert 0 < u < 1
    q = []
    for a, b, m, n in zip(left['value'], right['value'], left[tangent], right[tangent], strict=True):
        q.append(a + u * (dt*m + u * (3*(b-a) - dt*(2*m+n) + u * (2*(a-b) + dt*(m+n)))))
    # GLTFLoader writes its component interpolant into the Float32 mixer buffer.
    rounded = struct.unpack('<4f', struct.pack('<4f', *q))
    target = unit(row['rotations']['Thigh.R'])
    dot = abs(sum(a*b for a, b in zip(unit(rounded), target)))
    return math.degrees(2 * math.acos(min(1, dot)))


differences = []
for row in report['rows']:
    for field, tangent in [('baseline', 'exported'), ('trial', 'applied')]:
        angle = row[field]['degrees']['Thigh.R']
        differences.append(abs(angle - error_degrees(row, tangent)))
    assert row['trial']['max'] < row['baseline']['max']
for old, current in zip(prior['rows'], report['rows'][:5], strict=True):
    assert old['rowId'] == current['rowId'] and old['clock'] == current['clock']
    assert old['guarded']['baseline'] == current['baseline']
print('Maximum angular discrepancy in degrees:', max(differences))
assert max(differences) < 1e-5
for rows in (report['rows'][:5], report['rows'][5:]):
    print('Samples:', len(rows), 'peak errors (mm):',
          *(1000 * max(row[key]['max'] for row in rows) for key in ('baseline', 'trial')))
