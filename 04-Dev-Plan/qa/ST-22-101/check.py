"""Check the saved Land derivative against the Jump bytes and Blender reports."""
from pathlib import Path
import hashlib
import json
import math
import struct

here = Path(__file__).resolve().parent
assets = here.parents[2] / '05-Assets/prototype-3d/review/kai-unit-k'
before = (assets / 'jump-thigh-study/Unit-K-Jump-Thigh-draft.glb').read_bytes()
after = (assets / 'land-arm-study/Unit-K-Land-Arm-draft.glb').read_bytes()
report = json.loads((here / 'results.json').read_text())
for name, blob in [('source', before), ('draft', after)]:
    assert hashlib.sha256(blob).hexdigest() == report[name]

end = 20 + struct.unpack_from('<I', before, 12)[0]
doc = json.loads(before[20:end])
clip, = (a for a in doc['animations'] if a['name'] == 'Land')
channel, = (c for c in clip['channels'] if c['target']['path'] == 'rotation'
            and doc['nodes'][c['target']['node']]['name'] == 'Arm.L')
acc = doc['accessors'][clip['samplers'][channel['sampler']]['output']]
view = doc['bufferViews'][acc['bufferView']]
start = end + 8 + view.get('byteOffset', 0) + acc.get('byteOffset', 0)
restored = bytearray(after)
for key in range(31, 39):
    for slot in (0, 2):
        i = start + (3 * key + slot) * 16
        assert before[i:i+16] != after[i:i+16]
        restored[i:i+16] = before[i:i+16]
assert restored == before

rows = report['rows']
assert len(rows) == len({r['clock']['actualSeconds'] for r in rows}) == 177
assert all(r['base']['muzzle'] == r['trial']['muzzle'] for r in rows)
assert all(r['base']['positions'] == r['trial']['positions'] for r in rows if not r['inside'])
fresh = [r for r in rows if 'interval' in r]
assert {r['interval'] for r in fresh} == set(range(128)) and len(fresh) == 172
inside = [r for r in fresh if 30 <= r['interval'] <= 38]
assert len(inside) == 45
for name, field in [('before', 'base'), ('after', 'trial')]:
    peak = max(r[field]['max'] for r in inside)
    rms = math.sqrt(math.fsum(r[field]['rms']**2 for r in inside) / len(inside))
    assert peak == report[name]['peak'] and math.isclose(rms, report[name]['rms'], rel_tol=1e-12)
    print(name, 'peak and RMS (mm)', peak*1000, rms*1000)
for metric in ('max', 'rms'):
    print(metric, 'increases', [r['rowId'] for r in rows if r['trial'][metric] > r['base'][metric]])
