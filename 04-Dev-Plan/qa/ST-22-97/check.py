"""Read the frozen GLB directly and cross-check the normalized angular velocity gaps."""
import hashlib
import json
import math
import struct
from pathlib import Path

here = Path(__file__).resolve().parent
data = json.loads((here / 'results.json').read_text())
old = json.loads((here.parent / 'ST-22-96/results.json').read_text())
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


a, b = data['times']
p, q = read(10, 1), read(11, 1)
assert data['variants']['baseline']['tangents'] == read(10, 2) + read(11, 0)
assert data['variants']['both']['tangents'] == (data['estimates'][0]['candidate']
                                               + old['estimates'][0]['candidate'])
assert len(data['rows']) == 15
for name, variant in data['variants'].items():
    m, n = variant['tangents'][:4], variant['tangents'][4:]
    gaps = [math.dist(omega(p, read(10, 0)), omega(p, m)),
            math.dist(omega(q, read(11, 2)), omega(q, n))]
    assert math.dist(gaps, variant['gaps']) < 1e-10

    def cubic(u):
        return [x + u*((b-a)*v + u*(3*(y-x)-(b-a)*(2*v+w)
                + u*(2*(x-y)+(b-a)*(v+w)))) for x, y, v, w in zip(p, q, m, n)]

    lengths = [math.hypot(*cubic(i/1000)) for i in range(1001)]
    assert abs(min(lengths)-variant['min']) < 1e-12
    assert abs(max(lengths)-variant['max']) < 1e-12
    for row in data['rows']:
        point = cubic((row['clock']['actualSeconds']-a)/(b-a))
        ref = row['rotations']['Thigh.R']
        cosine = abs(sum(x*y for x, y in zip(point, ref))) / (math.hypot(*point)*math.hypot(*ref))
        angle = math.degrees(2*math.acos(min(1, cosine)))
        assert abs(angle-row[name]['degrees']['Thigh.R']) < 1e-5
    print(name, 'peak mm', *(1000*max(r[name]['max'] for r in data['rows'] if r['group'] == group)
                            for group in ['control', 'test']))
