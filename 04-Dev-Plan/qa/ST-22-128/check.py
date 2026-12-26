"""Validate the amplitude sweep and shortlist candidates against ST127 k=11."""
import csv
import json
import math
from pathlib import Path

HERE = Path(__file__).resolve().parent
MODES = ('endpoint', 'interior')
CENTERS = tuple(i / 2 for i in range(40, 61))
COVERAGE = {(n, m) for n in (64, 128, 256, 512, 1024, 2048) for m in MODES}
TRACKED = {577, 578, 579, 3108, 3109, 3110, 3111}
SIZE = 6995
EPS = 1e-6


def check(ok, *context):
    if not ok:
        raise ValueError(context)


def number(x):
    return type(x) in (float, int) and math.isfinite(x)


def references():
    sets = {m: set() for m in MODES}
    with (HERE.parent / 'ST-22-125/vertices.csv').open(newline='') as stream:
        for row in csv.DictReader(stream):
            ids = sets[row['mode']]
            i = int(row['id'])
            check(0 <= i < SIZE and i not in ids, 'ST125 id', i)
            ids.add(i)
    original = sets['endpoint']
    check(len(original) == 164 and original == sets['interior'], 'ST125 sets')
    prev = {t['k']: t for t in json.loads((HERE.parent / 'ST-22-127/results.json').read_text())}
    for m in MODES:
        check({v['id'] for v in prev[25][m]['newVertices']} == TRACKED, 'ST127 ids', m)
    control = {(r['n'], r['mode']): r for r in prev[11]['rows']}
    check(control.keys() == COVERAGE, 'ST127 coverage')
    return original, control, prev[11]


def validate():
    original, control, reference = references()
    data = json.loads((HERE / 'results.json').read_text())
    check(isinstance(data, list) and len(data) == len(CENTERS), 'trial count')
    trials = {}
    for trial in data:
        check(set(trial) == {'b', 'thigh', 'shin', 'rows'}, 'trial fields')
        b = trial['b']
        check(number(b) and b in CENTERS and b not in trials, 'center', b)
        for field, sign in (('thigh', 1), ('shin', -1)):
            value = trial[field]
            check(number(value) and abs(value - (b + sign * .11) / 100) < 1e-12, b, field)
        rows = trial['rows']
        check(isinstance(rows, list) and len(rows) == len(COVERAGE), b, 'row count')
        indexed = trials[b] = {}
        for r in rows:
            n, m = key = r['n'], r['mode']
            check(type(n) is int and key in COVERAGE and key not in indexed, b, key, 'coverage')
            indexed[key] = r
            fields = {'n', 'mode', 'worse', 'maxIncrease'}
            if n == 2048:
                fields.update(('newIds', 'tracked'))
            check(set(r) == fields, b, key, 'fields')
            count, peak = r['worse'], r['maxIncrease']
            check(type(count) is int and 0 <= count <= SIZE, b, key, 'worse')
            check(number(peak) and peak >= 0 and (peak > EPS) == (count > 0), b, key, 'peak')
            if b == 25:
                check(count == control[key]['worse']
                      and abs(peak - control[key]['maxIncrease']) <= EPS, key, 'ST127 replay')
            if n != 2048:
                continue
            new = r['newIds']
            check(isinstance(new, list) and all(type(i) is int and 0 <= i < SIZE
                  and i not in original for i in new), b, key, 'new ids')
            ids = set(new)
            check(len(ids) == len(new) and 0 <= count - len(ids) <= len(original),
                  b, key, 'new count')
            tracked = r['tracked']
            check(isinstance(tracked, dict) and set(tracked) == set(map(str, TRACKED)),
                  b, key, 'tracked ids')
            for i in TRACKED:
                delta = tracked[str(i)]
                check(number(delta) and delta <= peak and (delta > EPS) == (i in ids),
                      b, key, 'signed increase', i)
            if b == 25:
                check(ids == {v['id'] for v in reference[m]['newVertices']},
                      key, 'ST127 new ids')
    return trials


if __name__ == '__main__':
    trials = validate()
    peaks = {b: max(r['maxIncrease'] for r in rows.values()) for b, rows in trials.items()}
    print('b% endpoint(worse new) interior(worse new) peak_mm/s')
    for b in CENTERS:
        pairs = [trials[b][2048, m] for m in MODES]
        print(b, *(f"{r['worse']} {len(r['newIds'])}" for r in pairs), peaks[b])
    shortlist = sorted((peaks[b], b) for b in CENTERS if peaks[b] < peaks[25] and all(
        not trials[b][2048, m]['newIds']
        and trials[b][2048, m]['worse'] < trials[25][2048, m]['worse'] for m in MODES))
    print('Shortlist (b%, peak mm/s):', [(b, peak) for peak, b in shortlist])

    check([b for _, b in shortlist] == [21.5], 'cycle selection')
    cycle = json.loads((HERE / 'cycle.json').read_text())
    for b in (25, 21.5):
        rows = [r for r in cycle['rows'] if r['b'] == b]
        check(len(rows) == len(COVERAGE) and {(r['n'], r['mode']) for r in rows} == COVERAGE,
              'cycle coverage', b)
        for r in rows:
            expected = trials[b][r['n'], r['mode']]
            check(r['worse'] == expected['worse'] and
                  abs(r['maxIncrease'] - expected['maxIncrease']) < EPS,
                  'cycle replay', b)
            check(r['added'] == 0, 'new regressions against 25%', b)
        print(b, 'blocked velocity checks:', sum(r['worse'] > 0 for r in rows), '/ 12')
