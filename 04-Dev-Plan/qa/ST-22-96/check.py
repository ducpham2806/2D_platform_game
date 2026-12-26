"""Recompute two-sided velocity estimates using divided differences and quaternion products."""
import json
import math
import struct
from pathlib import Path

here = Path(__file__).resolve().parent
report = json.loads((here / 'results.json').read_text())
old = json.loads((here.parent / 'ST-22-95/results.json').read_text())


def dot(a, b):
    return math.fsum(x*y for x, y in zip(a, b, strict=True))


def omega(q, v):
    x, y, z, w = q
    a, b, c, d = v
    return [2*(a*w-d*x-b*z+c*y), 2*(b*w-d*y-c*x+a*z), 2*(c*w-d*z-a*y+b*x)]


def slope(samples, q, step):
    points = []
    for offset in [0, step, 2*step]:
        row = samples[str(offset)]
        v = row['rotations']['Thigh.R']
        norm = math.copysign(math.hypot(*v), dot(v, q))
        points.append((row['clock']['actualSeconds'], [x/norm for x in v]))
    (a, u), (b, v), (c, w) = points
    # Derivative at a of the Newton interpolation polynomial.
    result = []
    for x, y, z in zip(u, v, w):
        first = (y-x)/(b-a)
        second = ((z-y)/(c-b) - first)/(c-a)
        result.append(first + (a-b)*second)
    return result


for estimate in report['estimates']:
    samples = report['samples'][str(estimate['key'])]
    q = estimate['unit']
    velocity = {i: slope(samples, q, i) for i in [-2, -1, 1, 2]}
    pairs = dict(onePercent=(-1, 1), twoPercent=(-2, 2),
                 leftSensitivity=(-1, -2), rightSensitivity=(1, 2))
    for label, pair in pairs.items():
        gap = math.dist(*(omega(q, velocity[i]) for i in pair))
        assert abs(estimate['gaps'][label] - gap) < 1e-9 and gap < 0.02
    avg = [(x+y)/2 for x, y in zip(velocity[-2], velocity[2])]
    tangent = [x-dot(avg, q)*y for x, y in zip(avg, q)]
    assert struct.pack('<4f', *tangent) == struct.pack('<4f', *estimate['candidate'])

assert report['trialGaps'] == [report['baselineGaps'][0], 0, 0, report['baselineGaps'][3]]
controls = [r for r in report['rows'] if r['group'] != 'test']
for r, prior in zip(controls, old['rows'], strict=True):
    assert r['rowId'] == prior['rowId'] and r['baseline'] == prior['baseline']
print('Overlap:', [r['rowId'] for r in controls if r['group'] == 'overlap'])
for key in [10, 11, 12]:
    rows = [r for r in report['rows'] if r['rowId'].startswith(f'test-{key}-')]
    assert len(rows) == 5
    print(key, 'improved', sum(r['trial']['max'] < r['baseline']['max'] for r in rows),
          'peak mm', *(max(r[k]['max'] for r in rows)*1000 for k in ['baseline', 'trial']))
