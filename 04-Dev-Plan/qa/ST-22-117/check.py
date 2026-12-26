"""Verify ST115 and ST116 controls and check ST117 integration criteria."""
import argparse
import json
import math
from pathlib import Path

HERE = Path(__file__).resolve().parent
CANDIDATES = ('thigh', 'shin', 'both')
TRIALS = (*CANDIDATES, 'zero')
MODES = ('endpoint', 'interior')
METRICS = ('body', 'right', 'ankle')
EPS = 1e-6
VERTICES = 6995


def check(condition, *context):
    if not condition:
        raise ValueError(context)


def number(value):
    return type(value) in (int, float) and math.isfinite(value)


def validate(run, ref, probe):
    check(set(run) == (set(ref) - {'velocities'}) | {'rates'}, 'result fields')
    check([rate['name'] for rate in run['rates']] == ['ThighR', 'ShinR'], 'rate bones')
    for rate in run['rates']:
        check(number(rate["before"]) and number(rate["after"]) and
              0 <= rate["after"] < rate["before"], rate["name"], "pre-IK angular jump")
        for key in ('start', 'end', 'half'):
            vector = rate[key]
            check(isinstance(vector, list) and len(vector) == 3 and all(map(number, vector)),
                  rate['name'], key)
        for start, end, half in zip(rate['start'], rate['end'], rate['half']):
            check(abs(half - (end - start) / 2) < 1e-12, rate['name'], 'half difference')
    check(run['source'] == ref['source'] == probe['source'], 'source hash')
    check(run['original'] == ref['original'], 'ST115 geometry')
    lengths = run['peakLengthChangeMm']
    check(isinstance(lengths, list) and len(lengths) == len(ref['peakLengthChangeMm']),
          'length count')
    for error in [run['maxErrorMm'], *lengths]:
        check(number(error) and 0 <= error <= .001, 'IK tolerance (mm)', error)

    blocks = {name: [] for name in CANDIDATES}
    check(set(run['variants']) == set(TRIALS), 'variant names')
    for name, variant in run['variants'].items():
        check(set(variant) == {'minYmm', 'peakXZmm', 'contacts'}, name, 'geometry fields')
        floor, shift = variant['minYmm'], variant['peakXZmm']
        check(number(floor) and number(shift) and shift >= 0, name, 'floor or XZ shift')
        contacts = variant['contacts']
        check(isinstance(contacts, list) and len(contacts) == 2, name, 'feet')
        for windows in contacts:
            check(isinstance(windows, list), name, 'contact windows')
            last = -1
            for start, end in windows:
                check(type(start) is type(end) is int and last < start <= end <= 4608,
                      name, 'contact interval', start, end)
                last = end
        if name == 'zero':
            check(variant == {**ref['original'], 'peakXZmm': 0}, 'zero geometry')
            continue
        if floor < 0:
            blocks[name].append(f'minY={floor:g} mm')
        if contacts != ref['original']['contacts']:
            blocks[name].append('contact windows changed')

    forced = {(row['n'], row['mode']): row['zeroError'] for row in probe['rows']}
    check(len(run['rows']) == len(ref['rows']) == 6, 'resolution count')
    for row, previous in zip(run['rows'], ref['rows']):
        n = row['n']
        check(set(row) == {'n', *MODES} and n == previous['n'], 'resolution', n)
        for mode in MODES:
            data = row[mode]
            check(set(data) == {'old', 'forcedError', *TRIALS}, n, mode, 'trial names')
            error = data['forcedError']
            check(number(error) and error >= 0 and abs(error - forced[n, mode]) < EPS,
                  n, mode, 'ST116 forced IK', error)
            old = data['old']
            check(set(old) == set(METRICS), n, mode, 'old fields')
            for key in METRICS:
                check(number(old[key]) and abs(old[key] - previous[mode]['old'][key]) < EPS,
                      n, mode, 'ST115 control', key)
            for name in TRIALS:
                trial = data[name]
                context = (n, mode, name)
                check(set(trial) == {*METRICS, 'worse', 'maxIncrease', 'groups'},
                      *context, 'fields')
                for key in (*METRICS, 'maxIncrease'):
                    check(number(trial[key]) and trial[key] >= 0, *context, key)
                worse, peak = trial['worse'], trial['maxIncrease']
                check(type(worse) is int and 0 <= worse <= VERTICES, *context, 'worse')
                check((worse > 0) == (peak > EPS), *context, 'maxIncrease')
                groups = trial['groups']
                check(isinstance(groups, dict) and all(
                    bone.strip() and type(count) is int and count >= 0
                    for bone, count in groups.items()), *context, 'bone counts')
                check(sum(groups.values()) == worse, *context, 'group total')
                if name == 'zero':
                    check(peak == 0 and all(trial[k] == old[k] for k in METRICS),
                          *context, 'zero must reproduce old')
                    continue
                # The ankle is a joint, outside the mesh vertex population.
                for key in ('body', 'right'):
                    check(trial[key] - old[key] <= peak + EPS, *context, key, 'increase')
                if worse:
                    blocks[name].append(f'{n} {mode}: {worse} worse ({peak:.9g} mm/s)')
    return blocks


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--require-eligible', choices=CANDIDATES,
                        help='Exit 1 if the selected candidate fails integration criteria')
    selected = parser.parse_args().require_eligible
    blocks = validate(json.loads((HERE / 'results.json').read_text()),
                      json.loads((HERE.parent / 'ST-22-115/results.json').read_text()),
                      json.loads((HERE.parent / 'ST-22-116/results.json').read_text()))
    print('ST115 baseline, zero correction and ST116 forced IK controls passed')
    for name, reasons in blocks.items():
        verdict = 'BLOCKED: ' + ', '.join(reasons) if reasons else 'eligible'
        print(f'{name} integration: {verdict}')
    if selected and blocks[selected]:
        raise SystemExit(1)
