"""Run from the repository root with Python 3 and Git history available."""
from pathlib import Path
import hashlib, json, re, subprocess

q = Path('04-Dev-Plan/qa/ST-22-91')
a = Path('05-Assets/prototype-3d/review/kai-unit-k/full-animation-bundle-study')
w = q/'worker'
story = Path('04-Dev-Plan/stories/ST-22-91-unit-k-full-animation-bundle.md')


def read(p):
    return json.loads(p.read_text())


def sha(p):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()


guard = read(q/'protected-files.json')
base = guard['baseCommit']


def old(p):
    return subprocess.check_output(['git', 'show', f'{base}:{p}']).decode()


assert len(guard['files']) == 3995
for row in guard['files']:
    assert sha(row['path']) == row['sha256'], row['path']
for name, digest in read(w/'creator-executed-code-pins.json').items():
    assert sha(w/name) == digest
assert sha(w/'settings.json') == sha(q/'settings.json')
for mode, folder, writes in [('CREATE', 'creator-results', 1), ('READONLY', 'results', 0)]:
    record = read(w/folder/'lifecycle.json')
    assert record['mode'] == mode and record['sourceBlendSaves'] == 0
    assert record['exportInvocations'] == record['exclusiveGuardedFileWrites'] == writes
    assert record['sourceBpyRows'] == 75 and record['freshNativeRigs'] == 150
receipts = {r['path']: r['sha256'] for r in read(w/'creator-receipt.json')['files']}
reports = read(q/'parent-reproduction.json')['files']
assert len(reports) == 10 and sum(r['creatorByteIdentical'] for r in reports) == 8
for r in reports:
    assert r['readonlyByteIdentical'] and sha(w/'results'/r['path']) == r['sha256']
    assert (receipts[r['path']] == r['sha256']) == r['creatorByteIdentical']
checks = read(q/'check-commands.json')
assert len(checks) == 9 and all(c['exitCode'] == 0 and (q/c['log']).is_file() for c in checks)
comparison = read(w/'results/comparison.json')
data = []
for role, count in [('raw', 7), ('guarded', 0)]:
    scan = read(q/f'bundle-preflight-{role}.json')
    p = a/Path(scan['input']).name
    assert sha(p) == comparison[role+'Sha256'] == scan['sha256']
    assert scan['scanComplete'] and not scan['missingRequiredClips'] and not scan['errors']
    assert len(scan['findings']) == count and scan['ok'] == (count == 0)
    assert len(scan['clipNames']) == 11 and set(scan['clipNames']) == set(comparison['clipNames'])
    data.append(p.read_bytes())
raw, guarded = data
assert len(raw) == len(guarded) == 818980
start = 28 + int.from_bytes(raw[12:16], 'little')
assert raw[:start] == guarded[:start]
diff = [i for i, (x, y) in enumerate(zip(raw, guarded)) if x != y]
assert len(diff) == 2520 and all((i-start)%4 == 3 and raw[i]^guarded[i] == 128 for i in diff)
rows = read(q/'open-sign-intervals.json')['rows']
assert len(rows) == 5 and all(r['sourceSampleTimesStrictlyInsideInterval'] == [] for r in rows)
board = Path('canvas/boards/kai-motion-library.json')
before, after = json.loads(old(board)), read(board)
assert [n['id'] for n in after['nodes'][209:]] == ['unit-k-full91-qa', 'unit-k-full91-artifact']
assert len(after['nodes']) == 211
del after['nodes'][209:]
assert before == after
for p in [a.parent/'README.md', Path('canvas/documents/unit-k-production.md')]:
    assert p.read_text().startswith(old(p))
journal = Path('04-Dev-Plan/06-Nhat-ky-phien.md')
archive = Path('04-Dev-Plan/luu-tru/06-Nhat-ky-phien-luu-tru.md')
entry = re.split(r'(?=^## 20)', old(journal), flags=re.M)[-1]
assert entry in archive.read_text() and archive.read_text().replace(entry, '', 1) == old(archive)
assert len(re.findall('^## 20', journal.read_text(), re.M)) == 3
assert Path('game/CONTEXT.md').stat().st_size <= 20480
assert len(Path('04-Dev-Plan/00-Bat-dau.md').read_text().splitlines()) <= 60
for p in [q/'README.md', q/'self-review.md', a/'README.md', story]:
    for link in re.findall(r'\]\(([^)]+)\)', p.read_text()):
        if '://' not in link:
            assert (p.parent/link.split('#')[0]).exists(), link
assert not any(p.suffix in {'.npy','.blend','.pyc','.glb'} for p in q.rglob('*'))
print(json.dumps(dict(status='PASS_DRAFT_INTEGRATION', protectedFiles=3995, signBits=len(diff),
                      checks=len(checks), openIntervals=len(rows), independentReview='NOT_VERIFIED',
                      runtimeEligible=False, G1='OPEN'), indent=2))
