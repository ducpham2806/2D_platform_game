"""Build a fixed in-memory Pose_Check derivative. Write only after two matching measurements."""
import hashlib
import json
import struct
import sys
from pathlib import Path

here = Path(__file__).resolve().parent
assets = here.parents[2] / '05-Assets/prototype-3d/review/kai-unit-k'
source = assets / 'land-arm-study/Unit-K-Land-Arm-draft.glb'
destination = assets / 'pose-thigh-study/Unit-K-Pose-Thigh-draft.glb'


def sha(data):
    return hashlib.sha256(data).hexdigest()


def build():
    data = bytearray(source.read_bytes())
    assert sha(data) == '7302d1b3fce8cbb60ccefdfa6ca12c105d2e59e390e9ca5b8817f6a15de5307f'
    frozen = (here.parent / 'ST-22-102/results.json').read_bytes()
    assert sha(frozen) == 'ddc307574131be01c91bc31bd4b7554c00af6de67cec6d65fc0dacb2e4e14e35'
    values = json.loads(frozen)['trialValues']
    end = 20 + struct.unpack_from('<I', data, 12)[0]
    doc = json.loads(data[20:end])
    clip, = [a for a in doc['animations'] if a['name'] == 'Pose_Check']
    channel, = [c for c in clip['channels'] if c['target']['path'] == 'rotation'
                and doc['nodes'][c['target']['node']]['name'] == 'Thigh.L']
    sampler = clip['samplers'][channel['sampler']]
    assert sampler['interpolation'] == 'CUBICSPLINE'
    assert sum(s['output'] == sampler['output'] for a in doc['animations'] for s in a['samplers']) == 1
    acc = doc['accessors'][sampler['output']]
    view = doc['bufferViews'][acc['bufferView']]
    assert acc['type'] == 'VEC4' and acc['componentType'] == 5126 and acc['count'] == 543
    assert not {'min', 'max', 'sparse'}.intersection(acc) and view.get('byteStride', 16) == 16
    start = end + 8 + view.get('byteOffset', 0) + acc.get('byteOffset', 0)
    assert len(values) == 2172
    for i, value in enumerate(values):
        if i//12 in (*range(65, 69), *range(167, 172)) and i%12 not in range(4, 8):
            struct.pack_into('<f', data, start+i*4, value)
    assert list(struct.unpack_from('<2172f', data, start)) == values
    return data


if __name__ == '__main__':
    payload = build()
    if len(sys.argv) == 1:
        sys.stdout.buffer.write(payload)
    elif sys.argv[1:] == ['--verify']:
        assert destination.read_bytes() == payload
        print(sha(payload))
    else:
        assert sys.argv[1] == '--save' and len(sys.argv) == 4
        first, second = (Path(p).read_bytes() for p in sys.argv[2:])
        assert first == second
        report = json.loads(first)
        assert report['draft'] == sha(payload) and report['eligible'] is True
        destination.parent.mkdir(exist_ok=True)
        with destination.open('xb') as f:
            f.write(payload)
        assert destination.read_bytes() == payload
        print(sha(payload))
