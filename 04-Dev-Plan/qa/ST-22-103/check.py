"""Check the saved Pose_Check derivative against the Land bytes and Blender reports."""
from pathlib import Path
import hashlib
import json
import math
import struct

here = Path(__file__).resolve().parent
assets = here.parents[2] / '05-Assets/prototype-3d/review/kai-unit-k'
before = (assets / 'land-arm-study/Unit-K-Land-Arm-draft.glb').read_bytes()
after = (assets / 'pose-thigh-study/Unit-K-Pose-Thigh-draft.glb').read_bytes()
report = json.loads((here / 'results.json').read_text())
for name, blob in [('source', before), ('draft', after)]:
    assert hashlib.sha256(blob).hexdigest() == report[name]

end = 20 + struct.unpack_from('<I', before, 12)[0]
doc = json.loads(before[20:end])
clip, = (a for a in doc['animations'] if a['name'] == 'Pose_Check')
channel, = (c for c in clip['channels'] if c['target']['path'] == 'rotation'
            and doc['nodes'][c['target']['node']]['name'] == 'Thigh.L')
acc = doc['accessors'][clip['samplers'][channel['sampler']]['output']]
view = doc['bufferViews'][acc['bufferView']]
start = end + 8 + view.get('byteOffset', 0) + acc.get('byteOffset', 0)
restored = bytearray(after)
for key in (*range(65, 69), *range(167, 172)):
    for slot in (0, 2):
        i = start + (3 * key + slot) * 16
        assert before[i:i+16] != after[i:i+16]
        restored[i:i+16] = before[i:i+16]
assert restored == before

rows = report['rows']
assert len(rows) == len({r['clock']['actualSeconds'] for r in rows}) == 250
assert all(r['base']['muzzle'] == r['trial']['muzzle'] for r in rows)
assert all(r['base']['positions'] == r['trial']['positions'] for r in rows if not r['inside'])
fresh = [r for r in rows if 'interval' in r]
assert {r['interval'] for r in fresh} == set(range(180)) and len(fresh) == 240
inside = [r for r in fresh if 64 <= r['interval'] <= 68 or 166 <= r['interval'] <= 171]
assert len(inside) == 55
for name, field in [('before', 'base'), ('after', 'trial')]:
    peak = max(r[field]['max'] for r in inside)
    rms = math.sqrt(math.fsum(r[field]['rms']**2 for r in inside) / len(inside))
    assert peak == report[name]['peak'] and math.isclose(rms, report[name]['rms'], rel_tol=1e-12)
    print(name, 'peak and RMS (mm)', peak*1000, rms*1000)
for metric in ('max', 'rms'):
    print(metric, 'increases', [r['rowId'] for r in rows if r['trial'][metric] > r['base'][metric]])

capture = here / 'captures'
meta = json.loads((capture / 'capture.json').read_text())
assert not meta['pageErrors'] and len(meta['frames']) == 2
assert meta['assetSha256'] == report['draft'] and meta['referenceSha256'] == report['source']
assert meta['sourceBpyReportSha256'] == hashlib.sha256((here / 'results.json').read_bytes()).hexdigest()
for frame, region in zip(meta['frames'], (range(64, 69), range(166, 172)), strict=True):
    peak = max((r for r in inside if r['interval'] in region), key=lambda r: r['base']['max'])
    assert frame['seconds'] == peak['clock']['actualSeconds'] and frame['clipName'] == 'Pose_Check'
    assert frame['sha256'] == hashlib.sha256((capture / frame['png']).read_bytes()).hexdigest()
