"""Validate the 2048-step sweep and shortlist offsets for full-cycle tests."""
import json
import math
from pathlib import Path

HERE = Path(__file__).resolve().parent
OFFSETS = (-100, -50, -25, -10, 0, 10, 25, 50, 100)
MODES = ('endpoint', 'interior')
METRICS = ('maxIncrease', 'body', 'right', 'ankle')
VERTICES, ORIGINAL, POSITIVE = 6995, 164, 153
EPS = 1e-6


def check(ok, *context):
    if not ok:
        raise ValueError(context)


def number(x):
    return type(x) in (float, int) and math.isfinite(x)


def validate(rows, ref):
    check(isinstance(rows, list) and len(rows) == len(OFFSETS), 'sweep size')
    trials = {}
    for row in rows:
        check(isinstance(row, dict) and set(row) == {'k', 'thigh', 'shin', *MODES},
              'trial fields')
        k = row['k']
        check(type(k) is int and k in OFFSETS and k not in trials, 'offset', k)
        trials[k] = row
        for key, sign in (('thigh', 1), ('shin', -1)):
            expected = .25 + sign * k / 10000
            check(number(row[key]) and abs(row[key] - expected) < 1e-12, k, key)
        for mode in MODES:
            data = row[mode]
            control = ref[mode]['relative25']
            check(isinstance(data, dict) and set(data) == {
                *METRICS, 'worse', 'groups', 'newWorse', 'positive'
            }, k, mode, 'fields')
            for key in METRICS:
                value = data[key]
                check(number(value) and value >= 0, k, mode, key)
                if not k:
                    check(abs(value - control[key]) < EPS, mode, 'ST124', key)
            worse, new, positive = data['worse'], data['newWorse'], data['positive']
            check(type(worse) is int and 0 <= worse <= VERTICES, k, mode, 'worse')
            check((worse > 0) == (data['maxIncrease'] > EPS), k, mode, 'threshold')
            check(type(positive) is int and 0 <= positive <= POSITIVE, k, mode, 'positive')
            groups = data['groups']
            check(isinstance(groups, dict) and all(
                bone.strip() and type(n) is int and n > 0 for bone, n in groups.items()
            ) and sum(groups.values()) == worse, k, mode, 'groups')
            # Shared vertices must retain their dominant bone.
            overlap = sum(min(n, control['groups'].get(bone, 0))
                          for bone, n in groups.items())
            check(type(new) is int and worse - overlap <= new <= min(worse, VERTICES - ORIGINAL),
                  k, mode, 'newWorse')
            if not k:
                check(worse == control['worse'] == ORIGINAL and groups == control['groups']
                      and new == 0 and positive == POSITIVE, mode, 'control counts')
    return trials


if __name__ == '__main__':
    previous = json.loads((HERE.parent / 'ST-22-124/results.json').read_text())
    ref, = [row for row in previous['rows'] if row['n'] == 2048]
    trials = validate(json.loads((HERE / 'results.json').read_text()), ref)
    baseline = trials[0]
    shortlist = []
    print('    k | endpoint: worse peak(mm/s) new pos | interior: worse peak(mm/s) new pos')
    for k in OFFSETS:
        row = trials[k]
        if all(row[m]['worse'] < baseline[m]['worse'] and
               row[m]['maxIncrease'] <= baseline[m]['maxIncrease'] for m in MODES):
            shortlist.append(k)
        print(f'{k:5}', *('{worse:15d} {maxIncrease:10.6f} {newWorse:3d} {positive:3d}'
                          .format(**row[m]) for m in MODES), sep=' | ')
    print('Full-cycle shortlist (k):', shortlist)

    cycle = json.loads((HERE / 'cycle.json').read_text())
    geometry = cycle['geometry']
    check(geometry['old'] == previous['original'], 'cycle control')
    for name, limit in dict(target=.001, length=.001, height=.001, angle=1e-5).items():
        check(0 <= cycle['bounds'][name] <= limit, 'pooled geometry bound', name)
    for k in shortlist:
        g = geometry[str(k)]
        check(g['contacts'] == previous['original']['contacts'] and g['minYmm'] >= 0
              and 0 <= g['peakXZmm'] < math.inf, k, 'geometry')
        rows = [r for r in cycle['rows'] if r['k'] == k]
        check(len(rows) == 12 and {(r['n'], r['mode']) for r in rows} ==
              {(r['n'], m) for r in previous['rows'] for m in MODES}, k, 'coverage')
        for r in rows:
            check(0 <= r['worse'] <= VERTICES and
                  (r['maxIncrease'] > EPS) == (r['worse'] > 0), k, 'velocity')
            if r['n'] == 2048:
                ref_mode = trials[k][r['mode']]
                check(r['worse'] == ref_mode['worse'] and
                      abs(r['maxIncrease'] - ref_mode['maxIncrease']) < EPS, k, 'replay')
        print(k, 'velocity checks blocked:', sum(r['worse'] > 0 for r in rows), '/ 12')
