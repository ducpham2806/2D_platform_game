"""Validate Run IK substitutions and replay ST129's matching windows."""
import csv
import json
import math
from itertools import product
from pathlib import Path

HERE = Path(__file__).resolve().parent
EPS = 1e-6
SIZE = 6995
ROWS = tuple(product((64, 2048), ('endpoint', 'interior')))
CASES = ('post', 'pre', 'startAll', 'endAll', *(f'{side}{i}' for side in ('start', 'end') for i in range(4)))


def check(ok, *context):
    if not ok:
        raise ValueError(context)


def magnitude(x):
    return type(x) in (int, float) and 0 <= x and math.isfinite(x)


def reference():
    values = {key: {} for key in ROWS}
    with (HERE.parent / 'ST-22-129/worse.csv').open(newline='') as stream:
        for row in csv.DictReader(stream):
            n = int(row['n'])
            if n != int(row['w']):
                continue
            key = n, row['mode']
            i, delta = int(row['id']), float(row['increase'])
            check(key in values and 0 <= i < SIZE and i not in values[key],
                  'ST129 vertex', key, i)
            check(magnitude(delta) and delta > EPS, 'ST129 increase', key, i)
            values[key][i] = delta
    check(all(values.values()), 'missing ST129 rows')
    return values


def validate():
    pending = set(product((64, 2048), ('start', 'end'), range(4)))
    with (HERE / 'heights.csv').open(newline='') as stream:
        for r in csv.DictReader(stream):
            key = int(r['n']), r['side'], int(r['tap'])
            check(key in pending, 'height coverage', key)
            pending.remove(key)
            y, lift = float(r['minRightYmm']), float(r['liftMm'])
            check(math.isfinite(y) and magnitude(lift), 'height values', key)
            check((y >= 1) == (lift == 0), 'clearance activation', key)
    check(not pending, 'missing heights', pending)
    refs = reference()
    rows = json.loads((HERE / 'results.json').read_text())
    check(isinstance(rows, list) and len(rows) == len(ROWS), 'row count')
    for row in rows:
        key = n, mode = row['n'], row['mode']
        check(type(n) is int and key in refs, 'unexpected or repeated row', key)
        ref = refs.pop(key)
        residual = row['residual']
        check(magnitude(residual) and residual <= EPS, 'reconstruction', key, residual)
        cases = row['cases']
        check(isinstance(cases, dict) and set(cases) == set(CASES), 'case coverage', key)
        for name, case in cases.items():
            ids = case['ids']
            check(isinstance(ids, list) and all(type(i) is int and 0 <= i < SIZE for i in ids)
                  and ids == sorted(set(ids)), 'vertex IDs', key, name)
            peak, shift = case['maxIncrease'], case['peakShift']
            check(magnitude(peak) and magnitude(shift) and (peak > EPS) == bool(ids),
                  'case metrics', key, name)
        post = cases['post']
        check(post['ids'] == sorted(ref) and abs(post['maxIncrease'] - max(ref.values())) <= EPS,
              'ST129 replay', key)
        check(post['peakShift'] == 0, 'post shift', key)
        if key == (64, 'interior'):
            check(cases['end3'] == post, 'end3 must have no IK contribution')
        unused = 0 if mode == 'interior' else 3
        for side in ('start', 'end'):
            check(cases[f'{side}{unused}'] == post, 'unused sample', key, side, unused)
    return rows


if __name__ == '__main__':
    print('n mode residual_mm/s post_count post_peak_mm/s | case=count/changed_ids/peak_shift_mm/s')
    for row in validate():
        cases = row['cases']
        post = cases['post']
        baseline = set(post['ids'])
        summary = []
        for name in CASES[1:]:
            case = cases[name]
            changed = len(baseline.symmetric_difference(case['ids']))
            summary.append(f"{name}={len(case['ids'])}/{changed}/{case['peakShift']:.6g}")
        print(row['n'], row['mode'], f"{row['residual']:.3g}", len(baseline),
              f"{post['maxIncrease']:.9f}", '|', *summary)
