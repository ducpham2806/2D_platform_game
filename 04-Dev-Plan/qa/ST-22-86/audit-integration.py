"""Read-only source, frozen packet and root integration audit for ST86."""
from pathlib import Path
import hashlib
import json
import re
import subprocess
import sys

repo = Path(sys.argv[1]).resolve(strict=True)
qa = repo / '04-Dev-Plan/qa/ST-22-86'
guard = json.loads((qa / 'protected-files.json').read_text())
base = guard['initialBase']

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def git(*args):
    return subprocess.check_output(['git', *args], cwd=repo, text=True)

def original(path):
    return git('show', base + ':' + path)

for item in guard['files']:
    assert sha(repo / item['path']) == item['sha256'], item['path']
assert len(guard['files']) == 3657
plan = '04-Dev-Plan/qa/ST-22-86/plan.md'
assert (repo / plan).read_text() == git('show', guard['predeclarationCommit'] + ':' + plan)

pins = json.loads((qa / 'bundle-pins.json').read_text())
assert set(pins) == {'worker', 'reviewer', 'method-review', 'static-preflight', 'candidate'}
for name, pin in pins.items():
    folder = repo / pin['path']
    assert sha(folder / 'SHA256SUMS') == pin['shaList'], name
    rows = [line.split('  ', 1) for line in (folder / 'SHA256SUMS').read_text().splitlines()]
    files = [p for p in folder.rglob('*') if p.is_file()]
    assert {str(p.relative_to(folder)) for p in files} == {n for h, n in rows} | {'SHA256SUMS'}, name
    assert len(files) == pin['files'] and sum(p.stat().st_size for p in files) == pin['bytes'], name
    for expected, path in rows:
        assert sha(folder / path) == expected, (name, path)

board_path = 'canvas/boards/kai-motion-library.json'
board = json.loads((repo / board_path).read_text())
old_board = json.loads(original(board_path))
assert board['nodes'][:len(old_board['nodes'])] == old_board['nodes']
assert [node['id'] for node in board['nodes'][len(old_board['nodes']):]] == ['unit-k-candidate86-qa', 'unit-k-shoot-zero-tangent-candidate']
for key in old_board:
    if key != 'nodes':
        assert board[key] == old_board[key], key
canonical = 'canvas/documents/unit-k-production.md'
assert (repo / canonical).read_text().startswith(original(canonical))
source_index = '05-Assets/prototype-3d/review/kai-unit-k/README.md'
assert (repo / source_index).read_text().startswith(original(source_index))

journal_path = '04-Dev-Plan/06-Nhat-ky-phien.md'
journal = (repo / journal_path).read_text()
assert len(re.findall(r'^## 20', journal, re.M)) == 3
assert 'ST-22-86' in journal
oldest = re.split(r'(?=^## 20)', original(journal_path), flags=re.M)[-1]
assert oldest in (repo / '04-Dev-Plan/luu-tru/06-Nhat-ky-phien-luu-tru.md').read_text()
assert (repo / 'game/CONTEXT.md').stat().st_size <= 20480
assert len((repo / '04-Dev-Plan/00-Bat-dau.md').read_text().splitlines()) <= 60

prefixes = ['04-Dev-Plan/qa/ST-22-86/', '05-Assets/prototype-3d/review/kai-unit-k/shoot-zero-tangent-candidate/']
story = '04-Dev-Plan/stories/ST-22-86-unit-k-persisted-shoot-candidate.md'
def allowed(path):
    return path in guard['allowedMutableFiles'] or path == story or any(path.startswith(p) for p in prefixes)
changed = git('diff', '--name-only', base).splitlines()
untracked = git('ls-files', '--others', '--exclude-standard').splitlines()
assert all(allowed(path) for path in changed + untracked), changed + untracked
print(json.dumps({'status': 'PASS', 'baseCommit': base, 'predeclarationCommit': guard['predeclarationCommit'],
                  'protectedOtherTrackedFilesIncludingPlan': len(guard['files']), 'oldAssetModelAnimationVfxRuntimePreserved': True,
                  'frozenPacketsClosedInventoryAndHashes': pins, 'oldMotionNodes': len(old_board['nodes']), 'newMotionNodes': len(board['nodes']),
                  'oldCanvasNodesAssetsEdgesLayoutViewportIndexJobsPreserved': True, 'canonicalAppendOnly': True, 'sourceIndexAppendOnly': True,
                  'journalEntries': 3, 'oldestArchivedUnchanged': True, 'contextBytes': (repo / 'game/CONTEXT.md').stat().st_size,
                  'candidateModelArt': 'DRAFT', 'humanArtApprovals': 0, 'G1': 'OPEN_NOT_ACCEPTED'}, indent=2))
