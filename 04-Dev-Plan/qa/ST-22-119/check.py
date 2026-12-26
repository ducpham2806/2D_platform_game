"""Check ST119 FootR velocity decomposition against ST118 controls."""
import json
import math
from pathlib import Path

HERE = Path(__file__).resolve().parent
EPS = 1e-6  # mm/s
COUNT = 302
VERTICES = 6995
MODES = ('endpoint', 'interior')
TRIALS = ('old', 'both', 'partial', 'full')
METRICS = ('body', 'right', 'ankle')
PARTS = ('total', 'center', 'pre', 'ik', 'rotation', 'residual')
SUMS = {'center': ('pre', 'ik'), 'total': ('center', 'rotation', 'residual')}


def check(condition, *context):
    if not condition:
        raise ValueError(context)


def number(value):
    return type(value) in (int, float) and math.isfinite(value)


def fields(data, keys, *context):
    check(isinstance(data, dict) and set(data) == set(keys), *context, 'fields')


def validate_trial(data, ref, *context):
    fields(data, (*METRICS, 'peakId', 'maxError', 'rms', 'projection', 'vectors'), *context)
    for key in METRICS:
        value = data[key]
        check(number(value) and value >= 0 and abs(value - ref[key]) <= EPS,
              *context, 'ST118', key, value)
    peak = data['peakId']
    check(type(peak) is int and 0 <= peak < VERTICES, *context, 'peakId', peak)
    error = data['maxError']
    check(number(error) and 0 <= error <= EPS, *context, 'maxError', error)
    for key in ('rms', 'projection', 'vectors'):
        fields(data[key], PARTS, *context, key)
    vectors, rms, projection = data['vectors'], data['rms'], data['projection']
    norms = {}
    for key, vector in vectors.items():
        check(isinstance(vector, list) and len(vector) == 3 and all(map(number, vector)),
              *context, key, 'vector')
        norms[key] = math.hypot(*vector)
        check(number(rms[key]) and rms[key] >= 0 and
              rms[key] + EPS >= norms[key] / math.sqrt(COUNT), *context, key, 'RMS')
        check(number(projection[key]), *context, key, 'projection')

    total = norms['total']
    check(total > 0 and abs(total - data['right']) <= EPS, *context, 'peak magnitude')
    check(rms['total'] <= total + EPS, *context, 'total RMS exceeds peak')
    check(abs(norms['center'] - data['ankle']) <= EPS, *context, 'ankle magnitude')
    # Translation is shared by all FootR vertices, even before IK.
    for key in ('center', 'pre', 'ik'):
        check(abs(rms[key] - norms[key]) <= EPS, *context, key, 'translation RMS')
    direction = [x / total for x in vectors['total']]
    for key, vector in vectors.items():
        signed = math.fsum(x * y for x, y in zip(vector, direction))
        check(abs(projection[key] - signed) <= EPS, *context, key, 'signed projection')
    for key, parts in SUMS.items():
        combined = [math.fsum(axis) for axis in zip(*(vectors[p] for p in parts))]
        check(math.dist(vectors[key], combined) <= EPS, *context, key, 'vector sum')
        check(abs(projection[key] - math.fsum(projection[p] for p in parts)) <= EPS,
              *context, key, 'projection sum')


def validate(run, ref):
    fields(run, ('source', 'count', 'rows'), 'result')
    check(run['source'] == ref['source'], 'ST118 source')
    check(type(run['count']) is int and run['count'] == COUNT, 'FootR count')
    check(isinstance(run['rows'], list) and len(run['rows']) == len(ref['rows']) == 6,
          'resolution count')
    for row, previous in zip(run['rows'], ref['rows']):
        fields(row, ('n', *MODES), 'row')
        n = row['n']
        check(type(n) is int and n == previous['n'], 'ST118 resolution', n)
        for mode in MODES:
            fields(row[mode], TRIALS, n, mode)
            for name in TRIALS:
                validate_trial(row[mode][name], previous[mode][name], n, mode, name)


if __name__ == '__main__':
    validate(json.loads((HERE / 'results.json').read_text()),
             json.loads((HERE.parent / 'ST-22-118/results.json').read_text()))
    print('ST118 controls and ST119 FootR decomposition passed for all 48 trials')
