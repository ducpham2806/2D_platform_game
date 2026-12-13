"""Cross-check the two grids and trial quaternions against ST103 bytes."""
import hashlib
import json
import math
import struct
from pathlib import Path

here = Path(__file__).resolve().parent
asset = here.parents[2] / '05-Assets/prototype-3d/review/kai-unit-k/pose-thigh-study/Unit-K-Pose-Thigh-draft.glb'
blob = asset.read_bytes()
end = 20 + struct.unpack_from('<I', blob, 12)[0]
doc = json.loads(blob[20:end])
run, = [a for a in doc['animations'] if a['name'] == 'Run']


def midpoint(a, b):
    sign = 1 if sum(x*y for x, y in zip(a, b)) >= 0 else -1
    q = [x + sign*y for x, y in zip(a, b)]
    return [x/math.hypot(*q) for x in q]


def expected(bone):
    channel, = [c for c in run['channels'] if c['target']['path'] == 'rotation'
                and doc['nodes'][c['target']['node']]['name'] == bone + '.R']
    sampler = run['samplers'][channel['sampler']]
    assert sampler['interpolation'] == 'LINEAR'
    acc = doc['accessors'][sampler['output']]
    view = doc['bufferViews'][acc['bufferView']]
    assert acc['type'] == 'VEC4' and acc['componentType'] == 5126 and acc['count'] == 37
    start = end + 8 + view.get('byteOffset', 0) + acc.get('byteOffset', 0)
    a, b, c = [struct.unpack_from('<4f', blob, start+i*view.get('byteStride', 16)) for i in (23, 24, 25)]
    b = midpoint(b, b)
    return midpoint(b, midpoint(b, midpoint(midpoint(a, a), midpoint(c, c))))


values = {bone+'R': expected(bone) for bone in ['Thigh', 'Shin', 'Foot']}
for file, count in [('results.json', 2305), ('dense.json', 4609)]:
    r = json.loads((here / file).read_text())
    assert r['source'] == hashlib.sha256(blob).hexdigest() and r['samples'] == count
    assert r['eligibleForReview'] and all(r['combined']['checks'].values())
    assert len(r['controls']) == 3 and not any(all(c['checks'].values()) for c in r['controls'])
    for bone, q in values.items():
        assert math.dist(r['combined']['values'][bone], q) < 1e-7
    for trial in [dict(summary=r['baseline'], stats=r['stats']), *r['controls'], r['combined']]:
        joints = trial['summary']['joints']
        assert [j['k'] for j in joints] == [0, 23, 24, 25]
        v = [j['velocityGapMmSec'] for j in joints[1:]]
        assert max(v) == trial['stats']['peak']
        assert math.isclose(math.hypot(*v)/math.sqrt(3), trial['stats']['rms'], rel_tol=1e-12)
    print(file, 'verified')
