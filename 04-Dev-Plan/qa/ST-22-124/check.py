"""Verify ST123 and ST122 controls and check ST124 relative IK corrections."""
import argparse
import json
import math
from pathlib import Path

HERE = Path(__file__).resolve().parent
CANDIDATES = ('q0', 'relative0', 'q25', 'relative25')
CONTROLS = ('both', 'locked', 'zero')
TRIALS = (*CONTROLS, *CANDIDATES)
ANGLE_EPS = 1e-5
MODES = ('endpoint', 'interior')
METRICS = ('body', 'right', 'ankle')
EPS = 1e-6
VERTICES = 6995


def check(condition, *context):
    if not condition:
        raise ValueError(context)


def number(value):
    return type(value) in (int, float) and math.isfinite(value)


def validate(run, ref, ref123):
    raw = {'q0': ref123, 'q25': ref}
    check(set(run) == set(ref) | {'peakRetargetErrorMm'}, 'result fields')
    for key in ('source', 'rates', 'original'):
        check(run[key] == ref[key], 'ST122', key)
    lengths = run['peakLengthChangeMm']
    check(isinstance(lengths, list) and len(lengths) == len(ref['peakLengthChangeMm']),
          'length count')
    for error in [run['maxErrorMm'], *lengths]:
        check(number(error) and 0 <= error <= .001, 'IK tolerance (mm)', error)

    blocks = {'relative25': []}
    retarget = run['peakRetargetErrorMm']
    check(number(retarget) and retarget >= 0, 'retarget error (mm)', retarget)
    # Both relative trials share this conservative bound by triangle inequality.
    # Final to target <= final to solved ankle + solved ankle to target.
    bound = retarget + run['maxErrorMm']
    check(bound <= .001, 'combined IK target bound (mm)', bound)
    rates = run['scaledRates']
    check(isinstance(rates, dict) and set(rates) == set(CANDIDATES), 'scaled rates')
    for name, values in rates.items():
        control = name.replace('relative', 'q')
        check(values == raw[control]['scaledRates'][control] and all(map(number, values)),
              name, 'pre-IK angular jumps (rad/s)', values)

    heights = run['peakYErrorMm']
    check(isinstance(heights, dict) and set(heights) == {'locked', *CANDIDATES},
          'ankle height trials')
    for name, height in heights.items():
        check(number(height) and height >= 0, name, 'ankle height error (mm)', height)
        if name == 'locked':
            check(height == ref['peakYErrorMm']['locked'], 'ST122 locked height')
        elif name in raw:
            check(height == raw[name]['peakYErrorMm'][name], name, 'raw height')
        elif name == 'relative0':
            check(height == 0, name, 'zero height')
        elif height > .001:
            blocks[name].append(f'ankle height error={height:.9g} mm')
    angles = run['angles']
    check(set(angles) == set(TRIALS), 'angle trials')
    for name, errors in angles.items():
        check(set(errors) == {'pre', 'post'}, name, 'angle fields')
        for stage, error in errors.items():
            check(number(error) and 0 <= error <= math.pi, name, stage, 'angle (rad)')
            if name in CONTROLS:
                check(error == ref['angles'][name][stage], 'ST122 angle', name, stage)
            elif name in raw:
                check(error == raw[name]['angles'][name][stage], name, stage, 'raw angle')
            elif name == 'relative0':
                check(error <= ANGLE_EPS, name, stage, 'angle tolerance')
            elif error > ANGLE_EPS:
                blocks[name].append(f'{stage} angle={error:.9g} rad')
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
        if name in CONTROLS:
            check(variant == ref['variants'][name], 'ST122 geometry', name)
            continue
        if name in raw:
            check(variant == raw[name]['variants'][name], name, 'raw geometry')
            continue
        if name == 'relative0':
            check(variant == ref['variants']['zero'], name, 'zero geometry')
            continue
        if floor < 0:
            blocks[name].append(f'minY={floor:g} mm')
        if contacts != ref['original']['contacts']:
            blocks[name].append('contact windows changed')

    check(len(run['rows']) == len(ref['rows']) == 6, 'resolution count')
    for i, (row, previous) in enumerate(zip(run['rows'], ref['rows'])):
        n = row['n']
        check(set(row) == {'n', *MODES} and n == previous['n'], 'resolution', n)
        check(n == ref123['rows'][i]['n'], 'ST123 resolution', n)
        for mode in MODES:
            data = row[mode]
            check(set(data) == {'old', 'forcedError', *TRIALS}, n, mode, 'trial names')
            error = data['forcedError']
            check(number(error) and error >= 0 and abs(error - previous[mode]['forcedError']) < EPS,
                  n, mode, 'ST122 forced IK', error)
            old = data['old']
            check(set(old) == set(METRICS), n, mode, 'old fields')
            for key in METRICS:
                check(number(old[key]) and abs(old[key] - previous[mode]['old'][key]) < EPS,
                      n, mode, 'ST122 control', key)
            for name in TRIALS:
                trial = data[name]
                context = (n, mode, name)
                fields = {*METRICS, 'worse', 'maxIncrease', 'groups'}
                if name in CANDIDATES:
                    fields.update(('sharedWithLocked', 'sharedGroups'))
                check(set(trial) == fields, *context, 'fields')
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
                if name in CONTROLS:
                    expected = previous[mode][name]
                    for key in (*METRICS, 'maxIncrease'):
                        check(abs(trial[key] - expected[key]) < EPS, *context, 'ST122', key)
                    check(worse == expected['worse'] and groups == expected['groups'],
                          *context, 'ST122 vertex groups')
                    if name == 'zero':
                        check(peak == 0 and all(trial[k] == old[k] for k in METRICS),
                              *context, 'zero must reproduce old')
                    continue
                shared = trial['sharedWithLocked']
                locked = data['locked']
                common = trial['sharedGroups']
                check(isinstance(common, dict) and all(
                    type(count) is int and 0 < count <= min(groups.get(bone, 0),
                                                           locked['groups'].get(bone, 0))
                    for bone, count in common.items()) and sum(common.values()) == shared,
                    *context, 'shared groups')
                lower = max(0, worse + locked['worse'] - VERTICES)
                upper = sum(min(count, locked['groups'].get(bone, 0))
                            for bone, count in groups.items())
                check(type(shared) is int and lower <= shared <= upper,
                      *context, 'sharedWithLocked', shared, lower, upper)
                # The ankle is a joint, outside the mesh vertex population.
                for key in ('body', 'right'):
                    check(trial[key] - old[key] <= peak + EPS, *context, key, 'increase')
                if name in raw:
                    check(trial == raw[name]['rows'][i][mode][name], *context, 'raw velocity')
                elif name == 'relative0':
                    check(all(trial[k] == v for k, v in data['zero'].items()),
                          *context, 'zero velocity')
                elif worse:
                    blocks[name].append(f'{n} {mode}: {worse} worse ({peak:.9g} mm/s)')
    return blocks


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--require-eligible', choices=('relative25',),
                        help='Exit 1 if the selected candidate fails integration criteria')
    selected = parser.parse_args().require_eligible
    blocks = validate(json.loads((HERE / 'results.json').read_text()),
                      json.loads((HERE.parent / 'ST-22-122/results.json').read_text()),
                      json.loads((HERE.parent / 'ST-22-123/results.json').read_text()))
    print('ST122 and ST123 controls and relative0 checks passed')
    for name, reasons in blocks.items():
        verdict = 'BLOCKED: ' + ', '.join(reasons) if reasons else 'eligible'
        print(f'{name} integration: {verdict}')
    if selected and blocks[selected]:
        raise SystemExit(1)
