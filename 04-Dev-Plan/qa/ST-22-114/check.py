"""Validate the ST113 controls and evaluate each trial against ST114's gates."""
import argparse
import json
import math
from pathlib import Path

HERE = Path(__file__).resolve().parent
TRIALS = ('XZ', 'X', 'Z')
EPS = 1e-6
VERTICES = 6995


def number(value):
    return type(value) in (int, float) and math.isfinite(value)


def check(condition, *context):
    if not condition:
        raise ValueError(context)


ref = json.loads((HERE.parent / 'ST-22-113/results.json').read_text())
run = json.loads((HERE / 'results.json').read_text())
for field in ('source', 'original', 'velocities'):
    check(run[field] == ref[field], 'ST113 mismatch', field)
lengths = run['peakLengthChangeMm']
check(len(lengths) == len(ref['peakLengthChangeMm']), 'length count')
for error in [run['maxErrorMm'], *lengths]:
    check(number(error) and 0 <= error <= .001, 'IK tolerance (mm)', error)

check(set(run['variants']) == set(TRIALS), 'variant names')
blocks = {name: [] for name in TRIALS}
for name, variant in run['variants'].items():
    floor, shift = variant['minYmm'], variant['peakXZmm']
    check(number(floor) and number(shift) and shift >= 0, name, 'floor or XZ shift')
    if floor < 0:
        blocks[name].append(f'minY={floor:g} mm')
    if variant['contacts'] != ref['original']['contacts']:
        blocks[name].append('contact windows changed')

check(len(run['rows']) == len(ref['rows']) == 6, 'resolution count')
for row, previous in zip(run['rows'], ref['rows']):
    n = row['n']
    check(n == previous['n'], 'resolution', n)
    for mode in ('endpoint', 'interior'):
        data = row[mode]
        old = data['old']
        for key in ('body', 'right', 'ankle'):
            check(number(old[key]) and abs(old[key] - previous[mode]['old'][key]) < EPS,
                  n, mode, 'ST113 control', key)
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

for name, reasons in blocks.items():
    verdict = 'BLOCKED: ' + ', '.join(reasons) if reasons else 'eligible'
    print(f'{name} integration: {verdict}')

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--require-eligible', choices=TRIALS,
                    help='Exit 1 if the specified trial fails the integration criteria')
selected = parser.parse_args().require_eligible
if selected and blocks[selected]:
    raise SystemExit(1)
