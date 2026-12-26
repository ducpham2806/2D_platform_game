"""Check ST115 controls and bound the maximum predicted increase per unit step."""
import json
import sys
from pathlib import Path

import numpy as np

from certificate import find_witness


def verify(g):
    # Row i of inv(A) evaluates barycentric coordinate i at [x, y, z, 1].
    a = np.vstack((g.T, np.ones(4)))
    inv = np.linalg.inv(a)
    weights = inv[:, 3]
    assert np.all(weights > 0)
    assert np.max(np.abs(a @ inv - np.eye(4))) < 1e-9
    radius = np.min(weights / np.linalg.norm(inv[:, :3], axis=1))
    assert np.isfinite(radius) and radius > 0
    return dict(weights=weights.tolist(), radius=float(radius))


def analyze(raw, ref):
    assert raw['source'] == ref['source']
    assert raw['steps'] == [0.01, 0.005] and len(raw['bones']) == 6995
    assert max(raw['maxErrorMm'], *raw['peakLengthChangeMm']) <= 0.001
    results = []
    for row, (prev, mode) in zip(raw['rows'], ((p, m) for p in ref['rows']
                                for m in ('endpoint', 'interior')), strict=True):
        assert row['n'] == prev['n'] and row['mode'] == mode
        samples = row['samples']
        jumps = {k: np.asarray(v['jumps']) for k, v in samples.items()}
        assert all(a.shape == (6995,) and np.isfinite(a).all() for a in jumps.values())
        for key in ('old', 'XZ'):
            for metric in ('body', 'ankle', 'right'):
                assert abs(samples[key][metric] - prev[mode][key][metric]) < 1e-6
        diff = jumps['XZ'] - jumps['old']
        assert (diff > 1e-6).sum() == prev[mode]['XZ']['worse']
        assert abs(diff.max() - prev[mode]['XZ']['maxIncrease']) < 1e-6
        increases = {}
        gradients = []
        for h in raw['steps']:
            columns = []
            for axis in range(3):
                pair = []
                for sign in (-1, 1):
                    label = f'{h}/{axis}/{sign}'
                    pair.append(jumps[label])
                    increases[label] = float((jumps[label] - jumps['old']).max())
                columns.append((pair[1] - pair[0]) / (2*h))
            gradients.append(np.stack(columns, axis=1))
        g = np.stack(gradients)
        # A zero offset can still force an IK solve when the leg is airborne.
        # Do not infer an ST112 derivative across that branch discontinuity.
        zero_error = float(np.max(np.abs(jumps['zero'] - jumps['old'])))
        ids = find_witness(g) if zero_error == 0 else None
        item = dict(n=row['n'], mode=mode, zeroError=zero_error, maxIncrease=increases, witness=None)
        if ids is not None:
            assert len(set(ids)) == 4 and min(ids) >= 0 and max(ids) < 6995
            assert np.min(jumps['old'][ids]) > 1e-6
            subset = g[:, ids]
            item['witness'] = dict(ids=ids, bones=[raw['bones'][i] for i in ids],
                                   gradients=subset.tolist(), checks=[verify(x) for x in subset],
                                   maxStepDifference=float(np.linalg.norm(subset[0]-subset[1], axis=1).max()))
        results.append(item)
    assert len(results) == 12
    return {**{k: raw[k] for k in ('source','scale','steps','maxErrorMm','peakLengthChangeMm')},
            'rows': results}


if __name__ == '__main__':
    baseline = Path(__file__).resolve().parent.parent / 'ST-22-115/results.json'
    print(json.dumps(analyze(json.load(sys.stdin), json.loads(baseline.read_text())),
                     indent=2, allow_nan=False))
