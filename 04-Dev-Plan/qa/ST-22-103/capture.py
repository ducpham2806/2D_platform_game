"""Render the baseline peak in each edited region with the frozen ST99 viewer."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile

here = Path(__file__).resolve().parent
repo = here.parents[2]
viewer = here.parent / 'ST-22-99'
asset = repo / '05-Assets/prototype-3d/review/kai-unit-k/pose-thigh-study/Unit-K-Pose-Thigh-draft.glb'
report = here / 'results.json'
rows = json.loads(report.read_text())['rows']
frames = []
for region in (range(64, 69), range(166, 172)):
    peak = max((r for r in rows if r.get('interval') in region), key=lambda r: r['base']['max'])
    frames.append(['pose-' + str(region.start), peak['rowId']])

html = (viewer / 'viewer.html').read_text()
script = (viewer / 'capture.mjs').read_text()
for old, new in [('ST99', 'ST103'), ('UNIT-K JUMP', 'UNIT-K POSE_CHECK'),
                 ('ST91 · SignGuard', 'ST101 · Land'), ('Thigh.R', 'Thigh.L')]:
    assert old in html
    html = html.replace(old, new)
script = script.replace('full-animation-bundle-study/Unit-K-AllClips-SignGuard',
                        'land-arm-study/Unit-K-Land-Arm')
start = script.index('[\n    ["jump-11-27"')
end = script.index(']) {', start)
script = script[:start] + json.dumps(frames) + script[end+1:]
with tempfile.TemporaryDirectory() as tmp:
    runner = Path(tmp) / 'capture.mjs'
    runner.write_text(script)
    (runner.parent / 'viewer.html').write_text(html)
    subprocess.run(['node', runner, repo, asset, Path(sys.argv[1]).resolve(), report], check=True)
