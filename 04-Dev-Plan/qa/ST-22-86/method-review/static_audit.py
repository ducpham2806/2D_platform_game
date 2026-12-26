"""ST86 method-only independent stdlib source/frozen-control audit. Never imports Bpy."""
from pathlib import Path
import hashlib
import json
import math
import struct

REPO = Path('/workspace/work/2D_platform_game')
HERE = Path(__file__).resolve().parent
QA = REPO / '04-Dev-Plan/qa/ST-22-85'
GLB = REPO / '05-Assets/prototype-3d/review/kai-unit-k/land-plant-study/Unit-K-Land-Plant-draft.glb'


def read(path):
    return json.loads(path.read_text())


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def bits64(number):
    return struct.pack('<d', number).hex()


def digest(value):
    return hashlib.sha256(json.dumps(value, sort_keys=True, separators=(',', ':'), allow_nan=False).encode()).hexdigest()


payload = GLB.read_bytes()
assert struct.unpack_from('<4sII', payload) == (b'glTF', 2, len(payload))
cursor, chunks = 12, {}
while cursor < len(payload):
    size, kind = struct.unpack_from('<II', payload, cursor)
    cursor += 8
    assert kind not in chunks and cursor + size <= len(payload)
    chunks[kind] = payload[cursor:cursor + size]
    cursor += size
gltf, binary = json.loads(chunks[0x4e4f534a]), chunks[0x004e4942]
assert cursor == len(payload)


def accessor(index):
    spec = gltf['accessors'][index]
    view = gltf['bufferViews'][spec['bufferView']]
    assert spec['componentType'] == 5126 and not spec.get('sparse') and not spec.get('normalized')
    assert view['buffer'] == 0
    width = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}[spec['type']]
    stride = view.get('byteStride', 4 * width)
    start = view.get('byteOffset', 0) + spec.get('byteOffset', 0)
    assert start + (spec['count'] - 1) * stride + width * 4 <= view.get('byteOffset', 0) + view['byteLength']
    return [struct.unpack_from('<' + 'f' * width, binary, start + i * stride) for i in range(spec['count'])]


ordinal, animation = next((i, a) for i, a in enumerate(gltf['animations']) if a['name'] == 'Shoot')
channels = []
for index, channel in enumerate(animation['channels']):
    sampler = animation['samplers'][channel['sampler']]
    times = [v[0] for v in accessor(sampler['input'])]
    values = accessor(sampler['output'])
    assert all(a < b for a, b in zip(times, times[1:]))
    assert all(math.isfinite(v) for row in values for v in row)
    channels.append({'ordinal': index, 'node': channel['target']['node'],
                     'name': gltf['nodes'][channel['target']['node']]['name'],
                     'path': channel['target']['path'],
                     'interpolation': sampler.get('interpolation', 'LINEAR'),
                     'times': times, 'values': values})
cubic = [c for c in channels if c['interpolation'] == 'CUBICSPLINE']
steps = [c for c in channels if c['interpolation'] == 'STEP']
assert len(channels) == 39 and len(steps) == 37 and len(cubic) == 2
assert [c['name'] for c in cubic] == ['Arm.R', 'Forearm.R']
assert all(c['path'] == 'rotation' for c in cubic)
keys = cubic[0]['times']
assert len(keys) == 8 and cubic[1]['times'] == keys
duration = max(c['times'][-1] for c in channels)
tangents = [c['values'][i * 3 + side] for c in cubic for i in range(8) for side in (0, 2)]
assert len(tangents) == 32 and all(all(v == 0 for v in t) for t in tangents)
for c in steps:
    assert c['times'] == [0, duration]
    assert struct.pack('<' + 'f' * len(c['values'][0]), *c['values'][0]) == struct.pack('<' + 'f' * len(c['values'][1]), *c['values'][1])

grid = read(QA / 'sampling-grid.json')
requested = {}


def add(seconds):
    requested.setdefault(bits64(seconds), seconds)


for numerator in [0, *range(1, 34, 2), 34]:
    add(numerator / 34 * duration)
for seconds in keys:
    add(seconds)
for left, right in zip(keys, keys[1:]):
    add((left + right) / 2)
for index in range(1, 7):
    epsilon = min(keys[index] - keys[index - 1], keys[index + 1] - keys[index]) / 1024
    add(keys[index] - epsilon)
    add(keys[index] + epsilon)
add(0.08823529879252116)
ordered = sorted(requested.values())
assert len(ordered) == 45 == len(grid['rows'])
assert [bits64(t) for t in ordered] == [r['requestedSecondsFloat64LEHex'] for r in grid['rows']]
assert sum(len(r['categoryAliases']) for r in grid['rows']) == 47

bpy, native, report = [read(QA / 'worker/results' / (name + '.json')) for name in ['bpy', 'native', 'report']]
assert len(bpy['rows']) == len(native['rows']) == len(report['rows']) == 45
assert len(bpy['handleRows']) == 64
diff = bpy['curveDiff']
assert diff['eligibleCurves'] == 8 and diff['changedTargetKeys'] == 64 and diff['unchangedOtherCurves'] == 122
assert diff['allKeyCoordinatesPackedFloat32Unchanged'] and diff['BEZIERRetained']
assert len(bpy['originalActionsPerActionDigests']) == 11
clock_groups = {}
side_rows = []
for sample, br, nr, rr in zip(grid['rows'], bpy['rows'], native['rows'], report['rows']):
    row_id = sample['rowId']
    assert row_id == br['rowId'] == nr['rowId'] == rr['rowId']
    b0, b1, b2 = br['states']
    clock = b0['clock']
    for state in br['states']:
        for field in ['requestedSeconds', 'requestedFrame', 'actualFrameCurrent', 'actualFrameSubframe', 'actualFrame', 'actualSeconds', 'fps', 'fpsBase']:
            assert state['clock'][field] == clock[field]
        assert state['clock']['requestedSeconds'] == sample['requestedSeconds']
    assert b0['coordinateF64Sha256'] == b2['coordinateF64Sha256']
    assert b0['muzzleOrigin'] == b2['muzzleOrigin']
    assert rr['coordinateDigests'] == {'N': nr['coordinateF64Sha256'], **{s['state']: s['coordinateF64Sha256'] for s in br['states']}}
    assert rr['bpyClocks'] == [s['clock'] for s in br['states']]
    assert rr['nativeClock'] == nr['clock']
    clock_groups.setdefault(bits64(clock['actualSeconds']), []).append(row_id)
    near = [a for a in sample['categoryAliases'] if a['category'] == 'internal_key_offset']
    for alias in near:
        sign = -1 if alias['side'] == 'minus' else 1
        index = alias['keyOrdinal']
        saved_key = struct.unpack('<f', struct.pack('<f', keys[index] * 24))[0]
        assert sign * (clock['actualSeconds'] - keys[index]) > 0
        assert sign * (clock['actualFrame'] - saved_key) > 0
        side_rows.append(row_id)
    endpoint = clock['actualSeconds'] > 0 and clock['actualSeconds'] >= duration
    nc = nr['clock']
    assert nc['seconds'] == nc['time'] == clock['actualSeconds']
    assert nc['actionTime'] == (duration if endpoint else clock['actualSeconds'])
    assert nc['paused'] == endpoint and nc['enabled'] and nc['clamp']
    assert nc['cachedEffectiveTimeScale'] == nc['effectiveTimeScale'] == nc['rawTimeScale'] == nc['weight'] == 1
    assert nc['oneSetTimeUpdate'] and nr['cleanup']['activeActions'] == 0
    rollback = rr['vertexMetrics'][3]
    assert rollback['validVertices'] == 6832
    assert all(rollback[k] == 0 for k in ['maxDistanceMeters', 'rmsMeters', 'sumSquaredDistances', 'maxAbsoluteComponentMeters'])
    assert rollback['witness']['exactTies'] == {'count': 6832, 'lowestGlobalOrdinal': 0, 'inclusiveGlobalOrdinalRanges': [[0, 6831]]}
assert len(clock_groups) == 44
assert [v for v in clock_groups.values() if len(v) > 1] == [['Shoot85::04', 'Shoot85::05']]
assert len(side_rows) == 12
for summary in report['summary']:
    assert summary['validLogicalRows'] == 45
    assert summary['validVertexPairs'] == summary['pooledVertexRmsDenominator'] == 307440
    assert summary['validMuzzlePairs'] == 45
    assert summary['maximumPerRowVertexRmsMeters'] >= summary['pooledVertexRmsMeters']
assert report['allRowsRollbackExact'] and report['freshST84ControlAllFourMetricsAndDigestsFixed3934MuzzleAlgebraExact']

result = {'schema': 'ST86_METHOD_STATIC_AUDIT_V1', 'status': 'PASS_STATIC_ONLY',
          'independentImplementation': 'Stdlib struct/json source decoder; no Worker or prior decoder imports; static metadata audit only.',
          'sourceGLBSha256': sha(GLB), 'sourceAnimationOrdinal': ordinal,
          'sourceDurationSeconds': duration, 'sourceChannels': len(channels),
          'constantSTEPChannels': len(steps), 'cubicBoneNames': [c['name'] for c in cubic],
          'sharedSourceKeySeconds': keys, 'zero4DTangentTuples': len(tangents),
          'zeroTangentTuplePackedFloat32Values': sorted(set(struct.pack('<4f', *t).hex() for t in tangents)),
          'samplingGridSha256': sha(QA / 'sampling-grid.json'),
          'requestedGridOwnF64ReconstructionExact': True, 'aliases': 47, 'logicalRows': 45,
          'frozen85AllRowsClockDigestMuzzleMetadataInternalControlsExact': True,
          'frozen85NearKeyRowsStrictBothSides': side_rows,
          'frozen85ActualClockGroups': len(clock_groups),
          'frozen85CollisionLogicalRows': [v for v in clock_groups.values() if len(v) > 1],
          'frozen85All45RollbackExact': True, 'frozen85LogicalPairsPerEffect': 307440,
          'frozen85OriginalActionDigests': bpy['originalActionsPerActionDigests'],
          'frozen85HandleRowsDigest': digest(bpy['handleRows']),
          'frozen85CurveDiffDigest': digest(bpy['curveDiff']),
          'frozen85SummaryDigest': digest(report['summary']),
          'limits': 'No Bpy import, assignment, copy, posed evaluation, save/export or fresh backend measurement; frozen report observations are not reruns or runtime/artifact approval.'}
(HERE / 'static-audit.json').write_text(json.dumps(result, indent=2, allow_nan=False) + '\n')
print(json.dumps({k: v for k, v in result.items() if k not in ['frozen85OriginalActionDigests', 'sharedSourceKeySeconds', 'frozen85NearKeyRowsStrictBothSides']}))
