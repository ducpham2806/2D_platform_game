"""Read the frozen GLB directly and cross-check the normalized angular velocity gaps."""
import hashlib
import json
import math
import struct
from pathlib import Path

here = Path(__file__).resolve().parent
data = json.loads((here / 'results.json').read_text())
old = json.loads((here.parent / 'ST-22-94/results.json').read_text())
path = here.parents[2] / '05-Assets/prototype-3d/review/kai-unit-k/full-animation-bundle-study'
blob = (path / 'Unit-K-AllClips-SignGuard-draft.glb').read_bytes()
assert hashlib.sha256(blob).hexdigest() == old['guarded'] == data['guarded']
end = 20 + struct.unpack_from('<I', blob, 12)[0]
doc = json.loads(blob[20:end])
clip, = [a for a in doc['animations'] if a['name'] == 'Jump']
channel, = [c for c in clip['channels'] if c['target']['path'] == 'rotation'
            and doc['nodes'][c['target']['node']]['name'] == 'Thigh.R']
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


assert len(data['rows']) == 26
for name, variant in data['variants'].items():
    gaps = []
    for key, tag, slot in [(11, 'out11', 2), (12, 'in12', 0)]:
        tangents = [read(key, 0), read(key, 2)]
        expected = read(key, slot)
        if name == 'matched':
            expected = read(key, 2-slot)
        elif name in ('both', tag):
            expected = old['tangents'][key-11]['applied']
        assert variant[tag] == expected
        tangents[slot//2] = expected
        gaps.append(math.dist(*(omega(read(key, 1), t) for t in tangents)))
    assert math.dist(gaps, variant['jumpRadPerSec']) < 1e-10
    peaks = []
    for group in ('control', 'interior', 'before', 'after'):
        rows = [r for r in data['rows'] if r['group'] == group]
        if group in ('before', 'after'):
            assert all(r[name] == r['baseline'] for r in rows)
        peaks.append(1000 * max(r[name]['max'] for r in rows))
    print(name, 'mm', [round(x, 6) for x in peaks], 'rad/s', gaps)
