"""Read the frozen GLB directly and cross-check the normalized angular velocity gaps."""
import hashlib
import json
import math
import struct
from pathlib import Path

here = Path(__file__).resolve().parent
data = json.loads((here / 'results.json').read_text())
path = here.parents[2] / '05-Assets/prototype-3d/review/kai-unit-k/land-arm-study'
blob = (path / 'Unit-K-Land-Arm-draft.glb').read_bytes()
assert hashlib.sha256(blob).hexdigest() == '7302d1b3fce8cbb60ccefdfa6ca12c105d2e59e390e9ca5b8817f6a15de5307f'
end = 20 + struct.unpack_from('<I', blob, 12)[0]
doc = json.loads(blob[20:end])
clip, = [a for a in doc['animations'] if a['name'] == 'Pose_Check']
channel, = [c for c in clip['channels'] if c['target']['path'] == 'rotation'
            and doc['nodes'][c['target']['node']]['name'] == 'Thigh.L']
sampler = clip['samplers'][channel['sampler']]
assert sampler['interpolation'] == 'CUBICSPLINE'
acc = doc['accessors'][sampler['output']]
view = doc['bufferViews'][acc['bufferView']]
assert acc['type'] == 'VEC4' and acc['componentType'] == 5126
assert view.get('byteStride', 16) == 16 and view['buffer'] == 0
offset = end + 8 + view.get('byteOffset', 0) + acc.get('byteOffset', 0)


def read(key, slot):
    return list(struct.unpack_from('<4f', blob, offset + (3 * key + slot) * 16))


def omega(q, derivative):
    # Twice the imaginary part of q' * inverse(q), in rad/s.
    x, y, z, w = q
    a, b, c, d = derivative
    scale = 2 / sum(t*t for t in q)
    return [scale * t for t in (a*w-d*x-b*z+c*y, b*w-d*y-c*x+a*z, c*w-d*z-a*y+b*x)]


times = doc['accessors'][sampler['input']]
tv = doc['bufferViews'][times['bufferView']]
assert times['count'] == 181 and times['componentType'] == 5126 and tv.get('byteStride', 4) == 4
knots = struct.unpack_from('<181f', blob, end + 8 + tv.get('byteOffset', 0) + times.get('byteOffset', 0))
trial = data['trialValues']


def edited(key, slot):
    i = 12 * key + 4 * slot
    return trial[i:i+4]


def evaluate(get, row):
    i = row['interval']
    dt = knots[i+1] - knots[i]
    u = (row['t'] - knots[i]) / dt
    assert 0 < u < 1
    result = []
    for a, b, m, n in zip(get(i, 1), get(i+1, 1), get(i, 2), get(i+1, 0)):
        result.append(a + u*(dt*m + u*(3*(b-a)-dt*(2*m+n) + u*(2*(a-b)+dt*(m+n)))))
    q = row['q']
    dot = sum(x*y for x, y in zip(q, result)) / (math.hypot(*q)*math.hypot(*result))
    return math.degrees(2*math.acos(min(1, abs(dot))))


assert [k['i'] for k in data['keys'] if k['changed']] == [65, 66, 67, 68, 167, 168, 169, 170, 171]
assert len(data['keys']) == len(data['samples']) == 181
assert {(r['interval'],r['pct']) for r in data['rows']} == {(i,p) for i in range(180) for p in (9,27,47,67,91)}
assert len(trial) == 181*12 and len(data['rows']) == 900
for i, key in enumerate(data['keys']):
    assert key['i'] == i and edited(i, 1) == read(i, 1)
    if key['changed']:
        assert edited(i, 0) == edited(i, 2)
    else:
        assert all(edited(i, slot) == read(i, slot) for slot in [0, 2])
    if 0 < i < 180:
        for label, get in [('baselineGap', read), ('trialGap', edited)]:
            gap = math.dist(omega(get(i, 1), get(i, 0)), omega(get(i, 1), get(i, 2)))
            assert abs(key[label]-gap) < 1e-10
fit = {s['t'] for side in data['samples'] for s in side.values()}
assert len(fit) == 1261 and len(fit.union(r['t'] for r in data['rows'])) == 2161
for label, get in [('baseline', read), ('trial', edited)]:
    discrepancy = max(abs(evaluate(get, r)-r[label]) for r in data['rows'])
    print(label, 'max error (deg)', max(r[label] for r in data['rows']), 'cross-check', discrepancy)
    assert discrepancy < 1e-5
for row in data['rows']:
    if row['interval'] in (*range(64, 69), *range(166, 172)):
        assert row['trial'] < row['baseline']
    else:
        assert row['trial'] == row['baseline']

# Reconstruct fitted tangents via Lagrange basis weights at the knot.
def unit(q):
    return [v / math.hypot(*q) for v in q]


for k in data['keys']:
    if not k['changed']:
        continue
    i = k['i']
    axis = unit(read(i, 1))
    side = data['samples'][i]
    slopes = []
    for sign in (-1, 1):
        pts = [side[str(sign * j)] for j in (0, 2, 4)]
        t, a, b = [p['t'] for p in pts]
        weights = [(2*t-a-b)/((t-a)*(t-b)), (t-b)/((a-t)*(a-b)), (t-a)/((b-t)*(b-a))]
        aligned = []
        for p in pts:
            q = unit(p['q'])
            aligned.append(q if math.dist(q, axis) < 1 else [-v for v in q])
        slopes.append([math.fsum(x*w for x,w in zip(col, weights)) for col in zip(*aligned)])
    mean = [(a+b)/2 for a,b in zip(*slopes)]
    radial = sum(a*b for a,b in zip(axis, mean))
    projected = [v-radial*u for u,v in zip(axis, mean)]
    assert math.dist(projected, edited(i, 0)) < 1e-6
print('Nine tangent pairs checked')
