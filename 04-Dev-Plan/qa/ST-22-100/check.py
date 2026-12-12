"""Read the frozen GLB directly and cross-check the normalized angular velocity gaps."""
import hashlib
import json
import math
import struct
from pathlib import Path

here = Path(__file__).resolve().parent

old = json.loads((here.parent / 'ST-22-92/results.json').read_text())
path = here.parents[2] / '05-Assets/prototype-3d/review/kai-unit-k/full-animation-bundle-study'
blob = (path / 'Unit-K-AllClips-SignGuard-draft.glb').read_bytes()
assert hashlib.sha256(blob).hexdigest() == old["guarded"]["sha256"]
end = 20 + struct.unpack_from('<I', blob, 12)[0]
doc = json.loads(blob[20:end])
clip, = [a for a in doc['animations'] if a['name'] == 'Land']
channel, = [c for c in clip['channels'] if c['target']['path'] == 'rotation'
            and doc['nodes'][c['target']['node']]['name'] == 'Arm.L']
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
assert times['count'] == 129 and times['componentType'] == 5126 and tv.get('byteStride', 4) == 4
knots = struct.unpack_from('<129f', blob, end + 8 + tv.get('byteOffset', 0) + times.get('byteOffset', 0))
original = json.loads((here / 'results.json').read_text())
direction = json.loads((here / 'direction.json').read_text())
assert original['samples'] == direction['samples']
assert {r['t'] for r in original['rows']}.isdisjoint(r['t'] for r in direction['rows'])
for data, expected in [(original, []), (direction, list(range(31, 39)))]:
    assert len(data['keys']) == len(data['samples']) == 129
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


    assert [k['i'] for k in data['keys'] if k['changed']] == expected
    assert len(trial) == 129*12 and len(data['rows']) == 640
    for i, key in enumerate(data['keys']):
        assert key['i'] == i and edited(i, 1) == read(i, 1)
        if key['changed']:
            assert edited(i, 0) == edited(i, 2)
        else:
            assert all(edited(i, slot) == read(i, slot) for slot in [0, 2])
        if 0 < i < 128:
            for label, get in [('baselineGap', read), ('trialGap', edited)]:
                gap = math.dist(omega(get(i, 1), get(i, 0)), omega(get(i, 1), get(i, 2)))
                assert abs(key[label]-gap) < 1e-10
    fit = {s['t'] for side in data['samples'] for s in side.values()}
    assert len(fit) == 897 and len(fit.union(r['t'] for r in data['rows'])) == 1537
    for label, get in [('baseline', read), ('trial', edited)]:
        discrepancy = max(abs(evaluate(get, r)-r[label]) for r in data['rows'])
        print(label, 'max error (deg)', max(r[label] for r in data['rows']), 'cross-check', discrepancy)
        assert discrepancy < 1e-5
    affected = [r for r in data['rows'] if r['interval'] in expected or r['interval']+1 in expected]
    for r in data['rows']:
        if r not in affected:
            assert r['baseline'] == r['trial']
    print('affected', len(affected), 'better', sum(r['trial'] < r['baseline'] for r in affected))
    print('worse', [(r['interval'],r['pct']) for r in affected if r['trial'] > r['baseline']])
    assert len(affected) == (45 if expected else 0)
    assert all(r['trial'] < r['baseline'] for r in affected)
