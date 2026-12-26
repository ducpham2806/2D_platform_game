"""Cross-check Run directly from GLB with relative quaternion logarithms."""
import hashlib
import json
import math
import struct
from pathlib import Path

here = Path(__file__).resolve().parent
report = json.loads((here / 'results.json').read_text())
path = here.parents[2] / '05-Assets/prototype-3d/review/kai-unit-k/pose-thigh-study'
blob = (path / 'Unit-K-Pose-Thigh-draft.glb').read_bytes()
assert hashlib.sha256(blob).hexdigest() == report['draft']
end = 20 + struct.unpack_from('<I', blob, 12)[0]
doc = json.loads(blob[20:end])
run, = [a for a in doc['animations'] if a['name'] == 'Run']
summary, = [c for c in report['clips'] if c['name'] == 'Run']
expected = {r['track']: r['radPerSec'] for r in summary['angular']}


def rows(index, width):
    acc = doc['accessors'][index]
    view = doc['bufferViews'][acc['bufferView']]
    assert acc['componentType'] == 5126 and view['buffer'] == 0
    offset = end + 8 + view.get('byteOffset', 0) + acc.get('byteOffset', 0)
    stride = view.get('byteStride', width*4)
    return [struct.unpack_from(f'<{width}f', blob, offset+i*stride) for i in range(acc['count'])]


def velocity(q, r, dt):
    x, y, z, w = q
    a, b, c, d = r
    vector = [a*w-d*x-b*z+c*y, b*w-d*y-c*x+a*z, c*w-d*z-a*y+b*x]
    dot = sum(i*j for i, j in zip(q, r))
    length = math.hypot(*vector)
    if not length:
        return (0, 0, 0)
    scale = math.copysign(2*math.atan2(length, abs(dot)), dot)/(dt*length)
    return tuple(v*scale for v in vector)


for channel in run['channels']:
    target = channel['target']
    if target['path'] != 'rotation':
        continue
    bone = doc['nodes'][target['node']]['name']
    sampler = run['samplers'][channel['sampler']]
    times = [t for t, in rows(sampler['input'], 1)]
    values = rows(sampler['output'], 4)
    assert len(times) == len(values)
    if sampler['interpolation'] == 'STEP':
        assert all(q == values[0] for q in values)
    else:
        assert sampler['interpolation'] == 'LINEAR'
    slopes = [velocity(values[i-1], values[i], times[i]-times[i-1]) for i in range(1, len(times))]
    gaps = [math.dist(slopes[i-1], v) for i, v in enumerate(slopes)]
    assert abs(expected.pop(bone.replace('.', '')+'.quaternion')-gaps[0]) < 1e-8
    if bone == 'Shin.R':
        print('Shin.R rad/s', gaps[0], 'interior max', max(gaps[1:]), 'key', gaps.index(max(gaps)), 'rank',
              1+sum(g > gaps[0] for g in gaps[1:]), 'of', len(gaps))
assert not expected
