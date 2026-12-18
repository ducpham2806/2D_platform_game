"""Check Run window trials against ST128 and compare affected vertex sets."""
import csv
import json
import math
from collections import Counter
from itertools import product
from pathlib import Path

HERE = Path(__file__).resolve().parent
STEPS = (64, 2048)
MODES = ('endpoint', 'interior')
EPS = 1e-6
SIZE = 6995


def check(ok, *context):
    if not ok:
        raise ValueError(context)


def validate():
    bones = {}
    with (HERE.parent / 'ST-22-125/vertices.csv').open(newline='') as stream:
        for row in csv.DictReader(stream):
            i, bone = int(row['id']), row['bone']
            check(bones.setdefault(i, bone) == bone, 'ST125 dominant', i)
    check(len(bones) == 164, 'ST125 vertex count')
    original = set(bones)

    cases = {key: {} for key in product(STEPS, STEPS, MODES)}
    with (HERE / 'worse.csv').open(newline='') as stream:
        reader = csv.reader(stream)
        check(next(reader, None) == ['n', 'w', 'mode', 'id', 'bone', 'increase'], 'header')
        for n, w, mode, vertex, bone, increase in reader:
            key = int(n), int(w), mode
            check(key in cases, 'case', key)
            i, delta = int(vertex), float(increase)
            check(0 <= i < SIZE and i not in cases[key], 'vertex', key, i)
            check(bone and bone == bone.strip() and bones.setdefault(i, bone) == bone,
                  'dominant', key, i, bone)
            check(math.isfinite(delta) and delta > EPS, 'increase', key, i, delta)
            cases[key][i] = delta

    trials = json.loads((HERE.parent / 'ST-22-128/results.json').read_text())
    trial, = [t for t in trials if t['b'] == 21.5]
    for (n, w, mode), values in cases.items():
        check(0 < len(values) <= SIZE, 'vertex count', n, w, mode)
        if n != w:
            continue
        ref, = [r for r in trial['rows'] if r['n'] == n and r['mode'] == mode]
        check(len(values) == ref['worse'] and abs(max(values.values()) - ref['maxIncrease']) <= EPS,
              'ST128 replay', n, mode)
        if n == 2048:
            check(values.keys() - original == set(ref['newIds']), 'ST128 new IDs', mode)
            for vertex, delta in ref['tracked'].items():
                i = int(vertex)
                check((i in values) == (delta > EPS) and
                      (i not in values or abs(values[i] - delta) <= EPS), 'ST128 tracked', mode, i)
    return cases, bones


if __name__ == '__main__':
    cases, bones = validate()

    def groups(ids):
        counts = Counter(bones[i] for i in ids)
        return ' '.join([str(len(ids)), *(f'{b}={c}' for b, c in sorted(counts.items()))])

    print('n w mode peak_mm/s worse by_bone')
    for key, values in cases.items():
        print(*key, f'{max(values.values()):.9f}', groups(values))

    print('mode w_at_64 w_at_2048 | both | only_64 | only_2048')
    for mode in MODES:
        for left, right in ((64, 2048), (64, 64), (2048, 2048)):
            a = cases[64, left, mode].keys()
            b = cases[2048, right, mode].keys()
            print(mode, left, right, '|', groups(a & b), '|', groups(a - b), '|', groups(b - a))

    for n, mode in product(STEPS, MODES):
        check(cases[n, 64, mode].keys() == cases[n, 2048, mode].keys(),
              'falloff changed membership', n, mode)

    pending = set(product(MODES, STEPS, STEPS))
    print('mode base delta count changed_membership')
    for line in (HERE / 'exchange.jsonl').read_text().splitlines():
        row = json.loads(line)
        key = mode, base, delta = row['mode'], row['base'], row['delta']
        check(key in pending, 'unexpected exchange', key)
        pending.remove(key)
        ids = row['worse']
        check(all(type(i) is int and 0 <= i < SIZE for i in ids)
              and ids == sorted(set(ids)), 'exchange ids', key)
        changed = cases[base, base, mode].keys() ^ set(ids)
        if base == delta:
            check(not changed, 'natural reconstruction', key)
        print(*key, len(ids), len(changed))
    check(not pending, 'missing exchanges', pending)
