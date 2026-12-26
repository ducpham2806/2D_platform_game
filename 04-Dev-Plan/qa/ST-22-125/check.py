"""Check the ST124 relative25 regression sets and compare jump directions."""
import csv
import json
import math
from collections import Counter
from pathlib import Path
from statistics import median

HERE = Path(__file__).resolve().parent
MODES = ('endpoint', 'interior')
EPS = 1e-6


def dot(a, b):
    return math.fsum(x * y for x, y in zip(a, b))


def angle(a, b):
    # atan2 preserves small angles when nearly parallel vectors have cosine ~1.
    cross = [a[i-1] * b[i] - a[i] * b[i-1] for i in range(3)]
    return math.degrees(math.atan2(math.hypot(*cross), dot(a, b)))


def load(reference):
    data = {mode: {} for mode in MODES}
    with (HERE / 'vertices.csv').open(newline='', encoding='utf-8') as stream:
        rows = csv.reader(stream, strict=True)
        if next(rows, None) != 'mode,id,bone,ox,oy,oz,tx,ty,tz'.split(','):
            raise ValueError('Unexpected vertices.csv header')
        for mode, key, bone, *components in rows:
            index = int(key)
            if (mode not in data or key != str(index) or not 0 <= index < 6995
                    or index in data[mode] or len(components) != 6
                    or bone not in reference[mode]['relative25']['groups']):
                raise ValueError(f'Invalid or duplicate vertex at line {rows.line_num}')
            old = tuple(map(float, components[:3]))
            trial = tuple(map(float, components[3:]))
            increase = math.hypot(*trial) - math.hypot(*old)
            if not math.isfinite(increase) or increase <= EPS:
                raise ValueError(f'Invalid increase at line {rows.line_num}')
            delta = tuple(t - o for t, o in zip(trial, old))
            data[mode][index] = (bone, old, delta, increase)

    for mode, vertices in data.items():
        expected = reference[mode]['relative25']
        groups = Counter(row[0] for row in vertices.values())
        peak = max(row[3] for row in vertices.values())
        if (len(vertices) != expected['worse'] or groups != expected['groups']
                or abs(peak - expected['maxIncrease']) > EPS):
            raise ValueError(f'ST124 mismatch {mode}: {len(vertices)}, {groups}, {peak}')
    return data


def report(data):
    endpoint, interior = (data[m] for m in MODES)
    common = endpoint.keys() & interior.keys()
    angles = []
    positive_both = 0
    for index in common:
        if endpoint[index][0] != interior[index][0]:
            raise ValueError(f'Inconsistent dominant bone for vertex {index}')
        if all(dot(mode[index][1], mode[index][2]) > 0 for mode in (endpoint, interior)):
            positive_both += 1
        a, b = endpoint[index][2], interior[index][2]
        if any(a) and any(b):
            angles.append(angle(a, b))

    for mode, vertices in data.items():
        signs = Counter()
        groups = Counter()
        peak = 0
        for bone, old, delta, increase in vertices.values():
            groups[bone] += 1
            peak = max(peak, increase)
            if not any(old) or not any(delta):
                sign = 'undefined'
            else:
                product = dot(old, delta)
                sign = '+' if product > 0 else '-' if product < 0 else '0'
            signs[bone, sign] += 1
        print(f'{mode} worse={len(vertices)} maxIncrease={peak:.9f} mm/s')
        for bone in sorted(groups):
            counts = [signs[bone, s] for s in ('+', '-', '0', 'undefined')]
            print(f'  {bone} n={groups[bone]} J_old dot D (+/-/0/undefined)', *counts)
        only = sorted(vertices.keys() - common)
        print(f'  {mode} only={len(only)} ids={only}')

    print(f'intersection={len(common)} groups={dict(Counter(endpoint[i][0] for i in common))}')
    print(f'positive in both={positive_both}')
    print(f'D angle defined={len(angles)} undefined={len(common) - len(angles)}')
    if angles:
        print(f'D angle (deg) median={median(angles):.9g} max={max(angles):.9g}')


if __name__ == '__main__':
    results = json.loads((HERE.parent / 'ST-22-124/results.json').read_text())
    reference, = (row for row in results['rows'] if row['n'] == 2048)
    report(load(reference))
