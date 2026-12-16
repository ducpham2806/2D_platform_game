"""Check the fine sweep against ST125/126 and rank eligible offsets."""
import csv
import json
import math
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
PREV = HERE.parent / 'ST-22-126'
MODES = ('endpoint', 'interior')
OFFSETS = (0, *range(10, 26))
COVERAGE = {(n, m) for n in (64, 128, 256, 512, 1024, 2048) for m in MODES}
METRICS = ('body', 'right', 'ankle', 'maxIncrease')
EPS = 1e-6
SIZE = 6995


def check(ok, *context):
    if not ok:
        raise ValueError(context)


def number(x):
    return type(x) in (float, int) and math.isfinite(x)


def velocity(row, key, control=None):
    count, peak = row['worse'], row['maxIncrease']
    check(type(count) is int and 0 <= count <= SIZE, key, 'worse')
    check(number(peak) and peak >= 0 and (peak > EPS) == (count > 0), key, 'peak')
    if control is not None:
        check(count == control['worse'] and abs(peak - control['maxIncrease']) <= EPS,
              key, 'velocity replay')


def validate():
    baseline = {m: {} for m in MODES}
    with (HERE.parent / 'ST-22-125/vertices.csv').open(newline='') as f:
        for row in csv.DictReader(f):
            vertices = baseline[row['mode']]
            i = int(row['id'])
            check(0 <= i < SIZE and i not in vertices, 'ST125', i)
            vertices[i] = row['bone']
    original = baseline['endpoint']
    check(len(original) == 164 and original == baseline['interior'], 'ST125 sets')
    capacity = Counter(original.values())
    controls = {r['k']: r for r in json.loads((PREV / 'results.json').read_text())}
    cycles = {(r['k'], r['n'], r['mode']): r
              for r in json.loads((PREV / 'cycle.json').read_text())['rows']}
    trials, ids, bones = {}, {}, {}
    data = json.loads((HERE / 'results.json').read_text())
    check(isinstance(data, list) and len(data) == len(OFFSETS), 'trial count')
    for trial in data:
        check(set(trial) == {'k', 'thigh', 'shin', 'rows', *MODES}, 'trial fields')
        k = trial['k']
        check(type(k) is int and k in OFFSETS and k not in trials, 'offset', k)
        trials[k] = trial
        for key, sign in (('thigh', 1), ('shin', -1)):
            check(number(trial[key]) and abs(trial[key] - (2500 + sign*k)/10000) < 1e-12,
                  k, key)
        for m in MODES:
            d = trial[m]
            check(set(d) == {*METRICS, 'worse', 'newWorse', 'positive', 'groups',
                             'newVertices'}, k, m, 'fields')
            velocity(d, (k, m))
            check(all(number(d[x]) and d[x] >= 0 for x in METRICS), k, m, 'metrics')
            check(type(d['positive']) is int and 0 <= d['positive'] <= 153, k, m, 'positive')
            if k in (0, 10, 25):
                ref = controls[k][m]
                for x in ref:
                    check(abs(d[x] - ref[x]) <= EPS if x in METRICS else d[x] == ref[x],
                          k, m, 'ST126', x)
            groups = d['groups']
            check(isinstance(groups, dict) and all(
                b.strip() and type(n) is int and n > 0 for b, n in groups.items()
            ) and sum(groups.values()) == d['worse'], k, m, 'groups')
            new = d['newVertices']
            check(isinstance(new, list) and type(d['newWorse']) is int
                  and len(new) == d['newWorse'], k, m, 'new count')
            seen = ids[k, m] = set()
            remaining = Counter(groups)
            for v in new:
                check(set(v) == {'id', 'bone', 'increase'}, k, m, 'vertex fields')
                i, b, delta = v['id'], v['bone'], v['increase']
                check(type(i) is int and 0 <= i < SIZE and i not in original and i not in seen,
                      k, m, 'new id', i)
                seen.add(i)
                check(b in groups and bones.setdefault(i, b) == b, k, m, 'bone', i)
                check(number(delta) and EPS < delta <= d['maxIncrease'], k, m, 'increase', i)
                remaining[b] -= 1
            check(all(0 <= n <= capacity[b] for b, n in remaining.items()), k, m, 'ST125 groups')

        rows = trial['rows']
        check(isinstance(rows, list) and len(rows) == len(COVERAGE), k, 'cycle size')
        missing = COVERAGE.copy()
        for row in rows:
            check(set(row) == {'n', 'mode', 'worse', 'maxIncrease'}, k, 'cycle fields')
            n, m = row['n'], row['mode']
            check(type(n) is int and (n, m) in missing, k, n, m, 'coverage')
            missing.remove((n, m))
            key = k, n, m
            velocity(row, key, cycles[key] if k in (10, 25) else None)
            if n == 2048:
                velocity(row, key, trial[m])
    return trials, ids, bones


if __name__ == '__main__':
    trials, ids, bones = validate()
    common = ids[25, 'endpoint'] & ids[25, 'interior']
    check(len(common) == 7, 'k=25 overlap')
    clusters = json.loads((HERE / 'sources.json').read_text())
    mapped = [(v['id'], group['dominant']) for group in clusters for v in group['vertices']]
    check(len(clusters) == 2 and sorted(mapped) == sorted((i, bones[i]) for i in common),
          'source vertex and bone mapping')
    print('k=25 overlap:', len(common), sorted(common))
    print('id bone first_k_endpoint first_k_interior (- means absent)')
    for i in sorted(ids[25, 'endpoint'] | ids[25, 'interior']):
        print(i, bones[i], *(next((k for k in OFFSETS if i in ids[k, m]), '-') for m in MODES))

    def score(k):
        return max(r['maxIncrease'] for r in trials[k]['rows']), k

    shortlist = sorted((k for k in OFFSETS if k and all(
        not ids[k, m] and trials[k][m]['worse'] < trials[10][m]['worse']
        and trials[k][m]['maxIncrease'] < trials[10][m]['maxIncrease']
        for m in MODES)), key=score)
    print('Shortlist (k, worst peak across 12 checks in mm/s):',
          [(k, score(k)[0]) for k in shortlist])
    print('Selected k:', shortlist[0] if shortlist else 'none')
