"""Run with python measure.py. Only temporary files are written. JSON goes to stdout."""
import hashlib
import json
import math
import os
import subprocess
import tempfile
from pathlib import Path

here = Path(__file__).resolve().parent
repo = here.parents[2]
prior = here.parent / 'ST-22-91'
assets = repo / '05-Assets/prototype-3d/review/kai-unit-k/full-animation-bundle-study'


def read(path):
    return json.loads(path.read_text())


def measure(tmp):
    env = dict(os.environ, BLENDER_USER_CONFIG=str(tmp / 'config'), XDG_CACHE_HOME=str(tmp),
               BLENDER_USER_EXTENSIONS=str(tmp / 'extensions'), PYTHONDONTWRITEBYTECODE='1')
    subprocess.run(['blender', '--background', '--factory-startup', '--disable-autoexec',
                    '--python-exit-code', '1', '--python', here / 'source.py', '--', repo, tmp],
                   cwd=tmp, env=env, check=True, stdout=os.sys.stderr, timeout=180)
    source = read(tmp / 'source.json')
    rows = source['rows']
    assert len(rows) == len({(r['clipName'], r['clock']['actualSeconds']) for r in rows}) == 25
    report = dict(blender=source['blender'], units='m', rows=rows, status='DRAFT', G1='OPEN')
    for role in ('raw', 'guarded'):
        scan = read(prior / f'bundle-preflight-{role}.json')
        asset = assets / Path(scan['input']).name
        assert hashlib.sha256(asset.read_bytes()).hexdigest() == scan['sha256']
        subprocess.run(['node', prior / 'worker/native.mjs', repo, asset, tmp / 'source.json',
                        tmp / 'topology.json', tmp / 'native.json', tmp], cwd=tmp, check=True,
                       stdout=os.sys.stderr, timeout=180)
        native = read(tmp / 'native.json')
        ids = native['vertexMap']
        assert len(ids) == 6995 and set(ids) == set(range(6832))
        assert native['assetSha256'] == scan['sha256'] and native['freshRigMixerActionCount'] == 25
        assert str(native['three']) == '170'
        report[role] = dict(sha256=scan['sha256'], three=native['three'], node=native['node'])
        for row, pose in zip(rows, native['rows'], strict=True):
            key = row['rowId']
            assert key == pose['rowId'] and row['clipName'] == pose['clipName']
            assert pose['clock']['actionTime'] == row['clock']['actualSeconds']
            b = read(tmp / f'{key}-B-points.json')
            n = read(tmp / f'{key}-N-points.json')
            errors = [math.dist(b[i], p) for i, p in zip(ids, n, strict=True)]
            peak = max(errors)
            row[role] = dict(maxVertex=peak, sourceId=ids[errors.index(peak)],
                             rms=math.sqrt(math.fsum(x*x for x in errors) / len(ids)),
                             muzzle=math.dist(row['muzzleOrigin'], pose['muzzleOrigin']))
    return report


if __name__ == '__main__':
    with tempfile.TemporaryDirectory() as folder:
        print(json.dumps(measure(Path(folder)), indent=2, allow_nan=False))
