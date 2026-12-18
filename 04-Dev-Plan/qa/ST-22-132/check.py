"""Replay ST128 controls and gate the C2 trial against ST112."""
import argparse
import json
import math
from pathlib import Path

HERE = Path(__file__).resolve().parent
EPS = 1e-6
VERTICES = 6995
KEYS = ('control', 'base', 'trial', 'relative')
COVERAGE = {(n, mode) for n in (64, 128, 256, 512, 1024, 2048)
            for mode in ('endpoint', 'interior')}
LIMITS = {'target': .001, 'length': .001, 'height': .001, 'angle': 1e-5}


def check(condition, *context):
    if not condition:
        raise ValueError(context)


def nonnegative(value):
    return type(value) in (int, float) and math.isfinite(value) and value >= 0


def validate():
    ref = json.loads((HERE.parent / 'ST-22-128/cycle.json').read_text())
    data = json.loads((HERE / 'results.json').read_text())
    check(set(data) == {'geometry', 'bounds', 'rows'}, 'result fields')
    geometry = data['geometry']
    check(set(geometry) == {'old', 'control', 'base', 'trial'}, 'geometry keys')
    for key, stats in geometry.items():
        fields = {'minYmm', 'contacts'}
        if key != 'old':
            fields.add('peakXZmm')
            check(nonnegative(stats['peakXZmm']), key, 'contact displacement')
        check(set(stats) == fields and nonnegative(stats['minYmm']), key, 'geometry')
        contacts = stats['contacts']
        check(contacts == ref['geometry']['old']['contacts'] and
              all(type(i) is int and 0 <= i <= 4608
                  for foot in contacts for window in foot for i in window),
              key, '1 mm contacts')
    check(geometry['old'] == ref['geometry']['old'], 'ST112 replay')
    check(geometry['control'] == ref['geometry']['2150'], 'ST128 replay')

    bounds = data['bounds']
    check(bounds.keys() == LIMITS.keys(), 'bound fields')
    for field, limit in LIMITS.items():
        check(nonnegative(bounds[field]) and bounds[field] <= limit, field, bounds[field])

    control = {(r['n'], r['mode']): r for r in ref['rows'] if r['b'] == 21.5}
    check(control.keys() == COVERAGE, 'ST128 coverage')
    rows = data['rows']
    check(isinstance(rows, list) and len(rows) == len(KEYS) * len(COVERAGE), 'row count')
    indexed = {key: {} for key in KEYS}
    for row in rows:
        check(set(row) == {'n', 'mode', 'key', 'worse', 'maxIncrease'}, 'row fields')
        key = row['key']
        pair = row['n'], row['mode']
        check(type(row['n']) is int and pair in COVERAGE and key in indexed
              and pair not in indexed[key], key, pair, 'coverage')
        indexed[key][pair] = row
        count, peak = row['worse'], row['maxIncrease']
        check(type(count) is int and 0 <= count <= VERTICES, key, pair, 'worse')
        check(nonnegative(peak) and (peak > EPS) == (count > 0), key, pair, 'peak')
        if key == 'control':
            expected = control[pair]
            check(count == expected['worse'] and abs(peak - expected['maxIncrease']) <= EPS,
                  pair, 'ST128 velocity replay')
    # Only the 64-step probes reach the splice (ST130).
    for pair in COVERAGE:
        if pair[0] == 64:
            continue
        check(indexed['base'][pair]['maxIncrease'] == 0, pair, 'clearance only')
        for key in ('trial', 'relative'):
            for field in ('worse', 'maxIncrease'):
                check(indexed[key][pair][field] == indexed['control'][pair][field],
                      pair, key, field, 'outside splice')
    return indexed


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--require-eligible', action='store_true',
                        help='fail if any trial vertex regresses against ST112')
    args = parser.parse_args()
    indexed = validate()
    blocked = {}
    for key, by_pair in indexed.items():
        blocked[key] = sum(r['worse'] > 0 for r in by_pair.values())
        peak = max(r['maxIncrease'] for r in by_pair.values())
        baseline = 'base' if key == 'relative' else 'ST112'
        print(f'{key} vs {baseline}: {blocked[key]}/{len(COVERAGE)} blocked, peak {peak:.9g} mm/s')
    eligible = blocked['trial'] == 0
    print('Trial eligible:', 'yes' if eligible else 'no')
    if args.require_eligible and not eligible:
        raise SystemExit(1)
