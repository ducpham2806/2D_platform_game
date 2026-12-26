"""Validate ST114 controls and rank ST115 knee rotation rates."""
import argparse
import json
import math
from pathlib import Path

HERE = Path(__file__).resolve().parent
TRIALS = ('XZ', '0.125', '-0.125', '0.25', '-0.25', '0.5', '-0.5', '1', '-1')
MODES = ('endpoint', 'interior')
EPS = 1e-6
VERTICES = 6995


def number(value):
    return type(value) in (int, float) and math.isfinite(value)


def check(condition, *context):
    if not condition:
        raise ValueError(context)


ref = json.loads((HERE.parent / 'ST-22-114/results.json').read_text())
run = json.loads((HERE / 'results.json').read_text())
for field in ('source', 'original', 'velocities'):
    check(run[field] == ref[field], 'ST114 mismatch', field)
lengths = run['peakLengthChangeMm']
check(len(lengths) == len(ref['peakLengthChangeMm']), 'length count')
for error in [run['maxErrorMm'], *lengths]:
    check(number(error) and 0 <= error <= .001, 'IK tolerance (mm)', error)

check(set(run['variants']) == set(TRIALS), 'variant names')
check(run['variants']['XZ'] == ref['variants']['XZ'], 'ST114 XZ geometry')
blocks = {name: [] for name in TRIALS}
for name, variant in run['variants'].items():
    floor, shift = variant['minYmm'], variant['peakXZmm']
    check(number(floor) and number(shift) and shift >= 0, name, 'floor or XZ shift')
    if floor < 0:
        blocks[name].append(f'minY={floor:g} mm')
    if variant['contacts'] != ref['original']['contacts']:
        blocks[name].append('contact windows changed')

rankable = [name for name in TRIALS if not blocks[name]]
measurements = {name: [] for name in TRIALS}
check(len(run['rows']) == len(ref['rows']) == 6, 'resolution count')
for row, previous in zip(run['rows'], ref['rows']):
    n = row['n']
    check(n == previous['n'], 'resolution', n)
    for mode in MODES:
        data = row[mode]
        check(set(data) == {'old', *TRIALS}, n, mode, 'trial names')
        old = data['old']
        for control in ('old', 'XZ'):
            for key, expected in previous[mode][control].items():
                value = data[control][key]
                if key in ('groups', 'worse'):
                    matches = value == expected
                else:
                    matches = number(value) and abs(value - expected) < EPS
                check(matches, n, mode, 'ST114 control', control, key)
        for name in TRIALS:
            trial = data[name]
            context = (n, mode, name)
            for key in ('body', 'right', 'ankle', 'maxIncrease'):
                check(number(trial[key]) and trial[key] >= 0, *context, key)
            worse, peak = trial['worse'], trial['maxIncrease']
            check(type(worse) is int and 0 <= worse <= VERTICES, *context, 'worse')
            check((worse > 0) == (peak > EPS), *context, 'maxIncrease')
            groups = trial['groups']
            check(isinstance(groups, dict) and all(
                bone.strip() and type(count) is int and count >= 0
                for bone, count in groups.items()), *context, 'bone counts')
            check(sum(groups.values()) == worse, *context, 'group total')
            # Ankle is a joint, outside the population of mesh vertices.
            for key in ('body', 'right'):
                check(trial[key] - old[key] <= peak + EPS, *context, key, 'increase')
            if worse:
                blocks[name].append(f'{n} {mode}: {worse} worse')
            measurements[name].append(trial)


def score(name):
    trials = measurements[name]
    return (max(t['maxIncrease'] for t in trials),
            max(t['worse'] for t in trials),
            0 if name == 'XZ' else abs(float(name)))


fine = next(row for row in run['rows'] if row['n'] == 2048)
baseline, count, _ = score('XZ')
print('Geometry-qualified rates (rad/s, XZ = 0), maxima over 12 measurements')
for rank, name in enumerate(sorted(rankable, key=score), 1):
    peak, worse, _ = score(name)
    print(f'{rank}. {name}: peak={peak:.9f} mm/s, worse={worse} '
          f'(vs XZ {peak - baseline:+.9f} mm/s, {worse - count:+d} vertices)')
    for mode in MODES:
        trial = fine[mode][name]
        groups = json.dumps(trial['groups'], sort_keys=True)
        print(f"  2048 {mode}: peak={trial['maxIncrease']:.9f} mm/s, "
              f"worse={trial['worse']}, groups={groups}")

for name, reasons in blocks.items():
    verdict = 'BLOCKED: ' + ', '.join(reasons) if reasons else 'eligible'
    print(f'{name} integration: {verdict}')

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--require-eligible', choices=TRIALS,
                    help='Exit 1 if the specified trial fails the integration criteria')
selected = parser.parse_args().require_eligible
if selected and blocks[selected]:
    raise SystemExit(1)
